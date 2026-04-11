import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from app.models.user import User
from app.models.course import Course, Enrollment
from app.models.lesson import Lesson
from app.models.exercise import ExerciseAnswer
from app.models.progress import Progress
from app.schemas.progress import (
    AnalyticsSummary,
    CourseAnalytics,
    StudentActivityData,
    PerformanceData,
)


async def get_admin_summary(db: AsyncSession) -> AnalyticsSummary:
    total_students = await db.scalar(select(func.count(User.id)).where(User.role == "student"))
    total_courses = await db.scalar(select(func.count(Course.id)).where(Course.status == "published"))
    total_enrollments = await db.scalar(select(func.count(Enrollment.id)))

    avg_completion = await db.scalar(
        select(func.avg(Enrollment.completion_percentage))
    ) or 0.0

    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    active_students = await db.scalar(
        select(func.count(func.distinct(Progress.student_id))).where(
            Progress.updated_at >= thirty_days_ago
        )
    )

    return AnalyticsSummary(
        total_students=total_students or 0,
        total_courses=total_courses or 0,
        total_enrollments=total_enrollments or 0,
        average_completion_rate=round(float(avg_completion), 2),
        active_students_last_30_days=active_students or 0,
    )


async def get_course_analytics(db: AsyncSession) -> list[CourseAnalytics]:
    courses = await db.execute(
        select(Course).where(Course.status == "published").limit(50)
    )
    courses = courses.scalars().all()

    result = []
    for course in courses:
        enrollment_count = await db.scalar(
            select(func.count(Enrollment.id)).where(Enrollment.course_id == course.id)
        ) or 0

        completed = await db.scalar(
            select(func.count(Enrollment.id)).where(
                and_(Enrollment.course_id == course.id, Enrollment.completion_percentage >= 100)
            )
        ) or 0

        completion_rate = (completed / enrollment_count * 100) if enrollment_count > 0 else 0.0

        avg_score = await db.scalar(
            select(func.avg(ExerciseAnswer.points_earned)).join(
                Progress, ExerciseAnswer.student_id == Progress.student_id
            )
        ) or 0.0

        result.append(CourseAnalytics(
            course_id=course.id,
            course_title=course.title,
            enrollment_count=enrollment_count,
            completion_rate=round(completion_rate, 2),
            average_score=round(float(avg_score), 2),
            average_watch_time_minutes=0.0,
        ))

    return result


async def get_student_activity(
    student_id: uuid.UUID,
    days: int,
    db: AsyncSession,
) -> list[StudentActivityData]:
    result = []
    for i in range(days - 1, -1, -1):
        day = datetime.now(timezone.utc) - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)

        lessons_done = await db.scalar(
            select(func.count(Progress.id)).where(
                and_(
                    Progress.student_id == student_id,
                    Progress.is_completed == True,
                    Progress.completed_at >= day_start,
                    Progress.completed_at < day_end,
                )
            )
        ) or 0

        exercises_done = await db.scalar(
            select(func.count(ExerciseAnswer.id)).where(
                and_(
                    ExerciseAnswer.student_id == student_id,
                    ExerciseAnswer.submitted_at >= day_start,
                    ExerciseAnswer.submitted_at < day_end,
                )
            )
        ) or 0

        time_spent = await db.scalar(
            select(func.sum(Progress.time_spent_minutes)).where(
                and_(
                    Progress.student_id == student_id,
                    Progress.updated_at >= day_start,
                    Progress.updated_at < day_end,
                )
            )
        ) or 0

        result.append(StudentActivityData(
            date=day.strftime("%Y-%m-%d"),
            lessons_completed=lessons_done,
            exercises_completed=exercises_done,
            time_spent_minutes=time_spent,
        ))

    return result
