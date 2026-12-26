export default {
  goal: 'Explain how electrical energy reaches a socket and a phone, and calculate with units, prefixes and simple formulas without losing a zero.',
  modules: [
    {
      key: 'energy-journey',
      title: 'Follow electricity from the power station to your phone',
      why: 'Every later module enlarges one link of this chain, so you should first see how the links depend on each other.',
      hours: 4,
      after: [],
      objectives: ['Name the stations between a power plant and a phone charger, with typical voltages', 'Calculate why long lines run at a high voltage', 'Explain what happens when demand is higher than generation', 'Say which work you may do yourself and which needs a licensed person'],
      topics: ['Generation, transmission and distribution', 'Transformer', 'Line losses', 'Frequency and balance', 'Safe limits for a learner'],
      terms: {
        'Voltage': 'The electrical push between two points, measured in volts (V).',
        'Current': 'The amount of electric charge that flows past a point each second, measured in amperes (A).',
        'Resistance': 'How strongly a material opposes the current, measured in ohm.',
        'Power': 'The energy that is moved or used each second, measured in watts (W).',
        'Transformer': 'A device that changes an alternating voltage to a higher or lower one.',
        'Frequency': 'How often the alternating voltage repeats each second, measured in hertz (Hz).',
        'Load': 'Anything that takes electrical power, such as a lamp, a motor or a whole village.',
      },
      lesson: [
        ['The chain behind a socket', [
          'You plug in a phone charger, and it works at once. At this moment, a turbine somewhere turns a generator, which produces perhaps 11,000 V. A transformer next to it raises the voltage to 220,000 V or 500,000 V for the long journey.',
          'Near your city, a grid station brings the voltage down in steps, often to 132,000 V and then to 11,000 V. The grey box on a pole in your street makes the last step, to 400 V between two phases and 230 V for a home. The charger finishes the job and gives your phone 5 V. From start to end, at least five transformers changed the voltage.',
        ]],
        ['Why long lines need a high voltage', [
          'Power is voltage times current. So 100,000 W can travel as 100 A at 1,000 V, or as 10 A at 10,000 V. The customer receives the same. The line does not feel the same, because it has a resistance, and the current heats it. The lost power is current x current x resistance.',
          'Take a line with 2 ohm. With 100 A it loses 100 x 100 x 2 = 20,000 W, a fifth of everything. With 10 A it loses only 200 W. Ten times the voltage means a hundredth of the loss. The program repeats this for three voltages. The price is large insulators, tall towers and distance to people.',
        ], { lang: 'python', code: `
power = 100_000        # W to deliver
line = 2               # ohm, both wires together
for volts in (1_000, 5_000, 11_000):
    amps = power / volts
    loss = amps * amps * line
    print(f"{volts:6} V  {amps:6.1f} A  loss {loss:8.0f} W  = {loss / power:.2%}")
` }],
        ['The grid must balance every second', [
          'The wires of a grid store almost no energy. What all customers take must be generated at the same moment. The heavy rotors of the generators cover the first gap. If a million fans start, the rotors give up some of their motion and turn a little slower.',
          'You can see this in the frequency. In Pakistan and India the grid runs at 50 Hz. When generation is too small, the frequency falls. Control systems then open valves and add power. If that is not enough, the operator disconnects whole areas. This is load shedding, and it protects the machines and the rest of the grid from a complete blackout.',
        ]],
        ['Two worlds, one set of laws', [
          'Electrical engineers work at both ends of this chain. Some plan grids, transformers, motors and solar plants, where a mistake melts copper. Others design chargers, sensors and circuit boards, where a mistake costs a week. The laws of the circuit are the same.',
          'You start with batteries and resistors. Then come alternating current, transformers, circuit boards, motors and protection. At the end you calculate the voltage in a village feeder and design the solar supply of a small clinic.',
        ]],
        ['Where your own hands stop', [
          'The 230 V in a socket can kill, and it gives no warning. A dead wire looks like a live one. In this path you build with at most 12 V from batteries, a USB port or a small ready-made supply. Everything above that happens on paper or in a simulation.',
          'Never open a mains device, a distribution board or a microwave oven. Work on fixed installations belongs to licensed electricians, and their design belongs to qualified engineers. This rule is not only for beginners. In a power company, nobody touches a line because "it should be off". It is switched off, locked, tested and earthed first.',
        ]],
      ],
      example: 'A flour mill at the end of a long 400 V line complains that its motor hums and does not start. The engineer does not look at the motor first, but at the voltage that is left after 900 m of wire.',
      resources: {
        'openstax-college-physics': 'Look for the parts on electric power and on power transmission, and compare their example of line losses with the one above.',
        'osha-library': 'Open the topic on electrical safety, and collect three rules that also hold for a student at home.',
      },
      exercises: [
        ['Walk from your home to the nearest transformer on a pole or in a box. Sketch the chain from there to one lamp in your room. Do not touch or open anything.', 'Your sketch shows the transformer, the line, the meter, the distribution board, a breaker, the switch and the lamp, with 230 V written at the right places.'],
        ['Calculate the loss when 50,000 W go through a line of 1.5 ohm, first at 400 V and then at 11,000 V.', 'At 400 V the formula gives 125 A and 23,400 W, nearly half of the power. At 11,000 V it gives 4.5 A and about 31 W.', 'First find the current, then square it.'],
        ['Read the small print on the charger of a phone or laptop without opening it. Note the input voltage range, the frequency, the output voltage and the output current.', 'Most chargers say something like 100-240 V, 50/60 Hz at the input. The output power is volts times amperes.'],
      ],
      tools: [],
      otherTools: ['Paper and pencil', 'Pocket calculator'],
      skills: ['Structure of the power grid', 'Estimating line losses', 'Electrical safety awareness'],
      quiz: [
        { q: 'A line with 4 ohm carries a current of 15 A. How much power does it lose as heat?', n: 900, tol: 1, unit: 'W', calc: '15 * 15 * 4', why: '15 x 15 x 4 = 900 W. If you multiply only 15 x 4 you get 60, and that is the lost voltage, not the power.' },
        { q: 'A company raises the voltage of a line from 11 kV to 33 kV and sends the same power. What happens to the heat loss in the line?', a: ['It falls to about one ninth', 'It falls to about one third, because the current is a third', 'It stays the same, because the power is the same'], why: 'The current falls to a third, and the loss depends on the current squared: 1/3 x 1/3 = 1/9.' },
        { q: 'On a hot evening the grid frequency falls from 50.0 to 49.6 Hz. What does that tell the operator?', a: ['The loads take more than the plants deliver', 'The voltage in the homes is too high for the air conditioners', 'The meters of the customers count too slowly'], why: 'The missing energy comes out of the spinning rotors, so they slow down, and the frequency follows them.' },
        { q: 'A room heater takes 2,300 W at 230 V. Which current flows in its cable?', n: 10, tol: 0.05, unit: 'A', calc: '2300 / 230', why: 'Power is voltage times current, so the current is 2,300 / 230 = 10 A.' },
        { q: 'A friend asks you to replace a broken socket. The switch in the room is off. What is the right answer?', a: ['Leave it to a licensed electrician', 'Do it, because the wall switch disconnects the socket', 'Do it with rubber slippers and only one hand'], why: 'A lamp switch says nothing about the wires behind a socket. Without proper isolation and testing you cannot know that they are dead.' },
      ],
      projects: ['home-energy-audit'],
      completion: ['You can draw the chain from generator to phone from memory and write a typical voltage at each step', 'You scored at least 70% in the assessment'],
      bridge: 'The numbers in this chain run from five volts to half a million, so the next step is to handle such sizes safely.',
      replaces: [],
    },
    {
      key: 'units-and-formulas',
      title: 'Handle prefixes, formulas and rates of change',
      why: 'A capacitor of 100 nF and one of 100 µF look similar in a list, but one is a thousand times larger, and the wrong one stops a machine.',
      hours: 6,
      after: ['energy-journey'],
      objectives: ['Convert values between pico and mega without a table', 'Rearrange a formula and check it with units', 'Separate power from energy', 'Read a slope from a graph as a rate of change'],
      topics: ['Prefixes', 'Engineering notation', 'Rearranging formulas', 'kW and kWh', 'Slope', 'Estimation'],
      terms: {
        'Prefix': 'A letter in front of a unit that stands for a power of ten, for example k for 1,000.',
        'Engineering notation': 'Writing a value as a number between 1 and 999 with a prefix, for example 4.7 kohm.',
        'Energy': 'The amount of work that was done or can be done, measured in joules (J) or kilowatt-hours.',
        'Kilowatt-hour': 'The energy that a power of 1,000 W moves in one hour, equal to 3.6 million joules.',
        'Rate of change': 'How much a value changes in one unit of time, for example volts per second.',
        'Significant figures': 'The digits of a number that carry real information.',
      },
      lesson: [
        ['Prefixes replace zeros', [
          'Electrical values cover an enormous range. A radio part may have 0.000000000022 F, a power plant 660,000,000 W. So each step of a thousand gets a letter: G, M and k above one, then m (milli), µ (micro), n (nano) and p (pico) below it. The two values become 22 pF and 660 MW.',
          'If the prefix gets smaller by one step, the number gets larger by 1,000. So 0.1 µF is 100 nF, and 0.47 kohm is 470 ohm. The program writes any value in this form. Capital and small letters matter: 1 mW runs a sensor, and 1 MW runs a small town.',
        ], { lang: 'python', code: `
def eng(value, unit):
    for size, letter in ((1e6, "M"), (1e3, "k"), (1, ""), (1e-3, "m"),
                         (1e-6, "µ"), (1e-9, "n"), (1e-12, "p")):
        if abs(value) >= size:
            return f"{value / size:.4g} {letter}{unit}"
print(eng(4700, "ohm"), "|", eng(0.00022, "F"), "|", eng(0.035, "A"))
print(eng(1e-7, "F"), "|", eng(2.2e-11, "F"), "|", eng(132000, "V"))
` }],
        ['Turn a formula around', [
          'Power is voltage times current: P = V x I. A kettle has 2,000 W and runs at 230 V. You want the current. Do the same thing on both sides until I stands alone. Divide both sides by V, and you get I = P / V = 2,000 / 230 = 8.7 A.',
          'One watt is one volt times one ampere. So watts divided by volts leaves amperes, which fits. Had you written I = V / P, the unit would be volts per watt, which is not a current. Check the units of every result. It takes five seconds.',
        ]],
        ['Power is not energy', [
          'A kilowatt says how fast energy flows. A kilowatt-hour says how much has flowed. Your electricity meter counts the second one. The formula is E = P x t.',
          'A ceiling fan of 75 W runs 18 hours a day. It uses 75 x 18 = 1,350 Wh = 1.35 kWh. A kettle of 2,000 W runs six minutes, or 0.1 h, and uses 0.2 kWh. The small fan costs almost seven times as much as the strong kettle.',
        ]],
        ['A slope is a speed', [
          'Many electrical laws ask how fast something changes. Draw the voltage of a circuit over time. At 1 ms it is 2 V, and at 3 ms it is 8 V. The slope is the change in voltage divided by the change in time: 6 V / 2 ms = 3 V/ms = 3,000 V/s.',
          'The voltage never reaches 3,000 V. The slope is only a speed. On a curved line the slope differs at each point. Take two points close together, and you get the slope there. Books write it as dv/dt. Later, a coil will turn a steep slope of the current into a dangerous voltage.',
        ]],
        ['Estimate first, then calculate', [
          'Before you press a key, guess the size of the answer. Take 330 mA through 47 ohm. Roughly 0.3 x 50 = 15, so expect about 15 V. The exact value is 15.5 V. If the display shows 15,510, you forgot the milli.',
          'Then round. Most resistors differ from their printed value by up to 5%, so a result such as 15.5100 V pretends a precision that nobody has. Three significant figures are enough for nearly all calculations here. In a program, keep the full numbers inside and round only when you print. Python writes powers of ten with an e: 330e-3 means 330 x 0.001. The stray 2 in the first printed line comes from the binary arithmetic of the computer.',
        ], { lang: 'python', code: `
current = 330e-3       # 330 mA in ampere
resistance = 47        # ohm
voltage = current * resistance
print(voltage)
print(f"{voltage:.3g} V")
energy_kwh = 75 * 18 / 1000
print(f"fan: {energy_kwh} kWh per day, {energy_kwh * 30:.1f} kWh per month")
` }],
      ],
      example: 'A technician orders "100 mF" capacitors for a filter and wonders about the price. The list said 100 µF, and the letter m stands for a value a thousand times larger.',
      resources: {
        'openstax-algebra': 'Practise the parts on exponents, scientific notation and solving linear equations until you need no example next to you.',
        'openstax-calculus': 'Read only the introduction to the derivative as a rate of change. The rules for calculating it can wait.',
      },
      exercises: [
        ['Write in engineering notation: 0.0047 A, 68,000 ohm, 0.00000033 F, 11,000 V, 0.000025 s.', '4.7 mA, 68 kohm, 330 nF, 11 kV and 25 µs.'],
        ['Rearrange E = P x t for the time. How long can a stored energy of 0.6 kWh run a load of 45 W?', 't = E / P = 600 Wh / 45 W = 13.3 h. The units Wh / W leave hours.', 'Bring both values to W and Wh first.'],
        ['Install Python and type the function eng from the lesson. Add the prefix G, and test it with 660e6 W and 2.5e9 Hz.', 'The results are 660 MW and 2.5 GHz. Without your change, the last one reads 2500 MHz.'],
        ['A tank sensor shows 1.20 V at 10:00 and 1.65 V at 10:09. Give the slope in V per minute and in mV per second.', '0.05 V per minute, which is 0.83 mV per second.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Engineering units', 'Rearranging formulas', 'First Python calculations'],
      quiz: [
        { q: 'A capacitor is marked 0.022 µF. How many nanofarad is that?', n: 22, tol: 0.001, unit: 'nF', calc: '0.022 * 1000', why: 'One step down in the prefix makes the number 1,000 times larger: 0.022 x 1,000 = 22.' },
        { q: 'An air conditioner takes 1,400 W and runs for 7 hours. How much energy does it use?', n: 9.8, tol: 0.05, unit: 'kWh', calc: '1.4 * 7', why: '1.4 kW x 7 h = 9.8 kWh. Dividing 1.4 by 7 would give a rate that has no meaning here.' },
        { q: 'You solve a formula for a current, and the units of your result are volts per watt. What do you conclude?', a: ['The formula was turned the wrong way round', 'The result is fine, because volts and watts belong together', 'The number must be multiplied by 1,000 to become amperes'], why: 'W / V is an ampere. V / W is the inverse, so numerator and denominator were swapped.' },
        { q: 'The current in a wire rises from 0.2 A to 1.4 A within 4 ms. What is its rate of change?', n: 300, tol: 1, unit: 'A/s', calc: '(1.4 - 0.2) / 4e-3', why: '1.2 A / 0.004 s = 300 A/s. The current does not become 300 A. It only changes at this speed.' },
        { q: 'You estimate about 12 V, and the calculator shows 0.0118. What is the most likely reason?', a: ['A prefix such as kilo was forgotten', 'The estimate was too rough to be useful', 'The calculator rounds small numbers down to zero'], why: 'The digits fit, and the size is wrong by 1,000. That is the typical trace of a lost or doubled prefix.' },
      ],
      projects: ['home-energy-audit'],
      completion: ['You convert between p, n, µ, m, k and M without looking them up', 'You write the unit behind every result, and you check it', 'You scored at least 70% in the assessment'],
      bridge: 'You can calculate with volts, amperes and ohms, but not yet say what moves in the wire and how the three belong together.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'home-energy-audit', title: 'Find out where the electricity of a home goes', hours: 6,
      problem: 'A family pays a high electricity bill, and nobody knows which device causes it. You list the devices, read the meter from outside, build a small model of the monthly energy, and test it against the real meter.',
      useCase: 'Energy auditors begin a visit to a shop, school or factory with this inventory. Every solar system is sized from the same table.',
      skills: ['Load inventory', 'Energy calculation', 'Checking a model against a measurement'], tools: ['python'], otherTools: ['Any spreadsheet program instead of Python'],
      materials: 'Your home, or that of a friend who agrees, with an electricity meter that you can read without opening anything. You need the last bill, a clock and a phone. A plug-in energy meter helps but is not needed. All software is free.',
      requires: ['energy-journey', 'units-and-formulas'],
      steps: [
        ['List every device', 'Walk through all rooms and write down at least 12 devices, or all of them if there are fewer. Note the power from the label. If a label shows only volts and amperes, multiply them and mark the value as an upper limit.'],
        ['Estimate the hours', 'Ask the people who live there how long each device runs on a normal day. For a fridge, listen to the compressor for one hour and note which share of the time it runs.'],
        ['Read the meter for three days', 'Photograph the meter at the same time on four days in a row. The differences give three daily values in kWh. Do not touch the terminals or the seal.'],
        ['Build the model', 'Calculate power x hours for every device, and add the results. Sort the table by energy per day, and give the share of each device in percent.'],
        ['Compare model and meter', 'Put the sum of the model next to the average of the three days. If they differ by more than 20%, look for a missing device or a wrong running time, and correct only what you can justify.'],
        ['Test one device', 'Switch off everything except one strong device for 30 minutes, with the agreement of the family. Read the meter before and after, and compare the measured power with the label.'],
        ['Recommend two changes', 'Name the two changes that save the most energy per month without a loss of comfort. Use the price per kWh from the real bill to express them in money.'],
      ],
      deliverables: ['The sorted table of devices with power, hours, energy and share', 'Four dated photos of the meter and the three daily values', 'One page with the comparison, the test of one device and two recommendations'],
      expected: 'A table in which three or four devices cause most of the energy, often cooling, heating of water and the fridge. The model lies within 20% of the meter, and the remaining difference has a plausible reason.',
      rubric: [
        ['Inventory', 20, 'At least 12 devices, each with the source of its power value'],
        ['Meter readings', 20, 'Four readings at the same time of day, with photos and correct differences'],
        ['Model and units', 25, 'All energies are in kWh, the sum is right, and the shares add up to 100%'],
        ['Comparison', 20, 'The difference to the meter is within 20%, or a named cause explains it'],
        ['Recommendations', 15, 'Two changes with saved kWh and money per month, calculated from the table'],
      ],
      mistakes: ['Taking the label of a fridge as if it ran all day. The compressor pauses, so multiply by the share of time that it runs', 'Mixing W and kW in one column. A monthly result of thousands of kWh for a flat is a sign of it', 'Changing the hours until the sum fits. Write the first estimate down and explain every correction'],
      extensions: ['Repeat the three days in another season and compare the shares', 'Write a small Python program that reads the table from a file and prints the five largest loads'],
      documentation: 'Keep the first estimate and the corrected one side by side. Write down who gave the running times and on which dates you read the meter.',
      portfolio: 'Show the table, the comparison with the meter and the saving that you calculated. Remove names, addresses and the customer number.',
      interview: 'Explain why your first model was wrong, how the meter showed it, and which assumption you corrected.',
      safety: 'Only look and read. Do not open the meter, the distribution board or any device. Do not switch off medical equipment, or a fridge that holds medicine.',
    },
  ],
};
