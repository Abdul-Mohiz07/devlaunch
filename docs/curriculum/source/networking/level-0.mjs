export default {
  goal: 'Explain how a message travels from one device to another, and calculate roughly how long it takes.',
  modules: [
    {
      key: 'first-journey',
      title: 'Follow one message across a network',
      why: 'Every later topic is a closer look at one step of this journey, so you need the whole route in your head first.',
      hours: 4,
      after: [],
      objectives: ['Name the devices between your laptop and a server, and say what each one does', 'Explain why data travels in packets', 'Read the output of ping and traceroute', 'Say on which part of the route a simple fault lies'],
      topics: ['Packets', 'Switch, access point and router', 'Headers', 'ping and traceroute', 'Finding the broken part'],
      terms: {
        'Packet': 'A small piece of data that carries the address of its receiver and travels on its own.',
        'Header': 'The information in front of the data that tells the devices on the way what to do with it.',
        'Switch': 'A device that connects the machines inside one local network.',
        'Router': 'A device that passes packets from one network to another.',
        'Protocol': 'An agreed set of rules, so that both sides understand each other.',
        'Latency': 'The time that data needs on its way, usually given in milliseconds.',
        'Server': 'A computer that waits for requests and answers them.',
      },
      lesson: [
        ['A message travels in pieces', [
          'A network is a set of devices that can send data to each other. The data does not travel as one block. The sender cuts it into packets, and each packet holds at most about 1,460 bytes of your data. Every packet carries the address of the receiver, so it can travel on its own.',
          'The reason is sharing. Imagine a film of 4 GB that occupies the line until it has gone through. Nobody else could send a message for minutes. With packets, a chat message slips in between two pieces of the film. The program counts the packets of a photo with 3 MB. It needs 2,055 of them, and the last one is not full.',
        ], { lang: 'python', code: `
from math import ceil
photo = 3_000_000      # bytes
per_packet = 1_460     # bytes of your data in one packet
packets = ceil(photo / per_packet)
print(packets, "packets")
print(photo - (packets - 1) * per_packet, "bytes in the last one")
` }],
        ['Who handles the packet on the way', [
          'You open a website on a laptop at home. The laptop sends the packets by radio to an access point, which passes them on to a cable. A switch delivers data between machines of the same local network, for example from the laptop to a printer.',
          'The website is not in your home, so the packets go to the router. A router connects networks. It reads the address on the packet and picks the next router in the right direction, until the last one hands the packet to the server. At home, one plastic box contains access point, switch and router. In an office they are separate machines.',
        ]],
        ['Envelopes inside envelopes', [
          'Each stage of the journey needs its own information. So the data gets several headers, like a letter that you put into an envelope and then into a bigger one. The inner header names the program that should receive the data. The next one carries the addresses of the two computers. The outer one is only for the next device on the cable.',
          'The program adds the usual sizes. A full packet grows from 1,460 to 1,518 bytes. At every router, the outer envelope is removed and replaced by a new one. The address of the receiver, one layer further inside, stays the same up to the server.',
        ], { lang: 'python', code: `
size = 1_460
print(f"{'your data':28}{size:5} bytes")
layers = [("+ TCP: which program", 20), ("+ IP: which computer", 20),
          ("+ Ethernet: next device", 14), ("+ Ethernet: check value", 4)]
for name, extra in layers:
    size += extra
    print(f"{name:28}{size:5} bytes")
` }],
        ['See the route yourself', [
          'Two small programs show the route. "ping" sends a test packet and measures the time until the answer comes back. "traceroute" (on Windows "tracert") lists the routers on the way. The sample shows a typical home connection with example addresses.',
          'Line 1 is the router at home. From line 3 to line 4 the time jumps from 12 to 58.7 ms and stays high afterwards. A jump that stays usually means a long distance, for example a cable to another country. If only one line is slow and the later ones are fast, nothing is wrong. That router simply answers test packets late.',
        ], { lang: 'text', code: `
$ traceroute -n 198.51.100.20
 1  192.168.1.1      1.9 ms
 2  100.64.0.1      11.4 ms
 3  203.0.113.9     12.0 ms
 4  203.0.113.41    58.7 ms
 5  198.51.100.20   59.3 ms
` }],
        ['Where a journey breaks', [
          '"The internet does not work" is not one fault. The laptop may have lost the radio link, the box at home may have frozen, or the website may be down. In the browser, all of them look the same.',
          'Test from near to far. First ping your own router. If it answers, the part inside your home works. Then ping a machine on the internet. If that works too, try a second website. The first test that fails shows you the broken part.',
        ]],
      ],
      example: 'A help desk receives the call "the internet is down" from one room. Two pings show that the router answers and only one website does not, so nobody has to touch the network.',
      resources: {
        'netacad-networking-basics': 'Work through the opening part about devices and connections, and compare its words with the ones in this lesson.',
        'cnp3': 'Read the introduction for a second explanation of why networks use packets. Skip the formulas for now.',
      },
      exercises: [
        ['Ping your router and then a public website, ten times each. Write down the average time of both.', 'The router answers in a few milliseconds, and the website takes clearly longer.', 'On Linux and macOS use "ping -c 10 address", on Windows "ping -n 10 address". The router is the "default gateway" in the network settings.'],
        ['Run traceroute to three websites. Mark for each result where your home ends and where the largest jump in time stands.', 'The first line is the same in all three results, because every packet leaves through your own router.', 'Lines with stars are routers that do not answer. That is normal.'],
        ['Draw the route of a message from your phone to the phone of a friend in another city. Use boxes for devices and write on each line whether it is radio or cable.', 'Your drawing contains at least two access points or radio masts, two routers and a server in between.'],
      ],
      tools: [],
      otherTools: ['ping', 'traceroute or tracert'],
      skills: ['Network basics', 'ping and traceroute'],
      quiz: [
        { q: 'You send a file of 1,000,000 bytes. Each packet holds 1,460 bytes of your data. How many packets are needed?', n: 685, calc: 'ceil(1000000 / 1460)', unit: 'packets', why: '1,000,000 / 1,460 = 684.9. The rest needs a packet too, so the answer is 685.' },
        { q: 'Which part of a packet stays the same on the whole way from your laptop to the web server?', a: ['The IP address of the server', 'The outer Ethernet header with the next device', 'The number of routers that it still has to pass'], why: 'Each router replaces the outer envelope, but the address of the receiver must survive, or the next router would not know the direction.' },
        { q: 'In a traceroute, line 4 shows 90 ms, and lines 5 to 8 show about 20 ms. What does this tell you?', a: ['Router 4 answers test packets slowly, but passes others on normally', 'Router 4 is overloaded and slows down every packet that goes through it', 'The cable between routers 4 and 5 is damaged'], why: 'If router 4 delayed all traffic, the later lines would be slow as well, because their packets also pass router 4.' },
        { q: 'Your laptop prints on the printer in the next room, but no website opens. Where do you look next?', a: ['At the router and the line to the provider', 'At the network card of the laptop, because it sends all data', 'At the printer, because it may block the line'], why: 'Printing proves that the laptop and the local network work. Only traffic that leaves the home fails.' },
        { q: 'An office has 20 computers in one room that should exchange files. Which device connects them to one local network?', a: ['A switch', 'A server, because it stores the files', 'A second line from the provider'], why: 'A switch joins machines inside one network. A server may store files, but it also has to be connected to the switch.' },
      ],
      projects: ['home-network-map'],
      completion: ['You can draw the route from your laptop to a website from memory and name every device', 'You scored at least 70% in the assessment'],
      bridge: 'You know the route, but not yet how much data fits through it or how long it takes, and for that you need bits and units.',
      replaces: [],
    },
    {
      key: 'bits-and-speed',
      title: 'Count in bits, bytes and seconds',
      why: 'Addresses are bit patterns and speeds are bits per second, so mistakes with units lead to wrong orders and wrong diagnoses.',
      hours: 5,
      after: ['first-journey'],
      objectives: ['Convert numbers from 0 to 255 between decimal, binary and hexadecimal', 'Calculate how long a transfer takes', 'Separate the time for sending from the time for travelling', 'Explain why a faster line does not make everything faster'],
      topics: ['Binary numbers', 'Hexadecimal', 'Mbit/s and MB/s', 'Transmission time', 'Travel time'],
      terms: {
        'Bit': 'The smallest unit of data, either 0 or 1.',
        'Byte': 'A group of eight bits, which can hold a number from 0 to 255.',
        'Hexadecimal': 'A way to write numbers with sixteen digits, 0 to 9 and a to f, where one digit stands for four bits.',
        'Bandwidth': 'How many bits per second a line can carry.',
        'Throughput': 'How many bits per second of data really arrive.',
        'Round-trip time': 'The time from sending a packet until its answer arrives, short RTT.',
      },
      lesson: [
        ['Eight places, each worth double', [
          'A cable carries only two states, so everything in a network is written with 0 and 1. In the decimal system each place is worth ten times the place to its right. In the binary system it is worth two times. The eight places of a byte are worth 128, 64, 32, 16, 8, 4, 2 and 1.',
          'To convert 192, subtract the largest place that fits. 192 - 128 = 64, and 64 - 64 = 0. So the first two places are 1 and the rest are 0, which gives 11000000. The program prints more examples, and converts 11100000 back: 128 + 64 + 32 = 224.',
        ], { lang: 'python', code: `
for number in (192, 168, 10, 37):
    print(f"{number:3} = {number:08b}")
print(int("11100000", 2))
` }],
        ['Hexadecimal is short binary', [
          'Long rows of 0 and 1 are hard to read. Hexadecimal packs four bits into one digit. After 9 it continues with a = 10 up to f = 15. So one byte always has two hexadecimal digits, from 00 to ff.',
          'Hardware addresses such as 3c:52:82:0a:9f:e1 are written this way: six pairs, so six bytes, or 48 bits. Take the first pair, 3c. The 3 is worth 3 x 16 = 48, and the c is 12. Together that is 60. The output shows the same byte in all three forms.',
        ], { lang: 'python', code: `
address = "3c:52:82:0a:9f:e1"
for pair in address.split(":")[:3]:
    value = int(pair, 16)
    print(pair, "=", value, "=", f"{value:08b}")
print(len(address.split(":")) * 8, "bits")
` }],
        ['Bits per second are not bytes per second', [
          'Lines are sold in megabits per second, written Mbit/s. Files and download windows count in bytes. One byte has eight bits, so a line of 100 Mbit/s carries at most 12.5 MB per second. A customer who sees "12 MB/s" on such a line has no fault.',
          'The program transfers a file of 700 MB. Multiply by 8 to get bits, then divide by the speed. In practice it takes a little longer. Headers, check values and small gaps between packets need space too, and even in the best case only 94.9% of a line carries your data.',
        ], { lang: 'python', code: `
file_bytes = 700_000_000
for name, mbit in (("weak Wi-Fi", 20), ("Fast Ethernet", 100), ("Gigabit", 1000)):
    seconds = file_bytes * 8 / (mbit * 1_000_000)
    print(f"{name:14}{seconds:6.1f} s")
print(f"{1460 / 1538:.1%} of the line carries your data")
` }],
        ['Two kinds of delay', [
          'A packet is late for two different reasons. First, the sender has to push its bits onto the line, one after the other. This depends on the size and on the bandwidth. Second, the signal has to travel. In a glass fibre it covers about 200,000 km per second, however fast the equipment is.',
          'The output compares both. Pushing 1,500 bytes onto a line of 10 Mbit/s takes 1.2 ms, and with 1,000 Mbit/s almost nothing. But 1,200 km of cable, about the road distance from Karachi to Lahore, always cost 6 ms in one direction. You can buy bandwidth. You cannot buy a shorter distance.',
        ], { lang: 'python', code: `
def send_ms(size_bytes, mbit):
    return size_bytes * 8 / (mbit * 1_000_000) * 1000
def travel_ms(km):
    return km / 200_000 * 1000
print(f"10 Mbit/s:   {send_ms(1500, 10):.3f} ms to send")
print(f"1000 Mbit/s: {send_ms(1500, 1000):.3f} ms to send")
print(f"1200 km:     {travel_ms(1200):.3f} ms to travel")
` }],
        ['Why the faster line feels the same', [
          'A web page of 40 kB comes from a server with a round-trip time of 150 ms. Before the page arrives, laptop and server exchange messages for two round trips, so 300 ms pass. The page itself has 320,000 bits. At 20 Mbit/s it takes 16 ms, in total 316 ms. At 100 Mbit/s it takes 3 ms, in total 303 ms.',
          'Five times the bandwidth saves 13 ms, and nobody notices. For a film of 4 GB the same change saves more than 20 minutes. So ask first what is slow. Large transfers need bandwidth. Many small requests need a short round-trip time, which usually means a server that stands closer.',
        ]],
      ],
      example: 'A school wants to pay for a line that is five times faster because its online register reacts slowly. A ping of 280 ms to the register shows that the distance is the problem, and the money is saved.',
      resources: {
        'iperf': 'Look at the basic example with one server and one client, and find the lines that show the transferred bytes and the bits per second.',
      },
      exercises: [
        ['Convert 10, 77, 172 and 240 to binary by hand, and then 01011010 and 11111100 to decimal. Check with Python.', 'f"{77:08b}" prints 01001101, and int("11111100", 2) prints 252.'],
        ['Measure the speed of your connection with any speed test. Calculate how long a download of 2 GB should take, then download something of a known size and compare.', 'The measured time is longer than the calculated one, but not more than about twice as long.', 'Speed tests show Mbit/s. Multiply the size in bytes by 8.'],
        ['Install iperf3 on two of your own devices and measure the speed between them, first through Wi-Fi, then with a cable if you have one.', 'You can name both values in Mbit/s and in MB/s.', 'Start "iperf3 -s" on the first device and "iperf3 -c address" on the second.'],
      ],
      tools: ['python'],
      otherTools: ['iPerf3'],
      skills: ['Binary and hexadecimal', 'Speed and delay calculations'],
      quiz: [
        { q: 'A backup of 1.5 GB goes over a line that carries 50 Mbit/s. How many seconds does it take at least?', n: 240, tol: 1, unit: 's', calc: '1.5e9 * 8 / 50e6', why: '1.5 GB are 12,000 million bits. Divided by 50 million bits per second, this gives 240 s, or 4 minutes.' },
        { q: 'What is the binary number 10101100 in decimal?', n: 172, calc: 'int("10101100", 2)', why: '128 + 32 + 8 + 4 = 172. The other places are 0.' },
        { q: 'A signal travels through 900 km of glass fibre at 200,000 km per second. How many milliseconds does one direction take?', n: 4.5, tol: 0.05, unit: 'ms', calc: '900 / 200000 * 1000', why: '900 / 200,000 = 0.0045 s = 4.5 ms. The way back takes the same time again.' },
        { q: 'A customer pays for 100 Mbit/s, and the browser shows a download of 11.8 MB/s. What do you tell him?', a: ['The line works as it should', 'The line reaches only about 12% of the speed that he pays for', 'The Wi-Fi must be the limit, because cables are faster'], why: '11.8 MB/s x 8 = 94.4 Mbit/s. The rest goes to headers and gaps. The figure looks low only because it counts bytes.' },
        { q: 'A program sends 200 tiny requests, one after the other, to a server far away, and needs a whole minute. What helps most?', a: ['Fewer round trips, or a server that is closer', 'A line with ten times the bandwidth, so that each request is sent faster', 'Smaller request texts'], why: '60 s / 200 = 0.3 s per request. That is waiting time for the round trip. Tiny requests hardly use any bandwidth.' },
      ],
      projects: ['home-network-map'],
      completion: ['You convert any number from 0 to 255 to binary without a tool', 'You can estimate the time of a transfer within 20%', 'You scored at least 70% in the assessment'],
      bridge: 'You can now count what a line carries, and the next step is to look at the cable itself and at the frames on it.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'home-network-map', title: 'Map and measure the network around you', hours: 5,
      problem: 'Hardly anybody knows which devices share their home or hostel network, and how fast each part of it really is. You draw the network, measure three parts of it, and find the slowest one.',
      useCase: 'Every support visit and every takeover of an unknown office starts with this: a drawing, an inventory and a few measurements.',
      skills: ['Network inventory', 'Measuring latency and throughput', 'Technical drawing'], tools: [], otherTools: ['iPerf3', 'ping and traceroute', 'Paper, or any free drawing program'],
      materials: 'Your own home network, or that of a friend who agrees. You need at least two devices that can run iPerf3, for example a laptop and an Android phone. If you have only one device, use the public speed test of your provider for the third measurement. All software is free.',
      requires: ['first-journey', 'bits-and-speed'],
      steps: [
        ['List the devices', 'Open the settings page of the home router and copy the list of connected devices. Note for each one a name, the address, and whether it uses radio or cable. Identify at least 5 devices, or all of them if there are fewer.'],
        ['Draw the map', 'Draw every device as a box and every connection as a line. Write the link type and the nominal speed on the line, for example "cable, 1 Gbit/s". Add the router, the line to the provider and one server on the internet.'],
        ['Measure the delay', 'Send 50 pings to the router, 50 to a site in your country and 50 to a site on another continent. Note the smallest, the average and the largest time, and the number of lost packets.'],
        ['Measure the throughput', 'Run iPerf3 between two devices for 10 seconds, three times next to the access point and three times in the farthest room. Then run an internet speed test three times. Keep the middle value of each group.'],
        ['Find the bottleneck', 'Write all results on the map. Mark the slowest part on the way from the farthest room to the internet. Calculate how long a file of 1 GB needs over this route.'],
        ['Check your calculation', 'Transfer or download a file of at least 200 MB and stop the time. Compare it with your calculation and explain a difference of more than 25%.'],
        ['Recommend one change', 'Name one change that would help most, for example another place for the access point. Say what it costs and which measured value should improve.'],
      ],
      deliverables: ['The map with devices, links and measured values', 'A table with all measurements, dates and places', 'Half a page with the bottleneck, the calculation and one recommendation'],
      expected: 'One page on which a stranger can see all devices and the slowest link. A typical result: 400 Mbit/s next to the access point, 45 Mbit/s in the farthest room, and an internet line of 50 Mbit/s that is not the main problem.',
      rubric: [
        ['Completeness of the map', 25, 'All devices from the router list are drawn, and every link has a type and a speed'],
        ['Quality of the measurements', 30, 'Each value was measured at least three times, with place and time noted'],
        ['Calculation', 20, 'Units are right, and the prediction is within 25% of the stopped time or the difference is explained'],
        ['Conclusion', 25, 'The bottleneck follows from the numbers, and the recommendation names the value that should change'],
      ],
      mistakes: ['Mixing up MB/s and Mbit/s. The error is a factor of 8, so check every result with a rough estimate', 'Measuring while somebody else watches films. Repeat the test at a quiet time and note both results', 'Testing the internet line through weak Wi-Fi and blaming the provider. Measure the line next to the router or with a cable'],
      extensions: ['Repeat the measurements in the evening and in the early morning, and compare them', 'Move the access point by two metres or to a higher place, and measure the farthest room again'],
      documentation: 'Keep the raw numbers in a table, not only the averages. Write down the devices, the date and the distance to the access point.',
      portfolio: 'Show the map with real numbers, but remove names of people, public addresses and serial numbers.',
      interview: 'Explain how you separated a slow radio link from a slow provider line, and which measurement convinced you.',
      safety: 'Measure only networks that belong to you or whose owner agrees. Do not open devices, and do not climb on furniture to reach an access point.',
    },
  ],
};
