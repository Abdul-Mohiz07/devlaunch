export default {
  goal: 'You can calculate how beams and shafts bend and twist, follow energy through a machine, and predict pressure losses and heat flow, with a test that shows how far you were off.',
  modules: [
    {
      key: 'beams',
      title: 'Predict how far a beam bends and where it fails',
      why: 'Shelves, axles, machine frames and crane arms are all beams, and most of them are limited by how much they sag.',
      hours: 13,
      after: ['stress-materials', 'cad-parts'],
      objectives: ['Find the shear force and the bending moment along a beam', 'Calculate bending stress from the shape of the section', 'Calculate the deflection for common cases', 'Compare sections by stiffness, stress and mass'],
      topics: ['Shear force and bending moment', 'Second moment of area', 'Section modulus', 'Bending stress', 'Deflection', 'Superposition'],
      terms: {
        'Bending moment': 'The moment inside a beam that stretches one side and squeezes the other.',
        'Shear force': 'The force inside a beam that tries to slide one half past the other.',
        'Neutral axis': 'The line inside a bent beam that becomes neither longer nor shorter.',
        'Second moment of area': 'A number, in mm4, that says how well a section shape resists bending.',
        'Section modulus': 'The second moment of area divided by the distance to the outermost fibre, in mm3.',
        'Cantilever': 'A beam that is fixed at one end and free at the other.',
      },
      lesson: [
        ['Cut the beam and look inside', [
          'A beam of 1 m rests on two supports and carries 600 N in the middle. Each support pushes up with 300 N. Now cut the beam in your mind, 0.2 m from the left support. For the left piece to stay at rest, the cut must carry a force of 300 N and a moment of 300 x 0.2 = 60 N m.',
          'Move the cut to the right, and the moment grows until it reaches 300 x 0.5 = 150 N m under the load. That is the critical place. In general, a load F in the middle of a span L gives F x L / 4. If the same beam sticks out of a wall with the load at its tip, the moment at the wall is F x L = 600 N m, four times as much.',
        ]],
        ['Material far from the middle works hardest', [
          'When a beam sags, its lower side stretches and its upper side is squeezed. In between lies the neutral axis, which feels nothing. The stress grows with the distance from this axis, so the outermost fibres fail first.',
          'The second moment of area I describes the shape. For a rectangle it is width x height cubed / 12. A flat bar of 40 x 10 mm has 40 x 1,000 / 12 = 3,333 mm4. Its highest stress is moment x distance / I = 150,000 x 5 / 3,333 = 225 MPa. Turn the bar on its edge, and I becomes 53,333 mm4. The stress falls to 150,000 x 20 / 53,333 = 56 MPa. It is the same bar with the same mass.',
        ]],
        ['Deflection usually decides', [
          'For a load in the middle, the sag is F x L cubed / (48 x E x I). The flat bar gives 600 x 1,000 cubed / (48 x 210,000 x 3,333) = 17.9 mm. On its edge it sags only 1.1 mm. For the cantilever, the 48 becomes a 3, so the tip moves sixteen times as far.',
          'The length counts three times. A beam that is twice as long sags eight times as much. When a frame feels soft, first shorten the free length or add a support. Then make the section higher. More width helps least.',
        ]],
        ['Compare sections before you order', [
          'The program puts four sections of similar mass under the same load. The square tube is 11% heavier than the flat bar but sags thirty times less. Its material sits far from the neutral axis, where it does useful work. This is why frames are made from tubes, and roofs from I-shaped beams.',
          'There is a limit. If you make the wall ever thinner, it buckles locally like a drink can that you squeeze. Standard tubes stay on the safe side of this effect.',
        ], { lang: 'python', code: `
load, span, E = 600, 1000, 210_000        # N, mm, MPa
moment = load * span / 4
sections = {                              # area mm2, I mm4, half height mm
    "flat 40x10":  (400, 40 * 10**3 / 12, 5),
    "edge 10x40":  (400, 10 * 40**3 / 12, 20),
    "solid 20x20": (400, 20 * 20**3 / 12, 10),
    "tube 40x40x3": (40**2 - 34**2, (40**4 - 34**4) / 12, 20),
}
for name, (area, I, c) in sections.items():
    stress = moment * c / I
    sag = load * span**3 / (48 * E * I)
    print(f"{name:13}{area * 7.85e-3:5.2f} kg/m {stress:6.1f} MPa {sag:6.2f} mm")
` }],
        ['Add cases, and know what is missing', [
          'As long as the beam stays elastic, you may add results. Calculate the sag from the load and the sag from the own weight, and sum them. Tables in handbooks give formulas for many supports and loads, and you combine them.',
          'Watch three traps. Mixed units spoil the result by factors of a thousand, because the length enters to the third power. A drilled hole near the outer edge hurts far more than one at the neutral axis. And in short, high beams, or in wood, the shear force can split the beam along its length before it breaks from bending.',
        ]],
      ],
      example: 'A machine table moves by 0.3 mm when the cutter enters the steel. The designer does not choose a stronger steel. She turns the ribs under the table upright and doubles their height.',
      resources: {
        'ocw-mechanics-materials': 'Work through the lecture notes on beam bending and compare the derivation with the results in this lesson.',
        'engineering-statics': 'Use the part on internal loadings to practise shear force and bending moment diagrams.',
      },
      exercises: [
        ['A pine shelf is 900 mm long, 200 mm deep and 18 mm thick, with a modulus of 10,000 MPa. A load of 20 kg stands in the middle. Calculate sag and stress.', 'About 3.1 mm and 4.1 MPa.', 'I = 200 x 18 cubed / 12 = 97,200 mm4.'],
        ['Draw shear force and bending moment along the 1 m beam when the 600 N stand 0.25 m from the left end.', 'The largest moment is 112.5 N m, directly under the load.'],
        ['Add a round tube of 48.3 mm outer diameter and 3.2 mm wall to the program.', 'About 3.56 kg/m, 31 MPa and 0.51 mm.', 'I = pi / 64 x (outer diameter to the fourth minus inner diameter to the fourth).'],
        ['Go back to your wall bracket and calculate the bending stress and the sag at the pot.', 'You modelled it as a cantilever and used I for the direction in which the bar really bends.'],
      ],
      tools: ['python', 'freecad'],
      skills: ['Beam bending', 'Section design', 'Stiffness calculation'],
      quiz: [
        { q: 'A cantilever of 0.4 m carries 250 N at its tip. How large is the bending moment at the wall?', n: 100, tol: 1, unit: 'N m', calc: '250 * 0.4', why: 'For a load at the tip the moment at the wall is force x length = 100 N m.' },
        { q: 'A rectangular bar is 30 mm wide and 60 mm high. What is its second moment of area, in mm4?', n: 540000, tol: 2000, unit: 'mm4', calc: '30 * 60**3 / 12', why: 'I = width x height cubed / 12 = 30 x 216,000 / 12 = 540,000 mm4.' },
        { q: 'A shelf sags 8 mm. You halve the distance between its supports and keep the same load in the middle. How large is the sag now?', n: 1, tol: 0.01, unit: 'mm', calc: '8 / 2**3', why: 'The sag grows with the length cubed. Half the length gives one eighth, so 1 mm.' },
        { q: 'You must drill a hole for a cable through a loaded horizontal beam. Where does it weaken the bending strength least?', a: ['Through the side, at half the height', 'Through the lower edge, because the upper edge carries the load', 'Through the top face, right beside the load'], why: 'At half the height lies the neutral axis, where the bending stress is zero. The edges carry the highest stress on both sides.' },
        { q: 'A steel bar and an aluminium bar have the same size and the same load in the middle. What differs?', a: ['The sag, but not the stress', 'The stress, but not the sag', 'Both the stress and the sag, by the same factor of three'], why: 'The stress depends on load and shape only. The sag also depends on the modulus, so aluminium sags three times as far.' },
      ],
      projects: ['beam-test'],
      completion: ['You can sketch the moment diagram for a load at any place', 'Your program compares at least five sections', 'You scored at least 70% in the assessment'],
      bridge: 'Beams bend, but a shaft bends and twists at the same time, and then two stresses must be combined.',
      replaces: [],
    },
    {
      key: 'torsion-shafts',
      title: 'Size a shaft that bends and twists',
      why: 'Every gearbox, pump and wheel depends on a shaft, and a broken shaft stops the whole machine.',
      hours: 12,
      after: ['beams', 'dynamics'],
      objectives: ['Calculate shear stress and twist of a round shaft', 'Combine bending and torsion into one equivalent stress', 'Estimate the extra stress at a hole or a shoulder', 'Check a slender rod against buckling'],
      topics: ['Torsion', 'Angle of twist', 'Von Mises stress', 'Shaft diameter', 'Stress concentration', 'Buckling'],
      terms: {
        'Torsion': 'Twisting of a part around its long axis.',
        'Shear stress': 'Stress that acts along a surface and tries to slide layers over each other.',
        'Von Mises stress': 'One number that combines several stresses, so that you can compare it with the yield strength from a tensile test.',
        'Stress concentration': 'The local rise of stress at a hole, notch or sharp corner.',
        'Fillet': 'A rounded inner corner that lets the stress flow more gently.',
        'Buckling': 'The sudden sideways bending of a slender part under compression.',
      },
      lesson: [
        ['A torque twists the outer skin', [
          'The 3 kW motor from the last level turns with 19.8 N m. Its shaft end has a diameter of 20 mm. In a round shaft the shear stress is zero at the centre and largest at the surface: 16 x torque / (pi x diameter cubed). This gives 16 x 19,760 / (pi x 8,000) = 12.6 MPa.',
          'The diameter enters with the third power. A shaft with 26% more diameter carries twice the torque. And since the centre does almost nothing, you can drill it out. A hollow shaft with half the bore keeps 94% of its strength and loses a quarter of its mass.',
        ]],
        ['Bending joins in', [
          'A belt pulls sideways on a pulley, so the shaft bends too. Take a bending moment of 90 N m and a torque of 60 N m at the critical place, and a diameter of 25 mm. Bending gives 32 x 90,000 / (pi x 15,625) = 58.7 MPa. Torsion gives 19.6 MPa.',
          'These two act in different directions, so you may not simply add them. For ductile metals engineers use the von Mises stress: the square root of (bending squared plus three times shear squared). Here it is 67.8 MPa. Compare this single number with the yield strength from the tensile test.',
        ]],
        ['Let a loop choose the diameter', [
          'Shafts turn, so every point of the surface is stretched and squeezed once per turn. In a later module you learn about fatigue. Until then stay far below yield, for example at 80 MPa for an ordinary steel. The program tries common diameters and marks the first one that passes.',
          'The answer is 25 mm. Between 20 and 25 mm the stress falls by half, because of the third power. Do not choose 21.3 mm, even if it would be enough. Bearings, seals and pulleys exist only for standard diameters.',
        ], { lang: 'python', code: `
from math import pi, sqrt
bending, torque, allowed = 90_000, 60_000, 80     # N mm, N mm, MPa
for d in [15, 17, 20, 25, 30]:
    sigma = 32 * bending / (pi * d**3)
    tau = 16 * torque / (pi * d**3)
    mises = sqrt(sigma**2 + 3 * tau**2)
    print(f"{d} mm: {mises:6.1f} MPa", "ok" if mises <= allowed else "too high")
` }],
        ['Stress piles up at corners', [
          'Picture the force as lines that flow through a plate. At a hole they crowd together. A plate of 60 x 6 mm with a hole of 12 mm carries 20 kN. The remaining area is 48 x 6 = 288 mm2, so the average stress is 69 MPa. For this width handbooks give a concentration factor of about 2.5, so the edge of the hole feels 174 MPa.',
          'A ductile metal under a steady load yields a little there and survives. Under repeated load a crack starts at this very place. So give every shoulder of a shaft a fillet, as large as the bearing next to it permits. A sharp inner corner is a drawing mistake.',
        ]],
        ['Slender rods fail sideways', [
          'Push on a long ruler, and it jumps out sideways long before the material is crushed. The critical force for a rod with hinged ends is pi squared x E x I / length squared. A steel rod with 10 mm diameter and 800 mm length has I = 491 mm4 and buckles at 1,590 N. Its stress is then only 20 MPa.',
          'The strength of the steel does not appear in this formula. A better steel does not help. A tube, a shorter length or a guide in the middle does. Halving the free length gives four times the critical force. Cylinder rods, threaded spindles and struts must always pass this check.',
        ]],
      ],
      example: 'A conveyor shaft breaks for the third time at the same shoulder. The replacement has the same diameter and the same steel, but a fillet of 2 mm instead of a sharp corner, and it lasts.',
      resources: {
        'ocw-mechanics-materials': 'Read the notes on torsion and on multi-axial stress to see where the formulas come from.',
        'ocw-machine-design': 'Look for the notes on shafts and compare how the design steps are ordered.',
      },
      exercises: [
        ['A shaft of 30 mm diameter and 800 mm length transmits 150 N m. Find the shear stress and the angle of twist with a shear modulus of 80,000 MPa.', '28.3 MPa and 1.08 degrees.', 'Angle = torque x length / (shear modulus x pi x diameter to the fourth / 32), in radians.'],
        ['Change the program so that it uses a hollow shaft with a bore of 60% of the diameter. Compare mass and stress for 25 mm.', 'The stress rises by about 15%, and the mass falls by 36%.', 'Divide the stress by 1 - 0.6 to the fourth power.'],
        ['Press on a thin wooden stick with your finger and a kitchen scale until it bows out. Cut it to half its length and try again.', 'The second force is roughly four times the first one, or the stick is crushed before it buckles.'],
        ['Find three fillets or rounded shoulders on a bicycle or a tool. Say which load passes each one.', 'Each place is named together with bending, torsion or tension.'],
      ],
      tools: ['python'],
      otherTools: ['Kitchen scale'],
      skills: ['Shaft design', 'Combined stress', 'Buckling check'],
      quiz: [
        { q: 'A solid shaft of 30 mm diameter carries a torque of 200 N m. How large is the largest shear stress?', n: 37.7, tol: 0.6, unit: 'MPa', calc: '16 * 200000 / (pi * 30**3)', why: 'Stress = 16 x 200,000 / (pi x 27,000) = 37.7 MPa. The torque must be in N mm.' },
        { q: 'At one point, bending gives 80 MPa and torsion gives 40 MPa. What is the von Mises stress?', n: 105.8, tol: 1, unit: 'MPa', calc: 'sqrt(80**2 + 3 * 40**2)', why: 'The square root of 6,400 + 3 x 1,600 is 105.8 MPa. Adding both directly would give 120, which is not correct.' },
        { q: 'A cylinder rod buckles. Which change raises the critical force most?', a: ['Half the free length', 'A steel with twice the yield strength', 'A diameter that is larger by 10%'], why: 'Half the length gives a factor of four. Ten percent more diameter gives 1.1 to the fourth, about 1.46. The yield strength has no influence.' },
        { q: 'Why may a hollow shaft replace a solid one with little loss?', a: ['The centre of a twisted shaft carries almost no stress', 'Hollow shafts are made from a stronger steel than solid ones', 'The torque in a hollow shaft is spread over two surfaces'], why: 'The shear stress grows from zero at the centre to its peak at the surface. Material near the centre is mostly dead mass.' },
        { q: 'A plate with a small hole is loaded once and slowly. It is made of soft steel, and the edge of the hole just reaches the yield strength. What happens?', a: ['A small zone yields and the rest carries on', 'The plate tears apart at once', 'The hole closes, because the metal flows into it'], why: 'Ductile metal gives way locally and passes load to its neighbours. With a brittle metal or a repeated load, the same peak can start a crack.' },
      ],
      projects: ['beam-test'],
      completion: ['Your loop finds 25 mm for the case in the lesson', 'You can say why torsion and bending are not simply added', 'You scored at least 70% in the assessment'],
      bridge: 'Shafts carry power, but where does this power come from, and how much of it is lost? That is the subject of thermodynamics.',
      replaces: [],
    },
    {
      key: 'thermodynamics',
      title: 'Follow the energy through a machine',
      why: 'Engines, compressors, boilers and cooling systems all obey the same energy account, and it tells you the size of the machine and of the bill.',
      hours: 12,
      after: ['dynamics', 'estimate-python'],
      objectives: ['Write an energy balance for a closed and for an open system', 'Use absolute pressure and temperature in the gas law', 'Look up saturation data of water with code', 'State the upper limit for a heat engine'],
      topics: ['System boundary', 'Specific heat', 'Ideal gas', 'Second law and Carnot limit', 'Saturation and latent heat', 'Compression'],
      terms: {
        'System': 'The part of the world inside a boundary that you draw for your calculation.',
        'Absolute pressure': 'Pressure counted from a perfect vacuum. A gauge shows about 1 bar less.',
        'Kelvin': 'Temperature counted from absolute zero: degrees Celsius plus 273.',
        'Specific heat': 'The energy that warms 1 kg of a material by one degree.',
        'Latent heat': 'The energy that turns 1 kg of liquid into vapour without making it hotter.',
        'Enthalpy': 'The energy that a flowing fluid carries, including the work that pushes it along.',
      },
      lesson: [
        ['Draw a boundary and count', [
          'Energy does not vanish. Draw a line around the thing you study and count what crosses it. What goes in, minus what goes out, stays inside. A kettle holds 1.5 kg of water at 20 degrees. Water needs 4.18 kJ per kilogram and degree. To reach 100 degrees it needs 1.5 x 4.18 x 80 = 502 kJ.',
          'The heater takes 2 kW, and about 90% of it reaches the water. The time is 502 / 1.8 = 279 s, a bit less than five minutes. Measure your own kettle. If it needs clearly longer, look for the missing energy: hot walls, open lid, steam.',
        ]],
        ['Gas needs absolute values', [
          'For gases such as air, pressure x volume = mass x gas constant x temperature. This works only with absolute pressure and with kelvin. A workshop tank of 50 litres shows 8 bar on its gauge. The absolute pressure is 9 bar, because the gauge counts from the air around it. At 25 degrees, which is 298 K, the tank holds 900,000 x 0.05 / (287 x 298) = 0.53 kg of air.',
          'If this air escapes, it can do about 59 kJ of work. A small car at 39 km/h has the same energy. That is why makers test pressure vessels with water, and why a rusty tank belongs in the scrap yard. Water hardly compresses, so it stores little energy.',
        ]],
        ['Water boils where the pressure says', [
          'At a given pressure, water boils at one fixed temperature. The library CoolProp knows the data. At 0.7 bar, a typical value at 3,000 m above the sea, water boils at 90 degrees, and lentils take much longer. In a steam boiler at 10 bar it boils at 180 degrees.',
          'Look at the second column. Turning 1 kg of hot water into steam takes more than 2,000 kJ, about six times as much as heating it from 20 to 100 degrees. Steam carries this energy through a pipe and gives it back where it condenses. For the same reason steam burns are so severe.',
        ], { lang: 'python', code: `
from CoolProp.CoolProp import PropsSI
for bar in [0.7, 1.013, 2, 10]:
    p = bar * 1e5                                  # absolute pressure, Pa
    boil = PropsSI("T", "P", p, "Q", 0, "Water") - 273.15
    steam = PropsSI("H", "P", p, "Q", 1, "Water")
    water = PropsSI("H", "P", p, "Q", 0, "Water")
    print(f"{bar:6} bar: {boil:5.1f} C, {(steam - water) / 1000:5.0f} kJ/kg")
` }],
        ['Heat never becomes work completely', [
          'Friction turns work into heat without any limit. The way back is limited. A heat engine takes heat from something hot and must pass a part of it to something cold. The best possible share is 1 minus cold temperature / hot temperature, in kelvin.',
          'A steam plant with 540 degrees (813 K) and a cooling river near 40 degrees (313 K) can reach 1 - 313 / 813 = 61% at most. Real steam plants reach roughly 40%. If somebody offers you an engine above the limit, you do not need to look for the mistake. It is there.',
        ]],
        ['Why a compressor gets hot', [
          'Air flows into a compressor at 20 degrees and 1 bar, and leaves at 8 bar. Quick compression without cooling multiplies the absolute temperature by the pressure ratio to the power 0.286. This gives 293 x 8 to the power 0.286 = 531 K, or 258 degrees.',
          'The work is the rise of enthalpy, 1.005 kJ per kilogram and degree x 238 degrees = 239 kJ/kg. A real machine with an efficiency of 75% needs 319 kJ/kg and gets even hotter. This is why compressors have cooling fins, and why large ones compress in stages with a cooler in between.',
        ]],
      ],
      example: 'The air tools in a garage become weak in summer. A mechanic hears a hiss at night, measures how fast the tank pressure falls and shows that leaks eat a third of the compressor power.',
      resources: {
        'coolprop': 'Read the examples for the function PropsSI and look up which letters stand for pressure, temperature and quality.',
        'openstax-physics': 'Read the parts on the first and the second law, and on heat engines.',
      },
      exercises: [
        ['Measure the water, the time and the start temperature of a kettle or a pot. Calculate the efficiency from the power on the label.', 'A kettle gives about 80 to 95%. A pot on a gas flame gives much less.'],
        ['Find the mass of air in a car tyre of 30 litres at a gauge pressure of 2.2 bar and 25 degrees. What is the gauge pressure at 60 degrees?', '0.11 kg and about 2.6 bar.', 'Mass and volume stay. The absolute pressure grows with the absolute temperature.'],
        ['Print the boiling temperature for pressures from 0.3 to 1.0 bar in steps of 0.1 and draw a chart.', 'The curve rises from about 69 to 99.6 degrees and gets flatter.'],
        ['Calculate the outlet temperature for two stages, 1 to 2.83 bar and then 2.83 to 8 bar, with cooling back to 20 degrees in between.', 'Each stage ends near 121 degrees, far below 258 degrees.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Kitchen thermometer', 'Kettle'],
      skills: ['Energy balances', 'Gas law', 'Fluid property lookup'],
      quiz: [
        { q: 'How much energy warms 120 kg of water from 15 to 55 degrees? Use 4.18 kJ per kilogram and degree.', n: 20064, tol: 100, unit: 'kJ', calc: '120 * 4.18 * (55 - 15)', why: 'Q = 120 x 4.18 x 40 = 20,064 kJ, which is about 5.6 kWh.' },
        { q: 'A gauge on an air tank shows 6 bar. Which pressure do you put into the gas law, in bar? Take 1 bar for the air around.', n: 7, tol: 0.02, unit: 'bar', calc: '6 + 1', why: 'The gauge counts from the surrounding air. The gas law needs the absolute pressure, 6 + 1 = 7 bar.' },
        { q: 'An engine takes heat at 600 K and gives heat away at 300 K. What is the highest possible efficiency, in percent?', n: 50, tol: 0.5, unit: '%', calc: '(1 - 300 / 600) * 100', why: '1 - 300 / 600 = 0.5. A real engine stays well below this limit.' },
        { q: 'A pot already boils strongly. You turn the gas up further. What happens to the food?', a: ['It cooks no faster, but more water evaporates', 'It cooks faster, because the water gets hotter', 'It cooks faster only if the pot has no lid'], why: 'At a fixed pressure boiling water keeps its temperature. The extra heat makes steam. A pressure cooker works because it changes the pressure.' },
        { q: 'Why do makers test a pressure vessel with water and not with air?', a: ['Compressed water stores very little energy', 'Water reaches the test pressure with a smaller pump', 'Water is lighter, so the vessel is loaded less'], why: 'If the vessel cracks, water loses its pressure at once. Compressed air expands with violence and throws the pieces around.' },
      ],
      projects: ['insulation-test'],
      completion: ['You drew a system boundary for each exercise', 'You always convert to absolute pressure and kelvin before you use the gas law', 'You scored at least 70% in the assessment'],
      bridge: 'Fluids carry energy from place to place, and to move them you must know what happens in the pipe.',
      replaces: [],
    },
    {
      key: 'fluid-mechanics',
      title: 'Work with water and air at rest and in motion',
      why: 'Hydraulics, cooling, ventilation and vehicles all depend on pressure and flow, which you cannot see but can calculate.',
      hours: 12,
      after: ['thermodynamics'],
      objectives: ['Calculate pressure from depth and force from pressure', 'Use continuity and the Bernoulli equation', 'Decide whether a flow is laminar or turbulent', 'Calculate the pressure loss of a straight pipe and the drag of a body'],
      topics: ['Hydrostatic pressure', 'Hydraulic press', 'Continuity', 'Bernoulli equation', 'Reynolds number', 'Pipe friction', 'Drag'],
      terms: {
        'Flow rate': 'The volume that passes per second, in m3/s or litres per second.',
        'Continuity': 'What flows into a full pipe must flow out, so a narrower pipe means a higher speed.',
        'Reynolds number': 'Speed x size x density / viscosity. It says whether a flow is smooth or full of eddies.',
        'Viscosity': 'The inner friction of a fluid. Honey has a high one, water a low one.',
        'Turbulent': 'Full of irregular eddies, as in most water pipes.',
        'Drag': 'The force with which a fluid resists a body that moves through it.',
      },
      lesson: [
        ['Pressure at rest', [
          'Water presses because of its own weight. The pressure rises by density x 9.81 x depth. At 10 m depth this is 1,000 x 9.81 x 10 = 98,100 Pa, or about 1 bar. The shape of the tank does not matter. A narrow pipe that is 10 m high gives the same pressure as a lake.',
          'Pressure spreads evenly through a fluid at rest. In a hydraulic jack you push with 200 N on a piston of 10 mm. A second piston has 40 mm, so sixteen times the area. It lifts with 3,200 N. You pay with distance: the large piston moves one sixteenth as far.',
        ]],
        ['Narrow means fast, and fast costs pressure', [
          'A garden hose of 20 mm delivers 0.3 litres per second. The speed is flow rate divided by area, here 0.95 m/s. The nozzle has only 8 mm, so the same water must pass with 5.97 m/s.',
          'The energy for this comes from pressure. Without friction, pressure plus half the density times speed squared stays constant along a level stream. This is the Bernoulli equation. The nozzle needs 0.5 x 1,000 x (5.97 squared - 0.95 squared) = 17,400 Pa, about 0.17 bar. If you also climb, add density x 9.81 x height.',
        ]],
        ['Smooth or full of eddies?', [
          'Open a tap very slightly, and the water stands like glass. Open it fully, and it becomes rough and white. The Reynolds number tells you which kind of flow to expect. In the hose it is 0.95 x 0.020 / 0.000001 = 19,000, where the last number is the viscosity of water divided by its density.',
          'In round pipes the flow is laminar, which means smooth, below about 2,300. Well above 4,000 it is turbulent. Most water pipes are turbulent, while thick oil in a thin pipe is often laminar. The formulas for friction are different in the two cases, so always calculate this number first.',
        ]],
        ['What the pipe takes away', [
          'Friction lowers the pressure along the pipe. The loss is a friction factor x length / diameter x half the density x speed squared. The program uses a known approximation for the friction factor in turbulent flow. The question: one litre per second through 50 m of plastic pipe.',
          'The result surprises most people. With 25 mm the loss is 0.87 bar, and with 50 mm only 0.03 bar. Double the diameter cuts the loss to about one twenty-seventh. The larger pipe costs more once. The thin one costs pump energy every day.',
        ], { lang: 'python', code: `
from math import pi, log10
flow, length, rough = 0.001, 50, 1.5e-6      # m3/s, m, m
density, nu = 1000, 1.0e-6                   # water, about 20 C
for mm in [25, 32, 40, 50]:
    d = mm / 1000
    v = flow / (pi / 4 * d**2)
    re = v * d / nu
    f = 0.25 / log10(rough / (3.7 * d) + 5.74 / re**0.9)**2
    loss = f * length / d * density * v**2 / 2
    print(f"{mm} mm: {v:.2f} m/s, Re {re:6.0f}, loss {loss / 1e5:.2f} bar")
` }],
        ['Moving through air', [
          'The drag force is half the density x speed squared x area x drag coefficient. For a cyclist, area times coefficient is about 0.4 m2, and air has 1.2 kg/m3. At 10 m/s the drag is 24 N, and the rider needs 240 W to beat it. At 15 m/s it is 54 N and 810 W.',
          'So the force grows with the square of the speed, and the power with the cube. Fans, cars and ships all follow this rule. Driving a little slower, or running a fan at 80% speed, saves far more energy than it sounds.',
        ]],
      ],
      example: 'A cooling circuit runs too warm after a repair. Somebody had replaced two metres of 25 mm hose by a piece of 16 mm, and the pump could no longer push enough water through.',
      resources: {
        'openstax-physics': 'Read the part on fluid mechanics, from pressure to the Bernoulli equation and viscosity.',
        'ocw-unified-fluids': 'Continue here if you want a university course with problems on flow and drag.',
      },
      exercises: [
        ['A water tank stands with its surface 6 m above a tap of 12 mm diameter. Find the pressure at the closed tap.', '58.9 kPa, about 0.59 bar. The diameter was not needed.'],
        ['Fill a bucket from a hose and measure flow and diameter. Calculate speed and Reynolds number, and decide which kind of flow you have.', 'Typical garden hoses give 0.5 to 2 m/s and a Reynolds number above 10,000, so the flow is turbulent.'],
        ['Change the program: which pipe keeps the loss for 2 litres per second over 80 m below 0.3 bar?', 'You need 50 mm. It loses about 0.18 bar, while 40 mm loses about 0.52 bar.'],
        ['Hold a flat hand out of the window of a slow vehicle as a passenger, at 20 and at 40 km/h, or use a fan with two speeds. Compare the forces.', 'At double the speed the force feels about four times as large.'],
      ],
      tools: ['python'],
      otherTools: ['Bucket and stopwatch'],
      skills: ['Hydrostatics', 'Pipe flow', 'Drag estimation'],
      quiz: [
        { q: 'A hydraulic press has pistons of 20 mm and 100 mm diameter. You push the small one with 150 N. How large is the force at the large one?', n: 3750, tol: 20, unit: 'N', calc: '150 * (100 / 20)**2', why: 'The areas differ by the square of the diameters: 25 times. So 150 x 25 = 3,750 N.' },
        { q: 'Water flows at 0.8 m/s through a pipe of 50 mm. The pipe narrows to 25 mm. What is the speed there?', n: 3.2, tol: 0.03, unit: 'm/s', calc: '0.8 * (50 / 25)**2', why: 'Half the diameter has a quarter of the area, so the speed is four times as high.' },
        { q: 'A fan pushes air through a duct. The flow must rise by 10%, and friction in turbulent flow decides. By how much does the needed pressure rise, roughly?', a: ['By 21%', 'By 10%', 'By 33%'], why: 'The loss grows with the square of the speed: 1.1 x 1.1 = 1.21. The power grows with the cube, which gives the 33%.' },
        { q: 'A tall thin pipe and a wide tank are filled with water to the same height. Where is the pressure at the bottom higher?', a: ['It is equal in both', 'In the wide tank, because more water rests on the bottom', 'In the thin pipe, because the water is squeezed together'], why: 'Pressure depends on the depth and the density only. The wide tank has a larger force on its bottom, but also a larger area.' },
        { q: 'Oil flows through a thin pipe with a Reynolds number of 400. What does this mean for your calculation?', a: ['Use the laminar friction formula', 'Use the same friction factor as for water', 'Ignore friction, since the flow is slow'], why: 'Below about 2,300 the flow is laminar, with its own simple friction law. Slow flow of thick oil can still lose a lot of pressure.' },
      ],
      projects: ['insulation-test'],
      completion: ['You can explain why a double diameter cuts the loss so strongly', 'You calculate the Reynolds number before you pick a formula', 'You scored at least 70% in the assessment'],
      bridge: 'Fluids also carry heat to walls and away from them, and this decides how hot your machine becomes.',
      replaces: [],
    },
    {
      key: 'heat-transfer',
      title: 'Calculate how fast heat moves',
      why: 'Motors burn out, buildings waste fuel and electronics fail when somebody ignores the path of the heat.',
      hours: 12,
      after: ['fluid-mechanics'],
      objectives: ['Separate conduction, convection and radiation in a real case', 'Add thermal resistances of a wall', 'Find the resistance that limits the heat flow', 'Predict how a small body cools with time'],
      topics: ['Conduction', 'Convection', 'Radiation', 'Thermal resistance', 'Insulation', 'Cooling over time'],
      terms: {
        'Conduction': 'Heat flow through a solid or a resting fluid, from hot to cold.',
        'Convection': 'Heat flow between a surface and a fluid that moves along it.',
        'Radiation': 'Heat that travels as waves, even through empty space.',
        'Thermal conductivity': 'How well a material conducts heat, in W per metre and kelvin.',
        'Heat transfer coefficient': 'Watts that pass from 1 m2 of surface to a fluid for each kelvin of difference.',
        'Time constant': 'The time after which a cooling body has lost 63% of its temperature difference.',
      },
      lesson: [
        ['Three ways out', [
          'Touch a metal spoon in hot tea: the heat comes through the metal, by conduction. Blow over the tea: the moving air takes heat away, by convection. Hold your hand beside a hot stove: you feel radiation. Most real cases contain all three, and often one of them dominates.',
          'Conduction through a wall is conductivity x area x temperature difference / thickness. Take 20 m2 of brick, 0.2 m thick, with a conductivity of 0.7 and 15 degrees between its two faces. The result is 0.7 x 20 x 15 / 0.2 = 1,050 W, as much as a small electric heater.',
        ]],
        ['Resistances in a row', [
          'In reality the difference of 15 degrees lies between the room and the street, and not between the wall faces. Heat must first pass from the room air into the wall, then through the brick, then into the air outside. Each step has a resistance. For 1 m2 a layer has thickness / conductivity, and a surface has 1 / heat transfer coefficient. In a row, resistances add up.',
          'The program gives 666 W for the bare wall, less than our first guess. With 50 mm of insulation it is only 160 W. The thin layer of foam resists five times as much as 200 mm of brick.',
        ], { lang: 'python', code: `
area, difference = 20, 15                      # m2, K
layers = {"inside air": 1 / 8, "brick": 0.20 / 0.7, "outside air": 1 / 25}
for name, extra in [("bare", {}), ("insulated", {"foam": 0.05 / 0.035})]:
    wall = {**layers, **extra}
    total = sum(wall.values())                 # m2 K / W
    print(name, round(area * difference / total), "W")
    for part, r in wall.items():
        print(f"   {part:12}{r / total:6.0%} of the resistance")
` }],
        ['Attack the largest resistance', [
          'A chip gives off 10 W into an aluminium heat sink. The sink has 0.02 m2 of surface, and still air takes about 10 W per m2 and kelvin. The step into the air needs 10 / (10 x 0.02) = 50 degrees. Inside the aluminium the difference is less than one degree.',
          'Copper instead of aluminium would therefore change nothing. More fins or a small fan would. Fins add surface, and a fan raises the coefficient several times. Before you improve a cooling system, write down all resistances and work on the largest one only.',
        ]],
        ['How fast does it cool?', [
          'A steel part of 2 kg leaves a furnace at 200 degrees. It has 0.03 m2 of surface in air with a coefficient of 15. Its time constant is mass x specific heat / (coefficient x area) = 2 x 480 / (15 x 0.03) = 2,133 s, about 36 minutes.',
          'After each time constant 37% of the difference to the surrounding air remains. After one hour the part has 25 + 175 x e to the power (-3,600 / 2,133) = 57 degrees. This simple model needs one condition: the inside must be much better connected than the surface. For metals in air this is nearly always true. For a potato it is not.',
        ]],
        ['Radiation wakes up with temperature', [
          'Radiation grows with the fourth power of the absolute temperature. A dark surface at 60 degrees gives about 225 W per m2 to a room at 25 degrees, somewhat less than still air takes away by convection. At 400 degrees it gives 10,000 W per m2, almost three times as much as convection.',
          'So near furnaces, exhaust pipes and brakes you must block radiation. A thin sheet of bright metal does this well, because it reflects most of the waves. Around a warm water pipe, thick insulation against conduction matters more.',
        ]],
      ],
      example: 'An inverter in a dusty cotton mill switches off each afternoon. The fan still runs, but dust fills the space between the fins, so the air no longer touches most of the surface.',
      resources: {
        'ocw-heat-transfer': 'Look for the material on steady conduction and on convection, and solve one problem set on walls and fins.',
        'openstax-physics': 'Read the part on mechanisms of heat transfer for the basic ideas and more small examples.',
      },
      exercises: [
        ['Find the heat loss through a single glass window of 1.5 m2, 4 mm thick, with a conductivity of 1.0. Use 8 and 25 for the two surfaces and 20 degrees difference.', 'About 178 W. The glass itself has only 2% of the resistance.'],
        ['Add 25 and 100 mm of foam to the program. Compare the savings.', 'About 257 W and 91 W. The first layers save the most.'],
        ['Pour hot water of about 60 degrees into a cup, measure the temperature every five minutes for an hour, and find the time constant.', 'A chart of the logarithm of the difference to the room is nearly a straight line.', 'The slope of this line is minus one divided by the time constant.'],
        ['Touch a wooden and a metal chair leg in the same cool room. Explain why the metal feels colder although both have the same temperature.', 'Your answer speaks about the heat flow out of your hand, and not about the temperature of the metal.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Kitchen thermometer'],
      skills: ['Heat transfer', 'Thermal resistance networks', 'Cooling calculations'],
      quiz: [
        { q: 'A cold room wall has 12 m2, 100 mm of foam with a conductivity of 0.025, and 30 degrees difference. Ignore the air on both sides. How large is the heat flow?', n: 90, tol: 1, unit: 'W', calc: '0.025 * 12 * 30 / 0.100', why: 'Conductivity x area x difference / thickness = 0.025 x 12 x 30 / 0.1 = 90 W.' },
        { q: 'A motor loses 200 W through a surface of 0.5 m2 to air of 40 degrees. The coefficient is 20 W per m2 and kelvin. How hot is the surface?', n: 60, tol: 0.5, unit: 'C', calc: '40 + 200 / (20 * 0.5)', why: 'The difference is 200 / (20 x 0.5) = 20 degrees, so the surface has 60 degrees.' },
        { q: 'An aluminium heat sink in still air is too hot. Which change helps most?', a: ['A small fan that blows along the fins', 'The same shape made of copper', 'A base plate with twice the thickness'], why: 'Nearly all of the resistance lies between surface and air. Better conduction inside the metal barely changes the total.' },
        { q: 'A part cools from 125 to 75 degrees in 10 minutes, in a room of 25 degrees. How hot is it after 20 minutes?', a: ['50 degrees', '25 degrees', '37.5 degrees'], why: 'The difference to the room halves every 10 minutes: 100, 50, 25. So the part has 25 + 25 = 50 degrees.' },
        { q: 'A cable runs 5 cm beside an exhaust pipe at 450 degrees and its insulation melts. What do you try first?', a: ['A thin bright metal sheet between them', 'A cable with a thicker copper core', 'A coat of matt black paint on the pipe'], why: 'At this temperature radiation dominates, and a bright sheet reflects it. Black paint would make the pipe radiate more.' },
      ],
      projects: ['insulation-test'],
      completion: ['You can name the largest resistance in each of your examples', 'Your own cooling curve gave a time constant', 'You scored at least 70% in the assessment'],
      bridge: 'You can now calculate loads, stress, flow and heat, and from here on you turn such results into parts that a workshop can really produce.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'beam-test', title: 'Predict a beam, then measure how wrong you were', hours: 12,
      problem: 'Formulas are only as good as the numbers you put into them. Predict the sag of a thin steel ruler and of a wooden strip, then load them with water bottles or coins and measure. Explain every difference with numbers.',
      useCase: 'Test engineers compare calculation and measurement in this way before a frame, a wing or a chair goes into production.',
      skills: ['Beam bending', 'Measurement', 'Uncertainty ranges', 'Python'], tools: ['python', 'jupyterlab'], otherTools: ['Calliper or micrometer', 'Phone camera', 'Kitchen scale'],
      materials: 'A flat steel ruler of about 300 x 25 x 1 mm, a straight wooden strip of about 500 x 20 x 10 mm, two equal wooden blocks, thread, a small bag, and coins or water as weights from 50 to 500 g. Borrow a calliper from a school or workshop if you have none.',
      requires: ['beams', 'estimate-python'],
      steps: [
        ['Measure the parts', 'Measure width and thickness of both strips at five places. Write down the average and the spread. Look closely at the thickness, because it enters with the third power.'],
        ['Predict the ruler', 'Use a span of 250 mm, a load in the middle and a modulus of 210,000 MPa. Calculate the sag for 100, 200, 300, 400 and 500 g before you hang any weight.'],
        ['Give a range', 'Calculate the prediction again with the thickest and the thinnest value. Note how many percent the result moves.'],
        ['Build the test', 'Lay the ruler over the blocks with a free span of 250 mm. Fix a paper scale behind it. Hang the bag from the middle and place the phone at the height of the ruler, without moving it later.'],
        ['Load and unload', 'Take one photo per load, going up and then down again, three times. Read the sag from the photos to about 0.2 mm.'],
        ['Compare', 'Draw the predicted line, its range and all measured points in one chart. Calculate the modulus that fits your points best.'],
        ['Use the wood', 'Test the wooden strip with a span of 400 mm and find its unknown modulus. Then predict the sag for 300 mm, and only afterwards measure it.'],
        ['Judge honestly', 'List at least four sources of error with a size for each. Say which one explains most of the difference.'],
      ],
      deliverables: ['A table with measured sizes and their spread', 'A prediction with a date that is older than the test', 'A chart with prediction, range and points', 'The modulus of the ruler and of the wood', 'A page about the sources of error'],
      expected: 'A ruler of 25 x 1.0 mm over 250 mm sags about 0.73 mm per 100 g. An error of 0.05 mm in the thickness already changes this by about 15%. The wood usually shows a modulus between 8,000 and 14,000 MPa along the grain.',
      rubric: [
        ['Prediction', 25, 'Correct formula and units, made before the test, with a range from the measured thickness'],
        ['Test', 25, 'Three runs up and down, photos from a fixed place, and a stated reading error'],
        ['Comparison', 25, 'One chart with all points, and a modulus found by a fitted line instead of a single point'],
        ['Second prediction', 10, 'The wooden strip is predicted for 300 mm before it is measured'],
        ['Error discussion', 15, 'At least four sources with a size, and one named as the main one'],
      ],
      mistakes: ['Measuring the length of the ruler instead of the free span between the blocks', 'Moving the camera between two photos: fix it and check a mark that must not move', 'Loading the ruler so far that it stays bent: after each run the zero position must return', 'Changing the prediction after the test: keep the first version and explain the difference'],
      extensions: ['Test the ruler as a cantilever and compare the ratio of both sags with theory', 'Glue two wooden strips on top of each other and find out how much stiffer they are than two loose ones'],
      documentation: 'A notebook with the measured data as a table, the code, the chart and photos of the test. A reader must be able to repeat the test.',
      portfolio: 'Show the chart first. Then one photo of the test and the sentence about the largest source of error.',
      interview: 'Explain why a thickness error of 5% gives a much larger error in the sag, and what you did about it.',
      safety: 'Bent rulers can spring back. Stay below 500 g, wear glasses, and keep your face away from the ends.',
    },
    {
      key: 'insulation-test', title: 'Keep water hot with waste material', hours: 13,
      problem: 'A tea seller wants to keep water hot for three hours without fuel. Predict how fast a bottle cools with and without insulation, build two versions from waste material and measure. Then recommend a thickness with numbers.',
      useCase: 'Engineers for solar water heaters, food transport and pipelines answer the same question about time constant and insulation thickness.',
      skills: ['Heat transfer', 'Thermal resistance networks', 'Experiment', 'Python'], tools: ['python', 'jupyterlab'], otherTools: ['Kitchen thermometer', 'Stopwatch', 'Kitchen scale'],
      materials: 'Two equal metal or glass bottles of 0.5 to 1 litre, a thermometer up to 100 degrees, and dry insulation such as newspaper, cloth, wool or packing foam, enough for layers of 10 and 20 mm. Water at 60 degrees, not hotter.',
      requires: ['heat-transfer', 'thermodynamics'],
      steps: [
        ['Describe the bottle', 'Measure the mass of the water, the height, the diameter and the outer surface. Note room temperature and wind.'],
        ['Predict the bare bottle', 'Assume a combined coefficient of 10 W per m2 and kelvin for convection and radiation. Calculate the time constant and the temperature after 30, 60, 120 and 180 minutes.'],
        ['Predict with insulation', 'Look up the conductivity of your material, or use 0.05 W per metre and kelvin as a start. Add the resistance of the layer for 10 and 20 mm. Use the outer surface for the convection part.'],
        ['Measure both at the same time', 'Fill both bottles with the same mass at 60 degrees. Read the temperature every 10 minutes for 3 hours. Shake gently before each reading and close the bottle again.'],
        ['Fit the model', 'Draw the logarithm of the difference to the room over time. Fit a line with NumPy and read the real time constant of each bottle.'],
        ['Correct your assumptions', 'Calculate from the bare bottle which coefficient was real. Then calculate from the insulated bottle which conductivity the layer had.'],
        ['Recommend', 'Use the corrected model to find the thickness that keeps the water above 50 degrees for three hours. Test this version once.'],
        ['Report', 'Write 3 pages for the tea seller and one page of calculation for an engineer.'],
      ],
      deliverables: ['Predictions with a date before the test', 'A table with at least 18 readings per bottle', 'A chart with model and measurement', 'Corrected values for the coefficient and the conductivity', 'A recommendation with a tested thickness'],
      expected: 'A bare half-litre bottle has a time constant of roughly 80 to 100 minutes. Ten millimetres of dry insulation make it two to three times as long. The points lie on a nearly straight line in the logarithmic chart.',
      rubric: [
        ['Model', 30, 'All resistances are listed with units, and the outer surface changes with the thickness'],
        ['Measurement', 25, 'Equal start conditions, regular readings, and the room temperature is recorded'],
        ['Fit and correction', 25, 'Time constants come from fitted lines, and both unknown values are calculated back'],
        ['Recommendation', 20, 'The thickness is tested, and the result is compared with the prediction'],
      ],
      mistakes: ['Leaving the lid open: evaporation cools much faster than the model says', 'Using wet or strongly pressed insulation, which conducts far better than dry and loose material', 'Forgetting that the bottle itself stores heat, which matters for thick glass'],
      extensions: ['Compare a bright and a dark outer surface and find the share of radiation', 'Calculate how much gas or charcoal the seller saves per month, with your own local price'],
      documentation: 'A notebook with raw readings, fits and charts, and photos of both bottles with a ruler in the picture.',
      portfolio: 'One chart with four lines, two predicted and two measured, and the recommended thickness in the title.',
      interview: 'Say which of your two assumptions was further off, and how the data showed it.',
      safety: 'Water at 60 degrees can burn skin within seconds. Pour over a sink, keep children away, and never close a bottle over boiling water, because pressure can build up.',
    },
  ],
};
