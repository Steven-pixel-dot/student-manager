"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { Poppins } from "next/font/google";
import { FaPlus, FaTrash, FaEdit, FaSearch, FaEllipsisV } from "react-icons/fa";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

type ClassType = {
  id: number;
  class_name: string;
  description: string;
  teacher: string;
  schedule: string;
};

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editClass, setEditClass] = useState<ClassType | null>(null);
  const [day, setDay] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [className, setClassName] = useState("");
  const [description, setDescription] = useState("");
  const [teacher, setTeacher] = useState("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

 
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".menu") && !target.closest(".menu-btn")) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadClasses = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/classes", { cache: "no-store" });
      const data = await res.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load classes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const openModal = (cls?: ClassType) => {
    if (cls) {
      setEditClass(cls);
      setClassName(cls.class_name);
      setDescription(cls.description);
      setTeacher(cls.teacher);

      try {
        const [d, timeRange] = cls.schedule.split(" | ");
        const [start, end] = timeRange.split(" - ");
        setDay(d);
        setStartTime(start);
        setEndTime(end);
      } catch {
        setDay("");
        setStartTime("");
        setEndTime("");
      }
    } else {
      setEditClass(null);
      setClassName("");
      setDescription("");
      setTeacher("");
      setDay("");
      setStartTime("");
      setEndTime("");
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const saveClass = async () => {
    if (!className || !description || !teacher || !day || !startTime || !endTime) {
      return alert("All fields are required");
    }

    const scheduleText = `${day} | ${startTime} - ${endTime}`;
    const body = { class_name: className, description, teacher, schedule: scheduleText };

    try {
      const url = editClass
        ? `http://localhost:5000/api/classes/${editClass.id}`
        : "http://localhost:5000/api/classes";
      const method = editClass ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert(err.error || "Failed to save class");
      }

      closeModal();
      loadClasses();
    } catch (error) {
      console.error("Failed to save class:", error);
      alert("Failed to save class");
    }
  };

  const deleteClass = async (id: number) => {
    if (!confirm("Are you sure you want to delete this class?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/classes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      loadClasses();
    } catch (error) {
      console.error("Failed to delete class:", error);
      alert("Failed to delete class");
    }
  };

  const filteredClasses = classes.filter(
    (c) =>
      c.class_name.toLowerCase().includes(search.toLowerCase()) ||
      c.teacher.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`${poppins.className} flex min-h-screen bg-gray-900`}>
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto">
     
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Classes</h2>

          <div className="flex gap-2 flex-wrap w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <FaSearch className="absolute top-3 left-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 p-3 w-full rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 w-full md:w-auto justify-center"
              onClick={() => openModal()}
            >
              <FaPlus /> Add Class
            </button>
          </div>
        </div>

      
        <div className="hidden md:block w-full overflow-x-auto rounded-lg shadow-lg">
          <table className="min-w-full bg-gray-800 text-sm sm:text-base">
            <thead className="bg-gray-700 text-gray-200 uppercase text-xs sm:text-sm sticky top-0">
              <tr>
                <th className="p-3 sm:p-4">ID</th>
                <th className="p-3 sm:p-4">Class Name</th>
                <th className="p-3 sm:p-4">Description</th>
                <th className="p-3 sm:p-4">Teacher</th>
                <th className="p-3 sm:p-4">Schedule</th>
                <th className="p-3 sm:p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.length > 0 ? (
                filteredClasses.map((c, i) => (
                  <tr
                    key={c.id}
                    className={`${i % 2 === 0 ? "bg-gray-800" : "bg-gray-700"} hover:bg-gray-600 transition-colors`}
                  >
                    <td className="p-3 sm:p-4 whitespace-nowrap">{c.id}</td>
                    <td className="p-3 sm:p-4 whitespace-nowrap">{c.class_name}</td>
                    <td className="p-3 sm:p-4">{c.description}</td>
                    <td className="p-3 sm:p-4 whitespace-nowrap">{c.teacher}</td>
                    <td className="p-3 sm:p-4 whitespace-nowrap">{c.schedule}</td>
                    <td className="p-3 sm:p-4 flex gap-2">
                    
                      <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded flex items-center gap-1 hidden md:flex"
                        onClick={() => openModal(c)}
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded flex items-center gap-1 hidden md:flex"
                        onClick={() => deleteClass(c.id)}
                      >
                        <FaTrash /> Delete
                      </button>

                   
                      <div className="relative md:hidden">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === c.id ? null : c.id)}
                          className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded menu-btn"
                        >
                          <FaEllipsisV />
                        </button>
                        {openMenuId === c.id && (
                          <div className="absolute right-0 mt-2 w-24 bg-gray-700 text-white rounded shadow-md z-50 flex flex-col menu">
                            <button
                              onClick={() => { openModal(c); setOpenMenuId(null); }}
                              className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              onClick={() => { deleteClass(c.id); setOpenMenuId(null); }}
                              className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                            >
                              <FaTrash /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center p-6 text-gray-400 italic">
                    No classes available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        
        <div className="md:hidden flex flex-col gap-4">
          {filteredClasses.length > 0 ? (
            filteredClasses.map((c) => (
              <div key={c.id} className="bg-gray-800 p-4 rounded-lg shadow-md flex flex-col gap-2 relative">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">Class:</span>
                    <span className="text-gray-200">{c.class_name}</span>
                  </div>

               
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === c.id ? null : c.id)}
                      className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded menu-btn"
                    >
                      <FaEllipsisV />
                    </button>
                    {openMenuId === c.id && (
                      <div className="absolute right-0 mt-2 w-24 bg-gray-700 text-white rounded shadow-md z-50 flex flex-col menu">
                        <button
                          onClick={() => { openModal(c); setOpenMenuId(null); }}
                          className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          onClick={() => { deleteClass(c.id); setOpenMenuId(null); }}
                          className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between">
                  <span className="font-semibold text-white">Description:</span>
                  <span className="text-gray-200">{c.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-white">Teacher:</span>
                  <span className="text-gray-200">{c.teacher}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-white">Schedule:</span>
                  <span className="text-gray-200">{c.schedule}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 p-6 italic">No classes available</div>
          )}
        </div>

    
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800/95 text-white rounded-lg shadow-lg w-full max-w-lg p-6 border border-gray-700">
              <h3 className="text-xl sm:text-2xl font-semibold mb-4">
                {editClass ? "Edit Class" : "Add Class"}
              </h3>

              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Class Name"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600"
                />
                <input
                  type="text"
                  placeholder="Teacher"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600"
                />

                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="p-3 rounded bg-gray-700 text-white border border-gray-600"
                >
                  <option value="">Select Day</option>
                  {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="p-3 rounded bg-gray-700 text-white border border-gray-600 flex-1"
                  />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="p-3 rounded bg-gray-700 text-white border border-gray-600 flex-1"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 mt-5">
                <button onClick={closeModal} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded">
                  Cancel
                </button>
                <button onClick={saveClass} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded">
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
