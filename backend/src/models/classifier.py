import io
from functools import lru_cache
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms

_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])


class BirdClassifierResNet(nn.Module):
    def __init__(self, num_classes: int):
        super().__init__()
        self.model = models.resnet152(weights=None)
        self.model.fc = nn.Linear(self.model.fc.in_features, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.model(x)


@lru_cache(maxsize=1)
def load_model(model_path: Path, num_classes: int) -> BirdClassifierResNet:
    model = BirdClassifierResNet(num_classes=num_classes)
    model.load_state_dict(torch.load(model_path, map_location="cpu", weights_only=True))
    model.eval()
    return model


@lru_cache(maxsize=1)
def load_class_names(classes_path: Path) -> dict[int, str]:
    names: dict[int, str] = {}
    with open(classes_path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            idx, name = line.split(" ", 1)
            names[int(idx)] = name
    return names


def predict(
    model: BirdClassifierResNet,
    class_names: dict[int, str],
    image_bytes: bytes,
) -> tuple[str, float]:
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    tensor = _transform(image).unsqueeze(0)
    with torch.no_grad():
        logits = model(tensor)
        probs = torch.nn.functional.softmax(logits, dim=1)
        confidence, idx = torch.max(probs, dim=1)
    species = class_names.get(idx.item(), f"class_{idx.item()}")
    return species, round(confidence.item(), 4)
