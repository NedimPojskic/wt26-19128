const http = require('http');
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const DATOTEKA = path.join(__dirname, 'imenik.txt');
const POLJA = ['ime', 'prezime', 'adresa', 'broj_telefona'];

http.createServer(function (req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, {
      Allow: 'POST',
      'Content-Type': 'text/plain; charset=utf-8'
    });
    res.end('Dozvoljena je samo POST metoda.');
    return;
  }

  let tijeloZahtjeva = '';
  req.setEncoding('utf8');

  // 'data' se poziva za svaki dobavljeni dio tijela zahtjeva
  req.on('data', function (data) {
    tijeloZahtjeva += data;
  });

  // 'end' se poziva kada je dobavljen cijeli zahtjev
  req.on('end', function () {
    const parametri = new url.URLSearchParams(tijeloZahtjeva);

    // Provjera da su sva polja poslana i da ne kvare CSV format
    for (const polje of POLJA) {
      const vrijednost = parametri.get(polje);
      if (vrijednost === null || vrijednost.trim() === '' || /[,\r\n]/.test(vrijednost)) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Polje "' + polje + '" nedostaje ili sadrzi nedozvoljene znakove (zarez, novi red).');
        return;
      }
    }

    const novaLinija = POLJA.map(function (polje) {
      return parametri.get(polje).trim();
    }).join(',');

    fs.appendFile(DATOTEKA, novaLinija + '\r\n', function (err) {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Upis nije uspio.');
        return;
      }
      // Poruka uspjeha se salje tek nakon uspjesnog upisa
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(parametri.toString());
    });
  });
}).listen(PORT, function () {
  console.log('Imenik (POST) radi na http://localhost:' + PORT);
});
