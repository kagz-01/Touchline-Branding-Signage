import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

// Small helper the admin UI reads to build a "View task →" link. Not
// sensitive — just a public base URL — but still gated behind a session
// since it lives under /api/admin.
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  return NextResponse.json({
    inventoryPlatformPublicUrl: process.env.INVENTORY_PLATFORM_PUBLIC_URL || process.env.INVENTORY_PLATFORM_URL || null,
  });
}
