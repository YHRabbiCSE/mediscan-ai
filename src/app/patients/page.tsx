"use client";

import { useState, useRef, useEffect } from "react";
import API_BASE_URL from "@/lib/api";

/* ───────────────────────── TYPES ───────────────────────── */
type Status = "Active" | "Inactive" | "Critical";
type Gender = "Male" | "Female" | "Other";

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: Gender;
  contact: string;
  status: Status;
  condition: string;
  lastVisit: string;
  avatar: string;
}

/* Patient records are loaded from the FastAPI backend. */
const avatarColors: Record<string, string> = {
  JS: "from-blue-400 to-blue-600",
  SJ: "from-pink-400 to-rose-500",
  MB: "from-amber-400 to-orange-500",
  ED: "from-violet-400 to-purple-600",
  RW: "from-emerald-400 to-teal-600",
  LM: "from-cyan-400 to-sky-500",
  JA: "from-red-400 to-rose-600",
  PT: "from-fuchsia-400 to-pink-600",
};

const conditionIcons: Record<string, string> = {
  "Brain MRI":   "🧠",
  "Chest X-Ray": "🫁",
  "CT Scan":     "🔬",
  "Ultrasound":  "🩻",
};

const statusConfig: Record<Status, { dot: string; badge: string; label: string }> = {
  Active:   { dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",   label: "Active"   },
  Inactive: { dot: "bg-slate-400",   badge: "bg-slate-100  text-slate-600  ring-slate-200",      label: "Inactive" },
  Critical: { dot: "bg-red-500 animate-pulse", badge: "bg-red-50 text-red-700 ring-red-200",    label: "Critical" },
};

/* ───────────────────────── HELPERS ───────────────────────── */
function useIntersection(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.08 }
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
        transition: `opacity 0.6s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ───────────────────────── PAGE ───────────────────────── */
export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | Status>("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Patient | null>(null);

  // Convert the backend Patient response into the fields used by this page.
  function formatPatient(p: any): Patient {
    const name = String(p.name ?? "Unknown Patient");
    const avatar = name
      .split(" ")
      .filter(Boolean)
      .map((word: string) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return {
      id: Number(p.id),
      name,
      age: Number(p.age),
      gender: p.gender as Gender,
      contact: String(p.phone ?? ""),
      status: "Active",
      condition: "Brain MRI",
      lastVisit: "Not available",
      avatar: avatar || "P",
    };
  }

  // Load patients from PostgreSQL through the FastAPI backend.
  useEffect(() => {
    async function fetchPatients() {
      try {
        setLoading(true);
        setApiError("");
        const response = await fetch(`${API_BASE_URL}/patients`);
        if (!response.ok) {
          throw new Error(`Could not load patients (HTTP ${response.status})`);
        }
        const data = await response.json();
        setPatients(data.map((patient: any) => formatPatient(patient)));
      } catch (error) {
        console.error("Patient loading error:", error);
        setApiError("Could not connect to the backend. Make sure FastAPI is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchPatients();
  }, []);

  /* form state */
  const [form, setForm] = useState({ name: "", age: "", gender: "Male" as Gender, contact: "", condition: "Brain MRI", status: "Active" as Status });

  const filtered = patients.filter((p) => {
    const matchSearch = `${p.name} ${p.id} ${p.condition}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  function openAddForm() {
    setEditingPatient(null);
    setForm({ name: "", age: "", gender: "Male", contact: "", condition: "Brain MRI", status: "Active" });
    setApiError("");
    setShowForm(true);
  }

  function openEditForm(patient: Patient) {
    setEditingPatient(patient);
    setForm({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      contact: patient.contact,
      condition: patient.condition,
      status: patient.status,
    });
    setApiError("");
    setSelected(null);
    setShowForm(true);
  }

  async function savePatient(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSaving(true);
      setApiError("");

      const isEditing = Boolean(editingPatient);
      const url = isEditing
        ? `${API_BASE_URL}/patients/${editingPatient!.id}`
        : `${API_BASE_URL}/patients`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          age: Number(form.age),
          gender: form.gender,
          phone: form.contact.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || `Could not ${isEditing ? "update" : "save"} patient`);
      }

      if (isEditing) {
        // Reload from the API so the UI always reflects the database response.
        const listResponse = await fetch(`${API_BASE_URL}/patients`);
        if (!listResponse.ok) {
          throw new Error("Patient was updated, but the list could not be refreshed.");
        }
        const data = await listResponse.json();
        const refreshedPatients = data.map((patient: any) => formatPatient(patient));
        setPatients(refreshedPatients);
        const updatedPatient = refreshedPatients.find((p: Patient) => p.id === editingPatient!.id);
        if (updatedPatient) setSelected(updatedPatient);
      } else {
        const savedPatient = await response.json();
        setPatients((current) => [formatPatient(savedPatient), ...current]);
      }

      setForm({ name: "", age: "", gender: "Male", contact: "", condition: "Brain MRI", status: "Active" });
      setEditingPatient(null);
      setShowForm(false);
    } catch (error) {
      console.error("Patient save error:", error);
      setApiError(error instanceof Error ? error.message : "Could not save patient");
    } finally {
      setSaving(false);
    }
  }

  async function deletePatient(patient: Patient) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name} (ID: ${patient.id})? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      setApiError("");
      const response = await fetch(`${API_BASE_URL}/patients/${patient.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || "Could not delete patient");
      }

      setPatients((current) => current.filter((p) => p.id !== patient.id));
      setSelected(null);
    } catch (error) {
      console.error("Patient delete error:", error);
      setApiError(error instanceof Error ? error.message : "Could not delete patient");
    } finally {
      setDeleting(false);
    }
  }

  const totalActive   = patients.filter((p) => p.status === "Active").length;
  const totalInactive = patients.filter((p) => p.status === "Inactive").length;
  const totalCritical = patients.filter((p) => p.status === "Critical").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50">

      {/* ── TOP NAVBAR ── */}
      <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl px-6 md:px-10">
        <div className="flex items-center gap-3">
          <a href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md">
            <span className="text-sm font-black text-white">M</span>
          </a>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <a href="/" className="hover:text-blue-600 transition-colors">Dashboard</a>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6" /></svg>
            <span className="text-slate-700 font-semibold">Patients</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:flex focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patients…" className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400" />
          </div>
          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200/50 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add Patient
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 space-y-7">
        {apiError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {apiError}
          </div>
        )}
        {loading && (
          <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            Loading patients from database...
          </div>
        )}

        {/* ── HERO HEADER ── */}
        <FadeUp delay={0}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-700 to-violet-700 p-7 md:p-10 shadow-2xl shadow-blue-300/40">
            {/* decorative blobs */}
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="absolute -right-6 -bottom-10 h-36 w-36 rounded-full bg-white/5" />
            <div className="absolute right-32 top-4 h-16 w-16 rounded-full bg-violet-400/20" />

            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Patient Management System
                </div>
                <h1 className="text-3xl font-bold text-white md:text-4xl">Patient Records</h1>
                <p className="mt-1.5 text-sm text-blue-100/80">Manage, track and monitor all registered patients.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">{patients.length}</div>
                  <div className="text-xs text-blue-200">Total</div>
                </div>
                <div className="h-10 w-px bg-white/20" />
                <div className="text-center">
                  <div className="text-3xl font-bold text-emerald-300">{totalActive}</div>
                  <div className="text-xs text-blue-200">Active</div>
                </div>
                <div className="h-10 w-px bg-white/20" />
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-300">{totalCritical}</div>
                  <div className="text-xs text-blue-200">Critical</div>
                </div>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* ── STAT CARDS ── */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Patients",  value: patients.length, icon: "👥", from: "from-blue-500",    to: "to-blue-600",    bg: "from-blue-50 to-blue-100/60",    text: "text-blue-700"    },
            { label: "Active",          value: totalActive,     icon: "✅", from: "from-emerald-500", to: "to-emerald-600", bg: "from-emerald-50 to-emerald-100/60", text: "text-emerald-700" },
            { label: "Critical",        value: totalCritical,   icon: "🚨", from: "from-red-500",     to: "to-rose-600",    bg: "from-red-50 to-rose-100/60",     text: "text-red-700"     },
            { label: "Inactive",        value: totalInactive,   icon: "😴", from: "from-slate-400",   to: "to-slate-500",   bg: "from-slate-50 to-slate-100/60",  text: "text-slate-600"   },
          ].map((s, i) => (
            <FadeUp key={s.label} delay={i * 70}>
              <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.bg} border border-white/80 p-5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-250 cursor-default`}>
                <div className="absolute -right-3 -top-3 h-14 w-14 rounded-full bg-white/50" />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
                    <p className={`mt-1.5 text-3xl font-bold ${s.text}`}>{s.value}</p>
                  </div>
                  <span className="text-2xl">{s.icon}</span>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

        {/* ── FILTERS ── */}
        <FadeUp delay={100}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Filter:</span>
            {(["All", "Active", "Critical", "Inactive"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  filterStatus === s
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-white border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {s}
                {s !== "All" && (
                  <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    filterStatus === s ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    {s === "Active" ? totalActive : s === "Critical" ? totalCritical : totalInactive}
                  </span>
                )}
              </button>
            ))}
            <span className="ml-auto text-xs text-slate-400">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
          </div>
        </FadeUp>

        {/* ── PATIENT GRID ── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((patient, i) => (
            <FadeUp key={patient.id} delay={i * 50}>
              <div
                onClick={() => setSelected(patient)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/60 bg-white/90 p-5 shadow-sm backdrop-blur-sm hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-200/60 hover:border-blue-200 transition-all duration-250"
              >
                {/* Critical glow */}
                {patient.status === "Critical" && (
                  <div className="absolute inset-0 rounded-2xl ring-2 ring-red-400/30 pointer-events-none" />
                )}

                {/* Top row */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarColors[patient.avatar] ?? "from-blue-400 to-blue-600"} text-sm font-bold text-white shadow-lg`}>
                    {patient.avatar}
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${statusConfig[patient.status].badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${statusConfig[patient.status].dot}`} />
                    {patient.status}
                  </span>
                </div>

                {/* Info */}
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{patient.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-blue-500 font-semibold">{patient.id}</p>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="text-sm">{conditionIcons[patient.condition] ?? "🔬"}</span>
                    <span className="font-medium text-slate-700">{patient.condition}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                    {patient.age} yrs · {patient.gender}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <svg className="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Last: {patient.lastVisit}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">{patient.contact}</span>
                  <span className="invisible group-hover:visible flex items-center gap-1 text-[11px] font-semibold text-blue-600 transition-all">
                    View
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="9,18 15,12 9,6"/></svg>
                  </span>
                </div>
              </div>
            </FadeUp>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 py-20 text-slate-400">
              <span className="text-4xl">🔍</span>
              <p className="text-sm font-medium">No patients match your search.</p>
              <button onClick={() => { setSearch(""); setFilterStatus("All"); }} className="text-xs font-semibold text-blue-500 hover:underline">Clear filters</button>
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <FadeUp delay={200}>
          <p className="pb-4 text-center text-xs text-slate-400">
            MediScan AI · Patient records loaded from the connected database
          </p>
        </FadeUp>
      </div>

      {/* ── ADD PATIENT MODAL ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => { setShowForm(false); setEditingPatient(null); }}>
          <div
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            {/* Modal header */}
            <div className="bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">{editingPatient ? "Edit Patient" : "Add New Patient"}</h2>
                  <p className="text-xs text-blue-100/80 mt-0.5">{editingPatient ? "Update the patient information below." : "Fill in the details below to register a new patient."}</p>
                </div>
                <button onClick={() => { setShowForm(false); setEditingPatient(null); }} className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={savePatient} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Full Name</label>
                  <input
                    required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. John Smith"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Age</label>
                  <input
                    required type="number" min="1" max="120" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="Age"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all cursor-pointer">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Contact</label>
                  <input
                    required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    placeholder="+1 202-555-0000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Condition</label>
                  <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all cursor-pointer">
                    <option>Brain MRI</option><option>Chest X-Ray</option><option>CT Scan</option><option>Ultrasound</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all cursor-pointer">
                    <option>Active</option><option>Inactive</option><option>Critical</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200/50 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? (editingPatient ? "Updating..." : "Saving...") : (editingPatient ? "Update Patient" : "Save Patient")}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditingPatient(null); }} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PATIENT DETAIL MODAL ── */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div
            className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: "scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            {/* Header */}
            <div className={`relative overflow-hidden bg-gradient-to-br ${avatarColors[selected.avatar] ?? "from-blue-400 to-blue-600"} px-6 pt-8 pb-14`}>
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
              <button onClick={() => setSelected(null)} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold text-white backdrop-blur-sm">
                  {selected.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{selected.name}</h2>
                  <p className="font-mono text-sm text-white/70">{selected.id}</p>
                </div>
              </div>
            </div>

            {/* Status pill overlapping */}
            <div className="-mt-5 flex justify-center">
              <span className={`inline-flex items-center gap-2 rounded-full border-2 border-white bg-white px-4 py-1.5 text-xs font-bold shadow-md ring-1 ${statusConfig[selected.status].badge}`}>
                <span className={`h-2 w-2 rounded-full ${statusConfig[selected.status].dot}`} />
                {selected.status}
              </span>
            </div>

            {/* Detail rows */}
            <div className="px-6 pb-6 pt-4 space-y-3">
              {[
                { label: "Age & Gender",    value: `${selected.age} years · ${selected.gender}`,       icon: "👤" },
                { label: "Condition",       value: `${conditionIcons[selected.condition] ?? "🔬"} ${selected.condition}`, icon: "" },
                { label: "Contact",         value: selected.contact,                                    icon: "📞" },
                { label: "Last Visit",      value: selected.lastVisit,                                  icon: "📅" },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <span className="text-base w-5 text-center">{row.icon}</span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{row.label}</p>
                    <p className="text-sm font-semibold text-slate-800 truncate">{row.value}</p>
                  </div>
                </div>
              ))}

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => openEditForm(selected)}
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200/50 hover:shadow-lg transition-all"
                >
                  Edit Patient
                </button>
                <button
                  onClick={() => deletePatient(selected)}
                  disabled={deleting}
                  className="rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 transition-all disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Delete Patient"}
                </button>
                <button
                  onClick={() => setSelected(null)}
                  className="col-span-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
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
