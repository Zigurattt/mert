const SplineBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full -z-10 overflow-hidden">
      {/* Enhanced gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-primary/5 to-accent/10"></div>
      
      {/* Animated geometric shapes */}
      <div className="absolute inset-0">
        {/* Large floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-primary/20 to-accent/15 rounded-full blur-3xl animate-pulse transform-gpu"></div>
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-gradient-to-tl from-secondary/20 to-primary/15 rounded-full blur-2xl animate-pulse transform-gpu" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-accent/15 to-primary/10 rounded-full blur-3xl animate-pulse transform-gpu" style={{animationDelay: '4s'}}></div>
        
        {/* Floating particles */}
        <div className="absolute top-20 right-20 w-4 h-4 bg-primary/30 rounded-full animate-bounce" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-40 left-32 w-3 h-3 bg-accent/40 rounded-full animate-bounce" style={{animationDelay: '3s'}}></div>
        <div className="absolute top-60 left-20 w-5 h-5 bg-secondary/30 rounded-full animate-bounce" style={{animationDelay: '5s'}}></div>
        
        {/* Geometric grid overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="h-full w-full" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>
      </div>
    </div>
  );
};

export default SplineBackground;