import { NextRequest, NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json()
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }
    const wallet = await pan.wallet.create({ userId })
    return NextResponse.json(wallet)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create wallet"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId")
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }
    const wallet = await pan.wallet.get(userId)
    return NextResponse.json(wallet)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to get wallet"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
