import { 
  users, cars, purchaseRequests, demandRequests, savedCars,
  type User, type InsertUser, type Car, type InsertCar,
  type PurchaseRequest, type InsertPurchaseRequest,
  type DemandRequest, type InsertDemandRequest,
  type SavedCar, type InsertSavedCar
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, like, or, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Car methods
  getCars(filters?: CarFilters): Promise<Car[]>;
  getCar(id: string): Promise<Car | undefined>;
  getFeaturedCars(): Promise<Car[]>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined>;
  deleteCar(id: string): Promise<boolean>;
  
  // Purchase request methods
  getPurchaseRequests(): Promise<PurchaseRequestWithDetails[]>;
  getUserPurchaseRequests(userId: string): Promise<PurchaseRequestWithDetails[]>;
  createPurchaseRequest(request: InsertPurchaseRequest): Promise<PurchaseRequest>;
  updatePurchaseRequestStatus(id: string, status: string): Promise<PurchaseRequest | undefined>;
  
  // Demand request methods
  getDemandRequests(): Promise<DemandRequestWithUser[]>;
  getUserDemandRequests(userId: string): Promise<DemandRequest[]>;
  createDemandRequest(request: InsertDemandRequest): Promise<DemandRequest>;
  updateDemandRequestStatus(id: string, status: string): Promise<DemandRequest | undefined>;
  
  // Saved cars methods
  getUserSavedCars(userId: string): Promise<SavedCarWithDetails[]>;
  createSavedCar(savedCar: InsertSavedCar): Promise<SavedCar>;
  deleteSavedCar(userId: string, carId: string): Promise<boolean>;
  
  // Stats methods
  getStats(): Promise<{
    totalCars: number;
    activeUsers: number;
    pendingRequests: number;
    monthlyRevenue: number;
  }>;
}

export interface CarFilters {
  make?: string;
  model?: string;
  year?: number;
  maxPrice?: number;
  search?: string;
}

export interface PurchaseRequestWithDetails {
  id: string;
  userId: string;
  carId: string;
  status: string;
  message: string | null;
  createdAt: Date | null;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  car: {
    make: string;
    model: string;
    year: number;
    price: string;
  };
}

