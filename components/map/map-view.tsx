"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { GeoContribuable } from "@/lib/services/contribuables";

const MapViewInner = dynamic(() => import("./map-view-inner"), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-full min-h-[500px] rounded-xl" />,
});

export default function MapView({ data }: { data: GeoContribuable[] }) {
  return <MapViewInner data={data} />;
}
