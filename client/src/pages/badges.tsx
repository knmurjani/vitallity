import { useState, useEffect } from "react";
import { useAuthFetch } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { ArrowLeft, Trophy, Flame, Star, Heart, Target, Zap, Crown, Shield, Lock, Gift } from "lucide-react";

const TIER_COLORS: Record<string, string> = {
  bronze: "#CD7F32",
  silver: "#C0C0C0",
  gold: "#FFD700",
  platinum: "#E5E4E2",
};

const ICON_MAP: Record<string, React.ElementType> = {
  trophy: Trophy,
  flame: Flame,
  star: Star,
  heart: Heart,
  target: Target,
  zap: Zap,
  crown: Crown,
  shield: Shield,
};

interface BadgeItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  iconType: string;
  category: string;
  pointsAwarded: number;
  tier: string;
  earned: boolean;
  earnedAt: string | null;
}

export default function BadgesPage() {
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [, setLocation] = useLocation();
  const authFetch = useAuthFetch();

  useEffect(() => {
    async function load() {
      try {
        const [badgesRes, myRes] = await Promise.all([
          authFetch("GET", "/api/badges"),
          authFetch("GET", "/api/badges/my"),
        ]);
        const badgesData = await badgesRes.json();
        const myData = await myRes.json();
        setBadges(badgesData.badges || []);
        setTotalPoints(myData.totalPoints || 0);
        setStreak(myData.streak || 0);
      } catch {}
    }
    load();
  }, [authFetch]);

  const earned = badges.filter(b => b.earned);
  const unearned = badges.filter(b => !b.earned);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/15 to-background px-4 pt-4 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button
              data-testid="badges-back"
              onClick={() => setLocation("/")}
              className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div
              data-testid="badges-points-pill"
              className="flex items-center gap-1.5 bg-primary/10 rounded-full px-3 py-1.5"
            >
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">{totalPoints.toLocaleString()}</span>
            </div>
          </div>

          <h1
            className="text-2xl font-bold text-center"
            style={{ fontFamily: "'Playfair Display', serif" }}
            data-testid="badges-title"
          >
            Vitallity Rewards
          </h1>
          <p className="text-center text-muted-foreground text-sm mt-1">
            {earned.length} of {badges.length} badges earned
            {streak > 0 && ` -- ${streak} day streak`}
          </p>
        </div>
      </div>

      {/* Badge Grid */}
      <div className="max-w-lg mx-auto px-4 pb-8">
        {/* Earned */}
        {earned.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Earned</h2>
            <div className="grid grid-cols-2 gap-3">
              {earned.map(b => (
                <BadgeCard key={b.id} badge={b} />
              ))}
            </div>
          </div>
        )}

        {/* Locked */}
        {unearned.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Locked</h2>
            <div className="grid grid-cols-2 gap-3">
              {unearned.map(b => (
                <BadgeCard key={b.id} badge={b} />
              ))}
            </div>
          </div>
        )}

        {/* Coming Soon */}
        <div className="vitallity-card p-4 text-center mt-4" data-testid="rewards-store-coming-soon">
          <Gift className="w-8 h-8 text-primary mx-auto mb-2" />
          <h3 className="text-sm font-semibold">Rewards Store</h3>
          <p className="text-xs text-muted-foreground mt-1">Coming Soon -- redeem points for rewards</p>
        </div>
      </div>
    </div>
  );
}

function BadgeCard({ badge }: { badge: BadgeItem }) {
  const Icon = ICON_MAP[badge.iconType] || Trophy;
  const tierColor = TIER_COLORS[badge.tier] || TIER_COLORS.bronze;

  return (
    <div
      data-testid={`badge-card-${badge.slug}`}
      className={`vitallity-card p-4 flex flex-col items-center text-center relative ${
        !badge.earned ? "opacity-50" : ""
      }`}
    >
      {!badge.earned && (
        <div className="absolute top-2 right-2">
          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      )}
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center mb-2"
        style={{
          backgroundColor: badge.earned ? `${tierColor}20` : "hsl(var(--muted))",
          color: badge.earned ? tierColor : "hsl(var(--muted-foreground))",
        }}
      >
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-xs font-semibold leading-tight">{badge.name}</h3>
      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{badge.description}</p>
      {badge.earned && badge.earnedAt && (
        <p className="text-[10px] text-primary font-medium mt-1">
          +{badge.pointsAwarded} pts
        </p>
      )}
    </div>
  );
}
