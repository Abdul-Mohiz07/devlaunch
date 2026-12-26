export default {
  goal: 'Predict every voltage, current and power in a small direct-current circuit, measure them safely, and confirm them in a simulation.',
  modules: [
    {
      key: 'ohms-law',
      title: 'Connect charge, voltage, current and resistance',
      why: 'These four quantities describe every circuit in this path, from a sensor to a 500 kV line.',
      hours: 6,
      after: ['units-and-formulas'],
      objectives: ['Explain current as charge per second and voltage as energy per charge', 'Choose the resistor for an LED', 'Calculate the resistance of a cable from its length and cross-section', 'Recognize parts that do not follow Ohm\'s law'],
      topics: ['Charge', 'Voltage between two points', 'Ohm\'s law', 'Resistivity', 'Temperature', 'Standard values'],
      terms: {
        'Charge': 'The property of electrons and protons that makes them attract or repel, measured in coulombs (C).',
        'Ohm\'s law': 'For many materials the voltage is proportional to the current: V = I x R.',
        'Ground': 'The point of a circuit that you call 0 V and measure all other voltages against.',
        'Resistivity': 'How strongly a material opposes current, independent of its shape.',
        'Cross-section': 'The area of the cut end of a wire, usually given in mm².',
        'LED': 'A diode that gives light and needs a limited current.',
        'Tolerance': 'How far the real value of a part may lie from the printed value.',
      },
      lesson: [
        ['Current counts charge', [
          'Metal contains electrons that can move from atom to atom. A battery pushes them, and they drift along the wire. Charge is counted in coulombs, and one ampere is one coulomb per second. A phone that charges with 2 A for 30 minutes receives 2 x 1,800 = 3,600 C. This amount has its own name, one ampere-hour.',
          'Engineers draw the current from plus to minus. Electrons really move the other way, because their charge is negative. The convention is older than the discovery of the electron, and all formulas work with it. Always follow the arrow from plus to minus.',
        ]],
        ['Voltage is energy per charge', [
          'One volt means one joule for each coulomb. A lithium cell with 3.7 V gives 3.7 J to every coulomb that passes. With 3,600 C it delivers 13,320 J. That could lift 10 kg about 136 m high, and it fits into a cell the size of a finger.',
          'A voltage always exists between two points, as a height is always measured from somewhere. The sentence "this pin has 5 V" is short for "5 V against ground". Choose one point, often the minus pole, call it ground, and measure everything from there. Two meters with different reference points show different numbers, and both are right.',
        ]],
        ['The law that Ohm found', [
          'Connect a resistor to 2 V and you read 9.1 mA. With 4 V you read 18.2 mA, and with 6 V 27.3 mA. The ratio stays the same: 2 V / 0.0091 A = 220 ohm. That is Ohm\'s law, V = I x R.',
          'Now use it. A red LED needs about 2.0 V and should carry 10 mA. Your supply has 5 V. The resistor must take the other 3.0 V, so R = 3.0 V / 0.010 A = 300 ohm. Resistors come in standard steps such as 270, 330 and 390. Take the next larger one, 330 ohm. The current is then 3.0 / 330 = 9.1 mA, and your eye sees no difference.',
        ]],
        ['A wire is a resistor too', [
          'The resistance of a wire grows with its length and shrinks with its cross-section: R = resistivity x length / area. Copper has a resistivity of 0.0172 ohm mm²/m at 20 °C. The current flows to the load and back, so count both wires.',
          'The program takes a cable of 25 m with 10 A. The thin one loses 5.73 V, which is 2.5% of 230 V. With 12 V instead of 230 V, the same cable would lose almost half of the supply. This is why low-voltage systems need short, thick cables.',
        ], { lang: 'python', code: `
length = 2 * 25        # m, there and back
for area in (1.5, 2.5, 4.0):
    r = 0.0172 * length / area
    drop = 10 * r
    print(f"{area} mm2: {r:.3f} ohm, {drop:.2f} V lost, {drop / 230:.1%} of 230 V")
` }],
        ['Where the straight line bends', [
          'Ohm\'s law describes many materials, not all parts. A 100 W filament lamp for 230 V has 529 ohm when it glows. Cold, it has less than a tenth of that, so a large current flows in the first moment. An LED carries almost nothing below its threshold and far too much above it.',
          'Copper changes as well, by about 0.39% per degree. A motor winding with 10.0 ohm at 20 °C has 12.4 ohm at 80 °C. Engineers use this to measure the temperature inside a motor. So before you divide volts by amperes, ask whether the ratio is constant for this part.',
        ]],
      ],
      example: 'A solar pump with a 24 V motor runs slowly, although the battery is full. Thirty metres of thin cable take 5 V at full current, and a thicker cable cures the "weak motor".',
      resources: {
        'openstax-college-physics': 'Read the part on current, resistance and Ohm\'s law, and solve five of its problems with numbers.',
        'aac-textbook': 'Look up the direct-current volume when you want a second explanation of voltage and resistance.',
      },
      exercises: [
        ['Calculate the resistor for a white LED with 3.1 V and 15 mA on a supply of 9 V. Choose from 330, 390 and 470 ohm, and give the real current.', 'The calculation gives 393 ohm. With 390 ohm the current is 15.1 mA, and with 470 ohm it is 12.6 mA. Both choices are fine if you give a reason.'],
        ['A coil of copper wire has 0.2 mm² and measures 8.6 ohm at 20 °C. How long is the wire?', '100 m. Rearrange the formula to length = R x area / resistivity.'],
        ['Change the program to 12 V and 5 A, and find the smallest standard cross-section (1.5, 2.5, 4, 6, 10 mm²) that loses less than 3% over 8 m.', 'The answer is 4 mm². It loses 0.344 V, or 2.9%.', 'Remember that the current also flows back.'],
      ],
      tools: ['python'],
      skills: ['Ohm\'s law', 'Conductor resistance', 'Choosing standard resistor values'],
      quiz: [
        { q: 'A battery delivers 3 A for 20 minutes. How much charge has passed?', n: 3600, tol: 1, unit: 'C', calc: '3 * 20 * 60', why: '20 minutes are 1,200 s, and 3 C/s x 1,200 s = 3,600 C, which is 1 Ah.' },
        { q: 'A blue LED needs 3.2 V and 20 mA. The supply has 12 V. Which resistance does the formula give?', n: 440, tol: 1, unit: 'ohm', calc: '(12 - 3.2) / 0.020', why: 'The resistor takes only the remaining 8.8 V. 8.8 V / 0.020 A = 440 ohm. Using the full 12 V would give 600 ohm.' },
        { q: 'You replace a cable by one that is twice as long and has twice the cross-section. What happens to its resistance?', a: ['It stays the same', 'It becomes four times as large, because both values doubled', 'It halves, because thickness matters more than length'], why: 'Length and area stand on opposite sides of the fraction, so the two changes cancel.' },
        { q: 'A colleague writes "point B has 7 V". What do you have to know before you can check it?', a: ['Against which point he measured', 'How much current his meter can carry', 'Which colour the wire at point B has'], why: 'A voltage is a difference between two points. Without the reference point, the number cannot be checked.' },
        { q: 'You measure a cold 230 V filament lamp and find 40 ohm. Ohm\'s law then predicts 1,300 W, but the lamp says 100 W. Why?', a: ['The filament has a far higher resistance when hot', 'The meter cannot measure lamps, only resistors', 'Lamps for alternating voltage have no resistance'], why: 'The filament heats up within a fraction of a second, and its resistance rises more than ten times. The high current exists only at the start.' },
      ],
      projects: ['battery-data-sheet'],
      completion: ['You can choose an LED resistor for any supply without notes', 'You can estimate the voltage loss of a cable', 'You scored at least 70% in the assessment'],
      bridge: 'One resistor is easy, but real circuits have several, and you need two rules that say how currents split and voltages share.',
      replaces: [],
    },
    {
      key: 'kirchhoff-circuits',
      title: 'Predict the voltages in a circuit with several parts',
      why: 'If you know what each point should show, one measurement tells you which part has failed.',
      hours: 7,
      after: ['ohms-law'],
      objectives: ['Apply the loop rule and the node rule', 'Combine resistors in series and in parallel', 'Design a voltage divider and predict what a load does to it', 'Describe a battery by an ideal source and an internal resistance'],
      topics: ['Loop rule', 'Node rule', 'Series and parallel', 'Loaded voltage divider', 'Internal resistance'],
      terms: {
        'Node': 'A point where two or more parts are connected and share the same voltage.',
        'Loop': 'Any closed path through a circuit.',
        'Series': 'Parts in one chain, so that the same current flows through all of them.',
        'Parallel': 'Parts between the same two nodes, so that all of them have the same voltage.',
        'Voltage divider': 'Two resistors in series that make a smaller voltage out of a larger one.',
        'Internal resistance': 'The resistance inside a source that lowers its voltage when current flows.',
      },
      lesson: [
        ['Two rules by Kirchhoff', [
          'Charge does not disappear. So all currents that flow into a node also flow out of it. Energy does not disappear either. If you walk around a loop and add all rises and drops of voltage, you arrive at zero. These are the node rule and the loop rule.',
          'Take a 9 V battery with 1 kohm and 2 kohm in one chain. One current flows through both. The loop rule says 9 V = I x 1,000 + I x 2,000, so I = 3 mA. The first resistor takes 3 V and the second one 6 V. Together that is 9 V again. In a series circuit, the resistances simply add up.',
        ]],
        ['Side by side', [
          'Parts in parallel have the same voltage, and their currents add up. Connect 220 ohm and 330 ohm to 6.6 V. The currents are 30 mA and 20 mA, in total 50 mA. The source feels 6.6 V / 0.050 A = 132 ohm. The result is smaller than the smallest part, because each new path makes it easier for the current.',
          'For two resistors there is a short form: product divided by sum. (220 x 330) / 550 = 132 ohm. An extension lead works this way. Every device you plug in adds its current, and the thin cable at the start carries all of it.',
        ]],
        ['A mixed circuit, step by step', [
          'A 12 V supply feeds 100 ohm, followed by the parallel pair from above. First shrink the circuit: 100 + 132 = 232 ohm. The current is 12 V / 232 ohm = 51.7 mA. Then walk back. The 100 ohm resistor takes 5.17 V, so the pair has 12 - 5.17 = 6.83 V.',
          'From this voltage, the currents of the pair are 6.83 / 220 = 31.0 mA and 6.83 / 330 = 20.7 mA. Their sum is 51.7 mA, as the node rule demands. Always finish with such a check. It uses a rule that you have not used yet, so it finds real mistakes.',
        ]],
        ['The divider that sags', [
          'Two resistors divide a voltage: output = input x R2 / (R1 + R2). With 1 kohm and 2 kohm you get 6 V out of 9 V. Then you connect a load, and the output falls. The load lies in parallel with R2 and makes the lower part smaller.',
          'The program shows how much. A load of 100 kohm hardly matters. A load of 1 kohm pulls the output down to 3.6 V. A useful rule is that the load should have at least ten times the resistance of R2. A divider is good for signals. It is a bad power supply.',
        ], { lang: 'python', code: `
def parallel(a, b):
    return a * b / (a + b)
for load in (1e9, 100e3, 20e3, 1e3):
    lower = parallel(2e3, load)
    out = 9 * lower / (1e3 + lower)
    print(f"load {load / 1e3:>9.0f} kohm -> {out:.2f} V")
` }],
        ['Every source has a hidden resistor', [
          'An AA cell shows 1.55 V without a load. With a resistor of 3.9 ohm it shows only 1.46 V. The current is 1.46 / 3.9 = 0.374 A. The missing 0.09 V fell inside the cell, so its internal resistance is 0.09 / 0.374 = 0.24 ohm.',
          'Now you can predict other cases. At 1 A the cell would deliver 1.55 - 0.24 = 1.31 V. An old cell often still shows 1.4 V without a load, but its internal resistance has grown, and the voltage collapses under load. So test batteries with a load. The same picture describes a village at the end of a long line: evening comes, the current rises, and the lamps get dim.',
        ]],
      ],
      example: 'In a control cabinet, a 24 V sensor line shows 24 V at the supply and 19 V at the sensor. The technician looks for 5 V that fall on a bad contact, and finds a loose screw.',
      resources: {
        'aac-textbook': 'Use its part on series and parallel circuits for extra practice with tables of voltage, current and resistance.',
        'openstax-physics': 'Read the part on Kirchhoff\'s rules, and repeat one of its two-loop examples by hand.',
      },
      exercises: [
        ['A 5 V supply feeds 150 ohm in series with a parallel pair of 100 ohm and 300 ohm. Calculate the total resistance, all three currents and both voltages.', 'The total is 225 ohm and 22.2 mA. The pair has 1.67 V, and its currents are 16.7 mA and 5.6 mA.'],
        ['Design a divider that turns 12 V into about 3 V for an input with 1 Mohm. Use values between 10 kohm and 100 kohm.', 'The upper resistor is three times the lower one, for example 30 kohm and 10 kohm. The input changes the output by less than 1%.'],
        ['A car battery shows 12.6 V at rest and 10.8 V while the starter takes 150 A. Find the internal resistance.', '0.012 ohm, or 12 mohm.', 'Divide the lost voltage by the current.'],
        ['Draw the circuit of an extension lead with three devices: 100 W, 60 W and 2,000 W at 230 V. Write the current into each wire.', 'The currents are 0.43 A, 0.26 A and 8.7 A, and the supply wire carries 9.4 A.'],
      ],
      tools: ['python'],
      otherTools: ['Breadboard, a few resistors and a 9 V battery, if available'],
      skills: ['Circuit reduction', 'Kirchhoff\'s laws', 'Voltage dividers'],
      quiz: [
        { q: 'Two heating wires with 60 ohm and 40 ohm are connected in parallel. What is their common resistance?', n: 24, tol: 0.01, unit: 'ohm', calc: '60 * 40 / (60 + 40)', why: '2,400 / 100 = 24 ohm, less than the smaller one. The value 100 ohm belongs to a series connection.' },
        { q: 'A divider of 10 kohm (top) and 15 kohm (bottom) is connected to 5 V. What is the output across the bottom resistor without a load?', n: 3, tol: 0.01, unit: 'V', calc: '5 * 15 / 25', why: '5 V x 15 / 25 = 3 V. The larger resistor gets the larger share.' },
        { q: 'You plug a third lamp into an extension lead. What happens in the lead?', a: ['The current rises, since the common resistance falls', 'The current stays, and the three lamps share it in equal parts', 'The voltage at the socket is divided by three'], why: 'A parallel path is added. The resistance seen by the source gets smaller, so more current flows through the lead.' },
        { q: 'A battery shows 9.2 V without a load and 6.1 V with a small motor. What is the best conclusion?', a: ['Its internal resistance is high, so it is nearly empty', 'The motor produces a voltage of 3.1 V against the battery', 'The meter was connected with the wrong polarity in the second test'], why: 'The missing voltage falls inside the battery. A fresh one would lose only a little with the same motor.' },
        { q: 'You add the voltages around a loop and get 12 V from the supply, but only 10.5 V across the parts. What does that mean?', a: ['Another 1.5 V falls somewhere that you did not measure', 'The parts used up 1.5 V, so it is gone', 'The loop rule holds only for resistors'], why: 'The loop rule always holds. The rest falls on something you missed, such as a wire, a switch or a bad contact.' },
      ],
      projects: ['battery-data-sheet'],
      completion: ['You solve a circuit with three resistors and check it with a second rule', 'You can say when a divider is a good idea and when it is not', 'You scored at least 70% in the assessment'],
      bridge: 'You can now find every voltage and current, and their product decides whether a part stays cool or burns.',
      replaces: [],
    },
    {
      key: 'power-and-heat',
      title: 'Follow the power until it becomes heat',
      why: 'More parts die from heat than from a wrong value, and heat is easy to calculate in advance.',
      hours: 6,
      after: ['kirchhoff-circuits'],
      objectives: ['Calculate power in three ways and pick the shortest one', 'Choose a resistor with a sufficient power rating', 'Estimate the temperature of a part', 'Predict how long a battery runs a load'],
      topics: ['Power in a resistor', 'Power rating', 'Thermal resistance', 'Efficiency', 'Battery energy'],
      terms: {
        'Power rating': 'The largest power that a part can turn into heat for a long time without damage.',
        'Thermal resistance': 'How many degrees a part gets hotter for each watt, given in K/W.',
        'Heat sink': 'A piece of metal that carries heat from a part to the air.',
        'Efficiency': 'The useful output power divided by the input power.',
        'Watt-hour': 'The energy of one watt during one hour, equal to 3,600 J.',
        'Linear regulator': 'A part that lowers a voltage by turning the rest into heat.',
      },
      lesson: [
        ['Three forms of one formula', [
          'Power is voltage times current. For a resistor you can replace one of them with Ohm\'s law. This gives P = I x I x R and P = V x V / R. All three give the same answer. Choose the one that uses what you know.',
          'A resistor of 330 ohm lies across 12 V. You know the voltage, so take the last form: 12 x 12 / 330 = 0.436 W. Now double the voltage to 24 V. The current doubles as well, and the power becomes four times as large, 1.75 W. A small overvoltage therefore heats parts more than people expect. A heater at 10% more voltage gives 21% more heat.',
        ]],
        ['Which size of resistor', [
          'The common small resistors are rated 0.25 W. The 0.436 W from above would turn such a part brown and in the end destroy it. A 0.5 W type would just survive, but it would be very hot. A good habit is to use at most half of the rating, so choose 1 W.',
          'The program checks several values at 12 V. Look at the pattern. A small resistance at a fixed voltage means much heat. At 10 kohm you can take any type. At 100 ohm you need a part for several watts, and you should ask whether the design makes sense at all.',
        ], { lang: 'python', code: `
sizes = (0.25, 0.5, 1, 2, 5)
for r in (100, 330, 1000, 10000):
    p = 12 ** 2 / r
    choice = next(s for s in sizes if s >= 2 * p)
    print(f"{r:6} ohm: {p:6.3f} W -> use {choice} W")
` }],
        ['Ohm\'s law for heat', [
          'Heat flows from a hot part to the cooler air, like current through a resistor. The temperature difference takes the place of the voltage: difference = power x thermal resistance.',
          'A linear regulator makes 5 V out of 12 V at 0.4 A. It burns the other 7 V: 7 x 0.4 = 2.8 W. In a common small package without a heat sink, the path to the air has about 65 K/W. The chip would get 2.8 x 65 = 182 degrees hotter than the air. It switches off or dies. With a heat sink and 15 K/W in total, the rise is 42 degrees. In a workshop at 40 °C, the chip then has 82 °C, which it can bear.',
        ]],
        ['Efficiency multiplies', [
          'A charger gives 5 V x 3 A = 15 W and takes 17.6 W from the wall. Its efficiency is 15 / 17.6 = 85%. The other 2.6 W make it warm. That is all that efficiency means, and it can never exceed 100%.',
          'In a chain, multiply the efficiencies. A solar controller with 95%, a battery with 90% and an inverter with 85% give 0.95 x 0.90 x 0.85 = 72.7%. More than a quarter of the energy is lost, although each part looks good. So the first question about a system is how often the energy is converted.',
        ]],
        ['How long will the battery last', [
          'A power bank says 10,000 mAh. That number belongs to the cell inside with 3.7 V. The energy is 3.7 V x 10 Ah = 37 Wh. At the 5 V output, even a perfect converter could deliver only 7.4 Ah. Compare batteries in watt-hours, never in mAh alone.',
          'Now run a router with 12 V and 0.8 A, so 9.6 W, through a converter with 88%. Usable are 37 x 0.88 = 32.6 Wh. Divided by 9.6 W, this gives 3.4 hours. A cold or old battery gives less, so promise three hours and not four.',
        ]],
      ],
      example: 'A small amplifier board fails every June in a shop in Multan. The voltage is correct, but its regulator reaches 130 °C when the room has 45 °C, and a larger heat sink ends the failures.',
      resources: {
        'openstax-college-physics': 'Work through the part on electric power and energy, including the cost of running a device.',
        'openstax-physics': 'Look for the part on heat conduction if you want to see where a thermal resistance comes from.',
      },
      exercises: [
        ['A resistor of 1 ohm measures the current of a motor that takes up to 3 A. Find its power and choose a rating. Then repeat it with 0.1 ohm.', '1 ohm burns 9 W, which is not practical. 0.1 ohm burns 0.9 W, so a 2 W part is right.'],
        ['Look for five resistors, regulators or transistors on photos of circuit boards that show black or brown spots. Write down what each part probably does.', 'Most dark spots are close to parts that drop a voltage while they carry the main current.'],
        ['Calculate how long a 12 V battery with 7 Ah runs a 15 W lamp if you use only half of its charge.', '84 Wh x 0.5 / 15 W = 2.8 hours.'],
        ['Extend the program so that it also prints the temperature of the resistor in air of 40 °C with 100 K/W.', 'The 1,000 ohm resistor burns 0.144 W and reaches about 54 °C. The 330 ohm one reaches about 84 °C.'],
      ],
      tools: ['python'],
      skills: ['Power calculation', 'Thermal estimation', 'Battery run time'],
      quiz: [
        { q: 'A 47 ohm resistor lies across 5 V. How much power does it turn into heat?', n: 0.532, tol: 0.005, unit: 'W', calc: '5 ** 2 / 47', why: '25 / 47 = 0.532 W. A 0.25 W part would burn, although 5 V sounds harmless.' },
        { q: 'A 12 V battery holds 18 Ah. You use 80% of it for a load of 24 W. For how many hours does it last?', n: 7.2, tol: 0.05, unit: 'h', calc: '12 * 18 * 0.8 / 24', why: '216 Wh x 0.8 = 172.8 Wh, and 172.8 / 24 = 7.2 h.' },
        { q: 'The voltage at a room heater rises from 230 V to 253 V. What happens to its power?', a: ['It rises by about 21%', 'It rises by 10%, like the voltage', 'It stays the same, because the label says 2,000 W'], why: 'Voltage and current both rise by 10%, and 1.1 x 1.1 = 1.21. The label holds only at the rated voltage.' },
        { q: 'A part burns 1.5 W and has 40 K/W to the air. The box is 45 °C warm inside. How hot does the part get?', n: 105, tol: 0.5, unit: '°C', calc: '45 + 1.5 * 40', why: 'The rise is 1.5 x 40 = 60 degrees, on top of the 45 °C of the air around it.' },
        { q: 'Two power banks both say 20,000 mAh. One gives the value at 3.7 V, the other one at 5 V. Which statement is right?', a: ['The second one stores more energy', 'Both store the same energy, because the mAh are equal', 'The first one stores more, since a low voltage saves charge'], why: 'Energy is voltage times charge: 74 Wh against 100 Wh. Ampere-hours alone cannot be compared.' },
      ],
      projects: ['battery-data-sheet'],
      completion: ['You check the power of every resistor before you build', 'You compare batteries in watt-hours', 'You scored at least 70% in the assessment'],
      bridge: 'Your predictions are only worth something if you can check them, so now you learn to measure without fooling or hurting yourself.',
      replaces: [],
    },
    {
      key: 'measure-safely',
      title: 'Measure without danger and without fooling yourself',
      why: 'A meter in the wrong place destroys itself, hurts you, or shows a clean number that is wrong.',
      hours: 6,
      after: ['power-and-heat'],
      objectives: ['Explain why 230 V is deadly and 9 V is not', 'Connect a multimeter for voltage, current and resistance', 'Estimate how much the meter changes the circuit', 'State a result with its uncertainty'],
      topics: ['Effect of current on the body', 'Voltage and current measurement', 'Input resistance', 'Accuracy', 'Proving that a circuit is dead'],
      terms: {
        'Multimeter': 'A meter for voltage, current and resistance in one case.',
        'Input resistance': 'The resistance between the voltage terminals of a meter, often 10 Mohm.',
        'Shunt': 'A small known resistor whose voltage tells you the current through it.',
        'Uncertainty': 'The range around a measured value in which the true value lies.',
        'Extra-low voltage': 'A voltage up to 50 V alternating or 120 V direct, below which the danger of electric shock is small in dry conditions.',
        'Short circuit': 'A path with almost no resistance, so that a very large current flows.',
      },
      lesson: [
        ['What current does to a body', [
          'Not the voltage but the current through the body does the harm. About 10 mA of alternating current can cramp the muscles of the hand, and you cannot let go. Somewhat above 30 mA, if it lasts, the heart can lose its rhythm. Two hands and the body have very roughly 1,500 ohm. At 230 V, this gives 153 mA, many times too much.',
          'At 9 V the same formula gives 6 mA, and dry skin adds a lot of resistance, so you feel nothing. Wet or broken skin removes this protection. That is the reason for the limit of 12 V in this path. Batteries have a second danger. A short-circuited lithium cell can deliver tens of amperes, burn your skin and catch fire. Never build with loose lithium cells.',
        ]],
        ['Across for volts, in line for amperes', [
          'To measure a voltage, touch the two points and change nothing else. The meter lies in parallel. To measure a current, you must open the circuit and let the current flow through the meter. The meter lies in series.',
          'The dangerous mistake follows from this. For current, you move the red lead to the socket marked mA or 10A. There the meter is almost a piece of wire. If you forget to move the lead back and then touch a battery to measure volts, you make a short circuit. With luck, only a fuse in the meter blows. Move the red lead back to V straight after every current measurement.',
        ]],
        ['The meter is part of the circuit', [
          'For voltage, a typical digital meter has 10 Mohm. Put it across the lower resistor of a divider, and it acts as a load. In a divider with 1 kohm parts nobody notices. The program shows what happens with larger ones.',
          'With two resistors of 1 Mohm, the true value is 4.5 V, and the display shows 4.29 V. With 10 Mohm each, it shows 3 V. The meter is not broken. It measures correctly what is there now, after you connected it. If the resistances in your circuit are above 100 kohm, think of this first.',
        ], { lang: 'python', code: `
meter = 10e6
for r in (1e3, 100e3, 1e6, 10e6):
    lower = r * meter / (r + meter)
    shown = 9 * lower / (r + lower)
    print(f"2 x {r / 1e3:6.0f} kohm: true 4.500 V, shown {shown:.3f} V")
` }],
        ['How wrong may the display be', [
          'The manual of a meter says, for example, "0.5% + 2 digits". You read 5.00 V, and the last digit is worth 0.01 V. The error can be 0.025 V plus 0.02 V, together 0.045 V. So write 5.00 V ± 0.05 V.',
          'If you calculate with measured values, the errors travel along. You read 5.00 V and 22.7 mA and want the resistance. The current has "1.2% + 3 digits" with a last digit of 0.1 mA. The program tries the worst cases. The answer is 220 ohm, but anything from 213 to 228 ohm fits. A part marked 220 ohm therefore passes the test, and you cannot claim more.',
        ], { lang: 'python', code: `
v, i = 5.00, 22.7e-3
dv = 0.005 * v + 2 * 0.01
di = 0.012 * i + 3 * 0.1e-3
print(f"V = {v} +- {dv:.3f} V,  I = {i * 1e3} +- {di * 1e3:.2f} mA")
print(f"R = {v / i:.1f} ohm, from {(v - dv) / (i + di):.1f} to {(v + dv) / (i - di):.1f}")
` }],
        ['How professionals prove that a circuit is dead', [
          'Electricians never trust a switch or a single reading. They test the voltage tester on a source that is surely live. Then they test the circuit. Then they test the tester again. Only then does "no voltage" mean something, because a broken tester also shows nothing.',
          'Meters also carry a category such as CAT III 600 V, which says at which place in an installation they may be used. This knowledge helps you to understand a workplace. It does not entitle you to measure in one. Leave everything behind the socket to trained people.',
        ]],
      ],
      example: 'An apprentice measures 0 V on a machine and reaches for the terminal. His colleague stops him and tests the meter on a live source: a broken test lead showed 0 V everywhere.',
      resources: {
        'osha-library': 'Look for the material on electrical hazards and lockout, and write down the order of the steps before work begins.',
        'ocw-circuits-labs': 'Look at how the first laboratory exercises prepare a measurement: expected value first, then the reading.',
      },
      exercises: [
        ['Measure three different batteries without a load. Write each result with its uncertainty from the manual of your meter.', 'Each value has the form 1.56 V ± 0.03 V. If the manual is lost, assume 1% + 3 digits and say so.', 'Red lead to V, black lead to COM, and the range for direct voltage.'],
        ['Build a divider from two equal large resistors, for example 1 Mohm, on a 9 V battery. Measure both halves. Without parts, calculate the two readings.', 'The two readings are equal, but their sum is less than the battery voltage. The meter loads whichever half it touches.'],
        ['Measure the current of an LED circuit in two ways: with the meter in series, and as a voltage across a 1 ohm or 10 ohm resistor.', 'Both results agree within the uncertainty. Afterwards the red lead is back in the V socket.'],
      ],
      tools: ['python'],
      otherTools: ['Digital multimeter with a fused current input', '9 V battery and resistors'],
      skills: ['Multimeter use', 'Measurement uncertainty', 'Electrical safety'],
      quiz: [
        { q: 'A meter has an accuracy of 0.5% + 2 digits. It shows 12.00 V, and the last digit is 0.01 V. How large can the error be?', n: 0.08, tol: 0.001, unit: 'V', calc: '0.005 * 12 + 2 * 0.01', why: '0.5% of 12 V is 0.06 V, and two digits add 0.02 V. Many people forget the digits, which dominate at small readings.' },
        { q: 'A person with 1,150 ohm between the hands touches 230 V. Which current flows?', n: 200, tol: 1, unit: 'mA', calc: '230 / 1150 * 1000', why: '230 / 1,150 = 0.2 A = 200 mA. That is far above the level at which the heart is in danger.' },
        { q: 'You measured a current of 80 mA. Now you hold the same leads directly on a 12 V battery to read its voltage. What happens?', a: ['The meter shorts the battery, and its fuse blows', 'The meter shows the voltage, but with the wrong unit', 'Nothing, because a battery has no circuit without a load'], why: 'In the current socket the meter has almost no resistance. The leads act as a wire across the battery.' },
        { q: 'A circuit has resistors of several megohm. Your meter with 10 Mohm shows 3.1 V. What do you know about the voltage without the meter?', a: ['It is higher than 3.1 V', 'It is exactly 3.1 V, because digital meters take no current', 'It is lower than 3.1 V, because the meter adds a voltage'], why: 'The meter lies in parallel and pulls the voltage down. When you remove it, the voltage rises.' },
        { q: 'Why does an electrician test the voltage tester again after the circuit showed no voltage?', a: ['A tester that failed in between would also show nothing', 'The second test discharges the wires of the circuit', 'The law wants three numbers in the report'], why: 'The absence of a reading proves something only if the tester surely works before and after.' },
      ],
      projects: ['battery-data-sheet'],
      completion: ['You write the expected value down before you measure', 'You put the red lead back to V after every current measurement', 'You scored at least 70% in the assessment'],
      bridge: 'You can calculate and measure a circuit, and a simulator now gives you a third, independent opinion before you build.',
      replaces: [],
    },
    {
      key: 'spice-simulation',
      title: 'Check a circuit in SPICE before you build it',
      why: 'A simulation finds a wrong value in a minute, and it costs no parts, no smoke and no danger.',
      hours: 7,
      after: ['measure-safely'],
      objectives: ['Describe a circuit as a list of parts and nodes', 'Run the operating point and a sweep', 'Find the usual input mistakes', 'Test what part tolerances do to a result'],
      topics: ['Netlist', 'Operating point', 'DC sweep', 'Prefixes in SPICE', 'Tolerance study'],
      terms: {
        'SPICE': 'A family of programs that calculate the voltages and currents of a circuit.',
        'Netlist': 'A text that lists every part, the nodes it is connected to and its value.',
        'Operating point': 'All voltages and currents when nothing changes any more.',
        'Sweep': 'Repeating a calculation while one value moves through a range.',
        'Directive': 'A line that starts with a dot and tells the simulator what to do.',
        'Monte Carlo': 'Repeating a calculation many times with random part values to see the spread of the result.',
      },
      lesson: [
        ['A circuit is a list', [
          'A simulator does not need a drawing. It needs to know which part lies between which nodes. Each line names a part, two nodes and a value. Node 0 is always ground. "R1 in out 1k" means a resistor of 1 kohm between the nodes in and out.',
          'The example is the loaded divider, with 9 V, 1 kohm, 2 kohm and a load of 10 kohm. The free program ngspice reads this text. It prints 5.625 V, exactly what the formula gives. The current of the source has a minus sign. SPICE counts current as positive when it flows into the plus pole, so a source that delivers power shows a negative value.',
        ], { lang: 'spice', code: `
Loaded divider
V1 in 0 DC 9
R1 in out 1k
R2 out 0 2k
RL out 0 10k
.control
op
print v(out) i(v1)
quit
.endc
.end
` }],
        ['The same circuit in LTspice', [
          'LTspice draws the circuit and writes the netlist for you. Place a voltage source and three resistors, connect them with wires, and add the ground symbol. Type the values as 9, 1k, 2k and 10k. Give the output wire the name "out". Then add the directive .op and press Run.',
          'A table with all voltages and currents appears. If you see the message that a node is floating, the ground symbol is missing or a wire does not touch its pin. Name the important wires yourself. Otherwise you will search for "N003" in a list of twenty nodes.',
        ]],
        ['Let one value move', [
          'A single answer is rarely enough. How small may the load get before the output falls below 5.4 V? You could try values by hand. A sweep does it for you. The line "dc RL 1k 20k 100" moves the load from 1 kohm to 20 kohm in steps of 100 ohm.',
          'Then "meas" searches for the moment when the output crosses 5.4 V. The answer is 6,000 ohm. In LTspice you get the same with .step for the resistor and with a cursor on the plot. A question of the form "what is the limit" is the best use of a simulator.',
        ], { lang: 'spice', code: `
How small may the load be?
V1 in 0 DC 9
R1 in out 1k
R2 out 0 2k
RL out 0 10k
.control
dc RL 1k 20k 100
meas dc smallest_load WHEN v(out)=5.4
quit
.endc
.end
` }],
        ['Mistakes that the program accepts', [
          'SPICE ignores the difference between capital and small letters. So 1M and 1m both mean 0.001, and one million is written 1Meg. A resistor of "10M" becomes 10 milliohm, and the simulation shows an absurd current without any warning. A space inside "1 k" cuts off the k.',
          'The second trap is trust. Simulated parts are ideal unless you say otherwise. A source never sags, a wire has no resistance, and nothing gets hot. So calculate the expected value first. If the simulation differs by more than 1% in such a simple circuit, one of the two contains a mistake.',
        ]],
        ['Real parts scatter', [
          'Resistors with 5% tolerance do not have the printed value. Will the divider still work with every box you build? Try 10,000 boxes in the computer. The program draws both resistors at random and looks at the output without a load.',
          'The mean stays at 6 V, but single boxes lie between about 5.80 V and 6.20 V. If the next circuit needs 6.0 V ± 0.1 V, some boxes fail. With 1% resistors the spread shrinks to about ±0.04 V. You learned this before you bought a single part.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
for tol in (0.05, 0.01):
    r1 = 1000 * rng.uniform(1 - tol, 1 + tol, 10_000)
    r2 = 2000 * rng.uniform(1 - tol, 1 + tol, 10_000)
    out = 9 * r2 / (r1 + r2)
    bad = np.mean(abs(out - 6) > 0.1)
    print(f"{tol:.0%}: {out.min():.2f} to {out.max():.2f} V, outside +-0.1 V: {bad:.1%}")
` }],
      ],
      example: 'Before a board goes to the factory, the design team reads the simulation next to the calculation. In one review, a pull-up of "4.7M" instead of 4.7k shows up as a node that never moves.',
      resources: {
        'qucs-s': 'Install it as a free alternative with a drawing window, and rebuild the divider from this lesson.',
        'aac-textbook': 'Take any solved direct-current circuit from the book, simulate it and compare all values.',
      },
      exercises: [
        ['Draw the mixed circuit from the module on Kirchhoff (12 V, 100 ohm, then 220 ohm parallel to 330 ohm) in LTspice, Qucs-S or as a netlist.', 'The pair has 6.83 V, and the source delivers 51.7 mA.'],
        ['Replace the ideal 9 V source by 9 V with 20 ohm in series. How much does the output of the loaded divider change?', 'It falls from 5.625 V to about 5.58 V, less than 1%.', 'Add a node between the source and the new resistor.'],
        ['Write 10M as the value of RL on purpose. Look at the output and explain it.', 'The output is almost 0 V, because SPICE reads 10 milliohm.'],
        ['Change the Monte Carlo program to 10 kohm and 1 kohm at 12 V, and find the share of boxes outside ±3% of the nominal output for both tolerances.', 'With 5% parts more than a third of the boxes fail. With 1% parts none does.'],
      ],
      tools: ['ltspice', 'python'],
      otherTools: ['ngspice or Qucs-S'],
      skills: ['SPICE simulation', 'Tolerance analysis', 'Plausibility checks'],
      quiz: [
        { q: 'A netlist contains V1 a 0 10, R1 a b 3k and R2 b 0 2k. Which voltage does the simulator print for node b?', n: 4, tol: 0.001, unit: 'V', calc: '10 * 2 / 5', why: 'It is a divider: 10 V x 2 / (3 + 2) = 4 V.' },
        { q: 'You type 2.2M for a resistor of 2.2 megohm in LTspice. What does the program use?', a: ['0.0022 ohm, because M means milli', '2.2 megohm, because capital M always means mega', 'Nothing, because it stops with an error'], why: 'SPICE does not distinguish capital letters. Write 2.2Meg. No warning appears, so only a check of the result reveals it.' },
        { q: 'The simulator prints -0.05 A for the current of a 12 V source. What does the minus sign mean here?', a: ['The source delivers current to the circuit', 'The source is connected the wrong way round and must be turned', 'The calculation did not find a solution'], why: 'SPICE counts current into the plus pole as positive. A source that feeds a circuit therefore has a negative current.' },
        { q: 'Two resistors of 1 kohm with 5% tolerance divide 10 V. What is the highest possible output across the lower one?', n: 5.25, tol: 0.005, unit: 'V', calc: '10 * 1050 / (1050 + 950)', why: 'The worst case is a lower resistor of 1,050 ohm and an upper one of 950 ohm: 10 x 1,050 / 2,000 = 5.25 V.' },
        { q: 'The simulated circuit works, but the real one stays 0.4 V too low at 2 A. What do you suspect first?', a: ['Resistance of wires and contacts, which was not in the model', 'A mistake of the simulator with currents above 1 A', 'The resistors, because their values change with the voltage'], why: 'The model contained ideal wires. 0.4 V at 2 A is 0.2 ohm, a typical value for thin wires and plug contacts.' },
      ],
      projects: ['battery-data-sheet'],
      completion: ['You can write a netlist with four parts without help', 'You write down the expected value before you press Run', 'You scored at least 70% in the assessment'],
      bridge: 'Circuits with several sources cannot be reduced step by step any more, so the next level brings methods that work for every network.',
      replaces: ['ee-m1'],
    },
  ],
  projects: [
    {
      key: 'battery-data-sheet', title: 'Write the data sheet of a battery from your own measurements', hours: 12,
      problem: 'Cheap batteries carry big promises on the label. You test two types of AAA cells under load, find their internal resistance and real capacity, and write a data sheet that a designer could use.',
      useCase: 'Companies that build remote controls, sensors or solar lamps test every new battery supplier like this before they order thousands of cells.',
      skills: ['Load test', 'Uncertainty', 'Fitting a model to measurements', 'Writing a data sheet'], tools: ['python', 'ltspice'], otherTools: ['Multimeter', 'Timer'],
      materials: 'Two new AAA cells each of two types, for example alkaline and zinc-carbon, one battery holder, one resistor of 4.7 ohm and one of 10 ohm, both 1 W or more, and a multimeter. Without parts, use this record of an alkaline cell at 4.7 ohm: 0 min 1.50 V, 30 min 1.32, 60 min 1.26, 90 min 1.21, 120 min 1.16, 150 min 1.10, 180 min 1.01, 200 min 0.90. Its voltage without a load was 1.60 V. Invent nothing beyond it, and say in the report that the data were given.',
      requires: ['ohms-law', 'kirchhoff-circuits', 'power-and-heat', 'measure-safely', 'spice-simulation'],
      steps: [
        ['Plan and predict', 'Draw the test circuit. Calculate the expected current and the power in the 4.7 ohm resistor at 1.5 V. Write down the uncertainty of your meter for 1.5 V.'],
        ['Find the internal resistance', 'Measure a new cell without a load, then after 10 seconds with 10 ohm and with 4.7 ohm. Rest it for one minute between the tests, and repeat the series three times. Calculate the internal resistance from each pair.'],
        ['Run the discharge', 'Connect 4.7 ohm and note the voltage every 10 minutes until it falls below 0.9 V. Stay in the room, and place the resistor on a tile, because it gets warm.'],
        ['Calculate the capacity', 'Divide each voltage by the resistance to get the current. Add up current x time between the readings to get mAh, and voltage x current x time to get Wh. Write a Python program for it.'],
        ['Repeat with the second type', 'Test the other cell type with the same resistor and the same end voltage. Use a second cell of one type to see how much two equal cells differ.'],
        ['Build the model', 'Describe the new cell in SPICE as a source with a series resistor. Predict the voltage at 22 ohm, then measure it. The two should agree within 3%.'],
        ['Write the data sheet', 'Make one page per type: photo, discharge curve, internal resistance with its range, capacity in mAh and Wh, test conditions, and one sentence on what the cell is good for.'],
      ],
      deliverables: ['Two data sheets of one page each', 'The raw readings with times, as a file or a table', 'The Python program for the capacity', 'The SPICE model with the check at 22 ohm'],
      expected: 'Two clearly different curves. An alkaline AAA cell reaches several hundred mAh at this heavy load, and the given record leads to about 845 mAh and 1.0 Wh. A zinc-carbon cell reaches much less, and its internal resistance is higher from the start.',
      rubric: [
        ['Prediction and plan', 15, 'Expected current, resistor power and meter uncertainty are written down before the first reading'],
        ['Measurements', 30, 'Three series for the resistance and at least eight points per discharge, with times'],
        ['Calculation', 25, 'mAh and Wh are right, and the program gives the same result as a check by hand for one interval'],
        ['Model', 15, 'The prediction at 22 ohm is within 3% of the reading, or the difference is explained'],
        ['Data sheet', 15, 'A stranger can use the page without asking for the test conditions'],
      ],
      mistakes: ['Measuring only the voltage without a load. An empty cell can still show 1.3 V, so the value says little', 'Forgetting the resistance of the holder and the wires. Measure the voltage directly at the poles of the cell', 'Comparing capacities at different loads or end voltages. Always print both conditions next to the number'],
      extensions: ['Test how the capacity changes with 10 ohm instead of 4.7 ohm, and explain the direction', 'Calculate the price per Wh of both types and compare it with grid energy'],
      documentation: 'Write the brand, the date on the cell, the room temperature and the meter model into the file with the raw data.',
      portfolio: 'Lead with the two discharge curves in one diagram, followed by the data sheet and one sentence about the uncertainty.',
      interview: 'Explain how you separated the voltage of the cell from its internal resistance, and why the capacity on a label depends on the test.',
      safety: 'Use only alkaline or zinc-carbon cells in a holder. Do not discharge lithium cells this way, never short a cell, and do not try to recharge these types. The resistor can burn your fingers.',
    },
  ],
};
