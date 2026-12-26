export default {
  goal: 'Design, protect and hand over a complete network, and defend every decision with numbers and tests.',
  modules: [
    {
      key: 'network-security',
      title: 'Protect the network from the inside',
      why: 'Many attacks start with one infected laptop or a free wall socket, behind the firewall that everybody trusts.',
      hours: 11,
      after: ['nat-and-firewall', 'monitoring', 'spanning-tree'],
      objectives: ['Name the weak points of a local network', 'Match each weakness with a protection on the switch', 'Limit the damage of one infected device', 'Protect the management of the devices', 'Read alerts and logs with a clear question'],
      topics: ['ARP and DHCP attacks', 'DHCP snooping', '802.1X', 'Segmentation', 'Management network', 'Intrusion detection'],
      terms: {
        'ARP spoofing': 'False ARP answers that lead the traffic of others through the computer of an attacker.',
        'DHCP snooping': 'A switch function that allows DHCP answers only from known ports and records who received which address.',
        '802.1X': 'A standard with which a device or person has to sign in before a switch port opens.',
        'Segmentation': 'Dividing a network into zones with controlled passages.',
        'Lateral movement': 'The steps of an attacker from one inside device to the next.',
        'Intrusion detection': 'Watching traffic for known patterns and unusual behaviour, short IDS.',
        'RADIUS': 'A protocol with which network devices ask a central server whether somebody may sign in.',
      },
      lesson: [
        ['A free socket is an open door', [
          'The old protocols in a local network trust everybody. ARP accepts an answer that nobody asked for. So a laptop can claim to be the gateway, and the traffic of its neighbours flows through it. DHCP has the same weakness: whoever answers first decides about the gateway and the DNS server.',
          'You find such an attack by its traces. The MAC address of the gateway changes, or one MAC address suddenly owns many IP addresses. Try these things only in a closed lab with your own machines. In a foreign network they are a crime in many countries, even as a test.',
        ]],
        ['The switch checks the claims', [
          'DHCP snooping divides the ports. Only the port towards the DHCP server may send offers. The switch also writes a list: this MAC address received this IP address on this port. Dynamic ARP inspection then compares each ARP answer with the list.',
          'The program does the same. The first message is honest. In the second one, port 9 claims to be the gateway, and it is dropped. Devices with a fixed address are missing in the list, so add them by hand first. Otherwise you lock out your own printers and servers. Introduce the function in one VLAN and watch the log for a week.',
        ], { lang: 'python', code: `
bindings = {("10.3.20.57", "a4:5e:60:c3:1b:07"): 4,
            ("10.3.20.1", "3c:52:82:0a:9f:e1"): 48}
messages = [(4, "10.3.20.57", "a4:5e:60:c3:1b:07"),
            (9, "10.3.20.1", "da:41:9c:07:33:5e")]
for port, ip, mac in messages:
    allowed = bindings.get((ip, mac)) == port
    print(f"port {port}: {ip} is at {mac}", "-> pass" if allowed else "-> drop and log")
` }],
        ['How far does one infected PC get?', [
          'Assume that one device is lost. Count what it can reach directly, and what it reaches through these devices in further steps. In a flat network with 440 devices the answer is always 439.',
          'The program compares it with four zones. A camera now reaches only the other 59 cameras. A staff PC reaches its own zone and the servers, 229 devices. If the staff PCs do not need each other, block that too, and 30 remain. So think about the inside of a zone as well. With 802.1X, a port opens only after a sign-in with RADIUS, and the answer can also set the right VLAN.',
        ], { lang: 'python', code: `
devices = {"staff": 200, "guest": 150, "camera": 60, "server": 30}
flat = {zone: list(devices) for zone in devices}
zones = {"staff": ["staff", "server"], "guest": [], "camera": ["camera"], "server": ["server"]}
def reach(rules, start):
    found, todo = set(), [start]
    while todo:
        for zone in rules[todo.pop()]:
            if zone not in found:
                found.add(zone)
                todo.append(zone)
    return sum(devices[z] for z in found) - (start in found)
for start in ("camera", "staff"):
    print(f"{start:7} flat {reach(flat, start)}, with zones {reach(zones, start)}")
` }],
        ['The devices themselves', [
          'Who controls the switches controls everything. Put their management into an own VLAN, or better into a separate network, and let only a jump host in. Use SSH and SNMP version 3, and switch off Telnet and unused web pages. Give each administrator an own account on a central server, so that you can remove one person in one place.',
          'Keep one local emergency account in a sealed place, in case the server fails. Save the configurations every night. Read the security messages of your makers, and plan a regular time for updates. Attackers like to look for old VPN gateways.',
        ]],
        ['See what still gets through', [
          'Zeek writes a readable record of every connection. Suricata compares the traffic with rules. The sample reports a source that tries SSH from outside more than ten times in a minute. Both see only what passes their place, so choose it well: first at the edge, then in front of the servers.',
          'Start with few rules, because 500 false alarms per day hide the real one. Logs also work without a rule, if you ask a question: which inside device talks to one foreign address every 60 seconds, day and night? Write down beforehand who may disconnect a device, and how evidence is kept.',
        ], { lang: 'text', code: `
alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (msg:"Many SSH attempts"; flags:S; \\
  threshold:type both, track by_src, count 10, seconds 60; sid:1000001; rev:1;)
` }],
      ],
      example: 'A clinic finds that an old ultrasound computer contacts an address abroad every minute. It cannot be updated, so it gets a zone of its own from which it reaches only the image archive.',
      resources: {
        'suricata': 'Read how a rule is built, and take the sample rule apart word by word.',
        'zeek': 'Start with the logs for connections and DNS, and look up each column that you use.',
        'security-onion': 'Look at the installation types. A small evaluation system in a virtual machine is enough for a first view.',
        'nmap-docs': 'Read about version detection, and use it to list open services in your own lab.',
      },
      exercises: [
        ['Write a program that reads a list of ARP answers and reports a changed gateway or a MAC address with more than three IP addresses.', 'It finds both planted cases in 200 lines and reports nothing in a clean list.', 'A router may own several addresses, so allow exceptions.'],
        ['Draw the zones for a hospital with offices, medical devices, guests, telephones and servers. Give a reason for every passage.', 'No passage has the reason "maybe useful", and guests reach only the internet.'],
        ['Run Zeek on a capture from your casebook project and answer three questions from its logs.', 'Each answer names the log, the columns and the number of lines.'],
        ['Check a lab device against ten points: management address, SSH, accounts, updates, unused ports, log server, time, backup, SNMP version, banner.', 'Each point has a state and a proof, for example the output of a command.'],
      ],
      tools: ['python', 'nmap', 'wireshark', 'virtualbox'],
      otherTools: ['Zeek', 'Suricata'],
      skills: ['LAN security', 'Segmentation', 'Traffic monitoring', 'Device hardening'],
      quiz: [
        { q: 'The ARP table of several PCs suddenly shows a new MAC address for the gateway. Nobody has changed the router. What do you suspect?', a: ['A device in this VLAN claims to be the gateway and may read or change the traffic', 'The DHCP lease of the gateway has run out, so it received a new hardware address', 'The switch has restarted'], why: 'A gateway has a fixed address and keeps its MAC address. Find the port with the MAC table of the switch and disconnect it.' },
        { q: 'You switch on ARP inspection, and all network printers disappear. Why?', a: ['Their fixed addresses are not in the list that DHCP snooping has built', 'Printers do not use ARP, so the switch thinks that they are dead', 'The function allows only encrypted devices'], why: 'The list grows from DHCP messages. Devices with addresses typed by hand need an entry of their own.' },
        { q: 'In a flat network with 300 devices, one laptop is infected. After the change, its zone has 40 devices, and it may also reach 12 servers. How many other devices can it still reach directly?', n: 51, calc: '40 - 1 + 12', unit: 'devices', why: '39 neighbours in the zone and 12 servers are 51. Before, it was 299.' },
        { q: 'Where should the management addresses of the switches be?', a: ['In a separate network that only a few administrator machines can reach', 'In the staff network, because administrators are employees too', 'In VLAN 1 with all unused ports, since nobody expects them there'], why: 'Every other place gives an infected PC the chance to attack the switches themselves.' },
        { q: 'A sensor sits between the firewall and the provider. An infected PC attacks a server in the next VLAN. What does the sensor see?', a: ['Nothing of this attack', 'Everything, because all traffic of a company passes the edge', 'Only the answers of the server, since they leave the VLAN'], why: 'Traffic between inside zones never reaches the edge. For this you need a sensor or logs at the passage between the zones.' },
      ],
      projects: ['two-site-network'],
      completion: ['You can name for each weakness of a local network the function that stops it', 'You scored at least 70% in the assessment'],
      bridge: 'Your campus is protected, and now you look at the place where traffic is a hundred times higher: the data centre.',
      replaces: [],
    },
    {
      key: 'leaf-spine',
      title: 'Design a data centre with leaf and spine',
      why: 'Servers talk mostly to each other, and the classic tree of switches blocks half of the links that this traffic needs.',
      hours: 10,
      after: ['ospf', 'bgp', 'spanning-tree'],
      objectives: ['Explain why every leaf connects to every spine', 'Calculate oversubscription and the largest size', 'Predict what happens to the load when a spine fails', 'Read a BGP configuration for a fabric'],
      topics: ['East-west traffic', 'Oversubscription', 'Equal-cost paths', 'BGP in the fabric', 'Failure of a spine'],
      terms: {
        'Leaf': 'The switch in a rack to which the servers are connected.',
        'Spine': 'A switch that connects only leaves with each other.',
        'Fabric': 'All leaf and spine switches together, which act like one large switch.',
        'East-west traffic': 'Traffic between servers inside the data centre.',
        'Oversubscription': 'The ratio between the bandwidth to the servers and the bandwidth to the spines.',
        'ECMP': 'Using several routes with equal cost at the same time.',
      },
      lesson: [
        ['Why not a tree?', [
          'One click in a web shop starts dozens of requests between servers: search, prices, stock, database. This traffic stays inside the data centre. In a classic tree, it has to climb to two large switches and down again. Spanning tree also blocks the spare links.',
          'In a leaf and spine network, each rack has a leaf, and every leaf is connected to every spine. Leaves are not connected with each other, and neither are spines. So the way between two racks always has the same length: leaf, spine, leaf. All links are routed on layer 3, so none is blocked. For more bandwidth, add a spine. For more ports, add a leaf.',
        ]],
        ['Calculate the size', [
          'A leaf has 48 ports with 25 Gbit/s for servers and 6 ports with 100 Gbit/s towards the spines. That is 1,200 against 600, so the oversubscription is 2 to 1. For normal servers, up to about 3 to 1 is common. For storage and machine learning, people often want 1 to 1.',
          'Each leaf uses one port on each spine. So the number of ports on a spine limits the number of leaves. With 6 spines of 64 ports you can build 64 racks with 3,072 server ports. Reserve some leaves for firewalls and the way out. They are called border leaves.',
        ], { lang: 'python', code: `
server_ports, server_speed = 48, 25      # Gbit/s
uplinks, uplink_speed = 6, 100
spine_ports = 64
down = server_ports * server_speed
up = uplinks * uplink_speed
print(f"{down} : {up} = {down / up:.1f} to 1")
print("spines:", uplinks, " leaves at most:", spine_ports)
print("server ports:", spine_ports * server_ports)
` }],
        ['Many ways at the same time', [
          'A leaf knows four equal routes to each other rack, one over each spine. It calculates a number from addresses, protocol and ports and chooses the way by it. All packets of a connection take the same way, so they stay in order.',
          'With 1,000 connections, the distribution is nearly even, as the first line shows. The second line adds four transfers that are 1,000 times as large. Three of them happen to fall on the same spine, which now carries more than ten times as much as two others. So watch each link and not only the sum.',
        ], { lang: 'python', code: `
import zlib
spines = 4
def way(source_port):
    key = f"10.1.1.5|10.1.9.7|6|{source_port}|443"
    return zlib.crc32(key.encode()) % spines
small = [0] * spines
for port in range(50_000, 51_000):
    small[way(port)] += 1
print("small connections:", small)
load = small[:]
for port in (52_001, 52_002, 52_004, 52_010):
    load[way(port)] += 1_000
print("with four giants: ", load)
` }],
        ['BGP inside the building', [
          'Large fabrics often use external BGP even inside. Each leaf has an AS number of its own, and all spines share one. A route that comes back to a spine contains its own number and is rejected. So no loops arise, and filters are easy to write.',
          'The sample shows a leaf in FRRouting. The sessions run over the interfaces, without an address plan for the links. "multipath-relax" allows equal use of ways that pass different AS numbers. The route map FABRIC, which is not shown, contains the filters.',
        ], { lang: 'text', code: `
router bgp 65011
 bgp router-id 10.255.1.11
 bgp bestpath as-path multipath-relax
 neighbor SPINES peer-group
 neighbor SPINES remote-as external
 neighbor swp49 interface peer-group SPINES
 neighbor swp50 interface peer-group SPINES
 address-family ipv4 unicast
  network 10.1.11.0/24
  neighbor SPINES route-map FABRIC in
  neighbor SPINES route-map FABRIC out
` }],
        ['When a spine fails', [
          'With 4 spines, each one carries a quarter. If one fails, the other three take over, and their load rises by a third. The program shows it for a load of 60%. With four spines you reach 80%, which still works. With two spines, the remaining one would need 120%.',
          'So decide before you buy: which load is allowed in normal operation, so that the loss of one spine is harmless? With 4 spines it is 75% in theory and less in practice. Test it also for updates. A spine that you can take away at noon makes maintenance at night unnecessary.',
        ], { lang: 'python', code: `
normal = 0.60
for spines in (2, 4, 6):
    after = normal * spines / (spines - 1)
    print(f"{spines} spines: {after:.0%} after one failure,",
          f"safe limit {(spines - 1) / spines:.0%}")
` }],
      ],
      example: 'A hosting company grows from 6 to 14 racks in two years. The two spines stay in place, each new rack gets a leaf with the same configuration, and no server has to move.',
      resources: {
        'containerlab': 'Look at the lab examples with several leaves and spines and start the smallest one.',
        'frr': 'Read about BGP sessions over interfaces and about using several equal routes.',
      },
      exercises: [
        ['Plan a fabric for 900 servers with two ports of 25 Gbit/s each and an oversubscription of at most 3 to 1. Use leaves with 48 x 25 and 8 x 100 Gbit/s.', 'You need 38 leaves. With 4 uplinks the ratio is exactly 3 to 1, and each spine needs at least 38 ports.', 'Each server connects to two different leaves.'],
        ['Change the connection program to 20 connections instead of 1,000 and run it for ten different groups of ports.', 'You see groups in which one spine gets twice as many connections as another.'],
        ['Draw what fails and what remains when one server cable, one leaf, one spine and one power feed are lost.', 'Only the loss of a leaf cuts off servers, and only those with a single connection.'],
      ],
      tools: ['python', 'docker-desktop'],
      otherTools: ['Containerlab', 'FRRouting'],
      skills: ['Data centre design', 'Capacity calculation', 'ECMP'],
      quiz: [
        { q: 'A leaf has 32 server ports with 100 Gbit/s and 8 uplinks with 200 Gbit/s. What is the oversubscription? Give the number before "to 1".', n: 2, tol: 0.01, calc: '(32 * 100) / (8 * 200)', why: '3,200 Gbit/s towards the servers against 1,600 towards the spines gives 2 to 1.' },
        { q: 'Five spines share the load equally, and each link is used at 64%. One spine fails. What is the load on the other links in percent?', n: 80, tol: 0.5, unit: '%', calc: '64 * 5 / 4', why: 'The same traffic now uses four ways: 64 x 5 / 4 = 80%.' },
        { q: 'A single backup between two racks never exceeds 100 Gbit/s, although 4 uplinks of 100 Gbit/s exist. Why?', a: ['One connection always takes the same way, so that its packets stay in order', 'Spanning tree has blocked three of the four uplinks as a protection against loops', 'The spines share their bandwidth equally between all racks, used or not'], why: 'ECMP divides connections and not packets. Several parallel streams would use more ways.' },
        { q: 'Your fabric needs more bandwidth between the racks, but no more server ports. What do you add?', a: ['Another spine that connects to every leaf', 'Another leaf in each rack that connects to its neighbour', 'Direct cables between the two busiest leaves'], why: 'Each additional spine gives every leaf one more way. Direct cables break the equal length of all ways.' },
        { q: 'Why do fabrics of this kind route on layer 3 between leaf and spine?', a: ['All links can be used at once, and a loop on layer 2 cannot spread', 'Routing is the only way to reach more than 100 Gbit/s on a link', 'Servers would otherwise see the MAC addresses of the spines'], why: 'Equal routes are normal on layer 3. On layer 2, spanning tree would block all but one of the ways.' },
      ],
      projects: ['fabric-lab'],
      completion: ['You can size a fabric from the number of servers and defend the oversubscription', 'You scored at least 70% in the assessment'],
      bridge: 'The fabric routes between racks, but some applications expect one common network across all racks, and overlays provide it.',
      replaces: [],
    },
    {
      key: 'overlays-and-sdn',
      title: 'Overlays and software-defined networks',
      why: 'Clouds create a new network in seconds, and somebody has to understand what lies below when it does not work.',
      hours: 10,
      after: ['leaf-spine', 'vpn', 'automation'],
      objectives: ['Explain how VXLAN carries a layer 2 network over routers', 'Say what EVPN announces', 'Separate the control plane from the data plane', 'Judge what happens when a controller fails', 'Search faults in the right order in an overlay'],
      topics: ['Underlay and overlay', 'VXLAN', 'EVPN', 'Control plane and data plane', 'Controllers', 'SD-WAN'],
      terms: {
        'Underlay': 'The physical, routed network that carries everything.',
        'Overlay': 'A virtual network whose packets travel inside the packets of the underlay.',
        'VXLAN': 'A method that puts whole Ethernet frames into UDP packets.',
        'VNI': 'The number of a virtual network in VXLAN, with 24 bits.',
        'EVPN': 'An extension of BGP that announces MAC and IP addresses and where they are.',
        'Control plane': 'The part that decides about ways and fills the tables.',
        'Data plane': 'The part that forwards packets by these tables.',
      },
      lesson: [
        ['A network on top of a network', [
          'A virtual machine moves from rack 3 to rack 9 and wants to keep its address. But each rack has its own subnet. Many customers in one data centre also want the same private addresses. Both wishes disturb a clean routed fabric. So you leave it as it is, the underlay, and build virtual networks on top.',
          'With VXLAN, the leaf adds the number of the virtual network to the whole frame. Then it sends both as a UDP packet to the leaf at the other end. The spines see only packets between leaves. The number has 24 bits, enough for about 16 million networks, while VLANs end at 4094.',
        ]],
        ['What it costs in bytes', [
          'The program builds the VXLAN header of 8 bytes for network 10020 and reads the number back. Around it come UDP, IP and, inside, the Ethernet header of the original frame. In total 50 bytes are added over IPv4.',
          'So a machine with an MTU of 1,500 needs at least 1,550 in the underlay. Usually all fabric links are set to about 9,000, and the problem is gone. If one link is forgotten, you get the known symptom: small packets pass, and large ones disappear.',
        ], { lang: 'python', code: `
import struct
vni = 10020
header = struct.pack("!II", 0x08 << 24, vni << 8)
print("header:", header.hex())
print("network:", struct.unpack("!II", header)[1] >> 8)
extra = 20 + 8 + len(header) + 14        # IP, UDP, VXLAN, inner Ethernet
print("extra bytes:", extra, " underlay MTU:", 1500 + extra)
print(f"possible networks: {2 ** 24:,}")
` }],
        ['Who knows where a machine is?', [
          'A leaf must know behind which other leaf a MAC address sits. Early systems flooded and learned, like a simple switch, across the whole data centre. EVPN does it better. When a leaf sees a new machine, it announces its MAC and IP address by BGP.',
          'All other leaves then know the place before the first packet. They can even answer ARP questions themselves, so far fewer broadcasts cross the fabric. Three kinds of routes appear daily. Type 2 stands for a MAC address with its IP address, type 3 for the members of a network, and type 5 for a whole IP prefix.',
        ]],
        ['Decide in the centre, forward at the edge', [
          'In every switch, one part decides and another part forwards. Software-defined networking moves the decision, or most of it, into a controller. It knows the whole network and writes simple rules into the switches: if the target is this, use that port.',
          'The program is a tiny controller. It calculates the way from s1 to s4 and creates one rule for each switch. After the link between s2 and s4 fails, it writes new rules over s3. If the controller itself fails, the existing rules normally stay, and traffic continues. But nobody reacts to the next fault. So controllers run as a group of at least three.',
        ], { lang: 'python', code: `
import networkx as nx
net = nx.Graph([("s1", "s2"), ("s2", "s4"), ("s1", "s3"), ("s3", "s4")])
def rules(target):
    way = nx.shortest_path(net, "s1", target)
    return [f"{here}: to 10.9.4.0/24 -> {following}" for here, following in zip(way, way[1:])]
print(rules("s4"))
net.remove_edge("s2", "s4")
print(rules("s4"))
` }],
        ['Search from below to above', [
          'You meet the same idea under many names. The virtual network of a cloud provider is an overlay with a controller. SD-WAN builds tunnels between branches and chooses the line for each application by measured delay and loss. Container platforms work in a similar way.',
          'Search faults in a fixed order. First the underlay: do the two leaves reach each other, with large packets too? Then the control plane: does the far leaf know the MAC address or the prefix? Then the data plane: do packets with the right number arrive? A capture shows UDP port 4789. Many people start in the overlay and lose hours, because one link below has the wrong MTU.',
        ]],
      ],
      example: 'After a repair, a customer can open small web pages but no large files between two racks. One replaced cable landed on a port with an MTU of 1,500, while the rest of the fabric uses 9,216.',
      resources: {
        'frr': 'Look for the EVPN part, and compare its route types with the three in this lesson.',
        'mininet': 'Follow the walkthrough with a controller, and look at the rules that it writes into a switch.',
        'containerlab': 'Use it to record VXLAN packets on a link between leaf and spine.',
      },
      exercises: [
        ['Build two network namespaces on two virtual machines and connect them with VXLAN. Record the traffic between the machines.', 'You find UDP packets to port 4789, and Wireshark shows the inner frame with your number.', 'Use "ip link add vx10 type vxlan id 10 remote address dstport 4789 dev eth0".'],
        ['Extend the controller: some targets must avoid the link s1 to s2. Create the rules for both kinds.', 'The output contains two different ways, and both survive the loss of one other link or report that none is left.'],
        ['Write a search plan for "machine A cannot reach machine B in the same virtual network" with eight tests.', 'The tests start in the underlay, and each one names the result that leads to the next step.'],
      ],
      tools: ['python', 'wireshark', 'virtualbox', 'docker-desktop'],
      otherTools: ['Mininet', 'FRRouting'],
      skills: ['VXLAN and EVPN', 'Software-defined networking', 'Overlay troubleshooting'],
      quiz: [
        { q: 'Virtual machines should use an MTU of 8,950 bytes. VXLAN over IPv4 adds 50 bytes. Which MTU does the underlay need at least?', n: 9000, calc: '8950 + 50', unit: 'bytes', why: 'The outer packet contains the inner one and 50 bytes more: 8,950 + 50 = 9,000.' },
        { q: 'How many times more networks can VXLAN number with 24 bits than a VLAN tag with 12 bits, if you count all values?', n: 4096, calc: '2 ** 24 / 2 ** 12', why: '2 to the power of 12 more: 16,777,216 / 4,096 = 4,096.' },
        { q: 'What does EVPN add to a VXLAN network?', a: ['The leaves tell each other by BGP where MAC and IP addresses are', 'It encrypts the inner frames, so that the spines cannot read them', 'It makes the spines learn all MAC addresses of the machines'], why: 'EVPN is a control plane. VXLAN and EVPN do not encrypt, and the spines do not need the inner addresses.' },
        { q: 'All controllers of a software-defined network fail at noon. What is the usual effect?', a: ['Existing traffic continues, but changes and new faults are not handled', 'All switches stop at once, because they ask the controller about each packet', 'The switches choose a new controller among themselves and learn the rules again'], why: 'The rules are stored in the switches. Designs that ask for every new connection would suffer more, which is a reason to avoid them.' },
        { q: 'Two machines in an overlay cannot exchange large packets, while ping works. What do you test first?', a: ['A ping with large packets between the two leaves', 'The route type 2 of both machines, because it carries the MTU', 'The operating system of the machines'], why: 'Small packets prove that the control plane works. A size problem usually comes from one link in the underlay.' },
      ],
      projects: ['fabric-lab'],
      completion: ['You can draw a VXLAN packet with all headers and sizes from memory', 'You scored at least 70% in the assessment'],
      bridge: 'You can build modern networks, and the last module is about keeping them running and handing them to other people.',
      replaces: [],
    },
    {
      key: 'design-for-failure',
      title: 'Design for failure, changes and handover',
      why: 'A network is finished only when it survives faults, changes and the holiday of the person who built it.',
      hours: 11,
      after: ['network-security', 'leaf-spine', 'monitoring', 'automation'],
      objectives: ['Calculate the availability of a chain and of parallel parts', 'Find faults that hit both halves at once', 'Plan a gateway that may fail', 'Write a change plan with a way back', 'Document a network so that others can run it'],
      topics: ['Availability', 'Common causes', 'VRRP', 'Failure tests', 'Change plan', 'Network documentation'],
      terms: {
        'Availability': 'The share of time during which a service works.',
        'Single point of failure': 'A part whose loss stops the whole service.',
        'Failure domain': 'Everything that is affected when one part fails.',
        'VRRP': 'A protocol with which two or more routers share one gateway address.',
        'Change window': 'An agreed time for work in which short interruptions are allowed.',
        'Decision record': 'A short note that says what was decided, why, and what was refused.',
      },
      lesson: [
        ['Chains are weak, pairs are strong', [
          'A connection needs the router, the firewall and the line. If all three must work, you multiply their availabilities. In the program, 99.95%, 99.95% and 99.5% become 99.4%. That is 52 hours per year without service, and most of them come from the line.',
          'With two independent lines, both have to fail at the same time. The chance for it is 0.005 x 0.005. Now the lines hardly count, and 9 hours remain from router and firewall. The next money belongs there and not into a third line. This is the use of the calculation: it shows the weakest part.',
        ], { lang: 'python', code: `
def hours(availability):
    return f"{availability:.3%}, {(1 - availability) * 8760:.1f} hours per year"
def pair(a):
    return 1 - (1 - a) ** 2
router = firewall = 0.9995
line = 0.995
print("one of each: ", hours(router * firewall * line))
print("two lines:   ", hours(router * firewall * pair(line)))
print("two of each: ", hours(pair(router) * pair(firewall) * pair(line)))
` }],
        ['The hidden common cause', [
          'The last result, less than a quarter of an hour, is too good to be true. It assumes that the parts fail independently. In reality, both lines run through the same duct, and one digger cuts them. Both routers use the same socket strip, or the same faulty update. Or one person types the same error into both.',
          'So ask for each pair: what kills both? Look at the way of the cables, the building entry, the power, the cooling, the maker, the software version and the management. Different providers often rent the same fibre, so ask for the route in writing.',
        ]],
        ['A gateway that may fail', [
          'PCs know only one default gateway. With VRRP, two routers share a virtual address, for example 10.3.20.1. The one with the higher priority answers, and the other one listens. If the messages stop, the second takes over the address and its virtual MAC address, with normal timers after three to four seconds. The PCs notice almost nothing.',
          'Watch the details. If the active router loses its line to the outside but not the one to the PCs, it stays active and leads into nothing. So connect its priority with the state of the uplink. And test it: pull the plug during a call and count lost packets. A reserve that nobody has tested is only a hope.',
        ]],
        ['Change without fear', [
          'Many outages begin with planned work. A change plan fits on one page: aim, affected people, exact commands, tests before and after, the point of return and the way back with its duration. The program compares the state before and after. One neighbour is missing, although every command was accepted.',
          'Fix the last moment for the return beforehand. If the window ends at 02:00 and the way back takes 30 minutes, you decide at 01:15 at the latest. At night, tired people wait too long, and the paper protects you.',
        ], { lang: 'python', code: `
before = {"ospf neighbours": 6, "bgp sessions": 2, "routes": 184, "crc errors": 12}
after = {"ospf neighbours": 5, "bgp sessions": 2, "routes": 181, "crc errors": 12}
problems = [f"{name}: {before[name]} -> {after[name]}" for name in before
            if after[name] != before[name]]
print("differences:", problems)
print("decision:", "go back" if problems else "finished")
` }],
        ['Documents that others can use', [
          'Four things belong together. A drawing of layer 1 and 2 shows cables, ports and VLANs. A drawing of layer 3 shows subnets and routers. The list of addresses and devices is data, for example in NetBox. And the operating notes say what to do when something fails, with commands and phone numbers.',
          'Add decision records of half a page: "We chose two spines and not four, because..." In two years somebody will ask, perhaps you. Never print passwords. Test the documents in the only honest way. Give them to a colleague who does not know the network, plant a fault, and stay silent.',
        ]],
      ],
      example: 'A company pays for two lines from two providers. In the first real failure both are dead, because they enter the building through the same pipe, and since then its checklist asks for the route of every cable.',
      resources: {
        'netbox': 'Install it in your lab or read about its models for sites, racks, cables and circuits, and map your last project to it.',
        'ns3': 'Look at the tutorial if you want to simulate a design with failures before you build it.',
      },
      exercises: [
        ['Calculate the availability of your own internet connection from the provider line to your PC with estimated values. Find the weakest part.', 'Your result names one part, and you can say how much a second one would improve.', 'Hours without service per year / 8,760 gives the unavailability.'],
        ['Find at least eight common causes for a pair of routers in a building that you know, with one measure for each.', 'The list covers power, cable route, cooling, software, people and the building itself.'],
        ['Write a change plan for replacing the core switch of a school with 300 users.', 'It contains a point of return with a clock time, and the way back needs less time than remains.'],
        ['Give your operating notes from an earlier project to another person and plant one fault.', 'The person finds it without your help, or you add the missing sentence.'],
      ],
      tools: ['python', 'git'],
      otherTools: ['NetBox', 'Any drawing program'],
      skills: ['Availability design', 'Change planning', 'Technical documentation'],
      quiz: [
        { q: 'A service needs a switch with 99.9% and a line with 99.8% availability. How many hours per year is it down on average?', n: 26.3, tol: 0.3, unit: 'h', calc: '(1 - 0.999 * 0.998) * 8760', why: '0.999 x 0.998 = 0.997002. The rest, 0.002998 x 8,760 h, is 26.3 hours.' },
        { q: 'Two independent lines have an availability of 99% each, and one is enough. What is the availability of the pair in percent?', n: 99.99, tol: 0.001, unit: '%', calc: '(1 - 0.01 ** 2) * 100', why: 'Both fail together with 0.01 x 0.01 = 0.0001. So 99.99% remain, but only if nothing hits both at once.' },
        { q: 'Two providers offer you two lines. Which question matters most for the reserve?', a: ['Whether the two cables take different routes and enter the building at different places', 'Whether both lines have exactly the same speed and the same type of plug', 'Whether both providers send their bills on the same day'], why: 'A shared duct turns two lines into one. Equal speed is convenient, but it does not help against a digger.' },
        { q: 'The active VRRP router loses its uplink, but its inside port stays up. No page opens any more. What is missing in the design?', a: ['The priority must fall when the uplink is lost, so that the other router takes over', 'A third router in the group, because two routers cannot decide', 'A shorter DHCP lease, so that the PCs learn the new gateway'], why: 'VRRP hears only whether the partner is alive. The state of the uplink has to be included on purpose.' },
        { q: 'A change window lasts from 00:00 to 03:00. The way back takes 40 minutes, and you want 25 minutes for tests after it. How many minutes after midnight must you decide at the latest?', n: 115, calc: '180 - 40 - 25', unit: 'min', why: 'The window has 180 minutes. 180 - 40 - 25 = 115, so the decision falls at 01:55. After that, a return no longer fits.' },
      ],
      projects: ['two-site-network'],
      completion: ['Another person has found a planted fault with your documents', 'You scored at least 70% in the assessment'],
      bridge: 'You have all the parts now, and the final project asks you to join them into one network and defend it before others.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'fabric-lab', title: 'A leaf and spine fabric with virtual networks', hours: 34,
      problem: 'A small hosting company wants to move machines between racks without new addresses and to keep its customers apart. You build a fabric with two spines and four leaves in containers, add two customers with VXLAN and EVPN, and test failures and limits.',
      useCase: 'Data centre teams check designs, updates and automation in such a virtual copy before they touch the real fabric.',
      skills: ['Fabric design', 'BGP and EVPN', 'Failure measurement', 'Configuration from data'], tools: ['docker-desktop', 'python', 'git', 'wireshark'], otherTools: ['Containerlab', 'FRRouting', 'iPerf3'],
      materials: 'A Linux machine or virtual machine with 8 to 16 GB of memory and Containerlab. The lab has 6 FRRouting containers and 8 hosts. No hardware or paid image is needed.',
      requires: ['leaf-spine', 'overlays-and-sdn', 'automation'],
      steps: [
        ['Calculate first', 'Plan for real hardware: 10 racks with 40 servers each and an oversubscription of at most 3 to 1. Then scale it down to 2 spines and 4 leaves for the lab. Write down what the lab cannot show.'],
        ['Create the underlay from data', 'One YAML file describes all devices. Templates create the configurations with BGP. Each leaf announces one loopback address.'],
        ['Prove equal ways', 'Show two routes from each leaf to each other leaf. Start 50 connections and count the packets on both spines.'],
        ['Add two customers', 'Give both customers the same subnet, 10.10.0.0/24, in two different virtual networks. Four hosts of each customer sit on four leaves.'],
        ['Prove the separation', 'Hosts of one customer reach each other, and never the other customer. Record a packet on a spine link and explain every header.'],
        ['Move a machine', 'Move one host with its MAC and IP address to another leaf during a ping. Measure the interruption and follow the EVPN route.'],
        ['Break it', 'Stop a spine, cut one link, set one MTU to 1,500 and stop a leaf. Measure the time and the effect. Write down the first command that shows each fault.'],
        ['Update without a break', 'Take one spine out of the traffic on purpose, restart it and bring it back. A running test must lose less than ten packets at ten per second.'],
      ],
      deliverables: ['The calculation for the real fabric', 'The data file, templates and one start command', 'The recorded VXLAN packet with an explanation', 'A table with four faults, times and first commands', 'A checklist for the update of a spine'],
      expected: 'Two customers use the same addresses without disturbing each other. The loss of a spine interrupts traffic for a few seconds at most, and the planned update costs less than one second.',
      rubric: [
        ['Working fabric', 30, 'All hosts of one customer reach each other over both spines, and the customers are separated with proof'],
        ['Design calculation', 20, 'Ports, oversubscription and the load after a failure are right for the real fabric'],
        ['Failure tests', 30, 'Four faults with three measurements each and an explanation from the protocol'],
        ['Reproducibility', 20, 'Everything starts from data with one command, and a second run changes nothing'],
      ],
      mistakes: ['Starting with the overlay while the underlay still has a fault. Test loopback to loopback with large packets first', 'Using the same loopback address twice after copying a file. The fabric then behaves at random', 'Reading interface counters before the traffic starts and comparing sums instead of differences'],
      extensions: ['Add routing between two networks of one customer with type 5 routes', 'Connect a border leaf to the lab with two providers'],
      documentation: 'Describe underlay and overlay in two separate drawings, and explain the AS numbers in one table.',
      portfolio: 'Show the capture with the inner and outer addresses and the graph of the lost packets during the spine failure.',
      interview: 'Explain what a spine knows about the machines of a customer, and why this is little.',
    },
    {
      key: 'two-site-network', title: 'Final project: design, build and defend the network of a clinic', hours: 60,
      problem: 'A clinic with a main building and a day centre needs a new network. Medical devices, staff, guests, telephones and servers must be separated, and the patient system may be down for two hours per year at most. You design it, build a model, attack its weak points, and hand it over.',
      useCase: 'Consultants, providers and internal teams deliver exactly this package: design, proof, operation and training.',
      skills: ['Network design', 'Security', 'Automation', 'High availability', 'Presentation'], tools: ['python', 'git', 'docker-desktop', 'virtualbox', 'wireshark', 'nmap'], otherTools: ['Containerlab', 'FRRouting', 'nftables', 'WireGuard', 'NetBox or data files'],
      materials: 'Use these numbers. Main building: 5 floors, 350 PCs, 120 medical devices, 200 phones, 80 cameras, 900 Wi-Fi devices, 40 servers. Day centre: 60 PCs, 25 medical devices, 30 phones, 150 Wi-Fi devices. Growth of 40% in five years. All persons, names and patient data are invented. A computer with 16 GB of memory is best, and a smaller model with one switch per layer runs with 8 GB.',
      requires: ['network-security', 'design-for-failure', 'ospf', 'bgp', 'vpn', 'wireless', 'quality-of-service', 'automation', 'monitoring'],
      steps: [
        ['Ask and write down', 'Create a list of 20 requirements with numbers, for example "phones work for 30 minutes without mains power". Let somebody play the clinic manager and answer ten questions.'],
        ['Design two variants', 'Compare two designs by cost class, availability, effort and risk. Calculate the availability of both. Choose one and write a decision record.'],
        ['Plan the details', 'Addresses for IPv4 and IPv6, VLANs, routing, zones, Wi-Fi cells for one floor, power for the access switches, and the bandwidth of the lines. Every number has a calculation.'],
        ['Build the model', 'Main building with two core routers and three access switches, day centre with one router, two providers and a tunnel. Create all configurations from one data source.'],
        ['Protect it', 'Write the table of allowed connections between at least 7 zones. Test each cell automatically. Give the management an own zone, and place a sensor with Zeek or Suricata in front of the servers.'],
        ['Watch it', 'Measure delay, loss, load and the state of all routing neighbours. Define at most six alarms, each with a first step.'],
        ['Break it on purpose', 'Test at least 10 failures: lines, routers, a switch, DNS, DHCP, a wrong change and an infected PC in the guest zone. Measure each interruption and compare the sum with the goal of two hours.'],
        ['Do one risky change', 'Plan and carry out the renumbering of one VLAN with a change plan, tests, and a point of return. Use the way back once on purpose.'],
        ['Hand it over', 'Two drawings, data, operating notes for eight faults, decision records and a training of 30 minutes. A stranger solves two planted faults with these documents.'],
      ],
      deliverables: ['Requirements, comparison of variants and decision records', 'The model in one repository with one start command', 'The security table with its automatic test report', 'A table of 10 failures with measured times', 'The handover package and a presentation of 15 minutes'],
      expected: 'The model keeps the patient system reachable after the loss of any single line or router. The security tests agree with the table in every cell. A stranger solves both planted faults in less than 45 minutes with your documents.',
      rubric: [
        ['Design and calculations', 25, 'Every requirement leads to a decision, and addresses, bandwidth, power and availability are calculated correctly'],
        ['Working model', 20, 'It starts with one command from data, and no single line or router stops the patient system'],
        ['Security', 20, 'All cells of the table are tested for IPv4 and IPv6, and the infected guest PC reaches no inside device'],
        ['Failure tests', 20, 'Ten failures with measured times, and at least two improvements that follow from them'],
        ['Handover', 15, 'A stranger solves both faults, and the presentation explains one rejected variant fairly'],
      ],
      mistakes: ['Building before the requirements are written. Every later change then costs hours', 'Two of everything without looking for the common cause, such as one power feed for both core routers', 'Documents that are written on the last day. Write them after each step while you still know the reasons'],
      extensions: ['Replace the server network by a small fabric with two spines', 'Add an exercise in which a second person attacks the lab with your written permission while you watch the logs'],
      documentation: 'The repository contains requirements, decisions, data, tests and results. The README leads a stranger to the running model in less than 20 minutes of work.',
      portfolio: 'Present it as a case: problem, two variants, decision, proof and what you would do differently. Put the failure table on the first page.',
      interview: 'Prepare the question "Why did you not choose the other variant?" and answer it with two numbers and one risk.',
      safety: 'This is a model for learning. A real clinic network affects the safety of patients and needs experienced professionals, the makers of the medical devices, and the rules of your country. Work on mains power and in cable shafts belongs to qualified people.',
    },
  ],
};
