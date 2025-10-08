import express from 'express'
const app = express()
const port = 3000

app.set('view engine', 'hbs');
app.set("views", "src/views" );
 //BuatDatadiri
 const DataDiri ={
  nama : "Harimukti",
  age: 22,
  jurusan:"Rekayasa Perangkat Lunak",
  hobi: ["Ngoding","olahraga"]
 };
app.get('/home', (req, res) => {
  res.render("index", DataDiri);
});

// app.get('/', (req,res) =>{
//   res.send("hello sayang");
// });
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
