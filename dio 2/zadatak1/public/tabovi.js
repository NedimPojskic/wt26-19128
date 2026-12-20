// Ucitava sadrzaj stranicaN.html u okvir ispod menija pomocu XMLHttpRequest,
// bez ponovnog ucitavanja cijele stranice.
let okvirSadrzaj;
let linkovi;

function ucitajStranicu(adresa) {
  const ajax = new XMLHttpRequest();
  okvirSadrzaj.textContent = 'Učitavanje...';

  ajax.onreadystatechange = function () {
    if (ajax.readyState !== 4) {
      return;
    }
    if (ajax.status === 200) {
      okvirSadrzaj.innerHTML = ajax.responseText;
    } else if (ajax.status === 404) {
      okvirSadrzaj.textContent = 'Greška: stranica ' + adresa + ' ne postoji.';
    } else {
      okvirSadrzaj.textContent = 'Greška pri učitavanju stranice.';
    }
  };

  ajax.open('GET', adresa, true);
  ajax.send();
}

function oznaciAktivnu(aktivniLink) {
  linkovi.forEach(function (l) {
    l.classList.toggle('aktivna', l === aktivniLink);
  });
}

window.onload = function () {
  okvirSadrzaj = document.getElementById('sadrzaj');
  linkovi = Array.from(document.querySelectorAll('#meni a'));

  linkovi.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault(); // sprecava navigaciju, pa nema reload-a
      oznaciAktivnu(link);
      ucitajStranicu(link.getAttribute('data-stranica'));
    });
  });

  // Na pocetku se prikazuje prva kartica
  oznaciAktivnu(linkovi[0]);
  ucitajStranicu(linkovi[0].getAttribute('data-stranica'));
};
