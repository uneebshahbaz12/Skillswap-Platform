import * as React from "react";
import Navbar2 from "../components/Navbar2"; // Use Navbar2 for public page

function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar2 />
      <main className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Oops, page not found!</h1>
          <p className="text-gray-600 mb-6">The page you’re looking for doesn’t exist.</p>
          <a href="/" className="p-2 bg-purple-500 text-white rounded hover:bg-purple-600">
            Back to Home
          </a>
        </div>
      </main>
    </div>
  );
}

export default NotFound;