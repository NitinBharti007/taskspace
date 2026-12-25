export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 px-6 py-20">
      <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">Frontend System Design Lab</p>
      <h1 className="text-5xl font-bold tracking-tight text-slate-900">TaskSpace</h1>
      <p className="max-w-xl text-lg leading-relaxed text-slate-600">A task and project management app we will build step by step. First, we will design its architecture before implementing features.</p>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">Starter ready. Next lesson: requirements, module ownership, and boundaries.</div>
    </main>
  );
}
