import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { User, Settings, Bell, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "preferences" | "notifications">("profile");

  // Preferences state
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(120);
  const [darkMode, setDarkMode] = useState(false);

  // Notification state
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);

  const preferencesQuery = trpc.preferences.get.useQuery();
  const updatePreferencesMutation = trpc.preferences.update.useMutation({
    onSuccess: () => {
      toast.success("Preferences updated!");
    },
    onError: () => {
      toast.error("Failed to update preferences");
    },
  });

  const preferences = preferencesQuery.data;

  // Initialize from preferences
  useEffect(() => {
    if (preferences) {
      setWorkMinutes(preferences.workMinutes);
      setBreakMinutes(preferences.breakMinutes);
      setLongBreakMinutes(preferences.longBreakMinutes);
      setDailyGoalMinutes(preferences.dailyGoalMinutes);
      setDarkMode(preferences.darkMode);
      setEmailNotifications(preferences.emailNotifications);
      setInAppNotifications(preferences.inAppNotifications);
    }
  }, [preferences]);

  const handleSavePreferences = () => {
    updatePreferencesMutation.mutate({
      workMinutes,
      breakMinutes,
      longBreakMinutes,
      dailyGoalMinutes,
      darkMode,
      emailNotifications,
      inAppNotifications,
    });
  };

  const handleLogout = async () => {
    if (confirm("Are you sure you want to log out?")) {
      await logout();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-poppins font-bold mb-2">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="memphis-card space-y-2">
              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "profile"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  <span>Profile</span>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("preferences")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "preferences"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  <span>Preferences</span>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("notifications")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "notifications"
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  <span>Notifications</span>
                </div>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <Card className="memphis-card">
                <h2 className="text-2xl font-semibold mb-6">Profile Information</h2>

                <div className="space-y-6">
                  {/* Avatar Section */}
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-2xl">
                      {user?.name?.charAt(0).toUpperCase() || "S"}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{user?.name || "Student"}</h3>
                      <p className="text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm text-muted-foreground">Full Name</Label>
                        <p className="text-lg font-medium">{user?.name || "Not provided"}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Email</Label>
                        <p className="text-lg font-medium">{user?.email || "Not provided"}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Login Method</Label>
                        <p className="text-lg font-medium capitalize">{user?.loginMethod || "Not provided"}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Member Since</Label>
                        <p className="text-lg font-medium">
                          {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border pt-6">
                    <Button
                      onClick={handleLogout}
                      className="memphis-btn bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <Card className="memphis-card">
                <h2 className="text-2xl font-semibold mb-6">Study Preferences</h2>

                <div className="space-y-6">
                  {/* Pomodoro Settings */}
                  <div className="border-b border-border pb-6">
                    <h3 className="font-semibold text-lg mb-4">Pomodoro Timer</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="work">Work Duration (minutes)</Label>
                        <Input
                          id="work"
                          type="number"
                          value={workMinutes}
                          onChange={(e) => setWorkMinutes(parseInt(e.target.value) || 25)}
                          className="memphis-input mt-2"
                          min="1"
                          max="60"
                        />
                      </div>
                      <div>
                        <Label htmlFor="break">Short Break (minutes)</Label>
                        <Input
                          id="break"
                          type="number"
                          value={breakMinutes}
                          onChange={(e) => setBreakMinutes(parseInt(e.target.value) || 5)}
                          className="memphis-input mt-2"
                          min="1"
                          max="30"
                        />
                      </div>
                      <div>
                        <Label htmlFor="longBreak">Long Break (minutes)</Label>
                        <Input
                          id="longBreak"
                          type="number"
                          value={longBreakMinutes}
                          onChange={(e) => setLongBreakMinutes(parseInt(e.target.value) || 15)}
                          className="memphis-input mt-2"
                          min="1"
                          max="60"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Study Goals */}
                  <div className="border-b border-border pb-6">
                    <h3 className="font-semibold text-lg mb-4">Daily Study Goal</h3>
                    <div>
                      <Label htmlFor="goal">Target Focus Time (minutes per day)</Label>
                      <Input
                        id="goal"
                        type="number"
                        value={dailyGoalMinutes}
                        onChange={(e) => setDailyGoalMinutes(parseInt(e.target.value) || 120)}
                        className="memphis-input mt-2"
                        min="30"
                        max="480"
                        step="30"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        {Math.round(dailyGoalMinutes / 60)} hours per day
                      </p>
                    </div>
                  </div>

                  {/* Theme Settings */}
                  <div>
                    <h3 className="font-semibold text-lg mb-4">Appearance</h3>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Dark Mode</Label>
                        <p className="text-sm text-muted-foreground">Use dark theme for comfortable studying at night</p>
                      </div>
                      <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                    </div>
                  </div>

                  {/* Save Button */}
                  <div className="border-t border-border pt-6">
                    <Button
                      onClick={handleSavePreferences}
                      className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground"
                      disabled={updatePreferencesMutation.isPending}
                    >
                      {updatePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <Card className="memphis-card">
                <h2 className="text-2xl font-semibold mb-6">Notification Settings</h2>

                <div className="space-y-6">
                  {/* Email Notifications */}
                  <div className="border-b border-border pb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">Email Notifications</h3>
                        <p className="text-sm text-muted-foreground">Receive reminders and updates via email</p>
                      </div>
                      <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                    </div>
                  </div>

                  {/* In-App Notifications */}
                  <div className="border-b border-border pb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">In-App Notifications</h3>
                        <p className="text-sm text-muted-foreground">Get notified about tasks and reminders in the app</p>
                      </div>
                      <Switch checked={inAppNotifications} onCheckedChange={setInAppNotifications} />
                    </div>
                  </div>

                  {/* Notification Types */}
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">You'll receive notifications for:</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>✓ Task reminders and deadlines</li>
                      <li>✓ Scheduled study sessions</li>
                      <li>✓ Pomodoro timer alerts</li>
                      <li>✓ Daily goal achievements</li>
                      <li>✓ AI assistant recommendations</li>
                    </ul>
                  </div>

                  {/* Save Button */}
                  <div className="border-t border-border pt-6">
                    <Button
                      onClick={handleSavePreferences}
                      className="memphis-btn bg-primary hover:bg-primary/90 text-primary-foreground"
                      disabled={updatePreferencesMutation.isPending}
                    >
                      {updatePreferencesMutation.isPending ? "Saving..." : "Save Notification Settings"}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
