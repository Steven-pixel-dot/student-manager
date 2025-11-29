const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db"); 

const app = express();

app.use(cors());
app.use(express.json());


app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "Missing fields" });

  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0)
      return res.status(400).json({ error: "Username already exists" });

    const hash = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (username, password) VALUES (?, ?)",
      [username, hash],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "User registered successfully!" });
      }
    );
  });
});


app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "Missing fields" });

  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(400).json({ error: "User not found" });

    const match = await bcrypt.compare(password, results[0].password);
    if (!match) return res.status(400).json({ error: "Invalid password" });

    res.json({ message: "Login successful!" });
  });
});


app.get("/api/students", (req, res) => {
  db.query("SELECT * FROM students", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});


app.post("/api/students", (req, res) => {
  const { name, email, age, course, address, contact_number, gender } = req.body;
  if (!name || !email || !age || !course || !address || !contact_number || !gender)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "INSERT INTO students (name, email, age, course, address, contact_number, gender) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [name, email, age, course, address, contact_number, gender],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Student added successfully" });
    }
  );
});


app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM students WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Student deleted successfully" });
  });
});


app.put("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const { name, email, age, course, address, contact_number, gender } = req.body;
  if (!name || !email || !age || !course || !address || !contact_number || !gender)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "UPDATE students SET name = ?, email = ?, age = ?, course = ?, address = ?, contact_number = ?, gender = ? WHERE id = ?",
    [name, email, age, course, address, contact_number, gender, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Student updated successfully" });
    }
  );
});


app.get("/api/classes", (req, res) => {
  db.query("SELECT * FROM classes", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});


app.post("/api/classes", (req, res) => {
  const { class_name, description, teacher, schedule } = req.body;
  if (!class_name || !description || !teacher || !schedule)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "INSERT INTO classes (class_name, description, teacher, schedule) VALUES (?, ?, ?, ?)",
    [class_name, description, teacher, schedule],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Class added successfully" });
    }
  );
});


app.delete("/api/classes/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM classes WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Class deleted successfully" });
  });
});


app.put("/api/classes/:id", (req, res) => {
  const { id } = req.params;
  const { class_name, description, teacher, schedule } = req.body;
  if (!class_name || !description || !teacher || !schedule)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "UPDATE classes SET class_name = ?, description = ?, teacher = ?, schedule = ? WHERE id = ?",
    [class_name, description, teacher, schedule, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Class updated successfully" });
    }
  );
});


app.get("/api/grades", (req, res) => {
  db.query("SELECT * FROM grades", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});


app.post("/api/grades", (req, res) => {
  const { studentName, subject, score } = req.body;
  if (!studentName || !subject || score === undefined)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "INSERT INTO grades (studentName, subject, score) VALUES (?, ?, ?)",
    [studentName, subject, score],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Grade added successfully" });
    }
  );
});


app.delete("/api/grades/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM grades WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Grade deleted successfully" });
  });
});


app.put("/api/grades/:id", (req, res) => {
  const { id } = req.params;
  const { studentName, subject, score } = req.body;
  if (!studentName || !subject || score === undefined)
    return res.status(400).json({ error: "All fields are required" });

  db.query(
    "UPDATE grades SET studentName = ?, subject = ?, score = ? WHERE id = ?",
    [studentName, subject, score, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Grade updated successfully" });
    }
  );
});


app.get("/api/classes/count", (req, res) => {
  db.query("SELECT COUNT(*) AS total FROM classes", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ total: results[0].total });
  });
});

app.get("/api/subjects/count", (req, res) => {
  db.query("SELECT COUNT(DISTINCT course) AS total FROM students", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ total: results[0].total });
  });
});

app.get("/api/teachers/count", (req, res) => {
  db.query("SELECT COUNT(DISTINCT teacher) AS total FROM classes", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ total: results[0].total });
  });
});



app.listen(5000, () => console.log("Server running on port 5000"));
