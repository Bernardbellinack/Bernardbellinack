import uuid
import re
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.course import Course, CourseStatus, Module, Enrollment
from app.models.user import User, UserRole
from app.schemas.course import (
    CourseCreate, CourseUpdate, CourseResponse, CourseDetailResponse,
    CourseListResponse, ModuleCreate, ModuleUpdate, ModuleResponse,
    EnrollmentResponse,
)
from app.api.deps import get_current_user, get_current_teacher, get_current_admin

router = APIRouter(prefix="/courses", tags=["Courses"])


def _slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"[\s_-]+", "-", text)


@router.get("/", response_model=CourseListResponse)
async def list_courses(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=50),
    category: str | None = None,
    level: str | None = None,
    search: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """Public: list published courses with optional filters."""
    query = select(Course).where(Course.status == CourseStatus.published)
    if category:
        query = query.where(Course.category == category)
    if level:
        query = query.where(Course.level == level)
    if search:
        query = query.where(Course.title.ilike(f"%{search}%"))

    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(
        query.options(selectinload(Course.instructor))
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return CourseListResponse(courses=result.scalars().all(), total=total or 0, page=page, page_size=page_size)


@router.get("/my", response_model=CourseListResponse)
async def my_courses(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    """Teacher: list their own courses."""
    query = select(Course).where(Course.instructor_id == current_user.id)
    total = await db.scalar(select(func.count()).select_from(query.subquery()))
    result = await db.execute(query.offset((page - 1) * page_size).limit(page_size))
    return CourseListResponse(courses=result.scalars().all(), total=total or 0, page=page, page_size=page_size)


@router.get("/{course_id}", response_model=CourseDetailResponse)
async def get_course(course_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    """Get course detail with modules."""
    result = await db.execute(
        select(Course)
        .where(Course.id == course_id)
        .options(selectinload(Course.modules), selectinload(Course.instructor))
    )
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    return course


@router.post("/", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
async def create_course(
    data: CourseCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    """Teacher: create a new course (starts as draft)."""
    slug = _slugify(data.title)
    # Ensure unique slug
    existing = await db.scalar(select(Course).where(Course.slug == slug))
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"

    course = Course(**data.model_dump(), slug=slug, instructor_id=current_user.id)
    db.add(course)
    await db.flush()
    return course


@router.patch("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: uuid.UUID,
    data: CourseUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    """Teacher: update their course. Admin can update any course."""
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    if course.instructor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your course")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(course, field, value)
    await db.flush()
    return course


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    if course.instructor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your course")
    await db.delete(course)


# --- Modules ---

@router.post("/{course_id}/modules", response_model=ModuleResponse, status_code=status.HTTP_201_CREATED)
async def create_module(
    course_id: uuid.UUID,
    data: ModuleCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")
    if course.instructor_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your course")

    module = Module(**data.model_dump(), course_id=course_id)
    db.add(module)
    await db.flush()
    return module


@router.patch("/{course_id}/modules/{module_id}", response_model=ModuleResponse)
async def update_module(
    course_id: uuid.UUID,
    module_id: uuid.UUID,
    data: ModuleUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    result = await db.execute(
        select(Module).where(Module.id == module_id, Module.course_id == course_id)
    )
    module = result.scalar_one_or_none()
    if not module:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Module not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(module, field, value)
    await db.flush()
    return module


# --- Enrollments ---

@router.post("/{course_id}/enroll", response_model=EnrollmentResponse, status_code=status.HTTP_201_CREATED)
async def enroll(
    course_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student: enroll in a published course."""
    result = await db.execute(select(Course).where(Course.id == course_id, Course.status == CourseStatus.published))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found")

    existing = await db.scalar(
        select(Enrollment).where(
            Enrollment.student_id == current_user.id,
            Enrollment.course_id == course_id,
        )
    )
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already enrolled")

    enrollment = Enrollment(student_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    course.enrollment_count += 1
    await db.flush()
    return enrollment


@router.get("/{course_id}/enrollments")
async def list_enrollments(
    course_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_teacher),
):
    """Teacher: view enrollments for their course."""
    result = await db.execute(
        select(Enrollment).where(Enrollment.course_id == course_id)
    )
    return result.scalars().all()
