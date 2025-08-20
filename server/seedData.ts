
import { Song } from './storage';

export async function seedSampleData() {
  try {
    const count = await Song.countDocuments();
    if (count > 0) {
      console.log('Sample data already exists');
      return;
    }

    const sampleSongs = [
      {
        title: "Midnight Dreams",
        artist: "Luna Echo",
        album: "Neon Nights",
        duration: "3:45",
        coverImage: "https://picsum.photos/300/300?random=1",
        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
        playCount: 156789
      },
      {
        title: "Electric Soul",
        artist: "Cyber Waves",
        album: "Digital Heart",
        duration: "4:12",
        coverImage: "https://picsum.photos/300/300?random=2",
        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
        playCount: 234567
      },
      {
        title: "Starlight Serenade",
        artist: "Cosmic Drift",
        album: "Astral Journey",
        duration: "5:23",
        coverImage: "https://picsum.photos/300/300?random=3",
        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
        playCount: 187432
      },
      {
        title: "Neon Pulse",
        artist: "Synthwave City",
        album: "Retro Future",
        duration: "3:56",
        coverImage: "https://picsum.photos/300/300?random=4",
        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
        playCount: 298765
      },
      {
        title: "Crystal Rain",
        artist: "Ambient Void",
        album: "Ethereal Spaces",
        duration: "6:18",
        coverImage: "https://picsum.photos/300/300?random=5",
        audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav",
        playCount: 145623
      }
    ];

    const insertedSongs = await Song.insertMany(sampleSongs);
    console.log('Sample data seeded successfully');
    console.log('Sample song IDs:', insertedSongs.map(song => ({ id: song._id, title: song.title })));
  } catch (error) {
    console.error('Error seeding sample data:', error);
  }
}