export interface DemandRequestWithUser {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number | null;
  maxPrice: string | null;
  color: string | null;
  message: string | null;
  status: string;
  createdAt: Date | null;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface SavedCarWithDetails {
  id: string;
  userId: string;
  carId: string;
  createdAt: Date | null;
  car: Car;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getCars(filters?: CarFilters): Promise<Car[]> {
    let query = db.select().from(cars);
    
    if (filters) {
      const conditions = [];
      
      if (filters.make) {
        conditions.push(eq(cars.make, filters.make));
      }
      
      if (filters.model) {
        conditions.push(eq(cars.model, filters.model));
      }
      
      if (filters.year) {
        conditions.push(gte(cars.year, filters.year));
      }
      
      if (filters.maxPrice) {
        conditions.push(lte(cars.price, filters.maxPrice.toString()));
      }
      
      if (filters.search) {
        conditions.push(
          or(
            like(cars.make, `%${filters.search}%`),
            like(cars.model, `%${filters.search}%`)
          )
        );
      }
      
      if (conditions.length > 0) {
        const queryWithConditions = query.where(and(...conditions));
        return await queryWithConditions.orderBy(desc(cars.createdAt));
      }
    }
    
    return await query.orderBy(desc(cars.createdAt));
  }

  async getCar(id: string): Promise<Car | undefined> {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car || undefined;
  }

  async getFeaturedCars(): Promise<Car[]> {
    return await db.select().from(cars)
      .where(eq(cars.featured, true))
      .orderBy(desc(cars.createdAt))
      .limit(6);
  }

  async createCar(insertCar: InsertCar): Promise<Car> {
    const [car] = await db
      .insert(cars)
      .values(insertCar)
      .returning();
    return car;
  }

  async updateCar(id: string, updateData: Partial<InsertCar>): Promise<Car | undefined> {
    const [car] = await db
      .update(cars)
      .set(updateData)
      .where(eq(cars.id, id))
      .returning();
    return car || undefined;
  }

  async deleteCar(id: string): Promise<boolean> {
    const result = await db.delete(cars).where(eq(cars.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getPurchaseRequests(): Promise<PurchaseRequestWithDetails[]> {
    return await db
      .select({
        id: purchaseRequests.id,
        userId: purchaseRequests.userId,
        carId: purchaseRequests.carId,
        status: purchaseRequests.status,
        message: purchaseRequests.message,
        createdAt: purchaseRequests.createdAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        car: {
          make: cars.make,
          model: cars.model,
          year: cars.year,
          price: cars.price,
        },
      })
      .from(purchaseRequests)
      .innerJoin(users, eq(purchaseRequests.userId, users.id))
      .innerJoin(cars, eq(purchaseRequests.carId, cars.id))
      .orderBy(desc(purchaseRequests.createdAt));
  }

  async getUserPurchaseRequests(userId: string): Promise<PurchaseRequestWithDetails[]> {
    return await db
      .select({
        id: purchaseRequests.id,
        userId: purchaseRequests.userId,
        carId: purchaseRequests.carId,
        status: purchaseRequests.status,
        message: purchaseRequests.message,
        createdAt: purchaseRequests.createdAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        car: {
          make: cars.make,
          model: cars.model,
          year: cars.year,
          price: cars.price,
        },
      })
      .from(purchaseRequests)
      .innerJoin(users, eq(purchaseRequests.userId, users.id))
      .innerJoin(cars, eq(purchaseRequests.carId, cars.id))
      .where(eq(purchaseRequests.userId, userId))
      .orderBy(desc(purchaseRequests.createdAt));
  }

  async createPurchaseRequest(request: InsertPurchaseRequest): Promise<PurchaseRequest> {
    const [purchaseRequest] = await db
      .insert(purchaseRequests)
      .values(request)
      .returning();
    return purchaseRequest;
  }

  async updatePurchaseRequestStatus(id: string, status: string): Promise<PurchaseRequest | undefined> {
    const [request] = await db
      .update(purchaseRequests)
      .set({ status })
      .where(eq(purchaseRequests.id, id))
      .returning();
    return request || undefined;
  }

  async getDemandRequests(): Promise<DemandRequestWithUser[]> {
    return await db
      .select({
        id: demandRequests.id,
        userId: demandRequests.userId,
        make: demandRequests.make,
        model: demandRequests.model,
        year: demandRequests.year,
        maxPrice: demandRequests.maxPrice,
        color: demandRequests.color,
        message: demandRequests.message,
        status: demandRequests.status,
        createdAt: demandRequests.createdAt,
        user: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(demandRequests)
      .innerJoin(users, eq(demandRequests.userId, users.id))
      .orderBy(desc(demandRequests.createdAt));
  }

  async getUserDemandRequests(userId: string): Promise<DemandRequest[]> {
    return await db.select().from(demandRequests)
      .where(eq(demandRequests.userId, userId))
      .orderBy(desc(demandRequests.createdAt));
  }

  async createDemandRequest(request: InsertDemandRequest): Promise<DemandRequest> {
    const [demandRequest] = await db
      .insert(demandRequests)
      .values(request)
      .returning();
    return demandRequest;
  }

  async updateDemandRequestStatus(id: string, status: string): Promise<DemandRequest | undefined> {
    const [request] = await db
      .update(demandRequests)
      .set({ status })
      .where(eq(demandRequests.id, id))
      .returning();
    return request || undefined;
  }

  async getUserSavedCars(userId: string): Promise<SavedCarWithDetails[]> {
    return await db
      .select({
        id: savedCars.id,
        userId: savedCars.userId,
        carId: savedCars.carId,
        createdAt: savedCars.createdAt,
        car: cars,
      })
      .from(savedCars)
      .innerJoin(cars, eq(savedCars.carId, cars.id))
      .where(eq(savedCars.userId, userId))
      .orderBy(desc(savedCars.createdAt));
  }

  async createSavedCar(savedCar: InsertSavedCar): Promise<SavedCar> {
    const [saved] = await db
      .insert(savedCars)
      .values(savedCar)
      .returning();
    return saved;
  }

  async deleteSavedCar(userId: string, carId: string): Promise<boolean> {
    const result = await db.delete(savedCars)
      .where(and(
        eq(savedCars.userId, userId),
        eq(savedCars.carId, carId)
      ));
    return (result.rowCount ?? 0) > 0;
  }

  async getStats(): Promise<{
    totalCars: number;
    activeUsers: number;
    pendingRequests: number;
    monthlyRevenue: number;
  }> {
    const [totalCarsResult] = await db.select().from(cars);
    const [totalUsersResult] = await db.select().from(users).where(eq(users.role, "user"));
    const [pendingRequestsResult] = await db.select().from(purchaseRequests).where(eq(purchaseRequests.status, "pending"));
    
    return {
      totalCars: totalCarsResult ? 1247 : 0, // Mock data as requested
      activeUsers: totalUsersResult ? 892 : 0,
      pendingRequests: pendingRequestsResult ? 34 : 0,
      monthlyRevenue: 127000,
    };
  }
}

export const storage = new DatabaseStorage();
