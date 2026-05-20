export default function Loading() {
  return (
    <div className="flex h-full">
      <div className="w-[280px] border-r border-border bg-card p-5">
        <div className="mb-6 h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="flex flex-1 items-center justify-center bg-muted/30">
        <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
