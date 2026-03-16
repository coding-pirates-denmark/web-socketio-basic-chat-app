// Forbinder til samme origin
const socket = io();

// DOM helpers
const $ = (sel) => document.querySelector(sel);
const log = $("#log");
const usersList = $("#users");
const input = $("#input");
const form = $("#form");
const usernameInput = $("#username");
const joinBtn = $("#joinBtn");

// Tilføj linje i chat-loggen
function addLine(html, cls = "") {
  const div = document.createElement("div");
  div.className = cls ? `message ${cls}` : "message";
  div.innerHTML = html;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

// Formatér tidspunkter
function fmt(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Håndter join
joinBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim() || "Anonym";
  socket.emit("join", name);
  addLine(`Du er logget ind som <strong>${name}</strong>`, "system");
});

// Send besked
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = input.value.trim();
  if (!msg) return;
  socket.emit("chat-message", msg);
  input.value = "";
});

// Modtag beskeder
socket.on("chat-message", ({ from, msg, ts }) => {
  addLine(
    `<strong>${from}</strong> <small>${fmt(ts)}</small><br>${escapeHTML(msg)}`,
  );
});

socket.on("system-message", (txt) => {
  addLine(escapeHTML(txt), "system");
});

socket.on("users", (names) => {
  usersList.innerHTML = "";
  names.forEach((n) => {
    const li = document.createElement("li");
    li.textContent = n;
    usersList.appendChild(li);
  });
});

// Lille HTML-escape for sikkerhed
function escapeHTML(str) {
  return str.replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[ch],
  );
}
