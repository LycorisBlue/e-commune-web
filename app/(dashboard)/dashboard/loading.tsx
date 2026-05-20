import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Loading() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="h-8 w-64 animate-pulse rounded bg-muted" />
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="gap-3 py-5">
            <CardHeader>
              <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="mb-2 h-8 w-24 animate-pulse rounded bg-muted" />
              <div className="h-3 w-20 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardContent>
            <div className="h-48 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="h-48 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
