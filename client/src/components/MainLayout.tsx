import { ReactNode } from "react";
import Navigation from "./Navigation";
import PersistentPlayer from "./PersistentPlayer";
import AnimatedBackground from "./AnimatedBackground";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      
      <div className="relative z-10">
        <Navigation />
        
        <main className="md:ml-64 pb-32 min-h-screen">
          <div className="bg-dark-card/50 backdrop-blur-lg min-h-screen">
            {children}
          </div>
        </main>
        
        <PersistentPlayer />
      </div>
    </div>
  );
}
