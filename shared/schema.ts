import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const googleSheets = pgTable("google_sheets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sheetUrl: text("sheet_url").notNull(),
  sheetId: text("sheet_id").notNull(),
  sheetName: text("sheet_name").notNull(),
  contacts: jsonb("contacts").notNull().$type<Array<{ name: string; number: string }>>(),
  connectedAt: timestamp("connected_at").defaultNow().notNull(),
});

export const botConfigs = pgTable("bot_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  apiToken: text("api_token").notNull(),
  fromNumber: text("from_number").notNull(),
  sheetId: varchar("sheet_id").notNull().references(() => googleSheets.id, { onDelete: "cascade" }),
  messageSteps: jsonb("message_steps").notNull().$type<MessageStep[]>(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'location';

export interface MessageStep {
  id: string;
  type: MessageType;
  order: number;
  data: TextMessageData | ImageMessageData | VideoMessageData | AudioMessageData | DocumentMessageData | LocationMessageData;
}

export interface TextMessageData {
  text: string;
}

export interface ImageMessageData {
  imageUrl: string;
  caption?: string;
}

export interface VideoMessageData {
  videoUrl: string;
  caption?: string;
}

export interface AudioMessageData {
  aacUrl: string;
}

export interface DocumentMessageData {
  docUrl: string;
  caption?: string;
}

export interface LocationMessageData {
  lat: number;
  long: number;
  title?: string;
}

// Insert schemas
export const insertUserSchema = createInsertSchema(users, {
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
}).pick({
  email: true,
  password: true,
});

export const insertGoogleSheetSchema = createInsertSchema(googleSheets, {
  sheetUrl: z.string().url("Invalid sheet URL"),
}).pick({
  sheetUrl: true,
});

export const insertBotConfigSchema = z.object({
  apiToken: z.string().min(1, "API token is required"),
  fromNumber: z.string().min(1, "From number is required"),
  sheetId: z.string().min(1, "Sheet selection is required"),
  messageSteps: z.array(z.object({
    id: z.string(),
    type: z.enum(['text', 'image', 'video', 'audio', 'document', 'location']),
    order: z.number(),
    data: z.any(),
  })).min(1, "At least one message step is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type GoogleSheet = typeof googleSheets.$inferSelect;
export type BotConfig = typeof botConfigs.$inferSelect;
export type InsertGoogleSheet = z.infer<typeof insertGoogleSheetSchema>;
export type InsertBotConfig = z.infer<typeof insertBotConfigSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
