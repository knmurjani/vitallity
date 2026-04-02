import {
  type User,
  type Profile,
  type UserCondition,
  type UserPainArea,
  type UserMedication,
  type UserDietaryPref,
  type UserActivity,
  type UserGoal,
  type Milestone,
  type MilestoneStep,
  type CheckIn,
  type FoodLog,
  type WaterLog,
  users,
  profiles,
  userConditions,
  userPainAreas,
  userMedications,
  userDietaryPrefs,
  userActivities,
  userGoals,
  milestones,
  milestoneSteps,
  checkIns,
  foodLogs,
  waterLogs,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, desc } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  // Users
  createUser(email: string, passwordHash: string): User;
  getUserByEmail(email: string): User | undefined;
  getUserById(id: number): User | undefined;
  updateOnboardingStep(userId: number, step: number): void;
  completeOnboarding(userId: number): void;

  // Profile
  saveProfile(userId: number, data: Partial<Profile>): void;
  getProfile(userId: number): Profile | undefined;

  // Conditions
  saveConditions(userId: number, conditions: { conditionName: string; isChronic: boolean }[]): void;
  getConditions(userId: number): UserCondition[];

  // Pain areas
  savePainAreas(userId: number, areas: { areaName: string; autoSuggested: boolean }[]): void;
  getPainAreas(userId: number): UserPainArea[];

  // Medications
  saveMedications(userId: number, meds: string[]): void;
  getMedications(userId: number): UserMedication[];

  // Dietary preferences
  saveDietaryPrefs(userId: number, prefs: string[]): void;
  getDietaryPrefs(userId: number): UserDietaryPref[];

  // Activities
  saveActivities(userId: number, activities: string[]): void;
  getActivities(userId: number): UserActivity[];

  // Goals
  saveGoals(userId: number, goals: { goalType: string; customDescription?: string; targetValue?: string; targetTimeline?: string }[]): void;
  getGoals(userId: number): UserGoal[];

  // Milestones
  saveMilestones(userId: number, milestonesData: { title: string; target?: string; timeframe?: string; steps: { weekNumber: number; description: string }[] }[]): void;
  getMilestones(userId: number): (Milestone & { steps: MilestoneStep[] })[];

  // Full onboarding data
  getFullOnboardingData(userId: number): any;

  // Check-ins
  createCheckIn(userId: number, data: any): CheckIn;
  getCheckIn(id: number): CheckIn | undefined;
  getCheckInsByUser(userId: number, limit?: number): CheckIn[];
  getTodayCheckIn(userId: number): CheckIn | undefined;
  updateCheckIn(id: number, data: Partial<CheckIn>): void;

  // Food logs
  addFoodLog(data: any): FoodLog;
  getFoodLogs(checkInId: number): FoodLog[];
  removeFoodLog(id: number): void;
  updateFoodLog(id: number, data: Partial<FoodLog>): void;

  // Water logs
  addWaterLog(data: any): WaterLog;
  getWaterLogs(checkInId: number): WaterLog[];
  removeWaterLog(id: number): void;
  updateWaterLog(id: number, data: Partial<WaterLog>): void;

  // Dashboard data
  getDashboardData(userId: number): any;
}

export class DatabaseStorage implements IStorage {
  createUser(email: string, passwordHash: string): User {
    return db.insert(users).values({ email, passwordHash }).returning().get();
  }

  getUserByEmail(email: string): User | undefined {
    return db.select().from(users).where(eq(users.email, email)).get();
  }

  getUserById(id: number): User | undefined {
    return db.select().from(users).where(eq(users.id, id)).get();
  }

  updateOnboardingStep(userId: number, step: number): void {
    db.update(users).set({ onboardingStep: step }).where(eq(users.id, userId)).run();
  }

  completeOnboarding(userId: number): void {
    db.update(users).set({ onboardingCompleted: true }).where(eq(users.id, userId)).run();
  }

