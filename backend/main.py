from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from src.config.config import get_settings
from src.routers.birdex import birdex_router
from src.routers.birds import birds_router
from src.routers.health import health_router

settings = get_settings()

app = FastAPI(title="Birdex")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/health", tags=["health"])
app.include_router(birds_router, prefix="/birds", tags=["classify"])

settings.birds_dir.mkdir(parents=True, exist_ok=True)
app.mount(
    "/api/birds/images",
    StaticFiles(directory=settings.birds_dir),
    name="bird-images",
)

SIL_DIR = Path(__file__).parent / "silhouettes"
SIL_DIR.mkdir(exist_ok=True)
app.mount("/api/birds/silhouettes", StaticFiles(directory=SIL_DIR), name="silhouettes")

app.include_router(birdex_router, prefix="/api/birds", tags=["birdex"])

FRONTEND_DIST = Path(__file__).parent.parent / "frontend" / "dist"
if FRONTEND_DIST.is_dir():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
