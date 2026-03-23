import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PixelBlast from "./components/PixelBlast";
import Home from "./Home";
import Monitor from "./Monitor";
import FavoritesPage from "./FavoritesPage";

function App() {
  return (
    <Router>
      <div className="relative min-h-screen w-full font-sans overflow-x-hidden bg-black text-white">
        <PixelBlast />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/monitor/:id" element={<Monitor />} />
          <Route path="/favorites" element={<FavoritesPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;