export type UserRole = "student" | "teacher" | "admin";
export type CourseStatus = "draft" | "pending_review" | "published" | "archived";
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type LessonType = "video" | "article" | "exercise";
export type ExerciseType = "multiple_choice" | "numeric" | "text" | "code";
export type ProgressStatus = "not_started" | "in_progress" | "completed";

export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login: string | null;
}

export interface Video {
  id: string;
  youtube_id: string | null;
  cdn_url: string | null;
  thumbnail_url: string | null;
  duration_seconds: number;
}

export interface Article {
  id: string;
  content: string;
  reading_time_minutes: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  lesson_type: LessonType;
  order: number;
  duration_minutes: number;
  is_free_preview: boolean;
  video?: Video;
  article?: Article;
  created_at: string;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  order: number;
  lesson_count: number;
  created_at: string;
}

export interface CourseInstructor {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  thumbnail_url: string | null;
  level: CourseLevel;
  status: CourseStatus;
  price: number;
  is_free: boolean;
  duration_hours: number;
  instructor_id: string;
  instructor: CourseInstructor | null;
  category: string | null;
  tags: string[];
  rating: number;
  enrollment_count: number;
  created_at: string;
  updated_at: string;
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export interface Exercise {
  id: string;
  title: string;
  question: string;
  exercise_type: ExerciseType;
  hint: string | null;
  points: number;
  order: number;
  choices?: string[];
}

export interface AnswerResult {
  exercise_id: string;
  is_correct: boolean;
  points_earned: number;
  correct_answer: string | null;
  explanation: string | null;
  attempt_number: number;
}

export interface Progress {
  id: string;
  student_id: string;
  lesson_id: string;
  status: ProgressStatus;
  watch_percentage: number;
  last_position_seconds: number;
  is_completed: boolean;
  time_spent_minutes: number;
  completed_at: string | null;
  updated_at: string;
}

export interface CourseProgressSummary {
  course_id: string;
  course_title: string;
  total_lessons: number;
  completed_lessons: number;
  completion_percentage: number;
  total_points_earned: number;
  time_spent_minutes: number;
  enrolled_at: string;
  completed_at: string | null;
}

export interface AnalyticsSummary {
  total_students: number;
  total_courses: number;
  total_enrollments: number;
  average_completion_rate: number;
  active_students_last_30_days: number;
}

export interface StudentActivityData {
  date: string;
  lessons_completed: number;
  exercises_completed: number;
  time_spent_minutes: number;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
