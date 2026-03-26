import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, ChevronRight, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";

type ViewType = "daily" | "weekly";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Scheduler() {
  const { user } = useAuth();
  const [viewType, setViewType] = useState<ViewType>("daily");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>("all");

  const tasksQuery = trpc.tasks.list.useQuery();
  const subjectsQuery = trpc.subjects.list.useQuery();
  const updateTaskMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      tasksQuery.refetch();
      toast.success("Task scheduled successfully!");
    },
  });

  const tasks = tasksQuery.data || [];
  const subjects = subjectsQuery.data || [];

  const getTasksForDate = (date: Date) => {
    return tasks.filter((task) => {
      if (!task.scheduledDate) return false;
      const taskDate = new Date(task.scheduledDate);
      return (
        taskDate.getFullYear() === date.getFullYear() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getDate() === date.getDate()
      );
    });
  };

  const getTasksForTimeSlot = (date: Date, timeSlot: string) => {
    const dayTasks = getTasksForDate(date);
    return dayTasks.filter((task) => {
      if (!task.scheduledDate) return false;
      const taskTime = new Date(task.scheduledDate);
      const taskHour = taskTime.getHours().toString().padStart(2, "0");
      return `${taskHour}:00` === timeSlot;
    });
  };

  const handleScheduleTask = (taskId: number, date: Date, timeSlot: string) => {
    const [hour] = timeSlot.split(":");
    const scheduledDate = new Date(date);
    scheduledDate.setHours(parseInt(hour), 0, 0, 0);

    updateTaskMutation.mutate({
      id: taskId,
      scheduledDate,
    });
  };

  const getSubjectColor = (subjectId: number) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject?.color || "#6366f1";
  };

  const getSubjectName = (subjectId: number) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject?.name || "Unknown";
  };

  const handlePrevDate = () => {
    const newDate = new Date(selectedDate);
    if (viewType === "daily") {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() - 7);
    }
    setSelectedDate(newDate);
  };

  const handleNextDate = () => {
    const newDate = new Date(selectedDate);
    if (viewType === "daily") {
      newDate.setDate(newDate.getDate() + 1);
    } else {
      newDate.setDate(newDate.getDate() + 7);
    }
    setSelectedDate(newDate);
  };

  const formatDateRange = () => {
    if (viewType === "daily") {
      return selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    } else {
      const endDate = new Date(selectedDate);
      endDate.setDate(endDate.getDate() + 6);
      return `${selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
    }
  };

  const unscheduledTasks = tasks.filter((t) => !t.scheduledDate && !t.isCompleted);
  const filteredUnscheduledTasks =
    selectedSubjectFilter === "all" ? unscheduledTasks : unscheduledTasks.filter((t) => t.subjectId.toString() === selectedSubjectFilter);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-poppins font-bold mb-2">Smart Scheduler</h1>
            <p className="text-muted-foreground">Plan your study sessions and manage your time</p>
          </div>
          <div className="flex gap-2">
            <Select value={viewType} onValueChange={(value: any) => setViewType(value)}>
              <SelectTrigger className="w-32 memphis-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center justify-between mb-8 memphis-card">
          <Button variant="ghost" size="sm" onClick={handlePrevDate}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">{formatDateRange()}</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={handleNextDate}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Scheduler */}
          <div className="lg:col-span-3">
            {viewType === "daily" ? (
              // Daily View
              <div className="space-y-4">
                {TIME_SLOTS.map((timeSlot) => {
                  const tasksInSlot = getTasksForTimeSlot(selectedDate, timeSlot);
                  return (
                    <div key={timeSlot} className="flex gap-4">
                      <div className="w-20 flex-shrink-0 pt-3">
                        <div className="flex items-center gap-1 text-sm font-semibold">
                          <Clock className="w-4 h-4" />
                          {timeSlot}
                        </div>
                      </div>
                      <div className="flex-1 min-h-20 memphis-card relative">
                        {tasksInSlot.length > 0 ? (
                          <div className="space-y-2">
                            {tasksInSlot.map((task) => (
                              <div
                                key={task.id}
                                className="p-3 rounded-lg text-sm font-medium text-white"
                                style={{ backgroundColor: getSubjectColor(task.subjectId) }}
                              >
                                <div className="font-semibold">{task.title}</div>
                                <div className="text-xs opacity-90">{getSubjectName(task.subjectId)}</div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-muted-foreground text-sm text-center py-6">No tasks scheduled</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              // Weekly View
              <div className="overflow-x-auto">
                <div className="grid grid-cols-8 gap-2 min-w-max">
                  {/* Time column */}
                  <div className="w-20 flex-shrink-0">
                    <div className="h-12 flex items-center justify-center font-semibold text-sm">Time</div>
                    {TIME_SLOTS.map((timeSlot) => (
                      <div key={timeSlot} className="h-20 flex items-center justify-center text-xs font-semibold border-b border-border">
                        {timeSlot}
                      </div>
                    ))}
                  </div>

                  {/* Day columns */}
                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const dayDate = new Date(selectedDate);
                    dayDate.setDate(dayDate.getDate() + dayIndex);
                    return (
                      <div key={dayIndex} className="w-32 flex-shrink-0">
                        <div className="h-12 flex flex-col items-center justify-center border-b border-border">
                          <div className="text-xs text-muted-foreground">{DAYS[dayDate.getDay()]}</div>
                          <div className="font-semibold text-sm">{dayDate.getDate()}</div>
                        </div>
                        {TIME_SLOTS.map((timeSlot) => {
                          const tasksInSlot = getTasksForTimeSlot(dayDate, timeSlot);
                          return (
                            <div key={timeSlot} className="h-20 border-b border-border p-1">
                              {tasksInSlot.length > 0 ? (
                                <div className="space-y-1">
                                  {tasksInSlot.map((task) => (
                                    <div
                                      key={task.id}
                                      className="p-1 rounded text-xs font-medium text-white truncate"
                                      style={{ backgroundColor: getSubjectColor(task.subjectId) }}
                                      title={task.title}
                                    >
                                      {task.title}
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Unscheduled Tasks */}
          <div className="lg:col-span-1">
            <Card className="memphis-card sticky top-8">
              <h3 className="font-semibold text-lg mb-4">Unscheduled Tasks</h3>

              <div className="mb-4">
                <Select value={selectedSubjectFilter} onValueChange={setSelectedSubjectFilter}>
                  <SelectTrigger className="memphis-input text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id.toString()}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredUnscheduledTasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">All tasks scheduled!</p>
                ) : (
                  filteredUnscheduledTasks.map((task) => (
                    <div key={task.id} className="p-3 rounded-lg border-2 border-border hover:border-primary transition-colors cursor-pointer group">
                      <div className="text-sm font-medium mb-2 group-hover:text-primary transition-colors">{task.title}</div>
                      <div className="text-xs text-muted-foreground mb-2">{getSubjectName(task.subjectId)}</div>
                      <div className="flex gap-1 flex-wrap">
                        {TIME_SLOTS.map((timeSlot) => (
                          <button
                            key={timeSlot}
                            onClick={() => handleScheduleTask(task.id, selectedDate, timeSlot)}
                            className="text-xs px-2 py-1 bg-primary/10 hover:bg-primary/20 text-primary rounded transition-colors"
                          >
                            {timeSlot}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
