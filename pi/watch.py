"""Bird feeder watcher — runs on a Raspberry Pi.

Detects motion by comparing camera frames, captures a photo, and
POSTs it to the Birdex ingest endpoint.  A per-species cooldown
prevents flooding the index with identical shots of the same bird.

Requirements (install with pip):
    picamera2      # Raspberry Pi camera library (comes with Pi OS Bookworm)
    opencv-python  # frame differencing for motion detection
    requests       # HTTP upload

Usage:
    python watch.py [--api http://192.168.1.x:8000] [--cooldown 300] [--threshold 0.02]
"""

import argparse
import io
import logging
import time
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np
import requests
from picamera2 import Picamera2

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-7s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("watcher")

INGEST_PATH = "/api/birds/ingest"
CAPTURE_WIDTH = 1920
CAPTURE_HEIGHT = 1080
MOTION_WIDTH = 320   # downscale for fast diff
MOTION_HEIGHT = 240


def build_camera() -> Picamera2:
    cam = Picamera2()
    config = cam.create_still_configuration(
        main={"size": (CAPTURE_WIDTH, CAPTURE_HEIGHT), "format": "RGB888"},
        lores={"size": (MOTION_WIDTH, MOTION_HEIGHT), "format": "YUV420"},
    )
    cam.configure(config)
    cam.start()
    time.sleep(2)  # let sensor settle
    return cam


def capture_jpeg(cam: Picamera2) -> bytes:
    arr = cam.capture_array("main")
    _, buf = cv2.imencode(".jpg", cv2.cvtColor(arr, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
    return buf.tobytes()


def lores_gray(cam: Picamera2) -> np.ndarray:
    arr = cam.capture_array("lores")
    # YUV420: Y plane is the first MOTION_HEIGHT rows
    return arr[:MOTION_HEIGHT, :MOTION_WIDTH].astype(np.float32)


def motion_score(prev: np.ndarray, curr: np.ndarray) -> float:
    """Fraction of pixels that changed significantly."""
    diff = np.abs(curr - prev)
    return float((diff > 25).mean())


def post_image(api_base: str, jpeg_bytes: bytes) -> dict | None:
    url = api_base.rstrip("/") + INGEST_PATH
    try:
        resp = requests.post(
            url,
            files={"image": ("sighting.jpg", io.BytesIO(jpeg_bytes), "image/jpeg")},
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()
    except requests.RequestException as exc:
        log.error("Upload failed: %s", exc)
        return None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--api", default="http://localhost:8000",
                    help="Birdex backend base URL")
    ap.add_argument("--cooldown", type=int, default=300,
                    help="Seconds to wait before another shot of the same species (default 300)")
    ap.add_argument("--threshold", type=float, default=0.02,
                    help="Motion sensitivity: fraction of pixels that must change (default 0.02)")
    ap.add_argument("--min-confidence", type=float, default=0.4,
                    help="Minimum classifier confidence to save a sighting (default 0.4)")
    args = ap.parse_args()

    log.info("Starting — API: %s  cooldown: %ds  threshold: %.3f", args.api, args.cooldown, args.threshold)

    cam = build_camera()
    prev_frame = lores_gray(cam)

    # species → timestamp of last accepted sighting
    last_seen: dict[str, float] = defaultdict(float)

    try:
        while True:
            time.sleep(0.2)
            curr_frame = lores_gray(cam)
            score = motion_score(prev_frame, curr_frame)
            prev_frame = curr_frame

            if score < args.threshold:
                continue

            log.info("Motion detected (score=%.3f) — capturing…", score)
            jpeg = capture_jpeg(cam)

            result = post_image(args.api, jpeg)
            if result is None:
                continue

            species = result.get("species", "unknown")
            confidence = result.get("confidence", 0.0)

            if confidence < args.min_confidence:
                log.info("Low confidence (%.2f) for %s — discarding", confidence, species)
                continue

            now = time.time()
            since = now - last_seen[species]
            if since < args.cooldown:
                log.info(
                    "Cooldown active for %s — %ds remaining, photo discarded",
                    species, int(args.cooldown - since),
                )
                # Delete the file the server just saved — it's a duplicate
                _delete_remote_sighting(args.api, result.get("saved", ""))
                continue

            last_seen[species] = now
            log.info(
                "Sighting saved — %s (%.0f%% confidence, bird #%s)",
                species, confidence * 100, result.get("bird_id", "?"),
            )

            # Brief pause so we don't immediately re-trigger on the same motion event
            time.sleep(3)

    except KeyboardInterrupt:
        log.info("Stopped.")
    finally:
        cam.stop()


def _delete_remote_sighting(api_base: str, saved_path: str) -> None:
    """Ask the backend to remove a just-saved duplicate sighting."""
    if not saved_path:
        return
    url = api_base.rstrip("/") + "/api/birds/ingest/discard"
    try:
        requests.post(url, json={"path": saved_path}, timeout=5)
    except requests.RequestException:
        pass  # best-effort; server-side cleanup is optional


if __name__ == "__main__":
    main()
