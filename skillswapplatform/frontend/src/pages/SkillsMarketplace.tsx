import * as React from "react";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../AuthContext";

interface Skill {
  skillId: number;
  skill_name: string;
  skill_info: string;
}

interface PotentialMatch {
  userId: number;
  Display_name: string;
}

function SkillsMarketplace() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [search, setSearch] = useState("");
  const [potentialMatches, setPotentialMatches] = useState<PotentialMatch[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSkills() {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:3000/api/skills", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error("Failed to load skills");
        setSkills(data);
      } finally {
        setLoading(false);
      }
    }
    fetchSkills();
  }, []);

  async function fetchPotentialMatches(skillId: number) {
    if (!user) return;
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:3000/api/matches/users/${user.userId}/potential-matches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error("Failed to fetch potential matches");
      setPotentialMatches(data);
      setSelectedSkillId(skillId);
    } catch (err) {
      alert("Failed to fetch potential matches.");
    }
  }

  async function createMatch(partnerId: number) {
    if (!user || !selectedSkillId) return;
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const response = await fetch("http://localhost:3000/api/matches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId1: user.userId,
          userId2: partnerId,
          teachSkillId1: selectedSkillId, // Placeholder; adjust based on your logic
          learnSkillId1: selectedSkillId,
          teachSkillId2: selectedSkillId,
          learnSkillId2: selectedSkillId,
          matchStatus: "Pending",
        }),
      });
      if (!response.ok) throw new Error("Failed to create match");
      alert("Match created successfully!");
      setPotentialMatches([]);
      setSelectedSkillId(null);
    } catch (err) {
      alert("Failed to create match.");
    }
  }

  const filteredSkills = skills.filter(skill =>
    skill.skill_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Skills Marketplace</h1>
          <input
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500 mb-6"
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {loading ? (
            <p className="text-gray-600">Loading...</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredSkills.map(skill => (
                <div key={skill.skillId} className="p-4 bg-white rounded-lg shadow-md hover:bg-indigo-50 transition">
                  <h2 className="text-lg font-medium text-gray-800">{skill.skill_name}</h2>
                  <p className="text-sm text-gray-600">{skill.skill_info}</p>
                  {user && (
                    <button
                      onClick={() => fetchPotentialMatches(skill.skillId)}
                      className="mt-2 inline-block text-purple-500 hover:underline"
                    >
                      Find Matches
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {potentialMatches.length > 0 && (
            <section className="mt-6 p-6 bg-white rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Potential Matches</h2>
              <div className="space-y-4">
                {potentialMatches.map(match => (
                  <div key={match.userId} className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-gray-800">{match.Display_name}</p>
                    <button
                      onClick={() => createMatch(match.userId)}
                      className="mt-2 inline-block bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
                    >
                      Request Match
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default SkillsMarketplace;