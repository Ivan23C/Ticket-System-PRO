const API = "/api/tickets";

const ticketContainer =
document.getElementById("ticketContainer");

const activityFeed =
document.getElementById("activityFeed");

const searchInput =
document.querySelector(".search-input");

let allTickets = [];


// =========================
// INIT
// =========================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadTickets();

        // AUTO REFRESH

        setInterval(() => {

            loadTickets(false);

        }, 10000);

    }
);


// =========================
// SEARCH
// =========================

searchInput.addEventListener(
    "input",
    filterTickets
);


// =========================
// LOAD TICKETS
// =========================

async function loadTickets(showToast = false){

    try{

        const response =
        await fetch(API);

        const tickets =
        await response.json();

        allTickets = tickets;

        renderTickets(tickets);

        updateDashboard(tickets);

        renderActivity(tickets);

        if(showToast){

            showToastMessage(
                "🔄 Tickets actualizados"
            );

        }

    }

    catch(error){

        console.log(error);

        ticketContainer.innerHTML = `

        <div class="col-12">

            <div class="glass-panel text-center p-5">

                <h3>
                    ❌ Error cargando tickets
                </h3>

                <p class="opacity-75">

                    Verifica el servidor o MySQL

                </p>

            </div>

        </div>

        `;

    }

}


// =========================
// RENDER TICKETS
// =========================

function renderTickets(tickets){

    ticketContainer.innerHTML = "";

    if(tickets.length === 0){

        ticketContainer.innerHTML = `

        <div class="col-12">

            <div class="glass-panel text-center p-5">

                <h2>
                    🎫 Sin tickets
                </h2>

                <p class="opacity-75">

                    No hay incidencias registradas

                </p>

            </div>

        </div>

        `;

        return;

    }

    tickets.forEach(ticket => {

        const colors = {

            Alta:"danger",
            Media:"warning",
            Baja:"success"

        };

        const statusClass =
        ticket.status === "Resuelto"
        ? "status-resolved"
        : "status-open";

        ticketContainer.innerHTML += `

        <div class="col-xl-4 col-lg-6">

            <div class="ticket-card">

                <div
                class="d-flex justify-content-between align-items-start mb-3"
                >

                    <h4 class="fw-bold">

                        ${ticket.title}

                    </h4>

                    <span
                    class="badge bg-${colors[ticket.priority]}"
                    >

                        ${ticket.priority}

                    </span>

                </div>

                <p class="ticket-description">

                    ${ticket.description}

                </p>

                <div class="ticket-meta">

                    <div>

                        👤 ${ticket.created_by}

                    </div>

                    <div>

                        🕒
                        ${formatDate(ticket.created_at)}

                    </div>

                </div>

                <div class="mt-4">

                    <span class="
                    status
                    ${statusClass}
                    ">

                        ${ticket.status}

                    </span>

                </div>

                <div class="mt-4 d-flex gap-2">

                    <button
                    class="btn btn-modern btn-sm"
                    onclick="resolveTicket(${ticket.id})"
                    >

                        ✅ Resolver

                    </button>

                    <button
                    class="btn btn-outline-light btn-sm"
                    onclick="viewTicket(${ticket.id})"
                    >

                        👁 Ver

                    </button>

                </div>

            </div>

        </div>

        `;

    });

}


// =========================
// DASHBOARD
// =========================

function updateDashboard(tickets){

    const openTickets =
    tickets.filter(
        t => t.status !== "Resuelto"
    ).length;

    document.getElementById(
        "openCount"
    ).innerText = openTickets;


    const highPriority =
    tickets.filter(
        t => t.priority === "Alta"
    ).length;

    document.getElementById(
        "highPriority"
    ).innerText = highPriority;


    const resolved =
    tickets.filter(
        t => t.status === "Resuelto"
    ).length;

    document.getElementById(
        "resolvedCount"
    ).innerText = resolved;


    // =====================
    // AVG TIME
    // =====================

    const resolvedTickets =
    tickets.filter(
        t => t.resolved_at
    );

    let totalHours = 0;

    resolvedTickets.forEach(ticket => {

        const created =
        new Date(ticket.created_at);

        const resolved =
        new Date(ticket.resolved_at);

        const diff =
        resolved - created;

        totalHours +=
        diff / 1000 / 60 / 60;

    });

    const avg =
    resolvedTickets.length > 0
    ? (
        totalHours /
        resolvedTickets.length
    ).toFixed(1)
    : 0;

    document.getElementById(
        "avgTime"
    ).innerText = `${avg}h`;


    // =====================
    // PRIORITIES
    // =====================

    document.getElementById(
        "priorityHigh"
    ).innerText =
    tickets.filter(
        t => t.priority === "Alta"
    ).length;

    document.getElementById(
        "priorityMedium"
    ).innerText =
    tickets.filter(
        t => t.priority === "Media"
    ).length;

    document.getElementById(
        "priorityLow"
    ).innerText =
    tickets.filter(
        t => t.priority === "Baja"
    ).length;

}


// =========================
// ACTIVITY FEED
// =========================

function renderActivity(tickets){

    activityFeed.innerHTML = "";

    const latest =
    tickets.slice(0, 5);

    latest.forEach(ticket => {

        activityFeed.innerHTML += `

        <div class="activity-item">

            <div class="activity-dot"></div>

            <div>

                🎫 Nuevo ticket:
                <strong>${ticket.title}</strong>

                <small>

                    ${ticket.created_by}

                </small>

            </div>

        </div>

        `;

    });

}


// =========================
// RESOLVE
// =========================

async function resolveTicket(id){

    await fetch(`${API}/${id}`, {

        method:"PUT"

    });

    showToastMessage(
        "✅ Ticket resuelto"
    );

    loadTickets();

}


// =========================
// VIEW
// =========================

function viewTicket(id){

    const ticket =
    allTickets.find(
        t => t.id === id
    );

    if(!ticket) return;

    alert(`

🎫 ${ticket.title}

📝 ${ticket.description}

👤 ${ticket.created_by}

📌 ${ticket.priority}

📡 ${ticket.status}

    `);

}


// =========================
// FILTER
// =========================

function filterTickets(){

    const value =
    searchInput.value.toLowerCase();

    const filtered =
    allTickets.filter(ticket => {

        return (

            ticket.title
            .toLowerCase()
            .includes(value)

            ||

            ticket.description
            .toLowerCase()
            .includes(value)

            ||

            ticket.created_by
            .toLowerCase()
            .includes(value)

        );

    });

    renderTickets(filtered);

}


// =========================
// TOAST
// =========================

function showToastMessage(message){

    const toast =
    document.createElement("div");

    toast.className =
    "custom-toast";

    toast.innerText =
    message;

    document.body.appendChild(toast);

    setTimeout(() => {

        toast.classList.add("show");

    }, 100);

    setTimeout(() => {

        toast.remove();

    }, 3000);

}


// =========================
// DATE
// =========================

function formatDate(date){

    return new Date(date)
    .toLocaleString();

}