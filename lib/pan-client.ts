import { Pan } from "@odisea-labs/pan"

if (!process.env.PAN_API_KEY) {
  throw new Error("PAN_API_KEY environment variable is required")
}

export const pan = new Pan({
  apiKey: process.env.PAN_API_KEY,
  baseURL: "https://api.pan.tech",
  network: "testnet",
})
