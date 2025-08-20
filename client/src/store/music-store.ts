import { create } from 'zustand';

// Helper function to parse duration string to seconds
const parseDuration = (durationStr: string): number => {
  const parts = durationStr.split(':');
  if (parts.length === 2) {
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  } else if (parts.length === 3) {
    return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
  }
  return 180; // Default 3 minutes
};

import { Song } from '@shared/schema';

interface MusicState {
  currentSong: Song | null;
  isPlaying: boolean;
  playQueue: Song[];
  volume: number;
  currentTime: number;
  duration: number;
  audio: HTMLAudioElement | null;
  
  // Actions
  setCurrentSong: (song: Song) => void;
  setIsPlaying: (playing: boolean) => void;
  setPlayQueue: (queue: Song[]) => void;
  addToQueue: (song: Song) => void;
  setVolume: (volume: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  playNext: () => void;
  playPrevious: () => void;
  initializeAudio: () => void;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  playQueue: [],
  volume: 0.75,
  currentTime: 0,
  duration: 0,
  audio: null,

  initializeAudio: () => {
    const audio = new Audio();
    // Remove crossOrigin to avoid CORS issues with YouTube URLs
    audio.preload = 'metadata';
    
    audio.addEventListener('loadedmetadata', () => {
      set({ duration: audio.duration });
    });
    
    audio.addEventListener('timeupdate', () => {
      set({ currentTime: audio.currentTime });
    });
    
    audio.addEventListener('ended', () => {
      const { playNext } = get();
      playNext();
    });
    
    audio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      set({ isPlaying: false });
    });
    
    audio.addEventListener('canplay', () => {
      console.log('Audio can play');
    });
    
    set({ audio });
  },

  setCurrentSong: async (song) => {
    const { audio, volume, initializeAudio } = get();
    
    // Initialize audio if not already done
    if (!audio) {
      initializeAudio();
    }
    
    const currentAudio = get().audio;
    if (currentAudio && song) {
      // Pause current audio first
      currentAudio.pause();
      
      console.log(`Setting up audio for: ${song.title} by ${song.artist}`);
      console.log(`Attempting to get audio stream for video ID: ${song.id}`);
      
      // Validate song ID before fetching
      if (!song.id || song.id === 'undefined') {
        console.error('Invalid song ID:', song.id);
        currentAudio.src = 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3';
      } else {
        // Try to get audio stream from backend
        try {
          const response = await fetch(`/api/songs/${song.id}/stream`);
          if (response.ok) {
            const streamData = await response.json();
            if (streamData.streamUrl) {
              currentAudio.src = streamData.streamUrl;
              console.log('Using backend audio stream');
            } else {
              throw new Error('No audio stream available');
            }
          } else {
            throw new Error('Failed to get audio stream');
          }
        } catch (error) {
          console.warn('Failed to get backend stream, using demo audio:', error);
          // Fallback to demo audio
          currentAudio.src = 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3';
        }
      }
      
      currentAudio.volume = volume;
      
      set({ 
        currentSong: song, 
        currentTime: 0, 
        duration: parseDuration(song.duration) 
      });
      
      // Try to load the audio
      currentAudio.load();
    } else {
      set({ currentSong: song, currentTime: 0 });
    }
  },
  
  setIsPlaying: (playing) => {
    const { audio, currentSong } = get();
    
    if (!audio || !currentSong) {
      console.log('No audio or current song available');
      return;
    }
    
    if (playing) {
      audio.play().then(() => {
        set({ isPlaying: true });
        console.log(`Now playing: ${currentSong.title}`);
      }).catch(error => {
        console.error('Playback failed:', error);
        set({ isPlaying: false });
        
        // Fallback: show user they need to click external link
        console.log('Audio playback not supported for this source. Use external link to listen on YouTube.');
      });
    } else {
      audio.pause();
      set({ isPlaying: false });
      console.log('Playback paused');
    }
  },
  
  setPlayQueue: (queue) => set({ playQueue: queue }),
  addToQueue: (song) => set((state) => ({ 
    playQueue: [...state.playQueue, song] 
  })),
  
  setVolume: (volume) => {
    const { audio } = get();
    if (audio) {
      audio.volume = volume;
    }
    set({ volume });
  },
  
  setCurrentTime: (time) => {
    const { audio } = get();
    if (audio) {
      audio.currentTime = time;
    }
    set({ currentTime: time });
  },
  
  setDuration: (duration) => set({ duration }),
  
  playNext: () => {
    const { playQueue, currentSong, setCurrentSong } = get();
    if (!currentSong || playQueue.length === 0) return;
    
    const currentIndex = playQueue.findIndex(song => song.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % playQueue.length;
    setCurrentSong(playQueue[nextIndex]);
    set({ isPlaying: true });
  },
  
  playPrevious: () => {
    const { playQueue, currentSong, setCurrentSong } = get();
    if (!currentSong || playQueue.length === 0) return;
    
    const currentIndex = playQueue.findIndex(song => song.id === currentSong.id);
    const prevIndex = currentIndex === 0 ? playQueue.length - 1 : currentIndex - 1;
    setCurrentSong(playQueue[prevIndex]);
    set({ isPlaying: true });
  },
}));
