import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("user"), // 'user' or 'admin'
  createdAt: timestamp("created_at").defaultNow(),
});

export const cars = pgTable("cars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  mileage: integer("mileage").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  color: text("color").notNull(),
  auctionHouse: text("auction_house").notNull(), // 'Copart', 'IAAI', etc.
  location: text("location").notNull(),
  imageUrl: text("image_url"),
  description: text("description"),
  status: text("status").notNull().default("available"), // 'available', 'sold', 'pending'
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchaseRequests = pgTable("purchase_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  carId: varchar("car_id").notNull().references(() => cars.id),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'declined'
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const demandRequests = pgTable("demand_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year"),
  maxPrice: decimal("max_price", { precision: 10, scale: 2 }),
  color: text("color"),
  message: text("message"),
  status: text("status").notNull().default("pending"), // 'pending', 'fulfilled', 'declined'
  createdAt: timestamp("created_at").defaultNow(),
});

export const savedCars = pgTable("saved_cars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  carId: varchar("car_id").notNull().references(() => cars.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  purchaseRequests: many(purchaseRequests),
  demandRequests: many(demandRequests),
  savedCars: many(savedCars),
}));

export const carsRelations = relations(cars, ({ many }) => ({
  purchaseRequests: many(purchaseRequests),
  savedCars: many(savedCars),
}));

export const purchaseRequestsRelations = relations(purchaseRequests, ({ one }) => ({
  user: one(users, {
    fields: [purchaseRequests.userId],
    references: [users.id],
  }),
  car: one(cars, {
    fields: [purchaseRequests.carId],
    references: [cars.id],
  }),
}));

export const demandRequestsRelations = relations(demandRequests, ({ one }) => ({
  user: one(users, {
    fields: [demandRequests.userId],
    references: [users.id],
  }),
}));

export const savedCarsRelations = relations(savedCars, ({ one }) => ({
  user: one(users, {
    fields: [savedCars.userId],
    references: [users.id],
  }),
  car: one(cars, {
    fields: [savedCars.carId],
    references: [cars.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCarSchema = createInsertSchema(cars).omit({
  id: true,
  createdAt: true,
});

export const insertPurchaseRequestSchema = createInsertSchema(purchaseRequests).omit({
  id: true,
  createdAt: true,
});

export const insertDemandRequestSchema = createInsertSchema(demandRequests).omit({
  id: true,
  createdAt: true,
});

export const insertSavedCarSchema = createInsertSchema(savedCars).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Car = typeof cars.$inferSelect;
export type InsertCar = z.infer<typeof insertCarSchema>;
export type PurchaseRequest = typeof purchaseRequests.$inferSelect;
export type InsertPurchaseRequest = z.infer<typeof insertPurchaseRequestSchema>;
export type DemandRequest = typeof demandRequests.$inferSelect;
export type InsertDemandRequest = z.infer<typeof insertDemandRequestSchema>;
export type SavedCar = typeof savedCars.$inferSelect;
export type InsertSavedCar = z.infer<typeof insertSavedCarSchema>;
