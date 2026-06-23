import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, servicesTable, staffTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/businesses/:businessId/appointments", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const rows = await db
      .select({
        appointment: appointmentsTable,
        serviceName: servicesTable.serviceName,
        staffName: staffTable.name,
      })
      .from(appointmentsTable)
      .leftJoin(servicesTable, eq(appointmentsTable.serviceId, servicesTable.id))
      .leftJoin(staffTable, eq(appointmentsTable.staffId, staffTable.id))
      .where(eq(appointmentsTable.businessId, businessId))
      .orderBy(appointmentsTable.appointmentDate, appointmentsTable.appointmentTime);

    res.json(rows.map(r => ({
      ...r.appointment,
      serviceName: r.serviceName ?? null,
      staffName: r.staffName ?? null,
      createdAt: r.appointment.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list appointments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/businesses/:businessId/appointments", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { customerName, customerPhone, customerEmail, serviceId, staffId, appointmentDate, appointmentTime, status, notes } = req.body;
    if (!customerName || !customerPhone || !serviceId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({ error: "customerName, customerPhone, serviceId, appointmentDate, appointmentTime are required" });
    }
    const [appointment] = await db.insert(appointmentsTable).values({
      businessId, customerName, customerPhone, customerEmail,
      serviceId: parseInt(serviceId),
      staffId: staffId ? parseInt(staffId) : null,
      appointmentDate, appointmentTime,
      status: status ?? "scheduled",
      notes,
    }).returning();

    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, appointment.serviceId));
    const staffRow = appointment.staffId
      ? (await db.select().from(staffTable).where(eq(staffTable.id, appointment.staffId)))[0]
      : null;

    res.status(201).json({
      ...appointment,
      serviceName: service?.serviceName ?? null,
      staffName: staffRow?.name ?? null,
      createdAt: appointment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId/appointments/:appointmentId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointmentId = parseInt(req.params.appointmentId);
    const [row] = await db
      .select({
        appointment: appointmentsTable,
        serviceName: servicesTable.serviceName,
        staffName: staffTable.name,
      })
      .from(appointmentsTable)
      .leftJoin(servicesTable, eq(appointmentsTable.serviceId, servicesTable.id))
      .leftJoin(staffTable, eq(appointmentsTable.staffId, staffTable.id))
      .where(and(eq(appointmentsTable.businessId, businessId), eq(appointmentsTable.id, appointmentId)));
    if (!row) return res.status(404).json({ error: "Appointment not found" });
    res.json({
      ...row.appointment,
      serviceName: row.serviceName ?? null,
      staffName: row.staffName ?? null,
      createdAt: row.appointment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/appointments/:appointmentId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointmentId = parseInt(req.params.appointmentId);
    const { customerName, customerPhone, customerEmail, serviceId, staffId, appointmentDate, appointmentTime, status, notes } = req.body;
    const updates: Record<string, unknown> = {};
    if (customerName !== undefined) updates.customerName = customerName;
    if (customerPhone !== undefined) updates.customerPhone = customerPhone;
    if (customerEmail !== undefined) updates.customerEmail = customerEmail;
    if (serviceId !== undefined) updates.serviceId = parseInt(serviceId);
    if (staffId !== undefined) updates.staffId = staffId ? parseInt(staffId) : null;
    if (appointmentDate !== undefined) updates.appointmentDate = appointmentDate;
    if (appointmentTime !== undefined) updates.appointmentTime = appointmentTime;
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    const [appointment] = await db.update(appointmentsTable).set(updates)
      .where(and(eq(appointmentsTable.businessId, businessId), eq(appointmentsTable.id, appointmentId))).returning();
    if (!appointment) return res.status(404).json({ error: "Appointment not found" });

    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, appointment.serviceId));
    const staffRow = appointment.staffId
      ? (await db.select().from(staffTable).where(eq(staffTable.id, appointment.staffId)))[0]
      : null;

    res.json({
      ...appointment,
      serviceName: service?.serviceName ?? null,
      staffName: staffRow?.name ?? null,
      createdAt: appointment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/businesses/:businessId/appointments/:appointmentId", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointmentId = parseInt(req.params.appointmentId);
    await db.delete(appointmentsTable).where(and(eq(appointmentsTable.businessId, businessId), eq(appointmentsTable.id, appointmentId)));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete appointment");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
