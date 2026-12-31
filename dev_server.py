"""Stand-alone dev server: loads .env (if present), serves this folder + the AI Tutor API."""
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

_env = Path(__file__).parent / ".env"
if _env.is_file():
    for _line in _env.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _, _v = _line.partition("=")
            _v = _v.strip().strip('"').strip("'")
            if _v:
                os.environ[_k.strip()] = _v

from tutor_api import router

app = FastAPI()
app.include_router(router)


@app.get("/")
def root():
    return RedirectResponse("/ai-tutor.html")


app.mount("/", StaticFiles(directory=Path(__file__).parent, html=True), name="site")