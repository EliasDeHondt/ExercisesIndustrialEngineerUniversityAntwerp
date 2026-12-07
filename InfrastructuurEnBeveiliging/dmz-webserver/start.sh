#!/usr/bin/env bash

set -euo pipefail

GROUP="${1:-${GROUP:-2}}"
IFACE="${IFACE:-}"
PORT="${PORT:-80}"
PREFIX=24
WEBROOT="/var/www/lab8"

C_RESET='\033[0m'; C_BLUE='\033[38;5;75m'; C_OK='\033[38;5;42m'
C_WARN='\033[38;5;214m'; C_DIM='\033[2m'; C_BOLD='\033[1m'

say()  { printf "${C_BLUE}==>${C_RESET} %b\n" "$*"; }
ok()   { printf "${C_OK}  ok${C_RESET} %b\n" "$*"; }
warn() { printf "${C_WARN}  !!${C_RESET} %b\n" "$*"; }
die()  { printf "${C_WARN}fout:${C_RESET} %b\n" "$*" >&2; exit 1; }

# Everything the script changes is remembered here, so it can be undone on exit.
SERVER_PID=""; NET_CHANGED=0; UFW_ADDED=0; WEBROOT_CREATED=0; NM_MANAGED=0
ORIG_ADDRS=""; ORIG_ROUTES=""; RESTORED=0

restore() {
    [ "$RESTORED" -eq 1 ] && return
    RESTORED=1
    set +e
    printf '\n'
    say "Restoring the PC to how it was"
    if [ -n "$SERVER_PID" ]; then
        kill "$SERVER_PID" 2>/dev/null; wait "$SERVER_PID" 2>/dev/null
        ok "web server stopped"
    fi
    if [ "$UFW_ADDED" -eq 1 ]; then
        ufw delete allow "${PORT}/tcp" >/dev/null 2>&1 && ok "ufw rule for ${PORT}/tcp removed"
    fi
    if [ "$WEBROOT_CREATED" -eq 1 ]; then
        rm -rf "$WEBROOT" && ok "removed ${WEBROOT}"
    fi
    if [ "$NET_CHANGED" -eq 1 ]; then
        ip route del default via "$GW" dev "$IFACE" 2>/dev/null
        ip addr flush dev "$IFACE"
        for a in $ORIG_ADDRS; do ip addr add "$a" dev "$IFACE" 2>/dev/null; done
        while IFS= read -r r; do
            [ -n "$r" ] && ip route replace $r dev "$IFACE" 2>/dev/null
        done <<< "$ORIG_ROUTES"
        if [ "$NM_MANAGED" -eq 1 ]; then
            nmcli device reapply "$IFACE" >/dev/null 2>&1 || nmcli device connect "$IFACE" >/dev/null 2>&1
        fi
        ok "network on ${IFACE} restored: ${ORIG_ADDRS:-no IPv4 address}"
    fi
}

pause_close() {
    [ -t 0 ] || return 0
    printf "\n${C_DIM}Press Enter to close this window...${C_RESET}"
    read -r _ || true
}

on_exit() { restore; pause_close; }
trap on_exit EXIT
trap 'exit 130' INT TERM HUP

[ "$(id -u)" -eq 0 ] || die "run this as root: ${C_BOLD}sudo ./start.sh${C_RESET}"

case "$GROUP" in
    ''|*[!0-9]*) die "group number must be an integer (got '$GROUP')";;
esac
[ "$GROUP" -ge 1 ] && [ "$GROUP" -le 254 ] || die "group number must be between 1 and 254 (got '$GROUP')"

IP="10.${GROUP}.2.100"
GW="10.${GROUP}.2.2"
DMZ_NET="10.${GROUP}.2.0/${PREFIX}"
LAN_NET="10.${GROUP}.1.0/${PREFIX}"

if [ -z "$IFACE" ]; then
    IFACE="$(ip -o -4 route show to default 2>/dev/null | awk '{print $5; exit}')"
    [ -z "$IFACE" ] && IFACE="$(ip -o link show up 2>/dev/null | awk -F': ' '$2!="lo"{print $2; exit}' | sed 's/@.*//')"
    [ -z "$IFACE" ] && IFACE="$(ls /sys/class/net | grep -v '^lo$' | head -1)"
fi
[ -n "$IFACE" ] && [ -e "/sys/class/net/$IFACE" ] || die "no usable network interface found; set one with IFACE=... "

command -v python3 >/dev/null 2>&1 || {
    warn "python3 not found, trying to install it..."
    apt-get update -y >/dev/null 2>&1 && apt-get install -y python3 >/dev/null 2>&1 || die "could not install python3"
}

say "Saving the current network settings of ${C_BOLD}${IFACE}${C_RESET}"
ORIG_ADDRS="$(ip -o -4 addr show dev "$IFACE" | awk '{print $4}' | tr '\n' ' ' | sed 's/ $//')"
ORIG_ROUTES="$(ip -4 route show dev "$IFACE" | grep -v 'proto kernel' || true)"
if command -v nmcli >/dev/null 2>&1 && nmcli -t -f DEVICE,STATE device 2>/dev/null | grep -q "^${IFACE}:connected"; then
    NM_MANAGED=1
fi
ok "saved: ${ORIG_ADDRS:-no IPv4 address}"

say "Interface ${C_BOLD}${IFACE}${C_RESET}: setting the DMZ address ${C_BOLD}${IP}/${PREFIX}${C_RESET}"
NET_CHANGED=1
ip link set "$IFACE" up
ip addr flush dev "$IFACE"
ip addr add "${IP}/${PREFIX}" dev "$IFACE"
ok "address ${IP}/${PREFIX} on ${IFACE}"

