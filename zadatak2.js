// Zadatak 2: sažetak podataka iz podaci.csv u JSON ili XML formatu
// GET /sazetak?format=json   GET /sazetak?format=xml   GET /sazetak (podrazumijevano: json)
// Pokretanje: node zadatak2.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const DATOTEKA = path.join(__dirname, 'podaci.csv');
const PODRAZUMIJEVANI_FORMAT = 'json';
const PODRZANI_FORMATI = ['json', 'xml'];

function posaljiTekst(res, status, poruka) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(poruka);
}

// Prva linija je zaglavlje: zadatak,sati,zavrsene_jedinice
// Vraca sazetak ili baca Error ako je neki red neispravan.
function napraviSazetak(tekst) {
  const redovi = tekst
    .split(/\r?\n/)
    .filter(function (red) {
      return red.trim() !== '';
    })
    .slice(1); // preskoci zaglavlje

  let ukupnoSati = 0;
  let ukupnoJedinica = 0;

  redovi.forEach(function (red, i) {
    const polja = red.split(',');
    const sati = Number(polja[1]);
    const jedinice = Number(polja[2]);
    if (polja.length < 3 || Number.isNaN(sati) || Number.isNaN(jedinice)) {
      throw new Error('Neispravan red u podaci.csv (red ' + (i + 2) + ').');
    }
    ukupnoSati += sati;
    ukupnoJedinica += jedinice;
  });

  const brojZapisa = redovi.length;
  return {
    broj_zapisa: brojZapisa,
    ukupno_sati: ukupnoSati,
    ukupno_zavrsenih_jedinica: ukupnoJedinica,
    prosjecno_sati_po_zapisu: brojZapisa === 0 ? 0 : Math.round((ukupnoSati / brojZapisa) * 100) / 100
  };
}

function sazetakUXml(sazetak) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<sazetak>\n';
  Object.keys(sazetak).forEach(function (kljuc) {
    xml += '  <' + kljuc + '>' + sazetak[kljuc] + '</' + kljuc + '>\n';
  });
  return xml + '</sazetak>\n';
}

http.createServer(function (req, res) {
  // Parametre URL-a citamo pomocu url modula
  const adresa = new url.URL(req.url, 'http://' + (req.headers.host || 'localhost'));

  if (adresa.pathname !== '/sazetak') {
    posaljiTekst(res, 404, 'Nepoznata putanja. Koristite GET /sazetak?format=json ili GET /sazetak?format=xml.');
    return;
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  // Ako parametar nedostaje, koristi se podrazumijevani format
  let format = adresa.searchParams.get('format');
  format = format === null ? PODRAZUMIJEVANI_FORMAT : format.toLowerCase();

  if (!PODRZANI_FORMATI.includes(format)) {
    posaljiTekst(
      res,
      400,
      'Nepodrzan format "' + adresa.searchParams.get('format') + '". Podrzani formati: ' + PODRZANI_FORMATI.join(', ') + '.'
    );
    return;
  }

  fs.readFile(DATOTEKA, function (err, data) {
    if (err) {
      posaljiTekst(res, 500, 'Greska pri citanju datoteke podaci.csv.');
      return;
    }

    let sazetak;
    try {
      sazetak = napraviSazetak(data.toString('utf-8'));
    } catch (e) {
      posaljiTekst(res, 500, e.message);
      return;
    }

    if (format === 'xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(sazetakUXml(sazetak));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(sazetak));
    }
  });
}).listen(PORT, function () {
  console.log('Zadatak 2 radi na http://localhost:' + PORT + '/sazetak');
});
