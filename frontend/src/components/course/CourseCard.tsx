import Link from "next/link";
import Image from "next/image";
import { Star, Clock, Users, BookOpen, Play } from "lucide-react";
import { Course } from "@/types";
import { cn, formatDuration, levelLabel, levelColor, formatNumber } from "@/lib/utils";

interface CourseCardProps {
  course: Course;
  showEnrollButton?: boolean;
}

export default function CourseCard({ course, showEnrollButton = true }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`} className="group block h-full">
      <div className="h-full flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-brand-200 transition-all duration-200">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-100 overflow-hidden">
          {course.thumbnail_url ? (
            <Image
              src={course.thumbnail_url}
              alt={course.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 gap-2">
              <BookOpen size={36} className="text-brand-300" />
              <span className="text-xs text-brand-400 font-medium">{course.category ?? "Cours"}</span>
            </div>
          )}

          {/* Hover play overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
              <Play size={20} className="text-brand-600 ml-0.5" fill="currentColor" />
            </div>
          </div>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex gap-1.5">
            <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", levelColor(course.level))}>
              {levelLabel(course.level)}
            </span>
          </div>
          {course.is_free && (
            <div className="absolute top-2 right-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#14BF96] text-white shadow-sm">
                Gratuit
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col p-4 gap-2">
          {course.category && (
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
              {course.category}
            </span>
          )}
          <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm leading-snug group-hover:text-brand-700 transition-colors">
            {course.title}
          </h3>
          {course.short_description && (
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{course.short_description}</p>
          )}
          {course.instructor && (
            <p className="text-xs text-gray-400">
              par{" "}
              <span className="font-medium text-gray-600">
                {course.instructor.full_name ?? course.instructor.username}
              </span>
            </p>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Rating + stats */}
          <div className="flex items-center gap-3 text-xs text-gray-500 pt-2 border-t border-gray-50">
            <div className="flex items-center gap-1">
              <Star size={12} className="text-yellow-400 fill-yellow-400" />
              <span className="font-semibold text-gray-700">{course.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users size={12} />
              <span>{formatNumber(course.enrollment_count)}</span>
            </div>
            {course.duration_hours > 0 && (
              <div className="flex items-center gap-1">
                <Clock size={12} />
                <span>{formatDuration(Math.round(course.duration_hours * 60))}</span>
              </div>
            )}
            {showEnrollButton && (
              <span className="ml-auto font-bold text-gray-900 text-sm">
                {course.is_free ? (
                  <span className="text-[#14BF96]">Gratuit</span>
                ) : (
                  `$${course.price.toFixed(2)}`
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
