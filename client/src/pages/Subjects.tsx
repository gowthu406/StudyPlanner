import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Edit2, BookOpen } from "lucide-react";
import { toast } from "sonner";

const PRESET_COLORS = [
  "#6366f1", // Indigo
  "#ec4899", // Pink
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#3b82f6", // Blue
  "#8b5cf6", // Violet
  "#06b6d4", // Cyan
  "#ef4444", // Red
];

export default function Subjects() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [formData, setFormData] = useState({
    name: "",
    instructor: "",
    credits: "3",
    notes: "",
  });

  const utils = trpc.useUtils();
  const subjectsQuery = trpc.subjects.list.useQuery();
  const tasksQuery = trpc.tasks.list.useQuery();

  const createSubjectMutation = trpc.subjects.create.useMutation({
    onSuccess: () => {
      utils.subjects.list.invalidate();
      setIsOpen(false);
      setFormData({ name: "", instructor: "", credits: "3", notes: "" });
      setSelectedColor(PRESET_COLORS[0]);
      toast.success("Subject created successfully!");
    },
    onError: () => {
      toast.error("Failed to create subject");
    },
  });

  const updateSubjectMutation = trpc.subjects.update.useMutation({
    onSuccess: () => {
      utils.subjects.list.invalidate();
      setIsOpen(false);
      setEditingId(null);
      setFormData({ name: "", instructor: "", credits: "3", notes: "" });
      setSelectedColor(PRESET_COLORS[0]);
      toast.success("Subject updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update subject");
    },
  });

  const deleteSubjectMutation = trpc.subjects.delete.useMutation({
    onSuccess: () => {
      utils.subjects.list.invalidate();
      toast.success("Subject deleted successfully!");
    },
    onError: () => {
      toast.error("Failed to delete subject");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error("Please enter a subject name");
      return;
    }

    const subjectData = {
      name: formData.name,
      color: selectedColor,
      instructor: formData.instructor || undefined,
      credits: formData.credits ? parseInt(formData.credits) : undefined,
      notes: formData.notes || undefined,
    };

    if (editingId) {
      await updateSubjectMutation.mutateAsync({
        id: editingId,
        ...subjectData,
      });
    } else {
      await createSubjectMutation.mutateAsync(subjectData);
    }
  };

  const handleEdit = (subject: any) => {
    setEditingId(subject.id);
    setFormData({
      name: subject.name,
      instructor: subject.instructor || "",
      credits: subject.credits?.toString() || "3",
      notes: subject.notes || "",
    });
    setSelectedColor(subject.color);
    setIsOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this subject? Associated tasks will also be deleted.")) {
      deleteSubjectMutation.mutate({ id });
    }
  };

  const subjects = subjectsQuery.data || [];
  const tasks = tasksQuery.data || [];

  const getTaskCountForSubject = (subjectId: number) => {
    return tasks.filter((t) => t.subjectId === subjectId).length;
  };

  const getCompletedTaskCountForSubject = (subjectId: number) => {
    return tasks.filter((t) => t.subjectId === subjectId && t.isCompleted).length;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-poppins font-bold mb-2">Subjects</h1>
            <p className="text-muted-foreground">Organize your courses and track progress by subject</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ name: "", instructor: "", credits: "3", notes: "" });
                  setSelectedColor(PRESET_COLORS[0]);
                }}
              >
                <Plus className="w-4 h-4" />
                New Subject
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit Subject" : "Add New Subject"}</DialogTitle>
                <DialogDescription>Create a new course or subject to organize your tasks</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Subject Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Advanced Mathematics"
                    className="memphis-input"
                  />
                </div>

                <div>
                  <Label htmlFor="instructor">Instructor</Label>
                  <Input
                    id="instructor"
                    value={formData.instructor}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                    placeholder="e.g., Dr. Smith"
                    className="memphis-input"
                  />
                </div>

                <div>
                  <Label htmlFor="credits">Credits</Label>
                  <Input
                    id="credits"
                    type="number"
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                    className="memphis-input"
                    min="1"
                    max="6"
                  />
                </div>

                <div>
                  <Label>Color</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`w-10 h-10 rounded-lg transition-all ${
                          selectedColor === color ? "ring-2 ring-offset-2 ring-foreground" : ""
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Add any notes about this subject..."
                    className="memphis-input"
                    rows={3}
                  />
                </div>

                <Button type="submit" className="w-full memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground">
                  {editingId ? "Update Subject" : "Create Subject"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.length === 0 ? (
            <Card className="memphis-card col-span-full text-center py-12">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">No subjects yet. Create one to get started!</p>
              <Button className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground">Create Subject</Button>
            </Card>
          ) : (
            subjects.map((subject) => {
              const taskCount = getTaskCountForSubject(subject.id);
              const completedCount = getCompletedTaskCountForSubject(subject.id);
              const completionRate = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;

              return (
                <Card
                  key={subject.id}
                  className="memphis-card overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: subject.color,
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{subject.name}</h3>
                      {subject.instructor && <p className="text-sm text-muted-foreground">{subject.instructor}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(subject)}
                        className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
                        title="Edit subject"
                      >
                        <Edit2 className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                      </button>
                      <button
                        onClick={() => handleDelete(subject.id)}
                        className="p-2 hover:bg-destructive/20 rounded-lg transition-colors"
                        title="Delete subject"
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                      </button>
                    </div>
                  </div>

                  {subject.notes && <p className="text-sm text-muted-foreground mb-4">{subject.notes}</p>}

                  <div className="space-y-3 pt-4 border-t border-border">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Credits</span>
                      <span className="font-semibold">{subject.credits}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Tasks</span>
                      <span className="font-semibold">
                        {completedCount}/{taskCount}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-semibold">{completionRate}%</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${completionRate}%`,
                          backgroundColor: subject.color,
                        }}
                      ></div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
