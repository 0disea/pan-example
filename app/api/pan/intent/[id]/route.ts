import { NextRequest, NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: "Intent ID is required" }, { status: 400 })
    }
    const intent = await pan.getIntent(id)
    return NextResponse.json(intent)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to get intent"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
