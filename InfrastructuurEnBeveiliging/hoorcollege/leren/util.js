/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Kleine hulpfuncties voor alle bestanden. */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = s => String(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/_\{(.+?)\}/g, '<sub>$1</sub>')
    .replace(/\^\{(.+?)\}/g, '<sup>$1</sup>')
    .replace(/\n/g, '<br>');
/* Zelfde opmaak, maar voor tekst in een SVG. */
const svgTekst = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/_\{(.+?)\}/g, '<tspan dy="4" font-size="75%">$1</tspan><tspan dy="-4">&#8203;</tspan>')
    .replace(/\^\{(.+?)\}/g, '<tspan dy="-6" font-size="75%">$1</tspan><tspan dy="6">&#8203;</tspan>');

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = lijst => lijst[rnd(0, lijst.length - 1)];
const shuffle = lijst => {
    const a = [...lijst];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
};
const bin = (n, len) => n.toString(2).padStart(len, '0');
const hex = (n, len = 2) => n.toString(16).toUpperCase().padStart(len, '0');
const getal = n => Number(n).toLocaleString('nl-BE');

/* Opslag in de browser. Werkt ook als opslag geblokkeerd is (dan enkel tijdens deze sessie). */
const Opslag = {
    sleutel: 'eliasdh-leren-ieb',
    data: null,
    laad() {
        let d = {};
        try { d = JSON.parse(localStorage.getItem(this.sleutel)) || {}; } catch (e) { d = {}; }
        this.data = Object.assign({ klaar: {}, taken: {}, kaart: {}, gezien: {}, quiz: {}, oef: {}, inst: {}, datum: '', tijd: '13:30', examen: null, punten: {} }, d);
        return this.data;
    },
    bewaar() {
        try { localStorage.setItem(this.sleutel, JSON.stringify(this.data)); } catch (e) { /* opslag geblokkeerd */ }
    }
};
