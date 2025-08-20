
import { useAuthStore } from "@/store/auth-store";
import { useMusicStore } from "@/store/music-store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Song } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Share2, Edit3, Camera, Play, Pause, SkipBack, SkipForward, Heart, Volume2, ExternalLink, Shuffle, Repeat, Music, Bell, Shield, Palette, Download, Globe, Moon, Sun, Volume, VolumeX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/queryClient";

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { 
    currentSong, 
    isPlaying, 
    volume, 
    currentTime, 
    duration,
    setCurrentSong,
    setIsPlaying, 
    setVolume, 
    setCurrentTime,
    playNext, 
    playPrevious,
    setPlayQueue
  } = useMusicStore();
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Profile editing states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editProfileImage, setEditProfileImage] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  
  // Settings states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("en");
  const [autoPlay, setAutoPlay] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [publicProfile, setPublicProfile] = useState(true);
  const [showActivity, setShowActivity] = useState(true);
  const [downloadQuality, setDownloadQuality] = useState("high");
  const [crossfade, setCrossfade] = useState(false);
  const [crossfadeDuration, setCrossfadeDuration] = useState(3);
  const [equalizerEnabled, setEqualizerEnabled] = useState(false);
  const [bassBoost, setBassBoost] = useState(0);
  const [trebleBoost, setTrebleBoost] = useState(0);
  
  // Player states
  const [isFavorite, setIsFavorite] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeating, setIsRepeating] = useState(false);

  // Mock user if not authenticated
  const currentUser = user || {
    id: "mock-user",
    username: "Alex Rodriguez",
    email: "alex@example.com",
    profileImage: "https://pixabay.com/get/g2e39c274443ed20d7fc86a8e9b197a2048498a7af57a7f2e68b50ddd89bec50a00421b7f5a1ae39432f836fbd0c24c6c45e9206e5bb3116ac3d3ea9bdaf6bff8_1280.jpg",
    totalSongsPlayed: 1247,
    password: "",
    createdAt: new Date(),
  };

  // Initialize edit states with current user data
  useEffect(() => {
    setEditUsername(currentUser.username);
    setEditEmail(currentUser.email);
    setEditProfileImage(currentUser.profileImage || "");
  }, [currentUser]);

  // Data queries
  const { data: recentlyPlayed = [] } = useQuery<Song[]>({
    queryKey: ["/api/users", currentUser.id, "recently-played"],
  });

  const { data: favorites = [] } = useQuery<Song[]>({
    queryKey: ["/api/users", currentUser.id, "favorites"],
  });

  const { data: trendingSongs = [] } = useQuery<Song[]>({
    queryKey: ["/api/songs/trending"],
  });

  // Mutations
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
    }
  }, [currentSong, favorites]);

  // Mock data for suggestions based on user's vibe
  const suggestions = [
    {
      id: "suggestion-1",
      title: "Aurora Dreams",
      artist: "Neon Pulse",
      coverImage: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200",
      duration: "3:45",
      audioUrl: "https://www.youtube.com/watch?v=suggestion1"
    },
    {
      id: "suggestion-2", 
      title: "Velvet Lounge",
      artist: "Luna Jazz",
      coverImage: "https://images.unsplash.com/photo-1511735111819-9a3f7709049c?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200",
      duration: "4:12",
      audioUrl: "https://www.youtube.com/watch?v=suggestion2"
    },
    {
      id: "suggestion-3",
      title: "Neon Thunder",
      artist: "Echo Chamber",
      coverImage: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200",
      duration: "3:28",
      audioUrl: "https://www.youtube.com/watch?v=suggestion3"
    }
  ];

  // Utility functions
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Music player functions
  const handlePlayPause = () => {
    console.log('ProfilePage handlePlayPause called', { isPlaying, currentSong: currentSong?.title });
    setIsPlaying(!isPlaying);
    toast({
      title: isPlaying ? "Paused" : "Playing",
      description: `${currentSong?.title} by ${currentSong?.artist}`,
    });
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const handleSeek = (value: number[]) => {
    setCurrentTime(value[0]);
  };

  const handleLoveClick = () => {
    if (!currentSong) return;
    
    if (isFavorite) {
      removeFromFavoritesMutation.mutate();
    } else {
      addToFavoritesMutation.mutate();
    }
  };

  const handleSongSelect = (song: Song) => {
    setCurrentSong(song);
    const allSongs = [...recentlyPlayed, ...favorites, ...trendingSongs, ...suggestions];
    setPlayQueue(allSongs);
    setIsPlaying(true);
    
    toast({
      title: "Now Playing",
      description: `${song.title} by ${song.artist}`,
    });
  };

  const handleShuffle = () => {
    setIsShuffled(!isShuffled);
    toast({
      title: isShuffled ? "Shuffle Off" : "Shuffle On",
      description: isShuffled ? "Playing in order" : "Playing randomly",
    });
  };

  const handleRepeat = () => {
    setIsRepeating(!isRepeating);
    toast({
      title: isRepeating ? "Repeat Off" : "Repeat On",
      description: isRepeating ? "Playing once" : "Repeating current song",
    });
  };

  const handleExternalLink = () => {
    if (currentSong?.audioUrl) {
      window.open(currentSong.audioUrl, '_blank');
    }
  };

  // Profile functions
  const handleShareProfile = () => {
    const profileUrl = `${window.location.origin}/profile/${currentUser.id}`;
    navigator.clipboard.writeText(profileUrl).then(() => {
      toast({
        title: "Profile shared",
        description: "Profile link copied to clipboard",
      });
    }).catch(() => {
      toast({
        title: "Share failed",
        description: "Could not copy link to clipboard",
        variant: "destructive",
      });
    });
  };

  const handleEditProfile = () => {
    setEditUsername(currentUser.username);
    setEditEmail(currentUser.email);
    setEditProfileImage(currentUser.profileImage || "");
    setEditBio("");
    setEditLocation("");
    setEditWebsite("");
    setIsEditingProfile(true);
  };

  const handleSaveProfile = () => {
    // Validate inputs
    if (!editUsername.trim()) {
      toast({
        title: "Validation Error",
        description: "Username is required",
        variant: "destructive",
      });
      return;
    }

    if (!editEmail.trim() || !editEmail.includes('@')) {
      toast({
        title: "Validation Error",
        description: "Valid email is required",
        variant: "destructive",
      });
      return;
    }

    // Here you would typically make an API call to update the profile
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated",
    });
    setIsEditingProfile(false);
  };

  const handleImageChange = () => {
    // This would typically open a file picker or image upload modal
    toast({
      title: "Image upload",
      description: "Image upload functionality would be implemented here",
    });
  };

  // Settings functions
  const handleSaveSettings = () => {
    // Save all settings to localStorage or API
    const settings = {
      theme,
      language,
      autoPlay,
      notifications,
      emailNotifications,
      pushNotifications,
      publicProfile,
      showActivity,
      downloadQuality,
      crossfade,
      crossfadeDuration,
      equalizerEnabled,
      bassBoost,
      trebleBoost,
    };
    
    localStorage.setItem('userSettings', JSON.stringify(settings));
    
    toast({
      title: "Settings saved",
      description: "Your preferences have been saved successfully",
    });
    setIsSettingsOpen(false);
  };

  const handleResetSettings = () => {
    setTheme("dark");
    setLanguage("en");
    setAutoPlay(true);
    setNotifications(true);
    setEmailNotifications(false);
    setPushNotifications(true);
    setPublicProfile(true);
    setShowActivity(true);
    setDownloadQuality("high");
    setCrossfade(false);
    setCrossfadeDuration(3);
    setEqualizerEnabled(false);
    setBassBoost(0);
    setTrebleBoost(0);
    
    toast({
      title: "Settings reset",
      description: "All settings have been reset to defaults",
    });
  };

  // Load settings on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setTheme(settings.theme || "dark");
        setLanguage(settings.language || "en");
        setAutoPlay(settings.autoPlay ?? true);
        setNotifications(settings.notifications ?? true);
        setEmailNotifications(settings.emailNotifications ?? false);
        setPushNotifications(settings.pushNotifications ?? true);
        setPublicProfile(settings.publicProfile ?? true);
        setShowActivity(settings.showActivity ?? true);
        setDownloadQuality(settings.downloadQuality || "high");
        setCrossfade(settings.crossfade ?? false);
        setCrossfadeDuration(settings.crossfadeDuration || 3);
        setEqualizerEnabled(settings.equalizerEnabled ?? false);
        setBassBoost(settings.bassBoost || 0);
        setTrebleBoost(settings.trebleBoost || 0);
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }
  }, []);

  return (
    <div className="p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        {/* User Header */}
        <div className="text-center mb-8">
          <img 
            src={currentUser.profileImage || "/placeholder-avatar.jpg"} 
            alt="Profile"
            className="w-32 h-32 rounded-full mx-auto mb-4 ring-4 ring-primary object-cover"
            data-testid="img-profile-avatar"
          />
          <h1 className="text-3xl font-bold mb-2" data-testid="text-username">
            {currentUser.username}
          </h1>
          <p className="text-gray-400 mb-4" data-testid="text-songs-played">
            {currentUser.totalSongsPlayed} songs played
          </p>
          
          <div className="flex justify-center gap-4">
            {/* Edit Profile Dialog */}
            <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-primary hover:bg-primary/80"
                  onClick={handleEditProfile}
                  data-testid="button-edit-profile"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-dark-card border-glass-border max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Edit Profile</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Update your profile information and make it uniquely yours
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-dark/50">
                    <TabsTrigger value="basic">Basic Info</TabsTrigger>
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="preferences">Preferences</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="basic" className="space-y-6 py-4">
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative">
                        <img 
                          src={editProfileImage || "/placeholder-avatar.jpg"} 
                          alt="Profile"
                          className="w-24 h-24 rounded-full object-cover ring-2 ring-primary"
                        />
                        <Button
                          size="sm"
                          className="absolute -bottom-2 -right-2 rounded-full p-2 bg-primary hover:bg-primary/80"
                          onClick={handleImageChange}
                          data-testid="button-change-avatar"
                        >
                          <Camera className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="username" className="text-white">Username *</Label>
                        <Input
                          id="username"
                          value={editUsername}
                          onChange={(e) => setEditUsername(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="Enter your username"
                          data-testid="input-edit-username"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-white">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="Enter your email"
                          data-testid="input-edit-email"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="profileImage" className="text-white">Profile Image URL</Label>
                        <Input
                          id="profileImage"
                          value={editProfileImage}
                          onChange={(e) => setEditProfileImage(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="https://example.com/image.jpg"
                          data-testid="input-edit-profile-image"
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="details" className="space-y-6 py-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="bio" className="text-white">Bio</Label>
                        <Textarea
                          id="bio"
                          value={editBio}
                          onChange={(e) => setEditBio(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="Tell people about yourself..."
                          rows={3}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="location" className="text-white">Location</Label>
                        <Input
                          id="location"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="Where are you from?"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="website" className="text-white">Website</Label>
                        <Input
                          id="website"
                          value={editWebsite}
                          onChange={(e) => setEditWebsite(e.target.value)}
                          className="bg-dark/50 border-glass-border text-white"
                          placeholder="https://yourwebsite.com"
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="preferences" className="space-y-6 py-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-white">Public Profile</Label>
                          <p className="text-sm text-gray-400">Allow others to see your profile</p>
                        </div>
                        <Switch
                          checked={publicProfile}
                          onCheckedChange={setPublicProfile}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-white">Show Activity</Label>
                          <p className="text-sm text-gray-400">Display your listening activity</p>
                        </div>
                        <Switch
                          checked={showActivity}
                          onCheckedChange={setShowActivity}
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="flex gap-3 pt-4">
                  <Button 
                    onClick={handleSaveProfile}
                    className="flex-1 bg-primary hover:bg-primary/80"
                    data-testid="button-save-profile"
                  >
                    Save Changes
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 border-glass-border text-white hover:bg-white/10"
                    data-testid="button-cancel-edit"
                  >
                    Cancel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button 
              variant="outline"
              className="border-glass-border text-white hover:bg-white/10"
              onClick={handleShareProfile}
              data-testid="button-share-profile"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            
            {/* Settings Dialog */}
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="ghost"
                  data-testid="button-settings"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-dark-card border-glass-border max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Settings</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Customize your music experience and app preferences
                  </DialogDescription>
                </DialogHeader>
                
                <Tabs defaultValue="general" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 bg-dark/50">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="audio">Audio</TabsTrigger>
                    <TabsTrigger value="privacy">Privacy</TabsTrigger>
                    <TabsTrigger value="notifications">Notifications</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="general" className="space-y-6 py-4">
                    <Card className="bg-dark/50 border-glass-border">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center">
                          <Palette className="w-5 h-5 mr-2" />
                          Appearance
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-white">Theme</Label>
                          <Select value={theme} onValueChange={setTheme}>
                            <SelectTrigger className="bg-dark/50 border-glass-border text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-dark-card border-glass-border">
                              <SelectItem value="dark">
                                <div className="flex items-center">
                                  <Moon className="w-4 h-4 mr-2" />
                                  Dark
                                </div>
                              </SelectItem>
                              <SelectItem value="light">
                                <div className="flex items-center">
                                  <Sun className="w-4 h-4 mr-2" />
                                  Light
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="text-white">Language</Label>
                          <Select value={language} onValueChange={setLanguage}>
                            <SelectTrigger className="bg-dark/50 border-glass-border text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-dark-card border-glass-border">
                              <SelectItem value="en">
                                <div className="flex items-center">
                                  <Globe className="w-4 h-4 mr-2" />
                                  English
                                </div>
                              </SelectItem>
                              <SelectItem value="es">Español</SelectItem>
                              <SelectItem value="fr">Français</SelectItem>
                              <SelectItem value="de">Deutsch</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="audio" className="space-y-6 py-4">
                    <Card className="bg-dark/50 border-glass-border">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center">
                          <Volume className="w-5 h-5 mr-2" />
                          Playback
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">AutoPlay</Label>
                            <p className="text-sm text-gray-400">Automatically play similar songs when queue ends</p>
                          </div>
                          <Switch
                            checked={autoPlay}
                            onCheckedChange={setAutoPlay}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">Crossfade</Label>
                            <p className="text-sm text-gray-400">Smooth transition between songs</p>
                          </div>
                          <Switch
                            checked={crossfade}
                            onCheckedChange={setCrossfade}
                          />
                        </div>
                        
                        {crossfade && (
                          <div className="space-y-2">
                            <Label className="text-white">Crossfade Duration: {crossfadeDuration}s</Label>
                            <Slider
                              value={[crossfadeDuration]}
                              onValueChange={(value) => setCrossfadeDuration(value[0])}
                              max={12}
                              min={1}
                              step={1}
                              className="w-full"
                            />
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          <Label className="text-white">Download Quality</Label>
                          <Select value={downloadQuality} onValueChange={setDownloadQuality}>
                            <SelectTrigger className="bg-dark/50 border-glass-border text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-dark-card border-glass-border">
                              <SelectItem value="low">Low (96 kbps)</SelectItem>
                              <SelectItem value="normal">Normal (160 kbps)</SelectItem>
                              <SelectItem value="high">High (320 kbps)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-dark/50 border-glass-border">
                      <CardHeader>
                        <CardTitle className="text-white">Equalizer</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-white">Enable Equalizer</Label>
                          <Switch
                            checked={equalizerEnabled}
                            onCheckedChange={setEqualizerEnabled}
                          />
                        </div>
                        
                        {equalizerEnabled && (
                          <>
                            <div className="space-y-2">
                              <Label className="text-white">Bass Boost: {bassBoost}</Label>
                              <Slider
                                value={[bassBoost]}
                                onValueChange={(value) => setBassBoost(value[0])}
                                max={10}
                                min={-10}
                                step={1}
                                className="w-full"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label className="text-white">Treble Boost: {trebleBoost}</Label>
                              <Slider
                                value={[trebleBoost]}
                                onValueChange={(value) => setTrebleBoost(value[0])}
                                max={10}
                                min={-10}
                                step={1}
                                className="w-full"
                              />
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="privacy" className="space-y-6 py-4">
                    <Card className="bg-dark/50 border-glass-border">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center">
                          <Shield className="w-5 h-5 mr-2" />
                          Privacy Settings
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">Public Profile</Label>
                            <p className="text-sm text-gray-400">Allow others to view your profile</p>
                          </div>
                          <Switch
                            checked={publicProfile}
                            onCheckedChange={setPublicProfile}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">Show Activity</Label>
                            <p className="text-sm text-gray-400">Let others see what you're listening to</p>
                          </div>
                          <Switch
                            checked={showActivity}
                            onCheckedChange={setShowActivity}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="notifications" className="space-y-6 py-4">
                    <Card className="bg-dark/50 border-glass-border">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center">
                          <Bell className="w-5 h-5 mr-2" />
                          Notification Preferences
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">All Notifications</Label>
                            <p className="text-sm text-gray-400">Master notification toggle</p>
                          </div>
                          <Switch
                            checked={notifications}
                            onCheckedChange={setNotifications}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">Push Notifications</Label>
                            <p className="text-sm text-gray-400">Get notifications in browser</p>
                          </div>
                          <Switch
                            checked={pushNotifications && notifications}
                            onCheckedChange={setPushNotifications}
                            disabled={!notifications}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-white">Email Notifications</Label>
                            <p className="text-sm text-gray-400">Receive updates via email</p>
                          </div>
                          <Switch
                            checked={emailNotifications && notifications}
                            onCheckedChange={setEmailNotifications}
                            disabled={!notifications}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
                
                <div className="flex gap-3 pt-4">
                  <Button 
                    onClick={handleSaveSettings}
                    className="flex-1 bg-primary hover:bg-primary/80"
                  >
                    Save Settings
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={handleResetSettings}
                    className="border-glass-border text-white hover:bg-white/10"
                  >
                    Reset to Defaults
                  </Button>
                  <Button 
                    variant="ghost"
                    onClick={() => setIsSettingsOpen(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    Cancel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Music Player Section */}
        {currentSong && (
          <section className="mb-8">
            <div className="bg-dark-card/80 backdrop-blur-lg rounded-xl p-6 border border-glass-border">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Music className="w-6 h-6 mr-2" />
                Now Playing
              </h2>
              
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0">
                  <img 
                    src={currentSong.coverImage} 
                    alt={currentSong.title}
                    className="w-48 h-48 rounded-xl object-cover mx-auto md:mx-0"
                  />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold">{currentSong.title}</h3>
                    <p className="text-gray-400 text-lg">{currentSong.artist}</p>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <Slider
                      value={[currentTime]}
                      max={duration}
                      step={1}
                      onValueChange={handleSeek}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>
                  
                  {/* Controls */}
                  <div className="flex items-center justify-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShuffle}
                      className={`${isShuffled ? 'text-primary' : 'text-gray-400'} hover:text-white`}
                    >
                      <Shuffle className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={playPrevious}
                      className="text-gray-400 hover:text-white"
                    >
                      <SkipBack className="w-5 h-5" />
                    </Button>
                    
                    <Button
                      size="lg"
                      onClick={handlePlayPause}
                      className="bg-primary hover:bg-primary/80 rounded-full p-3"
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={playNext}
                      className="text-gray-400 hover:text-white"
                    >
                      <SkipForward className="w-5 h-5" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRepeat}
                      className={`${isRepeating ? 'text-primary' : 'text-gray-400'} hover:text-white`}
                    >
                      <Repeat className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Secondary Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLoveClick}
                        className={`${isFavorite ? 'text-red-500' : 'text-gray-400'} hover:text-red-400`}
                      >
                        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleExternalLink}
                        className="text-gray-400 hover:text-white"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-gray-400" />
                      <Slider
                        value={[volume]}
                        max={1}
                        step={0.01}
                        onValueChange={handleVolumeChange}
                        className="w-24"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-400">
                  🎵 Playing with pytubefix audio stream. For full songs, click the external link button to listen on YouTube.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Recently Played */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Recently Played</h2>
          <div className="space-y-3">
            {recentlyPlayed?.slice(0, 5).map((song) => (
              <div 
                key={song.id}
                className="flex items-center gap-4 p-3 bg-dark-card/80 backdrop-blur-lg rounded-lg border border-glass-border hover:border-primary transition-all cursor-pointer"
                onClick={() => handleSongSelect(song)}
                data-testid={`row-recent-${song.id}`}
              >
                <img 
                  src={song.coverImage} 
                  alt={song.title}
                  className="w-12 h-12 rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold" data-testid={`text-song-title-${song.id}`}>
                    {song.title}
                  </h3>
                  <p className="text-gray-400 text-sm" data-testid={`text-artist-${song.id}`}>
                    {song.artist}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSongSelect(song);
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  <Play className="w-4 h-4" />
                </Button>
                <span className="text-gray-400 text-sm">2h ago</span>
              </div>
            )) || (
              <div className="text-center py-8 text-gray-400">
                No recently played songs
              </div>
            )}
          </div>
        </section>

        {/* Favorite Songs */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Favorite Songs</h2>
          {favorites && favorites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favorites.slice(0, 4).map((song) => (
                <div 
                  key={song.id}
                  className="flex items-center gap-3 p-4 bg-dark-card/80 backdrop-blur-lg rounded-lg border border-glass-border hover:border-primary transition-all cursor-pointer"
                  onClick={() => handleSongSelect(song)}
                  data-testid={`card-favorite-${song.id}`}
                >
                  <img 
                    src={song.coverImage} 
                    alt={song.title}
                    className="w-12 h-12 rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold" data-testid={`text-song-title-${song.id}`}>
                      {song.title}
                    </h3>
                    <p className="text-gray-400 text-sm" data-testid={`text-artist-${song.id}`}>
                      {song.artist}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSongSelect(song);
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              No favorite songs yet. Start exploring and add songs to your favorites!
            </div>
          )}
        </section>

        {/* Personalized Suggestions */}
        <section>
          <h2 className="text-2xl font-bold mb-4">Based On Your Vibe</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suggestions.map((song) => (
              <div 
                key={song.id}
                className="group bg-dark-card/80 backdrop-blur-lg rounded-lg p-4 border border-glass-border hover:border-primary transition-all cursor-pointer"
                onClick={() => handleSongSelect(song)}
                data-testid={`card-suggestion-${song.id}`}
              >
                <div className="relative">
                  <img 
                    src={song.coverImage} 
                    alt={song.title}
                    className="w-full h-32 object-cover rounded mb-3"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSongSelect(song);
                    }}
                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
                <h3 className="font-semibold mb-1" data-testid={`text-song-title-${song.id}`}>
                  {song.title}
                </h3>
                <p className="text-gray-400 text-sm" data-testid={`text-artist-${song.id}`}>
                  {song.artist}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
