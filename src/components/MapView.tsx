import React, { useEffect, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

export default function MapView() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  return (
    <div className="relative w-full h-full bg-stone-200 flex items-center justify-center overflow-hidden">
      {/* Abstract Map Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0" style={{ 
          backgroundImage: `radial-gradient(#000 1px, transparent 1px)`, 
          backgroundSize: '40px 40px' 
        }} />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[150px]" />
      </div>

      <div className="z-10 text-center px-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-xl mb-4 text-emerald-600">
          <Navigation size={32} className="animate-pulse" />
        </div>
        <h2 className="text-2xl font-semibold text-stone-800 mb-2">Interactive Map View</h2>
        <p className="text-stone-500 max-w-md mx-auto">
          {coords 
            ? `Your current coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
            : "Waiting for location access..."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <div className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-lg border border-stone-200 text-sm font-medium text-stone-600 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            Real-time Grounding
          </div>
          <div className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-lg border border-stone-200 text-sm font-medium text-stone-600 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            Live Search
          </div>
        </div>
      </div>

      {/* Decorative UI elements */}
      <div className="absolute top-8 left-8 p-4 bg-white/90 backdrop-blur shadow-lg rounded-xl border border-stone-200 hidden md:block">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-stone-100 rounded-lg flex items-center justify-center text-stone-400">
            <MapPin size={20} />
          </div>
          <div>
            <div className="text-xs font-bold text-stone-900 uppercase tracking-wider">Current Area</div>
            <div className="text-sm text-stone-500">Scanning surroundings...</div>
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-1.5 w-32 bg-stone-100 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-emerald-500" />
          </div>
          <div className="h-1.5 w-24 bg-stone-100 rounded-full overflow-hidden">
            <div className="h-full w-1/2 bg-blue-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
