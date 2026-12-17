"use client";

import { useState, useEffect, useRef } from "react";

/* ------------------------------------------------------------------ DATA */

const menuItems = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    label: "Dashboard",
    href: "/",
    active: true,
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    label: "Patients",
    href: "/patients",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 9h6M9 12h6M9 15h4" />
      </svg>
    ),
    label: "Medical Scans",
    href: "/scans",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    label: "AI Analysis",
    href: "/analysis",
    badge: "AI",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
    label: "Reports",
    href: "/reports",
  },
];

const stats = [
  {
    title: "Total Patients",
    value: "1,284",
    change: "+12.5%",
    sub: "vs last month",
    bg: "from-blue-50 to-blue-100/50",
    iconBg: "bg-blue-500",
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: "Total Scans",
    value: "3,642",
    change: "+8.2%",
    sub: "vs last month",
    bg: "from-violet-50 to-violet-100/50",
    iconBg: "bg-violet-500",
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 9h6M9 12h6M9 15h4" />
      </svg>
    ),
  },
  {
    title: "AI Analyses",
    value: "2,891",
    change: "+15.3%",
    sub: "vs last month",
    bg: "from-cyan-50 to-cyan-100/50",
    iconBg: "bg-cyan-500",
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    title: "Reports Generated",
    value: "956",
    change: "+6.8%",
    sub: "vs last month",
    bg: "from-emerald-50 to-emerald-100/50",
    iconBg: "bg-emerald-500",
    icon: (
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14,2 14,8 20,8" />
      </svg>
    ),
  },
];

const chartData = [
  { month: "May", value: 45, scans: 320 },
  { month: "Jun", value: 65, scans: 465 },
  { month: "Jul", value: 52, scans: 371 },
  { month: "Aug", value: 80, scans: 571 },
  { month: "Sep", value: 60, scans: 429 },
  { month: "Oct", value: 90, scans: 643 },
  { month: "Nov", value: 72, scans: 514 },
];

const aiDistribution = [
  { label: "Brain MRI",  color: "bg-blue-500",   value: "45%" },
  { label: "Chest X-Ray", color: "bg-cyan-500",  value: "25%" },
  { label: "CT Scan",    color: "bg-violet-500",  value: "20%" },
  { label: "Other",      color: "bg-slate-300",   value: "10%" },
];

const scans = [
  { name: "James Anderson", initials: "JA", id: "PT-2026-001", type: "Brain MRI",   date: "Nov 16, 2026", status: "Completed",  avatarBg: "bg-blue-100 text-blue-700"     },
  { name: "Sarah Williams",  initials: "SW", id: "PT-2026-002", type: "Chest X-Ray", date: "Nov 16, 2026", status: "Processing", avatarBg: "bg-violet-100 text-violet-700" },
  { name: "Robert Miller",   initials: "RM", id: "PT-2026-003", type: "Brain MRI",   date: "Nov 15, 2026", status: "Completed",  avatarBg: "bg-emerald-100 text-emerald-700"},
  { name: "Emily Davis",     initials: "ED", id: "PT-2026-004", type: "CT Scan",     date: "Nov 15, 2026", status: "Pending",    avatarBg: "bg-orange-100 text-orange-700"  },
  { name: "Michael Chen",    initials: "MC", id: "PT-2026-005", type: "Chest X-Ray", date: "Nov 14, 2026", status: "Completed",  avatarBg: "bg-pink-100 text-pink-700"      },
];

const statusStyles: Record<string, string> = {
  Completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Processing: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  Pending:    "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
};
const statusDot: Record<string, string> = {
  Completed: "bg-emerald-500",
  Processing: "bg-blue-500",
  Pending:    "bg-amber-500",
};

const notifications = [
  { icon: "🔬", text: "Brain MRI analysis completed",    time: "2m ago",  unread: true  },
  { icon: "👤", text: "New patient PT-2026-005 added",   time: "15m ago", unread: true  },
  { icon: "⚠️", text: "Anomaly detected in CT Scan",    time: "1h ago",  unread: true  },
];

