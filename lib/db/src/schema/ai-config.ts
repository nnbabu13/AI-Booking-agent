import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { businessesTable } from "./businesses";

export const aiConfigTable = pgTable("ai_config", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull().unique().references(() => businessesTable.id, { onDelete: "cascade" }),
  businessDescription: text("business_description"),
  openingHours: text("opening_hours"),
  personality: text("personality").default("professional"),
  customInstructions: text("custom_instructions"),
  greetingMessage: text("greeting_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiConfigSchema = createInsertSchema(aiConfigTable).omit({ id: true, createdAt: true });
export type InsertAiConfig = z.infer<typeof insertAiConfigSchema>;
export type AiConfig = typeof aiConfigTable.$inferSelect;
