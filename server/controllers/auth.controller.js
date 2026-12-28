import { validateLogin } from "../schemas/loginSchemas.js";
import bcrypt from "bcrypt";
import { SALT_ROUNDS } from "../../config.js";
import jwt from "jsonwebtoken";
import { findByUsername, createUser } from "../models/user.models.js";

export async function register(req, res) {
  const result = validateLogin(req.body);
  if (result.error) {
    return res.status(400).json({
      error: result.error.issues.map((issue) => issue.message),
    });
  }
  const { user, password } = result.data;
  try {
    const hashedPass = await bcrypt.hash(password, SALT_ROUNDS);
    await createUser(user, hashedPass);
    res.status(201).json({ user: user });
  } catch (e) {
    if (e.code == "ER_DUP_ENTRY") {
      res.status(409).json({ error: ["El nombre de usuario ya existe"] });
    } else {
      console.error(e);
      res.status(500).json({ error: ["No se ha podido crear el usuario"] });
    }
  }
}

export async function login(req, res) {
  const { user, password } = req.body;
  try {
    const dbQuery = await findByUsername(user);

    if (dbQuery.length > 0) {
      const isValidPass = await bcrypt.compare(password, dbQuery[0].password);
      if (isValidPass) {
        const token = jwt.sign(
          { id: dbQuery[0].id, user: dbQuery[0].user },
          process.env.SECRET_JWT_KEY,
          { expiresIn: "2h" },
        );
        return res
          .cookie("access_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 1000 * 60 * 60 * 2,
          })
          .status(200)
          .json({ user: dbQuery[0].user });
      }
    }
    return res.status(401).json({ error: ["Login incorrecto"] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: ["Error en inicio de sesión"] });
  }
}

export function logout(req, res) {
  res.clearCookie("access_token").redirect("/");
}
