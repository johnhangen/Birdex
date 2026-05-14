from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, UploadFile

from src.config.config import Settings, get_settings
from src.models.classifier import load_class_names, load_model, predict

birds_router = APIRouter()


@birds_router.post("/classify")
async def classify_bird(
    image: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
):
    image_bytes = await image.read()

    model = load_model(settings.model_path, settings.num_classes)
    class_names = load_class_names(settings.classes_path)

    species, confidence = predict(model, class_names, image_bytes)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    ext = Path(image.filename).suffix if image.filename else ".jpg"
    dest_dir = settings.output_dir / species.replace(" ", "_")
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / f"img_{timestamp}{ext}"

    dest_path.write_bytes(image_bytes)

    return {
        "species": species,
        "confidence": confidence,
        "saved_path": str(dest_path),
    }
