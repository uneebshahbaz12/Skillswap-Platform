import * as React from "react";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

interface User {
  userId: number;
  Display_name: string;
  user_email: string;
  full_name?: string;
  user_bio?: string;
}

interface UserSkill {
  skillId: number;
  skill_name: string;
  skill_type: "Teach" | "Learn";
  skill_level: number;
}

interface Match {
  matchId: number;
  partnerName: string;
  skillToLearn: string;
  skillToTeach: string;
  matchStatus: string;
}

interface Achievement {
  achievementId: number;
  badgeName: string;
  dateOfAchievement: string;
}

function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserData() {
      const token = localStorage.getItem("authToken");
      if (!token || !user) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [skillsResponse, matchesResponse, achievementsResponse] = await Promise.all([
          fetch(`http://localhost:3000/api/userskills/users/${user.userId}/skills`, { headers }),
          fetch(`http://localhost:3000/api/matches/users/${user.userId}/matches`, { headers }),
          fetch(`http://localhost:3000/api/achievements/users/${user.userId}/achievements`, { headers }),
        ]);

        const skillsData = await skillsResponse.json();
        const matchesData = await matchesResponse.json();
        const achievementsData = await achievementsResponse.json();

        if (!skillsResponse.ok || !matchesResponse.ok || !achievementsResponse.ok) {
          throw new Error("Failed to load data");
        }

        setSkills(skillsData);
        setMatches(matchesData);
        setAchievements(achievementsData);
      } catch (err) {
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, [user]);

  if (loading) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">Loading...</div>;
  if (error) return <div className="min-h-screen bg-gray-50 flex justify-center items-center text-red-500">{error}</div>;
  if (!user) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">User not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome, {user.Display_name}!</h2>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-gray-600"><strong>Email:</strong> {user.user_email}</p>
                <p className="text-gray-600"><strong>Bio:</strong> {user.user_bio || "No bio set."}</p>
                <Link to="/profile/edit" className="mt-2 inline-block bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600">
                  Edit Profile
                </Link>
              </div>
            </div>
          </section>
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Skills to Teach</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {skills.filter(s => s.skill_type === "Teach").map(skill => (
                <div key={skill.skillId} className="p-4 bg-gray-50 rounded-lg hover:bg-indigo-50 transition">
                  <h3 className="font-medium text-gray-800">{skill.skill_name}</h3>
                  <p className="text-sm text-gray-600">Level: {skill.skill_level}</p>
                </div>
              ))}
            </div>
            <Link to="/profile/edit" className="mt-4 inline-block text-purple-500 hover:underline">
              Add or Edit Skills
            </Link>
          </section>
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Skills to Learn</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {skills.filter(s => s.skill_type === "Learn").map(skill => (
                <div key={skill.skillId} className="p-4 bg-gray-50 rounded-lg hover:bg-indigo-50 transition">
                  <h3 className="font-medium text-gray-800">{skill.skill_name}</h3>
                </div>
              ))}
            </div>
            <Link to="/profile/edit" className="mt-4 inline-block text-purple-500 hover:underline">
              Add or Edit Skills
            </Link>
          </section>
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Active Matches</h2>
            {matches.length === 0 ? (
              <p className="text-gray-600">No active matches.</p>
            ) : (
              <div className="space-y-4">
                {matches.map(match => (
                  <div key={match.matchId} className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-gray-800">
                      Teaching {match.skillToTeach} to {match.partnerName} and learning {match.skillToLearn}
                    </p>
                    <p className="text-sm text-gray-600">Status: {match.matchStatus}</p>
                    <Link to={`/messages/${match.matchId}`} className="text-purple-500 hover:underline">
                      Message {match.partnerName}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Achievements</h2>
            {achievements.length === 0 ? (
              <p className="text-gray-600">No achievements yet.</p>
            ) : (
              <div className="space-y-2">
                {achievements.map(achievement => (
                  <div key={achievement.achievementId} className="p-3 rounded-lg bg-indigo-50">
                    <p className="text-gray-800 font-medium">{achievement.badgeName}</p>
                    <p className="text-sm text-gray-600">
                      Achieved on {new Date(achievement.dateOfAchievement).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;