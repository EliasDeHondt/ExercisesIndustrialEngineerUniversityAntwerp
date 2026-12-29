/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 29/12/2026
**/

/* Leerstof per onderwerp. Opmaak: **vet**, _{subscript}, ^{superscript}. */

const DELEN = {
    1: { naam: "Netwerkbeveiliging", kleur: "d1" },
    2: { naam: "IPv6", kleur: "d2" },
    3: { naam: "MPLS", kleur: "d3" },
    4: { naam: "QoS / PHB", kleur: "d4" }
};

const TOPICS = [
    /* ---------------- DAG 1 ---------------- */
    {
        id: "cia", deel: 1, dag: 1, icoon: "target", titel: "Aanvallen en CIA",
        kern: "Eerst weet je **welke aanval** er is. Dan kies je **welk middel** helpt.",
        blokken: [
            { type: "tabel", titel: "De 4 aanvallen", kop: ["Aanval", "Wat doet Eve?", "Raakt aan", "Soort"], rijen: [
                ["<x-i n=scissors></x-i> **Onderbreking**", "Maakt iets kapot of onbruikbaar", "Beschikbaarheid", "Actief"],
                ["<x-i n=ear></x-i> **Onderschepping**", "Luistert mee (kabel aftappen)", "Vertrouwelijkheid", "**Passief**"],
                ["<x-i n=pencil></x-i> **Modificatie**", "Onderschept én wijzigt", "Integriteit", "Actief"],
                ["<x-i n=venetian-mask></x-i> **Vervalsing**", "Zet iets vals in het systeem", "Authenticiteit", "Actief"]
            ] },
            { type: "tabel", titel: "Doelen en middelen (CIA + 3)", kop: ["Doel", "Betekenis", "Middel"], rijen: [
                ["**C**onfidentiality", "Alleen Bob kan het lezen", "Encryptie"],
                ["**I**ntegrity", "De data is niet veranderd", "Hash"],
                ["**A**vailability", "De dienst blijft werken", "Bescherming tegen DoS"],
                ["+ Authenticiteit", "Het komt echt van Alice", "Digitale handtekening"],
                ["+ Verantwoording", "Alice kan het niet ontkennen (non-repudiatie)", "Handtekening, protocollen"],
                ["+ Toegangscontrole", "Alleen wie mag, komt binnen", "ACL, Radius, LDAP"]
            ] }
        ],
        punten: [
            "Cryptologie = **cryptografie** (vercijferen) + **cryptoanalyse** (kraken).",
            "**Passieve** aanval: data verandert niet. Moeilijk te detecteren → je moet ze **voorkomen**.",
            "**Actieve** aanval: data verandert wel. Moeilijk te voorkomen → je moet ze **detecteren**.",
            "Vertrouwelijkheid is ook: Eve mag je **netwerkstructuur** niet kennen (verkeersanalyse).",
            "Integriteit werkt alleen als **detectie**. Het voorkomt de wijziging niet."
        ],
        ezel: "Denk aan 4 plaatjes: <x-i n=scissors></x-i> schaar = weg, <x-i n=ear></x-i> oor = meeluisteren, <x-i n=pencil></x-i> potlood = wijzigen, <x-i n=venetian-mask></x-i> masker = vals.",
        fouten: ["Passief = voorkomen. Actief = detecteren. Dit wordt vaak omgedraaid."],
        slides: [[1, 16], [1, 17], [1, 18]], cursus: "16-20"
    },
    {
        id: "symm", deel: 1, dag: 1, icoon: "key", titel: "Symmetrische encryptie",
        kern: "**Eén geheime sleutel K** voor vercijferen én ontcijferen. Snel, maar hoe geef je K veilig door?",
        blokken: [
            { type: "flow", titel: "Het model", stappen: [["P", "klaartekst"], ["E_{K}", "Alice vercijfert met K"], ["C", "over onveilig kanaal"], ["D_{K}", "Bob ontcijfert met zelfde K"], ["P", "klaartekst"]] },
            { type: "tabel", titel: "Confusie en diffusie (Shannon)", kop: ["", "Diffusie", "Confusie"], rijen: [
                ["Verbergt", "de **structuur van de klaartekst**", "het verband met de **sleutel**"],
                ["Hoe", "1 klaartekstbyte beïnvloedt veel cijfertekstbytes", "sleutel zo complex mogelijk in het algoritme brengen"],
                ["Bouwsteen", "permutatie / transpositie", "substitutie (S-box)"]
            ] }
        ],
        punten: [
            "Formules: C = E_{K}(P) en P = D_{K}(C).",
            "Het **algoritme is publiek**. Alleen de **sleutel is geheim**. Voordeel: chips zijn snel en goedkoop te maken.",
            "**Rekenveilig** als: (1) kraken kost meer dan de info waard is, (2) kraken duurt langer dan de info geldig is.",
            "**Brute force** = alle sleutels proberen. Gemiddeld heb je de **helft** nodig. Eén bit extra = dubbel zoveel werk.",
            "**Caesar** = letters opschuiven. Zwak, want de letterfrequentie blijft zichtbaar (statistische analyse).",
            "Goede encryptie = **substituties én transposities**.",
            "**Blokcijfer**: een heel blok tegelijk. **Stroomcijfer**: continu, bv. per byte. Geen opvulling nodig."
        ],
        ezel: "**D**iffusie = **D**ata verspreiden. **C**onfusie = **C**ode (sleutel) verwarrend maken.",
        fouten: ["Zeg nooit dat het algoritme geheim moet zijn. Alleen de sleutel."],
        slides: [[1, 25], [1, 27], [1, 29], [1, 34], [1, 36]], cursus: "21-26"
    },
    {
        id: "modes", deel: 1, dag: 1, icoon: "blocks", titel: "Blokvercijfering: 5 modes", ster: true,
        kern: "Een blokcijfer doet 1 blok. Een **mode** zegt hoe je **veel blokken na elkaar** vercijfert.",
        blokken: [
            { type: "tool", id: "modes" },
            { type: "tabel", titel: "Alles op een rij", kop: ["Mode", "Formule", "Fout in C_{n} raakt", "Plus", "Min"], rijen: [
                ["**ECB**", "C_{i} = E(P_{i})", "alleen P_{n}", "simpel, geen foutpropagatie", "patronen zichtbaar"],
                ["**CBC**", "C_{i} = E(P_{i} ⊕ C_{i-1})", "P_{n} en P_{n+1}", "geen patronen, bulk data", "decryptie-algoritme en padding nodig"],
                ["**CFB**", "C_{i} = P_{i} ⊕ E(C_{i-1})", "P_{n} en de volgende 64/s stukken", "stroomcijfer, enkel E nodig", "foutpropagatie"],
                ["**OFB**", "C_{i} = P_{i} ⊕ O_{i}, met O_{i} = E(O_{i-1})", "alleen P_{n}", "stroomcijfer, op voorhand te berekenen", "niet parallel"],
                ["**CTR**", "C_{i} = P_{i} ⊕ E(teller + i)", "alleen P_{n}", "parallel, op voorhand, enkel E nodig", "teller mag nooit herhalen"]
            ] }
        ],
        punten: [
            "**ECB**: gelijke blokken geven gelijke cijfertekst. Daarom enkel voor **korte** berichten, bv. een sleutel.",
            "**CBC**: het vorige cijferblok gaat via XOR in het volgende. Eerste blok gebruikt een **IV**. Ook gebruikt voor MAC (FIPS PB 113).",
            "**CFB**: de **C**ijfertekst gaat terug. **OFB**: de **O**utput van het blokcijfer gaat terug.",
            "OFB is goed voor een kanaal met ruis, bv. **satelliet**: fouten planten zich niet voort.",
            "**CTR**: 64 bits **nonce** + 64 bits **teller**. Gebruikt bij AES in IPsec. Even veilig als chaining.",
            "CFB, OFB en CTR gebruiken **enkel het encryptie-algoritme**, ook om te ontcijferen. Bij AES is dat sneller.",
            "Padding: [b1 b2 b3 0 0 0 0 5] = 3 databytes en 5 bytes opvulling. De laatste byte zegt hoeveel."
        ],
        ezel: "Kijk naar de letter in het midden: C**B**C = **b**locks, C**F**B = feedback van **C**, **O**FB = feedback van **O**utput, **CTR** = **c**oun**t**e**r**.",
        fouten: ["Bij CBC zijn er **2** blokken fout (P_{n} en P_{n+1}), niet alles erna.", "Bij CTR wordt de teller **vercijferd met K**. De slide schrijft 'teller ⊕ sleutel', maar er is geen XOR met de sleutel."],
        slides: [[1, 38], [1, 39], [1, 40], [1, 41], [1, 42], [1, 44], [1, 46], [1, 49]], cursus: "26-32"
    },
    {
        id: "des", deel: 1, dag: 1, icoon: "key-round", titel: "DES en 3DES", licht: true,
        kern: "DES = 64-bit blokken, **56-bit sleutel**, **16 rondes**. Vandaag **onveilig**: sleutel te kort.",
        blokken: [
            { type: "flow", titel: "Eén DES-ronde (Feistel)", stappen: [["R_{i-1}", "32 bit"], ["Expansie E", "32 → 48 bit"], ["⊕ K_{i}", "48-bit deelsleutel"], ["8 S-boxen", "48 → 32 bit"], ["Permutatie P", "32 bit"], ["⊕ L_{i-1}", "wordt R_{i}"]] },
            { type: "tool", id: "sbox" }
        ],
        punten: [
            "Feistel-kruising: L_{i} = R_{i-1} en R_{i} = L_{i-1} ⊕ F(R_{i-1}, K_{i}).",
            "Drie fasen: **beginpermutatie IP** → **16 rondes** → helften wisselen + **IP^{-1}**.",
            "S-box: bit 1 en 6 = **rij**. Bit 2 tot 5 = **kolom**. Dit is het enige **niet-lineaire** deel.",
            "Sleutel: 64 bit met 8 pariteitsbits = 56 effectief. PC-1 → 2 × 28 bit → shift 1 of 2 → PC-2 → 48 bit.",
            "**Lawine-effect**: 1 bit anders in P of K → ongeveer 32 van de 64 bits anders. Al na ronde 4.",
            "Ontcijferen = zelfde algoritme, **deelsleutels in omgekeerde volgorde**.",
            "**3DES**: C = E_{K3}[ D_{K2}[ E_{K1}[P] ] ]. Effectief 168 bit. Als K1 = K2 = K3 is het gewone DES (compatibel)."
        ],
        ezel: "S-box: de **buitenste** 2 bits kiezen de **rij** (je staat buiten in de rij), de **binnenste** 4 de kolom.",
        fouten: ["De samenvatting van vorig jaar zegt 'DES niet te kennen'. Dat is **niet bevestigd** voor dit jaar. Ken minstens de grote lijnen."],
        slides: [[1, 52], [1, 55], [1, 57], [1, 60], [1, 65], [1, 69], [1, 70]], cursus: "33-42"
    },
    {
        id: "aes", deel: 1, dag: 1, icoon: "shield", titel: "AES", ster: true,
        kern: "AES-128 = 128-bit blok als **4×4 bytes**, **10 rondes**, elke ronde **4 bewerkingen**.",
        blokken: [
            { type: "flow", titel: "Eén AES-ronde", stappen: [["1 SubBytes", "S-box, niet-lineair"], ["2 ShiftRows", "rij n schuift n naar links"], ["3 MixColumns", "matrix in GF(2^{8})"], ["4 AddRoundKey", "XOR met rondesleutel"]] },
            { type: "tool", id: "aes" },
            { type: "tabel", titel: "Sleutel en rondes", kop: ["Sleutel", "Rondes", "Woorden W"], rijen: [["128 bit", "10", "44 (= 11 × 4)"], ["192 bit", "12", "52"], ["256 bit", "14", "60"]] }
        ],
        punten: [
            "Belgisch: **Rijndael** van Rijmen en Daemen (KU Leuven), standaard sinds oktober 2000.",
            "Voor ronde 1 is er al een AddRoundKey. De **laatste ronde heeft geen MixColumns**.",
            "**SubBytes**: byte = 2 × 4 bits. Eerste 4 = rij, laatste 4 = kolom. Bv. 14 → FA.",
            "**MixColumns**: + is XOR. ×1 = zelfde. ×2 = shift links, en bij carry ⊕ 1B. ×3 = ×2 ⊕ ×1.",
            "Waarom GF(2^{8})? De uitkomst moet terug in **1 byte** passen en **omkeerbaar** zijn.",
            "**Sleutelexpansie**: W_{0..3} = de sleutel. Gewoon woord: W_{n} = W_{n-1} ⊕ W_{n-4}. Elk 4e woord gaat eerst door **g**.",
            "**g** = byte-shift links → S-box → ⊕ rondeconstante RC.",
            "**Diffusie**: 1 bit anders → na ronde 1 zijn **4 bytes** anders → na ronde 2 **alle 16 bytes**.",
            "Decryptie: inverse stappen, sleutels omgekeerd. **Niet** identiek aan encryptie (wel bij DES)."
        ],
        ezel: "**S**chuif **S**oep **M**et **A**ardappel = **S**ub, **S**hift, **M**ix, **A**dd.",
        fouten: ["Vergeet niet: laatste ronde **zonder** MixColumns.", "De slide noemt ook blokken van 192 en 256 bit. Dat is Rijndael. In de officiële AES is het blok **altijd 128 bit**."],
        slides: [[1, 73], [1, 76], [1, 77], [1, 79], [1, 80], [1, 81], [1, 82], [1, 84], [1, 85], [1, 87]], cursus: "43-55"
    },
    {
        id: "asymm", deel: 1, dag: 1, icoon: "lock-keyhole", titel: "Asymmetrische encryptie", ster: true,
        kern: "**Twee sleutels** die bij elkaar horen. Wat de ene sluit, opent alleen de andere.",
        blokken: [
            { type: "tabel", titel: "Welke sleutel gebruik ik?", kop: ["Doel", "Alice gebruikt", "Bob gebruikt", "Formule"], rijen: [
                ["<x-i n=lock></x-i> **Vertrouwelijkheid**", "KU_{b} (publiek van **Bob**)", "KR_{b}", "C = E[KU_{b}, P]"],
                ["<x-i n=signature></x-i> **Handtekening**", "KR_{a} (privaat van **Alice**)", "KU_{a}", "C = E[KR_{a}, P]"],
                ["<x-i n=lock></x-i><x-i n=signature></x-i> **Beide**", "eerst KR_{a}, dan KU_{b}", "eerst KR_{b}, dan KU_{a}", "C = E[KU_{b}, E[KR_{a}, P]]"],
                ["<x-i n=lock></x-i><x-i n=signature></x-i> **Beide via hash**", "enkel de hash tekenen", "hash opnieuw berekenen en vergelijken", "C = E[KU_{b}, P || E[KR_{a}, H(P)]]"]
            ] },
            { type: "tool", id: "sleutels" },
            { type: "tabel", titel: "Symmetrisch of asymmetrisch?", kop: ["", "Symmetrisch", "Asymmetrisch"], rijen: [
                ["Sleutels", "1 geheime, gedeeld", "paar: 1 publiek, 1 privaat"],
                ["Snelheid", "snel", "traag (zware wiskunde)"],
                ["Sleutellengte", "128 - 256 bit", "2048 - 4096 bit"],
                ["Steunt op", "substituties en permutaties", "wiskundige functies"],
                ["Probleem", "sleutel veilig verdelen", "rekenwerk, echtheid van publieke sleutel"],
                ["Gebruik", "veel data", "sessiesleutel sturen, handtekenen"]
            ] }
        ],
        punten: [
            "KU = p**U**blieke sleutel. KR = p**R**ivate sleutel. K = symmetrische sleutel.",
            "**Valluikfunctie**: Y = f(X) is makkelijk, X = f^{-1}(Y) is ondoenlijk zonder geheim.",
            "Asymmetrisch is **niet per definitie veiliger**. Het hangt af van sleutellengte en rekenwerk.",
            "Praktijk = **hybride systeem**: asymmetrisch voor de sessiesleutel, symmetrisch voor de data.",
            "**Non-repudiatie**: alleen Alice heeft KR_{a}, dus zij kan niet ontkennen.",
            "Een handtekening alleen is **niet vertrouwelijk**: iedereen heeft KU_{a}.",
            "**RSA** (1977): encryptie, handtekening én sleuteluitwisseling. Steunt op factorisatie van priemgetallen.",
            "Quantumcomputers bedreigen dit: 'store now, decrypt later' → Post Quantum Cryptography."
        ],
        ezel: "**Geheim** voor Bob? Gebruik **Bob** zijn slot (KU_{b}). **Tekenen**? Gebruik je **eigen** pen (KR_{a}).",
        fouten: ["Let op de volgorde bij 'beide': eerst **tekenen** (binnen), dan **vercijferen** (buiten)."],
        slides: [[1, 102], [1, 106], [1, 107], [1, 109], [1, 110], [1, 111]], cursus: "56-68"
    },
    {
        id: "keys", deel: 1, dag: 1, icoon: "book-key", titel: "Sleutels verdelen", ster: true,
        kern: "Hoe weet je dat een publieke sleutel **echt van Alice** is? Er zijn **4 manieren**, van zwak naar sterk.",
        blokken: [
            { type: "tabel", titel: "4 manieren voor publieke sleutels", kop: ["Manier", "Hoe", "Plus", "Min"], rijen: [
                ["1 **Publieke aankondiging**", "gewoon rondsturen", "simpel", "iedereen kan zich voordoen als A"],
                ["2 **Publiek bestand (PKD)**", "telefoonboek van een vertrouwde partij", "veiliger, registratie", "single point of failure"],
                ["3 **Publieke-sleutel-autoriteit**", "live vragen aan autoriteit, 7 berichten", "betrouwbaar in 2 richtingen", "**bottleneck**"],
                ["4 **Certificaten (CA, X.509)**", "sleutel getekend door CA", "**geen contact** met de CA nodig", "intrekken via CRL nodig"]
            ] },
            { type: "seq", id: "autoriteit" },
            { type: "seq", id: "certificaat" },
            { type: "seq", id: "secretkey" },
            { type: "seq", id: "mitm" }
        ],
        punten: [
            "Certificaat: C_{A} = E_{KRauth}[Time, ID_{A}, KU_{a}]. Controleren doe je met **KU_{auth}** van de CA.",
            "**Tijdstempel** = beperkte houdbaarheid. Private sleutel gelekt? Nieuw certificaat + oude op de **CRL**.",
            "**Nonce** = willekeurig getal dat je 1 keer gebruikt. Komt het terug, dan is de ander **echt en live**.",
            "**X.509** wordt gebruikt bij IPsec, SSL/TLS en S/MIME.",
            "Voor geheime (symmetrische) sleutels: eenvoudig sturen is gevoelig voor **man-in-the-middle**.",
            "**KDC**: centrale deelt K_{A} met Alice en K_{B} met Bob, en maakt sessiesleutel K_{S}. Nadeel: inbraakgevoelig."
        ],
        ezel: "4 manieren: **Roepen** (aankondiging) → **Telefoonboek** (PKD) → **Bellen naar loket** (autoriteit) → **Identiteitskaart** (certificaat).",
        fouten: ["Een certificaat is getekend met de **private** sleutel van de CA. Je controleert met de **publieke**."],
        slides: [[1, 101], [1, 114], [1, 115], [1, 117], [1, 118], [1, 119], [1, 120], [1, 121], [1, 122]], cursus: "69-74"
    },
    {
        id: "dh", deel: 1, dag: 1, icoon: "handshake", titel: "Diffie-Hellman", ster: true,
        kern: "Alice en Bob berekenen **elk apart dezelfde sleutel**. De sleutel zelf gaat **nooit** over het net.",
        blokken: [
            { type: "seq", id: "dh" },
            { type: "tool", id: "dh" }
        ],
        punten: [
            "Publiek en voor beiden **gelijk**: priemgetal **q** en **α** (primitieve wortel van q).",
            "Alice kiest geheim X_{A} en stuurt Y_{A} = α^{XA} mod q. Bob doet hetzelfde.",
            "Alice: K = (Y_{B})^{XA} mod q. Bob: K = (Y_{A})^{XB} mod q. Beide zijn α^{XA·XB} mod q.",
            "**Enkel** voor sleuteluitwisseling. Niet voor encryptie of handtekening.",
            "Zwakte: **man-in-the-middle**, want DH controleert niet wie er praat. Daarom moet Y **authentiek** verstuurd worden (IKE doet dat).",
            "Eve ziet q, α, Y_{A} en Y_{B}, maar X terugvinden is ondoenlijk bij grote getallen."
        ],
        ezel: "Verf mengen: iedereen kent geel (α). Alice voegt haar geheime kleur toe, Bob de zijne. Na ruilen en nog eens mengen hebben ze **dezelfde kleur**.",
        fouten: ["De samenvatting zegt dat α 'kan verschillen'. **Fout**: q en α zijn voor beiden gelijk."],
        slides: [[1, 124], [1, 125]], cursus: "75"
    },

    /* ---------------- DAG 2 ---------------- */
    {
        id: "mac", deel: 1, dag: 2, icoon: "stamp", titel: "MAC en hashfuncties", ster: true,
        kern: "Een MAC of hash is een **kleine vingerafdruk** van het bericht. Zo zie je of er iets veranderd is.",
        blokken: [
            { type: "tabel", titel: "MAC of hash?", kop: ["", "MAC", "Hash"], rijen: [
                ["Sleutel nodig?", "**ja**, C_{K}(M)", "**nee**, H(M)"],
                ["Lengte uitvoer", "vast", "vast"],
                ["Omkeerbaar?", "nee", "nee"],
                ["Bewijst afzender?", "ja, alleen A en B hebben K", "nee, iedereen kan h berekenen"]
            ] },
            { type: "tabel", titel: "4 toepassingen van hashing", kop: ["Nr", "Wat stuur je?", "Vertrouwelijk", "Authenticatie", "Handtekening"], rijen: [
                ["**1**", "E_{K}[ M || H(M) ]", "<x-i n=ja></x-i>", "<x-i n=ja></x-i>", "<x-i n=nee></x-i>"],
                ["**2**", "M || E_{K}[ H(M) ] (= MAC)", "<x-i n=nee></x-i>", "<x-i n=ja></x-i>", "<x-i n=nee></x-i>"],
                ["**3**", "M || E_{KRa}[ H(M) ]", "<x-i n=nee></x-i>", "<x-i n=ja></x-i>", "<x-i n=ja></x-i>"],
                ["**4**", "E_{K}[ M || E_{KRa}[ H(M) ] ]", "<x-i n=ja></x-i>", "<x-i n=ja></x-i>", "<x-i n=ja></x-i>"]
            ] }
        ],
        punten: [
            "Berichtauthenticatie: **integriteit** + **identiteit van de zender** (+ volgorde via volgnummers).",
            "3 manieren: heel bericht vercijferen, **MAC**, of **hash**.",
            "MAC-controle: Bob rekent C_{K}(M) opnieuw uit en vergelijkt.",
            "Ook vertrouwelijk? Encryptie **vóór** MAC heeft de voorkeur: Bob controleert eerst en ontcijfert pas daarna.",
            "Eigenschappen hash: elke lengte in, vaste lengte uit, makkelijk te berekenen, **eenrichting**, **botsingbestendig**.",
            "**Zwakke** botsingsbestendigheid: bij gegeven P geen P' met zelfde hash. **Sterke**: geen enkel paar te vinden.",
            "**FIPS PB 113**: MAC = DES in CBC met IV = 0. Het **laatste blok** is de MAC (DAC). Moderner: met AES."
        ],
        ezel: "Zie je **KR_{a}**? Dan is er een **handtekening**. Zie je **K om alles heen**? Dan is het **vertrouwelijk**.",
        fouten: ["Een gewone hash zonder sleutel bewijst niets over de afzender: Eve kan zelf een nieuwe hash maken."],
        slides: [[1, 130], [1, 133], [1, 136], [1, 137], [1, 138], [1, 139], [1, 141]], cursus: "76-80"
    },
    {
        id: "sha", deel: 1, dag: 2, icoon: "fingerprint", titel: "SHA-1 en SHA-2 (SHA-512)",
        kern: "Knip het bericht in blokken. Elk blok gaat door een **compressiefunctie** die de vorige hash meeneemt.",
        blokken: [
            { type: "flow", titel: "Algemene structuur", stappen: [["IV", "startwaarde"], ["f", "+ blok Y_{0}"], ["CV_{1}", "tussenhash"], ["f", "+ blok Y_{1}"], ["…", ""], ["Hash", "laatste CV"]] },
            { type: "tabel", titel: "SHA-1 naast SHA-512", kop: ["", "SHA-1", "SHA-512"], rijen: [
                ["Hashlengte", "**160** bit", "**512** bit"],
                ["Blok", "512 bit", "1024 bit"],
                ["Registers", "5 × 32 bit (A-E)", "8 × 64 bit (a-h)"],
                ["Rondes", "4 × 20 = 80 stappen", "80 rondes"],
                ["Lengteveld", "64 bit (max 2^{64})", "128 bit (max 2^{128})"],
                ["Opvullen tot", "448 mod 512", "896 mod 1024"],
                ["Veilig?", "**nee**, botsingen gevonden", "ja"]
            ] },
            { type: "tool", id: "hash" }
        ],
        punten: [
            "SHA in 4 stappen: (1) **opvulbits** 1000…0, (2) **lengte** toevoegen, (3) **IV** in registers, (4) **compressie** per blok.",
            "Er wordt **altijd** opgevuld, ook als de lengte al past.",
            "SHA-1 stap: E + f_{t}(B,C,D) + S^{5}(A) + W_{t} + K_{t} wordt de nieuwe A. B wordt 30 bits geroteerd.",
            "SHA-1 woorden: W_{0..15} rechtstreeks uit het blok. Daarna XOR van 4 vorige woorden, 1 bit links geroteerd.",
            "SHA-512 ronde: alle woorden schuiven 1 plaats. **6 van de 8** blijven gelijk, alleen **a** en **e** zijn nieuw.",
            "**Ch(e,f,g)** = 'choose': als e = 1 neem f, anders g. **Maj(a,b,c)** = 'majority': de meerderheid wint.",
            "Σ = rotaties naar rechts + XOR. W_{t} = woord uit het bericht. K_{t} = vaste constante.",
            "Na 80 rondes wordt de uitkomst **opgeteld bij de ingang** van dat blok.",
            "SHA-1 is **deprecated**: zie shattered.io. SHA-2 heeft langere hashes."
        ],
        ezel: "**O**ma **L**eest **I**n de **C**afé = **O**pvullen, **L**engte, **I**nitialiseren, **C**omprimeren.",
        fouten: ["Je moet het rondeschema waarschijnlijk niet uit het hoofd tekenen, maar wel **uitleggen wat er gebeurt**."],
        slides: [[1, 142], [1, 145], [1, 146], [1, 147], [1, 148], [1, 155], [1, 156], [1, 157], [1, 159]], cursus: "81-92"
    },
    {
        id: "hmac", deel: 1, dag: 2, icoon: "file-key", titel: "HMAC", ster: true,
        kern: "HMAC = een gewone hash, maar met een **geheime sleutel erin**. Twee keer hashen.",
        blokken: [
            { type: "flow", titel: "Binnenste hash", stappen: [["K^{+}", "sleutel, opgevuld met nullen tot b bits"], ["⊕ ipad", "geeft S_{i}"], ["S_{i} || M", "voor het bericht plakken"], ["Hash", "geeft h (n bits)"]] },
            { type: "flow", titel: "Buitenste hash", stappen: [["K^{+}", "zelfde sleutel"], ["⊕ opad", "geeft S_{o}"], ["S_{o} || h", "h opgevuld tot b bits"], ["Hash", "geeft de **HMAC**"]] }
        ],
        punten: [
            "Formule: **HMAC_{K}(M) = H( S_{o} || H( S_{i} || M ) )**.",
            "S_{i} = K^{+} ⊕ ipad en S_{o} = K^{+} ⊕ opad.",
            "ipad = 00110110 (hex 36), **b/8 = 64 keer** herhaald bij b = 512.",
            "Waarom? Hashfuncties zijn **sneller in software** dan DES, en de code bestaat al.",
            "Een hash heeft geen sleutel. HMAC lost dat op zonder de hashfunctie te wijzigen.",
            "Hashfunctie = **black box**: je kan SHA-1 makkelijk vervangen door SHA-256.",
            "Efficiënter: f(IV, S_{i}) en f(IV, S_{o}) **vooraf berekenen**. Vooral nuttig bij korte berichten.",
            "Gebruikt in **IPsec** (AH, ESP, IKE) en SSL."
        ],
        ezel: "Boterham met 2 sneetjes sleutel: eerst **i**nside (ipad), dan **o**utside (opad).",
        fouten: ["Cursus en slide geven opad = 01011010. In de standaard (RFC 2104) is het **01011100** (hex 5C). Zie 'Opgelet'."],
        slides: [[1, 161], [1, 162], [1, 163], [1, 164]], cursus: "93-94"
    },
    {
        id: "ipsec", deel: 1, dag: 2, icoon: "train-front-tunnel", titel: "IPsec: SA, transport en tunnel", ster: true,
        kern: "IPsec beveiligt IP zelf. **AH** = authenticatie, **ESP** = vertrouwelijkheid, **IKE** = sleutels.",
        blokken: [
            { type: "tabel", titel: "Transport of tunnel?", kop: ["", "Transport mode", "Tunnel mode"], rijen: [
                ["Tussen wie?", "2 **hosts** (end-to-end)", "minstens 1 **gateway / firewall / VPN**"],
                ["IP-header", "originele blijft", "**nieuwe** IP-header ervoor"],
                ["Verkeersanalyse", "mogelijk: IP-adressen zichtbaar", "interne adressen verborgen (met ESP)"],
                ["Private adressen", "nee", "**ja**, bv. 10.x.x.x"],
                ["Laatste stuk", "beveiligd tot de host", "'in the clear' op het lokale net"]
            ] },
            { type: "flow", titel: "Wat bepaalt een SA uniek?", stappen: [["Protocol", "50 = ESP, 51 = AH"], ["SPI", "32-bit nummer"], ["IP-bestemming", "eindpunt van de tunnel"]], plus: true },
            { type: "tool", id: "pakket" }
        ],
        punten: [
            "IPsec zit **tussen laag 3 en 4**. Dus **transparant** voor alle toepassingen.",
            "Werking zit **niet in de header**: te veel opties en geheime parameters. Daarom eerst afspreken in een **SA**.",
            "**SA** = Security Association = afspraak tussen 2 IPsec-nodes. **Unidirectioneel**.",
            "Tunnel in 2 richtingen = **2 SA's**. Een SA is voor AH **of** ESP, nooit allebei.",
            "**SAD** = database met alle SA's. De **SPI** in het pakket wijst naar het juiste record.",
            "**SPD** = soort interne firewall: welk verkeer moet beveiligd worden?",
            "In de SAD: sequence counter, anti-replay window, AH-info, ESP-info, lifetime, mode, path MTU.",
            "Alternatieven: TLS/SSL, OpenVPN, WireGuard."
        ],
        ezel: "**S**PI = **S**leutel van het **S**choenkastje. Het nummer op het pakket zegt welk vakje in de SAD je opent.",
        fouten: ["Twee pakketten mogen dezelfde SPI hebben, als het **eindpunt verschilt**."],
        slides: [[1, 168], [1, 170], [1, 171], [1, 172], [1, 173], [1, 174], [1, 175]], cursus: "95-99"
    },
    {
        id: "ah", deel: 1, dag: 2, icoon: "file-badge", titel: "AH en anti-replay", ster: true,
        kern: "AH bewijst dat **data én header** echt en ongewijzigd zijn. AH **vercijfert niets**.",
        blokken: [
            { type: "pakket", titel: "AH-inkapseling", rijen: [
                { naam: "Origineel", velden: [["IP", 2, "ip"], ["TCP", 1.6, "p"], ["Data", 3, "p"]] },
                { naam: "Transport", velden: [["IP", 2, "ip"], ["AH", 1.4, "ah"], ["TCP", 1.6, "p"], ["Data", 3, "p"]], dek: [["geauthenticeerd (behalve mutable velden)", 0, 4, "auth"]] },
                { naam: "Tunnel", velden: [["Nieuwe IP", 2, "nip"], ["AH", 1.4, "ah"], ["IP", 2, "ip"], ["TCP", 1.6, "p"], ["Data", 3, "p"]], dek: [["geauthenticeerd (behalve mutable velden in nieuwe IP)", 0, 5, "auth"]] }
            ] },
            { type: "tabel", titel: "Velden van de AH-header", kop: ["Veld", "Bits", "Waarvoor"], rijen: [
                ["Next header", "8", "wat volgt er? TCP of IP"],
                ["Payload length", "8", "AH-lengte in 32-bit woorden **min 2**. Bv. 6 - 2 = 4"],
                ["SPI", "32", "welke SA"],
                ["Sequence number", "32", "anti-replay"],
                ["Authentication data", "variabel, bv. 96", "ICV = (stuk van) HMAC"]
            ] },
            { type: "tool", id: "replay" }
        ],
        punten: [
            "ICV = Integrity Check Value. Bv. **HMAC-SHA-1-96**: 160 bits berekend, eerste 96 gebruikt.",
            "HMAC over het hele pakket, **behalve** velden die onderweg wijzigen. Die zet je op **0**.",
            "Mutable velden: **TTL, ToS, flags, fragment offset, header checksum**. Plus het veld authentication data zelf.",
            "**Replay-aanval**: Eve stuurt een echt pakket later opnieuw.",
            "Venster W = 64. N = hoogste geldig nummer. Geldig gebied: **[N-W+1 , N]**.",
            "Rechts van venster (> N): **venster schuift op**. Links: **drop**. Al gezien: **drop**.",
            "Teller start op 0, eerste pakket = 1. Bij 2^{32} moet er een **nieuwe SA** komen."
        ],
        ezel: "**A**H = **A**lles **H**andtekenen, ook de buitenste header. Maar niets verbergen.",
        fouten: ["AH geeft **geen** vertrouwelijkheid.", "Het venster schuift pas op als het pakket **goed geauthenticeerd** is."],
        slides: [[1, 177], [1, 178], [1, 179], [1, 181]], cursus: "100-102"
    },
    {
        id: "esp", deel: 1, dag: 2, icoon: "package", titel: "ESP en SA-combinaties", ster: true,
        kern: "ESP **verpakt en vercijfert** de inhoud. Authenticatie kan erbij, maar **niet voor de buitenste IP-header**.",
        blokken: [
            { type: "pakket", titel: "ESP-inkapseling", rijen: [
                { naam: "Transport", velden: [["IP", 2, "ip"], ["ESP hdr", 1.5, "esp"], ["TCP", 1.5, "enc"], ["Data", 2.4, "enc"], ["ESP trlr", 1.4, "enc"], ["ESP auth", 1.4, "au"]], dek: [["vercijferd", 2, 5, "encb"], ["geauthenticeerd", 1, 5, "auth"]] },
                { naam: "Tunnel", velden: [["Nieuwe IP", 2, "nip"], ["ESP hdr", 1.5, "esp"], ["IP", 1.3, "enc"], ["TCP", 1.3, "enc"], ["Data", 2, "enc"], ["ESP trlr", 1.4, "enc"], ["ESP auth", 1.4, "au"]], dek: [["vercijferd", 2, 6, "encb"], ["geauthenticeerd", 1, 6, "auth"]] }
            ] },
            { type: "tabel", titel: "AH of ESP?", kop: ["", "AH (51)", "ESP (50)"], rijen: [
                ["Vertrouwelijkheid", "<x-i n=nee></x-i>", "<x-i n=ja></x-i>"],
                ["Authenticatie data", "<x-i n=ja></x-i>", "<x-i n=ja></x-i> optioneel"],
                ["Authenticatie buitenste IP-header", "<x-i n=ja></x-i>", "<x-i n=nee></x-i>"],
                ["Anti-replay", "<x-i n=ja></x-i>", "<x-i n=ja></x-i>"]
            ] },
            { type: "tabel", titel: "SA's combineren", kop: ["Manier", "Wat", "Voorbeeld"], rijen: [
                ["**Transport adjacency**", "2 protocollen, beide in transport mode", "ESP (zonder auth) binnen in een AH-SA"],
                ["**Iterated tunneling**", "tunnel in tunnel, andere eindpunten mogelijk", "gateways: AH-tunnel, hosts: ESP transport"],
                ["**Remote access**", "thuiswerker tunnelt tot bedrijfs-firewall", "daarna ESP transport tot de server"]
            ] }
        ],
        punten: [
            "Volgorde: SPI, sequence number, **payload**, padding, pad length, next header, authentication data.",
            "Vercijferd: **payload + padding + pad length + next header**.",
            "Encryptie en authenticatie zijn allebei optioneel, maar **minstens 1** moet aan staan.",
            "Doe altijd **authenticatie bij encryptie**. Anders stuurt Eve valse pakketten die je allemaal moet ontcijferen = **DoS**.",
            "**Padding** om 3 redenen: blokcijfer vol maken, uitlijnen op 32 bit, en echte lengte **verbergen**.",
            "Ontvanger: eerst SPI opzoeken in SAD → dan authenticatie → dan pas ontcijferen.",
            "Waarom ESP in AH? Dan wordt **ook de IP-header** geauthenticeerd."
        ],
        ezel: "E**S**P = **S**troopwafel: header, vulling, trailer. De vulling zie je niet.",
        fouten: ["ESP-auth dekt vanaf de ESP-header tot en met de trailer. **Niet** de IP-header ervoor."],
        slides: [[1, 183], [1, 184], [1, 185], [1, 186]], cursus: "103-105"
    },
    {
        id: "ike1", deel: 1, dag: 2, icoon: "messages-square", titel: "IKE phase 1", ster: true,
        kern: "Phase 1 maakt een **veilig kanaal** (IKE-SA) tussen de 2 nodes. In **6 berichten** (main mode).",
        blokken: [
            { type: "seq", id: "ike1" },
            { type: "flow", titel: "Sleutels na bericht 4", stappen: [["g^{xy}, N_{i}, N_{r}", "beide kanten kennen dit"], ["SKEYID", "master key"], ["SKEYID_d", "voor phase 2"], ["SKEYID_a", "authenticatie IKE"], ["SKEYID_e", "encryptie IKE"]] }
        ],
        punten: [
            "Sleutels manueel invoeren schaalt slecht en is onveilig. **IKE** doet het automatisch.",
            "IKE = **Diffie-Hellman + authenticatie**. Zo stop je man-in-the-middle.",
            "IKE-SA bevat: authenticatiemethode, encryptie, hash, DH-groep, levensduur, sleutels.",
            "Berichten **1-4 zijn 'in the clear'**. Berichten **5-6 zijn vercijferd**.",
            "SKEYID = HMAC(N_{i}, N_{r}, g^{xy}). Alle andere sleutels komen hiervan.",
            "Authenticatie: **preshared key**, **certificaten / handtekening**, of public key encryptie.",
            "Beschermt tegen **DoS** (cookies), **man-in-the-middle** en **replay** (nonces).",
            "**Aggressive mode**: 3 berichten, sneller, maar **identiteit niet beschermd**.",
            "UDP poort **500** of **4500**. Phase 1 gebeurt bv. 1× per dag: zwaar rekenwerk."
        ],
        ezel: "3 paren: **V**oorstel (1-2), **S**leutel (3-4), **W**ie ben je (5-6). '**V**oor **S**leutels **W**achten'.",
        fouten: ["Na bericht 4 is er al een sleutel, maar je weet nog **niet met wie** je praat. Dat komt in 5 en 6.", "x en y zijn de **private** DH-waarden. De samenvatting schrijft per ongeluk 'publieke'."],
        slides: [[1, 190], [1, 192], [1, 193], [1, 195], [1, 196], [1, 197], [1, 198], [1, 200], [1, 201]], cursus: "106-112"
    },
    {
        id: "ike2", deel: 1, dag: 2, icoon: "key-square", titel: "IKE phase 2 en PFS", ster: true,
        kern: "Phase 2 maakt de **echte IPsec-SA's** voor je data. **Quick mode**, 3 berichten, binnen het veilige kanaal.",
        blokken: [
            { type: "seq", id: "ike2" },
            { type: "tabel", titel: "Phase 1 of phase 2?", kop: ["", "Phase 1", "Phase 2"], rijen: [
                ["Maakt", "**IKE-SA** (1×, bidirectioneel)", "**IPsec-SA's** (per richting)"],
                ["Berichten", "6 (main) of 3 (aggressive)", "3 (quick mode)"],
                ["Bescherming", "pas vanaf bericht 5", "alles, via de IKE-SA"],
                ["Hoe vaak", "bv. 1× per dag", "elke paar minuten"],
                ["Werk voor CPU", "zwaar", "licht (zonder PFS)"]
            ] },
            { type: "tabel", titel: "Met of zonder PFS", kop: ["", "Met PFS", "Zonder PFS"], rijen: [
                ["Nieuwe Diffie-Hellman?", "**ja**, extra veld KE", "nee"],
                ["KEYMAT", "HMAC(SKEYID_d, **g^{qmxy}**, protocol, SPI, N_{i}, N_{r})", "HMAC(SKEYID_d, protocol, SPI, N_{i}, N_{r})"],
                ["Gevolg", "oude sleutel gelekt = nieuwe blijft veilig", "sneller, maar minder veilig"]
            ] }
        ],
        punten: [
            "**PFS** = Perfect Forward Secrecy: nieuwe sleutel heeft **geen relatie** met de vorige.",
            "Nadeel van PFS: zware exponentberekening, dus meer CPU.",
            "Na bericht 2 kunnen beide kanten sleutels maken: **1 per richting**.",
            "ESP **én** AH gevraagd? Dan **4 sleutels**: 2 voor ESP, 2 voor AH.",
            "Voor data van A naar B staat **SPI_{B}** in de formule (en omgekeerd).",
            "Na phase 2 vertrekt pas de echte data door de IPsec-tunnel."
        ],
        ezel: "Phase **1** = **1** kanaal om te praten. Phase **2** = SA's in **2** richtingen voor data.",
        fouten: ["Phase 2 geeft de IPsec-SA. Phase 1 geeft **alleen** de IKE-SA."],
        slides: [[1, 203], [1, 204], [1, 205], [1, 206], [1, 207], [1, 208], [1, 209], [1, 210]], cursus: "113-115"
    },

    /* ---------------- DAG 3 ---------------- */
    {
        id: "v6waarom", deel: 2, dag: 3, icoon: "globe", titel: "Waarom IPv6?", ster: true,
        kern: "IPv4-adressen zijn **op** en routingtabellen zijn **te groot**. IPv6 lost beide op met **128 bits**.",
        blokken: [
            { type: "tabel", titel: "IPv4 naast IPv6", kop: ["", "IPv4", "IPv6"], rijen: [
                ["Adres", "32 bit", "**128 bit**"],
                ["Header", "variabel, met checksum en opties", "**vast 40 bytes**, geen checksum, extension headers"],
                ["Fragmentatie", "routers en zender", "**enkel de zender**"],
                ["Adres → MAC", "ARP met broadcast", "**Neighbor Solicitation** met multicast"],
                ["Broadcast", "ja", "**nee**, wel multicast"],
                ["Instellen", "manueel of DHCP", "ook **automatisch** (SLAAC)"],
                ["IPsec", "optioneel", "voorzien (vereist volgens cursus)"],
                ["QoS", "ToS", "Traffic Class + **Flow Label**"],
                ["Groepen", "IGMP", "**MLD**"],
                ["DNS", "A-record", "**AAAA**-record"],
                ["Minimum pakket", "576 bytes", "**1280 bytes**"]
            ] }
        ],
        punten: [
            "**Hiërarchisch**: /3 globaal → /12 RIR → /32 ISP → /48 bedrijf → /64 LAN → /128 adres.",
            "**Route aggregation**: de ISP kondigt alleen zijn **/32** aan. Zo blijft de routingtabel klein.",
            "**Multihoming**: verbonden met 2 of meer ISP's = betrouwbaar. Een host heeft dan meerdere adressen.",
            "**NAT niet meer nodig** → terug echte end-to-end verbinding.",
            "**Makkelijk hernummeren**: router stuurt nieuwe prefix, hosts volgen vanzelf.",
            "**Mobile IP**: verplaatsen zonder verbinding te verliezen.",
            "Routing: RIPng (FF02::9), OSPFv3, IS-IS, MP-BGP."
        ],
        ezel: "Prefixen: **3 - 12 - 32 - 48 - 64**. Denk aan een postadres: land, regio, stad, straat, huis.",
        fouten: ["IPv6 heeft **geen** broadcast. Schrijf altijd multicast."],
        slides: [[2, 11], [2, 20], [2, 21], [2, 24], [2, 25], [2, 27], [2, 31]], cursus: "116-127"
    },
    {
        id: "v6header", deel: 2, dag: 3, icoon: "file-text", titel: "IPv6-header en extension headers", ster: true,
        kern: "De basisheader is **vast en simpel**. Al het extra zit in **extension headers** erachter.",
        blokken: [
            { type: "pakket", titel: "IPv6-basisheader (40 bytes)", rijen: [
                { naam: "Rij 1", velden: [["Version 4b", 1.4, "ip"], ["Traffic Class 8b", 2.2, "au"], ["Flow Label 20b", 4.4, "esp"]] },
                { naam: "Rij 2", velden: [["Payload Length 16b", 4, "p"], ["Next Header 8b", 2, "ah"], ["Hop Limit 8b", 2, "nip"]] },
                { naam: "Rij 3", velden: [["Source Address 128 bit", 8, "i"]] },
                { naam: "Rij 4", velden: [["Destination Address 128 bit", 8, "i"]] }
            ] },
            { type: "tabel", titel: "Wat veranderde er?", kop: ["Weg", "Nieuwe naam", "Nieuw"], rijen: [
                ["Header length (IHL)", "ToS → **Traffic Class**", "**Flow Label**"],
                ["Identification, Flags, Fragment offset", "Total length → **Payload Length**", ""],
                ["Header checksum", "TTL → **Hop Limit**", ""],
                ["Options + padding", "Protocol → **Next Header**", ""]
            ] },
            { type: "tabel", titel: "Volgorde extension headers", kop: ["Nr", "Header", "Waarde"], rijen: [
                ["1", "**Hop-by-Hop** options", "0"], ["2", "**Destination** options", "60"], ["3", "**Routing**", "43"],
                ["4", "**Fragment**", "44"], ["5", "**AH / ESP**", "51 / 50"], ["6", "Upper layer: TCP / UDP / ICMPv6", "6 / 17 / 58"]
            ] }
        ],
        punten: [
            "**Next Header** maakt een **ketting**: elke header zegt wat er daarna komt.",
            "Extension headers zijn uitgelijnd op **64 bit** en worden **alleen door de bestemming** gelezen. Uitzondering: Hop-by-Hop.",
            "**Routing header**: lijst van tussenrouters. Bij elke stap wordt het bestemmingsadres gewisseld en 'segments left' daalt met 1.",
            "**Fragment header**: enkel de **bron** fragmenteert, nooit een router.",
            "Geen checksum meer: routers moeten hem niet bij elke hop herberekenen → sneller.",
            "**ICMPv6** doet meer dan bij IPv4: Neighbor Discovery, Path MTU, MLD. Checksum is daar **verplicht**.",
            "Op Ethernet: type **0x86DD**."
        ],
        ezel: "**H**et **D**ier **R**ent **F**el **A**chter **U** = **H**op-by-hop, **D**estination, **R**outing, **F**ragment, **A**H/ESP, **U**pper.",
        fouten: ["Payload Length telt **zonder** de 40 bytes basisheader. Total Length bij IPv4 was mét header."],
        slides: [[2, 15], [2, 34], [2, 35], [2, 36], [2, 37], [2, 38], [2, 39], [2, 40]], cursus: "120, 128-133"
    },
    {
        id: "v6adres", deel: 2, dag: 3, icoon: "house", titel: "IPv6-adressen en EUI-64", ster: true,
        kern: "8 groepen van 16 bit. Eerste helft = **netwerk**, tweede helft = **interface**.",
        blokken: [
            { type: "tabel", titel: "Herken het adres aan het begin", kop: ["Begint met", "Soort", "Bereik", "Lijkt op IPv4"], rijen: [
                ["**2** of **3** (2000::/3)", "Global unicast (GUA)", "hele internet", "publiek adres"],
                ["**FE80**::", "Link-local (LLA)", "1 link, nooit gerouteerd", "169.254.x.x"],
                ["**FC / FD** (FC00::/7)", "Unique local (ULA)", "eigen organisatie", "10.x.x.x"],
                ["**FEC0**::", "Site-local, **afgeschaft**", "site", "10.x.x.x"],
                ["**FF**", "Multicast", "zie scope", "224.x.x.x"],
                ["**::1**", "Loopback", "eigen toestel", "127.0.0.1"],
                ["**::**", "Unspecified", "'ik heb nog geen adres'", "0.0.0.0"]
            ] },
            { type: "pakket", titel: "Opbouw", rijen: [
                { naam: "GUA", velden: [["Global routing prefix 48", 4.8, "ip"], ["Subnet 16", 1.8, "au"], ["Interface ID 64", 6.4, "i"]] },
                { naam: "ULA", velden: [["FD 8", 1, "nip"], ["Global ID 40 (random)", 3.8, "ah"], ["Subnet 16", 1.8, "au"], ["Interface ID 64", 6.4, "i"]] },
                { naam: "LLA", velden: [["FE80 10", 1, "nip"], ["nullen 54", 5.6, "p"], ["Interface ID 64", 6.4, "i"]] }
            ] },
            { type: "tool", id: "ipv6" }
        ],
        punten: [
            "**Inkorten**: voorloopnullen weg, en **1 keer** een reeks nullen als **::**.",
            "Prefix schrijf je als CIDR: 2031:0:130F::/64. Er zijn geen subnetmaskers.",
            "**EUI-64**: MAC in 2 knippen → **FFFE** ertussen → **7e bit omdraaien** (00 wordt 02).",
            "Voorbeeld: 00-90-27-17-FC-0F → 0290:27FF:FE17:FC0F.",
            "Nadeel van EUI-64: je bent altijd herkenbaar = **privacy**. Oplossing: willekeurig ID (RFC 3041).",
            "**Link-local** maakt elke interface **altijd zelf**. Nodig voor Neighbor Discovery.",
            "**ULA** heeft een willekeurig Global ID van 40 bit → kleine kans op dubbele prefix.",
            "In een URL: tussen haakjes: http://[2001:1::1]:8080/."
        ],
        ezel: "**FE80** = '**F**ysiek **E**igen link'. **FD** = '**F**irma **D**omein'. **FF** = '**F**an**F**are': iedereen in de groep hoort het.",
        fouten: [":: mag maar **1 keer**, anders weet je niet hoeveel nullen waar horen.", "Alleen nullen **vooraan** weg. 09C0 wordt 9C0, niet 9C."],
        slides: [[2, 43], [2, 45], [2, 47], [2, 50], [2, 51], [2, 53], [2, 55], [2, 56], [2, 58]], cursus: "134-142"
    },
    {
        id: "v6mc", deel: 2, dag: 3, icoon: "megaphone", titel: "Multicast, anycast, solicited-node", ster: true,
        kern: "**Unicast** = 1 ontvanger. **Multicast** = de hele groep. **Anycast** = de **dichtstbijzijnde** van de groep.",
        blokken: [
            { type: "tabel", titel: "Bekende multicastgroepen", kop: ["Adres", "Wie luistert?"], rijen: [
                ["**FF02::1**", "alle **nodes** op de link"], ["**FF02::2**", "alle **routers** op de link"], ["**FF05::2**", "alle routers in de site"],
                ["**FF02::9**", "RIPng-routers"], ["**FF02::1:2**", "DHCPv6-servers en relay agents"], ["**FF02::1:FFxx:xxxx**", "solicited-node van 1 adres"]
            ] },
            { type: "pakket", titel: "Multicastadres", rijen: [{ naam: "FF..", velden: [["FF 8", 1.4, "nip"], ["Flags 4", 1.4, "au"], ["Scope 4", 1.4, "ah"], ["Group ID 112", 6, "i"]] }] },
            { type: "flow", titel: "Van adres naar solicited-node naar MAC", stappen: [["FE80::2AA:FF:FE**28:9C5A**", "neem de laatste **24 bit**"], ["FF02::1:FF**28:9C5A**", "plak achter FF02::1:FF"], ["33-33-**FF-28-9C-5A**", "33-33 + laatste **32 bit**"]] }
        ],
        punten: [
            "Scope: 1 = interface, **2 = link**, 5 = site. Flag 0 = vast ('well-known'), 1 = tijdelijk.",
            "Multicast is **nooit** een bronadres.",
            "**Waarom solicited-node?** ARP stoort iedereen. Hier luistert alleen wie dezelfde laatste 24 bits heeft.",
            "Elke node luistert naar FF02::1 en naar de solicited-node van **elk** eigen unicast- en anycastadres. Routers ook naar FF02::2.",
            "**Anycast** ziet eruit als een gewoon unicastadres. Bv. subnet-router anycast = prefix + allemaal nullen.",
            "Dichtstbij = volgens **routing**, niet in kilometers. Enkel als bestemming. Vergelijk: bellen naar 112.",
            "Host heeft: link-local, GUA/ULA, ::1, FF02::1, solicited-node(s) en andere groepen."
        ],
        ezel: "MAC van multicast: **33-33** en dan de laatste **32** bits. Drie, drie, twee-en-dertig.",
        fouten: ["Solicited-node gebruikt **24** bits. De MAC-mapping gebruikt **32** bits. Niet verwisselen."],
        slides: [[2, 60], [2, 61], [2, 63], [2, 64], [2, 67], [2, 71], [2, 72], [2, 76]], cursus: "143-149"
    },
    {
        id: "nd", deel: 2, dag: 3, icoon: "radar", titel: "Neighbor en Router Discovery", ster: true,
        kern: "Buren en routers vinden met **ICMPv6** en multicast. Dit vervangt ARP.",
        blokken: [
            { type: "tabel", titel: "De 5 berichten", kop: ["Type", "Bericht", "Betekent", "Naar"], rijen: [
                ["133", "**RS** Router Solicitation", "Is hier een router?", "FF02::2"],
                ["134", "**RA** Router Advertisement", "Ik ben router. Hier is de prefix.", "FF02::1 of unicast"],
                ["135", "**NS** Neighbor Solicitation", "Wat is jouw MAC?", "solicited-node"],
                ["136", "**NA** Neighbor Advertisement", "Dit is mijn MAC.", "unicast (bij DAD: FF02::1)"],
                ["137", "**Redirect**", "Er is een betere router.", "unicast"]
            ] },
            { type: "seq", id: "ns" },
            { type: "seq", id: "dad" }
        ],
        punten: [
            "**Hop Limit = 255**. Een ander getal? Dan kwam het via een router → weggooien. Bescherming tegen aanvallen van buiten.",
            "**Neighbor cache** = de ARP-cache van IPv6.",
            "**DAD** = Duplicate Address Detection: vraag naar je **eigen** adres. Bron is **::**. Geen antwoord = adres is vrij.",
            "RS: bron = :: of link-local. MAC-bestemming = 33-33-00-00-00-02. Maximaal **3 keer**.",
            "RA: periodiek naar FF02::1, of als antwoord op RS.",
            "In een RA: hop limit, **M-** en **O-flag**, router lifetime, reachable time, retrans timer, prefixen, MTU."
        ],
        ezel: "Nummers op volgorde **133 → 137**: **R**outer vraag, **R**outer antwoord, **N**eighbor vraag, **N**eighbor antwoord, **R**edirect.",
        fouten: ["FF02::2 is het **L3**-adres van de RS. De samenvatting zegt per ongeluk L2. L2 = 33-33-00-00-00-02."],
        slides: [[2, 64], [2, 80], [2, 81], [2, 82], [2, 84], [2, 85], [2, 86]], cursus: "150-157"
    },
    {
        id: "auto", deel: 2, dag: 3, icoon: "settings", titel: "Autoconfiguratie en DHCPv6", ster: true,
        kern: "Een host maakt **zelf** zijn adres: prefix van de router + eigen interface-ID. Soms helpt DHCPv6.",
        blokken: [
            { type: "seq", id: "slaac" },
            { type: "tabel", titel: "M-flag en O-flag in de RA", kop: ["M", "O", "Wat doet de host?"], rijen: [
                ["0", "0", "**Stateless (SLAAC)**: alles uit RA"],
                ["0", "1", "SLAAC voor adres, **DHCPv6 enkel voor extra info** (DNS)"],
                ["1", "(1)", "**Stateful**: DHCPv6 geeft ook adressen"],
                ["geen RA", "", "host probeert **DHCPv6**"]
            ] },
            { type: "tijdlijn", titel: "Levensloop van een adres", stukken: [["Tentative", "DAD bezig", "d4"], ["Preferred", "normaal gebruik", "d2"], ["Deprecated", "enkel bestaande sessies", "d3"], ["Invalid", "niet meer bruikbaar", "d0"]], valid: [1, 3] },
            { type: "seq", id: "dhcpv6" }
        ],
        punten: [
            "**Valid = preferred + deprecated**. Valid lifetime ≥ preferred lifetime.",
            "Stap 1: link-local (FE80 + interface-ID) en DAD. Dubbel? Dan **stopt** autoconfiguratie.",
            "Stap 2: RS → RA. Per prefix met A-flag: adres = **/64 prefix + interface-ID**, opnieuw DAD.",
            "Stap 3: M- of O-flag = 1? Dan DHCPv6.",
            "**Renumbering**: RA bevat oude én nieuwe prefix. Lifetime van de oude daalt. Bestaande sessies blijven werken. DNS wel aanpassen!",
            "DHCPv6: **Solicit, Advertise, Request, Reply**. IPv4: Discover, Offer, Request, Ack (DORA).",
            "DHCPv6 naar **FF02::1:2**. Geen server op het subnet? Dan stuurt een **relay agent** door."
        ],
        ezel: "**M** = **M**ijn adres komt van DHCP. **O** = enkel de **O**verige info. DHCPv6 = **SARR**.",
        fouten: ["Autoconfiguratie is voor **hosts**. Een router moet je zelf instellen (behalve link-local)."],
        slides: [[2, 88], [2, 89], [2, 90], [2, 91], [2, 92], [2, 93], [2, 94], [2, 97], [2, 98]], cursus: "158-162"
    },
    {
        id: "v6rest", deel: 2, dag: 3, icoon: "signpost", titel: "Path MTU, DNS, MLD, routing, overgang",
        kern: "Vijf korte stukjes die samen het IPv6-verhaal afmaken.",
        blokken: [
            { type: "seq", id: "pmtud" },
            { type: "tool", id: "route" },
            { type: "tabel", titel: "Van IPv4 naar IPv6: 4 strategieën", kop: ["Strategie", "Kern"], rijen: [
                ["**Dual-stack**", "routers doen IPv4 én IPv6 naast elkaar"], ["**IPv6-over-IPv4 tunnels**", "IPv6-eilanden over een IPv4-backbone"],
                ["**Dedicated links**", "aparte verbinding voor IPv6"], ["**Over IPv4-MPLS**", "labels vervoeren IPv6, de kern merkt niets"]
            ] }
        ],
        punten: [
            "**Path MTU**: router fragmenteert niet. Hij **dropt** en stuurt ICMPv6 type 2 '**Packet Too Big**' met de MTU van de volgende link.",
            "Minimum MTU IPv6 = **1280**. Groter dan 64 KB = **jumbogram** via Hop-by-Hop header.",
            "**DNS**: AAAA = naam → adres. PTR in **ip6.arpa** = adres → naam, per hexcijfer omgekeerd. A6 = experimenteel.",
            "**MLD** = IGMPv2 voor IPv6. Query (130), Report (131), Done (132). Router weet of er **minstens 1** luisteraar is.",
            "**Routing**: langste prefix wint. Volgorde: host route /128 → langste netwerkprefix → default ::/0.",
            "Even lang? Dan **laagste metric**. Geen route? Router stuurt ICMPv6 Destination Unreachable."
        ],
        ezel: "MLD: **Q**uery = 'wie luistert?', **R**eport = 'ik!', **D**one = 'ik stop'.",
        fouten: ["Bij IPv4 mag een router wél fragmenteren. Bij IPv6 **nooit**."],
        slides: [[2, 100], [2, 101], [2, 103], [2, 104], [2, 106], [2, 108], [2, 109], [2, 112]], cursus: "163-166"
    },
    {
        id: "mplswaarom", deel: 3, dag: 3, icoon: "milestone", titel: "MPLS: waarom en troeven", ster: true,
        kern: "MPLS combineert **vaste paden** (zoals ATM) met de **flexibiliteit van IP**.",
        blokken: [
            { type: "tabel", titel: "Connection-less of connection-oriented?", kop: ["", "CL (IP)", "CO (ATM, MPLS)"], rijen: [
                ["Vooraf pad?", "nee, gewoon versturen", "**ja**, eerst pad opzetten"], ["QoS", "best effort, geen garantie", "gegarandeerd bij setup"], ["Voorbeeld", "IPv4, IPv6", "ATM, MPLS-LSP"]
            ] },
            { type: "tabel", titel: "De 4 troeven", kop: ["Troef", "Kern"], rijen: [
                ["1 **CO QoS support**", "pad vooraf controleren, routers **reserveren** resources"],
                ["2 **Traffic engineering**", "verkeer spreiden over **alle** links, ook niet-optimale paden"],
                ["3 **VPN support**", "klanten **gescheiden door labels** (geen encryptie!)"],
                ["4 **Multiprotocol**", "Ethernet, IPv4, IPv6, ATM…"]
            ] },
            { type: "tabel", titel: "Klassieke IGP of MPLS?", kop: ["", "Klassiek IGP (OSPF)", "MPLS"], rijen: [
                ["Pad", "1 optimaal pad voor iedereen", "per flow (FEC) een eigen pad (LSP)"],
                ["Bij congestie", "metric verhogen → **alles** verschuift → nieuw probleem elders", "**enkele flows** krijgen ander LSP"],
                ["Links", "sommige overvol, andere leeg", "gelijkmatig belast"]
            ] }
        ],
        punten: [
            "Oorspronkelijk doel: snelle lookup **in hardware**, zoals ATM. Oude routers deden dat in de CPU.",
            "Toen kwamen **L3-switches**: even snel. MPLS leek overbodig, maar had **andere troeven**.",
            "Isochroon verkeer: voice wil lage **constante delay**, video wil ook veel bandbreedte.",
            "DiffServ geeft **geen garantie**. IntServ is te complex en schaalt niet. MPLS vult dat gat in een beperkt domein.",
            "MPLS-VPN ≠ IPsec-VPN. MPLS scheidt klanten, maar **vercijfert niet**. IPsec erover kan wel.",
            "Nu: overgang naar **SD-WAN**. MPLS = underlay van provider, SD-WAN = slimme overlay die per applicatie een pad kiest."
        ],
        ezel: "Troeven = **Q**uick **T**rains **V**ia **M**echelen: **Q**oS, **T**raffic engineering, **V**PN, **M**ultiprotocol.",
        fouten: ["Snelheid is **niet meer** de reden om MPLS te gebruiken."],
        slides: [[3, 8], [3, 11], [3, 14], [3, 17], [3, 19], [3, 20], [3, 21], [3, 70]], cursus: "167-174"
    },

    /* ---------------- DAG 4 ---------------- */
    {
        id: "mplsarch", deel: 3, dag: 4, icoon: "tags", titel: "MPLS: labels en forwarding", ster: true,
        kern: "Aan de rand krijgt een pakket een **label**. Binnenin kijken routers **alleen naar dat label**.",
        blokken: [
            { type: "tool", id: "mpls" },
            { type: "pakket", titel: "MPLS-label (32 bit), tussen L2 en L3", rijen: [
                { naam: "Label", velden: [["Label 20", 5, "ip"], ["EXP 3", 1.3, "au"], ["S 1", 0.9, "ah"], ["TTL 8", 2, "nip"]] },
                { naam: "Frame", velden: [["L2 0x8847", 2.2, "p"], ["MPLS top (S=0)", 2.3, "esp"], ["MPLS bottom (S=1)", 2.5, "ip"], ["IP", 2.2, "i"]] }
            ] },
            { type: "tabel", titel: "Speciale labels", kop: ["Label", "Naam", "Betekenis"], rijen: [
                ["**0**", "IPv4 Explicit NULL", "UHP: egress popt zelf, EXP-bits blijven zichtbaar"], ["1", "Router Alert", "verplicht IP-lookup"],
                ["2", "IPv6 Explicit NULL", "zoals 0, voor IPv6"], ["**3**", "Implicit NULL", "PHP: voorlaatste router popt. Staat **nooit** in een pakket"], ["4-15", "gereserveerd", ""]
            ] }
        ],
        punten: [
            "**LSR** = Label Switched Router. 4 rollen: **ingress, transit, penultimate, egress**.",
            "**FEC** = een flow: pakketten met dezelfde behandeling. **LSP** = het pad. **Unidirectioneel**.",
            "Verband: 1 FEC → 1 label **per link** → 1 PHB → 1 LSP. Meerdere FEC's mogen 1 LSP delen.",
            "FEC-filters: IP-adres, poort, protocol ID, DSCP, IPv6 flow label, VLAN ID, multicastgroep.",
            "Ingress **push**, transit **swap**, egress **pop** + IP-lookup.",
            "Label is enkel **lokaal** geldig (op 1 link). De **downstream** router kiest het en meldt het upstream.",
            "**PHP**: voorlaatste popt al, zodat de egress minder werk heeft. Nadeel: EXP-bits weg.",
            "**UHP** gebruik je als de egress de PHB nog moet zien.",
            "**Stacking**: klant-FEC's bundelen in 1 ISP-FEC = tunnel. Top = laatst geplaatst. Bottom S = 1.",
            "**TTL**: IP-TTL → MPLS-TTL bij ingress, terugkopiëren bij egress. TTL = 0 → drop."
        ],
        ezel: "Bagage op de luchthaven: inchecken = **push** label, overstappen = **swap**, afhalen = **pop**.",
        fouten: ["Label is per **FEC**, niet per LSP.", "MPLS heeft **geen next-header veld**. De egress weet het protocol omdat hij zelf het label koos bij de setup."],
        slides: [[3, 23], [3, 24], [3, 29], [3, 32], [3, 34], [3, 36], [3, 38], [3, 39], [3, 40], [3, 42], [3, 44], [3, 45]], cursus: "175-186"
    },
    {
        id: "mplsroute", deel: 3, dag: 4, icoon: "route", titel: "MPLS: route kiezen en RSVP", ster: true,
        kern: "Hoe komt een LSP tot stand? **Path** gaat heen (vraagt), **Resv** komt terug (reserveert + label).",
        blokken: [
            { type: "seq", id: "rsvp" },
            { type: "tabel", titel: "Manieren om een LSP te kiezen", kop: ["Manier", "Wie beslist?", "Plus", "Min"], rijen: [
                ["**Static**", "jij, manueel in elke LSR", "weinig resources nodig", "geen herroutering, foutgevoelig"],
                ["**Dynamic hop-by-hop**", "elke LSR apart, via OSPF/IS-IS", "simpel, label stacking", "bijna geen traffic engineering"],
                ["**Dynamic explicit strict**", "1 LSR geeft **alle** hops", "volledige traffic engineering", "lijst moet aaneensluiten"],
                ["**Dynamic explicit loose**", "1 LSR geeft **enkele** hops", "flexibel", "ertussen gewoon IGP"]
            ] },
            { type: "tabel", titel: "Andere RSVP-berichten", kop: ["Bericht", "Richting", "Doet", "Soft state weg?"], rijen: [
                ["**PathTear**", "downstream → egress", "pad verwijderen", "ja"], ["**ResvTear**", "upstream → ingress", "reservatie verwijderen", "ja"],
                ["**PathErr**", "upstream → ingress", "probleem melden", "nee"], ["**ResvErr**", "downstream → egress", "probleem melden", "nee"], ["**ResvConf**", "op vraag van egress", "bevestiging van Resv", "nee"]
            ] }
        ],
        punten: [
            "2 signaleringsprotocollen: **LDP** (speciaal voor MPLS) en **RSVP-TE** (bestaand, uitgebreid).",
            "**Constraint-based routing** kijkt naar huidig gebruik, totale capaciteit en gereserveerde resources.",
            "OSPF/BGP missen: max data rate, **huidige reservatie**, packet loss, propagation delay. Ze hebben maar **1 metric** per pad.",
            "MPLS vraagt een **link-state** protocol: de ingress moet het totaalbeeld zien.",
            "**Soft state**: elke **30 s** vernieuwen, vervalt na ± **3 min**. Te traag → **Hello** elke **9 s**, na 7 × 9 = **63 s** is de link dood.",
            "Objecten in Path: **ERO** (te volgen pad), **LABEL_REQUEST**, **RRO** (loops), SESSION, SESSION_ATTRIBUTE, **TSPEC** (bandbreedte).",
            "In Resv: **LABEL** = het label dat de upstream buur moet gebruiken.",
            "RRO: staat mijn interface er al in? Dan is er een **loop** → drop + PathErr."
        ],
        ezel: "**Path** = **P**laats vragen in het restaurant. **Resv** = **R**eservatie bevestigd, met tafelnummer (= label).",
        fouten: ["De reservatie gebeurt pas bij **Resv**, niet bij Path.", "Err volgt de richting **naar de vrager**: PathErr gaat terug naar ingress, ResvErr naar egress."],
        slides: [[3, 48], [3, 50], [3, 51], [3, 53], [3, 56], [3, 57], [3, 59], [3, 60], [3, 63], [3, 64], [3, 65], [3, 66], [3, 67]], cursus: "187-196"
    },
    {
        id: "qosclass", deel: 4, dag: 4, icoon: "traffic-cone", titel: "QoS: classificeren en DSCP", ster: true,
        kern: "Een netwerk heeft weinig plaats. Dus geef elk pakket een **merkteken**, zodat routers weten wat voorrang heeft.",
        blokken: [
            { type: "tabel", titel: "Waar zit het merkteken?", kop: ["Laag", "Naam", "Bits", "Klassen"], rijen: [
                ["L2", "**802.1p** CoS, in de 802.1Q-tag", "3", "8"], ["L2.5", "**MPLS EXP**", "3", "8"], ["L3 oud", "**IP precedence** in ToS", "3", "6 bruikbaar"], ["L3 nieuw", "**DSCP** (DiffServ)", "6", "64, meestal 32"]
            ] },
            { type: "tool", id: "dscp" },
            { type: "tabel", titel: "DSCP-gedrag (PHB)", kop: ["PHB", "Bits", "Voor"], rijen: [
                ["**EF** Expedited Forwarding", "101 110 (46)", "VoIP: laagste delay, priority queue, **max 10-15%**"],
                ["**AF** Assured Forwarding", "aaa dd 0", "4 klassen × 3 drop-kansen = **12**"],
                ["**CS** Class Selector", "xxx 000", "compatibel met oude ToS"],
                ["**DF** Default", "000 000", "best effort"]
            ] }
        ],
        punten: [
            "Classificeren gebeurt aan de **rand** van het DiffServ-domein.",
            "**Trust**: router gelooft het merkteken van de host. **No trust**: router classificeert zelf opnieuw.",
            "802.1p werkt vooral op **trunks**, want enkel daar is een 802.1Q-tag.",
            "L3-merkteken is 'permanenter' dan L2: het blijft bijna **end-to-end**.",
            "ToS-byte: 6 bits **DSCP** + 2 bits **ECN**.",
            "**AFxy**: x = klasse 1-4 (queue), y = drop-kans 1-3 (low, medium, high). DSCP = 8x + 2y.",
            "EF te veel gebruikt? Dan '**starven**' de lagere queues. Dus altijd **policen**.",
            "**Mapping** L2 ↔ L3 nodig, want een switch leest geen ToS. Ook ToS → EXP bij MPLS (Cisco)."
        ],
        ezel: "**AF13** = klasse 1, drop-kans **3** = eerst weggegooid. Hoog laatste cijfer = pech.",
        fouten: ["AF43 is **niet** beter dan AF41. Het laatste cijfer is drop-kans, dus hoger = slechter."],
        slides: [[4, 5], [4, 6], [4, 7], [4, 8], [4, 9], [4, 10], [4, 11], [4, 12]], cursus: "197-202"
    },
    {
        id: "qosphb", deel: 4, dag: 4, icoon: "paint-bucket", titel: "PHB: policing, shaping, WRED, ECN, queues", ster: true,
        kern: "Op elke uitgang: **ingrijpen** (policing), **afvlakken** (shaping), **op tijd droppen** (WRED) en **slim leegmaken** (scheduling).",
        blokken: [
            { type: "flow", titel: "De ketting in de router", stappen: [["Classificatie", "welke klasse?"], ["Policing / Shaping", "token bucket"], ["Buffer acceptance", "tail drop, RED, WRED, ECN"], ["Queueing", "4 tot 12 queues"], ["Scheduling", "PQ, WRR / WFQ"], ["TX-ring", "L1-buffer"]] },
            { type: "tool", id: "bucket" },
            { type: "tabel", titel: "Policing of shaping?", kop: ["", "Policing", "Shaping"], rijen: [
                ["Te veel verkeer?", "**drop, remark of best effort**", "**laten wachten** in de queue"], ["Resultaat", "pieken afgekapt", "pieken **afgevlakt**"], ["Nadeel", "pakketverlies", "extra **delay + jitter**: slecht voor voice"], ["Algoritme", "token bucket", "token bucket"]
            ] },
            { type: "tool", id: "wred" },
            { type: "seq", id: "ecn" },
            { type: "tool", id: "scheduler" }
        ],
        punten: [
            "**Token bucket**: vult aan r tokens/s, diepte b. L ≤ X → door. L > X → ingrijpen. **Gemiddelde = r, max burst = b**.",
            "**Tail drop**: wachten tot vol → burst errors → **alle** TCP-sessies remmen samen (globale synchronisatie) → link onderbenut.",
            "**RED**: tussen min en max threshold al **random** droppen, lineair stijgend. Boven max = alles (tail drop).",
            "**WRED**: andere drempel per merkteken. Volgorde droppen: **AF13 → AF12 → AF11**, EF zeer laat.",
            "RED werkt vooral bij **TCP**, want TCP remt af bij verlies.",
            "**ECN**: 00 = niet, 01/10 = ik kan het, **11 = congestie**. Zo rem je **zonder droppen**.",
            "**PQ / LLQ**: altijd voorrang. Gevaar: starvation → policen op 10-15%.",
            "**WRR / WFQ**: elke queue krijgt een **gewogen deel** = minimum bandbreedte. Praktijk: **LLQ + CBWFQ**.",
            "**TX-ring** = kleine FIFO op L1. Pas als die vol is, start het queueing-mechanisme."
        ],
        ezel: "**P**olicing = **P**olitie: boete of weg. **S**haping = **S**luis: even wachten, dan rustig door.",
        fouten: ["De cursus zegt: shaping in- en outbound, policing enkel outbound. In de praktijk is het **omgekeerd**. Zie 'Opgelet'."],
        slides: [[4, 14], [4, 15], [4, 16], [4, 17], [4, 18], [4, 21], [4, 22], [4, 23], [4, 25], [4, 26], [4, 27], [4, 28]], cursus: "203-211"
    },
    {
        id: "qosbest", deel: 4, dag: 4, icoon: "list-checks", titel: "QoS best practices", licht: true,
        kern: "Kies **4, 8 of 12 klassen**. Hoe meer klassen, hoe fijner je kan regelen.",
        blokken: [
            { type: "tabel", titel: "4-klassenmodel", kop: ["Klasse", "DSCP", "Bandbreedte"], rijen: [
                ["Real time (voice)", "**EF**", "33%"], ["Signaling / control", "**CS3**", "7%"], ["Transactional data", "**AF31**", "35%"], ["Best effort", "**DF**", "25%"]
            ] }
        ],
        punten: [
            "**RFC 4594** = richtlijn: welke toepassing krijgt welke DSCP.",
            "Voice zit altijd in **EF** en dus in de **priority queue**.",
            "**1P3Q3T** = **1** **P**riority queue, **3** gewone **Q**ueues, elk **3** **T**hresholds (drop-kansen).",
            "**Scavenger** (CS1) = minder dan best effort, bv. peer-to-peer.",
            "Niet elk toestel heeft 12 queues. Dan stop je meerdere klassen in 1 queue."
        ],
        ezel: "**1P3Q3T**: lees het als '1 prioriteit, 3 rijen, 3 drempels'.",
        fouten: [],
        slides: [[4, 30], [4, 31], [4, 32], [4, 33], [4, 34]], cursus: "212-213"
    }
];

