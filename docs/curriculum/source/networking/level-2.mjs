export default {
  goal: 'Divide a network into subnets and VLANs for IPv4 and IPv6, connect them with routes, and prove with a capture what really happens.',
  modules: [
    {
      key: 'subnetting',
      title: 'Cut an IPv4 network into subnets',
      why: 'Every design, firewall rule and routing table uses prefixes, and an error of one bit cuts people off or opens a door.',
      hours: 10,
      after: ['ipv4-and-arp'],
      objectives: ['Calculate network, broadcast and usable range of any prefix by hand', 'Choose the smallest prefix for a number of devices', 'Divide a block into subnets of different sizes', 'Combine neighbouring subnets into one route'],
      topics: ['Prefix and size', 'Block size method', 'Subnets of different sizes', 'Summary routes', 'Room for growth'],
      terms: {
        'Subnet': 'A part of a larger address block that forms its own network.',
        'Network address': 'The first address of a subnet, which names the subnet itself.',
        'Broadcast address': 'The last address of a subnet, which means all devices in it.',
        'Block size': 'The distance between two neighbouring subnets in the last changed number.',
        'VLSM': 'Dividing a block into subnets of different sizes.',
        'Summary route': 'One route that covers several neighbouring subnets.',
      },
      lesson: [
        ['How many devices fit', [
          'A company with one large network has a problem: every broadcast reaches everybody, and no firewall stands between the guests and the salaries. So you divide the address block. A prefix of /26 leaves 32 - 26 = 6 bits for devices. Six bits allow 2 x 2 x 2 x 2 x 2 x 2 = 64 combinations.',
          'Two of them are taken. The first address names the subnet, and the last one is the broadcast address. So 62 remain. Each step in the prefix halves or doubles the size. Learn the table that the program prints. One exception is useful: a line between two routers may use /31, where both addresses count.',
        ], { lang: 'python', code: `
for prefix in (24, 25, 26, 27, 28, 29, 30):
    total = 2 ** (32 - prefix)
    print(f"/{prefix}: {total:3} addresses, {total - 2:3} for devices")
` }],
        ['The block size method', [
          'In which subnet lies 10.20.30.77/27? The mask of /27 ends with 224, because 128 + 64 + 32 = 224. The block size is 256 - 224 = 32. The subnets start at 0, 32, 64, 96 and so on. 77 lies between 64 and 96. So the subnet is 10.20.30.64/27, its broadcast address is .95, and devices use .65 to .94.',
          'The same works in the third number. For 172.16.45.200/20 the mask is 255.255.240.0, and the block size is 256 - 240 = 16. The blocks start at 0, 16, 32 and 48. 45 lies in the block from 32 to 47. The program confirms both results.',
        ], { lang: 'python', code: `
import ipaddress
for text in ("10.20.30.77/27", "172.16.45.200/20"):
    net = ipaddress.ip_interface(text).network
    print(text, "->", net)
    print("  first", net[1], " last", net[-2], " broadcast", net[-1])
` }],
        ['Largest first', [
          'You have 192.168.40.0/24 for a small college: 120 student PCs, 50 staff PCs, 25 servers and one line between two routers. Four equal parts of 62 places would be too small for the students. So use different sizes, and start with the largest. Then every subnet automatically begins at a valid border.',
          'The program doubles the size until the group fits. Notice the servers: 25 devices need /27, because /28 has only 14 places. The addresses from .228 on stay free for later.',
        ], { lang: 'python', code: `
import ipaddress
groups = {"students": 120, "staff": 50, "servers": 25, "router line": 2}
start = int(ipaddress.ip_address("192.168.40.0"))
for name, devices in sorted(groups.items(), key=lambda g: -g[1]):
    size = 4
    while size - 2 < devices:
        size *= 2
    net = ipaddress.ip_network((start, 33 - size.bit_length()))
    print(f"{name:12}{str(net):19} {size - 2:3} places for {devices}")
    start += size
` }],
        ['Many subnets, one route', [
          'Routers far away do not need every detail. The four networks 10.8.0.0/24 to 10.8.3.0/24 share their first 22 bits, so one route to 10.8.0.0/22 covers them all. This keeps routing tables small and calm.',
          'It works only at the right border. A block of four must start at a multiple of four. The second line starts at 10.8.1.0, and three routes remain. So give each building or city a whole block from the beginning, and you can summarise it later.',
        ], { lang: 'python', code: `
import ipaddress
def summary(first, count):
    nets = [ipaddress.ip_network(f"10.8.{i}.0/24") for i in range(first, first + count)]
    return [str(n) for n in ipaddress.collapse_addresses(nets)]
print(summary(0, 4))
print(summary(1, 4))
` }],
        ['A plan that survives five years', [
          'Leave room. If 50 people work in an office today, a subnet for 62 is full after two new teams with phones. Plan 50% more than today, and never cut a plan so tightly that no block remains.',
          'Use a pattern that people can read. In 10.site.vlan.0/24, the address 10.3.20.57 says "site 3, VLAN 20" at first sight. Avoid 192.168.0.0/24 and 192.168.1.0/24 in companies. Nearly every home router uses them, and then a tunnel from home to the office finds the same network on both sides.',
        ]],
      ],
      example: 'Two hospitals merge, and both use 10.0.0.0/16. For months, engineers have to translate addresses between them, because nobody wrote down an address plan that leaves space for others.',
      resources: {
        'netacad-networking-basics': 'Use the exercises about IPv4 addresses and masks as extra practice for the block size method.',
        'netbox': 'Look at how prefixes and addresses are recorded, and compare it with a plan in a spreadsheet.',
      },
      exercises: [
        ['Calculate by hand the network, the first and last device and the broadcast address of 10.1.1.150/28, 192.168.5.200/26, 172.20.100.9/22 and 10.99.7.7/30.', 'The networks are 10.1.1.144, 192.168.5.192, 172.20.100.0 and 10.99.7.4. The program confirms the rest.'],
        ['Divide 10.50.0.0/22 for 400 Wi-Fi devices, 100 PCs, 60 phones, 20 cameras and 3 router lines.', 'No subnets overlap, everything fits, and at least one /26 stays free.', '400 devices need /23.'],
        ['Write a program that asks for a random address with a prefix from /17 to /30 and checks your answer. Solve 30 tasks.', 'You reach 27 of 30 right answers, with less than one minute for each.'],
        ['Find the smallest summary route for 10.64.16.0/24 to 10.64.23.0/24.', 'The result is 10.64.16.0/21, because eight networks start at a multiple of eight.'],
      ],
      tools: ['python'],
      skills: ['Subnetting', 'Address planning', 'Route summarisation'],
      quiz: [
        { q: 'How many devices fit into a subnet with the prefix /23?', n: 510, calc: '2 ** (32 - 23) - 2', unit: 'devices', why: '9 bits remain for devices. 2 to the power of 9 is 512, and two addresses are reserved.' },
        { q: 'What is the last number of the network address of 10.1.1.150/28?', n: 144, calc: '150 // 16 * 16', why: 'The block size of /28 is 16. The blocks start at 128, 144 and 160, so 150 lies in the block 144.' },
        { q: 'A network needs 300 addresses for devices. What is the longest prefix, so the smallest subnet, that is enough? Give the number after the slash.', n: 23, calc: '32 - ceil(log2(300 + 2))', why: '/24 has 254 places, which is too few. /23 has 510.' },
        { q: 'How many subnets of the size /27 fit into one /24?', n: 8, calc: '2 ** (27 - 24)', unit: 'subnets', why: 'Three more bits belong to the network part, and 2 x 2 x 2 = 8.' },
        { q: 'You assign /28 subnets first and a /25 at the end, and the /25 does not fit, although 140 addresses are free. Why?', a: ['The free addresses do not contain a block that starts at 0 or 128', 'A /25 needs 256 addresses, and only 140 of them are left', 'Subnets of different sizes are not allowed inside one /24'], why: 'A /25 has 128 addresses and must begin at a multiple of 128. That is why the largest subnets go first.' },
      ],
      projects: ['campus-address-plan'],
      completion: ['You solve a subnet task with any prefix by hand in less than one minute', 'You scored at least 70% in the assessment'],
      bridge: 'IPv4 forces you to save every address, and the next module shows a protocol where the size of a subnet is no longer the question.',
      replaces: ['networking-m2'],
    },
    {
      key: 'ipv6',
      title: 'IPv6 addresses and subnets',
      why: 'IPv6 already runs on most computers in your network, so you have to plan, route and filter it, whether you wanted it or not.',
      hours: 7,
      after: ['subnetting', 'dhcp-and-dns'],
      objectives: ['Write an IPv6 address in its short form', 'Divide a /48 into networks', 'Recognize the address types', 'Explain how a device gets its address', 'Run IPv4 and IPv6 side by side safely'],
      topics: ['Notation', 'Prefix sizes', 'Link-local and global addresses', 'Neighbour discovery', 'Dual stack'],
      terms: {
        'IPv6': 'The newer version of the Internet Protocol with addresses of 128 bits.',
        'Link-local address': 'An address from fe80::/10 that every IPv6 device has and that works only on its own network.',
        'Global address': 'An address that is unique and reachable worldwide.',
        'Router advertisement': 'The message with which a router announces the prefix and itself.',
        'SLAAC': 'The method by which a device builds its own address from the announced prefix.',
        'Dual stack': 'IPv4 and IPv6 run at the same time on the same devices.',
      },
      lesson: [
        ['Write 128 bits short', [
          'IPv4 has about 4.3 billion addresses, fewer than there are people. IPv6 uses 128 bits, written as eight groups of four hexadecimal digits. Two rules shorten them. You drop zeros at the front of a group. And you replace one row of zero groups with two colons, only once in an address.',
          'So 2001:0db8:0040:0110:0000:0000:0000:0025 becomes 2001:db8:40:110::25. If two colons stood there twice, nobody could tell how many groups are missing at which place. The program converts in both directions.',
        ], { lang: 'python', code: `
import ipaddress
long_form = "2001:0db8:0040:0110:0000:0000:0000:0025"
print(ipaddress.ip_address(long_form).compressed)
print(ipaddress.ip_address("fe80::1").exploded)
` }],
        ['Every network gets a /64', [
          'With IPv6 you do not count devices. Every normal network gets a /64, whether it holds three printers or three thousand phones. An organisation often receives a /48 from its provider. Between 48 and 64 lie 16 bits, so it can build 65,536 networks. A home often gets a /56, which is enough for 256.',
          'The fourth group is free for your own plan. Many engineers write the VLAN number there with the same digits. Then 2001:db8:40:110::/64 belongs to VLAN 110, and nobody needs a table to see it.',
        ], { lang: 'python', code: `
import ipaddress
for size in (48, 56):
    print(f"/{size} holds {2 ** (64 - size):,} networks")
site = ipaddress.ip_network("2001:db8:40::/48")
for vlan in (10, 110):
    net = ipaddress.ip_network(f"2001:db8:40:{vlan}::/64")
    print("VLAN", vlan, net, net.subnet_of(site))
` }],
        ['One card, several addresses', [
          'An IPv6 device normally has more than one address. The link-local address starts with fe80 and works only on its own cable. Routers use it as next hop. Global addresses start with 2 or 3 and work worldwide. Addresses that start with fd are for private use inside a company.',
          'There are no broadcasts any more. Messages for many devices go to a group whose address starts with ff. For example, ff02::1 means all devices on this network. The program finds the type from the first bits.',
        ], { lang: 'python', code: `
import ipaddress
kinds = {"fe80::/10": "only on this link", "fc00::/7": "private, inside the company",
         "ff00::/8": "a group of devices", "2000::/3": "worldwide"}
for text in ("2001:db8:40:110::25", "fe80::3e52:82ff:fe0a:9fe1", "fd12:3456:789a:10::5", "ff02::1"):
    for prefix, meaning in kinds.items():
        if ipaddress.ip_address(text) in ipaddress.ip_network(prefix):
            print(f"{text:26} {meaning}")
` }],
        ['Addresses without a server', [
          'The router regularly announces: "The prefix here is 2001:db8:40:110::/64, and I am the way out." The device adds 64 bits of its own, usually random and changed from time to time. Then it checks that nobody else has this address. This is SLAAC. A DHCPv6 server is possible too, but not required.',
          'ARP is gone as well. A device asks a small group instead of everybody, with messages of the protocol ICMPv6. So never block all of ICMPv6 in a firewall. Neighbours would not find each other. Large packets would also vanish, because IPv6 routers do not split them. They report "packet too big", and this report must arrive.',
        ]],
        ['Two protocols side by side', [
          'Most networks run both versions. DNS returns an A and an AAAA record, and the program prefers IPv6 if it works. If it works badly, users see a short delay before each page, and then IPv4 takes over. Such a fault is easy to miss. Test both separately with "ping -4" and "ping -6".',
          'The most dangerous mistake is to forget it. An administrator closes port 22 for IPv4, but the same server has a global IPv6 address, and there the port stays open. Write each firewall rule for both. In a URL, an IPv6 address stands in brackets: https://[2001:db8:40::80]:8443.',
        ]],
      ],
      example: 'A scan from outside finds the open web page of a security camera, although the firewall blocks it. The rule covers only IPv4, and the camera has quietly built itself a global IPv6 address.',
      resources: {
        'cnp3': 'Read the part on IP version 6 and compare its header with the one of version 4.',
        'openwrt': 'Look for the IPv6 pages to see which parts a small router announces and forwards.',
      },
      exercises: [
        ['Shorten five addresses by hand and expand five others. Let Python check them.', 'All ten agree, and you never used two colons twice.', 'A single group 0000 becomes 0.'],
        ['List all IPv6 addresses of your computer and name the type of each one.', 'You find at least one address that starts with fe80, even if your provider offers no IPv6.', 'Use "ip -6 addr" or "ipconfig".'],
        ['Plan the /48 of a company with 4 sites and 12 VLANs per site, so that each site can be summarised.', 'Each site has its own /52 or /56, and one line of your table shows the prefix for site 3, VLAN 20.'],
      ],
      tools: ['python'],
      skills: ['IPv6 addressing', 'Dual-stack operation'],
      quiz: [
        { q: 'A branch office receives a /56. How many networks of the size /64 can it build?', n: 256, calc: '2 ** (64 - 56)', unit: 'networks', why: '64 - 56 = 8 bits are free for networks, and 2 to the power of 8 is 256.' },
        { q: 'Which short form of 2001:0db8:0000:0000:00a0:0000:0000:0001 is correct?', a: ['2001:db8::a0:0:0:1', '2001:db8::a0::1', '2001:db8::a:0:0:1'], why: 'Two colons may appear only once. Only zeros at the front are dropped, so 00a0 becomes a0 and not a.' },
        { q: 'An administrator blocks all ICMPv6 on the firewall "for security". What happens?', a: ['Some connections hang, because the report about too large packets is lost', 'Nothing, because ICMPv6 is only used by ping and carries no data', 'IPv6 becomes faster, because fewer packets are checked'], why: 'IPv6 routers do not split packets. Without the report, the sender never learns that it must send smaller ones.' },
        { q: 'A computer has only an IPv6 address that starts with fe80. What can it do?', a: ['Talk to devices on the same network, but not beyond the router', 'Reach the whole internet, because every IPv6 address is unique worldwide', 'Nothing at all until a DHCPv6 server gives it an address'], why: 'Link-local addresses are never forwarded. The global address is missing because no router announced a prefix.' },
        { q: 'How large should the subnet for a meeting room with 12 devices be in IPv6?', a: ['/64, as for every normal network', '/124, because 16 addresses are enough for 12 devices and none are wasted', '/120'], why: 'Automatic addressing expects 64 bits for the device. Saving addresses is no goal in IPv6.' },
      ],
      projects: ['campus-address-plan'],
      completion: ['You can plan a /48 for several sites and write the prefixes without a tool', 'You scored at least 70% in the assessment'],
      bridge: 'You can cut address blocks on paper, and VLANs now separate the networks on the real switches.',
      replaces: ['networking-m2'],
    },
    {
      key: 'vlans',
      title: 'Separate groups with VLANs',
      why: 'VLANs let one set of switches carry the networks of guests, phones, cameras and offices without mixing them.',
      hours: 9,
      after: ['ethernet-frames', 'subnetting', 'dhcp-and-dns'],
      objectives: ['Explain what a VLAN separates', 'Read the tag in a frame', 'Configure access ports, trunks and routing between VLANs', 'Find a trunk whose two ends do not agree'],
      topics: ['Broadcast domain', 'Access port', 'Trunk and 802.1Q tag', 'Routing between VLANs', 'DHCP relay'],
      terms: {
        'VLAN': 'A virtual local network: ports of one or several switches that behave like a switch of their own.',
        'Broadcast domain': 'All devices that receive the same broadcasts.',
        'Access port': 'A port for one end device, which belongs to one VLAN.',
        'Trunk': 'A link that carries several VLANs, each frame marked with its number.',
        'Tag': 'Four extra bytes in the frame that contain the VLAN number.',
        'Native VLAN': 'The VLAN of those frames that cross a trunk without a tag.',
        'DHCP relay': 'A router function that forwards DHCP questions to a server in another network.',
      },
      lesson: [
        ['One switch, several networks', [
          'An office has 40 staff PCs, 10 phones and a Wi-Fi for guests. Without VLANs, a guest can see the broadcasts of all staff PCs. Separate switches for each group would cost too much. With VLANs you give each port a number, and the switch forwards frames only between ports with the same number.',
          'Each VLAN is a broadcast domain of its own and gets its own subnet. Numbers from 1 to 4094 are allowed. VLAN 1 is the default on many switches, so new ports end up there. Do not use it for anything important.',
        ]],
        ['The tag on a trunk', [
          'Two switches need only one cable between them, a trunk. To keep the groups apart, the sender adds four bytes to each frame. The first two are 8100 and say "a tag follows". The other two contain a priority from 0 to 7 and the VLAN number.',
          'The program builds the tag for VLAN 20 with priority 5. Then it reads a received value, 6064, and finds VLAN 100 with priority 3. A normal PC does not expect a tag. So the switch removes it before the frame leaves an access port.',
        ], { lang: 'python', code: `
vlan, priority = 20, 5
tag = (0x8100 << 16) | (priority << 13) | vlan
print(f"tag for VLAN {vlan}: {tag:08x}")
received = 0x6064
print("received: VLAN", received & 0x0FFF, "priority", received >> 13)
` }],
        ['Configure the ports', [
          'The sample uses the command style of Cisco switches, which several other makers copy. Port 14 belongs to a desk in VLAN 20. The port on top connects to the next switch. It carries only the VLANs that are needed there.',
          'Frames without a tag on a trunk belong to the native VLAN. Set it to an unused number, here 999, on both sides. Then an unmarked frame cannot reach a real network by accident.',
        ], { lang: 'text', code: `
vlan 20
 name STAFF
interface GigabitEthernet1/0/14
 description Room 12, desk 3
 switchport mode access
 switchport access vlan 20
interface TenGigabitEthernet1/1/1
 description Trunk to floor 2
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30
` }],
        ['The way from one VLAN to another', [
          'A PC in VLAN 20 cannot reach a printer in VLAN 30 through the switch alone. It needs a router. Many switches contain one and are then called layer 3 switches. You create an interface for each VLAN, and its address is the default gateway of this group. Here you can also filter who may talk to whom.',
          'DHCP questions are broadcasts and stop at this interface. The line "ip helper-address" makes it forward them to a central server. It adds its own address, 10.3.20.1. From this the server sees which pool it has to use.',
        ], { lang: 'text', code: `
interface Vlan20
 description Gateway for STAFF
 ip address 10.3.20.1 255.255.255.0
 ip helper-address 10.3.10.5
interface Vlan30
 description Gateway for PRINTERS
 ip address 10.3.30.1 255.255.255.0
` }],
        ['When both ends do not agree', [
          'Most VLAN faults look strange: one group works and another does not, over the same cable. Then compare the two ends of the trunk. The program does this with two lists. VLAN 20 exists only on the left, so staff on floor 2 are cut off. VLAN 40 exists only on the right.',
          'The native VLANs differ as well, 999 and 1. Frames without a tag then change from one VLAN into another, which mixes networks silently. Check in this order: is the port in the right VLAN, does the VLAN exist on every switch, and does every trunk carry it?',
        ], { lang: 'python', code: `
left = {"allowed": {10, 20, 30}, "native": 999}
right = {"allowed": {10, 30, 40}, "native": 1}
print("works on both sides:", sorted(left["allowed"] & right["allowed"]))
print("missing on the right:", sorted(left["allowed"] - right["allowed"]))
print("missing on the left:", sorted(right["allowed"] - left["allowed"]))
print("same native VLAN:", left["native"] == right["native"])
` }],
      ],
      example: 'After new phones arrive, they work on the ground floor but get no address upstairs. Somebody created the VLAN for phones on all switches and forgot to allow it on one trunk.',
      resources: {
        'openwrt': 'Look for the pages about VLANs and switch configuration, and see how a cheap router tags frames.',
        'mininet': 'Build two switches with four hosts and put the hosts into two VLANs.',
      },
      exercises: [
        ['Draw two switches with a trunk and the VLANs STAFF, GUEST and CAMERA. Mark for each cable whether frames are tagged.', 'Only the trunk and the link to a router or an access point with several networks carry tags.'],
        ['Calculate the tag of 4 bytes for VLAN 300 with priority 0 by hand, then with the program.', 'You get 8100012c.', '300 is 0x12c.'],
        ['Extend the last program so that it compares a chain of five switches and names every VLAN that is interrupted, with the place.', 'If you remove VLAN 30 on one trunk in the middle, the program names exactly this trunk.'],
        ['Build two VLANs in a free lab, for example with Linux bridges or a router with OpenWrt, and show that a ping between them fails without a router.', 'The ping works inside each VLAN, fails between them, and works after you add routing.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['Mininet or a router with OpenWrt'],
      skills: ['VLAN design', 'Trunk configuration', 'Inter-VLAN routing'],
      quiz: [
        { q: 'A tag contains the bytes a0 1e after 8100. Which VLAN is it?', n: 30, calc: '0xa01e & 0x0fff', why: 'The last 12 bits hold the VLAN number: 0x01e = 30. The digit a in front contains the priority 5.' },
        { q: 'Staff on both floors reach each other, but the cameras on floor 2 do not reach their recorder on floor 1. Both use the same trunk. What do you check first?', a: ['Whether the camera VLAN is allowed on both ends of the trunk', 'Whether the cable between the floors is damaged, because camera pictures need more data', 'The DNS server'], why: 'The cable works for staff. A trunk decides for each VLAN whether it passes.' },
        { q: 'Which device lets a PC in VLAN 20 reach a printer in VLAN 30?', a: ['A router or a layer 3 switch', 'A second trunk between the two switches', 'A longer mask on the PC, so that both networks look like one'], why: 'Different VLANs are different networks. A switch on layer 2 never passes frames between them.' },
        { q: 'A company has 6 VLANs with at most 200 devices each. How many addresses does a plan with one /24 per VLAN use in total?', n: 1536, calc: '6 * 256', unit: 'addresses', why: 'Each /24 has 256 addresses, and 6 x 256 = 1,536. A single /21 with 2,048 addresses covers this and leaves two /24 free.' },
        { q: 'PCs in the new VLAN 50 get no address, and the DHCP server stands in VLAN 10. The pool exists. What is missing?', a: ['A DHCP relay on the gateway of VLAN 50', 'A longer lease time for the new pool on the server', 'A native VLAN with the number 50'], why: 'The question is a broadcast and stays in VLAN 50. The gateway has to forward it to the server.' },
      ],
      projects: ['campus-address-plan', 'three-site-lab'],
      completion: ['You can find a VLAN that is missing on a trunk from the symptoms', 'You scored at least 70% in the assessment'],
      bridge: 'A gateway between VLANs already is a router, and the next module looks at how a router decides.',
      replaces: ['networking-m4'],
    },
    {
      key: 'static-routes',
      title: 'Routing tables and static routes',
      why: 'When a network cannot be reached, the answer stands in a routing table, on the way there or on the way back.',
      hours: 8,
      after: ['subnetting'],
      objectives: ['Read a routing table', 'Predict which route a packet takes', 'Find a missing way back', 'Build a routed lab on one computer'],
      topics: ['Routing table', 'Longest prefix match', 'Return path', 'Default and backup routes', 'Network namespaces'],
      terms: {
        'Route': 'An entry that says where packets for a prefix go.',
        'Routing table': 'All routes that a device knows.',
        'Longest prefix match': 'The rule that the most exact matching route wins.',
        'Static route': 'A route that a person has typed in.',
        'Metric': 'A number that decides between two routes to the same prefix; the lower one wins.',
        'TTL': 'A counter in the IP header that every router lowers by one, so that lost packets die. Do not mix it up with the time to live in DNS.',
      },
      lesson: [
        ['Read a table', [
          'A routing table is a list of prefixes with a next hop. The sample comes from a Linux PC. The second line was created by the system itself: the network 10.3.20.0/24 is connected directly. The third line is a static route. Packets for 10.8.0.0/16 go to a second router with the address 10.3.20.254.',
          'The first line is the default route. It matches everything and is used only when nothing else fits. On Windows, "route print" shows the same information, and on many routers the command is "show ip route".',
        ], { lang: 'text', code: `
$ ip route
default via 10.3.20.1 dev eth0 proto dhcp metric 100
10.3.20.0/24 dev eth0 proto kernel scope link src 10.3.20.57
10.8.0.0/16 via 10.3.20.254 dev eth0
` }],
        ['The most exact route wins', [
          'Several routes can match one address. Then the longest prefix wins, however the routes are ordered. For 10.8.5.9 three entries fit: the default route, 10.8.0.0/16 and 10.8.5.0/24. The last one is the most exact, so the packet goes to the firewall.',
          'You can use this on purpose. A summary route sends a whole region over the main line. One longer prefix sends a single subnet another way. It also explains accidents: somebody adds a /25 for a test and forgets it, and half of an office disappears.',
        ], { lang: 'python', code: `
import ipaddress
table = {"0.0.0.0/0": "provider", "10.8.0.0/16": "branch line", "10.8.5.0/24": "firewall"}
def next_hop(target):
    address = ipaddress.ip_address(target)
    fits = [ipaddress.ip_network(p) for p in table if address in ipaddress.ip_network(p)]
    best = max(fits, key=lambda net: net.prefixlen)
    return f"{target:12} {len(fits)} match, best {best}: {table[str(best)]}"
for target in ("10.8.5.9", "10.8.77.1", "203.0.113.80"):
    print(next_hop(target))
` }],
        ['Every packet needs a way back', [
          'Three routers stand in a row. A knows the way to the network behind C. But C does not know the network behind A. The packet arrives, the server answers, and the answer dies at C. On the PC it looks as if the server were dead.',
          'The program follows the packets. The way there works, and the way back stops with "no route". After C gets a default route to B, both directions work. So test from both ends. A traceroute from one side shows only half of the truth.',
        ], { lang: 'python', code: `
import ipaddress
routes = {"A": {"10.1.0.0/16": "here", "10.2.0.0/16": "B"},
          "B": {"10.1.0.0/16": "A", "10.2.0.0/16": "C"},
          "C": {"10.2.0.0/16": "here"}}
def walk(router, target):
    path = [router]
    while len(path) < 8:
        fits = [p for p in routes[router] if ipaddress.ip_address(target) in ipaddress.ip_network(p)]
        if not fits:
            return " > ".join(path) + ": no route"
        router = routes[router][max(fits, key=lambda p: int(p.split("/")[1]))]
        if router == "here":
            return " > ".join(path) + ": delivered"
        path.append(router)
    return " > ".join(path) + ": loop"
print(walk("A", "10.2.0.9"))
print(walk("C", "10.1.0.9"))
routes["C"]["0.0.0.0/0"] = "B"
print(walk("C", "10.1.0.9"))
` }],
        ['Backup routes and loops', [
          'You can enter two routes to the same prefix with different metrics. The one with the lower metric is used, and the other one waits. But a static route disappears only when its own interface goes down. If a switch stands in between and the router behind it dies, the route stays and packets vanish.',
          'If two routers point to each other, a packet circles. Each router lowers the TTL by one, and at 0 the packet is dropped. In a traceroute you see the same two addresses alternating. For more than a handful of routers, hand-made routes become a source of faults.',
        ]],
        ['A lab on one computer', [
          'Linux can create separate networks inside one machine, called namespaces. The script builds PC a, router r and PC b. It needs a real Linux system and administrator rights, so use a virtual machine. It was not run here.',
          'The first ping fails, although a, r and all cables are fine. PC b has no way back. The next line adds it, and the second ping works. Build this small lab by hand several times. You can test almost every later topic in the same way, without buying a device.',
        ], { lang: 'bash', run: false, code: `
for n in a r b; do ip netns add $n; ip -n $n link set lo up; done
ip link add a-r netns a type veth peer name r-a netns r
ip link add b-r netns b type veth peer name r-b netns r
ip -n a addr add 10.1.0.2/24 dev a-r; ip -n a link set a-r up
ip -n r addr add 10.1.0.1/24 dev r-a; ip -n r link set r-a up
ip -n r addr add 10.2.0.1/24 dev r-b; ip -n r link set r-b up
ip -n b addr add 10.2.0.2/24 dev b-r; ip -n b link set b-r up
ip netns exec r sysctl -w net.ipv4.ip_forward=1
ip -n a route add default via 10.1.0.1
ip netns exec a ping -c 2 -W 1 10.2.0.2     # no answer: b has no way back
ip -n b route add default via 10.2.0.1
ip netns exec a ping -c 2 -W 1 10.2.0.2     # works
` }],
      ],
      example: 'A new branch reaches the head office, but the accounting server never answers it. The server has two network cards, and its default route sends the answers out through the wrong one.',
      resources: {
        'linux-journey': 'Repeat the lessons on routing until you can read every column of the table.',
        'mininet': 'Use the walkthrough to build a small topology with hosts, and look at the routing table of each host.',
      },
      exercises: [
        ['Run the namespace script in a virtual machine. Then add a second router between r and b.', 'A ping from a to b works, and traceroute shows two routers.', 'Each router needs routes in both directions and ip_forward=1.'],
        ['Create a routing loop in the lab on purpose and watch it with traceroute.', 'Two addresses alternate until the maximum number of steps is reached.'],
        ['Take the table of your own PC and predict the next hop for five addresses. Check with "ip route get address".', 'All five predictions are right.'],
        ['Add a check to the walk program that finds all pairs of routers without a working way back.', 'For the first table of the lesson it reports exactly the direction from C to the network behind A.'],
      ],
      tools: ['python', 'virtualbox'],
      otherTools: ['Linux with iproute2'],
      skills: ['Routing', 'Linux networking', 'Lab building'],
      quiz: [
        { q: 'A table contains 0.0.0.0/0, 10.0.0.0/8, 10.4.0.0/16 and 10.4.8.0/21. Which prefix length wins for 10.4.17.5?', n: 16, calc: '16', why: '10.4.8.0/21 covers 10.4.8.0 to 10.4.15.255, so 10.4.17.5 lies outside. The next longest match is 10.4.0.0/16.' },
        { q: 'A PC sends a ping to a server in another network. A capture at the server shows question and answer, but the PC sees nothing. Where is the fault?', a: ['On the way back from the server to the PC', 'On the way from the PC to the server, because the ping has failed', 'In the network card of the server'], why: 'The server received the question and answered it. The routes in the other direction lose the answer.' },
        { q: 'traceroute shows 10.0.0.1, 10.0.0.2, 10.0.0.1, 10.0.0.2 and so on. What does this mean?', a: ['Two routers send the packet to each other', 'The line between the two routers is overloaded and repeats the packets', 'The target answers through two lines'], why: 'Each of the routers believes that the other one knows the way. Only the TTL ends the loop.' },
        { q: 'A packet starts with TTL 64 and passes 11 routers. Which TTL does the target see?', n: 53, calc: '64 - 11', why: 'Every router lowers the value by one: 64 - 11 = 53. So a TTL of 53 in a capture suggests 11 routers on the way.' },
        { q: 'Your static backup route does not take over when the far router dies. A switch stands between the two routers. Why?', a: ['The own interface stays up, so the first route remains in the table', 'The metric of the backup route is higher, so it can never be used', 'Static routes work only for directly connected networks'], why: 'The router notices only the state of its own interface. The switch keeps the link alive although the partner is gone.' },
      ],
      projects: ['three-site-lab'],
      completion: ['Your namespace lab with two routers works in both directions', 'You scored at least 70% in the assessment'],
      bridge: 'You can predict the path of a packet, and the next module lets you watch real packets and prove it.',
      replaces: ['networking-m4'],
    },
    {
      key: 'packet-analysis',
      title: 'Read a capture with Wireshark',
      why: 'When the network team and the software team blame each other, a capture shows who sent what and who made the others wait.',
      hours: 10,
      after: ['tcp-and-udp', 'dhcp-and-dns', 'static-routes'],
      objectives: ['Choose the right place for a capture', 'Write capture filters and display filters', 'Separate network time from server time', 'Recognize loss, a full receiver and a refused connection', 'Write a finding that others can check'],
      topics: ['Capture point', 'Capture and display filters', 'Response time', 'TCP warnings', 'Report'],
      terms: {
        'Capture': 'A recording of packets with the exact time of each one.',
        'Capture filter': 'Decides before the recording which packets are stored.',
        'Display filter': 'Decides after the recording which packets you see.',
        'Mirror port': 'A switch port that receives a copy of the traffic of another port.',
        'Duplicate ACK': 'A repeated acknowledgement, which says that a segment is missing.',
        'Zero window': 'A message of the receiver that its memory is full and the sender must wait.',
      },
      lesson: [
        ['Where to listen', [
          'A switch sends you only your own frames and the broadcasts. If you want to see the traffic of a server, record on the server itself, or ask for a mirror port. The place matters. Near the client you see what the user experiences. Near the server you see how fast the server answers. For hard cases, record at both ends at the same time.',
          'A capture can contain names, messages and passwords. Record only in your own network or with written permission. Store only what you need. The option "-s 128" of tcpdump keeps the first 128 bytes of each packet, which means the headers but not whole documents.',
        ], { lang: 'bash', run: false, code: `
# needs administrator rights; stop with Ctrl+C
tcpdump -i eth0 -s 128 -w slow.pcap host 10.3.10.8 and port 80
` }],
        ['Filters are half of the work', [
          'One minute on a busy PC gives thousands of packets. A display filter shows the interesting ones. You can combine conditions with && and ||. A useful habit: right-click a packet and follow its stream, and Wireshark hides all other connections.',
          'The list contains filters for daily work. The first one shows one conversation. The second one shows only the first packet of each new connection. If many of them have no answer, a firewall or a dead server is likely. The third one finds DNS answers with an error.',
        ], { lang: 'text', code: `
ip.addr == 10.3.10.8 && tcp.port == 443        one server and one service
tcp.flags.syn == 1 && tcp.flags.ack == 0       connection attempts
dns.flags.rcode != 0                           DNS answers with an error
tcp.analysis.retransmission                    repeated segments
tcp.analysis.zero_window                       receiver cannot keep up
http.time > 1                                  answers slower than one second
` }],
        ['Who makes the user wait?', [
          'A report opens slowly. The program writes a small capture with five packets, just as the PC could have recorded it, and then reads it again. You can also keep the file and open it in Wireshark.',
          'SYN and its answer are handled by the operating system of the server at once. So their distance, 42 ms, is the time of the network. The question leaves after 43 ms, and the answer arrives after 1,287 ms. Subtract one network round trip, and 1,202 ms remain for the server. A faster line would change almost nothing. The database behind the report is the place to look.',
        ], { lang: 'python', code: `
from scapy.all import Ether, IP, TCP, rdpcap, wrpcap
pc, server = "10.3.20.57", "10.3.10.8"
def packet(time, sender, flags, data=b""):
    out = sender == pc
    p = (Ether(src="02:00:00:00:00:01", dst="02:00:00:00:00:02")
         / IP(src=sender, dst=server if out else pc)
         / TCP(sport=50111 if out else 80, dport=80 if out else 50111, flags=flags) / data)
    p.time = time
    return p
wrpcap("slow.pcap", [packet(0.000, pc, "S"), packet(0.042, server, "SA"),
    packet(0.042, pc, "A"), packet(0.043, pc, "PA", b"GET /report"),
    packet(1.287, server, "PA", b"HTTP/1.1 200 OK")])
t = [float(p.time) for p in rdpcap("slow.pcap")]
network = t[1] - t[0]
print(f"network {network * 1000:.0f} ms")
print(f"server  {(t[4] - t[3] - network) * 1000:.0f} ms")
` }],
        ['Signs in a TCP stream', [
          'Some patterns name the fault directly. SYN is sent three times without an answer: something drops it. SYN is answered with RST: the port is closed. Retransmissions and duplicate ACKs mean loss. If they appear in connections to many servers, look at the line near you. If only one server is concerned, look on the way to it.',
          'A zero window has nothing to do with the line. The receiving program reads too slowly, and its memory is full. Do not panic about each coloured line. A few retransmissions in a large download are normal, and 0.1% rarely hurts anybody. Wireshark marks events. You decide whether they explain the symptom.',
        ]],
        ['Write a finding, not a screenshot', [
          'A finding has three parts: what you saw, what it means and what should happen next. Name the frames, so that others can check it. Compare: "The network is slow" and the text below.',
          'Add the place and time of the recording and the clock of the computer. Say also what you cannot know. An encrypted connection hides the content, but addresses, sizes and times remain visible, and they are enough for most questions.',
        ], { lang: 'text', code: `
Seen:   Frames 4 and 5: request at 0.043 s, first byte of the answer at 1.287 s.
        Network round trip 42 ms (frames 1 and 2). No retransmissions.
Means:  The server needs about 1.2 s for /report. The network adds 0.04 s.
Next:   Application team checks the database query of /report.
        Capture: PC in room 12, 14 May, 10:02 to 10:04, file slow.pcap
` }],
      ],
      example: 'A video platform blames the firewall of a customer for broken calls. The capture shows that the answers leave the platform itself with a wrong address, and the discussion ends within an hour.',
      resources: {
        'wireshark-docs': 'Read the parts on display filters and on following a stream, and keep the filter list open while you work.',
        'cnp3': 'Compare the TCP header in the book with the fields that Wireshark shows for one packet.',
      },
      exercises: [
        ['Record the opening of one website. Find the DNS question, the handshake and the start of the encryption. Write down the time of each step.', 'You can say which step takes the longest, and the handshake time is close to the ping time.', 'Filter first for dns, then for the address in the answer. The first encryption message is found with tls.handshake.type == 1.'],
        ['Run the program from the lesson, open slow.pcap in Wireshark and change the times so that the network is the slow part.', 'Your new file shows a handshake of more than 500 ms and a server time below 50 ms.'],
        ['Connect to a closed port and to an address that does not exist, and record both.', 'One capture shows SYN and RST, the other one several SYN or ARP questions without an answer.'],
        ['Write a finding in the format of the lesson for one of your captures and give it to another person.', 'The other person finds the frames that you name and agrees with the meaning.'],
      ],
      tools: ['wireshark', 'python'],
      otherTools: ['tcpdump', 'Scapy'],
      skills: ['Packet analysis', 'Wireshark filters', 'Fault reports'],
      quiz: [
        { q: 'SYN leaves at 0.000 s, SYN and ACK arrive at 0.030 s. The request leaves at 0.031 s, and the first byte of the answer arrives at 0.561 s. How many milliseconds did the server need?', n: 500, tol: 2, unit: 'ms', calc: '(0.561 - 0.031 - 0.030) * 1000', why: 'The client waits 530 ms after the request. One round trip of 30 ms belongs to the network, so 500 ms remain.' },
        { q: 'You record on your laptop and want to see the traffic between two other PCs on the same switch. Why do you see almost nothing?', a: ['The switch sends their frames only to their own ports', 'Wireshark hides the traffic of other computers to protect their privacy', 'Their traffic is encrypted, so it cannot be recorded'], why: 'A switch knows behind which port each device sits. Encrypted packets could still be seen, only not read.' },
        { q: 'A capture contains many "zero window" messages from a backup server. What is the cause?', a: ['The server cannot store the data as fast as it arrives', 'The line loses packets, so the server has nothing to confirm', 'The firewall has closed the window of allowed ports'], why: 'The receiver reports that its memory is full. Often its disk is too slow.' },
        { q: 'Which display filter shows the attempts to open a new connection?', a: ['tcp.flags.syn == 1 && tcp.flags.ack == 0', 'tcp.flags.syn == 1 && tcp.flags.ack == 1 && tcp.port == 443', 'tcp.analysis.retransmission'], why: 'Only the first message of a handshake has SYN without ACK. With both flags you see the answers of the servers.' },
        { q: 'A download of 40,000 segments contains 24 retransmissions. What is the share in percent?', n: 0.06, tol: 0.001, unit: '%', calc: '24 / 40000 * 100', why: '24 / 40,000 = 0.0006 = 0.06%. That is normal and does not explain a slow download.' },
      ],
      projects: ['capture-casebook'],
      completion: ['You wrote a finding that another person could check in your capture', 'You scored at least 70% in the assessment'],
      bridge: 'You can prove what happens on a link, and the next level adds second links and second paths, which bring new kinds of faults.',
      replaces: ['networking-m3'],
    },
  ],
  projects: [
    {
      key: 'campus-address-plan', title: 'Address plan for a college, with a program that checks it', hours: 16,
      problem: 'A college with two campuses has grown without a plan. Everything sits in one network, and addresses run out every morning. You design VLANs and subnets for IPv4 and IPv6 and write a program that proves that the plan has no errors.',
      useCase: 'Providers, hospitals and companies keep exactly such a plan, and every new site or firewall rule starts from it.',
      skills: ['VLSM', 'IPv6 planning', 'Validation in Python', 'Documentation'], tools: ['python', 'git', 'vscode'], otherTools: ['Any spreadsheet that saves CSV'],
      materials: 'Use these numbers. Main campus: 3 buildings, each with 240 lab PCs, 60 staff PCs, 90 phones, 40 cameras and 1,100 Wi-Fi devices at the busiest hour. Second campus: 1 building with 120 PCs, 30 staff PCs, 45 phones, 20 cameras and 400 Wi-Fi devices. Central: 60 servers. You may use 10.44.0.0/18 and 2001:db8:44::/48. Everything else is free software.',
      requires: ['subnetting', 'ipv6', 'vlans'],
      steps: [
        ['Calculate the need', 'Add 50% for growth to each group and round up to the next subnet size. Write the result into a table with 5 groups for each building.'],
        ['Give each building a block', 'Find a prefix that holds all subnets of one main building, and place the buildings on borders that can be summarised. Keep at least 10% of the /18 free.'],
        ['Assign VLANs', 'Use the same VLAN numbers for the same groups in every building, for example 20 for staff. Add networks for the management of the switches and for the links between routers.'],
        ['Add IPv6', 'Give every VLAN a /64 whose fourth group shows building and VLAN. Write the rule for this in one sentence.'],
        ['Save it as data', 'Store the plan as CSV with the columns site, building, vlan, name, ipv4, gateway, ipv6, devices and purpose. This file is the only source. Tables for people are created from it.'],
        ['Write the checker', 'The program reports: overlaps, networks outside the block, too few places, a gateway outside its subnet, duplicate VLAN names, and IPv6 networks that break your rule.'],
        ['Test the checker', 'Build 8 wrong plans, one for each kind of error, and two correct ones. Write a pytest test for each of them.'],
        ['Plan the move', 'Describe in one page how one building changes from the old network to the new one on a weekend, with the DHCP leases, the printers with fixed addresses and a way back.'],
      ],
      deliverables: ['The plan as CSV and as a readable table', 'The checker with 10 tests', 'A summary with one route for each building', 'The one-page plan for the move'],
      expected: 'A main building fits into one /20 and the second campus into one /21. The checker reports nothing for your plan and finds all 8 planted errors.',
      rubric: [
        ['Correct subnets', 30, 'Every group has at least 50% growth, there are no overlaps, and each building has a summary route'],
        ['Checker and tests', 30, 'All 8 kinds of errors are found with a clear message, and both correct plans pass'],
        ['Readable pattern', 20, 'A stranger can read building and group from an IPv4 and an IPv6 address after one minute of explanation'],
        ['Plan for the move', 20, 'It names the order, the lease time before the move, the test after it and the way back'],
      ],
      mistakes: ['Planning for today only. Check whether 20 more cameras still fit into each building', 'Placing the small subnets first, so that no aligned block remains for the Wi-Fi', 'Forgetting networks for management and router links, which then get addresses from the middle of a building'],
      extensions: ['Create the DHCP configuration of all pools from the CSV file', 'Import the plan into a local NetBox and compare its overlap warnings with yours'],
      documentation: 'The README explains the pattern of the addresses, the reserve and three decisions with their reasons.',
      portfolio: 'Show the table, one planted error with the message of the checker, and the summary routes.',
      interview: 'Explain why you chose the prefix for the Wi-Fi, and what you would do if the second campus doubled.',
    },
    {
      key: 'capture-casebook', title: 'Casebook: six captures and what they prove', hours: 18,
      problem: 'Users describe network faults in the same three words: "it is slow". You create six different faults in your own lab, record each one, and write a finding that names the cause with evidence from the packets.',
      useCase: 'Network and support engineers attach such findings to tickets when a provider or a software supplier denies a fault.',
      skills: ['Packet capture', 'TCP analysis', 'Technical writing'], tools: ['wireshark', 'python', 'virtualbox', 'git'], otherTools: ['tcpdump', 'iPerf3', 'tc from iproute2'],
      materials: 'One computer with two free Linux virtual machines, or the namespace lab from the module on static routes. The tool tc adds delay and loss with one command. No packets of other people are needed.',
      requires: ['packet-analysis', 'static-routes'],
      steps: [
        ['Build the lab', 'Connect a client and a server through a router. Run a small web server in Python and iPerf3 on the server. Check that a transfer without faults reaches more than 100 Mbit/s.'],
        ['Record the healthy state', 'Capture one web request and one transfer of 10 seconds without a fault. This is your comparison for all cases.'],
        ['Create the network faults', 'Case 1: 150 ms delay. Case 2: 2% loss. Use "tc qdisc add dev r-b root netem delay 150ms" and "loss 2%". Case 3: a missing way back.'],
        ['Create the server faults', 'Case 4: the web server sleeps 1.5 seconds before it answers. Case 5: the port is closed. Case 6: the client reads a large answer very slowly, so that a zero window appears.'],
        ['Analyse each case', 'Find the frames that prove the cause. Measure network time and server time. Save the display filter that shows the evidence at first sight.'],
        ['Write six findings', 'Use the format seen, means, next. At most 120 words for each case, with frame numbers and one picture of at most 8 lines from Wireshark.'],
        ['Calculate a limit', 'For case 1, compare the measured speed with window divided by round-trip time. Explain the difference.'],
        ['Test your writing', 'Give another person the captures without names and your six findings. The person has to match them.'],
      ],
      deliverables: ['Seven capture files below 5 MB each', 'Six findings with filters and frame numbers', 'A script that creates and removes every fault', 'The result of the matching test'],
      expected: 'A folder in which each finding can be checked in two minutes. With 2% loss, the transfer is clearly slower than the healthy one, and Wireshark marks retransmissions.',
      rubric: [
        ['Evidence', 35, 'Every cause is proved with frame numbers and times, and no finding claims more than the capture shows'],
        ['Analysis of time', 25, 'Network time and server time are calculated correctly in all six cases'],
        ['Repeatable lab', 20, 'The script creates each fault with one command and restores the healthy state'],
        ['Clear writing', 20, 'The other person matches at least 5 of 6 cases'],
      ],
      mistakes: ['Recording on the client only. For the missing way back, you need the view of the server as well', 'Capturing everything for minutes. Filter for the two addresses and stop after the fault', 'Forgetting to remove a tc rule, so that the next case contains two faults. Show the state with "tc qdisc show" before each run'],
      extensions: ['Write a Python program that calculates network time and server time for all connections in a file', 'Add a seventh case with packets that are too large for a tunnel'],
      documentation: 'Describe the lab with a drawing, the addresses and the versions of the tools. State the place of each recording.',
      portfolio: 'Publish the captures of your lab with the findings. Reviewers can open them, which few portfolios offer.',
      interview: 'Choose the case with the closed port and the case with the lost way back, and explain how they differ for the user and in the packets.',
      safety: 'Record only your own lab. Captures from real networks can contain passwords and private messages, and recording other people without permission is illegal in many countries.',
    },
  ],
};
