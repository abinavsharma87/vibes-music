#!/usr/bin/env python3
"""
YouTube Music Service using pytubefix
Provides authentic music data for VIBES music app
"""

import json
import sys
from typing import List, Dict, Optional
from pytubefix import YouTube, Search
import re
import traceback

class YouTubeMusicService:
    def __init__(self):
        self.music_keywords = ['music', 'song', 'official music video', 'audio', 'lyrics']
        
    def search_music(self, query: str, limit: int = 20) -> List[Dict]:
        """Search for music videos on YouTube"""
        try:
            # Add music-related keywords to improve results
            music_query = f"{query} music song"
            search = Search(music_query)
            results = []
            
            for video in search.results[:limit]:
                try:
                    # Filter for music content
                    if self._is_music_content(video.title, video.description or ""):
                        song_data = self._extract_song_data(video)
                        if song_data:
                            results.append(song_data)
                except Exception as e:
                    continue
                    
            return results
        except Exception as e:
            print(f"Search error: {e}", file=sys.stderr)
            return []
    
    def get_trending_music(self, limit: int = 20) -> List[Dict]:
        """Get trending music videos"""
        trending_queries = [
            "top songs 2025",
            "popular music 2025", 
            "trending songs",
            "hit songs 2025",
            "new music 2025"
        ]
        
        all_results = []
        for query in trending_queries:
            try:
                results = self.search_music(query, limit // len(trending_queries))
                all_results.extend(results)
            except:
                continue
                
        # Remove duplicates based on video_id
        seen_ids = set()
        unique_results = []
        for song in all_results:
            if song['id'] not in seen_ids:
                seen_ids.add(song['id'])
                unique_results.append(song)
                
        return unique_results[:limit]
    
    def get_song_details(self, video_id: str) -> Optional[Dict]:
        """Get detailed information about a specific song"""
        try:
            url = f"https://youtube.com/watch?v={video_id}"
            yt = YouTube(url)
            return self._extract_song_data(yt)
        except Exception as e:
            print(f"Error getting song details: {e}", file=sys.stderr)
            return None
    
    def get_audio_stream(self, video_id: str) -> Optional[Dict]:
        """Get audio stream URL for a specific video"""
        try:
            url = f"https://youtube.com/watch?v={video_id}"
            yt = YouTube(url)
            
            # Get the best audio stream
            audio_stream = yt.streams.filter(only_audio=True, file_extension='mp4').first()
            if not audio_stream:
                # Fallback to any audio stream
                audio_stream = yt.streams.filter(only_audio=True).first()
            
            if audio_stream:
                return {
                    'audioUrl': audio_stream.url,
                    'quality': getattr(audio_stream, 'abr', 'unknown'),
                    'filesize': getattr(audio_stream, 'filesize', 0)
                }
            else:
                return None
                
        except Exception as e:
            print(f"Error getting audio stream: {e}", file=sys.stderr)
            return None
    
    def _is_music_content(self, title: str, description: str) -> bool:
        """Check if content is music-related"""
        content = (title + " " + description).lower()
        
        # Check for music indicators
        music_indicators = [
            'music', 'song', 'audio', 'official', 'lyrics', 
            'album', 'track', 'single', 'ep', 'remix',
            'acoustic', 'live', 'cover', 'instrumental'
        ]
        
        # Exclude non-music content
        exclude_indicators = [
            'gameplay', 'tutorial', 'review', 'reaction',
            'unboxing', 'vlog', 'interview', 'news'
        ]
        
        has_music = any(indicator in content for indicator in music_indicators)
        has_exclude = any(indicator in content for indicator in exclude_indicators)
        
        return has_music and not has_exclude
    
    def _extract_song_data(self, yt: YouTube) -> Optional[Dict]:
        """Extract song data from YouTube object"""
        try:
            # Parse title to extract artist and song name
            title = yt.title
            artist, song_title = self._parse_title(title)
            
            # Get the best thumbnail
            thumbnail_url = self._get_best_thumbnail(yt.thumbnail_url)
            
            # Format duration
            duration = self._format_duration(yt.length)
            
            # Generate mock play count based on view count
            play_count = min(yt.views or 0, 50000000)  # Cap at 50M
            
            return {
                'id': yt.video_id,
                'title': song_title,
                'artist': artist,
                'album': None,  # YouTube doesn't provide album info
                'duration': duration,
                'coverImage': thumbnail_url,
                'audioUrl': f"https://youtube.com/watch?v={yt.video_id}",
                'playCount': play_count,
                'createdAt': None
            }
        except Exception as e:
            print(f"Error extracting song data: {e}", file=sys.stderr)
            return None
    
    def _parse_title(self, title: str) -> tuple:
        """Parse YouTube title to extract artist and song name"""
        # Common patterns for music titles
        patterns = [
            r'^(.+?)\s*-\s*(.+?)(?:\s*\(.*\))?(?:\s*\[.*\])?$',  # Artist - Song
            r'^(.+?)\s*–\s*(.+?)(?:\s*\(.*\))?(?:\s*\[.*\])?$',  # Artist – Song
            r'^(.+?)\s*:\s*(.+?)(?:\s*\(.*\))?(?:\s*\[.*\])?$',  # Artist : Song
        ]
        
        for pattern in patterns:
            match = re.match(pattern, title, re.IGNORECASE)
            if match:
                artist = match.group(1).strip()
                song = match.group(2).strip()
                
                # Clean up common suffixes
                suffixes = ['official music video', 'official video', 'official audio', 
                           'music video', 'lyrics', 'lyric video', 'audio only']
                
                for suffix in suffixes:
                    song = re.sub(f'\\s*{re.escape(suffix)}\\s*$', '', song, flags=re.IGNORECASE)
                
                return artist, song
        
        # If no pattern matches, use title as song name with generic artist
        return "Unknown Artist", title
    
    def _get_best_thumbnail(self, thumbnail_url: str) -> str:
        """Get the highest quality thumbnail URL"""
        if not thumbnail_url:
            return "https://img.youtube.com/vi/default/maxresdefault.jpg"
        
        # YouTube thumbnail quality hierarchy
        # Try to get maxres, then hq720, then default
        video_id_match = re.search(r'/vi/([^/]+)/', thumbnail_url)
        if video_id_match:
            video_id = video_id_match.group(1)
            return f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
        
        return thumbnail_url
    
    def _format_duration(self, seconds: int) -> str:
        """Format duration from seconds to MM:SS"""
        if not seconds:
            return "0:00"
        
        minutes = seconds // 60
        seconds = seconds % 60
        return f"{minutes}:{seconds:02d}"

def main():
    """Main function to handle command line arguments"""
    if len(sys.argv) < 2:
        print("Usage: python youtube_service.py <command> [args]")
        sys.exit(1)
    
    service = YouTubeMusicService()
    command = sys.argv[1]
    
    try:
        if command == "search":
            query = sys.argv[2] if len(sys.argv) > 2 else ""
            limit = int(sys.argv[3]) if len(sys.argv) > 3 else 20
            results = service.search_music(query, limit)
            print(json.dumps(results, indent=2))
            
        elif command == "trending":
            limit = int(sys.argv[2]) if len(sys.argv) > 2 else 20
            results = service.get_trending_music(limit)
            print(json.dumps(results, indent=2))
            
        elif command == "details":
            video_id = sys.argv[2] if len(sys.argv) > 2 else ""
            result = service.get_song_details(video_id)
            print(json.dumps(result, indent=2))
            
        elif command == "stream":
            video_id = sys.argv[2] if len(sys.argv) > 2 else ""
            result = service.get_audio_stream(video_id)
            print(json.dumps(result, indent=2))
            
        else:
            print(f"Unknown command: {command}")
            sys.exit(1)
            
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()