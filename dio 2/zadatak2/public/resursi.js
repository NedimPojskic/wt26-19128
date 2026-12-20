// Dva nezavisna XMLHttpRequest zahtjeva. Svaki ima svoj prikaz statusa
// (ucitavanje / uspjeh / greska) i azurira iskljucivo svoj dio stranice.
// Dugme je onemoguceno dok traje bilo koji od zahtjeva i ponovo se omogucava
// tek kada se zavrse OBA (bez obzira na uspjeh ili gresku).
let dugme;
let preostalo = 0; // broj zahtjeva koji jos traju

// Opis resursa: url, element za prikaz, checkbox za simulaciju greske i prikaz podataka
const resursi = [
  {
    url: '/api/sala',
    elementId: 'sala',
    greskaId: 'greskaSala',
    prikazi: function (podaci) {
      return podaci.naziv + ': slobodnih mjesta ' + podaci.slobodnaMjesta;
    },
    ispravno: function (podaci) {
      return typeof podaci.naziv === 'string' && typeof podaci.slobodnaMjesta === 'number';
    }
  },
  {
    url: '/api/oprema',
    elementId: 'oprema',
    greskaId: 'greskaOprema',
    prikazi: function (podaci) {
      return podaci.naziv + ': dostupno komada ' + podaci.dostupnoKomada;
    },
    ispravno: function (podaci) {
      return typeof podaci.naziv === 'string' && typeof podaci.dostupnoKomada === 'number';
    }
  }
];

function postaviStatus(element, tekst, jeGreska) {
  element.textContent = tekst;
  element.className = jeGreska ? 'greska' : '';
}

// Poziva se tacno jednom po zahtjevu, kada se on zavrsi
function zahtjevZavrsen() {
  preostalo--;
  if (preostalo === 0) {
    dugme.disabled = false;
  }
}

function posaljiZahtjev(resurs) {
  const element = document.getElementById(resurs.elementId);
  const simulirajGresku = document.getElementById(resurs.greskaId).checked;
  const ajax = new XMLHttpRequest();
  let zavrsen = false; // zastita od dvostrukog zavrsetka

  postaviStatus(element, 'Učitavanje...', false);

  ajax.onreadystatechange = function () {
    if (ajax.readyState !== 4 || zavrsen) {
      return;
    }
    zavrsen = true;

    try {
      if (ajax.status === 200) {
        const podaci = JSON.parse(ajax.responseText);
        if (!resurs.ispravno(podaci)) {
          throw new Error('Neispravan format odgovora');
        }
        postaviStatus(element, resurs.prikazi(podaci), false);
      } else if (ajax.status === 0) {
        postaviStatus(element, 'Greška: server nije dostupan ili je isteklo vrijeme.', true);
      } else {
        postaviStatus(element, 'Greška: server je vratio status ' + ajax.status + '.', true);
      }
    } catch (e) {
      postaviStatus(element, 'Greška: neispravan odgovor servera.', true);
    } finally {
      zahtjevZavrsen();
    }
  };

  ajax.timeout = 5000;
  ajax.open('GET', resurs.url + (simulirajGresku ? '?greska=1' : ''), true);
  ajax.send();
}

window.onload = function () {
  dugme = document.getElementById('osvjezi');

  dugme.addEventListener('click', function () {
    dugme.disabled = true;
    preostalo = resursi.length;
    resursi.forEach(posaljiZahtjev);
  });
};
