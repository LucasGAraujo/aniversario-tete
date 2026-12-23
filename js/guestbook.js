const form = document.querySelector("#guestbook-form");
const nameInput = document.querySelector("#message-name");
const messageInput = document.querySelector("#message-text");
const submitButton = document.querySelector("#message-submit");
const status = document.querySelector("#guestbook-status");
const loading = document.querySelector("#messages-loading");
const emptyState = document.querySelector("#messages-empty");
const messageList = document.querySelector("#message-list");
let messages = [];

function renderMessages() {
  messageList.replaceChildren();
  emptyState.hidden = messages.length !== 0;

  for (const message of messages) {
    const item = document.createElement("li");
    const card = document.createElement("article");
    card.className = "letter-card";

    const meta = document.createElement("div");
    meta.className = "letter-meta";
    const name = document.createElement("strong");
    name.textContent = message.name;
    meta.append(name);

    if (message.createdAt) {
      const date = new Date(message.createdAt);
      if (!Number.isNaN(date.getTime())) {
        const time = document.createElement("time");
        time.dateTime = date.toISOString();
        time.textContent = new Intl.DateTimeFormat("pt-BR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(date);
        meta.append(time);
      }
    }

    const text = document.createElement("p");
    text.textContent = message.message;
    card.append(meta, text);
    item.append(card);
    messageList.append(item);
  }
}

async function loadMessages() {
  try {
    const response = await fetch("/api/messages", {
      headers: { Accept: "application/json" },
    });
    const result = await response.json();
    if (!response.ok || !Array.isArray(result.messages)) {
      throw new Error(result.error || "Não foi possível carregar as cartinhas.");
    }
    messages = result.messages;
    renderMessages();
    loading.hidden = true;
  } catch {
    if (messages.length === 0) {
      loading.textContent = "Não foi possível carregar as cartinhas agora. Tente atualizar a página.";
    }
    loading.hidden = false;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "";
  submitButton.disabled = true;
  submitButton.innerHTML = '<span aria-hidden="true">…</span> Enviando sua cartinha';

  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name: nameInput.value, message: messageInput.value }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Não foi possível enviar sua cartinha.");

    messages = [result.message, ...messages.filter((message) => message.id !== result.message.id)].slice(0, 40);
    renderMessages();
    loading.hidden = true;
    form.reset();
    status.textContent = "Sua cartinha chegou! Obrigado por esse carinho. ♡";
  } catch (error) {
    status.textContent = error instanceof Error
      ? error.message
      : "Não foi possível enviar a cartinha. Tente novamente.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = '<span aria-hidden="true">♡</span> Enviar cartinha';
  }
});

loadMessages();
