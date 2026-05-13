const API = "/api/tickets";

const user =
JSON.parse(localStorage.getItem("user"));

if(!user){

    window.location =
    "/login.html";

}

const ticketForm =
document.getElementById("ticketForm");

const ticketContainer =
document.getElementById("ticketContainer");

const alertBox =
document.getElementById("alertBox");

const submitBtn =
document.getElementById("submitBtn");

document.addEventListener(
    "DOMContentLoaded",
    loadTickets
);

ticketForm.addEventListener(
    "submit",
    saveTicket
);


// =========================
// CREAR O EDITAR
// =========================

async function saveTicket(e){

    e.preventDefault();

    const id =
    document.getElementById("ticketId").value;

    const title =
    document.getElementById("title").value;

    const description =
    document.getElementById("description").value;

    const priority =
    document.getElementById("priority").value;

    // =====================
    // EDITAR
    // =====================

    if(id){

        await fetch(
        `${API}/edit/${id}`,
        {

            method:"PUT",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                title,
                description,
                priority
            })

        });

        showAlert(
        "✅ Ticket actualizado"
        );

        submitBtn.innerText =
        "Crear Ticket";

    }

    // =====================
    // CREAR
    // =====================

    else{

        await fetch(API, {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                title,
                description,
                priority,
                created_by:user.username

            })

        });

        showAlert(
        "🎫 Ticket creado correctamente"
        );

    }

    ticketForm.reset();

    document.getElementById(
        "ticketId"
    ).value = "";

    loadTickets();

}


// =========================
// ALERT
// =========================

function showAlert(message){

    alertBox.innerText =
    message;

    alertBox.classList.remove(
        "d-none"
    );

    setTimeout(() => {

        alertBox.classList.add(
            "d-none"
        );

    }, 3000);

}


// =========================
// CARGAR TICKETS
// =========================

async function loadTickets(){

    const response =
    await fetch(
    `${API}/user/${user.username}`
    );

    const tickets =
    await response.json();

    ticketContainer.innerHTML = "";

    tickets.forEach(ticket => {

        const color = {

            Alta:"danger",
            Media:"warning",
            Baja:"success"

        };

        ticketContainer.innerHTML += `

        <div class="col-lg-4">

            <div class="ticket-card">

                <div class="d-flex justify-content-between">

                    <h4>${ticket.title}</h4>

                    <span class="badge bg-${color[ticket.priority]}">
                        ${ticket.priority}
                    </span>

                </div>

                <p class="mt-3">
                    ${ticket.description}
                </p>

                <div class="mb-3">

                    Estado:
                    <strong>${ticket.status}</strong>

                </div>

                <button
                class="btn btn-primary btn-sm"
                onclick="editTicket(
                    ${ticket.id},
                    '${ticket.title}',
                    \`${ticket.description}\`,
                    '${ticket.priority}'
                )"
                >
                    Editar
                </button>

            </div>

        </div>

        `;

    });

}


// =========================
// EDITAR
// =========================

function editTicket(
    id,
    title,
    description,
    priority
){

    document.getElementById(
        "ticketId"
    ).value = id;

    document.getElementById(
        "title"
    ).value = title;

    document.getElementById(
        "description"
    ).value = description;

    document.getElementById(
        "priority"
    ).value = priority;

    submitBtn.innerText =
    "Actualizar Ticket";

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });

}


// =========================
// LOGOUT
// =========================

function logout(){

    localStorage.removeItem(
        "user"
    );

    window.location =
    "/login.html";

}