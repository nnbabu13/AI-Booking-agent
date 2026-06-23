import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { faqsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/faqs", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const faqs = await db.select().from(faqsTable)
      .where(eq(faqsTable.businessId, businessId))
      .orderBy(faqsTable.category, faqsTable.question);
    res.json(faqs.map(f => ({ ...f, createdAt: f.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Failed to list FAQs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/faqs", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { question, answer, category } = req.body;
    if (!question || !answer) return res.status(400).json({ error: "question and answer are required" });
    const [faq] = await db.insert(faqsTable).values({ businessId, question, answer, category }).returning();
    res.status(201).json({ ...faq, createdAt: faq.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create FAQ");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/faqs/:faqId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const faqId = parseInt(req.params.faqId);
    const { question, answer, category } = req.body;
    const updates: Record<string, unknown> = {};
    if (question !== undefined) updates.question = question;
    if (answer !== undefined) updates.answer = answer;
    if (category !== undefined) updates.category = category;
    const [faq] = await db.update(faqsTable).set(updates)
      .where(and(eq(faqsTable.businessId, businessId), eq(faqsTable.id, faqId))).returning();
    if (!faq) return res.status(404).json({ error: "FAQ not found" });
    res.json({ ...faq, createdAt: faq.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update FAQ");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/businesses/:businessId/faqs/:faqId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const faqId = parseInt(req.params.faqId);
    await db.delete(faqsTable).where(and(eq(faqsTable.businessId, businessId), eq(faqsTable.id, faqId)));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete FAQ");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
