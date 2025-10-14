import hbs from 'hbs';
import pool from "./src/config/db.js";
import express from 'express'
const app = express()
const port = 3000


// pool.connect()
//   .then(() => console.log("✅ Connected to PostgreSQL"))
//   .catch(err => console.error("❌ Database connection error:", err));

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
// Izinkan akses ke folder "src/assets"
app.use("/assets", express.static("src/assets"));


app.set('view engine', 'hbs');
app.set("views", "src/views" );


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

app.post("/add-project",async (req,res) =>{
  const {projectName, startDate ,endDate, description, tech } = req.body;

  //eroorr hanndling => kalo koneksi database gagal  atau query salah dia gak langsung crash tpi ditangani catcj
  try {
    //kirim perintah SQL ke PostgreSQL.
    await pool.query (
      // Values => placeholder biar gak kena sql injection

      'INSERT INTO projects (name,description,technologies,start_date,end_date) VALUES ($1,$2,$3,$4,$5)',
      [projectName,description,tech?.join (", "),startDate,endDate]

      // menggabungkan elemen array jadi satu string
    );
    res.redirect("/project");
  } catch (error) {
    console.error("gagal insert project : ", error);
    res.send("Terjadi error saat menambahkan project");
  }
}) 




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
      techArray: p.technologies ? p.technologies.split(", ") : []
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
