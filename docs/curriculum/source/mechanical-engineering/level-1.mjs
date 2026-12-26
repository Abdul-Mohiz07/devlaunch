export default {
  goal: 'You can find the forces on a resting part, choose a material for it, model it in FreeCAD, put it on a clear drawing and predict how a machine starts, moves and stops.',
  modules: [
    {
      key: 'statics',
      title: 'Find the forces that keep things still',
      why: 'Every strength calculation starts with the forces on the part, and a wrong force makes all later work worthless.',
      hours: 12,
      after: ['estimate-python'],
      objectives: ['Draw a free body diagram with every force and support', 'Solve a flat problem with the three equations of equilibrium', 'Solve the same problem as a matrix in Python', 'Decide whether friction holds a part'],
      topics: ['Free body diagrams', 'Supports and reactions', 'Equilibrium of forces and moments', 'Linear equations in Python', 'Friction'],
      terms: {
        'Free body diagram': 'A drawing of one part alone, with an arrow for every force that acts on it.',
        'Reaction': 'The force or moment with which a support answers the load.',
        'Equilibrium': 'The state in which all forces and all moments add up to zero, so the part stays at rest.',
        'Pin': 'A support that stops movement in all directions but lets the part turn.',
        'Fixed support': 'A support that stops movement and rotation, such as a weld to a stiff wall.',
        'Coefficient of friction': 'The largest friction force divided by the force that presses the surfaces together.',
      },
      lesson: [
        ['Cut the part free', [
          'Draw the part alone. Wherever you removed a neighbour, draw the force with which that neighbour acted. This picture is the free body diagram, and most mistakes in mechanics are made here.',
          'Each kind of support gives its own arrows. A rope can only pull along its own direction. A smooth floor can only push at a right angle. A pin gives two unknown forces, one horizontal and one vertical. A fixed support gives both forces and also a moment. Add the weight of the part at its centre of gravity.',
        ]],
        ['Three equations for a flat problem', [
          'A part at rest does not move sideways, does not move up or down, and does not turn. So the horizontal forces add up to zero, the vertical forces add up to zero, and the moments around any point add up to zero.',
          'A shelf board of 1.2 m rests on two brackets at its ends. A box of 20 kg stands 0.3 m from the left end. The box weighs 196 N. Take moments around the left bracket, because its unknown force then has no arm and drops out: right force x 1.2 = 196 x 0.3, so the right bracket carries 49 N. The left one carries the rest, 147 N.',
        ]],
        ['A flat rope is a dangerous rope', [
          'A horizontal arm, 1.0 m long, is pinned to a wall. A rope runs from its outer end up to the wall and makes an angle of 30 degrees with the arm. A load of 500 N hangs at the end. Only the vertical part of the rope force can hold the load, so T x sin 30 = 500 and T = 1,000 N. The rope feels twice the load.',
          'Lower the angle to 10 degrees, and the rope force rises to 2,879 N. When somebody shortens the slings of a lift, the angle gets flatter. The slings can then break under a load that they carried yesterday.',
        ]],
        ['Give the equations to the computer', [
          'Now the load moves inwards to 0.6 m from the wall. Three things are unknown: the rope force T and the two pin forces Hx and Hy. Write one row for each equation and one column for each unknown. The right side holds the known load.',
          'The program prints 600 N for the rope. The wall pushes the arm outwards with 520 N and upwards with 200 N. Check it by hand: 600 x sin 30 is 300, and 300 + 200 is 500. A frame with 40 unknowns works in the same way.',
        ], { lang: 'python', code: `
import numpy as np
s, c = np.sin(np.radians(30)), np.cos(np.radians(30))
load, x = 500, 0.6
#              T      Hx  Hy
A = np.array([[-c,     1,  0],    # horizontal forces
              [ s,     0,  1],    # vertical forces
              [ s*1.0, 0,  0]])   # moments around the wall pin
b = np.array([0, load, load * x])
for name, value in zip(["T", "Hx", "Hy"], np.linalg.solve(A, b)):
    print(name, round(value), "N")
` }],
        ['Will it slide?', [
          'Friction holds until it reaches its limit, which is the coefficient of friction times the normal force. A crate of 50 kg stands on a ramp of 20 degrees with a coefficient of 0.3. Its weight is 490 N. Along the ramp gravity pulls with 490 x sin 20 = 168 N. Friction can give at most 0.3 x 490 x cos 20 = 138 N.',
          'So the crate slides, and you need at least 30 N to hold it. Notice that the mass cancels when you compare the two: the crate stays only if tan of the angle is below the coefficient. Oil, dust or vibration lowers the coefficient, so never let friction alone hold something above people.',
        ]],
      ],
      example: 'A technician hangs a chain hoist in the middle of a nearly flat steel cable between two columns. The cable force is many times the load, and the columns bend inwards before the motor leaves the floor.',
      resources: {
        'engineering-statics': 'Read the parts on free body diagrams and rigid body equilibrium, and use the interactive figures to move loads around.',
        'openstax-physics': 'Use the part on static equilibrium for more solved examples with ladders and beams.',
      },
      exercises: [
        ['Draw the free body diagram of a ladder that leans against a smooth wall and stands on a rough floor, with a person on it.', 'You have five arrows: person, ladder weight, wall force, floor force upwards and floor friction. There is no friction at the wall.'],
        ['Move the box on the shelf to 0.9 m from the left end, and add a board mass of 6 kg. Find both reactions.', 'Right 176.6 N, left 78.5 N. Together they are 255 N, the weight of both.', 'The weight of the board acts at 0.6 m.'],
        ['Change the program so that it prints the rope force for angles from 10 to 80 degrees with the load at the outer end.', 'At 30 degrees you get 1,000 N, at 10 degrees 2,879 N, and near 80 degrees little more than the load.'],
        ['Put a book on a tilted board and raise the board slowly until the book slides. Measure height and length, and calculate the coefficient of friction.', 'Three trials give values within about 0.05 of each other.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Free body diagrams', 'Equilibrium', 'Matrix equations in Python'],
      quiz: [
        { q: 'A board of 2.0 m rests on supports at both ends. A load of 600 N stands 0.5 m from the left end. How large is the force at the right support? Ignore the board weight.', n: 150, tol: 2, unit: 'N', calc: '600 * 0.5 / 2.0', why: 'Moments around the left end: R x 2.0 = 600 x 0.5, so R = 150 N. The left support carries 450 N.' },
        { q: 'A rope holds a load of 800 N at the end of a pinned horizontal arm. The rope makes 25 degrees with the arm. How large is the rope force?', n: 1893, tol: 20, unit: 'N', calc: '800 / sin(radians(25))', why: 'Only the vertical part holds the load: T = 800 / sin 25 = 1,893 N, more than twice the load.' },
        { q: 'Why do you often take moments around a support?', a: ['Its unknown forces have no arm there and drop out', 'The part can only turn around its supports, never around another point', 'The moments of the loads are zero at a support'], why: 'Equilibrium holds around every point. A support is only convenient, because unknown forces through that point give no moment.' },
        { q: 'A crate stays at rest on a ramp. You put a second, equal crate into it, so the mass doubles. What happens?', a: ['It stays, because pull and friction both double', 'It slides, because the pull along the ramp has doubled', 'It stays only if the coefficient of friction doubles too'], why: 'Both the pull and the largest friction grow with the weight. The limit depends on the angle and the coefficient only.' },
        { q: 'You replace a hinge at a wall by a weld on a stiff plate. Which unknown do you add to the diagram?', a: ['A moment', 'A second vertical force', 'A friction force along the wall'], why: 'A weld also stops rotation, so it can answer with a moment in addition to the two forces of a hinge.' },
      ],
      projects: ['hoist-forces'],
      completion: ['Your diagram of the ladder has all five forces', 'Your program agrees with a hand calculation to within 1 N', 'You scored at least 70% in the assessment'],
      bridge: 'You know which force a part carries, but not yet whether its material can stand it.',
      replaces: [],
    },
    {
      key: 'stress-materials',
      title: 'See how materials stretch, yield and break',
      why: 'The same force that leaves a steel rod untouched can bend an aluminium one or snap a plastic one.',
      hours: 10,
      after: ['statics'],
      objectives: ['Calculate stress, strain and extension of a rod', 'Read stiffness, yield strength and tensile strength from a test', 'Compare materials for the same task by mass and stretch', 'Estimate stress from blocked thermal expansion'],
      topics: ['Normal stress and strain', "Young's modulus", 'Tensile test', 'Ductile and brittle materials', 'Factor of safety', 'Thermal expansion'],
      terms: {
        'Strain': 'The change of length divided by the original length, without a unit.',
        "Young's modulus": 'Stress divided by strain in the elastic range. It measures how stiff a material is.',
        'Elastic': 'A part is elastic when it returns to its old shape after the load is gone.',
        'Tensile strength': 'The highest stress, based on the original area, that a test bar reaches before it breaks.',
        'Ductile': 'A ductile material deforms a lot before it breaks, and so gives a warning.',
        'Brittle': 'A brittle material breaks suddenly, almost without deformation.',
      },
      lesson: [
        ['Force shared by an area', [
          'A tie rod with a diameter of 10 mm pulls with 12,000 N. Its area is pi / 4 x 10 x 10 = 78.5 mm2. Each square millimetre carries 12,000 / 78.5 = 153 N, so the stress is 153 N/mm2, or 153 MPa. A rod with double the diameter has four times the area and a quarter of the stress.',
          'Stress lets you compare a paper clip with a bridge cable. The material does not know how large the part is. It only feels how much force each square millimetre must pass on.',
        ]],
        ['Everything stretches', [
          "Steel looks rigid, but it acts like a very stiff spring. Its Young's modulus is about 210,000 MPa. Divide the stress by it and you get the strain: 153 / 210,000 = 0.00073. A rod of 2 m becomes longer by 0.00073 x 2,000 = 1.5 mm.",
          'An aluminium rod with the same size and load stretches three times as much, because its modulus is only about 70,000 MPa. Remember one surprising fact: cheap and expensive steels have nearly the same modulus. A stronger steel does not make a part stiffer. Only a larger or better shape does.',
        ]],
        ['What a test bar tells you', [
          'A testing machine pulls a round bar until it breaks and records force and extension. At first both rise together along a straight line. Then the force stays almost the same while the bar gets longer: it yields. After that the force climbs again to a maximum, the bar becomes thin at one place, and it breaks.',
          'The program reads such a test. The straight part gives a modulus of 210 GPa, the yield strength is 242 MPa, the tensile strength 363 MPa, and the bar was 26% longer at the end. This is an ordinary ductile structural steel. Cast iron or glass would break at the end of the straight line, without any warning.',
        ], { lang: 'python', code: `
import numpy as np
area = np.pi / 4 * 10**2            # mm2, bar diameter 10 mm
length = 50                         # mm, measured part of the bar
force = np.array([0, 6, 12, 18, 19, 24, 28.5, 26]) * 1000        # N
stretch = np.array([0, .0182, .0364, .0546, 0.9, 4.0, 9.0, 13.0])  # mm
stress, strain = force / area, stretch / length
print("modulus ", round(np.polyfit(strain[:4], stress[:4], 1)[0] / 1000), "GPa")
print("yield   ", round(stress[4]), "MPa")
print("tensile ", round(stress.max()), "MPa")
print("stretch at break", round(strain[-1] * 100), "%")
` }],
        ['Compare materials for one job', [
          'A rod of 1 m must carry 10,000 N with a factor of safety of 2 against yielding. The allowed stress is the yield strength divided by 2. This fixes the area, and the area fixes mass and stretch.',
          'The aluminium alloy 6061-T6 needs a third of the mass of the simple steel S235. But it stretches three times as much. The stronger steel S355 saves mass too, and pays with more stretch. No material is best. First ask whether mass, stretch, price or rust matters most.',
        ], { lang: 'python', code: `
force, factor, length = 10_000, 2, 1000          # N, -, mm
materials = {                 # yield MPa, modulus MPa, density kg/m3
    "S235":    (235, 210_000, 7850),
    "S355":    (355, 210_000, 7850),
    "6061-T6": (240,  70_000, 2700),
}
for name, (strength, modulus, density) in materials.items():
    area = force * factor / strength
    mass = area * length * 1e-9 * density
    stretch = force * length / (modulus * area)
    print(f"{name:8} {area:5.1f} mm2 {mass:6.3f} kg {stretch:5.2f} mm")
` }],
        ['Heat loads a part too', [
          'Steel grows by about 0.000012 of its length for each degree. A steam pipe of 10 m that warms up by 40 degrees becomes 4.8 mm longer. That sounds harmless. Now clamp both ends so that it cannot grow. The blocked strain is 0.000012 x 40 = 0.00048, and the stress is 0.00048 x 210,000 = 101 MPa.',
          'The length has vanished from the result. Even a short clamped pipe feels this stress. That is why long pipes have bends or bellows, and why one bearing of a shaft must be free to slide.',
        ]],
      ],
      example: 'A buyer replaces a mild steel lever by the same shape in high-strength steel because it bent too much in use. It still bends just as far, since both steels have the same modulus.',
      resources: {
        'ocw-mechanics-materials': 'Use the lecture notes on uniaxial loading and the first assignments for more practice with stress and strain.',
        'openstax-physics': 'Read the part on stress, strain and elastic modulus for the basic definitions.',
      },
      exercises: [
        ['A rod of 8 mm diameter and 1.5 m length carries 5 kN. Calculate stress and extension for steel and for aluminium.', 'The stress is 99.5 MPa in both. Steel stretches 0.71 mm, aluminium 2.13 mm.'],
        ['Add a material of your choice to the comparison program, with values from a data sheet. Say in two sentences when you would use it.', 'You named the source of the data, and the units are MPa and kg/m3.'],
        ['Hang a water bottle on a rubber band. Measure the length with 0.5, 1.0 and 1.5 litres. Is the band elastic, and is the line straight?', 'Your chart shows three points. The band returns nearly to its first length, but the line is usually curved.'],
        ['Find the temperature rise at which a clamped S235 bar begins to yield.', 'About 93 degrees.', 'Set 210,000 x 0.000012 x rise equal to 235.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Stress and strain', 'Material selection', 'Reading test data'],
      quiz: [
        { q: 'A flat bar of 30 mm x 5 mm is pulled with 24 kN. How large is the stress?', n: 160, tol: 2, unit: 'MPa', calc: '24000 / (30 * 5)', why: 'Area = 150 mm2, so 24,000 / 150 = 160 N/mm2 = 160 MPa.' },
        { q: 'A steel wire of 3 m length feels a stress of 140 MPa. By how much does it stretch? Use a modulus of 210,000 MPa.', n: 2, tol: 0.05, unit: 'mm', calc: '140 / 210000 * 3000', why: 'Strain = 140 / 210,000 = 0.000667. Times 3,000 mm this is 2.0 mm.' },
        { q: 'A steel shelf sags too much, but nothing yields. What helps?', a: ['A higher section of the same steel', 'A steel with double the yield strength in the same shape', 'A heat treatment that makes the same shelf harder'], why: 'Sagging depends on the modulus and the shape. Stronger or harder steel has nearly the same modulus.' },
        { q: 'Two bars have the same tensile strength. One stretches 25% before it breaks, the other 1%. Which one do you choose for a tow hook, and why?', a: ['The first, because it bends visibly before it fails', 'The second, because it stays straight and is therefore stronger', 'Either, because the tensile strength decides alone'], why: 'A tow hook gets jerks and overload. A ductile hook deforms and warns, a brittle one flies off without a sign.' },
        { q: 'A clamped steel rail heats up by 30 degrees. How large is the compressive stress? Use 0.000012 per degree and 210,000 MPa.', n: 75.6, tol: 1, unit: 'MPa', calc: '210000 * 0.000012 * 30', why: 'Blocked strain times modulus: 0.00036 x 210,000 = 75.6 MPa, for a rail of any length.' },
      ],
      projects: ['wall-bracket'],
      completion: ['You can explain why a stronger steel is not a stiffer steel', 'Your comparison program contains at least four materials', 'You scored at least 70% in the assessment'],
      bridge: 'Size and material of a simple part are clear, so now you give the part an exact shape in a CAD program.',
      replaces: [],
    },
    {
      key: 'cad-parts',
      title: 'Model a part in FreeCAD that survives changes',
      why: 'Designs change ten times before they are made, and a good model follows each change in seconds.',
      hours: 12,
      after: ['stress-materials'],
      objectives: ['Build a part from sketches, pads and holes', 'Constrain a sketch until nothing can move by accident', 'Control the sizes from a spreadsheet', 'Check a model with its volume and mass'],
      topics: ['Parametric modelling', 'Sketch constraints', 'Pads, pockets and holes', 'Spreadsheet parameters', 'Volume and mass check'],
      terms: {
        'Parametric model': 'A model that is stored as a list of steps with sizes, so that a changed size rebuilds the shape.',
        'Sketch': 'A flat outline on a plane from which a solid is made.',
        'Constraint': 'A rule in a sketch, such as horizontal, equal, or 80 mm long.',
        'Pad': 'A FreeCAD step that pulls a sketch out into a solid.',
        'Pocket': 'A FreeCAD step that cuts the shape of a sketch out of a solid.',
        'Degree of freedom': 'One independent way in which something can still move or change.',
      },
      lesson: [
        ['A model is a recipe', [
          'You can draw a box with a mouse and stretch it until it looks right. Such a model is useless the next day, when the plate must become 2 mm thicker. FreeCAD stores a recipe instead: draw this rectangle, pull it 6 mm out, drill two holes, round the corners. Change one number in the recipe, and the program cooks the part again.',
          'Our example is a mounting plate of 80 x 50 x 6 mm with two holes of 9 mm for M8 bolts. The holes sit 25 mm from the lower edge and 15 mm from each side. The corners are rounded with 5 mm.',
        ]],
        ['Leave no freedom in the sketch', [
          'Open the workbench Part Design, create a body and a new sketch on the XY plane, and draw a rectangle. It still has four degrees of freedom: width, height, and its place in two directions. Make it symmetric around the origin. This removes two. Set the width to 80 and the height to 50. This removes the last two.',
          'FreeCAD now shows the sketch in green, which means fully constrained. A sketch in another colour can still shift without warning when you edit something else. Prefer rules such as symmetric, equal and vertical to many single dimensions, because they describe your intention.',
        ]],
        ['Build the plate step by step', [
          'Close the sketch and pad it by 6 mm. Make a second sketch, also on the XY plane, and place two circles symmetric to the vertical axis with a distance of 50 mm. Use the Hole tool with a diameter of 9 mm through everything, and tick Reversed if it cuts into empty space. Add the fillets of 5 mm last.',
          'Now add a spreadsheet to the document. Write 6 in a cell and give the cell the alias thickness. In the length field of the pad, type an equals sign and enter Spreadsheet.thickness. From now on one table controls the part. Put sketches on the fixed planes of the body where you can. A sketch on a model face may lose its place when an earlier step changes that face.',
        ]],
        ['Describe the same plate as a script', [
          'FreeCAD can also run Python. You find the console in the View menu under Panels. This script makes the same plate, and it is not run here because it needs FreeCAD. Scripts pay off when you need the same part in twenty sizes.',
        ], { lang: 'python', run: false, code: `
import FreeCAD as App
import Part

plate = Part.makeBox(80, 50, 6)
upright = [e for e in plate.Edges
           if abs(e.Vertexes[0].Z - e.Vertexes[1].Z) > 1]
plate = plate.makeFillet(5, upright)
for x in (15, 65):
    hole = Part.makeCylinder(4.5, 6, App.Vector(x, 25, 0))
    plate = plate.cut(hole)
Part.show(plate)
print(round(plate.Volume, 1), "mm3")
` }],
        ['Check the volume by hand', [
          'A model can look right and be wrong. So compare its volume with a short calculation: box minus two cylinders minus the four small corners that the fillets removed. The plate has 23,108 mm3. In steel that is 181 g, in aluminium 62 g.',
          'If FreeCAD shows another number, something is missing. A difference of 382 mm3 is one forgotten hole. If the mass is wrong by a factor of 1,000, the density was entered in the wrong unit. Make this check a habit, because the purchasing department and the machine builder both rely on the mass.',
        ], { lang: 'python', code: `
from math import pi
box = 80 * 50 * 6
hole = pi * 4.5**2 * 6
corners = (4 - pi) * 5**2 * 6
volume = box - 2 * hole - corners
print(round(volume), "mm3, one hole is", round(hole), "mm3")
for name, density in [("steel", 7.85), ("aluminium", 2.70)]:
    print(name, round(volume / 1000 * density), "g")
` }],
      ],
      example: 'A customer asks for the plate with a third hole and 8 mm thickness while still on the phone. With a constrained model and a spreadsheet, the new mass is known before the call ends.',
      resources: {
        'freecad-docs': 'Follow the beginner tutorial for Part Design, then look up each constraint that you do not know yet.',
        'ocw-cad': 'See how different modelling and production tools fit together after you finished your first own part.',
      },
      exercises: [
        ['Model the mounting plate with a spreadsheet for width, height, thickness and hole diameter.', 'The volume is 23,108 mm3. After you change the thickness to 8 mm, it is 30,810 mm3, without any error in the tree.'],
        ['Delete one dimension of your first sketch and drag a corner with the mouse. Then add the dimension again.', 'You saw the colour change and the free corner move, and the sketch is green at the end.'],
        ['Model an angle bracket: two legs of 60 x 40 x 5 mm at a right angle, with two holes of 6.6 mm in each leg.', 'Without holes and fillets the volume is 23,000 mm3, because the corner is shared by both legs.', 'Draw the L shape as one sketch and pad it by 40 mm.'],
      ],
      tools: ['freecad', 'python'],
      skills: ['Parametric CAD', 'FreeCAD Part Design', 'Model checking'],
      quiz: [
        { q: 'A rectangle in a sketch is symmetric around the origin and has no dimensions yet. How many degrees of freedom are left?', n: 2, tol: 0, unit: '', calc: '4 - 2', why: 'A free rectangle has four: width, height and two for its place. The symmetry fixes the place, so width and height remain.' },
        { q: 'You make the plate 8 mm thick, and the rounded edges disappear with an error. Which habit avoids this best?', a: ['Put fillets at the end of the tree and sketches on fixed planes', 'Draw all fillets into the first sketch and never change a size', 'Export the part as a mesh before each change'], why: 'Steps that depend on faces and edges break when these change. A mesh has no recipe at all, so it cannot follow a change.' },
        { q: 'Your model of a steel plate has 15,700 mm3. What is its mass with 7.85 g/cm3?', n: 123.2, tol: 1.5, unit: 'g', calc: '15700 / 1000 * 7.85', why: '15,700 mm3 are 15.7 cm3, because one cm3 has 1,000 mm3. Times 7.85 this gives 123 g.' },
        { q: 'Two holes must always have the same diameter. What is the best way to model this?', a: ['One dimension and the constraint "equal"', 'The same number typed into both circles', 'A note in the title block of the drawing'], why: 'With "equal" the second hole follows the first. Two typed numbers will differ after the first hasty change.' },
        { q: 'A sketch looks perfect but is not fully constrained. Why is this a problem?', a: ['A later edit can move lines without a warning', 'The program refuses to make a solid out of it', 'The part gets a wrong material density'], why: 'FreeCAD makes a solid from an open sketch without complaint. The danger is the silent change afterwards.' },
      ],
      projects: ['wall-bracket'],
      completion: ['Your plate changes its thickness from the spreadsheet', 'Every sketch in your model is fully constrained', 'You scored at least 70% in the assessment'],
      bridge: 'The model exists only on your screen, so the next step is a drawing from which another person can make the part.',
      replaces: ['me-m1'],
    },
    {
      key: 'drawings',
      title: 'Make a drawing that a workshop can use',
      why: 'A part is made from the drawing and not from your intention, and whatever is missing on it will be guessed.',
      hours: 10,
      after: ['cad-parts'],
      objectives: ['Read and arrange views in first-angle and third-angle projection', 'Place dimensions from a datum so that errors do not add up', 'Choose sections, thread and surface symbols', 'Check a drawing before you release it'],
      topics: ['Projection methods', 'Dimensioning', 'General tolerances', 'Sections', 'Threads and surface finish', 'Title block'],
      terms: {
        'View': 'A flat picture of the part from one direction, without perspective.',
        'Projection': 'The rule that says where each view is placed on the sheet.',
        'Datum': 'The edge, face or axis from which other sizes are measured.',
        'Tolerance': 'The allowed difference between the size on the drawing and the size of the real part.',
        'Section': 'A view of the part as if it were cut open, with the cut faces hatched.',
        'Title block': 'The table on a drawing with name, number, material, scale and general rules.',
      },
      lesson: [
        ['The drawing is the contract', [
          'The 3D model shows the perfect shape. A drawing says more: which sizes matter, how far they may be off, which material is ordered and how smooth a face must be. If the delivered part differs, both sides look at the drawing to see who pays.',
          'So a drawing must allow only one meaning. The person at the machine may work in another town and in another language. Ask for every size: can it be read, and can it be measured?',
        ]],
        ['Know where the top view belongs', [
          'Choose the front view so that it shows the most typical outline. Most parts need two or three views. In first-angle projection, common in Europe and South Asia, the view from above stands below the front view. In third-angle projection, common in the USA, the view from above stands above it.',
          'Mixing them up gives you a mirrored part, which is scrap. Therefore each drawing carries a small symbol of a cut cone that shows the method. In FreeCAD you set the method in the workbench TechDraw, and it arranges the views for you. Hidden edges are thin dashed lines, and centre lines are long and short dashes.',
        ]],
        ['Measure from one edge', [
          'Four holes sit in a row, each 40 mm from the last. You could write 40 four times. If a size has no tolerance of its own, the general tolerance in the title block applies. For the class "medium" of ISO 2768, a length between 30 and 120 mm may be off by 0.3 mm. In a chain these errors add up.',
          'The program compares both ways. At the fourth hole the chain allows an error of 1.2 mm, while one dimension of 160 mm from the edge allows 0.5 mm. Measure from the face that touches the neighbouring part, because this face decides whether the bolts fit.',
        ], { lang: 'python', code: `
def medium(size):          # general tolerance, ISO 2768 class m, in mm
    for limit, tol in [(6, .1), (30, .2), (120, .3), (400, .5), (1000, .8)]:
        if size <= limit:
            return tol

for n in range(1, 5):
    chain = n * medium(40)
    datum = medium(n * 40)
    print(f"hole {n} at {n*40:3} mm: chain +-{chain:.1f}, datum +-{datum:.1f}")
` }],
        ['Show the inside and the surface', [
          'A valve body with inner channels becomes a mess of dashed lines. Cut it in your mind instead, and draw the cut faces with thin sloped lines. Letters and arrows in another view show where the cut runs. Shafts, bolts and ribs are not hatched when you cut them lengthwise, so that the reader sees them as solid parts.',
          'Some signs save many words. The sign for diameter stands before 9 for a round hole. M8 is a metric thread with an outer diameter of 8 mm. R5 is a radius. Ra 3.2 limits the average roughness to 3.2 micrometres, a usual value for a milled face. Ask for a finer finish only where a seal or a bearing needs it, because every step finer costs machine time.',
        ]],
        ['Fill in the title block, then check', [
          'The title block of our plate could say: mounting plate, number 1001, revision A, S235JR, scale 1:1, millimetres, ISO 2768-m, sharp edges removed. Without the material the drawing is useless. Without a revision letter somebody will make an old version.',
          'Print the sheet and take a red pencil. Rebuild the part in your mind from the first cut to the last hole. Mark each size that you need and do not find, and each size that appears twice. Then give the sheet to somebody who has never seen the part, and listen to the questions.',
        ]],
      ],
      example: 'A batch of 200 brackets arrives mirrored. The drawing had no projection symbol, and the supplier in another country read it in the way that is usual there.',
      resources: {
        'freecad-docs': 'Read about the TechDraw workbench: how to insert a page, views, dimensions and a section.',
        'ocw-manufacturing': 'See how design details such as tolerances and surfaces are linked to the way a part is produced.',
      },
      exercises: [
        ['Make a drawing of the mounting plate with two views, all dimensions, material and general tolerance on A4.', 'Another person can model the part from your sheet and gets 23,108 mm3.'],
        ['Take a small household part with at least one hole. Sketch it by hand in first-angle projection.', 'The view from above stands below the front view, and all edges line up.'],
        ['A plate has five holes with steps of 50 mm. Give the largest error at the last hole for a chain and for a datum, both in class medium.', 'Chain 1.5 mm, datum 0.5 mm.', 'The last hole is 250 mm from the edge.'],
        ['Search a drawing of your own for a size that stands twice or can be calculated from others. Remove it.', 'Each feature has exactly the sizes it needs, and none can be left out.'],
      ],
      tools: ['freecad', 'python'],
      otherTools: ['Printer or a PDF viewer', 'Red pencil'],
      skills: ['Technical drawing', 'Dimensioning', 'Drawing review'],
      quiz: [
        { q: 'On a drawing with the first-angle symbol, a view stands directly below the front view. What does it show?', a: ['The part from above', 'The part from below', 'The part from behind'], why: 'In first-angle projection the view lands on the opposite side. In third-angle projection the same place shows the part from below.' },
        { q: 'Three steps of 25 mm are dimensioned as a chain, each with a tolerance of 0.2 mm. How far can the last edge be off?', n: 0.6, tol: 0.001, unit: 'mm', calc: '3 * 0.2', why: 'In the worst case all three errors point the same way: 3 x 0.2 = 0.6 mm.' },
        { q: 'You write Ra 0.4 on all faces of a simple steel bracket. What will probably happen?', a: ['The price rises, and the bracket works no better', 'The bracket becomes stronger on all faces', 'The workshop ignores it, because roughness is only a hint'], why: 'Such a fine surface needs grinding or similar work. A bracket has no sealing or sliding faces that would profit from it.' },
        { q: 'A length appears in the front view and again in the top view. Why should you delete one of them?', a: ['After a change the two numbers may disagree', 'A size may stand only in the top view', 'The workshop would cut the part twice'], why: 'Sooner or later somebody corrects only one of them. Then the drawing has two meanings.' },
        { q: 'A drawing says M8 for a hole and the diameter sign with 9 for another. What is the difference?', a: ['The first has a thread, the second lets a bolt pass', 'The first is measured in millimetres, the second in inches', 'The first is a blind hole, the second goes through the plate'], why: 'M8 names a metric thread. A clearance hole for an M8 bolt is a little larger, for example 9 mm. The depth needs its own note.' },
      ],
      projects: ['wall-bracket'],
      completion: ['Somebody else understood your drawing without asking', 'Your title block names material, scale, revision and general tolerance', 'You scored at least 70% in the assessment'],
      bridge: 'Until now all parts stood still, but machines start, turn and stop, and that creates new forces.',
      replaces: ['me-m1'],
    },
    {
      key: 'dynamics',
      title: 'Predict how machines start, turn and stop',
      why: 'Motors, brakes and guards are sized for moving masses, and the forces of motion are often larger than the weight.',
      hours: 12,
      after: ['stress-materials', 'estimate-python'],
      objectives: ['Calculate the force that accelerates a mass', 'Link torque, speed and power of a shaft', 'Use energy to compare moving parts', 'Simulate a motion step by step in Python'],
      topics: ['Newton\'s second law', 'Torque and angular acceleration', 'Moment of inertia', 'Kinetic energy', 'Time stepping', 'Impact'],
      terms: {
        'Acceleration': 'The change of speed per second, in m/s2.',
        'Torque': 'A moment that turns a shaft, in N m.',
        'Angular speed': 'The turning speed in radians per second. One turn is 2 pi radians.',
        'Moment of inertia': 'The resistance of a body against a change of its turning speed, in kg m2.',
        'Kinetic energy': 'The energy that a body has because it moves.',
        'Time step': 'The short piece of time for which a simulation treats everything as constant.',
      },
      lesson: [
        ['More than the weight', [
          'A lift cabin has a mass of 600 kg. At rest its rope pulls with 600 x 9.81 = 5,886 N. When the cabin starts upwards with 1.2 m/s2, the rope must also accelerate it. The force becomes 600 x (9.81 + 1.2) = 6,606 N, 12% more.',
          "This is Newton's second law: the sum of all forces equals mass times acceleration. Draw the same free body diagram as in statics, and replace the zero on the right side by m x a. An emergency brake can reach much higher accelerations than a start, so it often decides the design of the frame.",
        ]],
        ['Torque turns, power costs', [
          'For rotation, torque takes the place of force, and power is torque times angular speed. A motor plate says 3 kW at 1,450 turns per minute. The angular speed is 1,450 x 2 pi / 60 = 151.8 rad/s, so the torque is 3,000 / 151.8 = 19.8 N m.',
          'The moment of inertia takes the place of mass. For a solid disc it is half the mass times the radius squared. A grinding wheel with 20 kg and a radius of 0.2 m has 0.4 kg m2. To bring it to 1,500 turns per minute, which is 157 rad/s, within 5 seconds, you need 0.4 x 157 / 5 = 12.6 N m plus friction.',
        ]],
        ['Energy shows the danger', [
          'The turning wheel stores half the inertia times the speed squared: 0.5 x 0.4 x 157 x 157 = 4,930 J. The same 20 kg would have to fall from 25 m to reach this energy. This is why grinders have guards, and why you wait until a machine has stopped before you reach into it.',
          'Speed counts twice in this formula. At double the speed the wheel holds four times the energy. A brake must turn all of it into heat, so a small rise of the working speed can overload a brake that was fine before.',
        ]],
        ['When the torque changes, step through time', [
          'A real motor pulls hard at rest and less when it is fast. Suppose its torque is 30 N m minus 0.15 times the angular speed. Then no simple formula with a constant acceleration fits. The computer splits the time into pieces of 0.01 s, treats the torque as constant within each piece, and adds up the changes of speed.',
          'The wheel reaches 157 rad/s after 4.1 s. This simple case also has an exact solution, 4.11 s, so the steps were short enough. Always test it: halve the step, and if the result barely changes, trust it.',
        ], { lang: 'python', code: `
inertia = 0.4                 # kg m2
def start_time(step, target=157.1):
    speed, time = 0.0, 0.0    # rad/s, s
    while speed < target:
        torque = 30 - 0.15 * speed
        speed += torque / inertia * step
        time += step
    return time

for step in [0.5, 0.1, 0.01, 0.005]:
    print(f"step {step:5} s: {start_time(step):.2f} s")
` }],
        ['Stopping distance makes the force', [
          'A box of 5 kg falls from 1 m. It arrives with 5 x 9.81 x 1 = 49 J. If a hard floor stops it within 5 mm, the average force is 49 / 0.005 = 9,810 N, two hundred times its weight. With 50 mm of foam it is 981 N.',
          'You cannot change the energy, but you can choose the distance. Rubber buffers, crash zones and packaging all follow this idea. A part that must take impacts should therefore be able to give way a little. A stiffer one may see a larger force and break.',
        ]],
      ],
      example: 'After a workshop fits a larger pulley, the old fan motor needs twelve seconds to start and its fuse blows. Nobody had calculated the inertia of the new pulley.',
      resources: {
        'openstax-physics': 'Read the parts on Newton\'s laws, on work and energy and on rotation, and solve some of the problems at the end.',
        'openstax-college-physics': 'Use this version if you do not know calculus yet. The examples are similar.',
      },
      exercises: [
        ['A solid steel disc has a radius of 0.15 m and a mass of 12 kg. Find its inertia, its energy at 3,000 turns per minute, and the brake torque that stops it in 4 s.', '0.135 kg m2, about 6,660 J and 10.6 N m.', '3,000 turns per minute are 314.2 rad/s.'],
        ['Add a constant friction torque of 5 N m to the simulation. How long does the start take now?', 'The time rises to about 7.6 s, because the wheel now approaches a top speed of only 167 rad/s.'],
        ['Drop an egg-sized ball of clay on a hard floor and on a folded towel from 1 m. Measure how flat it becomes, and explain the difference with energy and distance.', 'Your explanation says that the energy is equal and the stopping distance is not.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Dynamics', 'Shaft power and torque', 'Numerical simulation'],
      quiz: [
        { q: 'A motor gives 5.5 kW at 960 turns per minute. How large is its torque?', n: 54.7, tol: 0.8, unit: 'N m', calc: '5500 / (960 * 2 * pi / 60)', why: 'Angular speed = 960 x 2 pi / 60 = 100.5 rad/s. Torque = 5,500 / 100.5 = 54.7 N m.' },
        { q: 'A crane lifts 800 kg and accelerates upwards with 0.5 m/s2. How large is the rope force?', n: 8248, tol: 60, unit: 'N', calc: '800 * (9.81 + 0.5)', why: 'The rope carries the weight and accelerates the mass: 800 x (9.81 + 0.5) = 8,248 N.' },
        { q: 'The speed of a flywheel rises by 20%. By how much does its energy rise?', a: ['By 44%', 'By 20%', 'By 40%'], why: 'The energy grows with the square of the speed: 1.2 x 1.2 = 1.44. This matters for guards and brakes.' },
        { q: 'You halve the time step of a simulation, and the stopping time changes from 2.8 s to 3.6 s. What do you conclude?', a: ['The step is still too long, so reduce it further', 'The average of both values, 3.2 s, is the right result', 'The second run has a rounding error, so keep the first one'], why: 'A result that depends strongly on the step is not finished. Go on until halving the step changes almost nothing.' },
        { q: 'A machine part hits a stop and breaks it. Which change reduces the force on the stop most?', a: ['A rubber pad that gives way by several millimetres', 'A stop of harder steel in the same size', 'A thicker stop that does not bend at all'], why: 'The energy stays the same, so more distance means less force. A harder or stiffer stop shortens the distance and raises the force.' },
      ],
      projects: ['hoist-forces'],
      completion: ['You can turn kilowatts and turns per minute into newton metres', 'Your simulation agrees with the lesson and with a halved step', 'You scored at least 70% in the assessment'],
      bridge: 'You know the forces on parts at rest and in motion, and next you look inside the part to see where it bends.',
      replaces: ['me-m2'],
    },
  ],
  projects: [
    {
      key: 'hoist-forces', title: 'Find the safe load of a workshop crane for every reach', hours: 11,
      problem: 'A small folding workshop crane has four holes for the length of its arm, but the sticker with the allowed loads is gone. Calculate on paper and in Python how large the forces are at each reach. Then make a new load table for this invented crane.',
      useCase: 'Makers of cranes, tail lifts and platforms print such load tables, and garages rely on them when they lift an engine.',
      skills: ['Statics', 'Free body diagrams', 'Python', 'Technical communication'], tools: ['python', 'jupyterlab'], otherTools: ['Paper, ruler and pencil'],
      materials: 'Only a computer and these data. The arm turns on a pin at a height of 1.50 m. The cylinder stands on the post, 0.10 m in front of the pin and 0.60 m above the floor, and pushes on the arm 0.45 m from the pin. The arm has a mass of 15 kg, centred at half its reach. The reach is 0.9, 1.1, 1.3 or 1.5 m. The rest of the crane has 85 kg, 0.45 m in front of the rear wheels. The pin is 0.15 m in front of the rear wheels, the front wheels 1.55 m. The cylinder gives at most 15 kN.',
      requires: ['statics', 'dynamics'],
      steps: [
        ['Draw the crane to scale', 'Draw the side view at a scale of 1:10 with a level arm and a reach of 1.5 m. Mark the pin, the cylinder, both wheels and all centres of gravity.'],
        ['Free the arm', 'Draw the arm alone with the load, its own weight, the cylinder force along the cylinder and the two pin forces.'],
        ['Solve one case by hand', 'Use a load of 500 kg at 1.5 m. Take moments around the pin. Find the lever arm of the cylinder force from your drawing and from trigonometry, and compare the two.'],
        ['Write the program', 'Write a function that takes load, reach and arm angle and returns the cylinder force and the pin force. Test it against your hand calculation before you go on.'],
        ['Sweep the angle', 'Calculate angles from -20 to 40 degrees in steps of 5 for all four reaches. Draw one chart with the angle on the horizontal axis and the cylinder force on the vertical axis.'],
        ['Check tipping', 'Free the whole crane. Find the force on the rear wheels with a level arm. Define a tipping factor as the holding moment divided by the overturning moment around the front wheels, and ask for at least 1.5.'],
        ['Make the load table', 'Find the largest load for each reach that respects both limits at every angle. Add 10% for jerks, and round down to the next 25 kg.'],
        ['Explain it to a mechanic', 'Write one page without formulas: the table, one sketch and three rules for safe use.'],
      ],
      deliverables: ['A scaled sketch and two free body diagrams', 'A program with a test against the hand calculation', 'A chart of the cylinder force over the angle', 'A load table for four reaches', 'A one-page explanation'],
      expected: 'With 500 kg at a level reach of 1.5 m the cylinder pushes with about 17.8 kN and the pin carries about 13.2 kN. Both are several times the weight of the load. This load is too much for the cylinder at 1.5 m, but not at 0.9 m.',
      rubric: [
        ['Free body diagrams', 25, 'All forces are present, with correct directions, and the cylinder force runs along the cylinder'],
        ['Correct forces', 30, 'Hand result and program agree within 1%, and the check values are reached'],
        ['Tipping', 15, 'The holding and the overturning moment are listed part by part'],
        ['Load table', 15, 'Both limits, the 10% for jerks and the rounding are applied at every reach'],
        ['Explanation', 15, 'A mechanic can use the page without asking, and the rules follow from the results'],
      ],
      mistakes: ['Using the length of the arm as the lever of the cylinder force: the lever is the shortest distance from the pin to the line of the force', 'Python works in radians, so forgotten conversions give strange signs: test with the level arm', 'Checking only the level arm although the lever of the cylinder gets shorter as the arm rises'],
      extensions: ['Find the position of the cylinder foot that makes the largest cylinder force smallest', 'Add a load that swings 0.1 m forwards and see what it does to the tipping factor'],
      documentation: 'A notebook that starts with the data and the sketch, then the test, the chart and the table. State every assumption in one list.',
      portfolio: 'Show the chart and the load table side by side, and write which limit decides at which reach.',
      interview: 'Explain why the cylinder needs far more force than the weight of the engine, using only the word lever.',
      safety: 'This is a paper exercise with invented data. Never use the table for a real crane. Real lifting equipment needs the documents of its maker and regular inspection by a qualified person.',
    },
    {
      key: 'wall-bracket', title: 'Design a wall bracket and have a stranger rebuild it', hours: 13,
      problem: 'A plant pot with a mass of 5 kg shall hang 200 mm in front of a brick wall. Design a bracket for it, from the forces on the screws to a parametric model and a drawing. The test: another person must rebuild the part from the sheet alone.',
      useCase: 'Every young designer begins with small sheet-metal and bracket parts, because they need the full way from load to drawing.',
      skills: ['Parametric CAD', 'Technical drawing', 'Statics', 'Material selection'], tools: ['freecad', 'python'], otherTools: ['Cardboard, scissors and a ruler', 'Printer'],
      materials: 'FreeCAD, one A4 sheet of thick cardboard and access to a printer. Use a flat steel bar of 30 x 5 mm in S235 as the design material. You do not have to buy the steel.',
      requires: ['statics', 'stress-materials', 'cad-parts', 'drawings'],
      steps: [
        ['Fix the requirements', 'Write at most ten lines: mass, distance, wall, two screws, colour or rust protection, and what must not happen. Design for four times the weight of the pot.'],
        ['Calculate the screws', 'Place two screws 100 mm apart, one above the other. The bracket presses against the wall near the lower screw. Find the pull in the upper screw for the real load and for four times the load.'],
        ['Sketch three ideas', 'Draw three different shapes by hand, for example a bent bar, a bar with a diagonal strut and a gusset plate. Choose one with two reasons.'],
        ['Model it', 'Build the part or the two or three parts in Part Design. Put width, thickness, distance and hole diameter into a spreadsheet. No sketch may have a free degree of freedom.'],
        ['Check the model', 'Compare volume and mass with a hand calculation. The difference must be below 2%. Change the distance from 200 to 250 mm and make sure that nothing breaks.'],
        ['Make the drawing', 'Draw it with TechDraw on A4 with the views it needs, dimensions from the wall face, material, general tolerance, projection symbol and revision A.'],
        ['Print it in full size', 'Print at 100%, glue the sheet to cardboard and cut it out. Hold it against the wall and a pot, and check the room for a screwdriver.'],
        ['Let a stranger rebuild it', 'Give only the drawing to another person, who models it or builds it from cardboard. Note every question. Correct the drawing and release revision B.'],
      ],
      deliverables: ['A requirements list', 'A calculation of the screw forces', 'A FreeCAD file with a spreadsheet', 'Drawings of revision A and B as PDF', 'A list of the questions from the test person'],
      expected: 'The upper screw is pulled with about 100 N in normal use and about 400 N in the design case. The rebuilt part has the same volume as yours within 1%, and revision B shows what you learned.',
      rubric: [
        ['Forces and requirements', 20, 'The screw force is correct, and each requirement can be checked'],
        ['Model', 30, 'Fully constrained, controlled by a spreadsheet, survives the change to 250 mm'],
        ['Drawing', 30, 'All sizes once, from a sensible datum, with a complete title block and projection symbol'],
        ['Test with a stranger', 20, 'Every question is listed and led to a change or to a reason against it'],
      ],
      mistakes: ['Forgetting that the bracket also presses on the wall: without this force the moments do not add up', 'Scaling the page while printing: measure the 100 mm dimension on paper with a ruler', 'Putting holes so close to the vertical bar that no screwdriver fits'],
      extensions: ['Make a second version for a pot of 15 kg by changing only the spreadsheet', 'Come back after the module on beams and calculate the bending stress and the sag'],
      documentation: 'One folder with the requirements, the calculation, the model, both PDF drawings and the photo of the cardboard part.',
      portfolio: 'Put revision A and revision B next to each other and mark the changes in red.',
      interview: 'Tell which question of the test person you did not expect, and how the drawing answers it now.',
      safety: 'Test with cardboard only. If you build it in metal, wear gloves for the sharp edges, look for cables and water pipes before you drill, and do not hang it above a place where people sit or walk.',
    },
  ],
};
