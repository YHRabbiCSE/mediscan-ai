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

/* ───────────────────────── DATA ───────────────────────── */
const faqs = [
  {
    q: "What is MediScan AI?",
    a: "MediScan AI is an academic medical decision-support system that uses deep learning models to assist in analysing medical images such as brain MRI scans. It is an IDP 2 project and is not intended for real clinical use.",
    category: "General",
  },
  {
    q: "Which scan types are currently supported?",
    a: "Brain MRI analysis (tumor detection) is the first live module. CT Scan, Chest X-Ray, Blood Test analysis, and Eye Disease screening are planned for future releases.",
    category: "AI Analysis",
  },
  {
    q: "How accurate is the AI prediction?",
    a: "The MRI classification model is trained on the Brain Tumor MRI Dataset. Accuracy figures will be published after full validation. All results are for academic demonstration only and must not be used for clinical decisions.",
    category: "AI Analysis",
  },
  {
    q: "How do I upload a scan for analysis?",
    a: "Go to AI Analysis → select MRI Analysis → drag-and-drop or click the upload zone to select a PNG/JPG image → click Run AI Analysis.",
    category: "How-To",
  },
  {
    q: "Can I add new patients?",
    a: "Yes. Open the Patients page and click Add Patient. Fill in the name, age, gender, contact, condition, and status fields, then click Save Patient.",
    category: "How-To",
  },
  {
    q: "How do I download a report?",
    a: "Open the Reports page, find the report row, and click the Download (Save) button. A plain-text demo report file will be saved. PDF export will be available after AI model integration.",
    category: "Reports",
  },
  {
    q: "Is patient data secure?",
    a: "All data is handled in-browser only for this demo. No data is transmitted to any server. The production system will implement HIPAA-compliant encryption and access controls.",
    category: "Security",
  },
  {
    q: "What does 'Coming Soon' mean on a module?",
    a: "Those modules are planned but not yet developed. Only the MRI Brain analysis module is active. The others will be added with separate validated AI models.",
    category: "AI Analysis",
  },
  {
    q: "Can I change the language or theme?",
    a: "Yes — go to Settings → Appearance. You can switch between Light, Dark, and System themes, and choose from several languages including English and Bangla.",
    category: "Settings",
  },
  {
    q: "Who do I contact for technical support?",
    a: "Use the Contact Support form on this page or email the IDP 2 project team directly at the address shown in the footer.",
    category: "General",
  },
];

const guides = [
  { icon: "🚀", title: "Getting Started",       desc: "Quick tour of the dashboard, navigation, and key features.",       gradient: "from-blue-500 to-indigo-600",   steps: ["Open the Dashboard at /", "Use the sidebar to navigate between pages", "Click + New Analysis to run your first scan", "Check Reports for results"] },
  { icon: "🧠", title: "Running an AI Analysis", desc: "Step-by-step guide to uploading and analysing a brain MRI scan.",  gradient: "from-violet-500 to-purple-600", steps: ["Go to AI Analysis", "Select the MRI Analysis module", "Upload a PNG/JPG MRI image", "Click Run AI Analysis and wait for the result"] },
  { icon: "👥", title: "Managing Patients",      desc: "Add, search, filter, and view detailed patient records.",           gradient: "from-emerald-500 to-teal-600",  steps: ["Open the Patients page", "Click Add Patient and fill the form", "Use the search bar or filter pills to find records", "Click any card to view full patient details"] },
  { icon: "📋", title: "Working with Reports",   desc: "View, search, filter and download generated medical reports.",      gradient: "from-amber-500 to-orange-500",  steps: ["Open the Reports page", "Use the scan type and priority filters", "Click View on any row to see the detail modal", "Click Download to save a demo report file"] },
  { icon: "⚙️", title: "Configuring Settings",  desc: "Manage your profile, security, AI preferences, and system options.", gradient: "from-pink-500 to-rose-500",    steps: ["Go to Settings", "Switch tabs: Profile, Notifications, Appearance, Security, AI, System", "Toggle or update any option", "Click Save Settings at the bottom"] },
  { icon: "🔒", title: "Security Best Practices", desc: "Keep your account and patient data safe.",                        gradient: "from-red-500 to-rose-600",      steps: ["Enable Two-Factor Authentication in Settings → Security", "Set session timeout to 30 minutes or less", "Review active sessions regularly", "Never share your login credentials"] },
];

