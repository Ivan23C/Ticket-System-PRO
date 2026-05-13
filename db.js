const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Didala2026",
    database: "ticket_system"
});

db.connect((err) => {

    if (err) {
        console.log("❌ Error MySQL");
        console.log(err);
        return;
    }

    console.log("✅ MySQL conectado");

});

module.exports = db;