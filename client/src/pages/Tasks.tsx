import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Edit2, CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";

export default function Tasks() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "in-progress" | "completed">("all");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subjectId: "",
    priority: "medium" as "low" | "medium" | "high",
    deadline: "",
    estimatedMinutes: "60",
  });

  const utils = trpc.useUtils();
  const tasksQuery = trpc.tasks.list.useQuery();
  const subjectsQuery = trpc.subjects.list.useQuery();

  const createTaskMutation = trpc.tasks.create.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate();
      setIsOpen(false);
      setFormData({
        title: "",
        description: "",
        subjectId: "",
        priority: "medium",
        deadline: "",
        estimatedMinutes: "60",
      });
      toast.success("Task created successfully!");
    },
    onError: () => {
      toast.error("Failed to create task");
    },
  });

  const updateTaskMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate();
      setIsOpen(false);
      setEditingId(null);
      setFormData({
        title: "",
        description: "",
        subjectId: "",
        priority: "medium",
        deadline: "",
        estimatedMinutes: "60",
      });
      toast.success("Task updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update task");
    },
  });

  const deleteTaskMutation = trpc.tasks.delete.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate();
      toast.success("Task deleted successfully!");
    },
    onError: () => {
      toast.error("Failed to delete task");
    },
  });

  const toggleTaskMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate();
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.subjectId) {
      toast.error("Please fill in required fields");
      return;
    }

    const taskData = {
      subjectId: parseInt(formData.subjectId),
      title: formData.title,
      description: formData.description || undefined,
      priority: formData.priority,
      deadline: formData.deadline ? new Date(formData.deadline) : undefined,
      estimatedMinutes: parseInt(formData.estimatedMinutes),
    };

    if (editingId) {
      await updateTaskMutation.mutateAsync({
        id: editingId,
        ...taskData,
      });
    } else {
      await createTaskMutation.mutateAsync(taskData);
    }
  };

  const handleEdit = (task: any) => {
    setEditingId(task.id);
    setFormData({
      title: task.title,
      description: task.description || "",
      subjectId: task.subjectId.toString(),
      priority: task.priority,
      deadline: task.deadline ? new Date(task.deadline).toISOString().split("T")[0] : "",
      estimatedMinutes: task.estimatedMinutes?.toString() || "60",
    });
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTaskMutation.mutate({ id });
    }
  };

  const handleToggleComplete = (task: any) => {
    toggleTaskMutation.mutate({
      id: task.id,
      isCompleted: !task.isCompleted,
      completedAt: !task.isCompleted ? new Date() : undefined,
      status: !task.isCompleted ? "completed" : "pending",
    });
  };

  const tasks = tasksQuery.data || [];
  const subjects = subjectsQuery.data || [];

  const filteredTasks = filterStatus === "all" ? tasks : tasks.filter((t) => t.status === filterStatus);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-destructive/20 text-destructive";
      case "medium":
        return "bg-accent/20 text-accent";
      case "low":
        return "bg-secondary/20 text-secondary";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getSubjectColor = (subjectId: number) => {
    const subject = subjects.find((s) => s.id === subjectId);
    return subject?.color || "#6366f1";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-poppins font-bold mb-2">Tasks</h1>
            <p className="text-muted-foreground">Manage your assignments and study tasks</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    title: "",
                    description: "",
                    subjectId: "",
                    priority: "medium",
                    deadline: "",
                    estimatedMinutes: "60",
                  });
                }}
              >
                <Plus className="w-4 h-4" />
                New Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit Task" : "Create New Task"}</DialogTitle>
                <DialogDescription>Add a new task to your study plan</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Task Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Complete Chapter 5 reading"
                    className="memphis-input"
                  />
                </div>

                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select value={formData.subjectId} onValueChange={(value) => setFormData({ ...formData, subjectId: value })}>
                    <SelectTrigger className="memphis-input">
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id.toString()}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Add any additional details..."
                    className="memphis-input"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={formData.priority} onValueChange={(value: any) => setFormData({ ...formData, priority: value })}>
                      <SelectTrigger className="memphis-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="estimated">Est. Minutes</Label>
                    <Input
                      id="estimated"
                      type="number"
                      value={formData.estimatedMinutes}
                      onChange={(e) => setFormData({ ...formData, estimatedMinutes: e.target.value })}
                      className="memphis-input"
                      min="15"
                      step="15"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="memphis-input"
                  />
                </div>

                <Button type="submit" className="w-full memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground">
                  {editingId ? "Update Task" : "Create Task"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {(["all", "pending", "in-progress", "completed"] as const).map((status) => (
            <Button
              key={status}
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => setFilterStatus(status)}
              className="capitalize"
            >
              {status === "in-progress" ? "In Progress" : status}
            </Button>
          ))}
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <Card className="memphis-card text-center py-12">
              <p className="text-muted-foreground mb-4">No tasks yet. Create one to get started!</p>
              <Button className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground">Create Task</Button>
            </Card>
          ) : (
            filteredTasks.map((task) => (
              <Card key={task.id} className="memphis-card">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className="mt-1 flex-shrink-0 transition-colors hover:text-primary"
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className={`font-semibold text-lg ${task.isCompleted ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </h3>
                      <span className={`memphis-badge text-xs ${getPriorityColor(task.priority)}`}>{task.priority}</span>
                    </div>

                    {task.description && <p className="text-sm text-muted-foreground mb-2">{task.description}</p>}

                    <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getSubjectColor(task.subjectId) }}
                      ></div>
                      <span>{subjects.find((s) => s.id === task.subjectId)?.name}</span>
                      {task.estimatedMinutes && <span>⏱️ {task.estimatedMinutes}m</span>}
                      {task.deadline && <span>📅 {new Date(task.deadline).toLocaleDateString()}</span>}
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(task)}
                      className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
                      title="Edit task"
                    >
                      <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-2 hover:bg-destructive/20 rounded-lg transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
