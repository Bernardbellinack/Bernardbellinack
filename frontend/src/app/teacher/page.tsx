"use client";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchMyCourses } from "@/store/courseSlice";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import CourseForm from "@/components/course/CourseForm";
import { PlusCircle, Users, BookOpen, TrendingUp, Eye } from "lucide-react";
import Link from "next/link";
import { cn, levelLabel, levelColor } from "@/lib/utils";
import { Course } from "@/types";

export default function TeacherDashboard() {
  const { user, isLoading } = useRequireAuth(["teacher", "admin"]);
  const dispatch = useAppDispatch();
  const { myCourses } = useAppSelector((s) => s.courses);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    if (user) dispatch(fetchMyCourses());
  }, [user, dispatch]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full" /></div>;
  }

  const publishedCount = myCourses.filter((c) => c.status === "published").length;
  const totalStudents  = myCourses.reduce((s, c) => s + c.enrollment_count, 0);
  const avgRating      = myCourses.length > 0 ? myCourses.reduce((s, c) => s + c.rating, 0) / myCourses.length : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage your courses and track student progress.</p>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <PlusCircle size={16} /> New Course
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: BookOpen, label: "Total Courses",   value: myCourses.length, color: "text-brand-600" },
              { icon: Users,    label: "Total Students",  value: totalStudents,    color: "text-success-700" },
              { icon: TrendingUp, label: "Avg. Rating",   value: avgRating.toFixed(1) + " ★", color: "text-warning-600" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label}>
                  <CardContent className="py-4 flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg"><Icon size={18} className={s.color} /></div>
                    <div>
                      <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-gray-500">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Courses table */}
          <Card>
            <CardHeader><h2 className="font-semibold text-gray-900">Your Courses</h2></CardHeader>
            <CardContent>
              {myCourses.length === 0 ? (
                <div className="text-center py-12 text-gray-500 space-y-3">
                  <BookOpen size={40} className="mx-auto text-gray-300" />
                  <p>You haven&apos;t created any courses yet.</p>
                  <Button onClick={() => setShowCreateModal(true)} size="sm">
                    <PlusCircle size={14} /> Create your first course
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200">
                      <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                        <th className="pb-3 font-medium">Course</th>
                        <th className="pb-3 font-medium">Level</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium text-right">Students</th>
                        <th className="pb-3 font-medium text-right">Rating</th>
                        <th className="pb-3 font-medium" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {myCourses.map((course: Course) => (
                        <tr key={course.id} className="hover:bg-gray-50">
                          <td className="py-3 font-medium text-gray-900 max-w-xs truncate">{course.title}</td>
                          <td className="py-3">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", levelColor(course.level))}>
                              {levelLabel(course.level)}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                              course.status === "published" ? "bg-success-50 text-success-700" :
                              course.status === "pending_review" ? "bg-warning-50 text-warning-700" :
                              "bg-gray-100 text-gray-600"
                            )}>
                              {course.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="py-3 text-right text-gray-600">{course.enrollment_count.toLocaleString()}</td>
                          <td className="py-3 text-right text-gray-600">{course.rating.toFixed(1)} ★</td>
                          <td className="py-3 text-right">
                            <Link href={`/courses/${course.id}`}>
                              <Button variant="ghost" size="sm"><Eye size={14} /></Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Course" size="lg">
        <CourseForm onSuccess={() => setShowCreateModal(false)} />
      </Modal>
    </div>
  );
}
