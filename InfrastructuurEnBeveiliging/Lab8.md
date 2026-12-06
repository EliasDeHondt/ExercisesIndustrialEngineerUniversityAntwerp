![logo](https://eliasdh.com/assets/media/images/logo-github.png)
# Lab 8

Uitvoeren op: één `router` = de OpenWrt-router van je groep (via SSH of LuCI), `web server` = de Ubuntu-desktop in de DMZ met de website, `host C` = een tweede toestel in de DMZ (beheer/test), `host A` en `host B` = de interne werkstations in het LAN, `host D` = het externe toestel op het WAN (de "aanvaller op het internet", met Nmap en MHDDoS). Alle subnetmaskers zijn `/24`.

Elke groep bouwt hetzelfde bedrijfsnetwerk met drie segmenten (Figure 1): een vertrouwd **LAN**, een **DMZ** met de publieke webserver, en een onvertrouwd **WAN** dat het internet voorstelt en door alle groepen gedeeld wordt. `n` is je groepsnummer. De voorbeelden hieronder gebruiken **groep 3** (`n = 3`); vervang `n` overal door je eigen nummer.

### Waarden (Figure 1, voorbeeld groep 3)

| Toestel / interface | Adres | Segment | Rol |
|---|---|---|---|
| Router LAN (`br-lan`) | `10.n.1.1/24` → `10.3.1.1` | LAN | Gateway van het interne net (vertrouwd) |
| Router DMZ | `10.n.2.1/24` → `10.3.2.1` | DMZ | Gateway van de DMZ |
| Router WAN (`wan`) | `10.99.1.2n/24` → `10.99.1.23` | WAN | Uniek per groep op het gedeelde internet |
| Host A, host B | `10.n.1.10`, `10.n.1.11` → `10.3.1.10/11` | LAN | Interne werkstations, gateway `10.n.1.1` |
| Web server | `10.n.2.100/24` → `10.3.2.100` | DMZ | Publieke website, gateway `10.n.2.1` |
| Host C | `10.n.2.101/24` → `10.3.2.101` | DMZ | Enkel beheer/test vanuit het LAN, gateway `10.n.2.1` |
| WAN-switch | `10.99.1.1n` → `10.99.1.13` | WAN | Layer 2 op het gedeelde segment |
| Host D | `10.99.1.10n` → `10.99.1.103` | WAN | Extern toestel / aanvaller, met Nmap |

Het LAN (`10.n.1.0/24`) en de DMZ (`10.n.2.0/24`) zijn privé en groepsspecifiek: geen twee groepen botsen op de interne kant. De WAN-adressen zitten allemaal op het **gedeelde** `10.99.1.0/24`, maar het laatste cijfer (`n`) maakt elk groepsadres uniek, net zoals elk bedrijf op het internet zijn eigen publieke adres heeft terwijl het netwerk gedeeld is.

---

## Company policy (het doel van de firewall)

| Van \ Naar | Web server (DMZ `.2.100`) | Host C (DMZ `.2.101`) | LAN (`.1.0/24`, host A/B) | WAN / internet |
|---|---|---|---|---|
| WAN (host D, andere groepen) | **Ja**, enkel TCP `80` | Nee | **Nooit** | - |
| LAN (host A, B) | Ja | Ja | - | Ja (browsen) |
| DMZ (web server, host C) | - | - | **Nee** (geen pivot) | Ja |

Kort: de webserver is publiek op poort `80`, host C enkel vanuit het LAN, het LAN onzichtbaar van buiten, en een gekraakte DMZ mag niet in het LAN geraken.

---

## Exercise 1: Protect your network

### Why is it dangerous that at this point (firewall uit) host D can already reach hosts A and B?
Host D stelt een willekeurige aanvaller op het internet voor. Als die nu al host A en B bereikt, staan de interne werkstations rechtstreeks open voor het onvertrouwde net: iedereen kan ze scannen, open diensten (SMB, RDP, SSH, databanken) aanvallen, bestanden stelen of malware plaatsen, zonder enige drempel. Dat is precies waartegen een firewall en een DMZ beschermen. Interne hosts horen nooit rechtstreeks bereikbaar te zijn van buiten; enkel bewust blootgestelde diensten in de DMZ mogen dat.

### 4.1 Build the network
Bouw eerst met de firewall **uit**, zodat je je op connectiviteit en routing kan concentreren. Op host D (de latere aanvaller) installeer je Nmap:
```cli
sudo apt update && sudo apt install -y nmap        # host D
```
Adresseer router, hosts en webserver volgens de tabel hierboven. Op de router (voorbeeld groep 3):
```cli
uci set network.lan.ipaddr='10.3.1.1'              # router (LAN, pas n aan)
uci set network.lan.netmask='255.255.255.0'        # router
uci set network.wan.proto='static'                 # router
uci set network.wan.ipaddr='10.99.1.23'            # router (WAN = 10.99.1.2n)
uci set network.wan.netmask='255.255.255.0'        # router
uci commit network                                 # router
/etc/init.d/network restart                        # router
```
De DMZ is een extra interface op een eigen poort van de router (LuCI: Network, Interfaces, Add new interface, static, de poort naar de DMZ-switch):
```cli
uci set network.dmz=interface                      # router
uci set network.dmz.proto='static'                 # router
uci set network.dmz.device='eth0.3'                # router (de fysieke poort/VLAN naar de DMZ-switch)
uci set network.dmz.ipaddr='10.3.2.1'              # router (DMZ = 10.n.2.1)
uci set network.dmz.netmask='255.255.255.0'        # router
uci commit network                                 # router
/etc/init.d/network restart                        # router
```
Hosts (Windows): `netsh interface ip set address name="Ethernet" static 10.3.1.10 255.255.255.0 10.3.1.1` (host A). Web server (Ubuntu): `10.3.2.100/24`, gateway `10.3.2.1`. Host C: `10.3.2.101/24`. Host D: `10.99.1.103/24`.

### 4.2 Configure the web server
Download de `.zip` van Blackboard (of vraag ze aan de assistent), pak ze uit op de Ubuntu-webserver en volg de instructies in het bestand. De site luistert op TCP `80`. Test lokaal (`curl http://localhost`) en daarna vanaf host A dat je de site bereikt.

### 4.3 Test your network
Met de firewall uit moet, voor het beveiligen, bijna alles elkaar bereiken: ping elke combinatie van A, B, C, D, de webserver en de router-interfaces. Op dit punt bereikt host D ook host A en B rechtstreeks (zie de vraag hierboven: dat is het gevaar).

### 4.4 Secure the network
Ik kies **default deny** (block everything, then allow what's needed): elke zone weigert standaard, en ik open enkel wat de policy vraagt. Interfaces in zones:

| Interface | Zone | input | forward | output | Opmerking |
|---|---|---|---|---|---|
| `lan` (host A, B) | `lan` | ACCEPT | ACCEPT | ACCEPT | Vertrouwd |
| `dmz` (web, host C) | `dmz` | REJECT | REJECT | ACCEPT | Semi-vertrouwd |
| `wan` (host D, andere groepen) | `wan` | REJECT | REJECT | ACCEPT | Onvertrouwd |

Toegelaten forwardings (richting telt): `lan → wan` (internet), `lan → dmz` (LAN beheert webserver en host C), `dmz → wan` (webserver mag naar buiten voor updates). **Niet** `wan → lan`, **niet** `dmz → lan`, **niet** `wan → dmz` als blanco regel. De enige uitzondering op WAN naar binnen is één rule voor TCP `80` naar de webserver.
```cli
# Zones
uci set firewall.dmz=zone                           # router
uci set firewall.dmz.name='dmz'                     # router
uci set firewall.dmz.network='dmz'                  # router
uci set firewall.dmz.input='REJECT'                 # router
uci set firewall.dmz.output='ACCEPT'                # router
uci set firewall.dmz.forward='REJECT'               # router
# Forwardings
uci add firewall forwarding                         # router (lan -> wan)
uci set firewall.@forwarding[-1].src='lan'; uci set firewall.@forwarding[-1].dest='wan'
uci add firewall forwarding                         # router (lan -> dmz)
uci set firewall.@forwarding[-1].src='lan'; uci set firewall.@forwarding[-1].dest='dmz'
uci add firewall forwarding                         # router (dmz -> wan)
uci set firewall.@forwarding[-1].src='dmz'; uci set firewall.@forwarding[-1].dest='wan'
# Publieke webserver: enkel TCP 80, enkel naar 10.n.2.100
uci add firewall rule                               # router
uci set firewall.@rule[-1].name='Allow-HTTP-to-WebServer'
uci set firewall.@rule[-1].src='wan'
uci set firewall.@rule[-1].dest='dmz'
uci set firewall.@rule[-1].dest_ip='10.3.2.100'     # 10.n.2.100
uci set firewall.@rule[-1].proto='tcp'
uci set firewall.@rule[-1].dest_port='80'
uci set firewall.@rule[-1].target='ACCEPT'
# Masquerading uit: het is een gerouteerd internet, host D moet 10.n.2.100 rechtstreeks bereiken
uci set firewall.@zone[1].masq='0'                  # router (controle: @zone[1] = wan)
uci commit firewall                                 # router
/etc/init.d/firewall restart                        # router
```
Belangrijk: de router-admin (LuCI op `80`/`443`, SSH op `22`) mag **niet** op de WAN-input staan. De `wan`-zone heeft input `REJECT` en er is geen enkele input-rule voor de router zelf vanaf WAN, dus scan 1 moet leeg zijn.

**Antwoorden op de ontwerpvragen:**
- *Welke zone per interface?* LAN-poort → `lan` (vertrouwd), DMZ-poort → `dmz` (semi-vertrouwd, publiek bereikbaar maar geïsoleerd), WAN-poort → `wan` (onvertrouwd).
- *Welk verkeer moet doorgestuurd worden, en in welke richting?* `lan → wan`, `lan → dmz`, `dmz → wan`, en enkel TCP `80` van `wan → dmz` naar de webserver. Alle andere richtingen, en vooral alles naar het LAN, blijven dicht.
- *Mag een gekraakte webserver het interne LAN bereiken?* Nee. Daarom is er géén `dmz → lan` forwarding. Zo kan een aanvaller die de DMZ-server overneemt niet pivoten naar host A en B. Dat is de kern van een DMZ.
- *Allow everything then block, of block everything then allow?* Block everything, then allow what's needed (default deny / whitelist). Veiliger: wat je vergeet, staat dicht in plaats van open. Een vergeten "allow any/any" is het klassieke gat; bij default deny bestaat dat risico niet.

---

## Exercise 2: Verify your network

Een ping test enkel ICMP en zegt niets over welke TCP/UDP-poorten open staan. Vanaf nu is het netwerk pas veilig als het een Nmap-scan doorstaat. `-Pn` zegt Nmap dat elk adres online is en toch gescand moet worden, ook als het niet op de discovery-probe (ping) antwoordt; een firewall blokkeert die probes vaak, en zonder `-Pn` zou Nmap de host als "down" melden en niet scannen. Scans 3 en 4 gebruiken de 1.000 meest voorkomende poorten in plaats van alle 65.535, want alle poorten op 256 adressen scannen duurt uren.

Vanaf **host D** (voorbeeld groep 3):
```cli
nmap -Pn -p- 10.99.1.23                            # Scan 1: router WAN-adres (10.99.1.2n), alle TCP-poorten
nmap -Pn -p- -sV 10.3.2.100                        # Scan 2: webserver (10.n.2.100), alle poorten + versiedetectie
nmap -Pn --top-ports 1000 10.3.2.0/24              # Scan 3: de rest van de DMZ (is host C verborgen?)
nmap -Pn --top-ports 1000 10.3.1.0/24              # Scan 4: het interne LAN
```
Je netwerk slaagt enkel als:
- **Scan 1** geen enkele open poort op het router-WAN-adres toont: geen SSH, geen LuCI, geen restje. (Nmap: `All 65535 scanned ports ... are in ignored states`, alle `filtered`.)
- **Scan 2** enkel TCP `80` open toont op de webserver, herkend als zijn HTTP-dienst (bv. `80/tcp open http nginx` of `Apache`).
- **Scan 3** in de DMZ enkel `80` op `10.n.2.100` toont. Host C (`10.n.2.101`) toont geen enkele open poort.
- **Scan 4** geen enkele open poort op eender welk adres in `10.n.1.0/24` toont. Een aanvaller die je LAN scant leert niets.

### Routing naar een andere groep
Verbind, wanneer de lector het zegt, je WAN-switch met die van een andere groep. Host D kent enkel de routes naar je eigen netwerken, dus om groep `m` te bereiken voeg je op host D een route toe naar hun netwerken via hun router-WAN (`10.99.1.2m`):
```cli
sudo ip route add 10.m.2.0/24 via 10.99.1.2m       # host D (DMZ van de andere groep)
sudo ip route add 10.m.1.0/24 via 10.99.1.2m       # host D (LAN van de andere groep)
```
Elke aanvaller op hetzelfde segment kan zo'n route toevoegen: het is dus de **firewall**, niet een ontbrekende route, die het LAN moet beschermen. Herhaal de vier scans tegen de andere groep: enkel hun webserver mag TCP `80` tonen. Toont een LAN zich toch, dan is er een firewallfout (meestal een te brede `wan → lan` of een vergeten `masq`).

### What are your findings?
Bij een correct geconfigureerde buur: hun router-WAN is dicht, enkel hun `10.m.2.100:80` antwoordt, host C en het hele LAN zijn onzichtbaar (alle poorten `filtered`). Mijn eigen netwerk gedraagt zich identiek vanaf hun host D. Alles wat niet expliciet toegelaten is, is onbereikbaar: de default-deny-aanpak werkt.

### Minimale verandering om later een tweede publieke dienst (mailserver) veilig toe te voegen?
Zet de mailserver in de **DMZ** (niet in het LAN) en voeg één `wan → dmz` accept-rule toe voor zijn poort(en) naar dat ene adres (bv. TCP `25`/`587`/`993` naar `10.n.2.101`). Verder niets: de DMZ-isolatie en de LAN-regels blijven ongewijzigd. Dat is net waarom een DMZ bestaat: publieke diensten komen erbij zonder het interne net bloot te stellen.

### Welke enkele misconfiguratie zou de ergste impact hebben?
Een te brede `wan → lan` forwarding (of masquerading/een port-forward die per ongeluk het LAN ontsluit, of een vergeten "allow any/any"). Dan staan de interne werkstations rechtstreeks open voor het hele gedeelde internet: de volledige bescherming van de DMZ valt weg. Het is ook net wat scan 4 moet detecteren.

---

## Exercise 3: Penetration Testing

Een penetratietest volgt een gestructureerd proces (PTES): **reconnaissance → scanning → vulnerability analysis → exploitation → reporting**. Niet meteen aanvallen, eerst de aanvalsoppervlakte in kaart brengen. Alles blijft binnen de toegewezen labo-netwerken.

### 6.1 What can the outside world see?
**Voorspelling:** op een correct beveiligde router mag van buiten enkel de webserver op TCP `80` zichtbaar zijn. Verborgen moeten blijven: host A en B (LAN), host C (DMZ), en de admin-interface van de router zelf.
```cli
nmap -Pn 10.99.1.2m                                # host D: router-WAN van het doel (verwacht: geen open poorten)
nmap -Pn -p 80 -sV 10.m.2.100                      # host D: enkel de verwachte dienst gericht testen
```
Noteer de poortstatus en het bewijs dat Nmap geeft. Lijkt een host afwezig, beslis dan of hij echt onbereikbaar is of gewoon niet op de discovery-probe antwoordt; `-Pn` test dat onderscheid (scan toch, ook zonder ping-antwoord). Kies verdere poorten bewust in plaats van alles te scannen.

### Verschil tussen open, closed en filtered? Bewijst een open poort dat de dienst kwetsbaar is?
- **open**: er luistert een dienst en de poort aanvaardt verbindingen (TCP: de SYN krijgt een SYN/ACK).
- **closed**: het adres leeft en antwoordt, maar er luistert niets op die poort (TCP: een RST).
- **filtered**: Nmap krijgt geen antwoord (of een ICMP-foutmelding); een firewall dropt of rejecteert de probe, zodat niet te zien is of er iets luistert.

Een open poort bewijst **niet** dat de dienst kwetsbaar is: hij zegt enkel dat er iets luistert. Of er een kwetsbaarheid is, hangt af van de software, de versie en de configuratie, wat je in de vulnerability-analysefase onderzoekt (bv. versiedetectie met `-sV`, gekende CVE's).

### 6.2 Exploiting services
- *Try to access the web servers of other groups remotely.* Ja, via de publieke dienst: `curl http://10.m.2.100` of in een browser. De webserver is bewust blootgesteld op TCP `80`; "binnengeraken" is hier gewoon de HTTP-dienst benaderen (en eventueel zwakheden in de webapplicatie onderzoeken). Documenteer welk adres, welke poort en welke dienst/versie.
- *Can you reach the hosts?* Nee. Host A en B (LAN) en host C (DMZ) zijn niet bereikbaar: de firewall dropt al het WAN-verkeer naar die adressen (scans tonen alles `filtered`, geen open poorten).
- *Can you reach the OpenWrt router's admin interface?* Nee, niet van buiten. De `wan`-input weigert, er is geen rule voor LuCI/SSH op de WAN-kant. Enkel vanuit het LAN is de admin bereikbaar.

### 6.3 Block the services for others (DoS)
Samen met de assistent zet je een Denial-of-Service op met **MHDDoS**, en je capteert een stukje verkeer met Wireshark.
- *Can you take down the web server?* Een enkele host D kan een echte server zwaar belasten maar meestal niet volledig platleggen; met meerdere bronnen (gedistribueerd) wel. Een applicatie-laag flood (veel HTTP-requests) kan de webserver zijn requests laten opstapelen tot legitieme gebruikers geen antwoord meer krijgen.
- *Can you take down the router?* De router kan vastlopen door een flood die zijn CPU of zijn conntrack-tabel uitput (bv. een SYN-flood die half-open verbindingen opstapelt), of door de link te verzadigen. Een kleine labo-router is kwetsbaarder dan een server.
- *How does one of these attacks work? (Wireshark)* Voorbeeld SYN-flood: in de capture zie je heel veel TCP-pakketten met enkel de **SYN**-flag naar poort `80`, vaak met vervalste/wisselende bronadressen, en geen afgewerkte three-way handshake (geen ACK na de SYN/ACK). Elke SYN doet het doel een half-open verbinding bijhouden tot zijn statetabel vol zit. Bij een HTTP-flood zie je in plaats daarvan massa's volledige `GET /`-requests.
- *How would a device defend itself?* Rate limiting en connection limits (per bron), **SYN cookies** (geen state tot de handshake af is), conntrack-limieten en drop van ongeldige pakketten op de firewall, filteren van vervalste bronadressen (ingress filtering), en bij echte DDoS upstream scrubbing / een CDN / blackholing. Je kan de aanval niet volledig op het doeltoestel zelf stoppen als de link verzadigd is.
- *What type of (D)DoS attacks can you execute?* Drie families: **volumetric** (de bandbreedte verzadigen, bv. UDP-flood, amplificatie/reflectie), **protocol/state-exhaustion** (de statetabellen uitputten, bv. SYN-flood, ACK-flood) en **application-layer** (de dienst zelf overbelasten, bv. HTTP GET/POST-flood, Slowloris). MHDDoS bundelt methodes uit alle drie.

---

## Bonus exercise: Secure remote administration with a VPN

Een beheerder moet soms host A of B beheren van buiten, zonder het LAN rechtstreeks aan het WAN bloot te stellen. Hergebruik je WireGuard (Lab 6) of IPsec (Lab 7) om een client-to-site VPN te bouwen van host D naar de router, met de tunnel die op de router eindigt. Enkel het LAN mag door de tunnel bereikbaar zijn.

**WireGuard** — op host D staat bij de router-peer `AllowedIPs = 10.n.1.0/24` (enkel LAN-verkeer gaat de tunnel in). Op de router staat bij de peer van host D `AllowedIPs = <tunnel-IP host D>/32`, bv. `10.n.3.2/32`, zodat de router enkel dat ene adres uit de tunnel aanvaardt.

**IPsec** — traffic selectors: op de router `local = 10.n.1.0/24`, op host D `remote = <virtueel IP host D>/32`, gespiegeld.

Na het opzetten: host D bereikt host A **over de VPN**, terwijl een tweede, niet-getunnelde host op het WAN host A nog steeds **niet** rechtstreeks bereikt.

### Why does this not contradict the security policy of Exercise 1 ("the LAN must never be reachable from the WAN")?
De policy verbiedt **rechtstreekse, ongeauthenticeerde** toegang vanaf het onvertrouwde WAN. De VPN is geen uitzondering daarop: het verkeer komt versleuteld en geauthenticeerd binnen op de router en wordt pas ná het ontcijferen, binnen de tunnel, naar het LAN gestuurd. Een willekeurige host op het WAN kan die tunnel niet opzetten (hij heeft de sleutel/PSK niet) en bereikt het LAN dus nog altijd niet. Het LAN blijft onbereikbaar voor "het WAN" als onvertrouwde bron; enkel een cryptografisch bewezen beheerder geraakt erbij.

### Which firewall zone should the VPN's virtual interface (wg0, or the IPsec-protected traffic) belong to, and why?
In een **eigen, vertrouwde zone** (bv. een `vpn`-zone) met een forwarding naar `lan` toegelaten, **niet** in de `wan`-zone. Het verkeer dat uit `wg0` (of uit de IPsec-policy) komt is al geauthenticeerd en ontcijferd, dus het mag je meer vertrouwen geven dan ruw WAN-verkeer. Enkel het UDP-poortje van WireGuard (of UDP `500`/ESP voor IPsec) hoeft op de `wan`-input toegelaten te worden om de tunnel op te zetten; het getunnelde verkeer zelf hoort in de vertrouwde zone. Zet je `wg0` in `wan`, dan zou je LAN onbereikbaar blijven of zou je de WAN-zone te breed moeten openzetten.

---

## Opruimen
Zet aan het einde van het labo alle toestellen terug op de fabrieksinstellingen: reset-knop ongeveer 10 seconden ingedrukt houden, daarna **niet** uitsteken. Stop de webserver, verwijder de VPN-config (die de sleutel/PSK bevat) en verwijder de toegevoegde routes op host D (`sudo ip route flush ...`). Gebruik de scan- en DoS-tools **enkel** binnen de toegewezen labo-opstelling.
