/** Shown when a page's content could not be fetched. Never the same as empty. */
export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#0A0B0D] p-6 text-center text-[#F4F1EA]">
      <p role="alert" className="mb-6 max-w-md text-[22px] font-bold">
        We could not load this. Your account and messages are safe.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="app-button-accent min-h-[56px] px-8 text-[18px]"
      >
        Try again
      </button>
    </div>
  );
}
