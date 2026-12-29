/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Oefeningen en schema's voor IPv6, MPLS en QoS. */
const zelfdeV6 = g => x => { const r = Calc.v6lees(x); return !!r && r.every((v, i) => v === g[i]); };
const rndMac = () => [pick([0x00, 0x00, 0x08, 0x3c, 0xa4]), rnd(0, 255), rnd(0, 255), rnd(0, 255), rnd(0, 255), rnd(0, 255)];
const rndV6 = () => { const g = [0x2001, 0xdb8, 0, 0, 0, 0, 0, 0]; for (let i = 2; i < 8; i++) if (Math.random() < .5) g[i] = pick([rnd(1, 15), rnd(16, 255), rnd(256, 65535)]); if (g.slice(2).every(x => x)) g[4] = g[5] = 0; return g; };
const bitsKleur = s => [...s].map(b => `<i>${b}</i>`).join('');

Object.assign(TOOLS, {
    /* ---------------- IPV6 ---------------- */
    ipv6: {
        titel: 'IPv6-adressen', icoon: 'globe', topic: 'v6adres',
        sim(el) {
            el.innerHTML = `<div class="velden">${veldRij('IPv6-adres', '<input type="text" data-in="a" value="fe80::2aa:ff:fe28:9c5a" spellcheck="false">')}${veldRij('of een MAC-adres', '<input type="text" data-in="m" value="00-AA-00-28-9C-5A" spellcheck="false">')}</div><div class="uit"></div>`;
            const teken = () => {
                const g = Calc.v6lees($('[data-in="a"]', el).value), m = Calc.macLees($('[data-in="m"]', el).value); let h = '';
                if (g) { const mc = (g[0] >> 8) === 0xff; const sn = Calc.solicited(g); h += `<div class="tabel-vak"><table><tbody><tr><th>Voluit</th><td class="mono">${Calc.v6lang(g)}</td></tr><tr><th>Kort</th><td class="mono"><b>${Calc.v6kort(g)}</b></td></tr><tr><th>Soort</th><td>${Calc.v6type(g)}</td></tr>${mc ? `<tr><th>MAC</th><td class="mono">${Calc.macTekst(Calc.mcMac(g))}</td></tr>` : `<tr><th>Solicited-node</th><td class="mono">${Calc.v6kort(sn)}</td></tr><tr><th>MAC daarvan</th><td class="mono">${Calc.macTekst(Calc.mcMac(sn))}</td></tr>`}</tbody></table></div>`; }
                else h += '<div class="melding fout">Dit is geen geldig IPv6-adres. Tip: maximaal 1 keer ::</div>';
                if (m) { const e = Calc.eui64(m), t = m.map(x => hex(x)); h += `<div class="flow"><div class="flow-stap"><b class="mono">${t.slice(0, 3).join('-')} | ${t.slice(3).join('-')}</b><span>1. knip in 2</span></div><span class="flow-pijl"><x-i n=arrow-right></x-i></span><div class="flow-stap"><b class="mono">${t.slice(0, 3).join('-')}-FF-FE-${t.slice(3).join('-')}</b><span>2. FFFE ertussen</span></div><span class="flow-pijl"><x-i n=arrow-right></x-i></span><div class="flow-stap"><b class="mono">${bin(m[0], 8)} → ${bin(m[0] ^ 2, 8)}</b><span>3. 7e bit omdraaien: ${t[0]} → ${hex(m[0] ^ 2)}</span></div><span class="flow-pijl"><x-i n=arrow-right></x-i></span><div class="flow-stap"><b class="mono">${Calc.v6kort([0xfe80, 0, 0, 0, ...e])}</b><span>link-local</span></div></div>`; }
                else h += '<div class="melding fout">Dit is geen geldig MAC-adres. Vorm: 00-AA-00-28-9C-5A</div>';
                $('.uit', el).innerHTML = h;
            };
            $$('input', el).forEach(i => { i.oninput = teken; }); teken();
        },
        oef: [
            { naam: 'Inkorten', maak() { const g = rndV6(), k = Calc.v6kort(g), l = Calc.v6lang(g); return { vraag: `Schrijf zo **kort** mogelijk:\n**${l}**`, velden: [{ l: 'Kort', a: k, check: x => zelfdeV6(g)(x) && x.trim().length <= k.length }], stappen: ['Haal in elk blok de **voorloopnullen** weg.', `→ ${g.map(x => x.toString(16).toUpperCase()).join(':')}`, 'Vervang de **langste** reeks nullen door **::** (maar 1 keer).', `→ **${k}**`] }; } },
            { naam: 'Voluit', maak() { const g = rndV6(), k = Calc.v6kort(g), l = Calc.v6lang(g), n = k.split('::').join(':').split(':').filter(Boolean).length; return { vraag: `Schrijf **voluit** (8 blokken van 4):\n**${k}**`, velden: [{ l: 'Voluit', a: l, check: x => zelfdeV6(g)(x) && normaal(x).length === 39 }], stappen: k.includes('::') ? [`Je ziet ${n} blokken. Er moeten er 8 zijn. Dus **::** = ${8 - n} blokken met 0000.`, 'Vul elk blok aan tot 4 cijfers.', `→ **${l}**`] : ['Er is geen ::. Vul enkel elk blok aan tot 4 cijfers.', `→ **${l}**`] }; } },
            { naam: 'EUI-64', maak() { const m = rndMac(), g = [0xfe80, 0, 0, 0, ...Calc.eui64(m)], t = m.map(x => hex(x)); return { vraag: `Een host heeft MAC **${t.join('-')}**. Wat is zijn **link-local** adres via EUI-64?`, velden: [{ l: 'FE80::...', a: Calc.v6kort(g), check: zelfdeV6(g) }], stappen: [`Knip in 2: ${t.slice(0, 3).join('-')} | ${t.slice(3).join('-')}`, `Zet FFFE ertussen: ${t.slice(0, 3).join('-')}-**FF-FE**-${t.slice(3).join('-')}`, `7e bit omdraaien: ${t[0]} = ${bin(m[0], 8)} → ${bin(m[0] ^ 2, 8)} = **${hex(m[0] ^ 2)}**`, `Prefix FE80::/64 ervoor: **${Calc.v6kort(g)}**`] }; } },
            { naam: 'Solicited-node + MAC', maak() { const g = [0x2001, 0xdb8, rnd(1, 99), 1, rnd(0, 65535), rnd(0, 65535), rnd(0, 65535), rnd(0, 65535)], s = Calc.solicited(g), l = Calc.v6lang(g), mm = Calc.macTekst(Calc.mcMac(s)); return { vraag: `Adres: **${l}**. Wat is het **solicited-node** adres? En welk **MAC-adres** hoort daarbij?`, velden: [{ l: 'Solicited-node', a: Calc.v6kort(s), check: zelfdeV6(s) }, { l: 'MAC', a: mm, check: x => Calc.macLees(x) && Calc.macTekst(Calc.macLees(x)) === mm }], stappen: [`Neem de laatste **24 bits** (6 hexcijfers): ${l.replace(/:/g, '').slice(-6)}`, `Plak achter FF02::1:FF → **${Calc.v6kort(s)}**`, `MAC: 33-33 + laatste **32 bits** (FF en de 6 cijfers) → **${mm}**`] }; } },
            { naam: 'Welke soort?', maak() {
                const h = () => hex(rnd(1, 65535), 1), V = [[() => `2001:DB8:${h()}::${h()}`, 'Global unicast', '2000::/3 begint met 2 of 3.'], [() => `3FFE:${h()}::1`, 'Global unicast', '2000::/3 begint met 2 of 3.'], [() => `FE80::${h()}:${h()}`, 'Link-local', 'Begint met FE80. Enkel op de eigen link.'], [() => `FD${hex(rnd(0, 255))}:${h()}:${h()}::${h()}`, 'Unique local', 'FC00::/7 begint met FC of FD. Zoals private adressen.'], [() => pick(['FF02::1', 'FF02::2', 'FF05::101', `FF02::1:FF${hex(rnd(0, 255))}:${hex(rnd(0, 65535), 4)}`]), 'Multicast', 'Begint met FF.'], [() => '::1', 'Loopback', '::1 is de host zelf.'], [() => '::', 'Unspecified', ':: = nog geen adres. Bv. bron bij DAD.']];
                const v = pick(V), l = [...new Set(V.map(x => x[1]))];
                return { vraag: `Welk soort adres is **${v[0]()}** ?`, keuze: l, vast: true, juist: l.indexOf(v[1]), stappen: [v[2], `Antwoord: **${v[1]}**`] };
            } },
            { naam: 'Subnetten tellen', maak() { const [a, b, wie] = pick([[32, 48, 'Een ISP heeft een /32. Hoeveel klanten kunnen een /48 krijgen?'], [48, 64, 'Een bedrijf heeft een /48. Hoeveel LAN\'s (/64) kan het maken?'], [56, 64, 'Je krijgt thuis een /56. Hoeveel /64-netwerken kan je maken?'], [48, 52, 'Je deelt een /48 op in /52\'s. Hoeveel krijg je er?'], [48, 56, 'Je deelt een /48 op in /56\'s. Hoeveel krijg je er?'], [12, 32, 'Een RIR heeft een /12. Hoeveel /32\'s kan hij geven?']]); return { vraag: wie, velden: [{ l: 'Aantal', a: 2 ** (b - a), check: x => parseInt(normaal(x).replace(/[.\s]/g, ''), 10) === 2 ** (b - a) }], stappen: [`Aantal bits ertussen: ${b} - ${a} = **${b - a}**`, `2^{${b - a}} = **${getal(2 ** (b - a))}**`] }; } }
        ]
    },

    /* ---------------- ROUTE ---------------- */
    route: {
        titel: 'Welke route wint?', icoon: 'signpost', topic: 'v6rest',
        tabel: (r, raak) => `<div class="tabel-vak"><table><thead><tr><th>Prefix</th><th>Next hop</th><th>Metric</th></tr></thead><tbody>${r.map((x, i) => `<tr class="${i === raak ? 'raak' : ''}"><td class="mono">${Calc.v6kort(x.p)}/${x.l}</td><td>${x.n}</td><td>${x.m}</td></tr>`).join('')}</tbody></table></div>`,
        kies: (r, d) => { let b = -1; r.forEach((x, i) => { if (Calc.inPrefix(d, x.p, x.l) && (b < 0 || x.l > r[b].l || (x.l === r[b].l && x.m < r[b].m))) b = i; }); return b; },
        maakTabel() {
            const a = rnd(1, 0xfff), b = rnd(1, 0xff), d = [0x2001, 0xdb8, a, b, 0, 0, 0, rnd(1, 0xff)], P = (l, g = d) => ({ p: g.map((x, i) => i * 16 >= l ? 0 : x), l, m: pick([10, 20, 50]) }), ander = (i, w) => d.map((x, j) => j === i ? w : x);
            const r = [P(0), P(32)]; if (Math.random() < .75) r.push(P(48)); if (Math.random() < .55) r.push(P(64)); if (Math.random() < .2) r.push(P(128));
            r.push(P(64, ander(3, b + 1))); if (Math.random() < .6) r.push(P(48, ander(2, a + 1)));
            if (Math.random() < .35) { const t = r.filter(x => Calc.inPrefix(d, x.p, x.l)).sort((x, y) => y.l - x.l)[0]; r.push({ p: t.p, l: t.l, m: t.m + 5 }); }
            const s = shuffle(r).map((x, i) => Object.assign(x, { n: 'R' + (i + 1) }));
            return { d, r: s };
        },
        sim(el) {
            let t = this.maakTabel();
            const teken = () => {
                const k = this.kies(t.r, t.d);
                el.innerHTML = `${uitleg(`Bestemming: **${Calc.v6kort(t.d)}**`)}${this.tabel(t.r, k)}<ul class="lijst">${[...t.r].sort((a, b) => b.l - a.l || a.m - b.m).map(x => { const ok = Calc.inPrefix(t.d, x.p, x.l); return `<li>${ok ? '<x-i n=ja></x-i>' : '<x-i n=nee></x-i>'} <span class="mono">${Calc.v6kort(x.p)}/${x.l}</span> ${ok ? 'past' : 'past niet'}${x === t.r[k] ? ' ← <b>langste prefix wint</b>' : ''}</li>`; }).join('')}</ul><button type="button" class="knop licht">Ander voorbeeld</button>`;
                $('button', el).onclick = () => { t = this.maakTabel(); teken(); };
            }; teken();
        },
        oef: [{ naam: 'Kies de next hop', maak() {
            const t = TOOLS.route.maakTabel(), k = TOOLS.route.kies(t.r, t.d), past = t.r.filter(x => Calc.inPrefix(t.d, x.p, x.l)), l = t.r.map(x => x.n);
            return { vraag: `Pakket voor **${Calc.v6kort(t.d)}**. Naar welke next hop gaat het?`, extra: TOOLS.route.tabel(t.r), keuze: l, vast: true, juist: k, stappen: [`Welke prefixen passen? ${past.map(x => `/${x.l} (${x.n})`).join(', ')}`, `Neem de **langste**: /${t.r[k].l}`, ...(past.filter(x => x.l === t.r[k].l).length > 1 ? [`Er zijn er 2 met /${t.r[k].l}. Neem de **laagste metric**: ${t.r[k].m}`] : []), `Antwoord: **${t.r[k].n}**`] };
        } }]
    },

    /* ---------------- MPLS ---------------- */
    mpls: {
        titel: 'MPLS: volg het pakket', icoon: 'tags', topic: 'mplsarch',
        sim(el) {
            const R = ['Cabernet', 'Muscat', 'Merlot', 'Chardonnay'], ROL = ['Ingress', 'Transit', 'Penultimate', 'Egress']; let i = 0, uhp = false;
            const stap = () => {
                const L = uhp ? 0 : null;
                return [
                    { op: 0, t: 'Een gewoon IP-pakket komt binnen bij de **ingress**.', lab: null, ttl: 64, et: '0x0800' },
                    { op: 0, t: '**Push**: filter kiest de FEC. Label **500** erop. TTL 64 - 1 = 63, gekopieerd naar het label.', lab: 500, ttl: 63, et: '0x8847' },
                    { op: 1, t: '**Swap**: Muscat zoekt 500 op en maakt er **600** van. Kijkt niet naar het IP-adres.', lab: 600, ttl: 62, et: '0x8847' },
                    { op: 2, t: uhp ? '**Swap naar label 0** (explicit null). Zo blijven de **EXP-bits** bewaard tot bij de egress.' : '**Pop (PHP)**: Chardonnay had label **3** gevraagd. Merlot haalt het label weg. De TTL gaat terug naar de IP-header.', lab: L, ttl: 61, et: uhp ? '0x8847' : '0x0800' },
                    { op: 3, t: uhp ? '**Pop** bij de egress. Eerst EXP lezen voor de PHB. Dan nog een IP-lookup = **2 lookups**.' : 'De egress ziet gewoon IP. Nog maar **1 lookup**. Maar de EXP-bits zijn weg.', lab: null, ttl: 60, et: '0x0800' }
                ];
            };
            const teken = () => {
                const s = stap()[i];
                el.innerHTML = `${chipRij('php', [['php', 'PHP (label 3)'], ['uhp', 'UHP (label 0)']], uhp ? 'uhp' : 'php')}
                    <div class="routers">${R.map((r, n) => `<div class="router ${n === s.op ? 'aan' : ''}"><span class="r-ico"><x-i n=router></x-i></span><b>${r}</b><small>${ROL[n]}</small></div>${n < 3 ? `<span class="r-link ${[2, 3, 4][n] === i + 1 ? 'aan' : ''}">${n === 2 ? (uhp ? '0' : '3 = pop') : [500, 600][n]}</span>` : ''}`).join('')}</div>
                    ${pakketRij([[`L2 ${s.et}`, 2, 'p'], ...(s.lab === null ? [] : [[`Label ${s.lab} | S=1 | TTL ${s.ttl}`, 3, 'ip']]), [`IP${s.lab === null ? ` TTL ${s.ttl}` : ''}`, 2, 'i'], ['Data', 2.5, 'i']])}
                    <div class="melding" aria-live="polite"><b>Stap ${i + 1} van 5.</b> ${fmt(s.t)}</div>
                    <div class="oef-knoppen"><button type="button" class="knop licht" data-g="-1" ${i ? '' : 'disabled'}>← Vorige</button><button type="button" class="knop" data-g="1" ${i < 4 ? '' : 'disabled'}>Volgende →</button></div>`;
                $$('[data-php]', el).forEach(b => { b.onclick = () => { uhp = b.dataset.php === 'uhp'; teken(); }; });
                $$('[data-g]', el).forEach(b => { b.onclick = () => { i += +b.dataset.g; teken(); }; });
            }; teken();
        },
        oef: [{ naam: 'Lees de labeltabel', maak() {
            const l = shuffle(Array.from({ length: 30 }, (_, i) => i + 16)).slice(0, 6), T = [{ i: l[0], a: 'swap', o: l[3], p: 'Gi0/1' }, { i: l[1], a: 'pop', o: '', p: 'Gi0/2' }, { i: l[2], a: 'untagged', o: '', p: 'Gi0/3' }], x = pick(T), on = pick([null, l[4], l[5]]), st = s => s.length ? `[${s.join(' | ')}] + IP` : 'Gewoon IP';
            const inn = on === null ? [x.i] : [x.i, on], rest = on === null ? [] : [on], uit = x.a === 'swap' ? [x.o, ...rest] : x.a === 'pop' ? rest : [];
            const k = [...new Set([st(uit), st(rest), st([]), st([T[0].o, ...rest]), st(inn), st([T[0].o])])].slice(0, 5);
            return { vraag: `Pakket komt binnen met labels **[${inn.join(' | ')}]** (links = top). Wat gaat buiten?`, extra: `<div class="tabel-vak"><table><thead><tr><th>Label in</th><th>Label uit</th><th>Interface</th></tr></thead><tbody>${shuffle(T).map(r => `<tr><td>${r.i}</td><td>${r.a === 'swap' ? r.o : r.a === 'pop' ? 'pop' : 'untagged'}</td><td>${r.p}</td></tr>`).join('')}</tbody></table></div>`, keuze: k, juist: 0, stappen: [`Kijk enkel naar het **top-label**: ${x.i}`, { swap: `Swap: vervang door **${x.o}**. ${rest.length ? 'Het label eronder blijft staan.' : ''}`, pop: '**Pop**: haal enkel het top-label weg.', untagged: '**Untagged**: haal **alle** labels weg.' }[x.a], `Buiten via ${x.p}: **${st(uit)}**`] };
        } }, { naam: 'Ontleed het label', maak() {
            const lab = rnd(16, 4000), e = rnd(0, 7), s = rnd(0, 1), t = rnd(2, 255), v = lab * 4096 + (e << 9) + (s << 8) + t, b = v.toString(2).padStart(32, '0');
            return { vraag: `MPLS-label in bits. Lees **EXP**, **S** en **TTL**.\n<span class="mono">${b.slice(0, 20)} ${b.slice(20, 23)} ${b.slice(23, 24)} ${b.slice(24)}</span>`, velden: [{ l: 'Label', a: lab }, { l: 'EXP', a: e }, { l: 'S', a: s }, { l: 'TTL', a: t }], stappen: ['Verdeling: **20** label, **3** EXP, **1** S, **8** TTL', `Label ${b.slice(0, 20)} = **${lab}**`, `EXP ${b.slice(20, 23)} = **${e}**`, `S = **${s}** → ${s ? 'dit is het onderste label' : 'er volgt nog een label'}`, `TTL ${b.slice(24)} = **${t}**`] };
        } }, { naam: 'PHP of UHP?', maak() {
            const V = [['De egress vraagt label **3**.', 0, 'Label 3 = implicit null = de voorlaatste router popt.'], ['De egress vraagt label **0**.', 1, 'Label 0 = explicit null = label blijft tot bij de egress.'], ['De **voorlaatste** router haalt het label weg.', 0, 'Penultimate = voorlaatste.'], ['De egress kan de **EXP-bits** nog lezen.', 1, 'Enkel als er nog een label is.'], ['De egress moet **2 lookups** doen.', 1, 'Eerst label, dan IP.'], ['Er is **minder werk** voor de egress.', 0, 'Enkel nog een IP-lookup.']], v = pick(V);
            return { vraag: v[0], keuze: ['PHP', 'UHP'], vast: true, juist: v[1], stappen: [v[2]] };
        } }, { naam: 'RSVP-bericht', maak() {
            const V = [['Vraagt resources, van ingress naar egress', 'Path'], ['Reserveert en geeft het label, van egress naar ingress', 'Resv'], ['Fout bij het vragen, gaat upstream', 'PathErr'], ['Fout bij het reserveren, gaat downstream', 'ResvErr'], ['Ingress breekt het LSP af, gaat downstream', 'PathTear'], ['Reservatie vrijgeven, gaat upstream', 'ResvTear'], ['Controleert of de buur nog leeft (om de 9 s)', 'Hello']], v = pick(V);
            return { vraag: `Welk RSVP-bericht?\n**${v[0]}**`, keuze: V.map(x => x[1]), vast: true, juist: V.indexOf(v), stappen: ['**Path** = downstream (vraag). **Resv** = upstream (reserveer).', 'Err gaat naar **de afzender**: PathErr terug upstream, ResvErr terug downstream.', `Antwoord: **${v[1]}**`] };
        } }]
    },

    /* ---------------- DSCP ---------------- */
    dscp: {
        titel: 'DSCP omrekenen', icoon: 'binary', topic: 'qosclass',
        sim(el) {
            let v = 46, e = 0;
            const W = { DF: 'Default. Best effort.', EF: 'Expedited Forwarding. **Voice**. Priority queue.', VA: 'Voice Admit.', '-': 'Geen standaardnaam.' };
            const teken = () => {
                const b = bin(v, 6), n = Calc.dscpNaam(v), af = /^AF(\d)(\d)$/.exec(n);
                el.innerHTML = `${uitleg('Klik op de bits, of kies een naam.')}<div class="bits">${[...b].map((c, i) => `<button type="button" class="bit ${i < 3 ? 'k1' : i < 5 ? 'k2' : ''}" data-b="${5 - i}" aria-label="DSCP bit ${i + 1}: ${c}">${c}</button>`).join('')}<span class="scheid"></span>${[...bin(e, 2)].map((c, i) => `<button type="button" class="bit k3" data-e="${1 - i}" aria-label="ECN bit ${i + 1}: ${c}">${c}</button>`).join('')}</div>
                    <div class="resultaat"><span>DSCP = <b>${v}</b></span><span>Naam = <b>${n}</b></span><span>ECN = <b>${bin(e, 2)}</b> ${['niet ECN', 'ECN-capabel', 'ECN-capabel', 'congestie!'][e]}</span><span>Hele byte = <b>${v * 4 + e}</b> (0x${hex(v * 4 + e)})</span></div>
                    ${uitleg(af ? `**Klasse ${af[1]}** (${b.slice(0, 3)}) en **drop-kans ${af[2]}** (${b.slice(3, 5)} = ${['', 'laag', 'medium', 'hoog'][af[2]]}). Formule: 8 × ${af[1]} + 2 × ${af[2]} = ${v}` : /^CS/.test(n) ? `Class Selector ${n[2]}: 8 × ${n[2]} = ${v}. Compatibel met IP precedence.` : W[n])}
                    <div class="tabel-vak"><table class="af"><thead><tr><th>Drop-kans</th><th>AF1</th><th>AF2</th><th>AF3</th><th>AF4</th></tr></thead><tbody>${[1, 2, 3].map(d => `<tr><th>${['', 'Laag', 'Medium', 'Hoog'][d]}</th>${[1, 2, 3, 4].map(k => `<td><button type="button" class="chip ${8 * k + 2 * d === v ? 'aan' : ''}" data-v="${8 * k + 2 * d}">AF${k}${d} · ${8 * k + 2 * d}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="chips">${[[46, 'EF · 46'], [0, 'DF · 0'], [8, 'CS1 · 8'], [24, 'CS3 · 24'], [48, 'CS6 · 48']].map(([a, t]) => `<button type="button" class="chip ${a === v ? 'aan' : ''}" data-v="${a}">${t}</button>`).join('')}</div>`;
                $$('[data-b]', el).forEach(x => { x.onclick = () => { v ^= 1 << +x.dataset.b; const i = x.dataset.b; teken(); $(`[data-b="${i}"]`, el).focus(); }; });
                $$('[data-e]', el).forEach(x => { x.onclick = () => { e ^= 1 << +x.dataset.e; teken(); }; });
                $$('[data-v]', el).forEach(x => { x.onclick = () => { v = +x.dataset.v; teken(); }; });
            }; teken();
        },
        oef: [{ naam: 'AF → getal', maak() { const k = rnd(1, 4), d = rnd(1, 3), v = 8 * k + 2 * d; return { vraag: `**AF${k}${d}** = welke DSCP-waarde? Geef ook de 6 bits.`, velden: [{ l: 'Getal', a: v }, { l: '6 bits', a: bin(v, 6), ph: '000000' }], stappen: [`Klasse ${k} = ${bin(k, 3)}`, `Drop-kans ${d} = ${bin(d, 2)}`, `Plak samen met een 0: ${bin(k, 3)} ${bin(d, 2)} 0 = **${bin(v, 6)}**`, `8 × ${k} + 2 × ${d} = **${v}**`] }; } },
            { naam: 'Getal → naam', maak() { const l = [46, 0, 8, 16, 24, 32, 40, 48]; for (let k = 1; k < 5; k++) for (let d = 1; d < 4; d++) l.push(8 * k + 2 * d); const v = pick(l), n = Calc.dscpNaam(v), b = bin(v, 6); return { vraag: `DSCP = **${v}**. Hoe heet deze klasse? (bv. AF11, CS1, EF, DF)`, velden: [{ l: 'Naam', a: n, check: x => { const t = normaal(x); return t === n.toLowerCase() || (n === 'DF' && ['be', 'cs0', 'default'].includes(t)); } }], stappen: [`Binair: ${v} = **${b}**`, /^AF/.test(n) ? `Eerste 3 bits ${b.slice(0, 3)} = klasse ${n[2]}. Volgende 2 bits ${b.slice(3, 5)} = drop ${n[3]}.` : /^CS/.test(n) ? `Laatste 3 bits zijn 000 → Class Selector ${n[2]}.` : n === 'EF' ? '101110 is altijd EF.' : 'Alles 0 = default.', `Antwoord: **${n}**`] }; } },
            { naam: 'Hele ToS-byte', maak() { const [n, v] = pick([['EF', 46], ['AF31', 26], ['AF41', 34], ['AF11', 10], ['CS3', 24]]), e = rnd(0, 3), t = v * 4 + e; return { vraag: `Wireshark toont ToS-byte **0x${hex(t)}**. Wat is de DSCP (getal) en wat zijn de 2 ECN-bits?`, velden: [{ l: 'DSCP', a: v }, { l: 'ECN-bits', a: bin(e, 2), ph: '00' }], stappen: [`0x${hex(t)} = ${bin(t, 8)}`, `Eerste 6 bits: ${bin(v, 6)} = **${v}** (${n})`, `Laatste 2 bits: **${bin(e, 2)}**`] }; } },
            { naam: 'Wie dropt eerst?', maak() { const k = rnd(1, 4), l = [1, 2, 3].map(d => `AF${k}${d}`); const w = rnd(0, 1); return { vraag: `De queue loopt vol. Welk pakket wordt het **${w ? 'laatst' : 'eerst'}** gedropt?`, keuze: l, juist: w ? 0 : 2, stappen: ['Het **tweede** cijfer is de drop-kans.', '3 = hoog = eerst weg. 1 = laag = laatst weg.', `Antwoord: **${l[w ? 0 : 2]}**`] }; } }]
    },

    /* ---------------- TOKEN BUCKET ---------------- */
    bucket: {
        titel: 'Token bucket: policing en shaping', icoon: 'paint-bucket', topic: 'qosphb',
        sim(el) {
            const d = { r: 200, b: 5000 }, pak = [[2, 1500], [4, 1500], [6, 1500], [8, 1500], [10, 1500], [12, 1500], [40, 1000], [42, 1500], [44, 1500], [46, 1500], [48, 1500], [50, 1500]];
            const teken = () => {
                const { police, shape } = Calc.emmer(pak, d.r, d.b), X = t => 98 + t * 6.2, H = L => L / 40;
                const balk = (t, y, L, k) => `<rect x="${X(t)}" y="${y - H(L)}" width="8" height="${H(L)}" rx="2" class="${k}"/>`;
                let s = ''; [['Komt binnen', 50], ['Policing', 120], ['Shaping', 190]].forEach(([t, y]) => { s += `<text x="4" y="${y - 12}" class="sv-k">${t}</text><path d="M98 ${y}H690" class="sv-as"/>`; });
                police.forEach(p => { s += balk(p.in, 50, p.L, 'bk-in') + balk(p.in, 120, p.L, p.uit === null ? 'bk-drop' : 'bk-ok'); });
                shape.forEach(p => { if (p.uit !== null && p.uit < 100) s += balk(p.uit, 190, p.L, p.wacht > .01 ? 'bk-wacht' : 'bk-ok'); });
                for (let t = 0; t <= 80; t += 20) s += `<text x="${X(t)}" y="208" class="sv-k">${t} ms</text>`;
                const dr = police.filter(p => p.uit === null).length, mw = Math.max(...shape.map(p => p.wacht || 0));
                $('.uit', el).innerHTML = `<div class="svg-vak"><svg viewBox="0 0 700 214" role="img" aria-label="Policing dropt ${dr} pakketten, shaping vertraagt ze">${s}</svg></div><div class="legende"><span><i class="bk-ok"></i>meteen door</span><span><i class="bk-drop"></i>gedropt</span><span><i class="bk-wacht"></i>moest wachten</span></div>
                    <div class="resultaat"><span>r = <b>${getal(d.r * 1000)}</b> bytes/s = <b>${getal(d.r * 8 / 1000)}</b> Mbit/s</span><span>b = <b>${getal(d.b)}</b> bytes</span><span>Policing: <b>${dr}</b> weg</span><span>Shaping: max <b>${getal(Math.round(mw * 10) / 10)} ms</b> wachten</span></div>${uitleg('**Policing** gooit weg wat niet past. **Shaping** laat het wachten. Daarom is shaping slecht voor voice: extra delay en jitter.')}`;
            };
            el.innerHTML = `<div class="velden">${veldRij('Vulsnelheid r (gemiddelde)', `<input type="range" data-x="r" min="50" max="800" step="50" value="${d.r}">`)}${veldRij('Diepte b (max burst)', `<input type="range" data-x="b" min="1500" max="10000" step="500" value="${d.b}">`)}</div><div class="uit"></div>`;
            $$('[data-x]', el).forEach(x => { x.oninput = () => { d[x.dataset.x] = +x.value; teken(); }; }); teken();
        },
        oef: [{ naam: 'Past het pakket?', maak() {
            const r = pick([100, 200, 250]), b = pick([4000, 5000, 6000]), X0 = rnd(0, 8) * 250, t = rnd(1, 20), L = pick([1000, 1500, 3000, 4000]), X = Math.min(b, X0 + r * t);
            return { vraag: `Token bucket: b = **${b}** bytes, r = **${getal(r * 1000)}** bytes/s. Er zijn nu **${X0}** tokens. Na **${t} ms** komt een pakket van **${L}** bytes. Hoeveel tokens zijn er dan? En hoeveel blijven er na **policing**?`, velden: [{ l: 'Tokens bij aankomst', a: X }, { l: 'Tokens erna', a: L <= X ? X - L : X }],
                stappen: [`Erbij in ${t} ms: ${getal(r * 1000)} × 0,${String(t).padStart(3, '0')} s = **${r * t}** tokens`, `${X0} + ${r * t} = ${X0 + r * t}${X0 + r * t > b ? `, maar de emmer is vol bij **${b}**` : ''}`, L <= X ? `L = ${L} ≤ ${X} → **past**. Over: ${X} - ${L} = **${X - L}**` : `L = ${L} > ${X} → **past niet**. Policing: drop of remark. Tokens blijven **${X}**`] };
        } }, { naam: 'Hoe lang wachten?', maak() {
            const r = pick([100, 200, 250, 500]), t = rnd(1, 12), X = rnd(0, 6) * 100, L = X + r * t;
            return { vraag: `**Shaping**. Er zijn **${X}** tokens. r = **${getal(r * 1000)}** bytes/s. Een pakket van **${getal(L)}** bytes wil weg. Hoeveel ms moet het wachten?`, velden: [{ l: 'Wachttijd (ms)', a: t }], stappen: [`Tekort: L - X = ${L} - ${X} = **${L - X}** tokens`, `Tijd = tekort / r = ${L - X} / ${getal(r * 1000)} s`, `= **${t} ms**`] };
        } }, { naam: 'Van Mbit/s naar r', maak() {
            const m = pick([0.8, 1.6, 2, 4, 8, 10, 16]);
            return { vraag: `Het SLA geeft een gemiddelde van **${getal(m)} Mbit/s**. Wat is r in **bytes per seconde**?`, velden: [{ l: 'r (bytes/s)', a: m * 125000, check: x => +String(x).replace(/[^\d]/g, '') === m * 125000 }], stappen: [`${getal(m)} Mbit/s = ${getal(m * 1e6)} bit/s`, `Deel door 8: **${getal(m * 125000)}** bytes/s`] };
        } }, { naam: 'Policing of shaping?', maak() {
            const V = [['Te veel verkeer wordt **weggegooid**.', 0], ['Te veel verkeer moet **wachten** in een buffer.', 1], ['Geeft extra **delay en jitter**.', 1], ['Beter voor **voice**.', 0], ['Vlakt bursts af: **geen verlies** zolang de buffer niet vol is.', 1], ['Kan een pakket **remarken** naar een lagere klasse.', 0]], v = pick(V);
            return { vraag: v[0], keuze: ['Policing', 'Shaping'], vast: true, juist: v[1], stappen: ['**Policing** = politie: ingrijpen, weg ermee.', '**Shaping** = vorm geven: later sturen.'] };
        } }]
    },

    /* ---------------- WRED ---------------- */
    wred: {
        titel: 'WRED en ECN', icoon: 'chart-line', topic: 'qosphb',
        sim(el) {
            let q = 30, ecn = false; const K = ['AF13', 'AF12', 'AF11', 'EF'], kl = ['w1', 'w2', 'w3', 'w4'];
            el.innerHTML = `<div class="velden">${veldRij('Pakketten in de queue', '<input type="range" min="0" max="45" value="30">')}<label class="vink"><input type="checkbox"> ECN aan</label></div><div class="uit"></div>`;
            const teken = () => {
                const X = x => 45 + x * 13.5, Y = p => 190 - p * 9;
                let s = `<path d="M45 190H660M45 190V20" class="sv-as"/><path d="M${X(q)} 20V190" class="sv-nu"/><text x="${X(q)}" y="14" class="sv-t">nu: ${q}</text><path d="M${X(40)} 25V190" class="sv-as streep"/><text x="${X(40) + 4}" y="40" class="sv-k">max = 40: 100%</text><text x="4" y="${Y(10) + 4}" class="sv-k">10%</text><text x="8" y="194" class="sv-k">0%</text>`;
                K.forEach((k, i) => { const m = Calc.WRED[k]; s += `<path d="M45 ${190 - i}H${X(m)}L${X(40)} ${Y(10)}" class="wl ${kl[i]}"/><circle cx="${X(q)}" cy="${Y(Math.min(10, Calc.wred(k, q))) - (Calc.wred(k, q) ? 0 : i)}" r="5" class="wd ${kl[i]}"/><text x="${X(m)}" y="207" class="sv-t">${m}</text>`; });
                const a = p => p === 0 ? '<x-i n=ja></x-i> alles door' : p === 100 ? '<x-i n=nee></x-i> alles weg (tail drop)' : `${ecn ? '<x-i n=flag></x-i> markeer ECN = 11' : '<x-i n=dices></x-i> drop'} met kans ${getal(Math.round(p * 10) / 10)}%`;
                $('.uit', el).innerHTML = `<div class="svg-vak"><svg viewBox="0 0 700 212" role="img" aria-label="WRED-grafiek bij ${q} pakketten">${s}</svg></div><div class="tabel-vak"><table><thead><tr><th>Klasse</th><th>Min</th><th>Wat gebeurt er nu?</th></tr></thead><tbody>${K.map((k, i) => `<tr><td><i class="stip ${kl[i]}"></i><b>${k}</b></td><td>${Calc.WRED[k]}</td><td>${a(Calc.wred(k, q))}</td></tr>`).join('')}</tbody></table></div>${uitleg(ecn ? 'Met **ECN** wordt een pakket gemarkeerd in plaats van weggegooid. Boven max wordt er toch gedropt.' : 'Tussen min en max: **willekeurig** droppen. AF13 begint het eerst.')}`;
            };
            $('input[type=range]', el).oninput = e => { q = +e.target.value; teken(); }; $('input[type=checkbox]', el).onchange = e => { ecn = e.target.checked; teken(); }; teken();
        },
        oef: [{ naam: 'Wat gebeurt er?', maak() {
            const k = pick(['AF13', 'AF12', 'AF11']), m = Calc.WRED[k], q = pick([rnd(5, m - 1), rnd(m + 1, 39), rnd(m + 1, 39), rnd(41, 45)]), ecn = Math.random() < .5, j = q < m ? 0 : q > 40 ? 3 : ecn ? 2 : 1;
            return { vraag: `WRED: min voor ${k} = **${m}**, max = **40**. Er staan **${q}** pakketten in de queue. ECN is **${ecn ? 'aan' : 'uit'}**. Wat gebeurt er met een ${k}-pakket?`, keuze: ['Altijd door', 'Willekeurig droppen', 'Willekeurig markeren (ECN = 11)', 'Altijd droppen'], vast: true, juist: j, stappen: [q < m ? `${q} < min (${m}) → niets aan de hand.` : q > 40 ? `${q} > max (40) → tail drop, ook met ECN.` : `${m} < ${q} < 40 → WRED werkt. ECN is ${ecn ? 'aan → **markeren**' : 'uit → **droppen**'}.`] };
        } }, { naam: 'Bereken de kans', maak() {
            const k = pick(['AF13', 'AF12', 'AF11']), m = Calc.WRED[k], q = rnd(m + 1, 39), p = Math.round(10 * Calc.wred(k, q)) / 10;
            return { vraag: `Min = **${m}**, max = **40**, kans bij max = **10%**. De queue is **${q}**. Hoe groot is de drop-kans (in %)? Rond af op 1 cijfer.`, velden: [{ l: 'Kans (%)', a: p }], stappen: [`Hoe ver tussen min en max? (${q} - ${m}) / (40 - ${m}) = ${q - m} / ${40 - m}`, `× 10% = **${getal(p)}%**`] };
        } }]
    },

    /* ---------------- SCHEDULER ---------------- */
    scheduler: {
        titel: 'Queues leegmaken: PQ en WFQ', icoon: 'rows-3', topic: 'qosphb',
        verdeel(v, w, max, cap = 100) { const pq = Math.min(v[0], max === null ? cap : max, cap); return [pq, ...Calc.wfq(v.slice(1), w, cap - pq)]; },
        sim(el) {
            const N = ['Voice (PQ)', 'Video', 'Data', 'Best effort'], v = [20, 50, 60, 60], w = [50, 30, 20]; let pol = true;
            el.innerHTML = `${uitleg('Link = **100 Mbit/s**. Schuif met de vraag per queue.')}<div class="velden">${N.map((n, i) => veldRij(n + (i ? ` (gewicht ${w[i - 1]})` : ''), `<input type="range" data-v="${i}" min="0" max="120" step="5" value="${v[i]}">`)).join('')}<label class="vink"><input type="checkbox" checked> <x-i n=gauge></x-i> Police de priority queue op 15%</label></div><div class="uit"></div>`;
            const teken = () => {
                const u = this.verdeel(v, w, pol ? 15 : null), honger = u.slice(1).some((x, i) => v[i + 1] > 0 && x < 1);
                $('.uit', el).innerHTML = `<div class="stapel">${u.map((x, i) => x > 0 ? `<div class="s${i}" style="width:${x}%">${x >= 8 ? Math.round(x) : ''}</div>` : '').join('')}</div><div class="tabel-vak"><table><thead><tr><th>Queue</th><th>Vraagt</th><th>Krijgt</th></tr></thead><tbody>${N.map((n, i) => `<tr><td><i class="stip s${i}"></i>${n}</td><td>${v[i]}</td><td><b>${getal(Math.round(u[i] * 10) / 10)}</b>${u[i] < v[i] - .05 ? ' <x-i n=triangle-alert></x-i>' : ' <x-i n=ja></x-i>'}</td></tr>`).join('')}</tbody></table></div>${honger ? '<div class="melding fout"><b>Starvation!</b> De priority queue neemt alles. De andere queues krijgen niets.</div>' : uitleg(pol ? 'De PQ gaat **eerst**, maar krijgt max 15%. De rest wordt verdeeld volgens **gewicht**.' : 'De PQ heeft **geen limiet**. Zet voice op 100 en kijk wat er gebeurt.')}`;
            };
            $$('[data-v]', el).forEach(x => { x.oninput = () => { v[+x.dataset.v] = +x.value; teken(); }; }); $('input[type=checkbox]', el).onchange = e => { pol = e.target.checked; teken(); }; teken();
        },
        oef: [{ naam: 'Bereken het deel', maak() {
            const cap = pick([100, 200, 500, 1000]), pq = pick([0, 10, 15]), w = pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [5, 3, 2], [2, 1, 1]]), som = w.reduce((a, b) => a + b), rest = cap * (100 - pq) / 100, i = rnd(0, 2), a = Math.round(10 * rest * w[i] / som) / 10;
            return { vraag: `Link = **${cap} Mbit/s**. ${pq ? `De priority queue gebruikt **${pq}%**. ` : ''}WFQ met gewichten **${w.join(' / ')}** voor queue 1 / 2 / 3. Alle queues zijn vol. Hoeveel Mbit/s krijgt queue **${i + 1}**?`, velden: [{ l: 'Mbit/s', a }], stappen: [...(pq ? [`Eerst de PQ: ${cap} - ${pq}% = **${getal(rest)}** Mbit/s over`] : []), `Som van de gewichten: ${w.join(' + ')} = ${som}`, `${getal(rest)} × ${w[i]} / ${som} = **${getal(a)} Mbit/s**`] };
        } }, { naam: 'Welke scheduler?', maak() {
            const V = [['Altijd eerst leeg. Kan andere queues uithongeren.', 0], ['Kleinste delay voor voice.', 0], ['Verdeelt de bandbreedte volgens gewicht.', 1], ['Klassen met elk een gegarandeerd minimum.', 1], ['Moet je policen op 10 à 15%.', 0]], v = pick(V);
            return { vraag: v[0], keuze: ['PQ / LLQ', '(CB)WFQ / WRR'], vast: true, juist: v[1], stappen: ['**PQ** = voorrang, als een ambulance.', '**WFQ** = eerlijk verdelen volgens gewicht.', '**LLQ** = PQ + CBWFQ samen.'] };
        } }]
    },

    /* ---------------- VOLGORDE ---------------- */
    volgorde: {
        titel: 'Berichten in volgorde', icoon: 'list-ordered', topic: 'ike1',
        oef: [['autoriteit', 'Autoriteit'], ['certificaat', 'Certificaten'], ['secretkey', 'Sessiesleutel'], ['ike1', 'IKE phase 1'], ['ike2', 'IKE phase 2'], ['slaac', 'SLAAC'], ['dhcpv6', 'DHCPv6'], ['pmtud', 'Path MTU'], ['rsvp', 'RSVP-TE'], ['ecn', 'ECN']].map(([id, naam]) => ({ naam, maak() {
            const s = SEQS[id], t = s.stappen.map(([a, b, l]) => a === b ? `**${s.actoren[a]}**: ${l}` : `**${s.actoren[a]} → ${s.actoren[b]}**: ${l}`);
            return { vraag: `Zet in volgorde: **${s.titel}**`, volgorde: t, stappen: s.stappen.map(([a, b, l, u]) => `**${l}**. ${u}`) };
        } }))
    }
});
