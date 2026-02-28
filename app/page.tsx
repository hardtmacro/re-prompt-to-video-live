'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Wand2, 
  Video, 
  Mic, 
  Settings,
  Sparkles,
  Zap,
  Layers,
  Download,
  Share2,
  Heart,
  MessageCircle,
  Eye,
  Clock,
  ChevronRight,
  X,
  Check,
  AlertCircle
} from 'lucide-react';
import clsx from 'clsx';

interface Prompt {
  id: string;
  text: string;
  timestamp: number;
  status: 'pending' | 'generating' | 'completed' | 'error';
  videoUrl?: string;
}

// Film icon component
function FilmIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="2.18" ry="2.18" />
      <line x1="7" x2="7" y1="2" y2="22" />
      <line x1="17" x2="17" y1="2" y2="22" />
      <line x1="2" x2="22" y1="12" y2="12" />
      <line x1="2" x2="7" y1="7" y2="7" />
      <line x1="2" x2="22" y1="17" y2="17" />
      <line x1="17" x2="22" y1="17" y2="17" />
      <line x1="17" x2="22" y1="7" y2="7" />
    </svg>
  );
}

export default function HomePage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [generationStyle, setGenerationStyle] = useState('cinematic');
  const [duration, setDuration] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [speechSynthesisSupported, setSpeechSynthesisSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    setSpeechSynthesisSupported('speechSynthesis' in window);
    
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(availableVoices[0].name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const speakText = useCallback((text: string) => {
    if (!speechSynthesisSupported) return;
    
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    window.speechSynthesis.speak(utterance);
  }, [speechSynthesisSupported, voices, selectedVoice]);

  const generateVideo = useCallback(async () => {
    if (!currentPrompt.trim() || isGenerating) return;

    setIsGenerating(true);
    
    const newPrompt: Prompt = {
      id: generateId(),
      text: currentPrompt,
      timestamp: Date.now(),
      status: 'generating'
    };
    
    setPrompts(prev => [newPrompt, ...prev]);
    setCurrentPrompt('');

    // Simulate video generation with canvas animation
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
    
    // Generate a unique pattern for the video
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const colors = ['#8b5cf6', '#06b6d4', '#f472b6', '#fbbf24', '#10b981'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw animated gradient circles
        for (let i = 0; i < 50; i++) {
          const x = Math.random() * canvas.width;
          const y = Math.random() * canvas.height;
          const radius = Math.random() * 100 + 20;
          
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
          gradient.addColorStop(0, color + '80');
          gradient.addColorStop(1, 'transparent');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    setPrompts(prev => prev.map(p => 
      p.id === newPrompt.id 
        ? { ...p, status: 'completed', videoUrl: 'generated' }
        : p
    ));
    
    setIsGenerating(false);
  }, [currentPrompt, isGenerating]);

  const playVideo = useCallback((index: number) => {
    setCurrentVideoIndex(index);
    setIsPlaying(true);
    
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  const pauseVideo = useCallback(() => {
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, []);

  const stopVideo = useCallback(() => {
    setIsPlaying(false);
    setCurrentVideoIndex(null);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, []);

  const handleRePrompt = useCallback((prompt: Prompt) => {
    setCurrentPrompt(prompt.text);
  }, []);

  const handleDeletePrompt = useCallback((id: string) => {
    setPrompts(prev => prev.filter(p => p.id !== id));
  }, []);

  const handleTextToSpeech = useCallback((text: string) => {
    if (muted) return;
    speakText(text);
  }, [muted, speakText]);

  // Background animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let frame = 0;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; color: string }[] = [];
    
    for (let i = 0; i < 100; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 3 + 1,
        color: ['#8b5cf6', '#06b6d4', '#f472b6', '#fbbf24'][Math.floor(Math.random() * 4)]
      });
    }
    
    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      frame++;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const styleOptions = [
    { id: 'cinematic', label: 'Cinematic', icon: FilmIcon },
    { id: 'anime', label: 'Anime', icon: Sparkles },
    { id: 'realistic', label: 'Realistic', icon: Eye },
    { id: 'abstract', label: 'Abstract', icon: Layers },
  ];

  const aspectRatioOptions = [
    { id: '16:9', label: '16:9' },
    { id: '9:16', label: '9:16' },
    { id: '1:1', label: '1:1' },
    { id: '4:3', label: '4:3' },
  ];

  const durationOptions = [3, 5, 10, 15, 30];

  return (
    <div className="min-h-screen bg-neutral-950 text-white overflow-x-hidden">
      {/* Background Canvas */}
      <canvas 
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none opacity-30"
        width={1920}
        height={1080}
      />

      {/* Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                <Video className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                RePrompt
              </span>
            </motion.div>
            
            <nav className="hidden md:flex items-center gap-6">
              {['Generate', 'Gallery', 'History', 'Pricing'].map((item, i) => (
                <motion.a
                  key={item}
                  href="#"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="text-sm text-neutral-400 hover:text-white transition-colors"
                >
                  {item}
                </motion.a>
              ))}
            </nav>
            
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMuted(!muted)}
                className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors"
              >
                {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors"
              >
                <Settings className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 mb-6"
          >
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-neutral-400">AI-Powered Video Generation</span>
          </motion.div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Transform Ideas into
            </span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              Stunning Videos
            </span>
          </h1>
          
          <p className="text-lg text-neutral-400 max-w-2xl mx-auto mb-8">
            Generate captivating videos from text prompts. Re-prompt in real-time 
            to refine and iterate on your creations instantly.
          </p>

          {/* Prompt Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-3xl mx-auto"
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden">
                <textarea
                  value={currentPrompt}
                  onChange={(e) => setCurrentPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      generateVideo();
                    }
                  }}
                  placeholder="Describe your video... (e.g., 'A serene sunset over mountains with birds flying')"
                  className="w-full h-32 p-4 bg-transparent text-white placeholder-neutral-500 resize-none focus:outline-none"
                />
                <div className="flex items-center justify-between p-4 border-t border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-neutral-500">
                      {currentPrompt.length}/500
                    </span>
                    {speechSynthesisSupported && (
                      <button
                        onClick={() => handleTextToSpeech(currentPrompt)}
                        disabled={!currentPrompt}
                        className="p-2 rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50"
                      >
                        <Volume2 className="w-4 h-4 text-neutral-400" />
                      </button>
                    )}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={generateVideo}
                    disabled={!currentPrompt.trim() || isGenerating}
                    className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4" />
                        Generate Video
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* Settings Panel */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: showSettings ? 1 : 0, height: showSettings ? 'auto' : 0 }}
          className="overflow-hidden mb-12"
        >
          <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Generation Settings
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Style */}
              <div>
                <label className="block text-sm text-neutral-400 mb-2">Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {styleOptions.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setGenerationStyle(style.id)}
                      className={clsx(
                        'p-3 rounded-xl text-sm transition-all',
                        generationStyle === style.id
                          ? 'bg-violet-600 text-white'
                          : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                      )}
                    >
                      <style.icon className="w-4 h-4 mx-auto mb-1" />
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Aspect Ratio */}
              <div>
                <label className="block text-sm text-neutral-400 mb-2">Aspect Ratio</label>
                <div className="grid grid-cols-4 gap-2">
                  {aspectRatioOptions.map((ratio) => (
                    <button
                      key={ratio.id}
                      onClick={() => setAspectRatio(ratio.id)}
                      className={clsx(
                        'p-3 rounded-xl text-sm transition-all',
                        aspectRatio === ratio.id
                          ? 'bg-cyan-600 text-white'
                          : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                      )}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Duration */}
              <div>
                <label className="block text-sm text-neutral-400 mb-2">Duration</label>
                <div className="grid grid-cols-5 gap-2">
                  {durationOptions.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={clsx(
                        'p-3 rounded-xl text-sm transition-all',
                        duration === d
                          ? 'bg-fuchsia-600 text-white'
                          : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                      )}
                    >
                      {d}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Voice Selection */}
            {speechSynthesisSupported && voices.length > 0 && (
              <div className="mt-6">
                <label className="block text-sm text-neutral-400 mb-2">Text-to-Speech Voice</label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full md:w-64 p-3 bg-neutral-800 rounded-xl text-white border-none focus:outline-none focus:ring-2 focus:ring-violet-500"
                >
                  {voices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </motion.div>

        {/* Generated Videos Grid */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Generated Videos</h2>
            <span className="text-neutral-400 text-sm">{prompts.length} videos</span>
          </div>
          
          {prompts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16 bg-neutral-900/50 rounded-2xl border border-neutral-800 border-dashed"
            >
              <Video className="w-16 h-16 mx-auto mb-4 text-neutral-600" />
              <h3 className="text-xl font-semibold mb-2">No videos yet</h3>
              <p className="text-neutral-400">Enter a prompt above to generate your first video</p>
            </motion.div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map((prompt, index) => (
                <motion.div
                  key={prompt.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden group"
                >
                  {/* Video Preview Area */}
                  <div className="aspect-video bg-neutral-800 relative overflow-hidden">
                    {prompt.status === 'generating' ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                      </div>
                    ) : prompt.status === 'completed' ? (
                      <>
                        <canvas
                          ref={canvasRef}
                          className="w-full h-full object-cover"
                          width={640}
                          height={360}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                          {currentVideoIndex === index && isPlaying ? (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={pauseVideo}
                              className="p-4 bg-white/20 backdrop-blur rounded-full"
                            >
                              <Pause className="w-6 h-6" />
                            </motion.button>
                          ) : (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => playVideo(index)}
                              className="p-4 bg-white/20 backdrop-blur rounded-full"
                            >
                              <Play className="w-6 h-6" />
                            </motion.button>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleTextToSpeech(prompt.text)}
                            className="p-4 bg-white/20 backdrop-blur rounded-full"
                          >
                            <Volume2 className="w-6 h-6" />
                          </motion.button>
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <AlertCircle className="w-8 h-8 text-red-400" />
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      <span className={clsx(
                        'px-3 py-1 rounded-full text-xs font-medium',
                        prompt.status === 'completed' && 'bg-green-500/20 text-green-400',
                        prompt.status === 'generating' && 'bg-yellow-500/20 text-yellow-400',
                        prompt.status === 'error' && 'bg-red-500/20 text-red-400'
                      )}>
                        {prompt.status === 'completed' && 'Ready'}
                        {prompt.status === 'generating' && 'Generating...'}
                        {prompt.status === 'error' && 'Error'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Prompt Info */}
                  <div className="p-4">
                    <p className="text-sm text-neutral-300 line-clamp-2 mb-3">{prompt.text}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <Clock className="w-3 h-3" />
                        {new Date(prompt.timestamp).toLocaleTimeString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleRePrompt(prompt)}
                          className="p-2 rounded-lg hover:bg-neutral-800 transition-colors"
                          title="Re-prompt"
                        >
                          <RotateCcw className="w-4 h-4 text-neutral-400" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleTextToSpeech(prompt.text)}
                          className="p-2 rounded-lg hover:bg-neutral-800 transition-colors"
                          title="Listen"
                        >
                          <Volume2 className="w-4 h-4 text-neutral-400" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeletePrompt(prompt.id)}
                          className="p-2 rounded-lg hover:bg-neutral-800 transition-colors"
                          title="Delete"
                        >
                          <X className="w-4 h-4 text-neutral-400" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Features Section */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20"
        >
          <h2 className="text-2xl font-bold text-center mb-12">
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Powerful Features
            </span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: 'Lightning Fast',
                description: 'Generate videos in seconds with our optimized AI models',
                gradient: 'from-yellow-400 to-orange-500'
              },
              {
                icon: Layers,
                title: 'Multiple Styles',
                description: 'Choose from cinematic, anime, realistic, or abstract styles',
                gradient: 'from-violet-400 to-fuchsia-500'
              },
              {
                icon: Mic,
                title: 'Voice Feedback',
                description: 'Listen to your prompts with built-in text-to-speech',
                gradient: 'from-cyan-400 to-blue-500'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 group"
              >
                <div className={clsx(
                  'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4',
                  feature.gradient
                )}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-neutral-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
                <Video className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold">RePrompt</span>
            </div>
            <p className="text-sm text-neutral-500">
              © 2024 RePrompt. Built with Next.js 14 & Framer Motion.
            </p>
          </div>
        </div>
      </footer>

      {/* Hidden video element for playback */}
      <video
        ref={videoRef}
        className="hidden"
        src=""
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}