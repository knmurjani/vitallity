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
  type ChatMessage,
  type WeeklyReview,
  type MilestoneHistoryEntry,
  type CalibrationSnapshot,
  type NotificationPref,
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
  chatMessages,
  weeklyReviews,
  milestoneHistory,
  calibrationSnapshots,
  notificationPrefs,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, and, desc, between, asc } from "drizzle-orm";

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

  // Chat messages
  addChatMessage(userId: number, date: string, role: string, content: string, metadata?: string): ChatMessage;
  getChatMessages(userId: number, date: string): ChatMessage[];
  getRecentChatHistory(userId: number, limit?: number): ChatMessage[];

  // Weekly reviews
  saveWeeklyReview(userId: number, weekStart: string, weekEnd: string, summaryJson: string): WeeklyReview;
  getLatestWeeklyReview(userId: number): WeeklyReview | undefined;

  // Enhanced queries for AI context
  getCheckInsForDateRange(userId: number, startDate: string, endDate: string): CheckIn[];
  getFoodLogsForCheckIn(checkInId: number): FoodLog[];
  getWaterLogsForCheckIn(checkInId: number): WaterLog[];

  // Milestone status update (for illness mode)
  updateMilestoneStatus(id: number, status: string): void;

  // Phase 4: Milestone history
  addMilestoneHistoryEntry(milestoneId: number, userId: number, eventType: string, data?: Partial<MilestoneHistoryEntry>): MilestoneHistoryEntry;
  getMilestoneHistory(milestoneId: number): MilestoneHistoryEntry[];

  // Phase 4: Milestone detail
  getMilestoneById(id: number): (Milestone & { steps: MilestoneStep[]; history: MilestoneHistoryEntry[] }) | undefined;
  updateMilestone(id: number, updates: Partial<Milestone>): void;
  updateMilestoneStep(stepId: number, status: string): void;
  addMilestoneStep(milestoneId: number, weekNumber: number, description: string): MilestoneStep;
  deleteMilestoneStep(stepId: number): void;
  completeMilestone(milestoneId: number, userId: number): void;

  // Phase 4: Calibration
  saveCalibrationSnapshot(userId: number, data: Partial<CalibrationSnapshot>): CalibrationSnapshot;
  getLatestCalibration(userId: number): CalibrationSnapshot | undefined;
  getCalibrationHistory(userId: number, limit?: number): CalibrationSnapshot[];

  // Phase 4: Profile editing
  updateProfile(userId: number, updates: Partial<Profile>): void;
  addCondition(userId: number, name: string, isChronic: boolean): UserCondition;
  removeCondition(conditionId: number): void;
  addMedication(userId: number, name: string): UserMedication;
  removeMedication(medicationId: number): void;
  addGoal(userId: number, goalType: string, customDesc?: string, targetValue?: string, targetTimeline?: string): UserGoal;
  removeGoal(goalId: number): void;

  // Phase 4: Notification prefs
  getNotificationPrefs(userId: number): NotificationPref | undefined;
  saveNotificationPrefs(userId: number, prefs: Partial<NotificationPref>): NotificationPref;

  // Phase 4: Data export
  getFullExportData(userId: number): any;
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

  // ==================== PHASE 3: CHAT & WEEKLY REVIEW ====================

  addChatMessage(userId: number, date: string, role: string, content: string, metadata?: string): ChatMessage {
    return db.insert(chatMessages).values({
      userId,
      date,
      role,
      content,
      metadata: metadata || null,
      createdAt: new Date().toISOString(),
    }).returning().get();
  }

  getChatMessages(userId: number, date: string): ChatMessage[] {
    return db.select().from(chatMessages)
      .where(and(eq(chatMessages.userId, userId), eq(chatMessages.date, date)))
      .orderBy(asc(chatMessages.createdAt))
      .all();
  }

  getRecentChatHistory(userId: number, limit: number = 20): ChatMessage[] {
    return db.select().from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit)
      .all();
  }

  saveWeeklyReview(userId: number, weekStart: string, weekEnd: string, summaryJson: string): WeeklyReview {
    return db.insert(weeklyReviews).values({
      userId,
      weekStartDate: weekStart,
      weekEndDate: weekEnd,
      summaryJson,
      createdAt: new Date().toISOString(),
    }).returning().get();
  }

  getLatestWeeklyReview(userId: number): WeeklyReview | undefined {
    return db.select().from(weeklyReviews)
      .where(eq(weeklyReviews.userId, userId))
      .orderBy(desc(weeklyReviews.createdAt))
      .limit(1)
      .get();
  }

  getCheckInsForDateRange(userId: number, startDate: string, endDate: string): CheckIn[] {
    return db.select().from(checkIns)
      .where(and(
        eq(checkIns.userId, userId),
        between(checkIns.date, startDate, endDate)
      ))
      .orderBy(asc(checkIns.date))
      .all();
  }

  getFoodLogsForCheckIn(checkInId: number): FoodLog[] {
    return db.select().from(foodLogs).where(eq(foodLogs.checkInId, checkInId)).all();
  }

  getWaterLogsForCheckIn(checkInId: number): WaterLog[] {
    return db.select().from(waterLogs).where(eq(waterLogs.checkInId, checkInId)).all();
  }

  updateMilestoneStatus(id: number, status: string): void {
    db.update(milestones).set({ status }).where(eq(milestones.id, id)).run();
  }

  // ==================== PHASE 4: MILESTONE HISTORY ====================

  addMilestoneHistoryEntry(milestoneId: number, userId: number, eventType: string, data?: Partial<MilestoneHistoryEntry>): MilestoneHistoryEntry {
    return db.insert(milestoneHistory).values({
      milestoneId,
      userId,
      eventType,
      ...data,
      createdAt: new Date().toISOString(),
    }).returning().get();
  }

  getMilestoneHistory(milestoneId: number): MilestoneHistoryEntry[] {
    return db.select().from(milestoneHistory)
      .where(eq(milestoneHistory.milestoneId, milestoneId))
      .orderBy(desc(milestoneHistory.createdAt))
      .all();
  }

  getMilestoneById(id: number): (Milestone & { steps: MilestoneStep[]; history: MilestoneHistoryEntry[] }) | undefined {
    const m = db.select().from(milestones).where(eq(milestones.id, id)).get();
    if (!m) return undefined;
    const steps = db.select().from(milestoneSteps).where(eq(milestoneSteps.milestoneId, id)).all();
    const history = this.getMilestoneHistory(id);
    return { ...m, steps, history };
  }

  updateMilestone(id: number, updates: Partial<Milestone>): void {
    db.update(milestones).set(updates).where(eq(milestones.id, id)).run();
  }

  updateMilestoneStep(stepId: number, status: string): void {
    db.update(milestoneSteps).set({ status }).where(eq(milestoneSteps.id, stepId)).run();
  }

  addMilestoneStep(milestoneId: number, weekNumber: number, description: string): MilestoneStep {
    return db.insert(milestoneSteps).values({ milestoneId, weekNumber, description }).returning().get();
  }

  deleteMilestoneStep(stepId: number): void {
    db.delete(milestoneSteps).where(eq(milestoneSteps.id, stepId)).run();
  }

  completeMilestone(milestoneId: number, userId: number): void {
    db.update(milestones).set({ status: "completed" }).where(eq(milestones.id, milestoneId)).run();
    this.addMilestoneHistoryEntry(milestoneId, userId, "completed");
  }

  // ==================== PHASE 4: CALIBRATION ====================

  saveCalibrationSnapshot(userId: number, data: Partial<CalibrationSnapshot>): CalibrationSnapshot {
    return db.insert(calibrationSnapshots).values({
      userId,
      date: new Date().toISOString().split("T")[0],
      ...data,
      createdAt: new Date().toISOString(),
    }).returning().get();
  }

  getLatestCalibration(userId: number): CalibrationSnapshot | undefined {
    return db.select().from(calibrationSnapshots)
      .where(eq(calibrationSnapshots.userId, userId))
      .orderBy(desc(calibrationSnapshots.createdAt))
      .limit(1)
      .get();
  }

  getCalibrationHistory(userId: number, limit: number = 10): CalibrationSnapshot[] {
    return db.select().from(calibrationSnapshots)
      .where(eq(calibrationSnapshots.userId, userId))
      .orderBy(desc(calibrationSnapshots.createdAt))
      .limit(limit)
      .all();
  }

  // ==================== PHASE 4: PROFILE EDITING ====================

  updateProfile(userId: number, updates: Partial<Profile>): void {
    db.update(profiles).set({ ...updates, updatedAt: new Date().toISOString() }).where(eq(profiles.userId, userId)).run();
  }

  addCondition(userId: number, name: string, isChronic: boolean): UserCondition {
    return db.insert(userConditions).values({ userId, conditionName: name, isChronic }).returning().get();
  }

  removeCondition(conditionId: number): void {
    db.delete(userConditions).where(eq(userConditions.id, conditionId)).run();
  }

  addMedication(userId: number, name: string): UserMedication {
    return db.insert(userMedications).values({ userId, medicationName: name }).returning().get();
  }

  removeMedication(medicationId: number): void {
    db.delete(userMedications).where(eq(userMedications.id, medicationId)).run();
  }

  addGoal(userId: number, goalType: string, customDesc?: string, targetValue?: string, targetTimeline?: string): UserGoal {
    return db.insert(userGoals).values({ userId, goalType, customDescription: customDesc, targetValue, targetTimeline }).returning().get();
  }

  removeGoal(goalId: number): void {
    db.delete(userGoals).where(eq(userGoals.id, goalId)).run();
  }

  // ==================== PHASE 4: NOTIFICATION PREFS ====================

  getNotificationPrefs(userId: number): NotificationPref | undefined {
    return db.select().from(notificationPrefs).where(eq(notificationPrefs.userId, userId)).get();
  }

  saveNotificationPrefs(userId: number, prefs: Partial<NotificationPref>): NotificationPref {
    const existing = db.select().from(notificationPrefs).where(eq(notificationPrefs.userId, userId)).get();
    if (existing) {
      db.update(notificationPrefs).set(prefs).where(eq(notificationPrefs.userId, userId)).run();
      return db.select().from(notificationPrefs).where(eq(notificationPrefs.userId, userId)).get()!;
    }
    return db.insert(notificationPrefs).values({ userId, ...prefs }).returning().get();
  }

  // ==================== PHASE 4: DATA EXPORT ====================

  getFullExportData(userId: number): any {
    const user = this.getUserById(userId);
    const profile = this.getProfile(userId);
    const conditions = this.getConditions(userId);
    const painAreas = this.getPainAreas(userId);
    const medications = this.getMedications(userId);
    const dietaryPrefs = this.getDietaryPrefs(userId);
    const activities = this.getActivities(userId);
    const goals = this.getGoals(userId);
    const allMilestones = this.getMilestones(userId);
    const allCheckIns = db.select().from(checkIns).where(eq(checkIns.userId, userId)).orderBy(desc(checkIns.date)).all();
    const allFoodLogs = allCheckIns.flatMap(ci => this.getFoodLogsForCheckIn(ci.id));
    const allWaterLogs = allCheckIns.flatMap(ci => this.getWaterLogsForCheckIn(ci.id));
    const chatMsgs = this.getRecentChatHistory(userId, 1000);
    const reviews = db.select().from(weeklyReviews).where(eq(weeklyReviews.userId, userId)).all();
    const calibrations = this.getCalibrationHistory(userId, 100);
    const notifPrefs = this.getNotificationPrefs(userId);

    return {
      exportedAt: new Date().toISOString(),
      user: user ? { id: user.id, email: user.email, createdAt: user.createdAt } : null,
      profile,
      conditions,
      painAreas,
      medications,
      dietaryPrefs,
      activities,
      goals,
      milestones: allMilestones,
      checkIns: allCheckIns,
      foodLogs: allFoodLogs,
      waterLogs: allWaterLogs,
      chatMessages: chatMsgs,
      weeklyReviews: reviews,
      calibrationSnapshots: calibrations,
      notificationPrefs: notifPrefs,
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

    // Delete chat messages and weekly reviews
    db.delete(chatMessages).where(eq(chatMessages.userId, userId)).run();
    db.delete(weeklyReviews).where(eq(weeklyReviews.userId, userId)).run();

    // Delete milestones, steps, and history
    const existingMilestones = db.select().from(milestones).where(eq(milestones.userId, userId)).all();
    for (const m of existingMilestones) {
      db.delete(milestoneSteps).where(eq(milestoneSteps.milestoneId, m.id)).run();
      db.delete(milestoneHistory).where(eq(milestoneHistory.milestoneId, m.id)).run();
    }
    db.delete(milestones).where(eq(milestones.userId, userId)).run();

    // Delete calibration snapshots and notification prefs
    db.delete(calibrationSnapshots).where(eq(calibrationSnapshots.userId, userId)).run();
    db.delete(notificationPrefs).where(eq(notificationPrefs.userId, userId)).run();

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
