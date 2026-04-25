import { useState, useEffect } from "react";

function Dashboard() {
  const [message, setMessage] = useState("");
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [stolen, setStolen] = useState("");

  // ✅ FETCH CORRECTO (NO TOCAR)
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:4000/dashboard", {
      headers: {
        Authorization: "Bearer " + token,
      },
    })
      .then(async (res) => {
        const text = await res.text();

        if (!res.ok) throw new Error("Error en dashboard");

        return JSON.parse(text);
      })
      .then((data) => setMessage(data.message))
      .catch(() => setMessage("No autorizado"));
  }, []);

  // ✅ MONITOREO DE TOKEN ROBADO
  useEffect(() => {
    const interval = setInterval(() => {
      fetch("http://localhost:4000/stolen-token")
        .then((res) => res.json())
        .then((data) => {
          if (data.token) {
            setStolen(data.token);
          }
        });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const addComment = () => {
    setComments([...comments, comment]);
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <button style={styles.logout} onClick={logout}>
          Cerrar sesión
        </button>

        <h2>{message}</h2>
        <p style={styles.subtitle}>👨‍💻 Daniel Barrera</p>

        {stolen && (
          <div style={styles.alert}>
            ⚠️ TOKEN ROBADO: {stolen.slice(0, 30)}...
          </div>
        )}

        <input
          style={styles.input}
          placeholder="Escribe un comentario"
          onChange={(e) => setComment(e.target.value)}
        />

        <button style={styles.button} onClick={addComment}>
          Agregar
        </button>

        <div>
          {comments.map((c, i) => (
            <p
              key={i}
              style={styles.comment}
              dangerouslySetInnerHTML={{ __html: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f4f6f9",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    width: "400px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
  },
  subtitle: {
    color: "#666",
    marginBottom: "15px",
  },
  alert: {
    background: "#ff4d4f",
    color: "white",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "10px",
    fontSize: "12px",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    background: "#28a745",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    marginBottom: "10px",
  },
  comment: {
    background: "#f1f1f1",
    padding: "8px",
    borderRadius: "6px",
    marginBottom: "5px",
  },
  logout: {
    background: "#dc3545",
    color: "white",
    border: "none",
    padding: "5px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    float: "right",
  },
};

export default Dashboard;
