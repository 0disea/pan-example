import { NextRequest, NextResponse } from "next/server"
import { pan } from "@/lib/pan-client"

export async function POST(req: NextRequest) {
  try {
    const { walletId, to, amount, chain } = await req.json()
    if (!walletId || !to || !amount) {
      return NextResponse.json({ error: "walletId, to, and amount are required" }, { status: 400 })
    }
    const intent = await pan.transfer({
      walletId,
      to,
      amount,
      asset: "USDC",
      chain: chain || "arbitrum-sepolia",
    })
    return NextResponse.json(intent)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create transfer"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
