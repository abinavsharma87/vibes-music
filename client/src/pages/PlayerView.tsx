
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Heart, Volume2, ExternalLink, Shuffle, Repeat } from "lucide-react";
import { useMusicStore } from "@/store/music-store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Song } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function PlayerView() {
  const { 
    currentSong, 
    isPlaying, 
    setIsPlaying, 
    setCurrentSong,
    playQueue,
    setPlayQueue,
    currentIndex,
    setCurrentIndex
  } = useMusicStore();
  
  // All hooks must be called unconditionally at the top level
  const [volume, setVolume] = useState(50);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all songs
  const { data: songs } = useQuery<Song[]>({
    queryKey: ["/api/songs"],
  });

  // Fetch user favorites
  const { data: favorites } = useQuery<Song[]>({
    queryKey: ["/api/users/mock-user/favorites"],
  });

  // Fetch audio stream data
  const { data: audioStream } = useQuery({
    queryKey: ["/api/songs/stream", currentSong?.id],
    queryFn: async () => {
      if (!currentSong?.id) return null;
      return apiRequest(`/api/songs/${currentSong.id}/stream`);
    },
    enabled: !!currentSong?.id,
  });

  // Mutations for favorites
  const addToFavoritesMutation = useMutation({
    mutationFn: async () => {
      if (!currentSong?.id) throw new Error("No current song");
      await apiRequest(`/api/users/mock-user/favorites/${currentSong.id}`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/mock-user/favorites"] });
      setIsFavorite(true);
      toast({
        title: "Added to favorites",
        description: `${currentSong?.title} by ${currentSong?.artist}`,
      });
    }
  });

  const removeFromFavoritesMutation = useMutation({
    mutationFn: async () => {
      if (!currentSong?.id) throw new Error("No current song");
      await apiRequest(`/api/users/mock-user/favorites/${currentSong.id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/mock-user/favorites"] });
      setIsFavorite(false);
      toast({
        title: "Removed from favorites",
        description: `${currentSong?.title} by ${currentSong?.artist}`,
      });
    }
  });

  // Set first song if no current song
  useEffect(() => {
    if (!currentSong && songs && songs.length > 0) {
      const firstSong = songs[0];
      if (firstSong && firstSong.id) {
        setCurrentSong(firstSong);
        setPlayQueue(songs);
        setCurrentIndex(0);
      }
    }
  }, [currentSong, songs, setCurrentSong, setPlayQueue, setCurrentIndex]);

  // Update favorite status
  useEffect(() => {
    if (currentSong && favorites) {
      setIsFavorite(favorites.some(song => song.id === currentSong.id));
    }
  }, [currentSong, favorites]);

  // Audio setup and event handlers
  useEffect(() => {
    if (!audioRef.current || !currentSong) return;

    const audio = audioRef.current;
    
    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleEnded = () => {
      handleNext();
    };

    const handleError = (e: Event) => {
      console.error("Audio error:", e);
      setIsPlaying(false);
      toast({
        title: "Playback Error",
        description: "Audio playback not supported for this source. Use external link to listen on YouTube.",
        variant: "destructive",
      });
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [currentSong]);

  // Volume control
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Play/pause control
  useEffect(() => {
    if (!audioRef.current) return;

    const audio = audioRef.current;
    
    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Playback failed:", error);
          setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, setIsPlaying]);

  // Update audio source when song changes
  useEffect(() => {
    if (!audioRef.current || !audioStream) return;

    const audio = audioRef.current;
    
    if (audioStream.streamUrl) {
      console.log(`Setting up audio for: ${currentSong?.title} by ${currentSong?.artist}`);
      audio.src = audioStream.streamUrl;
      audio.load();
    }
  }, [audioStream, currentSong]);

  // Event handlers
  const handlePlayPause = () => {
    console.log("PlayerView handlePlayPause called", { isPlaying, currentSong: currentSong?.title });
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (!playQueue || playQueue.length === 0) return;
    
    let nextIndex = currentIndex + 1;
    
    if (nextIndex >= playQueue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }
    
    const nextSong = playQueue[nextIndex];
    if (nextSong && nextSong.id) {
      setCurrentSong(nextSong);
      setCurrentIndex(nextIndex);
    }
  };

  const handlePrevious = () => {
    if (!playQueue || playQueue.length === 0) return;
    
    let prevIndex = currentIndex - 1;
    
    if (prevIndex < 0) {
      if (repeatMode === 'all') {
        prevIndex = playQueue.length - 1;
      } else {
        prevIndex = 0;
      }
    }
    
    const prevSong = playQueue[prevIndex];
    if (prevSong && prevSong.id) {
      setCurrentSong(prevSong);
      setCurrentIndex(prevIndex);
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const toggleFavorite = () => {
    if (!currentSong?.id) return;
    
    if (isFavorite) {
      removeFromFavoritesMutation.mutate();
    } else {
      addToFavoritesMutation.mutate();
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleOpenYouTube = () => {
    if (currentSong) {
      const searchQuery = encodeURIComponent(`${currentSong.title} ${currentSong.artist}`);
      window.open(`https://www.youtube.com/results?search_query=${searchQuery}`, '_blank');
    }
  };

  // Early return after all hooks are called
  if (!currentSong) {
    return (
      <div className="flex items-center justify-center h-full text-center p-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">No song selected</h2>
          <p className="text-gray-400">Choose a song to start playing</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/10 opacity-30" />
      
      <div className="relative z-10 max-w-2xl mx-auto text-center">
        {/* Album Art */}
        <div className="mb-8">
          <img 
            src={currentSong.coverImage} 
            alt={currentSong.title}
            className="w-80 h-80 mx-auto rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Song Info */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {currentSong.title}
          </h1>
          <p className="text-xl text-gray-300 mb-4">{currentSong.artist}</p>
          {currentSong.album && (
            <p className="text-lg text-gray-400">{currentSong.album}</p>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            className="w-full mb-2"
            onValueChange={handleSeek}
          />
          <div className="flex justify-between text-sm text-gray-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => setIsShuffled(!isShuffled)}
            className={`text-white hover:text-primary ${isShuffled ? 'text-primary' : ''}`}
          >
            <Shuffle className="w-5 h-5" />
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={handlePrevious}
            className="text-white hover:text-primary"
          >
            <SkipBack className="w-6 h-6" />
          </Button>

          <Button
            size="lg"
            onClick={handlePlayPause}
            className="bg-primary hover:bg-primary/80 text-white w-16 h-16 rounded-full"
          >
            {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={handleNext}
            className="text-white hover:text-primary"
          >
            <SkipForward className="w-6 h-6" />
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => setRepeatMode(repeatMode === 'none' ? 'all' : repeatMode === 'all' ? 'one' : 'none')}
            className={`text-white hover:text-primary ${repeatMode !== 'none' ? 'text-primary' : ''}`}
          >
            <Repeat className="w-5 h-5" />
            {repeatMode === 'one' && <span className="text-xs ml-1">1</span>}
          </Button>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="ghost"
            onClick={toggleFavorite}
            className={`text-white hover:text-red-400 ${isFavorite ? 'text-red-400' : ''}`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>

          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-white" />
            <Slider
              value={[volume]}
              max={100}
              step={1}
              className="w-24"
              onValueChange={(value) => setVolume(value[0])}
            />
          </div>

          <Button
            variant="ghost"
            onClick={handleOpenYouTube}
            className="text-white hover:text-primary"
          >
            <ExternalLink className="w-5 h-5" />
          </Button>
        </div>

        {/* Hidden audio element */}
        <audio ref={audioRef} />
      </div>
    </div>
  );
}
