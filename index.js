const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");

// Middlewares
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

// MySQL Connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password: 'vipin@8454'
});

// Show All Users
app.get("/user", (req, res) => {
  let q = "SELECT * FROM user";

  connection.query(q, (err, users) => {
    if (err) {
      console.log(err);
      return res.send("Some error in DB");
    }
    res.render("user.ejs", { users });
  });
});


// -------------------- ADD USER --------------------

// Add User Form Page
app.get("/user/new", (req, res) => {
  res.render("add.ejs");
});

// Add User (POST)
app.post("/user", (req, res) => {
  let { username, email, password } = req.body;
  let id = faker.string.uuid();

  let q = `INSERT INTO user (id, username, email, password)
           VALUES ('${id}', '${username}', '${email}', '${password}')`;

  connection.query(q, (err, result) => {
    if (err) {
      console.log(err);
      return res.send("Error inserting user");
    }
    res.redirect("/user");
  });
});


// -------------------- EDIT USER --------------------

// Edit Form Route
app.get("/user/:id/edit", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) {
      console.log(err);
      return res.send("Some error in DB");
    }

    let user = result[0];
    res.render("edit.ejs", { user });
  });
});

// Update User (PATCH)
app.patch("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password: formPass, username: newUsername } = req.body;

  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) {
      console.log(err);
      return res.send("Error fetching user");
    }

    let user = result[0];

    if (formPass !== user.password) {
      return res.send("Password Wrong");
    }

    let q2 = `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;

    connection.query(q2, (err, updated) => {
      if (err) {
        console.log(err);
        return res.send("Error updating user");
      }

      res.redirect("/user");
    });
  });
});


// -------------------- DELETE USER --------------------

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;

  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) return res.send("Error");
    res.render("delete.ejs", { user: result[0] });
  });
});

app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password: formPass } = req.body;

  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) return res.send("Error");

    let user = result[0];

    if (formPass !== user.password) {
      return res.send("Password Wrong");
    }

    let q2 = `DELETE FROM user WHERE id='${id}'`;

    connection.query(q2, (err, del) => {
      if (err) return res.send("Error deleting user");
      res.redirect("/user");
    });
  });
});


// -------------------- START SERVER --------------------
app.listen(8080, () => {
  console.log("Listening on port 8080");
});
