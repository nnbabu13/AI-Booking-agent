import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { integrationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/integrations", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const integrations = await db.select().from(integrationsTable)
      .where(eq(integrationsTable.businessId, businessId))
      .orderBy(integrationsTable.integrationType);
    res.json(integrations.map(i => ({ ...i, createdAt: i.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Failed to list integrations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/integrations", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { integrationType, enabled, settingsJson } = req.body;
    if (!integrationType) return res.status(400).json({ error: "integrationType is required" });

    // Upsert: update if exists, create if not
    const [existing] = await db.select().from(integrationsTable)
      .where(and(eq(integrationsTable.businessId, businessId), eq(integrationsTable.integrationType, integrationType)));

    if (existing) {
      const [updated] = await db.update(integrationsTable)
        .set({ enabled: enabled ?? existing.enabled, settingsJson: settingsJson ?? existing.settingsJson })
        .where(eq(integrationsTable.id, existing.id))
        .returning();
      return res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
    }

    const [integration] = await db.insert(integrationsTable).values({
      businessId, integrationType,
      enabled: enabled ?? false,
      settingsJson,
    }).returning();
    res.status(200).json({ ...integration, createdAt: integration.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to upsert integration");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/integrations/:integrationId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const integrationId = parseInt(req.params.integrationId);
    const { enabled, settingsJson } = req.body;
    const updates: Record<string, unknown> = {};
    if (enabled !== undefined) updates.enabled = enabled;
    if (settingsJson !== undefined) updates.settingsJson = settingsJson;
    const [integration] = await db.update(integrationsTable).set(updates)
      .where(and(eq(integrationsTable.businessId, businessId), eq(integrationsTable.id, integrationId))).returning();
    if (!integration) return res.status(404).json({ error: "Integration not found" });
    res.json({ ...integration, createdAt: integration.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update integration");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
