import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, customersTable, conversationsTable, servicesTable } from "@workspace/db";
import { eq, and, gte, sql, count } from "drizzle-orm";

const router: IRouter = Router();

// Dashboard stats
router.get("/businesses/:businessId/analytics/dashboard", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const today = new Date().toISOString().split("T")[0];

    const allAppointments = await db.select().from(appointmentsTable)
      .where(eq(appointmentsTable.businessId, businessId));

    const todayAppts = allAppointments.filter(a => a.appointmentDate === today);
    const todayAppointments = todayAppts.filter(a => a.status !== "cancelled").length;
    const cancelledToday = todayAppts.filter(a => a.status === "cancelled").length;
    const completedToday = todayAppts.filter(a => a.status === "completed").length;

    const now = new Date();
    const upcomingAppointments = allAppointments.filter(a =>
      a.appointmentDate > today && a.status !== "cancelled"
    ).length;

    const totalBookings = allAppointments.length;

    const customers = await db.select().from(customersTable).where(eq(customersTable.businessId, businessId));
    const totalCustomers = customers.length;

    const conversations = await db.select().from(conversationsTable).where(eq(conversationsTable.businessId, businessId));
    const totalConversations = conversations.length;
    const missedEnquiries = conversations.filter(c => c.outcome === "missed").length;

    const services = await db.select().from(servicesTable).where(eq(servicesTable.businessId, businessId));
    const serviceMap = new Map(services.map(s => [s.id, parseFloat(s.price)]));

    const revenueEstimate = allAppointments
      .filter(a => a.status === "completed")
      .reduce((sum, a) => sum + (serviceMap.get(a.serviceId) ?? 0), 0);

    const bookedConvs = conversations.filter(c => c.outcome === "booked").length;
    const conversionRate = totalConversations > 0 ? Math.round((bookedConvs / totalConversations) * 100) : 0;

    res.json({
      todayAppointments,
      upcomingAppointments,
      totalCustomers,
      totalBookings,
      totalConversations,
      missedEnquiries,
      revenueEstimate,
      conversionRate,
      cancelledToday,
      completedToday,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Bookings trend (last 30 days)
router.get("/businesses/:businessId/analytics/bookings-trend", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointments = await db.select().from(appointmentsTable)
      .where(eq(appointmentsTable.businessId, businessId));

    const countByDate: Record<string, number> = {};
    const days = 30;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      countByDate[dateStr] = 0;
    }

    appointments.forEach(a => {
      if (countByDate[a.appointmentDate] !== undefined) {
        countByDate[a.appointmentDate]++;
      }
    });

    const trend = Object.entries(countByDate).map(([date, count]) => ({ date, count }));
    res.json(trend);
  } catch (err) {
    req.log.error({ err }, "Failed to get bookings trend");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Top services
router.get("/businesses/:businessId/analytics/top-services", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointments = await db.select().from(appointmentsTable)
      .where(eq(appointmentsTable.businessId, businessId));
    const services = await db.select().from(servicesTable).where(eq(servicesTable.businessId, businessId));

    const serviceMap = new Map(services.map(s => [s.id, { name: s.serviceName, price: parseFloat(s.price) }]));
    const stats: Record<number, { serviceName: string; count: number; revenue: number }> = {};

    appointments.forEach(a => {
      const svc = serviceMap.get(a.serviceId);
      if (!svc) return;
      if (!stats[a.serviceId]) stats[a.serviceId] = { serviceName: svc.name, count: 0, revenue: 0 };
      stats[a.serviceId].count++;
      if (a.status === "completed") stats[a.serviceId].revenue += svc.price;
    });

    const result = Object.entries(stats)
      .map(([id, s]) => ({ serviceId: parseInt(id), ...s }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get top services");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Busiest hours
router.get("/businesses/:businessId/analytics/busiest-hours", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const appointments = await db.select().from(appointmentsTable)
      .where(eq(appointmentsTable.businessId, businessId));

    const hourCounts: Record<number, number> = {};
    for (let h = 0; h < 24; h++) hourCounts[h] = 0;

    appointments.forEach(a => {
      const hour = parseInt((a.appointmentTime ?? "00:00").split(":")[0]);
      if (!isNaN(hour)) hourCounts[hour]++;
    });

    const result = Object.entries(hourCounts).map(([hour, count]) => ({ hour: parseInt(hour), count }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get busiest hours");
    res.status(500).json({ error: "Internal server error" });
  }
});

// AI performance
router.get("/businesses/:businessId/analytics/ai-performance", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const conversations = await db.select().from(conversationsTable).where(eq(conversationsTable.businessId, businessId));

    const totalConversations = conversations.length;
    const successfulBookings = conversations.filter(c => c.outcome === "booked").length;
    const conversionRate = totalConversations > 0 ? Math.round((successfulBookings / totalConversations) * 100) : 0;
    const avgResponseTime = 1.8; // simulated

    const intentMap: Record<string, number> = {};
    conversations.forEach(c => {
      if (c.intent) {
        intentMap[c.intent] = (intentMap[c.intent] ?? 0) + 1;
      }
    });
    const intentBreakdown = Object.entries(intentMap).map(([intent, count]) => ({ intent, count }));

    res.json({ totalConversations, successfulBookings, conversionRate, avgResponseTime, intentBreakdown });
  } catch (err) {
    req.log.error({ err }, "Failed to get AI performance");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
