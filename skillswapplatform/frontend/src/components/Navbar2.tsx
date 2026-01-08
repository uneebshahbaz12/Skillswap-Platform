
import * as React from "react";
import { Link } from "react-router-dom";

function Navbar2() {
  return (
    <nav className="fixed top-0 w-full bg-white shadow-sm p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-medium text-gray-800">SkillSwapPlatform</Link>
        <div className="flex gap-4">
          <Link to="/about" className="text-purple-500 hover:underline">About</Link>
          <Link to="/signup" className="text-purple-500 hover:underline">Sign Up</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar2;