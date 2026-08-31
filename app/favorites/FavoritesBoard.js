"use client";
import { useEffect, useState } from "react";

export default function FavoritesBoard() {
  const [favorites, setFavorites] = useState([]);
  const [foodName, setFoodName] = useState("");

  async function load() {
    const data = await fetch("/api/favorites").then((r) => r.json());
    setFavorites(data.favorites || []);
  }

  useEffect(() => { load(); }, []);

  async function addFavorite(e) {
    e.preventDefault();
    if (!foodName.trim()) return;
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ foodName }),
    });
    setFoodName("");
    load();
  }

  async function removeFavorite(id) {
    await fetch(`/api/favorites/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <form onSubmit={addFavorite} className="flex gap-2 mb-4">
        <input
          className="border rounded-lg px-3 py-2 flex-1"
          placeholder="e.g. Chole Bhature"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
        />
        <button className="bg-orange-600 text-white rounded-lg px-4 py-2">Add</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {favorites.length === 0 && <p className="text-zinc-500 text-sm">No favorites yet — add one above!</p>}
        {favorites.map((f) => (
          <span key={f.id} className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-1 text-sm flex items-center gap-2">
            ⭐ {f.foodName}
            <button onClick={() => removeFavorite(f.id)} className="text-red-500 text-xs">✕</button>
          </span>
        ))}
      </div>
    </div>
  );
}
