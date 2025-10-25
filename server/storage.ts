import {
  type User,
  type InsertUser,
  type GoogleSheet,
  type BotConfig,
  type InsertBotConfig,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getGoogleSheetsByUserId(userId: string): Promise<GoogleSheet[]>;
  getGoogleSheetById(id: string): Promise<GoogleSheet | undefined>;
  createGoogleSheet(sheet: Omit<GoogleSheet, 'id' | 'connectedAt'>): Promise<GoogleSheet>;
  deleteGoogleSheet(id: string): Promise<void>;
  
  getBotConfigByUserId(userId: string): Promise<BotConfig | undefined>;
  createOrUpdateBotConfig(config: InsertBotConfig & { userId: string }): Promise<BotConfig>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private googleSheets: Map<string, GoogleSheet>;
  private botConfigs: Map<string, BotConfig>;

  constructor() {
    this.users = new Map();
    this.googleSheets = new Map();
    this.botConfigs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getGoogleSheetsByUserId(userId: string): Promise<GoogleSheet[]> {
    return Array.from(this.googleSheets.values()).filter(
      (sheet) => sheet.userId === userId,
    );
  }

  async getGoogleSheetById(id: string): Promise<GoogleSheet | undefined> {
    return this.googleSheets.get(id);
  }

  async createGoogleSheet(sheet: Omit<GoogleSheet, 'id' | 'connectedAt'>): Promise<GoogleSheet> {
    const id = randomUUID();
    const newSheet: GoogleSheet = {
      ...sheet,
      id,
      connectedAt: new Date(),
    };
    this.googleSheets.set(id, newSheet);
    return newSheet;
  }

  async deleteGoogleSheet(id: string): Promise<void> {
    this.googleSheets.delete(id);
    
    const configs = Array.from(this.botConfigs.values()).filter(
      (config) => config.sheetId === id,
    );
    configs.forEach((config) => this.botConfigs.delete(config.id));
  }

  async getBotConfigByUserId(userId: string): Promise<BotConfig | undefined> {
    return Array.from(this.botConfigs.values()).find(
      (config) => config.userId === userId,
    );
  }

  async createOrUpdateBotConfig(config: InsertBotConfig & { userId: string }): Promise<BotConfig> {
    const existing = await this.getBotConfigByUserId(config.userId);
    
    if (existing) {
      const updated: BotConfig = {
        ...existing,
        ...config,
        updatedAt: new Date(),
      };
      this.botConfigs.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const newConfig: BotConfig = {
      ...config,
      id,
      updatedAt: new Date(),
    };
    this.botConfigs.set(id, newConfig);
    return newConfig;
  }
}

export const storage = new MemStorage();
