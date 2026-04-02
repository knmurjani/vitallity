import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth, useAuthFetch } from "@/hooks/use-auth";
import { ChipGroup, Chip } from "@/components/ui/chip";
import { RangeSlider } from "@/components/ui/range-slider";
import { searchMedications } from "@/data/medications";
import {
  ArrowLeft, ArrowRight, Loader2, X, Plus, Search,
  AlertTriangle, Info, Heart, Target, Sparkles, Check,
  Trash2,
} from "lucide-react";

// ─── Phase / Step Config ─────────────────────────────────────
const PHASES = [
  { label: "Background", steps: [1, 2, 3] },
  { label: "Current", steps: [4, 5] },
  { label: "Goals", steps: [6, 7] },
  { label: "Plan", steps: [8, 9] },
];

function getPhaseForStep(step: number) {
  for (let i = 0; i < PHASES.length; i++) {
    if (PHASES[i].steps.includes(step)) return i;
  }
  return 0;
}

// ─── Condition → Pain mapping ────────────────────────────────
const CONDITION_PAIN_MAP: Record<string, string[]> = {
  "Fibromyalgia": ["Full Body", "Shoulders", "Back", "Hips"],
  "Arthritis": ["Knees", "Wrists", "Hips", "Fingers"],
  "Chronic Back Pain": ["Lower Back", "Upper Back"],
  "Knee Issues": ["Knees"],
  "Chronic Migraine": ["Head", "Neck"],
  "Heart Condition": ["Chest"],
  "IBS/Digestive Issues": ["Abdomen"],
  "Compressed Nerve": ["Lower Back"],
  "Sciatica": ["Lower Back", "Left Leg"],
};

// ─── Milestone Suggestions ───────────────────────────────────
const MILESTONE_SUGGESTIONS: Record<string, { title: string; target: string; timeframe: string; steps: { weekNumber: number; description: string }[] }> = {
  "Lose Weight": {
    title: "Lose first 2-3kg",
    target: "Reduce 2.5kg from current weight",
    timeframe: "1 month",
    steps: [
      { weekNumber: 1, description: "Track calories 5/7 days" },
      { weekNumber: 2, description: "Walk 20 min daily" },
      { weekNumber: 3, description: "Cut sugary drinks" },
      { weekNumber: 4, description: "Reduce rice/bread by 30%" },
    ],
  },
  "Manage Pain": {
    title: "Reduce pain by 2 points",
    target: "Pain level 4 or below",
    timeframe: "1 month",
    steps: [
      { weekNumber: 1, description: "10 min stretching daily" },
      { weekNumber: 2, description: "Track pain triggers" },
      { weekNumber: 3, description: "Heat/cold therapy routine" },
      { weekNumber: 4, description: "Assess improvement" },
    ],
  },
  "Build Strength": {
    title: "Establish 3x/week routine",
    target: "12 sessions in 4 weeks",
    timeframe: "1 month",
    steps: [
      { weekNumber: 1, description: "2 sessions this week" },
      { weekNumber: 2, description: "3 sessions this week" },
      { weekNumber: 3, description: "Maintain 3 sessions" },
      { weekNumber: 4, description: "Maintain 3 sessions" },
    ],
  },
  "Better Sleep": {
    title: "Fix sleep schedule",
    target: "Same time +-30min for 14 days",
    timeframe: "2 weeks",
    steps: [
      { weekNumber: 1, description: "Set consistent wake alarm" },
      { weekNumber: 2, description: "No screens 30min before bed" },
    ],
  },
  "More Energy": {
    title: "Sustained energy above 6/10",
    target: "7-day average energy >= 6",
    timeframe: "2 weeks",
    steps: [
      { weekNumber: 1, description: "7hrs sleep minimum + morning walk" },
      { weekNumber: 2, description: "Hydration focus + maintain routine" },
    ],
  },
  "Reduce Stress": {
    title: "Daily breathing practice",
    target: "14 consecutive days",
    timeframe: "2 weeks",
    steps: [
      { weekNumber: 1, description: "5 min box breathing daily" },
      { weekNumber: 2, description: "Add evening wind-down routine" },
    ],
  },
  "Improve Blood Markers": {
    title: "Baseline blood test",
    target: "Get tested within 2 weeks",
    timeframe: "2 weeks",
    steps: [
      { weekNumber: 1, description: "Book appointment + complete test" },
      { weekNumber: 2, description: "Review results with doctor" },
    ],
  },
};

// ─── Types ───────────────────────────────────────────────────
interface MilestoneData {
  title: string;
  target: string;
  timeframe: string;
  steps: { weekNumber: number; description: string }[];
}

interface OnboardingData {
  // Screen 1
  name: string;
  age: string;
  gender: string;
  heightCm: number;
  weightKg: number;
  heightUnit: "cm" | "ftin";
  weightUnit: "kg" | "lbs";
  heightFt: number;
  heightIn: number;
  // Screen 2
  healthHistory: string;
  familyHistory: string;
  // Screen 3
  exerciseHistory: string;
  dietHistory: string;
  pastAttemptsWorked: string;
  // Screen 4
  chronicConditions: string[];
  acuteConditions: string[];
  customAcute: string;
  painAreas: string[];
  autoSuggestedPain: string[];
  medications: string[];
  medSearch: string;
  customMed: string;
  // Screen 5
  activityLevel: string;
  exerciseComfort: string;
  activities: string[];
  dietaryPrefs: string[];
  customDietPref: string;
  currentEating: string;
  sleepStress: string;
  constraints: string;
  // Screen 6
  goals: string[];
  customGoal: string;
  targetWeightKg: number;
  targetWeightUnit: "kg" | "lbs";
  weightTimeline: string;
  bmiUnderstand: boolean;
  // Screen 7
  nutritionKnowledge: number;
  exerciseKnowledge: number;
  selfDiscipline: number;
  consistencyHistory: number;
  whyNow: string;
  // Screen 8
  milestones: MilestoneData[];
}

const defaultData: OnboardingData = {
  name: "", age: "", gender: "", heightCm: 170, weightKg: 70,
  heightUnit: "cm", weightUnit: "kg", heightFt: 5, heightIn: 7,
  healthHistory: "", familyHistory: "",
  exerciseHistory: "", dietHistory: "", pastAttemptsWorked: "",
  chronicConditions: [], acuteConditions: [], customAcute: "",
  painAreas: [], autoSuggestedPain: [], medications: [], medSearch: "", customMed: "",
  activityLevel: "", exerciseComfort: "", activities: [], dietaryPrefs: [],
  customDietPref: "", currentEating: "", sleepStress: "", constraints: "",
  goals: [], customGoal: "", targetWeightKg: 65, targetWeightUnit: "kg", weightTimeline: "", bmiUnderstand: false,
  nutritionKnowledge: 5, exerciseKnowledge: 5, selfDiscipline: 5, consistencyHistory: 5, whyNow: "",
  milestones: [],
};

