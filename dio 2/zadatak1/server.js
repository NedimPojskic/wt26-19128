// LV7 (2. dio), Zadatak 1: staticki server za stranicu sa karticama
// Pokretanje: npm install (u folderu lv7ajax), pa node zadatak1/server.js
// Otvoriti http://localhost:8080/index.html (NE dvoklikom na datoteku!)
const express = require('express');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

app.listen(8080, function () {
  console.log('Zadatak 1 radi na http://localhost:8080/index.html');
});
