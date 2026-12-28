import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import {
  recoverMessages,
  writeDbMessage,
  getIdMessage,
} from "../models/messages.models.js";
import { userList } from "../models/user.models.js";
import { cipherMsg, decipherMsg } from "../utils/cipher.js";

const msgPerPage = 50;
const connectedUsers = new Set();

export function registerChat(io) {
  io.use((socket, next) => {
    const cookies = parseCookie(socket.handshake.headers.cookie ?? "");
    const token = cookies.access_token;
    if (!token) return next(new Error("No autorizado"));
    try {
      socket.data.user = jwt.verify(token, process.env.SECRET_JWT_KEY);
    } catch {
      return next(new Error("No autorizado"));
    }
    next();
  });
  io.on("connection", async (socket) => {
    const msRestantes = socket.data.user.exp * 1000 - Date.now();
    setTimeout(() => {
      socket.disconnect();
    }, msRestantes);

    console.log("a user has connected!");
    const userId = socket.data.user.id;
    const userName = socket.data.user.user;
    connectedUsers.add(userId);
    getUsers();

    socket.on("disconnect", () => {
      console.log("an user has disconnected");
      connectedUsers.delete(userId);
      getUsers();
    });

    async function saveMessage(msg) {
      let result;

      try {
        const { iv, tag, ciphredMsg } = cipherMsg(msg);
        result = await writeDbMessage(iv, tag, ciphredMsg, userId);
      } catch (e) {
        console.log("No se ha podido guardar mensaje: ", e);
        return;
      }

      const createdAt = new Date();
      io.emit("chat message", [
        {
          content: msg,
          id: result.insertId,
          created_at: createdAt,
          user: userName,
        },
      ]);
    }

    async function getUsers() {
      try {
        const users = await userList();

        io.emit("user list", users, Array.from(connectedUsers));
      } catch (e) {
        console.log(e);
      }
    }

    async function getMessages() {
      try {
        let offset = msgPerPage;

        const defaultIdMessage = await getIdMessage(offset);
        const lastIdMessage =
          socket.handshake.auth.lastIdMessage ?? defaultIdMessage;

        const rows = await recoverMessages(lastIdMessage);

        rows.forEach((row) => {
          try {
            const msgDecipher = decipherMsg({
              iv: row.iv,
              tag: row.tag,
              ciphredMsg: row.content,
            });
            row.content = msgDecipher;
          } catch {
            row.content = "Message not found";
          }
        });

        socket.emit("chat message", rows);
      } catch (e) {
        console.log(e);
      }
    }

    async function getOldMessages(page) {
      try {
        let offset = msgPerPage * page;

        const defaultIdMessage = await getIdMessage(offset);
        const lastPage = defaultIdMessage === 0 ? true : false;
        const rows = await recoverMessages(defaultIdMessage);

        rows.forEach((row) => {
          const msgDecipher = decipherMsg({
            iv: row.iv,
            tag: row.tag,
            ciphredMsg: row.content,
          });
          row.content = msgDecipher;
        });

        socket.emit("load older", rows, lastPage);
      } catch (e) {
        console.log(e);
      }
    }

    socket.on("chat message", saveMessage);
    socket.on("load older", getOldMessages);

    if (!socket.recovered) {
      await getMessages();
    }
  });
}
