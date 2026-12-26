export default {
  goal: 'You can turn forces into stresses, find the forces in a truss and the moments in a beam, choose a material for a job, and combine loads with a margin of safety.',
  modules: [
    {
      key: 'stress-strain',
      title: 'Turn a force into stress and a stretch',
      why: 'A force alone says nothing about failure, because the same load that snaps a thin rod is harmless to a thick one.',
      hours: 8,
      after: ['statics'],
      objectives: ['Calculate the stress in a bar from its force and its area', 'Find the stretch of a bar with the modulus of elasticity', 'Choose a bar size from a yield strength and a factor of safety', 'Calculate the movement and the stress that come from a change of temperature'],
      topics: ['Stress and the megapascal', 'Strain', 'Modulus of elasticity', 'Yield and ductility', 'Factor of safety', 'Thermal expansion'],
      terms: {
        'Stress': 'The force on a section divided by the area of that section, in N/mm2 or MPa.',
        'Strain': 'The change of length divided by the original length, a number without a unit.',
        'Modulus of elasticity': 'The stress that a material needs for one unit of strain, written E, a measure of stiffness.',
        'Yield strength': 'The stress at which a ductile material starts to stretch permanently.',
        'Ductile': 'A material that stretches a lot and shows warning before it breaks, like mild steel.',
        'Factor of safety': 'The number by which the strength is divided to get the stress that you allow.',
      },
      lesson: [
        ['Spread the force over the area', [
          'A tie rod holds up the edge of a canopy. It pulls with 40 kN, and the rod has a diameter of 16 mm. The area of its circle is 3.14 x 16 x 16 / 4 = 201 mm2. The stress is the force divided by the area: 40,000 N / 201 mm2 = 199 N/mm2.',
          'One newton per square millimetre is the same as one megapascal, written MPa. So the stress is 199 MPa. Stay with newtons and millimetres, because then the units always fit. Mixing kN with mm2 makes the answer wrong by a factor of 1,000.',
        ]],
        ['Stretch is strain', [
          'Every bar gets longer under a pull. The strain is the extra length divided by the original length, for example 3 mm on 3,000 mm, which is 0.001. For small loads, stress and strain stay in proportion. The constant is the modulus of elasticity E, and the rule is stress = E x strain.',
          'Steel has an E of about 200,000 MPa. The tie rod of 3 m therefore stretches by force x length / (area x E) = 40,000 x 3,000 / (201 x 200,000) = 2.98 mm. You cannot see this. Concrete and timber have a much lower E, so a timber floor needs a thicker beam than a steel one for the same sag.',
        ]],
        ['Choose the bar with a margin', [
          'Mild structural steel starts to yield at roughly 250 MPa. Yielding means that the bar stretches permanently. Rebars for concrete have higher yield strengths, often between 400 and 500 MPa, depending on the grade that your country sells.',
          'Our rod works at 199 MPa, and that leaves almost no margin. Suppose you want a factor of safety of 2. The allowed stress is 250 / 2 = 125 MPa. The area must be at least 40,000 / 125 = 320 mm2, so the diameter must be at least 20.2 mm. A rod of 20 mm is not enough, and you choose the next size that the supplier has. The script shows four diameters.',
        ], { lang: 'python', code: `
import math
force_n, length_mm, E = 40_000, 3000, 200_000
for d in (16, 20, 22, 25):
    area = math.pi * d ** 2 / 4
    stress = force_n / area
    stretch = force_n * length_mm / (area * E)
    print(f"d {d} mm  area {area:4.0f} mm2  stress {stress:4.0f} MPa  stretch {stretch:.2f} mm")
` }],
        ['Brittle and ductile', [
          'Steel gives a warning. Before it breaks, it yields and bends visibly. Concrete in tension, glass and cast iron are brittle and break suddenly. Designers allow more margin for brittle parts, and they arrange reinforced concrete so that the steel yields first.',
          'A factor of safety covers a load that is larger than expected or a bar that is a little thinner. It does not cover a wrong calculation or a missing load path.',
        ]],
        ['Heat moves steel', [
          'Steel grows by about 12 millionths of its length for every degree. A steel girder of 30 m that warms by 40 degrees becomes 12 x 10^-6 x 30,000 mm x 40 = 14.4 mm longer. This is why bridges have expansion joints.',
          'If the girder cannot move, it pushes against its supports instead. The stress is E x 12 x 10^-6 x 40 = 96 MPa, without any traffic on the bridge. Rails buckle in hot weather for the same reason.',
        ]],
      ],
      example: 'A fabricator replaces a tie rod of 20 mm by one of 12 mm because it is "also steel". The stress rises from 127 to 354 MPa under the same load, which is above yield, and the roof edge sags within a few weeks.',
      resources: {
        'ocw-mechanics-materials': 'Look through the lecture notes for the parts on stress, strain and axial deformation, and solve one assignment on a bar under load.',
        'openstax-calculus': 'Use the parts on derivatives and integrals later, when stress changes along a member and you need its rate.',
      },
      exercises: [
        ['A hanger of 12 mm diameter carries 15 kN. Find the stress and compare it with a yield strength of 250 MPa.', 'The area is 113 mm2 and the stress is 133 MPa, which gives a factor of 1.9 against yield.'],
        ['A steel bar of 2.5 m has a diameter of 10 mm. How much does it stretch under 8 kN? Then write the same calculation as a script and let it print for three diameters.', 'The area is 78.5 mm2 and the stretch is 1.27 mm. A bar with half the diameter stretches four times as much.', 'The area is four times smaller if the diameter is halved.'],
        ['Take a flat steel ruler and a plastic ruler of the same size. Fix one end of each to a table and hang the same small weight on the free end. Measure the sag of both.', 'The plastic ruler sags much more, and the ratio of the two sags is about the ratio of their moduli of elasticity.'],
      ],
      tools: ['python'],
      otherTools: ['Rulers and a small weight'],
      skills: ['Stress and strain', 'Axial members', 'Factor of safety'],
      quiz: [
        { q: 'A rod with an area of 314 mm2 carries a pull of 50 kN. What is the stress?', n: 159, tol: 1, unit: 'MPa', calc: '50000 / 314', why: '50,000 N / 314 mm2 = 159 N/mm2, which is 159 MPa. Dividing 50 by 314 would give a number that is 1,000 times too small.' },
        { q: 'A steel bar is 4 m long, has an area of 400 mm2 and carries 60 kN. By how much does it stretch? Take E = 200,000 MPa.', n: 3, tol: 0.02, unit: 'mm', calc: '60000 * 4000 / (400 * 200000)', why: 'The stretch is F x L / (A x E) = 60,000 x 4,000 / (400 x 200,000) = 3.0 mm.' },
        { q: 'A rod must carry 30 kN. The yield strength is 250 MPa and you want a factor of safety of 2. What is the smallest area?', n: 240, tol: 1, unit: 'mm2', calc: '30000 / (250 / 2)', why: 'The allowed stress is 125 MPa, and 30,000 N / 125 N/mm2 = 240 mm2.' },
        { q: 'Why is a long beam that is locked between two fixed walls at both ends a problem on a hot day?', a: ['It cannot expand, so large stresses build up', 'It becomes shorter in the heat and pulls the walls', 'Its modulus of elasticity increases and makes it brittle'], why: 'Heat makes steel longer. If the supports hold it, a push of up to about 96 MPa appears for 40 degrees. Heat does not shorten steel.' },
        { q: 'Two bars carry the same pull. Bar B has a diameter that is twice that of bar A. How does the stress in B compare?', a: ['One quarter of the stress in A', 'Half of the stress in A', 'The same stress, because the force is the same'], why: 'The area grows with the square of the diameter, so B has four times the area and one quarter of the stress. Half would be correct only if the area doubled.' },
      ],
      projects: ['model-truss-test'],
      completion: ['You can find the stress and the stretch of a bar and write both in a script', 'You can explain why a factor of safety does not repair a wrong load path', 'You scored at least 70% in the assessment'],
      bridge: 'A single bar is easy, but real structures join many bars, and the next module shows how to find the force in each of them.',
      replaces: [],
    },
    {
      key: 'trusses',
      title: 'Find the force in every member of a truss',
      why: 'Bridges, roofs and towers use trusses because each bar carries only a pull or a push, and you can find all of them with the statics you already know.',
      hours: 9,
      after: ['statics', 'stress-strain'],
      objectives: ['List the assumptions that make a structure a truss', 'Find member forces with the method of joints', 'Use a section and a moment to find one member quickly', 'Explain why a long compression member can fail far below its yield load'],
      topics: ['Truss assumptions', 'Method of joints', 'Method of sections', 'Zero-force members', 'Tension and compression', 'Buckling of slender members'],
      terms: {
        'Truss': 'A frame of straight bars that are joined at their ends and loaded only at the joints.',
        'Member': 'One bar of a truss.',
        'Joint': 'A point where members meet, treated as a pin that cannot carry a moment.',
        'Tension': 'A pull in a member, which tries to make it longer.',
        'Compression': 'A push in a member, which tries to make it shorter.',
        'Buckling': 'A sudden sideways bending of a slender member under compression.',
        'Chord': 'One of the long top or bottom members of a truss.',
      },
      lesson: [
        ['Why triangles', [
          'Push on the corner of a square frame of four sticks with pins at the corners, and it folds into a rhombus. A triangle of three sticks cannot change its shape without a bar getting longer or shorter. So trusses are made of triangles.',
          'We use three assumptions. The joints are pins, the loads act only on the joints, and the weight of the bars is small. Then every member carries only a force along its own axis, either a pull or a push.',
        ]],
        ['Method of joints', [
          'Take a roof truss with a span of 6 m. The apex stands 4 m above the supports, and a load of 30 kN hangs there. Each support carries half, 15 kN. The sloping members are 5 m long, since 3, 4 and 5 form a right-angled triangle. Their slope has the sine 4/5 and the cosine 3/5.',
          'Cut around the left support. Only three forces touch this joint: the reaction of 15 kN upwards, the sloping member and the bottom chord. The vertical balance gives F(slope) x 4/5 = 15, so the sloping member carries 18.75 kN. It pushes against the joint, so it is in compression. The horizontal balance gives the bottom chord F = 18.75 x 3/5 = 11.25 kN, and it pulls. By symmetry the right half is the same.',
        ]],
        ['Method of sections', [
          'Sometimes you need only one member. Cut the truss through the bottom chord and look at the left half. Take moments about the apex, because then the sloping member has no lever arm and drops out. The reaction of 15 kN turns with 15 x 3 = 45 kN m, and the chord turns against it with F x 4 m.',
          'So F = 45 / 4 = 11.25 kN, the same as before and in one line. Keep this check. A flat truss shows why the height matters. With an apex height of only 2 m, the chord force becomes 22.5 kN, and the sloping members carry 27 kN. Half the height means twice the force.',
        ], { lang: 'python', code: `
from math import hypot
span, load = 6.0, 30.0
for height in (4.0, 3.0, 2.0):
    slope = hypot(span / 2, height)
    support = load / 2
    sloping = support * slope / height       # compression
    chord = support * (span / 2) / height    # tension
    print(f"height {height} m  sloping {sloping:5.2f} kN  chord {chord:5.2f} kN")
` }],
        ['Members that do nothing', [
          'At a joint with only two members, no load and no support, and with the members not in one line, both forces are zero. Neither member can balance a force of the other. Such members still hold the others in place, and they carry load when the loads change.',
          'Do not delete them, because a member that is idle today may carry load tomorrow.',
        ]],
        ['The push is the dangerous one', [
          'A bar of 20 mm diameter and 1 m length can carry a pull of about 314 mm2 x 250 MPa = 78.5 kN before it yields. Push on it, and it bends sideways much earlier. Euler found the load at which a pinned bar buckles: P = pi squared x E x I / L squared. Here I = 3.14 x 20^4 / 64 = 7,854 mm4.',
          'So P = 9.87 x 200,000 x 7,854 / 1,000^2 = 15.5 kN. The bar fails at one fifth of its yield load, and buckling comes without a warning. Doubling the length divides the load by four. So compression members are thick, short or braced, and a thin bar can work as a tie but not as a strut.',
        ]],
      ],
      example: 'The tower of a mobile network has diagonal bars of equal size. When a bolt is missing, the bar next to it is no longer held in the middle, its free length doubles, and its buckling load falls to a quarter.',
      resources: {
        'engineering-statics': 'Open the parts on trusses and solve the joint and section problems, and check each answer with the sum of the forces.',
        'ocw-engineering-mechanics': 'Look for the notes on trusses and frames, then compare their sign rules with the rules here.',
      },
      exercises: [
        ['Find the forces in the truss of the lesson if the load of 30 kN is replaced by 20 kN and the height is 3 m. Use the function from the code sample as a check.', 'The sloping members carry 10 x 4.243 / 3 = 14.1 kN each, and the chord carries 10 x 3 / 3 = 10 kN.'],
        ['Use a section and moments to find the force in the bottom chord of a truss with a span of 8 m, a height of 2 m and a load of 24 kN in the middle.', 'The chord pulls with 12 x 4 / 2 = 24 kN.', 'Take moments about the apex of the left half.'],
        ['Press on a plastic ruler of 30 cm from both ends with your hands until it bends, then cut it to 15 cm and repeat. Judge the force by feel or on a kitchen scale.', 'The short piece takes about four times as much force before it buckles.'],
      ],
      tools: ['python'],
      otherTools: ['Plastic ruler', 'Kitchen scale'],
      skills: ['Truss analysis', 'Method of joints and sections', 'Buckling awareness'],
      quiz: [
        { q: 'A triangular truss has a span of 10 m and a height of 4 m. A load of 40 kN hangs at the apex. What is the force in the bottom chord?', n: 25, tol: 0.1, unit: 'kN', calc: '20 * 5 / 4', why: 'Each support carries 20 kN. Moments about the apex of one half give F x 4 = 20 x 5, so F = 25 kN in tension.' },
        { q: 'A joint has two members that are not in one line, no load and no support. What do you know?', a: ['Both members carry zero force', 'Both members carry the same force', 'One member is in tension and the other in compression'], why: 'A force in one of them could not be balanced by the other, because they point in different directions. They are zero-force members and still needed for stability.' },
        { q: 'A pinned steel bar has I = 8,000 mm4 and a length of 1.5 m. Take E = 200,000 MPa. What is its Euler buckling load?', n: 7.02, tol: 0.05, unit: 'kN', calc: '3.14159**2 * 200000 * 8000 / 1500**2 / 1000', why: 'P = pi squared x E x I / L squared = 9.87 x 200,000 x 8,000 / 2,250,000 = 7,018 N, which is 7.02 kN.' },
        { q: 'You make a compression bar of the same section twice as long. What happens to its buckling load?', a: ['It falls to one quarter', 'It falls to one half', 'It stays the same, because the area is the same'], why: 'The length appears squared in the denominator. A half is the answer for the stretch under a pull, not for buckling.' },
        { q: 'Which statement fits a truss analysis?', a: ['Loads act only at the joints, and members carry only axial force', 'Every joint carries a moment, because bars are welded', 'Members are loaded along their length like beams'], why: 'The method of joints needs pin joints and joint loads. A load along a member would bend it, so such a load has to be moved to the joints by a separate beam calculation.' },
      ],
      projects: ['model-truss-test'],
      completion: ['You can find all member forces of a simple truss by hand and by script', 'You can state which members are in compression and how you protect them from buckling', 'You scored at least 70% in the assessment'],
      bridge: 'Trusses carry loads with axial forces only, but floors and roofs rest on beams, which bend, and bending needs its own diagrams.',
      replaces: [],
    },
    {
      key: 'beam-diagrams',
      title: 'Draw shear and moment diagrams and check a beam',
      why: 'The size of every beam follows from its largest moment, and a diagram shows where this moment is and where a splice or a hole must not be.',
      hours: 10,
      after: ['statics', 'stress-strain'],
      objectives: ['Cut a beam and find the shear force and the moment at any place', 'Draw the diagrams for point loads and for a uniform load', 'Find the largest moment where the shear force is zero', 'Calculate the bending stress and the sag of a rectangular beam'],
      topics: ['Shear force', 'Bending moment', 'Relation between load, shear and moment', 'Bending stress and section modulus', 'Deflection', 'Serviceability'],
      terms: {
        'Shear force': 'The sideways force inside a beam at one cross-section, which tries to slide one side past the other.',
        'Bending moment': 'The turning effect inside a beam at one cross-section, which bends it.',
        'Second moment of area': 'A property of the section shape, written I, in mm4, that says how well it resists bending.',
        'Section modulus': 'The second moment of area divided by the distance to the outer edge, written S, in mm3.',
        'Deflection': 'The sag of a beam under load.',
        'Serviceability': 'The condition that a structure works well in daily use, without large sag, cracks or vibration.',
      },
      lesson: [
        ['Cut the beam and look inside', [
          'A simply supported beam of 6 m carries a uniform load of 10 kN/m, so 60 kN in total. Each support takes 30 kN. Cut the beam at a distance x from the left end and keep the left piece. The forces on it must balance, so the cut face carries a shear force V = 30 - 10x and a moment M = 30x - 5x2.',
          'In the middle V is zero. The moment is zero at both ends, since a pin carries none, and it is largest in the middle: M = 30 x 3 - 5 x 9 = 45 kN m. The known formula w x L2 / 8 = 10 x 36 / 8 = 45 kN m agrees.',
        ]],
        ['Read the diagrams', [
          'The slope of the moment diagram at any point is the shear force there. The slope of the shear diagram is minus the load per metre. So the moment peaks where the shear force crosses zero.',
          'Try a beam of 8 m with one load of 40 kN at 2 m from the left. The reactions are 30 kN and 10 kN. The shear force is 30 kN up to the load and -10 kN after it. The moment under the load is 30 x 2 = 60 kN m, and at the right support it returns to 60 - 10 x 6 = 0. This last check must always come out at zero.',
        ]],
        ['From moment to stress', [
          'The top of a bending beam is pushed and the bottom is pulled, and the stress grows with the distance from the centre line. At the edge the stress is M / S. For a rectangle of width b and depth h, S = b x h^2 / 6.',
          'A timber beam of 200 mm by 400 mm has S = 5.33 million mm3. Under 45 kN m, which is 45 million N mm, the edge stress is 8.4 MPa. Compare it with the strength of your timber grade. Depth matters more than width. Doubling h makes the beam four times as strong, but doubling b only twice.',
        ]],
        ['A beam that is strong but sags', [
          'A floor that sags 30 mm cracks the plaster even when its stress is low. For a uniform load, the middle sag is 5 x w x L^4 / (384 x E x I). For our timber beam, I = 200 x 400^3 / 12 = 1.07 x 10^9 mm4, E = 10,000 MPa, w = 10 N/mm and L = 6,000 mm. The sag is 15.8 mm.',
          'Codes limit the sag to a fraction of the span, such as 1/250 or 1/360 for floors, and your code gives the value. For 6 m, 1/360 means 16.7 mm, so this beam is near the limit.',
        ]],
        ['Let a script do the cutting', [
          'The script finds the shear and the moment along a beam with one uniform load and one point load of 20 kN at 2 m. It repeats your hand cutting at 601 places. The moment peaks at 2.33 m, where the shear force passes zero, and not under the point load.',
          'The biggest moment is where V = 0, which is often not where the biggest load is. Mark this place on the drawing. Here you do not drill holes, cut notches or put a splice.',
        ], { lang: 'python', code: `
import numpy as np
L, w, P, a = 6.0, 10.0, 20.0, 2.0          # m, kN/m, kN, m
right = (w * L * L / 2 + P * a) / L
left = w * L + P - right
x = np.linspace(0, L, 601)
V = left - w * x - np.where(x > a, P, 0)
M = left * x - w * x ** 2 / 2 - np.where(x > a, P * (x - a), 0)
print(f"reactions {left:.2f} and {right:.2f} kN")
print(f"largest moment {M.max():.1f} kN m at x = {x[M.argmax()]:.2f} m")
print(f"shear at that place {V[M.argmax()]:.2f} kN")
` }],
      ],
      example: 'A carpenter drills a hole of 40 mm through the middle of a floor joist to pass a pipe. The moment is largest there, and the joist cracks along the hole after the first heavy party.',
      resources: {
        'ocw-mechanics-materials': 'Find the lecture notes on beams, and work an example of a shear and moment diagram without looking at the answer first.',
        'matplotlib-docs': 'Look for the first plotting tutorial and plot V and M from the script, with the moment drawn so that positive values go downwards, as many engineers do.',
      },
      exercises: [
        ['A beam of 5 m carries 8 kN/m over the whole span. Find the reactions, the largest moment and its position. Then check it with w x L2 / 8.', 'Each reaction is 20 kN, the position is 2.5 m, and the moment is 25 kN m.'],
        ['Change the script to put the point load at 4 m and find the new largest moment and where it stands.', 'The maximum moves towards the middle and its value changes. At the place of the maximum, V is again almost zero.', 'Print V next to the moment to see the zero crossing.'],
        ['Find the section modulus of a beam of 150 mm by 300 mm. Then find how much stronger it is when you lay it on its narrow side, 300 mm wide and 150 mm deep.', 'S = 150 x 300^2 / 6 = 2.25 million mm3 on the deep side, and only 1.125 million mm3 on the flat side, so half.'],
      ],
      tools: ['python'],
      otherTools: ['Wooden ruler and two supports'],
      skills: ['Shear and moment diagrams', 'Bending stress', 'Deflection check'],
      quiz: [
        { q: 'A beam of 8 m carries 12 kN/m over its whole length and rests on two supports. What is the largest bending moment?', n: 96, tol: 0.2, unit: 'kN m', calc: '12 * 8**2 / 8', why: 'The moment is w x L2 / 8 = 12 x 64 / 8 = 96 kN m, in the middle, where the shear force is zero.' },
        { q: 'A rectangular beam is 150 mm wide and 300 mm deep. It carries a moment of 20 kN m. What is the largest bending stress?', n: 8.89, tol: 0.05, unit: 'MPa', calc: '20e6 / (150 * 300**2 / 6)', why: 'S = 150 x 90,000 / 6 = 2.25 million mm3, and 20 million N mm / 2.25 million mm3 = 8.89 MPa.' },
        { q: 'The sag of a beam is 10 mm. The span is made 10% longer, and the load per metre stays the same. About what is the new sag?', n: 14.6, tol: 0.2, unit: 'mm', calc: '10 * 1.1**4', why: 'The sag is proportional to L to the power 4, and 1.1^4 = 1.464. So a small increase of span has a large effect.' },
        { q: 'Where on a simply supported beam under several loads is the bending moment largest?', a: ['Where the shear force changes sign', 'Under the heaviest load', 'At the support with the larger reaction'], why: 'The slope of the moment diagram is the shear force, so the peak lies where V passes through zero. This is often between loads.' },
        { q: 'A joist must be made stronger in bending, and you can add either 50 mm of depth or 50 mm of width to a 100 mm by 200 mm section. Which is better?', a: ['Add 50 mm of depth', 'Add 50 mm of width', 'Both give the same gain'], why: 'S grows with the square of the depth but only linearly with the width. Depth 250 gives 1.56 times the strength, width 150 gives 1.5 times, and the extra depth also reduces sag.' },
      ],
      projects: ['floor-beam-check'],
      completion: ['You can draw V and M for a beam with a uniform load and two point loads, and the last value returns to zero', 'You can say where a hole must not be drilled', 'You scored at least 70% in the assessment'],
      bridge: 'You can find the forces and the stresses, but not yet what the beam is made of, and the next module explains concrete, steel and asphalt.',
      replaces: [],
    },
    {
      key: 'construction-materials',
      title: 'Choose and test concrete, steel and asphalt',
      why: 'Most of what civil engineers build is concrete, steel or asphalt, and most site problems come from a mix that was changed, a bar that was bent wrongly or a layer that was laid too cold.',
      hours: 9,
      after: ['stress-strain'],
      objectives: ['Explain what the water-cement ratio does to strength', 'Calculate the quantities of a concrete batch', 'Read a cube test result and say when it is a concern', 'Explain what bitumen content and compaction do to an asphalt road'],
      topics: ['Cement, water and aggregate', 'Water-cement ratio', 'Cube and cylinder tests', 'Curing', 'Reinforcing steel', 'Asphalt mixes'],
      terms: {
        'Aggregate': 'Sand and crushed stone or gravel, the bulk of concrete and asphalt.',
        'Water-cement ratio': 'The mass of water divided by the mass of cement in a mix.',
        'Workability': 'How easily fresh concrete can be placed and compacted, often measured with the slump test.',
        'Curing': 'Keeping new concrete wet and not too hot or cold, so that the cement can finish its reaction.',
        'Bitumen': 'The black, sticky binder of asphalt, which comes from crude oil.',
        'Compaction': 'Pressing a material, such as soil or asphalt, to remove air and to make it dense.',
      },
      lesson: [
        ['What concrete is', [
          'Concrete is stone held together by a paste. Cement and water react, and the paste turns into a hard solid that glues sand and gravel into one block. The reaction needs water and time, and it gives off heat.',
          'The key number of a mix is the water-cement ratio, the mass of water divided by the mass of cement. Water that the reaction does not use leaves tiny holes, and holes make weak concrete. A mix at 0.45 is stronger and more durable than one at 0.65, but it is stiffer and harder to place.',
        ]],
        ['A batch calculation', [
          'Take one cubic metre of concrete with 350 kg of cement and a ratio of 0.5. The water is 0.5 x 350 = 175 kg, which is 175 litres. Fresh concrete weighs about 2,400 kg/m3, so the aggregate is 2,400 - 350 - 175 = 1,875 kg.',
          'If the sand is one third of the aggregate, you need 625 kg of sand and 1,250 kg of gravel. A cubic metre needs 7 bags of 50 kg. Old rules such as 1:2:4 give the volumes of cement, sand and gravel, but a designed and tested mix is more reliable.',
        ], { lang: 'python', code: `
volume, cement, wc, density, sand_share = 3.5, 350, 0.5, 2400, 1 / 3
water = wc * cement
aggregate = density - cement - water
print(f"for 1 m3: cement {cement} kg, water {water:.0f} l, aggregate {aggregate:.0f} kg")
print(f"sand {aggregate * sand_share:.0f} kg, gravel {aggregate * (1 - sand_share):.0f} kg")
print(f"for {volume} m3: {volume * cement / 50:.1f} bags of 50 kg")
` }],
        ['Test it and look after it', [
          'Nobody can see the strength of concrete in the truck. So samples are cast into cubes of 150 mm, cured in water and crushed after 28 days. A cube that breaks at 540 kN has a stress of 540,000 N / 22,500 mm2 = 24 MPa. Some countries use cylinders of 150 mm by 300 mm, and their value is roughly 80% of the cube result.',
          'Concrete gains strength with time, and reaches about two thirds to three quarters of its 28-day value after 7 days. It must stay damp for this. Wet sacks or plastic and sprinkling for a week protect the surface, which stays weak and dusty if it dries early. A worker who adds a bucket of water to ease the mix raises the ratio and lowers the strength, and nothing shows it until the cube breaks.',
        ]],
        ['Steel in concrete', [
          'Concrete in tension is weak, with a tensile strength of only about a tenth of its compressive strength. Ribbed reinforcing bars take the tension, and the concrete grips them. The grade gives the yield strength, for example 500 MPa.',
          'Bars rust if water and air reach them, and rust takes more room than steel, so it pushes the cover off. The cover is the concrete between the bar and the surface. It protects against corrosion and fire, and the code sets its thickness. A bar weighs d x d / 162 kg per metre, with d in mm, so a bar of 20 mm weighs 2.47 kg/m.',
        ]],
        ['Asphalt', [
          'Asphalt is aggregate coated with bitumen, usually about 5% of the mass of the mix. Bitumen is soft when hot and hard when cold, so the grade is chosen for the climate. A hot road can rut under trucks, and a cold one can crack.',
          'A layer must be laid hot and compacted before it cools, to remove air. A road of 1,000 m, 7 m wide with a layer of 50 mm needs 350 m3. At about 2.4 tonnes per m3, that is 840 tonnes. If the layer is laid too cold, air remains, water gets in and potholes follow within a few seasons.',
        ]],
      ],
      example: 'A mixer truck waits in the sun for two hours at a site with a blocked road. The driver adds water to make the concrete flow again, and three weeks later the cubes show 40% less strength than the order.',
      resources: {
        'ocw-mechanics-materials': 'Look through the notes for the parts on material behaviour and the stress strain curve of steel, and compare it with the behaviour of concrete in this lesson.',
        'nptel-courses': 'Search the course list for a construction materials or concrete technology course and read its outline to see how much testing a full course adds.',
      },
      exercises: [
        ['Calculate the batch for 2 m3 of concrete with 320 kg of cement, a water-cement ratio of 0.55 and a density of 2,400 kg/m3. Use the script.', 'Water 176 litres per m3, aggregate 1,904 kg per m3, and 12.8 bags for 2 m3.'],
        ['A cube of 150 mm breaks at 495 kN. Find its strength and the likely cylinder strength.', 'The cube strength is 22 MPa, and the cylinder strength is about 17.6 MPa.'],
        ['Find a pile of cement bags in a hardware shop. Read the printed information on a bag, write down the type of cement and the storage advice, and look at the stack.', 'You can say how long the bag may be stored, and why bags are stored off the floor and away from walls.'],
      ],
      tools: ['python'],
      otherTools: ['Calculator'],
      skills: ['Concrete mix basics', 'Material tests', 'Material quantities'],
      quiz: [
        { q: 'A mix has 300 kg of cement per m3 and a water-cement ratio of 0.6. How many litres of water does one cubic metre need?', n: 180, tol: 1, unit: 'litres', calc: '0.6 * 300', why: 'The ratio is water divided by cement by mass, so the water is 0.6 x 300 = 180 kg, which is 180 litres.' },
        { q: 'A cube of 150 mm fails at 630 kN. What is its strength?', n: 28, tol: 0.1, unit: 'MPa', calc: '630000 / 150**2', why: 'The area is 22,500 mm2. 630,000 N / 22,500 mm2 = 28 MPa.' },
        { q: 'How much asphalt in tonnes does a layer of 40 mm need on a road of 500 m length and 6 m width? Use 2.4 tonnes per m3.', n: 288, tol: 1, unit: 'tonnes', calc: '500 * 6 * 0.04 * 2.4', why: 'The volume is 500 x 6 x 0.04 = 120 m3, and 120 x 2.4 = 288 tonnes.' },
        { q: 'The mixer truck brings concrete that is stiff. What is the best action?', a: ['Ask for a plasticizer to be added by the supplier, or reject the load', 'Add water on site until it flows', 'Place it anyway and add a thicker cover to the steel'], why: 'Extra water raises the water-cement ratio and lowers strength and durability. A cover does not repair weak concrete. Admixtures that are controlled by the supplier keep the ratio.' },
        { q: 'A slab is left uncovered in hot wind for the first three days. What is the likely result?', a: ['The surface is weak and cracks, even if the cubes are good', 'The slab is stronger, because it dries faster', 'Nothing changes, because the strength depends only on the cement'], why: 'The reaction needs water. A dry surface stops reacting and cracks while shrinking. The cubes were cured in water, so they do not show this damage.' },
      ],
      projects: ['floor-beam-check'],
      completion: ['You can calculate the materials for a small slab and write the batch sheet', 'You can explain why water must not be added on site', 'You scored at least 70% in the assessment'],
      bridge: 'You know the properties of the materials, and now you need to know how large the loads are that these materials have to carry, and how much margin to keep.',
      replaces: [],
    },
    {
      key: 'loads-safety',
      title: 'Combine loads and keep a margin of safety',
      why: 'A design that ignores one kind of load, or counts every load at its best value, can pass all of its calculations and still fail on the first bad day.',
      hours: 8,
      after: ['beam-diagrams', 'construction-materials'],
      objectives: ['Name the kinds of load that act on a building and a bridge', 'Calculate a wind pressure from a wind speed', 'Combine loads with illustrative load factors', 'Explain the difference between strength and serviceability'],
      topics: ['Dead and live load', 'Wind and earthquake', 'Load combinations', 'Allowable stress and limit states', 'Strength and serviceability', 'Codes'],
      terms: {
        'Dead load': 'The weight of the structure and of the fixed parts on it, which never goes away.',
        'Live load': 'The weight of people, furniture and goods, which comes and goes.',
        'Load factor': 'A number above 1 that multiplies a load to allow for the chance that it is larger than expected.',
        'Limit state': 'A condition in which a structure stops doing its job, for example by breaking or by sagging too much.',
        'Characteristic value': 'The load or the strength that the code uses as its basic value, before factors.',
        'Code': 'The rules that a country or an authority sets for design, loads, materials and checks.',
      },
      lesson: [
        ['Kinds of load', [
          'Dead load comes from the structure and everything fixed to it: slab, screed, tiles, walls and pipes. You can calculate it from sizes and unit weights. Live load comes from people, goods and furniture. It is uncertain, so the code gives values for each use. A bedroom, a shop and a library have different values.',
          'Other loads come from the environment. Wind pushes and sucks on walls and roofs. Snow matters in cold regions. Earthquakes shake the ground. Soil and water push on basement walls. Heat changes the length. In a real design these values come from the code and not from this course.',
        ]],
        ['A wind estimate', [
          'Moving air has a pressure when it stops against a wall. The value is 0.5 x density x speed2. Air has a density of 1.2 kg/m3. For a wind of 40 m/s, which is 144 km/h, the pressure is 0.5 x 1.2 x 40 x 40 = 960 Pa, which is 0.96 kN/m2.',
          'A wall of 3 m by 10 m then feels nearly 29 kN. The code multiplies the basic pressure by factors for height, ground roughness, shape and gusts, so the plain value only shows the size. Double the wind speed and the pressure grows four times. That is why storms destroy light roofs.',
        ]],
        ['Load factors and combinations', [
          'In allowable stress design, the stress under the real loads must stay below the strength divided by a factor of safety. In limit state design, each load is multiplied by a factor, and the resistance is reduced by another factor. The unsafe case is a load larger than expected and a member weaker than expected, at the same time.',
          'The factors differ between codes. Here 1.4 for dead and 1.6 for live load serve only as an illustration. A slab with a dead load of 4.0 kN/m2 and a live load of 2.0 kN/m2 has a factored load of 1.4 x 4.0 + 1.6 x 2.0 = 8.8 kN/m2, against 6.0 unfactored. Dead load has the smaller factor because it is better known.',
        ], { lang: 'python', code: `
dead, live = 4.0, 2.0                 # kN/m2, assumed for a floor
gd, gl = 1.4, 1.6                     # illustrative factors, see your code
print("service load :", dead + live, "kN/m2")
print("factored load:", round(gd * dead + gl * live, 2), "kN/m2")
width = 3.0                           # m, tributary width of a beam
print("beam line load:", round((gd * dead + gl * live) * width, 1), "kN/m")
` }],
        ['Strength and comfort', [
          'A structure can fail in two ways. In the strength limit state it breaks or collapses. In the serviceability limit state it stands but is not good to use: the floor sags, bounces, cracks or lets water in. For the second one, loads are used without factors, since we ask what happens in normal use.',
          'A footbridge with a perfect strength check can still shake when people walk in step. People feel vibration far below any danger and refuse to use the bridge.',
        ]],
        ['What a factor does not cover', [
          'Factors cover the normal spread of loads and of material strength. They do not cover a missing load path, a wrong sign, a unit error, a bad weld or a change by the contractor. The answer to such errors is a second check, a clear drawing and an inspection on site.',
          'Keep the order. Find the loads, find their worst combination, find the forces, and only then compare with the strength. A real design needs the national code and a licensed engineer. This course teaches the idea behind the factors, not their values.',
        ]],
      ],
      example: 'A shop owner stores sacks of grain on a floor that the designer planned as an office. The live load was about three times the value for offices, and the beams, which were fine for people, cracked in the middle within a month.',
      resources: {
        'fhwa-structures-training': 'Browse the structures training list to see how many separate topics, such as loads, bridges and inspection, a professional is trained in.',
        'ocw-engineering-mechanics': 'Look for the notes on loads and equilibrium to practise the step from a drawing to a load on one member.',
      },
      exercises: [
        ['Calculate the factored load per metre on a beam that carries a floor with 3.5 kN/m2 dead load and 3.0 kN/m2 live load, with beams 2.5 m apart. Use 1.4 and 1.6.', 'The factored load is 9.7 kN/m2, and per metre of beam 24.25 kN/m.'],
        ['Find the wind pressure for 25 m/s and for 50 m/s. Explain in two sentences why the second is not twice the first.', '0.375 kN/m2 and 1.5 kN/m2. The pressure depends on the square of the speed, so doubling the speed gives four times the pressure.'],
        ['List all loads on your own house roof, with a guess of each size. Note which ones are dead, live and environmental.', 'You list at least four loads and give a rough size of the dead load from the roof thickness.', 'Do not walk on a roof that you have not checked.'],
      ],
      tools: ['python'],
      otherTools: [],
      skills: ['Load estimation', 'Load combinations', 'Limit states'],
      quiz: [
        { q: 'A wind of 30 m/s blows against a wall. What is the basic pressure with air density 1.2 kg/m3?', n: 0.54, tol: 0.01, unit: 'kN/m2', calc: '0.5 * 1.2 * 30**2 / 1000', why: 'Pressure = 0.5 x 1.2 x 900 = 540 Pa, which is 0.54 kN/m2. Codes then add factors for height, shape and gusts.' },
        { q: 'A beam carries a dead load of 12 kN/m and a live load of 8 kN/m. With factors 1.4 and 1.6, what is the factored load?', n: 29.6, tol: 0.1, unit: 'kN/m', calc: '1.4 * 12 + 1.6 * 8', why: '1.4 x 12 = 16.8 and 1.6 x 8 = 12.8, and the sum is 29.6 kN/m.' },
        { q: 'A flat roof of 150 m2 carries 0.5 kN/m2 of water after a storm because the drain is blocked. What is the load in kN?', n: 75, tol: 0.5, unit: 'kN', calc: '150 * 0.5', why: 'The load is the pressure times the area. A roof that carries water sags, the sag collects more water, and so on, which is called ponding.' },
        { q: 'Why does the code give a larger load factor to the live load than to the dead load?', a: ['The live load is less certain than the dead load', 'The live load always acts on the full structure', 'The live load is heavier than the structure itself'], why: 'Dead load comes from known sizes and unit weights. People and goods vary a lot and can exceed the value that the code expects. Live loads are not always heavier.' },
        { q: 'Which failure belongs to the serviceability limit state?', a: ['A floor that sags enough to crack the tiles, but does not collapse', 'A column that crushes under the load of a storey', 'A beam that breaks in bending at its middle'], why: 'Serviceability covers comfort and use. A broken column or beam is a loss of strength, which is a different limit state.' },
      ],
      projects: ['floor-beam-check'],
      completion: ['You can list the loads on a small building and give a rough size for each', 'You can explain what a load factor covers and what it does not cover', 'You scored at least 70% in the assessment'],
      bridge: 'With forces, stresses, materials and loads in hand, the ground is next, because every load that you have found ends in the soil.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'model-truss-test', title: 'Predict, build and break a small model truss', hours: 14,
      problem: 'You design a truss of wooden sticks with a span of about 500 mm and predict the load at which it fails. Then you build it, load it step by step and compare the result with your prediction.',
      useCase: 'Engineers test models and parts before they trust a design, and they compare every test with the prediction to learn where the calculation was wrong.',
      skills: ['Truss analysis', 'Buckling', 'Testing and comparing'], tools: ['python'], otherTools: ['Wooden sticks or bamboo skewers', 'Wood glue', 'Kitchen scale', 'Sand and a bucket'],
      materials: 'About 40 flat wooden sticks or 60 bamboo skewers, wood glue, a kitchen scale that reads to 1 g, a bucket with a handle, dry sand or water, string, and two tables or stacks of books of equal height as supports. Total cost is low, and you can reuse the sticks from fruit ice-creams.',
      requires: ['trusses', 'stress-strain'],
      steps: [
        ['Test the sticks', 'Push single sticks of 100 mm and of 200 mm length against the kitchen scale until they bend. Write down the force at which each bends. Test five sticks of each length and keep the lowest value.'],
        ['Choose the shape', 'Draw a triangular truss with a span of 500 mm and a height of 250 mm, or a Warren truss with five or more triangles. Each stick must lie in a straight line from joint to joint. Write down the length of every member.'],
        ['Calculate the member forces', 'Assume a load of 10 N at the middle joint of the bottom chord. Calculate each member force with the method of joints, and check two of them with a section. Write the results in a table with tension or compression.'],
        ['Predict the failure', 'For each compression member, find the load at which it would reach its bending force from the first step. Scale it to the load on the truss. The smallest result is your predicted failure load, and the member that goes first.'],
        ['Build the truss', 'Glue the sticks in a flat frame with overlaps at the joints of about 20 mm. Let the glue harden for a day. Build a second frame if you want to test one in each direction, and tie the two frames together with cross bars.'],
        ['Load it step by step', 'Place the truss on the supports, hang the bucket at the middle joint, and add 100 g of sand at a time. Wait 10 seconds after each step, measure the sag with a ruler and write down the weight.'],
        ['Find what failed', 'Photograph the broken truss. Identify which member or joint failed first, and say whether it was the member that you predicted. Weigh the sand and calculate the total force with 9.81 m/s2.'],
        ['Report the difference', 'Calculate the ratio of the real load to the predicted load. Give two reasons for the difference, such as glue joints, the straightness of the sticks and the fact that joints were not pins.'],
      ],
      deliverables: ['A drawing with all member lengths and the table of member forces', 'The predicted and the real failure load with photos of the failure', 'A one-page report with the ratio and two reasons for the difference'],
      expected: 'Most trusses fail at a compression member or at a glued joint. A real load of 50% to 150% of the prediction is common for a first test. Your report matters more than the number.',
      rubric: [
        ['Analysis', 30, 'All member forces are correct and agree between method of joints and method of sections'],
        ['Prediction', 25, 'The prediction uses measured stick strength, and the critical member is named'],
        ['Test', 25, 'The load increases in small steps, and the sag and weight are recorded at each step'],
        ['Comparison', 20, 'The difference between the prediction and the result is given as a ratio and explained with causes that can be checked'],
      ],
      mistakes: ['Joints where sticks cross without a proper overlap, which fail at the glue before the sticks. Check the joints before loading', 'Loading one side more than the other, so the truss twists. Hang the bucket exactly in the middle plane', 'Predicting with the tension strength of the stick for a member that is really in compression. Check the sign of every member'],
      extensions: ['Change the shape and test again to see which gives the best strength per gram of sticks', 'Add a brace against sideways buckling and measure how much the failure load rises'],
      documentation: 'Photograph the truss before the test, at half of the load and after failure. Keep your table of readings.',
      portfolio: 'Show the drawing, the prediction and the photo of the failure side by side. Honest differences are a strength.',
      interview: 'Explain how your test sticks gave the design value, which member you expected to fail first, and what happened.',
      safety: 'Wear safety glasses, because sticks splinter when they break. Keep hands and feet away from the area under the load, and use a light weight of sand and not stones or bricks.',
    },
    {
      key: 'floor-beam-check', title: 'Check the beams of a small storeroom floor', hours: 12,
      problem: 'A family wants to turn a room of 4 m by 5 m into a storeroom with a floor of timber boards on parallel beams. You find the loads, the moments and the shear forces, and you check which beam sizes would be enough in stress and in sag.',
      useCase: 'Homeowners and small contractors often reuse a room for a heavier use. An engineer first checks the beams in exactly this way, before any person stores goods on the floor.',
      skills: ['Load estimation', 'Beam analysis', 'Python', 'Checking and reporting'], tools: ['python'], otherTools: ['Tape measure'],
      materials: 'A floor plan with a room of 4 m by 5 m, beams that span 4 m and stand at 0.6 m spacing, boards of 25 mm and a storage load. For the exercise assume a timber with a bending strength of 8 MPa and a modulus of elasticity of 10,000 MPa. A real timber grade and the real allowable values come from the supplier and from the national code.',
      requires: ['beam-diagrams', 'construction-materials', 'loads-safety'],
      steps: [
        ['Fix the data', 'Write the span of the beams, their spacing, the board thickness, and the unit weight of the timber, taken as 6 kN/m3. Choose a live load of 5 kN/m2 for storage as an assumption, and note that a real code value must be used for a real job.'],
        ['Find the line load', 'Calculate the dead load of the boards and of the beams per square metre. Add the live load. Multiply by the beam spacing to get the load per metre on one beam.'],
        ['Draw the diagrams', 'Calculate the reactions, the shear force and the moment for one beam. Use the script from the module and mark the largest moment and the largest shear force.'],
        ['Check bending', 'For a rectangular beam of 50 mm by 150 mm, find S and the edge stress. Compare it with the assumed allowable stress of 8 MPa. Here you use the loads without factors, because 8 MPa is already an allowable value.'],
        ['Check the sag', 'Calculate the sag with unfactored loads and compare it with span divided by 360. Do the same for the live load alone.'],
        ['Search for sizes', 'Write a loop over widths of 50, 75 and 100 mm and depths from 100 to 300 mm in steps of 25 mm. Print every size that passes both checks, ordered by the cross-section area.'],
        ['Look at the support', 'Find the reaction at the end of one beam and the pressure on the wall under it if the bearing length is 100 mm. Compare it with the strength of the wall material, which you must find or assume.'],
        ['Write the report', 'Write one page with the data, the results, the passing sizes and a list of everything you have not checked, such as the wall, vibration, fire and the connections.'],
      ],
      deliverables: ['A script with inputs and checks', 'A table of passing sizes ordered by area', 'A one-page report with assumptions and a list of unchecked items'],
      expected: 'With a live load of 5 kN/m2, a beam of 50 mm by 150 mm fails badly in bending and in sag. A width of 100 mm needs a depth of about 225 mm or more, and a width of 50 mm needs almost 300 mm. The result changes much with the spacing, and you should be able to say how much.',
      rubric: [
        ['Loads', 25, 'Every load has a source or is marked as an assumption, and the line load is correct'],
        ['Diagrams and checks', 30, 'Reactions, shear force and moment agree with the hand calculation of one beam'],
        ['Search and result', 25, 'The script prints only sizes that pass both checks, and the first one is verified by hand'],
        ['Report', 20, 'It lists what has not been checked, and says clearly that a licensed engineer must approve the real floor'],
      ],
      mistakes: ['Using millimetres for the sizes and metres for the span in one formula. Write the units in the variable names', 'Forgetting the weight of the beam and boards, which can be a third of the total in a light floor', 'Using factored loads for the sag check. Serviceability uses the real loads'],
      extensions: ['Change the beam spacing to 0.4 m and 0.8 m and plot the smallest passing area against the spacing', 'Add a second span with a middle support and discuss why its reactions cannot be found with three equations'],
      documentation: 'Keep the assumption list at the top of the report, and give the date and your version of the script.',
      portfolio: 'Show the table of sizes and one drawing of the diagrams. Say what you did not check.',
      interview: 'Be ready to explain why the deepest beam is not always the cheapest choice, and what a reviewer should check next.',
      safety: 'This is a calculation exercise. Never load a real floor because of a student calculation. Real floors need a licensed engineer, the national code and an inspection of the beams and walls.',
    },
  ],
};
