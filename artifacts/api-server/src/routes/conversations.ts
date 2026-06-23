import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/conversations", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const convs = await db.select().from(conversationsTable)
      .where(eq(conversationsTable.businessId, businessId))
      .orderBy(conversationsTable.createdAt);
    res.json(convs.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Failed to list conversations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/conversations", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { customerName, customerPhone, transcript, intent, outcome } = req.body;
    const [conv] = await db.insert(conversationsTable).values({
      businessId, customerName, customerPhone, transcript, intent, outcome,
    }).returning();
    res.status(201).json({ ...conv, createdAt: conv.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create conversation");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId/conversations/:conversationId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const conversationId = parseInt(req.params.conversationId);
    const [conv] = await db.select().from(conversationsTable)
      .where(and(eq(conversationsTable.businessId, businessId), eq(conversationsTable.id, conversationId)));
    if (!conv) return res.status(404).json({ error: "Conversation not found" });
    res.json({ ...conv, createdAt: conv.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get conversation");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
