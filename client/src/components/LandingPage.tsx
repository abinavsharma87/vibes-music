import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [videoLoaded, setVideoLoaded] = useState(false);

  const handleEnterSite = () => {
    setLocation("/player");
  };

  const handleLogin = () => {
    setLocation("/login");
  };

  const handleRegister = () => {
    setLocation("/register");
  };

  useEffect(() => {
    // Simulate video loading
    const timer = setTimeout(() => setVideoLoaded(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Cinematic Video Background - Flow Style */}
      <div className="absolute inset-0">
        {/* Animated gradient background mimicking Flow's aesthetic */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-dark to-blue-900">
          <div className="absolute inset-0 bg-gradient-radial from-primary/30 via-transparent to-secondary/30"></div>
          
          {/* Flowing particles/elements similar to Flow */}
          <div className="absolute inset-0">
            <div className="flow-particle particle-1"></div>
            <div className="flow-particle particle-2"></div>
            <div className="flow-particle particle-3"></div>
            <div className="flow-particle particle-4"></div>
            <div className="flow-particle particle-5"></div>
          </div>
        </div>
        
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-dark/40 backdrop-blur-[1px]"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header - Flow Style */}
        <header className="flex justify-between items-center p-6 md:p-12">
          <div className="text-3xl font-light tracking-wide text-white/90">VIBES</div>
          <div className="flex gap-4">
            <Button 
              variant="outline" 
              className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 text-white border-2 px-6 py-2 font-light tracking-wide"
              onClick={handleLogin}
              data-testid="button-login"
            >
              Login
            </Button>
            <Button 
              className="bg-white text-black hover:bg-white/90 px-6 py-2 font-medium tracking-wide"
              onClick={handleRegister}
              data-testid="button-register"
            >
              Register
            </Button>
          </div>
        </header>

        {/* Hero Section - Flow Inspired */}
        <div className="flex-1 flex flex-col justify-center items-center text-center px-6">
          <div className={`transition-all duration-2000 ${videoLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h1 className="text-7xl md:text-9xl font-extralight mb-8 text-white tracking-wider leading-none">
              VIBES
            </h1>
            <p className="text-xl md:text-3xl text-white/80 mb-12 max-w-4xl font-light tracking-wide leading-relaxed">
              A visually immersive music experience<br />
              <span className="text-lg md:text-xl text-white/60">Discover. Play. Feel the flow.</span>
            </p>
            <Button 
              size="lg"
              className="px-16 py-6 bg-white text-black hover:bg-white/90 text-xl font-light tracking-wide border-0 rounded-full hover:scale-105 transform transition-all duration-500 shadow-2xl"
              onClick={handleEnterSite}
              data-testid="button-enter-site"
            >
              Enter Site
            </Button>
          </div>
        </div>

        {/* Featured Content - Flow Gallery Style */}
        <div className="p-6 md:p-12 pb-16">
          <div className={`transition-all duration-2000 delay-500 ${videoLoaded ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-8'}`}>
            <h2 className="text-4xl font-light mb-12 text-center text-white/90 tracking-wide">Featured Artists</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
              <div className="group cursor-pointer" data-testid="card-artist-electronic">
                <div className="relative overflow-hidden rounded-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=600" 
                    alt="Electronic music artist" 
                    className="w-full h-64 md:h-80 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <h3 className="text-xl font-light text-white">Electronic</h3>
                    <p className="text-white/70 text-sm">Ambient • Synth</p>
                  </div>
                </div>
              </div>
              <div className="group cursor-pointer" data-testid="card-artist-indie">
                <div className="relative overflow-hidden rounded-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=600" 
                    alt="Indie rock artist" 
                    className="w-full h-64 md:h-80 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <h3 className="text-xl font-light text-white">Indie Rock</h3>
                    <p className="text-white/70 text-sm">Alternative • Garage</p>
                  </div>
                </div>
              </div>
              <div className="group cursor-pointer" data-testid="card-artist-jazz">
                <div className="relative overflow-hidden rounded-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1511735111819-9a3f7709049c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=600" 
                    alt="Jazz artist" 
                    className="w-full h-64 md:h-80 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <h3 className="text-xl font-light text-white">Jazz</h3>
                    <p className="text-white/70 text-sm">Contemporary • Soul</p>
                  </div>
                </div>
              </div>
              <div className="group cursor-pointer" data-testid="card-artist-hip-hop">
                <div className="relative overflow-hidden rounded-2xl">
                  <img 
                    src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=600" 
                    alt="Hip-hop artist" 
                    className="w-full h-64 md:h-80 object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <h3 className="text-xl font-light text-white">Hip-Hop</h3>
                    <p className="text-white/70 text-sm">Beats • Lyrical</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
