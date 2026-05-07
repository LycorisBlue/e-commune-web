import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import { contribuablesService } from "@/lib/services/contribuables";
import { Card } from "@/components/ui/card";
import MapView from "@/components/map/map-view";

export default async function CartePage() {
  const session = await getSession();
  
  if (!session || (session.user.role !== "maire" && session.user.role !== "dgs")) {
    redirect(ROUTES.dashboard);
  }

  const contribuables = await contribuablesService.getContribuablesGeo();

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Cartographie des Contribuables</h1>
          <p className="text-sm text-muted-foreground">
            Vue géographique de l&apos;état des paiements (Séguéla).
          </p>
        </div>
        
        <Card className="p-3 flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex size-3 rounded-full bg-[#2aad27]"></span>
            <span>À jour</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex size-3 rounded-full bg-[#cb2b3e]"></span>
            <span>En retard</span>
          </div>
        </Card>
      </div>

      <div className="flex-1 min-h-[500px]">
        <MapView data={contribuables} />
      </div>
    </main>
  );
}
