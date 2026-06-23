import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { businessesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses", async (req, res) => {
  try {
    const businesses = await db.select().from(businessesTable).orderBy(businessesTable.createdAt);
    res.json(businesses.map(b => ({
      ...b,
      createdAt: b.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list businesses");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses", async (req, res) => {
  try {
    const { businessName, industry, email, phone, address, timezone, subscriptionPlan } = req.body;
    if (!businessName || !industry || !email) {
      return res.status(400).json({ error: "businessName, industry, and email are required" });
    }
    const [business] = await db.insert(businessesTable).values({
      businessName,
      industry,
      email,
      phone,
      address,
      timezone: timezone ?? "UTC",
      subscriptionPlan: subscriptionPlan ?? "starter",
    }).returning();
    res.status(201).json({ ...business, createdAt: business.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create business");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId", async (req, res) => {
  try {
    const id = parseInt(req.params.businessId);
    const [business] = await db.select().from(businessesTable).where(eq(businessesTable.id, id));
    if (!business) return res.status(404).json({ error: "Business not found" });
    res.json({ ...business, createdAt: business.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get business");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId", async (req, res) => {
  try {
    const id = parseInt(req.params.businessId);
    const { businessName, industry, email, phone, address, timezone, subscriptionPlan } = req.body;
    const updates: Record<string, unknown> = {};
    if (businessName !== undefined) updates.businessName = businessName;
    if (industry !== undefined) updates.industry = industry;
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (timezone !== undefined) updates.timezone = timezone;
    if (subscriptionPlan !== undefined) updates.subscriptionPlan = subscriptionPlan;

    const [business] = await db.update(businessesTable).set(updates).where(eq(businessesTable.id, id)).returning();
    if (!business) return res.status(404).json({ error: "Business not found" });
    res.json({ ...business, createdAt: business.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update business");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/businesses/:businessId", async (req, res) => {
  try {
    const id = parseInt(req.params.businessId);
    await db.delete(businessesTable).where(eq(businessesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete business");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
