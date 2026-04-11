import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.user import User
from app.schemas.progress import (
    AnalyticsSummary,
    CourseAnalytics,
    StudentActivityData,
    CourseProgressSummary,
)
from app.services.analytics_service import (
    get_admin_summary,
    get_course_analytics,
    get_student_activity,
)
from app.api.deps import get_current_user, get_current_admin
from sqlalchemy import select, func
from app.models.course import Enrollment, Course
from app.models.exercise import ExerciseAnswer
from app.models.progress import Progress
from app.models.lesson import Lesson

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/admin/summary", response_model=AnalyticsSummary)
async def admin_summary(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Admin: platform-wide analytics summary."""
    return await get_admin_summary(db)


@router.get("/admin/courses", response_model=list[CourseAnalytics])
async def admin_course_analytics(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    """Admin: per-course analytics."""
    return await get_course_analytics(db)


@router.get("/me/activity", response_model=list[StudentActivityData])
async def my_activity(
    days: int = Query(30, ge=7, le=365),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student: my daily activity for the past N days."""
    return await get_student_activity(current_user.id, days, db)


@router.get("/me/courses", response_model=list[CourseProgressSummary])
async def my_course_progress(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student: progress summary for all enrolled courses."""
    enrollments = await db.execute(
        select(Enrollment, Course)
        .join(Course, Enrollment.course_id == Course.id)
        .where(Enrollment.student_id == current_user.id)
    )

    result = []
    for enrollment, course in enrollments.all():
        total_lessons = await db.scalar(
            select(func.count(Lesson.id)).join(
                Lesson.module
            ).where(Lesson.module.has(course_id=course.id))
        ) or 0

        completed_lessons = await db.scalar(
            select(func.count(Progress.id)).where(
                Progress.student_id == current_user.id,
                Progress.is_completed == True,
            )
        ) or 0

        total_points = await db.scalar(
            select(func.sum(ExerciseAnswer.points_earned)).where(
                ExerciseAnswer.student_id == current_user.id,
            )
        ) or 0

        time_spent = await db.scalar(
            select(func.sum(Progress.time_spent_minutes)).where(
                Progress.student_id == current_user.id,
            )
        ) or 0

        completion_pct = (completed_lessons / total_lessons * 100) if total_lessons > 0 else 0.0

        result.append(CourseProgressSummary(
            course_id=course.id,
            course_title=course.title,
            total_lessons=total_lessons,
            completed_lessons=completed_lessons,
            completion_percentage=round(completion_pct, 2),
            total_points_earned=total_points,
            time_spent_minutes=time_spent,
            enrolled_at=enrollment.enrolled_at,
            completed_at=enrollment.completed_at,
        ))

    return result
