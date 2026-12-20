// Pretraga kataloga pomocu XMLHttpRequest (bez ponovnog ucitavanja stranice)
let nazivPolje, kategorijaPolje, traziDugme, rezultatiDiv;

function prikaziPoruku(tekst, jeGreska) {
  rezultatiDiv.textContent = tekst;
  rezultatiDiv.className = jeGreska ? 'greska' : '';
}

function prikaziRezultate(zapisi) {
  if (zapisi.length === 0) {
    prikaziPoruku('Nema pronađenih rezultata.', false);
    return;
  }
  const lista = document.createElement('ul');
  zapisi.forEach(function (zapis) {
    const stavka = document.createElement('li');
    // textContent (a ne innerHTML) da se podaci ne tumace kao HTML
    stavka.textContent = zapis.naziv + ' (' + zapis.kategorija + ')';
    lista.appendChild(stavka);
  });
  rezultatiDiv.className = '';
  rezultatiDiv.textContent = '';
  rezultatiDiv.appendChild(lista);
}

function pretrazi() {
  const adresa =
    '/api/katalog?naziv=' + encodeURIComponent(nazivPolje.value) +
    '&kategorija=' + encodeURIComponent(kategorijaPolje.value);

  const ajax = new XMLHttpRequest();
  traziDugme.disabled = true;
  prikaziPoruku('Učitavanje...', false);

  ajax.onreadystatechange = function () {
    if (ajax.readyState !== 4) {
      return;
    }
    traziDugme.disabled = false;

    if (ajax.status === 200) {
      try {
        const zapisi = JSON.parse(ajax.responseText);
        if (!Array.isArray(zapisi)) {
          throw new Error('Odgovor nije niz');
        }
        prikaziRezultate(zapisi);
      } catch (e) {
        prikaziPoruku('Greška: neispravan odgovor servera.', true);
      }
    } else if (ajax.status === 0) {
      prikaziPoruku('Greška: server nije dostupan.', true);
    } else {
      prikaziPoruku('Greška: pretraga nije uspjela (status ' + ajax.status + ').', true);
    }
  };

  ajax.open('GET', adresa, true);
  ajax.send();
}

window.onload = function () {
  nazivPolje = document.getElementById('naziv');
  kategorijaPolje = document.getElementById('kategorija');
  traziDugme = document.getElementById('trazi');
  rezultatiDiv = document.getElementById('rezultati');

  traziDugme.addEventListener('click', pretrazi);
};
