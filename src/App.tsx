import React from 'react';
import Chat from './components/Chat';
import MapView from './components/MapView';

export default function App() {
  return (
    <div className="flex h-screen w-full overflow-hidden font-sans text-stone-900">
      {/* Main Map Area */}
      <main className="flex-1 relative bg-stone-100">
        <MapView />
      </main>

      {/* Chat Sidebar */}
      <aside className="w-full md:w-[400px] lg:w-[450px] h-full z-20">
        <Chat />
      </aside>
    </div>
  );
}
