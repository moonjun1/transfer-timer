import { NextResponse } from "next/server";
import { fetchStops } from "@/lib/api-client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rteId = searchParams.get("rteId");

    if (!rteId) {
      return NextResponse.json(
        { error: "rteId 파라미터가 필요합니다." },
        { status: 400 }
      );
    }

    const stops = await fetchStops(rteId);
    return NextResponse.json({ stops });
  } catch (error) {
    console.error("Stops API error:", error);
    return NextResponse.json(
      { error: "정류소 정보를 불러올 수 없습니다." },
      { status: 500 }
    );
  }
}
