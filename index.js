import hbs from 'hbs';
import pool from "./src/config/db.js";
import express from 'express'
import flash from "connect-flash";
import session from 'express-session';
import bcrypt from "bcrypt";
const app = express()
const port = 3000

//Multer
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// konfigurasi multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "public", "uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext)
      .replace(/\s+/g, "-")
      .toLowerCase();
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({ storage });

// pool.connect()
//   .then(() => console.log("✅ Connected to PostgreSQL"))
//   .catch(err => console.error("❌ Database connection error:", err));

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
// Izinkan akses ke folder "src/assets"
app.use("/assets", express.static("src/assets"));
//session
app.use(
  session({
    secret: "rahasia-latihan",
    resave: false,
    saveUninitialized: true,
  })
);
// ===== Flash + locals (buat semua view .hbs) =====
app.use(flash());
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  next();
});
app.use((req,res,next)=>{
  res.locals.currentUser = req.session.user || null;
  next();
});
app.set('view engine', 'hbs');
app.set("views", "src/views" );

// =================== AUTH ROUTES ====================
// GET: Login
app.get("/login", (req, res) => {
  res.render("auth-login", {
    title: "Login",
    next: req.query.next || "/",
  });
});

// POST: Login
app.post("/login", async (req, res) => {
  const { email, password, next } = req.body;
  try {
    const q = await pool.query(
      "SELECT id, name, email, password FROM users WHERE email=$1",
      [email]
    );

    if (q.rowCount === 0) {
      req.flash("error_msg", "Email atau password salah.");
      return res.redirect("/login");
    }

    const user = q.rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      req.flash("error_msg", "Email atau password salah.");
      return res.redirect("/login");
    }

    req.session.user = { id: user.id, name: user.name, email: user.email };
    return res.redirect(next || "/");
  } catch (e) {
    console.error("Login error:", e);
    req.flash("error_msg", "Terjadi kesalahan server.");
    return res.redirect("/login");
  }
});

// GET: Register
app.get("/register", (req, res) => {
  res.render("auth-register", { title: "Register" });
});

// POST: Register
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    // Cegah email duplikat 
    const exist = await pool.query("SELECT id FROM users WHERE email=$1", [
      email,
    ]);
    if (exist.rowCount > 0) {
      req.flash("error_msg", "Email sudah terdaftar. Silakan login.");
      return res.redirect("/register");
    }

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1,$2,$3)",
      [name || null, email, hash]
    );

    req.flash("success_msg", "Registrasi berhasil! Silakan login.");
    return res.redirect("/login");
  } catch (e) {
    console.error("Register error:", e);
    req.flash("error_msg", "Terjadi kesalahan server.");
    return res.redirect("/register");
  }
});

// GET (biar aman kalau kamu klik link biasa)
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

// POST (dipakai kalau kirim form)
app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});


//Route Home
app.get("/" , (req,res) => {
  res.render("index", {
    title: "Home - Personal Website",
    name: "Rhoma Irama",
    job: "Fullstack Developer",
    description: " Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed tristique purus orci libero egestas ut. Augue suspendisse blandit lorem massa ipsum, urna, egestas mi, lacinia.Lorem ipsum dolor sit amet, consectetur adipisicing elit. Laborum autem voluptatem voluptas iure eligendi sint alias quod quaerat, adipisci provident molestias veritatis modi nesciunt odit dolorem reprehenderit. Similique, ipsam totam!",
    profileImage: "/assets/img/bg.jpeg",
    socials: {
      linkedin: "#",
      istagram: "#",
      facebook: "#",
      twiter: "#",
    },
  });
});


//Route Contact
app.get("/contact", (req, res) => {
  res.render("contact", {
    title: "Contact Me",
  });
});

// // Route Project
// let projects = [];

// app.get("/project", (req, res) => {
//   res.render("project", {
//     title: "My Project",
//     projects,
//   });
// });

// app.post("/add-project", (req, res) => {
//   const { projectName, startDate, endDate, description, tech } = req.body;

//   const newProject = {
//     name: projectName,
//     startDate,
//     endDate,
//     description,
//     tech, // bisa array misalnya ["nodejs", "react"]
//   };

//   projects.push(newProject);
//   res.redirect("/project");
// });


//tambahkan async biar bisa pake await

app.post("/add-project", upload.single("image"), async (req, res) => {
  const { projectName, startDate, endDate, description, tech } = req.body;
  const imagePath = req.file ? `uploads/${req.file.filename}` : null; // simpan relative path

  try {
    // handle tech bisa array atau string (kalau cuma 1 checkbox yang kepilih)
    const techStr = Array.isArray(tech) ? tech.join(", ") : (tech || null);

    await pool.query(
      `INSERT INTO projects (name, description, technologies, start_date, end_date, image)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [projectName, description, techStr, startDate, endDate, imagePath]
    );

    res.redirect("/project");
  } catch (error) {
    console.error("gagal insert project :", error);
    res.status(500).send("Terjadi error saat menambahkan project");
  }
});




// Route Read (Tampilkan semua project)
app.get("/project", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM projects ORDER BY id DESC");

    // Format data sebelum dikirim ke tampilan
    const projects = result.rows.map(p => ({
      ...p,
      start_date: new Date(p.start_date).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }),
      end_date: new Date(p.end_date).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }),
      techArray: p.technologies ? p.technologies.split(", ") : [],
      imageUrl: p.image ? `/${p.image}` : null
    }));

    // Kirim ke template hbs
    res.render("project", {
      title: "My Projects",
      projects
    });
  } catch (error) {
    console.error(" Error Fetching projects:", error);
    res.send("Terjadi error saat mengambil data project.");
  }
});


//Route Detail
app.get("/project-detail/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const result = await pool.query("SELECT * FROM projects WHERE id = $1", [id]);
    const project = result.rows[0];

    if (!project) {
      return res.send("Project not found");
    }

    // Format tanggal
    project.startDate = new Date(project.start_date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    project.endDate = new Date(project.end_date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    // Ubah string jadi array
    project.tech = project.technologies
      ? project.technologies.split(",").map(t => t.trim())
      : [];
      project.imageUrl = project.image       ? `/${project.image}`  :null;

    res.render("project-detail", {
      title: "Project Detail",
      project,
    });
  } catch (err) {
    console.error("Error retrieving project detail:", err);
    res.send("Error retrieving project detail");
  }
});

// Daftarin helper "eq" biar bisa dipakai di file .hbs
hbs.registerHelper('eq', function (a, b) {
  return a === b;
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
