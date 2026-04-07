/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent, useMemo } from "react";
import { 
  Plus, Trash2, CheckCircle, Circle, Loader2, Users, ListTodo, 
  BookOpen, Code, Mail, Tag, Search, Filter, X, Check, AlertCircle,
  ChevronRight, ExternalLink, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Task {
  id: number;
  title: string;
  completed: boolean;
  categoryId: number;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Category {
  id: number;
  name: string;
  color: string;
}

interface ApiEndpoint {
  path: string;
  methods: string[];
  description: string;
}

interface ApiMetadata {
  name: string;
  version: string;
  endpoints: ApiEndpoint[];
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

type View = "tasks" | "users" | "docs";

export default function App() {
  const [view, setView] = useState<View>("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [apiDocs, setApiDocs] = useState<ApiMetadata | null>(null);
  
  // Form states
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState(1);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  
  // Filter/Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const addToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [tasksRes, usersRes, categoriesRes, docsRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/users"),
        fetch("/api/categories"),
        fetch("/api")
      ]);

      if (!tasksRes.ok || !usersRes.ok || !categoriesRes.ok || !docsRes.ok) {
        throw new Error("Failed to fetch some data from the API");
      }

      const [tasksData, usersData, categoriesData, docsData] = await Promise.all([
        tasksRes.json(),
        usersRes.json(),
        categoriesRes.json(),
        docsRes.json()
      ]);

      setTasks(tasksData);
      setUsers(usersData);
      setCategories(categoriesData);
      setApiDocs(docsData);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "An error occurred", "error");
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    if (newTaskTitle.length < 3) {
      addToast("Title must be at least 3 characters", "error");
      return;
    }

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTaskTitle, categoryId: newTaskCategory }),
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to add task");
      }
      
      const newTask = await response.json();
      setTasks(prev => [...prev, newTask]);
      setNewTaskTitle("");
      addToast("Task added successfully");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to add task", "error");
    }
  };

  const addUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    
    // Basic email validation
    if (!newUserEmail.includes("@")) {
      addToast("Please enter a valid email address", "error");
      return;
    }

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newUserName, email: newUserEmail }),
      });
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to add user");
      }

      const newUser = await response.json();
      setUsers(prev => [...prev, newUser]);
      setNewUserName("");
      setNewUserEmail("");
      addToast(`User ${newUser.name} created`);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to add user", "error");
    }
  };

  const toggleTask = async (id: number, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!response.ok) throw new Error("Failed to update task");
      const updatedTask = await response.json();
      setTasks(prev => prev.map((t) => (t.id === id ? updatedTask : t)));
    } catch (err) {
      addToast("Failed to update task", "error");
    }
  };

  const deleteTask = async (id: number) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete task");
      setTasks(prev => prev.filter((t) => t.id !== id));
      addToast("Task deleted", "info");
    } catch (err) {
      addToast("Failed to delete task", "error");
    }
  };

  const deleteUser = async (id: number) => {
    try {
      const response = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete user");
      setUsers(prev => prev.filter((u) => u.id !== id));
      addToast("User removed", "info");
    } catch (err) {
      addToast("Failed to delete user", "error");
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === null || task.categoryId === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [tasks, searchQuery, categoryFilter]);

  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [users, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col md:flex-row selection:bg-indigo-100 selection:text-indigo-900">
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border ${
                toast.type === "success" ? "bg-white border-green-100 text-green-800" :
                toast.type === "error" ? "bg-white border-red-100 text-red-800" :
                "bg-white border-blue-100 text-blue-800"
              }`}
            >
              {toast.type === "success" && <Check className="text-green-500" size={18} />}
              {toast.type === "error" && <AlertCircle className="text-red-500" size={18} />}
              {toast.type === "info" && <Activity className="text-blue-500" size={18} />}
              <span className="text-sm font-medium">{toast.message}</span>
              <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="ml-2 text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Sidebar */}
      <aside className="w-full md:w-72 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-8 flex flex-col gap-10">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Code size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">REST Explorer</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">API Development</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-4">Main Menu</p>
          <button
            onClick={() => { setView("tasks"); setSearchQuery(""); }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${
              view === "tasks" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <ListTodo size={20} />
              <span className="font-semibold">Tasks API</span>
            </div>
            {view !== "tasks" && <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
          </button>
          <button
            onClick={() => { setView("users"); setSearchQuery(""); }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${
              view === "users" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <Users size={20} />
              <span className="font-semibold">Users API</span>
            </div>
            {view !== "users" && <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
          </button>
          <button
            onClick={() => { setView("docs"); setSearchQuery(""); }}
            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${
              view === "docs" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <BookOpen size={20} />
              <span className="font-semibold">Documentation</span>
            </div>
            {view !== "docs" && <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
          </button>
        </nav>

        <div className="mt-auto">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                AS
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">Aditya Sinha</p>
                <p className="text-[10px] text-slate-500 truncate">Full Stack Dev</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Server Status</span>
              <span className="flex items-center gap-1 text-green-500">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                Online
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto max-h-screen scroll-smooth">
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-32 text-slate-400"
              >
                <div className="relative">
                  <Loader2 className="animate-spin text-indigo-600" size={56} />
                  <div className="absolute inset-0 blur-xl bg-indigo-400/20 animate-pulse" />
                </div>
                <p className="text-xl font-bold text-slate-900 mt-6">Initializing REST API</p>
                <p className="text-sm text-slate-500 mt-2">Connecting to Node.js backend...</p>
              </motion.div>
            ) : (
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {view === "tasks" && (
                  <div className="space-y-10">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Tasks Management</h2>
                        <p className="text-slate-500 mt-2 flex items-center gap-2">
                          <Activity size={16} className="text-indigo-500" />
                          Live interaction with <code className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-mono text-sm">/api/tasks</code>
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <input 
                            type="text" 
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all w-full md:w-64 text-sm"
                          />
                        </div>
                        <div className="relative group">
                          <button className={`p-2.5 rounded-xl border transition-all ${categoryFilter ? "bg-indigo-50 border-indigo-200 text-indigo-600" : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                            <Filter size={20} />
                          </button>
                          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 p-2">
                            <button 
                              onClick={() => setCategoryFilter(null)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${categoryFilter === null ? "bg-indigo-50 text-indigo-600 font-bold" : "hover:bg-slate-50 text-slate-600"}`}
                            >
                              All Categories
                            </button>
                            {categories.map(cat => (
                              <button 
                                key={cat.id}
                                onClick={() => setCategoryFilter(cat.id)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${categoryFilter === cat.id ? "bg-indigo-50 text-indigo-600 font-bold" : "hover:bg-slate-50 text-slate-600"}`}
                              >
                                {cat.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 sticky top-10">
                          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Plus size={20} className="text-indigo-600" />
                            Create New Task
                          </h3>
                          <form onSubmit={addTask} className="space-y-4">
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Task Title</label>
                              <input
                                type="text"
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                placeholder="e.g. Implement Auth"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Category</label>
                              <div className="grid grid-cols-1 gap-2">
                                {categories.map(cat => (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setNewTaskCategory(cat.id)}
                                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm transition-all ${
                                      newTaskCategory === cat.id ? "bg-indigo-50 border-indigo-200 text-indigo-600 ring-1 ring-indigo-200" : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                                    }`}
                                  >
                                    <span className="font-medium">{cat.name}</span>
                                    {newTaskCategory === cat.id && <Check size={14} />}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98] mt-4">
                              Add Task
                            </button>
                          </form>
                        </div>
                      </div>

                      <div className="lg:col-span-2 space-y-4">
                        <AnimatePresence mode="popLayout">
                          {filteredTasks.length === 0 ? (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="bg-white rounded-3xl border border-dashed border-slate-300 p-16 flex flex-col items-center justify-center text-center"
                            >
                              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                                <ListTodo size={32} />
                              </div>
                              <h4 className="text-lg font-bold text-slate-900">No tasks found</h4>
                              <p className="text-sm text-slate-500 mt-1 max-w-xs">Try adjusting your search or filters to find what you're looking for.</p>
                              {searchQuery && (
                                <button onClick={() => setSearchQuery("")} className="mt-4 text-indigo-600 font-bold text-sm hover:underline">Clear Search</button>
                              )}
                            </motion.div>
                          ) : (
                            filteredTasks.map((task) => (
                              <motion.div
                                key={task.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`group bg-white p-5 rounded-2xl border transition-all flex items-center justify-between ${
                                  task.completed ? "border-slate-100 opacity-60" : "border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5"
                                }`}
                              >
                                <div className="flex items-center gap-5">
                                  <button
                                    onClick={() => toggleTask(task.id, task.completed)}
                                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                                      task.completed ? "bg-green-500 border-green-500 text-white" : "border-slate-200 text-transparent hover:border-indigo-500"
                                    }`}
                                  >
                                    <Check size={16} strokeWidth={3} />
                                  </button>
                                  <div>
                                    <p className={`font-bold text-slate-800 transition-all ${task.completed ? "line-through text-slate-400" : ""}`}>
                                      {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1.5">
                                      <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 flex items-center gap-1">
                                        <Tag size={10} />
                                        {categories.find(c => c.id === task.categoryId)?.name}
                                      </span>
                                      <span className="text-[10px] font-bold text-slate-300">ID: #{task.id}</span>
                                    </div>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => deleteTask(task.id)} 
                                  className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 rounded-xl"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </motion.div>
                            ))
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                )}

                {view === "users" && (
                  <div className="space-y-10">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">User Directory</h2>
                        <p className="text-slate-500 mt-2 flex items-center gap-2">
                          <Users size={16} className="text-indigo-500" />
                          Manage system accounts via <code className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-mono text-sm">/api/users</code>
                        </p>
                      </div>
                      
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          placeholder="Search users..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all w-full md:w-64 text-sm"
                        />
                      </div>
                    </header>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Plus size={20} className="text-indigo-600" />
                        Register New User
                      </h3>
                      <form onSubmit={addUser} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                          <input
                            type="text"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                          <input
                            type="email"
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            placeholder="e.g. john@example.com"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                          />
                        </div>
                        <div className="flex items-end">
                          <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]">
                            Create Account
                          </button>
                        </div>
                      </form>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <AnimatePresence mode="popLayout">
                        {filteredUsers.length === 0 ? (
                          <div className="col-span-full py-20 text-center">
                            <p className="text-slate-400 font-medium italic">No users found matching your search.</p>
                          </div>
                        ) : (
                          filteredUsers.map((user) => (
                            <motion.div
                              key={user.id}
                              layout
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden"
                            >
                              <div className="absolute top-0 right-0 p-4">
                                <button 
                                  onClick={() => deleteUser(user.id)} 
                                  className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 rounded-xl"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                              
                              <div className="flex flex-col items-center text-center">
                                <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-3xl mb-4 shadow-inner">
                                  {user.name.charAt(0)}
                                </div>
                                <h3 className="font-bold text-slate-900 text-lg">{user.name}</h3>
                                <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                                  <Mail size={14} className="text-slate-300" />
                                  {user.email}
                                </p>
                                <div className="mt-6 flex items-center gap-2">
                                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    user.role === "admin" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                                  }`}>
                                    {user.role}
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-300">UID: {user.id}</span>
                                </div>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {view === "docs" && apiDocs && (
                  <div className="space-y-10">
                    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                      <div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">API Documentation</h2>
                        <p className="text-slate-500 mt-2 flex items-center gap-2">
                          <BookOpen size={16} className="text-indigo-500" />
                          Live documentation generated from <code className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-mono text-sm">/api</code>
                        </p>
                      </div>
                      <div className="bg-green-50 text-green-700 px-4 py-2 rounded-xl border border-green-100 text-sm font-bold flex items-center gap-2">
                        <Activity size={16} className="animate-pulse" />
                        v{apiDocs.version} Stable
                      </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2">
                        <div className="bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl border border-slate-800">
                          <div className="px-8 py-5 bg-slate-800/50 border-b border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-red-500/80" />
                              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                              <div className="w-3 h-3 rounded-full bg-green-500/80" />
                            </div>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">REST_SPEC_V1.JSON</span>
                          </div>
                          <div className="p-8 space-y-10">
                            {apiDocs.endpoints.map((endpoint, idx) => (
                              <div key={idx} className="group">
                                <div className="flex flex-wrap items-center gap-3 mb-3">
                                  {endpoint.methods.map(m => (
                                    <span key={m} className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${
                                      m === "GET" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                      m === "POST" ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" :
                                      m === "PUT" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                                      "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                    }`}>
                                      {m}
                                    </span>
                                  ))}
                                  <code className="text-indigo-300 font-mono text-base font-bold">{endpoint.path}</code>
                                </div>
                                <p className="text-slate-400 text-sm leading-relaxed">{endpoint.description}</p>
                                {idx < apiDocs.endpoints.length - 1 && <div className="h-px bg-slate-800 mt-10" />}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-1 space-y-6">
                        <div className="bg-indigo-600 p-8 rounded-[2rem] text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
                          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Code size={20} />
                            Quick Test
                          </h3>
                          <p className="text-indigo-100 text-sm mb-6 leading-relaxed">Use cURL to test the endpoints directly from your terminal.</p>
                          <div className="bg-slate-950 p-5 rounded-2xl font-mono text-xs text-indigo-300 overflow-x-auto border border-white/10">
                            <span className="text-slate-500">$</span> curl -X GET {window.location.origin}/api/tasks
                          </div>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(`curl -X GET ${window.location.origin}/api/tasks`);
                              addToast("Command copied to clipboard");
                            }}
                            className="mt-4 w-full bg-white/10 hover:bg-white/20 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                          >
                            Copy Command
                          </button>
                        </div>

                        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <ExternalLink size={20} className="text-indigo-600" />
                            Resources
                          </h3>
                          <ul className="space-y-3">
                            <li>
                              <a href="https://expressjs.com/" target="_blank" className="text-sm text-slate-600 hover:text-indigo-600 flex items-center justify-between group">
                                Express Documentation
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all" />
                              </a>
                            </li>
                            <li>
                              <a href="https://react.dev/" target="_blank" className="text-sm text-slate-600 hover:text-indigo-600 flex items-center justify-between group">
                                React Documentation
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all" />
                              </a>
                            </li>
                            <li>
                              <a href="https://tailwindcss.com/" target="_blank" className="text-sm text-slate-600 hover:text-indigo-600 flex items-center justify-between group">
                                Tailwind CSS
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all" />
                              </a>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

