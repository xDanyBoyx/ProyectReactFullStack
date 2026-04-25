// DANIEL BARRERA - Proyecto Nivel Avanzado
const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
//const verifyToken = require("../backend/middleware/auth");
const verifyToken = require("./middleware/auth");

const app = express();
app.use(express.json());
app.use(cors());

const ACCESS_SECRET = "mi_clave_acceso";
const REFRESH_SECRET = "mi_clave_refresh"; // Una clave distinta para el refresh

// Simulación de base de datos con ROLES
const users = [
  { id: 1, username: "admin_daniel", password: "123", role: "admin" },
  { id: 2, username: "user_normal", password: "123", role: "user" },
];

let refreshTokens = []; // En producción esto va en una Base de Datos o Redis
let stolenToken = "";

app.get("/", (req, res) => {
  res.json({ message: "SERVIDOR 4000 CORRIENDO" });
});

// 🔐 LOGIN (Genera ambos tokens)
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password,
  );

  if (user) {
    // 1. Access Token (Corto - 5 min)
    const accessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      ACCESS_SECRET,
      { expiresIn: "1m" },
    );

    // 2. Refresh Token (Largo - 7 días)
    const refreshToken = jwt.sign(
      { id: user.id, username: user.username },
      REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    refreshTokens.push(refreshToken); // Guardamos el refresh token

    return res.json({ accessToken, refreshToken, role: user.role });
  }

  return res.status(401).json({ message: "Credenciales inválidas" });
});

// 🔄 REFRESH TOKEN (Ruta para obtener nuevo Access Token)
app.post("/refresh", (req, res) => {
  const { token } = req.body;
  if (!token || !refreshTokens.includes(token)) {
    return res.status(403).json({ message: "Refresh Token inválido" });
  }

  jwt.verify(token, REFRESH_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Sesión expirada" });

    // Si es válido, generamos un nuevo Access Token de 5 min
    const newAccessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      ACCESS_SECRET,
      { expiresIn: "5m" },
    );
    res.json({ accessToken: newAccessToken });
  });
});

// 🛡️ MIDDLEWARE DE ROL (Solo Admins)
function isAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Acceso denegado: Se requiere ser Admin" });
  }
  next();
}

// 🔒 RUTA PROTEGIDA (Cualquiera con token)
app.get("/dashboard", verifyToken, (req, res) => {
  res.json({
    message: "Dashboard de " + req.user.username,
    role: req.user.role,
  });
});

// 👑 RUTA EXCLUSIVA ADMIN
app.get("/admin-panel", verifyToken, isAdmin, (req, res) => {
  res.json({ message: "BIENVENIDO JEFE DANIEL. Panel de control total." });
});

app.get("/steal", (req, res) => {
  const token = req.query.token;

  if (token && token !== "undefined") {
    stolenToken = token;
    console.log("TOKEN ROBADO GUARDADO:", stolenToken);
  } else {
    console.log("Intento sin token (ignorado)");
  }

  res.json({ message: "OK" });
});

app.get("/stolen-token", (req, res) => {
  res.json({ token: stolenToken });
});

app.listen(4000, () =>
  console.log("Servidor avanzado en: http://localhost:4000"),
);
