"use client";

import { useState, useRef, useEffect } from "react";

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
    <div ref={ref} className={className} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(22px)", transition: `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms` }}>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${checked ? "bg-blue-600" : "bg-slate-200"}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

/* ───────────────────────── TYPES ───────────────────────── */
interface SettingsState {
  // Profile
  name: string; email: string; role: string; hospital: string; phone: string;
  // Notifications
  emailNotif: boolean; pushNotif: boolean; smsNotif: boolean; reportReady: boolean; newPatient: boolean; aiAlert: boolean; weeklyDigest: boolean;
  // Appearance
  theme: "light" | "dark" | "system"; language: string; fontSize: string; compactMode: boolean; sidebarCollapsed: boolean;
  // Privacy & Security
  twoFA: boolean; sessionTimeout: string; dataExport: boolean; activityLog: boolean;
  // AI
  autoAnalysis: boolean; confidenceThreshold: string; heatmapOverlay: boolean; reportAutoGen: boolean;
  // System
  timezone: string; dateFormat: string; autoBackup: boolean; backupFreq: string;
}

/* ───────────────��───────── PAGE ───────────────────────── */
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<SettingsState>({
    name: "Admin User", email: "admin@mediscan.ai", role: "Administrator", hospital: "MediScan General Hospital", phone: "+1 202-555-0100",
    emailNotif: true, pushNotif: true, smsNotif: false, reportReady: true, newPatient: true, aiAlert: true, weeklyDigest: false,
    theme: "light", language: "English", fontSize: "Medium", compactMode: false, sidebarCollapsed: false,
    twoFA: true, sessionTimeout: "30 minutes", dataExport: true, activityLog: true,
    autoAnalysis: true, confidenceThreshold: "80%", heatmapOverlay: true, reportAutoGen: false,
    timezone: "UTC+6 (Dhaka)", dateFormat: "MMM DD, YYYY", autoBackup: true, backupFreq: "Daily",
  });

  function set<K extends keyof SettingsState>(key: K, val: SettingsState[K]) {
    setSettings((s) => ({ ...s, [key]: val }));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const tabs = [
    { id: "profile",       label: "Profile",        icon: "👤", gradient: "from-blue-500 to-blue-600"     },
    { id: "notifications", label: "Notifications",  icon: "🔔", gradient: "from-violet-500 to-purple-600" },
    { id: "appearance",    label: "Appearance",     icon: "🎨", gradient: "from-pink-500 to-rose-500"     },
    { id: "security",      label: "Security",       icon: "🔒", gradient: "from-emerald-500 to-teal-600"  },
    { id: "ai",            label: "AI Settings",    icon: "🤖", gradient: "from-cyan-500 to-blue-500"     },
    { id: "system",        label: "System",         icon: "⚙️", gradient: "from-amber-500 to-orange-500"  },
  ];

  /* ── section helpers ── */
  function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
    return (
      <div className="flex items-center justify-between gap-4 py-4 border-b border-slate-100 last:border-0">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className="shrink-0">{children}</div>
      </div>
    );
  }

  function SectionCard({ title, icon, children, gradient }: { title: string; icon: string; children: React.ReactNode; gradient: string }) {
    return (
      <div className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm overflow-hidden">
        <div className={`flex items-center gap-3 bg-gradient-to-r ${gradient} px-5 py-4`}>
          <span className="text-xl">{icon}</span>
          <h3 className="font-bold text-white text-sm">{title}</h3>
        </div>
        <div className="px-5">{children}</div>
      </div>
    );
  }

  const inputCls = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all";
  const selectCls = "rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all cursor-pointer";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50">

      {/* NAVBAR */}
      <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl px-6 md:px-10">
        <div className="flex items-center gap-3">
          <a href="/" className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200">
            <svg className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
            Dashboard
          </a>
          <div className="h-5 w-px bg-slate-200" />
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <a href="/" className="hover:text-blue-600 transition-colors">Pages</a>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6"/></svg>
            <span className="text-slate-700 font-semibold">Settings</span>
          </div>
        </div>
        <a href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md">
          <span className="text-sm font-black text-white">M</span>
        </a>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 space-y-7">

        {/* HERO */}
        <FadeUp delay={0}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-800 via-slate-700 to-slate-900 p-8 md:p-10 shadow-2xl shadow-slate-800/30">
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/5" />
            <div className="absolute right-10 bottom-0 h-40 w-40 rounded-full bg-blue-500/10" />
            <div className="absolute left-1/3 -top-8 h-28 w-28 rounded-full bg-violet-400/10" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur-sm">
                  <span>⚙️</span> System Configuration
                </div>
                <h1 className="text-3xl font-bold text-white md:text-4xl">Settings</h1>
                <p className="mt-2 text-sm text-slate-300/80">Manage your account, preferences, security, and AI configuration.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-xl text-2xl font-black text-white">AD</div>
                <div>
                  <p className="font-bold text-white">{settings.name}</p>
                  <p className="text-xs text-slate-400">{settings.role}</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* TAB NAV */}
        <FadeUp delay={60}>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${
                  activeTab === tab.id
                    ? `bg-gradient-to-r ${tab.gradient} text-white shadow-lg`
                    : "border border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:text-blue-600"
                }`}
              >
                <span className="text-sm">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </FadeUp>

        {/* ══════════ PROFILE ══════════ */}
        {activeTab === "profile" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Personal Information" icon="👤" gradient="from-blue-500 to-blue-600">
                <div className="grid gap-4 py-5 sm:grid-cols-2">
                  {[
                    { label: "Full Name",      key: "name",     type: "text",  placeholder: "Your full name"       },
                    { label: "Email Address",  key: "email",    type: "email", placeholder: "your@email.com"       },
                    { label: "Role",           key: "role",     type: "text",  placeholder: "Your role"            },
                    { label: "Phone Number",   key: "phone",    type: "tel",   placeholder: "+1 000-000-0000"      },
                    { label: "Hospital / Org", key: "hospital", type: "text",  placeholder: "Your organization", span: true },
                  ].map((f) => (
                    <div key={f.key} className={f.span ? "sm:col-span-2" : ""}>
                      <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">{f.label}</label>
                      <input
                        type={f.type}
                        value={(settings as Record<string, string>)[f.key]}
                        onChange={(e) => set(f.key as keyof SettingsState, e.target.value as never)}
                        className={inputCls}
                        placeholder={f.placeholder}
                      />
                    </div>
                  ))}
                </div>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Profile Photo" icon="🖼️" gradient="from-indigo-500 to-blue-600">
                <div className="flex items-center gap-5 py-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-2xl font-black text-white shadow-lg">AD</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Upload a new photo</p>
                    <p className="text-xs text-slate-400 mt-0.5">PNG or JPG, max 2 MB. Recommended 400×400px.</p>
                    <div className="mt-3 flex gap-2">
                      <button className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">Upload Photo</button>
                      <button className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Remove</button>
                    </div>
                  </div>
                </div>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={120}>
              <SectionCard title="Change Password" icon="🔑" gradient="from-violet-500 to-purple-600">
                <div className="grid gap-4 py-5 sm:grid-cols-3">
                  {["Current Password", "New Password", "Confirm Password"].map((label) => (
                    <div key={label}>
                      <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">{label}</label>
                      <input type="password" placeholder="••••••••" className={inputCls} />
                    </div>
                  ))}
                </div>
                <div className="pb-5">
                  <button className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:shadow-lg hover:scale-[1.01] transition-all">
                    Update Password
                  </button>
                </div>
              </SectionCard>
            </FadeUp>
          </div>
        )}

        {/* ══════════ NOTIFICATIONS ══════════ */}
        {activeTab === "notifications" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Notification Channels" icon="📡" gradient="from-violet-500 to-purple-600">
                <Row label="Email Notifications" sub="Receive alerts and reports by email">
                  <Toggle checked={settings.emailNotif} onChange={() => set("emailNotif", !settings.emailNotif)} />
                </Row>
                <Row label="Push Notifications" sub="Browser and app push alerts">
                  <Toggle checked={settings.pushNotif} onChange={() => set("pushNotif", !settings.pushNotif)} />
                </Row>
                <Row label="SMS Notifications" sub="Text message alerts for critical events">
                  <Toggle checked={settings.smsNotif} onChange={() => set("smsNotif", !settings.smsNotif)} />
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Alert Preferences" icon="🔔" gradient="from-pink-500 to-rose-500">
                {[
                  { key: "reportReady",  label: "Report Ready",    sub: "Notify when an AI analysis report is generated"       },
                  { key: "newPatient",   label: "New Patient",     sub: "Alert when a new patient is registered"               },
                  { key: "aiAlert",      label: "AI Anomaly Alert", sub: "Critical flag when AI detects a high-risk finding"   },
                  { key: "weeklyDigest", label: "Weekly Digest",   sub: "Summary email every Monday with weekly stats"         },
                ].map((item) => (
                  <Row key={item.key} label={item.label} sub={item.sub}>
                    <Toggle checked={(settings as Record<string, boolean>)[item.key]} onChange={() => set(item.key as keyof SettingsState, !(settings as Record<string, boolean>)[item.key] as never)} />
                  </Row>
                ))}
              </SectionCard>
            </FadeUp>

            <FadeUp delay={120}>
              <div className="rounded-2xl border border-blue-200/60 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
                <p className="text-sm font-bold text-blue-800">📧 Notification email</p>
                <p className="text-xs text-blue-600 mt-1">Notifications are sent to: <strong>{settings.email}</strong></p>
                <p className="text-xs text-blue-500 mt-0.5">Change this in the Profile tab.</p>
              </div>
            </FadeUp>
          </div>
        )}

        {/* ══════════ APPEARANCE ══════════ */}
        {activeTab === "appearance" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Theme" icon="🌗" gradient="from-pink-500 to-rose-500">
                <div className="grid grid-cols-3 gap-3 py-5">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => set("theme", t)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-xs font-semibold capitalize transition-all duration-200 ${
                        settings.theme === t ? "border-pink-500 bg-pink-50 text-pink-700" : "border-slate-200 bg-white text-slate-500 hover:border-pink-200"
                      }`}
                    >
                      <span className="text-2xl">{t === "light" ? "☀️" : t === "dark" ? "🌙" : "💻"}</span>
                      {t}
                      {settings.theme === t && <span className="text-[10px] font-bold text-pink-500">Active</span>}
                    </button>
                  ))}
                </div>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Display Preferences" icon="🖥️" gradient="from-orange-500 to-amber-500">
                <Row label="Language">
                  <select value={settings.language} onChange={(e) => set("language", e.target.value)} className={selectCls}>
                    {["English", "Bangla", "Arabic", "French", "Spanish"].map((l) => <option key={l}>{l}</option>)}
                  </select>
                </Row>
                <Row label="Font Size">
                  <select value={settings.fontSize} onChange={(e) => set("fontSize", e.target.value)} className={selectCls}>
                    {["Small", "Medium", "Large"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Row>
                <Row label="Compact Mode" sub="Reduce padding for a denser layout">
                  <Toggle checked={settings.compactMode} onChange={() => set("compactMode", !settings.compactMode)} />
                </Row>
                <Row label="Collapse Sidebar by Default" sub="Start with the sidebar minimised">
                  <Toggle checked={settings.sidebarCollapsed} onChange={() => set("sidebarCollapsed", !settings.sidebarCollapsed)} />
                </Row>
              </SectionCard>
            </FadeUp>
          </div>
        )}

        {/* ══════════ SECURITY ══════════ */}
        {activeTab === "security" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Authentication" icon="🛡️" gradient="from-emerald-500 to-teal-600">
                <Row label="Two-Factor Authentication" sub="Require OTP in addition to password on every login">
                  <Toggle checked={settings.twoFA} onChange={() => set("twoFA", !settings.twoFA)} />
                </Row>
                <Row label="Session Timeout">
                  <select value={settings.sessionTimeout} onChange={(e) => set("sessionTimeout", e.target.value)} className={selectCls}>
                    {["15 minutes", "30 minutes", "1 hour", "4 hours", "Never"].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </Row>
                <Row label="Activity Log" sub="Keep a record of all login events and actions">
                  <Toggle checked={settings.activityLog} onChange={() => set("activityLog", !settings.activityLog)} />
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Data & Privacy" icon="🔐" gradient="from-teal-500 to-emerald-600">
                <Row label="Allow Data Export" sub="Permit administrators to export patient data as CSV / PDF">
                  <Toggle checked={settings.dataExport} onChange={() => set("dataExport", !settings.dataExport)} />
                </Row>
                <Row label="Recent Sessions" sub="View all active login sessions">
                  <button className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">View Sessions</button>
                </Row>
                <Row label="Revoke All Sessions" sub="Sign out from every device immediately">
                  <button className="rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors">Revoke All</button>
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={120}>
              <div className={`flex items-start gap-4 rounded-2xl border p-5 ${settings.twoFA ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
                <span className="text-2xl">{settings.twoFA ? "✅" : "⚠️"}</span>
                <div>
                  <p className={`text-sm font-bold ${settings.twoFA ? "text-emerald-800" : "text-amber-800"}`}>
                    {settings.twoFA ? "Your account is well protected" : "2FA is disabled — your account is at risk"}
                  </p>
                  <p className={`text-xs mt-1 ${settings.twoFA ? "text-emerald-600" : "text-amber-700"}`}>
                    {settings.twoFA ? "Two-factor authentication is active. Last login from this device was verified." : "Enable two-factor authentication above to add an extra layer of security."}
                  </p>
                </div>
              </div>
            </FadeUp>
          </div>
        )}

        {/* ══════════ AI SETTINGS ══════════ */}
        {activeTab === "ai" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Analysis Behaviour" icon="🧠" gradient="from-cyan-500 to-blue-500">
                <Row label="Auto-run Analysis on Upload" sub="Start AI analysis immediately after a scan is uploaded">
                  <Toggle checked={settings.autoAnalysis} onChange={() => set("autoAnalysis", !settings.autoAnalysis)} />
                </Row>
                <Row label="Heatmap Overlay" sub="Show Grad-CAM heatmap on result images by default">
                  <Toggle checked={settings.heatmapOverlay} onChange={() => set("heatmapOverlay", !settings.heatmapOverlay)} />
                </Row>
                <Row label="Auto-generate Report" sub="Create a PDF report automatically after each analysis">
                  <Toggle checked={settings.reportAutoGen} onChange={() => set("reportAutoGen", !settings.reportAutoGen)} />
                </Row>
                <Row label="Confidence Threshold">
                  <select value={settings.confidenceThreshold} onChange={(e) => set("confidenceThreshold", e.target.value)} className={selectCls}>
                    {["60%", "70%", "75%", "80%", "85%", "90%", "95%"].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Model Information" icon="🔬" gradient="from-blue-500 to-indigo-600">
                <div className="grid gap-3 py-5 sm:grid-cols-2">
                  {[
                    { label: "Active Model",      value: "MRI Brain CNN v1.0" },
                    { label: "Framework",         value: "TensorFlow / Keras"  },
                    { label: "Input Resolution",  value: "224 × 224 px"        },
                    { label: "Output Classes",    value: "4 (Glioma, Meningioma, Pituitary, None)" },
                    { label: "Last Updated",      value: "November 2026"       },
                    { label: "Status",            value: "Demo — not connected" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{item.label}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">{item.value}</p>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </FadeUp>
          </div>
        )}

        {/* ══════════ SYSTEM ══════════ */}
        {activeTab === "system" && (
          <div className="space-y-5">
            <FadeUp delay={0}>
              <SectionCard title="Regional" icon="🌍" gradient="from-amber-500 to-orange-500">
                <Row label="Timezone">
                  <select value={settings.timezone} onChange={(e) => set("timezone", e.target.value)} className={selectCls}>
                    {["UTC+6 (Dhaka)", "UTC+0 (London)", "UTC-5 (New York)", "UTC+5:30 (Mumbai)", "UTC+8 (Singapore)"].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </Row>
                <Row label="Date Format">
                  <select value={settings.dateFormat} onChange={(e) => set("dateFormat", e.target.value)} className={selectCls}>
                    {["MMM DD, YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={80}>
              <SectionCard title="Backup & Data" icon="💾" gradient="from-orange-500 to-amber-500">
                <Row label="Automatic Backup" sub="Automatically backup all data on a schedule">
                  <Toggle checked={settings.autoBackup} onChange={() => set("autoBackup", !settings.autoBackup)} />
                </Row>
                <Row label="Backup Frequency">
                  <select value={settings.backupFreq} onChange={(e) => set("backupFreq", e.target.value)} className={selectCls}>
                    {["Hourly", "Daily", "Weekly", "Monthly"].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </Row>
                <Row label="Manual Backup Now" sub="Trigger an immediate backup">
                  <button className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:shadow-md transition-all">Backup Now</button>
                </Row>
                <Row label="Export All Data" sub="Download a full data export as ZIP">
                  <button className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Export
                  </button>
                </Row>
              </SectionCard>
            </FadeUp>

            <FadeUp delay={120}>
              <SectionCard title="Danger Zone" icon="⚠️" gradient="from-red-500 to-rose-600">
                <Row label="Reset All Settings" sub="Restore every setting to its factory default">
                  <button className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors">Reset</button>
                </Row>
                <Row label="Delete Account" sub="Permanently delete this account and all associated data">
                  <button className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors">Delete Account</button>
                </Row>
              </SectionCard>
            </FadeUp>
          </div>
        )}

        {/* SAVE BAR */}
        <FadeUp delay={200}>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm px-6 py-4 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-slate-800">Save your changes</p>
              <p className="text-xs text-slate-400 mt-0.5">Changes are saved to your session only (demo).</p>
            </div>
            <div className="flex items-center gap-3">
              {saved && (
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="20,6 9,17 4,12"/></svg>
                  Saved!
                </span>
              )}
              <button
                onClick={handleSave}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17,21 17,13 7,13 7,21"/><polyline points="7,3 7,8 15,8"/></svg>
                Save Settings
              </button>
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={220}>
          <footer className="pb-4 text-center text-xs text-slate-400">
            MediScan AI · IDP 2 Project · Settings Panel
          </footer>
        </FadeUp>
      </div>

      {/* Floating back (mobile) */}
      <a href="/" className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-slate-700 to-slate-900 px-5 py-3 text-sm font-bold text-white shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 sm:hidden">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
        Dashboard
      </a>
    </div>
  );
}
