export default {
  goal: 'You can judge machines over their whole life: fatigue, vibration, engine and cooling cycles, a finite element program of your own, and the control loop around the machine.',
  modules: [
    {
      key: 'fatigue',
      title: 'Design parts that survive a million cycles',
      why: 'Most broken machine parts did not break from one high load but from a moderate load that came back again and again.',
      hours: 14,
      after: ['torsion-shafts', 'gears-bearings'],
      objectives: ['Explain how a fatigue crack starts, grows and ends', 'Estimate the endurance limit of a real steel part', 'Combine notch, alternating and mean stress into a safety factor', 'Add the damage of different loads'],
      topics: ['Load cycles', 'S-N curve', 'Endurance limit', 'Notch factor', 'Goodman line', 'Damage sum', 'Crack growth'],
      terms: {
        'Fatigue': 'Damage from repeated load, at stresses far below the tensile strength.',
        'Alternating stress': 'Half the distance between the highest and the lowest stress of a cycle.',
        'Mean stress': 'The average of the highest and the lowest stress of a cycle.',
        'S-N curve': 'A diagram that shows how many cycles a material survives at each stress.',
        'Endurance limit': 'The alternating stress below which many steels survive practically without end.',
        'Fracture toughness': 'The resistance of a cracked material against sudden fracture.',
      },
      lesson: [
        ['The load of yesterday breaks the part today', [
          'Bend a paper clip once, and nothing happens. Bend it twenty times, and it breaks. A machine shaft under a sideways load is bent once per turn. At 1,450 turns per minute it collects a million cycles in under twelve hours.',
          'The damage has three stages. A tiny crack starts at the surface, mostly at a notch or a scratch. It grows a little with each cycle. At the end the remaining area is too small, and the part snaps in one moment. No bending warns you, even in ductile steel.',
        ]],
        ['From a polished test bar to your shaft', [
          'Test bars of steel survive endless bending at about half of their tensile strength. For a steel with 600 MPa this is 300 MPa. Your shaft is not a polished test bar. A turned surface lowers the value by the factor 0.83, a diameter of 25 mm by 0.88, and a wish for 99% reliability by 0.81.',
          'The product is 300 x 0.83 x 0.88 x 0.81 = 178 MPa. Handbooks give formulas for these factors. Rust removes the limit altogether. Aluminium alloys have none at all, so for them you always name a number of cycles.',
        ]],
        ['Notch, mean stress and one safety factor', [
          'Take the 25 mm shaft from the earlier module. Bending gives 58.7 MPa, and because the shaft turns, this stress alternates. The steady torque counts as a mean stress of 33.9 MPa. The shoulder raises the alternating part by a notch factor of 1.8.',
          'The Goodman line adds both shares: alternating stress / endurance limit plus mean stress / tensile strength equals 1 / safety. The result is 1.54. The same shaft had a factor above 5 against yielding. Look at the other lines: a sharp corner brings the factor down to 1.18, a generous fillet lifts it to 2.06. The radius costs nothing.',
        ], { lang: 'python', code: `
tensile, limit = 600, 178                 # MPa
alternating, mean = 58.7, 33.9            # MPa, from bending and torque
for corner, notch in [("large fillet", 1.3), ("small fillet", 1.8), ("sharp", 2.4)]:
    used = notch * alternating / limit + mean / tensile
    print(f"{corner:13} safety {1 / used:.2f}")
` }],
        ['Different loads share one life', [
          'A mixer sees heavy, medium and light starts. For each stress the S-N curve gives the cycles to failure. Here it is a straight line in a chart with logarithmic axes, from 540 MPa at 1,000 cycles to 178 MPa at a million. Miner proposed to add the used shares: cycles done / cycles possible.',
          'In one year the sum is 0.49, so the shaft lasts about two years. The heavy starts are only 1% of the cycles but cause a tenth of the damage. The sum is a rough rule. Real parts fail between about half and twice the predicted life, or even further away, so inspect them earlier.',
        ], { lang: 'python', code: `
from math import log10
b = log10(178 / 540) / 3                   # slope of the S-N line
year = [(300, 2_000), (240, 20_000), (190, 200_000)]   # MPa, cycles
total = 0
for stress, cycles in year:
    possible = 1_000 * (stress / 540)**(1 / b)
    total += cycles / possible
    print(f"{stress} MPa: {possible:8.0f} possible, share {cycles / possible:.2f}")
print(f"sum {total:.2f}, life {1 / total:.1f} years")
` }],
        ['Live with a crack, or stop it early', [
          'Large structures always contain small cracks. The stress intensity at a surface crack is about 1.12 x stress x square root of (pi x crack depth in metres). For 150 MPa and 2 mm this is 13 MPa root metre. A steel with a toughness of 60 breaks when the crack reaches about 40 mm. Between these depths you have time to find it.',
          'To make parts last, round every notch and avoid scratches at high stress. Rolling or shot peening presses the surface together, so cracks stay closed. Keep welds, holes and stamped numbers out of the zones that work hardest.',
        ]],
      ],
      example: 'An engineer stamps the serial number into the most highly loaded face of an axle. Two years later the axle breaks exactly through the figure 4.',
      resources: {
        'ocw-mechanics-materials-2': 'Look for the notes on fatigue and fracture, and solve one problem with an S-N curve and one with crack growth.',
        'ocw-machine-design': 'Compare how the course sizes a shaft against fatigue with the four factors of this lesson.',
      },
      exercises: [
        ['Calculate the endurance limit for a steel with 800 MPa, using the factors 0.77, 0.88 and 0.81.', 'About 220 MPa. The surface factor is lower, because strong steels are more sensitive to roughness.'],
        ['The shaft of the lesson gets a diameter of 30 mm with the same loads and a notch factor of 1.8. Find the new safety factor.', 'About 2.65, because both stresses fall by the factor 1.728.'],
        ['Remove the 2,000 heavy starts from the damage sum. How long does the shaft live now?', 'About 2.3 years. The many light starts dominate here.'],
        ['Bend ten equal paper clips by 90 degrees and ten by 45 degrees until they break. Count and draw both groups.', 'The smaller angle gives clearly more cycles, and the counts within one group still differ a lot.'],
      ],
      tools: ['python'],
      skills: ['Fatigue analysis', 'Notch design', 'Life estimation'],
      quiz: [
        { q: 'A stress moves between 200 MPa and 40 MPa. How large is the alternating stress?', n: 80, tol: 0.5, unit: 'MPa', calc: '(200 - 40) / 2', why: 'Half the distance between the extremes: 160 / 2 = 80 MPa. The mean stress is 120 MPa.' },
        { q: 'The alternating stress with notch is 90 MPa, the endurance limit 180 MPa, the mean stress 60 MPa and the tensile strength 600 MPa. What is the Goodman safety factor?', n: 1.67, tol: 0.02, unit: '', calc: '1 / (90 / 180 + 60 / 600)', why: '90 / 180 + 60 / 600 = 0.6, and 1 / 0.6 = 1.67.' },
        { q: 'A turning shaft breaks at a sharp shoulder after three months. Which change is most effective for the money?', a: ['A larger fillet at the shoulder', 'The same shaft from a steel with a higher modulus', 'A thicker layer of paint on the shoulder'], why: 'The fillet lowers the notch factor directly. All steels have nearly the same modulus, and paint does not carry load.' },
        { q: 'Why can an aluminium part not simply be called "safe for ever"?', a: ['Its S-N curve keeps falling', 'It melts slowly at room temperature', 'Its tensile strength drops with each cycle by a fixed amount'], why: 'Many steels show a limit. Aluminium alloys do not, so you design for a stated number of cycles and inspect.' },
        { q: 'A part uses 0.2 of its life per year with load A and 0.3 with load B. After how many years does the damage sum reach 1?', n: 2, tol: 0.01, unit: 'years', calc: '1 / (0.2 + 0.3)', why: 'The shares add up to 0.5 per year, so the sum reaches 1 after two years. Inspect well before that.' },
      ],
      projects: ['frame-solver'],
      completion: ['You calculated a safety factor against fatigue for one shaft of your own', 'You can name three ways to make a part last longer without more material', 'You scored at least 70% in the assessment'],
      bridge: 'Cycles come from motion, and the worst cycles come when a machine meets its own natural frequency.',
      replaces: [],
    },
    {
      key: 'vibration',
      title: 'Find and quiet the vibration of a machine',
      why: 'Vibration loosens bolts, ruins bearings and tires people, and it also tells you early what is wrong.',
      hours: 13,
      after: ['fatigue', 'dynamics'],
      objectives: ['Calculate the natural frequency of a machine on springs', 'Predict amplification near resonance', 'Choose mounts that isolate a motor', 'Read a frequency spectrum'],
      topics: ['Natural frequency', 'Damping', 'Resonance', 'Transmissibility', 'Isolation', 'Frequency spectrum', 'Unbalance'],
      terms: {
        'Natural frequency': 'The frequency at which a system swings by itself after a push.',
        'Damping': 'Loss of vibration energy, for example in rubber or oil.',
        'Resonance': 'Strong vibration when the excitation meets the natural frequency.',
        'Transmissibility': 'The force that reaches the floor divided by the force that the machine creates.',
        'Spectrum': 'A chart that shows how strong each frequency is in a signal.',
        'Unbalance': 'A mass that does not lie on the axis of rotation and pulls outwards while turning.',
      },
      lesson: [
        ['Each machine has its own rhythm', [
          'Push a child on a swing. The swing decides the rhythm, not you. A motor of 40 kg on rubber mounts behaves in the same way. Its natural frequency is the square root of (stiffness / mass) divided by 2 pi. With 400,000 N/m for all mounts together this is 100 rad/s, or 15.9 Hz.',
          'There is a quick check without any data sheet. Measure how far the mounts sink under the machine. A sink of 1 mm means about 15.8 Hz, and 4 mm means half of that. Soft mounts and heavy machines swing slowly.',
        ]],
        ['When both rhythms meet', [
          'A motor at 1,450 turns per minute shakes 24.2 times per second. Divide this by the natural frequency, and you get the ratio r. The program shows how much of the shaking force reaches the floor, for a light damping of 5%.',
          'At r = 1 the floor feels ten times the force. That is resonance, and only damping limits it. Below r = 1.41 mounts make things worse, never better. Above it they isolate. Our mounts give r = 1.52, and 77% still passes. At r = 3 only 13% passes.',
        ], { lang: 'python', code: `
from math import sqrt
def transmitted(r, damping=0.05):
    d = (2 * damping * r)**2
    return sqrt((1 + d) / ((1 - r**2)**2 + d))

for r in [0.5, 0.9, 1.0, 1.41, 1.52, 2.0, 3.0]:
    print(f"r = {r:4}: {transmitted(r):5.2f} of the force reaches the floor")
` }],
        ['Choose softer mounts', [
          'We want r = 3, so the natural frequency must be 24.2 / 3 = 8.06 Hz. The stiffness follows from mass x (2 pi x frequency) squared = 40 x 50.6 squared = 102,000 N/m. Four mounts share this, so each needs about 25,600 N/m. The motor sinks by 3.8 mm.',
          'Soft mounts have a price. The motor moves more, so pipes and cables need flexible pieces. While it starts, it passes through its resonance, and it should do so quickly. If a mount cannot be soft enough, add a heavy base plate. More mass lowers the natural frequency too.',
        ]],
        ['Listen with a spectrum', [
          'A sensor on a bearing gives a signal that looks like pure noise. The Fourier transform splits it into frequencies. The program builds such a signal: a strong part at 24.25 Hz, a weak one at 87 Hz, and much noise. It finds both.',
          'Now think. The first peak is the turning speed, so a part is out of balance. The second is no multiple of the speed. A bearing 6205 with damage on its outer ring gives about 3.6 hits per turn, so about 87 Hz at this speed. Order a new bearing now, and change it during the next planned stop.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
rate = 2000                                     # samples per second
t = np.arange(0, 4, 1 / rate)
signal = 1.2 * np.sin(2 * np.pi * 24.25 * t) + 0.4 * np.sin(2 * np.pi * 87 * t)
signal += rng.normal(0, 0.8, t.size)            # noise
size = np.abs(np.fft.rfft(signal)) * 2 / t.size
freq = np.fft.rfftfreq(t.size, 1 / rate)
for k in np.argsort(size)[::-1][:2]:
    print(f"{freq[k]:.2f} Hz, amplitude {size[k]:.2f} m/s2")
` }],
        ['Small masses, large forces', [
          'A mass of 10 g sits 100 mm from the axis of a fan wheel. At 3,000 turns per minute it pulls with mass x radius x angular speed squared = 0.01 x 0.1 x 314 squared = 99 N, fifty times per second. At 9,000 turns the force is nine times as large.',
          'So balance the wheel before you change the mounts. Clean it first, because dust on one blade is the usual cause. Shafts have a natural frequency as well, their critical speed. Keep the working speed well away from it, and never run a machine faster than its label says. A wheel that bursts throws its pieces through sheet metal.',
        ]],
      ],
      example: 'Office workers complain about a humming floor. The fan on the roof runs at 24 Hz, and the steel roof swings at 23 Hz. A new pulley changes the speed by a fifth, and the hum is gone.',
      resources: {
        'openstax-physics': 'Read the part on oscillations, with damping, forced oscillation and resonance.',
        'scipy-docs': 'Look at the signal processing part to learn about windows and sampling before you use real data.',
      },
      exercises: [
        ['A pump of 80 kg sinks 2 mm into its mounts. Find stiffness and natural frequency.', '392,000 N/m and 11.1 Hz.', 'Stiffness = weight / sink.'],
        ['Change the damping to 0.2 and compare r = 1 and r = 3.', 'At r = 1 the value falls from 10 to 2.7, and at r = 3 it rises from 0.13 to 0.19. Damping helps at resonance and hurts isolation.'],
        ['Hang a mass on a spring or a rubber band, count 20 swings, and compare the frequency with the calculated one.', 'The two differ by less than about 15% for a spring. A rubber band differs more, because its line is curved.'],
        ['Use a phone app that records acceleration. Lay the phone on a washing machine or fan and look for the strongest frequency.', 'It matches the turning speed or a multiple of it. State the sampling rate of the phone, because it cannot show more than half of this rate.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Phone with a sensor app'],
      skills: ['Vibration analysis', 'Isolation design', 'Spectrum reading'],
      quiz: [
        { q: 'A machine of 100 kg stands on mounts with 900,000 N/m in total. What is its natural frequency?', n: 15.1, tol: 0.2, unit: 'Hz', calc: 'sqrt(900000 / 100) / (2 * pi)', why: 'The square root of 9,000 is 94.9 rad/s. Divided by 2 pi this gives 15.1 Hz.' },
        { q: 'A fan runs at 1,200 turns per minute. Which frequency does an unbalance show in the spectrum?', n: 20, tol: 0.1, unit: 'Hz', calc: '1200 / 60', why: 'The unbalance pulls once per turn: 1,200 / 60 = 20 Hz.' },
        { q: 'A machine shakes 15 times per second on mounts with a natural frequency of 14 Hz. What do you do?', a: ['Use much softer mounts', 'Use slightly softer mounts, for 13 Hz', 'Remove all damping from the mounts'], why: 'The ratio must be well above 1.41, for example 3. A change to 13 Hz still leaves the machine near resonance, and less damping makes the peak higher.' },
        { q: 'The speed of a wheel doubles. How does the force from its unbalance change?', a: ['It becomes four times as large', 'It doubles', 'It stays, because the mass is the same'], why: 'The force grows with the square of the angular speed. This is why wheels are balanced at or near their working speed.' },
        { q: 'A spectrum shows a new peak at 3.6 times the turning speed. What is the best next step?', a: ['Compare it with the bearing data and plan an exchange', 'Balance the wheel again, because every peak shows unbalance', 'Ignore it, since only whole multiples matter'], why: 'Unbalance appears at the turning speed itself. Peaks at odd ratios are typical for damage on a ring or ball of a bearing.' },
      ],
      projects: ['frame-solver'],
      completion: ['You sized a set of mounts for a machine of your choice', 'You found two hidden frequencies in a noisy signal', 'You scored at least 70% in the assessment'],
      bridge: 'You know how machines shake, and now you look at the two machines that surround us most: engines and coolers.',
      replaces: [],
    },
    {
      key: 'engines-cooling',
      title: 'Calculate engines and refrigerators',
      why: 'One turns heat into work and the other uses work to move heat, and both are judged by the same two laws.',
      hours: 13,
      after: ['thermodynamics', 'heat-transfer'],
      objectives: ['Compare an ideal engine cycle with a real engine', 'Calculate power and torque from size and pressure', 'Calculate a refrigeration cycle with real fluid data', 'Name the measures that save cooling energy'],
      topics: ['Otto cycle', 'Compression ratio', 'Mean effective pressure', 'Fuel consumption', 'Refrigeration cycle', 'Coefficient of performance', 'Refrigerant safety'],
      terms: {
        'Compression ratio': 'Cylinder volume at the bottom of the stroke divided by the volume at the top.',
        'Mean effective pressure': 'The constant pressure that would give the same work per cycle as the real, changing one.',
        'Displacement': 'The volume that all pistons sweep in one stroke.',
        'Coefficient of performance': 'Heat moved divided by the work that is needed to move it.',
        'Evaporator': 'The cold part of a cooling system, where the refrigerant boils and takes up heat.',
        'Condenser': 'The warm part, where the refrigerant becomes liquid and gives heat away.',
      },
      lesson: [
        ['Squeeze first, then burn', [
          'A petrol engine compresses its mixture, burns it, lets the gas push the piston and blows it out. Compression makes the later expansion longer, so more heat becomes work. For the ideal cycle, the efficiency depends only on the compression ratio r: 1 - 1 / r to the power 0.4.',
          'With r = 10 this gives 60%. Real petrol engines reach about 30 to 40% at their best point. Heat goes into the walls, burning takes time, the valves and pistons rub, and at low load the throttle brakes the engine. You cannot raise r freely either. The mixture would explode by itself, which is called knocking.',
        ]],
        ['How large must the engine be?', [
          'A four-stroke engine gives work in every second turn. Its power is mean effective pressure x displacement x turns per second / 2. Take a motorcycle with 150 cm3, a mean pressure of 9 bar and 7,500 turns per minute: 900,000 x 0.00015 x 125 / 2 = 8,440 W. The torque is power / angular speed = 10.7 N m.',
          'Now the fuel. If the engine burns 0.27 kg per kilowatt hour, it uses 0.27 x 43.5 = 11.7 MJ of fuel energy for 3.6 MJ of work. So the efficiency is 31%. The other 69% leaves through the exhaust and the cooling fins. That is why an engine without cooling air is destroyed within minutes.',
        ]],
        ['Heat can climb uphill', [
          'A refrigerator moves heat from a cold box into a warm room. It uses the fact that a liquid boils at a low temperature if the pressure is low. In the evaporator the refrigerant boils at -5 degrees and takes heat from the box. A compressor raises the pressure. Now the vapour can condense at 45 degrees and give its heat to the room. A narrow valve lets the liquid drop back to low pressure.',
          'The coefficient of performance, or COP, is the heat taken from the box divided by the compressor work. It is usually above 1, and this breaks no law. The heat is moved and not created.',
        ]],
        ['Follow the refrigerant with real data', [
          'The program uses R134a, a compressor efficiency of 70% and a cooling need of 2 kW. It takes the enthalpy before and after each step. At a condensing temperature of 45 degrees the COP is 2.8 and the compressor needs about 700 W.',
          'If the condenser is dirty and works at 55 degrees, the power rises to 930 W, a third more. With a clean, shaded condenser at 35 degrees it falls to 520 W. Keep the warm side cool and the cold side no colder than necessary. A brush for the condenser is often the cheapest energy saver in a shop.',
        ], { lang: 'python', code: `
from CoolProp.CoolProp import PropsSI
gas, cold, need = "R134a", 268.15, 2000            # K, W
h1 = PropsSI("H", "T", cold, "Q", 1, gas)          # leaves the evaporator
s1 = PropsSI("S", "T", cold, "Q", 1, gas)
for celsius in [35, 45, 55]:
    warm = celsius + 273.15
    p = PropsSI("P", "T", warm, "Q", 1, gas)
    h2 = h1 + (PropsSI("H", "P", p, "S", s1, gas) - h1) / 0.70   # compressor
    h3 = PropsSI("H", "T", warm, "Q", 0, gas)      # leaves the condenser
    cop = (h1 - h3) / (h2 - h1)
    print(f"{celsius} C: {p/1e5:4.1f} bar, COP {cop:.1f}, {need / cop:.0f} W")
` }],
        ['Respect the machine', [
          'Refrigerants stand under pressure and cause frostbite when they escape. Some, such as propane, burn. Several older ones damage the climate far more than carbon dioxide. In many countries only certified people may open such a circuit, and the gas must be collected.',
          'Engines produce carbon monoxide, which has no smell and kills in closed rooms. Never run one indoors. Do your learning with models, data sheets and closed systems. A thermometer on both heat exchangers already tells you a lot about a refrigerator.',
        ]],
      ],
      example: 'A shop owner wants a larger cooling unit because his drinks stay warm. The technician measures 58 degrees at the condenser, removes a cardboard box from its front, and no new unit is needed.',
      resources: {
        'coolprop': 'Look up how enthalpy and entropy are requested, and repeat the cycle with another refrigerant.',
        'ocw-unified-thermo': 'Use the material on heat engines and cycles to see the ideal cycles in pressure and volume diagrams.',
      },
      exercises: [
        ['Calculate the ideal efficiency for compression ratios of 8, 10, 12 and 14, and draw the curve.', '56, 60, 63 and 65%. Each further step brings less.'],
        ['Find power and torque of a four-stroke engine with 1.3 litres, 10 bar mean pressure and 4,000 turns per minute.', '43.3 kW and 103 N m.'],
        ['Change the evaporator to -20 degrees at 45 degrees on the warm side. What happens to COP and power?', 'The COP falls to about 1.9 and the power rises to about 1,050 W.'],
        ['Hold a thermometer to the back or the side of a refrigerator and into the box. Estimate the best possible COP.', 'Cold temperature / (warm - cold), in kelvin, gives a value of about 5 to 9. A real one reaches less than half of it.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Thermometer'],
      skills: ['Engine sizing', 'Refrigeration cycles', 'Energy efficiency'],
      quiz: [
        { q: 'A cooling unit moves 3,500 W with a COP of 2.5. How much electrical power does its compressor need?', n: 1400, tol: 10, unit: 'W', calc: '3500 / 2.5', why: 'Power = heat moved / COP = 1,400 W. The condenser must give away both, 4,900 W.' },
        { q: 'What is the ideal Otto efficiency for a compression ratio of 9, in percent?', n: 58.5, tol: 0.5, unit: '%', calc: '(1 - 9**-0.4) * 100', why: '1 - 1 / 9 to the power 0.4 = 0.585. A real engine reaches roughly half of it.' },
        { q: 'You leave the door of a running refrigerator open in a closed kitchen. What happens to the kitchen in the long run?', a: ['It gets warmer', 'It gets cooler, since cold air flows out', 'It keeps its temperature, because both effects cancel'], why: 'The unit gives the room the moved heat plus its electrical power. Only a condenser outside the room would cool it.' },
        { q: 'A cold room must hold 4 degrees. The evaporator works at -20 degrees. Why is this poor?', a: ['The lower temperature costs compressor power for nothing', 'The refrigerant cannot boil below zero', 'A cold evaporator takes up less heat from the air'], why: 'The COP falls with a larger distance between both temperatures. A larger evaporator surface would allow, for example, -4 degrees.' },
        { q: 'Which change gives a four-stroke engine more power at the same speed?', a: ['More pressure through a turbocharger', 'A longer exhaust pipe with the same losses', 'A thicker piston ring that seals and rubs more'], why: 'Power is mean pressure x displacement x half the turns per second. A turbocharger raises the pressure because more air enters.' },
      ],
      projects: ['cold-store'],
      completion: ['Your cycle program reproduces the three COP values', 'You can explain why a COP above 1 breaks no law', 'You scored at least 70% in the assessment'],
      bridge: 'Hand formulas stop at complex shapes, so next you write the method behind every simulation program.',
      replaces: [],
    },
    {
      key: 'finite-elements',
      title: 'Write a small finite element program',
      why: 'Whoever has built a solver once can judge the coloured pictures of the large programs.',
      hours: 15,
      after: ['beams', 'fatigue'],
      objectives: ['Assemble a stiffness matrix from simple elements', 'Apply supports and find reaction forces', 'Show that the error falls when the mesh gets finer', 'Use beam elements and compare them with a formula'],
      topics: ['Stiffness matrix', 'Assembly', 'Boundary conditions', 'Convergence', 'Beam element', 'Verification'],
      terms: {
        'Node': 'A point of the model where movements are calculated.',
        'Element': 'A small simple piece between nodes, such as a bar, a beam or a tetrahedron.',
        'Stiffness matrix': 'The table of numbers that links the movements of the nodes with the forces on them.',
        'Assembly of the matrix': 'Adding the small element matrices into the large matrix of the whole part.',
        'Boundary condition': 'A known movement or force, for example a node that cannot move.',
        'Convergence': 'The result settles towards one value while the elements get smaller.',
      },
      lesson: [
        ['Replace the body by springs', [
          'A bar behaves like a spring with the stiffness modulus x area / length. Take a stepped steel rod: 500 mm with an area of 200 mm2, then 500 mm with 100 mm2. The stiffnesses are 84,000 and 42,000 N/mm. The left end is fixed, and 10,000 N pull at the right end.',
          'By hand: the first piece stretches 10,000 / 84,000 = 0.119 mm and the second 0.238 mm. The tip moves 0.357 mm. A finite element program does nothing else. It cuts a body into pieces with simple rules, joins them at nodes and solves all equations together.',
        ]],
        ['Assemble, support, solve', [
          'Each bar element links two nodes. Its small matrix has the stiffness on the diagonal and the negative value beside it. The loop adds these values at the places of both nodes. The middle node receives something from both elements, and that is how neighbours feel each other.',
          'Without a support the whole rod could fly away, and the matrix cannot be solved. So we remove the row and the column of the fixed node. Afterwards we multiply the full matrix by the movements and get the reaction: -10,000 N, exactly the opposite of the load. Always make this check.',
        ], { lang: 'python', code: `
import numpy as np
E, force = 210_000, 10_000
areas, lengths = [200, 100], [500, 500]
K = np.zeros((3, 3))
for e, (A, L) in enumerate(zip(areas, lengths)):
    k = E * A / L
    K[e:e+2, e:e+2] += k * np.array([[1, -1], [-1, 1]])
f = np.array([0, 0, force])
u = np.zeros(3)
u[1:] = np.linalg.solve(K[1:, 1:], f[1:])      # node 0 is fixed
print("movement", u.round(3), "mm")
print("reaction", round((K @ u)[0]), "N")
` }],
        ['Smaller pieces, smaller error', [
          'Now the rod gets thinner evenly, from 200 to 100 mm2. No element with a constant area fits exactly. We give each one the area at its middle. This case also has an exact solution, so we can measure the error.',
          'One element is 3.8% off. Two are 1.1% off, four 0.28% and eight 0.07%. Each time you double the number, the error falls to a quarter. This is convergence. In real work nobody knows the exact answer, but you can still refine the mesh and watch how the result settles.',
        ], { lang: 'python', code: `
from math import log
E, force, length = 210_000, 10_000, 1000
exact = force * length / (E * 100) * log(2)
for n in [1, 2, 4, 8]:
    piece = length / n
    tip = sum(force * piece / (E * (200 - 100 * (i + 0.5) / n))
              for i in range(n))
    print(f"{n} elements: {tip:.5f} mm, error {100 * (tip / exact - 1):.2f}%")
` }],
        ['Beams need two values per node', [
          'A node of a beam can move sideways and turn. So the element matrix has four rows. The program builds a cantilever of 1 m from two elements, with a tube of 40 x 40 x 3 mm and 600 N at the tip. The formula force x length cubed / (3 x E x I) gives the same 9.34 mm.',
          'For loads at the nodes, beam elements are exact, because their shape matches the real bending line. For solids this is not true. Simple triangles with straight sides are much too stiff in bending. This is why programs offer elements with extra nodes in the middle of each edge. Use them.',
        ], { lang: 'python', code: `
import numpy as np
E, I, force, L = 210_000, 101_972, 600, 500      # two elements of 500 mm
k = E * I / L**3 * np.array([[12, 6*L, -12, 6*L],
                             [6*L, 4*L*L, -6*L, 2*L*L],
                             [-12, -6*L, 12, -6*L],
                             [6*L, 2*L*L, -6*L, 4*L*L]])
K = np.zeros((6, 6))
for e in range(2):
    K[2*e:2*e+4, 2*e:2*e+4] += k
f = np.array([0, 0, 0, 0, -force, 0])
u = np.linalg.solve(K[2:, 2:], f[2:])            # first node is fixed
print("tip:", round(u[2], 2), "mm, formula:",
      round(-force * 1000**3 / (3 * E * I), 2), "mm")
` }],
        ['What the program cannot know', [
          'The computer solves your equations and not your problem. A wrong unit, a support in the wrong place or a missing load gives a smooth and confident picture. So test each new program against cases with a known answer, from simple to harder. Write these tests down and run them after each change.',
        ]],
      ],
      example: 'A student finds that his new solver gives half of the expected movement. The test with a single bar shows it at once: he had typed the area of a round rod with the radius in place of the diameter.',
      resources: {
        'pynite': 'Read how nodes, members, supports and loads are defined, then repeat the cantilever with it.',
        'calculix': 'See which element types and analysis steps a complete solver offers, and compare them with your two elements.',
      },
      exercises: [
        ['Add a third bar of 500 mm with 50 mm2 to the first program. Predict the tip movement by hand first.', '0.833 mm, and the reaction stays -10,000 N.', '0.119 + 0.238 + 0.476.'],
        ['Fix both ends of the stepped rod and put the 10,000 N at the middle node. Find both reactions.', '-6,667 N at the thick side and -3,333 N at the thin side. The stiffer side takes more.'],
        ['Change the beam program to ten elements of 100 mm. Compare the result.', 'The tip still moves 9.34 mm. More elements do not improve an exact result.'],
        ['Remove the support from the first program and solve all three rows. Read the error message.', 'NumPy reports a singular matrix, or it returns huge useless numbers. You can explain why.'],
      ],
      tools: ['python', 'git', 'jupyterlab'],
      skills: ['Finite element method', 'Matrix programming', 'Verification'],
      quiz: [
        { q: 'A steel bar element has 150 mm2, a length of 300 mm and a modulus of 210,000 MPa. How large is its stiffness?', n: 105000, tol: 200, unit: 'N/mm', calc: '210000 * 150 / 300', why: 'Stiffness = modulus x area / length = 105,000 N/mm.' },
        { q: 'A result has an error of 4% with 10 elements, and the error falls with the square of the element size. How large is it with 40 elements, in percent?', n: 0.25, tol: 0.01, unit: '%', calc: '4 / (40 / 10)**2', why: 'The elements are four times smaller, so the error is sixteen times smaller: 4 / 16 = 0.25%.' },
        { q: 'The solver reports a singular matrix. What is the usual reason?', a: ['The part is not supported well enough and can move freely', 'The mesh is too fine for the memory', 'The load is larger than the yield strength allows'], why: 'If the body can move without any force, there is no single solution. The linear solver knows nothing about yield strength.' },
        { q: 'The reactions add up to 8 kN, but you applied 10 kN. What do you conclude?', a: ['Something in the model is wrong, so do not use the result', 'The missing 2 kN became heat inside the part', 'The mesh is too coarse, so refine it until 10 kN appear'], why: 'Equilibrium holds for every mesh. Missing force points to a load or a support that you defined wrongly.' },
        { q: 'Why does a mesh of simple straight-sided triangles show too little bending?', a: ['The elements cannot bend, so they act too stiff', 'Triangles ignore the modulus of the material', 'Their nodes lie outside the part'], why: 'Within such an element the strain is constant, while bending needs a change across the height. Elements with middle nodes can follow it.' },
      ],
      projects: ['frame-solver'],
      completion: ['Your solver passes three tests with known answers', 'You showed convergence in a chart', 'You scored at least 70% in the assessment'],
      bridge: 'Your machine is calculated, and the last piece of this level makes it move by itself: sensors, motors and a controller.',
      replaces: ['me-m2'],
    },
    {
      key: 'control-mechatronics',
      title: 'Let a machine control itself',
      why: 'Hardly any machine is only mechanical, and a mechanical engineer who understands the loop designs better axes, heaters and pumps.',
      hours: 12,
      after: ['dynamics', 'heat-transfer', 'vibration'],
      objectives: ['Describe a control loop with sensor, controller and actuator', 'Size a motor and a screw for a moving axis', 'Simulate a proportional and an integral controller', 'Recognize mechanical causes of bad control'],
      topics: ['Control loop', 'Actuators', 'Sensors and resolution', 'Proportional and integral action', 'Delay and oscillation', 'Safe stop'],
      terms: {
        'Actuator': 'A device that turns a signal into motion or force, such as a motor or a cylinder.',
        'Setpoint': 'The value that you want, for example 200 degrees.',
        'Feedback': 'The measured value that returns to the controller.',
        'Gain': 'The number by which the controller multiplies the error.',
        'Backlash': 'Free play in a drive that must be crossed before the load moves.',
        'Lead': 'The distance that a nut travels during one turn of its screw.',
      },
      lesson: [
        ['Measure, compare, act', [
          'You steer a bicycle in this way: your eyes measure, your brain compares with the wanted path, and your arms correct. A machine does the same many times per second. A sensor measures, a controller calculates the error, and an actuator works against it.',
          'The mechanical part is inside this loop. If a drive has play, bends or sticks, no program can hide it completely. So ask early which accuracy and speed the task needs, and share the work between steel and software.',
        ]],
        ['Size the axis first', [
          'A slide of 20 kg must accelerate with 2 m/s2. Friction in the guide is 0.1 times the weight. The force is 20 x 2 + 0.1 x 20 x 9.81 = 59.6 N. A ball screw with a lead of 5 mm and an efficiency of 0.9 turns this into a torque of 59.6 x 0.005 / (2 pi x 0.9) = 0.053 N m.',
          'That is little. But at 0.2 m/s the screw must turn 40 times per second, which is 2,400 turns per minute. The motor must also accelerate its own rotor and the screw, and often this takes more torque than the slide. An encoder with 4,000 steps per turn resolves 5 / 4,000 = 0.00125 mm. This is resolution. The real accuracy depends on the screw, the guide and the temperature.',
        ]],
        ['A controller that only looks at the error', [
          'A small heater block shall reach 200 degrees. It takes at most 40 W, stores 8 J per degree and loses 0.1 W per degree to the room. The simplest controller gives power in proportion to the error: 2 W for each missing degree.',
          'The first line of the output shows the weakness. The block stops at 191.7 degrees. At 200 the error would be zero, the power would be zero, and the block would cool. So a rest of the error must stay. The integral part cures this. It adds up the remaining error over time and pushes until the error is gone.',
        ]],
        ['Too eager is worse than too slow', [
          'If a small gain is good, why not take a large one? Because the sensor sits a few millimetres away, and heat needs time. In the third case the sensor reports 3 seconds late, and the gain is five times higher. The controller heats too long, then waits too long, and the temperature swings between 195 and 207 degrees for ever.',
          'Two cures exist. Lower the gain, or move the sensor closer to the heater. The second one is mechanical design, and it is often the better one.',
        ], { lang: 'python', code: `
def heat(gain, integral, delay, step=0.05, seconds=600):
    temp, memory, late = 25.0, 0.0, [25.0] * (int(delay / step) + 1)
    tail = []
    for i in range(int(seconds / step)):
        error = 200 - late[0]                     # the sensor value is late
        power = gain * error + memory
        if 0 < power < 40:
            memory += integral * error * step
        power = min(max(power, 0), 40)            # W, limit of the heater
        temp += (power - 0.1 * (temp - 25)) / 8 * step
        late = late[1:] + [temp]
        if i * step > seconds - 60:
            tail.append(temp)
    return f"last minute {min(tail):.1f} to {max(tail):.1f} C"

print("P only        ", heat(2, 0, 0))
print("P and I       ", heat(2, 0.05, 0))
print("eager and late", heat(10, 0.05, 3))
` }],
        ['The stop must not depend on software', [
          'Programs hang and sensors break. A heater needs a separate thermal fuse. A moving axis needs end switches and buffers. An emergency stop must cut the energy through a path that does not run through the normal program.',
          'Ask for each sensor: what happens if its wire breaks? A temperature input that reads zero makes the controller heat with full power. Good designs treat an impossible value as a fault and go to a safe state. For real machines, standards and qualified people decide how such circuits are built.',
        ]],
      ],
      example: 'A positioning table hunts around its target and hums. The programmer has changed the gain for two days. A mechanic turns the screw by hand, feels the play in a worn nut, and solves it in an hour.',
      resources: {
        'python-control': 'Follow the introductory examples to build a system from its equation and to draw its step response.',
        'ocw-feedback-control': 'Use the course notes for the theory of stability when the simulation makes you curious.',
      },
      exercises: [
        ['Calculate the final temperature for a pure proportional gain of 5 by hand, then with the program.', '196.6 degrees.', 'Balance: 5 x (200 - T) = 0.1 x (T - 25).'],
        ['Find the largest gain that settles without a swing for a delay of 3 seconds. Keep the integral at 0.05.', 'Your value is well below 10, and you show the last minute of three trials.'],
        ['Size a vertical axis: 10 kg, 1 m/s2 upwards, lead 10 mm, efficiency 0.9. Compare the torque for moving and for holding.', 'Moving needs 0.191 N m. Pure holding needs about 0.156 N m without friction, so the axis falls if the power fails. You need a brake.'],
        ['Look at a washing machine, a lift door or an iron. Name sensor, controller, actuator, and the protection that works without software.', 'All four are named, or you say clearly which one you could not find.'],
      ],
      tools: ['python', 'octave'],
      skills: ['Control basics', 'Actuator sizing', 'Mechatronic design'],
      quiz: [
        { q: 'A screw with a lead of 4 mm turns at 1,500 turns per minute. How fast does the nut move?', n: 100, tol: 0.5, unit: 'mm/s', calc: '4 * 1500 / 60', why: '1,500 turns per minute are 25 per second. Times 4 mm this gives 100 mm/s.' },
        { q: 'An encoder gives 2,000 steps per turn on a screw with a lead of 5 mm. How large is one step?', n: 0.0025, tol: 0.00005, unit: 'mm', calc: '5 / 2000', why: '5 / 2,000 = 0.0025 mm. The true accuracy is worse, because of play, bending and heat.' },
        { q: 'A heater with a proportional controller always stays 6 degrees too cold. What removes the error?', a: ['An integral part', 'A sensor with more digits', 'A heater with twice the maximum power'], why: 'A proportional controller needs an error to give power. The integral part keeps pushing until the error is zero. The heater is not at its limit.' },
        { q: 'A temperature swings up and down for ever. Which mechanical change can help?', a: ['Move the sensor closer to the heater', 'Add a thick block between heater and sensor', 'Fix the sensor in still air beside the block'], why: 'Delay causes the swing. A short path for the heat makes the measurement faster. The other changes make it even later.' },
        { q: 'The wire of a temperature sensor breaks, and the input reads 0 degrees. What should a well-designed heater do?', a: ['Switch off and report a fault', 'Heat with full power until the value rises', 'Continue with the last power, since the process was stable'], why: 'Zero degrees is impossible in a hot machine, so it must count as a broken sensor. An independent thermal fuse is needed as well.' },
      ],
      projects: ['cold-store'],
      completion: ['You can explain why the first controller stops at 191.7 degrees', 'You named a protection without software for one real machine', 'You scored at least 70% in the assessment'],
      bridge: 'You have the tools of the profession, and the last level is about using them so that others can trust your decisions.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'frame-solver', title: 'Program your own solver for flat frames', hours: 26,
      problem: 'Write a finite element program that calculates movements, reactions and stresses of flat steel frames. Prove with tests that it is right. Then use it to improve the frame of a workbench for an engine.',
      useCase: 'Engineering offices keep small checked programs for repeated tasks, and analysts must show that a program works before others rely on it.',
      skills: ['Finite element method', 'Python', 'Verification', 'Beam bending', 'Fatigue analysis'], tools: ['python', 'git', 'vscode'], otherTools: ['PyNite as a comparison'],
      materials: 'Python with NumPy and Matplotlib, and the free library PyNite. Test frame: two columns of 2 m, fixed at the floor, and a beam of 3 m on top, all from square tube 60 x 60 x 4 mm. Loads: 3,000 N down in the middle of the beam and 500 N sideways at the upper left corner.',
      requires: ['finite-elements', 'beams', 'torsion-shafts', 'fatigue'],
      steps: [
        ['Plan data and functions', 'Decide how nodes, elements, supports and loads are stored. Keep input, calculation and pictures in separate functions.'],
        ['Write the element', 'Combine the bar matrix and the beam matrix into one with six rows: two movements and one rotation per node. Turn it into the direction of the element with a rotation matrix.'],
        ['Assemble and solve', 'Add all elements, remove the supported directions, solve, and calculate the reactions with the full matrix.'],
        ['Write tests first for simple cases', 'Test a pulled bar, a cantilever, a beam with a load in the middle, and the same cantilever at an angle of 30 degrees. Each result must agree with the formula within 0.1%.'],
        ['Calculate the inner forces', 'Return axial force, shear force and bending moment at both ends of each element, and the highest stress. Draw the frame with its movement enlarged 50 times.'],
        ['Compare with another program', 'Calculate the test frame with your solver and with PyNite. List movements and reactions side by side and explain any difference.'],
        ['Improve a workbench', 'Design a frame for an engine of 200 kg, 1.2 m long and 0.8 m high. Limit the sag to 1 mm and the stress to 80 MPa. Try at least four tube sizes and one with an extra strut.'],
        ['Release it', 'Write a README with an example, the limits of the program and the list of tests. Tag version 1.0 in Git.'],
      ],
      deliverables: ['A Git repository with the solver', 'At least five automatic tests', 'A comparison table with PyNite', 'A picture of the deformed frame', 'A one-page design decision for the workbench'],
      expected: 'In the test frame the middle of the beam moves down by about 7.5 mm, and the upper corner moves sideways by about 2.7 mm. The vertical reactions are about 1,367 N on the left and 1,633 N on the right. Programs that include shear deformation differ slightly.',
      rubric: [
        ['Correct results', 30, 'All formula tests pass within 0.1%, and the frame agrees with the given values within 1%'],
        ['Tests', 20, 'Five or more, automatic, including an element at an angle and a check of the force balance'],
        ['Code', 15, 'Short functions, named units, no copied blocks'],
        ['Design study', 20, 'Four sizes and one strut compared by mass, sag and stress, with a reasoned choice'],
        ['Documentation', 15, 'A stranger can calculate a new frame within 15 minutes, and the limits are stated'],
      ],
      mistakes: ['Mixing metres and millimetres in one matrix: choose N and mm everywhere', 'Rotating the matrix the wrong way round: the cantilever at 30 degrees shows it', 'Turning rows and columns to zero without a value on the diagonal: the matrix becomes singular', 'Believing the small movement in the picture, although it is enlarged'],
      extensions: ['Add an even load along the beam and test it against the formula', 'Calculate the natural frequencies with a mass matrix and compare the first one with a cantilever formula'],
      documentation: 'README, tests, one example notebook and a list of known limits: linear, small movements, no buckling.',
      portfolio: 'Link the repository. Show the deformed frame and the table with both programs directly below it.',
      interview: 'Explain how you found your worst bug, and which test would now catch it.',
      safety: 'The workbench is a design exercise. A bench that carries an engine must be checked by a qualified person before anybody works beside it.',
    },
    {
      key: 'cold-store', title: 'Plan a small cold store for vegetables', hours: 24,
      problem: 'A group of farmers loses part of its harvest because nothing is cooled. Plan a cold room for 500 kg of vegetables per day: heat load, insulation, cooling cycle, fan, control and running cost.',
      useCase: 'Cooling engineers plan such rooms for farms, hospitals and markets, and a wrong heat load spoils food or wastes money for years.',
      skills: ['Heat transfer', 'Refrigeration cycles', 'Energy efficiency', 'Control basics'], tools: ['python', 'jupyterlab', 'freecad'], otherTools: ['Data sheets of cooling units'],
      materials: 'Python with CoolProp. Room 3 x 3 x 2.5 m inside, 100 mm foam with a conductivity of 0.025, 5 degrees inside and 40 degrees outside. The vegetables arrive with 35 degrees, with a specific heat of 3.9 kJ per kilogram and degree. The unit runs 18 hours per day. The air is changed 8 times per day, and each cubic metre brings about 70 kJ.',
      requires: ['engines-cooling', 'heat-transfer', 'control-mechatronics'],
      steps: [
        ['Estimate first', 'Guess the largest part of the heat load before you calculate, and write the guess down.'],
        ['Heat through the walls', 'Calculate walls, ceiling and floor with all resistances. Repeat it for 50 and 150 mm of foam.'],
        ['Heat from product, air and people', 'Calculate the cooling of 500 kg per day, the air changes, 100 W of light for 4 hours and one person with 250 W for 2 hours. State what you leave out, such as the warmth that living vegetables give off.'],
        ['Size the unit', 'Add everything for 24 hours, divide by 18 running hours and add 10% reserve.'],
        ['Calculate the cycle', 'Use CoolProp with an evaporator at -3 degrees and a condenser at 50 degrees. Compare two refrigerants by COP, pressure and safety class.'],
        ['Choose real parts', 'Find one real unit in a data sheet at the correct temperatures. Compare its electrical power with your cycle.'],
        ['Plan the control', 'Simulate a thermostat with a difference of 2 degrees and a minimum pause of 5 minutes for the compressor. Draw the temperature over one day, with doors that open.'],
        ['Calculate cost and variants', 'Compare the electricity of one year for the three insulation thicknesses, and for a condenser at 40 degrees in the shade.'],
        ['Write the proposal', 'Four pages for the farmers: drawing, size, cost, risks, and what a certified installer must do.'],
      ],
      deliverables: ['A table with every part of the heat load', 'A cycle calculation for two refrigerants', 'A simulation of one day', 'A 3D sketch of the room', 'A proposal of four pages'],
      expected: 'The cooling of the vegetables is the largest part, followed by the walls. The unit needs roughly 1.7 to 2.1 kW of cooling power. With a COP between 2 and 3, the compressor takes less than 1 kW.',
      rubric: [
        ['Heat load', 30, 'All parts listed with units, the day balance is correct, and omissions are named'],
        ['Cycle', 25, 'Pressures and COP from real fluid data, two refrigerants compared, also for safety'],
        ['Control', 15, 'The simulation keeps the room between 3 and 7 degrees and respects the pause'],
        ['Variants', 15, 'Three thicknesses and one shaded condenser with yearly cost'],
        ['Proposal', 15, 'A farmer understands it, and the limits of your planning are clear'],
      ],
      mistakes: ['Dividing the daily heat by 24 hours although the unit rests for defrosting', 'Taking the power from a data sheet for other temperatures than yours', 'Forgetting the floor, or using 40 degrees for the ground without a thought'],
      extensions: ['Add solar panels and a store of ice for the night', 'Calculate how many kilograms of saved vegetables pay for the electricity'],
      documentation: 'A notebook with inputs at the top, so that another room can be calculated by changing ten numbers.',
      portfolio: 'Show the heat load as a bar chart and the sentence that explains the largest bar.',
      interview: 'Explain which single measure saved most energy, and why you did not simply choose a larger unit.',
      safety: 'Plan only. Certified people must install and fill refrigeration systems. A cold room needs a door that opens from inside, and flammable refrigerants need extra rules.',
    },
  ],
};
