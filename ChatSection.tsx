
import React, { useState, useRef, useEffect } from 'react';
import { chatWithZoggy } from '../services/gemini';
import { Message, Language, SUPPORTED_LANGUAGES } from '../types';
import { ACADEMIC_LEVELS } from '../constants';
import AlienAvatar from './AlienAvatar';

const ChatSection: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [level, setLevel] = useState(ACADEMIC_LEVELS[0]);
  const [lang, setLang] = useState<Language>('Hindi');
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'model') {
      speakText(lastMsg.text);
    }
  }, [messages]);

  const speakText = (text: string) => {
    window.speechSynthesis.cancel();
    const cleanText = text
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E0}-\u{1F1FF}\u{200D}\u{FE0F}]/gu, '')
      .replace(/[#*`_~|\\\[\](){}+=<>@^&%$!?;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.2;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() && !selectedImage) return;

    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithZoggy([...messages, userMsg], level, lang, selectedImage || undefined);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
        setSelectedImage(null);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Cosmic glitch detected. Try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = lang === 'Hindi' ? 'hi-IN' : 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };
    recognition.start();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setSelectedImage({ data: base64, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#020205] relative overflow-hidden">
      {/* Premium Space Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Stars */}
        {[...Array(60)].map((_, i) => (
          <div 
            key={i} 
            className="star" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 3}px`, 
              height: `${Math.random() * 3}px`,
              '--duration': `${2 + Math.random() * 4}s`,
              '--delay': `${Math.random() * 5}s`
            } as any} 
          />
        ))}

        {/* Big Premium Moon */}
        <div className="absolute -top-20 -right-20 w-80 h-80 opacity-60 animate-pulse pointer-events-none" style={{ animationDuration: '8s' }}>
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_80px_rgba(255,255,255,0.3)]">
            <defs>
              <radialGradient id="moonGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="60%" stopColor="#f0f0f0" />
                <stop offset="100%" stopColor="#d1d1d1" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="url(#moonGradient)" />
            {/* Craters */}
            <circle cx="30" cy="40" r="8" fill="#c0c0c0" opacity="0.4" />
            <circle cx="60" cy="30" r="5" fill="#c0c0c0" opacity="0.4" />
            <circle cx="70" cy="60" r="10" fill="#c0c0c0" opacity="0.4" />
            <circle cx="40" cy="75" r="4" fill="#c0c0c0" opacity="0.4" />
          </svg>
        </div>

        {/* Nebulae colors */}
        <div className="nebula w-[600px] h-[600px] bg-indigo-900 top-1/4 -left-1/4"></div>
        <div className="nebula w-[500px] h-[500px] bg-purple-900 bottom-1/4 -right-1/4"></div>
      </div>

      {/* Header Info */}
      <div className="px-6 py-4 flex flex-col gap-2 z-20">
        <div className="bg-indigo-950/30 backdrop-blur-md border border-indigo-500/20 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
            <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest leading-none">Quantum Core Active</span>
          </div>
          <div className="flex items-center gap-2">
             <span className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter">Lat: 0.04ms</span>
          </div>
        </div>
      </div>

      {/* Hero Content */}
      {messages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center animate-fadeIn z-10 px-10 text-center pb-20">
          <div className="relative mb-10">
            <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full scale-150"></div>
            <AlienAvatar size="w-40 h-40" isSpeaking={isSpeaking} />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">
            Interstellar <span className="text-yellow-500 text-glow-yellow">Assistant</span>
          </h2>
          <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase font-bold mb-12">Universal Knowledge Interface</p>
          
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
             <button onClick={() => setInput("Solve a complex math problem")} className="glass-panel p-5 rounded-[24px] text-[10px] text-yellow-500/80 font-black uppercase tracking-widest hover:bg-yellow-500/10 hover:border-yellow-500/50 transition-all">Math Analysis</button>
             <button onClick={() => setInput("Tell me a space fact")} className="glass-panel p-5 rounded-[24px] text-[10px] text-yellow-500/80 font-black uppercase tracking-widest hover:bg-yellow-500/10 hover:border-yellow-500/50 transition-all">Cosmos Fact</button>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      {messages.length > 0 && (
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-8 custom-scrollbar z-10">
          {messages.map((m, i) => {
            const isLatestModelMessage = i === messages.length - 1 && m.role === 'model';
            return (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className="flex flex-col gap-2 max-w-[85%]">
                  <div className={`flex items-end gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 backdrop-blur-xl border border-white/10 ${
                      m.role === 'user' ? 'bg-indigo-600/40' : 'bg-[#1e1e2e]/60'
                    }`}>
                      {m.role === 'user' ? (
                         <svg className="w-5 h-5 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      ) : (
                         <AlienAvatar size="w-7 h-7" isSpeaking={isLatestModelMessage ? isSpeaking : false} />
                      )}
                    </div>
                    <div className={`px-6 py-5 shadow-2xl backdrop-blur-xl ${
                      m.role === 'user' 
                        ? 'bg-indigo-600/30 text-white border border-indigo-500/30 user-bubble-shape' 
                        : 'bg-gray-900/40 text-yellow-50/90 border border-white/5 ai-bubble-shape'
                    }`}>
                      <p className="text-[16px] leading-relaxed font-medium tracking-tight whitespace-pre-wrap">{m.text}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start items-center gap-4 ml-14">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-yellow-500/50 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-yellow-500/50 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-yellow-500/50 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      )}

      {/* Control Bar */}
      <div className="px-6 py-4 flex items-center justify-between z-20 bg-gradient-to-t from-black/40 to-transparent">
          <div className="flex gap-2">
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-white/5 backdrop-blur-md border border-white/10 text-[10px] text-white/60 font-black uppercase tracking-widest rounded-full px-4 py-2 outline-none focus:border-yellow-500/40"
            >
              {SUPPORTED_LANGUAGES.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
            </select>
            <select 
              value={level} 
              onChange={(e) => setLevel(e.target.value)}
              className="bg-white/5 backdrop-blur-md border border-white/10 text-[10px] text-white/60 font-black uppercase tracking-widest rounded-full px-4 py-2 outline-none focus:border-yellow-500/40"
            >
              {ACADEMIC_LEVELS.slice(0, 10).map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
            </select>
          </div>
          <button 
            onClick={() => setMessages([])}
            className="text-white/20 hover:text-red-500 transition-colors p-2"
            title="Clear Stream"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
      </div>

      {/* Modern Glass Input */}
      <div className="p-6 pb-12 z-20">
        {selectedImage && (
          <div className="mb-6 relative inline-block group">
            <img 
              src={`data:${selectedImage.mimeType};base64,${selectedImage.data}`} 
              className="h-28 w-28 object-cover rounded-3xl border border-white/20 shadow-2xl transition-transform group-hover:scale-105"
            />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-red-600 text-white rounded-full p-2 shadow-2xl hover:bg-red-500 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="flex-1 flex items-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[32px] px-6 py-2 focus-within:border-yellow-500/50 transition-all shadow-inner">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-white/40 hover:text-yellow-500 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your question..."
              className="flex-1 bg-transparent border-none text-white px-3 py-4 focus:outline-none placeholder-white/20 font-medium"
            />

            <button 
              onClick={startListening}
              className={`p-3 rounded-full transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-white/40 hover:text-yellow-500'}`}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v8a3 3 0 01-3 3 3 3 0 01-3-3V7a3 3 0 013-3z" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => handleSend()}
            disabled={loading || (!input.trim() && !selectedImage)}
            className="w-16 h-16 bg-yellow-500 text-black rounded-full flex items-center justify-center hover:bg-yellow-400 disabled:opacity-20 transition-all shadow-[0_0_30px_rgba(253,185,49,0.3)] group"
          >
            <svg className="w-8 h-8 transform rotate-45 transition-transform group-active:translate-x-1 group-active:-translate-y-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatSection;
