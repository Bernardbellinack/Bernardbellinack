import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.exercise import Exercise, ExerciseType
from app.models.lesson import Lesson
from app.models.user import User, UserRole
from app.schemas.exercise import (
    ExerciseCreate, ExerciseUpdate, ExerciseResponse,
    ExercisePublicResponse, SubmitAnswerRequest, AnswerResult,
)
from app.services.exercise_service import submit_exercise_answer
from app.api.deps import get_current_user, get_current_teacher

router = APIRouter(prefix="/exercises", tags=["Exercises"])


@router.get("/lesson/{lesson_id}", response_model=list[ExercisePublicResponse])
async def list_exercises(
    lesson_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student: get exercises for a lesson (without answers)."""
    result = await db.execute(
        select(Exercise)
        .where(Exercise.lesson_id == lesson_id)
        .order_by(Exercise.order)
    )
    exercises = result.scalars().all()

    public = []
    for ex in exercises:
        choices = None
        if ex.exercise_type == ExerciseType.multiple_choice and ex.options:
            choices = ex.options.get("choices", [])
        public.append(ExercisePublicResponse(
            id=ex.id,
            title=ex.title,
            question=ex.question,
            exercise_type=ex.exercise_type,
            hint=ex.hint,
            points=ex.points,
            order=ex.order,
            choices=choices,
        ))
    return public


@router.get("/lesson/{lesson_id}/manage", response_model=list[ExerciseResponse])
async def list_exercises_teacher(
    lesson_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_teacher),
):
    """Teacher: get exercises with full answer data."""
    result = await db.execute(
        select(Exercise)
        .where(Exercise.lesson_id == lesson_id)
        .order_by(Exercise.order)
    )
    return result.scalars().all()


@router.post("/lesson/{lesson_id}", response_model=ExerciseResponse, status_code=status.HTTP_201_CREATED)
async def create_exercise(
    lesson_id: uuid.UUID,
    data: ExerciseCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_teacher),
):
    """Teacher: add exercise to a lesson."""
    result = await db.execute(select(Lesson).where(Lesson.id == lesson_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    exercise = Exercise(**data.model_dump(), lesson_id=lesson_id)
    db.add(exercise)
    await db.flush()
    return exercise


@router.patch("/{exercise_id}", response_model=ExerciseResponse)
async def update_exercise(
    exercise_id: uuid.UUID,
    data: ExerciseUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Exercise).where(Exercise.id == exercise_id))
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(exercise, field, value)
    await db.flush()
    return exercise


@router.delete("/{exercise_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exercise(
    exercise_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Exercise).where(Exercise.id == exercise_id))
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")
    await db.delete(exercise)


@router.post("/{exercise_id}/submit", response_model=AnswerResult)
async def submit_answer(
    exercise_id: uuid.UUID,
    data: SubmitAnswerRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student: submit answer — auto-graded immediately."""
    return await submit_exercise_answer(exercise_id, current_user.id, data, db)
