import * as React from "react";
import { useState, useEffect } from "react";
import { useAuth } from "../AuthContext";
import Navbar from "../components/Navbar";

interface Skill {
  skillId: number;
  skill_name: string;
}

interface UserSkill {
  skillId: number;
  skill_type: "Teach" | "Learn";
  skill_level: number;
}

interface User {
  userId: number;
  Display_name: string;
  full_name?: string;
  user_email: string;
  user_bio?: string;
}

export default function ProfileEdit() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [skillType, setSkillType] = useState<"Teach" | "Learn">("Teach");
  const [skillLevel, setSkillLevel] = useState<number>(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const token = localStorage.getItem("authToken");
      if (!token || !user) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [userResponse, skillsResponse, userSkillsResponse] = await Promise.all([
          fetch(`http://localhost:3000/api/users/${user.userId}`, { headers }),
          fetch(`http://localhost:3000/api/skills`, { headers }),
          fetch(`http://localhost:3000/api/userskills/users/${user.userId}/skills`, { headers }),
        ]);

        if (!userResponse.ok) throw new Error("Failed to fetch user data");
        if (!skillsResponse.ok) throw new Error("Failed to fetch skills");
        if (!userSkillsResponse.ok) throw new Error("Failed to fetch user skills");

        const userData = await userResponse.json();
        const skillsData = await skillsResponse.json();
        const userSkillsData = await userSkillsResponse.json();

        setDisplayName(userData.Display_name);
        setFullName(userData.full_name || "");
        setEmail(userData.user_email);
        setBio(userData.user_bio || "");
        setSkills(skillsData);
        setUserSkills(userSkillsData);
      } catch (err: any) {
        setError(err.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user]);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("authToken");
    if (!token || !user) {
      setError("Not authenticated");
      return;
    }

    try {
      const skill = skills.find(s => s.skill_name === selectedSkill);
      if (!skill) {
        setError("Please select a valid skill");
        return;
      }

      const response = await fetch("http://localhost:3000/api/userskills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: user.userId,
          skillId: skill.skillId,
          skill_type: skillType,
          skill_level: skillType === "Teach" ? skillLevel : null,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setUserSkills([...userSkills, { skillId: skill.skillId, skill_type: skillType, skill_level: skillLevel }]);
        setSelectedSkill("");
        setSkillType("Teach");
        setSkillLevel(1);
      } else {
        setError(data.message || "Failed to add skill");
      }
    } catch (err) {
      setError("Failed to add skill");
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("authToken");
    if (!token || !user) {
      setError("Not authenticated");
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/api/users/${user.userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          Display_name: displayName,
          full_name: fullName,
          user_email: email,
          user_bio: bio,
        }),
      });

      if (!response.ok) throw new Error("Failed to update profile");
      alert("Profile updated successfully!");
    } catch (err) {
      setError("Failed to update profile");
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">Loading...</div>;
  if (error) return <div className="min-h-screen bg-gray-50 flex justify-center items-center text-red-500">{error}</div>;
  if (!user) return <div className="min-h-screen bg-gray-50 flex justify-center items-center">User not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Edit Profile</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-gray-700">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-gray-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-2 border rounded-md"
                  rows={4}
                />
              </div>
              <button
                type="submit"
                className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
              >
                Update Profile
              </button>
            </form>
          </section>

          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add Skill</h2>
            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-gray-700">Select Skill</label>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="w-full p-2 border rounded-md"
                  required
                >
                  <option value="">Select a skill</option>
                  {skills.map(skill => (
                    <option key={skill.skillId} value={skill.skill_name}>
                      {skill.skill_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700">Skill Type</label>
                <select
                  value={skillType}
                  onChange={(e) => setSkillType(e.target.value as "Teach" | "Learn")}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="Teach">Teach</option>
                  <option value="Learn">Learn</option>
                </select>
              </div>
              {skillType === "Teach" && (
                <div>
                  <label className="block text-gray-700">Skill Level (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(Number(e.target.value))}
                    className="w-full p-2 border rounded-md"
                    required
                  />
                </div>
              )}
              <button
                type="submit"
                className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
              >
                Add Skill
              </button>
            </form>
            {error && <p className="text-red-500 mt-4">{error}</p>}
          </section>

          <section className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Skills</h2>
            {userSkills.length === 0 ? (
              <p className="text-gray-600">No skills added yet.</p>
            ) : (
              <div className="space-y-2">
                {userSkills.map(skill => {
                  const skillData = skills.find(s => s.skillId === skill.skillId);
                  return (
                    <div key={skill.skillId} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-800">
                        <strong>{skillData?.skill_name}</strong> - {skill.skill_type}
                        {skill.skill_type === "Teach" && ` (Level: ${skill.skill_level})`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}