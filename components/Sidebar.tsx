
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FiMenu,
  FiX,
  FiHome,
  FiUser,
  FiClipboard,
  FiBook,
  FiLogOut,
} from "react-icons/fi";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUsername = localStorage.getItem("username");
      setUsername(storedUsername || "Admin");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    router.push("/");
  };

  return (
    <div className={poppins.className}>
     
      <div className="md:hidden flex items-center justify-between bg-gray-900 text-white p-4 fixed top-0 left-0 right-0 z-50 shadow-lg">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1"
        >
          {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

    
      <aside
        className={`
          bg-gray-900 text-white flex flex-col p-6 h-screen 
          fixed top-0 left-0 z-40 shadow-2xl
          transform transition-transform duration-300 ease-in-out
          w-64 flex-shrink-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:w-64 md:shadow-none
        `}
      >
       
        <h1 className="text-2xl font-bold mb-8 hidden md:block">STUDENT MANAGER</h1>

        <nav className="flex flex-col gap-3 flex-1 mt-20 md:mt-0">
         
          <a
            href="/dashboard"
            className="hover:bg-gray-800 px-3 py-2 rounded flex items-center gap-3"
          >
            <FiHome size={20} /> Dashboard
          </a>

        
          <a href="/students" className="hover:bg-gray-800 px-3 py-2 rounded flex items-center gap-3">
            <FiUser size={20} /> Students
          </a>

          <a href="/grades" className="hover:bg-gray-800 px-3 py-2 rounded flex items-center gap-3">
            <FiClipboard size={20} /> Grades
          </a>

          <a href="/classes" className="hover:bg-gray-800 px-3 py-2 rounded flex items-center gap-3">
            <FiBook size={20} /> Classes
          </a>
        </nav>

      
        <div className="mt-auto pt-4 border-t border-gray-700">
          <div className="mb-2 px-3 py-2 text-white font-medium text-sm md:text-base">
            Hello, {username}
          </div>
          <button
  onClick={handleLogout}
  className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded flex items-center gap-2 w-full justify-center"
>
  <FiLogOut size={20} /> Logout
</button>

        </div>
      </aside>

    
      {isOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </div>
  );
}