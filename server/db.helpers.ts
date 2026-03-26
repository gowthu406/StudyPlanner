import { and, eq, desc, gte, lte } from "drizzle-orm";
import {
  subjects,
  tasks,
  pomodoroSessions,
  userPreferences,
  reminders,
  type Subject,
  type Task,
  type PomodoroSession,
  type UserPreferences,
  type Reminder,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Subject Helpers
 */
export async function getUserSubjects(userId: number): Promise<Subject[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(subjects).where(eq(subjects.userId, userId));
}

export async function createSubject(
  userId: number,
  data: { name: string; color?: string; credits?: number; instructor?: string; notes?: string }
): Promise<Subject | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(subjects).values({ userId, ...data }).returning();
  return result[0] || null;
}

export async function updateSubject(
  id: number,
  userId: number,
  data: Partial<Omit<Subject, "id" | "userId" | "createdAt" | "updatedAt">>
): Promise<Subject | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.update(subjects).set(data).where(and(eq(subjects.id, id), eq(subjects.userId, userId))).returning();
  return result[0] || null;
}

export async function deleteSubject(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  await db.delete(subjects).where(and(eq(subjects.id, id), eq(subjects.userId, userId)));
  return true;
}

/**
 * Task Helpers
 */
export async function getUserTasks(userId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, userId))
    .orderBy(desc(tasks.priority), desc(tasks.deadline));
}

export async function getTasksBySubject(userId: number, subjectId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(tasks)
    .where(and(eq(tasks.userId, userId), eq(tasks.subjectId, subjectId)))
    .orderBy(desc(tasks.priority), desc(tasks.deadline));
}

export async function getTasksByStatus(userId: number, status: "pending" | "in-progress" | "completed"): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(tasks)
    .where(and(eq(tasks.userId, userId), eq(tasks.status, status)))
    .orderBy(desc(tasks.priority), desc(tasks.deadline));
}

export async function createTask(
  userId: number,
  data: {
    subjectId: number;
    title: string;
    description?: string;
    priority?: "low" | "medium" | "high";
    deadline?: Date;
    estimatedMinutes?: number;
  }
): Promise<Task | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(tasks).values({ userId, ...data }).returning();
  return result[0] || null;
}

export async function updateTask(
  id: number,
  userId: number,
  data: Partial<Omit<Task, "id" | "userId" | "createdAt" | "updatedAt">>
): Promise<Task | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.update(tasks).set(data).where(and(eq(tasks.id, id), eq(tasks.userId, userId))).returning();
  return result[0] || null;
}

export async function deleteTask(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
  return true;
}

/**
 * Pomodoro Session Helpers
 */
export async function getUserPomodoroSessions(userId: number): Promise<PomodoroSession[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pomodoroSessions).where(eq(pomodoroSessions.userId, userId)).orderBy(desc(pomodoroSessions.date));
}

export async function getTodayPomodoroSessions(userId: number): Promise<PomodoroSession[]> {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return db
    .select()
    .from(pomodoroSessions)
    .where(and(eq(pomodoroSessions.userId, userId), gte(pomodoroSessions.date, today), lte(pomodoroSessions.date, tomorrow)));
}

export async function createPomodoroSession(
  userId: number,
  data: {
    taskId?: number;
    subjectId?: number;
    workMinutes?: number;
    breakMinutes?: number;
    sessionsCompleted?: number;
    totalFocusMinutes?: number;
  }
): Promise<PomodoroSession | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(pomodoroSessions).values({ userId, ...data }).returning();
  return result[0] || null;
}

export async function updatePomodoroSession(
  id: number,
  userId: number,
  data: Partial<Omit<PomodoroSession, "id" | "userId" | "createdAt" | "updatedAt">>
): Promise<PomodoroSession | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .update(pomodoroSessions)
    .set(data)
    .where(and(eq(pomodoroSessions.id, id), eq(pomodoroSessions.userId, userId))).returning();
  return result[0] || null;
}

/**
 * User Preferences Helpers
 */
export async function getUserPreferences(userId: number): Promise<UserPreferences | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
  return result[0] || null;
}

export async function createUserPreferences(userId: number, data?: Partial<UserPreferences>): Promise<UserPreferences | null> {
  const db = await getDb();
  if (!db) return null;
  await db.insert(userPreferences).values({ userId, ...data });
  return getUserPreferences(userId);
}

export async function updateUserPreferences(
  userId: number,
  data: Partial<Omit<UserPreferences, "id" | "userId" | "createdAt" | "updatedAt">>
): Promise<UserPreferences | null> {
  const db = await getDb();
  if (!db) return null;
  await db.update(userPreferences).set(data).where(eq(userPreferences.userId, userId));
  return getUserPreferences(userId);
}

/**
 * Reminder Helpers
 */
export async function getUserReminders(userId: number): Promise<Reminder[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reminders).where(eq(reminders.userId, userId)).orderBy(desc(reminders.reminderTime));
}

export async function getPendingReminders(userId: number): Promise<Reminder[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(reminders)
    .where(and(eq(reminders.userId, userId), eq(reminders.sent, false)))
    .orderBy(reminders.reminderTime);
}

export async function createReminder(
  userId: number,
  data: {
    taskId?: number;
    type: "task" | "session" | "custom";
    title: string;
    message?: string;
    reminderTime: Date;
  }
): Promise<Reminder | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(reminders).values({ userId, ...data }).returning();
  return result[0] || null;
}

export async function markReminderAsSent(id: number): Promise<Reminder | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.update(reminders).set({ sent: true, sentAt: new Date() }).where(eq(reminders.id, id)).returning();
  return result[0] || null;
}

export async function deleteReminder(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  await db.delete(reminders).where(and(eq(reminders.id, id), eq(reminders.userId, userId)));
  return true;
}
