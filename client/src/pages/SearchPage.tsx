import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Play, Plus, Heart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Song } from "@shared/schema";
import { useMusicStore } from "@/store/music-store";
import { useToast } from "@/hooks/use-toast";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { setCurrentSong, setPlayQueue, addToQueue } = useMusicStore();
  const { toast } = useToast();

  const { data: searchResults, isLoading } = useQuery<Song[]>({
    queryKey: ["/api/songs/search", { q: searchQuery }],
    enabled: searchQuery.length > 0,
  });

  const { data: allSongs } = useQuery<Song[]>({
    queryKey: ["/api/songs"],
  });

  const displaySongs = searchQuery ? searchResults : allSongs;

  const handlePlayNow = (song: Song) => {
    if (displaySongs) {
      setPlayQueue(displaySongs);
    }
    setCurrentSong(song);
    // The setCurrentSong function now handles auto-play
    toast({
      title: "Now Playing",
      description: `${song.title} by ${song.artist}`,
    });
  };

  const handlePlayNext = (song: Song) => {
    addToQueue(song);
    toast({
      title: "Added to Queue",
      description: `${song.title} by ${song.artist}`,
    });
  };

  const handleSave = async (song: Song) => {
    try {
      // TODO: Implement actual favorites API call
      toast({
        title: "Added to Saved Songs",
        description: `${song.title} by ${song.artist}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add song to favorites",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search for songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-4 bg-dark-card/80 backdrop-blur-lg border border-glass-border rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-primary pr-12 text-lg"
              data-testid="input-search"
            />
            <Search className={`absolute right-4 top-4 w-5 h-5 transition-colors ${searchQuery && isLoading ? 'text-primary animate-pulse' : 'text-gray-400'}`} />
          </div>
          {searchQuery && (
            <p className="mt-2 text-sm text-gray-400">
              {isLoading ? "Searching..." : `Search results for "${searchQuery}"`}
            </p>
          )}
        </div>

        {/* Search Results */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold mb-6">
            {searchQuery ? "Search Results" : "All Songs"}
          </h2>
          
          {isLoading && (
            <div className="text-center py-8">
              <div className="text-gray-400">Searching...</div>
            </div>
          )}

          {searchQuery && searchResults?.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-400">
                We couldn't find a match. Try searching for another artist or song.
              </div>
            </div>
          )}
          
          {displaySongs?.map((song) => (
            <div 
              key={song.id}
              className="search-result flex items-center gap-4 p-4 bg-dark-card/80 backdrop-blur-lg rounded-xl border border-glass-border hover:border-primary transition-all transform hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/20"
              data-testid={`card-search-result-${song.id}`}
            >
              <img 
                src={song.coverImage} 
                alt={song.title}
                className="w-16 h-16 rounded-lg"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate" data-testid={`text-song-title-${song.id}`}>
                  {song.title}
                </h3>
                <p className="text-gray-400 truncate" data-testid={`text-artist-${song.id}`}>
                  {song.artist}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">{song.duration}</span>
                  {song.playCount && (
                    <span className="text-xs text-gray-500">• {(song.playCount / 1000000).toFixed(1)}M views</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm"
                  className="bg-primary hover:bg-primary/80"
                  onClick={() => handlePlayNow(song)}
                  data-testid={`button-play-${song.id}`}
                >
                  <Play className="w-4 h-4 mr-1" />
                  Play
                </Button>
                <Button 
                  variant="secondary"
                  size="sm"
                  onClick={() => handlePlayNext(song)}
                  data-testid={`button-queue-${song.id}`}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Queue
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => handleSave(song)}
                  data-testid={`button-save-${song.id}`}
                >
                  <Heart className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
