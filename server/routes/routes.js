import { Router } from "express";
import { login, logout, register } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", authMiddleware, (req, res) => {
  res.render("chat", { user: req.user.user });
});

router.post("/login", login);

router.post("/register", register);

router.post("/logout", logout);

export default router;
