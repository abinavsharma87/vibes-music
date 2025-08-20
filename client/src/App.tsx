import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LandingPage from "@/components/LandingPage";
import MainLayout from "@/components/MainLayout";
import PlayerView from "@/pages/PlayerView";
import SearchPage from "@/pages/SearchPage";
import TrendingPage from "@/pages/TrendingPage";
import ProfilePage from "@/pages/ProfilePage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import AnimatedBackground from "@/components/AnimatedBackground";
import { useMusicStore } from "./store/music-store";
import { useEffect } from "react";


function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/player">
        <MainLayout>
          <PlayerView />
        </MainLayout>
      </Route>
      <Route path="/search">
        <MainLayout>
          <SearchPage />
        </MainLayout>
      </Route>
      <Route path="/trending">
        <MainLayout>
          <TrendingPage />
        </MainLayout>
      </Route>
      <Route path="/profile">
        <MainLayout>
          <ProfilePage />
        </MainLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { initializeAudio } = useMusicStore();

  useEffect(() => {
    initializeAudio();
  }, [initializeAudio]);

  return (
    <div className="min-h-screen bg-dark text-white">
      <AnimatedBackground />
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </div>
  );
}

export default App;