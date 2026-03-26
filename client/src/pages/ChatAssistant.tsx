import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Send, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hi! I'm your Study Planner AI Assistant. I can help you with:\n\n- **Study Planning**: Create personalized study schedules based on your goals\n- **Time Management**: Get tips on managing your study time effectively\n- **Productivity Tips**: Learn strategies to boost your focus and productivity\n- **Task Recommendations**: Get suggestions on how to prioritize your tasks\n- **Motivation**: Stay motivated with encouragement and progress tracking\n\nWhat would you like help with today?",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const tasksQuery = trpc.tasks.list.useQuery();
  const subjectsQuery = trpc.subjects.list.useQuery();
  const pomodoroQuery = trpc.pomodoro.list.useQuery();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Simulate AI response (in production, this would call an API)
      const response = await generateAIResponse(inputValue);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      toast.error("Failed to get response from AI assistant");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (userInput: string): Promise<string> => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const tasks = tasksQuery.data || [];
    const subjects = subjectsQuery.data || [];
    const pomodoroSessions = pomodoroQuery.data || [];

    const userInputLower = userInput.toLowerCase();

    // Smart responses based on user input
    if (
      userInputLower.includes("schedule") ||
      userInputLower.includes("plan") ||
      userInputLower.includes("organize")
    ) {
      const pendingTasks = tasks.filter((t) => !t.isCompleted);
      return `Based on your ${pendingTasks.length} pending tasks, here's my recommendation:\n\n**Study Schedule Suggestion:**\n\n1. **Prioritize High-Priority Tasks**: Focus on ${
        tasks.filter((t) => t.priority === "high").length
      } high-priority tasks first\n2. **Break Into Pomodoros**: Use the Pomodoro timer to break work into 25-minute focused sessions\n3. **Subject Rotation**: Alternate between your ${subjects.length} subjects to keep things fresh\n4. **Daily Goal**: Aim for 2 hours of focused study time daily\n\n**Next Steps:**\n- Go to the Scheduler to assign tasks to specific time slots\n- Use the Pomodoro timer to track your focus sessions\n- Check Analytics to monitor your progress\n\nWould you like specific recommendations for any particular task or subject?`;
    }

    if (
      userInputLower.includes("pomodoro") ||
      userInputLower.includes("focus") ||
      userInputLower.includes("concentration")
    ) {
      const totalSessions = pomodoroSessions.length;
      const totalFocusMinutes = pomodoroSessions.reduce((sum, s) => sum + s.totalFocusMinutes, 0);
      return `Great question! Here are my **Pomodoro Tips** for maximum productivity:\n\n**Your Pomodoro Stats:**\n- Total sessions: ${totalSessions}\n- Total focus time: ${Math.round(totalFocusMinutes / 60)} hours\n- Average session: ${totalSessions > 0 ? Math.round(totalFocusMinutes / totalSessions) : 25} minutes\n\n**Pro Tips:**\n1. **Eliminate Distractions**: Put your phone away during work sessions\n2. **Set Clear Goals**: Know what you'll accomplish in each 25-minute session\n3. **Take Real Breaks**: Use break time to rest your eyes and stretch\n4. **Adjust Intervals**: If 25 minutes feels too long, start with 15 minutes\n5. **Track Progress**: Monitor your sessions to build consistency\n\n**Recommended Schedule:**\n- 4 Pomodoros = 100 minutes of work\n- Take a 5-minute break after each Pomodoro\n- Take a 15-minute long break after 4 Pomodoros\n\nReady to start a Pomodoro session?`;
    }

    if (
      userInputLower.includes("progress") ||
      userInputLower.includes("analytics") ||
      userInputLower.includes("improvement")
    ) {
      const completionRate =
        tasks.length > 0 ? Math.round((tasks.filter((t) => t.isCompleted).length / tasks.length) * 100) : 0;
      return `Excellent! Let's review your **Progress & Performance**:\n\n**Current Stats:**\n- Task Completion Rate: ${completionRate}%\n- Total Tasks: ${tasks.length}\n- Completed: ${tasks.filter((t) => t.isCompleted).length}\n- Subjects: ${subjects.length}\n\n**Areas to Improve:**\n1. **Consistency**: Try to maintain a daily study routine\n2. **Time Management**: Use the Scheduler to plan ahead\n3. **Subject Balance**: Spread your focus across all subjects\n\n**Recommendations:**\n- Set a daily focus time goal (aim for 2-3 hours)\n- Review your Analytics weekly to track trends\n- Adjust your Pomodoro intervals based on what works best\n- Celebrate small wins to stay motivated!\n\nVisit the Analytics page to see detailed charts and trends. What specific area would you like to improve?`;
    }

    if (
      userInputLower.includes("motivation") ||
      userInputLower.includes("tired") ||
      userInputLower.includes("stuck")
    ) {
      return `I understand! Staying motivated is key to success. Here's my **Motivation Boost**:\n\n**Remember Your Why:**\n- You're building skills that will help you succeed\n- Each task completed is progress toward your goals\n- Consistency beats perfection\n\n**Quick Wins Strategy:**\n1. Start with one small task\n2. Use a Pomodoro session to build momentum\n3. Celebrate the completion\n4. Move to the next task\n\n**Motivation Tips:**\n- Track your progress visually (check your Analytics!)\n- Set realistic daily goals\n- Take breaks to avoid burnout\n- Study with friends or join study groups\n- Reward yourself for milestones\n\n**Today's Challenge:**\nComplete just ONE task from your pending list. That's it! Once you do, you'll feel the momentum.\n\nYou've got this! 💪`;
    }

    if (userInputLower.includes("subject") || userInputLower.includes("course")) {
      return `Great! Let's talk about your **Subjects & Courses**:\n\n**Your Subjects:**\n${subjects.map((s) => `- ${s.name}${s.instructor ? ` (${s.instructor})` : ""}`).join("\n")}\n\n**Subject-Specific Tips:**\n1. **Create a Study Plan**: Dedicate specific days to each subject\n2. **Mix Topics**: Don't study the same subject for too long\n3. **Active Learning**: Use practice problems and quizzes\n4. **Group Similar Tasks**: Study related topics together\n\n**Recommended Approach:**\n- Spend 30-45 minutes per subject per session\n- Rotate between subjects to maintain focus\n- Review previous material regularly\n- Use the Scheduler to organize subject-specific study time\n\nWhich subject would you like help organizing?`;
    }

    // Default response
    return `I appreciate your question! Here's my advice:\n\n**Study Success Formula:**\n1. **Plan**: Use the Scheduler to organize your tasks\n2. **Focus**: Use Pomodoro timer for focused work sessions\n3. **Track**: Monitor your progress in Analytics\n4. **Adjust**: Refine your approach based on what works\n\n**Quick Actions:**\n- 📋 Go to Tasks to see what needs to be done\n- 📅 Use the Scheduler to plan your week\n- ⏱️ Start a Pomodoro session to build momentum\n- 📊 Check Analytics to see your progress\n\n**Remember:**\n- Consistency is more important than intensity\n- Small progress is still progress\n- Take breaks to avoid burnout\n- You're doing great! 🌟\n\nWhat else can I help you with?`;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-poppins font-bold mb-2">AI Study Assistant</h1>
          <p className="text-muted-foreground">Get personalized study recommendations and guidance</p>
        </div>

        {/* Chat Container */}
        <div className="max-w-2xl mx-auto">
          <Card className="memphis-card h-[600px] flex flex-col">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-muted text-foreground rounded-bl-none"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <Streamdown>{message.content}</Streamdown>
                    ) : (
                      <p className="text-sm">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-foreground px-4 py-3 rounded-lg rounded-bl-none flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-border p-4">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask me about study planning, time management, or productivity..."
                  className="memphis-input flex-1"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </Card>

          {/* Quick Suggestions */}
          <div className="mt-8">
            <p className="text-sm text-muted-foreground mb-4">Quick suggestions:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                "Help me plan my week",
                "Pomodoro tips",
                "How to stay motivated",
                "Analyze my progress",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInputValue(suggestion);
                    // Trigger send after setting input
                    setTimeout(() => {
                      const form = document.querySelector("form");
                      form?.dispatchEvent(new Event("submit", { bubbles: true }));
                    }, 0);
                  }}
                  className="memphis-card text-sm font-medium hover:bg-primary/10 transition-colors p-3 text-center"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
