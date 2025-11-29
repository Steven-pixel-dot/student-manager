"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { Poppins } from "next/font/google";
import { FaEdit, FaTrash, FaPlus, FaSearch, FaEllipsisV } from "react-icons/fa";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-poppins" });

type Student = {
  id: number;
  name: string;
  email: string;
  age: number;
  course: string;
  address: string;
  contact_number: string;
  gender: string;
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [course, setCourse] = useState("");
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [gender, setGender] = useState("Male");

  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const courses = [
    "BSMT", "BSIT", "BSBA", "BSBM", "BSN", "BSED",
    "BSOA", "BSCrim", "BSME", "BSECE", "BSCE", "BSPsych", "BSHM", "BSHRM",
  ];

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

  const loadStudents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/students", { cache: "no-store" });
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error("Failed to load students:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const openModal = (student?: Student) => {
    if (student) {
      setEditStudent(student);
      setName(student.name);
      setEmail(student.email);
      setAge(student.age);
      setCourse(student.course);
      setAddress(student.address);
      setContactNumber(student.contact_number);
      setGender(student.gender);
    } else {
      setEditStudent(null);
      setName("");
      setEmail("");
      setAge("");
      setCourse("");
      setAddress("");
      setContactNumber("");
      setGender("Male");
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const saveStudent = async () => {
    if (!name || !email || age === "" || !course || !address || !contactNumber || !gender) {
      return alert("All fields are required");
    }

    const body = { name, email, age: Number(age), course, address, contact_number: contactNumber, gender };

    try {
      const url = editStudent
        ? `http://localhost:5000/api/students/${editStudent.id}`
        : "http://localhost:5000/api/students";
      const method = editStudent ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert(err.error || "Failed to save student");
      }

      closeModal();
      loadStudents();
    } catch (error) {
      console.error(error);
      alert("Failed to connect to server");
    }
  };

  const deleteStudent = async (id: number) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/students/${id}`, { method: "DELETE" });
      if (res.ok) loadStudents();
    } catch (error) {
      console.error(error);
    }
  };

  const filteredStudents = students.filter(
    s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.course.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`${poppins.className} flex min-h-screen bg-gray-900`}>
      <Sidebar />
      <main className="flex-1 p-4 md:p-10 overflow-y-auto">

       
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-white">Students</h2>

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
              <FaPlus /> Add Student
            </button>
          </div>
        </div>

      
        <div className="hidden md:block w-full overflow-x-auto rounded-lg shadow-lg">
          <table className="min-w-full bg-gray-800 text-sm md:text-base">
            <thead className="bg-gray-700 text-gray-200 uppercase text-xs md:text-sm sticky top-0">
              <tr>
                <th className="p-3 md:p-4">ID</th>
                <th className="p-3 md:p-4">Name</th>
                <th className="p-3 md:p-4">Email</th>
                <th className="p-3 md:p-4">Age</th>
                <th className="p-3 md:p-4">Course</th>
                <th className="p-3 md:p-4">Address</th>
                <th className="p-3 md:p-4">Contact</th>
                <th className="p-3 md:p-4">Gender</th>
                <th className="p-3 md:p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s, i) => (
                  <tr
                    key={s.id}
                    className={`transition-colors ${i % 2 === 0 ? "bg-gray-800" : "bg-gray-700"} hover:bg-gray-600`}
                  >
                    <td className="p-2 md:p-4">{s.id}</td>
                    <td className="p-2 md:p-4">{s.name}</td>
                    <td className="p-2 md:p-4 break-words">{s.email}</td>
                    <td className="p-2 md:p-4">{s.age}</td>
                    <td className="p-2 md:p-4">{s.course}</td>
                    <td className="p-2 md:p-4 break-words">{s.address}</td>
                    <td className="p-2 md:p-4">{s.contact_number}</td>
                    <td className="p-2 md:p-4">{s.gender}</td>
                    <td className="p-2 md:p-4 flex gap-2">
                     
                      <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded flex items-center gap-1 hidden md:flex"
                        onClick={() => openModal(s)}
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded flex items-center gap-1 hidden md:flex"
                        onClick={() => deleteStudent(s.id)}
                      >
                        <FaTrash /> Delete
                      </button>

                      
                      <div className="relative md:hidden">
                        <button
                          className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded menu-btn"
                          onClick={() => setOpenMenuId(openMenuId === s.id ? null : s.id)}
                        >
                          <FaEllipsisV />
                        </button>
                        {openMenuId === s.id && (
                          <div className="absolute right-0 mt-2 w-24 bg-gray-700 text-white rounded shadow-md flex flex-col menu z-50">
                            <button
                              onClick={() => { openModal(s); setOpenMenuId(null); }}
                              className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              onClick={() => { deleteStudent(s.id); setOpenMenuId(null); }}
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
                  <td colSpan={9} className="text-center p-6 text-gray-400">
                    No students available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        
        <div className="md:hidden flex flex-col gap-4">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((s) => (
              <div key={s.id} className="bg-gray-800 p-4 rounded-lg shadow-md flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">Name:</span>
                    <span className="text-gray-200">{s.name}</span>
                  </div>

            
                  <div className="relative">
                    <button
                      className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded menu-btn"
                      onClick={() => setOpenMenuId(openMenuId === s.id ? null : s.id)}
                    >
                      <FaEllipsisV />
                    </button>
                    {openMenuId === s.id && (
                      <div className="absolute right-0 mt-2 w-24 bg-gray-700 text-white rounded shadow-md flex flex-col menu z-50">
                        <button
                          onClick={() => { openModal(s); setOpenMenuId(null); }}
                          className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          onClick={() => { deleteStudent(s.id); setOpenMenuId(null); }}
                          className="px-3 py-2 hover:bg-gray-600 flex items-center gap-1"
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between"><span className="font-semibold text-white">Email:</span><span className="text-gray-200 break-words">{s.email}</span></div>
                <div className="flex justify-between"><span className="font-semibold text-white">Age:</span><span className="text-gray-200">{s.age}</span></div>
                <div className="flex justify-between"><span className="font-semibold text-white">Course:</span><span className="text-gray-200">{s.course}</span></div>
                <div className="flex justify-between"><span className="font-semibold text-white">Address:</span><span className="text-gray-200 break-words">{s.address}</span></div>
                <div className="flex justify-between"><span className="font-semibold text-white">Contact:</span><span className="text-gray-200">{s.contact_number}</span></div>
                <div className="flex justify-between"><span className="font-semibold text-white">Gender:</span><span className="text-gray-200">{s.gender}</span></div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 p-6">No students available</div>
          )}
        </div>

   
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800/90 text-white rounded-lg shadow-lg w-full max-w-lg p-6 border border-gray-700">
              <h3 className="text-2xl font-semibold mb-4">{editStudent ? "Edit Student" : "Add Student"}</h3>
              <div className="flex flex-col gap-3">
                <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full" />
                <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full" />
                <input type="number" placeholder="Age" value={age} onChange={e => setAge(Number(e.target.value))} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full" min={1} />
                <select value={course} onChange={e => setCourse(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full">
                  <option value="">Select Course</option>
                  {courses.map(c => (<option key={c} value={c}>{c}</option>))}
                </select>
                <input type="text" placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full" />
                <input type="text" placeholder="Contact Number" value={contactNumber} onChange={e => setContactNumber(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full" />
                <select value={gender} onChange={e => setGender(e.target.value)} className="p-3 rounded bg-gray-700 text-white border border-gray-600 w-full">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
                <button className="bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded" onClick={closeModal}>Cancel</button>
                <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded" onClick={saveStudent}>{editStudent ? "Update" : "Add"}</button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
