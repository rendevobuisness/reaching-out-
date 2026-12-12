import { Activity, ArrowUpRight, BriefcaseBusiness, CreditCard, Inbox, Search, Send, Users, Workflow } from "lucide-react";

const navigation = [
  { label: "Overview", icon: Activity, active: true },
  { label: "Leads", icon: Users }, { label: "Find businesses", icon: Search },
  { label: "Campaigns", icon: Send }, { label: "Inbox", icon: Inbox },
  { label: "Pipeline", icon: Workflow }, { label: "Payments", icon: CreditCard },
];
const metrics = [
  { label: "Total leads", value: "—", note: "Database connection pending", icon: Users },
  { label: "Active campaigns", value: "—", note: "Campaign engine pending", icon: Send },
  { label: "Replies received", value: "—", note: "Inbox integration pending", icon: Inbox },
  { label: "Revenue collected", value: "—", note: "Payment integration pending", icon: CreditCard },
];
export default function DashboardPage() {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[245px_1fr]">
      <aside className="border-b border-[var(--border)] bg-[#0c121e] p-5 lg:min-h-screen lg:border-b-0 lg:border-r">
        <a href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[#8ba7ff] font-bold text-[#08101e]">R</span>
          <span><strong className="block text-sm tracking-wide">REACHING OUT</strong><small className="text-xs text-[var(--muted)]">Business workspace</small></span>
        </a>
        <p className="mb-3 mt-10 text-[10px] font-semibold tracking-[.18em] text-[var(--muted)]">WORKSPACE</p>
        <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
          {navigation.map(({ label, icon: Icon, active }) => (
            <a key={label} href="#" className={active ? "flex items-center gap-3 rounded-lg bg-[#1d2a40] px-3 py-3 text-sm text-white" : "flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--muted)] hover:bg-[#151f30] hover:text-white"}>
              <Icon size={17} />{label}
            </a>
          ))}
        </nav>
        <div className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium"><BriefcaseBusiness size={16}/>Migration in progress</div>
          <p className="text-xs leading-5 text-[var(--muted)]">The existing GitHub Pages workspace remains available while the server-backed application is built.</p>
        </div>
      </aside>
      <section className="min-w-0 p-5 sm:p-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-semibold tracking-[.18em] text-[var(--green)]">COMMAND CENTER</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Overview</h1><p className="mt-2 text-sm text-[var(--muted)]">Your lead generation and outreach operations.</p></div>
          <span className="rounded-full border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)]">Foundation preview</span>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ label, value, note, icon: Icon }) => (
            <article key={label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between text-sm text-[var(--muted)]">{label}<Icon size={18}/></div>
              <p className="mt-6 text-3xl font-semibold">{value}</p><p className="mt-2 text-xs text-[var(--muted)]">{note}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between"><h2 className="font-semibold">Workspace modules</h2><ArrowUpRight size={17} className="text-[var(--muted)]"/></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Lead discovery", "OpenStreetMap and compliant data providers"],
                ["CRM pipeline", "Lead records, notes and ownership"],
                ["Campaign sequences", "Reviewed outreach and scheduled follow-ups"],
                ["Unified inbox", "Inbound replies and conversation history"],
              ].map(([title, description]) => (
                <div key={title} className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4"><h3 className="text-sm font-medium">{title}</h3><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{description}</p></div>
              ))}
            </div>
          </article>
          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">System status</h2><div className="mt-5 space-y-4 text-sm">
              {[
                ["Legacy Pages dashboard", "Available"], ["Next.js application", "Foundation added"],
                ["PostgreSQL / Prisma", "Ready for local setup"], ["Redis / BullMQ", "Ready for local setup"],
                ["Email and payment APIs", "Not connected"],
              ].map(([label, status]) => (
                <div key={label} className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0"><span className="text-[var(--muted)]">{label}</span><span className="text-xs text-[var(--green)]">{status}</span></div>
              ))}
            </div>
          </article>
        </div>
        <p className="mt-8 text-xs text-[var(--muted)]">No external messages are sent and no payment is processed by this foundation preview.</p>
      </section>
    </main>
  );
}
