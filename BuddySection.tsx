
import React, { useState, useRef, useEffect } from 'react';
import { chatWithBuddy } from '../services/gemini';
import { Message, Language, SUPPORTED_LANGUAGES } from '../types';
import GirlAvatar from './GirlAvatar';
import BoyAvatar from './BoyAvatar';

const BuddySection: React.FC = () => {
  const [buddy, setBuddy] = useState<'Ananya' | 'Arav' | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Language>('Hinglish');
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'model') {
      const timer = setTimeout(() => speakText(lastMsg.text), 300);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    const cleanText = text
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E0}-\u{1F1FF}\u{200D}\u{FE0F}]/gu, '')
      .replace(/[#*`_~|\\\[\]{}@^&%$]/g, ' ') 
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    
    const isHindiTarget = lang === 'Hindi' || lang === 'Hinglish' || lang === 'Bhojpuri' || lang === 'Urdu' || lang === 'Sanskrit';
    
    let selectedVoice: SpeechSynthesisVoice | null = null;

    if (buddy === 'Ananya') {
      // ANANYA VOICE LOGIC (Improved for Female Voice)
      if (isHindiTarget) {
        // 1. Try to find specific high-quality Hindi female voices by known names
        selectedVoice = voices.find(v => 
          (v.lang.startsWith('hi') || v.lang.includes('IN')) && 
          (v.name.includes('Kalpana') || v.name.includes('Lekha') || v.name.includes('Swara') || v.name.includes('Komal'))
        );

        // 2. Fallback to generic Google Hindi Female
        if (!selectedVoice) {
          selectedVoice = voices.find(v => 
            (v.lang.startsWith('hi') || v.lang.includes('IN')) && 
            (v.name.includes('Google') || v.name.includes('Female')) &&
            !v.name.includes('Male')
          );
        }
      }
      
      // 3. Fallback to Indian-English Female (Great for Hinglish) or Standard Female
      if (!selectedVoice) {
        selectedVoice = voices.find(v => 
          (v.lang === 'en-IN' && v.name.includes('Female')) ||
          (v.name.includes('Google') && v.name.includes('Female')) ||
          (v.name.toLowerCase().includes('samantha')) ||
          (v.name.toLowerCase().includes('victoria'))
        );
      }

      // Tuned for a sweet, energetic girl tone
      utterance.pitch = 1.35; // Higher pitch for female voice
      utterance.rate = 1.0; 
    } else {
      // ARAV VOICE LOGIC
      if (isHindiTarget) {
        selectedVoice = voices.find(v => 
          (v.lang.startsWith('hi') || v.lang.includes('IN')) && 
          (v.name.includes('Male') || v.name.includes('Hemant') || v.name.includes('Rishi'))
        );
      }

      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang === 'en-IN' && v.name.includes('Male')) ||
                        voices.find(v => v.name.includes('Google') && v.name.includes('Male')) ||
                        voices.find(v => v.name.toLowerCase().includes('david')) || null;
      }

      utterance.pitch = 0.9;
      utterance.rate = 0.98;
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = isHindiTarget ? 'hi-IN' : 'en-US';
      if (buddy === 'Ananya') utterance.pitch = 1.4; // Force high pitch if fallback used
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    const handleVoices = () => {
      window.speechSynthesis.getVoices();
    };
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = handleVoices;
    }
    handleVoices();
  }, []);

  const handleSend = async (overrideInput?: string) => {
    if (!buddy) return;
    const textToSend = overrideInput || input;
    if (!textToSend.trim() && !selectedImage) return;

    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithBuddy([...messages, userMsg], buddy, lang, selectedImage || undefined);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
        setSelectedImage(null);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Yaar network glitch! Fir se try karein?' }]);
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = lang === 'Hindi' || lang === 'Hinglish' ? 'hi-IN' : 'en-US';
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
      {/* Starry Purple Background Layer */}
      <div className="absolute inset-0 z-0">
        {[...Array(50)].map((_, i) => (
          <div 
            key={i} 
            className="star" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`, 
              height: `${Math.random() * 2 + 1}px`,
              '--duration': `${2 + Math.random() * 5}s`,
              '--delay': `${Math.random() * 5}s`,
              backgroundColor: i % 5 === 0 ? '#d8b4fe' : '#ffffff' 
            } as any} 
          />
        ))}

        <div className="absolute -top-10 -left-10 w-72 h-72 opacity-40 animate-pulse pointer-events-none" style={{ animationDuration: '10s' }}>
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_60px_rgba(168,85,247,0.3)]">
            <defs>
              <radialGradient id="purpleMoonGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f3e8ff" />
                <stop offset="60%" stopColor="#d8b4fe" />
                <stop offset="100%" stopColor="#7e22ce" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="url(#purpleMoonGradient)" />
            <circle cx="35" cy="35" r="7" fill="#6b21a8" opacity="0.3" />
            <circle cx="65" cy="45" r="10" fill="#6b21a8" opacity="0.2" />
            <circle cx="45" cy="70" r="5" fill="#6b21a8" opacity="0.3" />
          </svg>
        </div>

        <div className="nebula w-[800px] h-[800px] bg-purple-900/40 bottom-[-20%] left-[-20%] pointer-events-none"></div>
        <div className="nebula w-[600px] h-[600px] bg-fuchsia-900/30 top-[20%] right-[-10%] pointer-events-none"></div>
      </div>

      {!buddy ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 z-10">
          <div className="bg-purple-900/10 backdrop-blur-xl border border-purple-500/20 rounded-[40px] p-12 text-center shadow-2xl">
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-2 text-glow-purple">Buddy Station</h2>
            <p className="text-purple-300/40 text-[10px] tracking-[0.4em] uppercase font-black mb-12">Connect with your neural friend</p>
            
            <div className="flex flex-col sm:flex-row gap-8 w-full max-w-lg">
              <button 
                onClick={() => setBuddy('Ananya')}
                className="flex-1 bg-white/5 border border-pink-500/20 rounded-[32px] p-8 flex flex-col items-center gap-4 hover:border-pink-500/50 hover:bg-pink-500/10 transition-all group shadow-lg"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-pink-500/20 blur-2xl rounded-full scale-150 group-hover:bg-pink-500/40 transition-all"></div>
                  <GirlAvatar size="w-24 h-24" />
                </div>
                <div className="text-center mt-2 relative z-10">
                  <h3 className="text-xl font-bold text-pink-400 uppercase tracking-tighter">Ananya</h3>
                  <p className="text-[10px] text-white/40 font-bold tracking-widest uppercase">Sweet Bestie</p>
                </div>
              </button>

              <button 
                onClick={() => setBuddy('Arav')}
                className="flex-1 bg-white/5 border border-blue-500/20 rounded-[32px] p-8 flex flex-col items-center gap-4 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group shadow-lg"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 group-hover:bg-blue-500/40 transition-all"></div>
                  <BoyAvatar size="w-24 h-24" />
                </div>
                <div className="text-center mt-2 relative z-10">
                  <h3 className="text-xl font-bold text-blue-400 uppercase tracking-tighter">Arav</h3>
                  <p className="text-[10px] text-white/40 font-bold tracking-widest uppercase">Cool Bro</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="px-6 py-4 flex items-center justify-between border-b border-white/5 z-20 backdrop-blur-md bg-black/20">
            <div className="flex items-center gap-4">
              <button onClick={() => { setBuddy(null); setMessages([]); }} className="text-purple-300/40 hover:text-white p-2 transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="flex items-center gap-3">
                 <div className="relative">
                   <div className={`absolute inset-0 blur-lg rounded-full ${buddy === 'Ananya' ? 'bg-pink-500/30' : 'bg-blue-500/30'}`}></div>
                   {buddy === 'Ananya' ? <GirlAvatar size="w-10 h-10" isSpeaking={isSpeaking} /> : <BoyAvatar size="w-10 h-10" isSpeaking={isSpeaking} />}
                 </div>
                 <div>
                   <h3 className={`text-sm font-black uppercase tracking-wider ${buddy === 'Ananya' ? 'text-pink-400' : 'text-blue-400'}`}>{buddy}</h3>
                   <p className="text-[10px] text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                     <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></span>
                     Neural Active
                   </p>
                 </div>
              </div>
            </div>
            <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-white/5 border border-white/10 text-[10px] text-purple-300/60 font-black uppercase tracking-widest rounded-full px-5 py-2.5 outline-none hover:border-purple-500/30 transition-all"
              >
                {SUPPORTED_LANGUAGES.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
              </select>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 custom-scrollbar z-10 flex flex-col">
            {messages.length === 0 && (
              <div className="my-auto flex flex-col items-center justify-center p-10 text-center animate-fadeIn">
                <div className="bg-white/5 backdrop-blur-xl border border-white/5 p-8 rounded-[32px] max-w-sm shadow-2xl">
                  <p className="text-purple-100/70 text-lg mb-8 italic leading-relaxed">
                    {buddy === 'Ananya' ? '"Hi yaar! Bahut bore ho rahi thi, chalo baatein karte hain? ✨"' : '"Hey bro! Kya scene hai? Kuch chill karein? 🚀"'}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {['Koi shayari sunao', 'Ek joke sunao', 'Advice do', 'Songs batao'].map((txt) => (
                      <button 
                        key={txt}
                        onClick={() => setInput(txt)} 
                        className="p-3.5 bg-white/5 border border-white/10 rounded-2xl text-[9px] text-purple-300/50 font-black uppercase tracking-widest hover:border-purple-500/40 hover:text-white transition-all active:scale-95"
                      >
                        {txt.split(' ')[1] || txt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className={`flex flex-col gap-2 max-w-[80%] ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`px-6 py-4 shadow-2xl backdrop-blur-2xl ${
                    m.role === 'user' 
                      ? 'bg-purple-600/30 text-white border border-purple-500/30 user-bubble-shape' 
                      : `bg-gray-900/40 text-purple-50/90 border ${buddy === 'Ananya' ? 'border-pink-500/20' : 'border-blue-500/20'} ai-bubble-shape`
                  }`}>
                    <p className="text-[16px] leading-relaxed font-medium tracking-tight whitespace-pre-wrap">{m.text}</p>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start animate-fadeIn">
                <div className="bg-white/5 backdrop-blur-xl p-4 ai-bubble-shape border border-white/5 flex gap-4 items-center">
                   <div className="relative">
                     <div className={`absolute inset-0 blur-md rounded-full ${buddy === 'Ananya' ? 'bg-pink-500/20' : 'bg-blue-500/20'}`}></div>
                     {buddy === 'Ananya' ? <GirlAvatar size="w-7 h-7" isThinking={true} /> : <BoyAvatar size="w-7 h-7" isThinking={true} />}
                   </div>
                   <div className="flex gap-1.5">
                     <div className={`w-2 h-2 rounded-full animate-bounce ${buddy === 'Ananya' ? 'bg-pink-500 shadow-[0_0_8px_#f472b6]' : 'bg-blue-500 shadow-[0_0_8px_#3b82f6]'}`}></div>
                     <div className={`w-2 h-2 rounded-full animate-bounce delay-150 ${buddy === 'Ananya' ? 'bg-pink-500' : 'bg-blue-500'}`}></div>
                     <div className={`w-2 h-2 rounded-full animate-bounce delay-300 ${buddy === 'Ananya' ? 'bg-pink-500' : 'bg-blue-500'}`}></div>
                   </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-6 pb-12 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
            {selectedImage && (
              <div className="mb-6 relative inline-block group ml-4">
                <img 
                  src={`data:${selectedImage.mimeType};base64,${selectedImage.data}`} 
                  className={`h-28 w-28 object-cover rounded-3xl border border-white/20 shadow-2xl transition-transform group-hover:scale-105 ${buddy === 'Ananya' ? 'shadow-pink-500/20' : 'shadow-blue-500/20'}`}
                />
                <button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-red-600 text-white rounded-full p-2 shadow-2xl hover:bg-red-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            )}

            <div className="flex items-center gap-4 max-w-4xl mx-auto w-full">
              <div className="flex-1 flex items-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[32px] px-6 py-2 focus-within:border-purple-500/50 transition-all shadow-inner group">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 text-purple-300/40 hover:text-purple-400 transition-colors"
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
                  placeholder={`Send a cosmic message to ${buddy}...`}
                  className="flex-1 bg-transparent border-none text-white px-4 py-4 focus:outline-none placeholder-purple-300/20 font-medium"
                />
                <button 
                  onClick={startListening}
                  className={`p-3 rounded-full transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-purple-300/40 hover:text-purple-400'}`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v8a3 3 0 01-3 3 3 3 0 01-3-3V7a3 3 0 013-3z" /></svg>
                </button>
              </div>
              <button
                onClick={() => handleSend()}
                disabled={loading || (!input.trim() && !selectedImage)}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-2xl ${buddy === 'Ananya' ? 'bg-pink-600 hover:bg-pink-500 shadow-pink-600/30' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30'} disabled:opacity-20 active:scale-95 group`}
              >
                <svg className="w-8 h-8 transform rotate-45 text-white transition-transform group-active:translate-x-1 group-active:-translate-y-1" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BuddySection;
