import { useQuery } from "@tanstack/react-query";
import { Song } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { useMusicStore } from "@/store/music-store";
import { useToast } from "@/hooks/use-toast";

export default function TrendingPage() {
  const { setCurrentSong, setPlayQueue, setIsPlaying } = useMusicStore();
  const { toast } = useToast();

  const { data: trendingSongs } = useQuery<Song[]>({
    queryKey: ["/api/songs/trending"],
  });

  const handlePlay = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true); // Set isPlaying to true when a song is played
    if (trendingSongs) {
      setPlayQueue(trendingSongs);
    }
    toast({
      title: "Now Playing",
      description: `${song.title} by ${song.artist}`,
    });
  };

  const formatPlayCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    return `${Math.round(count / 1000)}K`;
  };

  const thisMonthSongs = trendingSongs?.slice(0, 6) || [];
  const allTimeFavorites = trendingSongs?.slice(0, 10) || [];

  return (
    <div className="p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Trending</h1>

        {/* Trending This Month */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">This Month</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {thisMonthSongs.map((song, index) => (
              <div
                key={song.id}
                className="trending-card group bg-dark-card/80 backdrop-blur-lg rounded-xl p-6 border border-glass-border hover:border-primary transition-all transform hover:scale-105"
                style={{ animationDelay: `${index * 0.1}s` }}
                data-testid={`card-trending-${song.id}`}
              >
                <img
                  src={song.coverImage}
                  alt={song.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-semibold mb-2" data-testid={`text-song-title-${song.id}`}>
                  {song.title}
                </h3>
                <p className="text-gray-400 mb-4" data-testid={`text-artist-${song.id}`}>
                  {song.artist}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-accent font-bold text-xl">
                    #{index + 1}
                  </span>
                  <Button
                    size="sm"
                    className="bg-primary opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handlePlay(song)}
                    data-testid={`button-play-${song.id}`}
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Play
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* All-Time Favorites */}
        <section>
          <h2 className="text-2xl font-bold mb-6">All-Time Favorites</h2>
          <div className="space-y-4">
            {allTimeFavorites.map((song, index) => (
              <div
                key={song.id}
                className="flex items-center gap-4 p-4 bg-dark-card/80 backdrop-blur-lg rounded-xl border border-glass-border hover:border-primary transition-all"
                data-testid={`row-alltime-${song.id}`}
              >
                <span className="text-2xl font-bold text-accent w-8">
                  {index + 1}
                </span>
                <img
                  src={song.coverImage}
                  alt={song.title}
                  className="w-16 h-16 rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-lg" data-testid={`text-song-title-${song.id}`}>
                    {song.title}
                  </h3>
                  <p className="text-gray-400" data-testid={`text-artist-${song.id}`}>
                    {song.artist}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-gray-400" data-testid={`text-plays-${song.id}`}>
                    {formatPlayCount(song.playCount || 0)} plays
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePlay(song)}
                    data-testid={`button-play-${song.id}`}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}