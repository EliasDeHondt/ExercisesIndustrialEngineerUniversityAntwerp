/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Oefenblok: toont een vraag, controleert het antwoord en toont de stappen.
   Een vraag heeft: vraag, extra (html), stappen[] en 1 van deze vormen:
   velden [{l, a, ph, check}] | keuze [] + juist | multi [] + juist [] | volgorde [] */
const normaal = s => String(s).trim().toLowerCase().replace(/\s+/g, '').replace(/^0x/, '').replace(',', '.');
/* 42,5 en 42.5 zijn goed. 2.800 en 2800 ook. */
const gelijkGetal = (a, b) => {
    const t = normaal(a);
    if (/^\d{1,3}(\.\d{3})+$/.test(t) && +t.replace(/\./g, '') === b) return true;
    return /^-?\d+(\.\d+)?/.test(t) && Math.abs(parseFloat(t) - b) < 0.051;
};

function oefenBlok(el, toolId, soorten) {
    let soort = 0, v = null, klaar = false, gekozen = [];
    const stand = () => Opslag.data.oef[toolId] || (Opslag.data.oef[toolId] = { goed: 0, totaal: 0 });

    const teken = () => {
        const s = stand();
        el.innerHTML = `
            <div class="oef-kop">
                <span class="oef-titel"><x-i n=pencil></x-i> Oefening</span>
                <span class="oef-stand" title="Goed / gemaakt">${s.goed} / ${s.totaal} goed</span>
            </div>
            ${soorten.length > 1 ? `<div class="chips" role="group" aria-label="Soort oefening">${soorten.map((x, i) => `<button type="button" class="chip ${i === soort ? 'aan' : ''}" data-soort="${i}" aria-pressed="${i === soort}">${fmt(x.naam)}</button>`).join('')}</div>` : ''}
            <div class="oef-vraag">${fmt(v.vraag)}</div>
            ${v.extra || ''}
            <div class="oef-antwoord">${invoer()}</div>
            <div class="oef-knoppen">
                ${v.keuze ? '' : '<button type="button" class="knop" data-doe="check">Controleer</button>'}
                <button type="button" class="knop licht" data-doe="stappen">Toon stappen</button>
                <button type="button" class="knop licht" data-doe="nieuw">Nieuwe oefening →</button>
            </div>
            <div class="oef-uit" aria-live="polite"></div>`;
        $$('[data-soort]', el).forEach(b => { b.onclick = () => { soort = +b.dataset.soort; nieuw(); }; });
        $('[data-doe="nieuw"]', el).onclick = nieuw;
        $('[data-doe="stappen"]', el).onclick = () => { if (!klaar) { klaar = true; stappen(null); toonJuist(); } };
        const c = $('[data-doe="check"]', el); if (c) c.onclick = check;
        $$('input', el).forEach(i => { i.onkeydown = e => { if (e.key === 'Enter') check(); }; });
        $$('[data-keuze]', el).forEach(b => { b.onclick = () => { if (!klaar) { gekozen = [+b.dataset.keuze]; check(); } }; });
        $$('[data-multi]', el).forEach(b => { b.onclick = () => {
            if (klaar) return; const i = +b.dataset.multi;
            gekozen = gekozen.includes(i) ? gekozen.filter(x => x !== i) : [...gekozen, i];
            b.classList.toggle('aan', gekozen.includes(i)); b.setAttribute('aria-pressed', gekozen.includes(i));
        }; });
        if (v.volgorde) tekenVolgorde();
    };

    const invoer = () => {
        if (v.velden) return `<div class="velden">${v.velden.map((f, i) => `<label class="veld"><span>${fmt(f.l)}</span><input type="text" data-veld="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(f.ph || '')}"></label>`).join('')}</div>`;
        if (v.keuze) { v._orde = v.vast ? v.keuze.map((_, i) => i) : shuffle(v.keuze.map((_, i) => i)); return `<div class="keuzes">${v._orde.map(i => `<button type="button" class="keuze" data-keuze="${i}">${fmt(v.keuze[i])}</button>`).join('')}</div>`; }
        if (v.multi) return `<div class="chips groot">${v.multi.map((x, i) => `<button type="button" class="chip" data-multi="${i}" aria-pressed="false">${fmt(x)}</button>`).join('')}</div>`;
        return '<div class="volg"></div>';
    };

    const tekenVolgorde = () => {
        if (!v._pool) v._pool = shuffle(v.volgorde.concat(v.afleiders || []).map((t, i) => ({ t, i })));
        const vak = $('.volg', el);
        vak.innerHTML = `<p class="klein">Klik in de juiste volgorde. Klik op een gekozen stap om hem terug te zetten.</p>
            <ol class="volg-uit">${gekozen.map((i, n) => `<li><button type="button" class="chip aan" data-terug="${n}">${fmt(v._pool.find(x => x.i === i).t)}</button></li>`).join('') || '<li class="leeg">Nog niets gekozen</li>'}</ol>
            <div class="chips groot">${v._pool.filter(x => !gekozen.includes(x.i)).map(x => `<button type="button" class="chip" data-pak="${x.i}">${fmt(x.t)}</button>`).join('')}</div>`;
        $$('[data-pak]', vak).forEach(b => { b.onclick = () => { if (!klaar) { gekozen.push(+b.dataset.pak); tekenVolgorde(); } }; });
        $$('[data-terug]', vak).forEach(b => { b.onclick = () => { if (!klaar) { gekozen.splice(+b.dataset.terug, 1); tekenVolgorde(); } }; });
    };

    const toonJuist = () => {
        if (v.velden) $$('[data-veld]', el).forEach((inp, i) => { const f = v.velden[i]; if (!inp.classList.contains('goed')) { inp.classList.add('fout'); inp.insertAdjacentHTML('afterend', `<span class="juist">${esc(f.a)}</span>`); } inp.readOnly = true; });
        if (v.keuze) $$('[data-keuze]', el).forEach(b => { const i = +b.dataset.keuze; b.classList.toggle('goed', i === v.juist); b.classList.toggle('fout', gekozen.includes(i) && i !== v.juist); b.disabled = true; });
        if (v.multi) $$('[data-multi]', el).forEach(b => { const i = +b.dataset.multi; b.classList.toggle('goed', v.juist.includes(i)); b.classList.toggle('fout', gekozen.includes(i) && !v.juist.includes(i)); });
        if (v.volgorde) $('.volg', el).insertAdjacentHTML('beforeend', `<div class="melding"><b>Juiste volgorde</b><ol>${v.volgorde.map(t => `<li>${fmt(t)}</li>`).join('')}</ol></div>`);
    };

    const stappen = goed => {
        const kop = goed === null ? '' : goed ? `<div class="melding goed"><b><x-i n=check></x-i> ${pick(['Juist!', 'Goed zo!', 'Klopt!', 'Perfect!'])}</b></div>` : '<div class="melding fout"><b><x-i n=x></x-i> Nog niet juist.</b> Kijk naar de stappen.</div>';
        $('.oef-uit', el).innerHTML = kop + `<div class="stappen"><b>Stap voor stap</b><ol>${v.stappen.map(s => `<li>${fmt(s)}</li>`).join('')}</ol></div>`;
    };

    const check = () => {
        if (klaar) return;
        let goed = false;
        if (v.velden) {
            const inp = $$('[data-veld]', el);
            if (inp.every(i => !i.value.trim())) { $('.oef-uit', el).innerHTML = '<div class="melding">Vul eerst iets in. Weet je het niet? Klik op <b>Toon stappen</b>.</div>'; return; }
            goed = inp.map((x, i) => { const f = v.velden[i]; const ok = f.check ? f.check(x.value) : typeof f.a === 'number' ? gelijkGetal(x.value, f.a) : normaal(x.value) === normaal(f.a); x.classList.toggle('goed', ok); return ok; }).every(Boolean);
        }
        if (v.keuze) goed = gekozen[0] === v.juist;
        if (v.multi) { if (!gekozen.length && v.juist.length) { $('.oef-uit', el).innerHTML = '<div class="melding">Kies eerst minstens 1 antwoord.</div>'; return; } goed = gekozen.length === v.juist.length && gekozen.every(i => v.juist.includes(i)); }
        if (v.volgorde) {
            if (gekozen.length < v.volgorde.length) { $('.oef-uit', el).innerHTML = '<div class="melding">Nog niet alle stappen gekozen.</div>'; return; }
            const t = gekozen.map(i => v._pool.find(x => x.i === i).t); goed = t.length === v.volgorde.length && t.every((x, i) => x === v.volgorde[i]);
        }
        klaar = true; const s = stand(); s.totaal++; if (goed) s.goed++; Opslag.bewaar();
        $('.oef-stand', el).textContent = `${s.goed} / ${s.totaal} goed`;
        stappen(goed);
        if (!goed || v.keuze || v.multi) toonJuist();
        const nw = $('[data-doe="nieuw"]', el); nw.classList.remove('licht'); nw.focus({ preventScroll: true });
    };

    const nieuw = () => { v = soorten[soort].maak(); klaar = false; gekozen = []; teken(); };
    nieuw();
}
