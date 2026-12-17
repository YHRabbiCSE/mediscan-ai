"use client";

import { useMemo, useState, useRef, useEffect } from "react";

/* ───────────────────────── TYPES ───────────────────────── */
interface Report {
  id: string;
  patient: string;
  initials: string;
  patientId: string;
  scan: string;
  date: string;
  result: string;
  doctor: string;
  priority: "High" | "Normal" | "Low";
}

/* ───────────────────────── DATA ───────────────────────── */
const demoReports: Report[] = [
  { id: "RP-1001", patient: "John Smith",      initials: "JS", patientId: "PT-1001", scan: "MRI Brain",  date: "Nov 12, 2026", result: "Pending",  doctor: "Dr. Rahman",  priority: "High"   },
  { id: "RP-1002", patient: "Sarah Johnson",   initials: "SJ", patientId: "PT-1002", scan: "CT Scan",    date: "Nov 13, 2026", result: "Pending",  doctor: "Dr. Karim",   priority: "Normal" },
  { id: "RP-1003", patient: "Michael Brown",   initials: "MB", patientId: "PT-1003", scan: "MRI Brain",  date: "Nov 14, 2026", result: "Pending",  doctor: "Dr. Rahman",  priority: "High"   },
  { id: "RP-1004", patient: "Emily Davis",     initials: "ED", patientId: "PT-1004", scan: "X-Ray",      date: "Nov 15, 2026", result: "Pending",  doctor: "Dr. Hossain", priority: "Low"    },
  { id: "RP-1005", patient: "Robert Wilson",   initials: "RW", patientId: "PT-1005", scan: "MRI Brain",  date: "Nov 16, 2026", result: "Pending",  doctor: "Dr. Karim",   priority: "Normal" },
  { id: "RP-1006", patient: "Olivia Martin",   initials: "OM", patientId: "PT-1006", scan: "CT Scan",    date: "Nov 17, 2026", result: "Pending",  doctor: "Dr. Hossain", priority: "High"   },
  { id: "RP-1007", patient: "James Taylor",    initials: "JT", patientId: "PT-1007", scan: "MRI Brain",  date: "Nov 18, 2026", result: "Pending",  doctor: "Dr. Rahman",  priority: "Normal" },
];

const avatarGradients: Record<string, string> = {
  JS: "from-blue-400 to-blue-600",
  SJ: "from-pink-400 to-rose-500",
  MB: "from-amber-400 to-orange-500",
  ED: "from-violet-400 to-purple-600",
  RW: "from-emerald-400 to-teal-500",
  OM: "from-cyan-400 to-sky-500",
  JT: "from-red-400 to-rose-600",
};

const scanConfig: Record<string, { icon: string; gradient: string; bg: string; text: string }> = {
  "MRI Brain": { icon: "🧠", gradient: "from-blue-500 to-indigo-600",   bg: "bg-blue-50",   text: "text-blue-700"   },
  "CT Scan":   { icon: "🩻", gradient: "from-violet-500 to-purple-600", bg: "bg-violet-50", text: "text-violet-700" },
  "X-Ray":     { icon: "🫁", gradient: "from-cyan-500 to-sky-600",      bg: "bg-cyan-50",   text: "text-cyan-700"   },
};

