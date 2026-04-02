import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { signupSchema, loginSchema } from "@shared/schema";
import { searchFoods } from "@shared/foods";

const JWT_SECRET = "vitallity-dev-secret-2026";

interface JwtPayload {
  userId: number;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; email: string };
    }
  }
}

function signToken(user: { id: number; email: string }): string {
  return jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
}

function extractUser(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = { id: decoded.userId, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ==================== AUTH ====================

  app.post("/api/auth/signup", (req: Request, res: Response) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: parsed.error.errors[0].message });
        return;
      }

      const { email, password } = parsed.data;
      const existing = storage.getUserByEmail(email);
      if (existing) {
        res.status(409).json({ message: "Email already registered" });
        return;
      }

      const passwordHash = bcrypt.hashSync(password, 12);
      const user = storage.createUser(email, passwordHash);
      const token = signToken({ id: user.id, email: user.email });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          email: user.email,
          onboardingCompleted: user.onboardingCompleted,
          onboardingStep: user.onboardingStep,
        },
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  app.post("/api/auth/login", (req: Request, res: Response) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: parsed.error.errors[0].message });
        return;
      }

      const { email, password } = parsed.data;
      const user = storage.getUserByEmail(email);
      if (!user) {
        res.status(401).json({ message: "Invalid email or password" });
        return;
      }

      const valid = bcrypt.compareSync(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ message: "Invalid email or password" });
        return;
      }

      const token = signToken({ id: user.id, email: user.email });
      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          onboardingCompleted: user.onboardingCompleted,
          onboardingStep: user.onboardingStep,
        },
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  app.get("/api/auth/me", extractUser, (req: Request, res: Response) => {
    const user = storage.getUserById(req.user!.id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const profile = storage.getProfile(user.id);
    res.json({
      user: {
        id: user.id,
        email: user.email,
        onboardingCompleted: user.onboardingCompleted,
        onboardingStep: user.onboardingStep,
      },
      profile: profile ? { name: profile.name } : null,
    });
  });

  // ==================== ONBOARDING ====================

  app.get("/api/onboarding/progress", extractUser, (req: Request, res: Response) => {
    const user = storage.getUserById(req.user!.id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const data = storage.getFullOnboardingData(user.id);
    res.json({
      step: user.onboardingStep,
      completed: user.onboardingCompleted,
      data,
    });
  });

  app.post("/api/onboarding/step/:stepNumber", extractUser, (req: Request, res: Response) => {
    try {
      const stepNumber = parseInt(req.params.stepNumber as string);
      const userId = req.user!.id;
      const body = req.body;

      switch (stepNumber) {
        case 1: {
          // Basic Profile
          const bmi = body.weightKg && body.heightCm
            ? (body.weightKg / Math.pow(body.heightCm / 100, 2)).toFixed(1)
            : null;
          storage.saveProfile(userId, {
            name: body.name,
            age: body.age,
            gender: body.gender,
            heightCm: body.heightCm,
            weightKg: body.weightKg,
            bmi,
          });
          break;
        }
        case 2: {
          // Health History
          storage.saveProfile(userId, {
            healthHistory: body.healthHistory,
            familyHistory: body.familyHistory,
          });
          break;
        }
        case 3: {
          // Past Attempts
          storage.saveProfile(userId, {
            exerciseHistory: body.exerciseHistory,
            dietHistory: body.dietHistory,
            pastAttemptsWorked: body.pastAttemptsWorked,
          });
          break;
        }
        case 4: {
          // Conditions, Pain, Medications
          if (body.conditions) {
            storage.saveConditions(userId, body.conditions);
          }
          if (body.painAreas) {
            storage.savePainAreas(userId, body.painAreas);
          }
          if (body.medications) {
            storage.saveMedications(userId, body.medications);
          }
          break;
        }
        case 5: {
          // Lifestyle
          storage.saveProfile(userId, {
            activityLevel: body.activityLevel,
            exerciseComfort: body.exerciseComfort,
            currentEating: body.currentEating,
            sleepStress: body.sleepStress,
            constraints: body.constraints,
          });
          if (body.activities) {
            storage.saveActivities(userId, body.activities);
          }
          if (body.dietaryPrefs) {
            storage.saveDietaryPrefs(userId, body.dietaryPrefs);
          }
          break;
        }
        case 6: {
          // Goals
          if (body.goals) {
            storage.saveGoals(userId, body.goals);
          }
          storage.saveProfile(userId, {
            customGoal: body.customGoal,
            targetWeightKg: body.targetWeightKg,
            weightTimeline: body.weightTimeline,
          });
          break;
        }
        case 7: {
          // Calibration
          storage.saveProfile(userId, {
            nutritionKnowledge: body.nutritionKnowledge,
            exerciseKnowledge: body.exerciseKnowledge,
            selfDiscipline: body.selfDiscipline,
            consistencyHistory: body.consistencyHistory,
            whyNow: body.whyNow,
          });
          break;
        }
        case 8: {
          // Milestones
          if (body.milestones) {
            storage.saveMilestones(userId, body.milestones);
          }
          break;
        }
        case 9: {
          // Review — no new data to save
          break;
        }
        default:
          res.status(400).json({ message: "Invalid step number" });
          return;
      }

      // Advance onboarding step
      const nextStep = Math.min(stepNumber + 1, 10);
      storage.updateOnboardingStep(userId, nextStep);

      res.json({ success: true, nextStep });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  app.post("/api/onboarding/complete", extractUser, (req: Request, res: Response) => {
    storage.completeOnboarding(req.user!.id);
    res.json({ success: true });
  });

  // ==================== PHASE 2: CHECK-IN ====================

  // Create or get today's check-in
  app.post("/api/checkin", extractUser, (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const existing = storage.getTodayCheckIn(userId);
      if (existing) {
        const foods = storage.getFoodLogs(existing.id);
        const water = storage.getWaterLogs(existing.id);
        res.json({ checkIn: existing, foods, water });
        return;
      }
      const hour = new Date().getHours();
      let timeOfDay = "morning";
      if (hour >= 12 && hour < 17) timeOfDay = "afternoon";
      else if (hour >= 17 && hour < 21) timeOfDay = "evening";
      else if (hour >= 21) timeOfDay = "night";

      const checkIn = storage.createCheckIn(userId, { timeOfDay });
      res.status(201).json({ checkIn, foods: [], water: [] });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Get today's check-in with food/water logs
  app.get("/api/checkin/today", extractUser, (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const checkIn = storage.getTodayCheckIn(userId);
      if (!checkIn) {
        res.json({ checkIn: null, foods: [], water: [] });
        return;
      }
      const foods = storage.getFoodLogs(checkIn.id);
      const water = storage.getWaterLogs(checkIn.id);
      res.json({ checkIn, foods, water });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Update check-in fields
  app.put("/api/checkin/:id", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      const checkIn = storage.getCheckIn(id);
      if (!checkIn || checkIn.userId !== req.user!.id) {
        res.status(404).json({ message: "Check-in not found" });
        return;
      }
      // Guard against empty updates (Drizzle .set({}) throws)
      if (req.body && Object.keys(req.body).length > 0) {
        storage.updateCheckIn(id, req.body);
      }
      const updated = storage.getCheckIn(id);
      res.json({ checkIn: updated });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Get recent check-ins
  app.get("/api/checkins", extractUser, (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const limit = parseInt((req.query.limit as string) || "5");
      const checkIns = storage.getCheckInsByUser(userId, limit);
      res.json({ checkIns });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Get food logs for check-in
  app.get("/api/checkin/:id/food", extractUser, (req: Request, res: Response) => {
    try {
      const checkInId = parseInt(req.params.id as string);
      const foods = storage.getFoodLogs(checkInId);
      res.json({ foods });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Add food log
  app.post("/api/checkin/:id/food", extractUser, (req: Request, res: Response) => {
    try {
      const checkInId = parseInt(req.params.id as string);
      const checkIn = storage.getCheckIn(checkInId);
      if (!checkIn || checkIn.userId !== req.user!.id) {
        res.status(404).json({ message: "Check-in not found" });
        return;
      }
      const food = storage.addFoodLog({
        checkInId,
        userId: req.user!.id,
        ...req.body,
      });
      res.status(201).json({ food });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Update food log
  app.put("/api/food/:id", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      storage.updateFoodLog(id, req.body);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Remove food log
  app.delete("/api/food/:id", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      storage.removeFoodLog(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Add water log
  app.post("/api/checkin/:id/water", extractUser, (req: Request, res: Response) => {
    try {
      const checkInId = parseInt(req.params.id as string);
      const checkIn = storage.getCheckIn(checkInId);
      if (!checkIn || checkIn.userId !== req.user!.id) {
        res.status(404).json({ message: "Check-in not found" });
        return;
      }
      const water = storage.addWaterLog({
        checkInId,
        userId: req.user!.id,
        ...req.body,
      });
      res.status(201).json({ water });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Update water log
  app.put("/api/water/:id", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      storage.updateWaterLog(id, req.body);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Remove water log
  app.delete("/api/water/:id", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      storage.removeWaterLog(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Dashboard data
  app.get("/api/dashboard", extractUser, (req: Request, res: Response) => {
    try {
      const data = storage.getDashboardData(req.user!.id);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Food search
  app.get("/api/foods/search", extractUser, (req: Request, res: Response) => {
    try {
      const q = (req.query.q as string) || "";
      const results = searchFoods(q, 8);
      res.json({ results });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Finalize check-in with insights
  app.post("/api/checkin/:id/complete", extractUser, (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id as string);
      const checkIn = storage.getCheckIn(id);
      if (!checkIn || checkIn.userId !== req.user!.id) {
        res.status(404).json({ message: "Check-in not found" });
        return;
      }
      if (req.body && Object.keys(req.body).length > 0) {
        storage.updateCheckIn(id, req.body);
      }
      const updated = storage.getCheckIn(id);
      res.json({ checkIn: updated });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Settings — get full user settings/profile data
  app.get("/api/settings", extractUser, (req: Request, res: Response) => {
    try {
      const data = storage.getFullOnboardingData(req.user!.id);
      const user = storage.getUserById(req.user!.id);
      res.json({ ...data, user: { id: user!.id, email: user!.email } });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  // Reset all user data
  app.post("/api/settings/reset", extractUser, (req: Request, res: Response) => {
    try {
      storage.resetAllData(req.user!.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Server error" });
    }
  });

  return httpServer;
}
