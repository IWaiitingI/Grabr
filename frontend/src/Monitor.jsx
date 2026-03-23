import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Bell,
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  Star,
  Play,
} from "lucide-react";
import TiltedCard from "./components/TiltedCard";

export default function Monitor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);


  const getKey = (alert) =>
    `${alert.entreprise}-${alert.categorie}-${alert.resume}`;

  useEffect(() => {
    const saved = localStorage.getItem("grabr_favorites");
    if (saved) setFavorites(JSON.parse(saved));
    fetchAlerts();
  }, [id]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:8000/api/alerts?company=${id}`
      );
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };


  const handleScan = async () => {
    setLoading(true);
    try {
      await fetch("http://localhost:8000/api/scan", { method: "POST" });
      alert("Scan lancé avec succès");
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const toggleFavorite = (alert) => {
    const saved = localStorage.getItem("grabr_favorites");
    let currentFavs = saved ? JSON.parse(saved) : [];

    const key = getKey(alert);

    const isExisting = currentFavs.some(
      (f) => getKey(f) === key
    );

    let newFavs;

    if (isExisting) {
      newFavs = currentFavs.filter(
        (f) => getKey(f) !== key
      );
    } else {
      newFavs = [...currentFavs, alert];
    }

    setFavorites(newFavs);
    localStorage.setItem("grabr_favorites", JSON.stringify(newFavs));
  };

  return (
    <div className="relative z-10 p-8">
      {/* HEADER */}
      <header className="max-w-6xl mx-auto flex justify-between items-center mb-16 bg-white/90 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate("/")}
            className="p-3 bg-black/5 hover:bg-black/10 rounded-2xl text-black border border-black/10 transition-all"
          >
            <ChevronLeft size={24} />
          </button>

          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase text-black">
              {id} Monitoring
            </h1>
            <p className="font-bold uppercase text-xs tracking-widest text-indigo-900">
              Live intelligence feed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleScan}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg disabled:opacity-50"
          >
            <Play size={16} fill="white" />
            Lancer Scan
          </button>

          <button
            onClick={fetchAlerts}
            className="p-4 bg-black/5 hover:bg-black/10 rounded-full text-black transition-all"
          >
            <RefreshCw size={24} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {/* GRID */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 justify-items-center">
        {alerts.map((alert) => {
          const key = getKey(alert);
          const isFav = favorites.some((f) => getKey(f) === key);

          return (
            <TiltedCard
              key={key}
              containerHeight="320px"
              containerWidth="95%"
              imageHeight="320px"
              imageWidth="950px"
              imageSrc="https://img.freepik.com/vecteurs-libre/banniere-floue-degrade-blanc-abstrait-pour-votre-site-web-votre-application_1017-43270.jpg?semt=ais_hybrid&w=740&q=80"
              displayOverlayContent={true}
              overlayContent={
                <div className="w-full h-full p-8 flex flex-col justify-between">
                  
                  {/* TOP */}
                  <div className="flex justify-between items-start">
                    
                    <div className="flex gap-3">
                      <div className="bg-indigo-500/80 p-3 rounded-xl text-white">
                        <Bell size={24} />
                      </div>

                      <button
                        onClick={() => toggleFavorite(alert)}
                        className={`p-3 rounded-xl border transition-all ${
                          isFav
                            ? "bg-yellow-500 border-yellow-400 text-white"
                            : "bg-white/10 border-white/20 text-white/50"
                        }`}
                      >
                        <Star
                          size={24}
                          fill={isFav ? "#facc15" : "none"}
                          stroke={isFav ? "#facc15" : "white"}
                        />
                      </button>
                    </div>

                    <span className="bg-indigo-400/20 px-3 py-1 rounded-full text-[10px] font-black uppercase text-indigo-300">
                      {alert.categorie}
                    </span>
                  </div>

                  {/* CONTENT */}
                  <div className="mt-4">
                    <h2 className="text-3xl font-black mb-2 text-white">
                      {alert.entreprise}
                    </h2>

                    <p className="text-sm italic text-slate-200 line-clamp-3 mb-4 leading-relaxed">
                      {alert.resume}
                    </p>

                    <div className="pt-4 border-t border-white/10 flex justify-end">
                      <a
                        href={alert.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-[10px] font-black text-indigo-300 hover:text-white"
                      >
                        CONSULTER LA SOURCE <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>

                </div>
              }
            />
          );
        })}
      </main>
    </div>
  );
}