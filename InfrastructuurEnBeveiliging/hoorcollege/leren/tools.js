/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Interactieve schema's (sim) en oefeningen (oef) per onderwerp. */
const HEXB = () => hex(rnd(0, 255));
const veldRij = (label, body) => `<label class="veld"><span>${fmt(label)}</span>${body}</label>`;
const chipRij = (naam, opties, aan) => `<div class="chips" role="group">${opties.map(o => { const [w, t] = Array.isArray(o) ? o : [o, o]; return `<button type="button" class="chip ${w === aan ? 'aan' : ''}" data-${naam}="${esc(w)}" aria-pressed="${w === aan}">${fmt(t)}</button>`; }).join('')}</div>`;
const uitleg = t => `<p class="uitleg">${fmt(t)}</p>`;
const pakketRij = (velden, dek) => {
    const som = velden.reduce((a, v) => a + v[1], 0); let acc = 0; const pos = velden.map(v => { const p = acc; acc += v[1]; return p; }).concat(som);
    return `<div class="pk"><div class="pk-rij">${velden.map(([t, b, k]) => `<div class="pk-veld k-${k}" style="flex:${b} 1 0">${fmt(t)}</div>`).join('')}</div>
        ${(dek || []).map(([t, a, b, k]) => `<div class="pk-dek ${k}" style="margin-left:${100 * pos[a] / som}%;width:${100 * (pos[b] - pos[a]) / som}%"><span>${fmt(t)}</span></div>`).join('')}</div>`;
};

/* ---------- Schema's van de 5 modes ---------- */
const MODES = {
    ECB: { naam: 'Electronic Codebook', f: 'C_{i} = E_{K}(P_{i})', fout: n => [n], uit: 'Elk blok staat **los**. Gelijke P geeft gelijke C. Kijk naar de cijfertekst: de 3 GOAL-blokken zijn gelijk!', type: 'blok' },
    CBC: { naam: 'Cipher Block Chaining', f: 'C_{i} = E_{K}(P_{i} ⊕ C_{i-1})', fout: n => [n, n + 1], uit: 'De vorige **cijfertekst** gaat mee in het volgende blok. Een fout raakt **2 blokken**.', type: 'blok' },
    CFB: { naam: 'Cipher Feedback', f: 'C_{i} = P_{i} ⊕ E_{K}(C_{i-1})', fout: n => [n, n + 1], uit: 'De **cijfertekst** gaat terug naar de input. Bitfout in P_{n}, daarna rommel zolang de fout in het schuifregister zit (hier 1 blok).', type: 'stroom' },
    OFB: { naam: 'Output Feedback', f: 'C_{i} = P_{i} ⊕ O_{i} , O_{i} = E_{K}(O_{i-1})', fout: n => [n], uit: 'De **output** van E gaat terug. Een bitfout blijft 1 bitfout. Goed bij ruis (satelliet).', type: 'stroom' },
    CTR: { naam: 'Counter', f: 'C_{i} = P_{i} ⊕ E_{K}(teller_{i})', fout: n => [n], uit: 'Elk blok heeft een eigen **teller**. Alles kan **parallel**. Enkel encryptie nodig.', type: 'stroom' }
};
function modeSvg(m) {
    const kol = [130, 355, 580]; let s = '';
    const vak = (x, y, b, h, t, k) => `<rect x="${x - b / 2}" y="${y}" width="${b}" height="${h}" rx="8" class="sv-${k}"/><text x="${x}" y="${y + h / 2 + 5}" class="sv-t ${k === 'e' ? 'wit' : ''}">${svgTekst(t)}</text>`;
    const pijl = (d, k = '') => `<path d="${d}" class="sv-l ${k}" marker-end="url(#pijl${k})"/>`;
    const xor = (x, y) => `<circle cx="${x}" cy="${y}" r="12" class="sv-x"/><path d="M${x - 12} ${y}H${x + 12}M${x} ${y - 12}V${y + 12}" class="sv-xl"/>`;
    kol.forEach((x, i) => {
        const n = i + 1, laatste = i === 2;
        if (m === 'ECB') s += vak(x, 10, 60, 34, `P_{${n}}`, 'p') + pijl(`M${x} 44V108`) + vak(x, 110, 80, 44, 'E_{K}', 'e') + pijl(`M${x} 154V218`) + vak(x, 220, 60, 34, `C_{${n}}`, 'c');
        if (m === 'CBC') {
            s += vak(x, 10, 60, 34, `P_{${n}}`, 'p') + pijl(`M${x} 44V66`) + xor(x, 80) + pijl(`M${x} 92V118`) + vak(x, 120, 80, 44, 'E_{K}', 'e') + pijl(`M${x} 164V218`) + vak(x, 220, 60, 34, `C_{${n}}`, 'c');
            if (!i) s += vak(x - 90, 63, 50, 34, 'IV', 'i') + pijl(`M${x - 65} 80H${x - 14}`, 'r');
            if (!laatste) s += pijl(`M${x} 192H${x + 112}V80H${x + 211}`, 'r');
        }
        if (['CFB', 'OFB', 'CTR'].includes(m)) {
            const ctr = m === 'CTR';
            s += vak(x, 62, 80, 44, 'E_{K}', 'e') + pijl(`M${x} 106V152`) + xor(x, 166) + pijl(`M${x} 178V218`) + vak(x, 220, 60, 34, `C_{${n}}`, 'c') + vak(x - 78, 149, 46, 34, `P_{${n}}`, 'p') + pijl(`M${x - 55} 166H${x - 14}`);
            if (ctr) s += vak(x, 6, 92, 32, i ? `teller + ${i}` : 'teller', 'i') + pijl(`M${x} 38V60`);
            else {
                if (!i) s += vak(x, 2, 50, 30, 'IV', 'i') + pijl(`M${x} 32V60`);
                const y = m === 'CFB' ? 200 : 128;
                if (!laatste) s += pijl(`M${x} ${y}H${x + 98}V22H${x + 225}V60`, 'r');
            }
        }
    });
    return `<div class="svg-vak"><svg viewBox="0 0 690 262" role="img" aria-label="Schema van ${m}"><defs>
        <marker id="pijl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="sv-m"/></marker>
        <marker id="pijlr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="sv-m r"/></marker></defs>${s}</svg></div>`;
}