/* Berichtenstromen: [van, naar, tekst op de pijl, uitleg, kleur]. kleur: "c" klaar, "e" vercijferd, "x" aanval */
const SEQS = {
    autoriteit: {
        titel: "Publieke-sleutel-autoriteit (7 berichten)", actoren: ["Alice", "Autoriteit", "Bob"], stappen: [
            [0, 1, "Request || Time_{1}", "Alice vraagt de publieke sleutel van Bob. De tijdstempel houdt aanvragen uit elkaar.", "c"],
            [1, 0, "E_{KRauth}[ KU_{b} || Request || Time_{1} ]", "Getekend met de private sleutel van de autoriteit. Dus zeker echt. Request en Time komen terug ter controle.", "e"],
            [0, 2, "E_{KUb}[ ID_{A} || N_{1} ]", "Alice zegt wie ze is en stuurt nonce N1. Alleen Bob kan dit openen.", "e"],
            [2, 1, "Request || Time_{2}", "Bob vraagt nu de publieke sleutel van Alice.", "c"],
            [1, 2, "E_{KRauth}[ KU_{a} || Request || Time_{2} ]", "De autoriteit antwoordt op dezelfde manier.", "e"],
            [2, 0, "E_{KUa}[ N_{1} || N_{2} ]", "Bob stuurt N1 terug. Dus Alice weet: dit is echt Bob. N2 is zijn eigen test.", "e"],
            [0, 2, "E_{KUb}[ N_{2} ]", "Alice stuurt N2 terug. Dus Bob weet: dit is echt Alice.", "e"]
        ]
    },
    certificaat: {
        titel: "Certificaten: geen live contact met de CA", actoren: ["Alice", "CA", "Bob"], stappen: [
            [0, 1, "KU_{a}", "Alice maakt een sleutelpaar en vraagt een certificaat voor haar publieke sleutel. Persoonlijk of via een veilig kanaal.", "c"],
            [1, 0, "C_{A} = E_{KRauth}[ Time_{1}, ID_{A}, KU_{a} ]", "De CA tekent met zijn private sleutel. Alice kan dit nooit zelf maken.", "e"],
            [2, 1, "KU_{b}", "Bob doet hetzelfde.", "c"],
            [1, 2, "C_{B} = E_{KRauth}[ Time_{2}, ID_{B}, KU_{b} ]", "Bob krijgt zijn certificaat.", "e"],
            [0, 2, "C_{A}", "Later: Alice stuurt haar certificaat rechtstreeks. Bob controleert met KUauth. De CA is niet nodig.", "e"],
            [2, 0, "C_{B}", "Bob stuurt het zijne. Beide sleutels zijn nu betrouwbaar uitgewisseld.", "e"]
        ]
    },
    secretkey: {
        titel: "Sessiesleutel veilig uitwisselen (met nonces)", actoren: ["Alice", "Bob"], stappen: [
            [0, 1, "E_{KUb}[ N_{1} || ID_{A} ]", "Alice stuurt haar naam en een nonce. Enkel Bob kan dit lezen.", "e"],
            [1, 0, "E_{KUa}[ N_{1} || N_{2} ]", "N1 komt terug, dus dit is Bob. Hij voegt N2 toe.", "e"],
            [0, 1, "E_{KUb}[ N_{2} ]", "N2 komt terug, dus dit is Alice.", "e"],
            [0, 1, "E_{KUb}[ E_{KRa}[ K_{s} ] ]", "De sessiesleutel. Binnenste laag bewijst Alice, buitenste laag houdt het geheim.", "e"]
        ]
    },
    mitm: {
        titel: "Man-in-the-middle bij simpele uitwisseling", actoren: ["Alice", "Eve", "Bob"], stappen: [
            [0, 1, "KU_{a} || ID_{A}", "Alice stuurt haar publieke sleutel. Eve onderschept het bericht.", "x"],
            [1, 2, "KU_{e} || ID_{A}", "Eve stuurt haar eigen sleutel door, maar met de naam van Alice.", "x"],
            [2, 1, "E_{KUe}[ K_{s} ]", "Bob denkt dat hij Alice antwoordt. Eve kan dit openen en kent nu Ks.", "x"],
            [1, 0, "E_{KUa}[ K_{s} ]", "Eve vercijfert Ks opnieuw voor Alice. Niemand merkt iets. Eve leest alles mee.", "x"]
        ]
    },
    dh: {
        titel: "Diffie-Hellman", actoren: ["Alice", "Bob"], stappen: [
            [0, 1, "Y_{A} = α^{XA} mod q", "Alice kiest geheim XA. Ze stuurt enkel YA.", "c"],
            [1, 0, "Y_{B} = α^{XB} mod q", "Bob kiest geheim XB. Hij stuurt enkel YB. Nu rekenen beiden K uit: α^{XA·XB} mod q.", "c"]
        ]
    },
    ike1: {
        titel: "IKE phase 1, main mode (6 berichten)", actoren: ["Initiator A", "Responder B"], stappen: [
            [0, 1, "SA-voorstellen", "Bv. pre-g2-aes128-sha: preshared key, DH-groep 2, AES-128, SHA. In the clear.", "c"],
            [1, 0, "gekozen SA", "B kiest 1 voorstel. In the clear.", "c"],
            [0, 1, "g^{x}, N_{i}", "Publieke DH-waarde en nonce van A. Nog altijd in the clear.", "c"],
            [1, 0, "g^{y}, N_{r}", "Publieke DH-waarde en nonce van B. Nu kunnen beiden g^{xy} en SKEYID berekenen.", "c"],
            [0, 1, "ID_{A}, HASH_I, (certificaat)", "A bewijst wie hij is. Dit is VERCIJFERD met SKEYID_e.", "e"],
            [1, 0, "ID_{B}, HASH_R, (certificaat)", "B bewijst wie hij is. Klaar: de IKE-SA staat.", "e"]
        ]
    },
    ike2: {
        titel: "IKE phase 2, quick mode (3 berichten)", actoren: ["Initiator A", "Responder B"], stappen: [
            [0, 1, "HASH, SA-voorstellen, N_{i}, (KE), (ID's)", "A stelt een IPsec-SA voor. KE = nieuwe DH-waarde, alleen bij PFS.", "e"],
            [1, 0, "HASH, gekozen SA, N_{r}, (KE), (ID's)", "B controleert de hash en kiest. Nu maken beiden KEYMAT, 1 sleutel per richting.", "e"],
            [0, 1, "HASH", "Bevestiging (ACK). De IPsec-SA staat. De data mag vertrekken.", "e"]
        ]
    },
    ns: {
        titel: "Neighbor Solicitation: van IPv6 naar MAC", actoren: ["Host B", "Host A"], stappen: [
            [0, 1, "NS (135) naar FF02::1:FF28:9C5A", "'Wat is jouw MAC?' L2-bestemming = 33-33-FF-28-9C-5A. B stuurt zijn eigen MAC mee. Enkel A luistert.", "c"],
            [1, 0, "NA (136), unicast", "'Dit is mijn MAC.' Beide zetten het in hun neighbor cache.", "e"]
        ]
    },
    dad: {
        titel: "Duplicate Address Detection", actoren: ["Host A (nieuw)", "Host B (heeft adres al)"], stappen: [
            [0, 1, "NS: bron ::, target = eigen adres", "'Heeft iemand FE80::2AA:FF:FE22:2222 al?' Naar FF02::1:FF22:2222.", "c"],
            [1, 0, "NA naar FF02::1", "'Ja, ik!' Multicast, want A heeft nog geen geldig adres. A mag het adres dus niet gebruiken. Geen antwoord = adres is vrij.", "x"]
        ]
    },
    slaac: {
        titel: "Stateless autoconfiguratie (SLAAC)", actoren: ["Host", "Link", "Router"], stappen: [
            [0, 0, "Maak FE80:: + interface-ID", "Stap 1: link-local adres. Het is nog 'tentative'.", "c"],
            [0, 1, "NS voor eigen adres (DAD)", "Stap 2: is dit adres vrij? Geen antwoord = ja.", "c"],
            [0, 2, "RS (133) naar FF02::2", "Stap 3: is er een router? Maximaal 3 keer vragen.", "c"],
            [2, 0, "RA (134): prefix /64, M, O, lifetimes", "Stap 4: de router geeft de prefix en de flags.", "e"],
            [0, 0, "Prefix + interface-ID = globaal adres", "Stap 5: de host bouwt zelf zijn adres.", "c"],
            [0, 1, "NS voor nieuw adres (DAD)", "Stap 6: opnieuw controleren. Daarna is het adres 'preferred'.", "c"]
        ]
    },
    dhcpv6: {
        titel: "DHCPv6 (SARR)", actoren: ["Client", "DHCPv6-server"], stappen: [
            [0, 1, "Solicit naar FF02::1:2", "Is er een DHCPv6-server? (IPv4: Discover, maar daar broadcast.)", "c"],
            [1, 0, "Advertise", "Ja, ik kan helpen. (IPv4: Offer)", "c"],
            [0, 1, "Request", "Geef mij een adres en instellingen. (IPv4: Request)", "c"],
            [1, 0, "Reply", "Hier zijn ze. (IPv4: Ack)", "e"]
        ]
    },
    pmtud: {
        titel: "Path MTU Discovery", actoren: ["Bron", "Router 1", "Router 2", "Doel"], stappen: [
            [0, 1, "pakket 1500", "De bron begint met de MTU van zijn eigen link.", "c"],
            [1, 0, "Packet Too Big, MTU = 1400", "De volgende link kan maar 1400 aan. Router dropt en meldt het (ICMPv6 type 2).", "x"],
            [0, 2, "pakket 1400", "Opnieuw, nu kleiner.", "c"],
            [2, 0, "Packet Too Big, MTU = 1300", "Weer een kleinere link.", "x"],
            [0, 3, "pakket 1300", "Dit past overal. Path MTU = 1300 = de kleinste link op het pad.", "e"]
        ]
    },
    rsvp: {
        titel: "LSP opzetten met RSVP-TE", actoren: ["PE1 ingress", "P1", "P2", "PE2 egress"], stappen: [
            [0, 1, "Path: LABEL_REQUEST, ERO, TSPEC", "Ingress vraagt een pad met bepaalde bandbreedte. Downstream.", "c"],
            [1, 2, "Path", "P1 controleert: heb ik genoeg? Onthoudt het voorlopig (soft state).", "c"],
            [2, 3, "Path", "P2 doet hetzelfde. Bij egress is het pad gevonden.", "c"],
            [3, 2, "Resv: LABEL = 3", "Nu ECHT reserveren. Label 3 = implicit null = PHP.", "e"],
            [2, 1, "Resv: LABEL = 300", "P2 reserveert, kiest label 300 en meldt het upstream.", "e"],
            [1, 0, "Resv: LABEL = 200", "Resv is bij de ingress. Het LSP staat!", "e"]
        ]
    },
    ecn: {
        titel: "ECN: afremmen zonder droppen", actoren: ["Host A", "Router", "Host B"], stappen: [
            [0, 1, "IP: ECN = 01", "A zegt: ik ben ECN-capabel.", "c"],
            [1, 2, "IP: ECN = 11", "De router heeft congestie. Hij dropt niet, maar zet de bits op 11.", "x"],
            [2, 0, "TCP: ECE-vlag (ECN-Echo)", "B meldt het aan A, want A is de oorzaak.", "c"],
            [0, 2, "TCP: CWR-vlag", "A remt af en bevestigt: Congestion Window Reduced.", "e"]
        ]
    }
};
