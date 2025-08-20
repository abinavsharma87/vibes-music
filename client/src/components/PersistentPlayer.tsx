import { useMusicStore } from "@/store/music-store";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipBack, SkipForward, Heart, Volume2 } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Song } from "@shared/schema";
import { useEffect, useState, useRef } from "react";
import { apiRequest } from "@/lib/queryClient";

export default function PersistentPlayer() {
  const { 
    currentSong, 
    isPlaying, 
    volume, 
    setIsPlaying, 
    setVolume, 
    playNext, 
    playPrevious 
  } = useMusicStore();

  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isFavorite, setIsFavorite] = useState(false);
  const lastSongIdRef = useRef<string | null>(null);

  // Fetch user favorites - only when component mounts
  const { data: favorites } = useQuery<Song[]>({
    queryKey: ["/api/users/mock-user/favorites"],
    enabled: !!currentSong,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false
  });

  const addToFavoritesMutation = useMutation({
    mutationFn: async () => {
      if (!currentSong) throw new Error("No current song");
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
      if (!currentSong) throw new Error("No current song");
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

  // Update favorite status when current song or favorites change
  useEffect(() => {
    if (currentSong && favorites) {
      setIsFavorite(favorites.some(song => song.id === currentSong.id));
      lastSongIdRef.current = currentSong.id; // Update the ref with the current song ID
    }
  }, [currentSong, favorites]);

  // Early return after all hooks are called
  if (!currentSong) return null;

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    toast({
      title: isPlaying ? "Paused" : "Playing",
      description: `${currentSong.title} by ${currentSong.artist}`,
    });
  };

  const handleSongInfoClick = () => {
    setLocation("/player");
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const handleLoveClick = () => {
    if (!currentSong) return;

    if (isFavorite) {
      removeFromFavoritesMutation.mutate();
    } else {
      addToFavoritesMutation.mutate();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-dark-card/95 backdrop-blur-lg border-t border-glass-border p-4 z-40">
      <div className="flex items-center justify-between max-w-screen-xl mx-auto">
        {/* Song Info */}
        <div className="flex items-center gap-4 flex-1">
          <img 
            src={currentSong.coverImage} 
            alt={currentSong.title}
            className="w-12 h-12 rounded"
          />
          <div 
            className="cursor-pointer" 
            onClick={handleSongInfoClick}
            data-testid="button-song-info"
          >
            <h3 className="font-semibold text-white">{currentSong.title}</h3>
            <p className="text-gray-400 text-sm">{currentSong.artist}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleLoveClick}
            data-testid="button-love-song"
          >
            <Heart className={`w-4 h-4 transition-colors ${isFavorite ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
          </Button>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={playPrevious}
            data-testid="button-previous"
          >
            <SkipBack className="w-4 h-4" />
          </Button>
          <Button 
            size="sm"
            className="bg-gradient-to-r from-primary to-secondary hover:scale-105 transition-transform"
            onClick={handlePlayPause}
            data-testid="button-play-pause"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={playNext}
            data-testid="button-next"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>

        {/* Volume */}
        <div className="flex-1 flex justify-end">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            <Slider
              value={[volume]}
              onValueChange={handleVolumeChange}
              max={1}
              step={0.01}
              className="w-20"
              data-testid="slider-volume"
            />
          </div>
        </div>
      </div>
    </div>
  );
}