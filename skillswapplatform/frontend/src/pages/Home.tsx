import * as React from "react";
import Navbar2 from "../components/Navbar2"; // Use Navbar2 for public page

function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar2 />
      <main className="pt-16 pb-8">
        <section className="flex flex-col items-center text-center py-16">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to SkillSwapPlatform</h1>
          <p className="text-lg text-gray-600 max-w-2xl mb-6">
            Connect with others to share and learn skills. Whether you’re a teacher or a learner, we make skill exchange simple and fun!
          </p>
          <div className="space-x-4">
            <a href="/signup" className="p-3 bg-purple-500 text-white rounded hover:bg-purple-600">
              Join Now
            </a>
            <a href="/skills" className="p-3 border border-purple-500 text-purple-500 rounded hover:bg-purple-50">
              Explore Skills
            </a>
          </div>
        </section>
        <section className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Featured Skills</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 bg-white rounded-lg shadow-md">
              <h3 className="font-medium text-gray-800">Python Programming</h3>
              <p className="text-sm text-gray-600">Offered by Jane Doe</p>
            </div>
            <div className="p-4 bg-white rounded-lg shadow-md">
              <h3 className="font-medium text-gray-800">Graphic Design</h3>
              <p className="text-sm text-gray-600">Offered by John Smith</p>
            </div>
            <div className="p-4 bg-white rounded-lg shadow-md">
              <h3 className="font-medium text-gray-800">Yoga Basics</h3>
              <p className="text-sm text-gray-600">Offered by Emily Brown</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;