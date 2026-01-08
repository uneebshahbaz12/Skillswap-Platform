import * as React from "react";
import { useState } from "react";
import Navbar from "../components/Navbar"; // Use Navbar for authenticated page

function Settings() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await fetch("/api/users/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      alert("Settings updated successfully!");
    } catch (err) {
      setError("Failed to update settings.");
    }
  }

  async function handleDeleteAccount() {
    if (confirm("Are you sure you want to delete your account?")) {
      await fetch("/api/users", { method: "DELETE" });
      window.location.href = "/";
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="pt-16 pb-8 px-4">
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Account Settings</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">New Email</label>
              <input
                className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">New Password</label>
              <input
                className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-red-500">{error}</p>}
            <button
              className="p-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              type="submit"
            >
              Save Changes
            </button>
          </form>
          <button
            className="mt-4 p-2 bg-red-500 text-white rounded hover:bg-red-600"
            onClick={handleDeleteAccount}
          >
            Delete Account
          </button>
        </div>
      </main>
    </div>
  );
}

export default Settings;