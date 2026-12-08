// Zadatak 3: POST /provjera - provjera moze li se izdati trazena kolicina artikla
// Tijelo zahtjeva: x-www-form-urlencoded, polja sifra i kolicina. Zalihe se NE smanjuju.
// Pokretanje: node zadatak3.js
//
// Odgovori (uvijek XML):
//   200 - artikl pronadjen, dostupno >= trazeno (moguce = true)
//   409 - artikl pronadjen, ali nema dovoljno na zalihi (moguce = false)
//   404 - nepoznata sifra
//   400 - neispravni ulazni podaci (sifra / kolicina)
//   500 - greska pri citanju katalog.csv
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const DATOTEKA = path.join(__dirname, 'katalog.csv');
const MAX_VELICINA_TIJELA = 10 * 1024;

function escapeXml(tekst) {
  return String(tekst)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function posaljiXml(res, status, tijelo, dodatnaZaglavlja) {
  const zaglavlja = Object.assign({ 'Content-Type': 'application/xml; charset=utf-8' }, dodatnaZaglavlja);
  res.writeHead(status, zaglavlja);
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n' + tijelo + '\n');
}

function posaljiGresku(res, status, poruka, dodatnaZaglavlja) {
  posaljiXml(res, status, '<greska>\n  <poruka>' + escapeXml(poruka) + '</poruka>\n</greska>', dodatnaZaglavlja);
}

// Vraca objekat artikla ili undefined ako sifra ne postoji
function pronadjiArtikal(tekst, sifra) {
  const redovi = tekst
    .split(/\r?\n/)
    .filter(function (red) {
      return red.trim() !== '';
    })
    .slice(1); // zaglavlje: sifra,naziv,dostupno

  for (const red of redovi) {
    const polja = red.split(',');
    if (polja[0].trim() === sifra) {
      return {
        sifra: polja[0].trim(),
        naziv: polja[1].trim(),
        dostupno: parseInt(polja[2], 10)
      };
    }
  }
  return undefined;
}

http.createServer(function (req, res) {
  const adresa = new url.URL(req.url, 'http://' + (req.headers.host || 'localhost'));

  if (adresa.pathname !== '/provjera') {
    posaljiGresku(res, 404, 'Nepoznata putanja. Koristite POST /provjera.');
    return;
  }
  if (req.method !== 'POST') {
    posaljiGresku(res, 405, 'Dozvoljena je samo POST metoda.', { Allow: 'POST' });
    return;
  }
  const tip = (req.headers['content-type'] || '').toLowerCase();
  if (!tip.startsWith('application/x-www-form-urlencoded')) {
    posaljiGresku(res, 415, 'Podaci moraju biti u formatu application/x-www-form-urlencoded.');
    return;
  }

  let tijelo = '';
  let preveliko = false;
  req.setEncoding('utf8');

  req.on('data', function (dio) {
    tijelo += dio;
    if (tijelo.length > MAX_VELICINA_TIJELA) {
      preveliko = true;
      req.destroy();
    }
  });

  req.on('end', function () {
    if (preveliko) {
      return;
    }
    const parametri = new url.URLSearchParams(tijelo);
    const sifra = (parametri.get('sifra') || '').trim();
    const kolicinaTekst = (parametri.get('kolicina') || '').trim();

    if (sifra === '') {
      posaljiGresku(res, 400, 'Polje sifra je obavezno.');
      return;
    }
    // Pozitivan cijeli broj: 1, 2, 3, ... (bez decimala, znakova i nule)
    if (!/^[1-9][0-9]*$/.test(kolicinaTekst)) {
      posaljiGresku(res, 400, 'Polje kolicina mora biti pozitivan cijeli broj.');
      return;
    }
    const kolicina = parseInt(kolicinaTekst, 10);

    fs.readFile(DATOTEKA, function (err, data) {
      if (err) {
        posaljiGresku(res, 500, 'Greska pri citanju datoteke katalog.csv.');
        return;
      }

      const artikal = pronadjiArtikal(data.toString('utf-8'), sifra);
      if (!artikal) {
        posaljiGresku(res, 404, 'Artikal sa sifrom "' + sifra + '" ne postoji.');
        return;
      }

      const moguce = artikal.dostupno >= kolicina;
      const xml =
        '<provjera>\n' +
        '  <sifra>' + escapeXml(artikal.sifra) + '</sifra>\n' +
        '  <trazena_kolicina>' + kolicina + '</trazena_kolicina>\n' +
        '  <dostupna_kolicina>' + artikal.dostupno + '</dostupna_kolicina>\n' +
        '  <moguce>' + moguce + '</moguce>\n' +
        '</provjera>';
      posaljiXml(res, moguce ? 200 : 409, xml);
    });
  });
}).listen(PORT, function () {
  console.log('Zadatak 3 radi na http://localhost:' + PORT + '/provjera');
});
