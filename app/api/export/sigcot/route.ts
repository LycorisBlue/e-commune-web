import { getSession } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/tokens";
import { API_BASE_URL, EXPORT_ENDPOINTS } from "@/lib/api/endpoints";
import { NextResponse } from "next/server";
export async function GET(_request: Request) {
  const session = await getSession();
  
  if (!session || session.user.role !== "regisseur") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const url = new URL(`${API_BASE_URL}${EXPORT_ENDPOINTS.sigcot}`);
  
  // Forward query params
  const { searchParams } = new URL(_request.url);
  searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  const token = await getAccessToken();

  try {
    const backendResponse = await fetch(url.toString(), {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!backendResponse.ok) {
      return new NextResponse("Error fetching export", { status: backendResponse.status });
    }

    const blob = await backendResponse.blob();

    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": backendResponse.headers.get("Content-Type") || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": backendResponse.headers.get("Content-Disposition") || `attachment; filename="export-sigcot-${new Date().toISOString().split('T')[0]}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Export Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
