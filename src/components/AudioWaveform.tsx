import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause, Mic } from "lucide-react";

interface AudioWaveformProps {
  url: string;
  isOwnMessage?: boolean;
}

export const AudioWaveform = ({ url, isOwnMessage }: AudioWaveformProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Generate waveform data from audio
  const generateWaveform = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Fetch audio file
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      
      // Decode audio
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const rawData = audioBuffer.getChannelData(0);
      
      // Sample the data to create waveform visualization (40 bars)
      const samples = 40;
      const blockSize = Math.floor(rawData.length / samples);
      const filteredData: number[] = [];
      
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(rawData[i * blockSize + j]);
        }
        filteredData.push(sum / blockSize);
      }
      
      // Normalize the data
      const maxVal = Math.max(...filteredData);
      const normalizedData = filteredData.map(val => val / maxVal);
      
      setWaveformData(normalizedData);
      setDuration(audioBuffer.duration);
      setIsLoading(false);
      
      // Clean up audio context
      audioContext.close();
    } catch (error) {
      console.error("Error generating waveform:", error);
      // Generate random waveform as fallback
      const fallbackData = Array.from({ length: 40 }, () => Math.random() * 0.5 + 0.3);
      setWaveformData(fallbackData);
      setIsLoading(false);
    }
  }, [url]);

  useEffect(() => {
    generateWaveform();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [generateWaveform]);

  // Draw waveform on canvas
  useEffect(() => {
    if (!canvasRef.current || waveformData.length === 0) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const drawWaveform = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      
      ctx.clearRect(0, 0, width, height);
      
      const barWidth = (width / waveformData.length) * 0.7;
      const barGap = (width / waveformData.length) * 0.3;
      const progress = duration > 0 ? currentTime / duration : 0;
      
      waveformData.forEach((value, index) => {
        const x = index * (barWidth + barGap);
        const barHeight = Math.max(value * height * 0.8, 3);
        const y = (height - barHeight) / 2;
        
        // Determine if this bar should be "played"
        const barProgress = (index + 1) / waveformData.length;
        const isPlayed = barProgress <= progress;
        
        // Set color based on play progress and ownership
        if (isPlayed) {
          ctx.fillStyle = isOwnMessage 
            ? "rgba(255, 255, 255, 0.9)" 
            : "hsl(var(--primary))";
        } else {
          ctx.fillStyle = isOwnMessage 
            ? "rgba(255, 255, 255, 0.4)" 
            : "hsl(var(--muted-foreground) / 0.4)";
        }
        
        // Draw rounded bar
        const radius = barWidth / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, radius);
        ctx.fill();
      });
    };
    
    drawWaveform();
  }, [waveformData, currentTime, duration, isOwnMessage]);

  const handlePlayPause = async () => {
    try {
      if (!audioRef.current) {
        const audio = new Audio();
        audio.crossOrigin = "anonymous";
        audio.preload = "metadata";
        
        audio.onloadedmetadata = () => {
          setDuration(audio.duration);
        };
        
        audio.ontimeupdate = () => {
          setCurrentTime(audio.currentTime);
        };
        
        audio.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
        };
        
        audio.onerror = (e) => {
          console.error("Audio error:", e);
          setIsPlaying(false);
        };
        
        audio.src = url;
        audioRef.current = audio;
      }
      
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Audio playback error:", error);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!audioRef.current || !canvasRef.current || duration === 0) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const progress = x / rect.width;
    const newTime = progress * duration;
    
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg mt-2 ${
      isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
    }`}>
      <Button
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-full bg-primary/10 hover:bg-primary/20 flex-shrink-0"
        onClick={handlePlayPause}
        disabled={isLoading}
      >
        {isPlaying ? (
          <Pause className="h-5 w-5 text-primary" />
        ) : (
          <Play className="h-5 w-5 text-primary ml-0.5" />
        )}
      </Button>
      
      <div className="flex flex-col flex-1 gap-1 min-w-0">
        <canvas
          ref={canvasRef}
          className="w-full h-8 cursor-pointer rounded"
          onClick={handleCanvasClick}
          style={{ opacity: isLoading ? 0.5 : 1 }}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Mic className="h-3 w-3" />
            <span>{formatTime(currentTime)}</span>
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};
