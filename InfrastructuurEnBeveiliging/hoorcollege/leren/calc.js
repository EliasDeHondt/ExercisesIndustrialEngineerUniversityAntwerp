/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Enkel rekenwerk, geen schermcode. Zo kan je het los testen. */
const Calc = (() => {
    /* ---------- Speelgoed-blokcijfer: 32 bit blok, Feistel, 8 rondes ---------- */
    const rotl16 = (x, n) => ((x << n) | (x >>> (16 - n))) & 0xffff;
    const speelF = (r, k) => { let x = (r + k) & 0xffff; x = (Math.imul(x, 0x2f35) ^ (x >>> 7)) & 0xffff; return rotl16((x + 0x3c6e) & 0xffff, 5) ^ (x >>> 3); };
    const speelK = (sleutel, i) => { let h = 0x9e37 + i * 0x1d3b; for (const c of sleutel) h = (Math.imul(h ^ c.charCodeAt(0), 0x6255) + 0x3619) & 0xffff; return h; };
    const speelE = (b, sleutel) => {
        let l = b >>> 16, r = b & 0xffff;
        for (let i = 0; i < 8; i++) [l, r] = [r, l ^ speelF(r, speelK(sleutel, i))];
        return ((r << 16) | l) >>> 0;
    };
    const speelD = (b, sleutel) => {
        let l = b >>> 16, r = b & 0xffff;
        for (let i = 7; i >= 0; i--) [l, r] = [r, l ^ speelF(r, speelK(sleutel, i))];
        return ((r << 16) | l) >>> 0;
    };
    const x32 = (a, b) => (a ^ b) >>> 0;
    const IV = 0x5a17c3e9, NONCE = 0x7e210000;
    const modeE = (mode, P, k) => {
        const C = []; let terug = IV;
        P.forEach((p, i) => {
            if (mode === 'ECB') C.push(speelE(p, k));
            if (mode === 'CBC') { terug = speelE(x32(p, terug), k); C.push(terug); }
            if (mode === 'CFB') { terug = x32(p, speelE(terug, k)); C.push(terug); }
            if (mode === 'OFB') { terug = speelE(terug, k); C.push(x32(p, terug)); }
            if (mode === 'CTR') C.push(x32(p, speelE(NONCE + i, k)));
        });
        return C;
    };
    const modeD = (mode, C, k) => {
        const P = []; let terug = IV;
        C.forEach((c, i) => {
            if (mode === 'ECB') P.push(speelD(c, k));
            if (mode === 'CBC') { P.push(x32(speelD(c, k), terug)); terug = c; }
            if (mode === 'CFB') { P.push(x32(c, speelE(terug, k))); terug = c; }
            if (mode === 'OFB') { terug = speelE(terug, k); P.push(x32(c, terug)); }
            if (mode === 'CTR') P.push(x32(c, speelE(NONCE + i, k)));
        });
        return P;
    };
    const naarBlokken = t => { const uit = []; for (let i = 0; i < t.length; i += 4) { const s = t.slice(i, i + 4).padEnd(4, ' '); uit.push([...s].reduce((a, c) => ((a << 8) | (c.charCodeAt(0) & 255)) >>> 0, 0)); } return uit; };
    const naarTekst = b => [24, 16, 8, 0].map(s => { const c = (b >>> s) & 255; return c >= 32 && c < 127 ? String.fromCharCode(c) : '▒'; }).join('');

    /* ---------- DES S-box 1 ---------- */
    const S1 = [
        [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
        [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
        [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
        [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]
    ];
    const sbox1 = v => { const rij = ((v >> 4) & 2) | (v & 1), kol = (v >> 1) & 15; return { rij, kol, uit: S1[rij][kol] }; };

    /* ---------- AES-128 ---------- */
    const xtime = a => ((a << 1) ^ (a & 0x80 ? 0x11b : 0)) & 0xff;
    const gmul = (a, b) => { let r = 0; while (b) { if (b & 1) r ^= a; a = xtime(a); b >>= 1; } return r; };
    const SBOX = (() => {
        const s = new Array(256);
        for (let a = 0; a < 256; a++) {
            let inv = 0;
            if (a) for (let b = 1; b < 256; b++) if (gmul(a, b) === 1) { inv = b; break; }
            let x = inv, r = inv;
            for (let i = 0; i < 4; i++) { x = ((x << 1) | (x >> 7)) & 255; r ^= x; }
            s[a] = r ^ 0x63;
        }
        return s;
    })();
    const mixKolom = k => [0, 1, 2, 3].map(i => gmul(k[i], 2) ^ gmul(k[(i + 1) % 4], 3) ^ k[(i + 2) % 4] ^ k[(i + 3) % 4]);
    const aesSleutels = key => {
        const w = []; let rc = 1;
        for (let i = 0; i < 4; i++) w.push(key.slice(4 * i, 4 * i + 4));
        for (let i = 4; i < 44; i++) {
            let t = w[i - 1];
            if (i % 4 === 0) { t = [t[1], t[2], t[3], t[0]].map(b => SBOX[b]); t[0] ^= rc; rc = xtime(rc); }
            w.push(w[i - 4].map((b, j) => b ^ t[j]));
        }
        return w;
    };
    /* State als 16 bytes, kolom per kolom. Geeft elke tussenstap terug. */
    const aesSpoor = (pt, key) => {
        const w = aesSleutels(key), rk = r => w.slice(4 * r, 4 * r + 4).flat();
        let s = [...pt]; const uit = [{ ronde: 0, stap: 'Start', state: [...s] }];
        const zet = (ronde, stap, n, extra) => { s = n; uit.push(Object.assign({ ronde, stap, state: [...s] }, extra)); };
        zet(0, 'AddRoundKey', s.map((b, i) => b ^ rk(0)[i]), { rk: rk(0) });
        for (let r = 1; r <= 10; r++) {
            zet(r, 'SubBytes', s.map(b => SBOX[b]));
            zet(r, 'ShiftRows', s.map((_, i) => s[(i + 4 * (i % 4)) % 16]));
            if (r < 10) zet(r, 'MixColumns', [0, 1, 2, 3].flatMap(c => mixKolom(s.slice(4 * c, 4 * c + 4))));
            zet(r, 'AddRoundKey', s.map((b, i) => b ^ rk(r)[i]), { rk: rk(r) });
        }
        return uit;
    };

    /* ---------- Hash ---------- */
    const bytes = t => [...new TextEncoder().encode(t)];
    const vul = (m, blok, lenB) => {
        const uit = [...m, 0x80];
        while (uit.length % blok !== blok - lenB) uit.push(0);
        let L = BigInt(m.length) * 8n; const l = [];
        for (let i = 0; i < lenB; i++) { l.unshift(Number(L & 255n)); L >>= 8n; }
        return uit.concat(l);
    };
    const sha1 = m => {
        const d = vul(m, 64, 8), rl = (x, n) => (x << n) | (x >>> (32 - n));
        let H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
        for (let o = 0; o < d.length; o += 64) {
            const W = [];
            for (let i = 0; i < 80; i++) W[i] = i < 16 ? (d[o + 4 * i] << 24) | (d[o + 4 * i + 1] << 16) | (d[o + 4 * i + 2] << 8) | d[o + 4 * i + 3] : rl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1);
            let [a, b, c, e4, e] = H;
            for (let i = 0; i < 80; i++) {
                const [f, k] = i < 20 ? [(b & c) | (~b & e4), 0x5a827999] : i < 40 ? [b ^ c ^ e4, 0x6ed9eba1] : i < 60 ? [(b & c) | (b & e4) | (c & e4), 0x8f1bbcdc] : [b ^ c ^ e4, 0xca62c1d6];
                const t = (rl(a, 5) + f + e + k + W[i]) | 0;
                [a, b, c, e4, e] = [t, a, rl(b, 30), c, e4];
            }
            H = [a, b, c, e4, e].map((x, i) => (x + H[i]) | 0);
        }
        return H.flatMap(x => [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255]);
    };
    const M64 = (1n << 64n) - 1n;
    const wortelBits = (p, e) => { /* 64 bits na de komma van p^(1/e) */
        const doel = BigInt(p) << BigInt(64 * e); let lo = 0n, hi = 1n << 70n;
        while (lo < hi) { const mid = (lo + hi + 1n) >> 1n; if (mid ** BigInt(e) <= doel) lo = mid; else hi = mid - 1n; }
        return lo & M64;
    };
    const priem = []; for (let n = 2; priem.length < 80; n++) if (priem.every(p => n % p)) priem.push(n);
    let K512 = null;
    const sha512 = m => {
        if (!K512) K512 = priem.map(p => wortelBits(p, 3));
        const d = vul(m, 128, 16), rr = (x, n) => ((x >> BigInt(n)) | (x << BigInt(64 - n))) & M64;
        let H = priem.slice(0, 8).map(p => wortelBits(p, 2));
        for (let o = 0; o < d.length; o += 128) {
            const W = [];
            for (let i = 0; i < 80; i++) {
                if (i < 16) { let x = 0n; for (let j = 0; j < 8; j++) x = (x << 8n) | BigInt(d[o + 8 * i + j]); W[i] = x; }
                else {
                    const s0 = rr(W[i - 15], 1) ^ rr(W[i - 15], 8) ^ (W[i - 15] >> 7n), s1 = rr(W[i - 2], 19) ^ rr(W[i - 2], 61) ^ (W[i - 2] >> 6n);
                    W[i] = (W[i - 16] + s0 + W[i - 7] + s1) & M64;
                }
            }
            let [a, b, c, dd, e, f, g, h] = H;
            for (let i = 0; i < 80; i++) {
                const t1 = h + (rr(e, 14) ^ rr(e, 18) ^ rr(e, 41)) + ((e & f) ^ (~e & M64 & g)) + K512[i] + W[i];
                const t2 = (rr(a, 28) ^ rr(a, 34) ^ rr(a, 39)) + ((a & b) ^ (a & c) ^ (b & c));
                [a, b, c, dd, e, f, g, h] = [(t1 + t2) & M64, a, b, c, (dd + t1) & M64, e, f, g];
            }
            H = [a, b, c, dd, e, f, g, h].map((x, i) => (x + H[i]) & M64);
        }
        return H.flatMap(x => { const u = []; for (let j = 7; j >= 0; j--) u.push(Number((x >> BigInt(8 * j)) & 255n)); return u; });
    };
    const HASH = { 'SHA-1': { f: sha1, blok: 64, len: 8, uit: 160 }, 'SHA-512': { f: sha512, blok: 128, len: 16, uit: 512 } };
    const hmac = (alg, sleutel, m) => {
        const h = HASH[alg]; let k = sleutel.length > h.blok ? h.f(sleutel) : [...sleutel];
        while (k.length < h.blok) k.push(0);
        const si = k.map(b => b ^ 0x36), so = k.map(b => b ^ 0x5c), binnen = h.f([...si, ...m]);
        return { kplus: k, si, so, binnen, uit: h.f([...so, ...binnen]) };
    };
    /* Opvulling in bits. Altijd minstens 1 bit. */
    const opvul = (alg, L) => {
        const blok = HASH[alg].blok * 8, len = HASH[alg].len * 8, doel = blok - len;
        const rest = L % blok; const pad = rest < doel ? doel - rest : blok - rest + doel;
        return { blok, len, doel, rest, pad, totaal: L + pad + len, blokken: (L + pad + len) / blok };
    };
    const hexs = b => b.map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();

    /* ---------- Modulair rekenen ---------- */
    const modpow = (a, e, q) => { let r = 1; a %= q; while (e) { if (e & 1) r = r * a % q; a = a * a % q; e >>= 1; } return r; };
    /* Stappen voor met de hand: telkens kwadrateren. */
    const modStappen = (a, e, q) => {
        const s = [], tab = []; let m = 1, w = a % q;
        while (m <= e) { tab.push([m, w]); s.push(`${a}^{${m}} mod ${q} = ${m === 1 ? w : `${tab[tab.length - 2][1]}² mod ${q} = ${w}`}`); w = w * w % q; m *= 2; }
        const nodig = tab.filter(([p]) => e & p);
        s.push(`${e} = ${nodig.map(x => x[0]).reverse().join(' + ')}`);
        let r = 1; nodig.forEach(x => { r = r * x[1] % q; });
        s.push(`${a}^{${e}} mod ${q} = ${nodig.map(x => x[1]).reverse().join(' × ')} mod ${q} = **${r}**`);
        return s;
    };

    /* ---------- IPv6 ---------- */
    const v6lees = t => { /* tekst -> 8 groepen of null */
        t = t.trim().toLowerCase().replace(/\/\d+$/, '');
        if (!/^[0-9a-f:]+$/.test(t) || /:::/.test(t)) return null;
        const d = t.split('::'); if (d.length > 2) return null;
        const g = s => s === '' ? [] : s.split(':');
        const a = g(d[0]), b = d.length === 2 ? g(d[1]) : [];
        if ([...a, ...b].some(x => !/^[0-9a-f]{1,4}$/.test(x))) return null;
        const n = a.length + b.length;
        if (d.length === 1 ? n !== 8 : n > 7) return null;
        return [...a, ...Array(8 - n).fill('0'), ...b].map(x => parseInt(x, 16));
    };
    const v6lang = g => g.map(x => hex(x, 4)).join(':');
    const v6kort = g => {
        let best = [-1, 1], i = 0;
        while (i < 8) { let j = i; while (j < 8 && g[j] === 0) j++; if (j - i > best[1]) best = [i, j - i]; i = Math.max(j, i + 1); }
        const h = g.map(x => x.toString(16).toUpperCase());
        if (best[0] < 0) return h.join(':');
        return h.slice(0, best[0]).join(':') + '::' + h.slice(best[0] + best[1]).join(':');
    };
    const macLees = t => { const m = t.trim().split(/[-:]/); return m.length === 6 && m.every(x => /^[0-9a-f]{2}$/i.test(x)) ? m.map(x => parseInt(x, 16)) : null; };
    const macTekst = b => b.map(x => hex(x)).join('-');
    const eui64 = mac => { const b = [mac[0] ^ 2, mac[1], mac[2], 0xff, 0xfe, mac[3], mac[4], mac[5]]; return [0, 2, 4, 6].map(i => (b[i] << 8) | b[i + 1]); };
    const solicited = g => [0xff02, 0, 0, 0, 0, 1, 0xff00 | (g[6] & 0xff), g[7]];
    const mcMac = g => [0x33, 0x33, g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255];
    const v6type = g => {
        const nul = g.every(x => x === 0);
        if (nul) return 'Unspecified';
        if (g.slice(0, 7).every(x => x === 0) && g[7] === 1) return 'Loopback';
        if ((g[0] >> 8) === 0xff) return 'Multicast';
        if ((g[0] & 0xffc0) === 0xfe80) return 'Link-local';
        if ((g[0] & 0xffc0) === 0xfec0) return 'Site-local (oud)';
        if ((g[0] & 0xfe00) === 0xfc00) return 'Unique local';
        if ((g[0] & 0xe000) === 0x2000) return 'Global unicast';
        return 'Andere';
    };
    const v6bits = g => g.map(x => bin(x, 16)).join('');
    const inPrefix = (g, pg, len) => v6bits(g).slice(0, len) === v6bits(pg).slice(0, len);

    /* ---------- QoS ---------- */
    const dscpNaam = v => {
        if (v === 0) return 'DF'; if (v === 46) return 'EF'; if (v === 44) return 'VA';
        const k = v >> 3, d = (v >> 1) & 3;
        if (!(v & 7)) return 'CS' + k;
        if (!(v & 1) && k >= 1 && k <= 4 && d) return `AF${k}${d}`;
        return '-';
    };
    const WRED = { AF13: 24, AF12: 28, AF11: 32, EF: 36, max: 40, kans: 10 };
    const wred = (klasse, q) => q >= WRED.max ? 100 : q <= WRED[klasse] ? 0 : WRED.kans * (q - WRED[klasse]) / (WRED.max - WRED[klasse]);
    /* Pakketten [tijd ms, bytes]. r in bytes per ms, b in bytes. */
    const emmer = (pak, r, b) => {
        let X = b, t = 0;
        const police = pak.map(([a, L]) => { X = Math.min(b, X + (a - t) * r); t = a; const ok = L <= X; const voor = X; if (ok) X -= L; return { in: a, L, uit: ok ? a : null, voor, na: X }; });
        X = b; t = 0;
        const shape = pak.map(([a, L]) => {
            const nu = Math.max(a, t); X = Math.min(b, X + (nu - t) * r); t = nu;
            if (L > b) return { in: a, L, uit: null };
            const wacht = L <= X ? 0 : (L - X) / r; t += wacht; X = X + wacht * r - L;
            return { in: a, L, uit: t, wacht: t - a };
        });
        return { police, shape };
    };
    /* Verdeel cap volgens gewicht. Wat iemand niet nodig heeft, gaat naar de anderen. */
    const wfq = (vraag, gewicht, cap) => {
        const uit = vraag.map(() => 0); let open = vraag.map((v, i) => i).filter(i => vraag[i] > 0 && gewicht[i] > 0);
        while (open.length && cap > 1e-9) {
            const som = open.reduce((a, i) => a + gewicht[i], 0);
            const vol = open.filter(i => vraag[i] <= cap * gewicht[i] / som + 1e-9);
            if (!vol.length) { open.forEach(i => { uit[i] = cap * gewicht[i] / som; }); break; }
            vol.forEach(i => { uit[i] = vraag[i]; }); cap -= vol.reduce((a, i) => a + vraag[i], 0);
            open = open.filter(i => !vol.includes(i));
        }
        return uit;
    };
    /* Anti-replay */
    const replay = (N, W, gezien, s) => s > N ? 'schuif' : s <= N - W ? 'links' : gezien.has(s) ? 'dubbel' : 'nieuw';

    return { speelE, speelD, modeE, modeD, naarBlokken, naarTekst, S1, sbox1, xtime, gmul, SBOX, mixKolom, aesSleutels, aesSpoor, bytes, sha1, sha512, HASH, hmac, opvul, hexs, modpow, modStappen, v6lees, v6lang, v6kort, macLees, macTekst, eui64, solicited, mcMac, v6type, inPrefix, dscpNaam, WRED, wred, emmer, wfq, replay };
})();
if (typeof module !== 'undefined') module.exports = Calc;