const categories = ["All", "General", "AI Analysis", "How-To", "Reports", "Security", "Settings"];

const catColors: Record<string, string> = {
  General:     "bg-blue-50 text-blue-700 ring-blue-200",
  "AI Analysis": "bg-violet-50 text-violet-700 ring-violet-200",
  "How-To":    "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Reports:     "bg-amber-50 text-amber-700 ring-amber-200",
  Security:    "bg-red-50 text-red-700 ring-red-200",
  Settings:    "bg-pink-50 text-pink-700 ring-pink-200",
};

/* ───────────────────────── PAGE ───────────────────────── */
export default function HelpPage() {
  const [openFaq, setOpenFaq]         = useState<number | null>(null);
  const [faqSearch, setFaqSearch]     = useState("");
  const [catFilter, setCatFilter]     = useState("All");
  const [openGuide, setOpenGuide]     = useState<number | null>(null);
  const [ticketSent, setTicketSent]   = useState(false);
  const [ticket, setTicket]           = useState({ name: "", email: "", subject: "", message: "", priority: "Normal" });

  const filteredFaqs = faqs.filter((f) => {
    const matchSearch = `${f.q} ${f.a}`.toLowerCase().includes(faqSearch.toLowerCase());
    const matchCat    = catFilter === "All" || f.category === catFilter;
    return matchSearch && matchCat;
  });

  function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    setTicketSent(true);
    setTicket({ name: "", email: "", subject: "", message: "", priority: "Normal" });
    setTimeout(() => setTicketSent(false), 3500);
  }

  const inputCls = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50/20 to-slate-50">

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
            <span className="text-slate-700 font-semibold">Help & Support</span>
          </div>
        </div>
        <a href="/" className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-md">
          <span className="text-sm font-black text-white">M</span>
        </a>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 space-y-10">

        {/* HERO */}
        <FadeUp delay={0}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 p-8 md:p-12 shadow-2xl shadow-cyan-400/30 text-center">
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10" />
            <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-cyan-300/15" />
            <div className="absolute left-1/2 top-4 h-20 w-20 -translate-x-1/2 rounded-full bg-white/10" />
            <div className="relative">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white/90">
                <span className="text-base">💬</span> We are here to help
              </div>
              <h1 className="text-3xl font-bold text-white md:text-5xl">Help & Support</h1>
              <p className="mt-3 text-sm text-cyan-100/80 max-w-xl mx-auto leading-relaxed">
                Find answers in our FAQ, follow step-by-step guides, or contact the MediScan AI support team directly.
              </p>
              {/* search */}
              <div className="mx-auto mt-6 flex max-w-md items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm border border-white/20 focus-within:bg-white/25 transition-all">
                <svg className="w-4 h-4 text-white/70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Search FAQs, guides…"
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
                />
              </div>
            </div>
          </div>
        </FadeUp>

        {/* QUICK LINKS */}
        <FadeUp delay={60}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { icon: "📖", label: "Documentation",  sub: "Full feature docs",    gradient: "from-blue-500 to-indigo-600"   },
              { icon: "🎥", label: "Video Tutorials", sub: "Watch & learn",        gradient: "from-violet-500 to-purple-600" },
              { icon: "🐛", label: "Report a Bug",    sub: "Flag an issue",        gradient: "from-red-500 to-rose-500"      },
              { icon: "💡", label: "Feature Request", sub: "Suggest improvements", gradient: "from-emerald-500 to-teal-600"  },
            ].map((item, i) => (
              <button
                key={i}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${item.gradient} p-5 text-left shadow-lg hover:-translate-y-1 hover:shadow-xl transition-all duration-200`}
              >
                <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/15" />
                <span className="text-2xl">{item.icon}</span>
                <p className="mt-3 text-sm font-bold text-white">{item.label}</p>
                <p className="text-[11px] text-white/70">{item.sub}</p>
              </button>
            ))}
          </div>
        </FadeUp>

        {/* GUIDES */}
        <div>
          <FadeUp delay={0}>
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900">📚 Step-by-Step Guides</h2>
              <p className="mt-0.5 text-sm text-slate-500">Follow these guides to get the most out of MediScan AI.</p>
            </div>
          </FadeUp>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide, i) => (
              <FadeUp key={i} delay={i * 60}>
                <div
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-250"
                  onClick={() => setOpenGuide(openGuide === i ? null : i)}
                >
                  <div className={`bg-gradient-to-r ${guide.gradient} px-5 py-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{guide.icon}</span>
                      <h3 className="font-bold text-white text-sm">{guide.title}</h3>
                    </div>
                    <svg className={`w-4 h-4 text-white/70 transition-transform duration-200 ${openGuide === i ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="6,9 12,15 18,9"/></svg>
                  </div>
                  <div className="px-5 py-4">
                    <p className="text-xs text-slate-500 mb-3">{guide.desc}</p>
                    {openGuide === i && (
                      <ol className="space-y-2">
                        {guide.steps.map((step, si) => (
                          <li key={si} className="flex items-start gap-3 text-xs text-slate-700">
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${guide.gradient} text-[10px] font-bold text-white`}>{si + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    )}
                    {openGuide !== i && (
                      <p className="text-[11px] font-semibold text-blue-500 group-hover:text-blue-600 transition-colors">Click to expand →</p>
                    )}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <FadeUp delay={0}>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">❓ Frequently Asked Questions</h2>
                <p className="mt-0.5 text-sm text-slate-500">Quick answers to common questions.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCatFilter(c)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 ${
                      catFilter === c ? "bg-blue-600 text-white shadow-md" : "border border-slate-200 bg-white text-slate-500 hover:border-blue-300 hover:text-blue-600"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </FadeUp>

          <div className="space-y-3">
            {filteredFaqs.map((faq, i) => (
              <FadeUp key={i} delay={i * 40}>
                <div
                  className={`overflow-hidden rounded-2xl border bg-white/90 backdrop-blur-sm shadow-sm transition-all duration-200 cursor-pointer ${openFaq === i ? "border-blue-200 shadow-md" : "border-slate-200/60 hover:border-blue-200"}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <div className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${catColors[faq.category] ?? "bg-slate-100 text-slate-600 ring-slate-200"}`}>
                        {faq.category}
                      </span>
                      <p className="text-sm font-semibold text-slate-800">{faq.q}</p>
                    </div>
                    <svg className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 ${openFaq === i ? "rotate-180 text-blue-500" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="6,9 12,15 18,9"/></svg>
                  </div>
                  {openFaq === i && (
                    <div className="border-t border-blue-50 bg-blue-50/40 px-5 py-4">
                      <p className="text-sm leading-6 text-slate-600">{faq.a}</p>
                    </div>
                  )}
                </div>
              </FadeUp>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 py-14 text-slate-400">
                <span className="text-4xl">🔍</span>
                <p className="text-sm font-medium">No FAQs match your search.</p>
                <button onClick={() => { setFaqSearch(""); setCatFilter("All"); }} className="text-xs font-semibold text-blue-500 hover:underline">Clear filters</button>
              </div>
            )}
          </div>
        </div>

        {/* CONTACT + STATUS */}
        <div className="grid gap-6 lg:grid-cols-5">

          {/* Contact form — 3 cols */}
          <FadeUp delay={0} className="lg:col-span-3">
            <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-5">
                <h3 className="font-bold text-white text-lg">📬 Contact Support</h3>
                <p className="text-xs text-cyan-100/80 mt-0.5">Submit a ticket and the team will get back to you.</p>
              </div>
              <form onSubmit={submitTicket} className="p-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Your Name</label>
                    <input required value={ticket.name} onChange={(e) => setTicket({...ticket, name: e.target.value})} placeholder="Full name" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Email Address</label>
                    <input required type="email" value={ticket.email} onChange={(e) => setTicket({...ticket, email: e.target.value})} placeholder="your@email.com" className={inputCls} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Subject</label>
                    <input required value={ticket.subject} onChange={(e) => setTicket({...ticket, subject: e.target.value})} placeholder="Brief issue summary" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Priority</label>
                    <select value={ticket.priority} onChange={(e) => setTicket({...ticket, priority: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:bg-white transition-all cursor-pointer">
                      <option>Low</option><option>Normal</option><option>High</option><option>Critical</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Message</label>
                  <textarea required value={ticket.message} onChange={(e) => setTicket({...ticket, message: e.target.value})} rows={5} placeholder="Describe your issue in detail…" className={`${inputCls} resize-none`} />
                </div>
                {ticketSent && (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                    <span className="text-xl">✅</span>
                    <div>
                      <p className="text-sm font-bold text-emerald-800">Ticket submitted!</p>
                      <p className="text-xs text-emerald-600">We will get back to you within 24 hours.</p>
                    </div>
                  </div>
                )}
                <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-3 text-sm font-bold text-white shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all">
                  Send Support Ticket
                </button>
              </form>
            </div>
          </FadeUp>

          {/* Status + contact info — 2 cols */}
          <div className="lg:col-span-2 space-y-5">

            <FadeUp delay={80}>
              <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-4">
                  <h3 className="font-bold text-white text-sm">🟢 System Status</h3>
                </div>
                <div className="p-5 space-y-3">
                  {[
                    { service: "Dashboard",       status: "Operational", color: "bg-emerald-500" },
                    { service: "Patient Records", status: "Operational", color: "bg-emerald-500" },
                    { service: "MRI AI Module",   status: "Demo Mode",   color: "bg-amber-500"   },
                    { service: "CT / X-Ray AI",   status: "Coming Soon", color: "bg-slate-300"   },
                    { service: "Report Engine",   status: "Demo Mode",   color: "bg-amber-500"   },
                    { service: "API Backend",     status: "Not Connected",color: "bg-red-400"    },
                  ].map((item) => (
                    <div key={item.service} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2 w-2 rounded-full ${item.color} ${item.color === "bg-emerald-500" ? "animate-pulse" : ""}`} />
                        <span className="text-xs font-semibold text-slate-700">{item.service}</span>
                      </div>
                      <span className={`text-[10px] font-bold ${item.color === "bg-emerald-500" ? "text-emerald-600" : item.color === "bg-amber-500" ? "text-amber-600" : item.color === "bg-red-400" ? "text-red-500" : "text-slate-400"}`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={120}>
              <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-4">
                  <h3 className="font-bold text-white text-sm">📞 Contact Information</h3>
                </div>
                <div className="p-5 space-y-3">
                  {[
                    { icon: "📧", label: "Email",    value: "support@mediscan.ai"  },
                    { icon: "💬", label: "Discord",  value: "discord.gg/mediscan"  },
                    { icon: "📁", label: "GitHub",   value: "github.com/mediscan"  },
                    { icon: "📍", label: "Project",  value: "IDP 2 — Semester 2026"},
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-base w-5 text-center">{item.icon}</span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{item.label}</p>
                        <p className="text-xs font-semibold text-slate-700">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={160}>
              <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50 p-5">
                <p className="text-sm font-bold text-amber-900">⚠️ Disclaimer</p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  MediScan AI is an academic project. Support responses are best-effort only. Do not use this system for real clinical decisions.
                </p>
              </div>
            </FadeUp>
          </div>
        </div>

        <FadeUp delay={200}>
          <footer className="pb-4 text-center text-xs text-slate-400">
            MediScan AI · IDP 2 Project · Help & Support Centre
          </footer>
        </FadeUp>
      </div>

      {/* Floating back (mobile) */}
      <a href="/" className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 sm:hidden">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="15,18 9,12 15,6"/></svg>
        Dashboard
      </a>
    </div>
  );
}
