// Zadatak 1: GET zahtjev -> JSON niz objekata iz imenik.txt
// Pokretanje: node zadatak1.js, zatim otvoriti http://localhost:8080
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const DATOTEKA = path.join(__dirname, 'imenik.txt');

// Jedan red CSV-a: ime,prezime,adresa,broj telefona
function redUObjekat(red) {
  const polja = red.split(',').map(function (p) {
    return p.trim();
  });
  return {
    ime: polja[0],
    prezime: polja[1],
    adresa: polja[2],
    broj_telefona: polja[3]
  };
}

http.createServer(function (req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, {
      Allow: 'GET',
      'Content-Type': 'text/plain; charset=utf-8'
    });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  fs.readFile(DATOTEKA, function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ greska: 'Datoteka imenik.txt se ne moze procitati.' }));
      return;
    }

    const redovi = data
      .toString('utf-8')
      .split(/\r?\n/)
      .filter(function (red) {
        return red.trim() !== ''; // preskoci prazne redove
      });

    const rezultat = redovi.map(redUObjekat);

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(rezultat));
  });
}).listen(PORT, function () {
  console.log('Zadatak 1 radi na http://localhost:' + PORT);
});
