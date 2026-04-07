import React, { useState, useEffect } from "react";
import StudentForm from "./components/StudentForm";
import StudentTable from "./components/StudentTable";
import { Student, StudentFormData } from "./types";
import { GraduationCap, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch("/api/students");
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      showNotification("Failed to fetch students", "error");
    }
  };

  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddStudent = async (formData: StudentFormData) => {
    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add student");
      }

      showNotification("Student registered successfully!", "success");
      fetchStudents();
    } catch (error: any) {
      showNotification(error.message, "error");
    }
  };

  const handleUpdateStudent = async (formData: StudentFormData) => {
    try {
      const response = await fetch(`/api/students/${formData.rollNo}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update student");
      }

      showNotification("Student record updated!", "success");
      setEditingStudent(null);
      fetchStudents();
    } catch (error: any) {
      showNotification(error.message, "error");
    }
  };

  const handleDeleteStudent = async (rollNo: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      const response = await fetch(`/api/students/${rollNo}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete student");
      }

      showNotification("Student record deleted", "success");
      fetchStudents();
    } catch (error: any) {
      showNotification(error.message, "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-200">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">EduManage</h1>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">Student Portal</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Dashboard</a>
            <a href="#" className="text-blue-600">Students</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Courses</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Settings</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-4">
            <div className="sticky top-28">
              <StudentForm
                onSubmit={editingStudent ? handleUpdateStudent : handleAddStudent}
                initialData={editingStudent}
                onCancel={editingStudent ? () => setEditingStudent(null) : undefined}
              />
              
              <div className="mt-8 p-6 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-100 overflow-hidden relative">
                <div className="relative z-10">
                  <h3 className="font-bold text-lg mb-2">Need Help?</h3>
                  <p className="text-blue-100 text-sm leading-relaxed">
                    Manage student registrations, updates, and deletions with ease. Search by Roll No to find specific records.
                  </p>
                </div>
                <GraduationCap className="absolute -right-4 -bottom-4 text-blue-500 opacity-20" size={120} />
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-8">
            <StudentTable
              students={students}
              onDelete={handleDeleteStudent}
              onEdit={setEditingStudent}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
          </div>
        </div>
      </main>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 z-50 ${
              notification.type === "success" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
            }`}
          >
            {notification.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span className="font-medium">{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400 text-sm">
            &copy; 2026 EduManage Systems. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
