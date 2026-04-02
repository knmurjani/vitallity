import { useEffect, useState, useCallback } from "react";
import { useAuth, useAuthFetch } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import {
  Settings,
  ClipboardList,
  Flag,
  Zap,
  Check,
  AlertTriangle,
  MoveRight,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  Pause,
  CheckCircle,
  BarChart3,
  Flame,
  Trophy,
  Star,
  Heart,
  Target,
  Crown,
  Shield,
  Award,
} from "lucide-react";
import ChatSheet from "@/components/chat-sheet";

interface DashboardData {
  profile: any;
  goals: any[];
  milestones: any[];
  recentCheckIns: any[];
  conditions: any[];
  medications: any[];
  stats: { checkInCount: number; activeMilestones: number };
}

interface WeeklyReviewData {
  summary?: string;
  wins?: string[];
  improvements?: string[];
  nextWeekFocus?: string;
}

interface CalibrationData {
  snapshot: any;
  gaps: { type: string; message: string; statedScore: number; actualMetric: number }[];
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
  const [chatOpen, setChatOpen] = useState(false);
  const [weeklyReview, setWeeklyReview] = useState<WeeklyReviewData | null>(null);
  const [reviewExpanded, setReviewExpanded] = useState(false);
  const [calibration, setCalibration] = useState<CalibrationData | null>(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [recentBadges, setRecentBadges] = useState<any[]>([]);

  useEffect(() => {
    authFetch("GET", "/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .catch(() => {});

    authFetch("GET", "/api/ai/weekly-review/latest")
      .then((res) => res.json())
      .then((d) => {
        if (d.review?.data) setWeeklyReview(d.review.data);
      })
      .catch(() => {});

    authFetch("GET", "/api/calibration")
      .then((res) => res.json())
      .then((d) => {
        if (d.gaps && d.gaps.length > 0) setCalibration(d);
      })
      .catch(() => {});

    authFetch("GET", "/api/badges/my")
      .then((res) => res.json())
      .then((d) => {
        setTotalPoints(d.totalPoints || 0);
        setStreak(d.streak || 0);
        setRecentBadges((d.badges || []).slice(0, 5));
      })
      .catch(() => {});
  }, [authFetch]);

  const profile = data?.profile;
  const goals = data?.goals || [];
  const dashMilestones = data?.milestones || [];
  const recentCheckIns = data?.recentCheckIns || [];
  const stats = data?.stats || { checkInCount: 0, activeMilestones: 0 };

  const activeMilestones = dashMilestones.filter(
    (m: any) => m.status === "planned" || m.status === "active" || m.status === "paused"
  );
  const completedMilestones = dashMilestones.filter((m: any) => m.status === "completed");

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
          {/* Top row: date + points + settings */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-white/70 text-sm font-body">
              {formatDate(new Date())}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLocation("/badges")}
                className="flex items-center gap-1.5 bg-white/15 rounded-full px-2.5 py-1.5"
                data-testid="points-pill"
              >
                <Zap className="w-3.5 h-3.5 text-[hsl(var(--gold))]" />
                <span className="text-xs font-semibold text-white">{totalPoints.toLocaleString()}</span>
              </button>
              <button
                onClick={() => setLocation("/settings")}
                className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
                data-testid="settings-btn"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Greeting */}
          <h1
            className="font-display text-2xl font-bold text-white mb-6"
            data-testid="dashboard-greeting"
          >
            {getGreeting(profile?.name || user?.name)}
          </h1>

          {/* Stat tiles */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Weight
              </p>
              <p className="text-white font-display text-base font-bold">
                {displayWeight || "--"}
                <span className="text-white/60 text-[10px] font-body"> kg</span>
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Check-ins
              </p>
              <p className="text-white font-display text-base font-bold">
                {stats.checkInCount}
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Milestones
              </p>
              <p className="text-white font-display text-base font-bold">
                {stats.activeMilestones}
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center" data-testid="streak-stat">
              <p className="text-white/60 text-[10px] font-semibold uppercase tracking-wider mb-1">
                Streak
              </p>
              <p className="text-white font-display text-base font-bold">
                {streak}
                <span className="text-white/60 text-[10px] font-body"> days</span>
              </p>
            </div>
          </div>

          {/* Recent badges horizontal scroll */}
          {recentBadges.length > 0 && (
            <div className="mt-3">
              <button
                onClick={() => setLocation("/badges")}
                className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1"
                data-testid="recent-badges"
              >
                {recentBadges.map((b: any) => {
                  const badgeIconMap: Record<string, React.ElementType> = {
                    trophy: Trophy, flame: Flame, star: Star, heart: Heart,
                    target: Target, zap: Zap, crown: Crown, shield: Shield,
                  };
                  const BadgeIcon = badgeIconMap[b.iconType] || Award;
                  return (
                    <div key={b.id} className="flex items-center gap-1.5 bg-white/10 rounded-full px-2.5 py-1 shrink-0">
                      <BadgeIcon className="w-3 h-3 text-[hsl(var(--gold))]" />
                      <span className="text-[10px] font-medium text-white whitespace-nowrap">{b.name}</span>
                    </div>
                  );
                })}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body content */}
      <div className="max-w-[560px] mx-auto px-5 py-6 space-y-6 pb-24">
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

        {/* Daily Log CTA Card */}
        <button
          onClick={() => setLocation("/daily-log")}
          className="w-full bg-primary/5 rounded-2xl p-5 text-left flex items-center gap-4"
          data-testid="daily-log-cta"
        >
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg font-bold text-foreground">
              Daily Log
            </p>
            <p className="text-text-mid text-sm">
              Track nutrition, activity, sleep & wellness
            </p>
          </div>
          <MoveRight className="w-5 h-5 text-primary flex-shrink-0" />
        </button>

        {/* Calibration Insight Card */}
        {calibration && calibration.gaps.length > 0 && (
          <div className="bg-[hsl(var(--violet))]/5 border border-[hsl(var(--violet))]/15 rounded-2xl p-4" data-testid="calibration-card">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-[hsl(var(--violet))]" />
              <p className="text-xs font-semibold text-[hsl(var(--violet))] uppercase tracking-wider">Journey Calibration</p>
            </div>
            <p className="text-sm text-foreground mb-3">{calibration.gaps[0].message}</p>
            <button
              onClick={() => setChatOpen(true)}
              className="text-xs font-semibold text-[hsl(var(--violet))] flex items-center gap-1"
              aria-label="Adjust my plan"
            >
              Adjust my plan <MoveRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Weekly Review Card */}
        {weeklyReview && weeklyReview.summary && (
          <div className="bg-gradient-to-br from-[#2C5E3F]/5 to-[#3A7A52]/10 rounded-2xl border border-primary/10 overflow-hidden" data-testid="weekly-review-card">
            <button
              onClick={() => setReviewExpanded(!reviewExpanded)}
              className="w-full p-4 flex items-center gap-3 text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Flag className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Weekly Review</p>
                <p className="text-sm text-foreground mt-0.5 line-clamp-1">{weeklyReview.summary}</p>
              </div>
              {reviewExpanded ? (
                <ChevronUp className="w-4 h-4 text-text-mid flex-shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-text-mid flex-shrink-0" />
              )}
            </button>
            {reviewExpanded && (
              <div className="px-4 pb-4 space-y-3">
                {weeklyReview.wins && weeklyReview.wins.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1.5">Wins</p>
                    {weeklyReview.wins.map((w, i) => (
                      <div key={i} className="flex items-start gap-2 mb-1">
                        <Check className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-foreground">{w}</p>
                      </div>
                    ))}
                  </div>
                )}
                {weeklyReview.improvements && weeklyReview.improvements.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1.5">Areas to Improve</p>
                    {weeklyReview.improvements.map((imp, i) => (
                      <div key={i} className="flex items-start gap-2 mb-1">
                        <ArrowUp className="w-3.5 h-3.5 text-[hsl(var(--accent))] mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-foreground">{imp}</p>
                      </div>
                    ))}
                  </div>
                )}
                {weeklyReview.nextWeekFocus && (
                  <div className="bg-primary/5 rounded-lg px-3 py-2">
                    <p className="text-xs font-semibold text-primary">Next Week's Focus</p>
                    <p className="text-xs text-foreground mt-0.5">{weeklyReview.nextWeekFocus}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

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
        {activeMilestones.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Milestones
              </h2>
            </div>
            <div className="space-y-3">
              {activeMilestones.map((m: any) => (
                <button
                  key={m.id}
                  onClick={() => setLocation(`/milestone/${m.id}`)}
                  className="w-full vitallity-card p-4 text-left"
                  data-testid={`milestone-card-${m.id}`}
                  aria-label={`View milestone: ${m.title}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-foreground text-sm flex-1">
                      {m.title}
                    </p>
                    {m.status === "paused" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[hsl(var(--gold))]/10 text-[hsl(var(--gold))]" data-testid="paused-badge">
                        <Pause className="w-3 h-3" />
                        Paused -- focus on recovery
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-mid mb-2">
                    Target: {m.target} &middot; {m.timeframe}
                    {m.movedCount > 0 && (
                      <span className="text-[hsl(var(--gold))] ml-2">
                        Adjusted {m.movedCount}x
                      </span>
                    )}
                  </p>
                  {m.steps && m.steps.length > 0 && (
                    <div className="flex gap-1">
                      {m.steps.map((s: any) => (
                        <div
                          key={s.id}
                          className={`h-1.5 flex-1 rounded-full ${
                            s.status === "done"
                              ? "bg-primary"
                              : s.status === "skipped"
                              ? "bg-[hsl(var(--gold))]/40"
                              : "bg-muted"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Completed Milestones */}
        {completedMilestones.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Completed ({completedMilestones.length})
              </h2>
            </div>
            <div className="space-y-2">
              {completedMilestones.map((m: any) => (
                <button
                  key={m.id}
                  onClick={() => setLocation(`/milestone/${m.id}`)}
                  className="w-full vitallity-card p-3 text-left opacity-70"
                  data-testid={`completed-milestone-${m.id}`}
                  aria-label={`View completed milestone: ${m.title}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{m.title}</p>
                      <p className="text-xs text-text-mid truncate">
                        {m.target}
                        {m.movedCount > 0 && ` · Adjusted ${m.movedCount}x`}
                      </p>
                    </div>
                  </div>
                </button>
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

      {/* Chat FAB */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#2C5E3F] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#234D33] transition-colors z-40"
        data-testid="chat-fab"
        aria-label="Open chat"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chat Sheet */}
      <ChatSheet isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
