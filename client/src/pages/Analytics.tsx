import { useAuth } from "@/_core/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, Target, Zap } from "lucide-react";

export default function Analytics() {
  const { user } = useAuth();
  const tasksQuery = trpc.tasks.list.useQuery();
  const subjectsQuery = trpc.subjects.list.useQuery();
  const pomodoroQuery = trpc.pomodoro.list.useQuery();

  const tasks = tasksQuery.data || [];
  const subjects = subjectsQuery.data || [];
  const pomodoroSessions = pomodoroQuery.data || [];

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalFocusMinutes = pomodoroSessions.reduce((sum, session) => sum + session.totalFocusMinutes, 0);
  const totalFocusHours = Math.round(totalFocusMinutes / 60);

  // Data for completion rate by subject
  const completionBySubject = subjects.map((subject) => {
    const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
    const completedCount = subjectTasks.filter((t) => t.isCompleted).length;
    const rate = subjectTasks.length > 0 ? Math.round((completedCount / subjectTasks.length) * 100) : 0;
    return {
      name: subject.name,
      value: rate,
      completed: completedCount,
      total: subjectTasks.length,
      color: subject.color,
    };
  });

  // Data for time spent per subject (from Pomodoro sessions)
  const timePerSubject = subjects.map((subject) => {
    const subjectSessions = pomodoroSessions.filter((s) => s.subjectId === subject.id);
    const totalMinutes = subjectSessions.reduce((sum, session) => sum + session.totalFocusMinutes, 0);
    return {
      name: subject.name,
      minutes: totalMinutes,
      hours: Math.round(totalMinutes / 60 * 10) / 10,
      color: subject.color,
    };
  });

  // Weekly productivity trend (last 7 days)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });

    const daySessions = pomodoroSessions.filter((session) => {
      const sessionDate = new Date(session.date);
      return (
        sessionDate.getFullYear() === date.getFullYear() &&
        sessionDate.getMonth() === date.getMonth() &&
        sessionDate.getDate() === date.getDate()
      );
    });

    const dayTasks = tasks.filter((task) => {
      if (!task.completedAt) return false;
      const completedDate = new Date(task.completedAt);
      return (
        completedDate.getFullYear() === date.getFullYear() &&
        completedDate.getMonth() === date.getMonth() &&
        completedDate.getDate() === date.getDate()
      );
    });

    return {
      date: dateStr,
      focusMinutes: daySessions.reduce((sum, s) => sum + s.totalFocusMinutes, 0),
      tasksCompleted: dayTasks.length,
    };
  });

  // Priority distribution
  const priorityDistribution = [
    {
      name: "High",
      value: tasks.filter((t) => t.priority === "high").length,
      color: "#ef4444",
    },
    {
      name: "Medium",
      value: tasks.filter((t) => t.priority === "medium").length,
      color: "#f59e0b",
    },
    {
      name: "Low",
      value: tasks.filter((t) => t.priority === "low").length,
      color: "#10b981",
    },
  ];

  const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#06b6d4"];

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-poppins font-bold mb-2">Analytics & Progress</h1>
          <p className="text-muted-foreground">Track your productivity and study patterns</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completion Rate</p>
                <p className="text-3xl font-bold text-foreground">{completionRate}%</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {completedTasks} of {totalTasks} tasks
                </p>
              </div>
              <Target className="w-8 h-8 text-primary opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Focus Time</p>
                <p className="text-3xl font-bold text-foreground">{totalFocusHours}h</p>
                <p className="text-xs text-muted-foreground mt-2">{totalFocusMinutes} minutes</p>
              </div>
              <Zap className="w-8 h-8 text-accent opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pomodoro Sessions</p>
                <p className="text-3xl font-bold text-foreground">{pomodoroSessions.length}</p>
                <p className="text-xs text-muted-foreground mt-2">Total sessions</p>
              </div>
              <TrendingUp className="w-8 h-8 text-secondary opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg. Focus</p>
                <p className="text-3xl font-bold text-foreground">
                  {pomodoroSessions.length > 0 ? Math.round(totalFocusMinutes / pomodoroSessions.length) : 0}
                </p>
                <p className="text-xs text-muted-foreground mt-2">minutes per session</p>
              </div>
              <Target className="w-8 h-8 text-destructive opacity-50" />
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Completion Rate by Subject */}
          <div className="memphis-card">
            <h3 className="font-semibold text-lg mb-6">Completion Rate by Subject</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={completionBySubject}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="value" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Priority Distribution */}
          <div className="memphis-card">
            <h3 className="font-semibold text-lg mb-6">Task Priority Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Time Spent Per Subject */}
        {timePerSubject.some((s) => s.minutes > 0) && (
          <div className="memphis-card mb-8">
            <h3 className="font-semibold text-lg mb-6">Study Time per Subject</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={timePerSubject}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: "Hours", angle: -90, position: "insideLeft" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => `${value}h`}
                />
                <Bar dataKey="hours" fill="var(--secondary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Weekly Productivity Trend */}
        <div className="memphis-card">
          <h3 className="font-semibold text-lg mb-6">Weekly Productivity Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" label={{ value: "Focus (min)", angle: -90, position: "insideLeft" }} />
              <YAxis yAxisId="right" orientation="right" label={{ value: "Tasks", angle: 90, position: "insideRight" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="focusMinutes" stroke="var(--primary)" name="Focus Minutes" />
              <Line yAxisId="right" type="monotone" dataKey="tasksCompleted" stroke="var(--secondary)" name="Tasks Completed" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
