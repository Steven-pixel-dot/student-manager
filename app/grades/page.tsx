"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { Poppins } from "next/font/google";
import { FaEdit, FaTrash, FaPlus, FaSearch, FaEllipsisV } from "react-icons/fa";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

type Student = { id: number; name: string };
type ClassType = { id: number; class_name: string };
type Grade = { id: number; studentName: string; subject: string; score: number };

export default function GradesPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassType[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editGrade, setEditGrade] = useState<Grade | null>(null);
  const [editStudent, setEditStudent] = useState<number | "">("");
  const [editClass, setEditClass] = useState<number | "">("");
  const [editScore, setEditScore] = useState<number | "">("");
  const [menuOpen, setMenuOpen] = useState<number | null>(null); // for mobile ellipsis

  const loadData = async () => {
    try {
      const [studentsRes, classesRes, gradesRes] = await Promise.all([
        fetch("http://localhost:5000/api/students"),
        fetch("http://localhost:5000/api/classes"),
        fetch("http://localhost:5000/api/grades"),
      ]);
      setStudents(await studentsRes.json());
      setClasses(await classesRes.json());
      setGrades(await gradesRes.json());
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openModal = (g?: Grade) => {
    if (g) {
      setEditGrade(g);
      setEditStudent(students.find(s => s.name === g.studentName)?.id || "");
      setEditClass(classes.find(c => c.class_name === g.subject)?.id || "");
      setEditScore(g.score);
    } else {
      setEditGrade(null);
      setEditStudent("");
      setEditClass("");
      setEditScore("");
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const saveGrade = async () => {
    if (!editStudent || !editClass || editScore === "")
      return alert("All fields are required");

    const studentName = students.find(s => s.id === editStudent)?.name;
    const subject = classes.find(c => c.id === editClass)?.class_name;

    const body = { studentName, subject, score: Number(editScore) };
    const url = editGrade
      ? `http://localhost:5000/api/grades/${editGrade.id}`
      : `http://localhost:5000/api/grades`;
    const method = editGrade ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    closeModal();
    loadData();
  };

  const deleteGrade = async (id: number) => {
    if (!confirm("Are you sure you want to delete this grade?")) return;
    await fetch(`http://localhost:5000/api/grades/${id}`, { method: "DELETE" });
    loadData();
  };

  const filteredGrades = grades.filter(
    g =>
      g.studentName.toLowerCase().includes(search.toLowerCase()) ||
      g.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`${poppins.className} flex min-h-screen bg-gray-900`}>
      <Sidebar />

      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Grades</h2>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <div className="relative flex-1">
              <FaSearch className="absolute top-3 left-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 p-3 rounded bg-gray-700 text-white border border-gray-600 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded flex items-center justify-center gap-2 w-full sm:w-auto"
              onClick={() => openModal()}
            >
              <FaPlus /> Add Grade
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block w-full overflow-x-auto rounded-lg shadow-lg">
          <table className="min-w-full bg-gray-800 text-sm md:text-base">
            <thead className="bg-gray-700 text-gray-200 uppercase text-xs md:text-sm sticky top-0">
              <tr>
                <th className="p-3 md:p-4">ID</th>
                <th className="p-3 md:p-4">Student</th>
                <th className="p-3 md:p-4">Subject</th>
                <th className="p-3 md:p-4">Score</th>
                <th className="p-3 md:p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrades.length > 0 ? (
                filteredGrades.map((g, i) => (
                  <tr
                    key={g.id}
                    className={`transition-colors ${i % 2 === 0 ? "bg-gray-800" : "bg-gray-700"} hover:bg-gray-600`}
                  >
                    <td className="p-2 md:p-4">{g.id}</td>
                    <td className="p-2 md:p-4">{g.studentName}</td>
                    <td className="p-2 md:p-4">{g.subject}</td>
                    <td className="p-2 md:p-4">{g.score}</td>
                    <td className="p-2 md:p-4 flex flex-col sm:flex-row gap-2">
                      <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-black px-3 py-1 rounded flex items-center gap-1 justify-center"
                        onClick={() => openModal(g)}
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded flex items-center gap-1 justify-center"
                        onClick={() => deleteGrade(g.id)}
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center p-6 text-gray-400 italic">
                    No grades available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        {/* Mobile Cards */}
<div className="md:hidden flex flex-col gap-4">
  {filteredGrades.length > 0 ? (
    filteredGrades.map((g) => (
      <div key={g.id} className="bg-gray-800 p-4 pt-10 rounded-lg shadow-md flex flex-col gap-2 relative">
        {/* Ellipsis at top-right */}
        <div className="absolute top-3 right-3">
          <button onClick={() => setMenuOpen(menuOpen === g.id ? null : g.id)}>
            <FaEllipsisV className="text-gray-300 hover:text-white" />
          </button>
          {menuOpen === g.id && (
            <div className="absolute right-0 mt-2 bg-gray-700 rounded shadow-md flex flex-col z-10 w-32">
              <button
                className="px-4 py-2 hover:bg-gray-600 flex items-center gap-2"
                onClick={() => { openModal(g); setMenuOpen(null); }}
              >
                <FaEdit /> Edit
              </button>
              <button
                className="px-4 py-2 hover:bg-gray-600 flex items-center gap-2"
                onClick={() => { deleteGrade(g.id); setMenuOpen(null); }}
              >
                <FaTrash /> Delete
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <span className="font-semibold text-white">Student:</span>
          <span className="text-gray-200">{g.studentName}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-white">Subject:</span>
          <span className="text-gray-200">{g.subject}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-white">Score:</span>
          <span className="text-gray-200">{g.score}</span>
        </div>
      </div>
    ))
  ) : (
    <div className="text-center text-gray-400 p-6 italic">No grades available</div>
  )}
</div>

      
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800/90 text-white rounded-lg shadow-lg w-full max-w-lg p-6 border border-gray-700">
              <h3 className="text-2xl font-semibold mb-4">
                {editGrade ? "Edit Grade" : "Add Grade"}
              </h3>
              <div className="flex flex-col gap-3">
                <select
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full"
                  value={editStudent}
                  onChange={(e) => setEditStudent(Number(e.target.value))}
                >
                  <option value="">Select Student</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full"
                  value={editClass}
                  onChange={(e) => setEditClass(Number(e.target.value))}
                >
                  <option value="">Select Subject</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Score"
                  value={editScore}
                  onChange={(e) => setEditScore(Number(e.target.value))}
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full"
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3 mt-5">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={saveGrade}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
