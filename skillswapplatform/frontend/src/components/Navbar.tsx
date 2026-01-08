import * as React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const isLoggedIn = true; // Replace with actual auth logic

  function handleLogout() {
    // Replace with actual logout logic
    window.location.href = "/";
  }

  return (
    <nav className="fixed top-0 w-full bg-white shadow-sm p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-medium text-gray-800">SkillSwapPlatform</Link>
        <div className="flex items-center gap-4">
          <Link to="/skills" className="text-purple-500 hover:underline">Skills</Link>
          <Link to="/messages" className="text-purple-500 hover:underline">Messages</Link>
          <Link to="/about" className="text-purple-500 hover:underline">About</Link>
          {isLoggedIn ? (
            <div className="relative">
              <button
                className="text-purple-500 hover:underline"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                Profile
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-md">
                  <Link
                    to="/dashboard"
                    className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile/edit"
                    className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Edit Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Settings
                  </Link>
                  <button
                    className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/signup" className="text-purple-500 hover:underline">Sign Up</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

