import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { insertUserSchema, loginSchema, insertGoogleSheetSchema, insertBotConfigSchema, type MessageStep } from "@shared/schema";
import { fetchSheetData } from "./lib/googleSheets";
import axios from "axios";

const JWT_SECRET = process.env.SESSION_SECRET || "your-secret-key-change-in-production";

interface AuthRequest extends Request {
  userId?: string;
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        email: data.email,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        user: { id: user.id, email: user.email },
        token,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(data.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        user: { id: user.id, email: user.email },
        token,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Login failed' });
    }
  });

  app.get('/api/google-sheet/list', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const sheets = await storage.getGoogleSheetsByUserId(req.userId!);
      res.json(sheets);
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Failed to fetch sheets' });
    }
  });

  app.post('/api/google-sheet/connect', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertGoogleSheetSchema.parse(req.body);
      
      const sheetData = await fetchSheetData(data.sheetUrl);
      
      const sheet = await storage.createGoogleSheet({
        userId: req.userId!,
        sheetUrl: data.sheetUrl,
        sheetId: sheetData.sheetId,
        sheetName: sheetData.sheetName,
        contacts: sheetData.contacts,
      });

      res.json(sheet);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to connect sheet' });
    }
  });

  app.delete('/api/google-sheet/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const sheet = await storage.getGoogleSheetById(req.params.id);
      
      if (!sheet || sheet.userId !== req.userId) {
        return res.status(404).json({ message: 'Sheet not found' });
      }

      await storage.deleteGoogleSheet(req.params.id);
      res.json({ message: 'Sheet disconnected' });
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Failed to disconnect sheet' });
    }
  });

  app.get('/api/bot/config', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const config = await storage.getBotConfigByUserId(req.userId!);
      
      if (!config) {
        return res.json(null);
      }

      res.json(config);
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Failed to fetch config' });
    }
  });

  app.post('/api/bot/save', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const data = insertBotConfigSchema.parse(req.body);
      
      const sheet = await storage.getGoogleSheetById(data.sheetId);
      if (!sheet || sheet.userId !== req.userId) {
        return res.status(400).json({ message: 'Invalid sheet selection' });
      }

      const config = await storage.createOrUpdateBotConfig({
        userId: req.userId!,
        ...data,
      });

      res.json(config);
    } catch (error: any) {
      res.status(400).json({ message: error.message || 'Failed to save config' });
    }
  });

  app.post('/api/bot/start', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const config = await storage.getBotConfigByUserId(req.userId!);
      
      if (!config) {
        return res.status(400).json({ message: 'No bot configuration found' });
      }

      const sheet = await storage.getGoogleSheetById(config.sheetId);
      if (!sheet) {
        return res.status(400).json({ message: 'Google Sheet not found' });
      }

      const contacts = sheet.contacts;
      const logs: Array<{ timestamp: string; message: string; type: 'info' | 'success' | 'error' }> = [];
      let successCount = 0;

      for (const contact of contacts) {
        try {
          for (const step of config.messageSteps) {
            const payload = buildWhatsAppPayload(config.apiToken, config.fromNumber, contact.number, step);
            
            await axios.post('https://whatsapp.abiznesguru.com/api/qr/rest/send_message', payload, {
              headers: {
                'Content-Type': 'application/json',
              },
            });

            await new Promise(resolve => setTimeout(resolve, 1000));
          }

          successCount++;
          logs.push({
            timestamp: new Date().toISOString(),
            message: `Successfully sent messages to ${contact.name} (${contact.number})`,
            type: 'success',
          });
        } catch (error: any) {
          logs.push({
            timestamp: new Date().toISOString(),
            message: `Failed to send to ${contact.name}: ${error.message}`,
            type: 'error',
          });
        }
      }

      res.json({
        totalSent: successCount,
        totalContacts: contacts.length,
        logs,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Failed to execute bot' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function buildWhatsAppPayload(token: string, from: string, to: string, step: MessageStep): any {
  const basePayload = {
    requestType: 'POST',
    token,
    from,
    to,
  };

  switch (step.type) {
    case 'text':
      return {
        ...basePayload,
        messageType: 'text',
        text: step.data.text,
      };
    
    case 'image':
      return {
        ...basePayload,
        messageType: 'image',
        imageUrl: step.data.imageUrl,
        caption: step.data.caption || undefined,
      };
    
    case 'video':
      return {
        ...basePayload,
        messageType: 'video',
        videoUrl: step.data.videoUrl,
        caption: step.data.caption || undefined,
      };
    
    case 'audio':
      return {
        ...basePayload,
        messageType: 'audio',
        aacUrl: step.data.aacUrl,
      };
    
    case 'document':
      return {
        ...basePayload,
        messageType: 'document',
        docUrl: step.data.docUrl,
        caption: step.data.caption || undefined,
      };
    
    case 'location':
      return {
        ...basePayload,
        messageType: 'location',
        lat: step.data.lat,
        long: step.data.long,
        title: step.data.title || undefined,
      };
    
    default:
      throw new Error(`Unsupported message type: ${step.type}`);
  }
}
