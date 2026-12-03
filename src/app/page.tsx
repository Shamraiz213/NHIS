const modules = [
  ["01", "Administration", "Approvals, staff access, classes and school settings"],
  ["02", "Fee management", "Monthly fee records, unpaid balances and challans"],
  ["03", "Teacher workspace", "Class reports, tests, attendance and paper uploads"],
  ["04", "Parent portal", "Student fees, challans, progress and complaints"],
  ["05", "Payroll", "Salary, allowances, leave and salary slips"],
  ["06", "Print desk", "A restricted queue for approved document printing"]
];

export default function Home() {
  return <main className="min-h-screen">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
      <a href="/" className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-800 text-lg font-bold text-white">N</span>
        <span><strong className="block text-lg tracking-tight">NHIS</strong><small className="text-xs text-slate-500">School Management Portal</small></span>
      </a>
      <a href="#portal" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">Portal access</a>
    </header>

    <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-12 md:grid-cols-[1.15fr_.85fr] md:items-center md:pt-20">
      <div>
        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">ONE CONNECTED SCHOOL WORKSPACE</span>
        <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">School operations, <span className="text-emerald-800">in one place.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Manage fees, challans, staff, classroom reports and parent communication through role-based access.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a id="portal" href="/login" className="rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900">Sign in to portal</a>
          <a href="#modules" className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50">Explore modules</a>
        </div>
        <p className="mt-4 text-xs text-slate-500">Secure access for authorized school staff and linked parents.</p>
      </div>
      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-xl shadow-emerald-950/5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-sm font-bold">School overview</p><p className="text-xs text-slate-500">Portal preview</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Setup stage</span></div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {[["Students","Student records"],["Fee desk","Monthly tracking"],["Staff","Teacher access"],["Reports","Learning progress"]].map(([a,b])=><div key={a} className="rounded-2xl bg-slate-50 p-4"><div className="text-sm font-bold">{a}</div><div className="mt-1 text-xs text-slate-500">{b}</div><div className="mt-5 h-1.5 rounded-full bg-emerald-100"><div className="h-1.5 w-2/3 rounded-full bg-emerald-700"/></div></div>)}
        </div>
        <div className="mt-4 rounded-2xl bg-emerald-50 p-4"><p className="text-xs font-semibold text-emerald-900">Access control first</p><p className="mt-1 text-xs leading-5 text-emerald-800">Admin approval, parent-student linking and restricted printer access will be enforced by the backend.</p></div>
      </div>
    </section>

    <section id="modules" className="border-y border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-7xl px-6"><div className="max-w-xl"><p className="text-xs font-bold tracking-widest text-emerald-800">PORTAL MODULES</p><h2 className="mt-3 text-3xl font-bold tracking-tight">Built around your school workflow</h2><p className="mt-3 text-slate-600">Each role gets only the tools and records it is allowed to access.</p></div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{modules.map(([n,t,d])=><article key={n} className="rounded-2xl border border-slate-200 p-5"><span className="text-xs font-bold text-emerald-800">{n}</span><h3 className="mt-4 font-bold">{t}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{d}</p></article>)}</div>
      </div>
    </section>
    <footer className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-8 text-xs text-slate-500 sm:flex-row sm:justify-between"><span>© {new Date().getFullYear()} NHIS School Portal</span><span>Authorized access only</span></footer>
  </main>;
}
