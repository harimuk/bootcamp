import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  user: "postgres",        // default user PostgreSQL
  host: "localhost",       // tetap localhost
  database: "personal_web", // ganti sesuai nama database kamu
  password: "hari123", // isi sesuai password PostgreSQL kamu
  port: 5432,              // default port PostgreSQL
});

export default pool;
