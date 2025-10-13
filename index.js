import hbs from 'hbs';
import pool from "./config/db.js";
import express from 'express'
const app = express()
const port = 3000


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

// Route Project
let projects = [];

app.get("/project", (req, res) => {
  res.render("project", {
    title: "My Project",
    projects,
  });
});

app.post("/add-project", (req, res) => {
  const { projectName, startDate, endDate, description, tech } = req.body;

  const newProject = {
    name: projectName,
    startDate,
    endDate,
    description,
    tech, // bisa array misalnya ["nodejs", "react"]
  };

  projects.push(newProject);
  res.redirect("/project");
});


// Route Detail Project
app.get("/project-detail/:index", (req, res) => {
  const index = req.params.index;
  const project = projects[index];
  res.render("project-detail", { title: "Project Detail", project });
});


// Daftarin helper "eq" biar bisa dipakai di file .hbs
hbs.registerHelper('eq', function (a, b) {
  return a === b;
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
