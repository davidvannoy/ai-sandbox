import React, { useEffect, useRef, useState } from 'react';
import { Mic, X, Volume2, AlertCircle } from 'lucide-react';

interface VoiceHUDProps {
  onClose: () => void;
  onSpeechResult: (text: string) => void;
  isProcessing: boolean;
}

export const VoiceHUD: React.FC<VoiceHUDProps> = ({ onClose, onSpeechResult, isProcessing }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const volumeRef = useRef<number>(0);

  // Initialize Speech Recognition & Real Audio Visualizer
  useEffect(() => {
    let active = true;

    // 1. Request real microphone access for Web Audio Visualizer
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          if (!active) {
            stream.getTracks().forEach(track => track.stop());
            return;
          }
          streamRef.current = stream;

          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            audioCtxRef.current = audioCtx;
            const source = audioCtx.createMediaStreamSource(stream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            source.connect(analyser);
            analyserRef.current = analyser;
          }
        })
        .catch((err) => {
          console.warn('Microphone permission denied or unavailable:', err);
          setErrorMessage("Microphone access denied. Please allow mic permissions in browser settings.");
        });
    }

    // 2. Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        if (active) {
          setIsListening(true);
          setErrorMessage(null);
        }
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPart;
          } else {
            currentTranscript += transcriptPart;
          }
        }

        const textToDisplay = finalTranscript || currentTranscript;
        setTranscript(textToDisplay);

        if (finalTranscript) {
          onSpeechResult(finalTranscript.trim());
          setTranscript('');
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage("Voice permission blocked. Tap the mic button to grant access.");
          setIsListening(false);
        } else if (event.error === 'no-speech') {
          // Ignore no-speech silence timeouts
        } else {
          setErrorMessage(`Speech Error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        if (active && !isProcessing) {
          try {
            recognition.start();
          } catch (e) {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        console.warn("Recognition start failed:", e);
      }
    } else {
      setErrorMessage("Speech Recognition is not supported in this browser.");
    }

    return () => {
      active = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, [onSpeechResult, isProcessing]);

  // Toggle listening manually via user tap
  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setErrorMessage(null);
      } catch (e) {
        console.warn('Manual start error:', e);
      }
    }
  };

  // Real Audio Visualizer Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      // Sample real audio volume if analyser node exists
      let realVolume = 0;
      if (analyserRef.current) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        realVolume = sum / dataArray.length; // 0 to 255
      }

      // Smooth volume transition
      volumeRef.current += (realVolume - volumeRef.current) * 0.2;

      // Calculate wave amplitude from real voice input + fallback state
      const voiceAmp = (volumeRef.current / 255) * 80;
      const baseAmp = isProcessing ? 50 : (isListening ? Math.max(15, voiceAmp) : 5);

      const drawWave = (amplitude: number, freq: number, offset: number, color: string, lineWidth: number) => {
        ctx.beginPath();
        ctx.moveTo(0, midY);
        for (let x = 0; x < width; x++) {
          const y = Math.sin((x / width) * Math.PI * freq + phase + offset) * amplitude * Math.sin((x / width) * Math.PI);
          ctx.lineTo(x, midY + y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      };

      // Draw dynamic multi-color neon waves
      drawWave(baseAmp, 3, 0, 'rgba(6, 182, 212, 0.9)', 3); // Cyan
      drawWave(baseAmp * 0.8, 4, Math.PI / 4, 'rgba(16, 185, 129, 0.6)', 2); // Green
      drawWave(baseAmp * 0.5, 2, Math.PI / 2, 'rgba(236, 72, 153, 0.6)', 1.5); // Pink

      phase += isProcessing ? 0.15 : (isListening ? 0.08 : 0.02);
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isListening, isProcessing]);

  // Adjust canvas dimensions dynamically
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = 200;
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-between p-6 animate-in fade-in duration-300">
      {/* Top Close Bar */}
      <div className="w-full flex justify-between items-center max-w-md">
        <span className="text-xs font-black uppercase tracking-widest text-cyan-400">
          AI Voice Assistant
        </span>
        <button 
          onClick={onClose}
          className="p-3 bg-slate-800/80 hover:bg-slate-700 rounded-full text-slate-300 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Center Audio Visualizer Canvas & Mic Button */}
      <div className="relative w-full max-w-md h-52 flex items-center justify-center my-auto">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
        
        {/* Interactive Mic Button (Tap to toggle) */}
        <button
          onClick={toggleListening}
          className={`relative z-10 p-7 rounded-full transition-all duration-300 cursor-pointer ${
            isProcessing ? 'bg-indigo-500/20 text-indigo-400 shadow-[0_0_60px_rgba(99,102,241,0.5)] scale-110' :
            isListening ? 'bg-cyan-500/25 text-cyan-400 shadow-[0_0_60px_rgba(6,182,212,0.6)] scale-105' : 
            'bg-slate-800/80 text-slate-500 hover:text-slate-300'
          }`}
        >
          {isProcessing ? (
            <Volume2 className="w-14 h-14 animate-pulse" />
          ) : (
            <Mic className={`w-14 h-14 ${isListening ? 'animate-bounce' : ''}`} />
          )}
        </button>
      </div>

      {/* Transcript & Status Footer */}
      <div className="text-center w-full max-w-md space-y-3 mb-6">
        {errorMessage ? (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center gap-2 text-xs text-amber-400 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <p className="text-xl font-black tracking-tight text-white leading-tight min-h-[3rem] flex items-center justify-center px-4">
          {isProcessing ? "Coach is thinking..." : (transcript || (isListening ? "Listening... Speak now!" : "Tap mic to start speaking"))}
        </p>

        <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest">
          {isProcessing ? "Processing Response" : (isListening ? "Voice Active • Tap Mic to Pause" : "Mic Paused • Tap to Activate")}
        </p>
      </div>
    </div>
  );
};
