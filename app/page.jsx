"use client";
import React, { useState, useEffect } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LabelList,
  LineChart, Line, ReferenceLine, Legend, Area, AreaChart,
} from "recharts";
import {
  Activity, Heart, Droplet, Brain, Pill, Moon, AlertTriangle, TrendingUp,
  TrendingDown, Minus, Calendar, Target, User, MapPin, Shield, FlaskConical,
  ClipboardList, Dumbbell, Printer, Sun, Sunset, Stethoscope, Gauge as GaugeIcon,
  ChevronRight, Apple, Footprints, Bed, Scale, Flame, CheckCircle2, Star, XCircle,
} from "lucide-react";

/* ============================================================================
   KAKOE HEALTH ENGINE — sample structured output. The whole UI renders from
   this single object. Use the "Edit data" button to paste a live response.
   ========================================================================== */
const ENGINE_OUTPUT = {
  patient: {
    name: "Mr. Arjun Sharma", age: 52, gender: "Male", patientId: "KH-2026-04871",
    city: "Mumbai, Maharashtra", occupation: "Office Manager (Sedentary)",
    assessmentDate: "06 June 2026", nextReview: "06 July 2026",
    activeConditions: ["Type 2 Diabetes", "Hypertension", "Dyslipidaemia", "Hypothyroidism"],
  },
  riskTier: { label: "ORANGE — HIGH RISK", level: "high" },
  healthScore: { current: 58, previous: 55, target: 82, targetDays: 60 },

  /* Slide 2 — six pillars (raw /20 or /10 scores) */
  pillars: [
    { name: "Metabolic", current: 9, max: 20, target: 14, status: "Poor", driver: "HbA1c 8.1%, PPBS 242" },
    { name: "Cardiovascular", current: 11, max: 20, target: 16, status: "Moderate", driver: "BP 148/92, LDL 118" },
    { name: "Kidney", current: 13, max: 20, target: 16, status: "Mild Concern", driver: "ACR 48, eGFR 62" },
    { name: "Medication", current: 14, max: 20, target: 19, status: "Fair", driver: "~85% adherence" },
    { name: "Sleep", current: 6, max: 10, target: 8, status: "Moderate", driver: "Avg 6h, midnight waking" },
    { name: "Lifestyle", current: 5, max: 10, target: 8, status: "Low", driver: "< 4,000 steps, high sodium" },
  ],

  /* Slide 3 — biomarker heatmap */
  biomarkers: [
    { name: "HbA1c", sub: "Long-term glucose", value: "8.1", unit: "%", target: "< 7.0%", status: "Above Target", risk: "high", trend: "up", trendGood: false, sig: "Poor long-term glycaemic control. High microvascular risk." },
    { name: "Fasting Glucose", sub: "FBS", value: "168", unit: "mg/dL", target: "70–100", status: "Above Target", risk: "high", trend: "up", trendGood: false, sig: "Fasting hyperglycaemia; hepatic insulin resistance." },
    { name: "Post-Prandial Glucose", sub: "PPBS", value: "242", unit: "mg/dL", target: "< 140", status: "Well Above Target", risk: "critical", trend: "up", trendGood: false, sig: "Severe post-meal spikes. Neuropathy & retinopathy risk." },
    { name: "Blood Pressure", sub: "BP", value: "148/92", unit: "mmHg", target: "< 130/80", status: "Above Target", risk: "high", trend: "up", trendGood: false, sig: "Therapeutic target not achieved. Heart/stroke/kidney risk." },
    { name: "LDL Cholesterol", sub: "Bad cholesterol", value: "118", unit: "mg/dL", target: "< 70", status: "Above Target", risk: "high", trend: "flat", trendGood: false, sig: "Elevated CV risk given T2DM + HTN. Optimise statin." },
    { name: "HDL Cholesterol", sub: "Good cholesterol", value: "38", unit: "mg/dL", target: "> 40", status: "Below Target", risk: "elevated", trend: "down", trendGood: false, sig: "Reduced cardioprotective lipid. Aerobic exercise helps." },
    { name: "Triglycerides", sub: "TG", value: "196", unit: "mg/dL", target: "< 150", status: "Above Target", risk: "moderate", trend: "flat", trendGood: false, sig: "Metabolic syndrome component. Cut sugar & refined carbs." },
    { name: "eGFR", sub: "Kidney function", value: "62", unit: "mL/min", target: "> 60", status: "Slightly Low", risk: "moderate", trend: "down", trendGood: false, sig: "Stage G2 CKD. Avoid nephrotoxins; control BP & sugar." },
    { name: "Urine ACR", sub: "Microalbuminuria", value: "48", unit: "mg/g", target: "< 30", status: "Above Target", risk: "high", trend: "up", trendGood: false, sig: "Microalbuminuria — early diabetic nephropathy sign." },
    { name: "CRP", sub: "Inflammation", value: "4.2", unit: "mg/L", target: "< 3.0", status: "Above Target", risk: "elevated", trend: "up", trendGood: false, sig: "Chronic inflammation accelerating atherosclerosis." },
    { name: "TSH", sub: "Thyroid", value: "3.2", unit: "mIU/L", target: "0.4–4.0", status: "In Range", risk: "normal", trend: "flat", trendGood: true, sig: "Euthyroid on Thyronorm 50 mcg. Continue monitoring." },
  ],

  /* Slide 4 — gap to target */
  gapToTarget: [
    { name: "HbA1c", current: 8.1, target: 7.0, min: 4, max: 10, gap: "+1.1%", priority: "high", lowerIsBetter: true },
    { name: "Fasting Glucose", current: 168, target: 100, min: 50, max: 200, gap: "+68 mg/dL", priority: "high", lowerIsBetter: true },
    { name: "Post-Prandial Glucose", current: 242, target: 140, min: 70, max: 300, gap: "+102 mg/dL", priority: "critical", lowerIsBetter: true },
    { name: "BP (Systolic)", current: 148, target: 130, min: 100, max: 170, gap: "+18 mmHg", priority: "high", lowerIsBetter: true },
    { name: "LDL Cholesterol", current: 118, target: 70, min: 40, max: 145, gap: "+48 mg/dL", priority: "high", lowerIsBetter: true },
    { name: "HDL Cholesterol", current: 38, target: 40, min: 20, max: 80, gap: "−2 mg/dL", priority: "elevated", lowerIsBetter: false },
    { name: "Triglycerides", current: 196, target: 150, min: 50, max: 350, gap: "+46 mg/dL", priority: "moderate", lowerIsBetter: true },
  ],

  /* Slide 5 — organ health dashboard */
  organHealth: [
    { name: "Brain & Nerves", icon: "brain", risk: "elevated", why: "High BP, sugar and inflammation raise stroke and cognitive-decline risk.",
      indicators: [["Blood Pressure", "148/92 mmHg"], ["CRP (Inflammation)", "4.2 mg/L"]],
      actions: ["Daily 30–45 min brisk walk", "Low-salt anti-inflammatory diet", "7–7.5 hrs quality sleep"] },
    { name: "Heart & Blood Vessels", icon: "heart", risk: "high", why: "High BP, LDL and inflammation raise heart-attack and blockage risk.",
      indicators: [["Blood Pressure", "148/92 mmHg"], ["LDL Cholesterol", "118 mg/dL"], ["HDL Cholesterol", "38 mg/dL"], ["Triglycerides", "196 mg/dL"]],
      actions: ["Heart-healthy, low saturated-fat diet", "150 min/week aerobic exercise", "Keep BP < 130/80 & LDL < 70"] },
    { name: "Blood Sugar System", icon: "droplet", risk: "high", why: "High, fluctuating glucose damages blood vessels and nerves over time.",
      indicators: [["HbA1c", "8.1%"], ["Fasting Glucose", "168 mg/dL"], ["Post-Prandial Glucose", "242 mg/dL"]],
      actions: ["Control carbs, avoid sugar & refined food", "Walk 15–20 min after meals", "Take medications consistently"] },
    { name: "Kidneys", icon: "kidney", risk: "moderate", why: "Early kidney damage can progress to chronic kidney disease.",
      indicators: [["eGFR", "62 mL/min/1.73m²"], ["Urine ACR", "48 mg/g"]],
      actions: ["Drink adequate water (2–2.5 L/day)", "Limit salt & avoid excess protein", "Control BP & sugar strictly"] },
    { name: "Thyroid", icon: "shield", risk: "good", why: "Healthy thyroid supports energy, metabolism and well-being.",
      indicators: [["TSH", "3.2 mIU/L (Normal)"]],
      actions: ["Take Thyronorm empty stomach at the same time daily"] },
  ],
  organSummary: { high: 2, moderate: 2, controlled: 1, focus: "Control sugar, BP and LDL to protect all organs." },

  /* Slide 6 — clinical risk pyramid */
  riskPyramid: [
    { tier: "Tier 1 — Critical Risk", note: "High priority · immediate action", level: "high",
      factors: [["Kidney Failure Risk", "eGFR 62 (Mild Low)"], ["Diabetic Nephropathy", "ACR 48 mg/g (High)"], ["Microalbuminuria", "ACR 48 mg/g"]],
      outcomes: ["Chronic Kidney Disease progression", "Dialysis or kidney failure", "Fluid & electrolyte imbalance", "Increased CV mortality"] },
    { tier: "Tier 2 — High Impact Risk", note: "Active management required", level: "elevated",
      factors: [["Cardiovascular Risk", "LDL 118 (High), CRP 4.2"], ["Hypertension Risk", "BP 148/92 (High)"], ["Atherosclerosis Risk", "Inflammation + lipids"]],
      outcomes: ["Heart attack", "Stroke", "Peripheral artery disease", "Heart failure"] },
    { tier: "Tier 3 — Metabolic Risk", note: "Foundational · control to prevent complications", level: "moderate",
      factors: [["Diabetes Control", "HbA1c 8.1% (High)"], ["Glucose Variability", "FBS 168, PPBS 242"], ["Metabolic Syndrome", "TG 196, HDL 38"]],
      outcomes: ["Diabetic retinopathy", "Neuropathy", "Fatty liver disease", "Poor wound healing"] },
  ],

  /* Slide 7 — medication adherence */
  adherenceOverall: 85, adherenceTarget: 95, reportPeriod: "01–31 May 2026 (31 days)",
  adherenceTrend: [
    { wk: "Wk 1", v: 72 }, { wk: "Wk 2", v: 76 }, { wk: "Wk 3", v: 78 }, { wk: "Wk 4", v: 82 },
    { wk: "Wk 5", v: 84 }, { wk: "Wk 6", v: 83 }, { wk: "Wk 7", v: 84 }, { wk: "Wk 8", v: 85 },
  ],
  missedDoses: { total: 14, breakdown: [
    { period: "Morning", count: 6, pct: 43, tip: "Set 6:05 AM (Thyronorm) & 7:30 AM (Telma) alarms." },
    { period: "Afternoon", count: 2, pct: 14, tip: "Keep medicines visible at the lunch table." },
    { period: "Evening", count: 6, pct: 43, tip: "Place Lipicure next to the dinner plate." },
  ]},
  medications: [
    { name: "Thyronorm 50 mcg", purpose: "Hypothyroidism", schedule: "Empty stomach", taken: 28, total: 31, adherence: 90, status: "Good" },
    { name: "Dapavel-L 10/5 mg", purpose: "T2DM (dual)", schedule: "Once daily", taken: 26, total: 31, adherence: 85, status: "Good" },
    { name: "Telma 80 mg", purpose: "Hypertension", schedule: "Morning", taken: 26, total: 31, adherence: 84, status: "Good" },
    { name: "Lipicure 10 mg", purpose: "Dyslipidaemia", schedule: "Night", taken: 24, total: 31, adherence: 77, status: "Improve" },
  ],

  /* Slide 8 — clinical risk scorecard */
  scorecard: {
    overallRiskIndex: 68,
    summary: [
      { name: "Diabetes", risk: "high", metric: "HbA1c 8.1% · PP 242" },
      { name: "Hypertension", risk: "high", metric: "BP 148/92 · above target" },
      { name: "Kidney", risk: "moderate", metric: "eGFR 62 · ACR 48" },
      { name: "Cardiovascular", risk: "moderate", metric: "LDL 118 · HDL 38" },
      { name: "Inflammation", risk: "moderate", metric: "CRP 4.2 · elevated" },
      { name: "Thyroid", risk: "good", metric: "TSH 3.2 · controlled" },
    ],
    priorityActions: [
      { rank: 1, title: "Improve glucose control", sub: "Reduce HbA1c & post-meal spikes", stars: 5, time: "4–8 weeks" },
      { rank: 2, title: "Control blood pressure", sub: "Lower BP to < 130/80 mmHg", stars: 5, time: "2–6 weeks" },
      { rank: 3, title: "Protect kidney function", sub: "Reduce albuminuria, protect eGFR", stars: 4.5, time: "8–12 weeks" },
    ],
    riskReduction: [
      { domain: "Diabetes Risk", range: "30–40%", pct: 38, risk: "high" },
      { domain: "Hypertension Risk", range: "25–35%", pct: 32, risk: "high" },
      { domain: "Kidney Risk", range: "20–30%", pct: 27, risk: "moderate" },
      { domain: "Cardiovascular Risk", range: "20–30%", pct: 27, risk: "moderate" },
      { domain: "Inflammation Risk", range: "15–25%", pct: 22, risk: "elevated" },
      { domain: "Overall Risk Index", range: "20–35%", pct: 30, risk: "good" },
    ],
    riskTrend: [
      { period: "May '24", v: 72 }, { period: "Aug '24", v: 71 }, { period: "Nov '24", v: 69 },
      { period: "Feb '25", v: 66 }, { period: "May '26", v: 68 }, { period: "Target", v: 45 },
    ],
    keyDrivers: [
      { name: "HbA1c", value: "8.1 %", target: "< 7.0 %", status: "HIGH", impact: "Very High" },
      { name: "Post-Prandial Glucose", value: "242 mg/dL", target: "< 140 mg/dL", status: "VERY HIGH", impact: "Very High" },
      { name: "Blood Pressure", value: "148/92 mmHg", target: "< 130/80 mmHg", status: "HIGH", impact: "High" },
      { name: "LDL Cholesterol", value: "118 mg/dL", target: "< 70 mg/dL", status: "HIGH", impact: "High" },
      { name: "Urine ACR", value: "48 mg/g", target: "< 30 mg/g", status: "HIGH", impact: "High" },
      { name: "CRP (Inflammation)", value: "4.2 mg/L", target: "< 3.0 mg/L", status: "ELEVATED", impact: "Moderate" },
    ],
    monitorClosely: [
      { icon: "droplet", title: "Daily fasting & post-meal glucose", sub: "Helps medication & diet optimisation" },
      { icon: "heart", title: "Blood pressure (daily)", sub: "Keep BP < 130/80 consistently" },
      { icon: "scale", title: "Weight & waist circumference", sub: "Losing 5–7% improves all risks" },
      { icon: "steps", title: "Daily steps & physical activity", sub: "Aim for 7,000+ steps daily" },
      { icon: "bed", title: "Sleep quality", sub: "7–7.5 hrs deep, uninterrupted sleep" },
    ],
  },

  /* Slide 9 — disease progression timeline */
  timeline: [
    { year: "2018", event: "Type 2 Diabetes", note: "Diagnosed", since: "8 yrs", icon: "droplet", level: "high" },
    { year: "2019", event: "Hypertension", note: "Diagnosed", since: "7 yrs", icon: "heart", level: "high" },
    { year: "2020", event: "Dyslipidaemia", note: "Added", since: "6 yrs", icon: "flame", level: "elevated" },
    { year: "2021", event: "Hypothyroidism", note: "Added", since: "5 yrs", icon: "shield", level: "moderate" },
    { year: "2023", event: "Early Kidney Stress", note: "Microalbuminuria", since: "3 yrs", icon: "kidney", level: "moderate" },
    { year: "2024", event: "Risk Escalation", note: "HbA1c & BP rising", since: "2 yrs", icon: "alert", level: "high" },
    { year: "2026", event: "High Risk Status", note: "Multiple factors active", since: "Today", icon: "alert", level: "critical" },
  ],
  healthEvolution: [
    { year: "2018", score: 82 }, { year: "2019", score: 76 }, { year: "2020", score: 71 },
    { year: "2021", score: 66 }, { year: "2023", score: 60 }, { year: "2024", score: 55 }, { year: "2026", score: 58 },
  ],
  futureMilestone: { target: "2027", score: "75+", goals: ["HbA1c < 7.0%", "BP < 130/80 mmHg", "LDL < 70 mg/dL", "eGFR stable & ACR < 30 mg/g", "Weight reduction 5–7%", "Health score > 75/100"] },

  /* 60-day projection */
  trajectory: [
    { label: "Today", actual: 58, projected: 58 }, { label: "Day 30", projected: 70 },
    { label: "Day 60", projected: 82 }, { label: "Day 90", projected: 85 },
  ],
  projection: [
    { metric: "HbA1c (%)", current: "8.1", d30: "7.7", d60: "7.3", target: "≤ 7.0", change: "↓ 0.8%" },
    { metric: "Fasting Glucose", current: "168", d30: "140", d60: "120", target: "100", change: "↓ 48" },
    { metric: "Post-Prandial Glucose", current: "242", d30: "200", d60: "170", target: "140", change: "↓ 72" },
    { metric: "Blood Pressure", current: "148/92", d30: "138/86", d60: "130/80", target: "< 130/80", change: "↓ 18/12" },
    { metric: "LDL Cholesterol", current: "118", d30: "95", d60: "80", target: "< 70", change: "↓ 38" },
    { metric: "HDL Cholesterol", current: "38", d30: "42", d60: "46", target: "> 50", change: "↑ 8" },
    { metric: "Triglycerides", current: "196", d30: "160", d60: "130", target: "< 150", change: "↓ 66" },
    { metric: "eGFR", current: "62", d30: "66", d60: "70", target: "> 90", change: "↑ 8" },
    { metric: "Urine ACR", current: "48", d30: "38", d60: "30", target: "< 30", change: "↓ 18" },
    { metric: "CRP", current: "4.2", d30: "3.2", d60: "2.2", target: "< 3.0", change: "↓ 2.0" },
  ],

  /* Protocol annexes */
  dailySOP: [
    { block: "Morning", icon: "sun", items: [
      { time: "06:00", title: "Wake & circadian anchor", tag: "Routine" },
      { time: "06:05", title: "Thyronorm 50 mcg + 250 mL water (NPO 30 min)", tag: "Medication" },
      { time: "06:15", title: "Record BP (target < 130/80)", tag: "Vitals" },
      { time: "07:30", title: "Telmisartan + Dapavel-L with breakfast", tag: "Medication" },
      { time: "08:00", title: "Structured breakfast — no sugar, no white bread", tag: "Meal" },
    ]},
    { block: "Afternoon", icon: "sunset", items: [
      { time: "01:00", title: "Structured lunch — half-plate vegetables", tag: "Meal" },
      { time: "01:30", title: "20-min post-lunch walk", tag: "Exercise" },
      { time: "04:00", title: "Healthy snack — nuts or guava + water", tag: "Meal" },
    ]},
    { block: "Evening", icon: "sunset", items: [
      { time: "07:00", title: "Early dinner, complete by 7:30 PM", tag: "Meal" },
      { time: "07:30", title: "20-min post-dinner walk", tag: "Exercise" },
      { time: "08:30", title: "Lipicure 10 mg at night", tag: "Medication" },
    ]},
    { block: "Night", icon: "moon", items: [
      { time: "09:30", title: "Digital wind-down — screens off", tag: "Routine" },
      { time: "10:00", title: "4-4-6 breathing, cool room 22–24°C", tag: "Sleep" },
    ]},
  ],
  exercisePlan: [
    { phase: "Weeks 1–2", goal: "Foundation & activation", steps: "Easy daily walks", intensity: "Easy",
      items: ["Mon/Wed/Fri: 15 min AM + 15 min PM walk", "Tue/Thu: 10 min walk + desk stretches", "Sat: 25 min park walk", "Sun: active rest"] },
    { phase: "Weeks 3–4", goal: "6,500 steps/day · PPBS ↓ 20–40 mg/dL", steps: "6,500 steps/day", intensity: "Moderate",
      items: ["Mon/Thu: 25 min walk + resistance bands", "Tue/Fri: stair intervals + walks", "Wed/Sat: 35 min social walk"] },
    { phase: "Weeks 5–8", goal: "7,500+ steps/day · HbA1c ↓ 0.5–0.8% · 3–5 kg loss", steps: "7,500+ steps/day", intensity: "Moderate–High",
      items: ["30 min aerobic + 15 min bodyweight", "Stop on chest pain/dizziness", "Never if FBS < 100 or BP > 160/100"] },
  ],
  monitoring: [
    { test: "HbA1c + Fasting Glucose", freq: "Every 3 months", due: "Sept 2026", target: "< 7.2% / < 110 mg/dL" },
    { test: "Lipid Profile", freq: "Every 3 months", due: "Sept 2026", target: "LDL < 70 mg/dL" },
    { test: "eGFR + Creatinine", freq: "Every 3 months", due: "Sept 2026", target: "eGFR > 65 mL/min" },
    { test: "Urine ACR", freq: "Every 3 months", due: "Sept 2026", target: "< 30 mg/g" },
    { test: "Sodium + Potassium", freq: "Every 3 months", due: "Sept 2026", target: "Na 136–145 · K 3.5–5.0" },
    { test: "TSH", freq: "Every 6 months", due: "Dec 2026", target: "1.0–3.0 mIU/L" },
    { test: "Liver Function Test", freq: "Every 3 months", due: "Sept 2026", target: "Normal transaminases" },
  ],
  recommendations: [
    { category: "Medication", title: "Reach ≥ 95% adherence", impact: 92, detail: "Anchor Lipicure to dinner; alarms at 6:05 & 7:30 AM. Worth +10 to +15 points." },
    { category: "Diet", title: "Cut refined carbs & sodium < 2 g/day", impact: 86, detail: "Half-plate vegetables, no maida. Lowers BP 5–7 mmHg." },
    { category: "Exercise", title: "Post-meal walks + 7,000 steps", impact: 80, detail: "Clears 30–50 mg/dL of glucose — roughly half a tablet, free." },
    { category: "Sleep", title: "7–7.5 hrs uninterrupted sleep", impact: 62, detail: "An extra hour of deep sleep can drop HbA1c 0.2–0.4%." },
    { category: "Monitoring", title: "Quarterly labs + daily BP/glucose log", impact: 55, detail: "Tracks microalbuminuria reversal and statin efficacy." },
  ],
};

