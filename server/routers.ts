import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as dbHelpers from "./db.helpers";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Subjects Router
  subjects: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getUserSubjects(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          color: z.string().optional(),
          credits: z.number().optional(),
          instructor: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.createSubject(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          color: z.string().optional(),
          credits: z.number().optional(),
          instructor: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return dbHelpers.updateSubject(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.deleteSubject(input.id, ctx.user.id);
      }),
  }),

  // Tasks Router
  tasks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getUserTasks(ctx.user.id);
    }),

    bySubject: protectedProcedure
      .input(z.object({ subjectId: z.number() }))
      .query(async ({ ctx, input }) => {
        return dbHelpers.getTasksBySubject(ctx.user.id, input.subjectId);
      }),

    byStatus: protectedProcedure
      .input(z.enum(["pending", "in-progress", "completed"]))
      .query(async ({ ctx, input }) => {
        return dbHelpers.getTasksByStatus(ctx.user.id, input);
      }),

    create: protectedProcedure
      .input(
        z.object({
          subjectId: z.number(),
          title: z.string().min(1),
          description: z.string().optional(),
          priority: z.enum(["low", "medium", "high"]).optional(),
          deadline: z.date().optional(),
          estimatedMinutes: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.createTask(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          priority: z.enum(["low", "medium", "high"]).optional(),
          status: z.enum(["pending", "in-progress", "completed"]).optional(),
          deadline: z.date().optional(),
          estimatedMinutes: z.number().optional(),
          scheduledDate: z.date().optional(),
          isCompleted: z.boolean().optional(),
          completedAt: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return dbHelpers.updateTask(id, ctx.user.id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.deleteTask(input.id, ctx.user.id);
      }),
  }),

  // Pomodoro Sessions Router
  pomodoro: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getUserPomodoroSessions(ctx.user.id);
    }),

    today: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getTodayPomodoroSessions(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          taskId: z.number().optional(),
          subjectId: z.number().optional(),
          workMinutes: z.number().optional(),
          breakMinutes: z.number().optional(),
          sessionsCompleted: z.number().optional(),
          totalFocusMinutes: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.createPomodoroSession(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          sessionsCompleted: z.number().optional(),
          totalFocusMinutes: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return dbHelpers.updatePomodoroSession(id, ctx.user.id, data);
      }),
  }),

  // User Preferences Router
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let prefs = await dbHelpers.getUserPreferences(ctx.user.id);
      if (!prefs) {
        prefs = await dbHelpers.createUserPreferences(ctx.user.id);
      }
      return prefs;
    }),

    update: protectedProcedure
      .input(
        z.object({
          workMinutes: z.number().optional(),
          breakMinutes: z.number().optional(),
          longBreakMinutes: z.number().optional(),
          dailyGoalMinutes: z.number().optional(),
          darkMode: z.boolean().optional(),
          emailNotifications: z.boolean().optional(),
          inAppNotifications: z.boolean().optional(),
          theme: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.updateUserPreferences(ctx.user.id, input);
      }),
  }),

  // Reminders Router
  reminders: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getUserReminders(ctx.user.id);
    }),

    pending: protectedProcedure.query(async ({ ctx }) => {
      return dbHelpers.getPendingReminders(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          taskId: z.number().optional(),
          type: z.enum(["task", "session", "custom"]),
          title: z.string().min(1),
          message: z.string().optional(),
          reminderTime: z.date(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.createReminder(ctx.user.id, input);
      }),

    markSent: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return dbHelpers.markReminderAsSent(input.id);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return dbHelpers.deleteReminder(input.id, ctx.user.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
