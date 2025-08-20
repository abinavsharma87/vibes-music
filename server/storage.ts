import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { seedSampleData } from './seedData';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// MongoDB connection
const MONGODB_URI = "mongodb+srv://vibes:vibes@cluster0.kd7f29p.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

export async function connectToDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Seed sample data after connection
    await seedSampleData();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

// User Schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Song Schema  
const SongSchema = new mongoose.Schema({
  title: String,
  artist: String,
  album: String,
  duration: String,
  coverImage: String,
  audioUrl: String,
  playCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Prevent model recompilation
const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Song = mongoose.models.Song || mongoose.model('Song', SongSchema);

export const storage = {
  async createUser(userData: { username: string; email: string; password: string }) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = new User({
      ...userData,
      password: hashedPassword
    });
    await user.save();
    return user.toObject();
  },

  async getUserByEmail(email: string) {
    const user = await User.findOne({ email });
    return user ? user.toObject() : null;
  },

  async validateUser(email: string, password: string) {
    const user = await User.findOne({ email });
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;

    const { password: _, ...userWithoutPassword } = user.toObject();
    return userWithoutPassword;
  },

  generateToken(userId: string) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
  },

  verifyToken(token: string) {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch (error) {
      return null;
    }
  },

  async getAllSongs() {
    const songs = await Song.find().sort({ createdAt: -1 });
    return songs.map(song => ({
      id: song._id.toString(),
      title: song.title,
      artist: song.artist,
      album: song.album,
      duration: song.duration,
      coverImage: song.coverImage,
      audioUrl: song.audioUrl,
      playCount: song.playCount,
      createdAt: song.createdAt
    }));
  },

  async getTrendingSongs() {
    const songs = await Song.find({})
      .sort({ playCount: -1 })
      .limit(50)
      .lean();

    return songs.map(song => ({
      id: song._id.toString(),
      title: song.title,
      artist: song.artist,
      album: song.album,
      duration: song.duration,
      coverImage: song.coverImage,
      audioUrl: song.audioUrl,
      playCount: song.playCount,
      createdAt: song.createdAt
    }));
  },

  async searchSongs(query: string) {
    const songs = await Song.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { artist: { $regex: query, $options: 'i' } },
        { album: { $regex: query, $options: 'i' } }
      ]
    }).limit(50);
    return songs.map(song => ({
      id: song._id.toString(),
      title: song.title,
      artist: song.artist,
      album: song.album,
      duration: song.duration,
      coverImage: song.coverImage,
      audioUrl: song.audioUrl,
      playCount: song.playCount,
      createdAt: song.createdAt
    }));
  },

  async getSong(id: string) {
    const song = await Song.findById(id);
    return song ? {
      id: song._id.toString(),
      title: song.title,
      artist: song.artist,
      album: song.album,
      duration: song.duration,
      coverImage: song.coverImage,
      audioUrl: song.audioUrl,
      playCount: song.playCount,
      createdAt: song.createdAt
    } : null;
  },

  async getAudioStream(id: string) {
    // Validate ID format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      console.error('Invalid song ID format:', id);
      return null;
    }

    try {
      const song = await Song.findById(id);
      if (!song) return null;

      return {
        streamUrl: song.audioUrl || `https://www.soundjay.com/misc/sounds/bell-ringing-05.wav`,
        duration: song.duration || "3:45",
        quality: "128kbps"
      };
    } catch (error) {
      console.error('Error finding song:', error);
      return null;
    }
  },

  async getUserFavorites(userId: string) {
    // For now, return empty array since we don't have favorites schema
    return [];
  },

  async addToFavorites(userId: string, songId: string) {
    // Placeholder implementation
    return { userId, songId, createdAt: new Date() };
  },

  async removeFromFavorites(userId: string, songId: string) {
    // Placeholder implementation
    return true;
  },

  async getUserRecentlyPlayed(userId: string) {
    // For now, return empty array since we don't have recently played schema
    return [];
  },

  async addToRecentlyPlayed(userId: string, songId: string) {
    // Placeholder implementation
    return { userId, songId, playedAt: new Date() };
  }
};

// Export the Song model for use in seedData
export { Song };