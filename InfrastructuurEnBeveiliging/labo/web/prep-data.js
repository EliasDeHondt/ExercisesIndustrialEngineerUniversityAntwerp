/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 26/10/2026
**/

'use strict';

// Preparation material per lab: a knowledge base to read and a multiple-choice test (like the Blackboard test at the start of a lab).
// Labs 1 to 3 come from the old preparation.html, Labs 4 to 8 were added with the integration. The text is kept as written (Dutch notes, English questions of the real tests).
const PREP_LABS = [
  {
    n: 1,
    title: "Introduction to OpenWrt and switching",
    note: "Voor Lab 1 is er in het echte vak geen voorbereidingstest. Deze test is enkel om te oefenen.",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>In dit labo maken we kennis met OpenWrt, een Linux-besturingssysteem voor netwerktoestellen. We werken met twee toestellen die beide OpenWrt draaien: de Netgear GS108T, die we de switch noemen, en de Asus RT-AX53U, die we de router noemen. Een nieuw of gereset toestel is standaard bereikbaar op 192.168.1.1 met gebruiker root en zonder wachtwoord, wat enkel in het labo aanvaardbaar is. Je mag nooit de stroom van een toestel halen terwijl het herstart of reset, want dan kan het onherstelbaar beschadigd raken.</p>

<h3>Wat je in het labo doet</h3>
<p>Je begint met de webinterface LuCI via http://192.168.1.1. De switch heeft geen DHCP-server, dus de laptop heeft daar een statisch IP nodig, bijvoorbeeld 192.168.1.10/24 zonder gateway. De router heeft wel een DHCP-server, waardoor de laptop automatisch een IP in 192.168.1.x krijgt met 192.168.1.1 als gateway. Daarna verken je de menu's.</p>
<p>Vervolgens ga je via SSH (ssh root@192.168.1.1) op de command line en inspecteer je het toestel met commando's zoals ubus call system board, uptime, free -h, df -h, ip a, ip route, ifstatus, uci show network en logread. Er is geen onderscheid tussen een gebruikersmodus en een bevoorrechte modus zoals bij Cisco: je bent meteen root. Connectiviteit test je met ping, nslookup en fping.</p>
<p>Daarna volgt pakketbeheer met opkg: opkg update, opkg list-upgradable, opkg upgrade en opkg install tcpdump. Daarvoor moet het toestel internet hebben. Bij de router volstaat de WAN-poort, bij de switch moet je een poort uit de bridge halen en als DHCP-client-interface instellen. De systeemdatum moet kloppen, anders mislukt de controle van de HTTPS-certificaten, en je kan ze zetten met date -s. Pakketten kunnen ook via LuCI geïnstalleerd worden onder System en dan Software.</p>
<p>Dan verbind je twee hosts met elkaar via een switch en een router. De host aan de switch krijgt 10.1.1.10/16 met de switch op 10.1.1.1, de host aan de router krijgt 10.1.2.10/16 met de router op 10.1.2.1, en tussen de switch en een LAN-poort van de router loopt een kabel. De firewall zet je uit met /etc/init.d/firewall stop en het management-IP pas je aan via Network, Interfaces en LAN.</p>
<p>Als laatste maak je een backup van de configuratie en zet je die terug via System, Backup / Flash Firmware (sysupgrade -b en sysupgrade -r), en reset je het toestel met de reset-knop (ongeveer 10 seconden) of met firstboot -y &amp;&amp; reboot. Die reset doe je op het einde van elk labo.</p>

<h3>Kernpunten</h3>
<p>De configuratie van OpenWrt zit in UCI (de bestanden in /etc/config/) en kan via de GUI of de command line aangepast worden, want beide wijzigen dezelfde configuratie. Als je het IP van het toestel wijzigt, verlies je de verbinding. Je laptop moet dan ook een IP in het nieuwe subnet krijgen en je moet naar het nieuwe adres surfen. Binnen hetzelfde subnet, hier 10.1.0.0/16, is geen default gateway nodig.</p>
<p>In dit labo gebruiken we de LAN-poorten, die in een bridge zitten en dus als Layer 2 switch werken, en niet de WAN-poort, want dat is een apart gerouteerd netwerk met eigen subnet, firewall-zone en NAT. Een configuratie-backup bevat enkel instellingen, terwijl een firmware image het volledige besturingssysteem is. Na een restore kan het toestel tijdelijk onbereikbaar zijn omdat het herstart en het management-IP uit de backup kan verschillen van het adres dat je browser of host gebruikt.</p>
`,
    qs: [
      { q: "Wat zijn de standaard instellingen om een vers OpenWrt-toestel in het labo te beheren?",
        o: ["IP 10.1.1.1, gebruiker admin, wachtwoord admin", "IP 192.168.1.1, gebruiker root, geen wachtwoord", "IP 192.168.0.1, gebruiker root, wachtwoord root", "IP 192.168.1.254, gebruiker admin, geen wachtwoord"],
        a: 1, e: "Een vers of gereset toestel is bereikbaar op 192.168.1.1 met root zonder wachtwoord. Dat is enkel in het labo aanvaardbaar." },
      { q: "Waarom heeft de laptop aan de switch een statisch IP nodig, terwijl de laptop aan de router er automatisch een krijgt?",
        o: ["De switch ondersteunt geen IP-adressen", "De router draait standaard een DHCP-server op LAN, de switch niet", "De router gebruikt geen subnetmasker", "Een switch kan enkel IPv6"],
        a: 1, e: "In het labo is de DHCP-server op de switch uitgeschakeld (te zwaar voor het toestel). De router levert wel automatisch een IP in 192.168.1.x." },
      { q: "Je krijgt de waarschuwing 'host identification has changed' bij ssh. Wat doe je?",
        o: ["Het toestel resetten", "ssh-keygen -R 192.168.1.1 uitvoeren en opnieuw verbinden", "De firewall uitzetten", "Het wachtwoord van root instellen"],
        a: 1, e: "Na het reflashen of verwisselen van toestellen verandert de host key. Met ssh-keygen -R verwijder je de oude entry." },
      { q: "Waarom mislukt opkg update als de systeemdatum fout is?",
        o: ["Omdat opkg alleen op werkdagen werkt", "Omdat de HTTPS-certificaten een geldigheidsperiode hebben en de controle faalt bij een verkeerde datum", "Omdat DNS dan niet werkt", "Omdat de overlay vol zit"],
        a: 1, e: "De pakketlijsten worden via HTTPS opgehaald. Bij een verkeerde klok lijkt het certificaat ongeldig (wget: SSL verify error)." },
      { q: "Wat bevat /overlay in de uitvoer van df -h?",
        o: ["Het read-only basis-image van het besturingssysteem", "Het schrijfbare deel met configuratie en geïnstalleerde pakketten", "Tijdelijke bestanden in RAM", "De bootloader"],
        a: 1, e: "/ is een read-only squashfs en /tmp zit in RAM. De overlay bevat wijzigingen en pakketten en wordt bij een reset gewist." },
      { q: "Welk commando toont de netwerkconfiguratie in UCI-notatie?",
        o: ["ip route", "ifstatus lan", "uci show network", "logread -e network"],
        a: 2, e: "uci show network toont /etc/config/network. ifstatus geeft de runtime-status van een interface." },
      { q: "Wat doet logread -f?",
        o: ["Wist het systeemlog", "Toont enkel firewall-regels", "Volgt het systeemlog live", "Filtert op fouten"],
        a: 2, e: "-f staat voor follow, zoals tail -f. Stoppen kan met Ctrl+C. Met -e filter je op een patroon." },
      { q: "Wat doet /etc/init.d/firewall stop?",
        o: ["Verwijdert de firewall-configuratie permanent", "Stopt de firewall-service nu, maar na een herstart draait ze weer tenzij je ze disabled", "Zet alle poorten uit", "Reset het toestel"],
        a: 1, e: "Het stopt de service tijdelijk. Met /etc/init.d/firewall disable zou ze ook na een herstart uit blijven." },
      { q: "Waarom gebruikt oefening 4 LAN-poorten en niet de WAN-poort om switch en router te verbinden?",
        o: ["De WAN-poort is trager", "De LAN-poorten zitten in een bridge, waardoor de router als Layer 2 switch in hetzelfde subnet werkt; de WAN-poort is een apart gerouteerd netwerk", "De WAN-poort ondersteunt geen Ethernet", "LAN-poorten hebben geen IP nodig"],
        a: 1, e: "Alle toestellen moeten in 10.1.0.0/16 zitten. Via de WAN-poort zou je tussen twee netwerken routeren." },
      { q: "Moet je in oefening 4 een default gateway instellen op de hosts?",
        o: ["Ja, 10.1.1.1", "Ja, 192.168.1.1", "Nee, alle toestellen zitten in hetzelfde /16-subnet", "Nee, maar enkel omdat de firewall uit staat"],
        a: 2, e: "Binnen hetzelfde subnet communiceren hosts rechtstreeks (ARP). Een gateway is enkel nodig voor andere subnetten." },
      { q: "Je wijzigt het IP van de router naar 10.1.2.1/16. Wat gebeurt er met je browser?",
        o: ["Niets, de pagina blijft werken", "De verbinding valt weg, want het toestel luistert niet meer op 192.168.1.1; je laptop moet in 10.1.0.0/16 zitten en naar http://10.1.2.1 gaan", "De router herstelt automatisch het oude adres", "LuCI is niet meer bereikbaar tot een reset"],
        a: 1, e: "De laptop heeft nog zijn oude 192.168.1.x-adres en zit niet meer in hetzelfde netwerk. Pas de laptop aan en gebruik het nieuwe adres." },
      { q: "Wat is het verschil tussen een configuratie-backup en een firmware image?",
        o: ["Er is geen verschil", "Een backup bevat enkel de instellingen, een firmware image is het volledige besturingssysteem", "Een backup bevat ook de kernel", "Een firmware image bevat enkel de gebruikersinstellingen"],
        a: 1, e: "De backup (.tar.gz met o.a. /etc/config) wordt op het bestaande systeem toegepast. Een firmware image vervangt het besturingssysteem." },
      { q: "Je hebt een backup teruggezet en kan het toestel even niet bereiken. Wat is een waarschijnlijke oorzaak?",
        o: ["De backup was beschadigd", "Het toestel herstart en heeft het management-IP uit de backup, terwijl je host/browser een ander adres gebruikt", "De firewall blokkeert SSH permanent", "De restore heeft de root-gebruiker verwijderd"],
        a: 1, e: "Het IP uit de backup kan verschillen van wat je gebruikt. Wacht op de herstart, ga naar het herstelde adres en pas zo nodig je host aan." },
      { q: "Hoe reset je een toestel met de hardware-knop?",
        o: ["Kort drukken en uitsteken", "Ongeveer 10 seconden ingedrukt houden, loslaten en NIET uitsteken", "Dubbelklikken en wachten", "Stroom 10 seconden uitsteken"],
        a: 1, e: "Het toestel doet een factory reset en herstart. Tijdens de herstart mag je het niet uitsteken, anders kan het onherstelbaar beschadigd raken." },
      { q: "Wat gebeurt er met geïnstalleerde pakketten en configuratie bij een factory reset?",
        o: ["Ze blijven behouden", "Ze worden gewist doordat de schrijfbare overlay leeggemaakt wordt", "Enkel de pakketten worden gewist", "Enkel de configuratie wordt gewist"],
        a: 1, e: "Een reset maakt de overlay leeg. Het toestel keert terug naar het schone image met 192.168.1.1." }
    ]
  },
  {
    n: 2,
    title: "Layer 2 switching and Layer 3 routing",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>Dit labo introduceert de basis van Layer 2 switching en Layer 3 routing met een reeks hands-on oefeningen. Je leert het effect van het subnetmasker en de default gateway op de communicatie, je configureert en controleert routing tussen verschillende subnetten, je analyseert ARP-, ICMP- en routingverkeer in Wireshark, en je stelt statische routes en dynamische routing (RIP en OSPF) in. Elke groep werkt met echte switches, routers en hosts. Als je een oefening afrondt, verwittig je de lector voor je verdergaat.</p>

<h3>De oefeningen</h3>
<p>In oefening 1 bouw je een Layer 2 opstelling met switches en hosts in een /16-subnet, zonder default gateway. Je pingt je eigen switch, een andere switch, je partner en andere hosts, en je bekijkt in Wireshark wat er gebeurt: ARP, ICMP, welke adressen in het Ethernet-frame zitten en welke in de payload. Je gebruikt ook fping met een tekstbestand met IP-adressen om meerdere hosts tegelijk te testen. In oefening 2 hou je dezelfde fysieke opstelling en dezelfde IP-adressen, maar wijzig je het masker naar /24 (255.255.255.0), nog steeds zonder gateway. Je ziet welke bereikbaarheid wegvalt en waarom.</p>
<p>In oefening 3 zet je de hosts in verschillende subnetten: de host met IP 10.1.x.10 krijgt een /16, de host met 10.1.x.11 blijft in het /24 en de switches blijven op /24. Het doel is niet om te zien of het werkt, maar om uit te leggen waarom een ping wel of niet vertrekt. In oefening 4 voeg je routers toe. Je installeert de FRR-pakketten, zet de firewall uit, haalt LAN2 uit de bridge en maakt een nieuwe interface lan2 met een statisch IP. Elk duo zit in een ander /24-netwerk en er is nog geen gateway. Je merkt dat je geen volledige connectiviteit hebt.</p>
<p>In oefening 5 stel je de default gateways in: de gateway van de .10-host wijst naar de ene kant, die van de .11-host naar de andere kant. De routers blijven ongewijzigd. Je kan nu de buur bereiken, maar niet alles, want de routers kennen enkel hun directe netwerken. In oefening 6 voeg je statische routes toe op elke router (twee per router) voor volledige bereikbaarheid, controleer je de routingtabel en bekijk je in Wireshark welke MAC-adressen en IP-velden bij het doorsturen veranderen. In oefening 7 vervang je de statische routes door dynamische routing met FRR: eerst RIP, daarna OSPF. Je vergelijkt de routes (traceroute), de convergentietijd bij het loskoppelen van een kabel en je ontleedt de pakketten in Wireshark.</p>

<h3>Vorm van de test</h3>
<p>Aan het begin van het labo is er een meerkeuzetest via Blackboard. Je hebt 15 minuten om hem te starten en hij is gesloten boek, dus zonder internet en zonder AI. De voorbereidingstests tellen voor 15% van het labo en als je niet slaagt voor een test, moet je een verslag schrijven over dat labo. Volgens de labtekst moet je geen commando's, syntax of getallen zoals timerwaarden kennen. Je moet kunnen uitleggen wat er in een netwerk gebeurt en waarom.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab2.pdf, sectie 1 Preparation op pagina 3, staan de bronnen: de reeks Packet Traveling van Practical Networking (host-to-host, via een switch en via een router), het artikel Role of Subnet Mask, het artikel Understanding Routing in Computer Networks over statische en dynamische routing, korte video's over RIP en OSPF en een artikel dat RIP en OSPF vergelijkt. De links staan niet in de PDF. De offline referenties staan op Blackboard onder practicum en dan referenties.</p>

<h3>A. Hoe een pakket reist</h3>
<p>Ethernet werkt met MAC-adressen (Layer 2) en IP met IP-adressen (Layer 3). Een host kent het IP-adres van de bestemming, maar moet het MAC-adres van de volgende hop nog opzoeken met ARP. Bij ARP stuurt de host een broadcast (bestemming ff:ff:ff:ff:ff:ff) met de vraag wie een bepaald IP heeft, en de eigenaar antwoordt met een unicast. Het resultaat komt in de ARP-cache. Daarom is het eerste frame dat je in Wireshark bij een nieuwe ping ziet meestal een ARP-broadcast, en is het ICMP-verkeer erna (echo request en reply) unicast.</p>
<p>Een switch werkt op Layer 2. Hij leert uit het bronadres van binnenkomende frames welk MAC-adres aan welke poort hangt (de MAC-tabel). Frames voor een onbekende bestemming en broadcasts gaat hij naar alle andere poorten sturen (flooding), frames voor een bekende bestemming enkel naar de juiste poort. Een switch past geen MAC- of IP-adressen aan en heeft enkel een IP-adres om beheerd te worden.</p>
<p>Een router werkt op Layer 3, verbindt verschillende netwerken en kiest de volgende hop met zijn routingtabel. Als een router een pakket doorstuurt, blijven het bron-IP en bestemmings-IP hetzelfde, maar worden de MAC-adressen bij elke hop vervangen. De TTL daalt met 1 en de checksum verandert mee. Wanneer een host een pakket naar een ander subnet stuurt, is het bestemmings-MAC in het Ethernet-frame dat van de default gateway en niet dat van de eindbestemming, terwijl het bestemmings-IP wel dat van de eindbestemming blijft.</p>

<h3>B. Subnetmasker en default gateway</h3>
<p>De host past het masker toe op zijn eigen IP en op het bestemmings-IP en vergelijkt de twee resultaten. Zijn ze gelijk, dan zit de bestemming in hetzelfde subnet en verstuurt de host rechtstreeks, met ARP voor de bestemming zelf. Zijn ze verschillend, dan stuurt de host het naar de default gateway, met ARP voor de gateway. Is er geen default gateway ingesteld, dan wordt het pakket niet verstuurd. De default gateway moet zelf in het eigen subnet liggen.</p>
<p>Een /16 is 255.255.0.0, waardoor alle adressen 10.1.x.y in hetzelfde subnet zitten. Een /24 is 255.255.255.0, waardoor elke waarde van x een eigen subnet is. Als twee hosts verschillende maskers hebben, kan het gebeuren dat verkeer in de ene richting wel vertrekt en in de andere richting niet, omdat de ene host de andere als lokaal ziet en de andere niet. Het antwoord komt dan niet terug. Als je in het labo van /16 naar /24 gaat, verlies je daarom de bereikbaarheid met hosts en switches van andere groepen, want die zitten dan in een ander subnet en er is geen gateway.</p>
<p>Twee hosts met IP-adressen in verschillende bereiken, bijvoorbeeld 192.168.1.10 en 192.168.2.20, kunnen elkaar zonder gateway enkel bereiken als het masker beide adressen in hetzelfde subnet plaatst. Dat kan met 255.255.0.0 (/16), maar niet met 255.255.255.0 (/24) of 255.255.255.128 (/25), want dan liggen ze in verschillende subnetten. Dat ze aan dezelfde switch hangen, maakt niets uit: de host kijkt enkel naar het masker. Hangen ze aan dezelfde switch maar zitten ze in verschillende subnetten, dan is er altijd een router nodig.</p>

<h3>C. Statische en dynamische routing</h3>
<p>Een router kent standaard enkel zijn rechtstreeks verbonden netwerken. Voor elk ander netwerk heeft hij een route nodig. Hosts hebben een default gateway nodig, routers hebben routes nodig, en een router moet IP-forwarding aan hebben om pakketten door te geven.</p>
<p>Als een router een pakket krijgt voor een bestemming die niet in zijn routingtabel staat en hij heeft geen default route, dan gooit hij het pakket weg (discard). Hij stuurt het niet terug naar de bron, hij flood het niet naar alle interfaces en hij doet geen ARP voor een bestemming in een ander netwerk, want ARP werkt alleen op het eigen netwerk. Meestal stuurt hij wel een ICMP-bericht "destination unreachable" terug, maar het pakket zelf is weg. Een ping heeft altijd twee richtingen. Het request moet de bestemming bereiken, maar ook het antwoord moet terug raken, en dat kan via een ander pad en andere routers lopen. Een bestemming die het request ontvangt maar waarvan de gateway-router geen route naar het bronnetwerk heeft, geeft dus nog altijd een mislukte ping omdat die router het antwoord weggooit. Een host die een default gateway heeft, heeft zelf wel een route, dus dat is dan niet het probleem.</p>
<p>Statische routes stel je handmatig in als een bestemmingsprefix met een next hop. Ze zijn eenvoudig, voorspelbaar en veroorzaken geen extra verkeer, maar ze vragen veel handwerk als het netwerk groeit en passen zich niet automatisch aan als een link of router uitvalt. Bij dynamische routing wisselen routers onderling informatie uit en passen ze hun routes automatisch aan. Dat schaalt beter en past zich aan bij wijzigingen, maar het kost meer rekenkracht en geheugen, geeft extra verkeer en is complexer om te configureren. Het tijdstip waarop alle routers na een wijziging weer dezelfde, juiste kijk op het netwerk hebben, noemen we convergentie.</p>

<h3>D. RIP</h3>
<p>RIP is een distance-vector protocol. Elke router stuurt periodiek (ongeveer elke 30 seconden) zijn volledige routingtabel naar zijn buren en zo leren routers hop per hop over verre netwerken. De metric is het aantal hops, met een maximum van 15, want 16 betekent onbereikbaar. RIP versie 2 gebruikt multicast naar 224.0.0.9 (UDP-poort 520).</p>
<p>RIP convergeert traag. Slecht nieuws reist traag, omdat routes pas na timeouts verlopen (bijvoorbeeld 180 seconden), en er kunnen routing-loops en het probleem count to infinity ontstaan, waartegen mechanismen zoals split horizon en route poisoning bestaan. RIP kiest het pad met het minste aantal hops, ook als dat een trage link is, dus dat is niet altijd het beste pad. Het is eenvoudig en vraagt weinig resources, en is daarom geschikt voor kleine netwerken.</p>

<h3>E. OSPF</h3>
<p>OSPF is een link-state protocol. Elke router deelt informatie over zijn eigen links (Link State Advertisements, LSAs) met alle routers in het gebied, waardoor elke router dezelfde kaart van het netwerk krijgt, de Link State Database (LSDB). Elke router berekent daarna zelf het kortste pad met het algoritme van Dijkstra. De metric is de cost, gebaseerd op de bandbreedte van de link, en een lagere cost is beter.</p>
<p>OSPF gebruikt Hello-pakketten om buren te ontdekken en te onderhouden (multicast 224.0.0.5 en 224.0.0.6, IP-protocol 89). De toestanden van een buur zijn Down, Init, 2-Way, ExStart, Exchange, Loading en Full, waarbij Full betekent dat de databases van beide buren volledig gesynchroniseerd zijn. Area 0 is de backbone-area en elke router heeft een unieke router-ID. OSPF convergeert veel sneller dan RIP en schaalt naar grote netwerken, maar vraagt meer CPU en geheugen en is complexer.</p>

<h3>F. Verschil tussen RIP en OSPF</h3>
<p>RIP deelt zijn volledige tabel enkel met zijn directe buren en vertrouwt op wat de buren zeggen (distance-vector). OSPF deelt informatie over links met alle routers in het gebied en elke router rekent zelf het beste pad uit (link-state). RIP gebruikt hops als metric, convergeert traag en past bij kleine netwerken. OSPF gebruikt cost, convergeert snel en past bij grotere netwerken.</p>
`,
    qs: [
      { q: "Een host wil een ping sturen naar een andere host in hetzelfde subnet. Hij kent enkel het IP-adres. Wat is het eerste relevante frame dat hij verstuurt?",
        o: ["Een ICMP echo request als broadcast", "Een ARP-request als broadcast", "Een ARP-request als unicast naar de default gateway", "Een DNS-query naar de switch"],
        a: 1, e: "Het MAC-adres van de bestemming is nog onbekend. De host stuurt een ARP-broadcast (ff:ff:ff:ff:ff:ff) en de eigenaar antwoordt met een unicast." },
      { q: "Hoe wordt het ICMP-verkeer verstuurd nadat de ARP-uitwisseling is afgerond?",
        o: ["Als broadcast zodat iedereen het ziet", "Als unicast, want het MAC-adres zit nu in de ARP-cache", "Altijd via de default gateway", "Het wordt door de switch geblokkeerd"],
        a: 1, e: "Na ARP kent de host het MAC-adres en worden echo request en reply als unicast verstuurd." },
      { q: "Wat doet een switch met een frame waarvan het bestemmings-MAC niet in zijn MAC-tabel staat?",
        o: ["Hij gooit het frame weg", "Hij stuurt het naar alle andere poorten (flooding)", "Hij stuurt het enkel naar de default gateway", "Hij vervangt het bestemmings-MAC door zijn eigen MAC"],
        a: 1, e: "Een onbekende bestemming of een broadcast gaat naar alle andere poorten. De switch leert MAC-adressen uit het bronadres van binnenkomende frames." },
      { q: "Een router stuurt een pakket door naar het volgende netwerk. Wat verandert er?",
        o: ["Enkel het bestemmings-IP", "Bron-IP en bestemmings-IP", "Bron- en bestemmings-MAC en de TTL (min 1)", "Niets, de router werkt transparant"],
        a: 2, e: "De IP-adressen blijven hetzelfde, de MAC-adressen worden bij elke hop vervangen en de TTL daalt met 1 (de checksum verandert mee)." },
      { q: "Een host pingt een host in een ander subnet. Welk bestemmings-MAC staat in het Ethernet-frame?",
        o: ["Het MAC van de eindbestemming", "Het MAC van de default gateway", "ff:ff:ff:ff:ff:ff", "Het MAC van de switch"],
        a: 1, e: "De host geeft het pakket eerst aan de default gateway. Het bestemmings-IP blijft dat van de eindbestemming, maar het MAC is dat van de gateway." },
      { q: "Twee hosts zitten allebei in 10.1.0.0/16. Is er een default gateway nodig om elkaar te bereiken?",
        o: ["Ja, altijd", "Ja, maar enkel voor ICMP", "Nee, ze zitten in hetzelfde subnet en communiceren rechtstreeks via ARP", "Nee, maar enkel als er een router tussen zit"],
        a: 2, e: "Bestemming AND masker is gelijk aan het eigen netwerk, dus de host verstuurt rechtstreeks. Een gateway is enkel nodig voor andere subnetten." },
      { q: "Host 10.1.1.10/24 pingt 10.1.2.10 en heeft geen default gateway. Wat gebeurt er?",
        o: ["De ping lukt via ARP", "De ping wordt niet verstuurd, want het is een ander subnet en er is geen gateway", "De switch routeert het pakket", "De ping lukt, maar er komt geen antwoord"],
        a: 1, e: "10.1.2.10 valt buiten 10.1.1.0/24 en er is geen gateway. Het pakket vertrekt niet eens (je ziet ook geen ARP voor 10.1.2.10)." },
      { q: "Alle hosts en switches gaan van /16 naar /24 en er is geen gateway. Wat verlies je?",
        o: ["Niets, /24 en /16 gedragen zich hetzelfde", "De bereikbaarheid met toestellen van andere groepen (10.1.y.z met een andere y)", "De bereikbaarheid met de eigen switch", "De bereikbaarheid met je partner op dezelfde switch"],
        a: 1, e: "Met een /24 ligt een toestel met een ander derde octet in een ander subnet. Zonder gateway wordt er niets naartoe verstuurd. Eigen switch en partner zitten nog in hetzelfde /24." },
      { q: "Host A is 10.1.1.10/16, host B is 10.1.2.11/24 en er is geen gateway. A pingt B. Wat gebeurt er?",
        o: ["Niets vertrekt bij A", "Het echo request vertrekt en komt aan, maar B kan niet antwoorden omdat 10.1.1.10 buiten zijn /24 valt en er geen gateway is", "De ping lukt volledig", "B antwoordt via de switch met een broadcast"],
        a: 1, e: "Voor A ligt B in zijn /16, dus A verstuurt rechtstreeks. Voor B ligt A buiten zijn /24 en zonder gateway weet hij niet waar hij het antwoord naartoe moet sturen. Resultaat: timeout." },
      { q: "Waarom werkt een ping naar een ver subnet niet als de routers enkel hun direct verbonden netwerken kennen?",
        o: ["De hosts hebben geen IP-adres", "De router heeft geen route naar dat verre netwerk, dus het pakket wordt niet verder gestuurd", "ARP werkt niet over routers", "De switch blokkeert het verkeer"],
        a: 1, e: "Zonder statische of dynamische routes kent een router enkel de direct verbonden netwerken. Voor een ver netwerk is er geen route en het pakket stopt daar." },
      { q: "Wat is het belangrijkste nadeel van statische routes in een groot netwerk?",
        o: ["Ze verbruiken veel bandbreedte", "Ze moeten handmatig aangepast worden en passen zich niet automatisch aan bij uitval", "Ze werken enkel met RIP", "Ze zijn trager dan dynamische routes"],
        a: 1, e: "Statische routes zijn eenvoudig maar vragen handwerk bij elke wijziging. Als een link of router uitvalt, blijft de route bestaan en past het netwerk zich niet aan." },
      { q: "Wat is de metric van RIP?",
        o: ["Bandbreedte van de link", "Aantal hops (maximum 15)", "Vertraging in milliseconden", "De kost berekend met het algoritme van Dijkstra"],
        a: 1, e: "RIP telt hops. 16 hops betekent onbereikbaar. De snelheid van een link telt niet mee." },
      { q: "Wat is het fundamentele verschil tussen RIP en OSPF?",
        o: ["RIP is link-state, OSPF is distance-vector", "RIP deelt zijn tabel met buren (distance-vector), OSPF deelt linkinformatie met alle routers en elke router rekent zelf het kortste pad uit (link-state)", "RIP werkt enkel op Layer 2", "OSPF gebruikt geen metric"],
        a: 1, e: "RIP: distance-vector, hops, traag. OSPF: link-state, elke router bouwt de LSDB en rekent zelf met Dijkstra, snel en schaalbaar." },
      { q: "Wat betekent de OSPF-toestand Full tussen twee buren?",
        o: ["De link is volledig bezet", "De buur is gevonden, maar nog niet gesynchroniseerd", "De link-state databases van beide buren zijn volledig gesynchroniseerd", "De buur is uitgevallen"],
        a: 2, e: "Full is de eindtoestand van de adjacency: beide routers hebben dezelfde LSDB." },
      { q: "Welk protocol convergeert meestal sneller na het uitvallen van een link?",
        o: ["RIP", "OSPF", "Beide even snel", "Geen van beide, enkel statische routes passen aan"],
        a: 1, e: "OSPF detecteert het via Hello-pakketten, verspreidt een update en elke router herberekent meteen. RIP wacht op timeouts en verspreidt het nieuws hop per hop." },

      /* Vragen uit de echte Test Lab 2 (19-10-2026). Eigen score: 7/10. */
      { q: "Three routers are connected in a chain: R1 – R2 – R3. Host A (10.1.0.10/24) is connected to R1. Its default gateway is R1. Host C (10.3.0.10/24) is connected to R3. Its default gateway is R3. No dynamic routing is used. Each router knows its directly connected networks, and the administrator has added only these two static routes: on R1: 10.3.0.0/24 via R2; on R2: 10.3.0.0/24 via R3. No router has a default route. Host A pings Host C. What happens?",
        o: ["The ping fails: Host C receives the request, but R3 discards the reply, because R3 has no route to 10.1.0.0/24",
            "The ping fails: R2 discards the request, because R2 has no route to Host A's network 10.1.0.0/24",
            "The ping fails: Host C receives the request, but does not reply, because Host C itself has no route to 10.1.0.0/24",
            "The ping succeeds: Host C receives the request, and the reply travels back along the same path",
            "The ping fails: Host C receives the request, but R2 discards the reply, because R2 has no route to 10.1.0.0/24"],
        a: 0, e: "Het request komt aan: R1 en R2 hebben een route naar 10.3.0.0/24. Het antwoord gaat van Host C naar zijn gateway R3, en R3 kent 10.1.0.0/24 niet, dus R3 gooit het weg. Host C zelf heeft wel een route, want hij heeft een default gateway. R2 komt in het antwoord niet eens aan bod, want het antwoord stopt al bij R3. (Juist beantwoord in de echte test.)" },
      { q: "Which statement correctly describes what routers exchange with RIP and with OSPF?",
        o: ["RIP and OSPF: each router periodically sends its complete routing table to its neighbors",
            "RIP and OSPF: each router sends information about its own links to all routers in the area",
            "RIP: each router periodically sends its complete routing table to its neighbors. OSPF: each router sends information about its own links to all routers in the area",
            "RIP: each router sends information about its own links to all routers in the area. OSPF: each router periodically sends its complete routing table to its neighbors"],
        a: 2, e: "RIP is distance-vector: periodiek de volledige routingtabel naar de buren. OSPF is link-state: informatie over de eigen links (LSA's) naar alle routers in de area. Optie D draait die twee om. (Fout beantwoord in de echte test: optie D gekozen.)" },
      { q: "A network has redundant paths. A link fails. Why does the network switch to the alternative path faster when all routers run OSPF than when all routers run RIP?",
        o: ["OSPF always uses the path with the fewest hops, so fewer routers need to update their routing tables",
            "OSPF routers send their complete routing table to their neighbors more often than RIP routers do",
            "OSPF routers forward data packets faster than RIP routers, so traffic reaches the alternative path sooner",
            "OSPF routers send an update as soon as a change occurs, while RIP routers exchange routing information only at regular intervals"],
        a: 3, e: "OSPF verstuurt een update (LSA) meteen bij een wijziging en elke router herberekent. RIP wisselt enkel op vaste tijdstippen informatie uit en wacht op timeouts. OSPF kiest op cost en niet op hops, het stuurt niet zijn volledige tabel en doorsturen van data is even snel. (Juist beantwoord in de echte test.)" },
      { q: "Which of the following is an advantage of static routing compared with dynamic routing?",
        o: ["It requires no routing protocol, so it uses fewer router resources",
            "Routes adapt automatically when a link fails",
            "Routers automatically choose the best path based on current network conditions",
            "It scales more easily to large networks"],
        a: 0, e: "Statische routing heeft geen protocol, dus geen extra CPU, geheugen of verkeer. De andere drie opties zijn voordelen van dynamische routing. (Juist beantwoord in de echte test.)" },
      { q: "A router forwards a packet from one network to another. No address translation is used. What happens to the MAC and IP addresses in the packet?",
        o: ["MAC addresses: the router uses a new source and a new destination MAC address. IP addresses: stay the same.",
            "MAC addresses: stay the same. IP addresses: the router replaces the destination IP address with the IP address of the next router.",
            "MAC addresses: stay the same. IP addresses: stay the same.",
            "MAC addresses: only the destination MAC address changes; the source MAC address remains that of the original sender. IP addresses: stay the same.",
            "MAC addresses: stay the same. IP addresses: the router replaces the source IP address with its own IP address."],
        a: 0, e: "Het Ethernet-frame wordt bij elke hop vervangen: nieuw bron-MAC (de uitgaande interface van de router) en nieuw bestemmings-MAC (de volgende hop). De IP-adressen blijven hetzelfde zolang er geen NAT is. Enkel TTL en checksum veranderen. (Juist beantwoord in de echte test.)" },
      { q: "Host A wants to send a packet to Host B, which is in a different network. To which device does Host A send the packet, so that the packet can be forwarded to Host B's network?",
        o: ["To all hosts on its own network, because Host A does not know where Host B is",
            "To its default gateway, because Host B is outside Host A's network",
            "To the Layer 2 switch it is connected to, because the switch forwards packets based on Host B's IP address",
            "Directly to Host B, because Host A knows Host B's IP address"],
        a: 1, e: "Een bestemming buiten het eigen subnet bereik je via de default gateway. Een switch kijkt naar MAC-adressen en niet naar IP-adressen, en rechtstreeks versturen kan enkel binnen hetzelfde subnet. (Juist beantwoord in de echte test.)" },
      { q: "Router R1 has the following static route: 192.168.3.0/24 via 10.0.0.2. What does this route mean?",
        o: ["R1 forwards packets for the network 192.168.3.0/24 to the next-hop router with IP address 10.0.0.2",
            "R1 forwards packets for the network 192.168.3.0/24 to the next-hop router with IP address 10.0.0.2, and automatically uses another router if 10.0.0.2 becomes unreachable",
            "R1 forwards packets that it receives from 10.0.0.2 to the network 192.168.3.0/24",
            "R1 replaces the destination IP address of packets for the network 192.168.3.0/24 with 10.0.0.2"],
        a: 0, e: "Een statische route is een bestemmingsprefix met een next hop (de gateway). Het bestemmings-IP in het pakket blijft ongewijzigd, enkel het MAC wordt dat van de next hop. Een statische route past zich niet automatisch aan bij uitval. (Juist beantwoord in de echte test.)" },
      { q: "Host A (192.168.1.10) and Host B (192.168.2.20) are connected to the same switch. Neither host has a default gateway. Both hosts are configured with the same subnet mask. With which subnet mask can the two hosts ping each other?",
        o: ["With none of these masks, because hosts in different IP address ranges always need a router",
            "255.255.255.128",
            "255.255.255.0",
            "With any of these masks, because the hosts are connected to the same switch",
            "255.255.0.0"],
        a: 4, e: "Enkel met 255.255.0.0 (/16) liggen 192.168.1.10 en 192.168.2.20 in hetzelfde subnet (192.168.0.0/16), zodat de hosts rechtstreeks via ARP communiceren. Met /24 of /25 liggen ze in verschillende subnetten en is er zonder gateway geen verkeer. Dat ze aan dezelfde switch hangen, doet er niet toe. (Juist beantwoord in de echte test.)" },
      { q: "A router receives a packet whose destination network is not in its routing table. The router has no default route. What does the router do with the packet?",
        o: ["It floods the packet out of all its interfaces",
            "It sends the packet back to the source host",
            "It sends an ARP broadcast for the destination IP address",
            "It discards the packet"],
        a: 3, e: "Zonder route en zonder default route gooit de router het pakket weg (meestal met een ICMP destination unreachable naar de bron, maar het pakket zelf is weg). Een router flood niet, stuurt het niet terug en doet geen ARP voor een bestemming in een ander netwerk, want ARP werkt enkel op het eigen netwerk. (Fout beantwoord in de echte test: optie C gekozen.)" },
      { q: "Host A (192.168.1.10/24, default gateway 192.168.1.1) pings Host B (192.168.2.20). Host A already knows the MAC address of its default gateway. Which destination MAC address and destination IP address does Host A put in the frame that carries the ping?",
        o: ["Destination MAC: the broadcast address. Destination IP: 192.168.1.1",
            "Destination MAC: Host B's MAC address. Destination IP: 192.168.1.1",
            "Destination MAC: the broadcast address. Destination IP: 192.168.2.20",
            "Destination MAC: the gateway's MAC address. Destination IP: 192.168.1.1",
            "Destination MAC: the gateway's MAC address. Destination IP: 192.168.2.20",
            "Destination MAC: Host B's MAC address. Destination IP: 192.168.2.20"],
        a: 4, e: "Het bestemmings-IP is altijd dat van de eindbestemming (192.168.2.20), want het IP-pakket moet daar uiteindelijk aankomen. Het bestemmings-MAC is dat van de default gateway, want enkel de volgende hop is bereikbaar op Layer 2. Het gateway-IP komt nooit als bestemmings-IP van de ping te staan. (Fout beantwoord in de echte test: optie D gekozen, met het gateway-IP als bestemmings-IP.)" }
    ]
  },
  {
    n: 3,
    title: "Spanning Tree Protocol (STP)",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>In dit labo bouw je Layer 2 netwerken met redundante links en gebruik je het Spanning Tree Protocol (STP) om loops te voorkomen, connectiviteit te behouden en te herstellen na storingen. Je bouwt eerst een access netwerk met zes switches, daarna laat je links en switches uitvallen, en tot slot breid je uit naar een core netwerk met vier core switches in een volledige mesh. Je identificeert de root bridge en de rollen van de poorten, je beïnvloedt de uitkomst met bridge priority en path cost, en je analyseert hoe lang het netwerk nodig heeft om te herstellen. Als je een oefening afrondt, verwittig je de lector voor je verdergaat.</p>

<h3>Vorm van de test</h3>
<p>Net als bij Lab 2 is er aan het begin van het labo een korte meerkeuzetest. De opgave zegt dat het om begrip gaat en niet om memoriseren: je moet geen commando's, syntax of getallen zoals timerwaarden kennen, maar kunnen uitleggen wat er gebeurt in een geschakeld netwerk met redundante links en waarom.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab3.pdf, sectie 1 Preparation op pagina 3, staan de bronnen: vijf lessen van NetworkAcademy.io (Why do we need Spanning-Tree, The Spanning-Tree Algorithm, Spanning-Tree Port Roles, STP Port States and Timers en STP Topology Changes), het artikel Types of Spanning Tree Protocol van GeeksforGeeks en de video Spanning Tree Protocol van PowerCert (de eerste 8,5 minuten).</p>

<h3>A. Waarom is een loop een probleem</h3>
<p>Een Ethernet-frame heeft geen TTL. Een broadcast, een multicast of een frame voor een onbekend bestemmings-MAC wordt door elke switch naar alle andere poorten gestuurd. In een netwerk met een lus blijft zo'n frame eindeloos rondgaan en elke switch maakt er bij elke passage kopieën van. Dat heet een broadcast storm: de links raken vol, de CPU van de switches loopt vast en het netwerk valt uit. Een tweede gevolg is dat de MAC-tabel flapt: hetzelfde bron-MAC wordt snel na elkaar op verschillende poorten gezien, waardoor switches niet meer weten waar een toestel hangt. Een derde gevolg zijn dubbele frames bij de ontvanger. Toch wil je redundante links, want ze zorgen ervoor dat het netwerk blijft werken als een link of switch uitvalt. STP lost dit op door de redundante links logisch uit te schakelen zolang ze niet nodig zijn.</p>

<h3>B. Het algoritme</h3>
<p>STP bouwt een boom zonder lussen (de spanning tree) in drie stappen. Eerst wordt één switch gekozen als root bridge. Daarna kiest elke andere switch zijn root port, en tot slot kiest elk netwerksegment (elke link) zijn designated port. Alle poorten die geen van beide zijn, worden geblokkeerd. De switches wisselen hiervoor BPDU's (Bridge Protocol Data Units) uit, naar een multicast-adres, standaard elke 2 seconden (hello time).</p>
<p>De bridge ID bestaat uit een priority (standaard 32768, of 32767 op OpenWrt) en het MAC-adres van de switch. De switch met de laagste bridge ID wordt de root. Bij gelijke priority beslist dus het laagste MAC-adres. Elke switch begint met te denken dat hij zelf de root is en past dat aan zodra hij een BPDU met een lagere root-ID ontvangt. Met een lagere priority kan een beheerder een bepaalde switch als root afdwingen, bijvoorbeeld een core switch.</p>
<p>De kost van een link hangt af van de snelheid (klassiek: 10 Mbit/s kost 100, 100 Mbit/s kost 19, 1 Gbit/s kost 4, 10 Gbit/s kost 2: hoe sneller, hoe lager). De root path cost is de som van de kosten van alle links op het pad naar de root.</p>

<h3>C. De poortrollen</h3>
<p>De root port is op elke niet-root switch de ene poort met de laagste root path cost naar de root. De root zelf heeft geen root port. Bij gelijke kost beslist de laagste bridge ID van de buur en daarna de laagste poort-ID.</p>
<p>De designated port is op elke link de poort aan de kant met de laagste root path cost. Bij gelijkspel wint de switch met de laagste bridge ID, en dan de laagste poort-ID. Alle poorten van de root zijn designated. Een designated port stuurt BPDU's en verstuurt data.</p>
<p>De overige poorten zijn non-designated (in Cisco-termen alternate): ze zijn geblokkeerd, ontvangen wel BPDU's en kunnen overnemen als het pad uitvalt. Root ports en designated ports sturen verkeer door. In een netwerk met N switches blijven er N-1 links in de boom over, op alle andere links blokkeert één kant.</p>

<h3>D. Poortstatussen en timers</h3>
<p>Een poort in klassiek STP (802.1D) doorloopt: blocking, listening, learning, forwarding (en disabled als hij uit staat). In blocking ontvangt de poort enkel BPDU's. In listening neemt hij deel aan de verkiezing, maar leert nog geen MAC-adressen en stuurt geen data door. In learning vult hij al zijn MAC-tabel, maar stuurt nog geen data door. In forwarding werkt hij normaal. Die tussenfases bestaan om te vermijden dat er tijdelijk een lus ontstaat terwijl de boom nog niet stabiel is.</p>
<p>De drie timers zijn hello time (tijd tussen BPDU's), forward delay (duur van listening en van learning) en max age (hoelang een switch een ontvangen BPDU bewaart zonder nieuwe te zien voor hij denkt dat het pad weg is). De klassieke waarden zijn 2 s, 15 s en 20 s. Na een wijziging duurt het dan 30 tot 50 s voor een poort data doorstuurt: eventueel eerst max age (20 s) wachten als het verlies niet direct zichtbaar was, daarna 15 s listening en 15 s learning. Op de OpenWrt-switches in het labo staat de forward delay standaard op 2 s, waardoor het veel sneller gaat.</p>
<p>Als een link rechtstreeks uitvalt (link down), zie je dat meteen en begint de herberekening zonder max age. Als de link blijft bestaan maar de BPDU's wegblijven (bijvoorbeeld door een tussenliggend toestel dat uitvalt), moet eerst max age verlopen.</p>

<h3>E. Topology changes</h3>
<p>Als een poort naar of van forwarding gaat, is dat een topologiewijziging. De switch meldt dat met een TCN-BPDU (Topology Change Notification) richting de root. De root zet daarna in zijn BPDU's de Topology Change flag aan, gedurende max age plus forward delay, en alle switches verkorten hun MAC-ageing time tot de forward delay. Zo verdwijnen oude MAC-adresvermeldingen snel en worden frames weer correct verstuurd, anders sturen switches nog naar poorten die niet meer bij het toestel horen. Tijdens die periode wordt er meer geflood.</p>
<p>Een link die uitvalt en niet in de boom lag (een geblokkeerde link) veroorzaakt geen topologiewijziging. Een nieuwe switch met een lagere bridge ID neemt de rol van root altijd over: STP kent geen voorkeur voor de zittende root.</p>

<h3>F. Varianten van STP</h3>
<p>STP (802.1D) is de klassieke versie met één boom en trage convergentie (30 tot 50 s). RSTP (802.1w) heeft dezelfde basis, maar convergeert in enkele seconden doordat switches via handshakes (proposal en agreement) onderling afspreken wanneer een poort mag forwarden, in plaats van op timers te wachten. De toestanden zijn dan discarding, learning en forwarding, en er is een extra rol alternate (reserve voor de root port) en backup (reserve voor een designated port). PVST+ is de Cisco-variant met een aparte spanning tree per VLAN, zodat verkeer van verschillende VLAN's over verschillende links gespreid kan worden. MSTP (802.1s) groepeert meerdere VLAN's in een beperkt aantal instanties met elk een eigen boom, wat minder overhead geeft dan een boom per VLAN. De Linux-bridge op de OpenWrt-switches in het labo gebruikt klassiek STP.</p>

<h3>G. Wat je in het labo ziet</h3>
<p>Met brctl showstp op een switch zie je de bridge ID, de designated root, de root port en per poort de state en de designated bridge. In Wireshark (filter stp) zie je de BPDU's met onder meer Root Identifier, Root Path Cost, Bridge Identifier, Port Identifier, Hello Time, Max Age, Forward Delay en de Topology Change flag. Een switch die geen root is, gebruikt de timers van de root, niet zijn eigen instelling. Met een lagere bridge priority maak je een switch root. Zet je STP uit en sluit je een lus, dan krijg je een broadcast storm: pings falen en de switches reageren niet meer. In een volledige mesh van vier core switches hebben alle non-root core switches een gelijkspel op de onderlinge links, dat wordt opgelost met de laagste bridge ID. Hangt een access switch maar aan één core switch, dan is hij niet redundant: valt die core switch uit, dan verliest hij zijn uplink, ook al is STP perfect geconfigureerd.</p>
`,
    qs: [
      { q: "Waarom is een lus (loop) in een Ethernet-netwerk zonder STP gevaarlijk?",
        o: ["Frames hebben geen TTL, dus broadcasts blijven eindeloos ronddraaien en vermenigvuldigen zich", "Switches kunnen geen unicastframes meer doorsturen", "IP-adressen botsen met elkaar", "De switch verlaagt automatisch de linksnelheid"],
        a: 0, e: "Een Ethernet-frame heeft geen TTL. Broadcasts worden door elke switch naar alle poorten gestuurd, dus in een lus blijven ze eindeloos ronddraaien (broadcast storm) en raken de links en CPU's vol." },
      { q: "Welke twee problemen ontstaan er naast de broadcast storm in een netwerk met een lus?",
        o: ["MAC-adrestabellen die flappen en dubbele frames bij de ontvanger", "Het subnetmasker verandert vanzelf en de DHCP-server valt uit", "De routers stoppen met routeren en ARP werkt niet meer", "De switch weigert alle BPDU's"],
        a: 0, e: "Hetzelfde bron-MAC verschijnt op meerdere poorten (MAC flapping) en een ontvanger krijgt meerdere kopieën van hetzelfde frame." },
      { q: "Welke switch wordt de root bridge?",
        o: ["De switch met het hoogste MAC-adres", "De switch met de laagste bridge ID (priority en daarna MAC-adres)", "De switch met de meeste poorten", "De switch die het eerst werd opgestart"],
        a: 1, e: "De bridge ID bestaat uit priority en MAC-adres. De laagste wint. Bij gelijke priority beslist het laagste MAC-adres." },
      { q: "Hoe kan een beheerder afdwingen dat een bepaalde switch de root wordt?",
        o: ["Door die switch een lagere bridge priority te geven dan alle andere", "Door het MAC-adres van de switch te verhogen", "Door de hello time van die switch te verlagen", "Door alle andere poorten uit te schakelen"],
        a: 0, e: "De priority staat vooraan in de bridge ID, dus een lagere priority wint van het MAC-adres. Zo kan je bijvoorbeeld een core switch root maken." },
      { q: "Wat is een root port?",
        o: ["De poort van een niet-root switch met de laagste root path cost naar de root bridge", "Elke poort van de root bridge", "Een geblokkeerde poort", "De poort waar de beheerder verbinding mee maakt"],
        a: 0, e: "Elke niet-root switch heeft precies één root port: de poort met de laagste kost naar de root. De root zelf heeft er geen." },
      { q: "Op een link tussen twee switches hebben beide kanten dezelfde root path cost. Hoe wordt bepaald welke poort designated wordt?",
        o: ["De poort aan de kant van de switch met de laagste bridge ID", "De poort aan de kant van de switch met het hoogste MAC-adres", "Willekeurig, bij elke herberekening opnieuw", "Beide poorten blijven data doorsturen"],
        a: 0, e: "Bij gelijke kost wint de switch met de laagste bridge ID (en daarna de laagste poort-ID). De andere kant wordt geblokkeerd." },
      { q: "Wat doet een geblokkeerde poort (non-designated)?",
        o: ["Ze ontvangt BPDU's maar stuurt geen data door", "Ze stuurt wel data door, maar geen BPDU's", "Ze staat uit en reageert nergens op", "Ze stuurt enkel broadcasts door"],
        a: 0, e: "Een geblokkeerde poort luistert naar BPDU's, zodat ze kan overnemen als het pad uitvalt, maar stuurt geen data door." },
      { q: "Wat is het verschil tussen de listening- en de learning-toestand?",
        o: ["Listening neemt deel aan de verkiezing zonder MAC-adressen te leren, learning leert MAC-adressen maar stuurt nog geen data door", "Listening stuurt data door, learning niet", "Learning wordt overgeslagen bij een directe linkstoring", "Er is geen verschil, het zijn twee namen voor hetzelfde"],
        a: 0, e: "Pas in forwarding wordt data doorgestuurd. Listening en learning (elk één forward delay) voorkomen tijdelijke lussen terwijl de boom nog niet stabiel is." },
      { q: "Een link in de spanning tree valt rechtstreeks uit (kabel eruit). Waarom herstelt STP dan sneller dan wanneer de link blijft bestaan maar de BPDU's wegblijven?",
        o: ["Bij link down start de herberekening meteen, anders moet eerst de max age verlopen", "Bij link down wordt STP volledig uitgeschakeld", "Omdat de hello time dan automatisch naar 0 gaat", "Er is geen verschil in hersteltijd"],
        a: 0, e: "Bij link down zie je de storing direct. Als enkel de BPDU's wegblijven, wacht de switch tot de bewaarde BPDU zijn max age bereikt (klassiek 20 s) en begint dan pas." },
      { q: "Wat gebeurt er met een geblokkeerde link als een actieve link in de boom uitvalt?",
        o: ["De geblokkeerde poort gaat via listening en learning naar forwarding en neemt het verkeer over", "Hij blijft geblokkeerd tot een beheerder ingrijpt", "Hij gaat meteen naar forwarding zonder tussenfases", "Hij wordt permanent uitgeschakeld"],
        a: 0, e: "STP herberekent de boom, de redundante link wordt gebruikt en de poort doorloopt de overgangsstatussen voor hij data doorstuurt." },
      { q: "Wat gebeurt er met een host die aan precies één access switch hangt als die access switch uitvalt?",
        o: ["De host verliest zijn connectiviteit, want er is geen alternatief pad", "STP schakelt de host automatisch over op een andere switch", "De host krijgt automatisch een nieuw IP-adres", "Niets, STP lost dit altijd op"],
        a: 0, e: "STP herstelt enkel via redundante paden in het netwerk. Een host met één verbinding heeft er geen." },
      { q: "Waarom is een topology change (TCN) belangrijk?",
        o: ["De switches laten hun MAC-tabel sneller verlopen, zodat frames niet meer naar poorten gaan die niet meer correct zijn", "De root wordt automatisch vervangen", "De switch herstart", "Alle poorten worden geblokkeerd"],
        a: 0, e: "Na een wijziging kunnen MAC-vermeldingen niet meer kloppen. De root zet de Topology Change flag aan en switches verkorten hun ageing time." },
      { q: "De root bridge valt uit. Wat bepaalt wie de nieuwe root wordt?",
        o: ["De laagste bridge ID van de overgebleven switches", "De switch die het dichtst bij de oude root hing", "De switch met de meeste poorten", "De oude root, die zichzelf herstart"],
        a: 0, e: "Er wordt opnieuw een verkiezing gehouden en de laagste bridge ID wint. Daarom stel je een secundaire root in met de op een na laagste priority." },
      { q: "De oude root komt terug online en zijn bridge ID is lager dan die van de huidige root. Wat gebeurt er?",
        o: ["Hij wordt opnieuw root en de boom wordt herberekend", "Hij blijft permanent niet-root", "Hij moet wachten tot de huidige root uitvalt", "Het netwerk blijft ongewijzigd"],
        a: 0, e: "STP kent geen voorkeur voor de zittende root: de beste bridge ID wint altijd, en dat geeft een nieuwe topologiewijziging." },
      { q: "Wat is het belangrijkste voordeel van RSTP (802.1w) ten opzichte van klassiek STP (802.1D)?",
        o: ["Veel snellere convergentie via handshakes tussen switches in plaats van wachten op timers", "Het ondersteunt geen redundante links meer", "Het gebruikt geen BPDU's", "Het werkt enkel op routers"],
        a: 0, e: "RSTP herstelt in enkele seconden. Klassiek STP heeft 30 tot 50 s nodig door de timers (max age, listening, learning)." },
      { q: "Wat doet PVST+ anders dan klassiek STP?",
        o: ["Het draait een aparte spanning tree per VLAN", "Het draait enkel op Layer 3", "Het gebruikt één boom voor alle VLAN's", "Het vervangt STP door OSPF"],
        a: 0, e: "PVST+ (Cisco) heeft een boom per VLAN, zodat verkeer van verschillende VLAN's over verschillende links gespreid kan worden." },
      { q: "Waarom werkt een netwerk met veel extra loops niet goed met STP op eenvoudige switches?",
        o: ["Meer BPDU's, herberekeningen en een zwakke CPU: als BPDU's te laat komen kan een poort ten onrechte data doorsturen en ontstaat een storm", "Omdat STP maximaal één loop toelaat", "Omdat IP-adressen opraken", "Omdat de poorten dan automatisch van snelheid wisselen"],
        a: 0, e: "Elke extra loop betekent meer verwerking en meer topologiewijzigingen. Bij overbelasting gaan BPDU's verloren en kan een poort per ongeluk forwarden. Bovendien gebruikt STP maar één boom, dus extra links leveren geen extra capaciteit." }
    ]
  },
  {
    n: 4,
    title: "VLANs, VLAN trunking and VLAN routing",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>In dit labo segmenteer je een Layer 2 netwerk met VLAN's, transporteer je het verkeer van meerdere VLAN's over één kabel met trunkpoorten en 802.1Q-tags, en laat je de VLAN's met elkaar praten via inter-VLAN routing met een router on a stick. Je werkt met dezelfde acht switches als in Lab 3 (vier access switches en vier core switches in een volledige mesh), maar nu met VLAN's in plaats van STP als hoofdthema. STP blijft wel aan staan, anders maken de trunklinks een lus. Je analyseert de tags met port mirroring en Wireshark. Als je een oefening afrondt, verwittig je de lector voor je verdergaat.</p>

<h3>Vorm van de test</h3>
<p>Net als bij Lab 2 en Lab 3 is er aan het begin een korte meerkeuzetest. Het gaat om begrip: je moet geen commando's of syntax kennen, wel kunnen uitleggen wat er in een netwerk met VLAN's gebeurt en waarom, bijvoorbeeld waarom er geen verbinding is tussen VLAN's en hoe de tag eruitziet.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab4.pdf, sectie 1 Preparation op pagina 3, staan drie bronnen: het artikel Virtual Local Area Networks (VLANs) van Practical Networking (let op de woordkeuze), het artikel Routing Between VLANs &amp; Layer 3 Switches (de Cisco-commando's hoef je niet te leren) en het artikel Inter-Switch Link and IEEE 802.1Q Frame Format van Cisco (enkel het deel over 802.1Q).</p>

<h3>A. Wat is een VLAN en waarom</h3>
<p>Een VLAN (Virtual LAN) verdeelt één fysieke switch of één fysiek netwerk in meerdere logische Layer 2 netwerken. Elk VLAN is een eigen broadcast domain: een broadcast (bijvoorbeeld een ARP-request) bereikt enkel de poorten van hetzelfde VLAN. Daardoor kunnen hosts in verschillende VLAN's elkaar niet bereiken, ook al hangen ze aan dezelfde switch. De switch houdt per VLAN een aparte MAC-tabel bij en stuurt een frame enkel naar poorten van het VLAN waartoe het frame behoort.</p>
<p>De voordelen zijn minder broadcastverkeer, betere beveiliging (afdelingen worden gescheiden) en flexibiliteit, want de groepering hangt af van configuratie en niet van de kabels. Elk VLAN krijgt in de regel een eigen IP-subnet. Omdat de VLAN's gescheiden broadcast domains zijn, is er voor verkeer tussen twee VLAN's een router (Layer 3) nodig.</p>

<h3>B. Access- en trunkpoorten, tagged en untagged</h3>
<p>Een access-poort behoort tot één VLAN en is bedoeld voor eindapparaten zoals pc's, printers en servers. Die apparaten kennen geen VLAN-tags, dus de switch werkt in beide richtingen zonder tag: een binnenkomend untagged frame krijgt het VLAN van de poort (de PVID, Port VLAN ID), en bij het buitengaan haalt de switch de tag weg. Op OpenWrt noem je dat een untagged poort, in de GUI aangeduid met U (en U* als de poort ook de PVID is).</p>
<p>Een trunkpoort verbindt switches en transporteert meerdere VLAN's over één kabel. Daarvoor wordt elk frame voorzien van een 802.1Q-tag met het VLAN-nummer. De poort is dan een tagged (T) lid van die VLAN's. Zo weet de switch aan de andere kant bij welk VLAN een frame hoort. Tag je een VLAN niet op de trunk, dan kan dat VLAN niet over de link: hosts van dat VLAN aan verschillende switches kunnen elkaar niet bereiken, of het verkeer lekt in een ander VLAN als de poort untagged lid is. Op een trunk geef je daarom geen untagged VLAN/PVID als alle frames een tag moeten dragen.</p>
<p>Alle poorten in VLAN 1 (het default VLAN, untagged) betekent dat het netwerk zich gedraagt als één gewone, niet-gesegmenteerde switch. Het beheer-IP van de switch zit standaard enkel in VLAN 1: wil je een switch beheren, dan sluit je je pc aan op een VLAN 1 poort.</p>

<h3>C. De IEEE 802.1Q-tag</h3>
<p>De tag is 4 bytes (32 bits) en wordt in het Ethernet-frame ingevoegd tussen het bron-MAC-adres en het EtherType/lengteveld (Layer 2, MAC-sublaag). Hij bestaat uit: TPID (16 bits, waarde 0x8100, geeft aan dat het een 802.1Q-frame is), PCP (3 bits, Priority Code Point, voor Quality of Service), DEI (1 bit, Drop Eligible Indicator) en VID (12 bits, het VLAN-nummer). Doordat de tag 12 bits heeft voor het VLAN-nummer, zijn er 4096 waarden, waarvan 0 en 4095 gereserveerd zijn, dus 4094 bruikbare VLAN's (1 tot 4094). Dat is de reden van de grens op het aantal VLAN's. Door de extra 4 bytes kan het frame 1522 bytes worden in plaats van 1518.</p>

<h3>D. Inter-VLAN routing</h3>
<p>Een Layer 2 switch kan niet tussen VLAN's routeren. Er zijn twee gebruikelijke oplossingen. Bij router on a stick is de router met één trunklink verbonden en maakt hij per VLAN een logische sub-interface (op Linux lan2.1, lan2.2, ...), elk met een IP-adres in het subnet van dat VLAN. Dat adres is de default gateway van de hosts in dat VLAN. Een pakket van VLAN 2 naar VLAN 3 komt getagd met VLAN 2 aan op de router, wordt gerouteerd en gaat over dezelfde kabel terug, nu getagd met VLAN 3. Op de link naar de router zie je dus elk pakket twee keer. Alle sub-interfaces delen dezelfde fysieke poort en dus hetzelfde MAC-adres, maar het VLAN-ID scheidt de netwerken.</p>
<p>Een Layer 3 switch combineert switching en routing in één toestel, met een virtuele interface (SVI) per VLAN, en routeert meestal in hardware, wat sneller is. Router on a stick is goedkoper maar de ene trunklink is een bottleneck, omdat al het verkeer tussen VLAN's er twee keer over gaat.</p>

<h3>E. Wat je in het labo doet</h3>
<p>Je bouwt eerst de opstelling zonder VLAN's: firewall uit, de pakketten ip-full, ip-bridge en tc-full installeren (daarna de nieuwe WAN-interface terug op LAN zetten), STP aan op alle switches vóór je kabels aansluit, alle poorten untagged in VLAN 1 en pas verder gaan als je volledige connectiviteit hebt. Daarna maak je vier VLAN's: op een access switch zitten poort 1 tot 5 in het VLAN van de eigen switch en de poorten 6 tot 8 elk in een van de andere VLAN's, op een core switch zitten twee poorten per VLAN. Je doet dat in LuCI onder Network, Interfaces, Devices en dan Bridge VLAN filtering. Met bridge vlan show op de command line zie je de tabel.</p>
<p>Voor de trunks maak je de uplinks en de core-links tagged lid van alle vier de VLAN's. De hostpoorten blijven access, en op de core switches blijven de poorten die niet in een trunk zitten untagged in VLAN 1, zodat beheer makkelijk blijft. Met poortmirroring (tc met clsact en een mirred-actie) kopieer je het verkeer van een trunkpoort naar een vrije poort, waar je laptop met Wireshark hangt. Op een access-poort zie je geen tags, want die worden daar weggehaald; op een trunkpoort wel.</p>
<p>Tot slot voer je routing in. De hosts krijgen een /24-masker en als gateway 10.1.n.254. De switches krijgen een beheer-IP in het VLAN 1-subnet (10.1.1.1 tot 10.1.1.8, met /24) en als gateway 10.1.1.254. De router haalt lan2 uit de bridge, maakt de devices lan2.1 tot lan2.4 (VLAN 802.1Q) en per VLAN een interface met 10.1.n.254/24, zonder gateway en zonder DHCP. De switchpoort naar de router is tagged lid van de VLAN's 1 tot 4 zonder untagged VLAN. Met cat /proc/net/vlan/config, ip addr en ip route controleer je de router.</p>

<h3>F. Wat je in het labo ziet</h3>
<p>Een host in het ene VLAN kan geen host in een ander VLAN bereiken zolang er geen router is, ook niet via de trunks. Hosts in hetzelfde VLAN aan verschillende switches kunnen elkaar wel bereiken zolang dat VLAN op elke trunk ertussen getagd is. Een /16-masker werkt zonder router nog (alle hosts liggen op papier in hetzelfde subnet) maar met een router moet elk VLAN een eigen subnet hebben, anders denkt de host dat een host in een ander VLAN lokaal bereikbaar is en stuurt hij nooit naar de gateway. Als VLAN 3 niet getagd is op de poort naar de router, krijgt VLAN 3 geen gateway en komt er geen enkel antwoord van het 10.1.3.254-interface. Als een router-interface een verkeerd IP of masker heeft, kunnen de hosts van dat VLAN hun gateway niet bereiken. Een traceroute binnen een VLAN toont één hop, naar een ander VLAN twee hops (de router en dan de bestemming).</p>
`,
    qs: [
      { q: "Wat is een VLAN?",
        o: ["Een logisch Layer 2 netwerk (broadcast domain) op een fysieke switch of netwerk", "Een versleutelde tunnel tussen twee sites", "Een draadloos netwerk", "Een routingprotocol"],
        a: 0, e: "Een VLAN verdeelt een fysiek netwerk in meerdere logische Layer 2 netwerken. Elk VLAN is een apart broadcast domain." },
      { q: "Twee hosts hangen aan dezelfde switch maar in verschillende VLAN's. Hoe is de communicatie tussen beide?",
        o: ["Ze communiceren normaal, want ze hangen aan dezelfde switch", "Zonder router is er geen communicatie, want elk VLAN is een apart broadcast domain", "Enkel broadcasts komen door", "Enkel als het masker /16 is"],
        a: 1, e: "De switch stuurt frames enkel naar poorten van hetzelfde VLAN. Voor verkeer tussen VLAN's is een Layer 3 apparaat (router) nodig, ook als de hosts aan dezelfde switch hangen." },
      { q: "Hoe groot is een IEEE 802.1Q-tag en waar zit ze in het frame?",
        o: ["4 bytes, tussen het bron-MAC-adres en het EtherType", "2 bytes, na de payload", "8 bytes, voor het preamble", "4 bytes, na de CRC"],
        a: 0, e: "De tag is 4 bytes (TPID 16 bits, PCP 3, DEI 1 en VID 12 bits) en wordt ingevoegd na het bron-MAC-adres." },
      { q: "Waarom kunnen er maximaal 4094 bruikbare VLAN's zijn?",
        o: ["Het VID-veld heeft 12 bits (4096 waarden) en 0 en 4095 zijn gereserveerd", "Een switch heeft maar 4094 poorten", "Het TPID-veld heeft 12 bits", "Omdat het frame maximaal 1500 bytes mag zijn"],
        a: 0, e: "12 bits geven 4096 waarden. VID 0 (geen VLAN, enkel prioriteit) en 4095 zijn gereserveerd, dus 1 tot 4094 zijn bruikbaar." },
      { q: "Wat betekent tagged op een switchpoort?",
        o: ["De poort stuurt frames van dat VLAN met een 802.1Q-tag uit, en verwacht tags bij binnenkomst", "De poort is uitgeschakeld", "De poort verwijdert elke tag en hoort bij VLAN 1", "De poort versleutelt het verkeer"],
        a: 0, e: "Tagged: het VLAN-nummer wordt in een tag meegestuurd, zodat de overkant weet bij welk VLAN het frame hoort. Dat gebruik je op trunks." },
      { q: "Wat betekent untagged op een switchpoort?",
        o: ["Frames van dat VLAN verlaten de poort zonder tag, en binnenkomende frames zonder tag worden aan dat VLAN (de PVID) toegewezen", "De poort is lid van geen enkel VLAN", "De poort laat enkel broadcasts toe", "De poort gebruikt automatisch alle VLAN's"],
        a: 0, e: "Untagged is het gedrag voor eindapparaten: ze kennen geen tags. De switch voegt bij binnenkomst het VLAN van de poort toe en haalt de tag bij het uitgaan weg." },
      { q: "Je tagt VLAN 3 niet op een trunk tussen twee switches. Wat is het gevolg?",
        o: ["Hosts in VLAN 3 aan verschillende switches kunnen elkaar niet meer bereiken over die link", "Niets, VLAN 3 loopt automatisch mee", "Alle VLAN's vallen uit", "De trunk wordt een access-poort"],
        a: 0, e: "Een VLAN dat niet op de trunk getagd is, wordt niet over die link verstuurd. Hosts van dat VLAN aan de andere kant zijn dan onbereikbaar." },
      { q: "Welke poort moet je mirroren om een frame met een 802.1Q-tag te zien?",
        o: ["Een trunkpoort", "Een access-poort van een host", "Eender welke poort, de tag is overal zichtbaar", "De poort van de laptop zelf"],
        a: 0, e: "Op trunkpoorten dragen de frames een tag. Op access-poorten is de tag weggehaald, dus daar zie je geen tags." },
      { q: "Wat is een PVID?",
        o: ["Het VLAN dat de switch toekent aan untagged frames die binnenkomen op de poort", "Het aantal VLAN's op een poort", "Een prioriteitsveld in de tag", "Het MAC-adres van het VLAN"],
        a: 0, e: "De Port VLAN ID is het standaard VLAN van een poort: untagged frames die binnenkomen worden daarmee gemerkt." },
      { q: "Wat is router on a stick?",
        o: ["Een router met één trunklink naar de switch en per VLAN een logische sub-interface met een IP in dat VLAN-subnet", "Een router met één fysieke poort per VLAN", "Een switch die routeert in hardware", "Een router zonder IP-adressen"],
        a: 0, e: "Eén fysieke trunk, meerdere 802.1Q-sub-interfaces. Elke sub-interface is de default gateway van zijn VLAN." },
      { q: "Je pingt van een host in VLAN 2 naar een host in VLAN 3 via een router on a stick. Hoe vaak zie je het echo request op de link naar de router?",
        o: ["Twee keer: eerst getagd met VLAN 2 naar de router, daarna getagd met VLAN 3 terug", "Eén keer, getagd met VLAN 2", "Nul keer, de router gebruikt een andere kabel", "Drie keer, met drie verschillende MAC-adressen"],
        a: 0, e: "Het pakket gaat over dezelfde kabel heen en terug. Het VLAN-ID en de MAC-adressen veranderen, de IP-adressen blijven, de TTL daalt met 1." },
      { q: "Waarom hebben alle sub-interfaces van de router hetzelfde MAC-adres, terwijl ze toch als aparte netwerken werken?",
        o: ["Ze zitten op dezelfde fysieke poort; het VLAN-ID in de tag scheidt de netwerken", "Omdat een router maar één IP-adres mag hebben", "Omdat het MAC-adres bij elke ping verandert", "Het is een fout in de configuratie"],
        a: 0, e: "Het MAC-adres hoort bij de fysieke poort. Door de 802.1Q-tag en een eigen IP-subnet per sub-interface zijn het logisch gescheiden netwerken." },
      { q: "Waarom moet je bij inter-VLAN routing het masker van /16 naar /24 veranderen?",
        o: ["Elk VLAN heeft een eigen subnet nodig; met /16 zou een host andere VLAN's als lokaal beschouwen en niet naar de gateway sturen", "Omdat /16 niet bestaat in OpenWrt", "Omdat de router enkel /24 kan", "Om meer IP-adressen te krijgen"],
        a: 0, e: "Met een /16 liggen 10.1.1.x en 10.1.3.x in hetzelfde subnet. De host zou rechtstreeks ARP'en en nooit de gateway gebruiken, terwijl een broadcast het andere VLAN niet bereikt." },
      { q: "Het beheer-IP van een switch is 10.1.3.5, je pc staat in VLAN 1 (10.1.1.x). Wat is er mis en wat is de oplossing?",
        o: ["Het beheer-IP zit in het subnet van VLAN 3 terwijl het beheer via VLAN 1 loopt; verander het naar een adres in het VLAN 1-subnet en geef een gateway", "Niets, het werkt altijd", "De pc heeft te veel poorten", "Het masker moet naar /8"],
        a: 0, e: "De switch wordt beheerd via VLAN 1, dus zijn IP moet in het VLAN 1-subnet (10.1.1.0/24) liggen, met gateway 10.1.1.254, anders kan hij hosts in andere VLAN's niet antwoorden." },
      { q: "Wat gebeurt er als VLAN 3 niet getagd is op de switchpoort naar de router?",
        o: ["De router ontvangt geen VLAN 3-verkeer en hosts in VLAN 3 bereiken hun gateway 10.1.3.254 niet", "Alle VLAN's vallen uit", "De router maakt het VLAN zelf aan", "Niets, de router tagt het zelf"],
        a: 0, e: "Zonder VLAN 3 op die poort komen de frames van VLAN 3 nooit bij de sub-interface lan2.3 aan. Hosts in VLAN 3 krijgen geen antwoord van hun gateway." }
    ]
  },
  {
    n: 5,
    title: "Firewall",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>In dit labo zet je de firewall van de OpenWrt-routers weer aan (in Lab 2 tot 4 stond hij uit) en bepaal je met zones, policies en regels welk verkeer door mag. Je werkt op het netwerk van Lab 2: vier switches en vier routers in een ring, router n heeft LAN1 10.1.n.3 en LAN2 10.1.(n+1).2, de .10-host gebruikt 10.1.n.2 als gateway en de .11-host 10.1.n.3. Je blokkeert eerst één host, dan één dienst (SSH), je vergelijkt een denylist met een allowlist en tot slot leg je het beveiligingsbeleid van een bedrijf met vier afdelingen vast. Als je een oefening afrondt, verwittig je de lector.</p>

<h3>Vorm van de test</h3>
<p>Net als bij de vorige labo's is er aan het begin een korte meerkeuzetest. Het gaat om begrip: je moet geen OpenWrt-commando's kennen, wel weten wat een zone, een policy en een regel betekenen en wat er met een pakket gebeurt.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab5.pdf, sectie 1 Preparation op pagina 3, staan de bronnen: What is a firewall? van Cisco en Firewall configuration (/etc/config/firewall) van OpenWrt. De sectie over 22.03 en later met fw4 mag je overslaan. In Exercise 3 komt ook een artikel van DZone over allowlist en denylist access control aan bod.</p>

<h3>A. Wat een firewall is</h3>
<p>Een firewall bekijkt elk pakket en beslist op basis van regels of het door mag. De firewall van OpenWrt is een stateful packet filter op Layer 3 en 4: hij kijkt naar IP-adressen, het protocol (TCP, UDP, ICMP), poortnummers en de toestand van de verbinding. Hij kijkt niet naar de inhoud: "SSH" herkent hij enkel als TCP met bestemmingspoort 22.</p>
<p>Stateful betekent dat de firewall verbindingen bijhoudt (connection tracking). Een pakket van een verbinding die al toegelaten is (established) of daarbij hoort (related), zoals het antwoord op een ping of de rest van een TCP-sessie, wordt meteen toegelaten, nog voor de regels bekeken worden. Enkel het eerste pakket van een nieuwe verbinding gaat door de regels. Daarom blijft een open SSH-sessie werken als je daarna een blokkeerregel toevoegt, terwijl een nieuwe sessie geweigerd wordt. Een stateless filter zou elk pakket apart beoordelen en ook een regel nodig hebben voor de antwoorden.</p>

<h3>B. Zones en policies</h3>
<p>Een zone is een groep van één of meer netwerkinterfaces met hetzelfde vertrouwensniveau, bijvoorbeeld lan en wan. Elke interface hoort bij hoogstens één zone. Een interface die in geen enkele zone zit, valt terug op de globale standaardpolicies (in OpenWrt input en forward REJECT). Daarom moet je in dit labo de nieuwe interface lan2 aan de zone lan toevoegen, anders verlies je de connectiviteit via LAN2.</p>
<p>Elke zone heeft drie policies. INPUT geldt voor verkeer vanuit de zone naar de router zelf (ping naar een adres van de router, LuCI, SSH). OUTPUT geldt voor verkeer dat de router zelf naar de zone stuurt. FORWARD (in LuCI "Intra zone forward") geldt voor verkeer dat door de router gaat tussen twee netwerken van dezelfde zone. Verkeer tussen twee verschillende zones regel je met forwardings ("Allow forward to destination zones"). Zonder forwarding geldt de globale forward-policy. In de standaardconfiguratie heeft lan INPUT, OUTPUT en FORWARD op ACCEPT en is wan veel strenger (input en forward REJECT, met masquerading).</p>

<h3>C. INPUT of FORWARD</h3>
<p>Het verschil hangt af van het bestemmings-IP van het pakket. Is dat een adres van de router zelf (bijvoorbeeld 10.1.1.10 pingt 10.1.1.2), dan is de router de eindbestemming en geldt INPUT. Is het een andere host (10.1.1.10 pingt 10.1.3.10), dan routeert de router het pakket en geldt FORWARD, ook al is de router de default gateway van de host. Het gateway-adres staat enkel als bestemmings-MAC in het frame, niet als bestemmings-IP. Een regel op INPUT naar 10.1.x.2 houdt dus geen verkeer tegen dat via die router naar een ander subnet gaat.</p>

<h3>D. Regels</h3>
<p>Een regel bestaat uit een match (protocol, bronzone, bronadres, bronpoort, bestemmingszone, bestemmingsadres, bestemmingspoort) en een actie. ACCEPT laat het pakket door. REJECT gooit het weg en stuurt een fout terug (TCP reset of ICMP port unreachable), waardoor de client meteen "connection refused" of "destination port unreachable" ziet. DROP gooit het stil weg: de client wacht tot een timeout. REJECT is handig binnen het eigen LAN (snelle, duidelijke foutmelding), DROP aan de WAN-kant (geen informatie voor een aanvaller, trage poortscans).</p>
<p>De bestemmingszone bepaalt het soort verkeer: "Device (input)" is verkeer naar de router zelf, een zone of "Any zone (forward)" is verkeer door de router. Laat je het protocol op de standaard TCP+UDP staan, dan matcht de regel geen ping (ICMP); kies "Any" om alles te matchen. Laat je de bronpoort leeg, want een client gebruikt een willekeurige hoge poort.</p>
<p>De regels worden van boven naar onder gecontroleerd en de eerste regel die matcht, beslist (first match wins). Een ACCEPT-regel die een uitzondering is op een REJECT-regel moet daarom boven die REJECT-regel staan. Als geen enkele regel matcht, beslist de policy van de zone. Je kan zien welke regel actief is en hoeveel pakketten ze matchte op de router zelf, want LuCI toont enkel de configuratie: fw4 print of nft list ruleset tonen de echte regels met een teller (counter packets) per regel.</p>

<h3>E. Denylist en allowlist</h3>
<p>Bij een denylist is alles toegelaten behalve wat je expliciet blokkeert: een zone-policy ACCEPT met een paar REJECT-regels. Dat is snel opgezet en breekt zelden iets, maar een nieuwe of vergeten dienst is meteen bereikbaar (fail open). Bij een allowlist is alles geblokkeerd behalve wat je expliciet toelaat: een zone-policy REJECT of DROP met ACCEPT-regels. Dat volgt het principe van least privilege en is veiliger, want een vergeten of nieuwe dienst blijft dicht, maar het is meer werk: je moet elke nodige stroom kennen en beschrijven, anders breekt er iets. Voor een gastennetwerk kies je een allowlist.</p>

<h3>F. Waar de regel moet staan</h3>
<p>Een firewall kan enkel verkeer filteren dat door hem passeert. In een netwerk met meerdere routers moet je dus nagaan langs welke router(s) een pakket gaat: welke gateway gebruikt de host, en welke route volgt de router daarna. In dit labo gebruiken de .10- en de .11-host van hetzelfde subnet een andere gateway en dus een andere router. Een regel op één router houdt dan maar de helft van het verkeer tegen. Omdat het antwoord bovendien een andere weg terug kan nemen dan de vraag (asymmetrische routing), kan een router die de vraag nooit zag het antwoord als een nieuw pakket beoordelen en het blokkeren. Alle firewall-instellingen staan in /etc/config/firewall (UCI), in LuCI onder Network en dan Firewall. In OpenWrt 22.03 en later zet fw4 die om naar nftables-regels in de tabel inet fw4.</p>
`,
    qs: [
      { q: "Wat voor firewall is de firewall van OpenWrt?",
        o: ["Een stateful packet filter op Layer 3 en 4 (IP-adressen, protocollen, poorten, verbindingstoestand)", "Een stateless filter op Layer 2 (MAC-adressen)", "Een proxy die de inhoud van elke webpagina controleert", "Een antivirusprogramma op de router"],
        a: 0, e: "OpenWrt filtert op IP, protocol, poort en de toestand van de verbinding (connection tracking). Het kijkt niet naar de inhoud van de pakketten." },
      { q: "Host 10.1.1.10 pingt 10.1.1.2, een adres van de router zelf. Welke policy van de zone geldt?",
        o: ["FORWARD", "INPUT", "OUTPUT", "Geen, ping wordt nooit gefilterd"],
        a: 1, e: "De router is de eindbestemming van het pakket, dus het is INPUT-verkeer: eerst de input-regels, dan de input-policy van de zone van de inkomende interface." },
      { q: "Host 10.1.1.10 pingt 10.1.3.10 via zijn default gateway. Welk soort verkeer is dat op de router?",
        o: ["INPUT, want de router is de gateway", "FORWARD, want het bestemmings-IP is een andere host en de router stuurt het pakket door", "OUTPUT, want de router stuurt het weg", "Het gaat niet door de router"],
        a: 1, e: "Het bestemmings-IP is 10.1.3.10, niet de router. De gateway staat enkel als bestemmings-MAC in het frame. De router routeert het pakket: FORWARD." },
      { q: "Wat regelt de policy FORWARD (Intra zone forward) van een zone?",
        o: ["Verkeer van de zone naar de router zelf", "Verkeer tussen twee netwerken die allebei in die zone zitten", "Verkeer tussen twee verschillende zones", "Verkeer van de router naar het internet"],
        a: 1, e: "Verkeer tussen verschillende zones regel je met forwardings (Allow forward to destination zones). De forward-policy geldt voor verkeer binnen dezelfde zone." },
      { q: "Wat is het verschil tussen REJECT en DROP?",
        o: ["REJECT stuurt een fout terug (TCP reset of ICMP unreachable), DROP gooit het pakket stil weg zodat de client een timeout krijgt", "DROP stuurt een fout terug, REJECT niet", "Er is geen verschil", "REJECT blokkeert enkel TCP, DROP enkel UDP"],
        a: 0, e: "Met REJECT ziet de client meteen 'connection refused' of 'destination port unreachable'. Met DROP blijft hij wachten. DROP gebruik je meestal aan de WAN-kant, REJECT in het eigen LAN." },
      { q: "Je maakt een regel die 10.1.1.10 naar 10.1.1.2 blokkeert, maar laat het protocol op de standaard TCP+UDP staan. Wat gebeurt er met een ping?",
        o: ["De ping werkt nog, want ICMP is geen TCP of UDP", "De ping wordt geblokkeerd", "De ping wordt omgeleid", "De router herstart"],
        a: 0, e: "Ping is ICMP. Om alles van die host te blokkeren kies je protocol Any." },
      { q: "Hoe herkent de firewall SSH-verkeer?",
        o: ["Aan het protocol TCP en bestemmingspoort 22", "Door de inhoud van de pakketten te ontcijferen", "Aan het MAC-adres van de client", "Aan de gebruikersnaam root"],
        a: 0, e: "Een packet filter kijkt enkel naar Layer 3 en 4. Een SSH-server op een andere poort wordt door een regel op poort 22 niet tegengehouden." },
      { q: "Twee regels matchen hetzelfde verkeer: Block_SSH_11 (REJECT) staat bovenaan, Allow_SSH_11 (ACCEPT) eronder. Wat gebeurt er?",
        o: ["De SSH-verbinding wordt geweigerd: de eerste regel die matcht beslist", "De SSH-verbinding werkt: ACCEPT wint altijd", "Beide regels worden uitgevoerd", "De laatste regel beslist"],
        a: 0, e: "De regels worden van boven naar onder gecontroleerd, first match wins. Een uitzondering (ACCEPT) moet boven de REJECT-regel staan." },
      { q: "Er is een SSH-sessie open en je zet daarna een regel die die SSH blokkeert bovenaan. Wat gebeurt er?",
        o: ["De open sessie blijft werken, een nieuwe sessie wordt geweigerd", "De open sessie wordt meteen verbroken", "Beide sessies blijven werken", "De router blokkeert alle verkeer"],
        a: 0, e: "De firewall is stateful: pakketten van een bestaande (established) verbinding worden toegelaten voor de regels bekeken worden. Enkel nieuwe verbindingen gaan door de regels." },
      { q: "Wat gebeurt er met een pakket dat met geen enkele regel matcht?",
        o: ["De policy van de zone beslist (input-, output- of forward-policy)", "Het wordt altijd toegelaten", "Het wordt altijd gedropt", "Het wordt naar de WAN gestuurd"],
        a: 0, e: "OpenWrt heeft geen zichtbare 'permit any' of 'deny all' onderaan: als geen regel matcht, valt het pakket terug op de policy van de zone (of de globale policy als de interface in geen zone zit)." },
      { q: "Je maakt een nieuwe interface lan2 aan maar voegt ze aan geen enkele firewall-zone toe. Wat is het gevolg met de standaardconfiguratie?",
        o: ["Verkeer van en naar lan2 valt terug op de globale policies (input en forward REJECT) en wordt geblokkeerd", "Alles werkt gewoon", "lan2 komt automatisch in de zone wan", "De firewall stopt"],
        a: 0, e: "Daarom moet je in Exercise 1 lan2 aan de zone lan toevoegen om de volledige connectiviteit terug te krijgen." },
      { q: "Een regel blokkeert SSH van 10.1.x.11 naar 10.1.x.3 met bestemmingszone Device (input). Je verandert die zone naar Any zone (forward) en laat het adres 10.1.x.3 staan. Wat gebeurt er?",
        o: ["SSH naar 10.1.x.3 werkt weer: een pakket naar de router zelf is INPUT, en geen enkel doorgestuurd pakket heeft 10.1.x.3 als bestemming", "SSH wordt nu overal geblokkeerd", "Er verandert niets", "De router is niet meer bereikbaar"],
        a: 0, e: "Een forward-regel geldt enkel voor verkeer dat door de router gaat. Om SSH naar de router rechts (10.1.(x+1).3) te blokkeren, pas je het bestemmingsadres aan: dat verkeer passeert jouw router." },
      { q: "Wat beschrijft een allowlist-model in OpenWrt?",
        o: ["Zone-policy REJECT of DROP met ACCEPT-regels voor het verkeer dat moet werken", "Zone-policy ACCEPT met REJECT-regels voor de uitzonderingen", "Geen firewall", "Enkel regels op de WAN-zone"],
        a: 0, e: "Alles is dicht tenzij je het toelaat: least privilege. Een denylist is het omgekeerde: alles open, enkel wat je opsomt is dicht." },
      { q: "Een nieuwe dienst wordt op een pc gestart en niemand past de firewall aan. In welk model is die dienst meteen bereikbaar?",
        o: ["In het denylist-model", "In het allowlist-model", "In beide", "In geen van beide"],
        a: 0, e: "Een denylist stopt enkel wat je vooraf bedacht hebt (fail open). Bij een allowlist blijft een vergeten dienst dicht (fail closed), daarom is die veiliger." },
      { q: "In de allowlist laat een regel enkel A naar B op TCP-poort 8000 toe. Waarom komen de antwoorden van B terug bij A?",
        o: ["Omdat de firewall stateful is: de antwoorden horen bij een toegelaten (established) verbinding", "Omdat antwoorden nooit gefilterd worden, ook niet bij een stateless filter", "Omdat B een andere gateway gebruikt", "Omdat poort 8000 altijd open is"],
        a: 0, e: "Connection tracking herkent het antwoord als deel van de verbinding die A opende. Een tweede regel voor de terugweg is niet nodig, zolang het antwoord langs dezelfde router passeert." },
      { q: "De .10-host en de .11-host van hetzelfde subnet gebruiken een verschillende default gateway. Een blokkeerregel staat enkel op de router van de .11-host. Wat verwacht je?",
        o: ["Het verkeer van de .11-host wordt geblokkeerd, dat van de .10-host misschien niet, omdat het langs een andere router gaat", "Beide hosts worden altijd geblokkeerd", "Geen enkele host wordt geblokkeerd", "De regel wordt automatisch naar alle routers gekopieerd"],
        a: 0, e: "Een firewall filtert enkel verkeer dat door hem passeert. Kijk naar de gateway van elke host en de routes om te weten welke routers de regel nodig hebben." }
    ]
  },
  {
    n: 6,
    title: "Client-to-Site VPN with WireGuard",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>Een firewall beslist welk verkeer door mag, maar beschermt dat verkeer niet terwijl het over een netwerk gaat dat je niet controleert. Daarvoor dient een VPN (Virtual Private Network). In dit labo werk je met vier studenten rond één OpenWrt-router tussen twee netwerken: Student A (client, 10.1.1.10) haalt een foto op bij Student C (HTTP-server, 10.1.2.11). Student B (10.1.1.11) luistert mee vóór de router, Student D (10.1.2.10) na de router, allebei via port mirroring op hun switch. Eerst bekijk je wat iedereen ziet zonder VPN, daarna bouw je een WireGuard-tunnel van A naar de router (tunnelnetwerk 10.99.0.0/24, router 10.99.0.1, A 10.99.0.2) en herhaal je dezelfde download. Als je een oefening afrondt, verwittig je de lector.</p>

<h3>Vorm van de test</h3>
<p>Net als bij de vorige labo's is er aan het begin een korte meerkeuzetest. De opgave zegt het uitdrukkelijk: het gaat om begrip. Je moet geen commando's, configuratiesyntax, sleutelformaten of namen van cryptografische algoritmen kennen. Je moet wel kunnen uitleggen wat een VPN beschermt, hoe een pakket ingekapseld wordt, en wat een waarnemer aan elke kant van het VPN-endpoint wel en niet ziet.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab6.pdf, sectie 1 Preparation op pagina 3, staan de bronnen: VPN essentials van Network Academy (inner en outer packet bij een remote access VPN), een video van ongeveer 7 minuten over hoe WireGuard werkt, de Conceptual Overview op wireguard.com tot en met "Built-in Roaming" (versturen en ontvangen, AllowedIPs in beide richtingen, hoe een peer het endpoint van de andere leert), de hoofdtekst van Protocol &amp; Cryptography (welke berichten, in welke volgorde, wanneer data mag) en de sectie "Packet Flow" van WireGuard Endpoints and IP Addresses van Pro Custodibus (de NAT-stappen mag je overslaan).</p>

<h3>A. Wat een VPN doet</h3>
<p>Een VPN maakt een beveiligde logische verbinding over een onvertrouwd netwerk, zoals het internet. Aan het ene endpoint wordt het verkeer versleuteld en ingekapseld, daarna gaat het over het onvertrouwde netwerk en aan het andere endpoint wordt het weer ontcijferd en uitgepakt. Er zijn twee vormen. Een site-to-site VPN verbindt volledige netwerken via hun gateways: de hosts merken er niets van. Een client-to-site VPN (remote access VPN) verbindt één toestel met een beschermd netwerk: het toestel draait VPN-clientsoftware en bouwt een tunnel naar een VPN-gateway aan de rand van het netwerk van de organisatie. Daarna bereikt het de interne servers alsof het in het interne netwerk zit. De interne servers hebben geen VPN-software nodig: zij krijgen gewoon pakketten die de gateway doorstuurt.</p>
<p>Belangrijk: een VPN beschermt het verkeer enkel tussen de twee endpoints. Na de gateway gaat het pakket weer in klare tekst verder naar de server. Een VPN is dus geen end-to-end versleuteling zoals HTTPS. Wie op het interne netwerk achter de gateway meeluistert, ziet alles van een onversleuteld protocol zoals HTTP.</p>

<h3>B. Inkapseling: inner en outer packet</h3>
<p>Bij een VPN zijn er twee IP-headers. Het inner packet is het pakket dat de client eigenlijk wil sturen, met de echte bron en bestemming, bijvoorbeeld 10.99.0.2 (het tunneladres van de client) naar 10.1.2.11 (de server), met daarin TCP en HTTP. Dat volledige inner packet, inclusief zijn IP-header, wordt versleuteld en wordt de payload van een outer packet. Het outer packet gaat van het fysieke adres van de client (10.1.1.10) naar het fysieke adres van het VPN-endpoint (10.1.1.2), bij WireGuard in UDP. De outer header moet in klare tekst staan, want daarmee routeert het onvertrouwde netwerk het pakket naar het endpoint. Het endpoint ontcijfert het, gooit de outer headers weg en routeert het inner packet op basis van zijn bestemming verder naar de server.</p>
<p>Daarom heeft de client twee IP-identiteiten: zijn gewone adres op het fysieke netwerk (voor het outer packet) en een adres in de tunnel (voor het inner packet). Een router achter de gateway ziet als bron het tunneladres en niet het fysieke adres van de client: dat stond enkel in de outer header.</p>

<h3>C. Wat een waarnemer ziet</h3>
<p>Een aanvaller op het onvertrouwde netwerk, tussen de client en het endpoint, ziet enkel het outer packet: de fysieke IP-adressen van client en endpoint, UDP en de poort van de VPN (bij WireGuard standaard 51820), het feit dat het WireGuard is, en de grootte, het aantal en het tijdstip van de pakketten. Hij ziet niet de echte bestemming, niet het protocol of de poort van de applicatie, niet het HTTP-request en niet de inhoud. Hij kan het bestand dus niet reconstrueren, en omdat elk pakket ook geauthenticeerd is, kan hij niets ongemerkt aanpassen of opnieuw afspelen. Een waarnemer na het endpoint ziet het ontcijferde inner packet: tunneladres van de client, adres en poort van de server, en bij HTTP het volledige request en de inhoud. Zonder VPN ziet een waarnemer op beide plaatsen alles van een HTTP-download.</p>
<p>Bij het doorsturen door een router veranderen de MAC-adressen bij elke hop (nieuw Ethernet-frame) en daalt de TTL met 1, maar de IP-adressen blijven gelijk (geen NAT).</p>

<h3>D. WireGuard</h3>
<p>WireGuard is een modern, open-source VPN-protocol: een kleine codebase, een vaste set moderne cryptografische algoritmen (er valt niets te onderhandelen) en een minimale configuratie, ingebouwd in de Linux-kernel en beschikbaar op OpenWrt en alle grote besturingssystemen. Het werkt op Layer 3: het maakt een virtuele netwerkinterface (bijvoorbeeld wg0). Pakketten die naar die interface gerouteerd worden, worden versleuteld en in UDP naar de andere kant gestuurd. WireGuard gebruikt enkel UDP, nooit TCP.</p>
<p>Elk toestel heet een peer en wordt geïdentificeerd door een sleutelpaar, niet door gebruikersnamen of certificaten. De private key blijft geheim op het toestel en wordt nooit verstuurd. De public key deel je met de andere peers: die herkennen je eraan. Uit de private key kan je de public key berekenen, maar niet omgekeerd. Elke peer heeft een eigen sleutelpaar, zodat je peers kan onderscheiden en apart kan intrekken.</p>

<h3>E. AllowedIPs en cryptokey routing</h3>
<p>Per peer configureer je de AllowedIPs: de IP-adressen die bij die peer horen. Ze worden in twee richtingen gebruikt. Bij versturen kijkt WireGuard naar het bestemmings-IP van het pakket en kiest de peer wiens AllowedIPs dat adres bevatten: met diens sleutels wordt het versleuteld en naar diens endpoint gestuurd. Bij ontvangen ontcijfert WireGuard het pakket en controleert dat het bron-IP van het inner packet in de AllowedIPs van de peer zit die het stuurde; anders wordt het weggegooid. Zo hoort een tunneladres altijd bij één sleutel en kan een peer geen ander adres vervalsen. Op de server krijgt een client typisch één adres (10.99.0.2/32).</p>
<p>Op de client bepaalt AllowedIPs ook welk verkeer door de tunnel gaat. Met AllowedIPs = 10.99.0.1/32, 10.1.2.0/24 gaat enkel verkeer naar de router in de tunnel en naar het interne netwerk door de tunnel; al de rest (internet, het eigen lokale netwerk) gaat er gewoon naast. Dat heet split tunneling. Met AllowedIPs = 0.0.0.0/0 gaat al het IPv4-verkeer door de tunnel: een full tunnel.</p>

<h3>F. Endpoint en roaming</h3>
<p>Het Endpoint is het echte IP-adres en de UDP-poort waar de versleutelde pakketten naartoe gaan, bijvoorbeeld 10.1.1.2:51820. Het is de bestemming van het outer packet. De client moet het endpoint van de server kennen. De server hoeft dat van de client niet te kennen: als hij een correct geauthenticeerd pakket ontvangt, onthoudt hij het bronadres en de bronpoort van het outer packet als endpoint van die peer, en antwoordt daarheen. Verandert de client van adres (bijvoorbeeld van wifi naar 4G), dan werkt de server het endpoint gewoon bij: dat is built-in roaming. Een gevolg: zolang de client niets stuurde, kan de server geen verbinding met hem starten.</p>

<h3>G. De handshake en de berichten</h3>
<p>WireGuard is stil: er wordt niets verstuurd zolang er geen verkeer voor de tunnel is. Een interface aanzetten geeft dus nog geen pakketten en wg show toont nog geen "latest handshake". Pas als het eerste IP-pakket voor de tunnel klaarstaat, start de peer de handshake. Die bestaat uit één rondgang (1-RTT). Er zijn vier soorten berichten:</p>
<p>1. Handshake Initiation: van de initiator (hier de client) naar de responder. Het bevat een tijdelijke (ephemeral) public key in klare tekst, de versleutelde statische public key van de initiator en een versleutelde timestamp tegen replay. 2. Handshake Response: van de responder terug, met zijn eigen ephemeral public key. Daarna leiden beide kanten dezelfde sessiesleutels af. 3. Cookie Reply: enkel als de responder onder zware belasting staat, als bescherming tegen denial of service; in het labo zie je die normaal niet. 4. Transport Data: de versleutelde inner packets. De initiator stuurt als eerste data; de responder mag pas data sturen nadat hij een eerste geldig datapakket van de initiator ontving, want dat bevestigt de handshake.</p>
<p>In de handshake zit geen gebruikersdata: de echte bestemming van het pakket staat er niet in. Geen enkele private key wordt verstuurd, en ook de statische public keys zijn voor een meeluisteraar niet zichtbaar (die van de initiator is versleuteld, die van de responder wordt niet verstuurd). Een Transport Data-pakket toont enkel een receiver index, een teller en de versleutelde bytes. De sessiesleutels worden geregeld (om de paar minuten) vernieuwd met een nieuwe handshake. Optioneel stuurt PersistentKeepalive geregeld een leeg pakket, bijvoorbeeld om een NAT-mapping open te houden; in het labo laat je het uit zodat de eerste pakketten duidelijk te zien zijn.</p>

<h3>H. Wat het labo toont</h3>
<p>Zonder VPN kan Student B, die geen zender, ontvanger of router is, toch de IP-adressen, de TCP-poorten, het HTTP-request met de bestandsnaam, de headers en de volledige foto zien (in Wireshark via File, Export Objects, HTTP). Met de tunnel ziet B enkel WireGuard-pakketten tussen 10.1.1.10 en 10.1.1.2 op UDP 51820. Student D ziet na de router nog altijd alles, maar nu met bron 10.99.0.2. Wil je ook dat stuk beschermen, dan heb je end-to-end versleuteling nodig, zoals HTTPS (TLS) tussen client en server, of een tunnel die tot bij de server loopt.</p>
`,
    qs: [
      { q: "Wat doet een firewall dat een VPN niet doet, en omgekeerd?",
        o: ["Een firewall beslist welk verkeer door mag, een VPN beschermt (versleutelt en authenticeert) het verkeer terwijl het over een onvertrouwd netwerk gaat", "Een firewall versleutelt verkeer, een VPN filtert pakketten", "Ze doen hetzelfde", "Een VPN vervangt de routing, een firewall de switching"],
        a: 0, e: "In Lab 5 bepaalde de firewall wat door mocht, maar het toegelaten verkeer was nog leesbaar voor wie meeluistert. Een VPN maakt een beveiligde logische verbinding over een netwerk dat je niet controleert." },
      { q: "Wat is het verschil tussen een site-to-site VPN en een client-to-site (remote access) VPN?",
        o: ["Site-to-site verbindt volledige netwerken via hun gateways, client-to-site verbindt één toestel met clientsoftware met een beschermd netwerk", "Site-to-site gebruikt UDP, client-to-site TCP", "Client-to-site versleutelt niet", "Site-to-site werkt enkel binnen één LAN"],
        a: 0, e: "Bij client-to-site draait het toestel zelf VPN-software en bouwt het een tunnel naar de VPN-gateway aan de rand van het netwerk. In dit labo is A de client en de OpenWrt-router de gateway." },
      { q: "Moet de interne webserver (Student C) VPN-software draaien om bereikbaar te zijn via een client-to-site VPN?",
        o: ["Nee, de gateway ontcijfert het pakket en stuurt het als gewoon IP-pakket door naar de server", "Ja, anders kan hij het pakket niet ontcijferen", "Ja, maar enkel de public key", "Enkel als de server Windows draait"],
        a: 0, e: "De tunnel stopt op de gateway. De server krijgt een gewoon pakket en antwoordt via zijn default gateway, die het antwoord weer door de tunnel stuurt." },
      { q: "A (fysiek 10.1.1.10, tunnel 10.99.0.2) stuurt via de tunnel een pakket naar C (10.1.2.11). Het VPN-endpoint is 10.1.1.2. Welke adressen staan in de outer IP-header?",
        o: ["Bron 10.1.1.10, bestemming 10.1.1.2", "Bron 10.99.0.2, bestemming 10.1.2.11", "Bron 10.1.1.10, bestemming 10.1.2.11", "Bron 10.99.0.2, bestemming 10.1.1.2"],
        a: 0, e: "De outer header gaat van het fysieke adres van de client naar het endpoint: daarmee routeert het onvertrouwde netwerk het pakket. De inner header (10.99.0.2 naar 10.1.2.11) zit versleuteld in de payload." },
      { q: "Welk deel van het oorspronkelijke pakket wordt door WireGuard versleuteld?",
        o: ["Het volledige inner IP-pakket: IP-header, TCP-header en de data", "Enkel de HTTP-data, de headers blijven leesbaar", "Enkel de outer IP-header", "Enkel de TCP-poorten"],
        a: 0, e: "WireGuard werkt op Layer 3: het hele IP-pakket dat naar de tunnel-interface gaat wordt versleuteld en wordt de payload van een outer UDP/IP-pakket." },
      { q: "Student B luistert mee tussen A en het VPN-endpoint terwijl A via de tunnel http://10.1.2.11:8000/secret-photo.jpg ophaalt. Wat kan B zien?",
        o: ["De outer IP-adressen (10.1.1.10 en 10.1.1.2), UDP 51820 en de grootte en het tijdstip van de pakketten", "Het HTTP-request GET /secret-photo.jpg", "De bestemming 10.1.2.11 en TCP-poort 8000", "De volledige foto via Export Objects"],
        a: 0, e: "Alles van het inner packet is versleuteld. Wat zichtbaar blijft, is wat nodig is om het pakket bij het endpoint te krijgen, plus metadata zoals grootte en timing." },
      { q: "Student D luistert mee achter de router (het VPN-endpoint), tussen de router en C. Wat ziet D bij dezelfde HTTP-download via de tunnel?",
        o: ["Het ontcijferde verkeer: 10.99.0.2 naar 10.1.2.11, TCP 8000, het HTTP-request en de foto", "Enkel versleutelde WireGuard-pakketten", "Niets, het verkeer gaat niet langs D", "Enkel de handshake"],
        a: 0, e: "De tunnel stopt op de router. Daarna gaat het inner packet in klare tekst verder. Een VPN beschermt enkel het stuk tussen de twee endpoints." },
      { q: "Welk bron-IP ziet Student D in de pakketten van A die door de tunnel kwamen, en waarom?",
        o: ["10.99.0.2, het tunneladres van A: het fysieke adres 10.1.1.10 stond enkel in de outer header die de router wegnam", "10.1.1.10, want IP-adressen veranderen nooit", "10.1.2.2, want de router doet NAT", "10.1.1.2, het adres van het endpoint"],
        a: 0, e: "A stuurt het inner packet vanaf zijn tunnel-interface, dus met bron 10.99.0.2. Er is geen NAT in dit labo. C antwoordt dus ook aan 10.99.0.2, en dat antwoord gaat via de tunnel terug." },
      { q: "Wat beschrijft de rol van de private en de public key van een WireGuard-peer correct?",
        o: ["De private key blijft geheim op het toestel en wordt nooit verstuurd, de public key wordt gedeeld en identificeert de peer", "Beide sleutels worden in de handshake in klare tekst verstuurd", "De public key moet geheim blijven, de private key mag gedeeld worden", "Alle peers delen hetzelfde sleutelpaar"],
        a: 0, e: "WireGuard gebruikt geen gebruikersnamen of certificaten: een peer is zijn public key. Uit de public key kan je de private key niet berekenen, daarom mag hij gedeeld worden." },
      { q: "Op de router staat bij de peer van A: AllowedIPs = 10.99.0.2/32. Wat betekent dat?",
        o: ["Pakketten naar 10.99.0.2 gaan versleuteld naar A, en uit de tunnel van A worden enkel pakketten met bron 10.99.0.2 aanvaard", "A mag enkel 10.99.0.2 pingen", "Enkel de host 10.99.0.2 mag de router beheren", "Het is het adres waarop de router luistert"],
        a: 0, e: "AllowedIPs werkt in twee richtingen (cryptokey routing): bij versturen kiest de bestemming de peer, bij ontvangen moet de bron binnen de AllowedIPs van die peer vallen." },
      { q: "De client heeft AllowedIPs = 10.99.0.1/32, 10.1.2.0/24. A surft naar een website op het internet. Wat gebeurt er met dat verkeer?",
        o: ["Het gaat niet door de tunnel maar gewoon via de fysieke interface (split tunneling)", "Het gaat door de tunnel naar de router", "Het wordt geblokkeerd", "Het gaat eerst naar 10.99.0.1"],
        a: 0, e: "Enkel verkeer naar adressen in AllowedIPs gaat door de tunnel. Met AllowedIPs = 0.0.0.0/0 (full tunnel) zou al het IPv4-verkeer door de tunnel gaan." },
      { q: "Wat stelt Endpoint = 10.1.1.2:51820 in de configuratie van de client voor?",
        o: ["Het echte IP-adres en de UDP-poort van de router waar de versleutelde (outer) pakketten naartoe gaan", "Het tunneladres van de router", "Het adres van de webserver", "De poort waarop de client luistert"],
        a: 0, e: "Het endpoint is de bestemming van het outer packet. Het tunneladres van de router is 10.99.0.1." },
      { q: "De peer van A op de router heeft geen Endpoint ingesteld. Hoe weet de router waar hij de antwoorden voor A naartoe moet sturen?",
        o: ["Hij leert het uit het bron-IP en de bronpoort van het eerste geldig geauthenticeerde pakket van A (roaming)", "Via een DHCP-lease", "Dat kan niet, de router moet een endpoint hebben", "Via een broadcast naar alle hosts"],
        a: 0, e: "Daardoor blijft de tunnel ook werken als de client van adres verandert. Zolang A niets stuurde, kent de router het endpoint niet en kan hij zelf geen handshake starten." },
      { q: "De tunnel op A is net geactiveerd, zonder PersistentKeepalive en zonder verkeer. Wat toont wg show en wat zie je in Wireshark?",
        o: ["Nog geen handshake en geen pakketten: WireGuard stuurt pas iets als er verkeer voor de tunnel is", "Meteen een handshake bij het activeren", "Elke seconde een keepalive", "Een Cookie Reply van de router"],
        a: 0, e: "WireGuard is stil en zet de sessie op aanvraag op. Het eerste pakket voor de tunnel start de handshake." },
      { q: "In welke volgorde verschijnen de WireGuard-berichten als A een eerste ping door de tunnel stuurt?",
        o: ["Handshake Initiation (A naar router), Handshake Response (router naar A), daarna Transport Data", "Transport Data, daarna Handshake Initiation", "Cookie Reply, Handshake Initiation, Handshake Response", "Handshake Response (router naar A), daarna Handshake Initiation"],
        a: 0, e: "De kant die verkeer heeft, start de handshake (1-RTT). Daarna stuurt de initiator als eerste data. Een Cookie Reply komt enkel voor bij zware belasting (DoS-bescherming)." },
      { q: "Kan een meeluisteraar in de Handshake Initiation de echte bestemming van het pakket (10.1.2.11) of de private key van A zien?",
        o: ["Geen van beide: de handshake bevat geen gebruikersdata en een private key wordt nooit verstuurd", "Beide, de handshake is niet versleuteld", "Enkel de bestemming", "Enkel de private key"],
        a: 0, e: "In de Initiation staat enkel een tijdelijke (ephemeral) public key in klare tekst. De statische public key van A en de timestamp zijn versleuteld. Het eigenlijke ping-pakket gaat pas na de handshake, als Transport Data." },
      { q: "Waarom is de foto bij een HTTP-download via de VPN niet beschermd op het hele pad van A naar C?",
        o: ["De tunnel loopt enkel van A tot de router; tussen de router en C is het gewoon HTTP in klare tekst", "Omdat WireGuard enkel de headers versleutelt", "Omdat de router de sleutel van C niet kent", "Ze is wel beschermd op het hele pad"],
        a: 0, e: "Voor bescherming van begin tot eind heb je end-to-end versleuteling nodig, bijvoorbeeld HTTPS (TLS) tussen A en C. Dan kan ook D de foto niet meer reconstrueren." },
      { q: "Zonder VPN downloadt A de foto via HTTP door de router. Wat verandert er tussen het pakket dat B (vóór de router) en D (na de router) ziet?",
        o: ["De MAC-adressen en de TTL (één lager); de IP-adressen blijven gelijk", "De IP-adressen en de TTL; de MAC-adressen blijven gelijk", "Niets", "Enkel de TCP-poorten"],
        a: 0, e: "Een router maakt per hop een nieuw Ethernet-frame en verlaagt de TTL met 1. Zonder NAT blijven het bron- en bestemmings-IP hetzelfde." },
      { q: "Waarom gebruikt WireGuard UDP en geen TCP voor de outer packets?",
        o: ["Het inner verkeer (bijvoorbeeld TCP) regelt zelf betrouwbaarheid; TCP in TCP zou dubbele hertransmissies en vertraging geven", "Omdat UDP versleuteld is en TCP niet", "Omdat TCP niet door een router kan", "Omdat UDP de IP-adressen verbergt"],
        a: 0, e: "Een VPN op Layer 3 transporteert gewoon IP-pakketten, verlies wordt hoger opgevangen. UDP is daarvoor de eenvoudigste en snelste drager." }
    ]
  },
  {
    n: 7,
    title: "Site-to-Site VPN with IPsec",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>In Lab 6 verbond je één client met een netwerk via WireGuard. Nu verbind je twee volledige netwerken: een site-to-site VPN met IPsec. Site A (10.1.1.0/24) en Site B (10.1.2.0/24) hebben elk een OpenWrt-router als VPN-gateway. Daartussen staat een centrale router die het internet voorstelt: hij kent enkel de WAN-adressen van de gateways (10.1.14.211 en 10.1.15.214) en heeft geen routes naar de LAN's. De hosts draaien zelf geen VPN-software, de gateways versleutelen en ontcijferen alles. Je bouwt eerst het gerouteerde netwerk zonder NAT, daarna de tunnel met strongSwan (IKEv2, PSK, AES-128-GCM, ESP in tunnelmodus), en tenslotte zet je de firewall terug aan en laat je enkel toe wat de VPN nodig heeft. Als je een oefening afrondt, verwittig je de lector.</p>

<h3>Bron voor de voorbereiding</h3>
<p>In Lab7.pdf, sectie 1 Preparation op pagina 3: de video VPNs: Site-to-Site vs. Remote Access van NordLayer, en uit de NIST Guide to IPsec VPNs (SP 800-77 Rev. 1): §2.4.1 tot en met Figure 2 (de architectuur van site-to-site), §3 tot en met §3.2.2 (de IKEv2-handshake), §3.3.1 en §3.3.4 (certificaten tegenover pre-shared keys), van gedrukte pagina 36 tot en met §4.2.2 (ESP, Figure 7) en het genummerde voorbeeld in §5.2. Na het lezen moet je kunnen uitleggen hoe een uitgaand pakket IKEv2 start, hoe de zendende gateway het met ESP beschermt, en hoe de ontvangende gateway het origineel terugwint en doorstuurt.</p>

<h3>A. Site-to-site tegenover client-to-site</h3>
<p>Bij een client-to-site (remote access) VPN draait één toestel VPN-software en bouwt het een tunnel naar een gateway. Bij een site-to-site VPN staat aan beide kanten een gateway aan de rand van een netwerk. De hosts sturen hun pakketten gewoon naar hun default gateway, en die beslist of het pakket door de tunnel moet. Voor de hosts lijkt het alsof de twee netwerken rechtstreeks verbonden zijn. Het pad tussen de gateways loopt over een netwerk dat geen van beide sites controleert, en enkel dat stuk wordt door de tunnel beschermd. Binnen elke site gaat het verkeer onversleuteld.</p>
<p>Een VPN vervangt de routing niet: de gateways moeten elkaar eerst gewoon via IP kunnen bereiken op hun WAN-adressen. De netwerken achter de gateways hoeft het tussenliggende netwerk niet te kennen. Daarom staat NAT (masquerading) op de WAN-poort uit: de gateways moeten routeren, zodat de pakketten hun echte bron- en bestemmingsadres houden.</p>

<h3>B. De onderdelen van IPsec</h3>
<p>IPsec is een suite die IP-verkeer beschermt, en splitst de VPN in twee delen. Het control plane is IKEv2 (Internet Key Exchange): de gateways authenticeren elkaar, spreken algoritmen af en leiden verse sleutels af. Het data plane is ESP (Encapsulating Security Payload): die versleutelt en authenticeert de pakketten zelf. Het resultaat van IKE wordt bewaard in Security Associations (SA's). De IKE SA beschermt de communicatie tussen de gateways zelf (de IKE-berichten). Een CHILD SA beschrijft hoe het gebruikersverkeer beschermd wordt: algoritme, sleutels en de SPI (Security Parameter Index) die een SA identificeert. Een CHILD SA bestaat in de kernel uit twee SA's, één per richting.</p>
<p>Welke pakketten beschermd worden, bepalen de traffic selectors: de bron- en bestemmingsnetwerken (hier 10.1.1.0/24 en 10.1.2.0/24). Die zijn iets anders dan de IKE-endpoints, de adressen van de gateways zelf waartussen IKE en ESP lopen. Beide kanten moeten gespiegelde traffic selectors hebben.</p>

<h3>C. IKEv2: twee exchanges, vier berichten</h3>
<p>IKE gebruikt UDP 500. De eerste tunnel komt er in twee exchanges van telkens een request en een response. In IKE_SA_INIT stelt de initiator algoritmen voor (SA-payload), stuurt hij zijn Diffie-Hellman public value (KE) en een nonce; de responder kiest één voorstel en stuurt zijn eigen DH-waarde en nonce. Dit bericht is in klare tekst, want er zijn nog geen sleutels. Uit het DH-geheim en de nonces leiden beide kanten met de PRF de sleutels af (SKEYSEED en daaruit de rest). De PSK speelt daarin geen rol. In IKE_AUTH, al versleuteld en geauthenticeerd met die sleutels, sturen beide hun identiteit (IDi, IDr) en een AUTH-waarde die bewijst dat ze de PSK of de private key van hun certificaat kennen, samen met de voorstellen en de traffic selectors voor de eerste CHILD SA. Na deze vier berichten bestaan de IKE SA en de eerste CHILD SA. Latere CHILD SA's en rekeys gaan via CREATE_CHILD_SA.</p>
<p>IKEv2 is een onderhandeling: zijn de voorstellen, de PSK, de identiteiten of de traffic selectors niet compatibel, dan komt er geen tunnel. Een meeluisteraar ziet dat er een IKE-onderhandeling is (vaste poort, IKE_SA_INIT in klare tekst, met de voorgestelde algoritmen), maar kan uit de DH-waarden de sleutels niet berekenen.</p>

<h3>D. Authenticatie: PSK of certificaten</h3>
<p>Met een pre-shared key (PSK) kennen beide gateways vooraf hetzelfde geheim. Dat is eenvoudig, maar de sleutel moet veilig verdeeld worden, moet sterk zijn (een zwakke PSK kan offline geraden worden), en schaalt slecht met veel peers. Met certificaten heeft elke gateway een eigen sleutelpaar en een certificaat van een vertrouwde CA: schaalbaar en per peer in te trekken, maar je hebt een PKI nodig. In beide gevallen dient de authenticatie enkel om te bewijzen wie de andere kant is. De sessiesleutels komen uit Diffie-Hellman, wat forward secrecy geeft: wie later de PSK kent, kan eerder opgenomen verkeer niet ontcijferen.</p>

<h3>E. ESP in tunnelmodus</h3>
<p>ESP is een eigen protocol boven IP (IP-protocolnummer 50) en heeft geen poorten. In tunnelmodus wordt het volledige originele IP-pakket (header en data) versleuteld en in een nieuw pakket gestoken: nieuwe IP-header met de gateways als bron en bestemming, ESP-header (SPI en volgnummer), het versleutelde originele pakket, en een ICV (integriteitscontrole). Zichtbaar voor een router onderweg blijven enkel de outer IP-header, de SPI en het volgnummer, plus de grootte en timing. In transportmodus blijft de originele IP-header staan en wordt enkel de payload beschermd: dat is voor verkeer tussen twee hosts die zelf IPsec doen. Het volgnummer beschermt tegen replay, de ICV tegen wijzigingen. AES-GCM is een AEAD-algoritme: encryptie en integriteit in één bewerking, dus geen apart integrity-algoritme in het voorstel. Is er NAT tussen de gateways, dan wordt ESP in UDP 4500 gestoken (NAT-T).</p>

<h3>F. Een pakket van begin tot eind (NIST §5.2)</h3>
<p>Host 10.1.1.10 stuurt een pakket naar 10.1.2.10 en geeft het aan zijn gateway. Die ziet dat het pakket bij een IPsec-policy hoort. Is er nog geen SA, dan start de gateway IKEv2 met de andere gateway (in het labo met start_action = trap: het eerste pakket wordt tegengehouden, de eerste ping kan een time-out geven). Als de SA's er zijn, versleutelt de gateway het pakket met ESP en stuurt het als 10.1.14.211 naar 10.1.15.214. De centrale router routeert enkel op die outer header. De ontvangende gateway zoekt de SA op via de SPI, controleert de integriteit en het volgnummer, ontcijfert, controleert dat het inner packet binnen de traffic selectors valt, en routeert het originele pakket naar de host. Het antwoord gaat langs dezelfde weg terug met de SA van de andere richting.</p>

<h3>G. Firewall</h3>
<p>IKE (UDP 500) en ESP (protocol 50) hebben de gateway zelf als bestemming: ze moeten op INPUT van de WAN-zone toegelaten worden, enkel vanaf de andere gateway. Na het ontcijferen gaat het inner packet nog door FORWARD, dus daar is per richting een regel nodig die enkel verkeer tussen de twee beschermde netwerken toelaat. Enkel UDP 500 toelaten geeft wel een IKE SA en een CHILD SA, maar geen data. De centrale router heeft geen regels voor de LAN's nodig: hij ziet die adressen nooit.</p>
`,
    qs: [
      { q: "Wat is het belangrijkste verschil tussen een site-to-site en een client-to-site VPN?",
        o: ["Bij site-to-site zijn beide eindpunten gateways die volledige netwerken verbinden; de hosts draaien geen VPN-software", "Bij site-to-site draait elke host een VPN-client", "Site-to-site versleutelt enkel de headers", "Client-to-site gebruikt altijd IPsec, site-to-site altijd WireGuard"],
        a: 0, e: "De gateways versleutelen en ontcijferen het verkeer transparant. Voor de hosts lijkt het alsof de twee netwerken rechtstreeks verbonden zijn." },
      { q: "Welk deel van het pad tussen host 10.1.1.10 (Site A) en host 10.1.2.10 (Site B) wordt door een site-to-site tunnel beschermd?",
        o: ["Enkel het stuk tussen de twee gateways, over het onvertrouwde netwerk", "Het volledige pad van host tot host", "Enkel het stuk binnen elke site", "Enkel het stuk tussen de centrale router en Site B"],
        a: 0, e: "Binnen elke site gaat het verkeer onversleuteld tussen de host en zijn gateway. De tunnel loopt van gateway tot gateway." },
      { q: "Waarom moeten de gateways elkaar al via gewone IP-routing bereiken voor je IPsec configureert?",
        o: ["IKEv2 en ESP worden gewoon tussen de WAN-adressen van de gateways gerouteerd; een VPN vervangt de routing niet", "Omdat IPsec zelf routes naar de LAN's verspreidt", "Omdat de centrale router de traffic selectors moet kennen", "Dat is niet nodig, de tunnel maakt de verbinding zelf"],
        a: 0, e: "De tunnel is pakketten tussen 10.1.14.211 en 10.1.15.214. Als die adressen elkaar niet bereiken, kan er ook geen IKE-onderhandeling plaatsvinden." },
      { q: "Wat is het verschil tussen de IKE-endpoints en de traffic selectors?",
        o: ["IKE-endpoints zijn de adressen van de gateways (outer header), traffic selectors zijn de netwerken waarvan het verkeer beschermd wordt (inner header)", "Ze zijn hetzelfde", "Traffic selectors zijn de poorten van IKE", "IKE-endpoints zijn de adressen van de hosts"],
        a: 0, e: "Hier: endpoints 10.1.14.211 en 10.1.15.214, traffic selectors 10.1.1.0/24 en 10.1.2.0/24." },
      { q: "Wat beschermt de IKE SA en wat de CHILD SA?",
        o: ["De IKE SA beschermt de IKE-berichten tussen de gateways, de CHILD SA het gebruikersverkeer met ESP", "De IKE SA beschermt het gebruikersverkeer, de CHILD SA de IKE-berichten", "Beide beschermen enkel UDP 500", "De CHILD SA is enkel nodig bij certificaten"],
        a: 0, e: "De IKE SA dient voor authenticatie, onderhandeling en het beheer van verdere SA's. Een CHILD SA bevat de parameters (sleutels, SPI) voor ESP." },
      { q: "Welke informatie wordt uitgewisseld in IKE_SA_INIT?",
        o: ["Cryptografische voorstellen, de Diffie-Hellman public values en nonces, in klare tekst", "De identiteiten en de AUTH-waarde, versleuteld", "De PSK in klare tekst", "Het eerste ESP-pakket"],
        a: 0, e: "Er zijn nog geen sleutels, dus IKE_SA_INIT is onversleuteld. Uit de DH-uitwisseling en de nonces leiden beide kanten daarna de sleutels af." },
      { q: "Wat gebeurt er in de IKE_AUTH-exchange?",
        o: ["Versleuteld bewijzen beide gateways hun identiteit (PSK of certificaat) en onderhandelen ze de eerste CHILD SA met de traffic selectors", "De DH-waarden worden uitgewisseld", "De gateways sturen hun eerste ESP-pakketten", "De PSK wordt in klare tekst gecontroleerd"],
        a: 0, e: "IKE_AUTH is al beschermd met de sleutels uit IKE_SA_INIT. Na deze exchange bestaan de IKE SA en de eerste CHILD SA." },
      { q: "Uit hoeveel berichten bestaat de eerste IKEv2-onderhandeling normaal, tot de eerste CHILD SA er is?",
        o: ["Vier: IKE_SA_INIT request en response, IKE_AUTH request en response", "Twee", "Zes, zoals bij IKEv1 main mode", "Eén per pakket"],
        a: 0, e: "Twee exchanges van request en response. Meer pakketten zie je enkel bij hertransmissies, cookies of een verkeerde DH-groep." },
      { q: "De gateways delen een PSK. Waarom is Diffie-Hellman dan nog nodig?",
        o: ["De PSK dient enkel voor authenticatie; DH levert verse sessiesleutels die nooit over het netwerk gaan (forward secrecy)", "DH versleutelt de PSK", "Zonder DH kan IKE geen UDP gebruiken", "Het is niet nodig, de PSK wordt de encryptiesleutel"],
        a: 0, e: "In IKEv2 hangen de sessiesleutels af van het DH-geheim en de nonces. Wie later de PSK kent, kan eerder opgenomen verkeer niet ontcijferen." },
      { q: "Een aanvaller neemt IKE_SA_INIT op en ziet beide DH public values. Kan hij de sessiesleutels berekenen?",
        o: ["Nee, daarvoor moet hij een geheime exponent vinden: het discrete-logaritmeprobleem", "Ja, de sleutel is het product van beide waarden", "Ja, als hij ook de nonces ziet", "Enkel bij AES-128"],
        a: 0, e: "De geheime DH-waarden verlaten de gateways nooit. Uit de publieke waarden het gedeelde geheim berekenen is praktisch onmogelijk." },
      { q: "Wat is een nadeel van pre-shared keys tegenover certificaten?",
        o: ["De sleutel moet veilig verdeeld worden, een zwakke PSK kan geraden worden en het schaalt slecht naar veel peers", "Een PSK kan geen AES gebruiken", "Een PSK werkt niet met IKEv2", "Met een PSK is er geen Diffie-Hellman"],
        a: 0, e: "Certificaten geven elke gateway een eigen sleutelpaar en kunnen per peer ingetrokken worden, maar vragen een PKI (CA)." },
      { q: "Wat doet ESP in tunnelmodus met het originele pakket 10.1.1.10 naar 10.1.2.10?",
        o: ["Het volledige originele IP-pakket wordt versleuteld en in een nieuw pakket gestoken met de gateways als bron en bestemming", "Enkel de payload wordt versleuteld, de originele IP-header blijft staan", "Enkel de IP-header wordt versleuteld", "Het pakket wordt in UDP 500 gestoken"],
        a: 0, e: "Daardoor zijn de adressen van de hosts verborgen en moet het netwerk ertussen enkel de gateways kunnen routeren. Transportmodus laat de originele header staan." },
      { q: "Welke adressen ziet de centrale router in een ESP-pakket van host 10.1.1.10 naar host 10.1.2.10?",
        o: ["Enkel 10.1.14.211 naar 10.1.15.214, de gateways", "10.1.1.10 naar 10.1.2.10", "10.1.1.10 naar 10.1.15.214", "Geen, ESP heeft geen IP-header"],
        a: 0, e: "De inner header met de hostadressen zit versleuteld in de ESP-payload. Daarom heeft de centrale router geen routes naar de LAN's nodig." },
      { q: "Wat blijft er zichtbaar voor een meeluisteraar in een ESP-pakket in tunnelmodus?",
        o: ["De outer IP-header, de SPI en het volgnummer, plus grootte en timing", "De TCP-poorten van de applicatie", "De inner IP-adressen", "Niets, ook de outer header is versleuteld"],
        a: 0, e: "De outer header moet leesbaar zijn om te kunnen routeren. De SPI zegt de ontvanger welke SA hij moet gebruiken." },
      { q: "Hoe herkent een firewall ESP, als ESP geen poorten heeft?",
        o: ["Aan het protocolveld in de IP-header: waarde 50", "Aan UDP-poort 500", "Aan TCP-poort 50", "Aan het MAC-adres van de gateway"],
        a: 0, e: "TCP is 6, UDP 17, ESP 50, AH 51. Een firewallregel voor ESP heeft dus geen bestemmingspoort. Enkel bij NAT-T zit ESP in UDP 4500." },
      { q: "Waarom gebruikt het labo AES-GCM zonder apart integriteitsalgoritme?",
        o: ["AES-GCM is AEAD: het levert encryptie en integriteit in één bewerking", "Integriteit is bij IPsec niet nodig", "De PRF zorgt voor de integriteit van de pakketten", "ESP kan geen integriteit bieden"],
        a: 0, e: "De ICV van GCM detecteert elke wijziging. Integriteit is nodig omdat een aanvaller anders versleutelde pakketten kan aanpassen of injecteren." },
      { q: "Waarom moeten beide gateways dezelfde (compatibele) IPsec-instellingen hebben?",
        o: ["IKEv2 onderhandelt: zonder overeenkomende voorstellen, PSK, identiteiten en gespiegelde traffic selectors komt er geen SA", "Omdat de centrale router de instellingen controleert", "Omdat ESP anders in UDP gaat", "Dat hoeft niet, de initiator legt alles op"],
        a: 0, e: "Typische fouten: NO_PROPOSAL_CHOSEN (algoritmen), AUTHENTICATION_FAILED (PSK of ID) en TS_UNACCEPTABLE (traffic selectors)." },
      { q: "Wat gebeurt er volgens NIST §5.2 als de gateway een uitgaand pakket krijgt dat bij een IPsec-policy hoort, maar er nog geen SA is?",
        o: ["De gateway start een IKEv2-onderhandeling met de andere gateway en beschermt het verkeer daarna met ESP", "Het pakket wordt onversleuteld verstuurd", "Het pakket wordt naar de centrale router gestuurd die de SA maakt", "De host moet zelf IKE starten"],
        a: 0, e: "Het eerste pakket start de onderhandeling. Daarom kan de eerste ping een time-out geven, de volgende lukken." },
      { q: "Wat doet de ontvangende gateway met een binnenkomend ESP-pakket?",
        o: ["SA opzoeken via de SPI, integriteit en volgnummer controleren, ontcijferen, de traffic selectors controleren en het originele pakket naar de host routeren", "Het pakket ongewijzigd naar de host sturen", "Het pakket terugsturen naar de centrale router", "Enkel de outer header verwijderen zonder te ontcijferen"],
        a: 0, e: "Pas na het ontcijferen kent de gateway de echte bestemming (10.1.2.10) en kan hij het pakket in zijn LAN afleveren." },
      { q: "De firewall van de responder laat enkel UDP 500 vanaf de andere gateway toe. Wat is het resultaat?",
        o: ["De IKE SA en de CHILD SA komen tot stand, maar er gaat geen data door: ESP wordt geweigerd", "Er komt helemaal geen IKE SA", "Alles werkt, ESP zit in UDP 500", "Enkel de CHILD SA komt tot stand"],
        a: 0, e: "IKE is het control plane, ESP het data plane. Je hebt ook een INPUT-regel voor ESP nodig, en FORWARD-regels voor het ontcijferde verkeer tussen de LAN's." }
    ]
  },
  {
    n: 8,
    title: "Network security validation and testing",
    note: "",
    kb: `
<h3>Waar gaat dit labo over</h3>
<p>Je bouwt een bedrijfsnetwerk met drie segmenten op één OpenWrt-router: een vertrouwd LAN (10.n.1.0/24, host A en B), een DMZ (10.n.2.0/24, de publieke webserver 10.n.2.100 en host C) en een onvertrouwd WAN (het gedeelde 10.99.1.0/24, met host D als aanvaller). n is je groepsnummer. Je beveiligt de router zo dat enkel de webserver op TCP 80 van buiten bereikbaar is, bewijst dat met Nmap-scans, en test daarna de beveiliging van een andere groep met penetratietesttechnieken en een gecontroleerde DoS. Een VPN-bonus laat een beheerder het LAN bereiken zonder het bloot te stellen. Verwittig de lector als je een oefening afrondt.</p>

<h3>Bron voor de voorbereiding</h3>
<p>Lees "What is a DMZ network?" (Fortinet), de penetratietestfasen (PTES, GeeksforGeeks), de Nmap-documentatie (Port Scanning Basics, Host Discovery, Port Specification, Service and Version Detection) en "What is a DDoS attack?" (Cloudflare). Je moet kunnen uitleggen waarom een DMZ publieke diensten isoleert, wat open/closed/filtered betekent, wat -Pn doet, en welke soorten (D)DoS-aanvallen er zijn.</p>

<h3>A. De DMZ</h3>
<p>In de vorige labo's onderscheidde een firewall meestal enkel een vertrouwd LAN en een onvertrouwd WAN. Echte bedrijven moeten echter sommige diensten (website, mailserver, VPN-endpoint) naar buiten aanbieden terwijl hun interne werkstations en servers verborgen blijven. De oplossing is een DMZ (demilitarized zone): een apart netwerksegment, door de firewall geïsoleerd van zowel het LAN als het WAN, dat net die publieke diensten host. Kraakt een aanvaller een server in de DMZ, dan belet de firewall nog altijd dat hij van daaruit naar het interne LAN pivoteert. Dat is de kern: géén forwarding van DMZ naar LAN.</p>

<h3>B. De policy en de firewallzones</h3>
<p>De webserver is bereikbaar van overal (WAN en LAN) op enkel TCP 80. Host C hoeft van buiten niet bereikbaar te zijn, enkel vanuit het LAN voor beheer. Het interne LAN mag nooit bereikbaar zijn van buiten, op geen enkele poort of protocol. De interne hosts mogen wel de DMZ bereiken en het internet op. Je vertaalt dit naar zones: lan (vertrouwd), dmz (semi-vertrouwd, publiek bereikbaar maar geïsoleerd) en wan (onvertrouwd), met forwardings lan->wan, lan->dmz en dmz->wan, plus één accept-rule voor TCP 80 van wan naar de webserver. De router-admin (LuCI, SSH) staat niet op de WAN-input.</p>
<p>Werk met default deny: blokkeer alles, laat dan enkel toe wat nodig is. Dat is veiliger dan "allow everything, then block": wat je vergeet staat dan dicht, niet open. Een vergeten "allow any/any" is de klassieke fout; bij default deny bestaat dat risico niet.</p>

<h3>C. Validatie met Nmap</h3>
<p>Een ping test enkel ICMP en zegt niets over welke TCP/UDP-poorten open staan: het is net de oppervlakkige controle die een vergeten "allow any/any" mist. Daarom is je netwerk pas veilig als het een Nmap-scan doorstaat. De optie -Pn zegt Nmap dat elk adres online is en toch gescand moet worden, ook als het niet op de discovery-probe (ping) antwoordt; firewalls blokkeren die probes vaak, en zonder -Pn zou Nmap de host als "down" melden en niet scannen. --top-ports 1000 scant de 1.000 meest voorkomende poorten in plaats van alle 65.535, want alles scannen op 256 adressen duurt uren. Geslaagd betekent: de router toont geen open poorten, de webserver enkel TCP 80 (als HTTP), host C en het hele LAN niets.</p>

<h3>D. Poortstatus: open, closed, filtered</h3>
<p>open: er luistert een dienst en de poort aanvaardt verbindingen (TCP: SYN krijgt SYN/ACK). closed: het adres leeft maar er luistert niets (TCP: een RST terug). filtered: Nmap krijgt geen bruikbaar antwoord, een firewall dropt of rejecteert de probe, zodat niet te zien is of er iets luistert. Een open poort bewijst niet dat de dienst kwetsbaar is: hij zegt enkel dat er iets luistert. Of er een zwakheid is, blijkt pas uit de vulnerability-analyse (software, versie, configuratie), bijvoorbeeld met versiedetectie -sV.</p>

<h3>E. Penetratietesten (PTES)</h3>
<p>Een penetratietest is geen willekeurige aanval maar een gestructureerd proces: reconnaissance (het doel en zijn netwerk verkennen), scanning (hosts, open poorten en diensten in kaart brengen), vulnerability analysis (bepalen of er zwakheden zijn), exploitation (die zwakheden gebruiken om binnen te geraken of de dienst te verstoren) en reporting (documenteren wat je vond, hoe je het uitbuitte en hoe het te voorkomen is). Alles blijft binnen de toegewezen scope: aanvallen buiten het labo zijn illegaal en tegen de policy.</p>

<h3>F. (D)DoS-aanvallen</h3>
<p>Een Denial-of-Service overspoelt een toestel met nutteloze requests tot het de echte niet meer kan bedienen. Drie families: volumetric (de bandbreedte verzadigen, bv. UDP-flood, amplificatie/reflectie), protocol/state-exhaustion (statetabellen uitputten, bv. een SYN-flood die half-open verbindingen opstapelt) en application-layer (de dienst zelf overbelasten, bv. een HTTP GET/POST-flood of Slowloris). In Wireshark herken je een SYN-flood aan massa's TCP-pakketten met enkel de SYN-flag en geen afgewerkte handshake. Verdediging: rate limiting en connection limits, SYN cookies (geen state tot de handshake af is), conntrack-limieten en het droppen van ongeldige/vervalste pakketten, en bij echte DDoS upstream scrubbing of een CDN. Een kleine router is kwetsbaarder dan een server; je kan een verzadigde link niet op het doeltoestel zelf oplossen. MHDDoS bundelt methodes uit alle drie de families.</p>

<h3>G. VPN voor beheer op afstand</h3>
<p>Een beheerder moet soms een interne host beheren van buiten, zonder het LAN bloot te stellen. Een client-to-site VPN (WireGuard uit Lab 6 of IPsec uit Lab 7) die op de router eindigt, lost dat op: enkel het LAN is door de tunnel bereikbaar. Dat spreekt de policy niet tegen, want het verkeer komt versleuteld en geauthenticeerd binnen; een willekeurige WAN-host zonder de sleutel bereikt het LAN nog altijd niet. De virtuele interface (wg0 of het IPsec-verkeer) hoort in een eigen vertrouwde zone met forwarding naar het LAN, niet in de wan-zone; enkel het VPN-poortje moet op de wan-input toegelaten worden.</p>
`,
    qs: [
      { q: "Waarom gebruik je een DMZ in plaats van alles in het LAN te zetten?",
        o: ["Een DMZ is een apart segment voor publieke diensten, geïsoleerd van LAN en WAN, zodat een gekraakte server niet naar het interne net kan pivoten", "Een DMZ versnelt de webserver", "Een DMZ vervangt de firewall", "Een DMZ geeft het LAN een publiek IP-adres"],
        a: 0, e: "Publieke diensten horen in de DMZ. Kraakt een aanvaller die server, dan belet de firewall (geen dmz->lan forwarding) dat hij in het LAN geraakt." },
      { q: "Waarom is het gevaarlijk dat host D, met de firewall uit, host A en B al kan bereiken?",
        o: ["Een willekeurige aanvaller op het internet staat dan rechtstreeks tegen de interne werkstations: scannen, exploiteren, data stelen", "Het LAN wordt trager", "De webserver werkt dan niet meer", "Host D krijgt geen IP-adres"],
        a: 0, e: "Interne hosts horen nooit rechtstreeks bereikbaar te zijn van buiten. Dat is net waartegen de firewall en de DMZ beschermen." },
      { q: "Wat is volgens de company policy het enige dat van buiten (WAN) bereikbaar mag zijn?",
        o: ["De webserver in de DMZ, enkel op TCP 80", "Host C op alle poorten", "Host A en B via SSH", "De router-admin (LuCI)"],
        a: 0, e: "Host C enkel vanuit het LAN, het LAN nooit van buiten, en de router-admin niet op de WAN-input." },
      { q: "Is het veiliger te starten van 'allow everything, then block' of van 'block everything, then allow what is needed'?",
        o: ["Block everything, then allow (default deny): wat je vergeet staat dicht, niet open", "Allow everything, then block: dat is sneller te configureren", "Ze zijn even veilig", "Allow everything, want anders werkt niets"],
        a: 0, e: "Default deny / whitelist. Een vergeten 'allow any/any' is de klassieke fout; bij default deny bestaat dat risico niet." },
      { q: "Wat doet de Nmap-optie -Pn?",
        o: ["Ze slaat de host-discovery over en scant elk adres, ook als het niet op een ping antwoordt", "Ze scant enkel UDP-poorten", "Ze versnelt de scan door minder poorten te testen", "Ze verbergt het bronadres van de scanner"],
        a: 0, e: "Firewalls blokkeren discovery-probes vaak. Zonder -Pn zou Nmap de host als 'down' melden en niet scannen." },
      { q: "Je netwerk slaagt voor Scan 4 (het LAN-bereik vanaf host D). Wat moet die scan tonen?",
        o: ["Geen enkele open poort op geen enkel adres in 10.n.1.0/24", "Enkel TCP 80 op elk LAN-adres", "Alle poorten open, want het LAN is vertrouwd", "Enkel host C"],
        a: 0, e: "Een aanvaller die je LAN scant mag niets leren. Alles is filtered: de firewall dropt al het WAN-verkeer naar het LAN." },
      { q: "Wat is het verschil tussen een open, een closed en een filtered poort?",
        o: ["open: een dienst luistert; closed: adres leeft maar niets luistert (RST); filtered: een firewall dropt/rejecteert de probe, status onbekend", "open: veilig; closed: kwetsbaar; filtered: offline", "Ze betekenen allemaal hetzelfde", "filtered betekent dat de poort open is"],
        a: 0, e: "Een open poort bewijst niet dat de dienst kwetsbaar is; hij zegt enkel dat er iets luistert." },
      { q: "In welke volgorde verloopt een penetratietest (PTES)?",
        o: ["Reconnaissance, scanning, vulnerability analysis, exploitation, reporting", "Exploitation, reporting, scanning", "Meteen aanvallen, dan pas verkennen", "Reporting, reconnaissance, exploitation"],
        a: 0, e: "Eerst de aanvalsoppervlakte in kaart brengen, pas daarna exploiteren, en altijd binnen de toegewezen scope." },
      { q: "Je ziet in Wireshark massa's TCP-pakketten met enkel de SYN-flag naar poort 80 en geen afgewerkte handshake. Welke aanval is dit, en hoe verdedig je je?",
        o: ["Een SYN-flood (state-exhaustion); verdedig met SYN cookies, rate/connection limits en conntrack-limieten", "Een HTTP-flood; verdedig met meer bandbreedte", "Een poortscan; verdedig met een sterker wachtwoord", "Normaal verkeer, geen aanval"],
        a: 0, e: "Elke SYN laat het doel een half-open verbinding bijhouden tot de statetabel vol zit. SYN cookies houden geen state tot de handshake af is." },
      { q: "Waarom spreekt een beheer-VPN naar de router de policy 'het LAN nooit bereikbaar van het WAN' niet tegen?",
        o: ["Het VPN-verkeer komt versleuteld en geauthenticeerd binnen; een willekeurige WAN-host zonder de sleutel bereikt het LAN nog altijd niet", "Omdat de VPN het LAN een publiek adres geeft", "Omdat de policy enkel over ICMP gaat", "Dat doet het wel, een VPN is onveilig"],
        a: 0, e: "De policy verbiedt rechtstreekse, ongeauthenticeerde toegang. De virtuele VPN-interface hoort in een vertrouwde zone, niet in de wan-zone." }
    ]
  }
];
