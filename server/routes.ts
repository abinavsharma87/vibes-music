
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, connectToDatabase } from "./storage";
import { z } from "zod";

// Validation schemas
const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  const decoded = storage.verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ message: 'Invalid token' });
  }

  req.userId = decoded.userId;
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Connect to database
  await connectToDatabase();

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = registerSchema.parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const token = storage.generateToken(user.id);
      const { password, ...userWithoutPassword } = user;
      
      res.json({ 
        user: userWithoutPassword,
        token 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error('Registration error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);

      const user = await storage.validateUser(email, password);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = storage.generateToken(user.id);
      res.json({ 
        user,
        token 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error('Login error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Song routes
  app.get("/api/songs", async (req, res) => {
    try {
      const songs = await storage.getAllSongs();
      res.json(songs);
    } catch (error) {
      console.error('Get songs error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/songs/trending", async (req, res) => {
    try {
      const songs = await storage.getTrendingSongs();
      res.json(songs);
    } catch (error) {
      console.error('Get trending songs error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/songs/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter is required" });
      }

      const songs = await storage.searchSongs(query);
      res.json(songs);
    } catch (error) {
      console.error('Search songs error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/songs/:id", async (req, res) => {
    try {
      const song = await storage.getSong(req.params.id);
      if (!song) {
        return res.status(404).json({ message: "Song not found" });
      }
      res.json(song);
    } catch (error) {
      console.error('Get song error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Route for getting audio stream with caching
  app.get('/api/songs/:id/stream', async (req, res) => {
    try {
      const { id } = req.params;
      
      // Validate song ID
      if (!id || id === 'undefined' || id === 'null') {
        return res.status(400).json({ error: 'Invalid song ID' });
      }

      // Validate MongoDB ObjectId format
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ error: 'Invalid song ID format' });
      }
      
      // Set cache headers to prevent continuous calls
      res.set({
        'Cache-Control': 'public, max-age=300, s-maxage=300', // 5 minutes cache
        'ETag': `"stream-${id}"`,
        'Last-Modified': new Date().toUTCString()
      });

      // Check if client has cached version
      if (req.headers['if-none-match'] === `"stream-${id}"`) {
        return res.status(304).end();
      }

      const streamData = await storage.getAudioStream(id);

      if (streamData) {
        res.json(streamData);
      } else {
        res.status(404).json({ error: 'Audio stream not available' });
      }
    } catch (error) {
      console.error('Error getting audio stream:', error);
      res.status(500).json({ error: 'Failed to get audio stream' });
    }
  });

  // Protected routes (require authentication)
  app.get("/api/users/:userId/favorites", authenticateToken, async (req, res) => {
    try {
      const favorites = await storage.getUserFavorites(req.params.userId);
      res.json(favorites);
    } catch (error) {
      console.error('Get favorites error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users/:userId/favorites/:songId", authenticateToken, async (req, res) => {
    try {
      const favorite = await storage.addToFavorites(req.params.userId, req.params.songId);
      res.json(favorite);
    } catch (error) {
      console.error('Add to favorites error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:userId/favorites/:songId", authenticateToken, async (req, res) => {
    try {
      await storage.removeFromFavorites(req.params.userId, req.params.songId);
      res.json({ message: "Removed from favorites" });
    } catch (error) {
      console.error('Remove from favorites error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Recently played routes
  app.get("/api/users/:userId/recently-played", authenticateToken, async (req, res) => {
    try {
      const recentlyPlayed = await storage.getUserRecentlyPlayed(req.params.userId);
      res.json(recentlyPlayed);
    } catch (error) {
      console.error('Get recently played error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users/:userId/recently-played/:songId", authenticateToken, async (req, res) => {
    try {
      const recentlyPlayed = await storage.addToRecentlyPlayed(req.params.userId, req.params.songId);
      res.json(recentlyPlayed);
    } catch (error) {
      console.error('Add to recently played error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
