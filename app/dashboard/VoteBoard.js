"use client";
import { useEffect, useState } from "react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEALS = ["Lunch", "Dinner"];

export default function VoteBoard() {
  const [options, setOptions] = useState([]);
  const [myVotes, setMyVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState(null);

  async function loadData() {
    setLoading(true);
    const [menuRes, voteRes] = await Promise.all([
      fetch("/api/menu").then((r) => r.json()),
      fetch("/api/vote").then((r) => r.json()),
    ]);
    setOptions(menuRes.options || []);
    setMyVotes(voteRes.votes || []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function castVote(menuOptionId) {
    setVotingId(menuOptionId);
    await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuOptionId }),
    });
    await loadData();
    setVotingId(null);
  }

  if (loading) return <p className="text-zinc-500">Loading this week's menu...</p>;

  if (options.length === 0) {
    return (
      <p className="bg-white border rounded-lg p-6 text-zinc-500">
        No menu has been posted for this week yet. Check back once your mess organizer publishes it, or ask them to visit the Admin page.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {DAYS.map((day) => {
        const dayOptions = options.filter((o) => o.day === day);
        if (dayOptions.length === 0) return null;
        return (
          <div key={day} className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold text-lg text-orange-800 mb-2">{day}</h2>
            {MEALS.map((meal) => {
              const mealOptions = dayOptions.filter((o) => o.mealSlot === meal);
              if (mealOptions.length === 0) return null;
              const myVote = myVotes.find((v) => v.day === day && v.mealSlot === meal);
              return (
                <div key={meal} className="mb-3">
                  <p className="text-sm font-medium text-zinc-500 mb-1">{meal}</p>
                  <div className="flex flex-wrap gap-2">
                    {mealOptions.map((opt) => {
                      const isMyVote = myVote?.menuOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => castVote(opt.id)}
                          disabled={votingId === opt.id}
                          className={`px-3 py-2 rounded-lg border text-sm flex items-center gap-2 ${
                            isMyVote
                              ? "bg-orange-600 text-white border-orange-600"
                              : "bg-orange-50 border-orange-200 text-orange-800 hover:bg-orange-100"
                          }`}
                        >
                          {opt.foodName}
                          <span className="text-xs opacity-75">({opt.votes.length})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
