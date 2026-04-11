import Link from "next/link";
import Image from "next/image";
import { Star, Clock, Users, BookOpen } from "lucide-react";
import { Course } from "@/types";
import { Card } from "@/components/ui/Card";
import { cn, formatDuration, levelLabel, levelColor, formatNumber } from "@/lib/utils";

interface CourseCardProps {
  course: Course;
  showEnrollButton?: boolean;
}

export default function CourseCard({ course, showEnrollButton = true }: CourseCardProps) {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card hover className="overflow-hidden h-full flex flex-col group">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-100 overflow-hidden">
          {course.thumbnail_url ? (
            <Image
              src={course.thumbnail_url}
              alt={course.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-brand-50">
              <BookOpen size={40} className="text-brand-300" />
            </div>
          )}
          <div className="absolute top-2 left-2">
            <span className={cn("text-xs font-medium px-2 py-1 rounded-full", levelColor(course.level))}>
              {levelLabel(course.level)}
            </span>
          </div>
          {course.is_free && (
            <div className="absolute top-2 right-2">
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-success-50 text-success-700">Free</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col gap-2">
          {course.category && (
            <span className="text-xs font-medium text-brand-600 uppercase tracking-wide">{course.category}</span>
          )}
          <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm leading-snug group-hover:text-brand-700 transition-colors">
            {course.title}
          </h3>
          {course.short_description && (
            <p className="text-xs text-gray-500 line-clamp-2">{course.short_description}</p>
          )}
          {course.instructor && (
            <p className="text-xs text-gray-500">
              by <span className="font-medium">{course.instructor.full_name ?? course.instructor.username}</span>
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-3 text-xs text-gray-500 pt-1 mt-auto">
            <div className="flex items-center gap-1">
              <Star size={12} className="text-warning-500 fill-warning-500" />
              <span className="font-medium text-gray-700">{course.rating.toFixed(1)}</span>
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
          </div>

          {/* Price */}
          {showEnrollButton && (
            <div className="pt-2 border-t border-gray-100">
              <span className="font-bold text-gray-900">
                {course.is_free ? "Free" : `$${course.price.toFixed(2)}`}
              </span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
