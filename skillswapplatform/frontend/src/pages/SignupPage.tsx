// src/pages/SignupPage.tsx
import * as React from "react";
import Navbar from "../components/Navbar2";
import SignupForm from "../components/SignupForm";

function SignupPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex justify-center items-center pt-16 min-h-[calc(100vh-4rem)]">
        <SignupForm />
      </main>
    </div>
  );
}

export default SignupPage;