import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PixelCard from "./components/PixelCard";
import { ArrowRight, Star } from "lucide-react";


import logoImage from "./assets/image.png"; 

const competitors = [
  { id: 'keboda', name: 'KEBODA', variant: 'blue' },
  { id: 'bosch', name: 'BOSCH', variant: 'default' },
  { id: 'parker', name: 'PARKER', variant: 'pink' },
  { id: 'maxon', name: 'MAXON', variant: 'yellow' },
];

export default function Home() {
  const navigate = useNavigate();
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("grabr_favorites");
    if (saved) setFavCount(JSON.parse(saved).length);
  }, []);

  return (
    <div className="relative z-10 p-8 min-h-screen flex flex-col items-center justify-center">
      
      <button 
        onClick={() => navigate("/favorites")}
        className="fixed top-8 right-8 z-50 bg-yellow-500 hover:bg-yellow-400 text-black px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-2xl transition-all hover:scale-105 active:scale-95"
      >
        <Star size={20} fill="black" />
        FAVORIS ({favCount})
      </button>

      <header className="text-center mb-20">
        <div className="flex items-center justify-center">
          <img 
            src={logoImage} 
            alt="Logo" 
            className="h-[30px] w-auto object-contain drop-shadow-[0_0_10px_rgba(79,70,229,0.2)]"
          />
        </div>
        
        <p className="text-slate-400 font-bold tracking-[0.5em] uppercase text-sm mt-6">
          Select a target to monitor
        </p>
      </header>

      <main 
        className="grid grid-cols-1 md:grid-cols-2 items-center justify-center"
        style={{ justifyItems: 'center', justifyContent: 'center', columnGap: '16rem', rowGap: '10rem' }}
      >
        {competitors.map((comp) => (
          <div 
            key={comp.id} 
            onClick={() => navigate(`/monitor/${comp.id}`)} 
            className="flex flex-col items-center w-fit cursor-pointer group"
          >
            <PixelCard variant={comp.variant} gap={8} speed={30} className="shadow-2xl">
              <div className="pixel-card-content pointer-events-none">
                <span className="text-[10px] font-black opacity-40 tracking-widest uppercase mb-2 block">
                  Target: {comp.id}
                </span>
                <h2 className="text-4xl font-black text-white mb-2">{comp.name}</h2>
                <div className="mt-4 flex justify-center">
                   <div className="p-2 bg-white/5 rounded-full border border-white/10 group-hover:bg-indigo-500 transition-colors">
                      <ArrowRight size={20} className="text-white" />
                   </div>
                </div>
              </div>
            </PixelCard>
          </div>
        ))}
      </main>
    </div>
  );
}