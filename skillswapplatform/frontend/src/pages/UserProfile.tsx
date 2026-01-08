import * as React from "react";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";

interface User {
  userId: number;
  Display_name: string;
  full_name?: string;
  user_email: string;
  user_bio?: string;
}

interface UserSkill {
  skillId: number;
  skill_name: string;
  skill_type: "Teach" | "Learn";
  skill_level: number;
}

interface Rating {
  ratingId: number;
  raterId: number;
  raterName: string;
  skill_name: string;
  rating: number;
  comments: string;
}

interface Achievement {
  achievementId: number;
  badgeName: string;
  dateOfAchievement: string;
}

function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserData() {
      const token = localStorage.getItem("authToken");
      if (!token || !id) {
        setError("Not authenticated or invalid user ID");
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [userResponse, skillsResponse, ratingsResponse, achievementsResponse] = await Promise.all([
          fetch(`http://localhost:3000/api/users/${id}`, { headers }),
          fetch(`http://localhost:3000/api/userskills/users/${id}/skills`, { headers }),
          fetch(`http://localhost:3000/api/ratings/users/${id}/ratings`, { headers }),
          fetch(`http://localhost:3000/api/achievements/users/${id}/achievements`, { headers }),
        ]);

        if (!userResponse.ok) throw new Error("Failed to fetch user data");
        if (!skillsResponse.ok) throw new Error("Failed to fetch user skills");
        if (!ratingsResponse.ok) throw new Error("Failed to fetch user ratings");
        if (!achievementsResponse.ok) throw new Error("Failed to fetch user achievements");

        const userData = await userResponse.json();
        const skillsData = await skillsResponse.json();
        const ratingsData = await ratingsResponse.json();
        const achievementsData = await achievementsResponse.json();

        setUser(userData);
        setSkills(skillsData);
        setRatings(ratingsData);
        setAchievements(achievementsData);
      } catch (err: any) {
        setError(err.message || "Failed to load user data");
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">Loading...</div>;
  if (error) return <div className="min-h-screen bg-gray-50 flex justify-center items-center text-red-500">{error}</div>;
  if (!user) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">User not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* User Profile Section */}
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{user.Display_name}'s Profile</h2>
            <div className="space-y-2">
              <p className="text-gray-600"><strong>Full Name:</strong> {user.full_name || "Not provided"}</p>
              <p className="text-gray-600"><strong>Email:</strong> {user.user_email}</p>
              <p className="text-gray-600"><strong>Bio:</strong> {user.user_bio || "No bio set."}</p>
              <a href={`/messages`} className="mt-2 inline-block bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600">
                Message {user.Display_name}
              </a>
            </div>
          </section>

          {/* Skills to Teach Section */}
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Skills to Teach</h2>
            {skills.filter(s => s.skill_type === "Teach").length === 0 ? (
              <p className="text-gray-600">No skills to teach.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {skills.filter(s => s.skill_type === "Teach").map(skill => (
                  <div key={skill.skillId} className="p-4 bg-gray-50 rounded-lg hover:bg-indigo-50 transition">
                    <h3 className="font-medium text-gray-800">{skill.skill_name}</h3>
                    <p className="text-sm text-gray-600">Level: {skill.skill_level}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Skills to Learn Section */}
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Skills to Learn</h2>
            {skills.filter(s => s.skill_type === "Learn").length === 0 ? (
              <p className="text-gray-600">No skills to learn.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {skills.filter(s => s.skill_type === "Learn").map(skill => (
                  <div key={skill.skillId} className="p-4 bg-gray-50 rounded-lg hover:bg-indigo-50 transition">
                    <h3 className="font-medium text-gray-800">{skill.skill_name}</h3>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Ratings Section */}
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Ratings</h2>
            {ratings.length === 0 ? (
              <p className="text-gray-600">No ratings yet.</p>
            ) : (
              <div className="space-y-4">
                {ratings.map(rating => (
                  <div key={rating.ratingId} className="p-4 border border-gray-200 rounded-lg">
                    <p className="text-gray-800">
                      <strong>{rating.raterName}</strong> rated {rating.rating}/5 for {rating.skill_name}
                    </p>
                    <p className="text-sm text-gray-600 italic">"{rating.comments}"</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Achievements Section */}
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Achievements</h2>
            {achievements.length === 0 ? (
              <p className="text-gray-600">No achievements yet.</p>
            ) : (
              <div className="space-y-4">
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

export default UserProfile;