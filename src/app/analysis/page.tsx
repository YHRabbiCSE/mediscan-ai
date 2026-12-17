"use client";

import { useState, useRef, useEffect } from "react";

/* ───────────────────────── TYPES ───────────────────────── */
interface Category {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  gradient: string;
  ringColor: string;
  badgeBg: string;
  badgeText: string;
  glowColor: string;
  diseases: string[];
  status: string;
  available: boolean;
  details: string;
  tag: string;
}

/* ───────────────────────── DATA ───────────────────────── */
const categories: Category[] = [
  {
    id: "MRI",
    name: "MRI Analysis",
    subtitle: "Brain Tumor Detection",
    icon: "🧠",
    gradient: "from-blue-500 via-blue-600 to-indigo-700",
    ringColor: "ring-blue-400",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    glowColor: "shadow-blue-300/50",
    diseases: ["Glioma", "Meningioma", "Pituitary Tumor", "No Tumor"],
    status: "Available",
    available: true,
    details: "Brain MRI image classification using a trained Deep Learning CNN model. Upload a scan to get an instant AI-powered prediction.",
    tag: "LIVE",
  },
  {
    id: "CT",
    name: "CT Scan Analysis",
    subtitle: "Chest & Brain Diseases",
    icon: "🩻",
    gradient: "from-violet-500 via-purple-600 to-purple-800",
    ringColor: "ring-violet-400",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    glowColor: "shadow-violet-300/40",
    diseases: ["Lung Cancer", "Pneumonia", "Pulmonary Nodules", "Brain Hemorrhage", "Brain Stroke"],
    status: "Coming Soon",
    available: false,
    details: "Advanced CT image analysis module for chest and brain pathologies. Currently in active development.",
    tag: "SOON",
  },
  {
    id: "XRAY",
    name: "X-Ray Analysis",
    subtitle: "Chest Disease Screening",
    icon: "🫁",
    gradient: "from-cyan-500 via-sky-500 to-blue-600",
    ringColor: "ring-cyan-400",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    glowColor: "shadow-cyan-300/40",
    diseases: ["Pneumonia", "Tuberculosis", "Lung Opacity", "Cardiomegaly", "Normal Chest"],
    status: "Coming Soon",
    available: false,
    details: "Chest X-Ray classification for respiratory and cardiac conditions using deep learning segmentation.",
    tag: "SOON",
  },
  {
    id: "BLOOD",
    name: "Blood Test Analysis",
    subtitle: "Laboratory Report Analysis",
    icon: "🩸",
    gradient: "from-rose-500 via-red-500 to-pink-700",
    ringColor: "ring-rose-400",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    glowColor: "shadow-rose-300/40",
    diseases: ["CBC", "Blood Glucose", "Lipid Profile", "Kidney Function", "Liver Function", "Thyroid"],
    status: "Coming Soon",
    available: false,
    details: "Automated parsing and anomaly detection from laboratory blood test reports.",
    tag: "SOON",
  },
  {
    id: "EYE",
    name: "Eye Disease Analysis",
    subtitle: "Retinal & Eye Screening",
    icon: "👁️",
    gradient: "from-emerald-500 via-teal-500 to-green-700",
    ringColor: "ring-emerald-400",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-700",
    glowColor: "shadow-emerald-300/40",
    diseases: ["Glaucoma", "Diabetic Retinopathy", "Cataract", "Macular Degeneration", "Normal Eye"],
    status: "Coming Soon",
    available: false,
    details: "Retinal fundus image analysis for early detection of common eye diseases.",
    tag: "SOON",
  },
];

