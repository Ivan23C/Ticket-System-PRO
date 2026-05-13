const form =
document.getElementById("loginForm");

const errorDiv =
document.getElementById("error");

form.addEventListener(
    "submit",
    login
);


// =========================

async function login(e){

    e.preventDefault();

    const username =
    document.getElementById("username")
    .value
    .trim();

    const password =
    document.getElementById("password")
    .value
    .trim();

    try{

        const response =
        await fetch("/api/login", {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                password
            })

        });

        const user =
        await response.json();

        // ERROR LOGIN

        if(!response.ok){

            errorDiv.innerText =
            user.message;

            return;

        }

        // GUARDAR USUARIO

        localStorage.setItem(
            "user",
            JSON.stringify(user)
        );

        // REDIRECCIÓN

        if(user.role === "supervisor"){

            window.location =
            "/supervisor.html";

        }

        else if(user.role === "sistemas"){

            window.location =
            "/sistemas.html";

        }

    }

    catch(error){

        console.log(error);

        errorDiv.innerText =
        "Error del servidor";

    }

}