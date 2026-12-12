import { db } from "@/lib/db";

export async function getDefaultWorkspace() {
  const name = process.env.DEFAULT_WORKSPACE_NAME?.trim() || "RENDEVO";

  return db.workspace.upsert({
    where: { slug: "default" },
    update: { name },
    create: { slug: "default", name },
    select: { id: true, name: true, slug: true },
  });
}
