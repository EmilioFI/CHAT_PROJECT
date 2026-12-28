import { db } from "../db.js";

export async function totalMessages() {
  const [result] = await db.query("SELECT COUNT(id) as total FROM messages;");
  return result[0].total;
}

export async function getIdMessage(offset) {
  const [result] = await db.query(
    "SELECT id FROM messages ORDER BY id DESC LIMIT 1 OFFSET ?",
    [offset],
  );

  return result[0]?.id ?? 0;
}

export async function recoverMessages(lastId) {
  const [rows] = await db.query(
    "SELECT m.id, m.iv, m.tag, m.content, m.created_at, u.user FROM messages m left join users u on u.id = m.user_id  WHERE m.id > ? ORDER BY m.id",
    [lastId],
  );

  return rows;
}

export async function writeDbMessage(iv, tag, ciphredMsg, userId) {
  const [result] = await db.query(
    "INSERT INTO messages (iv, tag, content, user_id) values (?, ?, ?, ?)",
    [iv, tag, ciphredMsg, userId],
  );

  return result;
}
