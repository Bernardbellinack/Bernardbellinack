"use client";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { StudentActivityData, CourseProgressSummary, AnalyticsSummary } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

interface ActivityChartProps {
  data: StudentActivityData[];
}

export function ActivityChart({ data }: ActivityChartProps) {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-base font-semibold text-gray-900">Daily Activity (last 30 days)</h3>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTime" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }}
              formatter={(v, name) => [v, name === "time_spent_minutes" ? "Minutes" : name]}
            />
            <Area type="monotone" dataKey="time_spent_minutes" stroke="#3b82f6" fill="url(#colorTime)" strokeWidth={2} name="time_spent_minutes" />
            <Area type="monotone" dataKey="lessons_completed" stroke="#22c55e" fill="none" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface ProgressChartProps {
  data: CourseProgressSummary[];
}

export function ProgressChart({ data }: ProgressChartProps) {
  const chartData = data.map((d) => ({
    name: d.course_title.length > 20 ? d.course_title.slice(0, 18) + "…" : d.course_title,
    completion: Math.round(d.completion_percentage),
    points: d.total_points_earned,
  }));

  return (
    <Card>
      <CardHeader>
        <h3 className="text-base font-semibold text-gray-900">Course Completion</h3>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" />
            <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} formatter={(v) => [`${v}%`, "Completion"]} />
            <Bar dataKey="completion" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface AdminSummaryCardsProps {
  summary: AnalyticsSummary;
}

export function AdminSummaryCards({ summary }: AdminSummaryCardsProps) {
  const stats = [
    { label: "Total Students", value: summary.total_students.toLocaleString(), color: "text-brand-600" },
    { label: "Published Courses", value: summary.total_courses.toLocaleString(), color: "text-success-700" },
    { label: "Total Enrollments", value: summary.total_enrollments.toLocaleString(), color: "text-warning-700" },
    { label: "Avg. Completion", value: `${summary.average_completion_rate}%`, color: "text-brand-700" },
    { label: "Active (30d)", value: summary.active_students_last_30_days.toLocaleString(), color: "text-success-700" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {stats.map((s) => (
        <Card key={s.label}>
          <CardContent className="py-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface CompletionRingProps {
  data: { name: string; value: number }[];
}

export function CompletionRing({ data }: CompletionRingProps) {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-base font-semibold text-gray-900">Enrollment Distribution</h3>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
              {data.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
