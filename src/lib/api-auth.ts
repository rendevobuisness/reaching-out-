import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export function authorizeLeadApi(request: NextRequest): NextResponse | null {
  const expected = process.env.LEAD_API_TOKEN;

  if (!expected) {
    return NextResponse.json(
      { error: "Lead API is not configured. Set LEAD_API_TOKEN on the server." },
      { status: 503 },
    );
  }

  const authorization = request.headers.get("authorization") ?? "";
  const supplied = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : "";

  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);

  const valid =
    suppliedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(suppliedBuffer, expectedBuffer);

  if (!valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
