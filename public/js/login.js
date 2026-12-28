const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const registerForm = document.querySelector("#register-form");
const registerMessage = document.querySelector("#register-message");

function showMessage(container, messages, color) {
  container.replaceChildren();
  messages.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    container.append(li);
  });
  container.style.color = color;
}

function sendLogin(user, password) {
  return fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, password }),
  });
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = document.querySelector("#user").value;
  const password = document.querySelector("#password").value;

  try {
    const res = await sendLogin(user, password);

    if (!res.ok) {
      const data = await res.json();
      showMessage(loginMessage, data.error, "red");
      return;
    }
    window.location.href = "/";
  } catch {
    showMessage(
      loginMessage,
      ["No se ha podido conectar con el servidor"],
      "red",
    );
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = document.querySelector("#register-user").value;
  const password = document.querySelector("#register-password").value;
  const confirmPassword = document.querySelector("#confirm-password").value;

  if (password !== confirmPassword) {
    showMessage(registerMessage, ["Las contraseñas no coinciden"], "red");
    return;
  }

  try {
    const res = await fetch("/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password }),
    });
    if (!res.ok) {
      const data = await res.json();
      showMessage(registerMessage, data.error, "red");
      return;
    }
    setTimeout(() => {
      showMessage(registerMessage, ["Usuario creado. Entrando..."], "green");
    }, 1500);
    const loginRes = await sendLogin(user, password);
    if (loginRes.ok) {
      window.location.href = "/";
    } else {
      showMessage(
        registerMessage,
        ["Usuario creado, pero no se ha podido entrar. Usa el login."],
        "red",
      );
    }
  } catch {
    showMessage(
      registerMessage,
      ["No se ha podido conectar con el servidor"],
      "red",
    );
  }
});