const priorityConfig: Record<string, { bg: string; text: string; dot: string }> = {
  High:   { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500"    },
  Normal: { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-500"   },
  Low:    { bg: "bg-slate-100", text: "text-slate-600",  dot: "bg-slate-400"  },
};

const monthlyActivity = [
  { month: "May", value: 35, count: 42  },
  { month: "Jun", value: 52, count: 61  },
  { month: "Jul", value: 42, count: 50  },
  { month: "Aug", value: 68, count: 80  },
  { month: "Sep", value: 55, count: 65  },
  { month: "Oct", value: 78, count: 92  },
  { month: "Nov", value: 90, count: 106 },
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
        transform: visible ? "translateY(0)" : "translateY(22px)",
        transition: `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function BarChart() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useIntersection(ref as React.RefObject<HTMLElement>);
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div ref={ref} className="flex h-48 items-end justify-around gap-2 pb-2">
      {monthlyActivity.map((item, i) => (
        <div
          key={i}
          className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        >
          {hovered === i && (
            <div className="rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-bold text-white shadow-lg whitespace-nowrap">
              {item.count} reports
            </div>
          )}
          <div
            className="w-full max-w-9 rounded-t-xl cursor-pointer transition-all duration-200"
            style={{
              height: visible ? `${item.value}%` : "0%",
              background: i === 6
                ? (hovered === i ? "linear-gradient(180deg,#7c3aed,#a78bfa)" : "linear-gradient(180deg,#8b5cf6,#c4b5fd)")
                : (hovered === i ? "linear-gradient(180deg,#1d4ed8,#3b82f6)" : "linear-gradient(180deg,#3b82f6,#93c5fd)"),
              boxShadow: hovered === i ? "0 8px 20px -4px rgba(99,102,241,0.45)" : "none",
              transition: `height 0.9s cubic-bezier(0.16,1,0.3,1) ${i * 80}ms, background 0.2s ease`,
            }}
          />
          <span className={`text-[11px] transition-colors ${hovered === i ? "text-blue-500 font-semibold" : "text-slate-400"}`}>
            {item.month}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */
export default function ReportsPage() {
  const [search, setSearch]           = useState("");
  const [selected, setSelected]       = useState<Report | null>(null);
  const [scanFilter, setScanFilter]   = useState("All");
  const [prioFilter, setPrioFilter]   = useState("All");

  const filtered = useMemo(() => demoReports.filter((r) => {
    const q  = `${r.patient} ${r.id} ${r.patientId}`.toLowerCase().includes(search.toLowerCase());
    const sc = scanFilter === "All" || r.scan === scanFilter;
    const pr = prioFilter === "All" || r.priority === prioFilter;
    return q && sc && pr;
  }), [search, scanFilter, prioFilter]);

  function downloadReport(r: Report) {
    const lines = [
      "MEDISCAN AI — DEMO MEDICAL REPORT",
      "==================================",
      `Report ID   : ${r.id}`,
      `Patient     : ${r.patient}`,
      `Patient ID  : ${r.patientId}`,
      `Scan Type   : ${r.scan}`,
      `Scan Date   : ${r.date}`,
      `Doctor      : ${r.doctor}`,
      `Priority    : ${r.priority}`,
      `Status      : ${r.result}`,
      "",
      "AI Analysis : Not connected",
      "Prediction  : Not available",
      "Confidence  : Not available",
      "",
      "This is an academic demonstration. No real AI prediction.",
      "Consult a qualified medical professional for diagnosis.",
    ].join("\n");
    const url  = URL.createObjectURL(new Blob([lines], { type: "text/plain" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `${r.id}-demo.txt` });
    link.click();
    URL.revokeObjectURL(url);
  }

  const totalReports   = demoReports.length;
  const highPriority   = demoReports.filter((r) => r.priority === "High").length;
  const scanBreakdown  = [
    { name: "MRI Brain", count: demoReports.filter((r) => r.scan === "MRI Brain").length, gradient: "from-blue-500 to-indigo-500",   bg: "bg-blue-500"   },
    { name: "CT Scan",   count: demoReports.filter((r) => r.scan === "CT Scan").length,   gradient: "from-violet-500 to-purple-500", bg: "bg-violet-500" },
    { name: "X-Ray",     count: demoReports.filter((r) => r.scan === "X-Ray").length,     gradient: "from-cyan-500 to-sky-500",      bg: "bg-cyan-500"   },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/20 to-slate-50">

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl px-6 md:px-10">
        <div className="flex items-center gap-3">
          {/* ← Dashboard button */}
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

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <a href="/" className="hover:text-blue-600 transition-colors">Pages</a>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6" /></svg>
            <span className="text-slate-700 font-semibold">Reports</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* search */}
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:flex focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50 transition-all">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reports…" className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400" />
          </div>
          <a href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md">
            <span className="text-sm font-black text-white">M</span>
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 space-y-8">

        {/* ── HERO ── */}
        <FadeUp delay={0}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 p-8 md:p-10 shadow-2xl shadow-violet-400/30">
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10" />
            <div className="absolute right-10 bottom-0 h-40 w-40 rounded-full bg-indigo-400/20" />
            <div className="absolute left-1/3 -top-8 h-28 w-28 rounded-full bg-purple-300/15" />

            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
                  <span className="text-base">📋</span>
                  Report Management System
                </div>
                <h1 className="text-3xl font-bold text-white md:text-4xl">Medical Reports</h1>
                <p className="mt-2 text-sm text-purple-100/80 leading-relaxed">
                  View, manage and download AI-generated medical report records for every patient scan and analysis.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                {[
                  { label: "Total",    value: totalReports, icon: "📄" },
                  { label: "Pending",  value: totalReports, icon: "⏳" },
                  { label: "Critical", value: highPriority, icon: "🚨" },
                  { label: "Doctors",  value: 3,            icon: "👨‍⚕️" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-xl mb-0.5">{s.icon}</div>
                    <div className="text-2xl font-bold text-white">{s.value}</div>
                    <div className="text-[11px] text-purple-200">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </FadeUp>

        {/* ── STAT CARDS ── */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Reports",    value: totalReports,    icon: "📄", from: "from-violet-500", to: "to-indigo-600",  bg: "from-violet-50 to-indigo-50/60",  text: "text-violet-700",  sub: "Demo records"           },
            { label: "Generated",        value: 0,               icon: "✅", from: "from-emerald-500",to: "to-teal-600",    bg: "from-emerald-50 to-teal-50/60",   text: "text-emerald-700", sub: "AI not connected yet"   },
            { label: "Pending",          value: totalReports,    icon: "⏳", from: "from-amber-500",  to: "to-orange-500",  bg: "from-amber-50 to-orange-50/60",   text: "text-amber-700",   sub: "Awaiting AI"            },
            { label: "High Priority",    value: highPriority,    icon: "🚨", from: "from-red-500",    to: "to-rose-600",    bg: "from-red-50 to-rose-50/60",       text: "text-red-700",     sub: "Needs attention"        },
          ].map((s, i) => (
            <FadeUp key={s.label} delay={i * 70}>
              <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.bg} border border-white/80 p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-250 cursor-default`}>
                <div className="absolute -right-3 -top-3 h-14 w-14 rounded-full bg-white/50" />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
                    <p className={`mt-1.5 text-3xl font-bold ${s.text}`}>{s.value}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{s.sub}</p>
                  </div>
                  <span className="text-2xl">{s.icon}</span>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

        {/* ── ANALYTICS ROW ── */}
        <div className="grid gap-6 xl:grid-cols-3">

          {/* Bar chart */}
          <FadeUp delay={80} className="xl:col-span-2">
            <div className="h-full rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm p-6">
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">Report Analytics</h2>
                  <p className="mt-0.5 text-xs text-slate-400">Monthly report generation activity</p>
                </div>
                <span className="rounded-xl bg-violet-50 border border-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700">7 Months</span>
              </div>
              <BarChart />
              <div className="mt-4 flex items-center gap-5 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-5 rounded-sm bg-gradient-to-r from-violet-500 to-indigo-400" />
                  Current month (Nov)
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-5 rounded-sm bg-gradient-to-r from-blue-400 to-blue-300" />
                  Previous months
                </div>
                <span className="ml-auto text-slate-300 italic">Illustrative data</span>
              </div>
            </div>
          </FadeUp>

          {/* Scan distribution */}
          <FadeUp delay={120}>
            <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm p-6">
              <h2 className="font-bold text-slate-900">Scan Distribution</h2>
              <p className="mt-0.5 text-xs text-slate-400 mb-6">Reports by scan category</p>

              <div className="space-y-5">
                {scanBreakdown.map((item) => {
                  const cfg = scanConfig[item.name];
                  return (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{cfg.icon}</span>
                          <span className="text-sm font-semibold text-slate-700">{item.name}</span>
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cfg.bg} ${cfg.text}`}>{item.count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${item.gradient} transition-all duration-700`}
                          style={{ width: `${(item.count / totalReports) * 100}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 text-right">
                        {Math.round((item.count / totalReports) * 100)}% of total
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* quick summary */}
              <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 p-4">
                <p className="text-xs font-bold text-violet-800">Summary</p>
                <p className="mt-1 text-xs leading-5 text-violet-600">
                  MRI Brain scans account for the largest share in this demo dataset — matching real-world AI analysis priorities.
                </p>
              </div>
            </div>
          </FadeUp>
        </div>

        {/* ── REPORTS TABLE ── */}
        <FadeUp delay={100}>
          <div className="overflow-hidden rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm">

            {/* Table toolbar */}
            <div className="border-b border-slate-100 px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-bold text-slate-900">All Medical Reports</h2>
                  <p className="mt-0.5 text-xs text-slate-400">Search and manage patient report records</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Mobile search */}
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:hidden focus-within:border-blue-400 focus-within:bg-white transition-all">
                    <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="w-28 bg-transparent text-sm outline-none" />
                  </div>

                  {/* Scan filter */}
                  <select
                    value={scanFilter}
                    onChange={(e) => setScanFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none cursor-pointer hover:border-blue-300 transition-colors"
                  >
                    <option value="All">All Scans</option>
                    <option value="MRI Brain">MRI Brain</option>
                    <option value="CT Scan">CT Scan</option>
                    <option value="X-Ray">X-Ray</option>
                  </select>

                  {/* Priority filter */}
                  <select
                    value={prioFilter}
                    onChange={(e) => setPrioFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none cursor-pointer hover:border-blue-300 transition-colors"
                  >
                    <option value="All">All Priority</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>

                  <span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
                    {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Report ID</th>
                    <th className="px-6 py-3.5 font-semibold">Patient</th>
                    <th className="px-6 py-3.5 font-semibold">Scan Type</th>
                    <th className="px-6 py-3.5 font-semibold">Date</th>
                    <th className="px-6 py-3.5 font-semibold">Doctor</th>
                    <th className="px-6 py-3.5 font-semibold">Priority</th>
                    <th className="px-6 py-3.5 font-semibold">Status</th>
                    <th className="px-6 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {filtered.map((r) => {
                    const scan = scanConfig[r.scan] ?? scanConfig["MRI Brain"];
                    const prio = priorityConfig[r.priority];
                    return (
                      <tr key={r.id} className="group transition-colors hover:bg-slate-50/80">
                        {/* ID */}
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs font-bold text-violet-600">{r.id}</span>
                        </td>

                        {/* Patient */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradients[r.initials] ?? "from-blue-400 to-blue-600"} text-xs font-bold text-white shadow-sm`}>
                              {r.initials}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 leading-tight">{r.patient}</p>
                              <p className="font-mono text-[11px] text-slate-400">{r.patientId}</p>
                            </div>
                          </div>
                        </td>

                        {/* Scan */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ${scan.bg} ${scan.text}`}>
                            <span className="text-sm">{scan.icon}</span>
                            {r.scan}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-xs text-slate-500 font-medium">{r.date}</td>

                        {/* Doctor */}
                        <td className="px-6 py-4 text-xs font-semibold text-slate-700">{r.doctor}</td>

                        {/* Priority */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${prio.bg} ${prio.text} ring-current/20`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${prio.dot}`} />
                            {r.priority}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            {r.result}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelected(r)}
                              className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-600 hover:text-white hover:border-violet-600 transition-all duration-200"
                            >
                              View
                            </button>
                            <button
                              onClick={() => downloadReport(r)}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all duration-200 flex items-center gap-1"
                            >
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              Save
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="text-4xl mb-3">📭</div>
                        <p className="font-semibold text-slate-600">No reports found</p>
                        <p className="mt-1 text-xs text-slate-400">Try adjusting your search or filters.</p>
                        <button
                          onClick={() => { setSearch(""); setScanFilter("All"); setPrioFilter("All"); }}
                          className="mt-3 text-xs font-semibold text-violet-600 hover:underline"
                        >
                          Clear all filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
              <span className="text-xs text-slate-400">Showing {filtered.length} of {totalReports} demo records</span>
              <a
                href="/"
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all duration-200"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
                Back to Dashboard
              </a>
            </div>
          </div>
        </FadeUp>

        {/* ── DISCLAIMER ── */}
        <FadeUp delay={150}>
          <div className="flex items-start gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50/60 p-5 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl">⚠️</div>
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-900">Medical Disclaimer</p>
              <p className="mt-1 text-xs leading-5 text-amber-800">
                All reports are academic demonstration records. No real AI analysis has been performed. Do not use for clinical decision-making. Always consult a qualified healthcare professional.
              </p>
            </div>
          </div>
        </FadeUp>

        {/* ── FOOTER ── */}
        <FadeUp delay={180}>
          <footer className="pb-4 text-center text-xs text-slate-400">
            MediScan AI · IDP 2 Project · Demo Report Management System
          </footer>
        </FadeUp>
      </div>

      {/* ── FLOATING BACK BUTTON (mobile) ── */}
      <a
        href="/"
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-2xl shadow-violet-400/40 hover:scale-105 active:scale-95 transition-all duration-200 sm:hidden"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
        Dashboard
      </a>

      {/* ── DETAIL MODAL ── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            {/* Modal header */}
            <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 px-6 py-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-lg font-bold text-white backdrop-blur-sm`}>
                    {selected.initials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-purple-200 uppercase tracking-wide">Report Details</p>
                    <h2 className="text-xl font-bold text-white mt-0.5">{selected.patient}</h2>
                    <p className="font-mono text-xs text-purple-200">{selected.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>

            {/* Priority + status pills */}
            <div className="-mt-4 flex justify-center gap-3">
              <span className={`inline-flex items-center gap-1.5 rounded-full border-2 border-white px-3 py-1 text-xs font-bold shadow-md ring-1 ${priorityConfig[selected.priority].bg} ${priorityConfig[selected.priority].text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${priorityConfig[selected.priority].dot}`} />
                {selected.priority} Priority
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-amber-50 px-3 py-1 text-xs font-bold shadow-md text-amber-700 ring-1 ring-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                {selected.result}
              </span>
            </div>

            {/* Detail body */}
            <div className="px-6 pb-6 pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Patient ID",  value: selected.patientId,  icon: "🪪" },
                  { label: "Scan Type",   value: `${scanConfig[selected.scan]?.icon ?? "🔬"} ${selected.scan}`, icon: "" },
                  { label: "Scan Date",   value: selected.date,       icon: "📅" },
                  { label: "Doctor",      value: selected.doctor,     icon: "👨‍⚕️" },
                ].map((row) => (
                  <div key={row.label} className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{row.label}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{row.icon ? `${row.icon} ` : ""}{row.value}</p>
                  </div>
                ))}
              </div>

              {/* AI summary box */}
              <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-blue-50/40 p-4">
                <p className="text-xs font-bold text-slate-700 mb-3">🤖 AI Analysis Summary</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-slate-100 p-3">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Prediction</p>
                    <p className="mt-1 text-sm font-bold text-slate-400">Not Available</p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-100 p-3">
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Confidence</p>
                    <p className="mt-1 text-sm font-bold text-slate-400">Not Available</p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-slate-500">
                  AI model not yet integrated. Prediction and confidence will appear after backend connection.
                </p>
              </div>

              {/* Disclaimer */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-xs font-bold text-amber-800">⚠️ Demo Record</p>
                <p className="mt-0.5 text-[11px] leading-5 text-amber-700">Academic demonstration only. Not a real medical diagnosis. Consult a qualified professional.</p>
              </div>

              {/* CTA row */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => downloadReport(selected)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md shadow-violet-200/50 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Download Report
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
