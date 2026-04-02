import { useState, useCallback } from "react";
import { Heart, ClipboardList, CalendarCheck, TrendingUp, Award, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthFetch } from "@/hooks/use-auth";

interface AppTourProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    icon: Heart,
    title: "Welcome to Vitallity",
    description:
      "Your personal wellness companion. Vitallity learns about you to create a plan that actually works -- not a cookie-cutter program.",
  },
  {
    icon: ClipboardList,
    title: "Tell Us About You",
    description:
      "Complete your health profile so we can personalize everything. It takes about 10 minutes and covers your health history, lifestyle, diet, and goals.",
  },
  {
    icon: CalendarCheck,
    title: "Daily Check-ins",
    description:
      "Log your mood, food, activity, and sleep daily. Our AI coach adapts your plan based on how you're actually doing -- not just what you planned.",
  },
  {
    icon: TrendingUp,
    title: "Track Everything",
    description:
      "Use the Daily Log to track calories, macros, steps, sleep quality, stress, and more. Export to Google Sheets anytime.",
  },
  {
    icon: Award,
    title: "Earn Rewards",
    description:
      "Complete your profile, log daily, maintain streaks -- earn badges and points. Stay consistent and watch your progress grow.",
  },
  {
    icon: MessageCircle,
    title: "Chat with Your AI Coach",
    description:
      "Ask questions, get personalized advice, or just vent. Your AI coach knows your health history and adapts to you.",
  },
];

export default function AppTour({ onComplete }: AppTourProps) {
  const [current, setCurrent] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const authFetch = useAuthFetch();

  const isLast = current === SLIDES.length - 1;

  const handleComplete = useCallback(async () => {
    try {
      await authFetch("POST", "/api/user/tour-complete");
    } catch {}
    onComplete();
  }, [authFetch, onComplete]);

  const next = () => {
    if (isLast) {
      handleComplete();
    } else {
      setCurrent(c => c + 1);
    }
  };

  const prev = () => {
    if (current > 0) setCurrent(c => c - 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (diff > 50 && !isLast) setCurrent(c => c + 1);
    if (diff < -50 && current > 0) setCurrent(c => c - 1);
    setTouchStart(null);
  };

  const slide = SLIDES[current];
  const Icon = slide.icon;

  return (
    <div
      className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center"
      data-testid="app-tour"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="w-full max-w-md mx-auto px-6 flex flex-col items-center text-center flex-1 justify-center">
        {/* Icon */}
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-8">
          <Icon className="w-12 h-12 text-primary" />
        </div>

        {/* Title */}
        <h1
          className="text-2xl font-bold mb-4"
          style={{ fontFamily: "'Playfair Display', serif" }}
          data-testid="tour-slide-title"
        >
          {slide.title}
        </h1>

        {/* Description */}
        <p className="text-muted-foreground leading-relaxed mb-8" style={{ fontFamily: "'Outfit', sans-serif" }}>
          {slide.description}
        </p>

        {/* Dots */}
        <div className="flex items-center gap-2 mb-8" data-testid="tour-dots">
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === current ? "bg-primary w-6" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="w-full max-w-md mx-auto px-6 pb-8 flex items-center justify-between">
        <button
          data-testid="tour-skip"
          onClick={handleComplete}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Skip
        </button>

        <div className="flex items-center gap-2">
          {current > 0 && (
            <button
              data-testid="tour-prev"
              onClick={prev}
              className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <button
            data-testid="tour-next"
            onClick={next}
            className="vitallity-btn-primary px-6 py-2.5 rounded-full text-sm font-medium flex items-center gap-1.5"
          >
            {isLast ? "Get Started" : "Next"}
            {!isLast && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
