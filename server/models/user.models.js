import { db } from "../db.js";

export async function findByUsername(user) {
  const [dbQuery] = await db.query("SELECT * FROM users WHERE user = ?", [
    user,
  ]);
  return dbQuery;
}

export async function createUser(user, hashedPass) {
  await db.query("INSERT INTO users (user, password) values (?, ?);", [
    user,
    hashedPass,
  ]);
}

export async function userList() {
  const [users] = await db.query("select id, user from users");
  return users;
}
