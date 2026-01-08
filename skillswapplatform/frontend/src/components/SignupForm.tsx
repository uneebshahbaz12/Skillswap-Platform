import * as React from "react";
import { useState } from "react";
import { useAuth } from "../AuthContext";

function SignupForm() {
  const [Display_name, setDisplayName] = useState("");
  const [full_name, setFullName] = useState("");
  const [user_email, setUserEmail] = useState("");
  const [user_password, setUserPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [user_bio, setUserBio] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (user_password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:3000/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Display_name, full_name, user_password, user_email, user_bio }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Signup failed");
      login(data.token, { userId: data.userId, Display_name, user_email });
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function togglePasswordVisibility() {
    setShowPassword(!showPassword);
  }

  return (
    <div className="p-6 w-full max-w-md bg-white rounded-lg shadow-md">
      <h2 className="mb-6 text-2xl font-bold text-center text-gray-800">Join Us</h2>
      <form className="flex flex-col gap-4" onSubmit={handleSignup}>
        <div>
          <label htmlFor="Display_name" className="mb-1 text-sm text-gray-600 block">
            Display Name
          </label>
          <input
            id="Display_name"
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
            type="text"
            value={Display_name}
            required
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="full_name" className="mb-1 text-sm text-gray-600 block">
            Full Name
          </label>
          <input
            id="full_name"
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
            type="text"
            value={full_name}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="user_email" className="mb-1 text-sm text-gray-600 block">
            Email
          </label>
          <input
            id="user_email"
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
            type="email"
            value={user_email}
            required
            onChange={(e) => setUserEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="user_password" className="mb-1 text-sm text-gray-600 block">
            Password
          </label>
          <div className="relative">
            <input
              id="user_password"
              className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
              type={showPassword ? "text" : "password"}
              value={user_password}
              required
              onChange={(e) => setUserPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-500 text-sm"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1 text-sm text-gray-600 block">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
            type="password"
            value={confirmPassword}
            required
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="user_bio" className="mb-1 text-sm text-gray-600 block">
            Bio
          </label>
          <textarea
            id="user_bio"
            className="p-2 w-full rounded border border-gray-300 focus:outline-none focus:border-purple-500"
            value={user_bio}
            onChange={(e) => setUserBio(e.target.value)}
          />
        </div>
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        <button
          className="p-2 mt-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-purple-300"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Signing up..." : "Sign Up"}
        </button>
        <p className="mt-2 text-sm text-center text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-purple-500 hover:underline">
            Log in
          </a>
        </p>
      </form>
    </div>
  );
}

export default SignupForm;