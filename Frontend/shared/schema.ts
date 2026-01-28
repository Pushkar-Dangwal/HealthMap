import { pgTable, text, serial, integer, boolean, timestamp, json, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles
export const UserRole = {
  ADMIN: 'admin',
  HOSPITAL: 'hospital',
  USER: 'user'
} as const;

// Hospital schema
export const hospitals = pgTable("hospitals", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  phone: text("phone"),
  email: text("email"),
  totalBeds: integer("total_beds").notNull().default(0),
  availableBeds: integer("available_beds").notNull().default(0),
  totalIcuBeds: integer("total_icu_beds").notNull().default(0),
  availableIcuBeds: integer("available_icu_beds").notNull().default(0),
  totalVentilators: integer("total_ventilators").notNull().default(0),
  availableVentilators: integer("available_ventilators").notNull().default(0),
  totalOxygenTanks: integer("total_oxygen_tanks").notNull().default(0),
  availableOxygenTanks: integer("available_oxygen_tanks").notNull().default(0),
  totalAmbulances: integer("total_ambulances").notNull().default(0),
  availableAmbulances: integer("available_ambulances").notNull().default(0),
  hasOxygenSupply: boolean("has_oxygen_supply").notNull().default(false),
  latitude: real("latitude"),
  longitude: real("longitude"),
  status: text("status"),
  distance: real("distance"),
  image: text("image"),
  website: text("website"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Resource Request schema
export const resourceRequests = pgTable("resource_requests", {
  id: serial("id").primaryKey(),
  requestorId: integer("requestor_id").notNull(),
  requestorName: text("requestor_name").notNull(),
  hospitalId: integer("hospital_id").notNull(),
  hospitalName: text("hospital_name").notNull(),
  resourceType: text("resource_type").notNull(),
  quantity: integer("quantity").notNull(),
  urgency: text("urgency").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("pending"), // pending, accepted, declined
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Statistics schema
export const statistics = pgTable("statistics", {
  id: serial("id").primaryKey(),
  totalHospitals: integer("total_hospitals").notNull().default(0),
  availableBeds: integer("available_beds").notNull().default(0),
  totalBeds: integer("total_beds").notNull().default(0),
  availableIcuBeds: integer("available_icu_beds").notNull().default(0),
  totalIcuBeds: integer("total_icu_beds").notNull().default(0),
  availableVentilators: integer("available_ventilators").notNull().default(0),
  totalVentilators: integer("total_ventilators").notNull().default(0),
  availableOxygenTanks: integer("available_oxygen_tanks").notNull().default(0),
  totalOxygenTanks: integer("total_oxygen_tanks").notNull().default(0),
  availableAmbulances: integer("available_ambulances").notNull().default(0),
  totalAmbulances: integer("total_ambulances").notNull().default(0),
  pendingRequests: integer("pending_requests").notNull().default(0),
  acceptedRequests: integer("accepted_requests").notNull().default(0),
  declinedRequests: integer("declined_requests").notNull().default(0),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Schema for user table (enhanced for authentication and roles)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default(UserRole.USER),
  hospitalId: integer("hospital_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert Schemas
export const insertHospitalSchema = createInsertSchema(hospitals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const resourceRequestSchema = createInsertSchema(resourceRequests).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStatisticsSchema = createInsertSchema(statistics).omit({
  id: true,
  lastUpdated: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type ResourceRequest = z.infer<typeof resourceRequestSchema>;
export type InsertStatistics = z.infer<typeof insertStatisticsSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Feedback schema
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  type: text("type").notNull(), // suggestion, bug, feature, other
  message: text("message").notNull(),
  status: text("status").notNull().default("new"), // new, reviewed, implemented, rejected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Create insert schema for feedback
export const feedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true
});

export type Hospital = typeof hospitals.$inferSelect;
export type Statistics = typeof statistics.$inferSelect;
export type ResourceRequestType = typeof resourceRequests.$inferSelect;
export type User = typeof users.$inferSelect;
export type FeedbackType = typeof feedback.$inferSelect;
export type Feedback = z.infer<typeof feedbackSchema>;
