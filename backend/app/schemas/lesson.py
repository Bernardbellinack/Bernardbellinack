import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.lesson import LessonType


class VideoCreate(BaseModel):
    youtube_id: str | None = None
    cdn_url: str | None = None
    thumbnail_url: str | None = None
    duration_seconds: int = 0
    transcript: str | None = None


class VideoResponse(BaseModel):
    id: uuid.UUID
    youtube_id: str | None = None
    cdn_url: str | None = None
    thumbnail_url: str | None = None
    duration_seconds: int

    class Config:
        from_attributes = True


class ArticleCreate(BaseModel):
    content: str
    reading_time_minutes: int = 0


class ArticleResponse(BaseModel):
    id: uuid.UUID
    content: str
    reading_time_minutes: int

    class Config:
        from_attributes = True


class LessonBase(BaseModel):
    title: str
    description: str | None = None
    lesson_type: LessonType
    order: int = 0
    duration_minutes: int = 0
    is_free_preview: bool = False


class LessonCreate(LessonBase):
    video: VideoCreate | None = None
    article: ArticleCreate | None = None


class LessonUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    order: int | None = None
    duration_minutes: int | None = None
    is_free_preview: bool | None = None


class LessonResponse(LessonBase):
    id: uuid.UUID
    module_id: uuid.UUID
    created_at: datetime
    video: VideoResponse | None = None
    article: ArticleResponse | None = None

    class Config:
        from_attributes = True


class VideoProgressUpdate(BaseModel):
    watch_percentage: float
    last_position_seconds: int
