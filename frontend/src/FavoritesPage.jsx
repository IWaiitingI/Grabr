import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ChevronLeft, ExternalLink, Bell } from "lucide-react";
import TiltedCard from "./components/TiltedCard";

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);

  // clé unique
  const getKey = (fav) =>
    `${fav.entreprise}-${fav.categorie}-${fav.resume}`;

  // filtres
  const [filterEntreprise, setFilterEntreprise] = useState("all");
  const [filterCategorie, setFilterCategorie] = useState("all");
  const [filterDate, setFilterDate] = useState(""); // calendrier

  useEffect(() => {
    const saved = localStorage.getItem("grabr_favorites");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  // conversion date (FR → input date)
  const formatToInputDate = (dateStr) => {
    const [datePart] = dateStr.split(" ");
    const [day, month, year] = datePart.split("/");
    return `${year}-${month}-${day}`;
  };

  // options dynamiques
  const entreprises = [...new Set(favorites.map(f => f.entreprise))];
  const categories = [...new Set(favorites.map(f => f.categorie))];

  // filtrage
  const filteredFavorites = favorites.filter(fav => {
    const favDateFormatted = formatToInputDate(fav.date);

    return (
      (filterEntreprise === "all" || fav.entreprise === filterEntreprise) &&
      (filterCategorie === "all" || fav.categorie === filterCategorie) &&
      (filterDate === "" || favDateFormatted === filterDate)
    );
  });

  // tri par date (récent → ancien)
  const sortedFavorites = [...filteredFavorites].sort((a, b) => {
    return new Date(b.date.split(" ")[0].split("/").reverse().join("-")) -
           new Date(a.date.split(" ")[0].split("/").reverse().join("-"));
  });

  // suppression favori
  const removeFavorite = (fav) => {
    const key = getKey(fav);

    const newFavs = favorites.filter(
      (f) => getKey(f) !== key
    );

    setFavorites(newFavs);
    localStorage.setItem(
      "grabr_favorites",
      JSON.stringify(newFavs)
    );
  };

  return (
    <div className="relative z-10 p-8 min-h-screen text-white">
      
      {/* HEADER */}
      <header className="max-w-6xl mx-auto flex justify-between items-center mb-12 bg-white/90 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-2xl">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate("/")}
            className="p-3 bg-black/5 hover:bg-black/10 rounded-2xl text-black border border-black/10 transition-all"
          >
            <ChevronLeft size={24} />
          </button>

          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase text-black">
              Archives Épinglées
            </h1>
            <p className="text-indigo-600 font-bold uppercase text-xs tracking-widest text-center">
              Renseignements prioritaires
            </p>
          </div>
        </div>

        <Star size={40} className="text-yellow-500" fill="currentColor" />
      </header>

      {/* FILTRES */}
      <div className="max-w-7xl mx-auto mb-10 flex flex-wrap gap-4 justify-center">

        {/* ENTREPRISE */}
        <select
          value={filterEntreprise}
          onChange={(e) => setFilterEntreprise(e.target.value)}
          className="px-4 py-2 rounded-xl bg-black/10 text-black font-bold"
        >
          <option value="all">Toutes entreprises</option>
          {entreprises.map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>

        {/* CATEGORIE */}
        <select
          value={filterCategorie}
          onChange={(e) => setFilterCategorie(e.target.value)}
          className="px-4 py-2 rounded-xl bg-black/10 text-black font-bold"
        >
          <option value="all">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* CALENDRIER */}
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-4 py-2 rounded-xl bg-black/10 text-black font-bold"
        />

        <button
          onClick={() => setFilterDate("")}
          className="px-4 py-2 rounded-xl bg-red-500 text-white font-bold"
        >
          Reset date
        </button>

      </div>

      {/* GRID */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 justify-items-center">
        
        {sortedFavorites.length === 0 ? (
          <div className="col-span-full py-20 text-center opacity-50 italic">
            Aucun favori correspondant.
          </div>
        ) : (
          sortedFavorites.map((fav) => {
            const key = getKey(fav);

            return (
              <TiltedCard
                key={key}
                containerHeight="320px"
                containerWidth="95%"
                imageHeight="320px"
                imageWidth="950px"
                imageSrc="https://img.freepik.com/vecteurs-libre/banniere-floue-degrade-blanc-abstrait-pour-votre-site-web-votre-application_1017-43270.jpg"
                displayOverlayContent={true}
                overlayContent={
                  <div className="w-full h-full p-8 flex flex-col justify-between pointer-events-none">
                    
                    {/* TOP */}
                    <div className="flex justify-between items-start">
                      
                      <div className="flex gap-3">
                        <div className="bg-indigo-500/80 p-3 rounded-xl">
                          <Bell size={24} />
                        </div>

                        <button
                          onClick={() => removeFavorite(fav)}
                          className="p-3 rounded-xl bg-red-500 text-white pointer-events-auto shadow-lg hover:scale-105 transition"
                        >
                          <Star size={24} fill="white" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="bg-indigo-400/20 px-3 py-1 rounded-full text-[10px] font-black uppercase text-indigo-300">
                          {fav.entreprise}
                        </span>
                        <p className="text-[10px] opacity-50 mt-1">
                          {fav.date}
                        </p>
                      </div>
                    </div>

                    {/* CONTENT */}
                    <div className="mt-4">
                      <h2 className="text-2xl font-black mb-2">
                        {fav.entreprise}
                      </h2>

                      <p className="text-sm italic text-slate-200 line-clamp-3 mb-4 leading-snug">
                        {fav.resume}
                      </p>

                      <div className="pt-4 border-t border-white/10 flex justify-end">
                        <a
                          href={fav.url}
                          target="_blank"
                          rel="noreferrer"
                          className="pointer-events-auto flex items-center gap-2 text-[10px] font-black text-yellow-500 hover:text-white uppercase tracking-widest"
                        >
                          Source directe <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>

                  </div>
                }
              />
            );
          })
        )}
      </main>
    </div>
  );
}