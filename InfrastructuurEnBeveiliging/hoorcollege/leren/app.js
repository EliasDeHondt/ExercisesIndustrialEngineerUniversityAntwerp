/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

const D = Opslag.laad();
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const main = $('#inhoud');
let klok = null, speelDoor = false;

const kaartId = (() => { const n = {}; return KAARTEN.map(k => { n[k[0]] = (n[k[0]] || 0) + 1; return `${k[0]}:${n[k[0]]}`; }); })();
const doos = i => D.kaart[kaartId[i]] || 0;
const dagTopics = d => TOPICS.filter(t => t.dag === d);
const lk = (href, tekst, k = 'knop') => `<a class="${k}" href="${href}">${tekst}</a>`;
const badge = t => `<span class="badge ${DELEN[t.deel].kleur}">Deel ${t.deel} · ${DELEN[t.deel].naam}</span>`;
const balk = (a, b) => `<div class="balk" role="progressbar" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${b ? 100 * a / b : 0}%"></i></div>`;

/* ---------- Blokken van een onderwerp ---------- */
const BLOK = {
    tabel: b => `<section class="kaart"><h3 data-lees>${fmt(b.titel)}</h3><div class="tabel-vak"><table><thead><tr>${b.kop.map(k => `<th scope="col">${fmt(k)}</th>`).join('')}</tr></thead><tbody>${b.rijen.map(r => `<tr data-lees>${r.map((c, i) => i ? `<td>${fmt(c)}</td>` : `<th scope="row">${fmt(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>`,
    flow: b => `<section class="kaart"><h3 data-lees>${fmt(b.titel)}</h3><div class="flow" data-lees>${b.stappen.map(s => `<div class="flow-stap"><b>${fmt(s[0])}</b><span>${fmt(s[1])}</span></div>`).join(`<span class="flow-pijl" aria-hidden="true">${b.plus ? '+' : ico('arrow-right')}</span>`)}</div></section>`,
    pakket: b => `<section class="kaart"><h3 data-lees>${fmt(b.titel)}</h3>${b.rijen.map(r => `<p class="pk-naam">${fmt(r.naam)}</p>${pakketRij(r.velden, r.dek)}`).join('')}</section>`,
    tijdlijn: b => { const n = b.stukken.length, [a, z] = b.valid; return `<section class="kaart"><h3 data-lees>${fmt(b.titel)}</h3><div class="tijd">${b.stukken.map(s => `<div class="tijd-stuk ${s[2]}" data-lees><b>${fmt(s[0])}</b><span>${fmt(s[1])}</span></div>`).join('')}</div><div class="pk-dek auth" style="margin-left:${100 * a / n}%;width:${100 * (z - a) / n}%"><span>Valid (geldig)</span></div></section>`; },
    seq: b => `<section class="kaart" data-seq="${b.id}"></section>`,
    tool: b => `<section class="kaart tool" data-tool="${b.id}"></section>`
};

function seqBlok(el, s) {
    let n = 1; const A = s.actoren.length, x = i => 100 * (i + .5) / A;
    const teken = () => {
        el.innerHTML = `<h3 data-lees>${fmt(s.titel)}</h3>
            <div class="sq"><div class="sq-kop" style="grid-template-columns:repeat(${A},1fr)">${s.actoren.map(a => `<b>${fmt(a)}</b>`).join('')}</div>
            <div class="sq-body">${s.actoren.map((_, i) => `<i class="sq-lijn" style="left:${x(i)}%"></i>`).join('')}
            ${s.stappen.slice(0, n).map(([a, b, l, , k], i) => { const zelf = a === b, w = zelf ? Math.min(70, 100 / A) : Math.abs(x(b) - x(a)), li = zelf ? x(a) - w / 2 : Math.min(x(a), x(b)); return `<div class="sq-stap ${k} ${i === n - 1 ? 'nu' : ''}"><div class="${zelf ? 'sq-zelf' : 'sq-pijl ' + (b > a ? 'r' : 'l')}" style="margin-left:${li}%;width:${w}%"><span><em>${i + 1}</em>${fmt(l)}</span></div></div>`; }).join('')}</div></div>
            <div class="melding" aria-live="polite" data-lees><b>Stap ${n}.</b> ${fmt(s.stappen[n - 1][3])}</div>
            <div class="oef-knoppen"><button type="button" class="knop licht" data-g="-1" ${n > 1 ? '' : 'disabled'}>← Vorige</button><button type="button" class="knop" data-g="1" ${n < s.stappen.length ? '' : 'disabled'}>Volgende →</button><button type="button" class="knop licht" data-g="99">Toon alles</button></div>
            <div class="legende"><span><i class="lg c"></i>leesbaar</span><span><i class="lg e"></i>vercijferd of getekend</span>${s.stappen.some(z => z[4] === 'x') ? '<span><i class="lg x"></i>aanval of probleem</span>' : ''}</div>`;
        $$('[data-g]', el).forEach(b => { b.onclick = () => { const g = b.dataset.g; n = Math.max(1, Math.min(s.stappen.length, n + +g)); teken(); const f = $(`[data-g="${g}"]`, el); (f.disabled ? $('[data-g]:not(:disabled)', el) : f).focus({ preventScroll: true }); }; });
    };
    teken();
}

function toolBlok(el, id, start = 'sim') {
    const t = TOOLS[id]; let m = t.sim ? start : 'oef';
    const teken = () => {
        el.innerHTML = `<h3>${ico(t.icoon)} ${fmt(t.titel)}</h3>${t.sim && t.oef ? `<div class="tabs" role="group" aria-label="Kies"><button type="button" class="${m === 'sim' ? 'aan' : ''}" aria-pressed="${m === 'sim'}" data-m="sim"><x-i n=eye></x-i> Bekijk</button><button type="button" class="${m === 'oef' ? 'aan' : ''}" aria-pressed="${m === 'oef'}" data-m="oef"><x-i n=pencil></x-i> Oefen</button></div>` : ''}<div class="tool-vak"></div>`;
        $$('[data-m]', el).forEach(b => { b.onclick = () => { m = b.dataset.m; teken(); }; });
        const v = $('.tool-vak', el); if (m === 'sim') t.sim(v); else oefenBlok(v, id, t.oef);
    }; teken();
}
const vulBlokken = () => { $$('[data-seq]').forEach(e => seqBlok(e, SEQS[e.dataset.seq])); $$('[data-tool]').forEach(e => toolBlok(e, e.dataset.tool)); };

/* ---------- Video ---------- */
const min = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const videoHtml = id => { const v = VIDEOS[id]; return `<div class="video"><video controls preload="metadata" playsinline src="videos/${v.bestand}"></video>
    <div class="chips" role="group" aria-label="Snelheid"><span class="klein">Snelheid</span>${[0.8, 1, 1.25, 1.5].map(x => `<button type="button" class="chip" data-snel="${x}">${String(x).replace('.', ',')}×</button>`).join('')}</div>
    <details class="uitklap"><summary>Spring naar een stuk</summary><div class="chips">${v.hoofd.map(([t, n]) => `<button type="button" class="chip" data-spring="${t}">${min(t)} · ${fmt(n)}</button>`).join('')}</div></details></div>`; };
function videoAan(el, klaar) {
    const v = $('video', el), zet = x => { v.defaultPlaybackRate = v.playbackRate = x; $$('[data-snel]', el).forEach(b => { const a = +b.dataset.snel === x; b.classList.toggle('aan', a); b.setAttribute('aria-pressed', a); }); };
    zet(D.inst.video || 1);
    $$('[data-snel]', el).forEach(b => { b.onclick = () => { D.inst.video = +b.dataset.snel; Opslag.bewaar(); zet(D.inst.video); }; });
    $$('[data-spring]', el).forEach(b => { b.onclick = () => { v.currentTime = +b.dataset.spring; v.play(); v.scrollIntoView({ block: 'center', behavior: 'smooth' }); }; });
    v.addEventListener('play', () => { if (Lezer.bezig) Lezer.stop(); });
    if (klaar) v.addEventListener('ended', klaar);
    return v;
}

/* ---------- Pagina's ---------- */
const PAGINA = {
    home() {
        const klaar = TOPICS.filter(t => D.klaar[t.id]).length, kn = KAARTEN.filter((_, i) => doos(i) >= 2).length, volg = TOPICS.find(t => !D.klaar[t.id]);
        const EXTRA = { 1: [['q1', '#/quiz/1', 'Quiz van dag 1', 'circle-question-mark']], 2: [['k1', '#/kaarten/1', 'Herhaal de kaarten van dag 1', 'gallery-vertical-end'], ['q2', '#/quiz/2', 'Quiz van dag 2', 'circle-question-mark']], 3: [['k2', '#/kaarten/2', 'Herhaal de kaarten van dag 2', 'gallery-vertical-end'], ['q3', '#/quiz/3', 'Quiz van dag 3', 'circle-question-mark']], 4: [['k3', '#/kaarten/3', 'Herhaal de kaarten van dag 3', 'gallery-vertical-end'], ['q4', '#/quiz/4', 'Quiz van dag 4', 'circle-question-mark'], ['ex', '#/examen', 'Maak een proefexamen op papier', 'file-pen-line'], ['bl', '#/blad', 'Lees het overzichtsblad', 'newspaper']] };
        const NAAM = { 1: 'Encryptie', 2: 'Hash en IPsec', 3: 'IPv6 en start MPLS', 4: 'MPLS, QoS en proefexamen' };
        const nu = [1, 2, 3, 4].find(d => dagTopics(d).some(t => !D.klaar[t.id])) || 4;
        main.innerHTML = `<h1 data-lees>Klaar voor je examen in 4 dagen</h1>
            <section class="kaart held"><div id="aftel"></div>
                <div class="velden">${veldRij('Datum van je examen', `<input type="date" id="datum" value="${esc(D.datum)}">`)}${veldRij('Uur', `<input type="time" id="tijd" value="${esc(D.tijd)}">`)}</div>
                <p><x-i n=map-pin></x-i> <a href="https://www.google.com/maps/search/?api=1&query=Groenenborgerlaan+171+2020+Antwerpen" target="_blank" rel="noopener">Groenenborgerlaan 171, 2020 Antwerpen</a></p>
                ${volg ? lk('#/t/' + volg.id, `<x-i n=play></x-i><span>Ga verder: ${fmt(volg.titel)}</span>`, 'knop groot') : lk('#/examen', '<x-i n=party-popper></x-i> Alles gezien! Maak een proefexamen', 'knop groot')}</section>
            <div class="drie"><div class="cijfer"><b>${klaar} / ${TOPICS.length}</b><span>onderwerpen gekend</span>${balk(klaar, TOPICS.length)}</div><div class="cijfer"><b>${kn} / ${KAARTEN.length}</b><span>kaarten gekend</span>${balk(kn, KAARTEN.length)}</div><div class="cijfer"><b>${Object.values(D.oef).reduce((a, x) => a + x.goed, 0)}</b><span>oefeningen juist</span></div></div>
            <h2 data-lees>Zo leer je een onderwerp</h2>
            <div class="flow" data-lees><div class="flow-stap"><b>1. <x-i n=clapperboard></x-i> Kijk</b><span>naar de video</span></div><span class="flow-pijl">${ico('arrow-right')}</span><div class="flow-stap"><b>2. <x-i n=eye></x-i> Lees</b><span>schema's, met Voorlezen</span></div><span class="flow-pijl">${ico('arrow-right')}</span><div class="flow-stap"><b>3. <x-i n=pen-line></x-i> Teken</b><span>het schema uit je hoofd</span></div><span class="flow-pijl">${ico('arrow-right')}</span><div class="flow-stap"><b>4. <x-i n=pencil></x-i> Oefen</b><span>oefening en kaarten</span></div></div>
            <p class="klein" data-lees>Tip: 25 minuten leren, dan 5 minuten pauze. <x-i n=star></x-i> = de belangrijkste onderwerpen (mijn inschatting). Doe die eerst.</p>
            <h2 data-lees>Jouw plan</h2>
            <div class="plan">${[1, 2, 3, 4].map(d => { const T = dagTopics(d), a = T.filter(t => D.klaar[t.id]).length + EXTRA[d].filter(x => D.taken[x[0]]).length, tot = T.length + EXTRA[d].length; return `<details class="kaart dag" ${d === nu ? 'open' : ''}><summary><b>Dag ${d}</b> <span>${NAAM[d]}</span><em>${a} / ${tot}</em></summary>${balk(a, tot)}<ul>${T.map(t => `<li><label class="vink"><input type="checkbox" data-klaar="${t.id}" ${D.klaar[t.id] ? 'checked' : ''} aria-label="${esc(t.titel)} gekend"></label><a href="#/t/${t.id}">${ico(t.icoon)} ${fmt(t.titel)}</a>${t.ster ? '<span title="Belangrijk"><x-i n=star></x-i></span>' : ''}${t.licht ? '<span class="tag">kort</span>' : ''}</li>`).join('')}${EXTRA[d].map(x => `<li><label class="vink"><input type="checkbox" data-taak="${x[0]}" ${D.taken[x[0]] ? 'checked' : ''} aria-label="${esc(x[2])} klaar"></label><a href="${x[1]}">${ico(x[3])} ${x[2]}</a></li>`).join('')}</ul></details>`; }).join('')}</div>
            <h2 data-lees>Zo werkt het examen</h2>
            <section class="kaart"><ul class="lijst groot">${['<x-i n=pen-line></x-i> **Schriftelijk**, maximaal **3 uur**.', '<x-i n=list-ordered></x-i> **5 grote open vragen** over alle delen. Deel 1 (security) is het grootste deel.', '<x-i n=chart-line></x-i> Schrijf **zoveel mogelijk** op. Teken schema\'s erbij.', '<x-i n=mic></x-i> Daarna ± **10 minuten mondeling** over **1 vraag die jij kiest**. Steek je hand op als je klaar bent.', '<x-i n=circle-question-mark></x-i> Mis je iets? Dan krijg je bijvragen.', '<x-i n=target></x-i> Je moet **50%** halen op hoorcollege én op praktijk.', '<x-i n=accessibility></x-i> Heb je **bijzondere faciliteiten** voor dyslexie? Check vandaag of je extra tijd geregeld is.'].map(x => `<li data-lees>${fmt(x)}</li>`).join('')}</ul><p class="klein">Bron: slides Deel 1 (p. 8-9) en Deel 4 (p. 39).</p></section>
            <p class="klein">Je vooruitgang blijft bewaard in deze browser. <button type="button" class="tekst-knop" id="wis">Alles wissen</button></p>`;
        const tel = () => {
            const e = $('#aftel'); if (!e) return; if (!D.datum) { e.innerHTML = '<p class="groot-getal">Vul je datum in. Dan tel ik af.</p>'; return; }
            const ms = new Date(`${D.datum}T${D.tijd || '13:30'}`) - Date.now(), u = Math.floor(ms / 36e5);
            e.innerHTML = ms > 0 ? `<p class="groot-getal">Nog <b>${Math.floor(u / 24)}</b> ${Math.floor(u / 24) === 1 ? 'dag' : 'dagen'} en <b>${u % 24}</b> uur</p>` : '<p class="groot-getal">Je examen is geweest. Hopelijk ging het goed! <x-i n=party-popper></x-i></p>';
        }; tel(); klok = setInterval(tel, 60000);
        $('#datum').onchange = e => { D.datum = e.target.value; Opslag.bewaar(); tel(); }; $('#tijd').onchange = e => { D.tijd = e.target.value; Opslag.bewaar(); tel(); };
        const zet = (o, k, v) => { if (v) o[k] = 1; else delete o[k]; Opslag.bewaar(); const y = window.scrollY, open = $$('.dag').map(x => x.open); this.home(); $$('.dag').forEach((x, i) => { x.open = open[i]; }); menu(); window.scrollTo(0, y); };
        $$('[data-klaar]').forEach(c => { c.onchange = () => { clearInterval(klok); zet(D.klaar, c.dataset.klaar, c.checked); }; });
        $$('[data-taak]').forEach(c => { c.onchange = () => { clearInterval(klok); zet(D.taken, c.dataset.taak, c.checked); }; });
        $('#wis').onclick = () => { if (confirm('Al je vooruitgang wissen? Dit kan je niet terugdraaien.')) { try { localStorage.removeItem(Opslag.sleutel); } catch (e) { /* niets */ } location.reload(); } };
        return 'Start';
    },

    t(id) {
        const t = TOPIC[id]; if (!t) return this.home();
        const i = TOPICS.indexOf(t), v = TOPICS[i - 1], n = TOPICS[i + 1], ex = EXAMEN.filter(e => e.topics.includes(id));
        main.innerHTML = `<div class="top-kop"><span class="top-ico" aria-hidden="true">${ico(t.icoon)}</span><div><h1 data-lees>${fmt(t.titel)}</h1>${badge(t)} <span class="badge">Dag ${t.dag}</span> ${t.ster ? '<span class="badge ster"><x-i n=star></x-i> Belangrijk</span>' : ''}${t.licht ? '<span class="badge">Kort leren</span>' : ''}</div></div>
            <section class="kern" data-lees>${fmt(t.kern)}</section>
            ${VIDEOS[id] ? `<section class="kaart"><h3><x-i n=clapperboard></x-i> Video (${min(VIDEOS[id].duur)})</h3>${videoHtml(id)}</section>` : ''}
            ${t.blokken.map(b => BLOK[b.type](b)).join('')}
            <section class="kaart"><h3 data-lees>Dit moet je weten</h3><ul class="punten">${t.punten.map(p => `<li data-lees>${fmt(p)}</li>`).join('')}</ul></section>
            ${t.ezel ? `<section class="kaart ezel"><h3><x-i n=lightbulb></x-i> Ezelsbruggetje</h3><p data-lees>${fmt(t.ezel)}</p></section>` : ''}
            ${(t.fouten || []).length ? `<section class="kaart fout-vak"><h3><x-i n=triangle-alert></x-i> Let op</h3>${t.fouten.map(f => `<p data-lees>${fmt(f)}</p>`).join('')}</section>` : ''}
            <section class="kaart"><h3><x-i n=list-checks></x-i> Test jezelf</h3><p data-lees>Teken eerst het schema uit je hoofd op papier. Doe dan dit:</p><div class="oef-knoppen">${lk('#/kaarten/' + id, `<x-i n=gallery-vertical-end></x-i> Kaarten (${KAARTEN.filter(k => k[0] === id).length})`, 'knop licht')}${lk('#/quiz/' + id, `<x-i n=circle-question-mark></x-i> Quiz (${QUIZ.filter(k => k[0] === id).length})`, 'knop licht')}${ex.map(e => lk('#/vraag/' + e.id, `<x-i n=file-pen-line></x-i> Examenvraag${ex.length > 1 ? ': ' + (TOPIC[e.id] ? TOPIC[e.id].titel : DELEN[e.deel].naam) : ''}`, 'knop licht')).join('')}</div></section>
            <section class="kaart"><h3><x-i n=presentation></x-i> Slides van de les</h3><div class="slides">${t.slides.map(([d, p]) => { const f = `d${d}-${String(p).padStart(3, '0')}.webp`; return `<button type="button" data-slide="${d}-${p}"><img loading="lazy" width="1000" height="563" src="assets/slides/${f}" alt="Slide ${p} van Deel ${d}"><span>Deel ${d}, slide ${p}</span></button>`; }).join('')}</div>${t.cursus ? `<p><x-i n=book-open></x-i> <a href="../Cursus.pdf#page=${parseInt(t.cursus, 10)}" target="_blank" rel="noopener">Cursus p. ${t.cursus}</a></p>` : ''}</section>
            <div class="voet"><button type="button" class="knop groot ${D.klaar[id] ? 'groen' : ''}" id="ken">${D.klaar[id] ? '<x-i n=check></x-i> Ik ken dit' : 'Ik ken dit nu'}</button><div class="oef-knoppen">${v ? lk('#/t/' + v.id, `← ${fmt(v.titel)}`, 'knop licht') : ''}${n ? lk('#/t/' + n.id, `${fmt(n.titel)} →`, 'knop licht') : ''}</div></div>`;
        vulBlokken(); if (VIDEOS[id]) videoAan(main, () => { D.gezien[id] = 1; Opslag.bewaar(); });
        $('#ken').onclick = () => { if (D.klaar[id]) delete D.klaar[id]; else D.klaar[id] = 1; Opslag.bewaar(); $('#ken').innerHTML = D.klaar[id] ? '<x-i n=check></x-i> Ik ken dit' : 'Ik ken dit nu'; $('#ken').classList.toggle('groen', !!D.klaar[id]); menu(); };
        $$('[data-slide]').forEach((b, k) => { b.onclick = () => toonSlide(t.slides, k); });
        return t.titel;
    },

    video(id) {
        if (VIDEOS[id]) {
            const t = TOPIC[id], i = TOPICS.indexOf(t), n = TOPICS[i + 1];
            main.innerHTML = `<p>${lk('#/video', "← Alle video's", '')}</p><h1>${ico(t.icoon)} ${fmt(t.titel)}</h1>${videoHtml(id)}
                <label class="vink"><input type="checkbox" id="door" ${D.inst.door === false ? '' : 'checked'}> Speel daarna de volgende video</label>
                <div class="oef-knoppen">${lk('#/t/' + id, '<x-i n=book-open></x-i> Leerstof', 'knop licht')}${lk('#/kaarten/' + id, '<x-i n=gallery-vertical-end></x-i> Kaarten', 'knop licht')}${n ? lk('#/video/' + n.id, `Volgende: ${fmt(n.titel)} →`) : ''}</div>`;
            $('#door').onchange = e => { D.inst.door = e.target.checked; Opslag.bewaar(); };
            const v = videoAan(main, () => { D.gezien[id] = 1; Opslag.bewaar(); if (n && D.inst.door !== false) { speelDoor = true; location.hash = '#/video/' + n.id; } });
            if (speelDoor) { speelDoor = false; v.currentTime = 0; v.play().catch(() => {}); }
            return t.titel;
        }
        const som = l => Math.round(l.reduce((a, t) => a + (VIDEOS[t.id] ? VIDEOS[t.id].duur : 0), 0) / 60);
        main.innerHTML = `<h1 data-lees>Video's</h1><p data-lees>Elk onderwerp heeft een korte video met stem. Op het einde krijg je vragen. Pauzeer gerust en teken mee.</p>${[1, 2, 3, 4].map(d => `<h2>Dag ${d} · ${som(dagTopics(d))} minuten</h2><div class="tegels">${dagTopics(d).filter(t => VIDEOS[t.id]).map(t => `<a class="tegel" href="#/video/${t.id}"><span class="top-ico">${ico(t.icoon)}</span><b>${fmt(t.titel)}</b><small><x-i n=play></x-i> ${min(VIDEOS[t.id].duur)}${D.gezien[t.id] ? ' · <x-i n=check></x-i> gezien' : ''}${t.ster ? ' · <x-i n=star></x-i>' : ''}</small></a>`).join('')}</div>`).join('')}`;
        return "Video's";
    },

    oefen(id) {
        if (TOOLS[id]) {
            const t = TOOLS[id]; main.innerHTML = `<p>${lk('#/oefen', '← Alle oefeningen', '')}</p><h1 data-lees>${ico(t.icoon)} ${fmt(t.titel)}</h1><section class="kaart tool" id="tool"></section><p>${lk('#/t/' + t.topic, `<x-i n=book-open></x-i> Leer eerst: ${TOPIC[t.topic].titel}`, 'knop licht')}</p>`;
            toolBlok($('#tool'), id, 'oef'); return t.titel;
        }
        const G = [['Deel 1 · Beveiliging', ['modes', 'sbox', 'aes', 'sleutels', 'dh', 'hash', 'pakket', 'replay', 'volgorde']], ['Deel 2 · IPv6', ['ipv6', 'route']], ['Deel 3 · MPLS', ['mpls']], ['Deel 4 · QoS', ['dscp', 'bucket', 'wred', 'scheduler']]];
        main.innerHTML = `<h1 data-lees>Oefeningen</h1><p data-lees>Elke oefening is telkens nieuw. Je krijgt altijd de stappen te zien.</p>${G.map(([n, l]) => `<h2>${n}</h2><div class="tegels">${l.map(k => { const s = D.oef[k]; return `<a class="tegel" href="#/oefen/${k}"><span class="top-ico">${ico(TOOLS[k].icoon)}</span><b>${fmt(TOOLS[k].titel)}</b><small>${TOOLS[k].oef.length} soort${TOOLS[k].oef.length > 1 ? 'en' : ''}${s && s.totaal ? ` · ${s.goed} / ${s.totaal} juist` : ''}</small></a>`; }).join('')}</div>`).join('')}`;
        return 'Oefeningen';
    },

    kaarten(f) {
        const inF = i => { const t = TOPIC[KAARTEN[i][0]]; return !f ? true : /^\d$/.test(f) ? t.dag === +f : t.id === f; };
        const alle = KAARTEN.map((_, i) => i).filter(inF);
        const start = () => { const r = shuffle(alle).sort((a, b) => doos(a) - doos(b)).slice(0, 20); let wacht = [...r], goed = 0;
            const teken = om => {
                const i = wacht[0];
                if (i === undefined) { $('#kv').innerHTML = `<section class="kaart midden"><p class="groot-getal"><x-i n=party-popper></x-i> Ronde klaar!</p><p>${goed} van ${r.length} kaarten wist je meteen.</p><div class="oef-knoppen"><button type="button" class="knop" id="weer">Nog een ronde</button>${lk('#/', 'Naar het plan', 'knop licht')}</div></section>`; $('#weer').onclick = start; tel(); return; }
                const [t, v, a] = KAARTEN[i];
                $('#kv').innerHTML = `<p class="klein">Nog ${wacht.length} in deze ronde</p><section class="flits ${om ? 'om' : ''}"><span class="badge ${DELEN[TOPIC[t].deel].kleur}">${ico(TOPIC[t].icoon)} ${fmt(TOPIC[t].titel)}</span><p class="flits-v" data-lees>${fmt(v)}</p>${om ? `<div class="flits-a" data-lees>${fmt(a)}</div>` : ''}</section>
                    <div class="oef-knoppen midden">${om ? '<button type="button" class="knop rood" data-r="0"><x-i n=x></x-i> Niet geweten <kbd>1</kbd></button><button type="button" class="knop oranje" data-r="1">~ Bijna <kbd>2</kbd></button><button type="button" class="knop groen" data-r="2"><x-i n=check></x-i> Geweten <kbd>3</kbd></button>' : '<button type="button" class="knop groot" id="om">Toon antwoord <kbd>spatie</kbd></button>'}</div>${om ? `<p class="midden">${lk('#/t/' + t, 'Bekijk de leerstof', '')}</p>` : '<p class="klein midden">Zeg het antwoord eerst luidop of teken het.</p>'}`;
                if (!om) { $('#om').onclick = () => teken(true); $('#om').focus({ preventScroll: true }); }
                $$('[data-r]').forEach(b => { b.onclick = () => { const w = +b.dataset.r, k = kaartId[i], eerste = !gezien.has(i); wacht.shift();
                    if (w === 2) { D.kaart[k] = Math.min(3, (D.kaart[k] || 0) + 1); if (eerste) goed++; } else { D.kaart[k] = w === 0 ? 0 : Math.min(1, D.kaart[k] || 0); wacht.splice(Math.min(3, wacht.length), 0, i); }
                    gezien.add(i); Opslag.bewaar(); tel(); teken(false); }; });
            }; const gezien = new Set(); teken(false); tel(); };
        const tel = () => { const n = [0, 0, 0, 0]; alle.forEach(i => n[doos(i)]++); $('#dozen').innerHTML = ['Nieuw', 'Bezig', 'Goed', 'Gekend'].map((x, i) => `<div class="doos b${i}"><b>${n[i]}</b><span>${x}</span></div>`).join(''); };
        const naam = !f ? 'Alles' : /^\d$/.test(f) ? 'Dag ' + f : TOPIC[f] ? TOPIC[f].titel : 'Alles';
        main.innerHTML = `<h1 data-lees>Flitskaarten</h1>${filterRij('kaarten', f)}<p class="klein">${fmt(naam)} · ${alle.length} kaarten. Kaarten die je niet weet, komen vaker terug.</p><div class="dozen" id="dozen"></div><div id="kv"></div>`;
        start(); return 'Flitskaarten';
    },

    quiz(f) {
        const alle = QUIZ.map((_, i) => i).filter(i => { const t = TOPIC[QUIZ[i][0]]; return !f ? true : /^\d$/.test(f) ? t.dag === +f : t.id === f; });
        main.innerHTML = `<h1 data-lees>Quiz</h1>${filterRij('quiz', f)}<div id="qv"></div>`;
        const start = () => {
            const r = shuffle(alle).sort((a, b) => (D.quiz[a] || 0) - (D.quiz[b] || 0)).slice(0, 10); let n = 0, goed = 0; const mis = [];
            const teken = () => {
                if (n >= r.length) { $('#qv').innerHTML = `<section class="kaart midden"><p class="groot-getal"><b>${goed} / ${r.length}</b> juist</p>${mis.length ? `<p>Kijk dit nog eens na:</p><div class="oef-knoppen midden">${[...new Set(mis)].map(t => lk('#/t/' + t, `${ico(TOPIC[t].icoon)} ${fmt(TOPIC[t].titel)}`, 'knop licht')).join('')}</div>` : r.length ? '<p>Alles juist. Super!</p>' : '<p>Geen vragen voor dit onderwerp. Doe de kaarten.</p>'}<div class="oef-knoppen midden"><button type="button" class="knop" id="weer">Nieuwe quiz</button></div></section>`; $('#weer').onclick = start; return; }
                const q = QUIZ[r[n]], o = shuffle(q[2].map((_, i) => i));
                $('#qv').innerHTML = `<p class="klein">Vraag ${n + 1} van ${r.length}</p>${balk(n, r.length)}<section class="kaart"><span class="badge ${DELEN[TOPIC[q[0]].deel].kleur}">${ico(TOPIC[q[0]].icoon)} ${fmt(TOPIC[q[0]].titel)}</span><p class="flits-v" data-lees>${fmt(q[1])}</p><div class="keuzes">${o.map(i => `<button type="button" class="keuze" data-lees data-k="${i}">${fmt(q[2][i])}</button>`).join('')}</div><div id="qu" aria-live="polite"></div></section>`;
                $$('[data-k]').forEach(b => { b.onclick = () => {
                    const ok = b.dataset.k === '0'; if (ok) goed++; else mis.push(q[0]); D.quiz[r[n]] = ok ? (D.quiz[r[n]] || 0) + 1 : 0; Opslag.bewaar();
                    $$('[data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === '0') x.classList.add('goed'); }); if (!ok) b.classList.add('fout');
                    $('#qu').innerHTML = `<div class="melding ${ok ? 'goed' : 'fout'}" data-lees><b>${ok ? '<x-i n=check></x-i> Juist!' : '<x-i n=x></x-i> Niet juist.'}</b> ${fmt(q[3])}</div><button type="button" class="knop" id="nx">${n + 1 < r.length ? 'Volgende vraag →' : 'Toon resultaat'}</button>`;
                    $('#nx').onclick = () => { n++; teken(); }; $('#nx').focus({ preventScroll: true });
                }; });
            }; teken();
        }; start(); return 'Quiz';
    },

    vraag(id) {
        const e = EXAMEN.find(x => x.id === id); if (!e) return this.examen();
        main.innerHTML = `<p>${lk('#/examen', '← Alle examenvragen', '')}</p><h1>Examenvraag</h1>${vraagKop(e)}<section class="kaart"><p data-lees><b>Schrijf nu je antwoord op papier.</b> Teken een schema. Doe alsof het echt is.</p><p class="groot-getal" id="stop">0:00</p><button type="button" class="knop" id="kijk">Ik ben klaar. Verbeter →</button></section><div id="verb"></div>`;
        const t0 = Date.now(); klok = setInterval(() => { const e2 = $('#stop'); if (e2) e2.textContent = tijd(Date.now() - t0); }, 1000);
        $('#kijk').onclick = () => { clearInterval(klok); $('#kijk').hidden = true; if (D.antw) delete D.antw[e.id]; verbeter($('#verb'), e); $('#verb').scrollIntoView({ behavior: 'smooth' }); };
        return 'Examenvraag';
    },

    examen() {
        const x = D.examen;
        if (x && x.fase === 'bezig') return proefBezig(); if (x && x.fase === 'verbeter') return proefVerbeter(); if (x && x.fase === 'mond') return proefMond();
        main.innerHTML = `<h1 data-lees>Proefexamen</h1><section class="kaart"><p data-lees>Je krijgt <b>5 open vragen</b>, zoals op het examen. Je schrijft op <b>papier</b>. Daarna verbeter je zelf met een checklist. Dan oefen je het mondeling deel.</p><div class="velden">${veldRij('Hoeveel tijd?', '<select id="duur"><option value="180">3 uur (gewoon)</option><option value="240">4 uur (met extra tijd)</option><option value="90">1,5 uur (snel oefenen)</option></select>')}</div><button type="button" class="knop groot" id="go"><x-i n=play></x-i> Start proefexamen</button><p class="klein">2 vragen uit Deel 1 en 1 uit elk ander deel. Die verdeling is een gok. Het echte examen kan anders zijn. De vragen heb ik zelf gemaakt met de cursus, behalve die met "vorig jaar".</p></section>
            <h2>Of oefen 1 vraag</h2>${[1, 2, 3, 4].map(d => `<h3><span class="badge d${d}">Deel ${d} · ${DELEN[d].naam}</span></h3><ul class="vragen">${EXAMEN.filter(e => e.deel === d).map(e => { const p = D.punten[e.id]; return `<li><a href="#/vraag/${e.id}">${fmt(e.vraag)}</a>${e.bron ? `<span class="badge ster">${e.bron}</span>` : ''}${p !== undefined ? `<span class="badge">${p}%</span>` : ''}</li>`; }).join('')}</ul>`).join('')}`;
        $('#go').onclick = () => { const k = d => shuffle(EXAMEN.filter(e => e.deel === d)); D.antw = {}; D.examen = { fase: 'bezig', start: Date.now(), duur: +$('#duur').value, ids: [...k(1).slice(0, 2), k(2)[0], k(3)[0], k(4)[0]].map(e => e.id) }; Opslag.bewaar(); toon(); };
        return 'Proefexamen';
    },

    opgelet() {
        main.innerHTML = `<h1 data-lees>Opgelet: fouten in de bronnen</h1><p data-lees>Ik vond plaatsen waar de slides, de cursus of de samenvatting niet kloppen, of elkaar tegenspreken. Twijfel je? Vraag het aan de docent.</p>${OPGELET.map(([t, a, b, c]) => `<section class="kaart"><h3 data-lees>${fmt(t)}</h3><div class="twee"><div class="vs nok" data-lees><b>De bron zegt</b><p>${fmt(a)}</p></div><div class="vs ok" data-lees><b>Dit klopt</b><p>${fmt(b)}</p></div></div><p data-lees><x-i n=arrow-right></x-i> ${fmt(c)}</p></section>`).join('')}`;
        return 'Opgelet';
    },

    blad() {
        main.innerHTML = `<div class="scherm-enkel"><h1 data-lees>Overzichtsblad</h1><p>Alles kort op een rij. Goed voor de laatste avond. <button type="button" class="knop" id="print"><x-i n=printer></x-i> Print of bewaar als pdf</button></p></div>${[1, 2, 3, 4].map(d => `<h2><span class="badge d${d}">Deel ${d} · ${DELEN[d].naam}</span></h2><div class="blad">${TOPICS.filter(t => t.deel === d).map(t => `<section class="kaart"><h3 data-lees><a href="#/t/${t.id}">${ico(t.icoon)} ${fmt(t.titel)}</a>${t.ster ? ' <x-i n=star></x-i>' : ''}</h3><p data-lees>${fmt(t.kern)}</p><ul>${KAARTEN.filter(k => k[0] === t.id).map(k => `<li><b data-lees>${fmt(k[1])}</b> <span data-lees>${fmt(k[2])}</span></li>`).join('')}</ul>${t.ezel ? `<p data-lees><x-i n=lightbulb></x-i> ${fmt(t.ezel)}</p>` : ''}</section>`).join('')}</div>`).join('')}`;
        $('#print').onclick = () => window.print(); return 'Overzichtsblad';
    }
};

const filterRij = (p, f) => `<div class="chips">${[['', 'Alles'], ['1', 'Dag 1'], ['2', 'Dag 2'], ['3', 'Dag 3'], ['4', 'Dag 4']].map(([k, n]) => `<a class="chip ${(f || '') === k ? 'aan' : ''}" href="#/${p}${k ? '/' + k : ''}">${n}</a>`).join('')}${f && TOPIC[f] ? `<a class="chip aan" href="#/t/${f}">${ico(TOPIC[f].icoon)} ${fmt(TOPIC[f].titel)}</a>` : ''}</div>`;
const tijd = ms => { const s = Math.max(0, Math.floor(ms / 1000)), u = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${u ? u + ':' + String(m).padStart(2, '0') : m}:${String(s % 60).padStart(2, '0')}`; };
const vraagKop = (e, n) => `<section class="kern"><span class="badge ${DELEN[e.deel].kleur}">${n ? `Vraag ${n} · ` : ''}Deel ${e.deel}</span>${e.bron ? ` <span class="badge ster">${e.bron}</span>` : ''}<p data-lees>${fmt(e.vraag)}</p></section>`;

/* ---------- Examen ---------- */
function verbeter(el, e, na) {
    if (!D.antw) D.antw = {};
    const oud = D.antw[e.id] || (D.antw[e.id] = {});
    el.insertAdjacentHTML('beforeend', `<section class="kaart"><h3 data-lees>Staat dit op je blad?</h3><p class="klein">Vink aan wat je echt opschreef.</p><p data-lees><x-i n=pencil></x-i> <b>Tekening:</b> ${fmt(e.teken)}</p><div class="check">${e.punten.map((p, i) => `<label class="vink"><input type="checkbox" data-p="${i}" ${oud[i] ? 'checked' : ''}><span data-lees>${fmt(p)}</span></label>`).join('')}</div><p class="groot-getal"><b data-score>0%</b></p>${balk(0, 100)}
        <details class="uitklap"><summary><x-i n=mic></x-i> Bijvragen voor het mondeling</summary><ul class="lijst">${e.bij.map(b => `<li data-lees>${fmt(b)}</li>`).join('')}</ul></details><p>Leerstof: ${e.topics.map(t => lk('#/t/' + t, `${ico(TOPIC[t].icoon)} ${fmt(TOPIC[t].titel)}`, 'knop licht')).join(' ')}</p></section>`);
    const vak = el.lastElementChild;
    const reken = () => { const p = Math.round(100 * $$('[data-p]:checked', vak).length / e.punten.length); $('[data-score]', vak).textContent = p + '%'; $('.balk i', vak).style.width = p + '%'; return p; };
    $$('[data-p]', vak).forEach(c => { c.onchange = () => { oud[c.dataset.p] = c.checked; D.punten[e.id] = reken(); Opslag.bewaar(); if (na) na(); }; });
    reken();
}
const proefVragen = () => D.examen.ids.map(i => EXAMEN.find(e => e.id === i)).filter(Boolean);
const stopProef = () => { D.examen = null; Opslag.bewaar(); toon(); };
function proefBezig() {
    const x = D.examen;
    main.innerHTML = `<h1>Proefexamen bezig</h1><section class="kaart midden plak"><p class="groot-getal" id="rest"></p><p class="klein">Schrijf op papier. Lees eerst alle vragen. Begin met de makkelijkste.</p></section>${proefVragen().map((e, i) => vraagKop(e, i + 1)).join('')}<div class="oef-knoppen"><button type="button" class="knop groot" id="af">Ik ben klaar. Verbeter →</button><button type="button" class="knop licht" id="weg">Stoppen</button></div>`;
    const t = () => { const r = x.start + x.duur * 6e4 - Date.now(), e = $('#rest'); if (e) e.innerHTML = r > 0 ? `<x-i n=hourglass></x-i> Nog <b>${tijd(r)}</b>` : '<x-i n=alarm-clock></x-i> De tijd is om!'; }; t(); klok = setInterval(t, 1000);
    $('#af').onclick = () => { x.fase = 'verbeter'; x.gebruikt = Date.now() - x.start; Opslag.bewaar(); toon(); };
    $('#weg').onclick = () => { if (confirm('Proefexamen stoppen?')) stopProef(); };
    return 'Proefexamen';
}
function proefVerbeter() {
    const x = D.examen, V = proefVragen();
    main.innerHTML = `<h1 data-lees>Verbeteren</h1><p>Je deed er <b>${tijd(x.gebruikt)}</b> over.</p><div id="vv"></div><section class="kaart midden"><p class="groot-getal">Totaal: <b id="tot">0%</b></p><h3>Welke vraag verdedig je mondeling?</h3><p data-lees>Kies de vraag waar je het <b>meest</b> over kan vertellen.</p><div class="oef-knoppen midden">${V.map((e, i) => `<button type="button" class="knop licht" data-m="${e.id}">Vraag ${i + 1}</button>`).join('')}</div><button type="button" class="tekst-knop" id="weg">Klaar, zonder mondeling</button></section>`;
    const som = () => { const p = V.map(e => { const a = (D.antw || {})[e.id] || {}; return Object.values(a).filter(Boolean).length / e.punten.length; }); $('#tot').textContent = Math.round(100 * p.reduce((a, b) => a + b, 0) / V.length) + '%'; };
    V.forEach((e, i) => { $('#vv').insertAdjacentHTML('beforeend', vraagKop(e, i + 1)); verbeter($('#vv'), e, som); }); som();
    $$('[data-m]').forEach(b => { b.onclick = () => { x.fase = 'mond'; x.mond = b.dataset.m; x.mondStart = Date.now(); Opslag.bewaar(); toon(); }; }); $('#weg').onclick = stopProef;
    return 'Verbeteren';
}
function proefMond() {
    const x = D.examen, e = EXAMEN.find(v => v.id === x.mond);
    main.innerHTML = `<h1>Mondeling oefenen</h1><section class="kaart midden plak"><p class="groot-getal" id="rest"></p></section>${vraagKop(e)}<section class="kaart"><h3 data-lees>Leg het luidop uit</h3><ol class="lijst groot"><li data-lees>Begin met de <b>grote lijn</b> in 1 zin.</li><li data-lees>Wijs naar je <b>tekening</b> en vertel van links naar rechts.</li><li data-lees>Zeg bij elke stap ook <b>waarom</b>.</li><li data-lees>Weet je iets niet? Zeg wat je <b>wel</b> weet.</li></ol></section><section class="kaart"><h3>Bijvragen</h3><p class="klein">Antwoord luidop. Open dan pas de volgende.</p>${e.bij.map((b, i) => `<details class="uitklap"><summary>Bijvraag ${i + 1}</summary><p data-lees>${fmt(b)}</p></details>`).join('')}<p>${e.topics.map(t => lk('#/t/' + t, `Controleer in: ${fmt(TOPIC[t].titel)}`, 'knop licht')).join(' ')}</p></section><button type="button" class="knop groot" id="weg">Klaar <x-i n=check></x-i></button>`;
    const t = () => { const r = x.mondStart + 6e5 - Date.now(), k = $('#rest'); if (k) k.innerHTML = r > 0 ? `<x-i n=mic></x-i> Nog <b>${tijd(r)}</b>` : '<x-i n=alarm-clock></x-i> 10 minuten zijn om'; }; t(); klok = setInterval(t, 1000);
    $('#weg').onclick = () => { D.taken.ex = 1; stopProef(); location.hash = '#/'; };
    return 'Mondeling';
}

/* ---------- Slide groot ---------- */
function toonSlide(lijst, i) {
    const d = $('#foto');
    const teken = () => { const [k, p] = lijst[i]; d.innerHTML = `<img src="assets/slides/d${k}-${String(p).padStart(3, '0')}.webp" alt="Slide ${p} van Deel ${k}"><div class="oef-knoppen midden"><button type="button" class="knop licht" data-d="-1" ${i ? '' : 'disabled'}>← Vorige</button><a class="knop licht" href="../Deel%20${k}.pdf#page=${p}" target="_blank" rel="noopener">Open in pdf</a><button type="button" class="knop licht" data-d="1" ${i < lijst.length - 1 ? '' : 'disabled'}>Volgende →</button><button type="button" class="knop" data-x>Sluiten</button></div>`; $$('[data-d]', d).forEach(b => { b.onclick = () => { i += +b.dataset.d; teken(); }; }); $('[data-x]', d).onclick = () => d.close(); };
    teken(); if (!d.open) d.showModal();
    d.onclick = e => { if (e.target === d) d.close(); };
    d.onkeydown = e => { const n = i + ({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0); if (n !== i && lijst[n]) { i = n; teken(); } };
}

/* ---------- Menu ---------- */
const kaal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]*>/g, ' ').replace(/\*\*|[_^]\{|\}/g, '');
const INDEX = Object.fromEntries(TOPICS.map(t => [t.id, kaal(JSON.stringify([t.titel, t.kern, t.blokken, t.punten, t.ezel, t.fouten, t.blokken.filter(b => b.type === 'seq').map(b => SEQS[b.id])]))]));
function menu() {
    const h = location.hash || '#/', M = [['#/', 'house', 'Start en plan'], ['#/video', 'clapperboard', "Video's"], ['#/oefen', 'pencil', 'Oefeningen'], ['#/kaarten', 'gallery-vertical-end', 'Flitskaarten'], ['#/quiz', 'circle-question-mark', 'Quiz'], ['#/examen', 'file-pen-line', 'Proefexamen'], ['#/blad', 'newspaper', 'Overzichtsblad'], ['#/opgelet', 'triangle-alert', 'Opgelet']];
    const aan = u => u === '#/' ? h === '#/' || h === '' : h === u || h.startsWith(u + '/') || (u === '#/examen' && h.startsWith('#/vraag'));
    $('#menu').innerHTML = M.map(([u, i, n]) => `<a href="${u}" class="${aan(u) ? 'aan' : ''}" ${aan(u) ? 'aria-current="page"' : ''}>${ico(i)}${n}</a>`).join('');
    const z = kaal($('#zoek').value.trim());
    $('#onderwerpen').innerHTML = [1, 2, 3, 4].map(d => { const l = dagTopics(d).filter(t => !z || INDEX[t.id].includes(z)); return l.length ? `<h2>Dag ${d}</h2>${l.map(t => `<a href="#/t/${t.id}" class="${h === '#/t/' + t.id ? 'aan' : ''}" ${h === '#/t/' + t.id ? 'aria-current="page"' : ''}>${ico(t.icoon)}${fmt(t.titel)}${D.klaar[t.id] ? '<em aria-label="gekend"><x-i n=check></x-i></em>' : t.ster ? '<em aria-label="belangrijk"><x-i n=star></x-i></em>' : ''}</a>`).join('')}` : ''; }).join('') || '<p>Niets gevonden.</p>';
}
const zij = open => { $('#app').classList.toggle('open', open); $('#menuKnop').setAttribute('aria-expanded', open); };

/* ---------- Instellingen ---------- */
const INST = { thema: 'light', font: 'Roboto', maat: 18, regel: 1.7, liniaal: false, stem: 'ai' };
function pasToe() {
    const i = Object.assign({}, INST, D.inst), r = document.documentElement;
    r.dataset.theme = i.thema; r.style.setProperty('--font', { Roboto: "'Roboto', Arial, sans-serif", Verdana: 'Verdana, Arial, sans-serif', Comic: "'Comic Sans MS', 'Comic Neue', cursive" }[i.font]);
    r.style.setProperty('--maat', i.maat + 'px'); r.style.setProperty('--regel', i.regel); $('#liniaal').hidden = !i.liniaal; return i;
}
function instellingen() {
    const i = pasToe(), rij = (k, t, o) => `<fieldset><legend>${t}</legend><div class="chips">${o.map(([w, n]) => `<button type="button" class="chip ${i[k] === w ? 'aan' : ''}" aria-pressed="${i[k] === w}" data-k="${k}" data-w='${JSON.stringify(w)}'>${n}</button>`).join('')}</div></fieldset>`;
    $('#instBody').innerHTML = rij('thema', 'Kleur', [['light', '<x-i n=sun></x-i> Licht'], ['dark', '<x-i n=moon></x-i> Donker'], ['creme', '<x-i n=scroll-text></x-i> Crème']]) + rij('font', 'Letter', [['Roboto', 'Roboto'], ['Verdana', 'Verdana'], ['Comic', 'Comic Sans']]) + rij('maat', 'Grootte', [[16, 'Klein'], [18, 'Gewoon'], [20, 'Groot'], [23, 'Heel groot']]) + rij('regel', 'Ruimte tussen de lijnen', [[1.5, 'Smal'], [1.7, 'Gewoon'], [2.1, 'Ruim']]) + rij('stem', 'Stem bij Voorlezen', [['ai', 'Natuurlijke stem'], ['browser', 'Stem van je browser']]) + rij('liniaal', 'Leeslat die je muis volgt', [[false, 'Uit'], [true, 'Aan']]);
    $$('[data-k]', $('#instBody')).forEach(b => { b.onclick = () => { D.inst[b.dataset.k] = JSON.parse(b.dataset.w); Opslag.bewaar(); const s = [b.dataset.k, b.dataset.w]; instellingen(); const n = $$('[data-k]', $('#instBody')).find(x => x.dataset.k === s[0] && x.dataset.w === s[1]); if (n) n.focus(); }; });
}

/* ---------- Router ---------- */
function toon() {
    clearInterval(klok); if (Lezer.bezig) Lezer.stop();
    let [, p, a] = (location.hash || '#/').split('/'); try { a = a && decodeURIComponent(a); } catch (e) { a = undefined; }
    const f = Object.prototype.hasOwnProperty.call(PAGINA, p || 'home') ? p || 'home' : 'home';
    const titel = PAGINA[f](a); $('#titel').textContent = titel; document.title = `${titel} · Leren IEB`;
    menu(); zij(false); window.scrollTo(0, 0);
}
addEventListener('hashchange', () => { toon(); main.focus({ preventScroll: true }); });
addEventListener('keydown', e => {
    if (e.target.closest('input, select, textarea') || $('dialog[open]')) return;
    if (/^[123]$/.test(e.key)) { const b = $(`[data-r="${e.key - 1}"]`); if (b) b.click(); }
    if (e.key === ' ' && $('#om') && document.activeElement !== $('#om')) { e.preventDefault(); $('#om').click(); }
    if (e.key === 'Escape') { zij(false); if (Lezer.bezig) Lezer.stop(); }
});
addEventListener('mousemove', e => { if (!$('#liniaal').hidden) $('#liniaal').style.top = e.clientY + 'px'; });
$('.spring').onclick = e => { e.preventDefault(); main.focus(); };
$('#menuKnop').onclick = () => zij(!$('#app').classList.contains('open'));
$('#waas').onclick = () => zij(false);
$('#zoek').oninput = menu;
$('#instKnop').onclick = () => { instellingen(); $('#inst').showModal(); };
$('#instDicht').onclick = () => $('#inst').close();
pasToe(); Lezer.init(); toon();
