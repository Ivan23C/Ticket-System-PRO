const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");

const { Server } = require("socket.io");

const db = require("./db");


// =========================
// EXPRESS
// =========================

const app = express();

const server =
http.createServer(app);

const io =
new Server(server);


// =========================
// MIDDLEWARES
// =========================

app.use(cors());

app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// =========================
// LOGIN
// =========================

app.post("/api/login", (req, res) => {

    const {
        username,
        password
    } = req.body;

    const sql = `
        SELECT *
        FROM users
        WHERE username = ?
        AND password = ?
    `;

    db.query(
        sql,
        [username, password],
        (err, result) => {

            if(err){

                console.log(err);

                return res.status(500)
                .json(err);

            }

            if(result.length === 0){

                return res.status(401)
                .json({
                    message:"Credenciales inválidas"
                });

            }

            res.json(result[0]);

        }
    );

});


// =========================
// CREAR TICKET
// =========================

app.post("/api/tickets", (req, res) => {

    const {
        title,
        description,
        priority,
        created_by
    } = req.body;

    const sql = `
        INSERT INTO tickets
        (
            title,
            description,
            priority,
            created_by
        )
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            title,
            description,
            priority,
            created_by
        ],
        (err, result) => {

            if(err){

                console.log(err);

                return res.status(500)
                .json(err);

            }

            io.emit("new-ticket");

            res.json({
                message:"Ticket creado"
            });

        }
    );

});


// =========================
// TODOS LOS TICKETS
// =========================

app.get("/api/tickets", (req, res) => {

    const sql = `
        SELECT *
        FROM tickets
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, result) => {

        if(err){

            console.log(err);

            return res.status(500)
            .json(err);

        }

        res.json(result);

    });

});


// =========================
// TICKETS POR USUARIO
// =========================

app.get(
"/api/tickets/user/:username",

(req, res) => {

    const { username } =
    req.params;

    const sql = `
        SELECT *
        FROM tickets
        WHERE created_by = ?
        ORDER BY created_at DESC
    `;

    db.query(
        sql,
        [username],
        (err, result) => {

            if(err){

                console.log(err);

                return res.status(500)
                .json(err);

            }

            res.json(result);

        }
    );

});


// =========================
// RESOLVER
// =========================

app.put("/api/tickets/:id", (req, res) => {

    const { id } =
    req.params;

    const sql = `
        UPDATE tickets
        SET
        status = 'Resuelto',
        resolved_at = NOW()
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {

        if(err){

            console.log(err);

            return res.status(500)
            .json(err);

        }

        res.json({
            message:"Ticket resuelto"
        });

    });

});


// =========================
// EDITAR
// =========================

app.put(
"/api/tickets/edit/:id",

(req, res) => {

    const { id } =
    req.params;

    const {
        title,
        description,
        priority
    } = req.body;

    const sql = `
        UPDATE tickets
        SET
        title = ?,
        description = ?,
        priority = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            title,
            description,
            priority,
            id
        ],
        (err) => {

            if(err){

                console.log(err);

                return res.status(500)
                .json(err);

            }

            res.json({
                message:"Ticket actualizado"
            });

        }
    );

});


// =========================
// ELIMINAR
// =========================

app.delete(
"/api/tickets/:id",

(req, res) => {

    const { id } =
    req.params;

    const sql = `
        DELETE FROM tickets
        WHERE id = ?
    `;

    db.query(
        sql,
        [id],
        (err) => {

            if(err){

                console.log(err);

                return res.status(500)
                .json(err);

            }

            res.json({
                message:"Ticket eliminado"
            });

        }
    );

});


// =========================

const PORT = 3000;

server.listen(PORT, () => {

    console.log(`
    🚀 Servidor iniciado
    🌍 http://localhost:${PORT}
    `);

});