import uuid
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.exercise import Exercise, ExerciseAnswer, ExerciseType
from app.schemas.exercise import SubmitAnswerRequest, AnswerResult


def _grade_answer(exercise: Exercise, answer: str) -> tuple[bool, int]:
    """Auto-grade an exercise answer. Returns (is_correct, points_earned)."""
    options = exercise.options or {}

    if exercise.exercise_type == ExerciseType.multiple_choice:
        correct_index = options.get("correct_index", -1)
        choices = options.get("choices", [])
        try:
            submitted_index = int(answer)
            is_correct = submitted_index == correct_index
        except ValueError:
            # Accept text answer matching the choice
            is_correct = (
                answer.strip().lower() == choices[correct_index].strip().lower()
                if correct_index < len(choices)
                else False
            )

    elif exercise.exercise_type == ExerciseType.numeric:
        correct = float(options.get("correct_answer", 0))
        tolerance = float(options.get("tolerance", 0.001))
        try:
            submitted = float(answer.strip())
            is_correct = abs(submitted - correct) <= tolerance
        except ValueError:
            is_correct = False

    elif exercise.exercise_type == ExerciseType.text:
        correct = str(options.get("correct_answer", ""))
        case_sensitive = options.get("case_sensitive", False)
        keywords = options.get("keywords", [])

        if not case_sensitive:
            is_correct = answer.strip().lower() == correct.strip().lower()
        else:
            is_correct = answer.strip() == correct.strip()

        # Keyword-based partial credit
        if not is_correct and keywords:
            matched = sum(1 for kw in keywords if kw.lower() in answer.lower())
            is_correct = matched >= len(keywords) * 0.7  # 70% keyword match

    else:
        is_correct = False

    points_earned = exercise.points if is_correct else 0
    return is_correct, points_earned


async def submit_exercise_answer(
    exercise_id: uuid.UUID,
    student_id: uuid.UUID,
    data: SubmitAnswerRequest,
    db: AsyncSession,
) -> AnswerResult:
    result = await db.execute(select(Exercise).where(Exercise.id == exercise_id))
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")

    # Get attempt number
    count_result = await db.execute(
        select(func.count(ExerciseAnswer.id)).where(
            ExerciseAnswer.exercise_id == exercise_id,
            ExerciseAnswer.student_id == student_id,
        )
    )
    attempt_number = (count_result.scalar() or 0) + 1

    is_correct, points_earned = _grade_answer(exercise, data.answer)

    answer_record = ExerciseAnswer(
        exercise_id=exercise_id,
        student_id=student_id,
        answer=data.answer,
        is_correct=is_correct,
        points_earned=points_earned,
        attempt_number=attempt_number,
        time_spent_seconds=data.time_spent_seconds,
    )
    db.add(answer_record)
    await db.flush()

    # Reveal correct answer after attempt
    options = exercise.options or {}
    correct_answer = None
    if exercise.exercise_type == ExerciseType.multiple_choice:
        choices = options.get("choices", [])
        idx = options.get("correct_index", 0)
        correct_answer = choices[idx] if idx < len(choices) else None
    elif exercise.exercise_type == ExerciseType.numeric:
        correct_answer = str(options.get("correct_answer"))
    elif exercise.exercise_type == ExerciseType.text:
        correct_answer = options.get("correct_answer")

    return AnswerResult(
        exercise_id=exercise_id,
        is_correct=is_correct,
        points_earned=points_earned,
        correct_answer=correct_answer,
        explanation=exercise.explanation,
        attempt_number=attempt_number,
    )
