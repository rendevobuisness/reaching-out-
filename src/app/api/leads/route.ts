import { LeadSource, LeadStatus, Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeLeadApi } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { getDefaultWorkspace } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const createLeadSchema = z.object({
  businessName: z.string().trim().min(1).max(180),
  contactName: z.string().trim().max(140).optional().nullable(),
  email: z.string().trim().email().max(254).optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  website: z.string().trim().url().max(500).optional().nullable(),
  industry: z.string().trim().max(100).optional().nullable(),
  niche: z.string().trim().max(100).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  region: z.string().trim().max(100).optional().nullable(),
  country: z.string().trim().max(100).optional().nullable(),
  source: z.nativeEnum(LeadSource).optional(),
  sourceId: z.string().trim().max(180).optional().nullable(),
  sourceUrl: z.string().trim().url().max(500).optional().nullable(),
  notes: z.string().trim().max(10000).optional().nullable(),
  status: z.nativeEnum(LeadStatus).optional(),
});

const leadSelect = {
  id: true,
  businessName: true,
  contactName: true,
  email: true,
  phone: true,
  website: true,
  industry: true,
  niche: true,
  city: true,
  region: true,
  country: true,
  source: true,
  sourceId: true,
  sourceUrl: true,
  status: true,
  score: true,
  notes: true,
  lastContactedAt: true,
  nextFollowUpAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LeadSelect;

function normalizeEmail(value?: string | null) {
  return value?.trim().toLowerCase() || null;
}

function normalizePhone(value?: string | null) {
  return value?.replace(/[^+\d]/g, "") || null;
}

export async function GET(request: NextRequest) {
  const denied = authorizeLeadApi(request);
  if (denied) return denied;

  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number(params.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") || 25)));
  const q = params.get("q")?.trim();
  const status = params.get("status");
  const niche = params.get("niche")?.trim();
  const city = params.get("city")?.trim();

  if (!Number.isInteger(page) || !Number.isInteger(limit)) {
    return NextResponse.json({ error: "page and limit must be integers." }, { status: 400 });
  }
  if (status && !Object.values(LeadStatus).includes(status as LeadStatus)) {
    return NextResponse.json({ error: "Invalid lead status." }, { status: 400 });
  }

  try {
    const workspace = await getDefaultWorkspace();
    const where: Prisma.LeadWhereInput = {
      workspaceId: workspace.id,
      ...(status ? { status: status as LeadStatus } : {}),
      ...(niche ? { niche: { contains: niche, mode: "insensitive" } } : {}),
      ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
      ...(q ? {
        OR: [
          { businessName: { contains: q, mode: "insensitive" } },
          { contactName: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
          { website: { contains: q, mode: "insensitive" } },
        ],
      } : {}),
    };

    const [items, total] = await db.$transaction([
      db.lead.findMany({
        where,
        select: leadSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.lead.count({ where }),
    ]);

    return NextResponse.json({
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/leads failed", error);
    return NextResponse.json({ error: "Unable to retrieve leads." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = authorizeLeadApi(request);
  if (denied) return denied;

  const parsed = createLeadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid lead data.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);

  try {
    const workspace = await getDefaultWorkspace();
    const duplicateConditions: Prisma.LeadWhereInput[] = [];

    if (email) duplicateConditions.push({ normalizedEmail: email });
    if (phone) duplicateConditions.push({ normalizedPhone: phone });
    if (input.sourceId) duplicateConditions.push({ source: input.source ?? LeadSource.MANUAL, sourceId: input.sourceId });

    if (duplicateConditions.length) {
      const duplicate = await db.lead.findFirst({
        where: { workspaceId: workspace.id, OR: duplicateConditions },
        select: leadSelect,
      });
      if (duplicate) {
        return NextResponse.json({ data: duplicate, duplicate: true }, { status: 200 });
      }
    }

    const lead = await db.lead.create({
      data: {
        workspaceId: workspace.id,
        businessName: input.businessName,
        contactName: input.contactName || null,
        email: input.email || null,
        normalizedEmail: email,
        phone: input.phone || null,
        normalizedPhone: phone,
        website: input.website || null,
        industry: input.industry || null,
        niche: input.niche || null,
        city: input.city || null,
        region: input.region || null,
        country: input.country || null,
        source: input.source ?? LeadSource.MANUAL,
        sourceId: input.sourceId || null,
        sourceUrl: input.sourceUrl || null,
        notes: input.notes || null,
        status: input.status ?? LeadStatus.NEW,
      },
      select: leadSelect,
    });

    return NextResponse.json({ data: lead, duplicate: false }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && email) {
      const workspace = await getDefaultWorkspace();
      const existing = await db.lead.findFirst({
        where: { workspaceId: workspace.id, normalizedEmail: email },
        select: leadSelect,
      });
      if (existing) return NextResponse.json({ data: existing, duplicate: true }, { status: 200 });
    }
    console.error("POST /api/leads failed", error);
    return NextResponse.json({ error: "Unable to save lead." }, { status: 500 });
  }
}
