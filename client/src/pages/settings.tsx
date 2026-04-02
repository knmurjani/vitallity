import { useEffect, useState } from "react";
import { useAuth, useAuthFetch } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  User,
  Flag,
  Heart,
  Activity,
  Brain,
  Trash2,
  Pill,
  Target,
} from "lucide-react";

interface SettingsData {
  user: { id: number; email: string };
  profile: any;
  goals: any[];
  conditions: any[];
  painAreas: any[];
  medications: any[];
  dietaryPrefs: any[];
  activities: any[];
  milestones: any[];
}

export default function Settings() {
  const { user, logout } = useAuth();
  const authFetch = useAuthFetch();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<SettingsData | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    authFetch("GET", "/api/settings")
      .then((res) => res.json())
      .then(setData)
      .catch(() => {});
  }, [authFetch]);

  const handleReset = async () => {
    setResetting(true);
    try {
      await authFetch("POST", "/api/settings/reset");
      logout();
      setLocation("/");
    } catch {
      setResetting(false);
    }
  };

  const profile = data?.profile;
  const goals = data?.goals || [];
  const conditions = data?.conditions || [];
  const medications = data?.medications || [];
  const milestones = data?.milestones || [];

  return (
    <div className="min-h-screen bg-background" data-testid="settings-page">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#2C5E3F] to-[#3A7A52] px-5 pt-6 pb-6">
        <div className="max-w-[560px] mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLocation("/dashboard")}
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
              data-testid="back-to-dashboard"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <h1 className="font-display text-xl font-bold text-white">
              Settings
            </h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[560px] mx-auto px-5 py-6 space-y-4">
        {/* Profile Summary */}
        <div className="vitallity-card p-5" data-testid="profile-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                {profile?.name || "User"}
              </h2>
              <p className="text-xs text-text-mid">{data?.user?.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {profile?.age && (
              <div>
                <p className="text-text-mid text-xs">Age</p>
                <p className="font-semibold text-foreground">{profile.age}</p>
              </div>
            )}
            {profile?.gender && (
              <div>
                <p className="text-text-mid text-xs">Gender</p>
                <p className="font-semibold text-foreground capitalize">
                  {profile.gender}
                </p>
              </div>
            )}
            {profile?.heightCm && (
              <div>
                <p className="text-text-mid text-xs">Height</p>
                <p className="font-semibold text-foreground">
                  {profile.heightCm} cm
                </p>
              </div>
            )}
            {profile?.weightKg && (
              <div>
                <p className="text-text-mid text-xs">Weight</p>
                <p className="font-semibold text-foreground">
                  {profile.weightKg} kg
                </p>
              </div>
            )}
            {profile?.bmi && (
              <div>
                <p className="text-text-mid text-xs">BMI</p>
                <p className="font-semibold text-foreground">{profile.bmi}</p>
              </div>
            )}
            {profile?.activityLevel && (
              <div>
                <p className="text-text-mid text-xs">Activity Level</p>
                <p className="font-semibold text-foreground capitalize">
                  {profile.activityLevel}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Goals */}
        {goals.length > 0 && (
          <div className="vitallity-card p-5" data-testid="goals-card">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Goals</h2>
            </div>
            <div className="space-y-2">
              {goals.map((g: any) => (
                <div
                  key={g.id}
                  className="flex items-center gap-2 text-sm bg-muted/50 rounded-lg px-3 py-2"
                >
                  <Flag className="w-3.5 h-3.5 text-[hsl(var(--accent))] flex-shrink-0" />
                  <span className="text-foreground font-medium">
                    {g.goalType}
                  </span>
                  {g.targetValue && (
                    <span className="text-text-mid text-xs ml-auto">
                      {g.targetValue}
                    </span>
                  )}
                </div>
              ))}
              {profile?.targetWeightKg && (
                <p className="text-xs text-text-mid mt-1">
                  Target weight: {profile.targetWeightKg} kg
                  {profile.weightTimeline && ` (${profile.weightTimeline})`}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Conditions */}
        {conditions.length > 0 && (
          <div className="vitallity-card p-5" data-testid="conditions-card">
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-4 h-4 text-[hsl(var(--rose))]" />
              <h2 className="text-sm font-semibold text-foreground">
                Conditions
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {conditions.map((c: any) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[hsl(var(--rose))]/10 text-[hsl(var(--rose))]"
                >
                  {c.conditionName}
                  {c.isChronic && (
                    <span className="text-[10px] opacity-70">(chronic)</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Medications */}
        {medications.length > 0 && (
          <div className="vitallity-card p-5" data-testid="medications-card">
            <div className="flex items-center gap-2 mb-3">
              <Pill className="w-4 h-4 text-[hsl(var(--violet))]" />
              <h2 className="text-sm font-semibold text-foreground">
                Medications
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {medications.map((m: any) => (
                <span
                  key={m.id}
                  className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-[hsl(var(--violet))]/10 text-[hsl(var(--violet))]"
                >
                  {m.medicationName}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Milestones */}
        {milestones.length > 0 && (
          <div className="vitallity-card p-5" data-testid="milestones-card">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Milestones
              </h2>
            </div>
            <p className="text-sm text-foreground">
              <span className="font-display text-lg font-bold text-primary">
                {milestones.length}
              </span>{" "}
              <span className="text-text-mid">
                milestone{milestones.length !== 1 ? "s" : ""} created
              </span>
            </p>
            <div className="mt-2 space-y-1.5">
              {milestones.map((m: any) => (
                <div key={m.id} className="text-xs text-text-mid">
                  <span className="font-medium text-foreground">{m.title}</span>
                  {m.target && <span> &middot; {m.target}</span>}
                  {m.timeframe && <span> &middot; {m.timeframe}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Calibration Scores */}
        {(profile?.nutritionKnowledge ||
          profile?.exerciseKnowledge ||
          profile?.selfDiscipline ||
          profile?.consistencyHistory) && (
          <div className="vitallity-card p-5" data-testid="calibration-card">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-[hsl(var(--slate))]" />
              <h2 className="text-sm font-semibold text-foreground">
                Calibration Scores
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {profile?.nutritionKnowledge && (
                <div>
                  <p className="text-text-mid text-xs">Nutrition Knowledge</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${getCalibrationPercent(profile.nutritionKnowledge)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground capitalize">
                      {profile.nutritionKnowledge}
                    </span>
                  </div>
                </div>
              )}
              {profile?.exerciseKnowledge && (
                <div>
                  <p className="text-text-mid text-xs">Exercise Knowledge</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: `${getCalibrationPercent(profile.exerciseKnowledge)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground capitalize">
                      {profile.exerciseKnowledge}
                    </span>
                  </div>
                </div>
              )}
              {profile?.selfDiscipline && (
                <div>
                  <p className="text-text-mid text-xs">Self Discipline</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[hsl(var(--accent))] rounded-full"
                        style={{
                          width: `${getCalibrationPercent(profile.selfDiscipline)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground capitalize">
                      {profile.selfDiscipline}
                    </span>
                  </div>
                </div>
              )}
              {profile?.consistencyHistory && (
                <div>
                  <p className="text-text-mid text-xs">Consistency</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[hsl(var(--accent))] rounded-full"
                        style={{
                          width: `${getCalibrationPercent(profile.consistencyHistory)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground capitalize">
                      {profile.consistencyHistory}
                    </span>
                  </div>
                </div>
              )}
            </div>
            {profile?.whyNow && (
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-text-mid text-xs mb-1">Why Now</p>
                <p className="text-sm text-foreground">{profile.whyNow}</p>
              </div>
            )}
          </div>
        )}

        {/* Reset All Data */}
        <div className="pt-4">
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-[hsl(var(--rose))]/30 text-[hsl(var(--rose))] font-semibold text-sm hover:bg-[hsl(var(--rose))]/5 transition-colors"
              data-testid="reset-btn"
            >
              <Trash2 className="w-4 h-4" />
              Reset All Data
            </button>
          ) : (
            <div className="vitallity-card p-5 border-2 border-[hsl(var(--rose))]/30">
              <p className="text-sm font-semibold text-foreground mb-1">
                Are you sure?
              </p>
              <p className="text-xs text-text-mid mb-4">
                This will permanently delete all your data including check-ins,
                goals, milestones, and profile information. You will need to
                complete onboarding again.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-foreground"
                  data-testid="reset-cancel"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  disabled={resetting}
                  className="flex-1 py-2.5 rounded-xl bg-[hsl(var(--rose))] text-white text-sm font-semibold disabled:opacity-50"
                  data-testid="reset-confirm"
                >
                  {resetting ? "Resetting..." : "Yes, Reset Everything"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={() => {
            logout();
            setLocation("/");
          }}
          className="w-full py-3 text-sm font-semibold text-text-mid"
          data-testid="logout-btn"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

function getCalibrationPercent(level: string): number {
  switch (level) {
    case "beginner":
      return 25;
    case "some":
      return 50;
    case "moderate":
      return 50;
    case "good":
      return 75;
    case "advanced":
      return 100;
    case "expert":
      return 100;
    case "low":
      return 25;
    case "medium":
      return 50;
    case "high":
      return 75;
    case "strong":
      return 100;
    default:
      return 50;
  }
}
