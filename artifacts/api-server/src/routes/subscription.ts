import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { businessesTable, appointmentsTable, conversationsTable, staffTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const PLAN_LIMITS = {
  starter: { appointments: 100, conversations: 50, staff: 3 },
  growth: { appointments: 500, conversations: 250, staff: 10 },
  professional: { appointments: 9999, conversations: 9999, staff: 50 },
};

const PLAN_FEATURES = {
  starter: ["Up to 100 appointments/mo", "50 AI conversations/mo", "3 staff members", "Basic analytics", "Email support"],
  growth: ["Up to 500 appointments/mo", "250 AI conversations/mo", "10 staff members", "Advanced analytics", "Priority support", "Custom AI personality"],
  professional: ["Unlimited appointments", "Unlimited AI conversations", "50 staff members", "Full analytics suite", "Dedicated support", "Custom AI instructions", "API access"],
};

const router: IRouter = Router();

router.get("/businesses/:businessId/subscription", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const [business] = await db.select().from(businessesTable).where(eq(businessesTable.id, businessId));
    if (!business) return res.status(404).json({ error: "Business not found" });

    const plan = (business.subscriptionPlan as keyof typeof PLAN_FEATURES) ?? "starter";
    res.json({
      businessId,
      plan,
      status: "active",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      features: PLAN_FEATURES[plan] ?? PLAN_FEATURES.starter,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get subscription");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/businesses/:businessId/subscription", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { plan } = req.body;
    if (!["starter", "growth", "professional"].includes(plan)) {
      return res.status(400).json({ error: "Invalid plan" });
    }
    const [business] = await db.update(businessesTable)
      .set({ subscriptionPlan: plan })
      .where(eq(businessesTable.id, businessId))
      .returning();
    if (!business) return res.status(404).json({ error: "Business not found" });

    res.json({
      businessId,
      plan,
      status: "active",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      features: PLAN_FEATURES[plan as keyof typeof PLAN_FEATURES],
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update subscription");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/businesses/:businessId/subscription/usage", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const [business] = await db.select().from(businessesTable).where(eq(businessesTable.id, businessId));
    if (!business) return res.status(404).json({ error: "Business not found" });

    const plan = (business.subscriptionPlan as keyof typeof PLAN_LIMITS) ?? "starter";
    const limits = PLAN_LIMITS[plan] ?? PLAN_LIMITS.starter;

    // Count this month's usage
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];

    const appointments = await db.select().from(appointmentsTable).where(eq(appointmentsTable.businessId, businessId));
    const appointmentsUsed = appointments.filter(a => a.appointmentDate >= monthStart).length;

    const conversations = await db.select().from(conversationsTable).where(eq(conversationsTable.businessId, businessId));
    const conversationsUsed = conversations.filter(c => c.createdAt >= new Date(monthStart)).length;

    const staff = await db.select().from(staffTable).where(eq(staffTable.businessId, businessId));
    const staffUsed = staff.length;

    res.json({
      businessId,
      plan,
      appointmentsUsed,
      appointmentsLimit: limits.appointments,
      conversationsUsed,
      conversationsLimit: limits.conversations,
      staffUsed,
      staffLimit: limits.staff,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get subscription usage");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
