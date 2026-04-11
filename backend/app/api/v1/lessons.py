import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.course import Module, Course
from app.models.lesson import Lesson, Video, Article, LessonType
from app.models.user import User, UserRole
from app.models.progress import Progress, ProgressStatus
from app.schemas.lesson import (
    LessonCreate, LessonUpdate, LessonResponse, VideoProgressUpdate,
)
from app.api.deps import get_current_user, get_current_teacher
from datetime import datetime, timezone

router = APIRouter(prefix="/lessons", tags=["Lessons"])


@router.get("/module/{module_id}", response_model=list[LessonResponse])
async def list_lessons(
    module_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Lesson)
        .where(Lesson.module_id == module_id)
        .options(selectinload(Lesson.video), selectinload(Lesson.article))
        .order_by(Lesson.order)
    )
    return result.scalars().all()


@router.get("/{lesson_id}", response_model=LessonResponse)
async def get_lesson(
    lesson_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(selectinload(Lesson.video), selectinload(Lesson.article), selectinload(Lesson.exercises))
    )
    lesson = result.scalar_one_or_none()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")
    return lesson


@router.post("/module/{module_id}", response_model=LessonResponse, status_code=status.HTTP_201_CREATED)
async def create_lesson(
    module_id: uuid.UUID,
    data: LessonCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(
        select(Module).where(Module.id == module_id).options(selectinload(Module.course))
    )
    module = result.scalar_one_or_none()
    if not module:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Module not found")
    if module.course.instructor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your course")

    lesson_data = data.model_dump(exclude={"video", "article"})
    lesson = Lesson(**lesson_data, module_id=module_id)
    db.add(lesson)
    await db.flush()

    if data.lesson_type == LessonType.video and data.video:
        video = Video(**data.video.model_dump(), lesson_id=lesson.id)
        db.add(video)

    if data.lesson_type == LessonType.article and data.article:
        article = Article(**data.article.model_dump(), lesson_id=lesson.id)
        db.add(article)

    await db.flush()
    await db.refresh(lesson, ["video", "article"])
    return lesson


@router.patch("/{lesson_id}", response_model=LessonResponse)
async def update_lesson(
    lesson_id: uuid.UUID,
    data: LessonUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Lesson).where(Lesson.id == lesson_id))
    lesson = result.scalar_one_or_none()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(lesson, field, value)
    await db.flush()
    return lesson


@router.delete("/{lesson_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lesson(
    lesson_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Lesson).where(Lesson.id == lesson_id))
    lesson = result.scalar_one_or_none()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")
    await db.delete(lesson)


@router.post("/{lesson_id}/progress")
async def update_video_progress(
    lesson_id: uuid.UUID,
    data: VideoProgressUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Track student video watch progress."""
    result = await db.execute(
        select(Progress).where(
            Progress.lesson_id == lesson_id,
            Progress.student_id == current_user.id,
        )
    )
    progress = result.scalar_one_or_none()

    if not progress:
        progress = Progress(
            student_id=current_user.id,
            lesson_id=lesson_id,
            status=ProgressStatus.in_progress,
        )
        db.add(progress)

    progress.watch_percentage = data.watch_percentage
    progress.last_position_seconds = data.last_position_seconds
    progress.status = ProgressStatus.in_progress

    if data.watch_percentage >= 90:
        progress.is_completed = True
        progress.status = ProgressStatus.completed
        progress.completed_at = datetime.now(timezone.utc)

    await db.flush()
    return {"status": "updated", "is_completed": progress.is_completed}
