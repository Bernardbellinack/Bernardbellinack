"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchCourses } from "@/store/courseSlice";
import Navbar from "@/components/layout/Navbar";
import CourseCard from "@/components/course/CourseCard";
import Button from "@/components/ui/Button";
import { CourseLevel } from "@/types";

const LEVELS: { value: CourseLevel | ""; label: string }[] = [
  { value: "",             label: "All Levels" },
  { value: "beginner",    label: "Beginner" },
  { value: "intermediate",label: "Intermediate" },
  { value: "advanced",    label: "Advanced" },
];

const CATEGORIES = ["All", "Programming", "Design", "Business", "Science", "Math", "Language", "Health"];

export default function CoursesPage() {
  const dispatch = useAppDispatch();
  const { courses, total, isLoading } = useAppSelector((s) => s.courses);
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [level, setLevel] = useState<CourseLevel | "">("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchCourses({
      page,
      search: search || undefined,
      level: level || undefined,
      category: category !== "All" ? category : undefined,
    }));
  }, [dispatch, page, search, level, category]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header */}
      <div className="bg-brand-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1 className="text-3xl font-bold">Explore Courses</h1>
          {/* Search bar */}
          <div className="relative max-w-lg">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search courses…"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <SlidersHorizontal size={16} className="text-gray-400" />
          {/* Level */}
          <div className="flex gap-2">
            {LEVELS.map((l) => (
              <button
                key={l.value}
                onClick={() => { setLevel(l.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  level === l.value
                    ? "bg-brand-600 text-white border-brand-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-brand-400"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          {/* Category */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  category === c
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-sm text-gray-500 mb-4">{total} courses found</p>

        {/* Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 h-64 animate-pulse" />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            No courses match your filters.
          </div>
        )}

        {/* Pagination */}
        {total > 12 && (
          <div className="flex justify-center gap-2 mt-10">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <span className="px-4 py-1.5 text-sm text-gray-600">Page {page}</span>
            <Button variant="outline" size="sm" disabled={courses.length < 12} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </div>
  );
}
