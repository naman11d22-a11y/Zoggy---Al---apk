
import React, { useState, useRef, useEffect } from 'react';
import { chatWithEmma, getPronunciationFeedback } from '../services/gemini';
import { Message, Language, SUPPORTED_LANGUAGES } from '../types';
import TeacherAvatar from './TeacherAvatar';

const EmmaTeacherSection: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Language>('Hindi');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const [practiceSentence, setPracticeSentence] = useState<string | null>(null);
  const [isRecordingPractice, setIsRecordingPractice] = useState(false);
  const [practiceResult, setPracticeResult] = useState<{ score: number; feedback: string } | null>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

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
    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find(v => 
      (v.name.toLowerCase().includes('samantha') || 
       v.name.toLowerCase().includes('victoria') ||
       v.name.toLowerCase().includes('female')) && 
       v.lang.includes('en')
    );

    if (femaleVoice) utterance.voice = femaleVoice;
    utterance.rate = 1.0; 
    utterance.pitch = 1.4; 
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim()) return;

    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatWithEmma([...messages, userMsg], lang);
      if (response) {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Stellar connection lost. Please try again.' }]);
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

  const startPractice = (sentence: string) => {
    setPracticeSentence(sentence);
    setPracticeResult(null);
  };

  const recordPractice = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsRecordingPractice(true);
    recognition.onend = () => setIsRecordingPractice(false);
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (practiceSentence) {
        setPracticeLoading(true);
        try {
          const result = await getPronunciationFeedback(practiceSentence, transcript, lang);
          setPracticeResult(result);
        } catch (e) {
          console.error(e);
        } finally {
          setPracticeLoading(false);
        }
      }
    };
    recognition.start();
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#020205] relative overflow-hidden">
      {/* Red Space Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Stars */}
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
              backgroundColor: i % 4 === 0 ? '#fca5a5' : '#ffffff' 
            } as any} 
          />
        ))}

        {/* Falling Stars (Shooting Stars) */}
        {[...Array(6)].map((_, i) => (
          <div 
            key={`shooting-${i}`} 
            className="absolute h-px bg-gradient-to-r from-red-500/80 to-transparent w-24 animate-shooting z-0"
            style={{ 
              top: `${Math.random() * 50}%`,
              left: `${Math.random() * 50}%`,
              '--duration': `${3 + Math.random() * 4}s`,
              '--delay': `${Math.random() * 10}s`
            } as any}
          />
        ))}

        {/* Red Glowing Moon */}
        <div className="absolute -bottom-20 -left-20 w-80 h-80 opacity-30 animate-pulse pointer-events-none" style={{ animationDuration: '12s' }}>
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_80px_rgba(239,68,68,0.3)]">
            <defs>
              <radialGradient id="redMoonGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fee2e2" />
                <stop offset="60%" stopColor="#fca5a5" />
                <stop offset="100%" stopColor="#ef4444" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="url(#redMoonGradient)" />
            <circle cx="30" cy="30" r="10" fill="#991b1b" opacity="0.3" />
            <circle cx="70" cy="50" r="8" fill="#991b1b" opacity="0.2" />
          </svg>
        </div>

        {/* Red/Crimson Nebulae */}
        <div className="nebula w-[800px] h-[800px] bg-red-950/20 top-[-10%] right-[-10%] pointer-events-none"></div>
        <div className="nebula w-[600px] h-[600px] bg-rose-950/20 bottom-[10%] left-[20%] pointer-events-none"></div>
      </div>

      {/* Header Info */}
      <div className="px-6 py-4 flex items-center justify-between z-20 backdrop-blur-md bg-black/20 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
             <div className="relative">
               <div className="absolute inset-0 blur-lg rounded-full bg-red-500/20"></div>
               <TeacherAvatar size="w-10 h-10" isSpeaking={isSpeaking} />
             </div>
             <div>
               <h3 className="text-sm font-black uppercase tracking-wider text-red-400">Emma Tutor</h3>
               <p className="text-[10px] text-red-500 font-bold uppercase flex items-center gap-1.5">
                 <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_#ef4444]"></span>
                 Linguistic Core Active
               </p>
             </div>
          </div>
        </div>
        <select 
            value={lang} 
            onChange={(e) => setLang(e.target.value as Language)}
            className="bg-white/5 border border-white/10 text-[10px] text-red-300/60 font-black uppercase tracking-widest rounded-full px-5 py-2.5 outline-none hover:border-red-500/30 transition-all"
          >
            {SUPPORTED_LANGUAGES.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
          </select>
      </div>

      {/* Messages */}
      {messages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center animate-fadeIn z-10 px-10 text-center pb-20">
          <div className="relative mb-10">
            <div className="absolute inset-0 bg-red-500/10 blur-3xl rounded-full scale-150"></div>
            <TeacherAvatar size="w-36 h-36" isSpeaking={isSpeaking} />
          </div>
          <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">
            Stellar <span className="text-red-500 text-glow-red">English</span>
          </h2>
          <p className="text-red-300/40 text-[10px] tracking-[0.4em] uppercase font-black mb-12">Universal Language Interface</p>
          
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
             <button onClick={() => setInput("Teach me basic English greetings")} className="glass-panel p-5 rounded-[24px] text-[10px] text-red-400 font-black uppercase tracking-widest hover:bg-red-500/10 hover:border-red-500/50 transition-all">Basic Course</button>
             <button onClick={() => setInput("Practice advanced speaking with me")} className="glass-panel p-5 rounded-[24px] text-[10px] text-red-400 font-black uppercase tracking-widest hover:bg-red-500/10 hover:border-red-500/50 transition-all">Expert Dialogue</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-8 custom-scrollbar z-10 flex flex-col">
          {messages.map((m, i) => {
            const isLatestModelMessage = i === messages.length - 1 && m.role === 'model';
            return (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className="flex flex-col gap-2 max-w-[85%]">
                  <div className={`flex items-end gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`px-6 py-5 shadow-2xl backdrop-blur-xl group relative ${
                      m.role === 'user' 
                        ? 'bg-indigo-600/30 text-white border border-indigo-500/30 user-bubble-shape' 
                        : 'bg-gray-900/40 text-red-50/90 border border-red-500/10 ai-bubble-shape'
                    }`}>
                      <p className="text-[16px] leading-relaxed font-medium tracking-tight whitespace-pre-wrap">{m.text}</p>
                      
                      {m.role === 'model' && (
                        <button 
                          onClick={() => startPractice(m.text)}
                          className="absolute -right-12 top-2 p-3 text-red-400/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all bg-white/5 rounded-xl border border-white/5"
                          title="Practice Pronunciation"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v8a3 3 0 01-3 3 3 3 0 01-3-3V7a3 3 0 013-3z" /></svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start items-center gap-4 ml-4">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-red-500/50 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-red-500/50 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-red-500/50 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      )}

      {/* Practice Overlay */}
      {practiceSentence && (
        <div className="absolute inset-x-0 bottom-[130px] mx-8 z-50 animate-fadeIn">
          <div className="bg-red-950/20 backdrop-blur-2xl border border-red-500/30 rounded-[32px] p-8 shadow-2xl relative">
            <button onClick={() => setPracticeSentence(null)} className="absolute top-6 right-6 text-white/30 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-4">Neural Pronunciation Lab</h4>
            <p className="text-white text-xl font-bold mb-8 italic leading-snug">"{practiceSentence}"</p>

            {practiceResult ? (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-6 mb-6">
                  <div className={`text-5xl font-black ${practiceResult.score > 80 ? 'text-emerald-500' : 'text-yellow-500'}`}>
                    {practiceResult.score}%
                  </div>
                  <div className="h-3 flex-1 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${practiceResult.score > 80 ? 'bg-emerald-500' : 'bg-yellow-500'}`} style={{ width: `${practiceResult.score}%` }} />
                  </div>
                </div>
                <p className="text-white/70 leading-relaxed mb-8">{practiceResult.feedback}</p>
                <button onClick={() => setPracticeResult(null)} className="w-full py-4 bg-red-600/20 border border-red-500/40 text-red-400 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-red-600/40 transition-all">Retry Analysis</button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6">
                <button onClick={recordPractice} disabled={practiceLoading} className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl ${isRecordingPractice ? 'bg-red-500 animate-pulse scale-110 shadow-red-500/40' : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'}`}>
                  {practiceLoading ? <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" /> : <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v8a3 3 0 01-3 3 3 3 0 01-3-3V7a3 3 0 013-3z" /></svg>}
                </button>
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                  {isRecordingPractice ? 'Observing Phonetics...' : practiceLoading ? 'Computing Score...' : 'Initiate Recording'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modern Space Input */}
      <div className="p-6 pb-12 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        <div className="flex items-center gap-4 max-w-4xl mx-auto w-full">
          <div className="flex-1 flex items-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[32px] px-6 py-2 focus-within:border-red-500/50 transition-all shadow-inner group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Communicate with Emma..."
              className="flex-1 bg-transparent border-none text-white px-4 py-4 focus:outline-none placeholder-red-300/20 font-medium"
            />
            <button onClick={startListening} className={`p-3 rounded-full transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-red-300/40 hover:text-red-400'}`}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-20a3 3 0 013 3v8a3 3 0 01-3 3 3 3 0 01-3-3V7a3 3 0 013-3z" /></svg>
            </button>
          </div>
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="w-16 h-16 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-500 disabled:opacity-20 transition-all shadow-2xl shadow-red-600/30 group"
          >
            <svg className="w-8 h-8 transform rotate-45 text-white transition-transform group-active:translate-x-1 group-active:-translate-y-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmmaTeacherSection;
