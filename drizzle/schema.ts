import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

const boolean = (name: string) => integer(name, { mode: 'boolean' });
const timestamp = (name: string) => integer(name, { mode: 'timestamp' });
const enumType = (name: string, values: string[]) => text(name, { enum: values as any });

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  loginMethod: text("loginMethod"),
  role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
  updatedAt: timestamp("updatedAt").default(new Date()).notNull(),
  lastSignedIn: timestamp("lastSignedIn").default(new Date()).notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").default("#6366f1").notNull(),
  credits: integer("credits").default(3),
  instructor: text("instructor"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
  updatedAt: timestamp("updatedAt").default(new Date()).notNull(),
});

export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = typeof subjects.$inferInsert;

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  subjectId: integer("subjectId").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority", { enum: ["low", "medium", "high"] }).default("medium").notNull(),
  status: text("status", { enum: ["pending", "in-progress", "completed"] }).default("pending").notNull(),
  deadline: timestamp("deadline"),
  estimatedMinutes: integer("estimatedMinutes").default(60),
  scheduledDate: timestamp("scheduledDate"),
  isCompleted: boolean("isCompleted").default(false).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
  updatedAt: timestamp("updatedAt").default(new Date()).notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

export const pomodoroSessions = sqliteTable("pomodoro_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  taskId: integer("taskId").references(() => tasks.id, { onDelete: "set null" }),
  subjectId: integer("subjectId").references(() => subjects.id, { onDelete: "set null" }),
  workMinutes: integer("workMinutes").default(25).notNull(),
  breakMinutes: integer("breakMinutes").default(5).notNull(),
  sessionsCompleted: integer("sessionsCompleted").default(0).notNull(),
  totalFocusMinutes: integer("totalFocusMinutes").default(0).notNull(),
  date: timestamp("date").default(new Date()).notNull(),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
  updatedAt: timestamp("updatedAt").default(new Date()).notNull(),
});

export type PomodoroSession = typeof pomodoroSessions.$inferSelect;
export type InsertPomodoroSession = typeof pomodoroSessions.$inferInsert;

export const userPreferences = sqliteTable("user_preferences", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  workMinutes: integer("workMinutes").default(25).notNull(),
  breakMinutes: integer("breakMinutes").default(5).notNull(),
  longBreakMinutes: integer("longBreakMinutes").default(15).notNull(),
  dailyGoalMinutes: integer("dailyGoalMinutes").default(120).notNull(),
  darkMode: boolean("darkMode").default(false).notNull(),
  emailNotifications: boolean("emailNotifications").default(true).notNull(),
  inAppNotifications: boolean("inAppNotifications").default(true).notNull(),
  theme: text("theme").default("light").notNull(),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
  updatedAt: timestamp("updatedAt").default(new Date()).notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;

export const reminders = sqliteTable("reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  taskId: integer("taskId").references(() => tasks.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["task", "session", "custom"] }).default("task").notNull(),
  title: text("title").notNull(),
  message: text("message"),
  reminderTime: timestamp("reminderTime").notNull(),
  sent: boolean("sent").default(false).notNull(),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").default(new Date()).notNull(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;