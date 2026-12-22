// Front-end za nacrt: sva komunikacija sa serverom ide preko XMLHttpRequest
let naslovPolje, opisPolje, kategorijaPolje;
let sacuvajDugme, obrisiDugme, porukaElement;

function prikaziPoruku(tekst, jeGreska) {
  porukaElement.textContent = tekst;
  porukaElement.className = jeGreska ? 'greska' : 'uspjeh';
}

function postaviDugmad(onemoguceno) {
  sacuvajDugme.disabled = onemoguceno;
  obrisiDugme.disabled = onemoguceno;
}

function popuniFormu(nacrt) {
  naslovPolje.value = nacrt.naslov;
  opisPolje.value = nacrt.opis;
  kategorijaPolje.value = nacrt.kategorija;
}

function ocistiFormu() {
  naslovPolje.value = '';
  opisPolje.value = '';
  kategorijaPolje.value = '';
}

// Opca funkcija za zahtjev: poziva uspjeh(podaci) za status 200,
// a inace greska(poruka) sa porukom servera ili opcom porukom.
function posalji(metoda, tijelo, uspjeh, greska) {
  const ajax = new XMLHttpRequest();
  postaviDugmad(true);

  ajax.onreadystatechange = function () {
    if (ajax.readyState !== 4) {
      return;
    }
    postaviDugmad(false);

    let podaci = null;
    try {
      podaci = JSON.parse(ajax.responseText);
    } catch (e) {
      podaci = null;
    }

    if (ajax.status === 200 && podaci !== null) {
      uspjeh(podaci);
    } else if (ajax.status === 0) {
      greska('Greška: server nije dostupan.');
    } else if (podaci !== null && podaci.greska) {
      greska(podaci.greska);
    } else {
      greska('Greška: zahtjev nije uspio (status ' + ajax.status + ').');
    }
  };

  ajax.open(metoda, '/nacrt', true);
  if (tijelo !== null) {
    ajax.setRequestHeader('Content-Type', 'application/json');
    ajax.send(JSON.stringify(tijelo));
  } else {
    ajax.send();
  }
}

function ucitajNacrt() {
  posalji('GET', null, function (podaci) {
    if (podaci.postoji) {
      popuniFormu(podaci.nacrt);
      prikaziPoruku('Učitan je prethodno sačuvani nacrt.', false);
    } else {
      prikaziPoruku(podaci.poruka, false);
    }
  }, function (poruka) {
    prikaziPoruku(poruka, true);
  });
}

function sacuvajNacrt() {
  const nacrt = {
    naslov: naslovPolje.value,
    opis: opisPolje.value,
    kategorija: kategorijaPolje.value
  };
  posalji('POST', nacrt, function (podaci) {
    prikaziPoruku(podaci.poruka, false);
  }, function (poruka) {
    prikaziPoruku(poruka, true);
  });
}

function obrisiNacrt() {
  posalji('DELETE', null, function (podaci) {
    ocistiFormu();
    prikaziPoruku(podaci.poruka, false);
  }, function (poruka) {
    prikaziPoruku(poruka, true);
  });
}

window.onload = function () {
  naslovPolje = document.getElementById('naslov');
  opisPolje = document.getElementById('opis');
  kategorijaPolje = document.getElementById('kategorija');
  sacuvajDugme = document.getElementById('sacuvaj');
  obrisiDugme = document.getElementById('obrisi');
  porukaElement = document.getElementById('poruka');

  sacuvajDugme.addEventListener('click', sacuvajNacrt);
  obrisiDugme.addEventListener('click', obrisiNacrt);

  // Pri ucitavanju stranice automatski se dohvata nacrt iz sesije
  ucitajNacrt();
};
