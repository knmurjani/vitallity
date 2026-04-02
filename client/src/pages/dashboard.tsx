import { useEffect, useState } from "react";
import { useAuth, useAuthFetch } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import {
  Settings,
  ClipboardList,
  Flag,
  Zap,
  Heart,
  Brain,
  Check,
  AlertTriangle,
  MoveRight,
} from "lucide-react";

interface DashboardData {
  profile: any;
  goals: any[];
  milestones: any[];
  recentCheckIns: any[];
  conditions: any[];
  medications: any[];
  stats: { checkInCount: number; activeMilestones: number };
}

function getGreeting(name?: string | null): string {
  const hour = new Date().getHours();
  const n = name || "";
  if (hour < 12) return `Good morning, ${n}`;
  if (hour < 17) return `Good afternoon, ${n}`;
  if (hour < 21) return `Good evening, ${n}`;
  return `Hey ${n}`;
}

function getCheckInTitle(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning Check-in";
  if (hour < 17) return "Midday Update";
  return "Evening Reflection";
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getMoodIndicator(mood: number | null) {
  if (!mood) return null;
  if (mood >= 7) return { icon: Check, color: "text-primary bg-primary/10" };
  if (mood >= 4) return { icon: Zap, color: "text-[hsl(var(--gold))] bg-[hsl(var(--gold))]/10" };
  return { icon: AlertTriangle, color: "text-[hsl(var(--rose))] bg-[hsl(var(--rose))]/10" };
}

export default function Dashboard() {
  const { user } = useAuth();
  const authFetch = useAuthFetch();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    authFetch("GET", "/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .catch(() => {});
  }, [authFetch]);

  const profile = data?.profile;
  const goals = data?.goals || [];
  const dashMilestones = data?.milestones || [];
  const recentCheckIns = data?.recentCheckIns || [];
  const stats = data?.stats || { checkInCount: 0, activeMilestones: 0 };

  const hasLoseWeightGoal = goals.some((g) => g.goalType === "Lose Weight");
  const currentWeight = profile?.weightKg;
  const targetWeight = profile?.targetWeightKg;
  const startWeight = currentWeight;
  const latestWeightCheckIn = recentCheckIns.find((c) => c.weight);
  const displayWeight = latestWeightCheckIn
    ? latestWeightCheckIn.weight / 10
    : currentWeight;

  const weightProgress =
    hasLoseWeightGoal && startWeight && targetWeight && displayWeight
      ? Math.min(
          100,
          Math.max(
            0,
            ((startWeight - displayWeight) / (startWeight - targetWeight)) * 100
          )
        )
      : 0;

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      {/* Forest green gradient header */}
      <div className="bg-gradient-to-b from-[#2C5E3F] to-[#3A7A52] rounded-b-3xl px-5 pt-6 pb-8">
        <div className="max-w-[560px] mx-auto">
          {/* Top row: date + settings */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-white/70 text-sm font-body">
              {formatDate(new Date())}
            </p>
            <button
              onClick={() => setLocation("/settings")}
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
              data-testid="settings-btn"
            >
              <Settings className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Greeting */}
          <h1
            className="font-display text-2xl font-bold text-white mb-6"
            data-testid="dashboard-greeting"
          >
            {getGreeting(profile?.name || user?.name)}
          </h1>

          {/* Stat tiles */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Weight
              </p>
              <p className="text-white font-display text-lg font-bold">
                {displayWeight || "--"}
                <span className="text-white/60 text-xs font-body">
                  {" "}
                  {targetWeight ? `\u2192 ${targetWeight}kg` : "kg"}
                </span>
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Check-ins
              </p>
              <p className="text-white font-display text-lg font-bold">
                {stats.checkInCount}
                <span className="text-white/60 text-xs font-body"> tracked</span>
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Milestones
              </p>
              <p className="text-white font-display text-lg font-bold">
                {stats.activeMilestones}
                <span className="text-white/60 text-xs font-body"> active</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Body content */}
      <div className="max-w-[560px] mx-auto px-5 py-6 space-y-6">
        {/* Check-in CTA Card */}
        <button
          onClick={() => setLocation("/checkin")}
          className="w-full bg-[hsl(var(--accent-faded))] rounded-2xl p-5 text-left flex items-center gap-4"
          data-testid="checkin-cta"
        >
          <div className="w-12 h-12 rounded-xl bg-[hsl(var(--accent))]/15 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-6 h-6 text-[hsl(var(--accent))]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg font-bold text-foreground">
              {getCheckInTitle()}
            </p>
            <p className="text-text-mid text-sm">
              Log mood, food, activity, and plan ahead
            </p>
          </div>
          <MoveRight className="w-5 h-5 text-[hsl(var(--accent))] flex-shrink-0" />
        </button>

        {/* Weight Progress (only for Lose Weight goal) */}
        {hasLoseWeightGoal && startWeight && targetWeight && (
          <div className="vitallity-card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">
                Weight Progress
              </p>
              <p className="text-sm text-primary font-semibold">
                {Math.round(weightProgress)}%
              </p>
            </div>
            <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${weightProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-text-mid">
              <span>{startWeight}kg</span>
              <span className="font-semibold text-foreground">
                {displayWeight || startWeight}kg
              </span>
              <span>{targetWeight}kg</span>
            </div>
          </div>
        )}

        {/* Active Milestones */}
        {dashMilestones.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Milestones
              </h2>
            </div>
            <div className="space-y-3">
              {dashMilestones
                .filter(
                  (m: any) => m.status === "planned" || m.status === "active"
                )
                .map((m: any) => (
                  <div key={m.id} className="vitallity-card p-4">
                    <p className="font-semibold text-foreground text-sm mb-1">
                      {m.title}
                    </p>
                    <p className="text-xs text-text-mid mb-2">
                      Target: {m.target} &middot; {m.timeframe}
                      {m.movedCount > 0 && (
                        <span className="text-[hsl(var(--gold))] ml-2">
                          Adjusted {m.movedCount}x
                        </span>
                      )}
                    </p>
                    {/* Weekly step progress */}
                    {m.steps && m.steps.length > 0 && (
                      <div className="flex gap-1">
                        {m.steps.map((s: any) => (
                          <div
                            key={s.id}
                            className={`h-1.5 flex-1 rounded-full ${
                              s.status === "completed"
                                ? "bg-primary"
                                : "bg-muted"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Recent Check-ins */}
        {recentCheckIns.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-foreground mb-3">
              Recent Check-ins
            </h2>
            <div className="space-y-2">
              {recentCheckIns.map((c: any) => {
                const mood = getMoodIndicator(c.mood);
                const MoodIcon = mood?.icon;
                return (
                  <div
                    key={c.id}
                    className="vitallity-card p-4 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {c.date}
                        {c.timeOfDay && (
                          <span className="text-text-mid font-normal ml-2 capitalize">
                            {c.timeOfDay}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-text-mid mt-0.5">
                        E:{c.energy || "-"} M:{c.mood || "-"} S:
                        {c.stress || "-"}
                        {c.weight ? ` \u00B7 ${(c.weight / 10).toFixed(1)}kg` : ""}
                      </p>
                    </div>
                    {MoodIcon && (
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${mood.color}`}
                      >
                        <MoodIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
