import { io } from "https://cdn.socket.io/4.3.2/socket.io.esm.min.js/";

let page = 1;
let noMoreMessages = false;

const miNombre = document.body.dataset.user;
const userList = document.getElementById("users__list");
const form = document.getElementById("chat-form");
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const loadMoreBtn = document.getElementById("load-more");

const socket = io({
  auth: { lastIdMessage: null },
});

function pintaMensaje(msg, id, timeStamp, userName) {
  let user;
  userName === miNombre ? (user = "Tú") : (user = userName);
  const createdAt = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timeStamp));
  const item = document.createElement("li");

  const meta = document.createElement("span");
  meta.className = "date-item";
  meta.textContent = `${user} - ${createdAt}`;

  const br = document.createElement("br");

  const body = document.createTextNode(` ${msg}`);

  item.append(meta, br, body);
  messages.appendChild(item);

  socket.auth.lastIdMessage = id;
}

socket.on("connect_error", (error) => {
  if (error?.message === "No autorizado") {
    window.location.href = "/";
  }
});

socket.on("disconnect", (m) => {
  if (m === "io server disconnect") {
    window.location.href = "/";
  }
});

socket.on("user list", (users, connectedUsers) => {
  userList.replaceChildren();
  users.forEach((user) => {
    const item = document.createElement("li");
    if (connectedUsers.includes(user.id)) {
      item.classList.add("online");
    }
    const body = document.createTextNode(`${user.user}`);

    item.append(body);
    userList.appendChild(item);
  });
});

socket.on("chat message", (rows) => {
  rows.forEach((row) => {
    pintaMensaje(row.content, row.id, row.created_at, row.user);
  });
  // scroll to bottom messages
  messages.scrollTop = messages.scrollHeight;
});

socket.on("load older", (rows, lastPage) => {
  const oldScrollPosition = messages.scrollHeight;

  messages.replaceChildren();
  rows.forEach((row) => {
    pintaMensaje(row.content, row.id, row.created_at, row.user);
  });
  const newScrollPosition = messages.scrollHeight;

  messages.scrollTop =
    newScrollPosition - oldScrollPosition - messages.clientHeight / 2;

  if (lastPage) {
    loadMoreBtn.hidden = true;
    noMoreMessages = true;
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (input.value) {
    socket.emit("chat message", input.value);
    input.value = "";
  }
});

loadMoreBtn.addEventListener("click", () => {
  page += 1;
  socket.emit("load older", page);
});

messages.addEventListener("scroll", () => {
  loadMoreBtn.hidden = messages.scrollTop != 0 || noMoreMessages;
});
