import crypto from "node:crypto";

export function cipherMsg(text) {
  const messagesKey = Buffer.from(process.env.MESSAGE_KEY, "hex");
  const IV = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", messagesKey, IV);
  const ciphredMsg = cipher.update(text, "utf8", "hex") + cipher.final("hex");
  const tag = cipher.getAuthTag();
  return {
    iv: IV.toString("hex"),
    tag: tag.toString("hex"),
    ciphredMsg: ciphredMsg,
  };
}

export function decipherMsg({ iv, tag, ciphredMsg }) {
  const messagesKey = Buffer.from(process.env.MESSAGE_KEY, "hex");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    messagesKey,
    Buffer.from(iv, "hex"),
  );

  decipher.setAuthTag(Buffer.from(tag, "hex"));

  const deciphredMsg =
    decipher.update(ciphredMsg, "hex", "utf8") + decipher.final("utf8");

  return deciphredMsg;
}
