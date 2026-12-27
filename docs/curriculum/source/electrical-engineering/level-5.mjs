export default {
  goal: 'You can size a small solar and battery system with stated assumptions, judge the quality of a supply, and write an engineering report that shows where a licensed engineer must take over.',
  modules: [
    {
      key: 'solar-battery-sizing',
      title: 'Size a solar and battery system',
      why: 'Energy storage and solar panels are the most common new electrical systems, and sizing them shows how a daily energy need turns into watts and amp-hours.',
      hours: 4,
      objectives: ['Convert a daily energy need into panel power and battery capacity', 'Include losses, depth of discharge and days of autonomy', 'Choose a system voltage and check currents', 'State every assumption next to the result'],
      terms: {
        'Peak sun hours': 'The hours per day with the equivalent of full sunshine of 1000 W per square metre.',
        'Depth of discharge': 'The share of the battery capacity that may be used before recharging.',
        'Autonomy': 'The number of days the battery alone must carry the load.',
        'System loss factor': 'A combined factor for cable, controller, temperature and dirt losses.',
      },
      lesson: [
        ['From energy to watts', [
          'Start with the daily energy of the load in watt-hours. A fridge and lights may need 3000 Wh. The panel must produce that on an average day, but only during the peak sun hours and after losses. With 5 sun hours and a loss factor of 0.75, the array needs 3000 / (5 x 0.75) = 800 W.',
          'Use the worst month of the year, not the average, if the system must work all year. Local data for sun hours must come from a measured source, not from memory.',
        ]],
        ['Battery capacity', [
          'The battery must hold the energy for the days of autonomy and may only be discharged to the allowed depth. At 24 V, 2 days and 80% depth: Ah = 3000 x 2 / (24 x 0.8), about 312 Ah.',
          'Check the currents too. At 24 V a 2400 W load draws 100 A, so the cable and the fuse must be chosen for that, which is a case for a licensed electrician.',
        ], { lang: 'python', code: `
def size(load_wh, sun_hours, loss, days, volts, dod):
    pv_w = load_wh / (sun_hours * loss)
    battery_ah = load_wh * days / (volts * dod)
    return pv_w, battery_ah

pv, ah = size(3000, 5, 0.75, 2, 24, 0.8)
print(f"panels: {pv:.0f} W, battery: {ah:.0f} Ah at 24 V")
print("current of a 2400 W load at 24 V:", 2400 / 24, "A")
` }],
      ],
      example: 'A clinic in a village needs 3 kWh a day for a fridge and lights. The sizing gives about 800 W of panels and 312 Ah at 24 V, and the report lists the sun-hour source and the loss assumptions so that an installer can check them.',
      exercises: [
        ['Choose a small load such as a router and lamps, compute its daily energy and size panels and battery for one day of autonomy.', 'The result lists every assumption and the units are correct.'],
        ['Repeat the sizing with 3 sun hours for winter and compare the panel power.', 'You show that the winter case needs more panel power and say which case decides the design.'],
      ],
      tools: ['python', 'ltspice'],
      skills: ['Energy sizing', 'Stating assumptions'],
      quiz: [
        { q: 'A load needs 2000 Wh per day, with 4 sun hours and a loss factor of 0.8. How many watts of panels are needed (rounded)?', n: 625, tol: 1, calc: '2000 / (4 * 0.8)', why: '2000 / 3.2 = 625 W.' },
        { q: 'Why must the sizing use the worst month for a year-round system?', a: ['The system must also work when the sun is weakest', 'Winter panels cost less', 'Batteries last longer in winter'], why: 'A system sized for the average month fails in the weakest month.' },
        { q: 'A 2400 W load runs from a 24 V battery. What current flows?', n: 100, tol: 0.5, calc: '2400 / 24', why: 'I = P / V = 2400 / 24 = 100 A.' },
      ],
      completion: ['You sized panels and battery with stated assumptions', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'power-quality',
      title: 'Judge power quality and harmonics',
      why: 'Computers, chargers and drives draw current in pulses, and the distortion heats cables and transformers and disturbs other devices.',
      hours: 4,
      objectives: ['Explain harmonics as multiples of the supply frequency', 'Compute total harmonic distortion from a list of amplitudes', 'Name common causes of voltage dips and flicker', 'Choose a simple remedy for a case'],
      terms: {
        'Harmonic': 'A component of a wave at a whole-number multiple of the base frequency.',
        'THD': 'Total harmonic distortion: the size of all harmonics compared with the base component.',
        'Voltage dip': 'A short drop of the supply voltage, often caused by a large load starting.',
        'Filter': 'A circuit that reduces unwanted frequencies.',
      },
      lesson: [
        ['What harmonics are', [
          'A clean 50 Hz supply has one frequency. A rectifier with a capacitor draws current in short pulses, and these contain 150 Hz, 250 Hz and more. These multiples are harmonics, and they flow through cables and transformers where they only add heat.',
          'THD compares them with the base component: the square root of the sum of the squares of the harmonic amplitudes, divided by the base amplitude.',
        ], { lang: 'python', code: `
import math
base = 1.0
harmonics = {3: 0.20, 5: 0.10, 7: 0.05}
thd = math.sqrt(sum(a * a for a in harmonics.values())) / base
print(f"THD = {thd * 100:.1f} %")
for n, a in harmonics.items():
    print(f"harmonic {n}: {50 * n} Hz, {a * 100:.0f} % of the base")
` }],
        ['Dips, flicker and remedies', [
          'A motor that starts draws several times its running current, and the supply voltage dips for a moment. Lights flicker if this repeats. Remedies are a softer start, a stronger supply or a separate circuit. For harmonics, filters or devices with better input stages help. Measure first with a proper meter, because guessing the cause wastes money.',
        ]],
      ],
      example: 'An office has warm cables and a hot neutral conductor although the load seems small. A meter shows 30% THD from many computer supplies, and the answer is filters and a larger neutral, designed by a licensed engineer.',
      exercises: [
        ['Compute THD for harmonics of 15%, 8% and 4% of the base.', 'You apply the square root of the sum of squares and get a result near 17.5%.'],
        ['Simulate a rectifier with a capacitor in LTspice and look at the shape of the current.', 'The current appears as short pulses, and you can say why that creates harmonics.'],
      ],
      tools: ['python', 'ltspice'],
      skills: ['Harmonic analysis', 'Power quality'],
      quiz: [
        { q: 'On a 50 Hz supply, what is the frequency of the 5th harmonic?', n: 250, tol: 0, calc: '5 * 50', why: 'A harmonic is a whole-number multiple of the base frequency: 5 x 50 = 250 Hz.' },
        { q: 'Harmonics of 20% and 10% of the base. What is the THD in percent (rounded)?', n: 22, tol: 0.5, calc: '(0.2**2 + 0.1**2) ** 0.5 * 100', why: 'The square root of 0.04 + 0.01 is 0.2236, which is about 22%.' },
        { q: 'What often causes a voltage dip in a workshop?', a: ['A large motor starting', 'A lamp being switched off', 'A cable being too cold'], why: 'Starting current is several times the running current, which pulls the voltage down for a moment.' },
      ],
      completion: ['You computed THD and explained the cause of harmonics', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'report-and-limits',
      title: 'Write the engineering report and know your limits',
      why: 'A calculation is only useful if another engineer can check it, and safe practice means knowing which work needs a licensed person.',
      hours: 3,
      objectives: ['Structure a short report with purpose, data, method, result and limits', 'Show units and sources for every number', 'Separate studied calculations from work that needs a licence', 'Cite the standard or code that the licensed engineer must apply'],
      terms: {
        'Assumption': 'A value or condition taken as given and written down so it can be checked.',
        'Licensed engineer': 'A person with legal authority to approve electrical designs and installations.',
        'Applicable code': 'The national or local rules that an installation must meet.',
        'Peer check': 'Review of a calculation by a second engineer.',
      },
      lesson: [
        ['A report that can be checked', [
          'Begin with the purpose and the result in two sentences. Then give the data with its source, the method, the calculation with units, and the result. Close with limits: what you assumed, what you did not check, and who must approve the design.',
          'A reader should be able to repeat the calculation without asking you. If a number comes from a table, name the table. If it is a guess, say so.',
        ]],
        ['Your limits are part of the work', [
          'Studying circuits, sizing a system on paper or simulating them is learning and design practice. Connecting mains voltage, choosing protective devices for a real building or signing off an installation needs a licensed person and the local code. A good report says this plainly.',
          'Do not copy clause numbers from memory into a report. Name the code and ask the licensed engineer to apply the current edition.',
        ]],
      ],
      example: 'A student sizes a solar system for a school and writes a three-page report. The last section lists assumptions and states that an electrician licensed in the country must check cables, fuses and earthing before anything is installed.',
      exercises: [
        ['Write a one-page report for the solar sizing from the first module.', 'Each number has a unit and a source or the word assumption.'],
        ['List five tasks in a house installation and mark which ones need a licensed electrician.', 'Mains wiring, protective devices and earthing are all marked as licensed work.'],
      ],
      tools: ['vscode'],
      skills: ['Engineering reports', 'Professional limits'],
      quiz: [
        { q: 'What must a number from a table in your report carry?', a: ['The name of the table or source', 'A different unit', 'A rounded value'], why: 'A reader must be able to find and check where the number came from.' },
        { q: 'Who approves the mains wiring of a real building?', a: ['A licensed electrician or engineer', 'The student who sized the system', 'The battery manufacturer'], why: 'Mains work and protection are legally restricted to licensed people for safety.' },
        { q: 'How do you treat code clauses in a report?', a: ['Name the code and let the licensed engineer apply it', 'Quote clause numbers from memory', 'Leave the code out entirely'], why: 'Clause numbers change between editions, so the current text must be applied by the person responsible.' },
      ],
      completion: ['You wrote a report with units, sources and limits', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'off-grid-design-study',
      title: 'Design study of an off-grid solar system for a small building',
      hours: 16,
      problem: 'A small rural clinic has no grid supply. You prepare a design study with load list, sizing, a simulation of the converter, a power-quality check and a report that a licensed engineer can review.',
      useCase: 'Electrical engineers in energy and development projects prepare such studies before a licensed installer builds anything.',
      skills: ['Energy sizing', 'Simulation', 'Power quality', 'Reporting'],
      tools: ['python', 'ltspice', 'kicad'],
      materials: 'A computer with Python and LTspice. Sun-hour data from a named public source and the nameplate data of typical devices.',
      steps: [
        ['List the loads', 'Make a table of devices with power, hours per day and daily energy, and compute the total.'],
        ['Size panels and battery', 'Use the worst month, a loss factor and an allowed depth of discharge; show the formulas.'],
        ['Check currents', 'Compute the current at the chosen system voltage and mark the points where cable and fuse choice needs a licensed engineer.'],
        ['Simulate the converter', 'Simulate a buck converter that supplies 12 V from the battery and check the ripple.'],
        ['Check power quality', 'Estimate harmonics from the inverter load as a list of amplitudes and compute THD.'],
        ['Write the report', 'Three pages with purpose, data, method, results, limits and the items for the licensed engineer.'],
      ],
      deliverables: ['The load table and the sizing calculation', 'The converter simulation files', 'The report of three pages'],
      expected: 'Someone who did not do the work can repeat the sizing from the report, and every limit and open question is listed.',
      rubric: [['Sizing is correct and uses the worst month', 30, 'Formulas, units and losses are shown and correct.'], ['Simulation matches a hand calculation', 25, 'Ripple and output voltage agree with the expected values.'], ['Power quality is estimated sensibly', 15, 'THD is computed from a stated list.'], ['The report states limits and licensed work', 30, 'Every assumption has a source and licensed tasks are named.']],
      mistakes: ['Sizing for an average month and failing in winter', 'Forgetting losses in the controller and cables', 'Presenting a paper design as ready to install'],
      extensions: ['Compare lead-acid and lithium batteries on cost per usable kWh'],
      documentation: 'Keep the files and the report together with a list of sources.',
      portfolio: 'Publish the report and the simulation, with the load table, as a study project; do not present it as an installation design.',
      interview: 'Explain why the worst month decides the design and which parts of the work a licensed engineer must check.',
    },
  ],
};
