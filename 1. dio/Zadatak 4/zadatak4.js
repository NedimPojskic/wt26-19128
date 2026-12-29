// Zadatak 4:
// Zamjena jednostavnih neugniježđenih C "for" petlji sa "while" petljama koristeći RegEx.

const regexForPetlja = /([ \t]*)\bfor\s*\(\s*([^;]*?)\s*;\s*([^;]*?)\s*;\s*((?:[^()]+|\([^()]*\))*?)\s*\)\s*\{([^}]*)\}/g;

/**
 * Pretvara sve jednostavne neugniježđene for petlje u C kodu u while petlje.
 * @param {string} cKod
 * @returns {string}
 */
function zamijeniForSaWhile(cKod) {
    const nl = cKod.includes('\r\n') ? '\r\n' : '\n';

    return cKod.replace(regexForPetlja, (_, indent, init, cond, incr, body) => {
        const initClean = init.trim();
        const condClean = cond.trim() || '1';
        const incrClean = incr.trim();

        const initDio = initClean ? `${indent}${initClean};${nl}` : '';
        const whileZaglavlje = `${indent}while (${condClean}) {`;

        // Jednolinijsko tijelo petlje
        if (!body.includes('\n')) {
            const inner = body.trim();
            const dijelovi = [];
            if (inner) dijelovi.push(inner);
            if (incrClean) dijelovi.push(`${incrClean};`);
            const sadrzaj = dijelovi.join(' ');
            return `${initDio}${whileZaglavlje}${sadrzaj ? ' ' + sadrzaj + ' ' : ''}}`;
        }

        // Višelinijsko tijelo petlje
        const matchBodyIndent = body.match(/\r?\n([ \t]+)\S/);
        const bodyIndent = matchBodyIndent ? matchBodyIndent[1] : `${indent}    `;
        const trimmedBody = body
            .replace(/^\r?\n/, '')
            .replace(/\r?\n[ \t]*$/, '');

        const linijeTijela = [];
        if (trimmedBody.trim() !== '') {
            linijeTijela.push(trimmedBody);
        }
        if (incrClean) {
            linijeTijela.push(`${bodyIndent}${incrClean};`);
        }

        const tijelo = linijeTijela.length > 0 ? `${nl}${linijeTijela.join(nl)}` : '';
        return `${initDio}${whileZaglavlje}${tijelo}${nl}${indent}}`;
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        regexForPetlja,
        zamijeniForSaWhile
    };
}

if (typeof require !== 'undefined' && require.main === module) {
    const primjer = `#include <stdio.h>
int main() {
    int i,x;
    scanf("%d", &x);
    for (i=1; i<=10; i++) {
        printf("%d %d\\n", i, pow(x,i));
    }
    return 0;
}`;

    console.log('--- Ulazni C kod ---');
    console.log(primjer);
    console.log('\n--- Modifikovani C kod ---');
    console.log(zamijeniForSaWhile(primjer));
}
