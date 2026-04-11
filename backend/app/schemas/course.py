import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.course import CourseStatus, CourseLevel
from app.schemas.user import UserPublicProfile


class ModuleBase(BaseModel):
    title: str
    description: str | None = None
    order: int = 0


class ModuleCreate(ModuleBase):
    pass


class ModuleUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    order: int | None = None


class ModuleResponse(ModuleBase):
    id: uuid.UUID
    course_id: uuid.UUID
    created_at: datetime
    lesson_count: int = 0

    class Config:
        from_attributes = True


class CourseBase(BaseModel):
    title: str
    description: str | None = None
    short_description: str | None = None
    level: CourseLevel = CourseLevel.beginner
    category: str | None = None
    tags: list[str] = []
    price: float = 0.0
    is_free: bool = True


class CourseCreate(CourseBase):
    pass


class CourseUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    short_description: str | None = None
    level: CourseLevel | None = None
    category: str | None = None
    tags: list[str] | None = None
    price: float | None = None
    is_free: bool | None = None
    thumbnail_url: str | None = None
    preview_video_url: str | None = None
    status: CourseStatus | None = None


class CourseResponse(CourseBase):
    id: uuid.UUID
    slug: str
    thumbnail_url: str | None = None
    status: CourseStatus
    rating: float
    enrollment_count: int
    duration_hours: float
    instructor_id: uuid.UUID
    instructor: UserPublicProfile | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CourseDetailResponse(CourseResponse):
    modules: list[ModuleResponse] = []


class CourseListResponse(BaseModel):
    courses: list[CourseResponse]
    total: int
    page: int
    page_size: int


class EnrollmentResponse(BaseModel):
    id: uuid.UUID
    course_id: uuid.UUID
    student_id: uuid.UUID
    enrolled_at: datetime
    completion_percentage: float
    completed_at: datetime | None = None

    class Config:
        from_attributes = True
