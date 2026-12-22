let porukaElement, brojPokusajaElement; 
let pokusaj, posaljiDugme, novaIgraDugme; 
 
window.onload = function() { 
    porukaElement = document.getElementById("poruka"); 
    brojPokusajaElement = document.getElementById("brojPokusaja"); 
    pokusaj = document.getElementById("pokusaj"); 
 
 
    posaljiDugme = document.getElementById("posalji"); 
    novaIgraDugme = document.getElementById("novaIgra"); 
 
    posaljiDugme.disabled = true; 
    pokusaj.disabled = true; 
 
    pokusajAjax(null, ispisi); 
 
    posaljiDugme.addEventListener("click", function() { 
        const vrijednost = pokusaj.value.trim(); 
        const broj = Number(vrijednost); 
 
        if (vrijednost === "" || !Number.isInteger(broj) || 
            broj < 1 || broj > 100) { 
            porukaElement.textContent = 
                "Unesite cijeli broj od 1 do 100"; 
            return; 
        } 
 
        pokusajAjax(broj, ispisi); 
    }); 
 
    novaIgraDugme.addEventListener("click", function() { 
        pokusaj.value = ""; 
        pokusajAjax(null, ispisi); 
    }); 
}; 
 
function ispisi(poruka, brojPokusaja, zavrsena) { 
    porukaElement.textContent = poruka; 
    brojPokusajaElement.textContent = brojPokusaja; 
 
    posaljiDugme.disabled = zavrsena; 
    pokusaj.disabled = zavrsena; 
} 
 
function pokusajAjax(pokusaj, fnCallback) { 
    let ajax = new XMLHttpRequest(); 
 
    posaljiDugme.disabled = true; 
    novaIgraDugme.disabled = true; 
 
    ajax.onreadystatechange = function() { 
        if (ajax.readyState == 4) { 
            novaIgraDugme.disabled = false; 
 
            if (ajax.status == 200) { 
                try { 
                    const jsonRez = JSON.parse(ajax.responseText); 
 
                    fnCallback( 
                        jsonRez.pokusaj.poruka, 
                        jsonRez.pokusaj.broj_pokusaja, 
                        jsonRez.pokusaj.zavrsena 
                    ); 
                } catch (e) { 
                    porukaElement.textContent = 
                        "Neispravan odgovor servera"; 
                } 
            } else { 
                let poruka = "Greška pri slanju zahtjeva"; 
 
                try { 
                    const jsonRez = JSON.parse(ajax.responseText); 
                    poruka = jsonRez.pokusaj.poruka; 
                } catch (e) {} 
 
                porukaElement.textContent = poruka; 
            } 
 
            if (pokusajElementAktivan()) { 
                posaljiDugme.disabled = false; 
            } 
        } 
    }; 
 
    ajax.open("POST", "/", true); 
    ajax.setRequestHeader("Content-Type", "application/json"); 
    ajax.send(JSON.stringify({ pokusaj: pokusaj })); 
} 
 
function pokusajElementAktivan() { 
    return !pokusaj.disabled; 
}