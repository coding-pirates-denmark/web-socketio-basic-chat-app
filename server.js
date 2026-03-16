import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

// Serverer vores statiske filer
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

// En simpel liste over brugere i rummet (demo-formål)
const users = new Map();

io.on("connection", (socket) => {
  // Når en klient sætter sit navn
  socket.on("join", (username) => {
    users.set(socket.id, username || "Anonym");
    socket.broadcast.emit(
      "system-message",
      `${users.get(socket.id)} er joinet`,
    );
    io.emit("users", Array.from(users.values()));
  });

  // Når en besked sendes fra klienten
  socket.on("chat-message", (msg) => {
    const from = users.get(socket.id) || "Anonym";
    io.emit("chat-message", { from, msg, ts: Date.now() });
  });

  // Når en klient forlader
  socket.on("disconnect", () => {
    const name = users.get(socket.id);
    users.delete(socket.id);
    if (name) {
      socket.broadcast.emit("system-message", `${name} har forladt chatten`);
      io.emit("users", Array.from(users.values()));
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`✅ Server kører på http://localhost:${PORT}`);
});
