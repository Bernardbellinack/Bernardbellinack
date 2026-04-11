import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.exercise import ExerciseType


class ExerciseBase(BaseModel):
    title: str
    question: str
    exercise_type: ExerciseType
    hint: str | None = None
    explanation: str | None = None
    points: int = 10
    order: int = 0
    options: dict | None = None


class ExerciseCreate(ExerciseBase):
    pass


class ExerciseUpdate(BaseModel):
    title: str | None = None
    question: str | None = None
    hint: str | None = None
    explanation: str | None = None
    points: int | None = None
    order: int | None = None
    options: dict | None = None


class ExerciseResponse(ExerciseBase):
    id: uuid.UUID
    lesson_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True


class ExercisePublicResponse(BaseModel):
    """Sent to students — hides correct answers"""
    id: uuid.UUID
    title: str
    question: str
    exercise_type: ExerciseType
    hint: str | None = None
    points: int
    order: int
    # For multiple_choice only send choices, not correct_index
    choices: list[str] | None = None

    class Config:
        from_attributes = True


class SubmitAnswerRequest(BaseModel):
    answer: str
    time_spent_seconds: int = 0


class AnswerResult(BaseModel):
    exercise_id: uuid.UUID
    is_correct: bool
    points_earned: int
    correct_answer: str | None = None
    explanation: str | None = None
    attempt_number: int


class ExerciseAnswerResponse(BaseModel):
    id: uuid.UUID
    exercise_id: uuid.UUID
    student_id: uuid.UUID
    answer: str
    is_correct: bool
    points_earned: int
    attempt_number: int
    submitted_at: datetime

    class Config:
        from_attributes = True
