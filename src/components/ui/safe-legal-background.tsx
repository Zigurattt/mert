
import React from "react";

interface SafeLegalBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

const SafeLegalBackground = ({ children, className = "" }: SafeLegalBackgroundProps) => {
  return (
    <div className={`min-h-screen relative overflow-hidden ${className}`}>
      {/* Main unified gradient background with subtle texture */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        {/* Soft ambient lighting layers */}
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/3 via-transparent to-blue-500/5"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/2 to-amber-500/3"></div>
        
        {/* Subtle radial gradients for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(249,178,51,0.04),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_75%,rgba(0,128,255,0.03),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(249,178,51,0.02),transparent_70%)]"></div>
        
        {/* Noise texture to prevent banding */}
        <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjEiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48ZmVDb21wb25lbnRUcmFuc2Zlcj48ZmVGdW5jQSB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9Ii4yIC40IC42IC44IDEiLz48L2ZlQ29tcG9uZW50VHJhbnNmZXI+PC9maWx0ZXI+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiLz48L3N2Zz4=')] bg-repeat"></div>
      </div>

      {/* Elegant floating particles with improved positioning */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[15%] left-[20%] w-1.5 h-1.5 bg-amber-400/15 rounded-full animate-pulse"></div>
        <div className="absolute top-[65%] right-[25%] w-1 h-1 bg-blue-400/20 rounded-full animate-ping" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute top-[45%] left-[75%] w-1 h-1 bg-amber-300/18 rounded-full animate-pulse" style={{ animationDelay: '3s' }}></div>
        <div className="absolute bottom-[25%] left-[45%] w-0.5 h-0.5 bg-blue-300/15 rounded-full animate-ping" style={{ animationDelay: '4.5s' }}></div>
        <div className="absolute top-[30%] right-[60%] w-1 h-1 bg-amber-400/12 rounded-full animate-pulse" style={{ animationDelay: '6s' }}></div>
      </div>

      {/* Content with seamless integration */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

export default SafeLegalBackground;
