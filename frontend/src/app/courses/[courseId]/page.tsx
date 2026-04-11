"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchCourseById } from "@/store/courseSlice";
import { coursesApi } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import Button from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Star, Users, Clock, BookOpen, ChevronDown, ChevronRight, PlayCircle, FileText, PenLine, Award } from "lucide-react";
import { formatDuration, levelLabel, levelColor, cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Module, Lesson } from "@/types";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const dispatch = useAppDispatch();
  const { currentCourse, isLoading } = useAppSelector((s) => s.courses);
  const { isAuthenticated } = useAuth();
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    dispatch(fetchCourseById(courseId));
  }, [courseId, dispatch]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await coursesApi.enroll(courseId);
      setEnrolled(true);
    } finally {
      setEnrolling(false);
    }
  };

  const lessonIcon = (type: string) => {
    if (type === "video")    return <PlayCircle size={14} className="text-brand-500" />;
    if (type === "article")  return <FileText   size={14} className="text-success-600" />;
    return <PenLine size={14} className="text-warning-600" />;
  };

  if (isLoading || !currentCourse) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-32">
          <div className="animate-spin w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  const totalLessons = currentCourse.modules?.reduce((s, m: Module & { lessons?: Lesson[] }) => s + (m.lesson_count || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {currentCourse.category && (
              <span className="text-xs font-medium text-brand-300 uppercase tracking-wide">{currentCourse.category}</span>
            )}
            <h1 className="text-3xl font-bold">{currentCourse.title}</h1>
            <p className="text-gray-300 text-sm leading-relaxed">{currentCourse.short_description || currentCourse.description}</p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
              <span className={cn("px-2 py-0.5 rounded text-xs font-medium", levelColor(currentCourse.level))}>
                {levelLabel(currentCourse.level)}
              </span>
              <div className="flex items-center gap-1">
                <Star size={14} className="text-warning-400 fill-warning-400" />
                <span className="font-medium text-white">{currentCourse.rating.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users size={14} /> {currentCourse.enrollment_count.toLocaleString()} students
              </div>
              {currentCourse.duration_hours > 0 && (
                <div className="flex items-center gap-1">
                  <Clock size={14} /> {formatDuration(Math.round(currentCourse.duration_hours * 60))}
                </div>
              )}
              <div className="flex items-center gap-1">
                <BookOpen size={14} /> {totalLessons} lessons
              </div>
            </div>

            {currentCourse.instructor && (
              <p className="text-sm text-gray-400">
                Created by{" "}
                <span className="text-brand-300 font-medium">
                  {currentCourse.instructor.full_name ?? currentCourse.instructor.username}
                </span>
              </p>
            )}
          </div>

          {/* Enrollment card */}
          <div className="md:col-span-1">
            <Card className="sticky top-20">
              {currentCourse.thumbnail_url && (
                <div className="aspect-video bg-gray-200 overflow-hidden rounded-t-xl">
                  <img src={currentCourse.thumbnail_url} alt={currentCourse.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardContent className="space-y-4">
                <div className="text-2xl font-bold text-gray-900">
                  {currentCourse.is_free ? "Free" : `$${currentCourse.price.toFixed(2)}`}
                </div>
                {enrolled ? (
                  <Link href={`/courses/${courseId}/lessons/${currentCourse.modules?.[0]?.id}`}>
                    <Button className="w-full">Continue Learning</Button>
                  </Link>
                ) : isAuthenticated ? (
                  <Button className="w-full" onClick={handleEnroll} loading={enrolling}>
                    {currentCourse.is_free ? "Enroll for Free" : "Enroll Now"}
                  </Button>
                ) : (
                  <Link href="/login">
                    <Button className="w-full">Sign in to Enroll</Button>
                  </Link>
                )}
                <ul className="space-y-2 text-sm text-gray-600">
                  {[
                    `${totalLessons} lessons`,
                    `${formatDuration(Math.round(currentCourse.duration_hours * 60))} of content`,
                    "Certificate of completion",
                    "Lifetime access",
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <Award size={14} className="text-brand-500 shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Curriculum */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Course Curriculum</h2>
        <div className="space-y-2 max-w-3xl">
          {currentCourse.modules?.map((module) => (
            <div key={module.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              <button
                onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {expandedModule === module.id
                    ? <ChevronDown size={16} className="text-gray-400" />
                    : <ChevronRight size={16} className="text-gray-400" />
                  }
                  <span className="font-medium text-sm text-gray-900">{module.title}</span>
                </div>
                <span className="text-xs text-gray-500">{module.lesson_count} lessons</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
