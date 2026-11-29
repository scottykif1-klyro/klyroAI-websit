import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function getClientInfo() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
  const ipHash = createHash("sha256").update(`${ip}:${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 32);
  return { ip, ipHash, userAgent: (h.get("user-agent") || "").slice(0, 300) };
}