  saveProfile(userId: number, data: Partial<Profile>): void {
    const existing = db.select().from(profiles).where(eq(profiles.userId, userId)).get();
    if (existing) {
      db.update(profiles)
        .set({ ...data, updatedAt: new Date().toISOString() })
        .where(eq(profiles.userId, userId))
        .run();
    } else {
      db.insert(profiles)
        .values({ ...data, userId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
        .run();
    }
  }

  getProfile(userId: number): Profile | undefined {
    return db.select().from(profiles).where(eq(profiles.userId, userId)).get();
  }

  saveConditions(userId: number, conditions: { conditionName: string; isChronic: boolean }[]): void {
    db.delete(userConditions).where(eq(userConditions.userId, userId)).run();
    for (const c of conditions) {
      db.insert(userConditions).values({ userId, conditionName: c.conditionName, isChronic: c.isChronic }).run();
    }
  }

  getConditions(userId: number): UserCondition[] {
    return db.select().from(userConditions).where(eq(userConditions.userId, userId)).all();
  }

  savePainAreas(userId: number, areas: { areaName: string; autoSuggested: boolean }[]): void {
    db.delete(userPainAreas).where(eq(userPainAreas.userId, userId)).run();
    for (const a of areas) {
      db.insert(userPainAreas).values({ userId, areaName: a.areaName, autoSuggested: a.autoSuggested }).run();
    }
  }

  getPainAreas(userId: number): UserPainArea[] {
    return db.select().from(userPainAreas).where(eq(userPainAreas.userId, userId)).all();
  }

  saveMedications(userId: number, meds: string[]): void {
    db.delete(userMedications).where(eq(userMedications.userId, userId)).run();
    for (const m of meds) {
      db.insert(userMedications).values({ userId, medicationName: m }).run();
    }
  }

  getMedications(userId: number): UserMedication[] {
    return db.select().from(userMedications).where(eq(userMedications.userId, userId)).all();
  }

  saveDietaryPrefs(userId: number, prefs: string[]): void {
    db.delete(userDietaryPrefs).where(eq(userDietaryPrefs.userId, userId)).run();
    for (const p of prefs) {
      db.insert(userDietaryPrefs).values({ userId, preferenceName: p }).run();
    }
  }

  getDietaryPrefs(userId: number): UserDietaryPref[] {
    return db.select().from(userDietaryPrefs).where(eq(userDietaryPrefs.userId, userId)).all();
  }

  saveActivities(userId: number, activities: string[]): void {
    db.delete(userActivities).where(eq(userActivities.userId, userId)).run();
    for (const a of activities) {
      db.insert(userActivities).values({ userId, activityName: a }).run();
    }
  }

  getActivities(userId: number): UserActivity[] {
    return db.select().from(userActivities).where(eq(userActivities.userId, userId)).all();
  }

  saveGoals(userId: number, goals: { goalType: string; customDescription?: string; targetValue?: string; targetTimeline?: string }[]): void {
    db.delete(userGoals).where(eq(userGoals.userId, userId)).run();
    for (const g of goals) {
      db.insert(userGoals).values({ userId, goalType: g.goalType, customDescription: g.customDescription, targetValue: g.targetValue, targetTimeline: g.targetTimeline }).run();
    }
  }

  getGoals(userId: number): UserGoal[] {
    return db.select().from(userGoals).where(eq(userGoals.userId, userId)).all();
  }

  saveMilestones(userId: number, milestonesData: { title: string; target?: string; timeframe?: string; steps: { weekNumber: number; description: string }[] }[]): void {
    // Delete existing milestones and their steps
    const existingMilestones = db.select().from(milestones).where(eq(milestones.userId, userId)).all();
    for (const m of existingMilestones) {
      db.delete(milestoneSteps).where(eq(milestoneSteps.milestoneId, m.id)).run();
    }
    db.delete(milestones).where(eq(milestones.userId, userId)).run();

    for (const md of milestonesData) {
      const milestone = db.insert(milestones).values({
        userId,
        title: md.title,
        target: md.target,
        timeframe: md.timeframe,
      }).returning().get();

      for (const step of md.steps) {
        db.insert(milestoneSteps).values({
          milestoneId: milestone.id,
          weekNumber: step.weekNumber,
          description: step.description,
        }).run();
      }
    }
  }

  getMilestones(userId: number): (Milestone & { steps: MilestoneStep[] })[] {
    const ms = db.select().from(milestones).where(eq(milestones.userId, userId)).all();
    return ms.map(m => {
      const steps = db.select().from(milestoneSteps).where(eq(milestoneSteps.milestoneId, m.id)).all();
      return { ...m, steps };
    });
  }

  getFullOnboardingData(userId: number): any {
    return {
      profile: this.getProfile(userId),
      conditions: this.getConditions(userId),
      painAreas: this.getPainAreas(userId),
      medications: this.getMedications(userId),
      dietaryPrefs: this.getDietaryPrefs(userId),
      activities: this.getActivities(userId),
      goals: this.getGoals(userId),
      milestones: this.getMilestones(userId),
    };
  }

  // ==================== PHASE 2: CHECK-INS ====================

  createCheckIn(userId: number, data: any): CheckIn {
    const today = new Date().toISOString().split("T")[0];
    return db.insert(checkIns).values({
      userId,
      date: today,
      ...data,
      createdAt: new Date().toISOString(),
    }).returning().get();
  }

  getCheckIn(id: number): CheckIn | undefined {
    return db.select().from(checkIns).where(eq(checkIns.id, id)).get();
  }

  getCheckInsByUser(userId: number, limit: number = 5): CheckIn[] {
    return db.select().from(checkIns)
      .where(eq(checkIns.userId, userId))
      .orderBy(desc(checkIns.date))
      .limit(limit)
      .all();
  }

  getTodayCheckIn(userId: number): CheckIn | undefined {
    const today = new Date().toISOString().split("T")[0];
    return db.select().from(checkIns)
      .where(and(eq(checkIns.userId, userId), eq(checkIns.date, today)))
      .get();
  }

  updateCheckIn(id: number, data: Partial<CheckIn>): void {
    db.update(checkIns).set(data).where(eq(checkIns.id, id)).run();
  }

  // ==================== FOOD LOGS ====================

  addFoodLog(data: any): FoodLog {
    return db.insert(foodLogs).values(data).returning().get();
  }

  getFoodLogs(checkInId: number): FoodLog[] {
    return db.select().from(foodLogs).where(eq(foodLogs.checkInId, checkInId)).all();
  }

  removeFoodLog(id: number): void {
    db.delete(foodLogs).where(eq(foodLogs.id, id)).run();
  }

  updateFoodLog(id: number, data: Partial<FoodLog>): void {
    db.update(foodLogs).set(data).where(eq(foodLogs.id, id)).run();
  }

  // ==================== WATER LOGS ====================

  addWaterLog(data: any): WaterLog {
    return db.insert(waterLogs).values(data).returning().get();
  }

  getWaterLogs(checkInId: number): WaterLog[] {
    return db.select().from(waterLogs).where(eq(waterLogs.checkInId, checkInId)).all();
  }

  removeWaterLog(id: number): void {
    db.delete(waterLogs).where(eq(waterLogs.id, id)).run();
  }

  updateWaterLog(id: number, data: Partial<WaterLog>): void {
    db.update(waterLogs).set(data).where(eq(waterLogs.id, id)).run();
  }

  // ==================== DASHBOARD DATA ====================

  getDashboardData(userId: number): any {
    const profile = this.getProfile(userId);
    const goals = this.getGoals(userId);
    const milestonesData = this.getMilestones(userId);
    const recentCheckIns = this.getCheckInsByUser(userId, 5);
    const conditions = this.getConditions(userId);
    const medications = this.getMedications(userId);

    return {
      profile,
      goals,
      milestones: milestonesData,
      recentCheckIns,
      conditions,
      medications,
      stats: {
        checkInCount: db.select().from(checkIns).where(eq(checkIns.userId, userId)).all().length,
        activeMilestones: milestonesData.filter(m => m.status === "planned" || m.status === "active").length,
      },
    };
  }

  // ==================== SETTINGS / RESET ====================

  resetAllData(userId: number): void {
    // Delete check-in related data
    const userCheckIns = db.select().from(checkIns).where(eq(checkIns.userId, userId)).all();
    for (const ci of userCheckIns) {
      db.delete(foodLogs).where(eq(foodLogs.checkInId, ci.id)).run();
      db.delete(waterLogs).where(eq(waterLogs.checkInId, ci.id)).run();
    }
    db.delete(checkIns).where(eq(checkIns.userId, userId)).run();

    // Delete milestones and steps
    const existingMilestones = db.select().from(milestones).where(eq(milestones.userId, userId)).all();
    for (const m of existingMilestones) {
      db.delete(milestoneSteps).where(eq(milestoneSteps.milestoneId, m.id)).run();
    }
    db.delete(milestones).where(eq(milestones.userId, userId)).run();

    // Delete all user data
    db.delete(userGoals).where(eq(userGoals.userId, userId)).run();
    db.delete(userActivities).where(eq(userActivities.userId, userId)).run();
    db.delete(userDietaryPrefs).where(eq(userDietaryPrefs.userId, userId)).run();
    db.delete(userMedications).where(eq(userMedications.userId, userId)).run();
    db.delete(userPainAreas).where(eq(userPainAreas.userId, userId)).run();
    db.delete(userConditions).where(eq(userConditions.userId, userId)).run();
    db.delete(profiles).where(eq(profiles.userId, userId)).run();

    // Reset onboarding
    db.update(users).set({ onboardingCompleted: false, onboardingStep: 1 }).where(eq(users.id, userId)).run();
  }
}

export const storage = new DatabaseStorage();
