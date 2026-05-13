const API = "/api/tickets";

const ticketForm = document.getElementById("ticketForm");

const ticketContainer = document.getElementById("ticketContainer");

// =========================
// LOAD
// =========================

document.addEventListener("DOMContentLoaded", loadTickets);

// =========================
// FORM
// =========================

ticketForm.addEventListener("submit", createTicket);

// =========================
// OBTENER TICKETS
// =========================

async function loadTickets() {
  const response = await fetch(API);

  const tickets = await response.json();

  ticketContainer.innerHTML = "";

  tickets.forEach((ticket) => {
    const priorityClass = {
      Alta: "priority-alta",
      Media: "priority-media",
      Baja: "priority-baja",
    };

    ticketContainer.innerHTML += `

            <div class="col-lg-4 col-md-6 fade-in">

                <div class="ticket-card ${priorityClass[ticket.priority]}">

                    <div class="d-flex justify-content-between align-items-center">

                        <h4>${ticket.title}</h4>

                        <span class="badge bg-primary">
                            ${ticket.priority}
                        </span>

                    </div>

                    <p class="ticket-description">
                        ${ticket.description}
                    </p>

                    <div class="ticket-status mb-3">
                        Estado:
                        ${ticket.status}
                    </div>

                    <div class="d-flex gap-2">

                        <button
                            class="btn btn-success btn-sm"
                            onclick="resolveTicket(${ticket.id})"
                        >
                            Resolver
                        </button>

                        <button
                            class="btn btn-danger btn-sm"
                            onclick="deleteTicket(${ticket.id})"
                        >
                            Eliminar
                        </button>

                    </div>

                </div>

            </div>

        `;
  });
}

// =========================
// CREAR TICKET
// =========================

async function createTicket(e) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();

  const description = document.getElementById("description").value.trim();

  const priority = document.getElementById("priority").value;

  if (!title || !description || !priority) {
    showToast("⚠️ Completa todos los campos");
    return;
  }

  await fetch(API, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      title,
      description,
      priority,
    }),
  });

  ticketForm.reset();

  loadTickets();
}

// =========================
// RESOLVER
// =========================

async function resolveTicket(id) {
  await fetch(`${API}/${id}`, {
    method: "PUT",
  });

  loadTickets();
}

// =========================
// ELIMINAR
// =========================

async function deleteTicket(id) {
  await fetch(`${API}/${id}`, {
    method: "DELETE",
  });

  loadTickets();
}

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", filterTickets);

function filterTickets() {
  const value = searchInput.value.toLowerCase();

  const cards = document.querySelectorAll(".ticket-card");

  cards.forEach((card) => {
    const text = card.innerText.toLowerCase();

    card.parentElement.style.display = text.includes(value) ? "block" : "none";
  });
}

function showToast(message) {
  const toastBox = document.getElementById("toastBox");

  const toast = document.createElement("div");

  toast.className = "toast-notification";

  toast.innerText = message;

  toastBox.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
});

document.getElementById("totalTickets").innerText = tickets.length;

document.getElementById("openTickets").innerText = tickets.filter(
  (t) => t.status === "Abierto",
).length;

document.getElementById("resolvedTickets").innerText = tickets.filter(
  (t) => t.status === "Resuelto",
).length;

const socket = io();

socket.on("new-ticket", () => {
  loadTickets();

  showToast("🎫 Nuevo ticket");
});

socket.on("ticket-updated", () => {
  loadTickets();
});

socket.on("ticket-deleted", () => {
  loadTickets();
});