// ─── Main Component ──────────────────────────────────────────
export default function Onboarding() {
  const { user, refreshUser } = useAuth();
  const authFetch = useAuthFetch();
  const [step, setStep] = useState(user?.onboardingStep || 1);
  const [data, setData] = useState<OnboardingData>(defaultData);
  const [saving, setSaving] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);

  // Load existing progress
  useEffect(() => {
    if (initialLoaded) return;
    authFetch("GET", "/api/onboarding/progress")
      .then(res => res.json())
      .then(progress => {
        if (progress.step) setStep(Math.min(progress.step, 9));
        const d = progress.data;
        if (d?.profile) {
          const p = d.profile;
          setData(prev => ({
            ...prev,
            name: p.name || "",
            age: p.age?.toString() || "",
            gender: p.gender || "",
            heightCm: p.heightCm || 170,
            weightKg: p.weightKg || 70,
            healthHistory: p.healthHistory || "",
            familyHistory: p.familyHistory || "",
            exerciseHistory: p.exerciseHistory || "",
            dietHistory: p.dietHistory || "",
            pastAttemptsWorked: p.pastAttemptsWorked || "",
            activityLevel: p.activityLevel || "",
            exerciseComfort: p.exerciseComfort || "",
            currentEating: p.currentEating || "",
            sleepStress: p.sleepStress || "",
            constraints: p.constraints || "",
            customGoal: p.customGoal || "",
            targetWeightKg: p.targetWeightKg || 65,
            weightTimeline: p.weightTimeline || "",
            nutritionKnowledge: p.nutritionKnowledge || 5,
            exerciseKnowledge: p.exerciseKnowledge || 5,
            selfDiscipline: p.selfDiscipline || 5,
            consistencyHistory: p.consistencyHistory || 5,
            whyNow: p.whyNow || "",
          }));
        }
        if (d?.conditions) {
          setData(prev => ({
            ...prev,
            chronicConditions: d.conditions.filter((c: any) => c.isChronic).map((c: any) => c.conditionName),
            acuteConditions: d.conditions.filter((c: any) => !c.isChronic).map((c: any) => c.conditionName),
          }));
        }
        if (d?.painAreas) {
          setData(prev => ({
            ...prev,
            painAreas: d.painAreas.map((p: any) => p.areaName),
            autoSuggestedPain: d.painAreas.filter((p: any) => p.autoSuggested).map((p: any) => p.areaName),
          }));
        }
        if (d?.medications) {
          setData(prev => ({ ...prev, medications: d.medications.map((m: any) => m.medicationName) }));
        }
        if (d?.activities) {
          setData(prev => ({ ...prev, activities: d.activities.map((a: any) => a.activityName) }));
        }
        if (d?.dietaryPrefs) {
          setData(prev => ({ ...prev, dietaryPrefs: d.dietaryPrefs.map((p: any) => p.preferenceName) }));
        }
        if (d?.goals) {
          setData(prev => ({ ...prev, goals: d.goals.map((g: any) => g.goalType) }));
        }
        if (d?.milestones) {
          setData(prev => ({
            ...prev,
            milestones: d.milestones.map((m: any) => ({
              title: m.title, target: m.target || "", timeframe: m.timeframe || "",
              steps: m.steps?.map((s: any) => ({ weekNumber: s.weekNumber, description: s.description })) || [],
            })),
          }));
        }
        setInitialLoaded(true);
      })
      .catch(() => setInitialLoaded(true));
  }, [authFetch, initialLoaded]);

  const update = useCallback(<K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  }, []);

  const bmi = useMemo(() => {
    if (!data.heightCm || !data.weightKg) return 0;
    return data.weightKg / Math.pow(data.heightCm / 100, 2);
  }, [data.heightCm, data.weightKg]);

  const bmiCategory = useMemo(() => {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Normal";
    if (bmi < 30) return "Overweight";
    if (bmi < 35) return "Obese";
    return "Severely Obese";
  }, [bmi]);

  const bmiColor = useMemo(() => {
    if (bmi < 18.5) return "text-slate";
    if (bmi < 25) return "text-primary";
    if (bmi < 30) return "text-accent";
    return "text-rose";
  }, [bmi]);

  const saveStep = async () => {
    setSaving(true);
    try {
      let body: any = {};
      switch (step) {
        case 1:
          body = { name: data.name, age: parseInt(data.age), gender: data.gender, heightCm: data.heightCm, weightKg: data.weightKg };
          break;
        case 2:
          body = { healthHistory: data.healthHistory, familyHistory: data.familyHistory };
          break;
        case 3:
          body = { exerciseHistory: data.exerciseHistory, dietHistory: data.dietHistory, pastAttemptsWorked: data.pastAttemptsWorked };
          break;
        case 4:
          body = {
            conditions: [
              ...data.chronicConditions.map(c => ({ conditionName: c, isChronic: true })),
              ...data.acuteConditions.map(c => ({ conditionName: c, isChronic: false })),
            ],
            painAreas: data.painAreas.map(a => ({ areaName: a, autoSuggested: data.autoSuggestedPain.includes(a) })),
            medications: data.medications,
          };
          break;
        case 5:
          body = {
            activityLevel: data.activityLevel, exerciseComfort: data.exerciseComfort,
            currentEating: data.currentEating, sleepStress: data.sleepStress, constraints: data.constraints,
            activities: data.activities, dietaryPrefs: data.dietaryPrefs,
          };
          break;
        case 6:
          body = {
            goals: data.goals.map(g => ({ goalType: g })),
            customGoal: data.customGoal,
            targetWeightKg: data.goals.includes("Lose Weight") ? data.targetWeightKg : null,
            weightTimeline: data.goals.includes("Lose Weight") ? data.weightTimeline : null,
          };
          break;
        case 7:
          body = {
            nutritionKnowledge: data.nutritionKnowledge, exerciseKnowledge: data.exerciseKnowledge,
            selfDiscipline: data.selfDiscipline, consistencyHistory: data.consistencyHistory, whyNow: data.whyNow,
          };
          break;
        case 8:
          body = { milestones: data.milestones };
          break;
        case 9:
          await authFetch("POST", "/api/onboarding/complete");
          await refreshUser();
          return;
      }

      await authFetch("POST", `/api/onboarding/step/${step}`, body);

      if (step < 9) {
        setStep(step + 1);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const canContinue = useMemo(() => {
    switch (step) {
      case 1:
        return data.name.trim() && data.age && parseInt(data.age) >= 13 && data.gender;
      case 6:
        if (bmi >= 35 && !data.bmiUnderstand) return false;
        return data.goals.length > 0;
      default:
        return true;
    }
  }, [step, data, bmi]);

  const currentPhase = getPhaseForStep(step);

  if (!initialLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[560px] mx-auto px-5 py-6 pb-32">
        {/* Phase indicator */}
        <div className="flex gap-2 mb-3" data-testid="phase-indicator">
          {PHASES.map((phase, i) => (
            <div key={phase.label} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  i <= currentPhase ? "bg-primary" : "bg-border"
                }`}
              />
              <span className={`text-[10px] uppercase tracking-wider mt-1 block ${
                i === currentPhase ? "text-primary font-semibold" : "text-text-light"
              }`}>
                {phase.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step progress */}
        <div className="h-[3px] bg-border rounded-full mb-8" data-testid="step-progress">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${(step / 9) * 100}%` }}
          />
        </div>

        {/* Screen content */}
        {step === 1 && <Screen1 data={data} update={update} bmi={bmi} bmiCategory={bmiCategory} bmiColor={bmiColor} />}
        {step === 2 && <Screen2 data={data} update={update} />}
        {step === 3 && <Screen3 data={data} update={update} />}
        {step === 4 && <Screen4 data={data} update={update} />}
        {step === 5 && <Screen5 data={data} update={update} />}
        {step === 6 && <Screen6 data={data} update={update} bmi={bmi} />}
        {step === 7 && <Screen7 data={data} update={update} />}
        {step === 8 && <Screen8 data={data} update={update} />}
        {step === 9 && <Screen9 data={data} bmi={bmi} bmiCategory={bmiCategory} />}
      </div>

      {/* Bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border px-5 py-4">
        <div className="max-w-[560px] mx-auto flex gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="vitallity-btn-ghost flex items-center gap-2"
              data-testid="onboarding-back"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={saveStep}
            disabled={saving || !canContinue}
            className="vitallity-btn-primary flex-1 flex items-center justify-center gap-2"
            data-testid="onboarding-continue"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : step === 9 ? (
              <>
                Begin My Journey
                <Sparkles className="w-4 h-4" />
              </>
            ) : (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Screen 1: Basic Profile ─────────────────────────────────
function Screen1({ data, update, bmi, bmiCategory, bmiColor }: {
  data: OnboardingData;
  update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void;
  bmi: number; bmiCategory: string; bmiColor: string;
}) {
  const toggleHeightUnit = () => {
    if (data.heightUnit === "cm") {
      const totalInches = data.heightCm / 2.54;
      update("heightFt", Math.floor(totalInches / 12));
      update("heightIn", Math.round(totalInches % 12));
      update("heightUnit", "ftin");
    } else {
      const cm = Math.round((data.heightFt * 12 + data.heightIn) * 2.54);
      update("heightCm", cm);
      update("heightUnit", "cm");
    }
  };

  const toggleWeightUnit = () => {
    if (data.weightUnit === "kg") {
      update("weightUnit", "lbs");
    } else {
      update("weightUnit", "kg");
    }
  };

  const displayWeight = data.weightUnit === "lbs" ? Math.round(data.weightKg * 2.20462) : data.weightKg;
  const setWeight = (val: number) => {
    update("weightKg", data.weightUnit === "lbs" ? Math.round(val / 2.20462) : val);
  };

  const updateHeightFromFtIn = (ft: number, inches: number) => {
    update("heightFt", ft);
    update("heightIn", inches);
    update("heightCm", Math.round((ft * 12 + inches) * 2.54));
  };

  return (
    <div data-testid="screen-1">
      <h2 className="font-display text-2xl font-bold mb-1">Let's get to know you</h2>
      <p className="text-text-light text-sm mb-8">Basic information to personalize your journey</p>

      <div className="space-y-6">
        <div>
          <label className="vitallity-label">Name</label>
          <input
            type="text"
            value={data.name}
            onChange={e => update("name", e.target.value)}
            placeholder="Your name"
            maxLength={50}
            className="vitallity-input"
            data-testid="input-name"
          />
        </div>

        <div>
          <label className="vitallity-label">Age</label>
          <input
            type="number"
            value={data.age}
            onChange={e => update("age", e.target.value)}
            placeholder="Age"
            min={13} max={120}
            className="vitallity-input w-32"
            data-testid="input-age"
          />
        </div>

        <div>
          <label className="vitallity-label">Gender</label>
          <ChipGroup
            options={[{ label: "Male" }, { label: "Female" }, { label: "Other" }]}
            selected={data.gender ? [data.gender] : []}
            onChange={vals => update("gender", vals[0] || "")}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="vitallity-label mb-0">Height</label>
            <button
              type="button"
              onClick={toggleHeightUnit}
              className="text-xs font-semibold text-primary bg-primary/8 rounded-full px-3 py-1"
              data-testid="toggle-height-unit"
            >
              {data.heightUnit === "cm" ? "Switch to ft/in" : "Switch to cm"}
            </button>
          </div>
          {data.heightUnit === "cm" ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={data.heightCm}
                onChange={e => update("heightCm", parseInt(e.target.value) || 0)}
                min={100} max={250}
                className="vitallity-input w-28"
                data-testid="input-height-cm"
              />
              <span className="text-sm text-text-light">cm</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={data.heightFt}
                onChange={e => updateHeightFromFtIn(parseInt(e.target.value) || 0, data.heightIn)}
                min={3} max={8}
                className="vitallity-input w-20"
                data-testid="input-height-ft"
              />
              <span className="text-sm text-text-light">ft</span>
              <input
                type="number"
                value={data.heightIn}
                onChange={e => updateHeightFromFtIn(data.heightFt, parseInt(e.target.value) || 0)}
                min={0} max={11}
                className="vitallity-input w-20"
                data-testid="input-height-in"
              />
              <span className="text-sm text-text-light">in</span>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="vitallity-label mb-0">Current Weight</label>
            <button
              type="button"
              onClick={toggleWeightUnit}
              className="text-xs font-semibold text-primary bg-primary/8 rounded-full px-3 py-1"
              data-testid="toggle-weight-unit"
            >
              {data.weightUnit === "kg" ? "Switch to lbs" : "Switch to kg"}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={displayWeight}
              onChange={e => setWeight(parseInt(e.target.value) || 0)}
              min={data.weightUnit === "kg" ? 25 : 55}
              max={data.weightUnit === "kg" ? 300 : 660}
              className="vitallity-input w-28"
              data-testid="input-weight"
            />
            <span className="text-sm text-text-light">{data.weightUnit}</span>
          </div>
        </div>

        {bmi > 0 && data.heightCm > 0 && data.weightKg > 0 && (
          <div className="bg-card rounded-[14px] border border-border p-4 flex items-center gap-3" data-testid="bmi-display">
            <div className={`text-2xl font-display font-bold ${bmiColor}`}>
              {bmi.toFixed(1)}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-text-light">BMI</div>
              <div className={`text-sm font-medium ${bmiColor}`}>{bmiCategory}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Screen 2: Health History ────────────────────────────────
function Screen2({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  return (
    <div data-testid="screen-2">
      <h2 className="font-display text-2xl font-bold mb-1">Health history</h2>
      <p className="text-text-light text-sm mb-8">Understanding your background helps us plan better</p>

      <div className="space-y-6">
        <div>
          <label className="vitallity-label">Health Background</label>
          <textarea
            value={data.healthHistory}
            onChange={e => update("healthHistory", e.target.value)}
            rows={6}
            placeholder="Any history of weight fluctuations, surgeries, injuries, chronic conditions diagnosed over the years? e.g. 'Was diagnosed with thyroid at 28, had ACL surgery in 2019, weight has been 80-95kg range for last 5 years...'"
            className="vitallity-input resize-none"
            data-testid="input-health-history"
          />
        </div>

        <div>
          <label className="vitallity-label">Family Health History <span className="normal-case text-text-faint">(optional)</span></label>
          <textarea
            value={data.familyHistory}
            onChange={e => update("familyHistory", e.target.value)}
            rows={4}
            placeholder="Any conditions that run in the family? Diabetes, heart disease, hypertension -- helps us be proactive."
            className="vitallity-input resize-none"
            data-testid="input-family-history"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Screen 3: Past Attempts ─────────────────────────────────
function Screen3({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  return (
    <div data-testid="screen-3">
      <h2 className="font-display text-2xl font-bold mb-1">Past attempts</h2>
      <p className="text-text-light text-sm mb-8">Your history helps us avoid what didn't work</p>

      <div className="space-y-6">
        <div>
          <label className="vitallity-label">Exercise History</label>
          <textarea
            value={data.exerciseHistory}
            onChange={e => update("exerciseHistory", e.target.value)}
            rows={4}
            placeholder="What's your relationship with exercise been? Gym phases, sports, yoga, walking routines -- even inconsistent attempts are useful to know."
            className="vitallity-input resize-none"
            data-testid="input-exercise-history"
          />
        </div>

        <div>
          <label className="vitallity-label">Diet History</label>
          <textarea
            value={data.dietHistory}
            onChange={e => update("dietHistory", e.target.value)}
            rows={4}
            placeholder="Any diets you've tried? Keto, intermittent fasting, calorie counting, Ayurvedic? What was your experience?"
            className="vitallity-input resize-none"
            data-testid="input-diet-history"
          />
        </div>

        <div>
          <label className="vitallity-label">What Worked vs. What Didn't</label>
          <textarea
            value={data.pastAttemptsWorked}
            onChange={e => update("pastAttemptsWorked", e.target.value)}
            rows={5}
            placeholder="Be honest -- it's genuinely helpful. 'Keto worked for 2 months but unsustainable. Walking was great until monsoons. I'm good with discipline for 3 weeks then fall off...'"
            className="vitallity-input resize-none"
            data-testid="input-past-attempts"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Screen 4: Conditions, Pain & Medications ────────────────
function Screen4({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  const chronicOptions = [
    "Type 2 Diabetes", "Type 1 Diabetes", "Hypertension", "Heart Condition", "Thyroid",
    "PCOD/PCOS", "Fibromyalgia", "Arthritis", "Chronic Back Pain", "Knee Issues",
    "Asthma", "IBS/Digestive Issues", "Chronic Migraine", "Depression/Anxiety",
    "Compressed Nerve", "Sciatica", "Cervical Spondylosis", "Lumbar Spondylosis", "Sleep Apnea",
  ];

  const acuteOptions = [
    "Lumbar Spondylosis", "Cervical Spondylosis", "Sciatica", "Herniated Disc",
    "Plantar Fasciitis", "Frozen Shoulder", "Carpal Tunnel", "Tennis Elbow",
    "Rotator Cuff Injury", "Shin Splints", "ACL/MCL Injury", "Active Migraine",
    "Cold/Flu", "Viral Fever", "Sprained Ankle", "Fracture (healing)",
    "Post-Surgery Recovery", "Pregnancy", "Postpartum",
  ];

  const painOptions = [
    "Head", "Neck", "Shoulders", "Upper Back", "Lower Back", "Chest", "Abdomen",
    "Hips", "Knees", "Ankles", "Wrists", "Fingers", "Full Body",
    "Left Arm", "Right Arm", "Left Leg", "Right Leg", "None",
  ];

  const handleChronicChange = (selected: string[]) => {
    // "None currently" logic
    if (selected.includes("None currently") && !data.chronicConditions.includes("None currently")) {
      update("chronicConditions", ["None currently"]);
      // Clear auto-suggested pain
      update("painAreas", data.painAreas.filter(p => !data.autoSuggestedPain.includes(p)));
      update("autoSuggestedPain", []);
      return;
    }
    const filtered = selected.filter(s => s !== "None currently");
    update("chronicConditions", filtered);

    // Auto-suggest pain areas
    const suggested = new Set<string>();
    for (const condition of filtered) {
      const areas = CONDITION_PAIN_MAP[condition];
      if (areas) areas.forEach(a => suggested.add(a));
    }
    const suggestedArr = Array.from(suggested);
    update("autoSuggestedPain", suggestedArr);

    // Add auto-suggested to pain areas (don't remove manually selected ones)
    const currentManual = data.painAreas.filter(p => !data.autoSuggestedPain.includes(p));
    const newPainAreas = Array.from(new Set([...currentManual, ...suggestedArr]));
    update("painAreas", newPainAreas);
  };

  const [medResults, setMedResults] = useState<ReturnType<typeof searchMedications>>([]);

  const handleMedSearch = (q: string) => {
    update("medSearch", q);
    setMedResults(searchMedications(q));
  };

  const addMed = (name: string) => {
    if (!data.medications.includes(name)) {
      update("medications", [...data.medications, name]);
    }
    update("medSearch", "");
    setMedResults([]);
  };

  const removeMed = (name: string) => {
    update("medications", data.medications.filter(m => m !== name));
  };

  const addCustomAcute = () => {
    if (data.customAcute.trim() && !data.acuteConditions.includes(data.customAcute.trim())) {
      update("acuteConditions", [...data.acuteConditions, data.customAcute.trim()]);
      update("customAcute", "");
    }
  };

  const addCustomMed = () => {
    if (data.customMed.trim()) {
      addMed(data.customMed.trim());
      update("customMed", "");
    }
  };

  return (
    <div data-testid="screen-4">
      <h2 className="font-display text-2xl font-bold mb-1">Health conditions</h2>
      <p className="text-text-light text-sm mb-8">Helps us tailor exercise, food, and coaching</p>

      <div className="space-y-8">
        {/* Section A: Chronic Conditions */}
        <div>
          <label className="vitallity-label">Chronic Conditions</label>
          <ChipGroup
            options={[...chronicOptions.map(c => ({ label: c })), { label: "None currently" }]}
            selected={data.chronicConditions}
            onChange={handleChronicChange}
            multiple
          />
        </div>

        {/* Section B: Acute Issues */}
        <div>
          <label className="vitallity-label">Current / Acute Issues</label>
          <ChipGroup
            options={acuteOptions.map(c => ({ label: c }))}
            selected={data.acuteConditions}
            onChange={vals => update("acuteConditions", vals)}
            multiple
          />
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={data.customAcute}
              onChange={e => update("customAcute", e.target.value)}
              onKeyDown={e => e.key === "Enter" && addCustomAcute()}
              placeholder="Type custom condition..."
              className="vitallity-input flex-1"
              data-testid="input-custom-acute"
            />
            <button type="button" onClick={addCustomAcute} className="vitallity-btn-ghost px-4">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section C: Pain Areas */}
        <div>
          <label className="vitallity-label">Pain Areas</label>
          {data.autoSuggestedPain.length > 0 && (
            <div className="bg-primary-faded rounded-[14px] p-3 mb-3 flex items-start gap-2" data-testid="pain-auto-suggest-note">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-primary">Auto-suggested based on your conditions</span>
            </div>
          )}
          <ChipGroup
            options={painOptions.map(p => ({ label: p }))}
            selected={data.painAreas}
            onChange={vals => {
              if (vals.includes("None") && !data.painAreas.includes("None")) {
                update("painAreas", ["None"]);
              } else {
                update("painAreas", vals.filter(v => v !== "None"));
              }
            }}
            multiple
          />
        </div>

        {/* Section D: Medications */}
        <div>
          <label className="vitallity-label">Current Medications</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
            <input
              type="text"
              value={data.medSearch}
              onChange={e => handleMedSearch(e.target.value)}
              placeholder="Search medications (generic or brand name)..."
              className="vitallity-input pl-11"
              data-testid="input-med-search"
            />
            {medResults.length > 0 && (
              <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-card border border-border rounded-[14px] shadow-card overflow-hidden" data-testid="med-search-results">
                {medResults.map(m => (
                  <button
                    key={m.genericName}
                    type="button"
                    onClick={() => addMed(m.genericName + (m.brandNames.length ? ` (${m.brandNames[0]})` : ""))}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-primary/5 transition-colors border-b border-border last:border-0"
                  >
                    <span className="font-medium">{m.genericName}</span>
                    {m.brandNames.length > 0 && (
                      <span className="text-text-light"> ({m.brandNames.join(", ")})</span>
                    )}
                    <span className="text-[10px] text-text-faint uppercase ml-2">{m.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected meds */}
          {data.medications.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3" data-testid="selected-medications">
              {data.medications.map(m => (
                <span key={m} className="inline-flex items-center gap-1.5 bg-primary/8 text-primary rounded-full px-3 py-1.5 text-sm">
                  {m}
                  <button type="button" onClick={() => removeMed(m)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Custom med */}
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={data.customMed}
              onChange={e => update("customMed", e.target.value)}
              onKeyDown={e => e.key === "Enter" && addCustomMed()}
              placeholder="Add unlisted medication..."
              className="vitallity-input flex-1"
              data-testid="input-custom-med"
            />
            <button type="button" onClick={addCustomMed} className="vitallity-btn-ghost px-4">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Screen 5: Lifestyle ─────────────────────────────────────
function Screen5({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  const activityLevels = [
    { label: "Sedentary", description: "Desk job, minimal movement, <2000 steps/day" },
    { label: "Lightly Active", description: "Some walking, light chores, 2000-5000 steps/day" },
    { label: "Moderately Active", description: "Regular walks, active job, or 30min exercise 3-4x/week" },
    { label: "Very Active", description: "Intense exercise 5-6x/week, physical job, 10K+ steps" },
    { label: "Athlete", description: "Training daily, competitive sports, extreme activity" },
  ];

  const exerciseComforts = [
    { label: "No exercise currently", description: "Haven't exercised in months or longer" },
    { label: "Just starting out", description: "Trying to build a habit, occasional walks" },
    { label: "Light & occasional", description: "Walk/yoga 1-2x/week, 15-20 min sessions" },
    { label: "Regular routine", description: "Exercise 3-4x/week, 30-45 min each" },
    { label: "Very committed", description: "5-6x/week, mix of cardio & strength, 45-60 min" },
  ];

  const activityOptions = [
    "Walking", "Yoga", "Gym", "Running", "Swimming", "Cycling",
    "Dance", "Sports", "Stretching", "Martial Arts", "None yet",
  ];

  const dietaryOptions = [
    "Vegetarian", "Vegan", "Eggetarian", "Non-Vegetarian", "Flexitarian",
    "Jain", "No Onion/Garlic", "Sattvic", "Gluten Free", "Lactose Free",
    "Low FODMAP", "Keto / Low Carb", "Halal", "Observes Fasting Days", "Nut Allergy",
  ];

  const addCustomDietPref = () => {
    if (data.customDietPref.trim() && !data.dietaryPrefs.includes(data.customDietPref.trim())) {
      update("dietaryPrefs", [...data.dietaryPrefs, data.customDietPref.trim()]);
      update("customDietPref", "");
    }
  };

  return (
    <div data-testid="screen-5">
      <h2 className="font-display text-2xl font-bold mb-1">Current lifestyle</h2>
      <p className="text-text-light text-sm mb-8">Understanding where you are right now</p>

      <div className="space-y-8">
        <div>
          <label className="vitallity-label">Activity Level</label>
          <ChipGroup
            options={activityLevels}
            selected={data.activityLevel ? [data.activityLevel] : []}
            onChange={vals => update("activityLevel", vals[0] || "")}
          />
        </div>

        <div>
          <label className="vitallity-label">Exercise Comfort</label>
          <ChipGroup
            options={exerciseComforts}
            selected={data.exerciseComfort ? [data.exerciseComfort] : []}
            onChange={vals => update("exerciseComfort", vals[0] || "")}
          />
        </div>

        <div>
          <label className="vitallity-label">Activities You Enjoy</label>
          <ChipGroup
            options={activityOptions.map(a => ({ label: a }))}
            selected={data.activities}
            onChange={vals => update("activities", vals)}
            multiple
          />
        </div>

        <div>
          <label className="vitallity-label">Dietary Preferences</label>
          <ChipGroup
            options={dietaryOptions.map(d => ({ label: d }))}
            selected={data.dietaryPrefs}
            onChange={vals => update("dietaryPrefs", vals)}
            multiple
          />
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={data.customDietPref}
              onChange={e => update("customDietPref", e.target.value)}
              onKeyDown={e => e.key === "Enter" && addCustomDietPref()}
              placeholder="Add custom preference..."
              className="vitallity-input flex-1"
              data-testid="input-custom-diet-pref"
            />
            <button type="button" onClick={addCustomDietPref} className="vitallity-btn-ghost px-4">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <label className="vitallity-label">Current Eating Patterns</label>
          <textarea
            value={data.currentEating}
            onChange={e => update("currentEating", e.target.value)}
            rows={3}
            placeholder="Describe a typical day of eating. Timings, home vs out, snacking..."
            className="vitallity-input resize-none"
            data-testid="input-current-eating"
          />
        </div>

        <div>
          <label className="vitallity-label">Sleep & Stress</label>
          <textarea
            value={data.sleepStress}
            onChange={e => update("sleepStress", e.target.value)}
            rows={3}
            placeholder="Hours, quality, timing, stress sources..."
            className="vitallity-input resize-none"
            data-testid="input-sleep-stress"
          />
        </div>

        <div>
          <label className="vitallity-label">Constraints & Realities</label>
          <textarea
            value={data.constraints}
            onChange={e => update("constraints", e.target.value)}
            rows={4}
            placeholder="Travel schedule, work hours, family, budget, kitchen access, injuries limiting movement, upcoming events..."
            className="vitallity-input resize-none"
            data-testid="input-constraints"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Screen 6: Goals ─────────────────────────────────────────
function Screen6({ data, update, bmi }: {
  data: OnboardingData;
  update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void;
  bmi: number;
}) {
  const goalOptions = [
    { label: "Lose Weight", description: "Reduce body fat sustainably" },
    { label: "Manage Pain", description: "Reduce chronic pain levels" },
    { label: "Build Strength", description: "Get stronger, more capable" },
    { label: "Better Sleep", description: "Improve sleep quality & duration" },
    { label: "Reduce Stress", description: "Lower anxiety, more calm" },
    { label: "More Energy", description: "Stop feeling fatigued" },
    { label: "Skin Health", description: "Clearer, healthier skin" },
    { label: "Improve Blood Markers", description: "HbA1c, lipids, thyroid levels" },
    { label: "Better Mobility", description: "Move without stiffness/pain" },
    { label: "Overall Wellness", description: "Just feel better in general" },
  ];

  // BMI-driven initial goal suggestions (apply once)
  useEffect(() => {
    if (data.goals.length > 0) return;
    const preselected: string[] = [];
    if (bmi < 18.5) {
      preselected.push("Overall Wellness", "Build Strength");
    } else if (bmi >= 25 && bmi < 30) {
      preselected.push("Lose Weight");
    } else if (bmi >= 30 && bmi < 35) {
      preselected.push("Lose Weight", "Improve Blood Markers");
    } else if (bmi >= 35) {
      preselected.push("Lose Weight");
    }
    if (preselected.length > 0) update("goals", preselected);
  }, [bmi]);

  const filteredGoals = bmi < 18.5
    ? goalOptions.filter(g => g.label !== "Lose Weight")
    : goalOptions;

  const handleGoalChange = (selected: string[]) => {
    if (bmi >= 35 && !selected.includes("Lose Weight")) {
      selected = [...selected, "Lose Weight"];
    }
    update("goals", selected);
  };

  const showWeightLoss = data.goals.includes("Lose Weight");
  const displayTargetWeight = data.targetWeightUnit === "lbs"
    ? Math.round(data.targetWeightKg * 2.20462)
    : data.targetWeightKg;

  const setTargetWeight = (val: number) => {
    update("targetWeightKg", data.targetWeightUnit === "lbs" ? Math.round(val / 2.20462) : val);
  };

  // Rate warning
  const weeksForTimeline = data.weightTimeline === "3 months" ? 12 : data.weightTimeline === "6 months" ? 24 : data.weightTimeline === "1 year" ? 52 : 0;
  const kgToLose = data.weightKg - data.targetWeightKg;
  const ratePerWeek = weeksForTimeline > 0 ? kgToLose / weeksForTimeline : 0;
  const showRateWarning = ratePerWeek > 1 && weeksForTimeline > 0;

  // Compound cards
  const hasCondition = (name: string) => data.chronicConditions?.includes(name);

  return (
    <div data-testid="screen-6">
      <h2 className="font-display text-2xl font-bold mb-1">Your health goals</h2>
      <p className="text-text-light text-sm mb-8">What matters most to you right now?</p>

      <div className="space-y-6">
        {/* BMI cards */}
        {bmi < 18.5 && (
          <div className="bg-slate-faded rounded-[14px] p-4 border border-slate/20" data-testid="bmi-card-underweight">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-slate shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate">Your BMI suggests you're underweight</p>
                <p className="text-xs text-text-mid mt-1">Focus on nourishment and strength building.</p>
              </div>
            </div>
          </div>
        )}
        {bmi >= 25 && bmi < 30 && (
          <div className="bg-accent-faded rounded-[14px] p-4 border border-accent/20" data-testid="bmi-card-overweight">
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-accent">BMI {bmi.toFixed(1)} - Weight management could help</p>
                <p className="text-xs text-text-mid mt-1">Based on your BMI, weight management could improve your overall health.</p>
              </div>
            </div>
          </div>
        )}
        {bmi >= 30 && bmi < 35 && (
          <div className="bg-rose-faded rounded-[14px] p-4 border border-rose/20" data-testid="bmi-card-obese">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-rose">BMI {bmi.toFixed(1)} - Obesity range</p>
                <p className="text-xs text-text-mid mt-1">Weight loss should be a priority for your health. We recommend discussing with your doctor.</p>
              </div>
            </div>
          </div>
        )}
        {bmi >= 35 && (
          <div className="bg-rose-faded rounded-[14px] p-4 border border-rose/20" data-testid="bmi-card-severe">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-rose">BMI {bmi.toFixed(1)} - Medical advisory</p>
                <p className="text-xs text-text-mid mt-1">Your BMI requires medical attention. We strongly recommend consulting your doctor before starting any program.</p>
                <label className="flex items-center gap-2 mt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.bmiUnderstand}
                    onChange={e => update("bmiUnderstand", e.target.checked)}
                    className="rounded border-border"
                    data-testid="bmi-understand-checkbox"
                  />
                  <span className="text-xs font-medium text-text-mid">I understand and want to proceed</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Compound cards */}
        {bmi > 25 && (hasCondition("Type 2 Diabetes") || hasCondition("Type 1 Diabetes")) && (
          <div className="bg-accent-faded rounded-[14px] p-4 border border-accent/20">
            <p className="text-sm text-accent">Weight loss is one of the most effective interventions for Type 2 diabetes. Even 5-7% body weight loss can significantly improve blood sugar control.</p>
          </div>
        )}
        {bmi > 25 && (hasCondition("Chronic Back Pain") || hasCondition("Knee Issues")) && (
          <div className="bg-accent-faded rounded-[14px] p-4 border border-accent/20">
            <p className="text-sm text-accent">Excess weight adds stress to your joints. Weight loss will directly help reduce your pain.</p>
          </div>
        )}
        {bmi > 30 && hasCondition("Heart Condition") && (
          <div className="bg-rose-faded rounded-[14px] p-4 border border-rose/20">
            <p className="text-sm text-rose">Please get exercise clearance from your cardiologist before starting.</p>
          </div>
        )}

        {/* Goal selection */}
        <div>
          <label className="vitallity-label">Select Your Goals</label>
          <ChipGroup
            options={filteredGoals}
            selected={data.goals}
            onChange={handleGoalChange}
            multiple
          />
        </div>

        {/* Custom goal */}
        <div>
          <label className="vitallity-label">Custom Goal <span className="normal-case text-text-faint">(optional)</span></label>
          <textarea
            value={data.customGoal}
            onChange={e => update("customGoal", e.target.value)}
            rows={3}
            placeholder="Or describe in your own words -- 'I want to play with my kids without getting winded', 'Get my HbA1c below 6.5'"
            className="vitallity-input resize-none"
            data-testid="input-custom-goal"
          />
        </div>

        {/* Weight target (conditional) */}
        {showWeightLoss && (
          <div className="vitallity-card space-y-4" data-testid="weight-target-section">
            <label className="vitallity-label">Weight Target</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={displayTargetWeight}
                onChange={e => setTargetWeight(parseInt(e.target.value) || 0)}
                className="vitallity-input w-28"
                data-testid="input-target-weight"
              />
              <button
                type="button"
                onClick={() => update("targetWeightUnit", data.targetWeightUnit === "kg" ? "lbs" : "kg")}
                className="text-xs font-semibold text-primary bg-primary/8 rounded-full px-3 py-1"
              >
                {data.targetWeightUnit}
              </button>
            </div>

            <div>
              <label className="vitallity-label">Timeline</label>
              <select
                value={data.weightTimeline}
                onChange={e => update("weightTimeline", e.target.value)}
                className="vitallity-input"
                data-testid="select-weight-timeline"
              >
                <option value="">Select timeline</option>
                <option value="3 months">3 months</option>
                <option value="6 months">6 months</option>
                <option value="1 year">1 year</option>
                <option value="Flexible">Flexible (sustainable pace)</option>
              </select>
            </div>

            {showRateWarning && (
              <div className="bg-gold-faded rounded-[14px] p-3 flex items-start gap-2" data-testid="rate-warning">
                <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span className="text-xs text-gold">That pace ({ratePerWeek.toFixed(1)}kg/week) may not be sustainable. We recommend 0.5-1kg per week for lasting results.</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Screen 7: Calibration ───────────────────────────────────
function Screen7({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  const pastText = (data.pastAttemptsWorked || "").toLowerCase();
  const showCrossValidation = data.selfDiscipline >= 8 &&
    (pastText.includes("fall off") || pastText.includes("couldn't maintain") || pastText.includes("stopped after") || pastText.includes("inconsist"));

  return (
    <div data-testid="screen-7">
      <h2 className="font-display text-2xl font-bold mb-1">Self-assessment</h2>
      <p className="text-text-light text-sm mb-6">Honest answers lead to realistic, lasting plans</p>

      {/* Explanation card */}
      <div className="bg-violet-faded rounded-[14px] p-5 mb-8 border border-violet/15" data-testid="calibration-explainer">
        <p className="text-sm text-violet leading-relaxed">
          Research shows people tend to overestimate their knowledge and underestimate the difficulty of change. By being honest here, we can give you realistic plans that actually stick -- rather than ambitious plans that fail in week 2.
        </p>
      </div>

      <div className="space-y-8">
        {/* Nutrition Knowledge */}
        <div>
          <p className="text-sm font-medium text-foreground mb-4">
            How well do you understand nutrition -- calories, macros, what to eat for your goals?
          </p>
          <RangeSlider
            value={data.nutritionKnowledge}
            onChange={v => update("nutritionKnowledge", v)}
            leftLabel="Very little"
            rightLabel="Expert"
            testId="slider-nutrition"
          />
          {data.nutritionKnowledge >= 8 && (
            <div className="bg-gold-faded rounded-[14px] p-3 mt-3 flex items-start gap-2" data-testid="warning-nutrition">
              <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span className="text-xs text-gold">Most people overestimate here initially. That's completely normal -- we'll calibrate together over time.</span>
            </div>
          )}
        </div>

        {/* Exercise Knowledge */}
        <div>
          <p className="text-sm font-medium text-foreground mb-4">
            How well do you understand exercise -- form, programming, what's right for your body?
          </p>
          <RangeSlider
            value={data.exerciseKnowledge}
            onChange={v => update("exerciseKnowledge", v)}
            leftLabel="Very little"
            rightLabel="Expert"
            testId="slider-exercise"
          />
          {data.exerciseKnowledge >= 8 && (
            <div className="bg-gold-faded rounded-[14px] p-3 mt-3 flex items-start gap-2" data-testid="warning-exercise">
              <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span className="text-xs text-gold">Most people overestimate here initially. That's completely normal -- we'll calibrate together over time.</span>
            </div>
          )}
        </div>

        {/* Discipline */}
        <div>
          <p className="text-sm font-medium text-foreground mb-4">
            Historically, how disciplined have you been about health routines?
          </p>
          <RangeSlider
            value={data.selfDiscipline}
            onChange={v => update("selfDiscipline", v)}
            leftLabel="Struggle a lot"
            rightLabel="Very consistent"
            testId="slider-discipline"
          />
          {data.selfDiscipline >= 8 && (
            <div className="bg-gold-faded rounded-[14px] p-3 mt-3 flex items-start gap-2" data-testid="warning-discipline">
              <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span className="text-xs text-gold">Most people overestimate here initially. That's completely normal -- we'll calibrate together over time.</span>
            </div>
          )}
          {showCrossValidation && (
            <div className="bg-accent-faded rounded-[14px] p-3 mt-2 flex items-start gap-2" data-testid="cross-validation">
              <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span className="text-xs text-accent">Your past attempts suggest building gradually might work better than an ambitious start. We'll factor that in.</span>
            </div>
          )}
        </div>

        {/* Consistency */}
        <div>
          <p className="text-sm font-medium text-foreground mb-4">
            How long do your health efforts typically last before you fall off?
          </p>
          <RangeSlider
            value={data.consistencyHistory}
            onChange={v => update("consistencyHistory", v)}
            leftLabel="Days"
            rightLabel="Months+"
            testId="slider-consistency"
          />
          {data.consistencyHistory >= 8 && (
            <div className="bg-gold-faded rounded-[14px] p-3 mt-3 flex items-start gap-2" data-testid="warning-consistency">
              <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span className="text-xs text-gold">Most people overestimate here initially. That's completely normal -- we'll calibrate together over time.</span>
            </div>
          )}
        </div>

        {/* Why now */}
        <div>
          <label className="vitallity-label">Why Now?</label>
          <textarea
            value={data.whyNow}
            onChange={e => update("whyNow", e.target.value)}
            rows={4}
            placeholder="What's motivating this attempt? A health scare, a life event, just tired of feeling this way? Understanding your 'why' helps us keep you on track."
            className="vitallity-input resize-none"
            data-testid="input-why-now"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Screen 8: Milestones ────────────────────────────────────
function Screen8({ data, update }: { data: OnboardingData; update: <K extends keyof OnboardingData>(k: K, v: OnboardingData[K]) => void }) {
  const showCalibrationWarning = data.selfDiscipline >= 8 && data.consistencyHistory < 5;

  const loadSuggestions = () => {
    const suggested: MilestoneData[] = [];
    for (const goal of data.goals) {
      const s = MILESTONE_SUGGESTIONS[goal];
      if (s) suggested.push({ ...s, steps: s.steps.map(st => ({ ...st })) });
    }
    if (suggested.length > 0) update("milestones", suggested);
  };

  const updateMilestone = (idx: number, field: keyof MilestoneData, value: any) => {
    const updated = [...data.milestones];
    updated[idx] = { ...updated[idx], [field]: value };
    update("milestones", updated);
  };

  const updateStep = (mIdx: number, sIdx: number, desc: string) => {
    const updated = [...data.milestones];
    const steps = [...updated[mIdx].steps];
    steps[sIdx] = { ...steps[sIdx], description: desc };
    updated[mIdx] = { ...updated[mIdx], steps };
    update("milestones", updated);
  };

  const addWeek = (mIdx: number) => {
    const updated = [...data.milestones];
    const steps = [...updated[mIdx].steps];
    steps.push({ weekNumber: steps.length + 1, description: "" });
    updated[mIdx] = { ...updated[mIdx], steps };
    update("milestones", updated);
  };

  const removeMilestone = (idx: number) => {
    update("milestones", data.milestones.filter((_, i) => i !== idx));
  };

  const addCustomMilestone = () => {
    update("milestones", [...data.milestones, {
      title: "", target: "", timeframe: "1 month",
      steps: [{ weekNumber: 1, description: "" }],
    }]);
  };

  return (
    <div data-testid="screen-8">
      <h2 className="font-display text-2xl font-bold mb-1">Milestone builder</h2>
      <p className="text-text-light text-sm mb-6">Break your goals into trackable milestones</p>

      {/* Context card */}
      <div className="bg-primary/10 rounded-[14px] p-5 mb-6 border border-primary/15" data-testid="milestone-context">
        <p className="text-sm text-primary leading-relaxed">
          Big goals are achieved through small, trackable milestones. We'll break your goals into milestones -- each with a measurable target, a timeframe, and weekly steps. As life happens, we'll adjust together.
        </p>
      </div>

      {showCalibrationWarning && (
        <div className="bg-gold-faded rounded-[14px] p-4 mb-6 flex items-start gap-2" data-testid="calibration-milestone-warning">
          <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <span className="text-xs text-gold">Your confidence is great, but consistency data suggests starting with shorter milestones (1-2 weeks) to build momentum before longer commitments.</span>
        </div>
      )}

      {data.milestones.length === 0 && (
        <button
          type="button"
          onClick={loadSuggestions}
          className="w-full border-2 border-dashed border-primary/30 rounded-[14px] p-6 text-center hover:bg-primary/5 transition-colors mb-6"
          data-testid="load-suggestions"
        >
          <Target className="w-6 h-6 text-primary mx-auto mb-2" />
          <span className="text-sm font-semibold text-primary">Load Suggested Milestones</span>
          <p className="text-xs text-text-light mt-1">Based on your selected goals</p>
        </button>
      )}

      {/* Milestone cards */}
      <div className="space-y-5">
        {data.milestones.map((m, mIdx) => (
          <div key={mIdx} className="vitallity-card relative" data-testid={`milestone-${mIdx}`}>
            <button
              type="button"
              onClick={() => removeMilestone(mIdx)}
              className="absolute top-4 right-4 text-text-light hover:text-rose transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="space-y-4 pr-8">
              <div>
                <label className="vitallity-label">Title</label>
                <input
                  type="text"
                  value={m.title}
                  onChange={e => updateMilestone(mIdx, "title", e.target.value)}
                  placeholder="Milestone title"
                  className="vitallity-input"
                  data-testid={`milestone-${mIdx}-title`}
                />
              </div>

              <div>
                <label className="vitallity-label">Measurable Target</label>
                <input
                  type="text"
                  value={m.target}
                  onChange={e => updateMilestone(mIdx, "target", e.target.value)}
                  placeholder="e.g. Lose 2.5kg, Walk 30min daily"
                  className="vitallity-input"
                  data-testid={`milestone-${mIdx}-target`}
                />
              </div>

              <div>
                <label className="vitallity-label">Timeframe</label>
                <select
                  value={m.timeframe}
                  onChange={e => updateMilestone(mIdx, "timeframe", e.target.value)}
                  className="vitallity-input"
                  data-testid={`milestone-${mIdx}-timeframe`}
                >
                  <option value="1 week">1 week</option>
                  <option value="2 weeks">2 weeks</option>
                  <option value="1 month">1 month</option>
                  <option value="2 months">2 months</option>
                  <option value="3 months">3 months</option>
                  <option value="6 months">6 months</option>
                </select>
              </div>

              <div>
                <label className="vitallity-label">Weekly Steps</label>
                <div className="space-y-2">
                  {m.steps.map((s, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-2">
                      <span className="text-xs text-text-light font-medium w-10 shrink-0">Wk {s.weekNumber}</span>
                      <input
                        type="text"
                        value={s.description}
                        onChange={e => updateStep(mIdx, sIdx, e.target.value)}
                        placeholder="What to do this week"
                        className="vitallity-input flex-1"
                        data-testid={`milestone-${mIdx}-step-${sIdx}`}
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => addWeek(mIdx)}
                  className="text-xs text-primary font-semibold mt-2 flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Add week
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add custom milestone */}
      <button
        type="button"
        onClick={addCustomMilestone}
        className="w-full border-2 border-dashed border-border rounded-[14px] p-5 text-center hover:bg-card transition-colors mt-5"
        data-testid="add-custom-milestone"
      >
        <Plus className="w-5 h-5 text-text-light mx-auto mb-1" />
        <span className="text-sm text-text-light">Add Custom Milestone</span>
      </button>
    </div>
  );
}

// ─── Screen 9: Journey Review ────────────────────────────────
function Screen9({ data, bmi, bmiCategory }: { data: OnboardingData; bmi: number; bmiCategory: string }) {
  const scoreColor = (val: number) => {
    if (val <= 4) return "text-rose";
    if (val <= 7) return "text-gold";
    return "text-primary";
  };

  const scoreLabel = (val: number) => {
    if (val <= 4) return "Low";
    if (val <= 7) return "Moderate";
    return "High";
  };

  const showCalibrationWarning = data.selfDiscipline >= 8 || data.consistencyHistory >= 8;

  return (
    <div data-testid="screen-9">
      <h2 className="font-display text-2xl font-bold mb-1">Your journey map</h2>
      <p className="text-text-light text-sm mb-8">Review your information before we begin</p>

      <div className="space-y-5">
        {/* Profile card */}
        <div className="vitallity-card" data-testid="review-profile">
          <h3 className="vitallity-label">Profile</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-light">Name</span>
              <span className="font-medium">{data.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Age</span>
              <span className="font-medium">{data.age}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Height</span>
              <span className="font-medium">{data.heightCm} cm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">Weight</span>
              <span className="font-medium">{data.weightKg} kg</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-light">BMI</span>
              <span className="font-medium">
                {bmi.toFixed(1)} <span className="text-text-light">({bmiCategory})</span>
              </span>
            </div>
          </div>
        </div>

        {/* Conditions card */}
        {(data.chronicConditions.length > 0 || data.medications.length > 0) && (
          <div className="vitallity-card" data-testid="review-conditions">
            <h3 className="vitallity-label">Health Conditions</h3>
            {data.chronicConditions.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-text-light mb-1">Chronic</div>
                <div className="flex flex-wrap gap-1.5">
                  {data.chronicConditions.map(c => (
                    <span key={c} className="bg-primary/8 text-primary text-xs rounded-full px-2.5 py-1">{c}</span>
                  ))}
                </div>
              </div>
            )}
            {data.painAreas.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-text-light mb-1">Pain Areas</div>
                <div className="flex flex-wrap gap-1.5">
                  {data.painAreas.map(p => (
                    <span key={p} className="bg-rose/8 text-rose text-xs rounded-full px-2.5 py-1">{p}</span>
                  ))}
                </div>
              </div>
            )}
            {data.medications.length > 0 && (
              <div>
                <div className="text-xs text-text-light mb-1">Medications</div>
                <div className="flex flex-wrap gap-1.5">
                  {data.medications.map(m => (
                    <span key={m} className="bg-slate/8 text-slate text-xs rounded-full px-2.5 py-1">{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Goals card */}
        <div className="vitallity-card" data-testid="review-goals">
          <h3 className="vitallity-label">Goals</h3>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {data.goals.map(g => (
              <span key={g} className="bg-primary/8 text-primary text-xs rounded-full px-2.5 py-1 font-medium">{g}</span>
            ))}
          </div>
          {data.customGoal && (
            <p className="text-sm text-text-mid italic">"{data.customGoal}"</p>
          )}
          {data.goals.includes("Lose Weight") && data.targetWeightKg && (
            <div className="text-sm text-text-mid mt-2">
              Target: {data.targetWeightKg}kg
              {data.weightTimeline && ` in ${data.weightTimeline}`}
            </div>
          )}
        </div>

        {/* Self-Assessment card */}
        <div className="vitallity-card" data-testid="review-assessment">
          <h3 className="vitallity-label">Self-Assessment</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Nutrition", value: data.nutritionKnowledge },
              { label: "Exercise", value: data.exerciseKnowledge },
              { label: "Discipline", value: data.selfDiscipline },
              { label: "Consistency", value: data.consistencyHistory },
            ].map(item => (
              <div key={item.label} className="text-center">
                <div className={`text-2xl font-display font-bold ${scoreColor(item.value)}`}>
                  {item.value}
                </div>
                <div className="text-xs text-text-light mt-0.5">{item.label}</div>
                <div className={`text-[10px] font-medium ${scoreColor(item.value)}`}>{scoreLabel(item.value)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones card */}
        {data.milestones.length > 0 && (
          <div className="vitallity-card" data-testid="review-milestones">
            <h3 className="vitallity-label">Milestones ({data.milestones.length})</h3>
            <div className="space-y-2">
              {data.milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <span className="font-medium">{m.title}</span>
                    {m.timeframe && <span className="text-text-light ml-2">({m.timeframe})</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Calibration warning */}
        {showCalibrationWarning && (
          <div className="bg-gold-faded rounded-[14px] p-4 border border-gold/15" data-testid="review-calibration-warning">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <p className="text-xs text-gold leading-relaxed">
                You rated discipline/consistency quite high. We'll start with an appropriately ambitious plan -- but if things slip in weeks 2-3, that's completely normal and we'll recalibrate without judgment.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
