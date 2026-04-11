"use client";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/hooks/useAuth";
import { analyticsApi, usersApi, coursesApi } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { AdminSummaryCards, CompletionRing } from "@/components/analytics/AnalyticsCharts";
import { AnalyticsSummary, CourseAnalytics, User } from "@/types";
import { UserCheck, UserX, ShieldCheck, BookOpen, AlertTriangle } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

export default function AdminPage() {
  const { isLoading: authLoading } = useRequireAuth(["admin"]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [courseAnalytics, setCourseAnalytics] = useState<CourseAnalytics[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "courses">("overview");

  useEffect(() => {
    if (!authLoading) {
      analyticsApi.adminSummary().then(({ data }) => setSummary(data));
      analyticsApi.adminCourses().then(({ data }) => setCourseAnalytics(data));
      usersApi.list({ page: 1 }).then(({ data }) => setUsers(data.users ?? []));
    }
  }, [authLoading]);

  const handleToggleUser = async (userId: string, isActive: boolean) => {
    await usersApi.adminUpdate(userId, { is_active: !isActive });
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, is_active: !isActive } : u));
  };

  const handleApproveCourse = async (courseId: string) => {
    await coursesApi.update(courseId, { status: "published" });
  };

  if (authLoading || !summary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview",      icon: ShieldCheck },
    { id: "users",    label: "Users",          icon: UserCheck },
    { id: "courses",  label: "Courses",        icon: BookOpen },
  ] as const;

  const ringData = [
    { name: "Students", value: summary.total_students },
    { name: "Active (30d)", value: summary.active_students_last_30_days },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 space-y-6">
          <div className="flex items-center gap-2">
            <ShieldCheck size={22} className="text-brand-600" />
            <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    activeTab === t.id ? "bg-white text-brand-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* Overview tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <AdminSummaryCards summary={summary} />
              <div className="grid md:grid-cols-2 gap-4">
                <CompletionRing data={ringData} />
                <Card>
                  <CardHeader><h3 className="font-semibold text-gray-900">Top Courses by Enrollment</h3></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {courseAnalytics.slice(0, 5).map((c) => (
                        <div key={c.course_id.toString()} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700 truncate max-w-xs">{c.course_title}</span>
                          <div className="flex items-center gap-3 text-gray-500">
                            <span>{c.enrollment_count} students</span>
                            <span className="text-success-600 font-medium">{c.completion_rate}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Users tab */}
          {activeTab === "users" && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">User Management</h3>
                  <span className="text-sm text-gray-500">{users.length} users</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200">
                      <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                        <th className="pb-3 font-medium">User</th>
                        <th className="pb-3 font-medium">Role</th>
                        <th className="pb-3 font-medium">Joined</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50">
                          <td className="py-3">
                            <div>
                              <p className="font-medium text-gray-900">{u.full_name ?? u.username}</p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                              u.role === "admin"   ? "bg-brand-100 text-brand-700" :
                              u.role === "teacher" ? "bg-purple-100 text-purple-700" :
                              "bg-gray-100 text-gray-600"
                            )}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 text-gray-500">{formatDate(u.created_at)}</td>
                          <td className="py-3">
                            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium",
                              u.is_active ? "bg-success-50 text-success-700" : "bg-error-50 text-error-600"
                            )}>
                              {u.is_active ? "Active" : "Deactivated"}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <Button
                              variant={u.is_active ? "danger" : "secondary"}
                              size="sm"
                              onClick={() => handleToggleUser(u.id, u.is_active)}
                            >
                              {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                              {u.is_active ? "Deactivate" : "Activate"}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Courses tab */}
          {activeTab === "courses" && (
            <Card>
              <CardHeader><h3 className="font-semibold text-gray-900">Course Approvals & Analytics</h3></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-gray-200">
                      <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                        <th className="pb-3 font-medium">Course</th>
                        <th className="pb-3 font-medium text-right">Students</th>
                        <th className="pb-3 font-medium text-right">Completion</th>
                        <th className="pb-3 font-medium text-right">Avg Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {courseAnalytics.map((c) => (
                        <tr key={c.course_id.toString()} className="hover:bg-gray-50">
                          <td className="py-3 font-medium text-gray-900 max-w-xs truncate">{c.course_title}</td>
                          <td className="py-3 text-right text-gray-600">{c.enrollment_count}</td>
                          <td className="py-3 text-right">
                            <span className={cn("font-medium", c.completion_rate >= 70 ? "text-success-600" : "text-warning-600")}>
                              {c.completion_rate}%
                            </span>
                          </td>
                          <td className="py-3 text-right text-gray-600">{c.average_score.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
