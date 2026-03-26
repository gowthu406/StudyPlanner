import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Play, Pause, RotateCcw, Settings, Clock, Zap } from "lucide-react";
import { toast } from "sonner";

type SessionState = "idle" | "working" | "breaking" | "longBreak";

export default function Pomodoro() {
  const { user } = useAuth();
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);

  // Settings
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);

  const preferencesQuery = trpc.preferences.get.useQuery();
  const tasksQuery = trpc.tasks.list.useQuery();
  const subjectsQuery = trpc.subjects.list.useQuery();
  const createSessionMutation = trpc.pomodoro.create.useMutation({
    onSuccess: () => {
      toast.success("Pomodoro session saved!");
    },
  });

  const tasks = tasksQuery.data || [];
  const subjects = subjectsQuery.data || [];
  const preferences = preferencesQuery.data;

  // Initialize settings from preferences
  useEffect(() => {
    if (preferences) {
      setWorkMinutes(preferences.workMinutes);
      setBreakMinutes(preferences.breakMinutes);
      setLongBreakMinutes(preferences.longBreakMinutes);
      setTimeLeft(preferences.workMinutes * 60);
    }
  }, [preferences]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      handleSessionComplete();
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const handleSessionComplete = () => {
    setIsRunning(false);

    if (sessionState === "working") {
      // Play notification sound
      playNotificationSound();

      // Save session
      createSessionMutation.mutate({
        taskId: selectedTaskId || undefined,
        subjectId: selectedSubjectId || undefined,
        workMinutes,
        breakMinutes,
        sessionsCompleted: sessionsCompleted + 1,
        totalFocusMinutes: workMinutes,
      });

      setSessionsCompleted((prev) => prev + 1);

      // Determine next state
      if ((sessionsCompleted + 1) % 4 === 0) {
        setSessionState("longBreak");
        setTimeLeft(longBreakMinutes * 60);
        toast.success("Work session complete! Time for a long break.");
      } else {
        setSessionState("breaking");
        setTimeLeft(breakMinutes * 60);
        toast.success("Work session complete! Time for a break.");
      }
    } else if (sessionState === "breaking" || sessionState === "longBreak") {
      playNotificationSound();
      setSessionState("working");
      setTimeLeft(workMinutes * 60);
      toast.success("Break over! Ready for another session?");
    }
  };

  const playNotificationSound = () => {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const handleStart = () => {
    if (sessionState === "idle") {
      setSessionState("working");
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSessionState("idle");
    setTimeLeft(workMinutes * 60);
    setSessionsCompleted(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getStateColor = () => {
    switch (sessionState) {
      case "working":
        return "text-primary";
      case "breaking":
        return "text-secondary";
      case "longBreak":
        return "text-accent";
      default:
        return "text-foreground";
    }
  };

  const getStateLabel = () => {
    switch (sessionState) {
      case "working":
        return "Focus Time";
      case "breaking":
        return "Short Break";
      case "longBreak":
        return "Long Break";
      default:
        return "Ready to start";
    }
  };

  const progressPercentage = (() => {
    const maxTime =
      sessionState === "working"
        ? workMinutes * 60
        : sessionState === "breaking"
          ? breakMinutes * 60
          : longBreakMinutes * 60;
    return ((maxTime - timeLeft) / maxTime) * 100;
  })();

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-poppins font-bold mb-2">Pomodoro Timer</h1>
          <p className="text-muted-foreground">Boost your focus with the Pomodoro Technique</p>
        </div>

        {/* Main Timer */}
        <div className="max-w-2xl mx-auto mb-12">
          <Card className="memphis-card">
            <div className="text-center py-12">
              {/* State Label */}
              <p className="text-sm text-muted-foreground mb-4 uppercase tracking-wider">{getStateLabel()}</p>

              {/* Timer Display */}
              <div className={`text-8xl font-poppins font-bold mb-8 ${getStateColor()} transition-colors`}>
                {formatTime(timeLeft)}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-muted rounded-full h-2 mb-8 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    sessionState === "working"
                      ? "bg-primary"
                      : sessionState === "breaking"
                        ? "bg-secondary"
                        : "bg-accent"
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>

              {/* Session Counter */}
              <div className="mb-8">
                <p className="text-muted-foreground mb-2">Sessions Completed</p>
                <p className="text-3xl font-bold">{sessionsCompleted}</p>
              </div>

              {/* Controls */}
              <div className="flex gap-4 justify-center flex-wrap">
                {!isRunning ? (
                  <Button
                    onClick={handleStart}
                    className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground gap-2 px-8"
                  >
                    <Play className="w-5 h-5" />
                    {sessionState === "idle" ? "Start" : "Resume"}
                  </Button>
                ) : (
                  <Button
                    onClick={handlePause}
                    className="memphis-btn bg-secondary hover:bg-secondary/90 text-secondary-foreground gap-2 px-8"
                  >
                    <Pause className="w-5 h-5" />
                    Pause
                  </Button>
                )}

                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="memphis-btn border-2 border-border gap-2 px-8"
                >
                  <RotateCcw className="w-5 h-5" />
                  Reset
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="memphis-btn border-2 border-border gap-2 px-8"
                    >
                      <Settings className="w-5 h-5" />
                      Settings
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Pomodoro Settings</DialogTitle>
                      <DialogDescription>Customize your Pomodoro intervals</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="work">Work Duration (minutes)</Label>
                        <Input
                          id="work"
                          type="number"
                          value={workMinutes}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 25;
                            setWorkMinutes(val);
                            if (sessionState === "idle") {
                              setTimeLeft(val * 60);
                            }
                          }}
                          className="memphis-input"
                          min="1"
                          max="60"
                        />
                      </div>
                      <div>
                        <Label htmlFor="break">Break Duration (minutes)</Label>
                        <Input
                          id="break"
                          type="number"
                          value={breakMinutes}
                          onChange={(e) => setBreakMinutes(parseInt(e.target.value) || 5)}
                          className="memphis-input"
                          min="1"
                          max="30"
                        />
                      </div>
                      <div>
                        <Label htmlFor="longBreak">Long Break Duration (minutes)</Label>
                        <Input
                          id="longBreak"
                          type="number"
                          value={longBreakMinutes}
                          onChange={(e) => setLongBreakMinutes(parseInt(e.target.value) || 15)}
                          className="memphis-input"
                          min="1"
                          max="60"
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </Card>
        </div>

        {/* Task & Subject Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card className="memphis-card">
            <h3 className="font-semibold text-lg mb-4">Select Task (Optional)</h3>
            <Select value={selectedTaskId?.toString() || ""} onValueChange={(val) => setSelectedTaskId(val ? parseInt(val) : null)}>
              <SelectTrigger className="memphis-input">
                <SelectValue placeholder="Choose a task to focus on" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {tasks
                  .filter((t) => !t.isCompleted)
                  .map((task) => (
                    <SelectItem key={task.id} value={task.id.toString()}>
                      {task.title}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </Card>

          <Card className="memphis-card">
            <h3 className="font-semibold text-lg mb-4">Select Subject (Optional)</h3>
            <Select value={selectedSubjectId?.toString() || ""} onValueChange={(val) => setSelectedSubjectId(val ? parseInt(val) : null)}>
              <SelectTrigger className="memphis-input">
                <SelectValue placeholder="Choose a subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id.toString()}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>
        </div>

        {/* Tips */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="memphis-card">
            <div className="flex gap-3 mb-3">
              <Clock className="w-6 h-6 text-primary flex-shrink-0" />
              <h4 className="font-semibold">25 Minutes Focus</h4>
            </div>
            <p className="text-sm text-muted-foreground">Work with full concentration on a single task for 25 minutes</p>
          </Card>

          <Card className="memphis-card">
            <div className="flex gap-3 mb-3">
              <Zap className="w-6 h-6 text-secondary flex-shrink-0" />
              <h4 className="font-semibold">5 Minute Break</h4>
            </div>
            <p className="text-sm text-muted-foreground">Take a short break to recharge and prepare for the next session</p>
          </Card>

          <Card className="memphis-card">
            <div className="flex gap-3 mb-3">
              <Clock className="w-6 h-6 text-accent flex-shrink-0" />
              <h4 className="font-semibold">Long Break</h4>
            </div>
            <p className="text-sm text-muted-foreground">After 4 sessions, take a longer 15-minute break to fully recharge</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
