"""API IA de Lumi Quest (FastAPI)."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import ai
from .schemas import (
    AdaptRequest,
    Adaptation,
    CoachRequest,
    CoachSuggestion,
    Story,
    StoryRequest,
)

app = FastAPI(
    title="Lumi Quest — API IA",
    description="Coach de régulation, histoires adaptatives et difficulté ajustée.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "ai": ai.ai_mode(), "version": "2.0.0"}


@app.post("/coach/suggest", response_model=CoachSuggestion)
def coach_suggest(request: CoachRequest) -> CoachSuggestion:
    return ai.suggest_strategy(request)


@app.post("/story/generate", response_model=Story)
def story_generate(request: StoryRequest) -> Story:
    return ai.generate_story(request)


@app.post("/adapt", response_model=Adaptation)
def adapt(request: AdaptRequest) -> Adaptation:
    return Adaptation(**ai.adapt_difficulty(request))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
