export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#17142e]">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-300/30 bg-[#1e1a3a] font-serif text-sm font-medium text-amber-300">
          TS
        </div>
        <span className="font-mono text-xs text-[#9e95b8]">Loading sanctuary</span>
      </div>
    </div>
  );
}
