export default {
  goal: 'Build a network with several sites that survives a broken link, is protected at its edge, and offers Wi-Fi and encrypted tunnels.',
  modules: [
    {
      key: 'spanning-tree',
      title: 'Second links without loops',
      why: 'One wrong patch cable can stop a whole building within seconds, and spanning tree is the protection against it.',
      hours: 8,
      after: ['vlans'],
      objectives: ['Explain why a loop on layer 2 grows without end', 'Predict the root bridge and the blocked link', 'Protect ports for end devices', 'Decide when to bundle links'],
      topics: ['Broadcast storm', 'Root bridge', 'Port roles', 'BPDU guard', 'Link aggregation'],
      terms: {
        'Broadcast storm': 'Copies of the same frames circle in a loop until the network is full.',
        'Spanning tree': 'A protocol with which switches block spare links so that no loop remains, short STP. RSTP is the faster version.',
        'BPDU': 'The message that switches exchange for spanning tree.',
        'Root bridge': 'The switch from which the tree is calculated.',
        'Bridge ID': 'A priority followed by the MAC address of the switch; the lowest one becomes root.',
        'Link aggregation': 'Several cables that work as one link, usually agreed with the protocol LACP.',
      },
      lesson: [
        ['Why a loop explodes', [
          'You connect switches with a second cable, so that one may fail. Now a broadcast can travel in a circle. An IP packet dies when its TTL reaches zero. An Ethernet frame has no such counter, so it never stops. Every switch also floods it out of all other ports.',
          'The program starts with one broadcast at switch A. Four switches are all connected with each other. After five steps there are 48 copies, and the number doubles with each step. In a real switch a step takes microseconds. The links fill up, the processors of all PCs are busy, and even the management of the switch no longer answers.',
        ], { lang: 'python', code: `
switches = "ABCD"
copies = [("A", neighbour) for neighbour in "BCD"]   # (sent by, arrives at)
for step in range(1, 6):
    print(f"step {step}: {len(copies):2} copies on the way")
    copies = [(here, following) for before, here in copies
              for following in switches if following not in (here, before)]
` }],
        ['Who becomes the root', [
          'Spanning tree keeps the spare cable but blocks it. First the switches elect a root. The lowest bridge ID wins: first the priority counts, then the MAC address. The usual priority is 32768 everywhere, so the MAC address decides.',
          'Low addresses often belong to old devices. In the output, the forgotten switch in the lab becomes root, and the traffic of the whole building bends towards it. So choose the root yourself. Give the strongest switch in the centre the priority 4096 and a second one 8192. Priorities go in steps of 4096.',
        ], { lang: 'python', code: `
switches = {"core": [32768, "00:5a:10:00:00:01"],
            "floor 1": [32768, "00:1c:20:00:00:07"],
            "old lab": [32768, "00:04:9a:00:00:33"]}
def root():
    return min(switches, key=lambda name: switches[name])
print("default values: root is", root())
switches["core"][0] = 4096
print("after planning: root is", root())
` }],
        ['Which link is blocked', [
          'Each other switch now finds its cheapest way to the root. Fast links have low costs. The port on this way is the root port. Take three switches. Floor 1 and floor 2 both have a link of 10 Gbit/s to the core and one of 1 Gbit/s between them. Both reach the root directly, so the link between the floors is spare. One of its two ends blocks.',
          'If floor 2 loses its link to the core, the blocked port opens. The old version needs 30 to 50 seconds for this. The rapid version, RSTP, usually needs less than a second or a few seconds. Check which one your switches run.',
        ]],
        ['Ports for people', [
          'A PC cannot create a loop, but its port still waits before it forwards. Mark such ports as edge ports, and they work at once. Without this, a PC may ask for an address too early and receive none.',
          'But users do connect small switches, sometimes with both ends of a cable. BPDU guard protects you: if an edge port hears a message from another switch, it is shut down. The sample uses the common command style. "portfast" is the Cisco word for an edge port.',
        ], { lang: 'text', code: `
spanning-tree mode rapid-pvst
spanning-tree vlan 10,20,30 priority 4096
!
interface range GigabitEthernet1/0/1 - 44
 description Desks
 spanning-tree portfast
 spanning-tree bpduguard enable
` }],
        ['Use both cables', [
          'A blocked link costs money and carries nothing. Link aggregation joins two or more cables between the same two switches into one logical link. Spanning tree sees a single link and blocks nothing. If one cable fails, the others go on.',
          'Do not expect double speed for one transfer. The switch calculates from the addresses and ports which cable a connection uses, so that its frames stay in order. With two links of 1 Gbit/s, a single backup still gets at most 1 Gbit/s. Many different connections share both. Use LACP on both sides, because it detects a cable that is plugged into the wrong switch.',
        ]],
      ],
      example: 'In a school, all PCs lose the network after the holidays. A cleaner had found a loose cable end and plugged it into the next free socket, and both ends led to the same switch without protection.',
      resources: {
        'cnp3': 'Read the part on the spanning tree protocol and calculate the example there by hand.',
        'mininet': 'Build three switches in a triangle and compare the behaviour with and without spanning tree.',
      },
      exercises: [
        ['Change the storm program to a triangle and to five fully connected switches. Compare the numbers after five steps.', 'The triangle stays at 2 copies for ever. Five switches give 324 copies in step 5.', 'With n switches in a full mesh, each copy creates n - 2 new ones.'],
        ['Draw four switches in a square with equal links. Choose the bridge IDs and mark the root, all root ports and the blocked port.', 'Exactly one link is blocked, and it lies opposite to the root.'],
        ['Build a triangle in a virtual lab with spanning tree switched on. Cut the active link during a ping with 5 packets per second.', 'You can say how many packets were lost and calculate the interruption from it.', 'Lost packets x 0.2 s gives the time.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['Mininet or Linux bridges'],
      skills: ['Spanning tree', 'Link aggregation', 'Layer 2 protection'],
      quiz: [
        { q: 'Five switches are all connected with each other and have no spanning tree. One broadcast leaves the first switch in 4 copies. How many copies exist in step 3?', n: 36, calc: '4 * 3 * 3', unit: 'copies', why: 'Every copy is flooded to the 3 other switches: 4, then 12, then 36.' },
        { q: 'Three switches have the IDs 8192/00:20, 4096/00:90 and 8192/00:10 (priority/MAC address, shortened). Which one is root?', a: ['4096/00:90, because the priority counts before the MAC address', '8192/00:10, because it has the lowest MAC address', '8192/00:20'], why: 'The lowest priority wins. The MAC address decides only between equal priorities.' },
        { q: 'An edge port with BPDU guard has shut down. What has most likely happened?', a: ['Somebody connected a switch to the port', 'The PC on this port sent too many broadcasts in one second', 'The cable is broken, so the port no longer sees a link'], why: 'BPDUs come from switches. A PC does not send them, and a broken cable does not trigger the guard.' },
        { q: 'Two switches are joined by a bundle of 4 links with 1 Gbit/s each. One server copies one file to another through a single connection. What speed is possible at most?', n: 1, tol: 0.01, unit: 'Gbit/s', calc: '1.0', why: 'One connection always uses the same member link. Only several connections together can use 4 Gbit/s.' },
        { q: 'Why should you set the priority of the core switch by hand?', a: ['Otherwise the switch with the lowest MAC address becomes root, often an old one', 'Otherwise no switch becomes root and all links are blocked', 'Otherwise the core switch cannot forward frames between VLANs'], why: 'An election always has a winner. Without planning, it is an accident of the hardware address.' },
      ],
      projects: ['three-site-lab'],
      completion: ['You can predict the blocked link in a drawing with four switches', 'You scored at least 70% in the assessment'],
      bridge: 'Inside a building, spare links now work, and between buildings routers have to find new ways by themselves.',
      replaces: ['networking-m4'],
    },
    {
      key: 'ospf',
      title: 'Routes that repair themselves with OSPF',
      why: 'With static routes a cut cable means a phone call at night, while a routing protocol finds the other way within seconds.',
      hours: 11,
      after: ['static-routes', 'spanning-tree'],
      objectives: ['Explain what routers exchange in a link-state protocol', 'Choose costs so that traffic uses the right line', 'Configure OSPF with FRRouting', 'Find the reason why two neighbours do not connect'],
      topics: ['Link-state database', 'Cost', 'Neighbour states', 'FRRouting configuration', 'Areas and summaries', 'Failure detection'],
      terms: {
        'OSPF': 'A routing protocol in which every router knows the map of the network and calculates the cheapest ways.',
        'Link state': 'The information of a router about its own links and their costs.',
        'Cost': 'The price of a link in OSPF; the sum along the way decides.',
        'Neighbour': 'A router on the same link with which routing information is exchanged.',
        'Convergence': 'The time until all routers agree again after a change.',
        'Area': 'A part of an OSPF network with its own detailed map; area 0 connects all others.',
        'Router ID': 'A number in the form of an IPv4 address that names a router uniquely.',
      },
      lesson: [
        ['Every router draws the same map', [
          'An OSPF router describes its own links: who is on the other side and what the link costs. It sends this description to its neighbours, and they pass it on unchanged. Soon all routers have the same collection. From it each one calculates the cheapest way to every network, with itself as the starting point.',
          'The program uses the same algorithm, the one of Dijkstra. From HQ to South the way over North costs 10 + 10 = 20, and the direct line costs 100. Then the link between North and South breaks. The routers near it report the change, all recalculate, and the direct line takes over.',
        ], { lang: 'python', code: `
import networkx as nx
net = nx.Graph()
net.add_weighted_edges_from([("HQ", "North", 10), ("North", "South", 10), ("HQ", "South", 100)])
def show(event):
    way = nx.dijkstra_path(net, "HQ", "South")
    print(f"{event}: {' > '.join(way)}, cost {nx.path_weight(net, way, 'weight')}")
show("all links up")
net.remove_edge("North", "South")
show("link broken ")
` }],
        ['Costs come from the speed', [
          'If you set nothing, a router divides a reference speed by the speed of the link. The old reference is 100 Mbit/s, and the result is never below 1. So links with 100 Mbit/s, 1 Gbit/s and 10 Gbit/s all cost 1. OSPF then takes a slow way just because it has fewer routers.',
          'Set the reference to 100,000 Mbit/s on every router. The second line shows useful differences: 1000, 100 and 10. If only one router has the new value, the way there and the way back may differ. You may also set a cost by hand, for example to keep a radio link as a reserve.',
        ], { lang: 'python', code: `
speeds = (100, 1_000, 10_000)          # Mbit/s
for reference in (100, 100_000):
    costs = [max(1, reference // speed) for speed in speeds]
    print(f"reference {reference:7,} Mbit/s: costs {costs}")
` }],
        ['A configuration for FRRouting', [
          'FRRouting is free software that runs real routing protocols on Linux. The sample shows one router. eth1 leads to another router. eth2 leads to the PCs. It is "passive": the network is announced, but no OSPF messages are sent there. Otherwise anybody with a laptop could join your routing.',
          'Set the router ID by hand and never use it twice. Afterwards, "show ip ospf neighbor" must show the state Full on a line between two routers, and "show ip route ospf" lists what was learned.',
        ], { lang: 'text', code: `
interface eth1
 ip address 10.255.12.0/31
 ip ospf area 0
 ip ospf network point-to-point
interface eth2
 ip address 10.3.20.1/24
 ip ospf area 0
 ip ospf passive
router ospf
 ospf router-id 10.255.0.1
 auto-cost reference-bandwidth 100000
` }],
        ['When neighbours do not become friends', [
          'Routers greet each other with Hello messages, by default every 10 seconds on normal links. After 40 seconds of silence a neighbour counts as dead. Both sides must agree on the area, the two timers and the password. On a shared Ethernet the mask must match too.',
          'Read the state. No neighbour at all: check the cable, the area, the timers, a passive interface, or a filter that blocks IP protocol 89. Stuck in ExStart or Exchange: compare the MTU of both sides, the largest packet that they allow. Small greetings pass, and the large description of the map does not.',
        ]],
        ['Large networks and fast reactions', [
          'With hundreds of routers, every small change disturbs everybody. So you divide the network into areas. All areas touch area 0, and the router at the border announces a summary such as 10.8.0.0/16. A flapping link in branch 8 then stays inside branch 8. Below about fifty routers, one area is usually simpler.',
          'How fast is the repair? If the cable is cut directly at the router, it notices this at once. If a provider device stands in between, 40 seconds may pass. BFD, a small helper protocol, tests the line several times per second and shortens this to about one second.',
        ]],
      ],
      example: 'A university has two fibre rings between its buildings. A digger cuts one of them at noon, and the network team learns it from the monitoring and not from the users.',
      resources: {
        'frr': 'Read the OSPF part of the user guide, and look up each command from the sample before you use it.',
        'cnp3': 'Read about link-state routing and follow the example of the shortest path on paper.',
        'containerlab': 'Follow the getting-started part and connect two FRRouting containers.',
      },
      exercises: [
        ['Draw a network with five routers and seven links with costs. Calculate the ways from one router by hand, then with networkx.', 'Your costs to all four other routers agree with the program.'],
        ['Run OSPF between two FRRouting routers in containers or namespaces. Then set the Hello timer on one side to 5 seconds.', 'The neighbour disappears after the change, and you can explain why.', 'Watch with "show ip ospf neighbor" for one minute.'],
        ['Extend the first program: remove each link once and print which routers can no longer be reached.', 'Your drawing has no link whose loss isolates a router, or you name these links.'],
      ],
      tools: ['python', 'docker-desktop', 'virtualbox'],
      otherTools: ['FRRouting', 'Containerlab'],
      skills: ['OSPF', 'Route design', 'FRRouting'],
      quiz: [
        { q: 'The reference is 100,000 Mbit/s. A way crosses two links with 10 Gbit/s and one with 1 Gbit/s. What does it cost?', n: 120, calc: '2 * 100000 / 10000 + 100000 / 1000', why: '100,000 / 10,000 = 10 for each fast link, and 100,000 / 1,000 = 100 for the slower one. 10 + 10 + 100 = 120.' },
        { q: 'Two OSPF routers see each other, but the state stays at ExStart. What do you compare first?', a: ['The MTU on both interfaces', 'The router ID with the address of the interface', 'The number of networks that each of them announces'], why: 'The Hello messages are small and pass. The larger packets that follow fail when the MTU values differ.' },
        { q: 'Why is the interface to the PCs set to passive?', a: ['The network is still announced, but no outsider can become a neighbour there', 'The PCs would otherwise be flooded with all routes of the company and become slow', 'The interface is used only when the main line has failed'], why: 'Passive stops the Hello messages. Without them there is no neighbour and no chance to send false routes.' },
        { q: 'With the usual timers, a line fails behind a provider device, so the port stays up. After how many seconds at the latest does the router give up its neighbour?', n: 40, calc: '4 * 10', unit: 's', why: 'The dead time is four times the Hello time of 10 s. BFD would notice the fault much earlier.' },
        { q: 'All links from 100 Mbit/s to 10 Gbit/s have the cost 1. What is the effect?', a: ['OSPF counts only the routers on the way and may choose a slow line', 'OSPF uses the fastest line, because it measures the traffic continuously', 'OSPF refuses to start, because costs must be different'], why: 'With equal costs, the way with the fewest links wins. OSPF does not measure how busy a line is.' },
      ],
      projects: ['three-site-lab'],
      completion: ['Your OSPF lab finds a new way after you cut a link', 'You scored at least 70% in the assessment'],
      bridge: 'Your sites reach each other, and now the company needs a protected door to the internet.',
      replaces: ['networking-m4'],
    },
    {
      key: 'nat-and-firewall',
      title: 'NAT and firewalls at the edge',
      why: 'The edge decides who may enter and leave, and a rule in the wrong order can undo all the others.',
      hours: 9,
      after: ['tcp-and-udp', 'static-routes', 'ipv6'],
      objectives: ['Follow a connection through address translation', 'Explain what a stateful firewall remembers', 'Write a short rule set with a default of "deny"', 'Find rules that never take effect'],
      topics: ['Port translation', 'Connection table', 'Rule order', 'nftables', 'Published servers', 'Carrier-grade NAT'],
      terms: {
        'NAT': 'Translation of addresses while a packet passes a router.',
        'PAT': 'The form of NAT in which many devices share one public address and differ by the port.',
        'Stateful firewall': 'A firewall that remembers open connections and lets their answers pass.',
        'Default deny': 'Everything that no rule allows is dropped.',
        'Port forwarding': 'A rule that passes a port of the public address on to an inside server.',
        'DMZ': 'A separate network for servers that can be reached from outside.',
      },
      lesson: [
        ['Many devices, one public address', [
          'Private addresses are not routed on the internet. So the router at the edge replaces the source address with its own public one. To tell the answers apart, it also changes the source port and writes both into a table.',
          'In the program, two PCs use the same source port 50111 by accident. The router gives them 40001 and 40002. An answer to port 40002 goes to the second PC. A packet to 40999 has no entry, so the router does not know a receiver and drops it.',
        ], { lang: 'python', code: `
table = {}
def outgoing(source, port):
    public_port = 40001 + len(table)
    table[public_port] = (source, port)
    return f"{source}:{port} leaves as 203.0.113.5:{public_port}"
def incoming(public_port):
    return f"answer to {public_port} goes to {table.get(public_port, 'nobody, dropped')}"
print(outgoing("10.3.20.57", 50111))
print(outgoing("10.3.20.58", 50111))
print(incoming(40002))
print(incoming(40999))
` }],
        ['A firewall with a memory', [
          'A simple filter looks at each packet alone. To allow answers, you would have to open all high ports, which is a large hole. A stateful firewall remembers each connection that started from inside. Packets that belong to it pass. A new connection from outside needs a rule.',
          'So you write rules only for the first packet and in the direction of the question. This memory has a limit. A flood of new connections can fill the table, and then nobody gets through. Watch the number of entries like you watch the load of a line.',
        ]],
        ['The first match wins', [
          'Most firewalls read the rules from top to bottom and stop at the first one that fits. The program checks a camera, 10.3.60.9, that wants to open a server on port 443. The administrator has forbidden it with rule 2. Yet the result is "allow", because rule 1 is wider and comes first.',
          'Rule 2 can never match. Such a shadowed rule gives a false feeling of safety. Put exact rules before general ones, and test each important "no" with a real connection attempt. Reading the list is not enough.',
        ], { lang: 'python', code: `
import ipaddress
rules = [("allow", "10.3.0.0/16", 443), ("deny", "10.3.60.0/24", 443), ("deny", "0.0.0.0/0", None)]
def decide(source, port):
    for number, (action, network, wanted) in enumerate(rules, 1):
        if ipaddress.ip_address(source) in ipaddress.ip_network(network) and wanted in (None, port):
            return f"{source} port {port}: {action} by rule {number}"
print(decide("10.3.60.9", 443))
rules[0], rules[1] = rules[1], rules[0]
print(decide("10.3.60.9", 443))
print(decide("10.3.20.57", 22))
` }],
        ['A small rule set for Linux', [
          'nftables is the packet filter of current Linux systems. The table type "inet" covers IPv4 and IPv6 together, so nobody forgets one of them. The policy "drop" is the default deny. Answers pass, guests reach only the internet, and staff may also open web pages on the servers.',
          'The line for ICMPv6 lets the report about too large packets through. The last rule in the chain writes at most five lines per second into the log. The log tells you what you forgot. The second table translates addresses, but only for IPv4.',
        ], { lang: 'text', code: `
table inet edge {
  chain forward {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    ct state invalid drop
    icmpv6 type packet-too-big accept
    iifname "guest" oifname "wan" accept
    iifname "staff" oifname { "wan", "servers" } tcp dport { 80, 443 } accept
    limit rate 5/second log prefix "dropped: "
  }
}
table ip nat {
  chain postrouting {
    type nat hook postrouting priority 100;
    oifname "wan" masquerade
  }
}
` }],
        ['What NAT does not do', [
          'NAT hides inside addresses, but it is no protection plan. It checks no content, and IPv6 works without it. Forwarding a port opens a direct way to one inside server. If this server is taken over, the attacker stands in your network. So put it into a DMZ, from which no connection may start towards the inside.',
          'Some providers place their customers behind a second NAT. You recognise it when the outside address of your router comes from 100.64.0.0/10. Then port forwarding cannot work. Use IPv6, ask for a public address, or let a tunnel start from inside.',
        ]],
      ],
      example: 'A shop owner cannot see his cameras from home, whatever he forwards. His router shows 100.71.4.9 on the outside, so the provider translates once more, and only a tunnel from the shop helps.',
      resources: {
        'openwrt': 'Look for the firewall pages and compare the zones there with the rule set in this lesson.',
        'nmap-docs': 'Read about port states, and learn the difference between closed and filtered.',
      },
      exercises: [
        ['Write rules for four zones: staff, guest, servers and wan. List first in a table who may start a connection to whom.', 'The table has 12 directions, and each allowed one has a reason in one sentence.'],
        ['Extend the rule program so that it finds shadowed rules by itself.', 'In the original list it reports rule 2, and in the corrected list nothing.', 'A rule is shadowed when an earlier one covers its network and its port.'],
        ['Load the rule set on a Linux router in your lab and scan it from the guest side with Nmap.', 'From the guest network, the ports of the servers appear as filtered.', 'Adjust the interface names first. Scan only your own lab.'],
      ],
      tools: ['python', 'nmap', 'virtualbox'],
      otherTools: ['nftables'],
      skills: ['Firewall rules', 'NAT', 'Security testing in a lab'],
      quiz: [
        { q: 'A router uses ports 1024 to 65535 of one public address for translation. Each user holds 120 connections to the same server service at the same time. For how many users is this enough?', n: 537, calc: '(65535 - 1024 + 1) // 120', unit: 'users', why: '64,512 ports / 120 = 537.6, so 537 users. Large networks therefore use several public addresses.' },
        { q: 'A rule set allows 10.0.0.0/8 to port 22 and, further down, denies 10.9.0.0/16 to port 22. What happens to 10.9.1.1?', a: ['It may connect, because the wider rule matches first', 'It is blocked, because the more exact rule always wins', 'The firewall reports a conflict and drops the packet'], why: 'Routing tables use the longest prefix. Firewall rules are normally read in their order.' },
        { q: 'Why does a stateful firewall need no rule for the answers of a web server on the internet?', a: ['It remembers the connection that started inside and lets its answers pass', 'Web servers are trusted, so their packets are not checked by the firewall', 'The answers arrive on port 443, which is open in both directions'], why: 'The entry in the connection table is enough. The answers go to a high port of the client, not to 443.' },
        { q: 'Your router has the outside address 100.80.12.7. You want to publish a server at home. What do you conclude?', a: ['Port forwarding alone will not work', 'Everything is fine, because this is a public address of the provider', 'The router needs a DHCP reservation'], why: '100.64.0.0/10 reaches up to 100.127.255.255 and is used for the NAT of providers. Requests from outside end at the provider.' },
        { q: 'Where do you place a web server that customers reach from the internet?', a: ['In a separate zone that may not open connections to the inside', 'In the staff network, so that the administrators can reach it quickly', 'Directly outside of the firewall, so that the inside stays free of foreign traffic'], why: 'If the server is taken over, the zone limits the damage. Outside of the firewall it would have no protection.' },
      ],
      projects: ['edge-gateway'],
      completion: ['Your rule set blocks what your table forbids, proved with a scan in your lab', 'You scored at least 70% in the assessment'],
      bridge: 'Cables and rules are under control, and now many users arrive without any cable.',
      replaces: [],
    },
    {
      key: 'wireless',
      title: 'Plan a Wi-Fi network',
      why: 'Most complaints about "the network" concern the radio, and more transmitters often make it worse.',
      hours: 9,
      after: ['bits-and-speed', 'vlans', 'dhcp-and-dns'],
      objectives: ['Calculate with dBm', 'Estimate the loss over a distance', 'Choose channels that do not disturb each other', 'Find out whether a radio cell has enough airtime', 'Choose a sign-in method for staff and guests'],
      topics: ['dBm and decibels', 'Path loss', 'Channels', 'Airtime', 'Roaming', 'WPA2 and WPA3'],
      terms: {
        'dBm': 'A power compared with one milliwatt on a logarithmic scale; 0 dBm is 1 mW.',
        'Path loss': 'How much weaker a signal becomes on its way.',
        'Channel': 'A part of the frequency band that a radio cell uses.',
        'Airtime': 'The time during which the channel is occupied by a transmission.',
        'SSID': 'The name of a Wi-Fi network.',
        'Roaming': 'The change of a device from one access point to another.',
        'Signal-to-noise ratio': 'The distance between the signal and the noise in decibels, short SNR.',
      },
      lesson: [
        ['Calculate with decibels', [
          'An access point sends with 100 mW, and a phone receives far less than a millionth of it. So radio people use a logarithmic scale. 1 mW is 0 dBm. Three decibels more mean about double the power, and ten more mean exactly ten times.',
          'So 100 mW are 20 dBm. A good signal at the phone is around -60 dBm. For voice calls many planners demand at least -67 dBm everywhere. At -80 dBm the connection is slow or breaks off. Losses in decibels are simply subtracted.',
        ], { lang: 'python', code: `
from math import log10
for milliwatt in (100, 200, 1, 0.000001):
    print(f"{milliwatt:g} mW = {10 * log10(milliwatt):.0f} dBm")
` }],
        ['Distance and walls', [
          'Even in free air, a signal gets weaker with distance. The formula in the program uses metres and megahertz. At 10 m, a signal with 2,437 MHz loses 60 dB and one with 5,500 MHz loses 67 dB. Every doubling of the distance costs 6 dB more.',
          'Take an access point with 20 dBm at 5 GHz and a phone 20 m away. The loss is 73 dB, so -53 dBm arrive. Now add two brick walls with about 10 dB each, and you have -73 dBm. That is too weak for calls. The value for a wall is only a guess. Measure it in your building.',
        ], { lang: 'python', code: `
from math import log10
def loss(metres, megahertz):
    return 20 * log10(metres) + 20 * log10(megahertz) - 27.55
for metres in (10, 20, 40):
    print(f"{metres} m: 2.4 GHz {loss(metres, 2437):.0f} dB, 5 GHz {loss(metres, 5500):.0f} dB")
print(f"received at 20 m: {20 - loss(20, 5500):.0f} dBm")
print(f"behind two walls: {20 - loss(20, 5500) - 20:.0f} dBm")
` }],
        ['Channels that leave each other alone', [
          'In the 2.4 GHz band, neighbouring channels overlap. Only 1, 6 and 11 are free of each other with the usual width of 20 MHz. Somebody who chooses channel 3 disturbs both 1 and 6. The 5 GHz band has many more channels, and 6 GHz adds others. Which ones you may use depends on your country, so set the country correctly.',
          'A wide channel of 80 MHz is fast for one user but takes the place of four narrow ones. In a school with 30 access points, 20 MHz or 40 MHz is usually better. Lower the sending power as well. Then each cell stays small and does not cover the neighbour.',
        ]],
        ['Airtime is the real limit', [
          'In a cell, only one device sends at a time on a channel. A slow device needs longer for the same data and blocks the others. The calculation assumes that 60% of the radio speed remains for data.',
          'Thirty near devices with 2 Mbit/s each need 33% of the time. Five devices at the edge, with a radio speed of only 24 Mbit/s, need 69%. Together the cell is full, although 35 users with 2 Mbit/s do not sound like much. So the cure is not a faster access point. Bring the five closer to one, and switch off the lowest speeds.',
        ], { lang: 'python', code: `
def share(devices, demand, radio_speed):
    return devices * demand / (radio_speed * 0.6)
near = share(30, 2, 300)
far = share(5, 2, 24)
print(f"near {near:.0%}, far {far:.0%}, together {near + far:.0%}")
` }],
        ['Moving users and safe sign-in', [
          'The device decides when it changes the access point. Some hold on to a weak cell far too long. Give neighbouring cells an overlap, use the same name and the same security everywhere, and keep the address by staying in the same VLAN.',
          'One shared password is fine at home. In a company, everybody knows it after a year, and nobody can take it back from a former colleague. There, WPA2 or WPA3 Enterprise asks each person for an own account or certificate. Guests get a separate name in a separate VLAN that leads only to the internet. Never use WEP or WPA in the first version. Both are broken.',
        ]],
      ],
      example: 'A hotel doubles its access points in the corridor, and the complaints increase. All of them sent at full power on two channels, and the solution was fewer transmitters inside the rooms at low power.',
      resources: {
        'ocw-wireless-intro': 'Use it for a first look at how signals change on their way. The mathematics goes beyond what you need here.',
        'openwrt': 'Look for the wireless pages and find the settings for country, channel, width and power.',
      },
      exercises: [
        ['Measure the signal of your Wi-Fi at 12 places with a phone app or a laptop, and draw the values into a floor plan.', 'You can show the border at -67 dBm and say what one wall costs in your home.', 'On Linux use "nmcli device wifi list" or "iw dev wlan0 link". Some phone systems do not show dBm.'],
        ['List all networks that you can receive with channel and strength. Choose the best channel for your own.', 'In the 2.4 GHz band your choice is 1, 6 or 11, and you can name the strongest neighbour on it.'],
        ['Calculate the airtime for a classroom: 32 tablets with 3 Mbit/s each and a radio speed of 200 Mbit/s.', 'You reach 80% and explain why this is already too much for a safe plan.'],
      ],
      tools: ['python'],
      otherTools: ['A Wi-Fi analyser app or iw'],
      skills: ['Radio planning', 'Wi-Fi security', 'Capacity planning'],
      quiz: [
        { q: 'An access point sends 17 dBm. The loss over the distance is 68 dB, and one wall takes 9 dB. What arrives in dBm? Ignore the antennas.', n: -60, tol: 0.1, unit: 'dBm', calc: '17 - 68 - 9', why: 'Decibels are subtracted: 17 - 68 - 9 = -60 dBm.' },
        { q: 'A signal has 10 dBm. How many milliwatts are that?', n: 10, tol: 0.01, unit: 'mW', calc: '10 ** (10 / 10)', why: '0 dBm is 1 mW, and 10 decibels more are ten times as much.' },
        { q: 'A neighbour uses channel 6 in the 2.4 GHz band. Which channel do you choose if nobody else is there?', a: ['1 or 11, because they do not overlap with 6', '5, because it is a different number and still close to the best part of the band', '7'], why: 'With 20 MHz width, channels 2 to 10 overlap with 6. Direct neighbours disturb the most.' },
        { q: 'A cell is full because of five slow devices far away. What helps most?', a: ['An access point nearer to these devices', 'An internet line with a higher speed', 'More sending power at the access point, so that it can be heard even farther away'], why: 'Close devices use high radio speeds and need less airtime. More power attracts even more distant devices, and their own sending power stays the same.' },
        { q: 'Why does a company prefer WPA2 or WPA3 Enterprise to one shared password?', a: ['Access can be removed for one person without changing it for all others', 'The radio signal becomes stronger, because each user has an own channel', 'Guests can use the network without any sign-in'], why: 'Everybody signs in with an own account or certificate. A shared password would have to be changed on all devices.' },
      ],
      projects: ['edge-gateway'],
      completion: ['You have a floor plan with measured values and one justified improvement', 'You scored at least 70% in the assessment'],
      bridge: 'Users now work from everywhere in the building, and the next module lets them and other sites connect safely across the internet.',
      replaces: [],
    },
    {
      key: 'vpn',
      title: 'Connect sites through an encrypted tunnel',
      why: 'Branches and home offices use the public internet, so the company network needs a protected way across it.',
      hours: 9,
      after: ['nat-and-firewall', 'packet-analysis'],
      objectives: ['Explain what a tunnel adds to a packet', 'Calculate the MTU and the MSS inside a tunnel', 'Configure WireGuard between two sites', 'Find the usual faults of a tunnel'],
      topics: ['Encapsulation', 'Key exchange', 'WireGuard', 'IPsec', 'MTU and MSS', 'Split tunnel'],
      terms: {
        'VPN': 'A virtual private network: an encrypted connection across a foreign network.',
        'Tunnel': 'A connection in which whole packets travel inside other packets.',
        'MTU': 'The largest IP packet that fits through a link, 1,500 bytes on normal Ethernet.',
        'MSS': 'The largest piece of data in a TCP segment, usually the MTU minus 40 bytes with IPv4.',
        'Peer': 'The partner at the other end of a tunnel.',
        'Split tunnel': 'Only the traffic for the company goes through the tunnel, and the rest goes directly to the internet.',
      },
      lesson: [
        ['A packet inside a packet', [
          'A PC in the branch wants to reach 10.3.10.8 at the head office. The internet does not route this address. So the branch router takes the whole packet, encrypts it and puts it into a new one. Outside stand the two public addresses. At the other end, the router checks and decrypts it and forwards the original.',
          'For the PC, the tunnel looks like one more link. A traceroute shows a single step where in reality fifteen routers stand. An observer on the way sees the two outer addresses, the sizes and the times, but not the content.',
        ]],
        ['A shared secret over an open line', [
          'Both sides need the same key, but nobody may read it on the way. Each side creates a pair: a private key that never leaves the device, and a public key that anybody may know. From the own private key and the public key of the partner, both calculate the same secret.',
          'The program does this with X25519, the method that WireGuard uses. Both results are equal, and only the public halves were exchanged. One question remains: does the public key really belong to the partner? So hand over the public keys by a safe way, and compare them.',
        ], { lang: 'python', code: `
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
office, branch = X25519PrivateKey.generate(), X25519PrivateKey.generate()
at_office = office.exchange(branch.public_key())
at_branch = branch.exchange(office.public_key())
print("same secret:", at_office == at_branch)
print("length:", len(at_office) * 8, "bits")
` }],
        ['WireGuard between two sites', [
          'This is the file of the branch router. The keys are placeholders. AllowedIPs does two jobs. It is the route: packets for 10.3.0.0/16 go into the tunnel. It is also a filter: from this partner, only packets with such a source address are accepted.',
          'The branch sits behind a NAT router. So it sends a small packet every 25 seconds, and the entry in the NAT table stays alive. The head office needs a fixed address and an open UDP port. On its side, AllowedIPs contains the network of the branch.',
        ], { lang: 'text', code: `
[Interface]
PrivateKey = <private key of the branch, never share it>
Address = 10.255.90.2/30

[Peer]
PublicKey = <public key of the head office>
Endpoint = 203.0.113.5:51820
AllowedIPs = 10.3.0.0/16, 10.255.90.0/30
PersistentKeepalive = 25
` }],
        ['The space that is missing', [
          'The outer headers need room. With WireGuard they take 60 bytes over IPv4 and 80 over IPv6. WireGuard tools usually set an MTU of 1,420, which fits both. TCP then gets 1,380 bytes of data per packet.',
          'If one device still sends 1,500 bytes, the packet does not fit. Normally a router reports this with ICMP. If a firewall blocks the report, the large packets vanish without a trace. The typical symptom is this: ping works, the sign-in works, but a large page or file hangs. As a repair, the router can lower the MSS in every handshake.',
        ], { lang: 'python', code: `
extra = 8 + 16 + 16      # UDP, WireGuard header, check value
for name, outer in (("IPv4", 20), ("IPv6", 40)):
    mtu = 1500 - outer - extra
    print(f"over {name}: {outer + extra} bytes extra, MTU {mtu}, MSS {mtu - 40}")
` }],
        ['IPsec, home offices and typical faults', [
          'Many firewalls use IPsec instead. IKEv2 negotiates the keys over UDP port 500, or 4500 when a NAT stands in between. The data then travels as ESP, IP protocol 50. Both sides must agree on the methods, so most faults are one different value. Compare the two lists line by line.',
          'For people at home, decide about the split tunnel. It saves bandwidth, but the laptop is then connected to the internet and the company at once. Three faults are frequent. Both sites use the same address range. The way back into the tunnel is missing on one side. Or a firewall inside the tunnel blocks the traffic, although the tunnel is up.',
        ]],
      ],
      example: 'After a branch gets its new tunnel, email works but the accounting program freezes when it opens long lists. A ping with 1,472 bytes and forbidden splitting fails, and lowering the MSS solves it.',
      resources: {
        'openwrt': 'Look for the WireGuard pages for a server and a client, and compare the settings with this lesson.',
        'wireshark-docs': 'Record a tunnel in your lab from outside and check what remains visible.',
      },
      exercises: [
        ['Set up WireGuard between two virtual machines and ping through the tunnel. Record outside and inside at the same time.', 'Outside you see only UDP packets between the two endpoints, and inside you see the ping.'],
        ['Find the largest ping that passes without splitting, first directly and then through the tunnel.', 'The direct result is 1,472 bytes of data. Through the tunnel it is 1,392 with an MTU of 1,420.', 'On Linux use "ping -M do -s size address". IP and ICMP headers need 28 bytes.'],
        ['Plan the tunnels for a head office and 8 branches, once through the centre and once from each site to each other site.', 'You need 8 tunnels through the centre and 36 for a full mesh, and you name one advantage of each plan.'],
      ],
      tools: ['python', 'wireshark', 'virtualbox'],
      otherTools: ['WireGuard'],
      skills: ['VPN configuration', 'MTU calculation', 'Tunnel troubleshooting'],
      quiz: [
        { q: 'A tunnel adds 73 bytes to each packet. The line outside has an MTU of 1,500. How large may the inner packet be?', n: 1427, calc: '1500 - 73', unit: 'bytes', why: 'The outer packet may have 1,500 bytes at most. 1,500 - 73 = 1,427 remain for the inner one.' },
        { q: 'Seven sites should each have a direct tunnel to every other site. How many tunnels are needed?', n: 21, calc: '7 * 6 / 2', unit: 'tunnels', why: 'Each of the 7 sites has 6 partners. Every tunnel is counted twice, so 42 / 2 = 21.' },
        { q: 'Through a new tunnel, ping and sign-in work, but large files hang. What is the likely cause?', a: ['Large packets do not fit, and the report about it is blocked', 'The key of the tunnel is wrong, so only the first packets are decrypted', 'The DNS server of the other site is not known'], why: 'With a wrong key nothing would pass. Small packets work and large ones vanish, which points to the MTU.' },
        { q: 'The home office and the company both use 192.168.1.0/24. The tunnel is up, but no server can be reached. Why?', a: ['The PC takes the server for a neighbour and never uses the tunnel', 'WireGuard refuses private addresses, because they are not unique worldwide', 'The server answers with a wrong MAC address'], why: 'The own network is connected directly, so the PC sends ARP questions at home. A better address plan avoids this.' },
        { q: 'What can an observer on the internet see of a WireGuard tunnel between two offices?', a: ['The two public addresses, the size and the time of the packets', 'The inner addresses, but not the content of the files', 'Nothing at all, because even the existence of the connection is hidden'], why: 'The outer header must be readable for the routers. Everything inside, including the inner addresses, is encrypted.' },
      ],
      projects: ['edge-gateway'],
      completion: ['Your tunnel works with the largest possible packets, and you know the number', 'You scored at least 70% in the assessment'],
      bridge: 'You use the internet as a simple cloud so far, and the next level shows how its networks agree on their routes.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'three-site-lab', title: 'Three sites that survive a broken line', hours: 26,
      problem: 'A company has a head office and two branches. Each failure of a line has cut off a branch for hours. You build the network in a virtual lab with VLANs, spare links and OSPF, break it in five ways, and measure each interruption.',
      useCase: 'Engineers test exactly such changes in a lab before they touch the network of a customer.',
      skills: ['VLANs and trunks', 'Spanning tree', 'OSPF', 'Failure tests'], tools: ['docker-desktop', 'virtualbox', 'git', 'wireshark', 'python'], otherTools: ['Containerlab or Linux namespaces', 'FRRouting'],
      materials: 'A computer with 8 GB of memory. Use a Linux virtual machine with Containerlab and the FRRouting image, or network namespaces with FRRouting installed. The lab needs 3 routers, 3 switches in the head office, 6 hosts and about 4 GB of memory.',
      requires: ['vlans', 'spanning-tree', 'ospf'],
      steps: [
        ['Plan on paper', 'Draw layer 2 and layer 3 separately. Give each site a /20 and each router line a /31. Name every interface, and write a table with all addresses.'],
        ['Build the head office', 'Connect three switches in a triangle with the VLANs 10, 20 and 30. Set the root bridge on purpose, and note which port is blocked.'],
        ['Connect the three routers', 'Join HQ, North and South in a triangle. Start with static routes and make sure that all six hosts reach each other.'],
        ['Change to OSPF', 'Replace the static routes with OSPF in area 0. Set the router IDs, the reference speed, passive interfaces and a password. Prefer two of the three lines by cost.'],
        ['Write the test', 'A script pings between all pairs of hosts and prints a matrix with 30 results. It runs before and after every change.'],
        ['Break it five times', 'Cut the active link between two switches, a router line at the port, and a router line behind a switch. Then stop a router, and set a wrong Hello timer. Ping five times per second and calculate the interruption from the lost packets.'],
        ['Make it faster', 'Improve the slowest case, for example with BFD or shorter timers. Measure three times before and after.'],
        ['Write the operating notes', 'One page: normal state, the commands that show it, and what to do in each of the five cases.'],
      ],
      deliverables: ['Two drawings and the address table', 'All configurations and one start command in Git', 'The test script with its matrix', 'A table with five failures and measured interruptions', 'One page of operating notes'],
      expected: 'All 30 pairs answer in the normal state and after every single line failure. A line cut behind a switch costs up to about 40 seconds with the usual timers and only one or two seconds after the improvement.',
      rubric: [
        ['Working network', 30, 'All 30 pairs answer, and the lab starts from Git with one command'],
        ['Failure tests', 30, 'Five failures with three measurements each, and every time is explained with the protocol'],
        ['Design', 20, 'Root bridge, costs and addresses are chosen on purpose and explained'],
        ['Documentation', 20, 'A stranger finds the blocked port and the preferred way with your notes in five minutes'],
      ],
      mistakes: ['Testing only the way there. Use pings in both directions, because the cost may differ', 'Leaving the static routes in place. They win against OSPF and hide its faults, so check the table for them', 'Measuring with one ping per second. The result is then wrong by up to a second'],
      extensions: ['Add IPv6 with OSPFv3 or a second set of addresses', 'Put each branch into its own area and compare the number of routes'],
      documentation: 'Keep drawings, table and configurations in the same commit, so that they never disagree.',
      portfolio: 'Show the table with the measured interruptions before and after the improvement. Add a short recording of the ping during a failure.',
      interview: 'Explain why the cut behind the switch took so much longer than the cut at the port.',
    },
    {
      key: 'edge-gateway', title: 'A safe edge for a small company', hours: 24,
      problem: 'A company with 25 people uses the box of its provider as its only protection. Guests, cameras and accounting share one network. You build an edge router with separate zones, firewall rules, address translation and a tunnel for a branch, and you prove what it blocks.',
      useCase: 'Small IT companies install such gateways for shops, medical practices and schools.',
      skills: ['Firewall design', 'NAT', 'WireGuard', 'Testing rules'], tools: ['virtualbox', 'nmap', 'wireshark', 'git', 'python'], otherTools: ['OpenWrt or a small Linux system with nftables', 'WireGuard'],
      materials: 'Virtual machines are enough: one gateway, one branch gateway and one small machine in each of the zones STAFF, GUEST, CAMERA and SERVER. A used router that OpenWrt supports is optional. All software is free.',
      requires: ['nat-and-firewall', 'vpn', 'wireless'],
      steps: [
        ['Ask before you filter', 'Write a table of who may start a connection to whom. Use 5 zones including the internet. Each allowed cell names the port and the reason.'],
        ['Build the zones', 'Create the networks with a /24 and a /64 each. Give every zone DHCP and DNS from the gateway.'],
        ['Write the rules', 'Start with "drop" for everything. Add only what the table allows, for IPv4 and IPv6. Limit the access to the gateway itself to one management address.'],
        ['Publish one service', 'Make a test web page in the server zone reachable from the outside network. The server must not be able to open connections to STAFF.'],
        ['Connect the branch', 'Create a WireGuard tunnel that opens only the accounting port of one server. Measure the largest packet and set the MSS.'],
        ['Prove it', 'Write a script that tests every cell of the table from the right machine. Compare the wanted result with the real one, and scan each zone with Nmap from the outside network.'],
        ['Test the reboot', 'Restart the gateway. All rules, addresses and the tunnel must come back without your help.'],
        ['Hand it over', 'Write two pages for the owner: what is protected, what is not, how to add a guest, and how to restore the saved configuration.'],
      ],
      deliverables: ['The table of allowed connections', 'The configuration without private keys', 'The test script with its report', 'The handover text for the owner'],
      expected: 'The test report shows the same result as the table in every cell. From the outside network, Nmap finds one open TCP port. A tunnel to the branch comes back within a minute after a restart.',
      rubric: [
        ['Rules agree with the table', 35, 'Every cell is tested automatically for IPv4 and IPv6, and there is no difference'],
        ['Least access', 25, 'No rule is wider than its reason, and nobody reaches the management from GUEST or CAMERA'],
        ['Tunnel', 20, 'It opens only the planned port, passes full-size packets and survives a restart'],
        ['Handover', 20, 'The owner can restore the configuration with your text, and the limits are named honestly'],
      ],
      mistakes: ['Forgetting IPv6. Run the whole test a second time with IPv6 addresses', 'Locking yourself out. Keep the console window of the virtual machine open while you change rules', 'Saving the private key in Git. Store a placeholder and check the history before you publish'],
      extensions: ['Send the log of dropped packets to a second machine and count the top ten sources', 'Add a second provider line and switch over when the first one fails'],
      documentation: 'Store the table, the rules and the test in one repository. Write the date of each successful test into the README.',
      portfolio: 'Show the table next to the test report. Explain one connection that you refused and the reason.',
      interview: 'Explain what happens if the published server is taken over, step by step through your zones.',
      safety: 'Scan and test only your own lab. Before you change the gateway of a real company, you need a written order, a tested way back and a time when nobody depends on the network.',
    },
  ],
};