const features = [
  { icon: "🎯", title: "AI Prediction",     detail: "Automated classification of medical imaging data with high accuracy.",        color: "bg-blue-50   border-blue-100" },
  { icon: "📊", title: "Confidence Score",  detail: "Real-time model confidence percentage shown per prediction class.",           color: "bg-violet-50 border-violet-100" },
  { icon: "🔥", title: "Explainable AI",    detail: "Grad-CAM heatmap overlay highlights the regions driving the prediction.",    color: "bg-orange-50 border-orange-100" },
  { icon: "📄", title: "Medical Report",    detail: "One-click generation and download of a full AI analysis PDF report.",        color: "bg-emerald-50 border-emerald-100" },
  { icon: "👨‍⚕️", title: "Doctor Review",   detail: "Flagging system for medical professional review and sign-off.",              color: "bg-cyan-50   border-cyan-100" },
  { icon: "📚", title: "Patient History",   detail: "Persistent scan history linked per patient for longitudinal tracking.",      color: "bg-pink-50   border-pink-100" },
];

/* ───────────────────────── HELPERS ───────────────────────── */
function useIntersection(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.07 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return visible;
}

function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useIntersection(ref as React.RefObject<HTMLElement>);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */
export default function AnalysisPage() {
  const [selected, setSelected] = useState("MRI");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const current = categories.find((c) => c.id === selected)!;

  function handleImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("Please select a valid image file."); return; }
    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleCategory(id: string) {
    const cat = categories.find((c) => c.id === id);
    if (!cat?.available) return;
    setSelected(id);
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview("");
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (!current.available) return;
    handleImage(e.dataTransfer.files?.[0]);
  }

  function simulateAnalysis() {
    if (!image) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("⚠️ Demo only — real AI model is not connected yet. No real prediction has been made.");
    }, 2200);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50">

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl px-6 md:px-10">
        <div className="flex items-center gap-3">
          {/* Back to Dashboard */}
          <a
            href="/"
            className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <svg className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <polyline points="15,18 9,12 15,6" />
            </svg>
            Dashboard
          </a>

          <div className="h-5 w-px bg-slate-200" />

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <a href="/" className="hover:text-blue-600 transition-colors">Pages</a>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6" /></svg>
            <span className="text-slate-700 font-semibold">AI Analysis</span>
          </div>
        </div>

        {/* Right: logo + user */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-slate-600">MRI Module Active</span>
          </div>
          <a href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md">
            <span className="text-sm font-black text-white">M</span>
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 space-y-8">

        {/* ── HERO ── */}
        <FadeUp delay={0}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 p-8 md:p-10 shadow-2xl shadow-blue-400/30">
            {/* blobs */}
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
            <div className="absolute right-10 bottom-0 h-40 w-40 rounded-full bg-cyan-400/20" />
            <div className="absolute left-1/2 top-0 h-24 w-24 -translate-x-1/2 rounded-full bg-indigo-300/20" />

            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
                  <span className="text-base">🤖</span>
                  Powered by Deep Learning
                </div>
                <h1 className="text-3xl font-bold text-white md:text-4xl">AI Medical Analysis</h1>
                <p className="mt-2 text-sm text-blue-100/80 leading-relaxed">
                  Upload medical images and get instant AI-powered analysis across multiple diagnostic categories. MRI detection is live — more modules launching soon.
                </p>
              </div>
              {/* stats strip */}
              <div className="flex flex-wrap items-center gap-6">
                {[
                  { label: "Modules",     value: "05", icon: "🔬" },
                  { label: "Live Now",    value: "01", icon: "✅" },
                  { label: "Conditions",  value: "24", icon: "🩺" },
                  { label: "Technology",  value: "CNN", icon: "🧬" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-xl mb-0.5">{s.icon}</div>
                    <div className="text-2xl font-bold text-white">{s.value}</div>
                    <div className="text-[11px] text-blue-200">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </FadeUp>

        {/* ── CATEGORY SELECTOR ── */}
        <FadeUp delay={80}>
          <div className="mb-2">
            <h2 className="text-xl font-bold text-slate-900">Select Analysis Module</h2>
            <p className="mt-0.5 text-sm text-slate-500">Choose a diagnostic category to begin your analysis.</p>
          </div>
        </FadeUp>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {categories.map((cat, i) => (
            <FadeUp key={cat.id} delay={i * 60}>
              <button
                type="button"
                onClick={() => handleCategory(cat.id)}
                disabled={!cat.available}
                className={`
                  group relative w-full overflow-hidden rounded-2xl border p-5 text-left
                  transition-all duration-250
                  ${selected === cat.id
                    ? `border-transparent ring-2 ${cat.ringColor} shadow-xl ${cat.glowColor}`
                    : cat.available
                      ? "border-slate-200/60 bg-white/90 hover:border-blue-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                      : "border-slate-200/60 bg-white/70 opacity-70 cursor-not-allowed"
                  }
                `}
              >
                {/* gradient top bar */}
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${cat.gradient} ${selected === cat.id ? "opacity-100" : "opacity-0 group-hover:opacity-60"} transition-opacity duration-200`} />

                {/* background blob on selected */}
                {selected === cat.id && (
                  <div className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${cat.gradient} opacity-10`} />
                )}

                <div className="relative">
                  <div className="mb-3 flex items-start justify-between">
                    <span className="text-3xl">{cat.icon}</span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${cat.available ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      {cat.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm leading-tight">{cat.name}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">{cat.subtitle}</p>
                  <p className="mt-3 text-[11px] font-semibold text-blue-600">{cat.diseases.length} conditions</p>
                </div>
              </button>
            </FadeUp>
          ))}
        </div>

        {/* ── MAIN PANEL ── */}
        <div className="grid gap-6 lg:grid-cols-5">

          {/* Upload + detail — 3 cols */}
          <FadeUp delay={100} className="lg:col-span-3">
            <div className="h-full rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm overflow-hidden">

              {/* Module header bar */}
              <div className={`bg-gradient-to-r ${current.gradient} px-6 py-5`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{current.icon}</span>
                    <div>
                      <h2 className="text-lg font-bold text-white">{current.name}</h2>
                      <p className="text-xs text-white/70">{current.subtitle}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${current.available ? "bg-emerald-400/30 text-emerald-100 ring-1 ring-emerald-300/40" : "bg-white/15 text-white/70"}`}>
                    {current.status}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Description */}
                <p className="text-sm text-slate-600 leading-relaxed">{current.details}</p>

                {/* Disease tags */}
                <div>
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">Supported Conditions</h3>
                  <div className="flex flex-wrap gap-2">
                    {current.diseases.map((d) => (
                      <span key={d} className="rounded-xl bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Upload zone */}
                <div>
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">Upload Medical Image</h3>
                  <div
                    onClick={() => current.available && fileRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); if (current.available) setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    className={`
                      relative flex min-h-52 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200
                      ${!current.available
                        ? "cursor-not-allowed border-slate-200 bg-slate-50"
                        : dragging
                          ? "border-blue-400 bg-blue-50 scale-[1.01]"
                          : preview
                            ? "border-emerald-300 bg-emerald-50/30 cursor-pointer"
                            : "border-blue-200 bg-blue-50/40 cursor-pointer hover:border-blue-400 hover:bg-blue-50"
                      }
                    `}
                  >
                    {preview && current.available ? (
                      <div className="relative w-full">
                        <img src={preview} alt="Preview" className="mx-auto max-h-44 max-w-full rounded-xl object-contain shadow-md" />
                        <div className="mt-3 flex items-center justify-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span className="text-xs font-semibold text-emerald-700">Image loaded — ready to analyse</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className={`mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${current.available ? "bg-blue-100" : "bg-slate-100"} text-3xl`}>
                          {current.available ? "☁️" : "🔒"}
                        </div>
                        <p className="font-semibold text-slate-700 text-sm">
                          {current.available ? "Drop image here or click to upload" : "Module not yet available"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {current.available ? "PNG, JPG or JPEG supported" : "This module is coming soon"}
                        </p>
                        {current.available && (
                          <span className="mt-3 rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-600">Browse Files</span>
                        )}
                      </>
                    )}
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/jpg" className="hidden" disabled={!current.available} onChange={(e) => handleImage(e.target.files?.[0])} />
                  </div>
                </div>

                {/* File info */}
                {image && (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                    <span className="text-xl">🖼️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{image.name}</p>
                      <p className="text-xs text-slate-500">{(image.size / 1024).toFixed(1)} KB · {image.type}</p>
                    </div>
                    <button
                      onClick={() => { setImage(null); setPreview(""); }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                )}

                {/* CTA button */}
                <button
                  type="button"
                  disabled={!image || loading || !current.available}
                  onClick={simulateAnalysis}
                  className={`
                    relative w-full overflow-hidden rounded-xl py-3.5 text-sm font-bold text-white transition-all duration-200
                    ${image && !loading
                      ? `bg-gradient-to-r ${current.gradient} shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]`
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }
                  `}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                      </svg>
                      Analysing…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
                      </svg>
                      Run AI Analysis
                    </span>
                  )}
                </button>

                <p className="text-center text-[11px] text-slate-400">
                  Demo mode — real model integration pending
                </p>
              </div>
            </div>
          </FadeUp>

          {/* Features + status — 2 cols */}
          <div className="lg:col-span-2 space-y-5">

            {/* AI Features */}
            <FadeUp delay={160}>
              <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm p-6">
                <h2 className="font-bold text-slate-900 mb-1">AI Capabilities</h2>
                <p className="text-xs text-slate-500 mb-5">Planned & active features for this module.</p>

                <div className="space-y-3">
                  {features.map((f) => (
                    <div key={f.title} className={`flex items-start gap-3.5 rounded-2xl border p-3.5 ${f.color} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm`}>
                      <span className="text-xl mt-0.5 shrink-0">{f.icon}</span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">{f.title}</h3>
                        <p className="mt-0.5 text-xs leading-5 text-slate-500">{f.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Roadmap */}
            <FadeUp delay={220}>
              <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm p-6">
                <h2 className="font-bold text-slate-900 mb-1">Module Roadmap</h2>
                <p className="text-xs text-slate-500 mb-4">Development progress across all modules.</p>
                <div className="space-y-3">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex items-center gap-3">
                      <span className="text-base w-6 text-center shrink-0">{cat.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-slate-700 truncate">{cat.name}</span>
                          <span className="text-[10px] font-bold text-slate-400 shrink-0 ml-2">{cat.available ? "100%" : "0%"}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${cat.gradient} transition-all duration-1000`}
                            style={{ width: cat.available ? "100%" : "8%" }}
                          />
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${cat.available ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {cat.available ? "Live" : "Soon"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>

          </div>
        </div>

        {/* ── DISCLAIMER ── */}
        <FadeUp delay={200}>
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50/60 p-5 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl">⚠️</div>
            <div>
              <p className="text-sm font-bold text-amber-900">Medical Disclaimer</p>
              <p className="mt-1 text-xs leading-5 text-amber-800">
                MediScan AI is an academic decision-support project and does not provide confirmed diagnoses. All results must be reviewed by a qualified healthcare professional before clinical use.
              </p>
            </div>

            {/* Back to dashboard button in footer */}
            <a
              href="/"
              className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-white/70 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-white hover:shadow-sm transition-all sm:flex"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
              Back to Dashboard
            </a>
          </div>
        </FadeUp>

        {/* ── FLOATING BACK BUTTON (mobile) ── */}
        <a
          href="/"
          className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-3 text-sm font-bold text-white shadow-2xl shadow-blue-400/40 hover:scale-105 active:scale-95 transition-all duration-200 sm:hidden"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
          Dashboard
        </a>

        <FadeUp delay={250}>
          <footer className="pb-4 text-center text-xs text-slate-400">
            MediScan AI · AI Analysis Module · IDP 2 Project
          </footer>
        </FadeUp>

      </div>
    </div>
  );
}