const quickActions = [
  { label: "New Scan",       icon: "🔬", color: "bg-blue-50   hover:bg-blue-100   text-blue-700"   },
  { label: "Add Patient",    icon: "👤", color: "bg-violet-50 hover:bg-violet-100 text-violet-700" },
  { label: "AI Analysis",    icon: "🧠", color: "bg-cyan-50   hover:bg-cyan-100   text-cyan-700"   },
  { label: "Export Report",  icon: "📄", color: "bg-emerald-50 hover:bg-emerald-100 text-emerald-700" },
];

/* ------------------------------------------------------------------ HELPERS */

function useIntersection(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return visible;
}

function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useIntersection(ref as React.RefObject<HTMLElement>);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(28px)",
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
    <div ref={ref} className="mt-6 flex h-52 items-end justify-around gap-2 border-b border-slate-100 pb-2">
      {chartData.map((item, i) => (
        <div
          key={i}
          className="flex h-full flex-1 flex-col items-center justify-end gap-2 group"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        >
          {hovered === i && (
            <div className="mb-1 rounded-lg bg-slate-900 px-2 py-1 text-xs font-semibold text-white shadow-lg whitespace-nowrap">
              {item.scans} scans
            </div>
          )}
          <div
            className="w-full max-w-9 rounded-t-xl cursor-pointer transition-all duration-200"
            style={{
              height: visible ? `${item.value}%` : "0%",
              background: hovered === i
                ? "linear-gradient(180deg,#1d4ed8,#3b82f6)"
                : "linear-gradient(180deg,#3b82f6,#60a5fa)",
              boxShadow: hovered === i ? "0 8px 20px -4px rgba(59,130,246,0.5)" : "none",
              transition: `height 0.9s cubic-bezier(0.16,1,0.3,1) ${i * 80}ms, background 0.2s ease`,
            }}
          />
          <span className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors">{item.month}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useIntersection(ref as React.RefObject<HTMLElement>);
  const segments = [
    { pct: 45, color: "#3b82f6" },
    { pct: 25, color: "#06b6d4" },
    { pct: 20, color: "#8b5cf6" },
    { pct: 10, color: "#e2e8f0" },
  ];
  let cum = 0;
  const r = 70; const cx = 90; const cy = 90; const sw = 22;

  function polar(pct: number) {
    const a = (pct / 100) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  }
  function arc(s: number, e: number) {
    const st = polar(s); const en = polar(e);
    return `M ${st.x} ${st.y} A ${r} ${r} 0 ${e - s > 50 ? 1 : 0} 1 ${en.x} ${en.y}`;
  }

  return (
    <div className="mx-auto mt-6 w-44 h-44 relative">
      <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
        {segments.map((seg, i) => {
          const start = cum; const end = cum + seg.pct; cum = end;
          return (
            <path key={i} d={arc(start, end - 0.5)} fill="none" stroke={seg.color} strokeWidth={sw} strokeLinecap="round"
              style={{ opacity: visible ? 1 : 0, transition: `opacity 0.4s ease ${i * 150 + 300}ms` }} />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">100%</span>
        <span className="text-xs text-slate-400 mt-0.5">Sample data</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ PAGE */

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed top-0 left-0 z-30 flex h-screen w-64 flex-col border-r border-slate-200/60 bg-white/90 backdrop-blur-xl transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:z-auto shadow-2xl shadow-slate-900/5`}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-200 animate-float">
            <span className="text-lg font-black text-white">M</span>
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-slate-900 tracking-tight">MediScan AI</h1>
            <p className="text-[11px] text-slate-400 font-medium">Medical Intelligence</p>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Main Menu</p>
            <nav className="space-y-1">
              {menuItems.map((item, i) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 group ${item.active ? "nav-active text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className={`transition-transform duration-200 group-hover:scale-110 ${item.active ? "text-white" : "text-slate-400 group-hover:text-blue-500"}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`ml-auto rounded-md px-2 py-0.5 text-[10px] font-bold ${item.active ? "bg-white/20 text-white" : "bg-blue-50 text-blue-600"}`}>
                      {item.badge}
                    </span>
                  )}
                  {item.active && <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-white/60" />}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Preferences</p>
            <nav className="space-y-1">
              <a href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 group">
                <svg className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.07 4.93l-1.41 1.41M12 2v2M4.93 4.93l1.41 1.41M2 12h2M4.93 19.07l1.41-1.41M12 20v2M19.07 19.07l-1.41-1.41M20 12h2" />
                </svg>
                Settings
              </a>
              <a href="/help" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 group">
                <svg className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
                Help &amp; Support
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom card */}
        <div className="p-3 border-t border-slate-100">
          <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 p-4 text-white shadow-lg shadow-blue-200/50">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-base">✦</div>
            <p className="text-xs font-bold">MediScan AI Pro</p>
            <p className="mt-0.5 text-[11px] leading-4 text-white/70">Intelligent imaging &amp; decision support.</p>
            <p className="mt-2.5 text-[10px] font-bold text-white/60 uppercase tracking-wider">IDP 2 Project</p>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">

        {/* NAVBAR */}
        <header className="sticky top-0 z-10 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl px-5 md:px-7">

          {/* Left */}
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <span>Pages</span>
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6" /></svg>
                <span className="text-blue-600">Dashboard</span>
              </div>
              <h2 className="mt-0.5 text-[15px] font-bold text-slate-900 truncate">Dashboard Overview</h2>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 sm:flex hover:border-blue-300 hover:bg-white transition-all focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">
              <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input placeholder="Search..." className="w-28 bg-transparent text-sm outline-none placeholder:text-slate-400 md:w-40" />
              <span className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 md:block">Cmd K</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-all hover:scale-105"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className="notif-badge absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 w-72 rounded-2xl border border-slate-200 bg-white shadow-2xl z-50 animate-scale-in overflow-hidden">
                  <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">Notifications</span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600">3 new</span>
                  </div>
                  {notifications.map((n, i) => (
                    <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer bg-blue-50/40">
                      <span className="text-base mt-0.5">{n.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-800 leading-5">{n.text}</p>
                        <p className="text-[11px] text-slate-400">{n.time}</p>
                      </div>
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                    </div>
                  ))}
                  <div className="border-t border-slate-100 px-4 py-2.5 text-center">
                    <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">View all notifications</button>
                  </div>
                </div>
              )}
            </div>

            {/* User */}
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 hover:border-blue-200 transition-all cursor-pointer">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-bold text-white shadow-sm">AD</div>
              <div className="hidden sm:block">
                <p className="text-[13px] font-semibold text-slate-900 leading-tight">Admin User</p>
                <p className="text-[11px] text-slate-400 leading-tight">Administrator</p>
              </div>
              <svg className="hidden sm:block w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="6,9 12,15 18,9" /></svg>
            </div>
          </div>
        </header>

        {/* SCROLLABLE CONTENT */}
        <main className="main-scroll flex-1 overflow-y-auto">
          <div className="space-y-7 p-5 md:p-8 pb-12">

            {/* Welcome */}
            <AnimatedSection delay={0}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back, Admin 👋</h2>
                  <p className="mt-1 text-sm text-slate-500">Here is what is happening with your medical analysis system.</p>
                </div>
                <button className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200/60 transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]">
                  <span className="relative z-10 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    New Analysis
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
              </div>
            </AnimatedSection>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat, i) => (
                <AnimatedSection key={stat.title} delay={i * 80}>
                  <div className={`stat-card relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.bg} border border-white/80 p-5 shadow-sm`}>
                    <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/40" />
                    <div className="absolute -right-1 -top-1 h-10 w-10 rounded-full bg-white/20" />
                    <div className="relative flex items-start justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{stat.title}</p>
                        <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</h3>
                      </div>
                      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${stat.iconBg} shadow-lg`}>
                        {stat.icon}
                      </div>
                    </div>
                    <div className="relative mt-3 flex items-center gap-2">
                      <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-200/50">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><polyline points="23,6 13.5,15.5 8.5,10.5 1,18" /><polyline points="17,6 23,6 23,12" /></svg>
                        {stat.change}
                      </span>
                      <span className="text-xs text-slate-400">{stat.sub}</span>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <AnimatedSection delay={100} className="xl:col-span-2">
                <div className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">Scan Analytics</h3>
                      <p className="mt-0.5 text-xs text-slate-400">Monthly medical scan overview</p>
                    </div>
                    <select className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none cursor-pointer hover:border-blue-300 transition-colors">
                      <option>Last 7 months</option>
                      <option>Last 30 days</option>
                      <option>Last year</option>
                    </select>
                  </div>
                  <BarChart />
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="h-2.5 w-5 rounded-sm bg-gradient-to-r from-blue-500 to-blue-400" />
                      Total Scans
                    </div>
                    <div className="text-xs text-slate-400">Peak: <span className="font-semibold text-slate-700">Oct (643)</span></div>
                  </div>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={200}>
                <div className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
                  <h3 className="font-bold text-slate-900">AI Analysis Overview</h3>
                  <p className="mt-0.5 text-xs text-slate-400">Sample analysis distribution</p>
                  <DonutChart />
                  <div className="mt-5 space-y-2.5">
                    {aiDistribution.map((item) => (
                      <div key={item.label} className="group flex items-center gap-3">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
                        <span className="flex-1 text-xs text-slate-500 group-hover:text-slate-700 transition-colors">{item.label}</span>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                            <div className={`h-full rounded-full ${item.color} transition-all duration-700`} style={{ width: item.value }} />
                          </div>
                          <span className="w-8 text-right text-xs font-semibold text-slate-700">{item.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </AnimatedSection>
            </div>

            {/* Recent Scans */}
            <AnimatedSection delay={150}>
              <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-900">Recent Medical Scans</h3>
                    <p className="mt-0.5 text-xs text-slate-400">Latest patient scan activities</p>
                  </div>
                  <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all">
                    View All
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6" /></svg>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-6 py-3.5 font-semibold">Patient</th>
                        <th className="px-6 py-3.5 font-semibold">Patient ID</th>
                        <th className="px-6 py-3.5 font-semibold">Scan Type</th>
                        <th className="px-6 py-3.5 font-semibold">Date</th>
                        <th className="px-6 py-3.5 font-semibold">Status</th>
                        <th className="px-6 py-3.5 font-semibold"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/80">
                      {scans.map((scan) => (
                        <tr key={scan.id} className="table-row-hover group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${scan.avatarBg}`}>{scan.initials}</div>
                              <span className="font-semibold text-slate-800">{scan.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs font-medium text-blue-600">{scan.id}</td>
                          <td className="px-6 py-4 text-slate-600">{scan.type}</td>
                          <td className="px-6 py-4 text-slate-500">{scan.date}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[scan.status]}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${statusDot[scan.status]}`} />
                              {scan.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button className="invisible group-hover:visible rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all">
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-slate-100 px-6 py-3 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Showing 5 of 1,284 patients</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((p) => (
                      <button key={p} className={`h-7 w-7 rounded-lg text-xs font-semibold transition-all ${p === 1 ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-100"}`}>{p}</button>
                    ))}
                    <span className="px-1 text-slate-400 text-xs">...</span>
                    <button className="h-7 w-7 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-all">12</button>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Quick Actions + Info */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <AnimatedSection delay={200}>
                <div className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {quickActions.map((action) => (
                      <button key={action.label} className={`flex flex-col items-center gap-2 rounded-xl p-4 text-xs font-semibold transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] ${action.color}`}>
                        <span className="text-2xl">{action.icon}</span>
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={250}>
                <div className="flex h-full flex-col gap-4">
                  <div className="flex items-start gap-4 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/60 p-5 shadow-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl">⚠️</div>
                    <div>
                      <p className="text-sm font-bold text-amber-900">Medical Disclaimer</p>
                      <p className="mt-1 text-xs leading-5 text-amber-800">MediScan AI is a decision-support tool. It does not replace professional medical diagnosis. Always consult a qualified healthcare provider.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 to-indigo-50/60 p-5 shadow-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl">🔒</div>
                    <div>
                      <p className="text-sm font-bold text-blue-900">HIPAA Compliant</p>
                      <p className="mt-1 text-xs leading-5 text-blue-800">All patient data is encrypted and handled in accordance with HIPAA regulations and medical data privacy standards.</p>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            </div>

            {/* Footer */}
            <AnimatedSection delay={300}>
              <footer className="text-center text-xs text-slate-400 pt-2">
                &copy; 2026 MediScan AI &middot; IDP 2 Project &middot; Built with Next.js &amp; Tailwind CSS
              </footer>
            </AnimatedSection>

          </div>
        </main>
      </div>
    </div>
  );
}
