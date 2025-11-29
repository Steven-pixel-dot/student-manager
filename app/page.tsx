"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const login = async () => {
    if (!username || !password) return setMessage("Username and password required");

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok) {
      
        localStorage.setItem("username", username);
        localStorage.setItem("token", "dummy_token"); 
        router.push("/dashboard");
      } else {
        setMessage(data.error || "Login failed");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setMessage("Cannot reach server. Make sure backend is running.");
    }
  };

  return (
    <div className={`${poppins.className} flex min-h-screen bg-gray-900`}>
      <main className="flex-1 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-700">
          <h1 className="text-3xl font-bold text-white mb-6 text-center">
            Student Management
          </h1>

          <input
            type="text"
            placeholder="Username"
            className="w-full mb-4 p-3 rounded bg-gray-700 text-white placeholder-gray-400 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full mb-4 p-3 rounded bg-gray-700 text-white placeholder-gray-400 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded font-semibold text-white transition-all"
            onClick={login}
          >
            Login
          </button>

          {message && (
            <p className="mt-4 text-red-500 text-center">{message}</p>
          )}

          <p className="mt-6 text-gray-400 text-center">
            No account?{" "}
            <span
              className="text-blue-500 hover:underline cursor-pointer"
              onClick={() => router.push("/register")}
            >
              Register
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
