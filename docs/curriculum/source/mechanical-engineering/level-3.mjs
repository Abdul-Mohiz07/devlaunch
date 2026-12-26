export default {
  goal: 'You can turn calculated parts into an assembly that fits, can be made at a known cost, stays tight, runs on gears and bearings, and moves water with the right pump.',
  modules: [
    {
      key: 'tolerances',
      title: 'Choose fits and tolerances so that parts go together',
      why: 'No part is made exactly to size, and tolerances decide whether two parts from different suppliers still fit.',
      hours: 12,
      after: ['drawings', 'torsion-shafts'],
      objectives: ['Read a fit such as 20 H7/g6 and calculate its play', 'Select a fit from the task of the joint', 'Add a chain of tolerances in the worst case and statistically', 'Use a position tolerance for bolt holes'],
      topics: ['ISO fits', 'Clearance and interference', 'Tolerance chains', 'Monte Carlo simulation', 'Geometric tolerances', 'Measuring temperature'],
      terms: {
        'Fit': 'The relation between a hole and the shaft that goes into it.',
        'Clearance': 'Free space between hole and shaft, also called play.',
        'Interference': 'The amount by which a shaft is larger than its hole before they are pressed together.',
        'Tolerance grade': 'The number in H7 or g6. A smaller number means a tighter and dearer tolerance.',
        'Tolerance chain': 'The sizes that together decide one gap or one position.',
        'Geometric tolerance': 'A limit for form, direction or position, such as flatness or squareness.',
      },
      lesson: [
        ['What 20 H7/g6 says', [
          'A shaft must slide in a hole of 20 mm. If both are exactly 20 mm, it jams. The drawing says 20 H7/g6. The capital letter belongs to the hole. H means that the hole is never smaller than 20 mm, and grade 7 allows it to be up to 0.021 mm larger. The small letter belongs to the shaft. A g6 shaft lies between 7 and 20 micrometres below 20 mm.',
          'So the smallest play is 0 + 7 = 7 micrometres and the largest is 21 + 20 = 41. You find the values for each size in the tables of ISO 286.',
        ]],
        ['Pick the fit from the task', [
          'Ask what the joint must do. A part that slides needs clearance, such as H7/g6. A gear with a key is often seated with H7/k6: sometimes a little loose, sometimes a little tight, and it goes on with light blows.',
          'A bush that must never move gets H7/p6. The p6 shaft is 22 to 35 micrometres above 20 mm, so it is always larger than the hole and must be pressed in. Keep the hole at H and vary the shaft. Holes are made with reamers of fixed size, while a shaft can be turned to any diameter.',
        ]],
        ['Tolerances add up in an assembly', [
          'Two rings of 25 and 30 mm and a spacer of 4.6 mm sit in a housing 60 mm wide. The nominal gap is 0.4 mm. The housing may vary by 0.10 mm, each inner part by 0.05 mm. In the worst case the gap varies by 0.25 mm, so it lies between 0.15 and 0.65 mm.',
          'All four errors rarely point the same way. The program builds 200,000 assemblies with random sizes. Practically all gaps, 99.7%, lie between 0.27 and 0.53 mm. The square root of the summed squares, 0.13 mm, gives the same range without a simulation. Use the worst case for few parts or for safety. Use statistics for large series, and only if the workshop really hits the middle.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(3)
n = 200_000
def made(size, tol):                    # tolerance = 3 standard deviations
    return rng.normal(size, tol / 3, n)

gap = made(60, .10) - made(25, .05) - made(30, .05) - made(4.6, .05)
low, high = np.percentile(gap, [0.135, 99.865])
print(f"99.7% of the gaps: {low:.2f} to {high:.2f} mm")
print("root of squares: +-", round((.10**2 + 3 * .05**2)**0.5, 2))
print("gaps outside 0.2 to 0.6 mm:", int(((gap < .2) | (gap > .6)).sum()))
` }],
        ['Form and position need their own signs', [
          'A plate can have the right thickness everywhere and still be bent like a chip. Sizes do not control form. For this, drawings use frames with a symbol, a value and one or more datum letters. Common ones are flatness, squareness, position and runout, which limits how much a turning surface wobbles.',
          'Two plates are joined by M8 bolts through 9 mm holes in both. The play is 9 - 8 = 1 mm. So the axis of each hole may lie anywhere in a circle of 1 mm diameter around its true place, and the bolts always go in.',
        ]],
        ['Every micrometre has a price', [
          'Sawing leaves errors of some tenths of a millimetre. Turning reaches grade 7 to 9 with care, and grinding reaches 5 to 7. Each step finer adds a machine, a check and scrap. Give tight tolerances only to surfaces that slide, seal, centre or carry a bearing.',
          'Measure at 20 degrees, which is the agreed temperature. An aluminium shaft of 100 mm that comes warm from the machine at 35 degrees is 0.035 mm too long. If you correct the machine now, the cold part will be too short.',
        ]],
      ],
      example: 'Two workshops deliver housings and bearings. Every single part is within its limits, yet one assembly in thirty jams. The tolerance chain shows that nobody had ever added up the four sizes.',
      resources: {
        'ocw-manufacturing': 'Look for the material on process variation and tolerances, and compare processes by the accuracy they reach.',
        'ocw-machine-design': 'Use the notes to see how fits are chosen around bearings and shafts.',
      },
      exercises: [
        ['Calculate the smallest and largest play for 20 H7/h6. The h6 shaft lies between 0 and 13 micrometres below 20 mm.', '0 and 34 micrometres.'],
        ['For 20 H7/k6 the shaft is 2 to 15 micrometres above 20 mm. Find the largest play and the largest interference.', '19 micrometres of play and 15 of interference, so it can be either.'],
        ['Change the simulation: the workshop makes the housing 0.05 mm too small on average. How many gaps are now below 0.2 mm?', 'About 0.03% of them, some dozens in 200,000. The square-root rule did not warn you.', 'Change 60 to 59.95 in the first call.'],
        ['Measure the thickness of ten equal coins or washers. Calculate the average and the standard deviation, and predict the height of a stack of all ten.', 'You compared the prediction with the measured stack and explained the difference, for example by dirt or bent edges.'],
      ],
      tools: ['python', 'freecad'],
      otherTools: ['Calliper'],
      skills: ['ISO fits', 'Tolerance analysis', 'Geometric tolerancing'],
      quiz: [
        { q: 'A hole is 30 mm with limits 0 and +0.021 mm. The shaft has limits -0.020 and -0.041 mm. What is the largest play?', n: 0.062, tol: 0.0005, unit: 'mm', calc: '0.021 + 0.041', why: 'Largest hole minus smallest shaft: 0.021 - (-0.041) = 0.062 mm.' },
        { q: 'Five parts in a row each have a tolerance of 0.06 mm. How large is the statistical tolerance of the sum, with the square-root rule?', n: 0.134, tol: 0.002, unit: 'mm', calc: 'sqrt(5 * 0.06**2)', why: 'Root of 5 x 0.06 squared = 0.134 mm. The worst case would be 0.30 mm.' },
        { q: 'A guide bush must sit in a housing for ever, without screws. Which fit do you choose?', a: ['H7/p6, which is always tight', 'H7/g6, because a guide needs play', 'H7/h6, so that the bush can still be exchanged by hand'], why: 'The bush needs interference in the housing. The play for the sliding shaft belongs to the inside of the bush.' },
        { q: 'Four holes are 0.3 mm off their places, yet all bolts go in. Was the position tolerance wrong?', a: ['No, the clearance of the holes covers it', 'Yes, each error must stay below 0.1 mm', 'Yes, because the bolts are now bent'], why: 'The allowed error follows from the clearance between hole and bolt. An 0.3 mm shift lies within a zone of 1 mm diameter.' },
        { q: 'When may you not use the statistical method?', a: ['When only three expensive machines are built', 'When more than four parts form the chain', 'When all parts have the same tolerance'], why: 'Statistics speaks about many assemblies. With three machines a single bad case hurts, so calculate the worst case.' },
      ],
      projects: ['drill-vice'],
      completion: ['You can calculate the play of a fit from a table', 'You used both methods on one chain of your own', 'You scored at least 70% in the assessment'],
      bridge: 'You know how exact a part must be, and the next question is which process reaches this at an acceptable price.',
      replaces: [],
    },
    {
      key: 'manufacturing-cost',
      title: 'Choose a process and calculate what the part costs',
      why: 'Shape and number of pieces decide the process, and the process decides most of the cost before anybody buys a machine.',
      hours: 12,
      after: ['tolerances'],
      objectives: ['Match a process to shape, material and quantity', 'Calculate cutting speed and machining time', 'Compare processes with fixed and variable cost', 'Change a design so that it is easier to make'],
      topics: ['Machining', 'Sheet metal', 'Casting and moulding', '3D printing', 'Break-even quantity', 'Design for manufacture', 'Process capability'],
      terms: {
        'Cutting speed': 'The speed at which the cutting edge moves through the material, in metres per minute.',
        'Feed': 'The distance the tool advances for each turn or each tooth.',
        'Fixed cost': 'Cost that you pay once for a series, such as a mould or the set-up of a machine.',
        'Variable cost': 'Cost that each further piece adds, such as material and machine time.',
        'Break-even quantity': 'The number of pieces at which two processes cost the same.',
        'Process capability': 'A number that compares the spread of a process with the tolerance.',
      },
      lesson: [
        ['Let shape and number decide', [
          'A bracket can be milled from a block, bent from sheet, cast in sand, forged, moulded in plastic or printed. Milling needs no special tool, but it turns costly metal into chips. Sheet metal is quick if the wall has the same thickness everywhere. Casting makes complex bodies such as pump housings. Moulding makes a plastic part in seconds, after you paid for a steel mould.',
          'Three questions narrow the choice. Which material do load and heat allow? Is the shape flat, round, hollow or solid? Do you need one, a hundred or a hundred thousand pieces?',
        ]],
        ['Where machine time comes from', [
          'A steel shaft of 40 mm is turned over a length of 100 mm. A coated carbide tool may cut at about 120 m per minute. The turning speed is cutting speed / (pi x diameter) = 120,000 / (pi x 40) = 955 turns per minute.',
          'With a feed of 0.2 mm per turn the tool moves 191 mm per minute. One pass takes 100 / 191 = 0.52 minutes. That is short. Often the part spends more time being clamped, measured and turned around. So a design that needs only one clamping saves more than a faster tool.',
        ]],
        ['Fixed cost against cost per piece', [
          'The cost of one piece is the fixed cost divided by the number of pieces, plus the variable cost. The program compares three ways to make one bracket, with invented prices. For one piece, milling wins. For 100 pieces bent sheet metal is clearly best. From 1,000 pieces on, the mould has paid for itself.',
          'Milling and sheet metal cost the same at (250 - 60) / (22 - 9) = 15 pieces. Always calculate this break-even quantity. Then ask how sure the sales forecast is, because a mould for a product that nobody buys is expensive scrap.',
        ], { lang: 'python', code: `
processes = {            # fixed cost, cost per piece (money units)
    "milled":  (60, 22.0),
    "sheet":   (250, 9.0),
    "moulded": (6000, 2.5),
}
for n in [1, 10, 100, 1000, 10_000]:
    cost = {p: f / n + v for p, (f, v) in processes.items()}
    best = min(cost, key=cost.get)
    print(f"{n:6}", " ".join(f"{p} {c:7.2f}" for p, c in cost.items()), "->", best)
` }],
        ['Draw what the tool can do', [
          'Each process has habits. A milling cutter is round, so an inner corner of a pocket gets a radius, and a sharp one is impossible. Moulded parts need walls of even thickness, or they sink and warp, and slightly sloped sides so that they leave the mould. Holes in sheet metal must stay away from the bend, about twice the thickness plus the bend radius.',
          'Bent sheet also stretches. An angle has outer legs of 50 and 30 mm, a thickness of 2 mm and an inner radius of 2 mm. The bend itself uses pi / 2 x (2 + 0.42 x 2) = 4.46 mm, where 0.42 is a typical value from bending tables. The flat length is (50 - 4) + (30 - 4) + 4.46 = 76.5 mm, and not 80.',
        ]],
        ['Does the process hold the tolerance?', [
          'A lathe makes pins with a tolerance of plus or minus 0.05 mm. Measured pins spread with a standard deviation of 0.012 mm. The capability is tolerance width / (6 x deviation) = 0.10 / 0.072 = 1.39. Many customers ask for at least 1.33.',
          'But the average lies 0.01 mm too high. The distance to the nearer limit is only 0.04 mm, and 0.04 / (3 x 0.012) = 1.11. So the spread is fine and the setting is wrong. Correct the machine, and do not sort parts by hand afterwards.',
        ]],
      ],
      example: 'A start-up shows a printed housing with sharp inner pockets and walls of 1 to 8 mm. The moulding company sends it back with twenty red marks, although the printed one works perfectly.',
      resources: {
        'ocw-manufacturing': 'Work through the material on machining, forming and moulding, and note the design rules for each process.',
        'ocw-ll-mechanical': 'Use the basic units on making and assembling to see typical workshop steps.',
      },
      exercises: [
        ['Find the turning speed for an aluminium bar of 25 mm at 200 m per minute, and the time for a pass of 60 mm with a feed of 0.15 mm.', '2,546 turns per minute and 0.16 minutes.'],
        ['Calculate the quantity at which moulding beats sheet metal in the program.', '885 pieces, because 5,750 / 6.5 = 884.6.'],
        ['Take five objects from your kitchen and name the process of each. Point to a visible trace of it.', 'Each guess has evidence, such as a parting line, a gate mark, a bend radius or cutting marks.'],
        ['Redesign your wall bracket so that it is cut and bent from one piece of 2 mm sheet. Calculate the flat length.', 'Each bend has a radius, and the flat length is shorter than the sum of the outer sizes.'],
      ],
      tools: ['python', 'freecad'],
      skills: ['Process selection', 'Cost calculation', 'Design for manufacture', 'Process capability'],
      quiz: [
        { q: 'Process A costs 400 once and 6 per piece. Process B costs 40 once and 15 per piece. At how many pieces do they cost the same?', n: 40, tol: 0.5, unit: 'pieces', calc: '(400 - 40) / (15 - 6)', why: 'Difference of the fixed cost divided by the difference per piece: 360 / 9 = 40.' },
        { q: 'A drill of 10 mm works at 25 m per minute. How fast must it turn?', n: 796, tol: 8, unit: 'rpm', calc: '25000 / (pi * 10)', why: 'Speed in mm per minute divided by the circumference: 25,000 / 31.4 = 796 turns per minute.' },
        { q: 'A drawing shows a milled pocket, 30 mm deep, with inner corners of radius 0.5 mm. What do you suggest?', a: ['A larger corner radius, for example 6 mm', 'A harder tool with a diameter of 1 mm for the whole pocket', 'A sharp corner, because it needs no special tool'], why: 'A cutter of 1 mm diameter cannot reach 30 mm deep without breaking. A radius of 6 mm lets a stiff tool pass.' },
        { q: 'The spread of a process is small, but all parts are near the upper limit. What do you do?', a: ['Shift the setting of the machine towards the middle', 'Buy a more accurate machine', 'Widen the tolerance on the drawing until all parts pass'], why: 'A small spread shows that the machine is good enough. Only its setting is off, so one correction solves the problem.' },
        { q: 'You need 20 pieces of a complex plastic housing next week. Which process fits?', a: ['3D printing', 'Injection moulding with a steel mould', 'Forging'], why: 'For 20 pieces a steel mould is too slow and too costly. Forging is a process for metal.' },
      ],
      projects: ['drill-vice'],
      completion: ['You calculated a break-even quantity with your own numbers', 'You changed one of your designs because of its process', 'You scored at least 70% in the assessment'],
      bridge: 'Single parts can be made now, and the next task is to join them so that they stay together.',
      replaces: [],
    },
    {
      key: 'bolts-welds',
      title: 'Join parts with bolts and welds that hold',
      why: 'Machines rarely fail in the middle of a plate, but often at a joint that was too loose, too tight or badly welded.',
      hours: 12,
      after: ['torsion-shafts', 'drawings'],
      objectives: ['Read a bolt grade and find its preload', 'Calculate a tightening torque and know its uncertainty', 'Show how an outside load divides between bolt and parts', 'Estimate the stress in a fillet weld'],
      topics: ['Bolt grades', 'Preload', 'Tightening torque', 'Joint opening', 'Friction joints', 'Fillet welds'],
      terms: {
        'Preload': 'The tension that tightening puts into a bolt before any outside load arrives.',
        'Stress area': 'The area of a threaded bolt that counts for strength, between core and outer diameter.',
        'Proof stress': 'The stress that a bolt must stand in a test without staying longer.',
        'Clamp force': 'The force with which the joined parts are pressed together.',
        'Fillet weld': 'A weld with a triangular section in the corner between two parts.',
        'Throat': 'The smallest thickness of a fillet weld, used for the calculation.',
      },
      lesson: [
        ['A bolt is a very stiff spring', [
          'When you tighten a nut, the bolt gets a little longer and the plates are squeezed together. This tension is the preload, and it does the real work. A good joint carries sideways loads by friction between the plates, and the bolt itself hardly notices them.',
          'The number on the head tells you the strength. Grade 8.8 has a tensile strength of 800 MPa, and yields at 0.8 of it, which is 640 MPa. An M10 bolt has a stress area of 58 mm2. Its proof stress is 580 MPa. A common target is 75% of this, so the preload is 0.75 x 580 x 58 = 25,200 N. A single M10 bolt clamps with the weight of about 2.5 tonnes.',
        ]],
        ['Torque is only a messenger', [
          'You cannot see the preload, so you set a torque: about 0.2 x diameter x preload for dry steel. This gives 0.2 x 0.010 m x 25,200 N = 50 N m. Around 90% of your work is lost in friction under the head and in the thread.',
          'So a small change of friction has a large effect. With oil the factor falls to about 0.15, and the same 50 N m give 33,600 N. That is right at the proof stress. Expect the preload to be off by a quarter in either direction, even with a good torque wrench.',
        ]],
        ['Why the preload protects the bolt', [
          'Now an outside force pulls the joint apart. The bolt and the plates are both springs. The plates are far stiffer, so most of the outside force only relaxes them. Suppose the bolt takes 20% of it. The program shows what this means.',
          'With 16 kN outside, the bolt force rises by just 3.2 kN. At about 31.5 kN the plates separate, and from then on the bolt carries everything. A loose bolt lives in this state all the time. It feels the full load on every cycle, and it breaks from fatigue.',
        ], { lang: 'python', code: `
preload = 25.2                 # kN, M10 grade 8.8
share = 0.2                    # part of the outside load that the bolt feels
for outside in [0, 8, 16, 24, 32, 40]:
    bolt = preload + share * outside
    clamp = preload - (1 - share) * outside
    if clamp <= 0:
        bolt, clamp = outside, 0
    print(f"outside {outside:2} kN: bolt {bolt:5.1f} kN, clamp {clamp:5.1f} kN")
` }],
        ['A bracket pulls its upper bolts', [
          'A bracket on a wall carries 3,000 N at 250 mm from the wall. It has two bolts at the top and two at the bottom, and the upper ones sit 200 mm above the lower edge, where the bracket presses. The moment of 750 N m is held by the upper pair: 750 / 0.2 = 3,750 N, or 1,875 N each.',
          'All four bolts together must also stop the bracket from sliding down. With 25,200 N of preload each and a friction coefficient of 0.15, the joint can hold 0.15 x 4 x 25,200 = 15,100 N. That is five times the load. In a brick wall, however, the plug fails first.',
        ]],
        ['Welds need honest assumptions', [
          'Two fillet welds, each 60 mm long with a throat of 3.5 mm, hold a plate that is pulled with 25 kN. The area is 2 x 60 x 3.5 = 420 mm2, and the stress is 25,000 / 420 = 60 MPa.',
          'But the start and the end of a weld are often poor. The metal beside it was heated and cooled fast, and the sharp edge of the bead starts fatigue cracks. So codes allow much less than in the plate. Place welds away from the highest stress. Let a trained welder make them, and have load-carrying structures checked by a qualified engineer.',
        ]],
      ],
      example: 'The wheel bolts of a truck break after a tyre change. They were not too weak. Paint between the wheel and the hub wore away, the preload was lost, and the bolts then carried every bump alone.',
      resources: {
        'ocw-machine-design': 'Look for the notes on bolted joints and compare the picture of the two springs with this lesson.',
        'osha-library': 'Look for the material on welding hazards before you ever stand next to a welding place.',
      },
      exercises: [
        ['An M8 bolt has a stress area of 36.6 mm2. Calculate preload and torque for grade 8.8 with the same rule.', '15.9 kN and 25 N m.'],
        ['Change the share in the program to 0.5, as with a soft gasket. When does the joint open, and what does the bolt carry then?', 'At 50.4 kN. The bolt force has doubled to 50.4 kN, so soft joints work the bolt much harder.'],
        ['Find ten bolts on machines or vehicles around you and note the marks on their heads. Explain the numbers.', 'For each grade you give tensile strength and yield strength. Stainless bolts carry other marks, such as A2-70.'],
        ['A weld with a throat of 4 mm must carry 40 kN at 80 MPa. How much length do you need in total?', '125 mm of good weld, plus some extra for the ends.'],
      ],
      tools: ['python'],
      otherTools: ['Torque wrench'],
      skills: ['Bolted joints', 'Weld sizing', 'Joint diagrams'],
      quiz: [
        { q: 'What is the yield strength of a bolt of grade 10.9?', n: 900, tol: 1, unit: 'MPa', calc: '1000 * 0.9', why: 'The first number times 100 is the tensile strength, 1,000 MPa. The second says that it yields at 0.9 of this.' },
        { q: 'An M12 bolt needs a preload of 36 kN. The friction factor is 0.2. Which torque do you set?', n: 86.4, tol: 1, unit: 'N m', calc: '0.2 * 0.012 * 36000', why: 'Torque = factor x diameter x preload = 0.2 x 0.012 m x 36,000 N = 86.4 N m.' },
        { q: 'A dry torque value is used on an oiled bolt. What is the danger?', a: ['The bolt is stretched too far', 'The preload is too low, because oil lets the nut slip back', 'Nothing changes, since torque is torque'], why: 'Oil lowers the friction. More of the torque goes into tension, so the bolt can pass its proof stress.' },
        { q: 'A bolted joint opens and closes with every cycle of the machine. What do you do first?', a: ['Raise the preload', 'Add a soft gasket below the head', 'Leave the bolts a bit loose, so that they can move'], why: 'A joint that stays closed protects its bolts. A soft layer or loose bolts would let the full load change reach the bolt.' },
        { q: 'Why does a weld calculation use the throat and not the visible leg of the bead?', a: ['It is the smallest area that the force must pass', 'It is easier to measure from outside', 'The leg contains only filler metal, which carries no load'], why: 'A part fails at its smallest section. In a triangular bead this is the height of the triangle, about 0.7 of the leg.' },
      ],
      projects: ['drill-vice'],
      completion: ['You can explain with two springs why preload helps', 'You gave a torque together with its friction factor', 'You scored at least 70% in the assessment'],
      bridge: 'Fixed joints are solved, so now you connect parts that turn against each other.',
      replaces: [],
    },
    {
      key: 'gears-bearings',
      title: 'Change speed with gears and carry shafts on bearings',
      why: 'Motors turn fast with little torque, machines need the opposite, and gears and bearings stand in between.',
      hours: 13,
      after: ['bolts-welds', 'tolerances'],
      objectives: ['Calculate ratio, size and forces of a gear pair', 'Check a tooth roughly for bending', 'Calculate the life of a ball bearing', 'Arrange two bearings so that the shaft can grow'],
      topics: ['Gear ratio', 'Module', 'Tooth forces', 'Tooth bending', 'Bearing life', 'Bearing arrangement', 'Lubrication'],
      terms: {
        'Gear ratio': 'Teeth of the driven gear divided by teeth of the driving gear.',
        'Module': 'The size of gear teeth in mm: pitch diameter divided by the number of teeth.',
        'Pitch diameter': 'The diameter at which two gears roll on each other in the calculation.',
        'Pinion': 'The smaller gear of a pair.',
        'Dynamic load rating': 'The load at which a type of bearing reaches a life of one million turns.',
        'Pitting': 'Small craters on a surface after many contacts under high pressure.',
      },
      lesson: [
        ['Trade speed for torque', [
          'A motor gives 3 kW at 1,450 turns per minute, which is a torque of 19.8 N m. A conveyor needs about 480 turns per minute. A pinion with 20 teeth drives a gear with 60, so the ratio is 3. The output turns at 1,450 / 3 = 483 turns per minute.',
          'Power stays nearly the same, so the torque becomes about three times as large. With a loss of 3% it is 19.8 x 3 x 0.97 = 57.5 N m. A gear cannot create power.',
        ]],
        ['Size and forces of the teeth', [
          'Gears fit together only if they have the same module, the size of the teeth. We choose 2.5 mm. The pitch diameter is module x teeth: 50 mm and 150 mm. The distance between the shafts is half the sum, 100 mm. A standard pinion with fewer than 17 teeth would be weakened at its root, so 20 is a safe start.',
          'The force along the pitch circle is torque / radius = 19.8 / 0.025 = 790 N. The flank of a tooth is inclined by 20 degrees, so the gears also push apart with 790 x tan 20 = 288 N. Together this is 841 N, and it bends both shafts.',
        ]],
        ['Is one tooth strong enough?', [
          'See one tooth as a short cantilever. The Lewis formula divides the force by width x module x a form factor. For 20 teeth this factor is 0.322. With a width of 25 mm the stress is 790 / (25 x 2.5 x 0.322) = 39 MPa.',
          'Real teeth hit each other because they are not perfect, and faster gears hit harder. At a pitch speed of 3.8 m/s an old rule for cut gears adds the factor (6.1 + 3.8) / 6.1 = 1.6. This gives about 64 MPa, which is fine for steel. Yet most gears do not die by broken teeth. Their flanks get pits. For a real gearbox use ISO 6336 or a similar standard, which checks both.',
        ]],
        ['Bearings are used up by turns', [
          'The balls roll over the same track millions of times until it cracks. The life in million turns is (load rating / load) cubed. The common bearing 6205 has a rating near 14 kN. 90% of the bearings live longer than this result.',
          'The program converts the life to hours at 1,450 turns per minute. With 1.5 kN the bearing lasts about 9,300 hours, a little more than one year without a stop. Half the load gives eight times the life. That is why a belt that is too tight kills a motor bearing so quickly.',
        ], { lang: 'python', code: `
rating, speed = 14.0, 1450          # kN, turns per minute
for load in [0.75, 1.5, 3.0, 6.0]:
    million_turns = (rating / load)**3
    hours = million_turns * 1e6 / (60 * speed)
    print(f"{load:5.2f} kN: {million_turns:7.0f} million turns, {hours:7.0f} h")
` }],
        ['Fix one side, free the other', [
          'A shaft gets warm and grows. If both bearings hold it firmly along its axis, they press against each other and overheat. So one bearing is fixed on the shaft and in the housing. The other may slide in the housing. The ring that turns relative to the load gets the tight fit, which in most machines is the inner ring on the shaft.',
          'Dirt and wrong grease end more bearings than calculation errors do. Never press a bearing on through its balls. Push only the ring that has the tight fit. A bearing that rumbles or runs hot needs help before it blocks the shaft.',
        ]],
      ],
      example: 'A mill changes the same bearing every three months. The engineer measures the belt tension, finds it four times too high, corrects it, and the bearing stops being a topic.',
      resources: {
        'ocw-machine-design': 'Study the notes on gears and on rolling bearings. Repeat one of their examples with your own numbers.',
        'openstax-physics': 'Go back to the part on rotation if torque and angular speed still feel unsafe.',
      },
      exercises: [
        ['Design a pair with a ratio of 4, module 2 and a pinion of 18 teeth. Give teeth, diameters and the distance of the shafts.', '72 teeth, 36 and 144 mm, and a distance of 90 mm.'],
        ['The 6205 shall reach 30,000 hours at 1,450 turns per minute. Which load is allowed?', 'About 1.02 kN.', 'Load = rating divided by the cube root of the life in million turns.'],
        ['Count the teeth of a bicycle for the lowest and the highest gear. Calculate both ratios and the speed at 70 pedal turns per minute.', 'You used the wheel circumference, and the results lie roughly between 6 and 35 km/h.'],
        ['Draw the shaft of an electric fan or motor as a sketch, and mark which bearing is fixed and which one can slide.', 'There is exactly one fixed bearing, and you can say how each ring is held.'],
      ],
      tools: ['python', 'freecad'],
      skills: ['Gear design', 'Bearing life', 'Shaft arrangement'],
      quiz: [
        { q: 'Two gears with module 3 have 24 and 60 teeth. How far apart are their shafts?', n: 126, tol: 0.5, unit: 'mm', calc: '3 * (24 + 60) / 2', why: 'Half the sum of the pitch diameters: (72 + 180) / 2 = 126 mm.' },
        { q: 'A ball bearing has a rating of 25 kN and a load of 5 kN. How many million turns does it reach?', n: 125, tol: 0.5, unit: 'million', calc: '(25 / 5)**3', why: 'The ratio 5 to the third power is 125. The load counts three times.' },
        { q: 'The load of a ball bearing rises by 26%. What happens to its calculated life?', a: ['It falls to about half', 'It falls by 26%', 'It stays, as long as the load is below the rating'], why: '1.26 cubed is 2.0, so the life is divided by two. The rating is no safe limit but the load for one million turns.' },
        { q: 'Both bearings of a long shaft are fixed along the axis. The machine runs hot after an hour. Why?', a: ['The shaft grows and presses the bearings against each other', 'The grease gets thicker when it is warm and brakes the balls', 'Fixed bearings turn faster than sliding ones'], why: 'The warm shaft has no room. The extra axial force adds friction, which adds heat, until something fails.' },
        { q: 'A pinion with module 2 shall drive a gear with module 2.5. What do you tell the designer?', a: ['They cannot mesh, because the teeth differ in size', 'It works if the pinion has fewer teeth', 'It works, but the ratio becomes 1.25'], why: 'Meshing gears need the same module. The ratio depends on the number of teeth only.' },
      ],
      projects: ['drill-vice'],
      completion: ['You calculated a gear pair from power to tooth stress', 'You can explain why half the load means eight times the life', 'You scored at least 70% in the assessment'],
      bridge: 'You can move torque through a machine, and with a pump you use this torque to move a fluid.',
      replaces: [],
    },
    {
      key: 'pumps-pipes',
      title: 'Match a pump to its pipes',
      why: 'A pump does not deliver what its box promises, but what pump and pipe agree on.',
      hours: 11,
      after: ['fluid-mechanics', 'gears-bearings'],
      objectives: ['Draw the system curve of a pipe', 'Find the working point of a pump with code', 'Check the suction side against cavitation', 'Save energy with pipe size and speed'],
      topics: ['Head', 'System curve', 'Minor losses', 'Working point', 'Cavitation and NPSH', 'Affinity laws', 'Water hammer'],
      terms: {
        'Head': 'Pressure expressed as the height of a water column, in metres.',
        'System curve': 'The head that a pipe system asks for at each flow rate.',
        'Pump curve': 'The head that a pump can give at each flow rate.',
        'Working point': 'The crossing of both curves, where the pump really runs.',
        'Cavitation': 'Vapour bubbles that form at low pressure and collapse so hard that they damage the metal.',
        'NPSH': 'Net positive suction head: the head above boiling pressure at the pump inlet.',
      },
      lesson: [
        ['Speak in metres of water', [
          'Pump makers use head instead of pressure. A head of 10 m means that the pump can hold up a water column of 10 m, about 1 bar. A water tank on the roof stands 9 m above the source. So even without any flow, the pump must give 9 m. This is the static head.',
          'As soon as water flows, friction asks for more. Straight pipes lose head along their length. Bends, valves and filters add their own loss, written as a coefficient times speed squared / (2 x 9.81). At 0.85 m/s and a sum of 8 for all fittings, this is 8 x 0.85 squared / 19.62 = 0.29 m.',
        ]],
        ['Two curves meet', [
          'A pump gives much head at small flow and little head at large flow. The pipe behaves in the opposite way. Where the two curves cross, the system runs.',
          'Our pump gives 24 m minus 0.008 x flow squared, with the flow in litres per minute. The pipe is 30 m long. The program finds the crossing for three pipe sizes. With 20 mm the pump fills 1,000 litres in 31 minutes, with 32 mm in 24. Going further to 40 mm would hardly help, because the static head now dominates.',
        ], { lang: 'python', code: `
from math import pi, log10
from scipy.optimize import brentq
def system(lpm, d, static=9, length=30, fittings=8):
    v = lpm / 60_000 / (pi / 4 * d**2)
    re = v * d / 1.0e-6
    f = 0.25 / log10(1.5e-6 / (3.7 * d) + 5.74 / re**0.9)**2
    return static + (f * length / d + fittings) * v**2 / 19.62

def pump(lpm):
    return 24 - 0.008 * lpm**2

for mm in [20, 25, 32]:
    q = brentq(lambda x: pump(x) - system(x, mm / 1000), 1, 50)
    print(f"{mm} mm: {q:.1f} l/min at {pump(q):.1f} m, {1000 / q:.0f} min per 1000 l")
` }],
        ['You cannot suck water from any depth', [
          'A pump does not pull water. It lowers the pressure at its inlet, and the air outside pushes the water up. The air can lift 10.3 m at the very most at sea level. Before that, the water starts to boil at the low pressure. The bubbles collapse inside the pump with a sound like gravel, and they eat holes into the wheel. This is cavitation.',
          'At sea level with water of 30 degrees you have 9.9 m available. Subtract the suction height, say 4 m, and the losses in the suction pipe, say 1 m. The rest is 4.9 m. If the pump asks for 3 m, all is well. From a well of 12 m no surface pump of this kind can lift water. There you use a submersible pump, which pushes from below.',
        ]],
        ['Slow down and save', [
          'For the same pump at another speed, the flow follows the speed, the head follows its square, and the power its cube. At 80% speed the power falls to 0.8 cubed = 51%. In a cooling circuit without static head this saving is real.',
          'With much static head you save less, because the pump must still reach the height. Below a certain speed no water arrives at all. Closing a valve also reduces the flow, but it burns the energy as friction.',
        ]],
        ['Stop gently', [
          'Water in a long pipe is a moving mass. If a valve closes suddenly, a pressure wave runs through the pipe. Its height is density x wave speed x change of water speed. In a steel pipe the wave runs at about 1,200 m/s. From 1.5 m/s to zero this gives 1,000 x 1,200 x 1.5 = 1.8 million Pa, or 18 bar on top of the normal pressure.',
          'You hear this water hammer as a bang in old houses. Close large valves slowly and avoid high speeds. Values of 1 to 2 m/s are common in water pipes for this reason, and for energy.',
        ]],
      ],
      example: 'A farmer buys a stronger pump because the field gets too little water. The flow rises by only a tenth. The real problem was 200 m of thin pipe, and the new pump mostly heats it.',
      resources: {
        'scipy-docs': 'Look up the function brentq and read how root finding between two limits works.',
        'learncheme': 'Search for short videos on pump curves, system curves and suction head.',
      },
      exercises: [
        ['Change the program to two floors more, a static head of 15 m. Find the flow for 25 mm.', 'About 30 litres per minute instead of 38.5.'],
        ['Calculate the hydraulic power at the 25 mm working point and the electrical power with an efficiency of 40%.', 'About 76 W and 191 W.', 'Power = density x 9.81 x flow in m3/s x head.'],
        ['Find the suction head that is left at 1,500 m above the sea, with 84.5 kPa of air pressure, 30 degrees and the same 4 m and 1 m.', 'About 3.2 m, so a pump that asks for 3 m has almost no reserve.', 'The boiling pressure of water at 30 degrees is 4.25 kPa.'],
        ['Look at a real pump in a house or a workshop. Copy its label and compare the promised maximum values with the flow that you measure with a bucket.', 'Your flow is below the maximum on the label, and you can say which height and losses cause it.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Bucket and stopwatch'],
      skills: ['Pump selection', 'Pipe system design', 'Root finding with SciPy'],
      quiz: [
        { q: 'A pump delivers 3 litres per second at a head of 20 m with an efficiency of 60%. Which shaft power does it need?', n: 981, tol: 12, unit: 'W', calc: '1000 * 9.81 * 0.003 * 20 / 0.6', why: 'Hydraulic power = 1,000 x 9.81 x 0.003 x 20 = 589 W. Divided by 0.6 this is 981 W.' },
        { q: 'A pump in a circuit without static head runs at 70% of its speed. Which share of the full power does it need?', n: 34.3, tol: 0.5, unit: '%', calc: '0.7**3 * 100', why: 'The power follows the cube of the speed: 0.7 x 0.7 x 0.7 = 0.343.' },
        { q: 'A pump rattles as if it moved gravel, and its flow drops on hot days. Where do you look first?', a: ['At the suction side, for too little pressure', 'At the outlet, for a valve that is open too far', 'At the motor, for a wrong direction of rotation'], why: 'Warm water boils at a higher pressure, so the reserve against cavitation shrinks. A clogged filter or a long suction pipe makes it worse.' },
        { q: 'You add a second bend and a filter to the pipe. What happens to the working point?', a: ['Less flow at a higher head', 'More flow at a lower head', 'The same flow, since the pump did not change'], why: 'The system curve becomes steeper. It crosses the pump curve further left, where the pump gives more head and less flow.' },
        { q: 'Which pump setup can bring water from a well with its surface 15 m below ground?', a: ['A submersible pump in the well', 'A surface pump with a very wide suction pipe', 'A surface pump with twice the motor power'], why: 'Air pressure can push water up by about 10 m at most. Neither a stronger motor nor a wider pipe can change this limit.' },
      ],
      projects: ['roof-tank'],
      completion: ['You found a working point with your own data', 'You checked the suction side before the outlet side', 'You scored at least 70% in the assessment'],
      bridge: 'Your machines now work on the first day, and the next level asks whether they still work after millions of cycles.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'drill-vice', title: 'Design a small machine vice with a full drawing set', hours: 30,
      problem: 'A school workshop needs a vice that holds workpieces up to 60 mm wide on a drilling machine. Design it completely: spindle, jaws, base, screws, fits, assembly model, drawings, parts list and cost for 1, 50 and 1,000 pieces.',
      useCase: 'Machine designers do exactly this for fixtures and tools: a small assembly with one function, but with every detail settled.',
      skills: ['Assembly design', 'Bolted joints', 'Tolerance analysis', 'Technical drawing', 'Cost calculation'], tools: ['freecad', 'python', 'git'], otherTools: ['A screw and bearing catalogue'],
      materials: 'FreeCAD and Python. Design data: clamping force 5 kN, jaw width 60 mm, opening 60 mm, jaw height 25 mm, base fixed with two M10 bolts. Spindle Tr 12 x 3 with a pitch diameter of 10.5 mm and a core diameter of 8.5 mm. Friction coefficient in the thread 0.15.',
      requires: ['tolerances', 'manufacturing-cost', 'bolts-welds', 'gears-bearings', 'cad-parts'],
      steps: [
        ['Write the requirements', 'List function, sizes, force, number of clampings per day and safety. Mark each as "must" or "wish". Add three things that you decided not to solve.'],
        ['Calculate the spindle', 'Torque in the thread = force x pitch radius x tan(lead angle + friction angle). The lead angle has the tangent 3 / (pi x 10.5). For this thread the friction angle has the tangent 0.15 / cos 15. Then check compression with torsion, buckling, and the hand force on a 100 mm handle.'],
        ['Calculate jaws and base', 'Treat the fixed jaw as a cantilever with 5 kN acting 15 mm above the base. Find its thickness, and find the pull in the screws that hold it.'],
        ['Build the assembly', 'Model at least 8 different parts and join them in an assembly with moving jaws. Open and close it in 10 mm steps and look for collisions.'],
        ['Choose fits and check a chain', 'Give a fit to each pair that slides, turns or stays. Calculate the play of the moving jaw in its guide, worst case and statistically, and keep it between 0.02 and 0.15 mm.'],
        ['Draw', 'Make one assembly drawing with numbers for the parts, and part drawings for at least five parts with material, fits, surfaces and general tolerance.'],
        ['Calculate the cost', 'Choose a process for each part for 1, 50 and 1,000 pieces. Ask a local workshop for one hourly rate, or state your assumption. Find the two most expensive parts and simplify them.'],
        ['Hold a review', 'Give the set to another person with a list of ten questions. Correct it and release revision B, with a list of all changes.'],
      ],
      deliverables: ['Requirements list', 'Calculation of spindle, jaw and screws', 'FreeCAD assembly', 'Drawing set as PDF with a parts list', 'Cost table for three quantities', 'Review list with changes'],
      expected: 'The thread needs about 6.6 N m for 5 kN, and friction at the end of the spindle adds more. The core of the spindle feels roughly 130 MPa von Mises stress. In the cost table, the best process changes for at least two parts between 1 and 1,000 pieces.',
      rubric: [
        ['Calculation', 25, 'Spindle, jaw and screws with units, factor of safety and correct check values'],
        ['Assembly', 20, 'Eight or more parts, moves without collision, fully constrained sketches'],
        ['Fits and chain', 15, 'Every pair has a reasoned fit, and the guide play stays within its limits'],
        ['Drawings', 25, 'A workshop could start: nothing missing, nothing twice, correct parts list'],
        ['Cost and review', 15, 'Three quantities, one simplification with its saving, documented changes'],
      ],
      mistakes: ['Forgetting that the moving jaw tilts because the force acts above the guide: give it enough length', 'Drawing every surface fine: only guide, jaws and spindle seat need it', 'Placing screws where no tool reaches them: check it in the assembly', 'Mixing the outer, pitch and core diameters of the thread in one formula'],
      extensions: ['Print a plastic model at half size and test the handling', 'Add prismatic grooves for round workpieces and check the contact force'],
      documentation: 'One folder under version control with calculation, model, drawings and review. The parts list gives number, name, quantity, material or standard, and mass.',
      portfolio: 'Show an exploded view, one part drawing and the cost table on a single page.',
      interview: 'Describe one conflict between strength, tolerance and price in this vice, and how you decided it.',
      safety: 'If a workshop builds the vice, let a trained person run the machines. Clamp the vice to the table before you drill, because a loose vice can spin with the drill.',
    },
    {
      key: 'roof-tank', title: 'Choose pump and pipe for a roof tank', hours: 13,
      problem: 'A house with three floors gets water into a ground tank for two hours a day. The roof tank must be filled in this time. Choose pipe, pump and control so that the total of price and electricity over five years is lowest.',
      useCase: 'Plumbers, building engineers and farmers face this choice daily, and a wrong pump costs money for years.',
      skills: ['Pump selection', 'Pipe system design', 'Python', 'Cost calculation'], tools: ['python', 'jupyterlab'], otherTools: ['Tape measure', 'Pump catalogues as PDF'],
      materials: 'A real house, or these data: 2,000 litres per day, 90 minutes of filling time at most, 11 m of height, 38 m of pipe, 9 bends, one check valve, one ball valve and one filter. Two or three real pump curves from catalogues, and your local prices for pipe and electricity.',
      requires: ['pumps-pipes', 'manufacturing-cost'],
      steps: [
        ['Draw the system', 'Sketch the pipe with heights, lengths and all fittings. Mark ground tank, pump, check valve and roof tank.'],
        ['Calculate the need', 'Find the smallest flow in litres per minute. Add 20% for ageing pipes and dirty filters.'],
        ['Program the system curve', 'Write a function for the head with 20, 25, 32 and 40 mm inner diameter. Use loss coefficients from a table and name the table.'],
        ['Read real pump curves', 'Take at least six points from each catalogue curve and let NumPy or SciPy interpolate between them.'],
        ['Find the working points', 'Calculate flow, head, power and filling time for all combinations. Throw out those that are too slow, or that run far from the best efficiency.'],
        ['Check the suction side', 'Calculate the suction head that is left at 35 degrees water temperature and with a dirty filter. Compare it with the data sheet.'],
        ['Add up five years', 'Sum pump, pipe, fittings and electricity. Show how the best choice changes when the electricity price doubles.'],
        ['Plan control and protection', 'Describe how the pump stops at a full roof tank and at an empty ground tank. Leave all mains wiring to an electrician.'],
      ],
      deliverables: ['A sketch with heights and fittings', 'A program with system and pump curves', 'A chart with all working points', 'A cost table for five years', 'A recommendation on one page'],
      expected: 'The need is about 22 litres per minute, or 27 with reserve. The static head of 11 m is the largest part of the total head with 25 mm and more. With 20 mm, friction and fittings add several metres, and the pump costs more to run.',
      rubric: [
        ['System curve', 25, 'All lengths, heights and fittings are included with a source for each coefficient'],
        ['Working points', 25, 'Found by calculation from real curves, and shown in one chart'],
        ['Suction side', 15, 'The remaining head is compared with the requirement of each pump'],
        ['Cost comparison', 20, 'Five years with local prices and one test with a changed price'],
        ['Recommendation', 15, 'One clear choice in plain words, with its limits'],
      ],
      mistakes: ['Taking the maximum flow from the label as the real flow: it belongs to zero height', 'Using the outer diameter of a plastic pipe: the wall is thick, so look up the inner one', 'Forgetting the check valve: water would run back, and the pump would start dry'],
      extensions: ['Replace the grid by a solar panel and calculate the filling time on a cloudy day', 'Compare one large pump with two small ones that run in turn'],
      documentation: 'A notebook with data, functions, chart and cost, plus the catalogue pages with their dates.',
      portfolio: 'The chart with pump and system curves is the main picture. Add the money saved over five years.',
      interview: 'Explain why the largest pump in the catalogue was not the best answer.',
      safety: 'Water and mains voltage together can kill. Do not wire or open a pump yourself. An electrician must install the circuit with a protective device against fault current.',
    },
  ],
};
