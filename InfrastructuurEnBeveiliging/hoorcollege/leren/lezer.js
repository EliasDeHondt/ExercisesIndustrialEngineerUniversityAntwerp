/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Voorlezen. Alles met data-lees wordt voorgelezen.
   De tekst is vooraf ingesproken door een AI-stem (stem/*.m4a, tijden in data-stem.js).
   Bestaat een stuk niet, bv. bij willekeurige getallen? Dan leest de stem van de browser. */
const Lezer = {
    lijst: [], i: 0, bezig: false, pauze: false, beurt: 0, audio: new Audio(), klok: 0,

    stem() {
        const net = Opslag.data.inst.stem === 'browser'; /* zelf gekozen: dan liefst de natuurlijke stem, die via internet werkt */
        const v = speechSynthesis.getVoices().sort((a, b) => net ? /natural/i.test(b.name) - /natural/i.test(a.name) : b.localService - a.localService);
        return v.find(x => /nl[-_]BE/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null;
    },
    /* Van scherm naar spreektaal: symbolen en afkortingen die een stem anders fout leest. */
    WOORD: new Set(['MAC', 'SLAAC', 'DAD', 'FEC', 'RED', 'NIET', 'EN', 'OF', 'ELK', 'WEL', 'STAP', 'LABEL']),
    tekst(el) {
        const k = el.cloneNode(true), min = t => t.replace(/-/g, ' min ').replace(/\+/g, ' plus ');
        $$('x-i', k).forEach(s => { const n = s.getAttribute('n'); s.replaceWith(n === 'ja' || n === 'nee' ? ` ${n} ` : ''); });
        $$('br', k).forEach(s => s.replaceWith('. '));
        $$('sup', k).forEach(s => { s.textContent = s.textContent.trim() === '+' ? ' plus ' : ' tot de ' + min(s.textContent) + ' '; });
        $$('sub', k).forEach(s => { s.textContent = ' ' + min(s.textContent) + ' '; });
        $$('td, th, li, p, h2, h3, h4, .flow-stap > *, .tijd-stuk > *, .vs > b', k).forEach(s => s.append('. '));
        return this.spreek(k.textContent);
    },
    spreek(t) {
        return t
            .replace(/\[N\s*-\s*W\s*\+\s*1\s*,\s*N\]/g, ' van N min W plus 1, tot en met N ')
            .replace(/\b([0-9A-F]{2}-){4,}[0-9A-F]{2}\b/gi, ' het MAC-adres op het scherm ').replace(/\b33-33\b/g, '33 33')
            .replace(/[0-9A-F]{0,4}(:{1,2}[0-9A-F]{1,4}){3,}/gi, ' het adres op het scherm ')
            .replace(/^\s*\+ /, 'Ook: ').replace(/…/g, ' ').replace(/ - /g, ' min ').replace(/ \/ /g, ', ').replace(/([A-Z])\/([A-Z])/g, '$1, $2').replace(/ > /g, ' groter dan ').replace(/\(> /g, '(groter dan ').replace(/·/g, ' maal ')
            .replace(/::/g, ' dubbele dubbelpunt ').replace(/\b0x([0-9A-F]+)/gi, (_, h) => ' hex ' + [...h].join(' '))
            .replace(/\b(0[01]{2,}|1[01]{5,})\b/g, m => [...m].join(' '))
            .replace(/⊕/g, ' x-or ').replace(/\|\|/g, ' samen met ').replace(/↔/g, ' en ').replace(/→|⇒/g, ', dan ').replace(/≥/g, ' groter of gelijk aan ').replace(/≤/g, ' kleiner of gelijk aan ')
            .replace(/≠/g, ' is niet ').replace(/\s*=\s*/g, ' is ').replace(/ \+ /g, ' plus ').replace(/α/g, ' alfa ').replace(/σ|Σ/g, ' sigma ').replace(/×/g, ' maal ').replace(/\bmod\b/g, 'modulo').replace(/±/g, 'ongeveer ')
            .replace(/(^|[\s(])\/(\d+)/g, '$1 slash $2').replace(/(\d)\/(\d)/g, '$1 slash $2').replace(/(\d)[-–](\d)/g, '$1 tot $2').replace(/(\d)b\b/g, '$1 bit')
            .replace(/\bbv\./g, 'bijvoorbeeld').replace(/\bBv\./g, 'Bijvoorbeeld').replace(/\bms\b/g, 'milliseconden').replace(/\bXOR\b/gi, 'x-or')
            .replace(/[\p{Extended_Pictographic}\u200b\ufe0f]/gu, '').replace(/_/g, ' ')
            .replace(/\bK([UR])\s*auth\b/g, 'K $1 autoriteit').replace(/\bK([UR])\s*([a-z])\b/g, 'K $1 $2').replace(/\bE K([UR])/g, 'E, K $1').replace(/\bIPsec\b/g, 'I P sec').replace(/\bIPv([46])\b/g, 'I P versie $1').replace(/([A-Z]{3,})v(\d)\b/g, '$1 versie $2').replace(/\b3DES\b/g, '3 DES').replace(/\bL([23])(?=[\s.,:;)-]|$)/g, 'laag $1').replace(/\b([TCD])oS\b/g, '$1 O S').replace(/\b([a-z])([A-Z])([a-z]{3,})/g, (m, a, b, c) => a + b.toLowerCase() + c).replace(/\bQoS\b/g, 'Q O S').replace(/\bIKE\b/g, 'aik').replace(/\bHMAC\b/g, 'H mac').replace(/\bWRED\b/g, 'W red').replace(/\bSKEYID\b/g, 'S key I D')
            .replace(/\b([A-Z]{2,6})(\d*)(s?)\b/g, (m, a, n, s) => this.WOORD.has(a) && !n ? m : [...a].join(' ') + (n ? ' ' + n : '') + (s ? "'s" : ''))
            .replace(/[[\]{}|]/g, ' ').replace(/(\s*\.\s*){2,}/g, '. ').replace(/([:,!?])\s*\./g, '$1').replace(/\s+([.,:!?])/g, '$1').replace(/\s+/g, ' ').trim();
    },
    /* Stukken van hoogstens 220 tekens, altijd hele zinnen. */
    stukken(t) {
        const uit = []; (t.match(/[^.!?]+[.!?]*/g) || []).forEach(z => { const v = uit.length - 1; if (v >= 0 && uit[v].length + z.length <= 220) uit[v] += z; else uit.push(z); });
        return uit.map(x => x.trim()).filter(x => /[\p{L}\d]/u.test(x));
    },
    /* Korte vingerafdruk van een tekst (cyrb53). */
    sleutel(t) {
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (const c of t) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
    },
    snel() { return Opslag.data.inst.snel || 1; },
    stil() { clearInterval(this.klok); this.audio.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    start(vanaf = 0) {
        this.lijst = $$('[data-lees]', $('#inhoud')).filter(e => e.offsetParent !== null && this.tekst(e));
        if (!this.lijst.length) return;
        $$('video').forEach(v => v.pause());
        this.bezig = true; this.pauze = false; this.i = vanaf; $('#leesBalk').hidden = false; document.body.classList.add('leest');
        this.zeg();
    },
    zeg(door) {
        const beurt = ++this.beurt; if (!door) this.stil();
        $$('.nu-lezen').forEach(e => e.classList.remove('nu-lezen'));
        const el = this.lijst[this.i]; if (!el || !this.bezig) { this.stop(); return; }
        el.classList.add('nu-lezen'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const s = this.stukken(this.tekst(el));
        const volgende = (n, door) => {
            if (beurt !== this.beurt) return;
            if (n >= s.length) { this.i++; this.zeg(door); return; }
            const c = Opslag.data.inst.stem !== 'browser' && STEM.stuk[this.sleutel(s[n])];
            if (c) this.speel(c, door, x => volgende(n + 1, x), () => this.browser(s[n], () => volgende(n + 1)));
            else { this.stil(); this.browser(s[n], () => volgende(n + 1)); }
        };
        volgende(0, door); this.knop();
    },
    /* Speel een stuk [bestand, begin, einde]. Volgt het vorige stuk er meteen op? Dan loopt de klank gewoon door. */
    speel([b, van, tot], door, klaar, fout) {
        const a = this.audio, bron = `stem/${STEM.bestand[b]}`, beurt = this.beurt;
        const mis = () => { clearInterval(this.klok); if (beurt === this.beurt) fout(); };
        if (a.getAttribute('src') !== bron) { a.src = bron; door = false; }
        a.onerror = mis; a.defaultPlaybackRate = a.playbackRate = this.snel();
        if (!door || Math.abs(a.currentTime - van) > .6) a.currentTime = van;
        if (a.paused) a.play().catch(e => { if (e.name !== 'AbortError') mis(); });
        clearInterval(this.klok);
        this.klok = setInterval(() => { if (beurt !== this.beurt) return; if (!a.seeking && a.currentTime >= tot || a.ended) { clearInterval(this.klok); klaar(!a.ended); } }, 25);
    },
    /* De browser leest zin per zin: sommige stemmen stoppen na ongeveer 15 seconden. */
    browser(t, klaar) {
        if (!('speechSynthesis' in window)) { klaar(); return; }
        const beurt = this.beurt, zin = t.match(/[^.!?]+[.!?]*/g) || [];
        const volgende = n => {
            if (beurt !== this.beurt) return; if (n >= zin.length) { klaar(); return; }
            const u = new SpeechSynthesisUtterance(zin[n]), s = this.stem();
            if (s) u.voice = s; u.lang = s ? s.lang : 'nl-BE'; u.rate = this.snel() * .9;
            u.onend = () => volgende(n + 1); u.onerror = e => { if (e.error !== 'canceled' && e.error !== 'interrupted') volgende(n + 1); };
            this.u = u; speechSynthesis.speak(u);
        };
        volgende(0);
    },
    knop() { $('[data-l="pauze"]').innerHTML = this.pauze ? '<x-i n=play></x-i> Verder' : '<x-i n=pause></x-i> Pauze'; },
    wissel() { this.pauze = !this.pauze; if (this.pauze) { this.beurt++; this.stil(); } else this.zeg(); this.knop(); },
    spring(d) { this.i = Math.max(0, Math.min(this.lijst.length - 1, this.i + d)); this.pauze = false; this.zeg(); },
    stop() {
        this.beurt++; this.bezig = false; this.stil();
        $$('.nu-lezen').forEach(e => e.classList.remove('nu-lezen')); $('#leesBalk').hidden = true; document.body.classList.remove('leest');
    },
    init() {
        if ('speechSynthesis' in window) speechSynthesis.getVoices();
        $('#leesKnop').onclick = () => { if (this.bezig) this.stop(); else this.start(); };
        $('#leesBalk').onclick = e => { const a = e.target.closest('[data-l]'); if (!a) return; ({ pauze: () => this.wissel(), terug: () => this.spring(-1), verder: () => this.spring(1), stop: () => this.stop() })[a.dataset.l](); };
        $('#leesSnel').value = this.snel();
        $('#leesSnel').onchange = e => { Opslag.data.inst.snel = +e.target.value; Opslag.bewaar(); if (this.bezig && !this.pauze) this.zeg(); };
        /* Klik op een stuk tekst tijdens het voorlezen: ga daar verder. */
        $('#inhoud').addEventListener('click', e => { if (!this.bezig || e.target.closest('button, a, input, select, summary, label')) return; const el = e.target.closest('[data-lees]'); const i = this.lijst.indexOf(el); if (i >= 0) { this.i = i; this.pauze = false; this.zeg(); } });
        window.addEventListener('pagehide', () => this.stop());
    }
};
