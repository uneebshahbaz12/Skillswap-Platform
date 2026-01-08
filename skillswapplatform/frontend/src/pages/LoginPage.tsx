import * as React from "react";
import Navbar from "../components/Navbar2";
import LoginForm from "../components/LoginForm";

function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="flex justify-center items-center pt-24 min-h-[calc(100vh_-_6rem)]">
        <LoginForm />
      </main>
    </div>
  );
}

export default LoginPage;