const TOOLS = {
    /* ---------------- MODES ---------------- */
    modes: {
        titel: 'Blokvercijfering: 5 modes', icoon: 'blocks', topic: 'modes',
        sim(el) {
            let m = 'ECB', tekst = 'GOALGOALGOALBIER', fout = false;
            const teken = () => {
                const M = MODES[m], P = Calc.naarBlokken(tekst || ' '), C = Calc.modeE(m, P, 'geheim'), K = [...C];
                const f = Math.min(1, C.length - 1); if (fout) K[f] = (K[f] ^ (1 << 18)) >>> 0;
                const D = Calc.modeD(m, K, 'geheim');
                const dubbel = C.map(c => C.filter(x => x === c).length > 1);
                $('.uit', el).innerHTML = `<div class="formule">${fmt(M.f)}</div>${modeSvg(m)}${uitleg(M.uit)}
                    <div class="tabel-vak"><table class="blokken"><tbody>
                        <tr><th>P</th>${P.map(p => `<td>${esc(Calc.naarTekst(p))}</td>`).join('')}</tr>
                        <tr><th>C (hex)</th>${K.map((c, i) => `<td class="${fout && i === f ? 'k-rood' : dubbel[i] ? 'k-geel' : ''}">${hex(c, 8)}${fout && i === f ? '<br><x-i n=zap></x-i> 1 bit fout' : ''}</td>`).join('')}</tr>
                        <tr><th>Bob leest</th>${D.map((d, i) => `<td class="${d !== P[i] ? 'k-rood' : 'k-groen'}">${esc(Calc.naarTekst(d))}</td>`).join('')}</tr>
                    </tbody></table></div>${dubbel.some(Boolean) && !fout ? '<p class="klein">Geel = gelijke blokken. Eve ziet het patroon.</p>' : ''}`;
                $$('[data-mode]', el).forEach(b => { const a = b.dataset.mode === m; b.classList.toggle('aan', a); b.setAttribute('aria-pressed', a); });
            };
            el.innerHTML = `${chipRij('mode', Object.keys(MODES), m)}
                <div class="velden">${veldRij('Tekst (4 letters = 1 blok)', `<input type="text" maxlength="24" value="${tekst}">`)}<label class="vink"><input type="checkbox"> <span><x-i n=zap></x-i> Maak 1 bit fout in C<sub>2</sub></span></label></div>
                <div class="uit"></div>
                <details class="uitklap"><summary><x-i n=image></x-i> Waarom is ECB slecht? Bekijk de foto</summary><div class="fotos"><figure><canvas width="96" height="96"></canvas><figcaption>Origineel</figcaption></figure><figure><canvas width="96" height="96"></canvas><figcaption>ECB</figcaption></figure><figure><canvas width="96" height="96"></canvas><figcaption>CBC</figcaption></figure></div></details>
                <p class="klein">Dit is een klein speelgoed-cijfer van 32 bit. De modes werken precies zoals in het echt.</p>`;
            $$('[data-mode]', el).forEach(b => { b.onclick = () => { m = b.dataset.mode; teken(); }; });
            $('input[type=text]', el).oninput = e => { tekst = e.target.value; teken(); };
            $('input[type=checkbox]', el).onchange = e => { fout = e.target.checked; teken(); };
            /* pixelfoto */
            const px = []; const ov = (x, y, a, b, r, q) => ((x - a) / r) ** 2 + ((y - b) / q) ** 2 <= 1;
            for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
                let k = 200;
                if (ov(x, y, 48, 60, 28, 32) || ov(x, y, 48, 26, 18, 18)) k = 20;
                if (ov(x, y, 48, 64, 18, 24) || ov(x, y, 41, 24, 6, 8) || ov(x, y, 55, 24, 6, 8)) k = 245;
                if (ov(x, y, 42, 25, 2.5, 3) || ov(x, y, 54, 25, 2.5, 3)) k = 20;
                if (ov(x, y, 48, 34, 8, 4) || ov(x, y, 36, 92, 11, 4) || ov(x, y, 60, 92, 11, 4)) k = 130;
                px.push(k);
            }
            const blok = []; for (let i = 0; i < px.length; i += 4) blok.push(((px[i] << 24) | (px[i + 1] << 16) | (px[i + 2] << 8) | px[i + 3]) >>> 0);
            const verf = (c, bl) => { const g = c.getContext('2d'), im = g.createImageData(96, 96); bl.forEach((b, i) => [24, 16, 8, 0].forEach((s, j) => { const o = 4 * (4 * i + j), w = (b >>> s) & 255; im.data[o] = im.data[o + 1] = im.data[o + 2] = w; im.data[o + 3] = 255; })); g.putImageData(im, 0, 0); };
            const cv = $$('canvas', el); verf(cv[0], blok); verf(cv[1], Calc.modeE('ECB', blok, 'geheim')); verf(cv[2], Calc.modeE('CBC', blok, 'geheim'));
            teken();
        },
        oef: [
            { naam: 'Foutpropagatie', maak() {
                const m = pick(Object.keys(MODES)), n = rnd(1, 4), f = MODES[m].fout(n);
                return { vraag: `Mode **${m}**. In cijferblok **C_{${n}}** is 1 bit fout. Welke klaartekstblokken zijn fout na ontcijferen?`, multi: [1, 2, 3, 4, 5, 6].map(i => `P_{${i}}`), juist: f.map(x => x - 1),
                    stappen: [`Schrijf de formule om te ontcijferen bij ${m}.`, { ECB: `P_{i} = D_{K}(C_{i}). Enkel P_{${n}} gebruikt C_{${n}}.`, CBC: `P_{i} = D_{K}(C_{i}) ⊕ C_{i-1}. Dus C_{${n}} zit in P_{${n}} én in P_{${n + 1}}.`, CFB: `P_{i} = C_{i} ⊕ E_{K}(C_{i-1}). Dus C_{${n}} zit in P_{${n}} én in P_{${n + 1}} (bij feedback van een heel blok).`, OFB: `P_{i} = C_{i} ⊕ O_{i}. O hangt niet af van C. Dus enkel P_{${n}}.`, CTR: `P_{i} = C_{i} ⊕ E_{K}(teller_{i}). Enkel P_{${n}} gebruikt C_{${n}}.` }[m], `Antwoord: **${f.map(x => `P_{${x}}`).join(' en ')}**`] };
            } },
            { naam: 'Herken de mode', maak() {
                const V = [['ECB', 'Gelijke klaartekstblokken geven gelijke cijfertekst.'], ['ECB', 'Enkel goed voor heel korte berichten, bv. 1 sleutel.'], ['CBC', 'P_{i} wordt eerst ge-XOR\'d met de vorige cijfertekst. Pas dan komt E.'], ['CBC', 'Standaardkeuze voor bulk data. Heeft een IV en padding nodig.'], ['CFB', 'De cijfertekst gaat terug naar het schuifregister. Werkt als stroomcijfer.'], ['OFB', 'De output van E gaat terug, vóór de XOR met P.'], ['OFB', 'Stroomcijfer voor kanalen met ruis. De sleutelstroom kan je op voorhand maken.'], ['CTR', 'Blokken kunnen parallel. Elk blok gebruikt nonce + teller.'], ['CTR', 'Wordt gebruikt met AES in IPsec.']].concat(Object.keys(MODES).map(k => [k, MODES[k].f]));
                const [m, t] = pick(V), l = Object.keys(MODES);
                return { vraag: `Welke mode is dit?\n**${t}**`, keuze: l, vast: true, juist: l.indexOf(m), stappen: [`Het is **${m}** (${MODES[m].naam}).`, `Formule: ${MODES[m].f}`, MODES[m].uit] };
            } },
            { naam: 'Padding', maak() {
                const n = rnd(1, 60), b = pick([8, 16]); const r = n % b; if (!r) return this.maak(); const p = b - r;
                return { vraag: `Blokgrootte **${b} bytes**. Je hebt **${n} bytes** data. De laatste byte zegt hoeveel padbytes er zijn (zelf meegeteld). Hoeveel padbytes komen erbij, en hoeveel blokken heb je?`, velden: [{ l: 'Padbytes', a: p }, { l: 'Blokken', a: (n + p) / b }],
                    stappen: [`${n} mod ${b} = ${r}. In het laatste blok zitten ${r} databytes.`, `${b} - ${r} = **${p}** padbytes. De laatste byte bevat het getal ${p}.`, `(${n} + ${p}) / ${b} = **${(n + p) / b}** blokken.`] };
            } }
        ]
    },

    /* ---------------- S-BOX ---------------- */
    sbox: {
        titel: 'S-box van DES', icoon: 'grid-3x3', topic: 'des',
        tabel(v) {
            const s = v === null ? null : Calc.sbox1(v);
            return `<div class="tabel-vak"><table class="sbox"><thead><tr><th></th>${Calc.S1[0].map((_, i) => `<th class="${s && i === s.kol ? 'raak' : ''}">${i}</th>`).join('')}</tr></thead><tbody>${Calc.S1.map((r, y) => `<tr><th class="${s && y === s.rij ? 'raak' : ''}">${y}</th>${r.map((c, x) => `<td class="${s && y === s.rij && x === s.kol ? 'raak' : s && (y === s.rij || x === s.kol) ? 'lijn' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        },
        sim(el) {
            let v = 0b100100;
            const teken = () => {
                const s = Calc.sbox1(v), b = bin(v, 6);
                el.innerHTML = `${uitleg('Klik op de bits. **Buitenste 2** = rij. **Binnenste 4** = kolom.')}
                    <div class="bits">${[...b].map((c, i) => `<button type="button" class="bit ${i === 0 || i === 5 ? 'k1' : 'k2'}" data-b="${5 - i}" aria-label="bit ${i + 1}: ${c}">${c}</button>`).join('')}</div>
                    <div class="resultaat"><span class="k1">Rij ${b[0]}${b[5]} = <b>${s.rij}</b></span><span class="k2">Kolom ${b.slice(1, 5)} = <b>${s.kol}</b></span><span>Uit = <b>${s.uit}</b> = <b>${bin(s.uit, 4)}</b></span></div>${this.tabel(v)}`;
                $$('[data-b]', el).forEach(x => { x.onclick = () => { v ^= 1 << +x.dataset.b; const i = x.dataset.b; teken(); $(`[data-b="${i}"]`, el).focus(); }; });
            };
            teken();
        },
        oef: [{ naam: 'Zoek op in S_{1}', maak() {
            const v = rnd(0, 63), s = Calc.sbox1(v), b = bin(v, 6);
            return { vraag: `Input van S-box 1: **${b}**. Wat komt eruit?`, extra: TOOLS.sbox.tabel(null), velden: [{ l: 'Rij', a: s.rij }, { l: 'Kolom', a: s.kol }, { l: 'Getal', a: s.uit }, { l: '4 bits', a: bin(s.uit, 4), ph: '0000' }],
                stappen: [`Buitenste bits: **${b[0]}** en **${b[5]}** → ${b[0]}${b[5]} = rij **${s.rij}**`, `Binnenste bits: **${b.slice(1, 5)}** = kolom **${s.kol}**`, `Rij ${s.rij}, kolom ${s.kol} → **${s.uit}**`, `${s.uit} in 4 bits = **${bin(s.uit, 4)}**`] };
        } }, { naam: 'Feistel-ronde', maak() {
            const L = rnd(0, 15), R = rnd(0, 15), F = rnd(0, 15);
            return { vraag: `Mini-Feistel met 4 bits. L_{0} = **${bin(L, 4)}**, R_{0} = **${bin(R, 4)}**, F(R_{0}, K_{1}) = **${bin(F, 4)}**. Wat zijn L_{1} en R_{1}?`, velden: [{ l: 'L_{1}', a: bin(R, 4), ph: '0000' }, { l: 'R_{1}', a: bin(L ^ F, 4), ph: '0000' }],
                stappen: [`L_{1} = R_{0} = **${bin(R, 4)}** (gewoon kopiëren)`, `R_{1} = L_{0} ⊕ F = ${bin(L, 4)} ⊕ ${bin(F, 4)} = **${bin(L ^ F, 4)}**`] };
        } }]
    },

    /* ---------------- AES ---------------- */
    aes: {
        titel: 'AES stap voor stap', icoon: 'shield', topic: 'aes',
        raster: (st, voor, k = '') => `<div class="state ${k}">${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => { const i = 4 * c + r; return `<span class="${voor && voor[i] !== st[i] ? 'anders' : ''}">${hex(st[i])}</span>`; }).join('')).join('')}</div>`,
        sim(el) {
            const lees = t => { const h = t.replace(/[^0-9a-f]/gi, ''); return h.length === 32 ? h.match(/../g).map(x => parseInt(x, 16)) : null; };
            let pt = '3243f6a8885a308d313198a2e0370734', key = '2b7e151628aed2a6abf7158809cf4f3c', i = 0, flip = false;
            const T = { Start: 'De 16 bytes van het blok. Kolom per kolom ingevuld.', SubBytes: 'Elke byte wordt vervangen via de **S-box**. Eerste hexcijfer = rij, tweede = kolom.', ShiftRows: 'Rij 0 blijft. Rij 1 schuift **1** naar links, rij 2 schuift **2**, rij 3 schuift **3**.', MixColumns: 'Elke **kolom** wordt gemengd met de matrix 02 03 01 01. Zo verspreidt 1 byte zich over 4.', AddRoundKey: 'XOR met de **rondesleutel**.' };
            el.innerHTML = `<div class="velden">${veldRij('Klaartekst (32 hex)', `<input type="text" data-in="pt" value="${pt}" maxlength="47" spellcheck="false">`)}${veldRij('Sleutel (32 hex)', `<input type="text" data-in="key" value="${key}" maxlength="47" spellcheck="false">`)}</div>
                <label class="vink"><input type="checkbox" data-flip> <x-i n=shuffle></x-i> Toon diffusie: wijzig 1 bit van de klaartekst</label>
                <div class="uit"></div><input type="range" min="0" max="40" value="0" aria-label="Stap"><div class="oef-knoppen"><button type="button" class="knop licht" data-g="-1">← Vorige</button><button type="button" class="knop" data-g="1">Volgende →</button></div>`;
            const teken = () => {
                const a = lees(pt), k = lees(key), uit = $('.uit', el);
                if (!a || !k) { uit.innerHTML = '<div class="melding fout">Geef precies 32 hexcijfers (0-9, A-F).</div>'; return; }
                const sp = Calc.aesSpoor(a, k), s = sp[i], v = i ? sp[i - 1].state : null; $('input[type=range]', el).value = i;
                let extra = '';
                if (s.stap === 'MixColumns') { const c = v.slice(0, 4); extra = `<p class="klein">Eerste byte: (02·${hex(c[0])}) ⊕ (03·${hex(c[1])}) ⊕ ${hex(c[2])} ⊕ ${hex(c[3])} = ${hex(Calc.gmul(c[0], 2))} ⊕ ${hex(Calc.gmul(c[1], 3))} ⊕ ${hex(c[2])} ⊕ ${hex(c[3])} = <b>${hex(s.state[0])}</b></p>`; }
                if (flip) {
                    const b = [...a]; b[0] ^= 1; const s2 = Calc.aesSpoor(b, k)[i], n = s2.state.filter((x, j) => x !== s.state[j]).length;
                    uit.innerHTML = `<div class="stap-kop"><b>Ronde ${s.ronde}</b> · ${s.stap}</div><div class="staten"><figure>${this.raster(s.state)}<figcaption>Origineel</figcaption></figure><span class="pijl">≠</span><figure>${this.raster(s2.state, s.state, 'rood')}<figcaption>Met 1 bit anders</figcaption></figure></div><p class="groot-getal"><b>${n}</b> van 16 bytes anders</p>${uitleg(s.ronde >= 2 && n > 12 ? 'Na 2 rondes is (bijna) **alles** anders. Dat is diffusie.' : 'Ga verder en kijk hoe het zich verspreidt: 1 → 4 → 16.')}`;
                } else uit.innerHTML = `<div class="stap-kop"><b>Ronde ${s.ronde}</b> · ${s.stap}${s.ronde === 10 ? ' (laatste ronde: geen MixColumns)' : ''}</div><div class="staten">${v ? `<figure>${this.raster(v)}<figcaption>Voor</figcaption></figure>` : ''}${s.rk ? `<span class="pijl">⊕</span><figure>${this.raster(s.rk, null, 'sleutel')}<figcaption>Rondesleutel ${s.ronde}</figcaption></figure>` : ''}${v ? '<span class="pijl">→</span>' : ''}<figure>${this.raster(s.state, v)}<figcaption>${v ? 'Na' : 'Start'}</figcaption></figure></div>${uitleg(T[s.stap])}${extra}`;
                $('[data-g="-1"]', el).disabled = i === 0; $('[data-g="1"]', el).disabled = i === 40;
            };
            $$('[data-in]', el).forEach(x => { x.oninput = () => { if (x.dataset.in === 'pt') pt = x.value; else key = x.value; teken(); }; });
            $('[data-flip]', el).onchange = e => { flip = e.target.checked; teken(); };
            $('input[type=range]', el).oninput = e => { i = +e.target.value; teken(); };
            $$('[data-g]', el).forEach(b => { b.onclick = () => { i = Math.max(0, Math.min(40, i + +b.dataset.g)); teken(); }; });
            teken();
        },
        oef: [
            { naam: '×02 en ×03', maak() {
                const a = rnd(1, 255), f = pick([2, 3]), r = Calc.gmul(a, f), sh = (a << 1) & 255;
                const st = [`Schrijf binair: ${hex(a)} = ${bin(a, 8)}`, `Schuif 1 naar links: ${bin(sh, 8)} = ${hex(sh)}`, a & 128 ? `De eerste bit was **1** → ook ⊕ 1B: ${hex(sh)} ⊕ 1B = **${hex(Calc.xtime(a))}**` : `De eerste bit was **0** → klaar: **${hex(Calc.xtime(a))}**`];
                if (f === 3) st.push(`×03 = ×02 ⊕ zichzelf: ${hex(Calc.xtime(a))} ⊕ ${hex(a)} = **${hex(r)}**`);
                return { vraag: `Bereken **0${f} · ${hex(a)}** in GF(2^{8}).`, velden: [{ l: 'Antwoord (hex)', a: hex(r), ph: 'bv. 1B', check: x => parseInt(normaal(x), 16) === r }], stappen: st };
            } },
            { naam: 'MixColumns', maak() {
                const c = Math.random() < .3 ? [0x87, 0x6e, 0x46, 0xa6] : [rnd(0, 255), rnd(0, 255), rnd(0, 255), rnd(0, 255)], r = rnd(0, 3), u = Calc.mixKolom(c), M = [[2, 3, 1, 1], [1, 2, 3, 1], [1, 1, 2, 3], [3, 1, 1, 2]], d = c.map((x, i) => Calc.gmul(x, M[r][i]));
                return { vraag: `Kolom = **${c.map(x => hex(x)).join(', ')}**. Bereken byte **${r + 1}** van de nieuwe kolom.`, extra: `<div class="matrix">${M.map((q, i) => `<div class="${i === r ? 'raak' : ''}">${q.map(x => '0' + x).join('  ')}</div>`).join('')}</div>`, velden: [{ l: 'Nieuwe byte (hex)', a: hex(u[r]), check: x => parseInt(normaal(x), 16) === u[r] }],
                    stappen: [`Rij ${r + 1} van de matrix: ${M[r].map(x => '0' + x).join(' ')}`, ...c.map((x, i) => `0${M[r][i]} · ${hex(x)} = **${hex(d[i])}**${M[r][i] === 1 ? '' : M[r][i] === 2 ? ` (shift${x & 128 ? ' en ⊕ 1B' : ''})` : ` (= 02·${hex(x)} ⊕ ${hex(x)} = ${hex(Calc.xtime(x))} ⊕ ${hex(x)})`}`), `XOR alles: ${d.map(x => hex(x)).join(' ⊕ ')} = **${hex(u[r])}**`] };
            } },
            { naam: 'ShiftRows', maak() {
                const s = Array.from({ length: 16 }, () => rnd(0, 255)), r = rnd(0, 3), rij = [0, 1, 2, 3].map(c => s[4 * c + r]), n = rij.map((_, i) => rij[(i + r) % 4]), a = n.map(x => hex(x)).join('');
                return { vraag: `Doe **ShiftRows**. Wat wordt rij **${r}**? (rijen tellen vanaf 0)`, extra: TOOLS.aes.raster(s), velden: [{ l: `Rij ${r}`, a: n.map(x => hex(x)).join(' '), ph: 'bv. 1A 2B 3C 4D', check: x => normaal(x) === a.toLowerCase() }], stappen: [`Rij ${r} is nu: ${rij.map(x => hex(x)).join(' ')}`, r ? `Rij ${r} schuift **${r}** plaats${r > 1 ? 'en' : ''} naar links. Wat links uitvalt, komt rechts terug.` : 'Rij 0 schuift **niet**.', `Resultaat: **${n.map(x => hex(x)).join(' ')}**`] };
            } },
            { naam: 'AddRoundKey', maak() {
                const a = rnd(0, 255), k = rnd(0, 255);
                return { vraag: `State-byte **${hex(a)}**, sleutelbyte **${hex(k)}**. Wat komt uit AddRoundKey?`, velden: [{ l: 'Antwoord (hex)', a: hex(a ^ k), check: x => parseInt(normaal(x), 16) === (a ^ k) }], stappen: [`${hex(a)} = ${bin(a, 8)}`, `${hex(k)} = ${bin(k, 8)}`, 'XOR: gelijk = 0, verschillend = 1', `= ${bin(a ^ k, 8)} = **${hex(a ^ k)}**`] };
            } },
            { naam: 'Ronde op volgorde', maak: () => ({ vraag: 'Zet een gewone **AES-ronde** in de juiste volgorde.', volgorde: ['SubBytes', 'ShiftRows', 'MixColumns', 'AddRoundKey'], stappen: ['**Sub** → **Shift** → **Mix** → **Add**', 'Ervoor: 1 keer AddRoundKey. In de laatste ronde valt MixColumns weg.'] }) }
        ]
    },

    /* ---------------- SLEUTELS ---------------- */
    sleutels: {
        titel: 'Welke sleutel gebruik je?', icoon: 'key-round', topic: 'asymm',
        sim(el) {
            const d = { geheim: true, teken: true, hash: true, hybride: false };
            const teken = () => {
                const st = [['P', 'bericht van Alice']]; let c = 'P';
                if (d.teken) { if (d.hash) { st.push(['H(P)', 'maak de hash'], ['E[KR_{a}, H(P)]', 'teken met **private sleutel Alice**'], ['P || ...', 'plak aan het bericht']); c = 'P || E[KR_{a}, H(P)]'; } else { st.push(['E[KR_{a}, P]', 'teken met **private sleutel Alice**']); c = 'E[KR_{a}, P]'; } }
                if (d.geheim) { if (d.hybride) { st.push(['E_{Ks}[...]', 'vercijfer **snel** met sessiesleutel'], ['E[KU_{b}, K_{s}]', 'stuur K_{s} mee met **publieke sleutel Bob**']); c = `E_{Ks}[ ${c} ] || E[ KU_{b}, K_{s} ]`; } else { st.push(['E[KU_{b}, ...]', 'vercijfer met **publieke sleutel Bob**']); c = `E[ KU_{b}, ${c} ]`; } }
                $('.uit', el).innerHTML = `<div class="flow">${st.map(s => `<div class="flow-stap"><b>${fmt(s[0])}</b><span>${fmt(s[1])}</span></div>`).join('<span class="flow-pijl"><x-i n=arrow-right></x-i></span>')}</div><div class="formule">C = ${fmt(c)}</div>
                    <div class="lichtjes"><span class="${d.geheim ? 'ok' : 'nok'}">${d.geheim ? '<x-i n=check></x-i>' : '<x-i n=x></x-i>'} Vertrouwelijk</span><span class="${d.teken ? 'ok' : 'nok'}">${d.teken ? '<x-i n=check></x-i>' : '<x-i n=x></x-i>'} Authenticatie</span><span class="${d.teken ? 'ok' : 'nok'}">${d.teken ? '<x-i n=check></x-i>' : '<x-i n=x></x-i>'} Handtekening</span><span class="${!(d.geheim && !d.hybride) && !(d.teken && !d.hash) ? 'ok' : 'nok'}">${!(d.geheim && !d.hybride) && !(d.teken && !d.hash) ? '<x-i n=check></x-i> Snel' : '<x-i n=x></x-i> Traag bij veel data'}</span></div>`;
            };
            el.innerHTML = `${uitleg('Alice stuurt iets naar Bob. **Wat wil ze?** Vink aan.')}<div class="vinkjes">${[['geheim', '<x-i n=lock></x-i> Geheim'], ['teken', '<x-i n=signature></x-i> Handtekening'], ['hash', '<x-i n=hash></x-i> Enkel de hash tekenen'], ['hybride', '<x-i n=zap></x-i> Hybride (sessiesleutel)']].map(([k, t]) => `<label class="vink"><input type="checkbox" data-k="${k}" ${d[k] ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="uit"></div>`;
            $$('[data-k]', el).forEach(x => { x.onchange = () => { d[x.dataset.k] = x.checked; teken(); }; }); teken();
        },
        oef: [{ naam: 'Kies de sleutel', maak() {
            const [a, b] = shuffle(['Alice', 'Bob', 'Carol', 'Dirk']).slice(0, 2), KU = x => `Publieke sleutel van ${x}`, KR = x => `Private sleutel van ${x}`;
            const V = [
                [`${a} wil een **geheim** bericht sturen naar ${b}. Waarmee vercijfert ${a}?`, KU(b), `Enkel ${b} mag het openen. Dat kan enkel met de private sleutel van ${b}.`],
                [`${b} krijgt een geheim bericht van ${a}. Waarmee **ontcijfert** ${b}?`, KR(b), `Het was vercijferd met de publieke sleutel van ${b}. De andere helft van het paar opent het.`],
                [`${a} zet een **digitale handtekening** op een bericht voor ${b}. Welke sleutel?`, KR(a), `Enkel ${a} heeft die sleutel. Dus het bewijst wie het was.`],
                [`${b} wil de **handtekening** van ${a} controleren. Welke sleutel?`, KU(a), `Getekend met de private sleutel van ${a}. Controleren doe je met de publieke.`],
                [`${a} wil een **sessiesleutel** K_{s} veilig bij ${b} krijgen. Waarmee vercijfert ${a} K_{s}?`, KU(b), 'Zelfde regel als bij een geheim bericht: de publieke sleutel van de ontvanger.'],
                [`De CA maakt een **certificaat** voor ${a}. Waarmee tekent de CA?`, KR('de CA'), 'De CA tekent altijd met zijn eigen private sleutel.'],
                [`${b} krijgt het **certificaat** van ${a}. Waarmee controleert ${b} het?`, KU('de CA'), 'Het certificaat is getekend met de private sleutel van de CA.'],
                [`${a} en ${b} hebben al K_{s}. ${a} stuurt een **grote file**. Welke sleutel?`, 'Sessiesleutel K_{s}', 'Symmetrisch is veel sneller. Dat is het hybride systeem.']
            ];
            const v = pick(V), alle = [KU(a), KR(a), KU(b), KR(b), KR('de CA'), KU('de CA'), 'Sessiesleutel K_{s}'], k = [v[1], ...shuffle(alle.filter(x => x !== v[1])).slice(0, 3)];
            return { vraag: v[0], keuze: k, juist: 0, stappen: ['Vraag jezelf: **wie** moet dit kunnen? Enkel die persoon mag de private sleutel hebben.', v[2], `Antwoord: **${v[1]}**`] };
        } }, { naam: 'Wat garandeert dit?', maak() {
            const V = [['E[ KU_{b}, P ]', [0]], ['E[ KR_{a}, P ]', [1, 2]], ['E[ KU_{b}, E[ KR_{a}, P ] ]', [0, 1, 2]], ['P || E[ KR_{a}, H(P) ]', [1, 2]], ['E_{K}[ M || H(M) ]', [0, 1]], ['M || E_{K}[ H(M) ]', [1]], ['E_{K}[ M || E_{KRa}[ H(M) ] ]', [0, 1, 2]], ['M || C_{K}(M)', [1]], ['E_{K2}[ M ] || C_{K1}( E_{K2}[ M ] )', [0, 1]]];
            const [f, j] = pick(V);
            return { vraag: `Wat biedt deze formule?\n**${f}**`, multi: ['<x-i n=lock></x-i> Vertrouwelijk', '<x-i n=badge-check></x-i> Authenticatie', '<x-i n=signature></x-i> Digitale handtekening'], juist: j, stappen: [`Vertrouwelijk? ${j.includes(0) ? '**Ja**: heel het bericht is vercijferd met een sleutel die Eve niet heeft.' : '**Nee**: het bericht is leesbaar, of iedereen heeft de sleutel (KU_{a}).'}`, `Authenticatie? ${j.includes(1) ? '**Ja**: enkel iemand met de juiste geheime sleutel kon dit maken.' : '**Nee**: iedereen heeft KU_{b} en kan dit maken.'}`, `Handtekening? ${j.includes(2) ? '**Ja**: er is een private sleutel KR_{a} gebruikt.' : '**Nee**: er is geen KR_{a} gebruikt. Met een gedeelde sleutel kan Bob het ook zelf gemaakt hebben.'}`] };
        } }]
    },

    /* ---------------- DIFFIE-HELLMAN ---------------- */
    dh: {
        titel: 'Diffie-Hellman rekenen', icoon: 'handshake', topic: 'dh',
        groepen: [[23, 5], [11, 2], [13, 2], [17, 3], [19, 2], [29, 2], [31, 3]],
        sim(el) {
            const d = { g: 0, a: 6, b: 15, eve: false, e: 9 };
            const teken = () => {
                const [q, al] = this.groepen[d.g], p = Calc.modpow, ya = p(al, d.a, q), yb = p(al, d.b, q), ye = p(al, d.e, q), ka = p(d.eve ? ye : yb, d.a, q), kb = p(d.eve ? ye : ya, d.b, q);
                $('.uit', el).innerHTML = `<div class="dh ${d.eve ? 'met-eve' : ''}">
                    <div class="dh-vak a"><h4><x-i n=user-round></x-i> Alice</h4><p><x-i n=lock></x-i> X_A = <b>${d.a}</b></p><p>Y_A = ${al}<sup>${d.a}</sup> mod ${q} = <b>${ya}</b></p><p class="k">K = ${d.eve ? ye : yb}<sup>${d.a}</sup> mod ${q} = <b>${ka}</b></p></div>
                    <div class="dh-mid">${d.eve ? `<div class="dh-vak e"><h4><x-i n=hat-glasses></x-i> Eve</h4><p><x-i n=lock></x-i> X_E = <b>${d.e}</b></p><p>Y_E = <b>${ye}</b></p><p>K met Alice = <b>${p(ya, d.e, q)}</b></p><p>K met Bob = <b>${p(yb, d.e, q)}</b></p></div>` : `<div class="dh-net"><span>Y_A = ${ya} →</span><span>← Y_B = ${yb}</span><small>Op het net zie je enkel q, α, Y_A en Y_B</small></div>`}</div>
                    <div class="dh-vak b"><h4><x-i n=user-round></x-i> Bob</h4><p><x-i n=lock></x-i> X_B = <b>${d.b}</b></p><p>Y_B = ${al}<sup>${d.b}</sup> mod ${q} = <b>${yb}</b></p><p class="k">K = ${d.eve ? ye : ya}<sup>${d.b}</sup> mod ${q} = <b>${kb}</b></p></div></div>
                    ${uitleg(d.eve ? 'Eve zit ertussen. Alice en Bob denken dat ze met elkaar praten. Maar elk heeft een sleutel **met Eve**. Oplossing: **authenticatie**.' : `Beide kanten krijgen **K = ${ka}**. De sleutel ging nooit over het net.`)}`.replace(/([XY])_([ABE])/g, '$1<sub>$2</sub>');
            };
            el.innerHTML = `<div class="velden">${veldRij('Groep', `<select>${this.groepen.map(([q, a], i) => `<option value="${i}">q = ${q}, α = ${a}</option>`).join('')}</select>`)}${veldRij('X_{A} (geheim)', `<input type="number" data-x="a" min="1" max="40" value="6">`)}${veldRij('X_{B} (geheim)', `<input type="number" data-x="b" min="1" max="40" value="15">`)}<label class="vink"><input type="checkbox"> <x-i n=hat-glasses></x-i> Zet Eve ertussen</label></div><div class="uit"></div>`;
            $('select', el).onchange = e => { d.g = +e.target.value; teken(); };
            $$('[data-x]', el).forEach(x => { x.oninput = () => { d[x.dataset.x] = Math.max(1, Math.min(40, parseInt(x.value, 10) || 1)); teken(); }; });
            $('input[type=checkbox]', el).onchange = e => { d.eve = e.target.checked; teken(); }; teken();
        },
        oef: [{ naam: 'Bereken Y en K', maak() {
            const [q, al] = pick(TOOLS.dh.groepen), a = rnd(2, Math.min(12, q - 2)), b = rnd(2, Math.min(12, q - 2)), ya = Calc.modpow(al, a, q), yb = Calc.modpow(al, b, q), k = Calc.modpow(yb, a, q);
            return { vraag: `q = **${q}**, α = **${al}**. Jij bent Alice met X_{A} = **${a}**. Bob stuurt Y_{B} = **${yb}**. Bereken Y_{A} en K.`, velden: [{ l: 'Y_{A}', a: ya }, { l: 'K', a: k }],
                stappen: [`Y_{A} = α^{XA} mod q = ${al}^{${a}} mod ${q}`, ...Calc.modStappen(al, a, q), `K = Y_{B}^{XA} mod q = ${yb}^{${a}} mod ${q}`, ...Calc.modStappen(yb, a, q)] };
        } }, { naam: 'Kan Eve dit zien?', maak() {
            const l = ['q', 'α', 'X_{A}', 'X_{B}', 'Y_{A}', 'Y_{B}', 'K'];
            return { vraag: 'Welke waarden kan Eve zien op het net?', multi: l, juist: [0, 1, 4, 5], stappen: ['q en α zijn **publiek** en gelijk voor beiden.', 'Y_{A} en Y_{B} worden **verstuurd**.', 'X_{A}, X_{B} en K gaan **nooit** over het net.'] };
        } }]
    },

    /* ---------------- HASH ---------------- */
    hash: {
        titel: 'Hash, lawine-effect en HMAC', icoon: 'hash', topic: 'sha',
        sim(el) {
            const d = { alg: 'SHA-1', a: 'Betaal 10 euro', b: 'Betaal 90 euro', k: 'sleutel' };
            const teken = () => {
                const h = Calc.HASH[d.alg], x = h.f(Calc.bytes(d.a)), y = h.f(Calc.bytes(d.b)); let n = 0; const vak = [];
                x.forEach((v, i) => { for (let j = 7; j >= 0; j--) { const w = ((v ^ y[i]) >> j) & 1; n += w; vak.push(w ? '<i class="w"></i>' : '<i></i>'); } });
                const m = Calc.hmac(d.alg, Calc.bytes(d.k), Calc.bytes(d.a)), kort = b => { const s = Calc.hexs(b); return s.length > 40 ? s.slice(0, 32) + '…' : s; };
                $('.uit', el).innerHTML = `<div class="tabel-vak"><table><tbody><tr><th>Hash 1</th><td class="mono">${Calc.hexs(x)}</td></tr><tr><th>Hash 2</th><td class="mono">${Calc.hexs(y)}</td></tr></tbody></table></div>
                    <p class="groot-getal"><b>${n}</b> van ${h.uit} bits anders (${Math.round(100 * n / h.uit)}%)</p><div class="lawine" aria-hidden="true">${vak.join('')}</div>${uitleg(n ? 'Eén teken anders → ongeveer de **helft** van de bits anders. Dat is het lawine-effect.' : 'Zelfde tekst geeft **altijd** dezelfde hash.')}
                    <details class="uitklap"><summary><x-i n=lock-keyhole></x-i> Bekijk HMAC met deze tekst</summary><div class="velden">${veldRij('Sleutel K', `<input type="text" data-in="k" value="${esc(d.k)}">`)}</div>
                    <ol class="mono-lijst"><li>K<sup>+</sup> = K + nullen tot ${h.blok * 8} bit: <span class="mono" data-u="kplus"></span></li><li>S<sub>i</sub> = K<sup>+</sup> ⊕ 3636…: <span class="mono" data-u="si"></span></li><li>Binnen = H(S<sub>i</sub> || M): <span class="mono" data-u="binnen"></span></li><li>S<sub>o</sub> = K<sup>+</sup> ⊕ 5C5C…: <span class="mono" data-u="so"></span></li><li><b>HMAC</b> = H(S<sub>o</sub> || binnen): <span class="mono" data-u="uit"></span></li></ol></details>`;
                const vulH = r => $$('[data-u]', el).forEach(s => { s.textContent = kort(r[s.dataset.u]); }); vulH(m);
                $('[data-in="k"]', el).oninput = e => { d.k = e.target.value; vulH(Calc.hmac(d.alg, Calc.bytes(d.k), Calc.bytes(d.a))); };
                $$('[data-alg]', el).forEach(b => { const a = b.dataset.alg === d.alg; b.classList.toggle('aan', a); b.setAttribute('aria-pressed', a); });
            };
            el.innerHTML = `${chipRij('alg', ['SHA-1', 'SHA-512'], d.alg)}<div class="velden">${veldRij('Tekst 1', `<input type="text" data-in="a" value="${d.a}">`)}${veldRij('Tekst 2', `<input type="text" data-in="b" value="${d.b}">`)}</div><div class="uit"></div>`;
            $$('[data-alg]', el).forEach(b => { b.onclick = () => { d.alg = b.dataset.alg; teken(); }; });
            ['a', 'b'].forEach(k => { $(`[data-in="${k}"]`, el).oninput = e => { d[k] = e.target.value; teken(); }; }); teken();
        },
        oef: [{ naam: 'Opvulling', maak() {
            const alg = pick(['SHA-1', 'SHA-512']), h = Calc.HASH[alg], blok = h.blok * 8, L = pick([rnd(1, 3 * blok / 8) * 8, rnd(1, 3 * blok / 8) * 8, blok - h.len * 8, blok, 2 * blok - h.len * 8]), o = Calc.opvul(alg, L);
            return { vraag: `**${alg}**: blok = ${blok} bit, lengteveld = ${o.len} bit. Het bericht is **${L} bits**. Hoeveel opvulbits? Hoeveel blokken?`, velden: [{ l: 'Opvulbits', a: o.pad }, { l: 'Blokken', a: o.blokken }],
                stappen: [`Na opvullen moet er precies ${o.len} bit over zijn voor de lengte. Dus lengte mod ${blok} = **${o.doel}**.`, `${L} mod ${blok} = ${o.rest}`, o.rest < o.doel ? `${o.rest} is kleiner dan ${o.doel}: ${o.doel} - ${o.rest} = **${o.pad}** opvulbits` : `${o.rest} is niet kleiner dan ${o.doel}. Je hebt een extra blok nodig: ${blok} - ${o.rest} + ${o.doel} = **${o.pad}** opvulbits`, 'Er wordt **altijd** opgevuld: eerst een 1, dan nullen.', `(${L} + ${o.pad} + ${o.len}) / ${blok} = **${o.blokken}** blok${o.blokken > 1 ? 'ken' : ''}`] };
        } }, { naam: 'SHA-1 of SHA-512?', maak() {
            const [t, a, b, u] = pick([['Lengte van de hash', '160 bit', '512 bit'], ['Grootte van een blok', '512 bit', '1024 bit'], ['Aantal registers', '5 van 32 bit', '8 van 64 bit'], ['Lengteveld', '64 bit', '128 bit'], ['Aantal stappen', '80 (4 × 20)', '80 rondes'], ['Status vandaag', 'Botsingen gevonden, niet meer gebruiken', 'Veilig']]), w = rnd(0, 1);
            return { vraag: `**${t}** bij **${['SHA-1', 'SHA-512'][w]}**?`, keuze: [...new Set([[a, b][w], [b, a][w], ...shuffle(['256 bit', '1024 bit', '64 bit', '16 rondes']).filter(x => x !== a && x !== b).slice(0, 1)])], juist: 0, stappen: [`SHA-1: **${a}**`, `SHA-512: **${b}**`] };
        } }, { naam: 'HMAC op volgorde', maak: () => ({ vraag: 'Zet de stappen van **HMAC** in de juiste volgorde.', volgorde: ['Vul K aan met nullen → K^{+}', 'S_{i} = K^{+} ⊕ ipad', 'Hash van S_{i} || M', 'S_{o} = K^{+} ⊕ opad', 'Hash van S_{o} || vorige hash'], stappen: ['Eerst **i**nside (ipad), dan **o**utside (opad).', 'HMAC = H( S_{o} || H( S_{i} || M ) )'] }) }]
    },

    /* ---------------- IPSEC-PAKKET ---------------- */
    pakket: {
        titel: 'AH en ESP pakket bouwen', icoon: 'package', topic: 'esp',
        data: {
            'AH transport': { v: [['IP', 2, 'ip'], ['AH', 1.4, 'ah'], ['TCP', 1.6, 'p'], ['Data', 3, 'p']], enc: [], au: [0, 1, 2, 3], u: 'De originele IP-header blijft vooraan. AH komt er net achter. De mutable velden (TTL, ToS...) tellen als 0.' },
            'AH tunnel': { v: [['Nieuwe IP', 2, 'nip'], ['AH', 1.4, 'ah'], ['IP', 2, 'ip'], ['TCP', 1.6, 'p'], ['Data', 3, 'p']], enc: [], au: [0, 1, 2, 3, 4], u: 'Heel het oude pakket zit binnenin. AH dekt alles, ook de nieuwe IP-header (behalve mutable velden).' },
            'ESP transport': { v: [['IP', 2, 'ip'], ['ESP header', 1.5, 'esp'], ['TCP', 1.5, 'enc'], ['Data', 2.4, 'enc'], ['ESP trailer', 1.5, 'enc'], ['ESP auth', 1.4, 'au']], enc: [2, 3, 4], au: [1, 2, 3, 4], u: 'De ESP-header blijft leesbaar: SPI en nummer. De IP-header is **niet** beschermd.' },
            'ESP tunnel': { v: [['Nieuwe IP', 2, 'nip'], ['ESP header', 1.5, 'esp'], ['IP', 1.4, 'enc'], ['TCP', 1.4, 'enc'], ['Data', 2, 'enc'], ['ESP trailer', 1.5, 'enc'], ['ESP auth', 1.4, 'au']], enc: [2, 3, 4, 5], au: [1, 2, 3, 4, 5], u: 'Ook de originele IP-header is vercijferd. Eve ziet enkel de gateways.' }
        },
        sim(el) {
            const d = { p: 'ESP', m: 'tunnel' };
            const teken = () => {
                const x = this.data[`${d.p} ${d.m}`], dek = []; if (x.enc.length) dek.push(['<x-i n=lock></x-i> vercijferd', x.enc[0], x.enc[x.enc.length - 1] + 1, 'encb']); dek.push(['<x-i n=badge-check></x-i> geauthenticeerd', x.au[0], x.au[x.au.length - 1] + 1, 'auth']);
                el.innerHTML = `${chipRij('p', ['AH', 'ESP'], d.p)}${chipRij('m', [['transport', 'Transport (host ↔ host)'], ['tunnel', 'Tunnel (met gateway)']], d.m)}<p class="klein">Voor IPsec</p>${pakketRij([['IP', 2, 'ip'], ['TCP', 1.6, 'p'], ['Data', 3, 'p']])}<p class="klein">Met ${d.p} in ${d.m} mode</p>${pakketRij(x.v, dek)}${uitleg(x.u)}`;
                $$('[data-p]', el).forEach(b => { b.onclick = () => { d.p = b.dataset.p; teken(); }; }); $$('[data-m]', el).forEach(b => { b.onclick = () => { d.m = b.dataset.m; teken(); }; });
            }; teken();
        },
        oef: [{ naam: 'Bouw het pakket', maak() {
            const k = pick(Object.keys(TOOLS.pakket.data)), x = TOOLS.pakket.data[k];
            return { vraag: `Bouw een pakket met **${k} mode**. Van links naar rechts.`, volgorde: x.v.map(v => v[0]), stappen: [x.v.map(v => v[0]).join(' → '), x.u] };
        } }, { naam: 'Wat is beschermd?', maak() {
            const k = pick(Object.keys(TOOLS.pakket.data)), x = TOOLS.pakket.data[k], e = x.enc.length > 0 && Math.random() < .5, j = e ? x.enc : x.au;
            return { vraag: `**${k} mode**. Welke delen zijn **${e ? 'vercijferd <x-i n=lock></x-i>' : 'geauthenticeerd <x-i n=badge-check></x-i>'}**?`, extra: pakketRij(x.v.map(([t, b]) => [t, b, 'p'])), multi: x.v.map(v => v[0]), juist: j, stappen: [`Antwoord: **${j.map(i => x.v[i][0]).join(', ')}**`, x.u] };
        } }, { naam: 'Welk protocol, welke mode?', maak() {
            const V = [['2 laptops in hetzelfde LAN willen hun data geheim houden.', 'ESP transport', 'Geheim → ESP. 2 hosts → transport.'], ['2 bedrijfssites met elk een firewall. Alles moet geheim over internet.', 'ESP tunnel', 'Geheim → ESP. Gateways → tunnel.'], ['2 servers. Data mag leesbaar zijn, maar de hele IP-header moet gecontroleerd worden.', 'AH transport', 'Header controleren → AH. 2 hosts → transport.'], ['2 routers controleren of alles echt is. Geheim hoeft niet, buitenste header moet ook gecontroleerd.', 'AH tunnel', 'Buitenste header → AH. Gateways → tunnel.'], ['Een thuiswerker verbindt met de VPN-gateway van het bedrijf. Alles geheim.', 'ESP tunnel', 'Minstens 1 gateway → tunnel. Geheim → ESP.'], ['Eve mag de private IP-adressen binnen het bedrijf niet zien.', 'ESP tunnel', 'De originele IP-header moet vercijferd zijn.']], v = pick(V), l = Object.keys(TOOLS.pakket.data);
            return { vraag: v[0], keuze: l, vast: true, juist: l.indexOf(v[1]), stappen: [v[2], `Antwoord: **${v[1]}**`] };
        } }]
    },

    /* ---------------- ANTI-REPLAY ---------------- */
    replay: {
        titel: 'Anti-replay venster', icoon: 'history', topic: 'ah',
        sim(el) {
            const W = 8; let N, gezien, log;
            const reset = () => { N = 12; gezien = new Set([6, 7, 9, 10, 12]); log = 'Venster met W = 8 (in het echt 64). Klik op een nummer om een pakket te sturen.'; };
            const teken = () => {
                const a = Math.max(1, N - W - 3); let cel = '';
                for (let i = a; i <= N + 6; i++) { const w = i > N - W && i <= N; cel += `<button type="button" class="cel ${w ? 'in' : i <= N - W ? 'links' : 'rechts'} ${gezien.has(i) ? 'gezien' : ''}" data-s="${i}" aria-label="pakket ${i}">${i}${gezien.has(i) ? '<small><x-i n=check></x-i></small>' : ''}</button>`; }
                el.innerHTML = `<label class="vink"><input type="checkbox" ${el._fout ? 'checked' : ''}> Volgend pakket heeft een foute HMAC</label><div class="venster">${cel}</div><div class="resultaat"><span>N = <b>${N}</b></span><span>Venster = <b>[${N - W + 1}, ${N}]</b></span></div><div class="melding" aria-live="polite">${fmt(log)}</div><button type="button" class="knop licht" data-r>Opnieuw</button>`;
                $('input', el).onchange = e => { el._fout = e.target.checked; };
                $('[data-r]', el).onclick = () => { reset(); teken(); };
                $$('[data-s]', el).forEach(b => { b.onclick = () => {
                    const s = +b.dataset.s, r = Calc.replay(N, W, gezien, s);
                    if (r === 'links') log = `<x-i n=nee></x-i> **${s}** ligt links van het venster → **drop**.`;
                    else if (r === 'dubbel') log = `<x-i n=nee></x-i> **${s}** was al gezien → **replay! drop**.`;
                    else if (el._fout) log = `<x-i n=nee></x-i> **${s}** heeft een foute HMAC → **drop**. Het venster blijft staan. Zo kan Eve het niet opschuiven.`;
                    else if (r === 'schuif') { N = s; gezien.add(s); log = `<x-i n=arrow-right></x-i> **${s}** ligt rechts → HMAC juist → **aanvaard** en venster **schuift op** tot N = ${s}.`; }
                    else { gezien.add(s); log = `<x-i n=ja></x-i> **${s}** ligt binnen en is nieuw → HMAC juist → **aanvaard** en gemarkeerd.`; }
                    teken();
                }; });
            }; reset(); teken();
        },
        oef: [{ naam: 'Aanvaarden of droppen?', maak() {
            const W = pick([64, 64, 32]), N = rnd(100, 400), t = rnd(0, 3), s = [N + rnd(1, 30), rnd(N - W + 1, N - 1), rnd(N - W + 1, N - 1), N - W - rnd(0, 6)][t], al = t === 2;
            const k = ['Aanvaard, venster schuift op', 'Aanvaard en markeer', 'Drop: al gezien (replay)', 'Drop: links van het venster'];
            return { vraag: `W = **${W}**, N = **${N}**. Pakket **${s}** komt binnen met juiste HMAC. Het is ${al ? '**al eerder**' : '**nog nooit**'} ontvangen. Wat nu?`, keuze: k, vast: true, juist: t, stappen: [`Venster = [N - W + 1, N] = [${N} - ${W} + 1, ${N}] = **[${N - W + 1}, ${N}]**`, `${s} ligt ${t === 0 ? '**rechts** (groter dan N)' : t === 3 ? '**links** (kleiner dan ' + (N - W + 1) + ')' : '**in** het venster'}.`, `Dus: **${k[t]}**${t === 0 ? `. Nieuwe N = ${s}` : ''}`] };
        } }, { naam: 'Bereken het venster', maak() {
            const W = pick([64, 32, 128]), N = rnd(150, 900);
            return { vraag: `N = **${N}** en W = **${W}**. Wat is het kleinste en het grootste geldige nummer in het venster?`, velden: [{ l: 'Kleinste', a: N - W + 1 }, { l: 'Grootste', a: N }], stappen: [`Kleinste = N - W + 1 = ${N} - ${W} + 1 = **${N - W + 1}**`, `Grootste = N = **${N}**`] };
        } }]
    }
};
