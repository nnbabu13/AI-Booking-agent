import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { aiConfigTable, faqsTable, servicesTable, staffTable, appointmentsTable, conversationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// Mock AI simulation engine
function detectIntent(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("book") || lower.includes("appointment") || lower.includes("schedule") || lower.includes("reserve")) return "book_appointment";
  if (lower.includes("cancel")) return "cancel_appointment";
  if (lower.includes("reschedule") || lower.includes("change") || lower.includes("move")) return "reschedule_appointment";
  if (lower.includes("available") || lower.includes("slot") || lower.includes("time") || lower.includes("when")) return "check_availability";
  if (lower.includes("price") || lower.includes("cost") || lower.includes("how much") || lower.includes("fee")) return "faq_pricing";
  if (lower.includes("hour") || lower.includes("open") || lower.includes("close")) return "faq_hours";
  if (lower.includes("park") || lower.includes("parking")) return "faq_parking";
  if (lower.includes("cancel policy") || lower.includes("refund")) return "faq_cancellation";
  return "general_enquiry";
}

function generateResponse(
  intent: string,
  message: string,
  services: { serviceName: string; price: string; durationMinutes: number }[],
  personality: string,
  faqs: { question: string; answer: string }[],
): { response: string; outcome: string; appointmentCreated: boolean; appointmentDetails: Record<string, string> | null } {
  const tone = personality === "luxury" ? "We would be delighted to assist you."
    : personality === "friendly" ? "Great question!"
    : personality === "casual" ? "Sure thing!"
    : "Thank you for contacting us.";

  if (intent === "book_appointment") {
    const service = services[0];
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 2);
    const dateStr = nextDate.toISOString().split("T")[0];
    return {
      response: `${tone} I'd be happy to book an appointment for you. We have availability for ${service?.serviceName ?? "your requested service"} on ${dateStr} at 10:00 AM. The session lasts ${service?.durationMinutes ?? 60} minutes. Shall I confirm this booking for you?`,
      outcome: "booked",
      appointmentCreated: true,
      appointmentDetails: {
        customerName: "New Customer",
        date: dateStr,
        time: "10:00",
        service: service?.serviceName ?? "General Service",
      },
    };
  }

  if (intent === "cancel_appointment") {
    return {
      response: `${tone} I can help you cancel your appointment. Could you please provide your name and appointment date? Once confirmed, we'll cancel it and send you a confirmation.`,
      outcome: "cancelled",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  if (intent === "reschedule_appointment") {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 3);
    return {
      response: `${tone} I'd be happy to reschedule your appointment. We have availability on ${nextDate.toISOString().split("T")[0]} at 2:00 PM. Would that work for you?`,
      outcome: "rescheduled",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  if (intent === "check_availability") {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 1);
    return {
      response: `${tone} We have the following slots available tomorrow (${nextDate.toISOString().split("T")[0]}): 9:00 AM, 11:00 AM, 2:00 PM, and 4:00 PM. Which would you prefer?`,
      outcome: "faq_answered",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  if (intent === "faq_pricing") {
    const priceList = services.length > 0
      ? services.slice(0, 3).map(s => `${s.serviceName}: $${parseFloat(s.price).toFixed(2)}`).join(", ")
      : "Please contact us for pricing details.";
    return {
      response: `${tone} Here is our pricing: ${priceList}. Would you like to book an appointment?`,
      outcome: "faq_answered",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  if (intent === "faq_hours") {
    const faq = faqs.find(f => f.question.toLowerCase().includes("hour") || f.question.toLowerCase().includes("open"));
    return {
      response: `${tone} ${faq?.answer ?? "Our business hours are Monday to Friday 9:00 AM - 6:00 PM, and Saturday 10:00 AM - 4:00 PM. We are closed on Sundays."}`,
      outcome: "faq_answered",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  const matchedFaq = faqs.find(f =>
    message.toLowerCase().split(" ").some(w => f.question.toLowerCase().includes(w) && w.length > 3)
  );

  if (matchedFaq) {
    return {
      response: `${tone} ${matchedFaq.answer}`,
      outcome: "faq_answered",
      appointmentCreated: false,
      appointmentDetails: null,
    };
  }

  return {
    response: `${tone} I'm here to help with bookings, availability checks, and general enquiries. Could you please clarify what you need assistance with today?`,
    outcome: "missed",
    appointmentCreated: false,
    appointmentDetails: null,
  };
}

router.post("/businesses/:businessId/simulate", async (req, res) => {
  try {
    const businessId = parseInt(req.params.businessId);
    const { customerMessage, customerPhone, customerName, mode } = req.body;
    if (!customerMessage) return res.status(400).json({ error: "customerMessage is required" });

    const [config] = await db.select().from(aiConfigTable).where(eq(aiConfigTable.businessId, businessId));
    const services = await db.select().from(servicesTable).where(eq(servicesTable.businessId, businessId));
    const faqs = await db.select().from(faqsTable).where(eq(faqsTable.businessId, businessId));

    const personality = config?.personality ?? "professional";
    const intent = detectIntent(customerMessage);

    const processingSteps = [
      { step: "Speech-to-Text (Mock)", result: mode === "voice_transcript" ? `Transcribed: "${customerMessage}"` : "Direct text input received" },
      { step: "Intent Detection (Mock NLP)", result: `Detected intent: ${intent.replace(/_/g, " ")}` },
      { step: "Context Retrieval", result: `Loaded ${services.length} services, ${faqs.length} FAQs, personality: ${personality}` },
      { step: "Language Model (Mock LLM)", result: "Generating response based on business context..." },
    ];

    const { response, outcome, appointmentCreated, appointmentDetails } = generateResponse(
      intent, customerMessage, services.map(s => ({ ...s, price: s.price })), personality, faqs,
    );

    processingSteps.push({ step: "Response Generation", result: `Outcome: ${outcome}` });

    // Log the conversation
    await db.insert(conversationsTable).values({
      businessId,
      customerName: customerName ?? "Simulated Customer",
      customerPhone: customerPhone ?? "+1-555-0000",
      transcript: `Customer: ${customerMessage}\nAI: ${response}`,
      intent,
      outcome,
    });

    if (appointmentCreated && appointmentDetails && services.length > 0) {
      processingSteps.push({ step: "Booking Engine", result: `Appointment created for ${appointmentDetails.date} at ${appointmentDetails.time}` });
    }

    const transcript = `[${mode === "voice_transcript" ? "Voice" : "Text"}] ${new Date().toLocaleTimeString()}\nCustomer: ${customerMessage}\nAI Receptionist: ${response}`;

    res.json({
      aiResponse: response,
      intent,
      outcome,
      appointmentCreated,
      appointmentDetails: appointmentCreated ? appointmentDetails : null,
      transcript,
      processingSteps,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to simulate call");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
