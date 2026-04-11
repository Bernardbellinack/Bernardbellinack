import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.progress import ProgressStatus


class ProgressResponse(BaseModel):
    id: uuid.UUID
    student_id: uuid.UUID
    lesson_id: uuid.UUID
    status: ProgressStatus
    watch_percentage: float
    last_position_seconds: int
    is_completed: bool
    time_spent_minutes: int
    completed_at: datetime | None = None
    updated_at: datetime

    class Config:
        from_attributes = True


class CourseProgressSummary(BaseModel):
    course_id: uuid.UUID
    course_title: str
    total_lessons: int
    completed_lessons: int
    completion_percentage: float
    total_points_earned: int
    time_spent_minutes: int
    enrolled_at: datetime
    completed_at: datetime | None = None


class AnalyticsSummary(BaseModel):
    total_students: int
    total_courses: int
    total_enrollments: int
    average_completion_rate: float
    active_students_last_30_days: int


class CourseAnalytics(BaseModel):
    course_id: uuid.UUID
    course_title: str
    enrollment_count: int
    completion_rate: float
    average_score: float
    average_watch_time_minutes: float


class StudentActivityData(BaseModel):
    date: str
    lessons_completed: int
    exercises_completed: int
    time_spent_minutes: int


class PerformanceData(BaseModel):
    course_title: str
    average_score: float
    exercises_attempted: int
    exercises_correct: int
