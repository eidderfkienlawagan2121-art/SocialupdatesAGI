// Shown while the next page is loading after a link is clicked.
export default function Loading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" />
      Loading…
    </div>
  );
}
