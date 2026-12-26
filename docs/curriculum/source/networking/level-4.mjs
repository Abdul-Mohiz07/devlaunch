export default {
  goal: 'Connect a company to the internet with two providers, keep important traffic clear, watch the network, and change it safely with programs.',
  modules: [
    {
      key: 'bgp',
      title: 'Connect to the internet with BGP',
      why: 'BGP joins the networks of the world, and one careless announcement can take your company, or somebody else, offline.',
      hours: 11,
      after: ['ospf', 'nat-and-firewall'],
      objectives: ['Explain what BGP announces and why the path matters', 'Predict the best route from its attributes', 'Influence outgoing and incoming traffic with two providers', 'Filter announcements in both directions'],
      topics: ['Autonomous systems', 'AS path', 'Best path selection', 'Two providers', 'Route filters', 'RPKI'],
      terms: {
        'Autonomous system': 'A network under one management with a number of its own, short AS.',
        'BGP': 'The routing protocol with which autonomous systems tell each other their prefixes.',
        'AS path': 'The list of autonomous systems that an announcement has passed.',
        'Local preference': 'A value inside your own AS that says which exit you prefer; the higher one wins.',
        'Route leak': 'An announcement that is passed on to a neighbour who should never have received it.',
        'RPKI': 'A signed register that says which AS may announce which prefix.',
        'ROA': 'One entry in this register: a prefix, the largest allowed length and the AS number.',
      },
      lesson: [
        ['Networks that announce themselves', [
          'The internet consists of tens of thousands of autonomous systems: providers, large companies, universities. Each one tells its neighbours: "You reach these prefixes through me." The neighbours add their own number and pass it on. The result is a prefix with an AS path. If a router finds its own number in the path, it rejects the route. So loops cannot arise.',
          'BGP is different from OSPF. It does not know the speed of lines. It follows contracts and rules that people have set. Two routers talk over TCP port 179, and each neighbour is typed in by hand. Between two systems you speak of external BGP, and inside one system of internal BGP.',
        ]],
        ['How the best route is chosen', [
          'A router often knows several ways to the same prefix. It compares them in a fixed order and stops at the first difference. The most important steps are: highest local preference, shortest AS path, lowest origin type, lowest MED value, external before internal. Some makers put a value of their own in front.',
          'In the program, provider A has the longer path, but your rule gives it 200 instead of the usual 100. A wins. After provider A fails, its route is withdrawn, and B takes over. The path counts only when the preference is equal.',
        ], { lang: 'python', code: `
routes = [
    {"via": "provider A", "preference": 200, "path": [64500, 64502, 64505]},
    {"via": "provider B", "preference": 100, "path": [64501, 64505]},
]
def best(known):
    return min(known, key=lambda r: (-r["preference"], len(r["path"])))["via"]
print("both up:       ", best(routes))
print("A has failed:  ", best(routes[1:]))
for r in routes:
    r["preference"] = 100
print("no preference: ", best(routes))
` }],
        ['Two providers, two directions', [
          'You decide about outgoing traffic, because your own routers choose the exit. Set a higher local preference for the better provider. Incoming traffic is harder. Other networks choose by their own rules, and you can only give hints.',
          'One hint is to write your own number several times into the path towards B, so that it looks longer. This helps only where nobody has set a preference. The strongest means is a longer prefix, because it wins everywhere. But IPv4 prefixes longer than /24 and IPv6 prefixes longer than /48 are usually not accepted. So plan each line so that it can carry everything alone.',
        ]],
        ['Announce only what is yours', [
          'The sample for FRRouting uses numbers and addresses that are reserved for examples. The list MINE contains your own prefix, and only this may go out. Without this filter you would tell provider B all routes of provider A. Then foreign traffic flows through your small line. This is a route leak.',
          'The filter for incoming routes sets the preference. The maximum of 10 closes the session if the provider suddenly sends far more than the few routes that you agreed on. In current versions with normal settings, FRRouting exchanges nothing with an external neighbour until such rules exist.',
        ], { lang: 'text', code: `
ip prefix-list MINE seq 5 permit 203.0.113.0/24
route-map TO-A permit 10
 match ip address prefix-list MINE
route-map FROM-A permit 10
 set local-preference 200
router bgp 64496
 neighbor 192.0.2.1 remote-as 64500
 address-family ipv4 unicast
  network 203.0.113.0/24
  neighbor 192.0.2.1 route-map FROM-A in
  neighbor 192.0.2.1 route-map TO-A out
  neighbor 192.0.2.1 maximum-prefix 10
` }],
        ['Check who may announce a prefix', [
          'BGP believes what it hears. If a stranger announces your prefix, part of your traffic goes to him. RPKI helps. The owner of a prefix signs an entry with the allowed AS and the longest allowed prefix. Routers of others compare each announcement with it.',
          'The program shows the three results. The right AS is valid. A foreign AS is invalid, and so is your own /25, because the entry allows only /24. A prefix without an entry is "not found" and is normally accepted. RPKI checks only the last AS of the path, so it does not stop every attack or leak.',
        ], { lang: 'python', code: `
import ipaddress
entries = [("203.0.113.0/24", 24, 64496)]
def check(prefix, origin):
    net = ipaddress.ip_network(prefix)
    covering = [e for e in entries if net.subnet_of(ipaddress.ip_network(e[0]))]
    if not covering:
        return "not found"
    good = any(net.prefixlen <= longest and origin == owner for _, longest, owner in covering)
    return "valid" if good else "invalid"
for prefix, origin in (("203.0.113.0/24", 64496), ("203.0.113.0/24", 64505),
                       ("203.0.113.0/25", 64496), ("198.51.100.0/24", 64505)):
    print(f"{prefix:16} from AS {origin}: {check(prefix, origin)}")
` }],
      ],
      example: 'A company with two providers forgets the outgoing filter after an update. Within minutes, its line of 200 Mbit/s carries traffic between both providers, and its own web shop can no longer be reached.',
      resources: {
        'frr': 'Read the BGP part about neighbours, route maps and prefix lists before you start the project.',
        'containerlab': 'Look at the example labs and find one in which several routers speak BGP.',
        'cnp3': 'Read about routing between domains, and note which kinds of neighbours pay whom.',
      },
      exercises: [
        ['Extend the selection program by origin type and MED, and create a test for each step.', 'Each test has two routes that are equal in all earlier steps, and the expected one wins.'],
        ['Draw five systems with customer, provider and peer relations. Mark which announcements may be passed on to whom.', 'Routes from a provider or a peer go only to customers. Routes of customers go to everybody.'],
        ['Write the filters for a second provider B that should only be a reserve, for outgoing and incoming traffic.', 'The preference for B is below 200, and the path to B contains your number at least three times.', 'In FRRouting: "set as-path prepend 64496 64496".'],
      ],
      tools: ['python', 'docker-desktop'],
      otherTools: ['FRRouting', 'Containerlab'],
      skills: ['BGP', 'Route filtering', 'Multihoming'],
      quiz: [
        { q: 'Route 1 has local preference 100 and a path of 2 systems. Route 2 has local preference 150 and a path of 5 systems. Which one is used?', a: ['Route 2, because the preference is compared before the path length', 'Route 1, because the shorter path is always faster', 'Both, and the traffic is divided in the ratio of 5 to 2'], why: 'The comparison stops at the first difference, and the local preference comes first.' },
        { q: 'You want more incoming traffic on line A. Which change on your own routers has no effect on it?', a: ['A higher local preference for routes from provider A', 'A longer AS path in your announcement to provider B', 'A more exact prefix that you announce only through A'], why: 'Local preference stays inside your AS and steers outgoing traffic. The other two are visible to the outside.' },
        { q: 'A ROA allows 198.51.100.0/22 with the longest prefix 23 for AS 64500. What is the result for 198.51.100.0/24 from AS 64500?', a: ['Invalid, because /24 is longer than the entry allows', 'Valid, because the AS number is right and the prefix lies inside', 'Not found, because there is no entry with exactly this prefix'], why: 'The covering entry exists, so "not found" is impossible. AS and length must both agree.' },
        { q: 'You write your AS number three extra times towards provider B. The normal path from a distant network over B has 3 systems. How long does it look now?', n: 6, calc: '3 + 3', unit: 'systems', why: 'Each extra copy counts like a system: 3 + 3 = 6.' },
        { q: 'Two lines carry 300 and 250 Mbit/s at the busiest time. Each has 400 Mbit/s. By how many Mbit/s is the remaining line overloaded if one fails?', n: 150, calc: '300 + 250 - 400', unit: 'Mbit/s', why: '550 Mbit/s must go over 400, so 150 do not fit. Two lines are a reserve only if one is enough.' },
      ],
      projects: ['two-providers'],
      completion: ['You can explain each line of the sample filter and what happens without it', 'You scored at least 70% in the assessment'],
      bridge: 'Traffic now has two exits, and the next question is what should go first when a line is full.',
      replaces: [],
    },
    {
      key: 'quality-of-service',
      title: 'Keep voice clear when a link is full',
      why: 'A short peak on one slow link ruins calls and remote desktops long before anybody sees a full line in the statistics.',
      hours: 8,
      after: ['tcp-and-udp', 'vlans', 'packet-analysis'],
      objectives: ['Explain how waiting time grows with the load', 'Calculate the bandwidth of calls', 'Mark and prioritise traffic', 'Say when priorities do not help'],
      topics: ['Queues and load', 'Buffers', 'DSCP marking', 'Priority queue', 'Shaping and policing', 'Voice traffic'],
      terms: {
        'Queue': 'The packets that wait in a device until the line is free.',
        'Jitter': 'The variation of the delay from packet to packet.',
        'DSCP': 'A mark of 6 bits in the IP header that names the class of a packet.',
        'Priority queue': 'A queue that is always emptied first.',
        'Shaping': 'Slowing down traffic to a fixed rate by letting packets wait.',
        'Policing': 'Dropping or re-marking packets that exceed a fixed rate.',
        'Trust boundary': 'The point from which the network believes the marks in the packets.',
      },
      lesson: [
        ['The last percent are the expensive ones', [
          'Packets do not arrive evenly. When two come at the same time, one has to wait. The program sends packets of 1,500 bytes at random times over a line of 10 Mbit/s. Sending one takes 1.2 ms.',
          'At half load, a packet waits 0.6 ms on average. At 80% it waits 2.4 ms, and at 95% already about 11 ms. Real traffic comes in larger bursts, so real waiting times are worse. This is why planners act at 70 or 80% and not at 100%. An average of five minutes also hides peaks of one second.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
sending = 1.2                          # ms for 1,500 bytes at 10 Mbit/s
for load in (0.5, 0.8, 0.95):
    waiting = total = 0.0
    for gap in rng.exponential(sending / load, 400_000):
        waiting = max(0.0, waiting + sending - gap)
        total += waiting
    print(f"load {load:.0%}: average wait {total / 400_000:4.1f} ms")
` }],
        ['A buffer that is too large', [
          'Memory in a router seems useful, because fewer packets are lost. But a full buffer of 1 MB in front of a line of 10 Mbit/s needs 8,000,000 / 10,000,000 = 0.8 s to empty. Every packet behind it is late by 0.8 s. The upload of one person makes video calls useless for all.',
          'You can test this at home. Ping a near server, start a large upload, and watch the time. If it rises from 20 to 500 ms, the buffer is too large. The cure is a queue method that keeps waiting times short, for example fq_codel in Linux. Limit the rate a little below the real speed of the line. Then the waiting happens in your router, where you control it, and not in the modem.',
        ]],
        ['Recognise and mark', [
          'A device can treat packets differently only if it recognises them. The first switch or router sorts them by VLAN, address or port and writes a mark into the IP header. All later devices only read it. The number 46 stands for voice and is called EF. Normal traffic has 0.',
          'The mark has 6 bits and stands in the upper part of a byte. So a capture shows 46 as b8. Do not believe the marks of every PC. Otherwise somebody marks his downloads as voice. The trust boundary is your access switch: it keeps the marks of known phones and resets all others.',
        ], { lang: 'python', code: `
marks = {"voice (EF)": 46, "video (AF41)": 34, "normal": 0}
for name, dscp in marks.items():
    print(f"{name:13} DSCP {dscp:2}  byte in the header {dscp << 2:02x}")
received = 0xb8
print("b8 means DSCP", received >> 2)
` }],
        ['Who goes first', [
          'Forty large packets arrive in one burst, and one voice packet comes right behind them. In a normal queue, the voice packet waits until all forty are gone: 48 ms. With a priority queue it waits at most for the packet that is just being sent, 1.2 ms.',
          'Give the priority queue a limit, for example a third of the line. Without a limit, a fault or an attack in this class can starve everything else. For the other classes, reserve shares instead of priorities. If you buy 50 Mbit/s on a port of 1 Gbit/s, shape your traffic to slightly less than 50. The provider usually polices, so it simply drops what is too much.',
        ], { lang: 'python', code: `
burst = 40
sending = 1500 * 8 / 10_000_000 * 1000      # ms per packet
print(f"one queue:      {burst * sending:.1f} ms")
print(f"priority queue: {sending:.1f} ms at most")
` }],
        ['How much do calls need?', [
          'The classic codec G.711 produces 64 kbit/s. Every 20 ms, 160 bytes of speech leave, so 50 packets per second. Each one carries 40 bytes of headers. That makes 200 bytes x 50 x 8 = 80 kbit/s in each direction, and 87.2 with the Ethernet frame. Thirty calls need about 2.6 Mbit/s. For good calls, plan less than 150 ms in one direction, little jitter and below 1% loss.',
          'Priorities create no bandwidth. If all traffic is voice, everybody waits. On the open internet, foreign networks usually ignore your marks. So first measure where packets wait. Often it is only the one line to the provider.',
        ]],
      ],
      example: 'Every day at 17:00 the calls of a travel agency break up. A backup starts at that time and fills the upload, and a limit for the backup costs nothing and solves it.',
      resources: {
        'asterisk-docs': 'Look for the parts about codecs and network settings to see what a telephone system expects from the network.',
        'iperf': 'Use a UDP test with a fixed rate, and read the values for jitter and loss.',
        'ns3': 'Look at the documentation of the queue models. Come back later if you want to simulate your own queue.',
      },
      exercises: [
        ['Measure the ping to a near server for one minute without load and one minute during a large upload.', 'You have two averages and two maximum values, and you can estimate the size of the buffer.', 'Extra delay x upload speed / 8 = bytes in the buffer.'],
        ['Calculate the bandwidth for 45 calls with G.711 with Ethernet frames, and for a codec with 8 kbit/s and packets of 20 ms.', 'You reach 3.92 Mbit/s for G.711. The other codec needs 31.2 kbit/s per call, because the headers dominate.'],
        ['Extend the waiting program by a priority class with 10% of the packets, and compare the waiting times of both classes at 90% load.', 'The priority class waits clearly less, and the normal class a little longer than before.'],
      ],
      tools: ['python', 'wireshark'],
      otherTools: ['iPerf3', 'tc from iproute2'],
      skills: ['Quality of service', 'Queue analysis', 'Voice planning'],
      quiz: [
        { q: 'A buffer of 500,000 bytes is full, and the line sends 20 Mbit/s. How many milliseconds does a new packet wait?', n: 200, tol: 1, unit: 'ms', calc: '500000 * 8 / 20e6 * 1000', why: '500,000 bytes are 4,000,000 bits. 4,000,000 / 20,000,000 = 0.2 s = 200 ms.' },
        { q: 'One call needs 87.2 kbit/s in each direction. How many calls fit into a priority queue of 2 Mbit/s?', n: 22, calc: '2000 // 87.2', unit: 'calls', why: '2,000 / 87.2 = 22.9. The 23rd call would exceed the limit and disturb all calls in the queue.' },
        { q: 'A line has an average load of 30%, but calls break up for a second every few minutes. What do you suspect?', a: ['Short bursts that fill the queue and disappear in the average', 'A line that is too slow, because 30% is already the limit for voice', 'A wrong DNS server for the telephone system'], why: 'An average over minutes hides peaks of milliseconds. Look at drops in the queue and at shorter intervals.' },
        { q: 'Why does the access switch reset the marks of normal PCs?', a: ['Otherwise any program could claim the priority that is meant for voice', 'PCs cannot write marks correctly, because their byte order is different', 'Marked packets are larger and would fill the line'], why: 'A mark is only a number that the sender chooses. The network must decide whom it believes.' },
        { q: 'You buy 50 Mbit/s on a port with 1 Gbit/s, and downloads to customers show loss. What do you do on your router?', a: ['Shape the outgoing traffic to a little less than 50 Mbit/s', 'Mark all outgoing packets as voice, so that the provider treats them first', 'Enlarge the buffer for the port, so that no packet is ever lost'], why: 'Your router sends bursts at 1 Gbit/s, and the provider drops the excess. Shaping lets packets wait in your own queue.' },
      ],
      projects: ['monitoring-station'],
      completion: ['You measured the delay under load and can name the queue in which packets wait', 'You scored at least 70% in the assessment'],
      bridge: 'You found the full queue with a test by hand, and a monitoring system should find it while you sleep.',
      replaces: [],
    },
    {
      key: 'monitoring',
      title: 'See a problem before the users call',
      why: 'Without measurements, every discussion about the network is a matter of opinion, and every fault starts with an angry call.',
      hours: 9,
      after: ['static-routes', 'packet-analysis', 'quality-of-service'],
      objectives: ['Turn interface counters into rates', 'Choose a percentile instead of an average', 'Decide which data source answers a question', 'Write alarms that people take seriously', 'Estimate when a line will be full'],
      topics: ['SNMP counters', 'Percentiles', 'Logs and flows', 'Alarm rules', 'Baseline and forecast'],
      terms: {
        'SNMP': 'A protocol with which a monitoring system reads values from network devices.',
        'Counter': 'A number that only grows, for example the bytes that an interface has sent.',
        'Percentile': 'The value below which a given share of the measurements lies.',
        'Syslog': 'A common format and protocol for the messages of devices, with eight levels from 0 to 7.',
        'Flow record': 'A summary of a connection: addresses, ports, start, duration and bytes.',
        'Baseline': 'The normal behaviour, which you need to recognise what is not normal.',
      },
      lesson: [
        ['From a counter to a rate', [
          'An interface does not report its speed. It counts the bytes since it was started. The monitoring system reads the counter regularly, forms the difference and divides by the time. Old counters have 32 bits. At 1 Gbit/s they start again from zero after 34 seconds.',
          'In the program, the counter runs over between two readings. Without a correction the rate would be negative. If you add one full round, the result is 80 Mbit/s. But if the counter goes round twice within five minutes, nobody can notice it. So read the 64-bit counters. In SNMP they are called ifHCInOctets and ifHCOutOctets.',
        ], { lang: 'python', code: `
def rate(first, second, seconds, bits=32):
    difference = second - first
    if difference < 0:
        difference += 2 ** bits         # the counter started again
    return difference * 8 / seconds / 1_000_000
print(f"{rate(4_100_000_000, 405_032_704, 60):.1f} Mbit/s")
print(f"full round at 1 Gbit/s: {2 ** 32 * 8 / 1e9:.1f} s")
` }],
        ['The average lies politely', [
          'A line carries 120 Mbit/s for 20 hours and 880 Mbit/s for 4 hours. The average is 247 Mbit/s, which looks comfortable on a line of 1 Gbit/s. In the four hours in which people work, it is nearly full.',
          'The 95th percentile gives 880. It means that 95% of the measurements were at or below this value. Many providers charge for it as well. For response times, use the 50th and the 95th percentile together: the normal case and the bad one. Keep the maximum in mind, and always write the interval next to the value.',
        ], { lang: 'python', code: `
import numpy as np
day = np.array([120] * 240 + [880] * 48)     # one value for every 5 minutes
print(f"average         {day.mean():.0f} Mbit/s")
print(f"95th percentile {np.percentile(day, 95):.0f} Mbit/s")
` }],
        ['Four sources, four questions', [
          'Counters answer "how much?". They are small, so you can keep them for years. Logs answer "what happened?", for example "interface down" at 10:14:03. Flow records answer "who and with whom?". They show that one PC uploads 40 GB. Test packets answer "what does the user feel?", because they measure delay and loss from end to end.',
          'All of them need the same clock. If two devices differ by three minutes, cause and effect change places. So synchronise every device by NTP. Send the logs to a central server, because a router that has crashed cannot show you its last messages. Lower syslog levels are more serious: 0 is an emergency, 3 an error and 7 only a detail.',
        ]],
        ['Alarms that somebody reads', [
          'A value jumps around the limit of 80%. A simple rule sends a message at each crossing. The better rule waits until three values in a row are too high, and it ends the alarm only below 70%. In the output, seven messages become one.',
          'Raise an alarm only when a person must act now. Everything else belongs into a report. Each alarm says what is affected, since when, and what to check first. Also tell the system what depends on what. If the router of a branch fails, you need one message and not forty about each device behind it.',
        ], { lang: 'python', code: `
values = [75, 82, 78, 83, 79, 85, 77, 81, 86, 88, 91, 84, 79, 82, 76, 69, 60]
simple = sum(b > 80 >= a for a, b in zip(values, values[1:]))
active, high, messages = False, 0, 0
for value in values:
    high = high + 1 if value > 80 else 0
    if not active and high == 3:
        active, messages = True, messages + 1
    elif active and value < 70:
        active = False
print("simple rule:", simple, "messages")
print("better rule:", messages, "message")
` }],
        ['When will the line be full?', [
          'Record what is normal for each hour and weekday. Then a quiet Sunday with much traffic becomes visible, although no limit is exceeded. That may be a backup, or a stolen password.',
          'With the history you can also plan. A line of 1,000 Mbit/s has a 95th percentile of 620, and it grows by 4% per month. You want to act at 800. Divide: 800 / 620 = 1.29. After six months the growth is 1.04 to the power of 6, which is 1.27, and after seven months 1.32. So you have a little more than six months. If a new line takes four months, order it in two.',
        ]],
      ],
      example: 'A graph shows that the errors on one fibre grow every afternoon. The team cleans the plug in the sun-heated cabinet before the link fails, and nobody outside the team ever notices.',
      resources: {
        'zeek': 'Look at the description of the connection log and compare its columns with a flow record.',
        'iperf': 'Use the JSON output to collect test values with a program.',
        'netbox': 'See how a list of devices and their roles is kept, because the monitoring needs exactly this list.',
      },
      exercises: [
        ['Read the byte counters of your own computer every 5 seconds for 2 minutes and print the rate.', 'During a download the rate agrees with the display of the browser within 10%.', 'On Linux the counters are in /sys/class/net/eth0/statistics/rx_bytes. On Windows use the psutil package.'],
        ['Create 288 values for a day with your own pattern. Compare average, 95th percentile and maximum, once with 5-minute and once with 1-hour values.', 'The hourly values hide at least one peak, and you can show it.'],
        ['Write three alarm rules for a school with 40 switches. Say for each one who is woken up and what this person does first.', 'No rule fires more than about once a week in normal operation, and each one leads to an action.'],
      ],
      tools: ['python'],
      otherTools: ['SNMP tools', 'Any free monitoring system'],
      skills: ['Network monitoring', 'Capacity forecast', 'Alarm design'],
      quiz: [
        { q: 'A 64-bit byte counter shows 5,000,000,000 and 300 seconds later 9,500,000,000. What is the average rate in Mbit/s?', n: 120, tol: 0.5, unit: 'Mbit/s', calc: '(9.5e9 - 5e9) * 8 / 300 / 1e6', why: '4,500,000,000 bytes are 36,000 million bits. Divided by 300 s, this is 120 Mbit/s.' },
        { q: 'You want to know which device filled the line last night. Which source do you use?', a: ['Flow records, because they contain addresses and amounts of data', 'The interface counters, because they show the exact number of bytes', 'The syslog messages of the switch'], why: 'Counters show that the line was full, but not who did it. Logs report events, not amounts.' },
        { q: 'A line has a 95th percentile of 500 Mbit/s and grows by 5% per month. After how many full months is it above 700 Mbit/s for the first time?', n: 7, calc: 'ceil(log(700/500) / log(1.05))', unit: 'months', why: '1.05 to the power of 6 is 1.34, so 670. After 7 months it is 1.41, so 704 Mbit/s.' },
        { q: 'The team has 60 alarms per night and ignores most of them. What is the right step?', a: ['Keep only alarms that need action, and wait for several bad values before sending', 'Send the alarms to more people, so that at least one of them reads every message', 'Raise all limits to 99%'], why: 'Too many messages teach people to look away. Higher limits alone would also hide real faults.' },
        { q: 'Two logs show that a server lost its connection two minutes before the switch port went down. The port is the cause. How can this be?', a: ['The clocks of the two devices differ', 'The server noticed the fault earlier, because it is faster than the switch', 'The switch waits two minutes before it writes a message'], why: 'Without a common time source, the order of events in different logs means nothing.' },
      ],
      projects: ['monitoring-station'],
      completion: ['You calculated a rate from real counters and wrote one alarm that leads to an action', 'You scored at least 70% in the assessment'],
      bridge: 'You watch forty devices with one program, and with another one you can also configure them.',
      replaces: [],
    },
    {
      key: 'automation',
      title: 'Configure devices with Python',
      why: 'Typing the same change into forty switches takes a day and brings mistakes, while a tested program does it the same way each time.',
      hours: 12,
      after: ['vlans', 'ospf', 'monitoring'],
      objectives: ['Keep the wanted state as data in one place', 'Create configurations from a template', 'Reject bad data before it reaches a device', 'Show the difference before a change', 'Roll a change out in stages'],
      topics: ['Source of truth', 'Templates', 'Validation', 'Difference and idempotence', 'Netmiko', 'Staged rollout'],
      terms: {
        'Source of truth': 'The one place where the wanted state of the network is written down.',
        'Template': 'A text with gaps that a program fills with data.',
        'Idempotent': 'A second run changes nothing, because the wanted state already exists.',
        'Dry run': 'A run that shows what would change, without changing it.',
        'Rollback': 'The way back to the state before a change.',
        'Drift': 'The difference between the planned and the real configuration that grows through changes by hand.',
      },
      lesson: [
        ['Data on one side, form on the other', [
          'Look at forty switch configurations, and you find the same text with a few different values. So separate them. The values are kept as data, for example in a YAML file in Git or in NetBox. The text becomes a template. A program puts both together.',
          'The program uses Jinja2, the usual template language for this work. Two ports in the data create two blocks in the output. If the description rule changes, you edit one template and not forty devices. The data also becomes documentation that is never out of date, as long as nobody changes a device by hand.',
        ], { lang: 'python', code: `
from jinja2 import Template
switch = {"name": "floor2", "ports": [
    {"id": "1/0/1", "vlan": 20, "use": "Room 21"},
    {"id": "1/0/2", "vlan": 30, "use": "Printer"}]}
template = Template("""hostname {{ s.name }}
{%- for p in s.ports %}
interface GigabitEthernet{{ p.id }}
 description {{ p.use }}
 switchport access vlan {{ p.vlan }}
{%- endfor %}""")
print(template.render(s=switch))
` }],
        ['Stop bad data early', [
          'A program repeats a typing error forty times in ten seconds. So check the data before you create anything. The sample contains three mistakes that happen in reality: a VLAN number that does not exist, a port that is used twice, and a gateway outside its network.',
          'Collect all errors and show them together. Run this check automatically for each change in Git. A colleague then reads the change before it is used. Two pairs of eyes on ten lines of data are better than one tired pair on forty terminals.',
        ], { lang: 'python', code: `
import ipaddress
ports = [("1/0/1", 20), ("1/0/2", 5000), ("1/0/1", 30)]
gateways = {"10.3.20.0/24": "10.3.20.1", "10.3.30.0/24": "10.3.31.1"}
errors, seen = [], set()
for port, vlan in ports:
    if not 1 <= vlan <= 4094:
        errors.append(f"port {port}: VLAN {vlan} does not exist")
    if port in seen:
        errors.append(f"port {port} is used twice")
    seen.add(port)
for net, gateway in gateways.items():
    if ipaddress.ip_address(gateway) not in ipaddress.ip_network(net):
        errors.append(f"gateway {gateway} is not in {net}")
print("\\n".join(errors))
` }],
        ['Show the difference first', [
          'Compare the wanted configuration with the one on the device before you send anything. A minus marks a line that disappears, a plus a line that is new. Here somebody has changed VLAN 20 to 25 by hand. Perhaps there was a good reason. Ask before you overwrite it.',
          'If there is no difference, the program does nothing. This property is called idempotence, and it makes a program harmless to repeat. It also gives you a daily test: run the comparison every night, and report each device that has drifted away.',
        ], { lang: 'python', code: `
import difflib
on_device = ["interface GigabitEthernet1/0/1", " description Room 21", " switchport access vlan 25"]
wanted = ["interface GigabitEthernet1/0/1", " description Room 21", " switchport access vlan 20"]
for line in difflib.unified_diff(on_device, wanted, "device", "wanted", n=0, lineterm=""):
    print(line)
print("second run:", list(difflib.unified_diff(wanted, wanted)))
` }],
        ['Talk to a real device', [
          'Netmiko opens an SSH session, waits for the prompt and sends commands. The sample needs a device in your lab, so it was not run. It looks first, changes one thing, checks the result, and only then saves. If the check fails, the configuration is not saved, and a restart brings the old state back.',
          'The key is in a file outside of the project, and no password stands in the code. Use an own account for the program, so that the log shows who made a change. For many devices, Nornir runs such tasks in parallel, and Ansible describes them in YAML files.',
        ], { lang: 'python', run: false, code: `
from netmiko import ConnectHandler

lab_switch = {"device_type": "cisco_ios", "host": "10.3.99.11", "username": "netops",
              "use_keys": True, "key_file": "/home/netops/.ssh/lab_key"}
with ConnectHandler(**lab_switch) as device:
    if "GUEST" not in device.send_command("show vlan brief"):
        device.send_config_set(["vlan 40", "name GUEST"])
    if "GUEST" in device.send_command("show vlan brief"):
        device.save_config()
    else:
        raise SystemExit("VLAN 40 is missing, nothing was saved")
` }],
        ['One, then five, then all', [
          'Never change all devices at once. Start with one that hurts nobody, and test from the view of a user. Then take five, then the rest in groups. After each group, compare before and after: number of neighbours, routes, MAC addresses, errors. Stop when something differs that you did not expect.',
          'Think about your own access. A change to the port or address through which you are connected can lock you out. Many systems offer a timer: the old configuration returns after some minutes, unless you confirm the new one. If your device has it, use it. Otherwise plan a second way in before you start.',
        ]],
      ],
      example: 'A bank needs a new time server on 600 devices. The program needs twelve minutes, reports four devices that had unknown changes by hand, and leaves these four to a person.',
      resources: {
        'netmiko': 'Read the examples for sending show commands and configuration sets, and check whether your device type is supported.',
        'nornir': 'Read the tutorial after your first script works, and compare its inventory with your YAML file.',
        'ansible-docs': 'Look for the part on network automation and note how a check mode shows changes in advance.',
        'netbox': 'Read how data is fetched through its API, so that it can replace your YAML file later.',
      },
      exercises: [
        ['Move the switch data into a YAML file with three switches of 24 ports and create three configuration files.', 'A change of one VLAN name in the YAML file changes exactly the expected lines.', 'Use yaml.safe_load.'],
        ['Add three more checks to the validation and write a pytest test for each one.', 'Each test contains one wrong and one correct example.'],
        ['Write a program that saves the configuration of a lab device every night and commits it to Git only when it has changed.', 'Two runs without a change create one commit, not two.'],
        ['Write the rollout plan for an address change of the DNS server on 60 switches, with groups, tests and conditions to stop.', 'The plan says how many users are affected in the worst case at each stage.'],
      ],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['Jinja2', 'Netmiko', 'Ansible'],
      skills: ['Network automation', 'Templates', 'Data validation', 'Change management'],
      quiz: [
        { q: 'A program is run a second time and reports "0 changes". What does this show?', a: ['It is idempotent: the wanted state already exists', 'It has failed, because every run should send the configuration', 'The devices refused the connection, so nothing could be changed'], why: 'A good tool compares first. A refused connection must be reported as an error and not as zero changes.' },
        { q: 'What does this print?', lang: 'python', code: `from jinja2 import Template
t = Template("{% for v in vlans if v > 20 %}{{ v }} {% endfor %}")
print(t.render(vlans=[10, 20, 30, 40]).strip())`, prints: true, a: ['30 40', '10 20 30 40', '20 30 40'], why: 'The condition in the loop keeps only values greater than 20, and 20 itself is not greater.' },
        { q: 'The comparison shows a line on a switch that is not in your data. What do you do?', a: ['Find out who added it and why, then correct either the data or the device', 'Overwrite it at once, because the data is always right', 'Ignore it, because the device works'], why: 'The line may be an emergency repair. If you ignore drift, the data slowly becomes worthless.' },
        { q: 'A change needs 90 seconds per switch. The program works on 10 switches at the same time. How many minutes do 240 switches take?', n: 36, tol: 0.1, unit: 'min', calc: '240 / 10 * 90 / 60', why: '24 groups x 90 s = 2,160 s = 36 minutes. One after the other it would take 6 hours.' },
        { q: 'Why does the rollout begin with a single device?', a: ['A mistake in the data or template then hits one place and not the whole network', 'The first device teaches the others the new configuration by itself', 'SSH allows only one connection at the start of a program'], why: 'Tests catch many errors, but not all. The first stage limits the damage of the rest.' },
      ],
      projects: ['config-pipeline'],
      completion: ['Your program refuses wrong data, shows a difference and changes nothing on the second run', 'You scored at least 70% in the assessment'],
      bridge: 'You can operate a network that somebody has designed, and the last level is about protecting and designing it yourself.',
      replaces: ['networking-m5'],
    },
  ],
  projects: [
    {
      key: 'two-providers', title: 'A company with two providers and strict filters', hours: 26,
      problem: 'A web shop loses money each time its only provider fails. You connect it to two providers with BGP in a lab, control both directions of the traffic, and prove that no wrong route can enter or leave.',
      useCase: 'Hosting companies, universities and larger firms run exactly this setup at their edge.',
      skills: ['BGP', 'Route policies', 'Failure tests', 'RPKI logic'], tools: ['docker-desktop', 'python', 'git', 'wireshark'], otherTools: ['Containerlab', 'FRRouting'],
      materials: 'A Linux machine or virtual machine with 8 GB of memory, Containerlab and FRRouting images. The lab has 7 routers: two of the company, two providers, one exchange, one distant network and one attacker. Use only example prefixes and AS numbers.',
      requires: ['bgp', 'ospf'],
      steps: [
        ['Draw the world', 'Draw the 7 systems with AS numbers from 64496 to 64511 and the relations customer, provider and peer. The company owns 203.0.113.0/24 and 2001:db8:44::/48.'],
        ['Start the sessions', 'Bring up external BGP on all links and internal BGP between the two company routers. Leave the filters open for a short time and look at what you receive and send.'],
        ['Show the danger', 'Prove that the company passes routes from one provider to the other. Save the output. Then close it with outgoing filters.'],
        ['Steer outgoing traffic', 'Prefer provider A by local preference. Show with traceroute from both company routers that A is used.'],
        ['Steer incoming traffic', 'Lengthen the path towards B. Look at the routes in the distant network before and after, and explain what did not change.'],
        ['Filter what comes in', 'Refuse your own prefix, private ranges and prefixes longer than /24 or /48. Set a maximum number of routes.'],
        ['Play the attacker', 'Let the attacker announce your prefix in the lab. Write a Python program that checks the received routes against a list of allowed origins, and block what is invalid.'],
        ['Measure failures', 'Stop provider A, one link and one company router. Measure the interruption in both directions with ten pings per second, three times each.'],
      ],
      deliverables: ['The drawing with relations', 'All configurations and one start command', 'Before and after outputs for each policy', 'The origin checker with tests', 'A table of the measured failures'],
      expected: 'In normal operation, traffic leaves through A, and most of it returns through A. No provider receives more than your two prefixes. After the loss of A, everything runs through B, and your table shows the time for it.',
      rubric: [
        ['Filters', 30, 'Each provider receives exactly the own prefixes, and all four kinds of wrong routes are refused with proof'],
        ['Traffic control', 25, 'Both directions are shown before and after, and the limits of the longer path are explained'],
        ['Failure tests', 25, 'Three failures with three measurements each, for both directions'],
        ['Reproducible lab', 20, 'One command starts the lab, and a stranger repeats one failure with your text'],
      ],
      mistakes: ['Testing only outgoing traffic. Trace from the distant network as well', 'Forgetting that internal BGP does not change the next hop. The second router then cannot use the route until you set it', 'Filtering IPv4 and forgetting the IPv6 sessions'],
      extensions: ['Add communities with which the company can ask provider B for a lower preference', 'Connect a small RPKI validator to FRRouting in the lab'],
      documentation: 'Explain every filter in one sentence next to the configuration: what it stops, and what would happen without it.',
      portfolio: 'Show the leak before the filter and the clean table after it. That pair of outputs says more than a certificate.',
      interview: 'Explain why you can decide about outgoing traffic but only influence incoming traffic.',
      safety: 'Keep the lab closed. Never connect a BGP test to a real network, because a wrong announcement can affect strangers.',
    },
    {
      key: 'config-pipeline', title: 'From one data file to a tested network', hours: 32,
      problem: 'Twelve switches and four routers are configured by hand, and no two of them are alike. You build a pipeline that creates all configurations from data, checks them, shows the difference, rolls them out in stages and proves that the network works.',
      useCase: 'NetOps teams at providers and in data centres work this way, because hand-made changes are the most common cause of trouble that they can influence.',
      skills: ['Python', 'Templates and validation', 'Automated tests', 'Staged rollout'], tools: ['python', 'git', 'vscode', 'docker-desktop'], otherTools: ['Jinja2', 'Netmiko or Nornir', 'Containerlab', 'FRRouting'],
      materials: 'Four FRRouting containers as real targets, and the text files of twelve simulated switches. All software is free. Computer with 8 GB of memory.',
      requires: ['automation', 'ospf', 'vlans'],
      steps: [
        ['Describe the network as data', 'Write YAML files for 16 devices with roles, ports, VLANs, addresses and neighbours. No value may stand in two places.'],
        ['Define a schema', 'Write at least 12 checks: value ranges, duplicate addresses, VLANs missing on one end of a trunk, neighbours that do not know each other, and gateways outside of their subnet.'],
        ['Write the templates', 'One template for each role, access switch, core switch and router. Put common parts such as time and log servers into a shared file.'],
        ['Compare with the devices', 'Read the running configuration, clean it from dates and comments, and print the difference. A second run after a rollout must show nothing.'],
        ['Roll out in stages', 'Groups of 1, 5 and the rest. After each group, tests run and decide about the next one. Save the old configuration before each change.'],
        ['Test the network', 'After each stage, check neighbours, routes and pings between 6 pairs. Compare with the values from before.'],
        ['Return automatically', 'If a test fails, the group gets its old configuration back, and the program stops with a clear message.'],
        ['Plant ten errors', 'Break data and devices in ten ways and note at which stage each error is found. Improve the checks until at least 7 are found before a device is touched.'],
        ['Automate the check', 'Let the checks and the difference run for each change in Git, for example with a Git hook or a free CI service.'],
      ],
      deliverables: ['The repository with data, templates, checks and rollout', 'At least 20 automatic tests', 'The table with ten planted errors', 'A recording or log of a failed rollout that returns by itself'],
      expected: 'A new VLAN is one change in one file. The pipeline shows the lines for all affected devices, rolls them out in three stages in less than ten minutes, and the second run reports no change.',
      rubric: [
        ['Correct data model', 20, 'No value is stored twice, and a new site needs no change in the code'],
        ['Checks', 30, 'At least 7 of 10 planted errors are found before a device is touched'],
        ['Safe rollout', 30, 'Stages, tests and automatic return work, and a log proves it'],
        ['Quality of the code', 20, 'At least 20 tests, clear messages, and no secrets in the repository'],
      ],
      mistakes: ['Putting logic into the templates. Calculate in Python and keep the templates simple', 'Comparing raw text with timestamps, so that each run shows a difference', 'Testing only whether the commands were accepted. A configuration can be accepted and still cut the network'],
      extensions: ['Fetch the data from a local NetBox instead of YAML', 'Report drift every night and open an issue for each device'],
      documentation: 'Write a guide for a colleague with two tasks: add a VLAN, and undo the last change. Let somebody follow it.',
      portfolio: 'Show the change of three lines, the difference that it creates, and the log of the failed rollout.',
      interview: 'Describe an error that your checks missed and how you changed the pipeline afterwards.',
      safety: 'Use only lab devices. A program with access to real devices needs an own account, limited rights and the approval of the owner.',
    },
    {
      key: 'monitoring-station', title: 'A monitoring station that finds the cause', hours: 24,
      problem: 'The users of a small network always notice faults before the administrator. You build a station that measures delay, loss and load, stores two weeks of data, and sends few but useful alarms.',
      useCase: 'Every network operations centre works with such data, and small companies need the same in a cheap form.',
      skills: ['Measurement', 'Time series in a database', 'Alarm rules', 'Statistics for operations'], tools: ['python', 'git', 'postgresql', 'vscode'], otherTools: ['SNMP tools or the counters of Linux', 'SQLite as a simple alternative'],
      materials: 'A computer or an old laptop that runs for 14 days. Measure your own router, three public servers that allow pings, and your own devices. One small test packet every 10 seconds per target is enough.',
      requires: ['monitoring', 'quality-of-service', 'packet-analysis'],
      steps: [
        ['Write down the questions', 'List five questions that the station should answer, for example "Was the line or the Wi-Fi at fault at 20:15?". Derive the measurements from them.'],
        ['Measure', 'Every 10 seconds: ping to the router, to the first provider router and to three servers. Every minute: byte counters and errors of the interfaces. Every hour: a DNS question with its time.'],
        ['Store', 'Save the time in UTC, the target, the value and the state. Calculate the amount for a year first. A missing answer is stored too, not left out.'],
        ['Show', 'Create a page with the last 24 hours: median and 95th percentile of the delay, loss per hour, and load of the line. At most four graphs.'],
        ['Find the normal state', 'After seven days, calculate the usual values for each hour. Mark hours that lie far outside.'],
        ['Write three alarms', 'With waiting time, an end condition and dependencies. If the router is silent, no other alarm is sent. Each message names the first step for the reader.'],
        ['Create faults', 'Cause five faults on purpose: Wi-Fi far away, cable out, large upload, wrong DNS server, router restarted. Note whether and how fast the station reports each one.'],
        ['Write the report', 'Two pages about 14 days: availability, the three worst hours with their causes, and one recommendation with numbers.'],
      ],
      deliverables: ['The programs with a start that survives a reboot', 'A database with at least 14 days', 'The page with four graphs', 'The table with five created faults', 'The report of two pages'],
      expected: 'The station separates a fault in the Wi-Fi from a fault of the provider without your help. It reports at least 4 of 5 created faults within two minutes and sends no more than three false alarms in 14 days.',
      rubric: [
        ['Reliable measurement', 30, 'Less than 1% of the measurements are missing for reasons inside the station, and lost pings are stored'],
        ['Alarms', 30, 'At least 4 of 5 faults are reported in two minutes, with at most three false alarms'],
        ['Analysis', 25, 'The report explains the three worst hours with data from at least two sources'],
        ['Presentation', 15, 'A stranger reads the state of the network from the page in 30 seconds'],
      ],
      mistakes: ['Storing local time, so that one hour disappears or doubles when the clock changes', 'Leaving out lost pings. The average then looks best when the line is worst', 'Measuring over the same Wi-Fi that you want to judge without a ping to the router. Then you cannot separate the two'],
      extensions: ['Read the counters of a switch or router by SNMP version 3', 'Measure from a second place and compare the two views'],
      documentation: 'Describe each measurement with interval, target and unit, and what a missing value means.',
      portfolio: 'Show the graph of one bad evening with a caption that explains the cause.',
      interview: 'Explain how you reduced false alarms and which real fault this change could hide.',
      safety: 'Measure only devices that belong to you or public servers that accept it, with a low rate. Do not store the names of visited websites of other people.',
    },
  ],
};
