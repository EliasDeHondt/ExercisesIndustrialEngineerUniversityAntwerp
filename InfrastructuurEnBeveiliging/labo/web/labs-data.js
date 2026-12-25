/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 26/10/2026
**/

'use strict';

// The guide of every lab, taken from Lab1.pdf to Lab8.pdf: goals, preparation, devices and the exercises with their questions.
// Text between `backticks` is shown as code. `live: false` hides the Monitor and Check tabs.

const LABS = [
    {
        n: 1,
        title: 'Introduction to OpenWrt and switching',
        short: 'OpenWrt basics',
        icon: 'terminal',
        summary: 'Get to know OpenWrt on the Netgear GS108T switch and the Asus RT-AX53U router: the web interface (LuCI), SSH and the command line, packages, connecting two hosts through a switch and a router, backup and reset.',
        goals: [
            'Access and navigate the OpenWrt LuCI web interface.',
            'Connect to an OpenWrt device using SSH and perform basic system inspection.',
            'Configure basic network connectivity.',
            'Compare the default networking behavior of an OpenWrt switch and router.',
            'Update OpenWrt package repositories and install software packages.',
            'Back up and restore OpenWrt configurations.',
            'Reset an OpenWrt device to its default state.'
        ],
        reading: [
            'No preparation test for Lab 1. Read the introduction in Lab1.pdf: OpenWrt, UCI (/etc/config), LuCI and the two devices.',
            'A new or reset device is reachable on 192.168.1.1 with user `root` and no password.'
        ],
        devices: [
            ['Switch', 'Netgear GS108T (GS108Tv3), 8 gigabit ports, OpenWrt. No DHCP server in the lab.'],
            ['Router', 'Asus RT-AX53U, 1 WAN and 3 LAN ports, OpenWrt. Runs a DHCP server on LAN.'],
            ['Default', '192.168.1.1, user root, no password. NEVER remove the power while a device reboots or resets.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Getting started with the GUI',
                intro: 'Pair up. One of you connects a laptop to the switch, the other to the router (LAN port, not WAN) and opens LuCI on http://192.168.1.1.',
                steps: [
                    'Switch: give your laptop a static address in the switch subnet, for example `192.168.1.10` with mask `255.255.255.0`, no gateway, and browse to http://192.168.1.1 (user root, empty password).',
                    'Router: leave your laptop on DHCP. It receives an address in 192.168.1.x and the gateway 192.168.1.1. If not, use a temporary static address.',
                    'Explore the tabs and menus and see what is in the standard configuration.'
                ],
                questions: ['How does the IP address allocation differ between the switch and the router?']
            },
            {
                id: 'ex2', title: 'Exercise 2: Getting started with the command line',
                intro: 'Connect to the device with SSH and try the warm-up commands. There is no user/privileged mode like on Cisco: you are root.',
                steps: [
                    '`ssh root@192.168.1.1` (type `yes` for the host key). If you see "host identification has changed": `ssh-keygen -R 192.168.1.1`.',
                    'Run `ubus call system board`, `cat /etc/openwrt_release`, `uptime`, `free -h`, `df -h`, `ip a`, `ip route`, `ifstatus lan`, `ifstatus wan`, `uci show network`, `logread`, `logread -f`, `logread -e dnsmasq`, `logread -e firewall` and explain each output.',
                    'Connectivity commands: `ping -c 4 <ip>`, `ping 8.8.8.8`, `nslookup openwrt.org`, `fping -g 10.1.1.0/24`.'
                ],
                questions: ['Fill in the table: for every command, what is the output and what is its function?']
            },
            {
                id: 'ex3', title: 'Exercise 3: Package management',
                intro: 'Update the package lists and install software with opkg. The device needs Internet for this.',
                steps: [
                    'Router: plug the campus cable into WAN. Switch: plug it into a free port, then Network > Interfaces > Add new interface (DHCP client on that port) and remove the port from the bridge in the Devices tab. Save & apply.',
                    'Check the date with `date`. If it is wrong, set it: `date -s "2026-03-10 14:00:00"` (use today). A wrong date breaks HTTPS ("SSL verify error").',
                    '`opkg update`, `opkg list-upgradable`, `opkg update && opkg install tcpdump`, then `opkg list-installed | grep tcpdump`. Also try System > Software in LuCI (install vim).',
                    'When you are done, unplug the device from the Internet.'
                ],
                questions: []
            },
            {
                id: 'ex4', title: 'Exercise 4: Connecting to your neighbor',
                intro: 'Connect two hosts with one switch and one router, both acting as Layer 2 devices, in one /16. Do not connect the devices to each other until both IPs are changed. Switch off the firewall: `/etc/init.d/firewall stop`.',
                steps: [
                    'Switch: Network > Interfaces > LAN > Edit, IPv4 `10.1.1.1`, netmask `255.255.0.0`. Router: `10.1.2.1`, netmask `255.255.0.0`. Save & Apply.',
                    'Hosts: switch side `10.1.1.10/16`, router side `10.1.2.10/16`, no gateway.',
                    'Cable: host to the switch, host to a LAN port of the router and one cable between the switch and another LAN port of the router (LAN to LAN, not WAN).',
                    'Test: each host pings both management IPs and the other host; open http://10.1.1.1 and http://10.1.2.1 in a browser.'
                ],
                questions: [
                    'What happens to your browser connection the moment you change the router\'s IP address, and which URL do you need afterwards?',
                    'What changed on your laptop side when the IP changed? Did your laptop remain on the correct network to reach 10.1.x.1?',
                    'Do you need a default gateway for host-to-host connectivity inside this /16?',
                    'Do you want the OpenWrt WAN port involved at all, or should this be LAN-to-LAN? Why?',
                    'Did you encounter any problems along the way, and how did you solve them?'
                ]
            },
            {
                id: 'ex5', title: 'Exercise 5: Storing and loading configurations',
                intro: 'Back up the configuration, restore it, and reset the device. Reset the device at the end of every lab.',
                steps: [
                    'System > Backup / Flash Firmware > Generate archive. Rename the file clearly, for example `Group<n>_DeviceA_OpenWrt_24.10.2_backup_YYYY-MM-DD.tar.gz`.',
                    'Restore the same archive in the Restore backup section. The device applies it and may reboot.',
                    'Reset: hold the reset button about 10 seconds, release, and DO NOT UNPLUG. Or use Perform reset in LuCI. At the end of the lab, wait for the reboot and put everything back in the boxes.'
                ],
                questions: [
                    'What is the difference between a configuration backup archive and a firmware image?',
                    'After restoring the backup, why might you temporarily lose access to the device? Do you need to change anything on your hosts?'
                ]
            }
        ]
    },
    {
        n: 2,
        title: 'Layer 2 switching and Layer 3 routing',
        short: 'Switching and routing',
        icon: 'route',
        summary: 'Build four switches with hosts, add routers and make the networks reach each other with the right masks, default gateways, static routes and finally RIP and OSPF.',
        goals: [
            'Configure and verify Layer 2 switching connectivity.',
            'Explain the effect of subnet masks and default gateways on network communication.',
            'Configure and verify Layer 3 routing between multiple subnets.',
            'Analyze ARP, ICMP, and routing traffic using Wireshark.',
            'Configure and validate static routes.',
            'Configure and compare dynamic routing using RIP and OSPF.'
        ],
        reading: [
            'Practical Networking, Packet Traveling series: host-to-host, through a switch and through a router.',
            'Role of Subnet Mask, and Understanding Routing in Computer Networks (static versus dynamic routing).',
            'Short videos on RIP and OSPF and a comparison of RIP and OSPF. You will not be asked for commands or timer values, but for what happens and why.'
        ],
        devices: [
            ['Switch n', 'Management address `10.1.n.1`, hosts `10.1.n.10` and `10.1.n.11`. Each pair of students configures one switch.'],
            ['Router n', 'LAN1 `10.1.n.3` on switch n, LAN2 `10.1.(n+1).2` on switch n+1 (router 4 connects to switch 1). Packages: `frr frr-ripd frr-ospfd frr-zebra frr-watchfrr frr-vtysh`.'],
            ['Firewall', 'Off on every device: `/etc/init.d/firewall stop`. Check the connections with `fping -f ~/Documents/ips.txt`.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Switching with /16-subnet mask',
                intro: 'Four switches in a row with two hosts each. Configure all hosts and switch management interfaces with a /16 mask, no default gateway, then cable everything.',
                steps: [
                    'Switch n: `10.1.n.1/16`. Hosts `10.1.n.10/16` and `10.1.n.11/16`. No gateways. Firewall off.',
                    'Connect the switches and hosts like Figure 1 and verify that every link is up.',
                    'Ping with `fping -f ~/Documents/ips.txt` (one address per line). Analyse a ping in Wireshark: ARP request, ARP reply, ICMP.'
                ],
                questions: [
                    'Ping your own switch, another switch, your partner and other hosts: what do you get?',
                    'When a host starts a ping inside the subnet, what does it already know and what does it still need?',
                    'What is the first relevant frame in Wireshark? Is it addressed to one device or to multiple devices?',
                    'Which addresses appear at the Ethernet level and which inside the payload? Does ICMP use the same destination addressing as the first frame?',
                    'Which information is learned or cached after the first exchange? Which parts belong to Layer 2 and which to Layer 3?',
                    'Why is no default gateway needed in this topology? What would break if the mask were /24?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Switching with /24-subnet mask',
                intro: 'Same hardware, same addresses, but every device now uses /24 (255.255.255.0). No default gateway anywhere. Student 2 configures the switch.',
                steps: ['Change the mask of the hosts and of the switch to 255.255.255.0.', 'Ping your switch, another switch, your partner and hosts of other groups.', 'Try SSH to a switch of another group and watch Wireshark while you ping a host of another group.'],
                questions: ['Can you reach your own switch, other switches, your partner and other groups?', 'Can you SSH to a different switch? Why (not)?', 'What do you see in Wireshark when you ping a host of another group, and why?']
            },
            {
                id: 'ex3', title: 'Exercise 3: Switching with different subnets for hosts',
                intro: 'The goal is to explain why a ping is or is not transmitted. Use the same topology. Do not configure a default gateway.',
                steps: ['Host `10.1.x.10` gets a /16 mask. Host `10.1.x.11` stays in the /24. The switches stay on /24.', 'Analyse who can reach whom, with Wireshark.'],
                questions: ['Can you reach your partner on the same switch (.10 and .11)?', 'Can you reach your switch?', 'Can you reach your neighbor on a different switch (.10 and .11) and the neighbor\'s switch? Why?']
            },
            {
                id: 'ex4', title: 'Exercise 4: Routing without default gateway and no IP routing',
                intro: 'Add routers. Student 2 configures the router. Install the FRR packages (`opkg update && opkg install frr frr-ripd frr-ospfd frr-zebra frr-watchfrr frr-vtysh`) and stop the firewall.',
                steps: [
                    'Remove LAN2 from the bridge device (Network > Interfaces > Devices > br-lan), create a new interface named `lan2` with a static address on LAN2.',
                    'Router n: br-lan (LAN1) `10.1.n.3/24`, lan2 `10.1.(n+1).2/24`. All masks 255.255.255.0 and no default gateway. Save & apply.',
                    'Connect like Figure 2: LAN1 of router n to switch n, LAN2 of router n to switch n+1.'
                ],
                questions: [
                    'Who can you reach, and why? (partner, your switch, router LAN1, router LAN2, the neighbor\'s router interface, neighbor\'s switch and router)',
                    'Check Wireshark: which packets are sent and which are not, and why?',
                    'Why don\'t you have full connectivity?'
                ]
            },
            {
                id: 'ex5', title: 'Exercise 5: Routing with default gateway and no IP routing',
                intro: 'Configure the default gateways of the hosts. The routers stay unchanged.',
                steps: ['The `.10` host gets the router on its left side (`10.1.x.2`) as gateway, the `.11` host the router on its right (`10.1.x.3`).', 'Ping the neighbours, and open Wireshark and ping the far side of the router you can reach.'],
                questions: ['Who can you reach (partner, switch, both router interfaces, closest neighbor and its switch, farther neighbor)?', 'What do you learn from Wireshark?', 'Why don\'t you have full connectivity?']
            },
            {
                id: 'ex6', title: 'Exercise 6: Routing with default gateway and IP routing',
                intro: 'Keep the topology and the host gateways. Add static routes on the routers so packets can reach the distant subnets.',
                steps: [
                    'On each router add two static routes (Network > Routing > Static IPv4 Routes): the two networks it is not connected to, each via the neighbouring router on a directly connected network.',
                    'Check with `ip route`. IP forwarding must be on (default).',
                    'Ping all hosts, switches and routers. In Wireshark, compare the packet on both sides of a router.'
                ],
                questions: [
                    'How did you add the static route, on which interface, what is the target and the gateway?',
                    'Which command shows the routing table and what do you see?',
                    'What is a disadvantage of static routes? What happens when a link or router fails?',
                    'Which destination MAC does your host use for a remote ping, and why?',
                    'Which IP fields stay the same on both sides of the router and which may change?'
                ]
            },
            {
                id: 'ex7', title: 'Exercise 7: Routing with default gateway, IP routing, and routing protocol',
                intro: 'Replace the static routes by dynamic routing with FRR: first RIP, then OSPF. Remove the static routes first (Network > Routing).',
                steps: [
                    'RIP: `vi /etc/frr/daemons` set `ripd=yes`, then `/etc/init.d/frr enable` and `/etc/init.d/frr restart`. In `vtysh`: `conf t`, `router rip`, `version 2`, `network 10.1.x.0/24`, `network 10.1.(x+1).0/24`, `no passive-interface br-lan`, `no passive-interface lan2`, `end`, `write memory`.',
                    'OSPF: set `ripd=no` and `ospfd=yes`, restart FRR. In `vtysh`: `router ospf`, `ospf router-id 10.1.x.3`, `network 10.1.x.0/24 area 0`, `network 10.1.(x+1).0/24 area 0`, `end`, `write memory`.',
                    'For both: ping everything, `traceroute`, unplug and replug a link and measure how long the network needs, capture the update packets.'
                ],
                questions: [
                    'Which commands debug the setup and show the routing table? What metric does a network two hops away have?',
                    'Until where do you have connectivity? Which route is taken to the closest neighbours and to the neighbours of your neighbours? Are they always the best?',
                    'What happens when you disconnect and reconnect a link, and how long does it take (bad news and good news)?',
                    'Which destination IP do RIP updates use and why is it significant?',
                    'OSPF: which states do you see in `show ip ospf neighbor` and what does Full mean? Which LSA types are in `show ip ospf database`?',
                    'How does OSPF convergence compare to RIP, how does OSPF choose the best path, and what is the fundamental difference in how RIP and OSPF share information?'
                ]
            }
        ]
    },
    {
        n: 3,
        title: 'Spanning tree',
        short: 'Spanning Tree Protocol',
        icon: 'tree',
        summary: 'Build redundant Layer 2 networks, see what a loop does, and let the Spanning Tree Protocol build a loop-free tree. Find the root, read the port roles and measure how the network recovers from failures.',
        goals: [
            'Build and verify a redundant Layer 2 network.',
            'Explain the effects of Ethernet loops and broadcast storms.',
            'Configure and validate the Spanning Tree Protocol (STP).',
            'Identify the root bridge and the roles of STP ports.',
            'Influence spanning-tree operation using bridge priority and path cost.',
            'Analyze STP behavior and convergence during topology changes and failures.'
        ],
        reading: [
            'NetworkAcademy.io: Why do we need Spanning-Tree?, The Spanning-Tree Algorithm, Spanning-Tree Port Roles, STP Port States and Timers, STP Topology Changes.',
            'Types of Spanning Tree Protocol, and the Spanning Tree Protocol video (first 8.5 minutes).'
        ],
        devices: [
            ['Access switch x', '`10.1.x.1`: p1 and p2 hosts, p3 red link to the other access switch, p4 blue link to the distribution switch.'],
            ['Core switch x', '`10.1.x.5` (Exercise 3). Distribution switch of group 1: `10.1.1.4` in Figure 1, `10.1.1.5` in Figure 2 (same device).'],
            ['Settings', 'All masks /16, firewall off, STP on every switch. The bridge is called `switch`: `brctl showstp switch`.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Spanning tree in an access network',
                intro: 'Build Figure 1: six switches, distribution switches on top, access switches below. Red cables between hosts and access switches and between access switches, blue cables from access to distribution. Leave one cable (the red link between the access switches) out until STP is on, then close the loop. Disconnect from the campus network first.',
                steps: [
                    'Enable STP on every switch: `uci set network.switch.stp=\'1\'; uci commit network; /etc/init.d/network restart` (or LuCI: Network > Interfaces > Devices > switch > Configure > Bridge settings > Enable STP). Stop the firewall.',
                    'Connect the last cable. Wait for the ports to leave listening and learning, then ping everything with `fping`.',
                    'Inspect with `brctl showstp switch`: bridge ID (priority.MAC), designated root, root port and per port the state. Capture a BPDU in Wireshark (filter `stp`): hello time and max age, root identifier, topology change flag.',
                    'Make the distribution switch the root: lower its priority to 4096 (`uci set network.switch.priority=\'4096\'`). Capture again and draw blocking and forwarding ports on the schematic.'
                ],
                questions: [
                    'Who can you reach? Check the STP state: can you identify the different states?',
                    'Who is the root, and why? Which command displays detailed STP info?',
                    'What is the bridge ID of your switch? Which part is the priority and which part is the MAC address? Why does the lowest bridge ID win?',
                    'Compare your bridge ID with the designated root. Is your switch the root?',
                    'Which ports are blocking and which are forwarding? Draw it on the schematic.',
                    'BPDU: hello interval and maximum age? Do they match the GUI? Which command shows the real values? Who is the root in the BPDUs? Is a topology change indicated?',
                    'How do you make the distribution switch the root? Which ports block now?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Spanning tree under link and switch failures',
                intro: 'The distribution switch is root. Measure the time until STP is stable (all ports forwarding or blocking, no listening or learning). The Monitor tab has a stopwatch that does this for you.',
                steps: [
                    '4.1: disconnect an active distribution link and start a stopwatch. Check `brctl showstp switch`. Repair the link and measure again.',
                    '4.2: repeat with an active link of an access switch (a blue link, and the red link between the access switches).',
                    '4.3: shut down an access switch.',
                    '4.4: remove the loop, disable STP on all switches, then put the loop back. Watch what happens to your pings.'
                ],
                questions: [
                    'How long does the STP reconfiguration take after a link goes down and after it is repaired? Who is root and which ports block each time?',
                    'What is different when you shut down an access switch?',
                    'What happens when you try to ping without spanning tree and with a loop?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Spanning tree in a core network',
                intro: 'Add the core switches (Figure 2) and connect the four core switches in a full mesh. Same settings: IP, /16, firewall off, STP on.',
                steps: [
                    'Check the STP state on all switches: who is root, which ports are forwarding, blocking, root and designated, and why? Draw it.',
                    'Make core switch 2 (`10.1.2.5`) the root with priority 4096 and core switch 4 (`10.1.4.5`) the secondary root with 8192; the rest stays at 32767.',
                    'Shut down the root, check who becomes root, and bring the old root back.',
                    'Extra: add the extra loops of Figure 3 and explain why bridges cannot handle too many loops.'
                ],
                questions: [
                    'Who is the root, which ports are forwarding, blocking, root or designated, and why? Which links block?',
                    'Does a shutdown of the root keep everything reachable? Does the secondary root take over? What happens when the original root returns?',
                    'Why can bridges not handle too many loops?'
                ]
            },
            {
                id: 'extra', title: 'Extra: Figure 3 with extra loops',
                intro: 'Figure 3 adds one extra link from every access switch to a core switch: 16 links, 9 loops.',
                steps: ['Connect the four extra cables with STP enabled everywhere.', 'Look at the Monitor tab: nine links should be blocked.'],
                questions: ['Why do you think the bridges cannot handle too many loops?']
            }
        ]
    },
    {
        n: 4,
        title: 'VLAN trunking and routing',
        short: 'VLANs and inter-VLAN routing',
        icon: 'layers',
        summary: 'Segment the network of Lab 3 with four VLANs, carry them over trunk links with 802.1Q tags, look at the tags with port mirroring, and let the VLANs talk to each other with a router on a stick.',
        goals: [
            'Configure and verify VLANs on OpenWrt switches.',
            'Explain how VLANs provide logical network separation.',
            'Configure and validate access ports and trunk ports.',
            'Explain and analyze IEEE 802.1Q VLAN tagging.',
            'Verify connectivity within and between VLANs and explain the observed behavior.',
            'Configure and verify inter-VLAN routing.'
        ],
        reading: [
            'Practical Networking: Virtual Local Area Networks (VLANs). Pay attention to the wording.',
            'Practical Networking: Routing Between VLANs & Layer 3 Switches (the Cisco commands are not needed).',
            'Cisco: Inter-Switch Link and IEEE 802.1Q Frame Format, only the 802.1Q part: structure, position in the stack, why VLAN numbers are limited.'
        ],
        devices: [
            ['Access switch N', '`10.1.N.1`. Ports 1 and 2 hosts, port 3 uplink to a core switch.'],
            ['Core switch N', '`10.1.N.5`, full mesh of four. After Exercise 3 the management addresses become `10.1.1.N` (access) and `10.1.1.(N+4)` (core), mask /24.'],
            ['Router', 'Asus, one trunk link to a core switch, sub-interfaces `lan2.1` to `lan2.4` with `10.1.n.254/24`.'],
            ['Packages', 'On every switch: `opkg update && opkg install ip-full ip-bridge tc-full`. Afterwards revert the new WAN interface to LAN and mark it untagged again in the VLAN settings.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: VLAN configuration - step 1, everything in VLAN 1',
                intro: 'Prepare the switches (firewall off, packages) and build Figure 1. One IP network per group (10.1.x.x, /16). Turn on STP on all switches before any physical connection.',
                steps: [
                    'Install `ip-full ip-bridge tc-full` on every switch.',
                    'Build Figure 1: cores 1.5 and 3.5 in the middle, 2.5 and 4.5 on top, in a full mesh; every access switch has its uplink on port 3 and hosts on ports 1 and 2.',
                    'Make sure all ports are in VLAN 1 (untagged). Only continue if you have full connectivity.'
                ],
                questions: [
                    'How will you check this in the GUI, and what about the CLI?',
                    'Explain why all ports should be configured as untagged. What does this imply, and what alternatives exist?'
                ]
            },
            {
                id: 'ex1b', title: 'Exercise 1: VLAN configuration - 3.1 Configuring VLANs',
                intro: 'Configure the VLANs of Figure 2. Only VLAN 1 has the switch management IP, so always plug your PC into a VLAN 1 port to manage the switches.',
                steps: [
                    'Access switch N: ports 1 to 5 in VLAN N, the other three ports each in one of the other VLANs (access 1: p6 VLAN 2, p7 VLAN 3, p8 VLAN 4; access 2: p6 VLAN 1, p7 VLAN 3, p8 VLAN 4; access 3: p6 VLAN 1, p7 VLAN 2, p8 VLAN 4; access 4: p6 VLAN 1, p7 VLAN 2, p8 VLAN 3).',
                    'Core switches: ports 1-2 VLAN 1, 3-4 VLAN 2, 5-6 VLAN 3, 7-8 VLAN 4.',
                    'LuCI: Network > Interfaces > Devices > switch > Configure > Bridge VLAN filtering. Mark the host ports and the VLAN ports `U*` (untagged and PVID).'
                ],
                questions: [
                    'How will you do this? Should the ports be tagged or untagged?',
                    'Can you still ping everyone on the network?',
                    'Connect one of your hosts to a different VLAN of the access switch. What is the consequence for reachability?',
                    'Connect the .11 hosts to VLAN 4, each on its own access switch. What is the consequence?',
                    'How does a switch make sure VLANs are perfectly separated?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: VLAN trunking',
                intro: 'Host ports stay access ports. The uplinks from the access switches to the core and the links between the core switches become trunks (Figure 3).',
                steps: [
                    'Trunk ports: tagged (T) member of VLAN 1, 2, 3 and 4. Do not change the other ports of the access switches.',
                    'Core switches: trunk only the ports indicated in the figure (core 1.5: ports 1, 2, 3, 5, 7; 2.5: 1, 2, 3; 3.5: 1, 5, 6, 7, 8; 4.5: 3, 7, 8). The remaining ports stay untagged in VLAN 1 so you can manage them.',
                    'Test connectivity: same VLAN on the same switch, same VLAN on different switches, and different VLANs.',
                    'Port mirroring (software SPAN with tc): `ip link set up dev lan2`, `tc qdisc del dev lan3 clsact 2>/dev/null`, `tc qdisc add dev lan3 clsact`, `tc filter add dev lan3 ingress matchall action mirred egress mirror dev lan2`, `tc filter add dev lan3 egress matchall action mirred egress mirror dev lan2`. Capture with Wireshark on the laptop at lan2. Remove with `tc qdisc del dev lan3 clsact`.'
                ],
                questions: [
                    'Find the IEEE 802.1Q tag format and paste a diagram of the header. Explain the fields.',
                    'Why do uplinks become trunks while the other ports stay as they are? What does tagged mean and what does untagged mean?',
                    'Which VLANs do you need to tag on the switch ports? What happens when you do not tag a certain VLAN?',
                    'Which hosts can communicate, and why? Why is there no connectivity between VLANs?',
                    'Which port do you mirror to see 802.1Q tags, and to which port? Why are tags not visible on access ports? What VLAN ID do you see and how does it relate to your configuration? What if you mirrored an access port?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Inter-VLAN routing',
                intro: 'Router on a stick: one trunk link to the router, one logical sub-interface per VLAN, each the default gateway of its VLAN. Every VLAN gets its own /24.',
                steps: [
                    '5.1: hosts get mask /24 and gateway `10.1.n.254` (VLAN n). Change the management address of every switch to the VLAN 1 subnet with /24: access N `10.1.1.N`, core N `10.1.1.(N+4)`. Do this from a VLAN 1 port.',
                    '5.2: pick a core switch and a free port, make it a tagged member of VLAN 1, 2, 3 and 4 without untagged/PVID, and cable it to a LAN port of the router. On the router remove `lan2` from br-lan, add 802.1Q devices `lan2.1` to `lan2.4` (Devices tab) and create interfaces `vlan1` to `vlan4` (static, device `lan2.n`, `10.1.n.254`, 255.255.255.0, no gateway, no DHCP).',
                    'Verify on the router: `cat /proc/net/vlan/config`, `ip addr`, `ip route`.',
                    '5.3: test with ping and `fping`. Set the default gateway of the switches (Network > Interfaces > LAN > Edit) to `10.1.1.254`. Use `traceroute` inside a VLAN and between VLANs.',
                    '5.4: mirror the router port with tc, clear the ARP cache (`sudo arp -d -a`), ping a host in another VLAN and filter `vlan.id == 2` in Wireshark.'
                ],
                questions: [
                    'If a single trunk link already carries all four VLANs, why do we still need a router?',
                    'Why did a /16 mask work in Exercises 1 and 2, and what goes wrong with /16 now? Why do the management IPs of the switches have to change?',
                    'What do you see in Wireshark when you ping a host in another VLAN without a router, and why does it fail?',
                    'Why do you remove lan2 from the bridge? Why do four sub-interfaces share one port and one MAC, yet act as four networks? What does /proc/net/vlan/config tell you? Which routes do you see, and why no static routes or routing protocol?',
                    'Who can you reach and why (gateways, same VLAN on another switch, other VLAN, switch management IP from VLAN 1 and from other VLANs)? Can you reach the switches from every VLAN after setting their gateway?',
                    'What happens if VLAN 3 is not tagged on the router port, or if a VLAN interface has a wrong IP or mask? How many hops does traceroute show?',
                    'In which VLAN is the ARP request for the gateway sent, and would a host in VLAN 4 receive it? How many times do you see each echo request on the link to the router? Complete the table (VLAN ID, MACs, IPs, TTL) of the frame entering and leaving the router.'
                ]
            }
        ]
    },
    {
        n: 5,
        title: 'Firewall',
        short: 'Firewall',
        icon: 'shield',
        summary: 'Turn on the firewall of the OpenWrt routers and control traffic with zones, policies and rules: block one host, block one service, compare a denylist with an allowlist, and enforce the security policy of a small company over four subnets.',
        goals: [
            'Explain how firewall zones and policies operate in OpenWrt.',
            'Distinguish between input and forwarded traffic.',
            'Configure and verify host-based and service-based firewall rules.',
            'Analyze how firewall rule matching affects network connectivity.',
            'Compare allowlist and denylist security models.',
            'Implement and validate firewall policies for a multi-subnet network.'
        ],
        reading: [
            'Cisco: What is a firewall? The OpenWrt firewall is a stateful packet filter on Layers 3 and 4 (IP addresses, protocols, ports, connection state).',
            'OpenWrt: Firewall configuration (/etc/config/firewall). Zones and their interfaces, INPUT, OUTPUT and FORWARD, ACCEPT, REJECT and DROP, default zone policies, intra-zone versus inter-zone forwarding, rules on addresses, protocols and ports. You do not need to memorize commands; skip the section "22.03 and later with fw4".',
            'DZone: allowlist versus denylist access control (used in Exercise 3).'
        ],
        devices: [
            ['Network', 'The ring of Lab 2: switch n `10.1.n.1`, router n LAN1 `10.1.n.3` (br-lan) and LAN2 `10.1.(n+1).2` (lan2), all /24. Restore full connectivity first (static routes or OSPF of Lab 2).'],
            ['Hosts', '`10.1.n.10` with gateway `10.1.n.2`, `10.1.n.11` with gateway `10.1.n.3`.'],
            ['Firewall', 'ON for this lab: `/etc/init.d/firewall enable` and `/etc/init.d/firewall start`. Add the interface lan2 to the zone lan. Configure in LuCI under Network > Firewall (Zones and Traffic Rules), then Save & Apply.'],
            ['Show', '`uci show firewall`, `fw4 print`, `nft list ruleset` (with a counter per rule). The terminal of a router card on the Monitor tab has these commands.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Initial connectivity and basic filtering',
                intro: 'Rebuild Figure 1 with the firewall on, put LAN2 into the lan zone, then write a first rule: the .10 host may no longer reach the router address it uses as default gateway (10.1.x.2), but the .11 host still may.',
                steps: [
                    'Build Figure 1 (the network of Lab 2) and restore full connectivity with the firewall enabled. Add lan2 to the covered networks of zone lan.',
                    'Answer the background questions: which policy applies to a ping to the router itself (10.1.1.10 > 10.1.1.2), and which to a ping through the router (10.1.1.10 > 10.1.3.10)?',
                    'Put the rule on the router that owns 10.1.x.2: subnet 1 on R4, subnet 2 on R1, subnet 3 on R2, subnet 4 on R3. Protocol Any, source zone lan, source address 10.1.x.10, destination zone Device (input), destination address 10.1.x.2, action reject.',
                    'From the .10 host, ping 10.1.x.2 and open http://10.1.x.2. Change the action to drop and repeat.',
                    'Keep the rule and test: .10 to another subnet, .10 to .11, .11 to 10.1.x.2.'
                ],
                questions: [
                    'What steps did you take to regain full connectivity? Were there any issues?',
                    'A ping to the router\'s own address (10.1.1.10 > 10.1.1.2): does it go through the router or to the router? Which rules apply? And a ping to another subnet (10.1.1.10 > 10.1.3.10)?',
                    'Where are all the firewall settings contained?',
                    'How should the rule be configured (protocol, source zone and address, destination zone and address, action)?',
                    'What happens and what message do you get? How does REJECT differ from DROP, and which would you use in the LAN and which on the WAN?',
                    'Can the .10 host reach other subnets and the .11 host? Can the .11 host still reach the router? Explain both packets from the firewall\'s point of view. Why is the rule easy to circumvent?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Service-based blocking',
                intro: 'Block one service instead of one host: the .11 host may no longer open SSH (TCP 22) to its own router on LAN1 (10.1.x.3). Ping, LuCI, routing and SSH from the .10 host keep working.',
                steps: [
                    'Rule Block_SSH_11: protocol TCP, source zone lan, source address 10.1.x.11, destination zone Device (input), destination address 10.1.x.3, destination port 22, action reject.',
                    'Test SSH from .11 to LAN1 and LAN2 of the router, ping from .11, SSH and LuCI from .10, and SSH to the neighbor\'s router.',
                    'Remove the destination port (do this from the .10 host and keep a LuCI session open there), see what .11 can still use, then set port 22 back.',
                    '4.2: add Allow_SSH_11 (same match, action accept) at the bottom, test, drag it above Block_SSH_11, and test again. Keep an SSH session open and move Block_SSH_11 back to the top. Delete Allow_SSH_11 afterwards.',
                    '4.3: look at the active ruleset and the counters on the router: `fw4 print`, `nft list ruleset | grep -i block_ssh`.',
                    '4.4: change the destination zone of Block_SSH_11 to Any zone (forward), then block SSH from .11 to the router on your right (10.1.(x+1).3).'
                ],
                questions: [
                    'How should the rule be configured? Why is it service-specific, and how does the firewall recognize "SSH"?',
                    'What does the SSH client report? What happens with SSH to LAN2, ping from .11, access from .10, and SSH to the neighbor\'s router?',
                    'Without a destination port: which services on LAN1 can .11 still use?',
                    'What does the rule order tell you about how the firewall evaluates rules? Why does an open session keep working while a new one is refused? What happens to a packet that matches no rule, and where is that defined?',
                    'Which commands show the active ruleset and whether a rule matches? How do you recognize Block_SSH_11, and what changes after a few attempts?',
                    'What changes when the destination zone becomes Any zone (forward), and why? What else must change to block SSH to the router on your right, and why does that only work because the traffic passes through your router?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Default zone policy versus specific rules',
                intro: 'Pairs per router: student A is 10.1.x.11, student B is 10.1.(x+1).10, and both use router x as gateway. Disable the previous rules, create a zone labo with lan and lan2, and compare a denylist (policy accept, a few reject rules) with an allowlist (policy reject, a few accept rules).',
                steps: [
                    'Create zone labo: input, output and intra zone forward accept, covered networks lan and lan2.',
                    'Student B: `mkdir firewall-test`, `cd firewall-test`, create index.html with "Hello from Student B", then `python -m http.server 8000`. Test http://localhost:8000 first, then student A opens http://STUDENT_B_IP:8000.',
                    'Denylist: rule Reject_A_to_B_HTTP: TCP, source zone labo, source A, destination zone labo, destination B, port 8000, reject. Refresh the page.',
                    'Allowlist: disable Reject_A_to_B_HTTP, set the intra zone forward of labo to reject (warn the other pairs first), test the page and a ping, then add Allow_A_to_B_HTTP (same match, accept).',
                    'Cleanup: delete zone labo, put lan and lan2 back into zone lan, remove both rules, and stop the web server with Ctrl+C.'
                ],
                questions: [
                    'Student A can open the page without any rule. What decides that it is allowed?',
                    'Which rule did you set? What happens on refresh? Why does it block the page but not all other traffic? Name two ways in which A could still reach the content.',
                    'Which traffic does the forward policy reject affect? Does the page open, does the ping work?',
                    'Which allow rule did you add? Why are the replies of B not blocked? Which rule would allow the ping?',
                    'Which model is safer when you forget a rule? Why is the allowlist more work? Which model would you use for a guest network, and when is a denylist reasonable?'
                ]
            },
            {
                id: 'ex4', title: 'Exercise 4: Company network security',
                intro: 'NetCorp: 10.1.1.0/24 IT, 10.1.2.0/24 Finance, 10.1.3.0/24 HR, 10.1.4.0/24 Guest. First decide which routers carry which rule, agree on rule names with the other pairs, configure, then test every policy from both hosts of each department.',
                steps: [
                    'IT: full access to all departments, SSH to the routers. Finance: no access to IT, no SSH to routers, access to HR. HR: no SSH to any device, no access to IT, access to Finance and Guest. Guest: no access to IT, Finance or HR, no SSH, only its own subnet.',
                    'Fill in the table: which routers must carry each rule, and why (which routers is each subnet attached to, which gateway does each host use)?',
                    'Configure the rules. An ACCEPT rule goes above the REJECT rule it makes an exception to.',
                    'Test with ping (access) and SSH (SSH policies) from the .10 and the .11 host of every department.'
                ],
                questions: [
                    'For Finance > IT, HR > IT, Guest > IT/Finance/HR and "nobody except IT may SSH to a router": which routers must carry the rule, and why?',
                    'List the rules you configured and explain your choice.',
                    'Do all tests give the expected result? If a test succeeds from one host but fails from the other host of the same department, explain why.'
                ]
            }
        ]
    },
    {
        n: 6,
        title: 'Client-to-site VPN with WireGuard',
        short: 'WireGuard VPN',
        icon: 'lock',
        live: false,              // no monitor or checker: guide, PDF, test and notes only
        summary: 'Capture an unencrypted HTTP download from both sides of a router, then build a split-tunnel WireGuard VPN from a client to the OpenWrt router and compare what an attacker before the VPN endpoint and an observer after it can still see.',
        goals: [
            'Configure and verify a client-to-site WireGuard VPN.',
            'Explain the role of public/private keys and Allowed IPs in WireGuard.',
            'Configure and test a split-tunnel VPN.',
            'Analyze VPN traffic and WireGuard handshakes using Wireshark.',
            'Explain encapsulation, encryption, and the use of inner and outer packet headers.',
            'Compare the visibility of network traffic with and without VPN protection.'
        ],
        reading: [
            'The test is about concepts, not commands, key formats or algorithm names: what a VPN protects, how a packet is encapsulated, and what an observer sees on each side of the VPN endpoint.',
            'Network Academy: VPN essentials. Which addresses are in the inner and in the outer packet of a remote access VPN, and what an observer on the internet sees.',
            'Video: how WireGuard works (about 7 minutes): keys, handshake, design choices.',
            'WireGuard: Conceptual Overview, up to and including "Built-in Roaming". Sending and receiving, AllowedIPs in both directions, how a peer learns the endpoint of the other peer.',
            'WireGuard: Protocol & Cryptography, main text only. Who sends which message, in which order, and when encrypted data may be sent.',
            'Pro Custodibus: WireGuard Endpoints and IP Addresses, section "Packet Flow" (skip the NAT steps).'
        ],
        devices: [
            ['Roles', 'Group of four. A = client (`10.1.1.10`, tunnel `10.99.0.2`), B = attacker before the router (`10.1.1.11`), C = HTTP photo server (`10.1.2.11`), D = observer after the router (`10.1.2.10`).'],
            ['Network', 'Switch 1 `10.1.1.1`, router LAN1 `10.1.1.2` (br-lan) and LAN2 `10.1.2.2` (lan2), switch 2 `10.1.2.1`, all /24. Hosts use the router address in their subnet as gateway.'],
            ['Mirroring', 'Port mirroring on both switches (see Lab 4) so B sees A <> router and D sees router <> C.'],
            ['WireGuard', '`opkg update` and `opkg install wireguard-tools luci-proto-wireguard` on the router, the WireGuard client on A. Tunnel network `10.99.0.0/24`, router `10.99.0.1`, listen port UDP `51820`. The router firewall may stay off.'],
            ['Show', '`wg show` on the router and on A. Wireshark filters: `tcp.port == 8000`, `http`, `udp.port == 51820`.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Observing unencrypted network traffic',
                intro: 'Before any VPN: C serves secret-photo.jpg over plain HTTP, A downloads it through the router, and B (before the router) and D (after the router) capture the transfer to see what an outsider can read.',
                steps: [
                    'Build Figure 1, configure all addresses and gateways, set up port mirroring on both switches and check full connectivity. Install WireGuard on the router and on A (not used yet). The router firewall may be disabled.',
                    'C: put an image named `secret-photo.jpg` in an empty folder and run `python3 -m http.server 8000` there. Check from the router that http://10.1.2.11:8000/ answers.',
                    'A pings C (10.1.2.11) through the router.',
                    'B and D start Wireshark first. Then A downloads http://10.1.2.11:8000/secret-photo.jpg (browser or `curl ... --output secret-photo.jpg`). Stop both captures.',
                    'Analyze: filter, TCP handshake, the HTTP GET and its headers, the JPEG data. Recover the image with File > Export Objects > HTTP.',
                    'Compare the captures of B and D: MAC addresses, IP addresses and TTL.'
                ],
                questions: [
                    'Can A reach C with a ping?',
                    'Can you see the TCP traffic? Which Wireshark filter did B use? Can you identify the TCP three-way handshake?',
                    'Which HTTP method is used and which object does A request? Can you find GET /secret-photo.jpg, read the HTTP headers and see the JPEG data?',
                    'Can B open the image, and should he be able to? Why could B reconstruct the file?',
                    'Between B and D: do the MAC addresses stay the same? The IP addresses? What happens to the TTL, and why?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Deploying a WireGuard tunnel',
                intro: 'Same physical topology, but A now sets up a WireGuard tunnel to the router. Tunnel network 10.99.0.0/24: router 10.99.0.1, A 10.99.0.2. A gets a second IP identity next to 10.1.1.10.',
                steps: [
                    'Generate a key pair on the router and on A (`wg genkey | tee private.key | wg pubkey > public.key`) and note both public keys.',
                    'Router: WireGuard interface with the server private key, listen port 51820, address 10.99.0.1/24. Peer: public key of A, allowed IPs 10.99.0.2/32.',
                    'A: [Interface] PrivateKey and Address = 10.99.0.2/24; [Peer] PublicKey of the server, Endpoint = 10.1.1.2:51820, AllowedIPs = 10.99.0.1/32, 10.1.2.0/24. No PersistentKeepalive (split tunnel).',
                    'Run `wg show` on both sides before any traffic. B and D start Wireshark, then A pings 10.99.0.1 and 10.1.2.11. Run `wg show` again.',
                    'Capture the handshake: stop all traffic, disable the tunnel on A, start Wireshark on B (filter `udp.port == 51820`) and D, re-enable the tunnel, send one ping to 10.1.2.11 and stop after a few seconds.'
                ],
                questions: [
                    'Why does A need a separate IP address for the tunnel?',
                    'Which commands generate the key pairs? Why does each peer need its own key pair? Why may the public key be shared but not the private key?',
                    'Why does the router associate 10.99.0.2/32 with the public key of A? What do Endpoint = 10.1.1.2:51820 and AllowedIPs = 10.99.0.1/32, 10.1.2.0/24 mean?',
                    'Which traffic of A goes through the tunnel and which does not? What would AllowedIPs = 0.0.0.0/0 mean? Why prefer split tunneling here?',
                    'What does wg show tell you? Is there a handshake before any traffic, and why? Do the pings work? What changed in wg show?',
                    'After re-enabling the tunnel, do you see WireGuard packets immediately? Which messages follow (type and direction) and what comes after the handshake?',
                    'Type 1 packet: outer source and destination IP, Layer 4 protocol. Can B or D see 10.1.2.11, the private key, or the public keys? Which fields does Wireshark decode?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Analyzing traffic through a VPN tunnel',
                intro: 'Repeat the download of Exercise 1 with the tunnel up, and compare what B sees between A and the VPN endpoint with what D sees after the router has decrypted the packets.',
                steps: [
                    'B and D start a new capture, A downloads http://10.1.2.11:8000/secret-photo.jpg again, stop both captures.',
                    'B: analyze with `udp.port == 51820`. D: analyze with `tcp.port == 8000` or `http`.',
                    'Find the packet that carries the HTTP request in both captures and fill in the comparison table (source and destination IP, L4 protocol, destination port, protocol visible, HTTP GET visible, JPEG recoverable).'
                ],
                questions: [
                    'B: can he find the HTTP conversation? Which protocol and which IP addresses does he see? Can he find the TCP port, the GET request, the photo?',
                    'D: the same questions. Why is everything visible again?',
                    'Which IP header routes the packet across the untrusted network, and which one from the endpoint to C? Can B tell that the final destination is 10.1.2.11?',
                    'Which source IP does D see, and why is it not 10.1.1.10?',
                    'Is the image protected along the whole path? What does the tunnel protect, and what stays visible outside it?',
                    'How could you also protect the traffic after the tunnel? Could D still reconstruct the image if the server used HTTPS?'
                ]
            }
        ]
    },
    {
        n: 7,
        title: 'Site-to-site VPN with IPsec',
        short: 'IPsec VPN',
        icon: 'network',
        live: false,              // no monitor or checker: guide, PDF, test and notes only
        summary: 'Connect two sites through a central router that does not know their networks, build an IKEv2/ESP tunnel between two OpenWrt gateways with strongSwan, analyze the negotiation and the ESP packets, and then open the firewall for exactly the traffic the VPN needs.',
        goals: [
            'Configure and verify a site-to-site IPsec VPN between two OpenWrt gateways.',
            'Explain the roles of IKEv2, ESP, and Security Associations in IPsec.',
            'Analyze IPsec tunnel establishment and encrypted traffic using packet captures.',
            'Explain how encapsulation protects traffic between remote sites.',
            'Configure firewall rules required for secure IPsec operation.',
            'Troubleshoot an IPsec tunnel by distinguishing IKE (control plane) problems from ESP and forwarding (data plane) problems.'
        ],
        reading: [
            'The test is about concepts: how two gateways set up a VPN with IKEv2, what the SAs are, what ESP in tunnel mode protects and what stays visible.',
            'Video: VPNs: Site-to-Site vs. Remote Access (NordLayer). The difference between site-to-site and client-to-site.',
            'NIST SP 800-77 Rev. 1, §2.4.1 up to Figure 2 (printed pp. 11-12): the two end hosts, the two gateways, and which part of the path the tunnel protects.',
            'NIST §3 up to and including §3.2.2 (printed pp. 20-24): what IKE_SA_INIT exchanges, how the session keys are derived, how IKE_AUTH authenticates and creates the first CHILD SA. Then §3.3.1 (certificates) and §3.3.4 (pre-shared keys).',
            'NIST printed p. 36 up to §4.2.2 (p. 46): ESP. Use Figure 7 to see what ESP protects in tunnel mode and what stays visible for routing.',
            'NIST §5.2 (printed pp. 52-53): how an outgoing packet triggers IKEv2, how the sending gateway protects it with ESP and how the receiving gateway recovers and forwards it.'
        ],
        devices: [
            ['Sites', 'Site A: router A LAN `10.1.1.1`, hosts `10.1.1.10` and `10.1.1.11`. Site B: router B LAN `10.1.2.1`, hosts `10.1.2.10` and `10.1.2.11`. All /24, hosts use their router as gateway.'],
            ['WAN', 'Router A WAN `10.1.14.211` (gateway `10.1.14.213`), central router `10.1.14.213` and `10.1.15.213`, router B WAN `10.1.15.214` (gateway `10.1.15.213`). The central router has no routes to the LANs and its firewall is off.'],
            ['Mirroring', 'Switches `10.1.14.212` and `10.1.15.215` are Layer 2 only and mirror the WAN link to a monitoring laptop with Wireshark (see Lab 4).'],
            ['strongSwan', '`opkg install strongswan-default strongswan-mod-gcm strongswan-mod-kdf kmod-crypto-gcm kmod-crypto-seqiv tcpdump ip-full` on both gateways. Config in `/etc/swanctl/conf.d/site-to-site.conf`, then `swanctl --load-all`.'],
            ['Crypto', 'IKEv2, PSK, `aes128gcm16-prfsha256-modp2048` for the IKE SA, ESP `aes128gcm16` in tunnel mode, CHILD SA `site-networks` for `10.1.1.0/24` <> `10.1.2.0/24`, `start_action = trap`.'],
            ['Show', '`swanctl --list-conns`, `swanctl --list-sas`, `logread -f -e charon`, `ip xfrm policy`, `tcpdump -ni wan \'udp port 500 or udp port 4500 or proto 50\'`. Wireshark filters: `udp.port == 500`, `isakmp`, `esp`.']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Building the routed network',
                intro: 'Before any IPsec: the two gateways must reach each other by plain IP routing through a central router that stands for the internet. That router only knows the two WAN networks, not the LANs behind the gateways.',
                steps: [
                    'Install the packages on both gateways while they still have internet on the WAN port.',
                    'Configure the WAN interfaces: router A `10.1.14.211/24`, central `10.1.14.213/24` and `10.1.15.213/24`, router B `10.1.15.214/24`. Gateways get a default route to the central router; the central router gets none.',
                    'Configure the LANs (`10.1.1.0/24` and `10.1.2.0/24`), the hosts and the two monitoring switches with port mirroring.',
                    'Disable the firewall on both gateways and on the central router, which also disables masquerading (NAT). Do not configure IPsec yet.',
                    'Test who can reach whom with ping: host to own router (LAN and WAN), to the central router and to the other site; router to router and router to the other site.'
                ],
                questions: [
                    'How many IP networks are between the two gateways? Are Site A and Site B in the same subnet? Why is a router needed between them?',
                    'Can a host at Site A ping a host at Site B without a VPN, with the routers as plain routers?',
                    'What would happen if masquerading stayed enabled?',
                    'Who can reach whom, and why: own router, WAN address of the own router, the other host, the central router, the other routers, a host at the other site?',
                    'Why should the central router not know the networks of the sites?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Deploying an IPsec tunnel',
                intro: 'strongSwan negotiates IKEv2 between the gateways (IKE endpoints 10.1.14.211 and 10.1.15.214) and the kernel protects the traffic between the traffic selectors 10.1.1.0/24 and 10.1.2.0/24 with ESP in tunnel mode.',
                steps: [
                    'Check that `/etc/swanctl/swanctl.conf` includes `conf.d/*.conf`, then create `/etc/swanctl/conf.d/site-to-site.conf` on router A and fill in the x values: version, local and remote addresses, PSK auth and ids, local and remote traffic selectors, and the secret.',
                    'Create the mirrored file on router B (local and remote swapped).',
                    '`/etc/init.d/swanctl enable`, `/etc/init.d/swanctl restart`, `swanctl --load-all`, `swanctl --list-conns` on both gateways.',
                    'Start `logread -f` on both gateways and Wireshark on the monitoring laptop, then ping from a Site A host to a Site B host. The first ping may time out.',
                    'Analyze the log and the capture: `udp.port == 500`, then `esp`.'
                ],
                questions: [
                    'What is the difference between the IKE endpoint addresses and the traffic selectors? Which addresses does the central router see for a packet 10.1.1.10 to 10.1.2.10?',
                    'Which SA protects the IKEv2 management traffic, and which one the traffic between the hosts?',
                    'Why must both sides have the same settings? Why is integrity needed next to encryption?',
                    'Why is Diffie-Hellman still needed when the gateways share a PSK, and what does it add compared to a static key?',
                    'What do local_addrs/remote_addrs, local_ts/remote_ts, version and mode = tunnel describe?',
                    'Is there already an active VPN after loading the configuration?',
                    'Which gateway initiates? Which log lines are the IKE_SA_INIT request and response, which proposal was selected, which line confirms the peer authentication, which integrity algorithm is used?',
                    'IKE in Wireshark: source and destination, number of packets, why an attacker sees it, which messages are cleartext and which encrypted, can the DH values give the keys?',
                    'After the handshake: which protocol, still ICMP on the WAN link, which IP addresses stay visible?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Configure the firewall',
                intro: 'Turn the firewall back on and allow exactly what the VPN needs: IKEv2 and ESP from the other gateway on INPUT, and only the traffic between the two protected networks on FORWARD. Masquerading stays off.',
                steps: [
                    'Check the tunnel works, terminate it (`swanctl --terminate --ike site-to-site`), enable and start the firewall on both gateways.',
                    'Disable masquerading on the wan zone, remove the lan to wan forwarding and disable old rules like Allow-ISAKMP and Allow-IPSec-ESP.',
                    'Try `swanctl --initiate --child site-networks` while the responder runs `tcpdump -ni wan \'udp port 500 or udp port 4500 or proto 50\'`.',
                    'Add an input rule: from wan, source the remote gateway, UDP 500, ACCEPT. Try again and check `swanctl --list-sas`.',
                    'Add an input rule: from wan, source the remote gateway, protocol ESP, ACCEPT.',
                    'Add two forward rules per gateway, one per direction, only between 10.1.1.0/24 and 10.1.2.0/24 (protocol all). Site B mirrors Site A.',
                    'Restart the firewall, tear down the tunnel, capture and ping again. Show the relevant nft chains on Site B with their counters.'
                ],
                questions: [
                    'INPUT or FORWARD for IKEv2, and why? How is ESP identified without ports? Is UDP 500 alone enough? Does the central router need rules for the LAN traffic?',
                    'With the firewall on and no rules: does the IKE packet reach the WAN interface, is the IKE SA established, where does the firewall intervene?',
                    'With only IKE allowed: is the IKE SA established, can a CHILD SA be negotiated, what is the difference between allowing IKE and allowing the user traffic?',
                    'Why has the ESP rule no destination port?',
                    'How many forward rules does each gateway need? Why both an ESP INPUT and a FORWARD rule? Why no arbitrary WAN to LAN forwarding? Why does the central router still need no routes?',
                    'Which nft chain holds the IKE and ESP rules, which the WAN to LAN rule, and what do the counters show?'
                ]
            },
            {
                id: 'bonus', title: 'Bonus: Verify the IPsec tunnel using the photo server',
                intro: 'Repeat the photo download of Lab 6 through the IPsec tunnel and compare the WAN capture with what you saw with WireGuard.',
                steps: [
                    'Run the photo server of Lab 6 (`python3 -m http.server 8000` with secret-photo.jpg) on a Site B host.',
                    'Start Wireshark on the WAN monitoring laptop and make sure no tunnel is active (`swanctl --list-sas`, `swanctl --terminate --ike site-to-site`).',
                    'From a Site A host: `curl http://10.1.2.10:8000/secret-photo.jpg --output secret-photo.jpg`. The download triggers IKEv2.'
                ],
                questions: [
                    'Do you see HTTP packets on the WAN link? Can you find GET /secret-photo.jpg? Why (not)?',
                    'Can the image be reconstructed from the WAN capture?',
                    'Which differences between WireGuard and IPsec are visible during tunnel setup and packet transport?'
                ]
            }
        ]
    },
    {
        n: 8,
        title: 'Network security validation and testing',
        short: 'Security testing',
        icon: 'shield',
        live: false,              // no monitor or checker: guide, PDF, test and notes only
        summary: 'Build a LAN/DMZ/WAN network on one OpenWrt router, secure it so only the web server is reachable from outside, prove it with Nmap scans, then act as an attacker against another group: reconnaissance, scanning, exploitation and a controlled denial-of-service. A VPN bonus lets a remote admin reach the LAN without exposing it.',
        goals: [
            'Design and secure a network using LAN, DMZ, and WAN segments.',
            'Configure firewall policies to protect internal systems while exposing public services.',
            'Validate network security using Nmap and connectivity testing.',
            'Identify exposed hosts, services, and potential security weaknesses.',
            'Perform basic penetration-testing and security-assessment activities in a controlled environment.',
            'Explain the impact of denial-of-service attacks and possible mitigation techniques.'
        ],
        reading: [
            'The test is about concepts: why a DMZ isolates public services, how Nmap reports port state, the penetration-testing phases, and the families of (D)DoS attacks and their mitigations.',
            'Fortinet, "What is a DMZ network?": a separate segment that hosts the services reachable from outside, isolated from the trusted LAN.',
            'GeeksforGeeks, "Penetration Testing Execution Standard (PTES)": the phases from reconnaissance to reporting.',
            'Nmap docs: Port Scanning Basics, Host Discovery, Port Specification and Scan Order, Service and Version Detection. Know open vs. closed vs. filtered and what -Pn does.',
            'Cloudflare, "What is a DDoS attack?": volumetric, protocol/state-exhaustion and application-layer attacks, and how they are mitigated.'
        ],
        devices: [
            ['Segments', 'One OpenWrt router with three zones. LAN `10.n.1.0/24` (hosts A `10.n.1.10` and B `10.n.1.11`, gateway `10.n.1.1`). DMZ `10.n.2.0/24` (web server `10.n.2.100`, host C `10.n.2.101`, gateway `10.n.2.1`). n = your group number.'],
            ['WAN', 'Shared untrusted `10.99.1.0/24`. Router WAN `10.99.1.2n`, WAN switch `10.99.1.1n`, host D `10.99.1.10n` (group 3: `10.99.1.23`, `10.99.1.13`, `10.99.1.103`). Unique per group on the shared segment.'],
            ['Policy', 'Web server reachable from anywhere on TCP `80` only. Host C only from the LAN. The LAN never reachable from outside. A compromised DMZ must not reach the LAN (no dmz->lan forwarding).'],
            ['Web server', 'Ubuntu desktop in the DMZ; install the `.zip` from Blackboard, it serves on TCP `80`.'],
            ['Attacker', 'Host D on the WAN runs Nmap (`apt install nmap`) and, with the lab assistant, MHDDoS for a controlled DoS. Wireshark captures a sample of the flood.'],
            ['Scans', 'From host D: `nmap -Pn -p- 10.99.1.2n` (router), `nmap -Pn -p- -sV 10.n.2.100` (web server), `nmap -Pn --top-ports 1000 10.n.2.0/24` (DMZ), `nmap -Pn --top-ports 1000 10.n.1.0/24` (LAN).']
        ],
        exercises: [
            {
                id: 'ex1', title: 'Exercise 1: Protect your network',
                intro: 'Build a LAN, a DMZ and a WAN on one OpenWrt router. The web server in the DMZ must be public; the internal LAN must stay hidden; a compromised DMZ must not be able to pivot into the LAN.',
                steps: [
                    'Build the topology with the firewall disabled and install Nmap on host D while addressing the network.',
                    'Address the router (LAN `10.n.1.1`, DMZ `10.n.2.1`, WAN `10.99.1.2n`), the hosts, host C and the web server; the DMZ is an extra interface on its own port.',
                    'Install the web server `.zip` on the Ubuntu desktop (serves on TCP 80) and test it from the LAN.',
                    'With the firewall still off, verify full connectivity between every pair of hosts, including host D reaching A and B (that is exactly the danger).',
                    'Secure the network with default-deny zones: lan trusted, dmz semi-trusted, wan untrusted. Allow lan->wan, lan->dmz, dmz->wan, and only TCP 80 from wan to the web server. No wan->lan, no dmz->lan, no router admin on the WAN input.'
                ],
                questions: [
                    'Why is it dangerous that host D can already reach hosts A and B before the firewall is configured?',
                    'Which zone should each interface belong to?',
                    'Which traffic needs to be forwarded between zones, and in which direction?',
                    'Should a compromised web server be able to reach the internal LAN? What does that mean for your rules?',
                    'Is it safer to start from "allow everything, then block", or "block everything, then allow what is needed"?'
                ]
            },
            {
                id: 'ex2', title: 'Exercise 2: Verify your network',
                intro: 'A ping only tests ICMP. Prove the policy with Nmap from host D: the router shows no open ports, the web server shows only TCP 80, host C and the whole LAN show nothing. -Pn scans even hosts that do not answer the discovery probe.',
                steps: [
                    'From host D, run the four scans and keep the output: router WAN (all TCP ports), web server (all ports + -sV), the DMZ range and the LAN range (top 1000 ports).',
                    'Confirm: scan 1 no open ports, scan 2 only TCP 80 as HTTP, scan 3 only 80 on 10.n.2.100 (host C hidden), scan 4 nothing in the LAN.',
                    'When instructed, connect your WAN switch to another group and add routes on host D to their networks via their router WAN (10.99.1.2m).',
                    'Scan the other group (router WAN, web server, LAN): only their web server should show TCP 80. Fix any reachable LAN.'
                ],
                questions: [
                    'What are your findings when scanning a neighboring group?',
                    'If the company later adds a second public service (a mail server) in the DMZ, what is the minimum change required to expose it safely?',
                    'Which single misconfiguration, of everything you configured today, would have the worst security impact if made by mistake?'
                ]
            },
            {
                id: 'ex3', title: 'Exercise 3: Penetration Testing',
                intro: 'Act as an attacker against another group, following the PTES phases: reconnaissance, scanning, vulnerability analysis, exploitation, reporting. Everything stays inside the assigned lab networks.',
                steps: [
                    'Predict which services should be visible and which hosts should stay hidden, then inspect the target router WAN address with Nmap.',
                    'Record the port state (open, closed, filtered) and the evidence Nmap gives; choose further ports deliberately rather than scanning everything.',
                    'Try to access the other groups\' web servers over HTTP; check whether you can reach their hosts or the router admin interface.',
                    'With the lab assistant, set up a controlled DoS with MHDDoS and capture a sample of the traffic in Wireshark.'
                ],
                questions: [
                    'Which hosts in Figure 1 should remain hidden, and which service should be visible on a correctly secured router?',
                    'What is the difference between open, closed and filtered? Does an open port prove that the service is vulnerable?',
                    'Can you access the web servers of other groups? Can you reach the hosts? Can you reach the OpenWrt router admin interface?',
                    'Can you take down the web server? Can you take down the router?',
                    'How does one of these attacks work (explain with the Wireshark capture), and how would a device defend itself?',
                    'What types of (D)DoS attacks can you execute?'
                ]
            },
            {
                id: 'bonus', title: 'Bonus: Secure remote administration with a VPN',
                intro: 'Reuse WireGuard (Lab 6) or IPsec (Lab 7) to build a client-to-site VPN from host D to the router, terminating on the router, so an admin can reach the LAN without ever exposing it directly to the WAN.',
                steps: [
                    'Build the tunnel from host D to the router. WireGuard: on host D set the router peer AllowedIPs = 10.n.1.0/24; on the router set host D\'s peer AllowedIPs = host D\'s tunnel IP/32. IPsec: traffic selectors local = 10.n.1.0/24 on the router, remote = host D\'s virtual IP/32, mirrored.',
                    'Verify host D reaches host A over the VPN, while a second, un-tunneled WAN host still cannot reach host A directly.'
                ],
                questions: [
                    'Why does this not contradict the Exercise 1 policy that the LAN must never be reachable from the WAN?',
                    'Which firewall zone should the VPN virtual interface (wg0, or the IPsec-protected traffic) belong to once the tunnel is up, and why?'
                ]
            }
        ]
    }
];

const labByNumber = n => LABS.find(l => l.n === Number(n));
