import { NextResponse } from "next/server";

export async function POST(req: Request) {
  let body: any = null;
  const origin = req.url ? new URL(req.url).origin : "";
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || (origin ? origin : "http://localhost:8001");

  try {
    body = await req.json();

    const response = await fetch(`${backendUrl}/api/v1/navigation/journey-support`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (e: any) {
    console.error("Proxy journey-support request failed to connect to FastAPI backend:", e);
    return NextResponse.json(
      {
        detail: `Backend connection error: Could not reach Sahachaara FastAPI backend at ${backendUrl}. Ensure the backend server is running.`,
        error: e?.message || "Backend connection failed",
      },
      { status: 503 }
    );
  }
}
