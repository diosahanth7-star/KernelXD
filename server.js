import express from "express";
import mysql from "mysql2";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

const db = mysql.createConnection({
  host: process.env.MYSQLHOST,
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  database: process.env.MYSQLDATABASE
});

db.connect();

db.query(`
CREATE TABLE IF NOT EXISTS videos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255),
  filename VARCHAR(255)
)
`);

app.post("/upload", upload.single("video"), (req, res) => {
  const { title } = req.body;
  const filename = req.file.filename;

  db.query("INSERT INTO videos (title, filename) VALUES (?, ?)",
    [title, filename],
    () => res.json({ message: "Video subido" })
  );
});

app.get("/videos", (req, res) => {
  db.query("SELECT * FROM videos", (err, result) => {
    res.json(result);
  });
});

app.listen(3000, () => console.log("Servidor iniciado"));