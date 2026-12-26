export default {
  goal: 'Connect devices in a small network, explain how they find each other, and locate a fault with a fixed order of tests.',
  modules: [
    {
      key: 'ethernet-frames',
      title: 'Cables, frames and MAC addresses',
      why: 'A large share of real faults sits in cables and switch ports, and you find them only if you know what should happen there.',
      hours: 6,
      after: ['bits-and-speed'],
      objectives: ['Choose a cable type for a distance and a speed', 'Read the header of an Ethernet frame', 'Explain how a switch learns where a device is', 'Recognize a damaged cable from the link speed and the error counters'],
      topics: ['Copper and fibre', 'Power over Ethernet', 'Frame format', 'MAC addresses', 'MAC address table', 'Interface errors'],
      terms: {
        'Frame': 'The unit that travels over one cable: Ethernet header, data and check value.',
        'MAC address': 'The 48-bit hardware address of a network card.',
        'Broadcast': 'A frame that is meant for every device in the local network.',
        'Port': 'Here: a socket on a switch where a cable is plugged in.',
        'Flooding': 'Sending a frame out of all ports except the one it came from.',
        'Power over Ethernet': 'Electric power for a device through its network cable, short PoE.',
        'Duplex': 'Full duplex means that both sides can send at the same time; with half duplex they take turns.',
      },
      lesson: [
        ['The cable decides the speed', [
          'Office networks use copper cables with four twisted pairs of wires. The category stands on the jacket. Cat 5e carries 1 Gbit/s over 100 m. Cat 6 carries 10 Gbit/s over up to 55 m, and Cat 6A does so over the full 100 m. The patch cables at both ends count too. For longer distances you use glass fibre. Multimode fibre covers some hundred metres, single-mode fibre many kilometres.',
          'Gigabit over copper needs all four pairs. If one of them breaks, many cards fall back to 100 Mbit/s. So a port that shows 100 instead of 1,000 is often a cable fault. Many switches also feed cameras and phones through the cable. Then the sum of all devices must stay below the power budget of the switch.',
        ]],
        ['What stands in a frame', [
          'Data on an Ethernet cable travels in frames. The first 6 bytes name the receiver, the next 6 the sender. Two more bytes say what is inside: 0800 means IPv4, 0806 means ARP, and 86dd means IPv6. Then follow 46 to 1,500 bytes of content and a check value of 4 bytes.',
          'The program takes the first bytes of a real frame apart. The receiver calculates the check value again. If it does not match, the frame is thrown away without a message. Ethernet does not send it again. That is the job of a program further up.',
        ], { lang: 'python', code: `
frame = bytes.fromhex("3c52820a9fe1" "a45e60c31b07" "0800" "4500")
types = {0x0800: "IPv4", 0x0806: "ARP", 0x86dd: "IPv6"}
def mac(part):
    return ":".join(f"{b:02x}" for b in part)
kind = int.from_bytes(frame[12:14], "big")
print("to  ", mac(frame[0:6]))
print("from", mac(frame[6:12]))
print("type", f"{kind:04x}", types[kind])
` }],
        ['Who gave the card its address', [
          'A MAC address has 48 bits. Normally the first three bytes belong to the manufacturer, and the manufacturer numbers its cards with the other three. So a lookup of the first half tells you whether an unknown device is a printer or a camera.',
          'Phones often invent an address for each Wi-Fi network, so that nobody can follow them. You can see it: the second lowest bit of the first byte is set. The value da is 11011010, and this bit is 1. A list of allowed MAC addresses is therefore weak protection. The address with all bits set is the broadcast address.',
        ], { lang: 'python', code: `
for mac in ("3c:52:82:0a:9f:e1", "da:41:9c:07:33:5e", "ff:ff:ff:ff:ff:ff"):
    first = int(mac[:2], 16)
    if mac == "ff:ff:ff:ff:ff:ff":
        kind = "broadcast"
    elif first & 0b10:
        kind = "invented by the device"
    else:
        kind = "given by the manufacturer"
    print(mac, kind)
` }],
        ['How a switch learns', [
          'A new switch knows nothing. It reads the sender of every frame and notes behind which port this device sits. For the receiver it looks into the same table. If the receiver is unknown, it floods the frame.',
          'Follow the output. A writes to B, and the switch floods, because it has not seen B yet. B answers, and from now on frames between A and B use only their two ports. The broadcast in the last line goes everywhere. Entries that are not used disappear, on many switches after 300 seconds.',
        ], { lang: 'python', code: `
table = {}
def switch(port, sender, receiver):
    table[sender] = port
    if receiver in table:
        return [table[receiver]]
    return [p for p in (1, 2, 3, 4) if p != port]
for frame in [(1, "A", "B"), (2, "B", "A"), (1, "A", "B"), (3, "C", "all")]:
    print(frame, "-> ports", switch(*frame))
` }],
        ['What usually goes wrong', [
          'Look at the counters of the port first. Growing CRC errors mean that frames arrive damaged. Typical reasons are a bent cable, a bad plug or a run next to a power line. Swap the cable, then the port, and watch the counter after each step.',
          'A second classic is a duplex mismatch. Somebody sets one side to full duplex by hand, and the other side stays on automatic. The automatic side finds no partner and chooses half duplex. The link works, but it becomes very slow under load. Leave both sides on automatic.',
        ]],
      ],
      example: 'A cash desk is slow every afternoon. The switch port shows 100 Mbit/s and thousands of CRC errors, because a chair leg has crushed the cable, and a new patch cable solves it.',
      resources: {
        'cnp3': 'Look for the part on Ethernet and switches, and compare its table of learned addresses with the program here.',
        'netacad-networking-basics': 'Use the part on cables and local networks for pictures of the plugs and connectors.',
      },
      exercises: [
        ['Read the category on three cables in your home or school, and note link type and speed of the connected ports.', 'For each cable you can say which speed it allows and which speed is really in use.', 'On Linux "ethtool eth0" shows the speed. On Windows open the status of the network adapter.'],
        ['Find the MAC address of your computer and of your phone. Decide from the first byte whether each one was invented.', 'Your answer agrees with the program from the lesson.'],
        ['Extend the switch program: device A moves from port 1 to port 4 and sends a frame. Print the table before and after.', 'The table shows port 4 for A right after its first frame from there.'],
        ['Plan the power for a switch with a budget of 370 W: 14 cameras with 12 W each and 6 access points with 25 W each.', 'You reach 318 W and can say how many further cameras fit.'],
      ],
      tools: ['python'],
      otherTools: ['ethtool', 'Cable tester (optional)'],
      skills: ['Cabling', 'Ethernet', 'Reading interface counters'],
      quiz: [
        { q: 'A full frame with its gap occupies 1,538 bytes on the line. How many such frames fit into one second at 1 Gbit/s?', n: 81274, tol: 100, unit: 'frames', calc: '1e9 / (1538 * 8)', why: '1,538 bytes are 12,304 bits. 1,000,000,000 / 12,304 is about 81,274 frames per second.' },
        { q: 'A PoE switch has a budget of 370 W. It feeds 14 cameras with 12 W each and 6 access points with 25 W each. How much power is left?', n: 52, tol: 0.5, unit: 'W', calc: '370 - (14*12 + 6*25)', why: '14 x 12 + 6 x 25 = 168 + 150 = 318 W. 370 - 318 = 52 W.' },
        { q: 'A switch gets a frame for a MAC address that is not in its table. What does it do?', a: ['It sends the frame out of all other ports', 'It drops the frame and tells the sender that the device is unknown', 'It asks the router for the right port'], why: 'Flooding makes sure that the receiver gets the frame. Its answer then teaches the switch the port.' },
        { q: 'A port that should run at 1,000 Mbit/s shows 100 Mbit/s. All devices support gigabit. What do you check first?', a: ['The cable and its plugs', 'The IP address of the connected computer', 'The table of learned MAC addresses'], why: 'Gigabit needs four healthy pairs. One broken pair is enough for a fallback, and addresses do not influence the link speed.' },
        { q: 'You must connect two buildings that are 450 m apart. Which cable do you choose?', a: ['Glass fibre', 'Cat 6A copper, because it carries 10 Gbit/s', 'Cat 5e copper at a lower speed'], why: 'Ethernet over twisted pairs is specified for 100 m. Fibre also avoids an electrical connection between the buildings.' },
      ],
      projects: ['network-doctor'],
      completion: ['You can name every field in the first 14 bytes of a frame', 'You scored at least 70% in the assessment'],
      bridge: 'MAC addresses work only inside one local network, so the next module adds addresses that work worldwide.',
      replaces: [],
    },
    {
      key: 'ipv4-and-arp',
      title: 'IPv4 addresses and the next hop',
      why: 'Every device decides for each packet whether the target is a neighbour, and a wrong mask or gateway breaks exactly this decision.',
      hours: 7,
      after: ['ethernet-frames'],
      objectives: ['Split an address into its network part and its host part', 'Decide whether a target is reached directly or through the gateway', 'Explain what ARP asks and what its table shows', 'Recognize private and special addresses'],
      topics: ['IPv4 address', 'Mask and prefix length', 'Default gateway', 'ARP', 'Private addresses'],
      terms: {
        'IP address': 'The address of a device that routers use to find the way to it.',
        'Mask': 'Tells which bits of an address name the network, for example 255.255.255.0.',
        'Prefix length': 'A short form of the mask: /24 means that the first 24 bits name the network.',
        'Default gateway': 'The router to which a device gives all packets for other networks.',
        'ARP': 'The protocol that finds the MAC address for an IPv4 address in the local network.',
        'Private address': 'An address from a range that anybody may use inside, but that is not routed on the internet.',
        'Next hop': 'The device that receives the packet next on its way.',
      },
      lesson: [
        ['One address, two parts', [
          'An IPv4 address has 32 bits, written as four numbers from 0 to 255. The left part names the network, like a street. The right part names the device, like a house number. The mask shows where the border lies. In 192.168.10.37/24 the first 24 bits are the network, so only the last number belongs to the device.',
          'The program writes address and mask as bits. Where the mask has a 1, the bit belongs to the network. Set all other bits to 0, and you get the name of the network: 192.168.10.0/24. Every device in the same local network must have the same network part.',
        ], { lang: 'python', code: `
import ipaddress
def bits(address):
    return ".".join(f"{b:08b}" for b in ipaddress.ip_address(address).packed)
me = ipaddress.ip_interface("192.168.10.37/24")
print("address", bits(me.ip))
print("mask   ", bits(me.netmask))
print("network", bits(me.network.network_address), "=", me.network)
` }],
        ['Neighbour or gateway?', [
          'Before a computer sends a packet, it compares the target with its own network. If the network part is the same, the target is a neighbour, and the computer delivers the packet itself. If not, it hands the packet to its default gateway.',
          'In the output, 192.168.10.90 is a neighbour. 192.168.11.5 looks similar, but the third number differs, so it belongs to another network. This packet goes to the router, exactly like the one for a server abroad. The computer does not know more than this, and it does not need to.',
        ], { lang: 'python', code: `
import ipaddress
me = ipaddress.ip_interface("192.168.10.37/24")
gateway = "192.168.10.1"
for target in ("192.168.10.90", "192.168.11.5", "203.0.113.80"):
    near = ipaddress.ip_address(target) in me.network
    print(f"{target:14} next hop {target if near else gateway}")
` }],
        ['ARP finds the MAC address', [
          'The computer now knows the IP address of the next hop, but a frame needs a MAC address. So it asks all neighbours by broadcast: "Who has 192.168.10.1?" Only the owner answers and tells its MAC address. The computer keeps the answer in a table for a short time.',
          'The sample shows this table on Linux. On Windows the command is "arp -a". REACHABLE means that the entry was confirmed recently, and STALE that it is older but still usable. FAILED is the interesting line. Nobody answered for 192.168.10.66, so this device is switched off, unplugged or in another network.',
        ], { lang: 'text', code: `
$ ip neigh
192.168.10.1   dev eth0 lladdr 3c:52:82:0a:9f:e1 REACHABLE
192.168.10.90  dev eth0 lladdr a4:5e:60:c3:1b:07 STALE
192.168.10.66  dev eth0 FAILED
` }],
        ['The MAC changes, the IP stays', [
          'Follow one packet from your laptop to a server in another network. On the first cable, the frame carries the MAC address of the gateway, not that of the server. The IP address of the server stands one layer further inside. The router removes the frame, reads the IP address and builds a new frame for the next cable.',
          'This table is worth learning. Many beginners search for the MAC address of a remote server in their ARP table. It is never there, because ARP questions do not pass a router.',
        ], { lang: 'text', code: `
cable              frame from   frame to     IP from         IP to
laptop - router    laptop       router       192.168.10.37   203.0.113.80
router - server    router       server       192.168.10.37   203.0.113.80
(without address translation, which comes in a later module)
` }],
        ['Special ranges and typical mistakes', [
          'Three ranges are private: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. Every company may use them inside. Addresses that start with 127 mean the computer itself. An address from 169.254.0.0/16 is a warning: the computer got no address from a server and invented one.',
          'Two mistakes come back every week. In the first, two devices have the same address, and the connection works for some minutes and then fails. In the second, a mask is wrong. A computer with /16 instead of /24 takes 192.168.11.5 for a neighbour and sends ARP questions that nobody answers.',
        ]],
      ],
      example: 'A new printer in an office can be reached from its own floor but not from the floor above. Its default gateway is empty, so it receives the print jobs but cannot send any answer to the other network.',
      resources: {
        'cnp3': 'Look for the part on IP version 4, and for the figure that shows how a packet changes its frame at a router.',
        'linux-journey': 'Use the networking lessons to practise the commands that show addresses, routes and neighbours.',
      },
      exercises: [
        ['Write down address, mask and gateway of your computer. Say for five targets of your choice whether they are neighbours, then check with the program.', 'All five answers agree with the program.', 'Use "ip addr" and "ip route" on Linux, "ipconfig" on Windows.'],
        ['Ping a device in your network, then look at the neighbour table. Ping a public website and look again.', 'The local device appears in the table. The website does not, but the gateway does.'],
        ['Draw the table of the fourth section for a route with two routers between laptop and server.', 'You have three cables, three different pairs of MAC addresses and the same two IP addresses everywhere.'],
      ],
      tools: ['python'],
      otherTools: ['ip', 'ipconfig and arp'],
      skills: ['IPv4 addressing', 'ARP', 'Reading host configuration'],
      quiz: [
        { q: 'A computer has the address 10.20.30.40/22. How many bits are left for the device part?', n: 10, unit: 'bits', calc: '32 - 22', why: 'An IPv4 address has 32 bits. 22 name the network, so 32 - 22 = 10 remain.' },
        { q: 'A laptop with 192.168.5.20/24 sends a packet to 192.168.6.20. Which MAC address stands as receiver in the frame?', a: ['That of its default gateway', 'That of the computer 192.168.6.20, found with ARP', 'The broadcast address, because the target is unknown'], why: 'The third number differs, so the target lies in another network. The laptop gives the frame to the router.' },
        { q: 'Your computer shows the address 169.254.77.3. What does this mean?', a: ['It received no address from a DHCP server', 'The provider has given it a public address', 'It is connected to two networks at the same time'], why: 'The range 169.254.0.0/16 is used when nobody hands out an address. The computer then picks one itself.' },
        { q: 'What does this print?', lang: 'python', code: `import ipaddress
net = ipaddress.ip_network("172.16.8.0/24")
print(ipaddress.ip_address("172.16.9.8") in net)`, prints: true, a: ['False', 'True', '172.16.8.0/24'], why: 'With /24 the first three numbers must agree. 172.16.9 is not 172.16.8.' },
        { q: 'A computer can reach its neighbours but nothing outside. The router works for everybody else. What is the likely cause?', a: ['The default gateway on this computer is wrong or missing', 'The MAC address of the computer is not registered at the provider', 'The switch has not learned the address of the server outside'], why: 'Neighbours do not need the gateway. Everything else does. Switches only know devices in the local network.' },
      ],
      projects: ['network-doctor'],
      completion: ['For any address and prefix you can say whether a target is a neighbour', 'You can explain why a remote MAC address never appears in your ARP table', 'You scored at least 70% in the assessment'],
      bridge: 'So far somebody typed every address by hand, and the next module shows how devices receive addresses and find names by themselves.',
      replaces: [],
    },
    {
      key: 'dhcp-and-dns',
      title: 'DHCP and DNS: addresses and names without typing',
      why: 'When either of these two services fails, users say that the network is down, although every cable and router works.',
      hours: 8,
      after: ['ipv4-and-arp'],
      objectives: ['Describe the four DHCP messages', 'Choose a lease time and a pool size', 'Follow a name through the DNS servers', 'Read the common record types', 'Tell a DHCP fault from a DNS fault'],
      topics: ['DHCP messages', 'Lease and pool', 'DNS hierarchy', 'Record types', 'Time to live', 'Typical faults'],
      terms: {
        'DHCP': 'The service that gives a device its address, mask, gateway and DNS server.',
        'Lease': 'The limited time for which a device may use its address.',
        'Pool': 'The range of addresses that a DHCP server may hand out.',
        'DNS': 'The worldwide directory that turns names into addresses.',
        'Resolver': 'The DNS server that searches the answer for a client and remembers it.',
        'Record': 'One entry in DNS, for example a name with its address.',
        'Time to live': 'How many seconds others may remember a DNS answer, short TTL.',
      },
      lesson: [
        ['Four messages to get an address', [
          'A laptop that has just joined a network has no address, so it can only shout. It sends a broadcast: is there a DHCP server? The server offers an address. The laptop asks for exactly this one, again by broadcast, so that other servers know that they were not chosen. The server confirms.',
          'With the address come the mask, the default gateway and the DNS server. Every later connection depends on these four values. Broadcasts do not pass a router. So each network needs its own DHCP server, or a router that forwards the questions.',
        ], { lang: 'text', code: `
1 DISCOVER  0.0.0.0       -> 255.255.255.255  Is there a DHCP server?
2 OFFER     192.168.10.1  -> the laptop       You can have 192.168.10.37
3 REQUEST   0.0.0.0       -> 255.255.255.255  I take 192.168.10.37 from .1
4 ACK       192.168.10.1  -> the laptop       Yes, it is yours for 8 hours
` }],
        ['The lease and the pool', [
          'The server lends the address only for some time, the lease. After half of this time, the device asks for an extension. When somebody walks out of the door, the server does not notice it. The address stays reserved until the lease ends.',
          'A café is open for 12 hours, and 40 new devices arrive every hour. The pool has 200 addresses. With a lease of 24 hours the café needs 480 of them, so in the early evening nobody new gets in. With 2 hours, about 80 are enough. Choose short leases for guests and long ones for an office where the devices stay.',
        ], { lang: 'python', code: `
arrivals_per_hour = 40
open_hours = 12
pool = 200
for lease_hours in (24, 8, 2):
    needed = arrivals_per_hour * min(lease_hours, open_hours)
    print(f"lease {lease_hours:2} h: {needed} addresses,", "ok" if needed <= pool else "too few")
` }],
        ['A name is searched from right to left', [
          'People use names, packets use addresses. No single server knows all names. The resolver first asks a root server for "org". It gets the address of the servers for org and asks them for "example.org". These point to the servers of the owner, which know the final answer.',
          'The program copies this. The first search needs 3 questions. The second one needs none, because the resolver has kept the answer. This memory, the cache, is the reason why DNS is fast. It is also the reason why a change is not visible everywhere at once.',
        ], { lang: 'python', code: `
servers = {
    "root": {"org": "org servers"},
    "org servers": {"example.org": "owner"},
    "owner": {"www.example.org": "203.0.113.80"},
}
cache = {}
def search(name):
    if name in cache:
        return cache[name], "0 questions"
    parts, place = name.split("."), "root"
    for i in range(len(parts) - 1, -1, -1):
        place = servers[place][".".join(parts[i:])]
    cache[name] = place
    return place, f"{len(parts)} questions"
print(search("www.example.org"))
print(search("www.example.org"))
` }],
        ['Records and their time to live', [
          'An A record gives an IPv4 address and an AAAA record an IPv6 address. CNAME says that a name is only another name. MX names the mail server, and NS the DNS servers of the zone. The number in the second column is the time to live in seconds.',
          'You want to move the website to a new server. With a TTL of 86,400 some visitors would reach the old server for a whole day. So lower the TTL to 300 one day before, change the address, and raise the value again when everything works.',
        ], { lang: 'text', code: `
example.org.       3600   NS     ns1.example.org.
example.org.       3600   MX     10 mail.example.org.
www.example.org.   300    A      203.0.113.80
www.example.org.   300    AAAA   2001:db8:40::80
shop.example.org.  3600   CNAME  www.example.org.
` }],
        ['Which of the two is broken?', [
          'If the computer has an address from 169.254.0.0/16, DHCP has failed. Check the pool, the server and the way to it. If the computer has a normal address and a ping to a public address works, but no name opens, DNS has failed. Ask another resolver to compare: "dig www.example.org @192.168.10.1".',
          'One nasty case hits schools. Somebody plugs a home router into a classroom socket, and it starts to hand out its own addresses. Half of the room gets a wrong gateway. A strange address on a few devices is the clue.',
        ]],
      ],
      example: 'Every Monday morning, some employees get no address. The lease lasts eight days, and the devices of last week still occupy the pool, so a shorter lease ends the problem.',
      resources: {
        'cnp3': 'Read the part on the Domain Name System and note how a server points to the next one.',
        'openwrt': 'Look for the pages about DHCP and DNS, and find the settings for the pool, the lease time and a fixed address.',
      },
      exercises: [
        ['Find the DHCP server, the lease time and the DNS server of your computer. Release the address and get a new one.', 'You can name all three values, and you know whether the address changed.', 'On Windows: "ipconfig /all", then /release and /renew. On Linux: "nmcli device show".'],
        ['Look up A, AAAA, MX and NS records of three domains with dig or nslookup. Repeat one question after ten seconds.', 'In the second answer from the same resolver, the TTL is about ten seconds smaller.'],
        ['Plan a pool for a hostel: 180 residents with 3 devices each, and 30 visitors per day with one device. Choose the lease times.', 'Your pool has at least 570 addresses for one day, and you can explain the lease of the visitors.'],
        ['Write a plan for moving a mail server to a new address on Saturday at 22:00. Say what you do on Friday, on Saturday and on Sunday.', 'The TTL is lowered at least one old TTL before the move and raised at the end.'],
      ],
      tools: ['python'],
      otherTools: ['dig or nslookup'],
      skills: ['DHCP', 'DNS', 'Capacity planning'],
      quiz: [
        { q: 'A library is open for 10 hours. 60 new devices arrive every hour, and the lease is 3 hours. How many addresses should the pool have at least?', n: 180, calc: '60 * min(3, 10)', unit: 'addresses', why: 'Each address is blocked for 3 hours. In 3 hours 60 x 3 = 180 devices arrive.' },
        { q: 'A computer has a correct address, and a ping to 203.0.113.80 works. "www.example.org" does not open in any program. What do you check?', a: ['The DNS server that the computer uses', 'The DHCP server, because it hands out the addresses', 'The cable between the computer and the switch'], why: 'The ping proves that cable, address and gateway work. Only the translation of the name is missing.' },
        { q: 'You change the address of a website. The old record had a TTL of 86,400 seconds. For how many hours may some visitors still get the old address?', n: 24, tol: 0.1, unit: 'h', calc: '86400 / 3600', why: 'A resolver that asked one second before the change may keep the old answer for 86,400 s = 24 h.' },
        { q: 'Why does the laptop send its DHCP request by broadcast, although it already knows the server from the offer?', a: ['So that other DHCP servers see that their offer was not taken', 'Because the server has forgotten the offer in the meantime', 'Because broadcasts are faster than normal frames'], why: 'Several servers may have offered an address. The broadcast tells all of them which one was chosen.' },
        { q: 'Four computers in a classroom suddenly have addresses like 192.168.1.x, while the school uses 10.4.0.0/16. What do you suspect?', a: ['A home router in the room hands out addresses', 'The lease of the four computers has run out, so they invented an address', 'The DNS server gives wrong answers'], why: 'An invented address would start with 169.254. A normal private range that nobody planned points to a second DHCP server.' },
      ],
      projects: ['network-doctor'],
      completion: ['You can describe the four DHCP messages and the way of a DNS question without notes', 'You scored at least 70% in the assessment'],
      bridge: 'Your packets now reach the right computer, and the next module shows how they reach the right program there, completely and in order.',
      replaces: [],
    },
    {
      key: 'tcp-and-udp',
      title: 'Ports, connections and lost packets',
      why: 'Whether an application hangs, breaks off or is only slow depends on what TCP or UDP does with lost and late packets.',
      hours: 8,
      after: ['ipv4-and-arp'],
      objectives: ['Explain which program receives a packet', 'Describe the three-way handshake with its numbers', 'Choose between TCP and UDP for a task', 'Calculate the speed limit that a window sets'],
      topics: ['Ports', 'Three-way handshake', 'Acknowledgement and repetition', 'UDP', 'Window and round-trip time'],
      terms: {
        'Port number': 'A number from 0 to 65535 that names the program on a computer.',
        'Handshake': 'The three messages with which TCP opens a connection.',
        'Segment': 'The piece of data that TCP puts into one packet.',
        'Acknowledgement': 'The message that tells the sender which bytes have arrived, short ACK.',
        'Retransmission': 'Sending a lost segment again.',
        'Window': 'How many bytes a sender may have on the way without an acknowledgement.',
      },
      lesson: [
        ['A port names the program', [
          'A server runs many programs under one IP address. The port number says which of them should receive the data. Web servers listen on 443, SSH on 22 and DNS on 53. The client picks a high free port for itself. One connection is described by both addresses, both ports and the protocol. So two browser tabs can talk to the same server without mixing their data.',
          'The program opens a real TCP connection inside your computer. Port 0 means that the system chooses a free one. The server sends the text back in capital letters.',
        ], { lang: 'python', code: `
import socket, threading
server = socket.create_server(("127.0.0.1", 0))
def answer():
    connection, client = server.accept()
    text = connection.recv(100).decode()
    connection.sendall(text.upper().encode())
    connection.close()
threading.Thread(target=answer).start()
with socket.create_connection(server.getsockname()) as c:
    c.sendall(b"hello network")
    print(c.recv(100).decode())
    print("client port above 1023:", c.getsockname()[1] > 1023)
` }],
        ['Three messages open a connection', [
          'TCP first makes sure that both sides are ready. The client sends SYN with a start number. The server answers with SYN and ACK, and the client confirms with ACK. This costs one round trip before the first byte of data leaves.',
          'TCP counts bytes, not packets. An acknowledgement names the next byte that the receiver expects. In the output, 500 bytes start at number 1001, so the answer is 1501. If the client gets RST instead of SYN and ACK, the computer is there, but no program listens on this port. If nothing comes back, a firewall probably drops the packets.',
        ], { lang: 'python', code: `
client, server = 1000, 7000    # random start numbers in reality
print(f"-> SYN       seq={client}")
print(f"<- SYN, ACK  seq={server} ack={client + 1}")
print(f"-> ACK       seq={client + 1} ack={server + 1}")
size = 500
print(f"-> {size} bytes seq={client + 1}")
print(f"<- ACK       ack={client + 1 + size}")
` }],
        ['Lost segments are sent again', [
          'Routers throw packets away when their memory is full. TCP repairs this. The receiver confirms what has arrived, and the sender repeats what is missing. The application sees a complete stream in the right order.',
          'The simulation loses 30% of all segments, far more than a normal network. Ten segments need four rounds. Each extra round costs time, and TCP also sends more slowly after a loss, because it takes the loss as a sign of a full line. So even 1 or 2% of loss makes a download over a long distance painful.',
        ], { lang: 'python', code: `
import random
random.seed(23)
waiting = list(range(1, 11))
round_number = 0
while waiting:
    round_number += 1
    lost = [n for n in waiting if random.random() < 0.3]
    print(f"round {round_number}: sent {len(waiting)}, lost {lost}")
    waiting = lost
` }],
        ['UDP just sends', [
          'UDP has no handshake, no acknowledgement and no repetition. Its header has only 8 bytes: two ports, a length and a check value. This suits short questions such as DNS, where the client simply asks again.',
          'It also suits calls and live video. A piece of speech that arrives half a second late is useless, so repeating it would only fill the line. The program hides the gap. Newer web connections use QUIC, which runs over UDP and does its own repetition. So UDP does not mean "unimportant". It means that the application takes care of losses itself.',
        ]],
        ['The window limits the speed', [
          'A sender may not send forever without an answer. The receiver tells it how many bytes may be on the way, the window. Then the sender waits for an acknowledgement, at least one round trip. So the speed cannot exceed the window divided by the round-trip time.',
          'With a window of 65,535 bytes, a server in the same building can deliver 262.1 Mbit/s. From another continent, at 150 ms, only 3.5 Mbit/s are possible, whatever the line can do. Today both sides can agree on much larger windows. An old device in the middle may prevent it, and then one distant transfer is slow while everything else is fast.',
        ], { lang: 'python', code: `
window = 65_535    # bytes
for rtt_ms in (2, 20, 150):
    speed = window * 8 / (rtt_ms / 1000) / 1_000_000
    print(f"{rtt_ms:3} ms: {speed:6.1f} Mbit/s")
needed = 100_000_000 * 0.150 / 8
print(f"window for 100 Mbit/s at 150 ms: {needed:,.0f} bytes")
` }],
      ],
      example: 'A company copies its backup to another country at 3 Mbit/s, although both lines carry 200. The old backup program uses a fixed window of 64 kB, and a setting solves what a more expensive line would not.',
      resources: {
        'cnp3': 'Read the part on the transport layer. Follow one connection with sequence and acknowledgement numbers on paper.',
        'iperf': 'Find the options for the window size, for parallel streams and for a UDP test, and try them between two own devices.',
      },
      exercises: [
        ['List the open connections of your computer and explain three lines: addresses, ports and the program.', 'You can say for each line which side is the server.', 'Use "ss -tnp" on Linux and "netstat -ano" on Windows.'],
        ['Change the socket program so that it uses UDP. Then start only the client and watch what happens.', 'Without a server, the UDP client sends without an error on "sendto" and waits for an answer that never comes.', 'Set a timeout with settimeout(2).'],
        ['Run the loss simulation 1,000 times with 1%, 5% and 30% loss and print the average number of rounds.', 'The average rises clearly with the loss, and with 1% it stays close to 1.1.'],
        ['Calculate the window that a line of 1 Gbit/s with 40 ms round-trip time needs.', 'You reach 5,000,000 bytes.'],
      ],
      tools: ['python'],
      otherTools: ['iPerf3', 'ss or netstat'],
      skills: ['TCP', 'UDP', 'Throughput calculation'],
      quiz: [
        { q: 'A file server allows a window of 262,144 bytes. The round-trip time is 80 ms. Which speed in Mbit/s cannot be exceeded?', n: 26.2, tol: 0.3, unit: 'Mbit/s', calc: '262144 * 8 / 0.080 / 1e6', why: '262,144 x 8 = 2,097,152 bits per 0.080 s. That gives 26.2 Mbit/s.' },
        { q: 'A client sends 1,200 bytes, and the first one has the number 5001. Which acknowledgement number comes back if all arrive?', n: 6201, calc: '5001 + 1200', why: 'The acknowledgement names the next byte that is expected: 5001 + 1200 = 6201.' },
        { q: 'You connect to port 8080 of a server and get an RST immediately. What do you conclude?', a: ['The computer answers, but no program listens on this port', 'The computer is switched off or its cable is unplugged', 'The packet was lost and will be sent again'], why: 'A switched-off computer cannot answer at all. RST is an active refusal, so the way to the server works.' },
        { q: 'Which data suits UDP best?', a: ['The sound of a running phone call', 'The transfer of an invoice, because it is short', 'The nightly copy of a database'], why: 'Late sound is worthless, and a small gap can be hidden. An invoice and a database must arrive completely.' },
        { q: 'A download from far away is slow, and the capture shows 2% lost segments. Why does this hurt so much?', a: ['TCP repeats them and also lowers its sending rate', 'TCP starts the whole file again after each loss', 'The lost 2% are missing in the file, so the program waits for them'], why: 'TCP repeats only the lost parts. The larger effect is that it takes loss as a sign of overload and slows down.' },
      ],
      projects: ['network-doctor', 'capture-casebook'],
      completion: ['You can draw a handshake with numbers and explain RST and silence', 'You scored at least 70% in the assessment'],
      bridge: 'You now know what should happen at each stage, and the next module turns this knowledge into an order of tests.',
      replaces: [],
    },
    {
      key: 'troubleshooting-by-layers',
      title: 'Find a fault layer by layer',
      why: 'A fixed order of tests finds a fault in minutes, while changing settings at random often adds a second one.',
      hours: 7,
      after: ['dhcp-and-dns', 'tcp-and-udp'],
      objectives: ['Place protocols and faults on the layers of the two models', 'Choose a starting point for the search', 'Run a series of tests from cable to application', 'Write a ticket that another person can continue'],
      topics: ['OSI model', 'TCP/IP model', 'Bottom-up and divide in the middle', 'Test commands', 'Tickets'],
      terms: {
        'Layer': 'One stage of the network with its own task, which uses the stage below it.',
        'OSI model': 'A model with seven layers that gives professionals common words.',
        'TCP/IP model': 'The simpler model with four layers that the internet really uses.',
        'Symptom': 'What the user sees, which is not yet the cause.',
        'Scope': 'Who and what is affected, and who is not.',
        'Ticket': 'The written record of a fault, its tests and its solution.',
      },
      lesson: [
        ['Two models, one idea', [
          'You have met cables, frames, addresses, ports and names. Each of them is a layer that relies on the layer below. The OSI model counts seven layers, the TCP/IP model four. Professionals use the OSI numbers as short words. "A layer 2 problem" means something about frames, switches or MAC addresses.',
          'Nothing in the network checks these numbers. They are a map for people. Layers 5 and 6 have hardly any devices of their own, and the tasks are done inside the application. For your tests, layers 1, 2, 3, 4 and 7 matter.',
        ], { lang: 'text', code: `
OSI layer        TCP/IP model   You find there           Typical fault
7 application    application    HTTP, DNS, DHCP          name not found, error page
6 presentation   application    data formats, TLS        certificate has expired
5 session        application    sign-in, long sessions   session breaks off
4 transport      transport      TCP, UDP, ports          port closed or filtered
3 network        internet       IP, routers, ICMP        wrong mask, missing route
2 data link      link           Ethernet, Wi-Fi, MAC     wrong VLAN, loop
1 physical       link           cable, fibre, radio      broken plug, weak signal
` }],
        ['Where to start', [
          'Ask two questions first. Who is affected, and what changed? If one laptop fails and its neighbour works, the fault is near the laptop. If a whole floor fails, look at the switch or the line of that floor.',
          'From the bottom up is the safe way: cable, address, gateway, name, application. It suits a single dead computer. From the top down suits a single program that fails while others work. Dividing in the middle is usually the fastest. Ping the gateway first. One test then clears either the lower layers or shows that the fault sits there.',
        ]],
        ['The tests in order', [
          'These commands walk upwards. They need a real network, so no output is shown here. Read them as questions. Is the link up? Do I have an address? Does the gateway answer? Does an address on the internet answer? Is the name translated? Is the port open? Does the application answer?',
          'On Windows, "ipconfig /all", "ping", "nslookup" and "Test-NetConnection www.example.org -Port 443" do the same work. Remember that some servers do not answer to ping. A failed ping alone proves nothing, so test the port as well.',
        ], { lang: 'bash', run: false, code: `
ip link show eth0                    # layer 1 and 2: is the link up?
ip addr show eth0                    # layer 3: is there an address?
ping -c 3 192.168.10.1               # the gateway
ping -c 3 9.9.9.9                    # a public DNS server on the internet
dig +short www.example.org           # the name
nc -vz www.example.org 443           # layer 4: is the port open?
curl -sI https://www.example.org     # layer 7: does the server answer?
` }],
        ['From test results to a cause', [
          'The first failed test points to the layer. The program does this for three tickets, where Y means that the test passed and N that it failed. In room 12 the gateway does not answer, although the computer has an address. In the office only names fail. In the shop everything works except one port.',
          'Look at the last case. Many beginners would restart the router now. But five of six tests passed, so the way to the server is fine. Ask the person who runs the server or the firewall, and show the results.',
        ], { lang: 'python', code: `
tests = ["cable or Wi-Fi link", "own address (DHCP)", "local network or gateway",
         "router or provider line", "DNS server", "firewall or server program"]
tickets = {"room 12": "YYNNNN", "office": "YYYYNN", "shop": "YYYYYN"}
for place, results in tickets.items():
    position = results.index("N")
    print(f"{place:8} passed {position} of 6, check: {tests[position]}")
` }],
        ['Change one thing, write everything down', [
          'Change only one thing at a time and test again. If it did not help, undo it. Otherwise you will never know what solved the fault, and an unfinished experiment stays in the network.',
          'A good ticket saves the next person an hour. It contains the symptom in the words of the user, the scope, the time, each test with its result, the change and the proof that it works now. "Fixed it" is not a record. The sample shows a useful one.',
        ], { lang: 'text', code: `
09:12  Symptom: "Email does not open", room 12, one PC, since this morning
09:15  Neighbour PC works. Link up, address 10.4.12.31/24, gateway no answer
09:18  ip neigh: 10.4.12.1 FAILED. Port 14 on the switch is in VLAN 30, not 12
09:20  Port 14 moved to VLAN 12. Ping to gateway 1 ms, mail opens
09:22  Cause: PC was moved to another socket yesterday. Socket plan updated
` }],
      ],
      example: 'At a provider, the first level of support works through the same seven questions with every caller. Most faults end at the first three, and the engineers get only tickets where these results are already written down.',
      resources: {
        'linux-journey': 'Practise the lessons about network troubleshooting until you can use the commands without looking them up.',
        'netacad-networking-basics': 'Use the part on layers and protocols to test whether you can place each protocol on its layer.',
      },
      exercises: [
        ['Break your own network in three ways, for example with a wrong DNS server, a wrong gateway and an unplugged cable. Run all tests each time and note the first failure.', 'Each fault gives a different first failure, and it agrees with the table in the lesson.', 'Write down the correct settings before you start.'],
        ['Put these into the right layer: ARP, port 443, a CRC error, an expired certificate, a missing route, a weak radio signal.', 'Layer 2, 4, 2, 6, 3 and 1. You can say why a CRC error is seen on layer 2 but usually caused on layer 1.'],
        ['Write a ticket for a fault that you or your family had, with symptom, scope, tests, cause and proof.', 'Another person can repeat your tests from the ticket alone.'],
      ],
      tools: ['python'],
      otherTools: ['ping, dig, nc and curl'],
      skills: ['Structured troubleshooting', 'OSI and TCP/IP models', 'Ticket writing'],
      quiz: [
        { q: 'A colleague calls something "a layer 3 problem". What does he mean?', a: ['A wrong address, mask or route', 'A cable that is too long for the speed that the port should reach', 'A program that does not answer on its port'], why: 'Layer 3 is the network layer with IP addresses and routing. Cables are layer 1, and ports belong to layer 4.' },
        { q: 'The gateway answers, 9.9.9.9 answers, but www.example.org cannot be found. Where is the fault?', a: ['In the DNS server or its setting', 'In the cable, because the name is lost on the way', 'In the web server of example.org'], why: 'The two pings show that layers 1 to 3 work. The web server was not even contacted, because its address is unknown.' },
        { q: 'One PC in a room of 20 has no network. The others work. Which starting point is sensible?', a: ['The cable, socket and settings of this PC', 'The router of the building, because all traffic passes it', 'The line of the provider'], why: 'The scope excludes everything that the 19 others use as well.' },
        { q: 'Ping to a web server fails, but "nc -vz server 443" succeeds. What is true?', a: ['The server is reachable and does not answer to ping', 'The server is down, and nc shows an old result from its cache', 'The route to the server is missing'], why: 'A successful connection on layer 4 needs working layers 1 to 3. Many administrators filter ping on purpose.' },
        { q: 'You changed the DNS server, the cable and the driver, and now it works. What is the problem with this?', a: ['You do not know the cause, so you cannot prevent it next time', 'Three changes always leave the computer less stable than before', 'The user will not believe you'], why: 'One change at a time shows the cause. Now two unnecessary changes also remain in place.' },
      ],
      projects: ['network-doctor'],
      completion: ['You found three faults that you built yourself with a fixed order of tests', 'You scored at least 70% in the assessment'],
      bridge: 'You can operate one small network now, and the next level begins with dividing a larger one into parts.',
      replaces: ['networking-m1'],
    },
  ],
  projects: [
    {
      key: 'network-doctor', title: 'A first-aid program that names the broken layer', hours: 12,
      problem: 'Relatives and colleagues call you with "the internet is broken", and you cannot see their screen. You write a program that they start with one command. It tests every layer and prints one sentence that says where the fault is.',
      useCase: 'Support teams ship such tools to users, because a clear report shortens the first call from twenty minutes to two.',
      skills: ['Python and sockets', 'Structured troubleshooting', 'Testing with real faults'], tools: ['python', 'vscode', 'git'], otherTools: ['ping'],
      materials: 'One computer with Python 3.12 or newer and your own network. Only the standard library is needed: subprocess, socket, ipaddress, time and json. For the fault tests you need a second network, for example a phone hotspot, or a free virtual machine.',
      requires: ['troubleshooting-by-layers', 'dhcp-and-dns', 'tcp-and-udp'],
      steps: [
        ['Define the tests', 'Write a table with 7 tests: link and own address, address not from 169.254.0.0/16, gateway answers, two public addresses answer, a name is resolved, a TCP connection to port 443, an HTTPS answer. Give each test a time limit of 3 seconds.'],
        ['Read the settings', 'Find address, prefix and gateway with "ip -j addr" and "ip -j route" on Linux, or with "ipconfig" on Windows. Support one system well. Print a clear message on every other system.'],
        ['Write the test functions', 'Each function returns three things: passed or not, the time in milliseconds and a short detail. A failed test must never stop the program. Catch timeouts and errors.'],
        ['Turn results into a sentence', 'Write the rules that translate the first failure into plain words, for example: "Your computer reaches the router, but the router does not reach the internet. Restart the router, then call the provider."'],
        ['Save a report', 'Write all results with the time into a JSON file and print a table of at most 12 lines. Hide the MAC address and the public address in the file.'],
        ['Create eight faults', 'Build these faults on your own devices: Wi-Fi off, wrong gateway, wrong DNS server, wrong mask, router without provider line, blocked port 443, a website that does not exist, and a very slow line. Run the program for each one.'],
        ['Measure how good it is', 'Compare the output with the real fault in a table. Correct the rules until at least 7 of 8 faults are named correctly. Explain the remaining one.'],
        ['Let somebody else use it', 'Give it to one person without network knowledge. Watch without helping, and rewrite every sentence that this person does not understand.'],
      ],
      deliverables: ['The program with a README and one start command', 'Eight saved reports, one for each fault', 'The table of real faults and named faults', 'Notes from the test with another person'],
      expected: 'With an unplugged provider line, the program finishes in less than 20 seconds and says that the router answers but nothing behind it does. At least 7 of the 8 faults are named correctly.',
      rubric: [
        ['Correct diagnosis', 35, 'At least 7 of 8 real faults lead to the right sentence, shown by saved reports'],
        ['Robust program', 25, 'No fault makes it crash or hang, and it always ends within 30 seconds'],
        ['Understandable text', 20, 'A person without network knowledge can say what to do next'],
        ['Structure and documentation', 20, 'One function per test, a README with the order of tests, and at least 6 commits'],
      ],
      mistakes: ['Testing only with ping. Some networks block it, so confirm with a TCP connection', 'Testing the name first. Then a DNS fault and a dead line look the same. Test an address before a name', 'No time limit, so that the program seems frozen exactly when the network is broken'],
      extensions: ['Repeat the tests every minute and record when the connection fails and returns', 'Add the IPv6 tests after you have finished the IPv6 module'],
      documentation: 'The README lists the tests in their order, the meaning of each result, and the systems on which you tried the program.',
      portfolio: 'Show one report next to the photo or description of the real fault. The table with 8 faults is stronger proof than the code.',
      interview: 'Explain why the order of the tests matters, and describe the fault that your program could not name.',
      safety: 'Test only your own devices and networks. Reports contain addresses and network names, so ask before you store or publish the report of another person.',
    },
  ],
};
