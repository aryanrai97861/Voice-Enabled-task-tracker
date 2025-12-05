import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, updateTaskSchema } from "@shared/schema";
import { parseVoiceInput } from "./gemini";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all tasks
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  // Get single task
  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  // Create task
  app.post("/api/tasks", async (req, res) => {
    try {
      const parsed = insertTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid task data", 
          details: parsed.error.issues 
        });
      }
      const task = await storage.createTask(parsed.data);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  // Update task
  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const parsed = updateTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid task data", 
          details: parsed.error.issues 
        });
      }
      const task = await storage.updateTask(req.params.id, parsed.data);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  // Delete task
  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Parse voice input with AI
  const parseVoiceSchema = z.object({
    text: z.string().min(1, "Text is required"),
  });

  app.post("/api/parse-voice", async (req, res) => {
    try {
      const parsed = parseVoiceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid request", 
          details: parsed.error.issues 
        });
      }

      // Check if Gemini API key is available
      if (!process.env.GEMINI_API_KEY) {
        // Fallback parsing without AI
        const text = parsed.data.text.trim();
        return res.json({
          title: text.split(/[.!?]/)[0] || text.substring(0, 100),
          status: "todo",
          priority: "medium",
        });
      }

      const result = await parseVoiceInput(parsed.data.text);
      res.json(result);
    } catch (error) {
      console.error("Error parsing voice input:", error);
      // Fallback to simple parsing
      const text = req.body.text?.trim() || "";
      res.json({
        title: text.split(/[.!?]/)[0] || text.substring(0, 100),
        status: "todo",
        priority: "medium",
      });
    }
  });

  return httpServer;
}
