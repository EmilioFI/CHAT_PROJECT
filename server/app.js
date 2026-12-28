import express from "express";
import logger from "morgan";
import { Server } from "socket.io";
import { createServer } from "node:http";
import { PORT } from "../config.js";
import cookieParser from "cookie-parser";
import router from "./routes/routes.js";
import { registerChat } from "./sockets/chat.socket.js";

const port = PORT ?? 3000;

const app = express();

//middlewares
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));
app.use(cookieParser());
app.use(logger("dev"));
app.use(router);

const server = createServer(app);
const io = new Server(server, {
  connectionStateRecovery: {},
});

registerChat(io);

server.listen(port, () => {
  console.log(`server listening on port http://localhost:${port}`);
});
