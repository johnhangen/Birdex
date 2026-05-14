from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    model_path: Path = Path("model/ResNet.pt")
    classes_path: Path = Path("model/classes.txt")
    output_dir: Path = Path("classified")
    num_classes: int = 400

    birds_dir: Path = Path("na_birds")
    seed_path: Path = Path("src/data/birds.json")

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
