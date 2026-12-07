const chatEl = document.getElementById("chat");
const formEl = document.getElementById("chat-form");
const inputEl = document.getElementById("mensaje-input");
const enviarBtn = document.getElementById("enviar-btn");
const quickButtons = document.querySelectorAll(".quick-actions button");

function agregarMensaje(texto, tipo = "bot") {
  const div = document.createElement("div");
  div.className = `msg msg--${tipo}`;
  div.textContent = texto;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
  return div;
}

async function enviarConsulta(mensaje) {
  const limpio = mensaje.trim();
  if (!limpio) return;

  agregarMensaje(limpio, "user");
  inputEl.value = "";
  enviarBtn.disabled = true;

  const cargandoMsg = agregarMensaje("Consultando...", "bot");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mensaje: limpio })
    });

    const data = await res.json();
    cargandoMsg.remove();

    if (!res.ok) {
      agregarMensaje(data.error || "Ocurrió un error al responder.", "error");
      return;
    }

    agregarMensaje(data.respuesta, "bot");
  } catch (_err) {
    cargandoMsg.remove();
    agregarMensaje("No se pudo conectar con el servidor.", "error");
  } finally {
    enviarBtn.disabled = false;
    inputEl.focus();
  }
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  enviarConsulta(inputEl.value);
});

quickButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    enviarConsulta(btn.dataset.prompt);
  });
});