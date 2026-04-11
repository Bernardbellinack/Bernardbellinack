"use client";
import { useEffect } from "react";
import { useRequireAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store";
import { fetchMyCourseProgress, fetchMyActivity } from "@/store/progressSlice";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import ProgressBar from "@/components/ui/Progress";
import { ActivityChart, ProgressChart } from "@/components/analytics/AnalyticsCharts";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Clock, BookOpen, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import { formatDuration } from "@/lib/utils";

export default function DashboardPage() {
  const { user, isLoading } = useRequireAuth();
  const dispatch = useAppDispatch();
  const { courseProgress, activityData } = useAppSelector((s) => s.progress);

  useEffect(() => {
    if (user) {
      dispatch(fetchMyCourseProgress());
      dispatch(fetchMyActivity(30));
    }
  }, [user, dispatch]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const totalPoints = courseProgress.reduce((s, c) => s + c.total_points_earned, 0);
  const totalTime = courseProgress.reduce((s, c) => s + c.time_spent_minutes, 0);
  const completedCourses = courseProgress.filter((c) => c.completion_percentage >= 100).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6 max-w-5xl">
          {/* Welcome */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.full_name?.split(" ")[0] ?? user?.username}!
            </h1>
            <p className="text-sm text-gray-500 mt-1">Keep up the great work. Here&apos;s your progress overview.</p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, label: "Enrolled Courses", value: courseProgress.length, color: "text-brand-600" },
              { icon: Star,     label: "Points Earned",    value: totalPoints,           color: "text-warning-600" },
              { icon: Clock,    label: "Time Spent",       value: formatDuration(totalTime), color: "text-success-700" },
              { icon: TrendingUp, label: "Completed",      value: completedCourses,      color: "text-brand-700" },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label}>
                  <CardContent className="py-4 flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Icon size={18} className={s.color} />
                    </div>
                    <div>
                      <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-gray-500">{s.label}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Charts */}
          {activityData.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              <ActivityChart data={activityData} />
              {courseProgress.length > 0 && <ProgressChart data={courseProgress} />}
            </div>
          )}

          {/* In-progress courses */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900">Continue Learning</h2>
            </CardHeader>
            <CardContent>
              {courseProgress.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen size={36} className="mx-auto mb-3 text-gray-300" />
                  <p>You haven&apos;t enrolled in any courses yet.</p>
                  <Link href="/courses" className="text-brand-600 text-sm font-medium hover:underline mt-2 inline-block">
                    Browse courses →
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {courseProgress.slice(0, 5).map((cp) => (
                    <Link
                      key={cp.course_id}
                      href={`/courses/${cp.course_id}`}
                      className="py-4 flex items-center gap-4 hover:bg-gray-50 -mx-4 px-4 rounded-lg transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">{cp.course_title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {cp.completed_lessons}/{cp.total_lessons} lessons • {cp.total_points_earned} pts
                        </p>
                        <ProgressBar value={cp.completion_percentage} className="mt-2" size="sm" color="brand" showPercent />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
