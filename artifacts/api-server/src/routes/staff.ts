import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { staffTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/staff", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const staff = await db.select().from(staffTable)
      .where(eq(staffTable.businessId, businessId))
      .orderBy(staffTable.name);
    res.json(staff.map(s => ({ ...s, createdAt: s.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Failed to list staff");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/staff", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { name, phone, email, role, workingHours } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const [staff] = await db.insert(staffTable).values({
      businessId, name, phone, email,
      role: role ?? "staff",
      workingHours,
    }).returning();
    res.status(201).json({ ...staff, createdAt: staff.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to create staff");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId/staff/:staffId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const staffId = parseInt(req.params.staffId);
    const [staff] = await db.select().from(staffTable)
      .where(and(eq(staffTable.businessId, businessId), eq(staffTable.id, staffId)));
    if (!staff) return res.status(404).json({ error: "Staff member not found" });
    res.json({ ...staff, createdAt: staff.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to get staff");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/staff/:staffId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const staffId = parseInt(req.params.staffId);
    const { name, phone, email, role, workingHours } = req.body;
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (role !== undefined) updates.role = role;
    if (workingHours !== undefined) updates.workingHours = workingHours;
    const [staff] = await db.update(staffTable).set(updates)
      .where(and(eq(staffTable.businessId, businessId), eq(staffTable.id, staffId))).returning();
    if (!staff) return res.status(404).json({ error: "Staff member not found" });
    res.json({ ...staff, createdAt: staff.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Failed to update staff");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/businesses/:businessId/staff/:staffId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const staffId = parseInt(req.params.staffId);
    await db.delete(staffTable).where(and(eq(staffTable.businessId, businessId), eq(staffTable.id, staffId)));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete staff");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
