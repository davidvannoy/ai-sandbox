import { useState, useEffect, FormEvent, useRef } from 'react';
import { Play, Loader2, RefreshCw, Radio, Plus, Trash2, Settings, ChevronRight, Pause, User, Flame } from 'lucide-react';
import Visualizer from './Visualizer';
import './index.css';

interface Episode {
  id: string;
  title: string;
  url: string;
  date: string;
  size: number;
}

interface UserPreferences {
  name: string;
  topics: string[];
  tone: string;
  depth: string;
  hostDynamic: string;
  allowExplicit: boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  name: '',
  topics: ['Tech', 'Startups', 'AI'],
  tone: 'Casual & Friendly',
  depth: 'Medium overview',
  hostDynamic: 'Balanced',
  allowExplicit: false
};

function App() {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Generation State
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  
  // Player State
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement | null }>({});

  // Form State
  const [urls, setUrls] = useState<string[]>(['']);
  const [customPrompt, setCustomPrompt] = useState('');
  
  // Preferences / Onboarding
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const savedPrefs = localStorage.getItem('audioDailyPrefs');
    if (savedPrefs) {
      setPreferences({ ...DEFAULT_PREFS, ...JSON.parse(savedPrefs) });
    } else {
      setShowOnboarding(true);
    }
    fetchEpisodes();
  }, []);

  const fetchEpisodes = async () => {
    try {
      const response = await fetch('/api/episodes');
      const data = await response.json();
      setEpisodes(data);
    } catch (error) {
      console.error('Failed to fetch episodes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem('audioDailyPrefs', JSON.stringify(preferences));
    setShowOnboarding(false);
  };

  const addUrlField = () => setUrls([...urls, '']);
  
  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };
  
  const removeUrl = (index: number) => {
    const newUrls = urls.filter((_, i) => i !== index);
    setUrls(newUrls.length ? newUrls : ['']);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setGenerateError(null);
    
    const validUrls = urls.filter(u => u.trim() !== '');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: validUrls,
          prompt: customPrompt,
          preferences
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        await fetchEpisodes();
        setUrls(['']);
        setCustomPrompt('');
      } else {
        setGenerateError(data.error || 'Failed to generate podcast');
      }
    } catch (error: any) {
      console.error('Generation error:', error);
      setGenerateError(error.message || 'Network error occurred');
    } finally {
      setGenerating(false);
    }
  };

  const togglePlay = (episode: Episode) => {
    const audioElement = audioRefs.current[episode.id];
    if (!audioElement) return;

    if (activeEpisode?.id === episode.id) {
      if (isPlaying) {
        audioElement.pause();
      } else {
        audioElement.play();
      }
    } else {
      if (activeEpisode && audioRefs.current[activeEpisode.id]) {
        audioRefs.current[activeEpisode.id]!.pause();
      }
      setActiveEpisode(episode);
      audioElement.play();
    }
  };

  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Radio className="text-indigo-400 w-8 h-8" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Welcome to AudioDaily</h1>
          </div>
          <p className="text-gray-400 mb-8">Let's set up your personal AI podcast hosts. Tell us a bit about yourself so Alex and Sarah can tailor the show just for you.</p>
          
          <form onSubmit={handleSavePreferences} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">What is your name?</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input 
                  type="text" 
                  required
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg py-3 pl-10 pr-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  placeholder="e.g. John"
                  value={preferences.name}
                  onChange={e => setPreferences({...preferences, name: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">What topics do you want to hear about?</label>
              <input 
                type="text" 
                required
                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                placeholder="e.g. AI, Startups, Fantasy Football, True Crime"
                value={preferences.topics.join(', ')}
                onChange={e => setPreferences({...preferences, topics: e.target.value.split(',').map(s => s.trim())})}
              />
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-900 border border-gray-700 rounded-lg">
              <div className={`p-2 rounded-lg ${preferences.allowExplicit ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-500'}`}>
                 <Flame className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Enable Explicit Language</p>
                <p className="text-xs text-gray-400">Allow hosts to use adult language and swear words</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={preferences.allowExplicit}
                  onChange={(e) => setPreferences({...preferences, allowExplicit: e.target.checked})}
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
              </label>
            </div>
            
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium p-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
              Enter Dashboard <ChevronRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-gray-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/20 rounded-xl shadow-lg shadow-indigo-500/10">
              <Radio className="text-indigo-400 w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">AudioDaily</h1>
              <p className="text-gray-400 text-sm">{preferences.name ? `${preferences.name}'s Dashboard` : 'Pro Edition'}</p>
            </div>
          </div>
          
          <button onClick={() => setShowOnboarding(true)} className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors" title="Settings">
            <Settings className="w-5 h-5" />
            <span className="hidden sm:inline text-sm font-medium">Profile</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Generator Form */}
          <div className="lg:col-span-5 bg-gray-800/50 border border-gray-700/50 rounded-3xl p-6 shadow-xl h-fit">
            <h2 className="text-xl font-semibold mb-6 text-white flex items-center gap-2">
              Generate New Episode
            </h2>
            
            <div className="space-y-5">
              {/* URLs */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sources (Links to articles, Reddit, etc.)</label>
                <div className="space-y-3">
                  {urls.map((url, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input 
                        type="url"
                        placeholder="https://..."
                        className="flex-1 bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                        value={url}
                        onChange={e => updateUrl(idx, e.target.value)}
                      />
                      {urls.length > 1 && (
                        <button onClick={() => removeUrl(idx)} className="p-3 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button onClick={addUrlField} className="mt-3 text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium px-2 py-1 hover:bg-indigo-400/10 rounded-md transition-colors">
                  <Plus className="w-4 h-4" /> Add another link
                </button>
              </div>

              {/* Prompt */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Custom Instructions (Direct the hosts)</label>
                <textarea 
                  rows={4}
                  placeholder="E.g., Make sure Alex sounds super excited about the new fitness tech, and Sarah makes a joke about his gym routine..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                  value={customPrompt}
                  onChange={e => setCustomPrompt(e.target.value)}
                />
              </div>

              {/* Explicit Toggle Mini-Control inside generator */}
              <div className="flex items-center justify-between p-3 bg-gray-900/50 border border-gray-700 rounded-xl">
                 <div className="flex items-center gap-2">
                    <Flame className={`w-4 h-4 ${preferences.allowExplicit ? 'text-orange-400' : 'text-gray-500'}`} />
                    <span className="text-sm text-gray-300">Explicit Language {preferences.allowExplicit ? 'On' : 'Off'}</span>
                 </div>
                 <button onClick={() => setShowOnboarding(true)} className="text-xs text-indigo-400 hover:text-indigo-300 underline">Change in Profile</button>
              </div>

              {/* Error Display */}
              {generateError && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-sm break-words overflow-hidden whitespace-pre-wrap">
                  <strong>Generation Failed:</strong> {generateError}
                </div>
              )}

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-400 text-white px-6 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-900/30 text-lg"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Synthesizing Audio...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-6 h-6" />
                    Produce Podcast
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Player & Visualizer */}
          <div className="lg:col-span-7 flex flex-col">
            
            {/* The Visualizer Screen */}
            <Visualizer 
              audioElement={activeEpisode ? audioRefs.current[activeEpisode.id] : null} 
              isPlaying={isPlaying}
              episodeTitle={activeEpisode?.title}
              userName={preferences.name}
            />

            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-indigo-400" />
              Your Episodes
            </h2>

            {loading ? (
              <div className="flex justify-center p-12">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            ) : episodes.length === 0 ? (
              <div className="text-center p-12 bg-gray-800/50 rounded-3xl border border-gray-700/50 shadow-inner">
                <p className="text-gray-400">No episodes yet. Produce your first one!</p>
              </div>
            ) : (
              <div className="space-y-4 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
                {episodes.map((episode) => {
                  const isActive = activeEpisode?.id === episode.id;
                  
                  return (
                    <div 
                      key={episode.id}
                      className={"p-5 rounded-2xl border transition-all " + (isActive ? "bg-indigo-900/20 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]" : "bg-gray-800/50 border-gray-700/50 hover:bg-gray-800")}
                    >
                      <div className="flex gap-4 items-center">
                        {/* Custom Play Button */}
                        <button 
                          onClick={() => togglePlay(episode)}
                          className={"flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all " + (isActive ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30" : "bg-gray-700 text-gray-300 hover:bg-indigo-500 hover:text-white")}
                        >
                          {isActive && isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
                        </button>
                        
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-white truncate">{episode.title}</h3>
                          <p className="text-sm text-gray-400">{episode.date} • {(episode.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      
                      {/* Hidden Audio Element for Web Audio API */}
                      <audio 
                        ref={(el) => (audioRefs.current[episode.id] = el)}
                        src={episode.url}
                        onPlay={() => {
                          setActiveEpisode(episode);
                          setIsPlaying(true);
                        }}
                        onPause={() => setIsPlaying(false)}
                        onEnded={() => setIsPlaying(false)}
                        crossOrigin="anonymous" // Required for Web Audio API
                        className="hidden"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
