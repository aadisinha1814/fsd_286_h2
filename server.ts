import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";
import cors from "cors";

const DB_FILE = path.join(process.cwd(), "students.json");

async function initDb() {
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify([]));
  }
}

async function startServer() {
  await initDb();
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/students", async (req, res) => {
    try {
      const data = await fs.readFile(DB_FILE, "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      res.status(500).json({ error: "Failed to read students" });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const { firstName, lastName, rollNo, password, contactNumber } = req.body;
      const data = await fs.readFile(DB_FILE, "utf-8");
      const students = JSON.parse(data);

      if (students.find((s: any) => s.rollNo === rollNo)) {
        return res.status(400).json({ error: "Student with this Roll No already exists" });
      }

      const newStudent = { firstName, lastName, rollNo, password, contactNumber };
      students.push(newStudent);
      await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2));
      res.status(201).json(newStudent);
    } catch (error) {
      res.status(500).json({ error: "Failed to add student" });
    }
  });

  app.put("/api/students/:rollNo", async (req, res) => {
    try {
      const { rollNo } = req.params;
      const { firstName, lastName, contactNumber } = req.body;
      const data = await fs.readFile(DB_FILE, "utf-8");
      let students = JSON.parse(data);

      const index = students.findIndex((s: any) => s.rollNo === rollNo);
      if (index === -1) {
        return res.status(404).json({ error: "Student not found" });
      }

      students[index] = { ...students[index], firstName, lastName, contactNumber };
      await fs.writeFile(DB_FILE, JSON.stringify(students, null, 2));
      res.json(students[index]);
    } catch (error) {
      res.status(500).json({ error: "Failed to update student" });
    }
  });

  app.delete("/api/students/:rollNo", async (req, res) => {
    try {
      const { rollNo } = req.params;
      const data = await fs.readFile(DB_FILE, "utf-8");
      let students = JSON.parse(data);

      const filteredStudents = students.filter((s: any) => s.rollNo !== rollNo);
      if (students.length === filteredStudents.length) {
        return res.status(404).json({ error: "Student not found" });
      }

      await fs.writeFile(DB_FILE, JSON.stringify(filteredStudents, null, 2));
      res.json({ message: "Student deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete student" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
