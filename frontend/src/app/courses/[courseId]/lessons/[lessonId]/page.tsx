"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { lessonsApi } from "@/lib/api";
import { useRequireAuth } from "@/hooks/useAuth";
import Navbar from "@/components/layout/Navbar";
import VideoPlayer from "@/components/video/VideoPlayer";
import ExerciseEngine from "@/components/exercise/ExerciseEngine";
import { Lesson } from "@/types";
import { BookOpen, FileText, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LessonPage() {
  const { lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { isLoading: authLoading } = useRequireAuth();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    lessonsApi.getById(lessonId).then(({ data }) => {
      setLesson(data);
      setIsLoading(false);
    });
  }, [lessonId]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!lesson) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        {/* Main content */}
        <main className="flex-1 max-w-4xl mx-auto px-4 py-6 space-y-6">
          {/* Lesson title */}
          <div className="flex items-center gap-3">
            {lesson.lesson_type === "video"    && <BookOpen size={18} className="text-brand-400" />}
            {lesson.lesson_type === "article"  && <FileText  size={18} className="text-success-400" />}
            {lesson.lesson_type === "exercise" && <BookOpen  size={18} className="text-warning-400" />}
            <h1 className="text-lg font-semibold">{lesson.title}</h1>
            {completed && <CheckCircle size={18} className="text-success-400 ml-auto" />}
          </div>

          {/* Video lesson */}
          {lesson.lesson_type === "video" && lesson.video && (
            <VideoPlayer
              lessonId={lesson.id}
              youtubeId={lesson.video.youtube_id ?? undefined}
              cdnUrl={lesson.video.cdn_url ?? undefined}
              onComplete={() => setCompleted(true)}
            />
          )}

          {/* Article lesson */}
          {lesson.lesson_type === "article" && lesson.article && (
            <div className="bg-white text-gray-900 rounded-xl p-8 prose prose-sm max-w-none">
              <div dangerouslySetInnerHTML={{ __html: lesson.article.content }} />
            </div>
          )}

          {/* Exercise lesson */}
          {lesson.lesson_type === "exercise" && (
            <div className="space-y-4">
              <ExerciseEngine
                lessonId={lesson.id}
                onAllComplete={(pts) => {
                  setCompleted(true);
                  console.log(`Earned ${pts} points!`);
                }}
              />
            </div>
          )}

          {/* Description */}
          {lesson.description && (
            <div className="bg-gray-800 rounded-xl p-5 text-sm text-gray-300 leading-relaxed">
              {lesson.description}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
