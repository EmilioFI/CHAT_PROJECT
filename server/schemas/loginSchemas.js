import z from "zod";

const loginSchema = z.object({
  user: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Nombre de usurio necesario."
          : "Usuario debe ser texto.",
    })
    .min(3, "Usuario debe tener al menos 3 carácteres."),
  password: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Contraseña necesaria."
          : "La contaseña debe ser un caracteres.",
    })
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
      "La contraseña debe incluir mayuculas, minusculas y números.",
    )
    .min(6, "La contaseña debe tener al menos 6 carácteres."),
});

export function validateLogin(input) {
  return loginSchema.safeParse(input);
}
