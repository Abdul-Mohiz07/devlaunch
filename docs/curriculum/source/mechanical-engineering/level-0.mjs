export default {
  goal: 'You can say what a mechanical engineer decides, handle forces and units without mixing them up, and check a calculation with an estimate and a few lines of Python.',
  modules: [
    {
      key: 'engineer-decisions',
      title: 'Follow one part from the load to the drawing',
      why: 'Before you learn single subjects, you need to see how they work together on one real part.',
      hours: 4,
      after: [],
      objectives: ['Name the questions that decide the shape of a part', 'Turn a mass into a force and a force into a moment', 'Keep newtons, millimetres and megapascals consistent', 'Say which work needs a licensed engineer'],
      topics: ['The work of a mechanical engineer', 'Force and weight', 'Moment', 'Stress as force per area', 'Unit systems', 'Factor of safety'],
      terms: {
        'Force': 'A push or a pull, measured in newtons (N).',
        'Weight': 'The force with which the earth pulls a mass: mass times 9.81 metres per second squared.',
        'Moment': 'The turning effect of a force: force times the distance from the turning point, in N m.',
        'Stress': 'Force divided by the area that carries it, in N/mm2, which is the same as MPa.',
        'Yield strength': 'The stress at which a metal starts to stay bent instead of springing back.',
        'Factor of safety': 'How many times stronger the part is than the expected load requires.',
      },
      lesson: [
        ['A bicycle crank asks six questions', [
          'Look at the crank of a bicycle. It is a metal arm, about 170 mm long, between the pedal and the axle. Somebody had to decide its length, its thickness, its material and the way it is made. That person was a mechanical engineer.',
          'The same six questions return in every job. Which load acts? Which way does the load take through the part? Which size and material carry it? How is the part made? What does it cost? How do we prove that it works? In this path you learn to answer each one with numbers.',
        ]],
        ['Mass is not force', [
          'A rider with a mass of 80 kg stands on one pedal. Kilograms say how much matter there is. The crank feels a force, and force is measured in newtons. The earth pulls each kilogram with about 9.81 N, so the pedal carries 80 x 9.81 = 785 N.',
          'The force acts at the end of an arm of 0.170 m. Its turning effect at the axle is the moment: 785 N x 0.170 m = 133 N m. A longer crank makes a larger moment from the same foot, and the axle must be able to stand it.',
        ]],
        ['Choose one set of units and stay there', [
          'Physics books use metres. Workshops use millimetres. Both are fine, but a mixture is dangerous. Engineers who design parts usually work with newtons and millimetres. Stress then comes out in N/mm2, and 1 N/mm2 is exactly 1 MPa.',
          'So 133 N m becomes 133,000 N mm, because one metre has 1,000 mm. Pressure gauges often show bar: 1 bar is 0.1 MPa, or 100,000 Pa. Write the unit behind every number and every line. If the units on the left do not match the units on the right, the result is wrong, however carefully you typed it.',
        ]],
        ['From a force to a diameter', [
          'Now hang the same 785 N on a steel rod. Assume that we allow 100 N/mm2. The rod needs an area of 785 / 100 = 7.85 mm2. A circle with this area has a diameter of 3.2 mm.',
          'No engineer would stop here. A rod of 3.2 mm gets damaged easily, rust eats it, and a jerk doubles the load for a moment. A 6 mm rod is a standard size and can take a thread. Its area is 28.3 mm2 and its stress only 27.8 N/mm2. Common structural steel begins to yield at about 235 N/mm2, so the factor of safety is 235 / 27.8 = 8.5. The calculation gave the lower limit. Judgement chose the size.',
        ]],
        ['Know where your responsibility ends', [
          'Some engineers draw parts all day. Others test, plan production, or keep a power station running. All of them sign for something. If a lift, a pressure vessel, a crane or a vehicle fails, people die. For such things, law and insurance demand qualified and often licensed engineers.',
          'While you learn, you build small and harmless things, and you calculate the rest on paper. Never let a person or a heavy load depend on your first calculations.',
        ]],
      ],
      example: 'In a design office, a new colleague receives a cracked bracket and the sentence "make it stronger". The first useful answer is a question: how large is the load, and how often does it come?',
      resources: {
        'ocw-ll-mechanical': 'Browse this introduction to see which subjects belong to mechanical engineering and how they are connected.',
        'openstax-college-physics': 'Read the part on units and the part on forces if newton and kilogram still feel like the same thing.',
      },
      exercises: [
        ['Find the mass of three things at home, for example a full 1 litre bottle, a chair and yourself. Calculate the weight of each in newtons.', 'The litre of water gives about 9.8 N. Your own weight lies between about 400 N and 1,000 N for most adults.'],
        ['Measure the length of a spanner, a door handle and a water tap lever. Calculate the moment when you pull with 200 N at the end of each.', 'A 0.20 m spanner gives 40 N m. A handle of half that length gives 20 N m.', 'Convert the length to metres before you multiply.'],
        ['Convert 2.5 bar to N/mm2, 0.8 kN to N, and 45 N m to N mm.', '0.25 N/mm2, 800 N and 45,000 N mm.'],
        ['A steel rod must hold a mass of 120 kg with an allowed stress of 100 N/mm2. Find the smallest diameter, then choose a sensible one and give your reason.', 'The minimum is 3.9 mm. A choice of 6 mm or 8 mm with a reason such as thread, rust or jerks is good.', 'Area = pi / 4 x diameter squared.'],
      ],
      tools: [],
      otherTools: ['Ruler or tape measure', 'Kitchen or bathroom scale', 'Pocket calculator'],
      skills: ['Engineering units', 'Force and moment basics', 'Engineering judgement'],
      quiz: [
        { q: 'An electric motor with a mass of 45 kg hangs on a hook. Which force does the hook carry?', n: 441, tol: 9, unit: 'N', calc: '45 * 9.81', why: 'Weight = mass x 9.81 = 441 N. The answer 45 would be a mass, not a force.' },
        { q: 'A gauge on a compressor shows 6 bar. What is this pressure in N/mm2?', n: 0.6, tol: 0.001, unit: 'N/mm2', calc: '6 * 0.1', why: 'One bar is 0.1 MPa, and 1 MPa is 1 N/mm2, so 6 bar is 0.6 N/mm2.' },
        { q: 'A nut does not move. You take a spanner that is twice as long and pull with the same force. What changes at the nut?', a: ['The moment doubles', 'The force on the nut doubles, but the moment stays', 'Nothing, because you pull with the same force'], why: 'Moment is force times arm. The arm doubled, so the moment did too. This is also why a long pipe on a spanner breaks bolts.' },
        { q: 'The calculation says that a 3.2 mm rod is enough, yet the engineer orders 6 mm. What is the best reason?', a: ['Rust, jerks and a thread also need material', 'Formulas always give half of the real value', 'Thicker rods have a higher yield strength per square millimetre'], why: 'The formula covered only the steady pull. The yield strength belongs to the material and does not rise with the thickness.' },
        { q: 'A neighbour asks you to design a hanging platform that lifts workers to a roof. What do you do?', a: ['Refuse and point to approved equipment', 'Design it with a factor of safety of 3 and test it first with sandbags', 'Design it, but write that use is at their own risk'], why: 'Lifting people is regulated in most countries and needs approved equipment and a qualified engineer. A sandbag test does not replace that.' },
      ],
      projects: ['teardown'],
      completion: ['You solved the rod exercise with units in every line', 'You can explain the six questions using a part from your own home', 'You scored at least 70% in the assessment'],
      bridge: 'You can now calculate one part by hand, but real work repeats such calculations many times, so next you learn to estimate and to let Python do the repeating.',
      replaces: [],
    },
    {
      key: 'estimate-python',
      title: 'Estimate first, then let Python repeat the work',
      why: 'A wrong unit or a missing zero is found by an estimate within seconds, and by nothing else before the part is made.',
      hours: 9,
      after: ['engineer-decisions'],
      objectives: ['Estimate a power or a force within a factor of two', 'Write a Python function for an engineering formula', 'Give a result with a sensible number of digits and a range', 'Find a mistake through units, size and limits'],
      topics: ['Rough estimates', 'Python variables and functions', 'Loops', 'Work and power', 'Significant digits', 'Checking results'],
      terms: {
        'Energy': 'The ability to do work, measured in joules (J). Lifting 1 N by 1 m needs 1 J.',
        'Power': 'Energy per second, measured in watts (W).',
        'Variable': 'A name in a program that stands for a value.',
        'Function': 'A named piece of a program that takes values and gives back a result.',
        'Efficiency': 'The useful output divided by the input, always below 1 for a real machine.',
        'Significant digits': 'The digits of a number that carry real information about the measured thing.',
      },
      lesson: [
        ['Guess on paper before you type', [
          'You climb one floor, 3 m high, in 6 seconds. How much power is that? Take a mass of 70 kg and round 9.81 to 10. The energy is 70 x 10 x 3 = 2,100 J. Spread over 6 seconds, this is 350 W. No calculator was needed.',
          'Keep such numbers in your memory. A person climbs stairs with a few hundred watts, but can hold only about 100 W for hours. If your later result says 35 W or 35 kW, you know at once that something is wrong.',
        ]],
        ['Python as a calculator with names', [
          'Install Python, or open Google Colab in a browser. A program is a list of instructions that run from top to bottom. Each line below gives a name to a value. Everything after the sign # is a note for people, and here it holds the unit. Python does not know units. You must watch them.',
          'The program prints 2060 J and 343 W. The estimate said 350 W, so the program is believable.',
        ], { lang: 'python', code: `
mass = 70       # kg
height = 3.0    # m
time = 6.0      # s
g = 9.81        # m/s2
energy = mass * g * height
power = energy / time
print("energy", round(energy), "J")
print("power", round(power), "W")
` }],
        ['A function answers the same question many times', [
          'A house has a tank on the roof, 8 m above the well. The pump must lift 1,000 litres, which is 1,000 kg of water. The word def starts a function. It receives the time in minutes, turns it into seconds and returns the electrical power. Small pumps turn only about a third of the electricity into lifted water, so the efficiency is 0.35.',
          'The loop calls the function for three times. Filling the tank in 10 minutes needs 374 W, in 20 minutes 187 W and in 30 minutes 125 W. The slow pump is smaller and cheaper, and it uses the same energy.',
        ], { lang: 'python', code: `
def pump_power(litres, lift, minutes, efficiency=0.35):
    energy = litres * 9.81 * lift      # J, 1 litre of water = 1 kg
    seconds = minutes * 60
    return energy / seconds / efficiency

for minutes in [10, 20, 30]:
    print(minutes, "min:", round(pump_power(1000, 8, minutes)), "W")
` }],
        ['How many digits do you really know?', [
          'For 20 minutes the computer holds the value 186.857142... Do you know the power that well? The lift was measured as 8.0 m, give or take 0.2 m. The efficiency was a guess between 0.30 and 0.40.',
          'Calculate both extremes. The best case is 7.8 m with 0.40, which gives 159 W. The worst case is 8.2 m with 0.30, which gives 223 W. So an honest answer is "about 190 W, between 160 and 220 W". You would buy the next standard motor above the worst case, for example 250 W. Extra digits do not make a result better. They hide how little you know.',
        ]],
        ['Three checks before you believe a number', [
          'First check the units: joules divided by seconds must give watts. Then check the size against something that you know. Last, move one input to a limit and see whether the result follows. More lift must need more power, and zero lift must need none.',
          'Suppose you forget the line with the 60. The function then divides by 20 instead of 1,200 and returns 11,211 W. That is the power of a small motorcycle engine, for a pump that fills a roof tank. The size check catches the error although the program runs without any message.',
        ]],
      ],
      example: 'A supplier offers a 2.2 kW pump for a roof tank. The engineer estimates 200 W in her head and asks which flow and height the supplier had assumed.',
      resources: {
        'openstax-python': 'Work through the parts on expressions, functions and loops, and type every example yourself.',
        'matplotlib-docs': 'Follow the first tutorial and draw the pump power over the filling time.',
      },
      exercises: [
        ['Estimate without a calculator the power that lifts a 1,000 kg car by 2 m in 40 seconds. Then calculate it with your function style.', 'The estimate is 500 W. The program gives 490 W before losses.'],
        ['Extend the function so that it also returns the energy in kWh for one filling. Print it for 1,000 litres and 8 m.', 'About 0.062 kWh, and it does not depend on the time.', '1 kWh = 3,600,000 J.'],
        ['Measure how long your own tap needs to fill a bucket. Give the flow in litres per minute with a lowest and a highest value.', 'You measured at least three times, and the range contains all three results.'],
        ['Put one mistake into the pump function, for example litres divided by 1,000. Ask a friend to find it with the three checks only.', 'Your friend names the wrong size before reading the code.'],
      ],
      tools: ['python', 'google-colab', 'vscode'],
      skills: ['Estimation', 'Python basics', 'Plausibility checks', 'Uncertainty ranges'],
      quiz: [
        { q: 'A hoist lifts 300 kg by 4 m in 20 seconds. Which power does the load receive, without losses?', n: 589, tol: 12, unit: 'W', calc: '300 * 9.81 * 4 / 20', why: 'Energy = 300 x 9.81 x 4 = 11,772 J. Divided by 20 s this gives 589 W.' },
        { q: 'What does this program print?', lang: 'python', code: `
def moment(force, arm_mm):
    return force * arm_mm / 1000

print(moment(200, 250))
`, prints: true, a: ['50.0', '50000', '0.8'], why: 'The function turns millimetres into metres: 200 x 250 / 1000 = 50.0 N m. The division gives a number with a decimal point.' },
        { q: 'The motor takes 400 W from the grid and the pump gives the water 140 W. What is the efficiency of the whole set?', n: 0.35, tol: 0.005, unit: '', calc: '140 / 400', why: 'Useful output divided by input: 140 / 400 = 0.35. A value above 1 would mean that you swapped the two.' },
        { q: 'A ruler shows a length of 412 mm. A colleague writes the stress as 87.3916 N/mm2. What is wrong?', a: ['The input does not justify so many digits', 'Stress must be given in pascal, never in N/mm2', 'The stress should be rounded up to 100 N/mm2 for safety'], why: 'Three digits went in, so three digits at most are known. Rounding to a convenient number hides information instead.' },
        { q: 'Your program says that a table fan needs 48 kW. It runs without an error message. What do you do first?', a: ['Look for a wrong unit or a missing conversion', 'Trust it, because Python reports mistakes itself', 'Repeat the calculation on another computer'], why: 'A fan needs around 50 W, so the size check points to a factor of 1,000. Python only reports broken grammar, not wrong physics.' },
      ],
      projects: ['teardown'],
      completion: ['Your pump function gives 187 W for the case in the lesson', 'You gave one of your own results with a lower and an upper value', 'You scored at least 70% in the assessment'],
      bridge: 'You can calculate the effect of a known force, but in a real machine the forces at the supports are unknown, and statics finds them.',
      replaces: ['me-m2'],
    },
  ],
  projects: [
    {
      key: 'teardown', title: 'Take a broken machine apart and explain every part', hours: 7,
      problem: 'Someone designed the broken thing in your drawer, and every part in it answers a question. Take apart a mechanical device that nobody needs any more. Explain what each part does, which load it carries and how it was probably made.',
      useCase: 'Product designers study older and competing products in this way before they start a new design.',
      skills: ['Observation', 'Measuring', 'Sketching', 'Force and moment basics'], tools: ['python'], otherTools: ['Screwdrivers', 'Ruler or calliper', 'Phone camera', 'Kitchen scale'],
      materials: 'One purely mechanical device with at least 10 separate parts, for example a door lock, a hand whisk with gears, a bicycle hub or brake, a stapler or a water tap that is not connected. Repair shops often give broken ones away. Paper, a pencil and small bags for the screws.',
      requires: ['engineer-decisions', 'estimate-python'],
      steps: [
        ['Choose and ask', 'Pick a device without a battery, a mains plug, gas or strong springs. Make sure that it is yours, or ask the owner. Write one sentence that says what goes in, such as a turning hand, and what comes out.'],
        ['Take pictures while you open it', 'Take at least 10 photos, one before each step. Put the parts on paper in the order of removal and give each one a number.'],
        ['Make the parts table', 'Fill one row per part: number, name, quantity, main size in mm, mass in grams, material and your evidence for the material. A magnet sticks to most steels, plastic feels warm and light, and brass is yellow.'],
        ['Draw the way of the force', 'Sketch the device from the side. Mark with arrows how the force of the hand travels from part to part until it reaches the output or the frame.'],
        ['Calculate one step', 'Choose a lever or a pair of gears. Measure it, assume a hand force of 50 N, and calculate the moment or the output force. For gears, count the teeth and give the ratio.'],
        ['Guess the process', 'Look for traces: a thin line around a plastic part, parallel marks from cutting, a rough surface from casting. Name a likely process for five parts, and write "not sure" where you are not.'],
        ['Find the weak point', 'Decide why the device failed or would fail first. Suggest one change, and say what it would cost in material, size or work.'],
        ['Write the report', 'Put everything on 3 or 4 pages with photos. Assemble the device again if you can, and note which steps were hard.'],
      ],
      deliverables: ['A numbered photo of all parts', 'A parts table with at least 10 rows and evidence for each material', 'A sketch with the path of the force', 'One calculation with units', 'A report of 3 or 4 pages'],
      expected: 'A reader who never saw the inside can follow the force from the hand to the output. In a hand whisk, for example, a wheel with 60 teeth drives one with 12, so the beater turns five times for each turn of the handle.',
      rubric: [
        ['Parts table', 30, 'At least 10 parts with size, mass, material and a reason for the material'],
        ['Path of the force', 25, 'Every arrow starts and ends at a named part, and no part in between is missing'],
        ['Calculation', 20, 'One lever or gear step with measured values, units in every line and an estimate as a check'],
        ['Process and weak point', 15, 'Five processes with visible evidence, one change with its cost'],
        ['Report', 10, 'Understandable without the device, doubts are marked as doubts'],
      ],
      mistakes: ['Opening everything at once and forgetting the order: photograph before each step', 'Writing "metal" as a material: test with a magnet, colour and mass instead', 'Mixing grams and newtons in the calculation: convert the mass to a force first'],
      extensions: ['Compare the same part in a cheap and an expensive device and explain the difference', 'Write a Python table that adds up the masses and compares the sum with the weighed device'],
      documentation: 'Keep the photos, the table and the report in one folder. Name the files so that the order of disassembly is clear.',
      portfolio: 'Show the numbered photo next to the force sketch. Add two sentences about the weak point and your change.',
      interview: 'Explain one part that surprised you: what you first thought it did, and which observation changed your mind.',
      safety: 'Do not open anything with a mains cable, a battery, a gas spring, pressure or a strongly loaded spring. Microwave ovens, old televisions, flash units and power supplies can kill even when unplugged. Wear eye protection when a spring or clip may jump out.',
    },
  ],
};
