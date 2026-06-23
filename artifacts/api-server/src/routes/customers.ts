import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { customersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/customers", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const customers = await db.select().from(customersTable)
      .where(eq(customersTable.businessId, businessId))
      .orderBy(customersTable.name);
    res.json(customers.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Failed to list customers");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/customers", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { name, phone, email } = req.body;
    if (!name || !phone) return res.status(400).json({ error: "name and phone are required" });
    const [customer] = await db.insert(customersTable).values({ businessId, name, phone, email }).returning();
    res.status(201).json({ ...customer, createdAt: customer.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create customer");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId/customers/:customerId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const customerId = parseInt(req.params.customerId);
    const [customer] = await db.select().from(customersTable)
      .where(and(eq(customersTable.businessId, businessId), eq(customersTable.id, customerId)));
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json({ ...customer, createdAt: customer.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get customer");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/customers/:customerId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const customerId = parseInt(req.params.customerId);
    const { name, phone, email, visitCount, lastVisit } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (visitCount !== undefined) updates.visitCount = visitCount;
    if (lastVisit !== undefined) updates.lastVisit = lastVisit;
    const [customer] = await db.update(customersTable).set(updates)
      .where(and(eq(customersTable.businessId, businessId), eq(customersTable.id, customerId))).returning();
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json({ ...customer, createdAt: customer.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update customer");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