say "Setting the default gateway ${C_BOLD}${GW}${C_RESET} (the router's DMZ interface)"
ip route replace default via "$GW" dev "$IFACE"
ok "default via ${GW}"

if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -qi '^Status: active'; then
    say "ufw is active: allowing TCP ${PORT}"
    if ufw status 2>/dev/null | grep -qE "^${PORT}/tcp[[:space:]]+ALLOW"; then
        ok "ufw already allows ${PORT}/tcp"
    elif ufw allow "${PORT}/tcp" >/dev/null 2>&1; then
        UFW_ADDED=1; ok "ufw allows ${PORT}/tcp"
    else
        warn "could not add the ufw rule"
    fi
else
    ok "no active ufw; nothing to open locally"
fi

say "Generating the page in ${C_BOLD}${WEBROOT}${C_RESET}"
[ -e "$WEBROOT" ] || WEBROOT_CREATED=1
mkdir -p "$WEBROOT"

cat > "${WEBROOT}/index.html" <<'HTML'
<!DOCTYPE html>
<html lang="en">
    <head>
        <title>DMZ web server - Group __GROUP__</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="theme-color" content="#4f94f0">
        <style>
            :root {
                --text: #0c0e11;
                --background: #f6f7f9;
                --primary: #4f94f0;
                --secondary: #6c757d;
                --accent: #829ec2;
                --ok: #10b981;
                color-scheme: light;
            }

            * { box-sizing: border-box; }
            html, body { height: 100%; }

            body {
                margin: 0;
                font-family: Arial, Helvetica, sans-serif;
                background: var(--background);
                color: var(--text);
                display: flex;
                flex-direction: column;
            }

            .bar {
                height: 68px;
                padding: 0 24px;
                display: flex;
                align-items: center;
                gap: 12px;
                background: linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%);
                color: #fff;
            }

            .bar svg { height: 34px; width: auto; }
            .bar b { font-size: 17px; letter-spacing: .02em; }
            .bar span { margin-left: auto; font-size: 13px; opacity: .85; }

            main {
                flex: 1;
                display: grid;
                place-items: center;
                padding: 24px 16px;
            }

            .card {
                width: 100%;
                max-width: 560px;
                padding: 32px;
                border-radius: 14px;
                border: 1px solid rgba(128, 128, 128, .14);
                background: linear-gradient(165deg, var(--background), rgba(128, 128, 128, .06));
                box-shadow: 0 10px 30px rgba(0, 0, 0, .08);
            }

            .tag {
                display: inline-block;
                margin: 0 0 12px;
                padding: 3px 10px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 700;
                color: #fff;
                background: var(--ok);
            }

            h1 {
                margin: 0 0 8px;
                font-size: 30px;
                line-height: 1.2;
                color: var(--primary);
            }

            p { margin: 0 0 22px; color: var(--secondary); line-height: 1.5; }

            dl {
                display: grid;
                grid-template-columns: auto 1fr;
                gap: 8px 18px;
                margin: 0;
                padding-top: 18px;
                border-top: 1px solid rgba(128, 128, 128, .16);
                font-size: 14px;
            }

            dt { color: var(--secondary); }
            dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; word-break: break-all; }
        </style>
    </head>
    <body>
        <header class="bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/></svg>
            <b>DMZ web server</b>
            <span>Lab 8 &middot; Exercise 1</span>
        </header>

        <main>
            <section class="card">
                <span class="tag">ONLINE</span>
                <h1>Hello from the DMZ of group __GROUP__</h1>
                <p>If you can read this page, the firewall let your HTTP request through to the public web server in the DMZ. The internal LAN (host A and B) and host C stay hidden, and the only port open to the WAN is TCP 80 on this host.</p>
                <dl>
                    <dt>DMZ address</dt><dd>__IP__/__PREFIX__</dd>
                    <dt>Gateway</dt><dd>__GW__</dd>
                    <dt>Reached as</dt><dd id="server">-</dd>
                    <dt>Port</dt><dd id="port">-</dd>
                    <dt>Loaded at</dt><dd id="time">-</dd>
                </dl>
            </section>
        </main>

        <script>
            document.getElementById('server').textContent = location.hostname;
            document.getElementById('port').textContent = location.port || '80';
            document.getElementById('time').textContent = new Date().toLocaleTimeString();
        </script>
    </body>
</html>
HTML

sed -i \
    -e "s|__GROUP__|${GROUP}|g" \
    -e "s|__IP__|${IP}|g" \
    -e "s|__PREFIX__|${PREFIX}|g" \
    -e "s|__GW__|${GW}|g" \
    "${WEBROOT}/index.html"
ok "page ready"

printf '\n'
printf "${C_BOLD}DMZ web server - group %s${C_RESET}\n" "$GROUP"
printf "  %-14s %s\n" "Interface"  "$IFACE"
printf "  %-14s %s\n" "Address"    "${IP}/${PREFIX}"
printf "  %-14s %s\n" "Gateway"    "$GW"
printf "  %-14s %s\n" "DMZ net"    "$DMZ_NET"
printf "  %-14s %s\n" "URL"        "http://${IP}:${PORT}/"
printf "${C_DIM}  Verify from host D:  nmap -Pn -p- -sV %s${C_RESET}\n" "$IP"
printf "${C_DIM}  Host A/B (LAN %s) and host C must stay unreachable from the WAN.${C_RESET}\n" "$LAN_NET"
python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$WEBROOT" &
SERVER_PID=$!
sleep 1
kill -0 "$SERVER_PID" 2>/dev/null || { SERVER_PID=""; die "the web server did not start (is port ${PORT} already in use?)"; }

printf "${C_BOLD}  Press Enter to stop the web server and restore the PC.${C_RESET}\n\n"
read -r _ || true
exit 0
