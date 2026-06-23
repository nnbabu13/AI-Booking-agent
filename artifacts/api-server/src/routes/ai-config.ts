import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { aiConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/ai-config", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const [config] = await db.select().from(aiConfigTable).where(eq(aiConfigTable.businessId, businessId));
    if (!config) {
      // Return default config if none exists
      return res.json({
        id: 0,
        businessId,
        businessDescription: null,
        openingHours: null,
        personality: "professional",
        customInstructions: null,
        greetingMessage: null,
        createdAt: new Date().toISOString(),
      });
    }
    res.json({ ...config, createdAt: config.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get AI config");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/businesses/:businessId/ai-config", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { businessDescription, openingHours, personality, customInstructions, greetingMessage } = req.body;

    const [existing] = await db.select().from(aiConfigTable).where(eq(aiConfigTable.businessId, businessId));
    if (existing) {
      const updates: Record<string, unknown> = {};
      if (businessDescription !== undefined) updates.businessDescription = businessDescription;
      if (openingHours !== undefined) updates.openingHours = openingHours;
      if (personality !== undefined) updates.personality = personality;
      if (customInstructions !== undefined) updates.customInstructions = customInstructions;
      if (greetingMessage !== undefined) updates.greetingMessage = greetingMessage;
      const [config] = await db.update(aiConfigTable).set(updates).where(eq(aiConfigTable.businessId, businessId)).returning();
      return res.json({ ...config, createdAt: config.createdAt.toISOString() });
    }

    const [config] = await db.insert(aiConfigTable).values({
      businessId, businessDescription, openingHours,
      personality: personality ?? "professional",
      customInstructions, greetingMessage,
    }).returning();
    res.json({ ...config, createdAt: config.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to upsert AI config");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
