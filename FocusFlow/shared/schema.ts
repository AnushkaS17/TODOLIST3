import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Tasks table
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false).notNull(),
  priority: varchar("priority", { enum: ["low", "medium", "high"] }).default("medium").notNull(),
  dueDate: timestamp("due_date"),
  projectId: varchar("project_id"),
  tags: json("tags").$type<string[]>(),
  subtasks: json("subtasks").$type<Array<{ id: string; title: string; completed: boolean }>>(),
  quadrant: varchar("quadrant", { enum: ["do", "plan", "delegate", "delete"] }),
  pomodoroCount: integer("pomodoro_count").default(0).notNull(),
  estimatedPomodoros: integer("estimated_pomodoros").default(1).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Projects table
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  color: varchar("color").default("#6366F1").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Timer sessions table
export const timerSessions = pgTable("timer_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id"),
  duration: integer("duration").notNull(), // in seconds
  type: varchar("type", { enum: ["work", "break"] }).notNull(),
  completedAt: timestamp("completed_at").default(sql`now()`).notNull(),
});

// Settings table
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default("user_settings"),
  workDuration: integer("work_duration").default(25).notNull(), // in minutes
  shortBreakDuration: integer("short_break_duration").default(5).notNull(),
  longBreakDuration: integer("long_break_duration").default(15).notNull(),
  pomodorosUntilLongBreak: integer("pomodoros_until_long_break").default(4).notNull(),
  enableNotifications: boolean("enable_notifications").default(true).notNull(),
  enableSounds: boolean("enable_sounds").default(true).notNull(),
  theme: varchar("theme", { enum: ["light", "dark", "system"] }).default("system").notNull(),
  syncEnabled: boolean("sync_enabled").default(false).notNull(),
});

// Insert schemas
export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export const insertTimerSessionSchema = createInsertSchema(timerSessions).omit({
  id: true,
  completedAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

// Types
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type TimerSession = typeof timerSessions.$inferSelect;
export type InsertTimerSession = z.infer<typeof insertTimerSessionSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

// Priority and quadrant enums
export const Priority = {
  LOW: "low" as const,
  MEDIUM: "medium" as const,
  HIGH: "high" as const,
} as const;

export const Quadrant = {
  DO: "do" as const,
  PLAN: "plan" as const,
  DELEGATE: "delegate" as const,
  DELETE: "delete" as const,
} as const;

export type PriorityType = typeof Priority[keyof typeof Priority];
export type QuadrantType = typeof Quadrant[keyof typeof Quadrant];
