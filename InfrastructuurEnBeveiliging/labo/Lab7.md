![logo](https://eliasdh.com/assets/media/images/logo-github.png)
# Lab 7

Uitvoeren op: `router A` en `router B` = de twee VPN-gateways (Asus, OpenWrt, via SSH of LuCI), `central` = de centrale router (Asus, stelt het internet voor), `switch 1` en `switch 2` = Netgear (OpenWrt, enkel voor port mirroring), `A1`/`A2` = hosts op Site A, `B1`/`B2` = hosts op Site B, `M1`/`M2` = monitoring-laptop met Wireshark op de mirror-poort van switch 1 of switch 2.

Alle adressen zijn `/24`. Er zijn vier IP-netwerken: de twee beschermde LAN's (`10.1.1.0/24` op Site A en `10.1.2.0/24` op Site B) en de twee WAN-netwerken van het onvertrouwde netwerk (`10.1.14.0/24` tussen router A en central, `10.1.15.0/24` tussen central en router B). De centrale router kent enkel de twee WAN-netwerken.

### Waarden (Figure 1 en Figure 2)

| Toestel | Adres | Gateway | Rol |
|---|---|---|---|
| Router A LAN (`br-lan`) | `10.1.1.1/24` | - | Gateway van Site A (vertrouwd) |
| Router A WAN (`wan`) | `10.1.14.211/24` | `10.1.14.213` | IKE-endpoint Site A |
| Switch 1 | `10.1.14.212/24` | - | Enkel Layer 2 en port mirroring naar M1 |
| Central WAN-poort | `10.1.14.213/24` | - | Onvertrouwd netwerk, kant Site A |
| Central LAN-poort | `10.1.15.213/24` | - | Onvertrouwd netwerk, kant Site B |
| Switch 2 | `10.1.15.215/24` | - | Enkel Layer 2 en port mirroring naar M2 |
| Router B WAN (`wan`) | `10.1.15.214/24` | `10.1.15.213` | IKE-endpoint Site B |
| Router B LAN (`br-lan`) | `10.1.2.1/24` | - | Gateway van Site B (vertrouwd) |
| A1, A2 | `10.1.1.10/24`, `10.1.1.11/24` | `10.1.1.1` | Hosts Site A |
| B1, B2 | `10.1.2.10/24`, `10.1.2.11/24` | `10.1.2.1` | Hosts Site B (B1 is de photo server in de bonus) |

| VPN | Site A | Site B |
|---|---|---|
| IKE-endpoint (`local_addrs` / `remote_addrs`) | `10.1.14.211` | `10.1.15.214` |
| Traffic selector (beschermd netwerk) | `10.1.1.0/24` | `10.1.2.0/24` |
| IKEv2 | UDP `500` | UDP `500` |
| Beschermde data | ESP, IP-protocol `50` | ESP, IP-protocol `50` |

Bekabeling in de voorbeelden hieronder (pas aan aan je eigen opstelling): router A en router B gebruiken hun WAN-poort naar de switch en LAN-poorten naar de hosts. Central gebruikt zijn WAN-poort naar switch 1 en een LAN-poort naar switch 2. Op elke switch hangt de gateway (router A of router B) aan `lan1`, de monitoring-laptop aan `lan2` en central aan `lan3`.

---

## Voorbereiding en uitgangssituatie

### Pakketten (router A en router B)
De gateways hebben eerst internet nodig: campuskabel in de WAN-poort (die staat standaard op DHCP), datum controleren met `date`. Pas daarna de WAN-poort omzetten naar het labo-adres.
```cli
opkg update                                      # router A en router B
opkg install strongswan-default strongswan-mod-gcm strongswan-mod-kdf kmod-crypto-gcm kmod-crypto-seqiv tcpdump ip-full   # router A en router B
```
- `strongswan-default`: de IKE-daemon `charon` en het beheerprogramma `swanctl`.
- `strongswan-mod-gcm` en `kmod-crypto-gcm`: AES-GCM in strongSwan en in de kernel (ESP). `kmod-crypto-seqiv`: de IV-generator die de kernel bij ESP met GCM nodig heeft.
- `strongswan-mod-kdf`: sleutelafleiding (PRF+) voor IKEv2 in recente strongSwan-versies.
- `tcpdump`: captures op de router zelf. `ip-full`: de volledige `ip` met `ip xfrm` (de IPsec-policies en -SA's in de kernel bekijken).

### Switches
Firewall uit en een vast adres in het WAN-netwerk:
```cli
/etc/init.d/firewall stop                        # switch 1 en switch 2
uci set network.lan.ipaddr='10.1.14.212'         # switch 1 (switch 2: 10.1.15.215)
uci set network.lan.netmask='255.255.255.0'      # switch 1 en switch 2
uci commit network                               # switch 1 en switch 2
/etc/init.d/network restart                      # switch 1 en switch 2
```
Port mirroring (zie Lab 4): mirror de poort naar central (`lan3`) naar de monitoring-laptop (`lan2`), in beide richtingen.
```cli
ip link set up dev lan2                                                       # switch 1 en switch 2
tc qdisc del dev lan3 clsact 2>/dev/null                                      # switch 1 en switch 2
tc qdisc add dev lan3 clsact                                                  # switch 1 en switch 2
tc filter add dev lan3 ingress matchall action mirred egress mirror dev lan2  # switch 1 en switch 2
tc filter add dev lan3 egress matchall action mirred egress mirror dev lan2   # switch 1 en switch 2
```
De switches doen niets op Layer 3: hun IP-adres dient enkel voor het beheer. M1 en M2 hebben geen IP-adres nodig om te capturen.

---

## Exercise 1: Building the routed network

### How many different IP networks are located between the two VPN gateways?
Twee: `10.1.14.0/24` (router A naar central) en `10.1.15.0/24` (central naar router B). De switches `10.1.14.212` en `10.1.15.215` maken geen nieuw netwerk, ze werken enkel op Layer 2. Met de twee LAN's erbij zijn er in totaal vier netwerken.

### Are site A and site B located in the same IP subnet?
Nee. Site A is `10.1.1.0/24`, Site B is `10.1.2.0/24`. Ook de WAN-adressen van de gateways zitten in verschillende subnetten (`10.1.14.0/24` en `10.1.15.0/24`).

### Why is a router required between them?
Verkeer tussen verschillende IP-subnetten moet op Layer 3 gerouteerd worden. Een switch stuurt enkel frames door binnen hetzelfde Layer 2-netwerk. De centrale router verbindt `10.1.14.0/24` met `10.1.15.0/24` en stelt het internet voor: een netwerk dat geen van beide sites controleert. De gateways kunnen elkaar enkel via die router bereiken.

### Can a host at Site A and a host at Site B ping each other when there is no VPN tunnel, and the routers just act as basic routers?
Nee. A1 stuurt het pakket naar `10.1.2.10` naar zijn gateway, router A stuurt het via zijn default route naar central. Central kent enkel `10.1.14.0/24` en `10.1.15.0/24` en heeft geen route naar `10.1.2.0/24`, dus het pakket wordt weggegooid. Omgekeerd net hetzelfde. Zonder NAT en zonder VPN kunnen de LAN's elkaar niet bereiken.

### Configure the WAN interfaces
Router A (router B analoog met de waarden tussen haakjes):
```cli
uci set network.lan.ipaddr='10.1.1.1'            # router A (router B: 10.1.2.1)
uci set network.lan.netmask='255.255.255.0'      # router A en router B
uci set network.wan.proto='static'               # router A en router B
uci set network.wan.ipaddr='10.1.14.211'         # router A (router B: 10.1.15.214)
uci set network.wan.netmask='255.255.255.0'      # router A en router B
uci set network.wan.gateway='10.1.14.213'        # router A (router B: 10.1.15.213)
uci commit network                               # router A en router B
/etc/init.d/network restart                      # router A en router B
```
De gateway op de WAN-poort is nodig: router A moet het IKE-endpoint `10.1.15.214` van router B kunnen bereiken, en de kernel moet een route hebben voor `10.1.2.0/24` voor hij een pakket aan de IPsec-policy kan geven. De default route via central dekt beide.

Central (geen gateway, geen routes naar de LAN's):
```cli
uci set network.wan.proto='static'               # central
uci set network.wan.ipaddr='10.1.14.213'         # central (WAN-poort, naar switch 1)
uci set network.wan.netmask='255.255.255.0'      # central
uci set network.lan.ipaddr='10.1.15.213'         # central (LAN-poort, naar switch 2)
uci set network.lan.netmask='255.255.255.0'      # central
uci commit network                               # central
/etc/init.d/network restart                      # central
/etc/init.d/firewall stop                        # central
/etc/init.d/firewall disable                     # central (anders NAT central het verkeer van lan naar wan)
```

Hosts:
```powershell
netsh interface ip set address name="Ethernet" static 10.1.1.10 255.255.255.0 10.1.1.1   # A1 (A2: 10.1.1.11)
netsh interface ip set address name="Ethernet" static 10.1.2.10 255.255.255.0 10.1.2.1   # B1 (B2: 10.1.2.11)
```
Op Linux: `sudo ip addr add 10.1.1.10/24 dev eth0` en `sudo ip route add default via 10.1.1.1`. Laat ICMP toe in de Windows Firewall, anders antwoorden de hosts niet op ping.

### Disable the firewall
```cli
/etc/init.d/firewall stop                        # router A en router B
/etc/init.d/firewall disable                     # router A en router B (blijft uit na een herstart)
nft list ruleset                                 # router A en router B (controle: leeg, dus ook geen masquerading)
```
Controle: `cat /proc/sys/net/ipv4/ip_forward` moet `1` geven op router A, router B en central.

### What would happen if masquerading remained enabled?
Router A zou het bronadres van elk pakket van Site A dat via de WAN-poort vertrekt vervangen door zijn eigen WAN-adres `10.1.14.211`. Gevolgen:
- In de captures en bij de andere site zie je niet meer welke host het pakket stuurde, enkel de gateway.
- Zonder VPN zou A1 plots wel central (`10.1.14.213`) en de WAN-kant van router B (`10.1.15.214`) kunnen bereiken, omdat de antwoorden naar `10.1.14.211` gaan en central dat netwerk kent. Dat verbergt hoe de routing echt werkt.
- Met IPsec past het herschreven pakket (bron `10.1.14.211`) niet meer in de traffic selector `10.1.1.0/24 === 10.1.2.0/24`, of de NAT knoeit met het verkeer dat wel beschermd moet worden. Een site-to-site VPN verbindt twee netwerken met hun echte adressen: de gateways moeten routeren, niet NATten.

### Let's analyze the packet flow in the setup without doing NAT translation and without VPN tunnels. Who can reach whom, and why is this?
Een ping lukt enkel als zowel de heenweg als de terugweg een route heeft. Elke router kent zijn direct verbonden netwerken. Router A en router B hebben een default route naar central. Central kent enkel `10.1.14.0/24` en `10.1.15.0/24`.

| Van \ Naar | Eigen router (LAN) | Eigen router (WAN) | Central | Andere gateway (WAN) | Host andere site |
|---|---|---|---|---|---|
| Host A1 | Ja | Ja | Nee | Nee | Nee |
| Router A | - | - | Ja | Ja | Nee |

Alles waar een host uit `10.1.1.0/24` of `10.1.2.0/24` als bron of bestemming langs central moet, faalt, omdat central die netwerken niet kent.
```cli
ping 10.1.1.1                                    # A1 (eigen router, LAN)
ping 10.1.14.211                                 # A1 (eigen router, WAN)
ping 10.1.14.213                                 # A1 (central: time-out)
ping 10.1.2.10                                   # A1 (host Site B: time-out)
ping 10.1.15.214                                 # router A (router B: lukt)
ping 10.1.2.10                                   # router A (host Site B: Destination Net Unreachable van 10.1.14.213)
```

### Can the host reach their own router?
Ja. A1 en het LAN-adres `10.1.1.1` zitten in hetzelfde subnet: rechtstreeks via ARP, geen routing nodig.

### Can the host reach the WAN-side address of their own router?
Ja. `10.1.14.211` is een adres van router A zelf. A1 stuurt het pakket naar zijn gateway (router A), die het als eigen adres herkent en zelf antwoordt. Het pakket gaat dus nooit naar buiten en central komt er niet aan te pas.

### Can the host reach the other host on the other site?
Nee. Router A stuurt het pakket naar central, maar central heeft geen route naar `10.1.2.0/24` en gooit het weg. Ook als het zou aankomen, zou het antwoord naar `10.1.1.0/24` bij central stranden.

### Can the host reach the central router?
Nee. Het echo request komt wel aan: router A stuurt het naar `10.1.14.213`, dat direct verbonden is. Maar central moet antwoorden aan `10.1.1.10` en heeft geen route naar `10.1.1.0/24` (en geen default route). Het antwoord wordt weggegooid, A1 krijgt een time-out.

### Can the router reach the other routers?
Ja. Router A pingt central (`10.1.14.213`) rechtstreeks in het gedeelde subnet. Router A pingt router B (`10.1.15.214`) via central: het bronadres is het adres van de uitgaande interface, `10.1.14.211`, en central kent beide WAN-netwerken, dus heen- en terugweg werken. Dat is precies wat IKEv2 straks nodig heeft.

### Can the router reach a host on the other site?
Nee. Router A stuurt het pakket naar `10.1.2.10` met bron `10.1.14.211` naar central, maar central heeft geen route naar `10.1.2.0/24`. Router A krijgt van central (`10.1.14.213`) een ICMP "Destination Net Unreachable" terug: die melding komt wel aan, want central kent `10.1.14.0/24`.

### Why should the central router not know about these networks?
- Central stelt het internet voor. Een provider of het internet kent je private adressen (`10.0.0.0/8` is RFC 1918) niet en routeert ze niet: veel sites gebruiken dezelfde private netwerken.
- De interne netwerken mogen niet bereikbaar zijn voor wie op het onvertrouwde netwerk zit. Wat central niet kan routeren, kan het ook niet aanvallen.
- Het toont wat de VPN oplost: de LAN's worden bereikbaar zonder dat het netwerk ertussen iets over hen moet weten. Central ziet straks enkel pakketten tussen de twee gateways.

---

## Exercise 2: Deploying an IPsec tunnel

### What is the difference between the IKE endpoint addresses and the traffic selectors?
- IKE-endpoints (`10.1.14.211` en `10.1.15.214`): de adressen van de gateways zelf op het onvertrouwde netwerk. IKEv2 (UDP `500`) en de ESP-pakketten gaan tussen deze adressen. Het zijn de adressen in de outer IP-header, en central moet ze kunnen routeren.
- Traffic selectors (`10.1.1.0/24` en `10.1.2.0/24`): de netwerken waarvan het verkeer beschermd moet worden. Ze bepalen welke pakketten door de tunnel gaan. Het zijn de adressen in de inner IP-header, die versleuteld in de ESP-payload zitten.

Kort: de endpoints zeggen waar de tunnel loopt, de traffic selectors wat erdoor moet.

### Consider a packet that goes from 10.1.1.10/24 to 10.1.2.10/24. Which addresses do you expect the central router to see after IPsec has been configured?
Enkel de outer header: bron `10.1.14.211`, bestemming `10.1.15.214`, protocol ESP (`50`). Het originele pakket `10.1.1.10` naar `10.1.2.10` (met ICMP) is volledig versleuteld. Daarom heeft central nog altijd geen route naar de LAN's nodig.

### 5.1 Which SA protects the IKEv2 management communication?
De IKE SA. Die wordt gemaakt in `IKE_SA_INIT` en beschermt alle volgende IKE-berichten tussen de gateways (`IKE_AUTH`, het aanmaken en vernieuwen van CHILD SA's, dead peer detection, het afsluiten).

### Which SA protects packets such as 10.1.1.10 → 10.1.2.10?
De CHILD SA `site-networks`, met ESP. Een CHILD SA bestaat eigenlijk uit een paar SA's in de kernel, één per richting, elk met een eigen SPI (`_i` en `_o` in `swanctl --list-sas`).

### It is very important for both sides of the tunnel to have the same settings and configurations. Why do you think that is?
IKEv2 is een onderhandeling: de initiator stelt voor, de responder kiest iets uit dat hij zelf ook toelaat. Is er geen overlap, dan komt er geen tunnel:
- Geen gemeenschappelijk voorstel (encryptie, PRF, DH-groep): `NO_PROPOSAL_CHOSEN`.
- Een andere PSK of een ander ID: de AUTH-waarde klopt niet, `AUTHENTICATION_FAILED`.
- Traffic selectors die niet gespiegeld zijn: `TS_UNACCEPTABLE`, of geen CHILD SA.
- Andere ESP-algoritmen: geen CHILD SA.

Beide kanten moeten bovendien dezelfde sleutels afleiden en dezelfde algoritmen gebruiken, anders kan de ene kant niet ontcijferen wat de andere versleutelde.

### Why is integrity protection important in addition to encryption?
Encryptie houdt de inhoud geheim, maar belet niet dat iemand ze aanpast. Zonder integriteit kan een aanvaller bits in de ciphertext omdraaien (bij een stroomcijfer zoals AES-CTR, waarop GCM gebaseerd is, wordt dezelfde bit in de plaintext omgedraaid), pakketten afkappen, of eigen of opgenomen pakketten injecteren. Met integriteit (de 16-byte ICV van GCM) controleert de ontvanger dat het pakket van de andere gateway komt en onderweg niet gewijzigd is. Samen met het volgnummer van ESP beschermt het ook tegen replay.

### Why is a Diffie-Hellman exchange still needed when both gateways already share a Pre-Shared Key?
De PSK dient enkel voor authenticatie: bewijzen dat de andere kant de juiste gateway is. Hij wordt niet gebruikt om het verkeer te versleutelen. Met Diffie-Hellman leiden beide gateways een nieuw gedeeld geheim af zonder dat het ooit over het netwerk gaat. Daaruit komen (met de nonces en de PRF) de sessiesleutels. In IKEv2 hangt `SKEYSEED` niet eens af van de PSK, enkel van de DH-waarde en de nonces.

### What security advantage does Diffie-Hellman provide compared to using a static encryption key?
- Forward secrecy: de DH-geheimen zijn tijdelijk en worden na gebruik weggegooid. Wie later de PSK of een gateway buitmaakt, kan eerder opgenomen verkeer niet ontcijferen.
- Verse sleutels per IKE SA (en bij elke rekey met DH): er wordt per sleutel weinig data versleuteld, en een gelekte sessiesleutel geldt maar voor één sessie.
- De sleutel zelf gaat nooit over het netwerk en moet niet manueel verdeeld of vervangen worden.

Een statische sleutel is één geheim voor altijd: is hij gekend, dan is al het verkeer (verleden en toekomst) leesbaar.

### 5.2 Configure the sites
Controle:
```cli
grep "conf.d" /etc/swanctl/swanctl.conf          # router A en router B (verwacht: include conf.d/*.conf)
vi /etc/swanctl/conf.d/site-to-site.conf         # router A en router B
```
Router A:
```conf
connections {
    site-to-site {
        version = 2
        local_addrs  = 10.1.14.211
        remote_addrs = 10.1.15.214
        mobike = no
        proposals = aes128gcm16-prfsha256-modp2048
        local {
            auth = psk
            id = 10.1.14.211
        }
        remote {
            auth = psk
            id = 10.1.15.214
        }
        children {
            site-networks {
                local_ts  = 10.1.1.0/24
                remote_ts = 10.1.2.0/24
                mode = tunnel
                esp_proposals = aes128gcm16
                start_action = trap
            }
        }
    }
}
secrets {
    ike-site-to-site {
        id-a = 10.1.14.211
        id-b = 10.1.15.214
        secret = "Lab7-S1te2S1te-Gr0epX!"
    }
}
```
Router B: hetzelfde bestand, met local en remote omgewisseld:
```conf
        local_addrs  = 10.1.15.214
        remote_addrs = 10.1.14.211
        local {
            auth = psk
            id = 10.1.15.214
        }
        remote {
            auth = psk
            id = 10.1.14.211
        }
        ...
                local_ts  = 10.1.2.0/24
                remote_ts = 10.1.1.0/24
```
Het `secrets`-blok mag op beide gateways identiek blijven: de PSK hoort bij het paar ID's `10.1.14.211` en `10.1.15.214`, en `secret` moet exact gelijk zijn. Kies in het labo een eigen, lang geheim. In `proposals` betekent `aes128gcm16` AES-128 in GCM met een ICV van 16 bytes, `prfsha256` HMAC-SHA-256 als PRF en `modp2048` DH-groep 14. In `esp_proposals` staat geen DH-groep: een rekey van de CHILD SA gebruikt dan geen nieuwe DH (geen PFS bij rekeys).

### What do local_addrs = x and remote_addrs = x describe?
De IKE-endpoints: `local_addrs` is het eigen WAN-adres waarop de gateway IKE en ESP verstuurt en ontvangt (`10.1.14.211` op router A), `remote_addrs` het WAN-adres van de andere gateway (`10.1.15.214`) waarheen de initiator het eerste `IKE_SA_INIT`-pakket stuurt. Het zijn de adressen van de outer header.

### What do local_ts and remote_ts describe?
De traffic selectors van de CHILD SA: `local_ts` is het eigen beschermde netwerk (`10.1.1.0/24` op router A), `remote_ts` het beschermde netwerk aan de overkant (`10.1.2.0/24`). strongSwan maakt er IPsec-policies in de kernel van (`ip xfrm policy`): pakketten tussen deze netwerken moeten met ESP beschermd worden. Op router B zijn ze omgewisseld, anders komt er geen CHILD SA (`TS_UNACCEPTABLE`).

### What does version = x do?
`version = 2` legt het IKE-protocol vast op IKEv2. `1` zou IKEv1 zijn, `0` (de standaard) aanvaardt beide en start zelf met IKEv2. IKEv2 is eenvoudiger (4 berichten voor de eerste tunnel tegenover 6 tot 9 bij IKEv1) en veiliger, en IKEv1 is verouderd.

### What is the purpose of mode = tunnel?
In tunnelmodus wordt het volledige originele IP-pakket (header en payload) versleuteld en in een nieuw IP-pakket gestoken met de gateways als bron en bestemming. Dat is nodig bij site-to-site: de hosts doen zelf geen IPsec, de adressen `10.1.1.0/24` en `10.1.2.0/24` zijn niet routeerbaar op central, en ze moeten verborgen blijven. In transportmodus (`mode = transport`) blijft de originele IP-header staan en wordt enkel de payload beschermd: dat werkt enkel tussen de twee eindpunten zelf (host naar host).

### 5.3 Activate the tunnel
```cli
/etc/init.d/swanctl enable                       # router A en router B
/etc/init.d/swanctl restart                      # router A en router B
swanctl --load-all                               # router A en router B (verwacht: loaded ike secret 'ike-site-to-site', loaded connection 'site-to-site')
swanctl --list-conns                             # router A en router B
```
Toont `--list-conns` niets, laad dan het bestand expliciet: `swanctl --load-all --file /etc/swanctl/conf.d/site-to-site.conf`. Een syntaxfout geeft een melding met het regelnummer.

### Do you already have an active VPN at this point?
Nee. De configuratie is geladen, maar er is nog niets onderhandeld: `swanctl --list-sas` is leeg en er ging nog geen enkel pakket over UDP `500`. Door `start_action = trap` heeft strongSwan wel een trap-policy in de kernel gezet (`ip xfrm policy` toont `10.1.1.0/24` naar `10.1.2.0/24`). Het eerste pakket dat daaraan voldoet, laat de kernel strongSwan verwittigen, en pas dan start IKEv2. De tunnel komt dus op aanvraag.

### Logging en capture
```cli
logread -f -e charon                             # router A en router B (enkel de strongSwan-regels)
```
M1 (en M2) starten Wireshark op de mirror-poort vóór er verkeer is. Daarna:
```cli
ping 10.1.2.10                                   # A1 (de eerste ping kan een time-out geven)
```

### Which gateway initiates the VPN tunnel?
Router A (`10.1.14.211`). Het eerste pakket van A1 naar `10.1.2.10` komt aan op router A, past in de trap-policy, en router A start de onderhandeling. De gateway aan de kant waar het verkeer vertrekt, is de initiator. Pingt B1 eerst, dan is router B de initiator. In de log staat `initiating IKE_SA site-to-site[1] to 10.1.15.214`, in `--list-sas` staat een `*` bij de SPI van de initiator.

### Can you identify the IKE_SA_INIT exchange? Which log lines correspond to the request and response?
Ja. Op router A (voorbeeld, nummers en volgorde van de notifies kunnen verschillen):
```text
charon: 05[IKE] initiating IKE_SA site-to-site[1] to 10.1.15.214
charon: 05[ENC] generating IKE_SA_INIT request 0 [ SA KE No N(NATD_S_IP) N(NATD_D_IP) N(FRAG_SUP) N(HASH_ALG) N(REDIR_SUP) ]
charon: 05[NET] sending packet: from 10.1.14.211[500] to 10.1.15.214[500] (464 bytes)
charon: 07[NET] received packet: from 10.1.15.214[500] to 10.1.14.211[500] (472 bytes)
charon: 07[ENC] parsed IKE_SA_INIT response 0 [ SA KE No N(NATD_S_IP) N(NATD_D_IP) N(FRAG_SUP) N(HASH_ALG) N(CHDLESS_SUP) N(MULT_AUTH) ]
charon: 07[CFG] selected proposal: IKE:AES_GCM_16_128/PRF_HMAC_SHA2_256/MODP_2048
```
Request: `generating IKE_SA_INIT request 0` en de `sending packet`-regel. Response: `received packet` en `parsed IKE_SA_INIT response 0`. Op router B is het omgekeerd (`parsed IKE_SA_INIT request 0`, `generating IKE_SA_INIT response 0`). De inhoud: `SA` (de voorstellen), `KE` (de DH public value), `No` (nonce), `N(NATD_*)` (NAT-detectie).

### Can you find the cryptographic proposal selected for the IKE SA?
Ja: `selected proposal: IKE:AES_GCM_16_128/PRF_HMAC_SHA2_256/MODP_2048`. Dat is AES-128-GCM met 16-byte ICV, PRF HMAC-SHA-256, DH-groep MODP-2048, wat overeenkomt met `aes128gcm16-prfsha256-modp2048`. Ook in `swanctl --list-sas`. Voor de CHILD SA staat er later `selected proposal: ESP:AES_GCM_16_128/NO_EXT_SEQ`.

### Which log message confirms successful peer authentication?
```text
charon: 07[IKE] authentication of '10.1.14.211' (myself) with pre-shared key
charon: 08[ENC] parsed IKE_AUTH response 1 [ IDr AUTH SA TSi TSr N(AUTH_LIFETIME) ]
charon: 08[IKE] authentication of '10.1.15.214' with pre-shared key successful
charon: 08[IKE] IKE_SA site-to-site[1] established between 10.1.14.211[10.1.14.211]...10.1.15.214[10.1.15.214]
charon: 08[CFG] selected proposal: ESP:AES_GCM_16_128/NO_EXT_SEQ
charon: 08[IKE] CHILD_SA site-networks{1} established with SPIs c3a1f2b4_i c8d9e0f1_o and TS 10.1.1.0/24 === 10.1.2.0/24
```
`authentication of '10.1.15.214' with pre-shared key successful` bevestigt dat de peer bewezen heeft dat hij de PSK kent. Daarna volgen `IKE_SA ... established` en `CHILD_SA site-networks{1} established`.

### Which integrity algorithm is shown in the selected proposal?
Geen aparte. AES-GCM is AEAD: encryptie en integriteit zitten in één algoritme (de `16` is de ICV van 16 bytes, 128 bit). Er staat dus geen `HMAC_SHA2_256_128` als integrity-algoritme in het voorstel. `PRF_HMAC_SHA2_256` is de PRF voor de sleutelafleiding, niet de integriteitscontrole van de pakketten.

### In Wireshark, apply the UDP/500 filter. What are the source and destination IP addresses of the IKE negotiation?
Filter `udp.port == 500` (of `isakmp`). Tussen de twee IKE-endpoints: `10.1.14.211:500` naar `10.1.15.214:500` voor de requests, en omgekeerd voor de responses. Nergens `10.1.1.10` of `10.1.2.10`.

### How many packets make up the initial IKEv2 handshake?
Vier, in twee exchanges van request en response:
1. `IKE_SA_INIT` request (router A naar router B): SA, KE, Nonce, Notify.
2. `IKE_SA_INIT` response (router B naar router A): SA (gekozen voorstel), KE, Nonce.
3. `IKE_AUTH` request: versleuteld, met IDi, AUTH, SA en TSi/TSr voor de eerste CHILD SA.
4. `IKE_AUTH` response: versleuteld, met IDr, AUTH, SA en TSi/TSr.

Daarna bestaan zowel de IKE SA als de eerste CHILD SA. Meer pakketten zie je enkel bij hertransmissies, een cookie (DoS-bescherming), een verkeerde DH-gok (`INVALID_KE_PAYLOAD`) of fragmentatie.

### Why can an attacker observe that IKEv2 negotiation is taking place?
IKE gebruikt een vaste, gekende poort (UDP `500`), de IKE-header (SPI's, exchange type, message ID) staat altijd in klare tekst, en `IKE_SA_INIT` is volledig onversleuteld omdat er op dat moment nog geen sleutels zijn. Een aanvaller ziet dus wie met wie een VPN opzet, wanneer, en welke algoritmen voorgesteld en gekozen worden. Wat hij niet ziet, is de inhoud van de versleutelde berichten en het verkeer zelf.

### Which messages does Wireshark decode in cleartext, and which show as 'Encrypted and Authenticated'?
- Klare tekst: de twee `IKE_SA_INIT`-berichten. Wireshark toont de Security Association (de voorstellen met AES-GCM-16, PRF HMAC-SHA2-256, groep 14), de Key Exchange-payload (DH-groep en de public value), de Nonce en de Notify-payloads (NAT_DETECTION, FRAGMENTATION_SUPPORTED, SIGNATURE_HASH_ALGORITHMS).
- `Encrypted and Authenticated`: de `IKE_AUTH`-berichten en alles wat later komt (`CREATE_CHILD_SA`, `INFORMATIONAL`). Enkel de IKE-header is leesbaar. De identiteiten, AUTH, de voorstellen van de CHILD SA en de traffic selectors zitten in de versleutelde payload.

### Can the attacker simply derive the session keys from the Diffie-Hellman values visible in the capture?
Nee. De aanvaller ziet `g^a mod p` en `g^b mod p`, maar om `g^ab` te berekenen moet hij `a` of `b` vinden: het discrete-logaritmeprobleem, praktisch onoplosbaar voor een 2048-bit groep. De geheime exponenten verlaten de gateways nooit. Zelfs met de PSK kan een passieve aanvaller de sleutels niet afleiden, want die hangen enkel af van het DH-geheim en de nonces. Met de PSK zou hij zich wel actief als gateway kunnen voordoen (man-in-the-middle).

### What protocol appears after the IKE negotiation completes?
ESP (Encapsulating Security Payload), IP-protocol `50`, filter `esp`. Rechtstreeks in IP, niet in UDP, want er is geen NAT. Wireshark toont per pakket enkel de SPI, het volgnummer en versleutelde data.

### Do you still see ICMP Echo Requests on the WAN link after the tunnel is established?
Nee. Elk echo request van A1 wordt op router A versleuteld en als ESP-pakket verstuurd: Wireshark ziet `ESP` en niet `ICMP`. Ook de eerste ping, die de onderhandeling startte, ging niet onversleuteld naar buiten: de trap-policy hield hem tegen (daarom de time-out). Enkel op de LAN-kant (tussen A1 en router A, of router B en B1) zie je nog gewone ICMP.

### Which IP addresses remain visible in the ESP packets?
Enkel de adressen van de outer header: `10.1.14.211` en `10.1.15.214`, de gateways. De hosts `10.1.1.10` en `10.1.2.10`, het protocol (ICMP) en de inhoud zitten versleuteld in de ESP-payload. Daarnaast zichtbaar: de SPI (welke SA), het volgnummer, de lengte en het tijdstip.

Extra controle op de gateways:
```cli
swanctl --list-sas                               # router A en router B (IKE SA en CHILD SA met bytes en packets in/out)
ip xfrm state                                    # router A en router B (de ESP SA's in de kernel, met SPI's)
ip xfrm policy                                   # router A en router B (de policies: dir out/in/fwd voor 10.1.1.0/24 <-> 10.1.2.0/24)
```

---

## Exercise 3: Configure the firewall

### Should IKEv2 traffic be accepted by an INPUT rule or a FORWARD rule? Why?
INPUT. Het pakket `10.1.15.214:500` naar `10.1.14.211:500` heeft de gateway zelf als bestemming: het wordt afgeleverd aan de lokale daemon `charon`, die op UDP `500` luistert. FORWARD is enkel voor pakketten die door de router naar een ander netwerk gerouteerd worden. Hetzelfde geldt voor ESP: de gateway is de bestemming, hij ontcijfert het zelf.

### ESP does not use a TCP or UDP port. How is ESP identified in an IP packet?
Via het Protocol-veld in de IPv4-header (Next Header bij IPv6): waarde `50` is ESP (`6` = TCP, `17` = UDP, `51` = AH). Binnen ESP onderscheidt de ontvanger de SA's via de SPI, niet via poorten.

### Would allowing only UDP/500 be sufficient for the complete VPN to work?
Nee. Met enkel UDP `500` lukt IKEv2: de IKE SA en de CHILD SA komen tot stand. Maar de beschermde pakketten zelf zijn ESP (protocol `50`) en worden door de firewall van de ontvangende gateway geweigerd, dus er gaat geen data door de tunnel. Ook het ontcijferde inner packet moet nog door de FORWARD-chain. Met NAT ertussen zou ook UDP `4500` nodig zijn (NAT-T), maar hier is er geen NAT.

### Should the central router require firewall rules for traffic between 10.1.1.0/24 and 10.1.2.0/24?
Nee. Central ziet nooit een pakket met die adressen: enkel UDP `500` en ESP tussen `10.1.14.211` en `10.1.15.214`. Filtert central toch, dan moet hij net dat toelaten (forward, UDP `500` en protocol `50` tussen de gateways). Op het verkeer binnen de tunnel kan central niet filteren, want hij ziet het niet.

### 6.1 Re-enable the firewall
Eerst controleren dat de tunnel werkt (`ping 10.1.2.10` vanaf A1), dan:
```cli
swanctl --terminate --ike site-to-site           # router A
swanctl --list-sas                               # router A en router B (leeg)
/etc/init.d/firewall enable                      # router A en router B
/etc/init.d/firewall start                       # router A en router B
```
Masquerading uit op de WAN-zone, de standaard forwarding lan naar wan weg, en de oude IPsec-regels uitschakelen (in LuCI: Network, Firewall, Zones, wan, Edit, en Traffic Rules):
```cli
uci get firewall.@zone[1].name                   # router A en router B (controle: wan)
uci set firewall.@zone[1].masq='0'               # router A en router B
uci show firewall | grep forwarding              # router A en router B (zoek src='lan' en dest='wan')
uci delete firewall.@forwarding[0]               # router A en router B (enkel als dat de lan -> wan forwarding is)
for s in $(uci show firewall | grep -E "name='(Allow-ISAKMP|Allow-IPSec-ESP)'" | cut -d. -f2); do uci set firewall.$s.enabled='0'; done   # router A en router B
uci commit firewall                              # router A en router B
/etc/init.d/firewall restart                     # router A en router B
```
De standaardregels `Allow-ISAKMP` en `Allow-IPSec-ESP` van OpenWrt zijn forward-regels van wan naar lan (voor een VPN-server achter de router) en dus niet wat je hier nodig hebt.

Proberen:
```cli
tcpdump -ni wan 'udp port 500 or udp port 4500 or proto 50'   # router B (responder)
swanctl --initiate --child site-networks         # router A
```

### Does the IKE packet still physically arrive at the WAN interface even if the firewall rejects it?
Ja. tcpdump op router B toont het `IKE_SA_INIT`-request van `10.1.14.211.500` naar `10.1.15.214.500`, en daarna dezelfde request opnieuw (hertransmissies na ongeveer 4, 7, 13, ... seconden), maar geen antwoord. tcpdump leest de pakketten aan de interface, vóór de firewall ze bekijkt.

### Does strongSwan successfully establish the IKE SA?
Nee. charon op router B krijgt het pakket nooit, dus er komt geen response. Router A blijft hertransmitteren (`retransmit 1 of request with message ID 0`, ...) en geeft het uiteindelijk op (`giving up after 5 retransmits`, `establishing IKE_SA failed, peer not responding`). `swanctl --list-sas` toont hoogstens een IKE SA in toestand `CONNECTING`.

### At which point in the packet path does the firewall intervene?
Nadat het pakket door de netwerkkaart ontvangen is en de routingbeslissing "dit is voor mij" gevallen is, en vóór het aan de UDP-socket van charon afgeleverd wordt: in de netfilter-hook INPUT (in fw4: chain `input`, dan `input_wan`, dan `reject_from_wan`). Wat tcpdump ziet, komt dus binnen. Wat de applicatie ziet, hangt af van de firewall.

### 6.2 Permit IKEv2
Router A (router B: naam en `src_ip` `10.1.14.211`):
```cli
uci add firewall rule                            # router A en router B
uci set firewall.@rule[-1].name='Allow-IKEv2-SiteB'     # router A (router B: Allow-IKEv2-SiteA)
uci set firewall.@rule[-1].src='wan'             # router A en router B
uci set firewall.@rule[-1].src_ip='10.1.15.214'  # router A (router B: 10.1.14.211)
uci set firewall.@rule[-1].proto='udp'           # router A en router B
uci set firewall.@rule[-1].dest_port='500'       # router A en router B
uci set firewall.@rule[-1].target='ACCEPT'       # router A en router B
uci commit firewall                              # router A en router B
/etc/init.d/firewall restart                     # router A en router B
```
Geen `dest`: zonder bestemmingszone is het een INPUT-regel (in LuCI: Destination zone "Device (input)").
```cli
swanctl --initiate --child site-networks         # router A
swanctl --list-sas                               # router A en router B
```

### Can the IKE SA now be established?
Ja. Het `IKE_SA_INIT`- en `IKE_AUTH`-verkeer komt nu bij charon op router B, en `swanctl --list-sas` toont `site-to-site: #1, ESTABLISHED, IKEv2`. (Het antwoord van router B mocht al eerder binnen op router A: dat is een antwoord op een verbinding die router A zelf startte, en de firewall laat `established` verkeer door.) De regel is wel op beide gateways nodig, want elke kant kan initiator zijn, ook bij rekeys en dead peer detection.

### Can a CHILD SA also be negotiated even though ESP has not yet been permitted through the firewall?
Ja. De CHILD SA wordt onderhandeld binnen `IKE_AUTH`, dus over UDP `500`. `swanctl --list-sas` toont `site-networks: ... INSTALLED, TUNNEL, ESP:AES_GCM_16-128`. Maar een ping van A1 naar B1 lukt nog niet: ESP wordt aan de ontvangende kant op INPUT geweigerd, en er is ook nog geen FORWARD-regel (de lan naar wan forwarding is weg), zodat router A het pakket van A1 al weigert voor het versleuteld wordt. De tellers `in` en `out` van de CHILD SA blijven op 0 bytes. Een tunnel die "INSTALLED" is, betekent dus nog niet dat er data door kan.

### What is the difference between allowing IKE and allowing the actual protected user traffic?
IKE (UDP `500`) is het control plane: de gateways authenticeren elkaar, onderhandelen algoritmen, leiden sleutels af en beheren de SA's. Dat verkeer is van gateway naar gateway en bevat geen gebruikersdata. Het data plane is ESP: de versleutelde pakketten van de hosts. Een tunnel die opgezet is, betekent nog niet dat er data door kan. Daarvoor is ESP op INPUT nodig, en daarna een FORWARD-regel voor het ontcijferde pakket.

### 6.3 Permit ESP
```cli
uci add firewall rule                            # router A en router B
uci set firewall.@rule[-1].name='Allow-ESP-SiteB'      # router A (router B: Allow-ESP-SiteA)
uci set firewall.@rule[-1].src='wan'             # router A en router B
uci set firewall.@rule[-1].src_ip='10.1.15.214'  # router A (router B: 10.1.14.211)
uci set firewall.@rule[-1].proto='esp'           # router A en router B
uci set firewall.@rule[-1].target='ACCEPT'       # router A en router B
uci commit firewall                              # router A en router B
/etc/init.d/firewall restart                     # router A en router B
```

### Why is there no destination port in this rule?
ESP is zelf een Layer 4-protocol (IP-protocol `50`) en heeft geen poorten zoals TCP en UDP. Na de IP-header komen meteen de SPI en het volgnummer. De regel matcht dus enkel op bron-IP en protocolnummer. (Enkel bij NAT-T zit ESP in UDP `4500`, en dan is er wel een poort.)

### 6.4 Permit traffic between the protected networks
Router A:
```cli
uci add firewall rule                            # router A
uci set firewall.@rule[-1].name='Fwd-SiteA-to-SiteB'   # router A (uitgaand, vóór encryptie)
uci set firewall.@rule[-1].src='lan'             # router A
uci set firewall.@rule[-1].src_ip='10.1.1.0/24'  # router A
uci set firewall.@rule[-1].dest='wan'            # router A
uci set firewall.@rule[-1].dest_ip='10.1.2.0/24' # router A
uci set firewall.@rule[-1].proto='all'           # router A
uci set firewall.@rule[-1].target='ACCEPT'       # router A
uci add firewall rule                            # router A
uci set firewall.@rule[-1].name='Fwd-SiteB-to-SiteA'   # router A (inkomend, na ontcijferen)
uci set firewall.@rule[-1].src='wan'             # router A
uci set firewall.@rule[-1].src_ip='10.1.2.0/24'  # router A
uci set firewall.@rule[-1].dest='lan'            # router A
uci set firewall.@rule[-1].dest_ip='10.1.1.0/24' # router A
uci set firewall.@rule[-1].proto='all'           # router A
uci set firewall.@rule[-1].target='ACCEPT'       # router A
uci commit firewall                              # router A
/etc/init.d/firewall restart                     # router A
```
Router B, vanuit zijn eigen kant:

| Regel | Source zone | Source address | Destination zone | Destination address |
|---|---|---|---|---|
| `Fwd-SiteB-to-SiteA` (uitgaand) | `lan` | `10.1.2.0/24` | `wan` | `10.1.1.0/24` |
| `Fwd-SiteA-to-SiteB` (inkomend) | `wan` | `10.1.1.0/24` | `lan` | `10.1.2.0/24` |

`proto='all'` is nodig: zonder die optie maakt OpenWrt er een regel voor enkel TCP en UDP van, en dan werkt ping niet. Het ontcijferde pakket komt in Linux binnen op dezelfde interface als het ESP-pakket (`wan`, er is geen aparte tunnel-interface), daarom is de bronzone `wan`.

### How many forward rules does each gateway need, and why?
Twee per gateway, één per richting: LAN naar WAN voor verkeer van de eigen site naar de andere (vóór encryptie), en WAN naar LAN voor ontcijferd verkeer van de andere site naar de eigen LAN. De firewall is stateful: de antwoorden op een verbinding vallen onder `established`. Met één regel zou enkel één site verbindingen kunnen starten. Met beide richtingen kan elke site beginnen (A1 pingt B1 en B1 pingt A1).

### Why are both an ESP INPUT rule and a protected-network FORWARD rule required?
Omdat het om twee verschillende pakketten gaat die elk apart door de firewall moeten:
1. Het outer packet `10.1.14.211` naar `10.1.15.214`, ESP, is voor de gateway zelf: INPUT. Zonder die regel wordt het geweigerd voor het ontcijferd kan worden.
2. Na het ontcijferen gaat het inner packet `10.1.1.10` naar `10.1.2.10`, ICMP, opnieuw door netfilter, en dat moet doorgestuurd worden naar de LAN: FORWARD. Zonder die regel komt het ontcijferde pakket niet bij de host.

### Why should we not allow arbitrary WAN-to-LAN forwarding?
De WAN-kant is onvertrouwd. Met een algemene WAN naar LAN forwarding kan iedereen die een pakket naar de gateway kan routeren de interne hosts bereiken, met elk protocol en elke poort, ook zonder VPN. Least privilege: enkel wat nodig is (verkeer van `10.1.2.0/24` naar `10.1.1.0/24`) mag erdoor. Bovendien laat de IPsec-policy van de kernel (`ip xfrm policy`, `dir fwd`) enkel pakketten met die adressen door als ze echt via ESP kwamen. Een onversleuteld, vervalst pakket met bron `10.1.2.x` wordt dus ook geweigerd.

### Why does the central router still not require a route to either protected network?
Central ziet enkel outer packets tussen `10.1.14.211` en `10.1.15.214`, en die netwerken zijn direct verbonden. De adressen van de LAN's zitten versleuteld in de ESP-payload en worden enkel door de gateways gelezen. Routing van de LAN's gebeurt enkel op de gateways (via hun default route en de IPsec-policy).

### 6.5 Verify the result
```cli
/etc/init.d/firewall restart                     # router A en router B
swanctl --terminate --ike site-to-site           # router A
swanctl --list-sas                               # router A en router B (leeg)
tcpdump -ni wan 'udp port 500 or udp port 4500 or proto 50'   # router B
ping 10.1.2.10                                   # A1
swanctl --initiate --child site-networks --timeout 10   # router A (enkel als de ping de tunnel niet start)
swanctl --list-sas                               # router A en router B
```
In tcpdump: vier pakketten op UDP `500` (`isakmp: parent_sa ikev2_init[I]`, `ikev2_init[R]`, `ikev2_auth[I]`, `ikev2_auth[R]`), daarna `ESP(spi=0x...,seq=0x1)`, `ESP(spi=0x...,seq=0x1)`, `seq=0x2`, ... in beide richtingen. Voorbeeld van `swanctl --list-sas` op router A:
```text
site-to-site: #1, ESTABLISHED, IKEv2, 5d3a9c1e8f2b4a60_i* 9b7e2c4d1a6f8e35_r
  local  '10.1.14.211' @ 10.1.14.211[500]
  remote '10.1.15.214' @ 10.1.15.214[500]
  AES_GCM_16-128/PRF_HMAC_SHA2_256/MODP_2048
  established 21s ago, rekeying in 13865s
  site-networks: #1, reqid 1, INSTALLED, TUNNEL, ESP:AES_GCM_16-128
    installed 21s ago, rekeying in 3226s, expires in 3939s
    in  c3a1f2b4,    336 bytes,     4 packets,     1s ago
    out c8d9e0f1,    336 bytes,     4 packets,     1s ago
    local  10.1.1.0/24
    remote 10.1.2.0/24
```

### Inspect the firewall rules generated by OpenWrt. Do not print the whole ruleset. Show only the relevant chains on Site B.
```cli
nft list chain inet fw4 input_wan                # router B (IKE en ESP)
nft list chain inet fw4 forward_wan              # router B (wan -> lan, na ontcijferen)
nft list chain inet fw4 forward_lan              # router B (lan -> wan, vóór encryptie)
```
Voorbeeld (de tellers zijn in te vullen in het labo):
```text
chain input_wan {
    meta nfproto ipv4 udp dport 68 counter packets 0 bytes 0 accept comment "!fw4: Allow-DHCP-Renew"
    icmp type echo-request counter packets 0 bytes 0 accept comment "!fw4: Allow-Ping"
    ...
    ip saddr 10.1.14.211 udp dport 500 counter packets 4 bytes 1328 accept comment "!fw4: Allow-IKEv2-SiteA"
    ip saddr 10.1.14.211 meta l4proto esp counter packets 4 bytes 528 accept comment "!fw4: Allow-ESP-SiteA"
    jump reject_from_wan
}
chain forward_wan {
    ...
    ip saddr 10.1.1.0/24 ip daddr 10.1.2.0/24 counter packets 4 bytes 336 jump accept_to_lan comment "!fw4: Fwd-SiteA-to-SiteB"
    jump reject_to_wan
}
chain forward_lan {
    ip saddr 10.1.2.0/24 ip daddr 10.1.1.0/24 counter packets 0 bytes 0 jump accept_to_wan comment "!fw4: Fwd-SiteB-to-SiteA"
    jump reject_to_wan
}
```

### Which chain contains your IKE and ESP rules? Which chain contains your WAN → LAN rule? Note the packet counters of these rules (counter packets … bytes …).
- IKE- en ESP-regels: chain `input_wan` (bereikt via `input` met `iifname "wan" jump input_wan`), want de gateway is de bestemming.
- WAN naar LAN-regel: chain `forward_wan` (via `forward` met `iifname "wan" jump forward_wan`), met `jump accept_to_lan`.
- De LAN naar WAN-regel staat in `forward_lan`.
- Tellers: in te vullen in het labo. Verwacht lage getallen: de chains `input` en `forward` beginnen met `ct state established,related accept`, dus een regel telt enkel het eerste pakket van een nieuwe "verbinding" in conntrack. Op router B als responder telt de IKE-regel de requests van router A (het eerste `IKE_SA_INIT`, de rest is `established`), de ESP-regel het eerste ESP-pakket van router A (conntrack volgt ESP per paar IP-adressen), en de WAN naar LAN-regel één pakket per nieuwe ping- of TCP-sessie van Site A. Na `swanctl --terminate` en een nieuwe ping stijgen ze opnieuw. Een ping die door B1 gestart wordt, telt in `forward_lan` van router B.

---

## Bonus exercise: Verify the IPsec tunnel using the photo server

Photo server op B1 (zoals in Lab 6):
```cli
mkdir photo-server                               # B1
cd photo-server                                  # B1 (plaats er een foto in en hernoem ze naar secret-photo.jpg)
python3 -m http.server 8000                      # B1 (op Windows: python -m http.server 8000)
```
Voorbereiding: M1 start Wireshark op de mirror-poort van het WAN-segment. Geen actieve tunnel:
```cli
swanctl --list-sas                               # router A en router B
swanctl --terminate --ike site-to-site           # router A (als er nog een tunnel is)
curl http://10.1.2.10:8000/secret-photo.jpg --output secret-photo.jpg   # A1 (PowerShell: curl.exe)
```
De `curl` start de onderhandeling: het eerste TCP SYN past in de trap-policy. Laat Windows Python toe in de firewall op B1. De `forward`-regels met `proto='all'` laten ook TCP `8000` door.

### Do you observe HTTP packets on the WAN link?
Nee. Op het WAN-segment staan enkel 4 IKEv2-pakketten (UDP `500`) en daarna ESP tussen `10.1.14.211` en `10.1.15.214`. Filter `http` of `tcp.port == 8000` geeft niets. Enkel de grootte en het aantal ESP-pakketten verraden dat er een grotere download bezig is.

### Can you find the request GET /secret-photo.jpg in the WAN-side capture? Why or why not?
Nee. Het volledige inner packet (IP-header `10.1.1.10` naar `10.1.2.10`, TCP-poort `8000`, het HTTP-request met het pad en de headers) is door de CHILD SA met AES-GCM versleuteld en zit in de ESP-payload. Zonder de sleutels van de SA kan Wireshark het niet decoderen. Op de LAN-kant (tussen router B en B1) zie je het request wel gewoon.

### Can the image be reconstructed from the WAN-side packet capture?
Nee. File, Export Objects, HTTP blijft leeg, en de versleutelde bytes zijn zonder de ESP-sleutels waardeloos. Enkel wie de sleutels heeft (bijvoorbeeld de beheerder via `ip xfrm state` op een gateway, ingevoerd in Wireshark bij de ESP-protocolinstellingen) kan het verkeer ontcijferen. Een aanvaller op het onvertrouwde netwerk heeft ze niet en kan ze niet afleiden.

### Both WireGuard and IPsec successfully protected the photo transfer. Based on your captures and observations, what are the visible differences between the two VPN technologies during tunnel establishment and packet transport?

| | WireGuard (Lab 6) | IPsec (Lab 7) |
|---|---|---|
| Type in het labo | Client-to-site | Site-to-site, de hosts doen niets |
| Opbouw | 2 berichten (Handshake Initiation en Response, 1-RTT) | 4 berichten (`IKE_SA_INIT` en `IKE_AUTH`, 2 exchanges) |
| Onderhandeling | Geen: vaste algoritmen | Voorstellen (encryptie, PRF, DH-groep) zichtbaar in klare tekst in `IKE_SA_INIT` |
| Authenticatie | Public keys van de peers | PSK (of certificaten), identiteiten versleuteld in `IKE_AUTH` |
| Transport van data | UDP, één poort (`51820`) voor handshake en data | Control plane op UDP `500`, data als ESP (IP-protocol `50`, geen poorten), met NAT in UDP `4500` |
| Zichtbaar per datapakket | Outer IP's, UDP-poorten, receiver index, teller | Outer IP's, SPI, volgnummer |
| Outer adressen | Fysiek adres van de client en het endpoint | De twee gateways |
| Inner bronadres achter het endpoint | Tunneladres van de client (`10.99.0.2`) | Het echte adres van de host (`10.1.1.10`) |
| Configuratie | Kort: sleutels, AllowedIPs, endpoint | Uitgebreider: endpoints, ID's, proposals, traffic selectors, secrets, plus firewallregels voor 2 protocollen |

In beide gevallen ziet een aanvaller vóór het endpoint geen HTTP, geen bestandsnaam en geen foto, en na het endpoint is het weer gewone HTTP.

---

## Opruimen
```cli
swanctl --terminate --ike site-to-site           # router A
/etc/init.d/swanctl stop                         # router A en router B
/etc/init.d/swanctl disable                      # router A en router B
rm /etc/swanctl/conf.d/site-to-site.conf         # router A en router B (bevat de PSK)
tc qdisc del dev lan3 clsact                     # switch 1 en switch 2 (port mirroring weg)
```
Stop de webserver op B1 met `Ctrl+C`. Zet alle routers en switches aan het einde van het labo terug op de fabrieksinstellingen (reset-knop ongeveer 10 seconden, daarna NIET uitsteken).
