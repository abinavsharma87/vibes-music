import { Link, useLocation } from "wouter";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Play, Search, TrendingUp, User } from "lucide-react";

const navItems = [
  { href: "/player", label: "Player", icon: Play },
  { href: "/search", label: "Search", icon: Search },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/profile", label: "Profile", icon: User },
];

export default function Navigation() {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <nav className="fixed bottom-20 left-0 right-0 bg-dark-card/95 backdrop-blur-lg border-t border-glass-border z-40">
        <div className="flex justify-around py-3">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link 
              key={href} 
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 p-2 transition-colors",
                location === href ? "text-primary" : "text-gray-400 hover:text-white"
              )}
              data-testid={`nav-${label.toLowerCase()}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-dark-card/95 backdrop-blur-lg border-r border-glass-border z-40">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-8">VIBES</h1>
        <ul className="space-y-4">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link 
                href={href}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg transition-colors",
                  location === href 
                    ? "bg-glass text-primary" 
                    : "text-gray-400 hover:bg-glass hover:text-white"
                )}
                data-testid={`nav-${label.toLowerCase()}`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
