"use client";

export default function Error({ reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#17142e] px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#fef9ef]/15 bg-[#1e1a3a] text-amber-300">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h2 className="mt-4 font-serif text-2xl font-medium text-[#fef9ef]">Something went wrong</h2>
      <p className="mt-2 text-sm text-[#d4cde3]">
        An unexpected error interrupted rendering.
      </p>
      <button
        onClick={() => reset()}
        className="mt-6 rounded-lg bg-[#fbbf24] px-5 py-2.5 text-sm font-medium text-[#15132b] transition-colors hover:bg-amber-300 active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  );
}
