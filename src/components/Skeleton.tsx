export default function Skeleton() {
  return (
    <div className="p-5">
      <div className="mb-5 h-8 w-1/3 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-200" />)}</div>
      <div className="mt-5 h-64 animate-pulse rounded-lg bg-slate-200" />
    </div>
  );
}
