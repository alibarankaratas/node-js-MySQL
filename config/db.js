const express = require("express");
const mysql = require("mysql");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

const db = mysql.createConnection({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE
});

db.connect((err) => {
    if(err) console.log(err);
    else console.log("MySQL connected...");
});

module.exports = db;

exports.register = (req, res) => {
    console.log(req.body);

    const { name, email, password, passwordConfirm } = req.body;
    
    // Önce şifrelerin eşleşip eşleşmediğini kontrol etmek daha mantıklıdır (Veritabanına boşuna yük bindirmemek için)
    if (password !== passwordConfirm) {
        return res.render('register', {
            message: 'Passwords do not match!'
        });
    }

    db.query('SELECT email FROM users WHERE email = ?', [email], async (error, results) => {
        if (error) {
            console.log(error);
            return res.status(500).send("Database error occurred."); // Hata varsa burada durduruyoruz
        }
        
        if (results.length > 0) {
            return res.render('register', {
                message: 'That email is already in use'
            });
        } 

        // 2. HATA DÜZELTİLDİ: E-mail benzersiz ve şifreler doğruysa kayıt işlemini yapıyoruz
        db.query('INSERT INTO users SET ?', { name: name, email: email, password: password }, (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Registration failed.");
            }
            
            return res.render('register', {
                message: 'User registered successfully!'
            });
        });
    });
};