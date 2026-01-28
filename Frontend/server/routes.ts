import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { handleML } from "./ml-api";
import { z } from "zod";
import { resourceRequestSchema, feedbackSchema, UserRole } from "@shared/schema";
import { registerAuthRoutes, requireAuth, requireRole } from "./auth";

export async function registerRoutes(app: Express): Promise<Server> {
  registerAuthRoutes(app);
  
  app.post("/api/predict/hospital-beds", handleML("hospital_beds"));
  app.post("/api/predict/icu-beds", handleML("icu_beds"));

  app.get("/api/hospitals", async (_req, res) => {
    try {
      const hospitals = await storage.getAllHospitals();
      res.json(hospitals);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve hospitals" });
    }
  });

  app.get("/api/hospitals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid hospital ID" });
      }
      
      const hospital = await storage.getHospital(id);
      if (!hospital) {
        return res.status(404).json({ error: "Hospital not found" });
      }
      
      res.json(hospital);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve hospital" });
    }
  });

  // Resource request routes
  app.get("/api/resource-requests", requireAuth, async (_req, res) => {
    try {
      const requests = await storage.getAllResourceRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve resource requests" });
    }
  });

  app.post("/api/resource-requests", requireAuth, async (req, res) => {
    try {
      // Validate request body
      const validated = resourceRequestSchema.safeParse(req.body);
      if (!validated.success) {
        return res.status(400).json({ error: "Invalid request data", details: validated.error });
      }
      
      const request = await storage.createResourceRequest(validated.data);
      res.status(201).json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to create resource request" });
    }
  });

  // Statistics route
  app.get("/api/statistics", async (_req, res) => {
    try {
      const stats = await storage.getStatistics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve statistics" });
    }
  });

  // Feedback routes
  app.get("/api/feedback", async (_req, res) => {
    try {
      const feedback = await storage.getAllFeedback();
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve feedback" });
    }
  });

  app.get("/api/feedback/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid feedback ID" });
      }
      
      const feedback = await storage.getFeedback(id);
      if (!feedback) {
        return res.status(404).json({ error: "Feedback not found" });
      }
      
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      // Validate request body
      const validated = feedbackSchema.safeParse(req.body);
      if (!validated.success) {
        return res.status(400).json({ error: "Invalid feedback data", details: validated.error });
      }
      
      const feedback = await storage.createFeedback(validated.data);
      res.status(201).json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to create feedback" });
    }
  });

  app.patch("/api/feedback/:id/status", requireRole([UserRole.ADMIN]), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid feedback ID" });
      }
      
      const { status } = req.body;
      if (!status || typeof status !== "string") {
        return res.status(400).json({ error: "Status is required" });
      }

      // Validate status value
      if (!["new", "reviewed", "implemented", "rejected"].includes(status)) {
        return res.status(400).json({ 
          error: "Invalid status value", 
          validValues: ["new", "reviewed", "implemented", "rejected"] 
        });
      }
      
      const feedback = await storage.updateFeedbackStatus(id, status);
      if (!feedback) {
        return res.status(404).json({ error: "Feedback not found" });
      }
      
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to update feedback status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
