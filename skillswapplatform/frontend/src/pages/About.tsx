import * as React from "react";
import Navbar2 from "../components/Navbar2"; // Use Navbar2 for public page

function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar2 />
      <main className="flex flex-col items-center pt-16 pb-8 min-h-[calc(100vh-4rem)]">
        <section className="p-6 w-full max-w-4xl bg-white rounded-lg shadow-md">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
            About SkillSwapPlatform
          </h1>
          <div className="space-y-8">
            {/* Our Story */}
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">Our Story</h2>
              <p className="text-gray-700 leading-relaxed">
                SkillSwapPlatform was founded in 2024 with a mission to democratize learning and skill-sharing. We noticed that many people have unique skills they’d love to share, but finding the right learners or teachers was challenging. Our platform bridges that gap by connecting individuals globally, fostering a community where everyone can teach, learn, and grow together. From coding to cooking, photography to yoga, we’re here to make skill exchange seamless and rewarding.
              </p>
            </div>

            {/* How It Works */}
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">How It Works</h2>
              <p className="text-gray-700 leading-relaxed">
                Getting started is simple:
              </p>
              <ul className="list-disc list-inside mt-2 text-gray-700 space-y-2">
                <li><strong>Sign Up:</strong> Create a free account in seconds.</li>
                <li><strong>List Your Skills:</strong> Add the skills you can teach or want to learn.</li>
                <li><strong>Connect:</strong> Browse the marketplace, request exchanges, and message others to arrange sessions.</li>
                <li><strong>Learn & Teach:</strong> Share your expertise and gain new skills through one-on-one or group sessions.</li>
                <li><strong>Track Progress:</strong> Use your dashboard to monitor exchanges, messages, and notifications.</li>
              </ul>
            </div>

            {/* Our Mission */}
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">Our Mission</h2>
              <p className="text-gray-700 leading-relaxed">
                We aim to create a global community where knowledge knows no boundaries. By empowering individuals to share their skills, we foster personal growth, cultural exchange, and lifelong learning. Whether you’re a beginner or an expert, SkillSwapPlatform is your space to connect, collaborate, and thrive.
              </p>
            </div>

            {/* FAQ */}
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">Frequently Asked Questions</h2>
              <div className="space-y-4 text-gray-700">
                <div>
                  <h3 className="font-medium">Is SkillSwapPlatform free to use?</h3>
                  <p>Yes, joining and using our core features is completely free! We may introduce premium features in the future.</p>
                </div>
                <div>
                  <h3 className="font-medium">How do I ensure a safe exchange?</h3>
                  <p>We encourage users to communicate via our messaging system and review profiles before starting an exchange. Report any issues to our support team.</p>
                </div>
                <div>
                  <h3 className="font-medium">Can I teach multiple skills?</h3>
                  <p>Absolutely! List as many skills as you’d like to share or learn on your profile.</p>
                </div>
              </div>
            </div>

            {/* Contact Us */}
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">Get in Touch</h2>
              <p className="text-gray-700 mb-4">
                Have questions or feedback? Reach out to us through the following channels:
              </p>
              <div className="flex justify-center gap-4">
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:bg-purple-600 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                    </svg>
                  </div>
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:bg-purple-600 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22 12a10 10 0 10-11 10V14h-3v-3h3V9a3 3 0 013-3h3v3h-3a1 1 0 00-1 1v2h4l-1 3h-3v8a10 10 0 0010-10z" />
                    </svg>
                  </div>
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:bg-purple-600 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14a5 5 0 00-5 5v14a5 5 0 005 5h14a5 5 0 005-5V5a5 5 0 00-5-5zM8 19H5V8h3v11zm-1.5-13a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm12 13h-3v-6c0-1.5-1-2-2-2s-2 .5-2 2v6h-3V8h3v1a3 3 0 016 0v10z" />
                    </svg>
                  </div>
                </a>
                <a href="mailto:support@skillswapplatform.com">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center hover:bg-purple-600 transition">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm-1 2l-8 5-8-5V6h16z" />
                    </svg>
                  </div>
                </a>
              </div>
            </div>

            {/* Commented CEO Contact Section */}
            {/*
            <div>
              <h2 className="text-xl font-semibold text-purple-500 mb-3">Meet Our CEO</h2>
              <p className="text-gray-700 mb-4">
                Want to speak directly with our CEO? Reach out to [CEO Name] for inquiries or partnerships.
              </p>
              <p className="text-gray-700">
                <strong>Email:</strong> <a href="mailto:ceo@skillswapplatform.com" className="text-purple-500 hover:underline">ceo@skillswapplatform.com</a>
              </p>
              <p className="text-gray-700">
                <strong>Phone:</strong> +1-123-456-7890
              </p>
            </div>
            */}
          </div>
        </section>
      </main>
    </div>
  );
}

export default About;