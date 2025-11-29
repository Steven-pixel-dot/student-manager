const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", 
  database: "student_management",
});

db.connect((err) => {
  if (err) console.log("DB connection error:", err);
  else console.log("MySQL connected");
});

module.exports = db;
