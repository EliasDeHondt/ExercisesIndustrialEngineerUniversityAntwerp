/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Voorlezen met de stem van de computer. Alles met data-lees wordt voorgelezen. */
const Lezer = {
    lijst: [], i: 0, bezig: false, pauze: false, beurt: 0,

    stem() {
        const v = speechSynthesis.getVoices().sort((a, b) => b.localService - a.localService); /* liefst een stem op de computer zelf */
        return v.find(x => /nl[-_]BE/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null;
    },
    tekst(el) {
        const k = el.cloneNode(true);
        $$('sup', k).forEach(s => { s.textContent = ' tot de ' + s.textContent + ' '; });
        $$('sub', k).forEach(s => { s.textContent = ' ' + s.textContent + ' '; });
        $$('td, th, li, p, h2, h3, h4, b.stop', k).forEach(s => s.append('. '));
        return k.textContent
            .replace(/⊕/g, ' x-or ').replace(/\|\|/g, ' plus ').replace(/→|⇒/g, ', dan ').replace(/≥/g, ' groter of gelijk aan ').replace(/≤/g, ' kleiner of gelijk aan ')
            .replace(/≠/g, ' is niet ').replace(/α/g, ' alfa ').replace(/σ|Σ/g, ' sigma ').replace(/×/g, ' maal ').replace(/\bmod\b/g, 'modulo').replace(/±/g, 'ongeveer ')
            .replace(/::/g, ' dubbele dubbelpunt ').replace(/\bbv\./g, 'bijvoorbeeld').replace(/✅/g, 'ja').replace(/❌/g, 'nee')
            .replace(/[\p{Extended_Pictographic}\u200b\ufe0f]/gu, '').replace(/(\s*\.\s*){2,}/g, '. ').replace(/\s+/g, ' ').trim();
    },
    start(vanaf = 0) {
        if (!('speechSynthesis' in window)) { alert('Deze browser kan niet voorlezen. Probeer Edge of Chrome.'); return; }
        this.lijst = $$('[data-lees]', $('#inhoud')).filter(e => e.offsetParent !== null && this.tekst(e));
        if (!this.lijst.length) return;
        this.bezig = true; this.pauze = false; this.i = vanaf; $('#leesBalk').hidden = false; document.body.classList.add('leest');
        this.zeg();
    },
    zeg() {
        const beurt = ++this.beurt; speechSynthesis.cancel();
        $$('.nu-lezen').forEach(e => e.classList.remove('nu-lezen'));
        const el = this.lijst[this.i]; if (!el || !this.bezig) { this.stop(); return; }
        el.classList.add('nu-lezen'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        /* Korte zinnen: sommige stemmen stoppen na ongeveer 15 seconden. */
        const zin = this.tekst(el).match(/[^.!?]+[.!?]*/g) || [];
        const volgende = n => {
            if (beurt !== this.beurt) return;
            if (n >= zin.length) { this.i++; this.zeg(); return; }
            const u = new SpeechSynthesisUtterance(zin[n]); const s = this.stem();
            if (s) u.voice = s; u.lang = s ? s.lang : 'nl-BE'; u.rate = Opslag.data.inst.snel || 0.9;
            u.onend = () => volgende(n + 1); u.onerror = e => { if (e.error !== 'canceled' && e.error !== 'interrupted') volgende(n + 1); };
            this.u = u; speechSynthesis.speak(u);
        };
        volgende(0); this.knop();
    },
    knop() { $('[data-l="pauze"]').textContent = this.pauze ? '▶ Verder' : '⏸ Pauze'; },
    wissel() { this.pauze = !this.pauze; if (this.pauze) { this.beurt++; speechSynthesis.cancel(); } else this.zeg(); this.knop(); },
    spring(d) { this.i = Math.max(0, Math.min(this.lijst.length - 1, this.i + d)); this.pauze = false; this.zeg(); },
    stop() {
        this.beurt++; this.bezig = false; if ('speechSynthesis' in window) speechSynthesis.cancel();
        $$('.nu-lezen').forEach(e => e.classList.remove('nu-lezen')); $('#leesBalk').hidden = true; document.body.classList.remove('leest');
    },
    init() {
        if ('speechSynthesis' in window) speechSynthesis.getVoices();
        $('#leesKnop').onclick = () => { if (this.bezig) this.stop(); else this.start(); };
        $('#leesBalk').onclick = e => { const a = e.target.closest('[data-l]'); if (!a) return; ({ pauze: () => this.wissel(), terug: () => this.spring(-1), verder: () => this.spring(1), stop: () => this.stop() })[a.dataset.l](); };
        $('#leesSnel').value = Opslag.data.inst.snel || 0.9;
        $('#leesSnel').onchange = e => { Opslag.data.inst.snel = +e.target.value; Opslag.bewaar(); if (this.bezig && !this.pauze) this.zeg(); };
        /* Klik op een stuk tekst tijdens het voorlezen: ga daar verder. */
        $('#inhoud').addEventListener('click', e => { if (!this.bezig || e.target.closest('button, a, input, select, summary, label')) return; const el = e.target.closest('[data-lees]'); const i = this.lijst.indexOf(el); if (i >= 0) { this.i = i; this.pauze = false; this.zeg(); } });
        window.addEventListener('pagehide', () => this.stop());
    }
};
