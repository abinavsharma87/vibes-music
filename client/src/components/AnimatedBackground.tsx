export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-dark to-blue-900/30"></div>
      
      {/* Liquid Orbs */}
      <div className="liquid-orb orb-1"></div>
      <div className="liquid-orb orb-2"></div>
      <div className="liquid-orb orb-3"></div>
      <div className="liquid-orb orb-4"></div>
      <div className="liquid-orb orb-5"></div>
      <div className="liquid-orb orb-6"></div>
    </div>
  );
}
