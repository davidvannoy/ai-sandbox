import React, { useRef, useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface VisualizerProps {
  audioElement: HTMLAudioElement | null;
  isPlaying: boolean;
  episodeTitle?: string;
  userName?: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ audioElement, isPlaying, episodeTitle, userName }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationRef = useRef<number>();
  
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const resizeCanvas = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!audioElement || !canvasRef.current) return;

    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const analyzer = ctx.createAnalyser();
      analyzer.fftSize = 256;
      
      const source = ctx.createMediaElementSource(audioElement);
      source.connect(analyzer);
      analyzer.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyzerRef.current = analyzer;
      sourceRef.current = source;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx || !analyzerRef.current) return;

    const bufferLength = analyzerRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      animationRef.current = requestAnimationFrame(renderFrame);
      
      analyzerRef.current!.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      
      const centerY = isFullscreen ? height * 0.7 : height / 2;
      const radius = Math.min(width, height) / (isFullscreen ? 5 : 4);

      ctx.fillStyle = isFullscreen ? '#0f172a' : 'rgba(17, 24, 39, 0.2)'; 
      ctx.fillRect(0, 0, width, height);

      const bars = 64;
      const barWidth = isFullscreen ? 6 : 4;
      
      for (let i = 0; i < bars; i++) {
        const value = dataArray[i] * (isFullscreen ? 2 : 1.5); 
        const rads = (Math.PI * 2) / bars;
        
        const hue = (i / bars) * 120 + 240;
        ctx.strokeStyle = 'hsl(' + hue + ', 100%, 60%)';
        ctx.lineWidth = barWidth;
        ctx.lineCap = 'round';

        const x = centerX + Math.cos(rads * i) * (radius);
        const y = centerY + Math.sin(rads * i) * (radius);
        
        const heightMultiplier = value > 0 ? value * 0.5 : 2;
        const xEnd = centerX + Math.cos(rads * i) * (radius + heightMultiplier);
        const yEnd = centerY + Math.sin(rads * i) * (radius + heightMultiplier);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(xEnd, yEnd);
        ctx.stroke();
      }
      
      const bassAvg = dataArray.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
      const coreRadius = radius * 0.8 + (bassAvg * 0.1);
      
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius);
      gradient.addColorStop(0, 'rgba(129, 140, 248, 0.4)');
      gradient.addColorStop(1, 'rgba(129, 140, 248, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      ctx.fill();
    };

    if (isPlaying) {
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      renderFrame();
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      ctx.fillStyle = isFullscreen ? '#0f172a' : '#111827';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      const centerY = isFullscreen ? canvas.height * 0.7 : canvas.height / 2;
      const radius = Math.min(canvas.width, canvas.height) / (isFullscreen ? 5 : 4);
      
      ctx.arc(canvas.width/2, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioElement, isPlaying, isFullscreen]);

  return (
    <div 
      ref={containerRef} 
      className={"relative w-full rounded-xl border border-gray-700/50 bg-gray-900 shadow-inner overflow-hidden flex flex-col " + (isFullscreen ? "h-screen p-8 justify-center items-center" : "h-48 sm:h-64 mb-6")}
    >
      {isFullscreen && (
        <div className="absolute top-12 left-0 right-0 z-10 flex flex-col items-center pointer-events-none">
          <p className="text-indigo-400 font-semibold tracking-widest uppercase text-sm mb-2">{userName}'s AudioDaily</p>
          <h1 className="text-4xl font-bold text-white text-center max-w-4xl drop-shadow-lg">{episodeTitle || "Loading Episode..."}</h1>
        </div>
      )}

      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full z-0"
      />
      
      <button 
        onClick={toggleFullscreen}
        className="absolute bottom-4 right-4 z-20 p-2 bg-gray-800/80 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg backdrop-blur-sm transition-colors"
        title={isFullscreen ? "Exit Fullscreen" : "Studio View (Fullscreen)"}
      >
        {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
      </button>
    </div>
  );
};

export default Visualizer;
