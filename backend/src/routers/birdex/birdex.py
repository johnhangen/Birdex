import json
from datetime import datetime
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel

from src.config.config import Settings, get_settings
from src.models.classifier import load_class_names, load_model, predict

birdex_router = APIRouter()

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

_SIL_DIR = Path(__file__).resolve().parents[3] / "silhouettes"


@lru_cache(maxsize=1)
def _load_seed(seed_path: Path) -> list[dict]:
    with open(seed_path, encoding="utf-8") as f:
        return json.load(f)


def _list_images(folder: Path) -> list[str]:
    if not folder.is_dir():
        return []
    return sorted(
        p.name for p in folder.iterdir()
        if p.is_file() and p.suffix.lower() in IMAGE_EXTS
    )


def _silhouette_url(folder: str) -> str | None:
    if (_SIL_DIR / f"{folder}.png").exists():
        return f"/api/birds/silhouettes/{folder}.png"
    return None


@birdex_router.get("")
async def list_birds(settings: Settings = Depends(get_settings)):
    seed = _load_seed(settings.seed_path)
    result = []
    for bird in seed:
        folder = settings.birds_dir / bird["folder"]
        images = _list_images(folder)
        thumbnail = (
            f"/api/birds/images/{bird['folder']}/{images[0]}" if images else None
        )
        result.append({
            "id": bird["id"],
            "name": bird["name"],
            "sci": bird.get("sci", ""),
            "folder": bird["folder"],
            "habitat": bird.get("habitat", ""),
            "rarity": bird.get("rarity", "Common"),
            "colors": bird.get("colors", ["#888", "#aaa", "#ccc"]),
            "discovered": len(images) > 0,
            "imageCount": len(images),
            "thumbnail": thumbnail,
            "silhouette": _silhouette_url(bird["folder"]),
        })
    return result


@birdex_router.post("/ingest")
async def ingest_sighting(
    image: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
):
    """Classify an image and save it into the correct na_birds folder."""
    image_bytes = await image.read()

    try:
        model = load_model(settings.model_path, settings.num_classes)
        class_names = load_class_names(settings.classes_path)
        species, confidence = predict(model, class_names, image_bytes)
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail=f"Model not found at {settings.model_path} — place ResNet.pt in backend/model/")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Classification failed: {exc}")

    seed = _load_seed(settings.seed_path)
    bird = next(
        (b for b in seed if b["name"].lower() == species.lower()),
        None,
    )
    folder_name = bird["folder"] if bird else species.replace(" ", "_").lower()

    dest_dir = settings.birds_dir / folder_name
    dest_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    ext = Path(image.filename).suffix if image.filename else ".jpg"
    dest_path = dest_dir / f"sighting_{timestamp}{ext}"
    dest_path.write_bytes(image_bytes)

    return {
        "species": species,
        "confidence": round(confidence, 4),
        "folder": folder_name,
        "saved": str(dest_path),
        "bird_id": bird["id"] if bird else None,
    }


class DiscardPayload(BaseModel):
    path: str


@birdex_router.post("/ingest/discard")
async def discard_sighting(
    payload: DiscardPayload,
    settings: Settings = Depends(get_settings),
):
    """Delete a just-saved sighting file (used by the Pi watcher for cooldown duplicates)."""
    target = Path(payload.path).resolve()
    # Safety: must be inside birds_dir
    try:
        target.relative_to(settings.birds_dir.resolve())
    except ValueError:
        raise HTTPException(status_code=403, detail="path outside birds_dir")
    if target.is_file():
        target.unlink()
    return {"deleted": str(target)}


@birdex_router.get("/{bird_id}")
async def get_bird(bird_id: int, settings: Settings = Depends(get_settings)):
    seed = _load_seed(settings.seed_path)
    bird = next((b for b in seed if b["id"] == bird_id), None)
    if bird is None:
        raise HTTPException(status_code=404, detail="bird not found")
    folder = settings.birds_dir / bird["folder"]
    images = _list_images(folder)
    image_urls = [f"/api/birds/images/{bird['folder']}/{name}" for name in images]
    return {
        **bird,
        "discovered": len(images) > 0,
        "imageCount": len(images),
        "images": image_urls,
        "silhouette": _silhouette_url(bird["folder"]),
    }
