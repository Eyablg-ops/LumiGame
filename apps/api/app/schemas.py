"""Modèles de données de l'API IA de Lumi Quest.

Toutes les entrées sont validées et tronquées avant d'atteindre le modèle :
c'est la première barrière contre les injections de prompt et les contenus
inappropriés.
"""

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

ALLOWED_EMOTIONS = {
    "joie",
    "tristesse",
    "peur",
    "colere",
    "calme",
    "fatigue",
    "surprise",
}


def _clean(value: str, limit: int) -> str:
    """Garde le texte lisible, sans retours à la ligne ni caractères de contrôle."""
    if not isinstance(value, str):
        return ""
    cleaned = "".join(ch for ch in value if ch.isprintable())
    return " ".join(cleaned.split())[:limit]


class CoachRequest(BaseModel):
    emotion: str = Field(default="calme", max_length=40)
    context: str = Field(default="", max_length=160)
    age: int = Field(default=7, ge=3, le=12)
    reduced_motion: bool = False

    @field_validator("emotion", mode="before")
    @classmethod
    def normalize_emotion(cls, value: str) -> str:
        value = _clean(value, 40).lower().strip()
        return value if value in ALLOWED_EMOTIONS else "calme"

    @field_validator("context", mode="before")
    @classmethod
    def clean_context(cls, value: str) -> str:
        return _clean(value, 160)


class CoachSuggestion(BaseModel):
    strategy_id: str
    title: str
    message: str
    steps: List[str] = Field(default_factory=list, max_length=5)
    educator_note: str
    source: Literal["ai", "local"]


class StoryRequest(BaseModel):
    child_name: str = Field(default="Lina", max_length=20)
    emotion: str = Field(default="calme", max_length=40)
    goal: str = Field(default="être calme", max_length=160)
    level: int = Field(default=1, ge=1, le=10)

    @field_validator("child_name", mode="before")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = _clean(value, 20)
        allowed = all(ch.isalpha() or ch in " -'" for ch in cleaned)
        return cleaned if cleaned and allowed else "Lina"

    @field_validator("emotion", mode="before")
    @classmethod
    def normalize_emotion(cls, value: str) -> str:
        value = _clean(value, 40).lower().strip()
        return value if value in ALLOWED_EMOTIONS else "calme"

    @field_validator("goal", mode="before")
    @classmethod
    def clean_goal(cls, value: str) -> str:
        return _clean(value, 160) or "être calme"


class Story(BaseModel):
    title: str
    paragraphs: List[str] = Field(default_factory=list, max_length=3)
    question: str
    source: Literal["ai", "local"]


class AdaptRequest(BaseModel):
    success_rate: float = Field(default=0.5, ge=0, le=1)
    attempts: int = Field(default=0, ge=0, le=100)
    reduced_motion: bool = False
    current_level: int = Field(default=1, ge=1, le=10)


class Adaptation(BaseModel):
    choice_count: Literal[2, 3, 4]
    show_hints: bool
    pacing: Literal["slow", "normal"]
    reason: str
    source: Literal["ai", "local"]
