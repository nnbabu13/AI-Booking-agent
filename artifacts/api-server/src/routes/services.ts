import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { servicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/services", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const services = await db.select().from(servicesTable)
      .where(eq(servicesTable.businessId, businessId))
      .orderBy(servicesTable.serviceName);
    res.json(services.map(s => ({
      ...s,
      price: parseFloat(s.price),
      createdAt: s.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list services");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/services", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { serviceName, durationMinutes, price, description } = req.body;
    if (!serviceName) return res.status(400).json({ error: "serviceName is required" });
    const [service] = await db.insert(servicesTable).values({
      businessId, serviceName,
      durationMinutes: durationMinutes ?? 60,
      price: String(price ?? 0),
      description,
    }).returning();
    res.status(201).json({ ...service, price: parseFloat(service.price), createdAt: service.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create service");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/services/:serviceId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const serviceId = parseInt(req.params.serviceId);
    const { serviceName, durationMinutes, price, description } = req.body;
    const updates: Record<string, unknown> = {};
    if (serviceName !== undefined) updates.serviceName = serviceName;
    if (durationMinutes !== undefined) updates.durationMinutes = durationMinutes;
    if (price !== undefined) updates.price = String(price);
    if (description !== undefined) updates.description = description;
    const [service] = await db.update(servicesTable).set(updates)
      .where(and(eq(servicesTable.businessId, businessId), eq(servicesTable.id, serviceId))).returning();
    if (!service) return res.status(404).json({ error: "Service not found" });
    res.json({ ...service, price: parseFloat(service.price), createdAt: service.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update service");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/businesses/:businessId/services/:serviceId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const serviceId = parseInt(req.params.serviceId);
    await db.delete(servicesTable).where(and(eq(servicesTable.businessId, businessId), eq(servicesTable.id, serviceId)));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete service");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
