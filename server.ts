import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple Logger Middleware
  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      const duration = Date.now() - start;
      console.log(`${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
    });
    next();
  });

  // Mock database
  let tasks = [
    { id: 1, title: "Learn Express", completed: true, categoryId: 1 },
    { id: 2, title: "Build REST API", completed: false, categoryId: 1 },
    { id: 3, title: "Connect to React", completed: false, categoryId: 2 },
  ];

  let users = [
    { id: 1, name: "Alice Johnson", email: "alice@example.com", role: "admin" },
    { id: 2, name: "Bob Smith", email: "bob@example.com", role: "user" },
  ];

  let categories = [
    { id: 1, name: "Development", color: "blue" },
    { id: 2, name: "Design", color: "purple" },
    { id: 3, name: "Marketing", color: "green" },
  ];

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Metadata
  app.get("/api", (req, res) => {
    res.json({
      name: "Express REST API Explorer",
      version: "1.0.0",
      endpoints: [
        { path: "/api/health", methods: ["GET"], description: "Check API health" },
        { path: "/api/tasks", methods: ["GET", "POST"], description: "Manage tasks" },
        { path: "/api/tasks/:id", methods: ["GET", "PUT", "DELETE"], description: "Individual task operations" },
        { path: "/api/users", methods: ["GET", "POST"], description: "Manage users" },
        { path: "/api/categories", methods: ["GET"], description: "List categories" },
      ]
    });
  });

  // Tasks API
  app.get("/api/tasks", (req, res) => {
    const { categoryId } = req.query;
    if (categoryId) {
      return res.json(tasks.filter(t => t.categoryId === parseInt(categoryId as string)));
    }
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const { title, categoryId } = req.body;
    if (!title || title.length < 3) {
      return res.status(400).json({ error: "Title must be at least 3 characters" });
    }
    const newTask = {
      id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
      title,
      completed: false,
      categoryId: categoryId || 1
    };
    tasks.push(newTask);
    res.status(201).json(newTask);
  });

  app.put("/api/tasks/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { title, completed, categoryId } = req.body;
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return res.status(404).json({ error: "Task not found" });

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: title !== undefined ? title : tasks[taskIndex].title,
      completed: completed !== undefined ? completed : tasks[taskIndex].completed,
      categoryId: categoryId !== undefined ? categoryId : tasks[taskIndex].categoryId,
    };
    res.json(tasks[taskIndex]);
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return res.status(404).json({ error: "Task not found" });
    const deletedTask = tasks.splice(taskIndex, 1);
    res.json(deletedTask[0]);
  });

  // Users API
  app.get("/api/users", (req, res) => {
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { name, email, role } = req.body;
    if (!name || !email) return res.status(400).json({ error: "Name and Email are required" });
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name,
      email,
      role: role || "user"
    };
    users.push(newUser);
    res.status(201).json(newUser);
  });

  app.delete("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) return res.status(404).json({ error: "User not found" });
    const deletedUser = users.splice(userIndex, 1);
    res.json(deletedUser[0]);
  });

  // Categories API
  app.get("/api/categories", (req, res) => {
    res.json(categories);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
