import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { hit } from "./db";

/** The visitor's address, hashed so it isn't stored as is. */
export async function visitorKey() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

/** Counts this attempt and returns true once there are more than `max` in the time window. */
export async function tooMany(action: string, who: string, max: number, windowSeconds: number) {
  return (await hit(`limit:${action}:${who}`, windowSeconds)) > max;
}
