"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import {
  FaBookOpen,
  FaChalkboard,
  FaUserGraduate,
  FaMale,
  FaFemale,
  FaChalkboardTeacher,
} from "react-icons/fa";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});


const COLOR_MAP = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  purple: "text-purple-400",
  blue: "text-blue-400",
  cyan: "text-cyan-400",
  pink: "text-pink-400",
};

export default function DashboardPage() {
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalMale, setTotalMale] = useState(0);
  const [totalFemale, setTotalFemale] = useState(0);
  const [totalClasses, setTotalClasses] = useState(0);
  const [totalSubjects, setTotalSubjects] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchTotals = async () => {
    try {
      
      const studentsRes = await fetch("http://localhost:5000/api/students", { cache: "no-store" });
      const studentsData = await studentsRes.json();

      setTotalStudents(studentsData.length);
      setTotalMale(studentsData.filter(s => s.gender === "Male").length);
      setTotalFemale(studentsData.filter(s => s.gender === "Female").length);

    
      const classesRes = await fetch("http://localhost:5000/api/classes/count", { cache: "no-store" });
      const classesData = await classesRes.json();
      setTotalClasses(classesData.total);

      
      const subjectsRes = await fetch("http://localhost:5000/api/subjects/count", { cache: "no-store" });
      const subjectsData = await subjectsRes.json();
      setTotalSubjects(subjectsData.total);

     
      const teachersRes = await fetch("http://localhost:5000/api/teachers/count", { cache: "no-store" });
      const teachersData = await teachersRes.json();
      setTotalTeachers(teachersData.total);

      setLoading(false);
    } catch (error) {
      console.error(error);
      setMessage("Failed to fetch totals from server.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTotals();
  }, []);

  if (loading) {
    return (
      <div className={`flex justify-center items-center min-h-screen text-white ${poppins.className}`}>
        Loading...
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen bg-gray-900 ${poppins.className}`}>
      <Sidebar />

      <main className="flex-1 min-h-screen p-10">
        <h1 className="text-4xl font-medium mb-10 text-white mt-10 sm:mt-0">
  Dashboard
</h1>


        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          <Card icon={<FaBookOpen />} label="Total Subjects" value={totalSubjects} color="green" />
          <Card icon={<FaChalkboard />} label="Total Classes" value={totalClasses} color="yellow" />
          <Card icon={<FaChalkboardTeacher />} label="Total Teacher" value={totalTeachers} color="purple" />
        </div>

        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <Card icon={<FaUserGraduate />} label="Total Students" value={totalStudents} color="blue" />
          <Card icon={<FaMale />} label="Male" value={totalMale} color="cyan" />
          <Card icon={<FaFemale />} label="Female" value={totalFemale} color="pink" />
        </div>

        {message && <p className="text-red-500 mt-6">{message}</p>}
      </main>
    </div>
  );
}


function Card({ icon, label, value, color }) {
  const textColor = COLOR_MAP[color] || "text-white";

  return (
    <div className="bg-gray-800 shadow-lg rounded-xl p-8 text-center hover:bg-gray-700 transition">
      <div className={`flex justify-center mb-4 text-5xl ${textColor}`}>
        {icon}
      </div>
      <h2 className="text-xl font-semibold mb-2 text-white">{label}</h2>
      <p className="text-4xl font-bold text-white">{value}</p>
    </div>
  );
}
