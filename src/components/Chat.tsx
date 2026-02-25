import React, { useState, useEffect, useRef } from 'react';
import { Send, MapPin, Loader2, ExternalLink, Navigation } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { getChatResponse, Message } from '../services/gemini';
import { cn } from '../utils';

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hi! I'm GeoGuide. I can help you find restaurants, parks, or any other places nearby. Where would you like to go today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | undefined>();
  const [locationError, setLocationError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          setLocationError("Could not access your location. Results may be less accurate.");
        }
      );
    } else {
      setLocationError("Geolocation is not supported by your browser.");
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await getChatResponse(input, location);
      setMessages((prev) => [...prev, response]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: "Sorry, I encountered an error. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 border-l border-stone-200 w-full max-w-md shadow-2xl">
      {/* Header */}
      <div className="p-4 border-bottom border-stone-200 bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
            <Navigation size={18} />
          </div>
          <div>
            <h1 className="font-semibold text-stone-900">GeoGuide AI</h1>
            <p className="text-[10px] uppercase tracking-wider text-stone-500 font-medium">Powered by Google Maps</p>
          </div>
        </div>
        {location ? (
          <div className="flex items-center gap-1 text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-full">
            <MapPin size={12} />
            <span>Live Location</span>
          </div>
        ) : (
          <div className="text-stone-400 text-xs italic">Location pending...</div>
        )}
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex flex-col max-w-[85%]",
              msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div
              className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                msg.role === 'user' 
                  ? "bg-stone-900 text-white rounded-tr-none" 
                  : "bg-white text-stone-800 shadow-sm border border-stone-100 rounded-tl-none"
              )}
            >
              <div className="prose prose-sm max-w-none prose-stone">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>

            {/* Grounding Chunks (Links) */}
            {msg.groundingChunks && msg.groundingChunks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {msg.groundingChunks.map((chunk, cIdx) => (
                  chunk.maps && (
                    <a
                      key={cIdx}
                      href={chunk.maps.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-stone-200 rounded-full text-[11px] font-medium text-stone-600 hover:bg-stone-50 hover:border-stone-300 transition-all shadow-sm group"
                    >
                      <MapPin size={12} className="text-emerald-600" />
                      <span>{chunk.maps.title || 'View on Maps'}</span>
                      <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  )
                ))}
              </div>
            )}
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-stone-400 text-xs animate-pulse">
            <Loader2 size={14} className="animate-spin" />
            <span>Searching Google Maps...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-stone-200">
        {locationError && (
          <p className="text-[10px] text-amber-600 mb-2 font-medium">{locationError}</p>
        )}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about nearby places..."
            className="w-full pl-4 pr-12 py-3 bg-stone-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-stone-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-emerald-600 text-white rounded-lg disabled:opacity-50 disabled:bg-stone-400 transition-all hover:bg-emerald-700"
          >
            <Send size={16} />
          </button>
        </form>
        <p className="mt-2 text-[10px] text-center text-stone-400">
          Try "Best coffee shops near me" or "Parks within walking distance"
        </p>
      </div>
    </div>
  );
}
