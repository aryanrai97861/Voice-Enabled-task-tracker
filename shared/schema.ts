import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Task status enum
export const taskStatuses = ["backlog", "todo", "in_progress", "done", "cancelled"] as const;
export type TaskStatus = typeof taskStatuses[number];

// Task priority enum
export const taskPriorities = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = typeof taskPriorities[number];

// Tasks table schema
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().$type<TaskStatus>().default("todo"),
  priority: text("priority").notNull().$type<TaskPriority>().default("medium"),
  dueDate: text("due_date"),
  tags: text("tags").array(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateTaskSchema = insertTaskSchema.partial();

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTask = z.infer<typeof updateTaskSchema>;
export type Task = typeof tasks.$inferSelect;

// Voice parsing result from AI
export const parsedTaskSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  status: z.enum(taskStatuses).optional(),
  priority: z.enum(taskPriorities).optional(),
  dueDate: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type ParsedTask = z.infer<typeof parsedTaskSchema>;

// Users table (keeping for future auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
