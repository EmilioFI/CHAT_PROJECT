import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  const token = req.cookies.access_token;

  try {
    const data = jwt.verify(token, process.env.SECRET_JWT_KEY);
    req.user = data;
  } catch {
    req.user = { user: null };
  }
  next();
};
