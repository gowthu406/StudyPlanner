import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { BookOpen, CheckCircle2, Clock, Zap } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const { user, isAuthenticated, loading } = useAuth();
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalSubjects: 0,
    todayFocusMinutes: 0,
  });

  // Fetch data for authenticated users
  const tasksQuery = trpc.tasks.list.useQuery(undefined, { enabled: isAuthenticated });
  const subjectsQuery = trpc.subjects.list.useQuery(undefined, { enabled: isAuthenticated });
  const pomodoroQuery = trpc.pomodoro.today.useQuery(undefined, { enabled: isAuthenticated });

  useEffect(() => {
    if (tasksQuery.data && subjectsQuery.data && pomodoroQuery.data) {
      const completedCount = tasksQuery.data.filter((t) => t.isCompleted).length;
      const totalFocusMinutes = pomodoroQuery.data.reduce((sum, session) => sum + session.totalFocusMinutes, 0);

      setStats({
        totalTasks: tasksQuery.data.length,
        completedTasks: completedCount,
        totalSubjects: subjectsQuery.data.length,
        todayFocusMinutes: totalFocusMinutes,
      });
    }
  }, [tasksQuery.data, subjectsQuery.data, pomodoroQuery.data]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
        <div className="max-w-2xl text-center space-y-8">
          {/* Memphis Decorative Elements */}
          <div className="relative h-32 mb-8">
            <div className="absolute top-0 left-10 w-20 h-20 bg-accent rounded-full opacity-80 animate-memphis-float"></div>
            <div className="absolute top-8 right-20 w-16 h-16 bg-secondary opacity-70 animate-memphis-pulse" style={{ clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)" }}></div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-6 bg-primary opacity-60 rounded-full"></div>
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-poppins font-bold text-foreground">
              Study Planner <span className="memphis-gradient-text">Pro</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Your intelligent companion for academic success. Manage tasks, track progress, and master your study time with AI-powered insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-12">
            <div className="memphis-card">
              <div className="flex items-center gap-3 mb-3">
                <BookOpen className="w-6 h-6 text-secondary" />
                <h3 className="font-semibold text-lg">Smart Task Management</h3>
              </div>
              <p className="text-sm text-muted-foreground">Organize assignments by subject with priority levels and deadlines</p>
            </div>

            <div className="memphis-card">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-6 h-6 text-accent" />
                <h3 className="font-semibold text-lg">Pomodoro Timer</h3>
              </div>
              <p className="text-sm text-muted-foreground">Boost focus with customizable work/break intervals and tracking</p>
            </div>

            <div className="memphis-card">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 className="w-6 h-6 text-primary" />
                <h3 className="font-semibold text-lg">Progress Analytics</h3>
              </div>
              <p className="text-sm text-muted-foreground">Visualize completion rates and productivity trends over time</p>
            </div>

            <div className="memphis-card">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="w-6 h-6 text-destructive" />
                <h3 className="font-semibold text-lg">AI Assistant</h3>
              </div>
              <p className="text-sm text-muted-foreground">Get personalized study recommendations and time management tips</p>
            </div>
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              size="lg"
              className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="memphis-btn border-2 border-primary text-primary hover:bg-primary/10"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard View
  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-poppins font-bold mb-2">
            Welcome back, <span className="memphis-gradient-text">{user?.name || "Student"}!</span>
          </h1>
          <p className="text-muted-foreground text-lg">Let's make today productive</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Tasks</p>
                <p className="text-3xl font-bold text-foreground">{stats.totalTasks}</p>
              </div>
              <BookOpen className="w-8 h-8 text-secondary opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-3xl font-bold text-foreground">{stats.completedTasks}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-primary opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Subjects</p>
                <p className="text-3xl font-bold text-foreground">{stats.totalSubjects}</p>
              </div>
              <BookOpen className="w-8 h-8 text-accent opacity-50" />
            </div>
          </div>

          <div className="memphis-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Today's Focus</p>
                <p className="text-3xl font-bold text-foreground">{stats.todayFocusMinutes}m</p>
              </div>
              <Clock className="w-8 h-8 text-destructive opacity-50" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="memphis-card cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold">View Tasks</h3>
                <p className="text-sm text-muted-foreground">Manage your assignments</p>
              </div>
            </div>
          </Card>

          <Card className="memphis-card cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Start Pomodoro</h3>
                <p className="text-sm text-muted-foreground">Focus for 25 minutes</p>
              </div>
            </div>
          </Card>

          <Card className="memphis-card cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold">View Analytics</h3>
                <p className="text-sm text-muted-foreground">Track your progress</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