/* ============================== design tokens ============================= */
const NAVY = "#143a6b", NAVY_2 = "#1e4f93";
const C = { critical: "#dc2626", high: "#ef4444", moderate: "#f97316", elevated: "#f59e0b", low: "#f59e0b", good: "#10b981", normal: "#10b981" };
const riskColor = (r) => C[r] || "#94a3b8";
const riskLabel = { critical: "Critical", high: "High", moderate: "Moderate", elevated: "Elevated", low: "Low", good: "Good", normal: "Normal" };
const scoreColor = (s) => (s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : s >= 40 ? "#f97316" : "#ef4444");

const polar = (cx, cy, r, deg) => { const a = (deg * Math.PI) / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };

/* ============================== atoms ===================================== */
function Card({ children, className = "" }) {
  return <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 ${className}`}>{children}</div>;
}
function SectionTitle({ n, title, sub, icon: Icon }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex items-center justify-center w-9 h-9 rounded-lg text-white font-bold shrink-0" style={{ background: NAVY }}>{n}</div>
      <div><h2 className="text-lg font-bold tracking-tight" style={{ color: NAVY }}>{title}</h2>
        {sub && <p className="text-xs text-slate-500 -mt-0.5">{sub}</p>}</div>
      {Icon && <Icon className="ml-auto text-slate-300" size={26} />}
    </div>
  );
}
function Chip({ risk, children }) {
  const c = riskColor(risk);
  return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold" style={{ color: c, background: `${c}1a` }}>
    <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />{children}</span>;
}
function Trend({ dir, good }) {
  const col = dir === "flat" ? "#94a3b8" : good ? "#10b981" : "#ef4444";
  const Icon = dir === "up" ? TrendingUp : dir === "down" ? TrendingDown : Minus;
  return <Icon size={16} style={{ color: col }} />;
}
function Stars({ n }) {
  return <span className="inline-flex items-center">{[0, 1, 2, 3, 4].map((i) => {
    const fillPct = Math.max(0, Math.min(1, n - i)) * 100;
    return (
      <span key={i} className="relative inline-block" style={{ width: 14, height: 14 }}>
        <Star size={14} className="absolute inset-0" color="#f59e0b" style={{ opacity: 0.3 }} />
        <span className="absolute inset-0 overflow-hidden" style={{ width: `${fillPct}%` }}>
          <Star size={14} color="#f59e0b" fill="#f59e0b" />
        </span>
      </span>
    );
  })}</span>;
}
function Ring({ pct, color, size = 64, label }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef2f7" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <span className="absolute text-sm font-bold" style={{ color }}>{label ?? `${pct}%`}</span>
    </div>
  );
}

/* speedometer — 270° gauge used for health score and risk index */
function Speedometer({ value, target, bands, size = 300, accent }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, start;
    const step = (t) => { if (!start) start = t; const p = Math.min((t - start) / 1100, 1);
      setV(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  const cx = 150, cy = 150, r = 118, sw = 24;
  const ang = (val) => 225 - (val / 100) * 270;
  const seg = (a, b, col, i) => {
    const [x0, y0] = polar(cx, cy, r, ang(a)), [x1, y1] = polar(cx, cy, r, ang(b));
    const large = (b - a) / 100 * 270 > 180 ? 1 : 0;
    return <path key={i} d={`M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`} stroke={col} strokeWidth={sw} fill="none" />;
  };
  const [nx, ny] = polar(cx, cy, r - 34, ang(v));
  const col = accent || scoreColor(value);
  return (
    <svg viewBox="0 0 300 240" style={{ width: size, maxWidth: "100%" }}>
      {bands.map((b, i) => seg(b[0], b[1], b[2], i))}
      {[0, 25, 50, 75, 100].map((m) => { const [lx, ly] = polar(cx, cy, r - sw - 10, ang(m));
        return <text key={m} x={lx} y={ly} fontSize="12" fill="#64748b" textAnchor="middle" dominantBaseline="middle" fontWeight="600">{m}</text>; })}
      {target != null && (() => { const [tx, ty] = polar(cx, cy, r, ang(target)), [t2, t3] = polar(cx, cy, r - sw, ang(target));
        return <><line x1={tx} y1={ty} x2={t2} y2={t3} stroke={NAVY} strokeWidth="3" /><circle cx={tx} cy={ty} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="1.5" /></>; })()}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="10" fill={NAVY} />
      <text x={cx} y={cy + 50} fontSize="50" fontWeight="800" fill={col} textAnchor="middle">{v}</text>
      <text x={cx} y={cy + 70} fontSize="13" fill="#64748b" textAnchor="middle" fontWeight="600">/ 100</text>
    </svg>
  );
}

const tagColor = { Medication: "#6d28d9", Meal: "#059669", Exercise: "#0284c7", Vitals: "#dc2626", Sleep: "#4338ca", Routine: "#64748b" };
const ICONS = { heart: Heart, droplet: Droplet, brain: Brain, kidney: Activity, shield: Shield, flask: FlaskConical, flame: Flame, alert: AlertTriangle, scale: Scale, steps: Footprints, bed: Bed };
const blockIcon = { sun: Sun, sunset: Sunset, moon: Moon };
const HEALTH_BANDS = [[0, 40, "#ef4444"], [40, 55, "#f97316"], [55, 75, "#f59e0b"], [75, 100, "#10b981"]];
const RISK_BANDS = [[0, 25, "#10b981"], [25, 50, "#f59e0b"], [50, 75, "#f97316"], [75, 100, "#dc2626"]];

/* ============================== slide sections ============================ */
/* Slide 1 + 2 */
function ScorePillars({ d }) {
  const radar = d.pillars.map((p) => ({ name: p.name, Current: Math.round((p.current / p.max) * 100), Target: Math.round((p.target / p.max) * 100) }));
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="1" title="Overall Health Score" sub="Your current health status at a glance" icon={GaugeIcon} />
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center">
            <Speedometer value={d.healthScore.current} target={d.healthScore.target} bands={HEALTH_BANDS} />
            <div className="mt-1 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2" style={{ background: `${riskColor(d.riskTier.level)}1a`, color: riskColor(d.riskTier.level) }}>
              <Shield size={16} /> RISK TIER: {d.riskTier.label}
            </div>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              {[["Current", d.healthScore.current, scoreColor(d.healthScore.current)], ["60-Day Target", d.healthScore.target, "#10b981"], ["Improvement", `+${d.healthScore.target - d.healthScore.current}`, NAVY]].map(([l, v, c]) => (
                <div key={l} className="rounded-xl bg-slate-50 p-4 text-center"><div className="text-2xl font-extrabold" style={{ color: c }}>{v}</div><div className="text-[11px] text-slate-500 mt-1">{l}</div></div>
              ))}
            </div>
            {[[NAVY, "0 – 50", "POOR", "High risk. Immediate action."], ["#f97316", "51 – 75", "NEEDS IMPROVEMENT", "Elevated risk. Consistent improvement."], ["#10b981", "76 – 100", "GOOD", "Low risk. Keep progressing."]].map(([c, range, label, txt]) => (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                <span className="text-xs font-bold w-16 text-right" style={{ color: c }}>{range}</span>
                <span className="text-xs font-bold" style={{ color: c }}>{label}</span>
                <span className="text-xs text-slate-500 ml-auto text-right">{txt}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="2" title="Kakoe Health Wheel" sub="Six pillars of health performance · current vs 60-day target" icon={Activity} />
        <div className="grid lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2" style={{ height: 360 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="68%" margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} />
                <Radar name="60-Day Target" dataKey="Target" stroke="#10b981" fill="#10b981" fillOpacity={0.12} strokeWidth={2} />
                <Radar name="Current" dataKey="Current" stroke="#ef4444" fill="#ef4444" fillOpacity={0.25} strokeWidth={2} />
                <Legend /><Tooltip formatter={(v) => `${v}/100`} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {d.pillars.map((p) => (
              <div key={p.name} className="flex items-center gap-2 rounded-lg border border-slate-100 p-2.5 text-sm">
                <span className="font-medium text-slate-700 flex-1">{p.name}</span>
                <span className="font-bold text-rose-500">{p.current}/{p.max}</span>
                <ChevronRight size={12} className="text-slate-300" />
                <span className="font-bold text-emerald-600">{p.target}/{p.max}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

/* Slide 3 + 4 */
function Biomarkers({ d }) {
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="3" title="Biomarker Risk Heatmap" sub="Latest lab evaluation · May 2026" icon={FlaskConical} />
        <div className="flex flex-wrap gap-3 mb-3 text-xs">
          {[["high", "High Risk"], ["elevated", "Elevated"], ["moderate", "Borderline"], ["normal", "Normal"]].map(([r, l]) => (
            <span key={l} className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: riskColor(r) }} />{l}</span>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-white" style={{ background: NAVY }}>
              <th className="py-2.5 px-3 font-semibold rounded-l-lg">Biomarker</th><th className="py-2.5 px-3 font-semibold">Value</th>
              <th className="py-2.5 px-3 font-semibold">Target</th><th className="py-2.5 px-3 font-semibold">Risk</th>
              <th className="py-2.5 px-3 font-semibold">Clinical significance</th><th className="py-2.5 px-3 font-semibold text-center rounded-r-lg">Trend</th></tr></thead>
            <tbody>
              {d.biomarkers.map((b) => (
                <tr key={b.name} style={{ background: `${riskColor(b.risk)}0d` }} className="border-b border-white">
                  <td className="py-3 px-3"><div className="font-semibold text-slate-800">{b.name}</div><div className="text-[10px] text-slate-400">{b.sub}</div></td>
                  <td className="py-3 px-3 font-bold whitespace-nowrap" style={{ color: riskColor(b.risk) }}>{b.value}<span className="text-[10px] text-slate-400 font-normal ml-1">{b.unit}</span></td>
                  <td className="py-3 px-3 text-slate-500 whitespace-nowrap">{b.target}</td>
                  <td className="py-3 px-3"><Chip risk={b.risk}>{b.status === "Well Above Target" ? "Very High" : riskLabel[b.risk]}</Chip></td>
                  <td className="py-3 px-3 text-xs text-slate-600">{b.sig}</td>
                  <td className="py-3 px-3 text-center"><div className="inline-flex"><Trend dir={b.trend} good={b.trendGood} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="4" title="Biomarker Gap-to-Target" sub="How far each value sits from its optimal zone" icon={Target} />
        <div className="space-y-4">
          {d.gapToTarget.map((g) => {
            const pos = (val) => ((val - g.min) / (g.max - g.min)) * 100;
            const cur = pos(g.current), tgt = pos(g.target);
            // optimal (green) zone: lowerIsBetter -> from min to target; else target to max
            const optStart = g.lowerIsBetter ? 0 : tgt, optEnd = g.lowerIsBetter ? tgt : 100;
            const lo = Math.min(cur, tgt), hi = Math.max(cur, tgt);
            return (
              <div key={g.name} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-3 sm:col-span-2 text-sm font-medium text-slate-700">{g.name}</div>
                <div className="col-span-6 sm:col-span-8">
                  <div className="relative h-4 rounded-full bg-slate-100">
                    <div className="absolute h-4 rounded-full" style={{ left: `${optStart}%`, width: `${optEnd - optStart}%`, background: "#bbf7d0" }} />
                    <div className="absolute h-1.5 rounded-full" style={{ left: `${lo}%`, width: `${hi - lo}%`, background: riskColor(g.priority), top: 5 }} />
                    <div className="absolute w-0.5 h-5 -top-0.5" style={{ left: `${tgt}%`, background: "#059669" }} />
                    <div className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow" style={{ left: `calc(${cur}% - 7px)`, background: riskColor(g.priority), top: 1 }} />
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-2 text-right text-sm font-bold" style={{ color: riskColor(g.priority) }}>{g.gap}</div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-4 mt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-200" />Optimal zone</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-0.5 h-3 bg-emerald-600" />Target</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: "#f97316" }} />Current</span>
        </div>
      </Card>
    </div>
  );
}

/* Slide 5 */
function OrganHealth({ d }) {
  return (
    <Card className="p-5 lg:p-6">
      <SectionTitle n="5" title="Organ Health Dashboard" sub="How your numbers impact your vital organs" icon={Heart} />
      <div className="grid sm:grid-cols-2 gap-4">
        {d.organHealth.map((o) => {
          const Icon = ICONS[o.icon] || Activity, c = riskColor(o.risk);
          return (
            <div key={o.name} className="rounded-xl border p-4" style={{ borderColor: `${c}33`, background: `${c}08` }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: `${c}1a`, color: c }}><Icon size={20} /></div>
                <div className="font-bold text-slate-800">{o.name}</div>
                <span className="ml-auto"><Chip risk={o.risk}>{o.risk === "good" ? "Well Controlled" : `${riskLabel[o.risk]} Risk`}</Chip></span>
              </div>
              <p className="text-xs text-slate-500 mb-2">{o.why}</p>
              <div className="rounded-lg bg-white/70 p-2 mb-2">
                {o.indicators.map(([k, v]) => (
                  <div key={k} className="flex justify-between text-xs py-0.5"><span className="text-slate-500">{k}</span><span className="font-semibold" style={{ color: c }}>{v}</span></div>
                ))}
              </div>
              <ul className="space-y-1">
                {o.actions.map((a, i) => <li key={i} className="flex gap-1.5 text-xs text-slate-600"><CheckCircle2 size={13} className="text-emerald-500 mt-0.5 shrink-0" />{a}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="rounded-xl bg-rose-50 p-3 text-center"><div className="text-xl font-extrabold text-rose-600">{d.organSummary.high}</div><div className="text-[11px] text-slate-500">Organs High Risk</div></div>
        <div className="rounded-xl bg-orange-50 p-3 text-center"><div className="text-xl font-extrabold text-orange-500">{d.organSummary.moderate}</div><div className="text-[11px] text-slate-500">Elevated / Moderate</div></div>
        <div className="rounded-xl bg-emerald-50 p-3 text-center"><div className="text-xl font-extrabold text-emerald-600">{d.organSummary.controlled}</div><div className="text-[11px] text-slate-500">Well Controlled</div></div>
      </div>
    </Card>
  );
}

/* Slide 6 */
function Pyramid({ d }) {
  const tiers = d.riskPyramid; // [Tier1 apex, Tier2, Tier3 base]
  // SVG pyramid silhouette: apex at top centre, widening to the base.
  const W = 620, H = 340, cx = W / 2;
  const rows = [
    { y0: 0, y1: H / 3, xL0: cx, xR0: cx, xL1: W * 0.22, xR1: W * 0.78 },        // apex triangle
    { y0: H / 3, y1: (2 * H) / 3, xL0: W * 0.22, xR0: W * 0.78, xL1: W * 0.11, xR1: W * 0.89 },
    { y0: (2 * H) / 3, y1: H, xL0: W * 0.11, xR0: W * 0.89, xL1: 0, xR1: W },
  ];
  const maxW = ["50%", "66%", "80%"];
  return (
    <Card className="p-5 lg:p-6">
      <SectionTitle n="6" title="Clinical Risk Pyramid" sub="Current risks and potential future complications" icon={AlertTriangle} />
      <div className="grid lg:grid-cols-5 gap-5 items-center">
        {/* pyramid */}
        <div className="lg:col-span-3 flex justify-center">
          <div className="relative w-full" style={{ maxWidth: 440 }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ display: "block" }}>
              {rows.map((r, i) => {
                const c = riskColor(tiers[i].level);
                return <polygon key={i} points={`${r.xL0},${r.y0} ${r.xR0},${r.y0} ${r.xR1},${r.y1} ${r.xL1},${r.y1}`} fill={c} stroke="#fff" strokeWidth="2" />;
              })}
            </svg>
            {/* text overlays — centred, width-constrained, apex pushed low into the wide part */}
            <div className="absolute inset-0 flex flex-col">
              {tiers.map((t, i) => (
                <div key={t.tier} className={`flex-1 flex flex-col items-center text-white text-center px-2 ${i === 0 ? "justify-end pb-1.5" : "justify-center"}`}>
                  <div className="font-bold text-[11px] sm:text-xs leading-tight" style={{ maxWidth: maxW[i] }}>{t.tier}</div>
                  <div className="text-[8px] sm:text-[9px] opacity-90 mb-0.5" style={{ maxWidth: maxW[i] }}>{t.note}</div>
                  <div className="flex flex-col items-center gap-0 text-[7px] sm:text-[8px] leading-snug" style={{ maxWidth: maxW[i] }}>
                    {t.factors.map(([n, v]) => <span key={n}><b>{n}:</b> {v}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* outcomes */}
        <div className="lg:col-span-2 space-y-3">
          {tiers.map((t) => (
            <div key={t.tier} className="rounded-xl border p-3" style={{ borderColor: `${riskColor(t.level)}40`, background: `${riskColor(t.level)}08` }}>
              <div className="text-xs font-bold mb-1.5 flex items-center gap-1.5" style={{ color: riskColor(t.level) }}>
                <span className="w-2 h-2 rounded-full" style={{ background: riskColor(t.level) }} />{t.tier} · potential outcomes
              </div>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                {t.outcomes.map((o) => <li key={o} className="flex gap-1.5 text-xs text-slate-600"><span className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: riskColor(t.level) }} />{o}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500">
        <span className="font-semibold text-slate-600">Read top→bottom:</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: riskColor("high") }} />Tier 1 critical — act now</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: riskColor("elevated") }} />Tier 2 high impact</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: riskColor("moderate") }} />Tier 3 metabolic (foundation)</span>
      </div>
    </Card>
  );
}

/* Slide 7 */
function Medication({ d }) {
  const m = d.missedDoses;
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="7" title="Medication Adherence Dashboard" sub={`Report period: ${d.reportPeriod}`} icon={Pill} />
        <div className="grid lg:grid-cols-3 gap-5 items-center">
          <div className="flex flex-col items-center">
            <Ring pct={d.adherenceOverall} color="#10b981" size={120} label={`${d.adherenceOverall}%`} />
            <div className="text-xs font-semibold text-slate-500 mt-2">CURRENT ADHERENCE · target ≥ {d.adherenceTarget}%</div>
          </div>
          <div className="lg:col-span-2" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={d.adherenceTrend} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <defs><linearGradient id="ad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.25} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#f1f5f9" /><XAxis dataKey="wk" tick={{ fontSize: 10, fill: "#94a3b8" }} /><YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip formatter={(v) => `${v}%`} /><ReferenceLine y={d.adherenceTarget} stroke="#10b981" strokeDasharray="4 4" label={{ value: `Target ${d.adherenceTarget}%`, fontSize: 9, fill: "#10b981", position: "insideTopRight" }} />
                <Area type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2.5} fill="url(#ad)" dot={{ r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-5">
          {d.medications.map((md) => (
            <div key={md.name} className="rounded-xl border border-slate-100 p-3 flex flex-col items-center text-center">
              <Ring pct={md.adherence} color={md.status === "Improve" ? "#f97316" : "#10b981"} size={64} />
              <div className="font-semibold text-slate-800 text-xs mt-2 leading-tight">{md.name}</div>
              <div className="text-[10px] text-slate-400">{md.purpose} · {md.schedule}</div>
              <div className="text-[11px] mt-1 font-medium" style={{ color: md.status === "Improve" ? "#f97316" : "#10b981" }}>{md.taken}/{md.total} · {md.status}</div>
            </div>
          ))}
          <div className="rounded-xl p-3 flex flex-col items-center justify-center text-center text-white" style={{ background: "#dc2626" }}>
            <div className="text-3xl font-extrabold">{m.total}</div><div className="text-[11px]">missed doses</div>
          </div>
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="7b" title="Missed Doses Breakdown" sub="Where adherence slips, and how to fix it" icon={AlertTriangle} />
        <div className="grid sm:grid-cols-3 gap-3">
          {m.breakdown.map((b) => (
            <div key={b.period} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between"><span className="font-semibold text-slate-700">{b.period}</span><span className="text-lg font-extrabold text-orange-500">{b.count}</span></div>
              <div className="h-2 rounded-full bg-slate-100 my-2"><div className="h-2 rounded-full bg-orange-400" style={{ width: `${b.pct}%` }} /></div>
              <p className="text-xs text-slate-500">{b.tip}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* Slide 8 */
function Scorecard({ d }) {
  const s = d.scorecard;
  const idx = s.overallRiskIndex;
  const idxColor = idx >= 76 ? "#dc2626" : idx >= 51 ? "#f97316" : idx >= 26 ? "#f59e0b" : "#10b981";
  const idxLabel = idx >= 76 ? "Very High Risk" : idx >= 51 ? "High Risk" : idx >= 26 ? "Moderate Risk" : "Low Risk";
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="8" title="Clinical Risk Scorecard" sub="Executive summary of your health risks" icon={Shield} />
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 text-center">Overall clinical risk summary</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {s.summary.map((x) => (
                <div key={x.name} className="text-center">
                  <div className="text-xs font-semibold text-slate-700">{x.name}</div>
                  <div className="my-1"><Chip risk={x.risk}>{x.risk === "good" ? "Good" : `${riskLabel[x.risk]}`}</Chip></div>
                  <div className="text-[9px] text-slate-400 leading-tight">{x.metric}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">Overall risk index</div>
            <Speedometer value={s.overallRiskIndex} bands={RISK_BANDS} size={230} accent={idxColor} />
            <div className="text-sm font-bold -mt-2" style={{ color: idxColor }}>{idxLabel}</div>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Top 3 priority action areas</div>
          <div className="space-y-2.5">
            {s.priorityActions.map((a) => (
              <div key={a.rank} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                <div className="flex items-center justify-center w-7 h-7 rounded-full text-white text-sm font-bold shrink-0" style={{ background: a.rank === 3 ? "#f97316" : "#dc2626" }}>{a.rank}</div>
                <div className="flex-1 min-w-0"><div className="font-semibold text-slate-800 text-sm">{a.title}</div><div className="text-xs text-slate-500">{a.sub}</div></div>
                <div className="text-right"><Stars n={a.stars} /><div className="text-[10px] text-slate-400 flex items-center gap-1 justify-end mt-0.5"><Calendar size={10} />{a.time}</div></div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Risk reduction potential (60 days)</div>
          <div className="space-y-2.5">
            {s.riskReduction.map((r) => (
              <div key={r.domain} className="flex items-center gap-2">
                <div className="w-36 text-xs text-slate-600 shrink-0">{r.domain}</div>
                <div className="flex-1 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full" style={{ width: `${r.pct * 2}%`, background: riskColor(r.risk) }} /></div>
                <div className="w-16 text-right text-xs font-bold" style={{ color: riskColor(r.risk) }}>{r.range}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Risk trend over time</div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={s.riskTrend} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#f1f5f9" /><XAxis dataKey="period" tick={{ fontSize: 10, fill: "#94a3b8" }} /><YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip /><Line type="monotone" dataKey="v" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }}>
                  <LabelList dataKey="v" position="top" fontSize={10} fill="#475569" /></Line>
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-3 mt-2 rounded-lg bg-slate-50 p-2 text-sm">
            <span className="text-3xl font-extrabold text-rose-500">{d.healthScore.current}</span><ChevronRight className="text-slate-300" /><span className="text-3xl font-extrabold text-emerald-600">{d.healthScore.target}</span>
            <span className="text-xs text-slate-500 ml-2">+{d.healthScore.target - d.healthScore.current} pts · 60-day projection</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>What to monitor closely</div>
          <div className="space-y-2">
            {s.monitorClosely.map((mc) => { const Icon = ICONS[mc.icon] || Activity;
              return <div key={mc.title} className="flex items-center gap-3"><div className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0" style={{ background: `${NAVY}10`, color: NAVY }}><Icon size={15} /></div>
                <div><div className="text-sm font-semibold text-slate-800">{mc.title}</div><div className="text-xs text-slate-500">{mc.sub}</div></div></div>; })}
          </div>
        </Card>
      </div>

      <Card className="p-5 lg:p-6">
        <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Key risk drivers (latest labs)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-white" style={{ background: NAVY }}>
              <th className="py-2 px-3 rounded-l-lg">Biomarker</th><th className="py-2 px-3">Your value</th><th className="py-2 px-3">Target</th><th className="py-2 px-3">Status</th><th className="py-2 px-3 rounded-r-lg">Risk impact</th></tr></thead>
            <tbody>{s.keyDrivers.map((k) => (
              <tr key={k.name} className="border-b border-slate-50"><td className="py-2.5 px-3 font-medium text-slate-800">{k.name}</td>
                <td className="py-2.5 px-3 text-slate-600">{k.value}</td><td className="py-2.5 px-3 text-slate-500">{k.target}</td>
                <td className="py-2.5 px-3 font-bold" style={{ color: k.status.includes("VERY") ? "#dc2626" : k.status === "HIGH" ? "#ef4444" : "#f59e0b" }}>{k.status}</td>
                <td className="py-2.5 px-3 text-slate-600">{k.impact}</td></tr>))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* Slide 9 */
function Timeline({ d }) {
  const ev = d.healthEvolution || [];
  const first = ev[0]?.score, lowest = ev.reduce((m, x) => (x.score < m.score ? x : m), ev[0] || { score: 0, year: "" });
  const fmPct = parseInt(d.futureMilestone.score, 10) || 75;
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="9" title="Disease Progression Timeline" sub="Your health journey over time" icon={Activity} />
        <div className="overflow-x-auto pb-2">
          <div className="flex items-start gap-2 min-w-max relative">
            <div className="absolute top-7 left-6 right-6 h-1 rounded" style={{ background: "linear-gradient(90deg,#2563eb,#dc2626)" }} />
            {d.timeline.map((t) => { const Icon = ICONS[t.icon] || Activity, c = riskColor(t.level);
              return (
                <div key={t.year} className="relative flex flex-col items-center text-center w-28 shrink-0">
                  <div className="text-sm font-extrabold" style={{ color: c }}>{t.year}</div>
                  <div className="flex items-center justify-center w-12 h-12 rounded-full text-white my-1 z-10 border-4 border-white" style={{ background: c }}><Icon size={20} /></div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">{t.event}</div>
                  <div className="text-[10px] text-slate-400">{t.note}</div>
                  <div className="text-[10px] font-semibold mt-0.5" style={{ color: c }}>{t.since}</div>
                </div>
              ); })}
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Health score evolution</div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={d.healthEvolution} margin={{ top: 14, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#f1f5f9" /><XAxis dataKey="year" tick={{ fontSize: 10, fill: "#94a3b8" }} /><YAxis domain={[40, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip /><ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Good", fontSize: 9, fill: "#10b981", position: "insideTopRight" }} />
                <Line type="monotone" dataKey="score" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }}><LabelList dataKey="score" position="top" fontSize={10} fill="#475569" /></Line>
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500 mt-2">Declined {first} → {lowest.score} by {lowest.year}, now {d.healthScore.current}. Reversible with the protocol.</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3"><Shield size={18} className="text-emerald-600" /><span className="text-sm font-bold" style={{ color: NAVY }}>Future milestone · Target {d.futureMilestone.target}</span></div>
          <div className="flex items-center gap-4 mb-3">
            <Ring pct={fmPct} color="#10b981" size={90} label={d.futureMilestone.score} />
            <div className="text-xs text-slate-500">Stabilise · reverse · improve. Goals by Dec {d.futureMilestone.target}.</div>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {d.futureMilestone.goals.map((g) => <li key={g} className="flex gap-1.5 text-xs text-slate-600"><CheckCircle2 size={13} className="text-emerald-500 mt-0.5 shrink-0" />{g}</li>)}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* Protocol (PDF annexes) */
function Protocol({ d }) {
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="A" title="Daily SOP Timeline" sub="Precision daily operating procedure" icon={ClipboardList} />
        <div className="grid md:grid-cols-2 gap-5">
          {d.dailySOP.map((blk) => { const Icon = blockIcon[blk.icon] || Sun;
            return (
              <div key={blk.block}>
                <div className="flex items-center gap-2 mb-2"><Icon size={18} style={{ color: NAVY }} /><span className="font-bold text-slate-700">{blk.block}</span></div>
                <div className="relative pl-5 border-l-2 border-slate-100 space-y-3">
                  {blk.items.map((it, i) => (
                    <div key={i} className="relative">
                      <span className="absolute -left-[26px] top-1 w-3 h-3 rounded-full border-2 border-white" style={{ background: tagColor[it.tag] }} />
                      <div className="flex items-baseline gap-2"><span className="text-xs font-mono text-slate-400 w-12 shrink-0">{it.time}</span><span className="text-sm text-slate-700">{it.title}</span></div>
                      <span className="text-[10px] font-semibold uppercase ml-14" style={{ color: tagColor[it.tag] }}>{it.tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            ); })}
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="B" title="Exercise Blueprint" sub="Progressive 60-day program" icon={Dumbbell} />
        <div className="grid md:grid-cols-3 gap-4">
          {d.exercisePlan.map((p, i) => (
            <div key={p.phase} className="rounded-xl border border-slate-100 overflow-hidden">
              <div className="p-3 text-white" style={{ background: i === 0 ? NAVY : i === 1 ? NAVY_2 : "#2563eb" }}><div className="font-bold">{p.phase}</div><div className="text-xs opacity-90">{p.goal}</div></div>
              <div className="p-4"><div className="text-xs font-semibold text-slate-500 mb-2">{p.steps} · {p.intensity}</div>
                <ul className="space-y-1.5">{p.items.map((it, j) => <li key={j} className="flex gap-2 text-sm text-slate-600"><ChevronRight size={14} className="mt-0.5 shrink-0 text-slate-300" />{it}</li>)}</ul></div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="C" title="Precision Recommendations" sub="Prioritised by projected impact" icon={Target} />
        <div className="space-y-3">
          {d.recommendations.map((r) => (
            <div key={r.title} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center gap-2 mb-1.5"><span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md" style={{ background: `${NAVY}12`, color: NAVY }}>{r.category}</span>
                <span className="font-semibold text-slate-800">{r.title}</span><span className="ml-auto text-xs font-bold text-slate-500">Impact {r.impact}</span></div>
              <div className="h-2 rounded-full bg-slate-100 mb-2"><div className="h-2 rounded-full" style={{ width: `${r.impact}%`, background: scoreColor(r.impact) }} /></div>
              <p className="text-xs text-slate-500">{r.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 lg:p-6">
        <SectionTitle n="D" title="Monitoring Calendar" sub="Upcoming labs and targets" icon={Calendar} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-white" style={{ background: NAVY }}>
              <th className="py-2 px-3 rounded-l-lg">Test</th><th className="py-2 px-3">Frequency</th><th className="py-2 px-3">Next due</th><th className="py-2 px-3 rounded-r-lg">Target</th></tr></thead>
            <tbody>{d.monitoring.map((mo) => (
              <tr key={mo.test} className="border-b border-slate-50"><td className="py-2.5 px-3 font-medium text-slate-800">{mo.test}</td><td className="py-2.5 px-3 text-slate-500">{mo.freq}</td>
                <td className="py-2.5 px-3"><span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md" style={{ background: `${NAVY}10`, color: NAVY }}><Calendar size={12} />{mo.due}</span></td>
                <td className="py-2.5 px-3 text-slate-600">{mo.target}</td></tr>))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* Projection */
function Projection({ d }) {
  return (
    <div className="space-y-5">
      <Card className="p-5 lg:p-6">
        <SectionTitle n="10" title="60-Day Improvement Projection" sub="Health score trajectory under full protocol" icon={TrendingUp} />
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={d.trajectory} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="#f1f5f9" /><XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} /><YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip /><ReferenceLine y={80} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Good zone", fontSize: 10, fill: "#10b981", position: "insideTopRight" }} />
              <Line type="monotone" dataKey="actual" name="Current" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }} connectNulls />
              <Line type="monotone" dataKey="projected" name="Projected" stroke="#10b981" strokeWidth={3} strokeDasharray="6 5" dot={{ r: 4 }} connectNulls /><Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="p-5 lg:p-6">
        <div className="text-sm font-bold mb-3" style={{ color: NAVY }}>Biomarker improvement projection</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-white" style={{ background: "#059669" }}>
              <th className="py-2 px-3 rounded-l-lg">Metric</th><th className="py-2 px-3">Current</th><th className="py-2 px-3">Day 30</th><th className="py-2 px-3">Day 60</th><th className="py-2 px-3">Target</th><th className="py-2 px-3 rounded-r-lg">Change</th></tr></thead>
            <tbody>{d.projection.map((p) => (
              <tr key={p.metric} className="border-b border-slate-50"><td className="py-2.5 px-3 font-medium text-slate-800">{p.metric}</td><td className="py-2.5 px-3 text-slate-500">{p.current}</td>
                <td className="py-2.5 px-3 text-slate-500">{p.d30}</td><td className="py-2.5 px-3 font-semibold text-slate-700">{p.d60}</td><td className="py-2.5 px-3 text-slate-500">{p.target}</td>
                <td className="py-2.5 px-3 font-bold" style={{ color: p.change.startsWith("↑") ? "#10b981" : "#2563eb" }}>{p.change}</td></tr>))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ============================== data editor =============================== */
function DataEditor({ initial, onApply, onClose }) {
  const [text, setText] = useState(() => JSON.stringify(initial, null, 2));
  const [err, setErr] = useState("");
  const apply = () => { try { const o = JSON.parse(text); if (!o.patient || !o.healthScore) throw new Error("Missing required keys (patient / healthScore)."); onApply(o); onClose(); } catch (e) { setErr(e.message); } };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,.55)" }} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <div><div className="font-bold" style={{ color: NAVY }}>Engine output (live data)</div><div className="text-xs text-slate-500">Paste a KAKOE Health Engine response, then Apply.</div></div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="flex-1 m-4 p-3 rounded-xl border border-slate-200 font-mono text-xs text-slate-700 resize-none focus:outline-none" style={{ minHeight: 340 }} />
        {err && <div className="mx-4 -mt-2 mb-2 text-xs text-red-600 font-medium">⚠ {err}</div>}
        <div className="px-5 py-3 border-t border-slate-100 flex items-center gap-2 justify-end">
          <button onClick={() => setText(JSON.stringify(ENGINE_OUTPUT, null, 2))} className="px-3 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Reset to sample</button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50">Cancel</button>
          <button onClick={apply} className="px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: NAVY }}>Apply data</button>
        </div>
      </div>
    </div>
  );
}

/* ============================== shell ===================================== */
const TABS = [
  { id: "score", label: "Score & Pillars", icon: GaugeIcon, Comp: ScorePillars },
  { id: "biomarkers", label: "Biomarkers", icon: FlaskConical, Comp: Biomarkers },
  { id: "organs", label: "Organ Health", icon: Heart, Comp: OrganHealth },
  { id: "pyramid", label: "Risk Pyramid", icon: AlertTriangle, Comp: Pyramid },
  { id: "medication", label: "Medication", icon: Pill, Comp: Medication },
  { id: "scorecard", label: "Risk Scorecard", icon: Shield, Comp: Scorecard },
  { id: "timeline", label: "Timeline", icon: Activity, Comp: Timeline },
  { id: "projection", label: "Projection", icon: TrendingUp, Comp: Projection },
  { id: "protocol", label: "Protocol", icon: ClipboardList, Comp: Protocol },
];

const loadScript = (src) => new Promise((res, rej) => {
  if (window.html2pdf) return res();
  const el = document.createElement("script");
  el.src = src; el.onload = () => res(); el.onerror = () => rej(new Error("load failed"));
  document.body.appendChild(el);
});

export default function App() {
  const [d, setD] = useState(ENGINE_OUTPUT);
  const [tab, setTab] = useState("score");
  const [editor, setEditor] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const p = d.patient;

  const downloadPDF = async () => {
    setBusy(true); setShowAll(true);
    await new Promise((r) => setTimeout(r, 900)); // let hidden charts size & render
    const el = document.getElementById("kakoe-report");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js");
      if (!window.html2pdf) throw new Error("library unavailable");
      await window.html2pdf().set({
        margin: 6,
        filename: `KAKOE_Report_${p.patientId}.pdf`,
        image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 1.6, useCORS: true, backgroundColor: "#ffffff", windowWidth: el.scrollWidth },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      }).from(el).save();
    } catch (e) {
      try { window.print(); } catch (_) { alert("Couldn't auto-download. Use your browser menu → Print → Save as PDF."); }
    } finally { setShowAll(false); setBusy(false); }
  };

  const kpis = [
    { label: "Health Score", value: `${d.healthScore.current}`, sub: "/ 100", color: scoreColor(d.healthScore.current), icon: GaugeIcon },
    { label: "Risk Tier", value: (riskLabel[d.riskTier.level] || "—").toUpperCase(), sub: d.riskTier.label, color: riskColor(d.riskTier.level), icon: Shield },
    { label: "Active Conditions", value: `${p.activeConditions.length}`, sub: p.activeConditions.slice(0, 2).join(", "), color: NAVY, icon: Stethoscope },
    { label: "Clinical Alerts", value: `${d.scorecard.summary.filter((x) => x.risk === "high" || x.risk === "critical").length}`, sub: "high-risk domains", color: "#dc2626", icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#f1f5f9", fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
      <style>{`
        @media print {
          .no-print{display:none!important}
          .tabpane{display:block!important;page-break-before:always}
          .tabpane:first-of-type{page-break-before:auto}
          .rounded-2xl,.rounded-xl{break-inside:avoid}
          body{background:#fff}
        }
      `}</style>

      <header className="text-white" style={{ background: `linear-gradient(135deg, ${NAVY}, ${NAVY_2})` }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-4">
          <div><div className="flex items-center gap-2"><Activity size={22} /><span className="text-xl font-extrabold tracking-tight">KAKOE HEALTH</span></div>
            <div className="text-[11px] uppercase tracking-widest opacity-70">Precision Health Protocol</div></div>
          <div className="px-4 py-2 rounded-xl text-center text-sm font-bold" style={{ background: riskColor(d.riskTier.level) }}>
            <div className="text-[10px] font-semibold opacity-90">KAKOE RISK TIER</div>{d.riskTier.label}</div>
          <div className="ml-auto text-right text-sm">
            <div className="font-semibold flex items-center gap-2 justify-end"><User size={14} />{p.name} · {p.age} · {p.gender}</div>
            <div className="text-xs opacity-80 flex items-center gap-2 justify-end"><MapPin size={12} />{p.city} · {p.patientId} · {p.assessmentDate}</div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
        <div className="no-print flex items-center gap-1 mb-5 overflow-x-auto pb-1">
          {TABS.map((t) => { const on = tab === t.id;
            return <button key={t.id} onClick={() => setTab(t.id)} className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition" style={on ? { background: NAVY, color: "#fff" } : { background: "#fff", color: "#475569" }}><t.icon size={15} />{t.label}</button>; })}
          <button onClick={() => setEditor(true)} className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap ml-auto border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ClipboardList size={15} />Edit data</button>
          <button onClick={downloadPDF} disabled={busy} className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap text-white" style={{ background: "#dc2626", opacity: busy ? 0.7 : 1 }}><Printer size={15} />{busy ? "Generating…" : "Download PDF"}</button>
        </div>

        <div id="kakoe-report">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {kpis.map((k) => (
              <Card key={k.label} className="p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{k.label}</span><k.icon size={18} style={{ color: k.color }} /></div>
                <div className="flex items-baseline gap-1 mt-1"><span className="text-3xl font-extrabold" style={{ color: k.color }}>{k.value}</span><span className="text-xs text-slate-400 truncate">{k.sub}</span></div>
              </Card>
            ))}
          </div>

          <div className="print-all">
            {TABS.map((t, i) => (
              <React.Fragment key={t.id}>
                <div className="tabpane" style={{ display: (showAll || tab === t.id) ? "block" : "none" }}><t.Comp d={d} /></div>
                {showAll && i < TABS.length - 1 && <div className="html2pdf__page-break" style={{ breakBefore: "page", height: 0 }} />}
              </React.Fragment>
            ))}
          </div>

          <footer className="text-center text-xs text-slate-400 py-6 mt-4">
            Generated by the KAKOE Health Engine · Confidential · Not a substitute for professional medical advice.
            All recommendations must be validated by the treating physician. Next review: {p.nextReview}. In a medical emergency dial 112.
          </footer>
        </div>
      </div>

      {editor && <DataEditor initial={d} onApply={setD} onClose={() => setEditor(false)} />}
    </div>
  );
}
