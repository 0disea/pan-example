import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { walletId } = await req.json()
    if (!walletId) {
      return NextResponse.json({ error: "walletId is required" }, { status: 400 })
    }
    const response = await fetch("https://api.pan.tech/api/v1/demo/fund", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAN_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ walletId }),
    })
    const data = await response.json()
    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to fund wallet" },
        { status: response.status }
      )
    }
    return NextResponse.json(data)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fund wallet"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
