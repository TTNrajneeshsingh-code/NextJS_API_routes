"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [error, setError] = useState(null);

  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherSubject, setNewTeacherSubject] = useState("");

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/teachers");
      if (!res.ok) throw new Error("Failed to fetch teachers");
      const data = await res.json();
      setTeachers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchStudentsByTeacher = async (teacherId) => {
    if (!teacherId) return;
    try {
      const res = await fetch(`/api/teachers/${teacherId}/students`);
      if (!res.ok) throw new Error("Failed to fetch filtered students");
      const data = await res.json();
      setFilteredStudents(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetchStudents();
  }, []);

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    if (!newTeacherName || !newTeacherSubject) return;
    try {
      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTeacherName,
          subject: newTeacherSubject,
        }),
      });
      if (!res.ok) throw new Error("Failed to add teacher");

      setNewTeacherName("");
      setNewTeacherSubject("");
      fetchTeachers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTeacherSelect = (e) => {
    const tId = e.target.value;
    setSelectedTeacherId(tId);
    if (tId) {
      fetchStudentsByTeacher(tId);
    } else {
      setFilteredStudents([]);
    }
  };

  return (
    <div className="p-8 font-sans max-w-4xl mx-auto text-gray-900 bg-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">School Directory</h1>

      {error && (
        <div className="text-red-600 mb-4 bg-red-100 p-3 rounded">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 border rounded shadow-sm bg-gray-50">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">
            Teachers List
          </h2>
          <ul className="list-disc pl-5 mb-6">
            {teachers.map((t) => (
              <li key={t.id} className="mb-1">
                {t.name} <span className="text-gray-500">- {t.subject}</span>
              </li>
            ))}
          </ul>

          <h3 className="font-semibold mb-3">Add New Teacher</h3>
          <form onSubmit={handleAddTeacher} className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Name"
              className="border p-2 rounded"
              value={newTeacherName}
              onChange={(e) => setNewTeacherName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Subject"
              className="border p-2 rounded"
              value={newTeacherSubject}
              onChange={(e) => setNewTeacherSubject(e.target.value)}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Add Teacher
            </button>
          </form>
        </div>

        <div className="p-6 border rounded shadow-sm bg-gray-50 md:col-span-2 lg:col-span-1">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h2 className="text-xl font-semibold">Students Data</h2>
            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              Total: {students.length}
            </span>
          </div>

          <div className="mb-6 bg-white p-3 border rounded">
            <label className="mr-3 font-medium text-gray-700">
              Filter by Teacher:
            </label>
            <select
              className="border p-2 rounded w-full mt-2"
              value={selectedTeacherId}
              onChange={handleTeacherSelect}
            >
              <option value="">All Teachers</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.id})
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300 bg-gray-100">
                  <th className="p-2">ID</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Grade</th>
                  <th className="p-2">Teacher ID</th>
                </tr>
              </thead>
              <tbody>
                {(selectedTeacherId ? filteredStudents : students).map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-gray-200 bg-white hover:bg-gray-50"
                  >
                    <td className="p-2 border-r">{s.id}</td>
                    <td className="p-2 border-r font-medium">{s.name}</td>
                    <td className="p-2 border-r">{s.grade}</td>
                    <td className="p-2">{s.teacherId}</td>
                  </tr>
                ))}
                {selectedTeacherId && filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan="4"
                      className="p-4 text-center text-gray-500 bg-white"
                    >
                      No students match this teacher.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
