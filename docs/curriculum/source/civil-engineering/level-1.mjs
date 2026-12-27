export default {
  goal: 'You can write a checked calculation in Python, find support forces, work with coordinates and terrain in QGIS, and draw a part so clearly that somebody else can build it.',
  modules: [
    {
      key: 'calc-scripts',
      title: 'Write calculations that another engineer can check',
      why: 'In this profession a result counts only when a second person can follow it, and a short script is easier to check and repeat than a page of button presses.',
      hours: 8,
      after: ['measure-place'],
      objectives: ['Store values under names that show their units', 'Put a formula into a function', 'Repeat a calculation for many sizes with a loop', 'Test a script against a hand calculation'],
      topics: ['Variables with units', 'Functions', 'Loops and conditions', 'Checks with assert', 'Calculation records'],
      terms: {
        'Script': 'A text file with instructions that Python carries out from top to bottom.',
        'Variable': 'A name for a value, so that you can use the value again.',
        'Function': 'A named calculation with inputs and a result, which you can call many times.',
        'Loop': 'An instruction that repeats some lines for every value in a list.',
        'Assert': 'A line that stops the script when a statement is not true.',
        'Assumption': 'A value that you chose without measuring it, and that must be written down.',
      },
      lesson: [
        ['Names that carry their units', [
          'Install Python and write the lines below into a file such as slab.py. Python reads them from top to bottom. In Python, a single equals sign gives a name to the value on its right. Everything after # is a note for people.',
          'Python does not know what a metre is. It multiplies millimetres with metres without any warning. So put the unit into the name, or into a note beside it. The f before the quotes allows values inside curly brackets, and :.2f shows two decimals. The slab weighs 45 kN, or 3.75 kN on each square metre.',
        ], { lang: 'python', code: `
length_m = 4.0
width_m = 3.0
thickness_m = 0.15
unit_weight = 25          # kN/m3, reinforced concrete
weight_kn = length_m * width_m * thickness_m * unit_weight
print("slab weight:", weight_kn, "kN")
print(f"per square metre: {weight_kn / (length_m * width_m):.2f} kN/m2")
` }],
        ['One formula, one function', [
          'You will need the pressure under a footing hundreds of times. A function stores the formula once. The word def gives it a name, the brackets list the inputs, and return hands the result back. The lines inside are moved to the right by four spaces.',
          'The footing also has its own weight, and beginners forget it. Here it adds 12 kPa to the pressure, no matter how wide the base is. Because the formula stands in one place, you correct a mistake once and not in twenty cells of a table.',
        ], { lang: 'python', code: `
def soil_pressure(load_kn, side_m, thickness_m=0.48):
    """Pressure in kPa under a square concrete footing."""
    own_weight = side_m * side_m * thickness_m * 25
    return (load_kn + own_weight) / (side_m * side_m)

print(f"{soil_pressure(300, 2.0):.1f} kPa")
print(f"{soil_pressure(300, 2.5):.1f} kPa")
` }],
        ['Try many sizes at once', [
          'Design means trying sizes until one fits. The loop below takes each side length from the list, one after the other. The word if asks a question, and the two answers lead to different text.',
          'Suppose the soil may carry 80 kPa. The first three footings fail, and 2.2 m is the first that passes. The table shows more than one answer would. You see that 0.2 m of extra width saves about 13 kPa here, so a small measuring error on site will not ruin the design.',
        ], { lang: 'python', code: `
allowed_kpa = 80
for side_m in (1.6, 1.8, 2.0, 2.2, 2.4):
    pressure = 300 / side_m ** 2 + 0.48 * 25
    verdict = "ok" if pressure <= allowed_kpa else "too much"
    print(f"{side_m} m  {pressure:6.1f} kPa  {verdict}")
` }],
        ['Prove that the script is right', [
          'A script with a wrong formula prints wrong numbers in a beautiful table. So test it with a case that you can solve in your head. A load of 100 kN on 1 m by 1 m without own weight must give 100 kPa. The line with assert says nothing if this is true, and stops everything if it is not.',
          'Then test extremes. If the load is zero, only the weight of the footing remains. If the side doubles, the share of the load must fall to a quarter. Three such lines find most typing errors.',
        ], { lang: 'python', code: `
def soil_pressure(load_kn, side_m, thickness_m=0.48):
    return load_kn / side_m ** 2 + thickness_m * 25

assert abs(soil_pressure(100, 1, 0) - 100) < 1e-9
assert abs(soil_pressure(0, 2) - 12) < 1e-9
assert abs(soil_pressure(100, 2, 0) - 100 / 4) < 1e-9
print("3 checks passed")
` }],
        ['The part that is not code', [
          'A design office files calculations for decades. Somebody may open yours after the building has cracked. Start with the project, the date and the question. List the inputs with their source: measured on site, taken from a drawing, or assumed. End with one clear sentence, for example "Footing F3: 2.2 m x 2.2 m x 0.48 m".',
          'Do not print seven decimals. A load that you know to about 10% does not give a pressure of 73.9834 kPa. Round the result, but never the steps in between.',
        ]],
      ],
      example: 'A checker in a design office changes one input in a colleague\'s script and expects the result to double. It does not, and so she finds a unit weight that was typed in twice.',
      resources: {
        'think-python': 'Work through the parts on variables, functions and loops, and type every example yourself.',
      },
      exercises: [
        ['Write a script for the footbridge from the first module: width, slab thickness and crowd load as inputs, force on each abutment as the result.', 'With 1.5 m, 0.15 m and 5 kN/m2, and a length of 6 m, it prints 39.4 kN without the weight of the abutment.'],
        ['Extend the loop so that it finds the smallest side for five different column loads from 200 to 600 kN. Use steps of 0.1 m.', 'For 300 kN and 80 kPa it finds 2.1 m, and larger loads never give smaller footings.', 'Use a while loop: start at 1.0 m and add 0.1 until the pressure is allowed.'],
        ['Add three assert lines to your first script. Then put a mistake into the formula on purpose.', 'At least one assert stops the script when the formula is wrong.'],
      ],
      tools: ['python', 'vscode', 'git'],
      otherTools: [],
      skills: ['Python basics', 'Engineering calculation records', 'Checking results'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `width_mm = 2000
length_m = 3
print(width_mm * length_m)`, prints: true, a: ['6000', '6', 'An error, because the units differ'], why: 'Python multiplies numbers and knows nothing about units. The area is 6 m2, so 6000 is meaningless until you convert.' },
        { q: 'What does this program print?', lang: 'python', code: `total = 0
for load in (12, 8, 10):
    if load >= 10:
        total = total + load
print(total)`, prints: true, a: ['22', '30', '12'], why: 'The loop skips 8, because it is smaller than 10. So 12 + 10 = 22.' },
        { q: 'Two decimals of a load are uncertain, but your script prints a footing side of 2.13847 m. What do you write on the drawing?', a: ['2.20 m', '2.13847 m, because the computer is exact', '2.13 m, because extra digits are cut off'], why: 'The extra digits mean nothing. You round up to a size that a worker can measure, and never down.' },
        { q: 'Which test tells you most about a function that calculates the pressure below a footing?', a: ['A case that you solved by hand', 'Running it twice and comparing both results', 'Checking that it prints a number and no error message'], why: 'A wrong formula gives the same wrong number every time and without any message. Only an independent result shows the mistake.' },
        { q: 'A square footing of 1.8 m carries 250 kN. Its own weight adds 10 kPa. What is the pressure on the soil?', n: 87.2, tol: 0.3, unit: 'kPa', calc: '250 / 1.8**2 + 10', why: '250 / 3.24 = 77.2 kPa from the load, and with 10 kPa of own weight this makes 87.2 kPa.' },
      ],
      projects: ['path-gradient'],
      completion: ['You have a script with inputs, a function, a loop and three passing checks', 'You scored at least 70% in the assessment'],
      bridge: 'So far you shared loads by halves, but loads seldom stand in the middle, so you now need the rules of balance.',
      replaces: ['ce-m2'],
    },
    {
      key: 'statics',
      title: 'Find the forces that hold a beam still',
      why: 'Support forces are the input for every beam, column and footing, so an error here travels through the whole design.',
      hours: 9,
      after: ['calc-scripts'],
      objectives: ['Split a force into two directions', 'Calculate the moment of a force about a point', 'Draw a free-body diagram with the right support forces', 'Find the reactions of a beam and recognise uplift'],
      topics: ['Components', 'Moment', 'Free-body diagram', 'Pin, roller and fixed support', 'Equilibrium', 'Uplift'],
      terms: {
        'Component': 'The part of a force that acts in one chosen direction.',
        'Moment': 'The turning effect of a force: force times the perpendicular distance to the point, in kN m.',
        'Lever arm': 'The shortest distance between the line of a force and the turning point.',
        'Free-body diagram': 'A drawing of one part, cut free from its surroundings, with all forces that act on it.',
        'Reaction': 'The force with which a support answers the load.',
        'Equilibrium': 'The state in which all forces and all moments cancel, so nothing moves.',
        'Uniform load': 'A load that is spread evenly along a length, in kN per metre.',
      },
      lesson: [
        ['Split a slanted force', [
          'A cable holds a mast. It pulls with 12 kN and makes an angle of 30 degrees with the ground. The mast feels two effects. The sideways part is 12 x cos 30 = 10.4 kN. The downward part is 12 x sin 30 = 6.0 kN. Together they do exactly what the cable does.',
          'The part next to the angle takes the cosine. If you doubt, look at an extreme case. For a cable that lies almost flat, nearly all of the force must be horizontal, and cos 0 is indeed 1. This check takes three seconds and prevents the most common error in statics.',
        ]],
        ['Turning needs a distance', [
          'Wind pushes with 0.8 kN/m2 on a signboard of 2 m2. The force is 1.6 kN, and its centre is 3.5 m above the ground. At the foot of the post, the wind creates a moment of 1.6 x 3.5 = 5.6 kN m. The force is small. The arm makes it dangerous.',
          'Always use the perpendicular distance. If a force points straight at a point, its arm is zero, and it cannot turn anything about this point. We will use this trick to remove unknown forces from an equation.',
        ]],
        ['Cut the body free', [
          'Draw the beam alone and replace everything that touches it by arrows. A roller can only push up, so it gives one unknown force. A pin also stops sideways movement and gives two. A fixed end, such as a post set in concrete, also stops turning and gives a third unknown: a moment.',
          'In a flat drawing you have three equations. The horizontal forces cancel, the vertical forces cancel, and the moments about any point cancel. A beam on one pin and one roller has three unknowns, so the three equations solve it. With more supports you need the stiffness of the beam too, and that comes much later.',
        ]],
        ['A beam step by step', [
          'A beam spans 8 m. A column stands on it 3 m from the left end and presses with 20 kN. A uniform load of 5 kN/m covers the whole length. For the reactions, replace the uniform load by its total of 5 x 8 = 40 kN in the middle, at 4 m.',
          'Take moments about the left support, so that its unknown force drops out. The loads turn with 20 x 3 + 40 x 4 = 220 kN m. The right support works at 8 m, so it carries 220 / 8 = 27.5 kN. The left one takes the rest: 60 - 27.5 = 32.5 kN. It carries more, because the column stands closer to it. That is your check.',
        ]],
        ['When a support pulls down', [
          'The function repeats this calculation for any set of loads. The first line of the output confirms the hand result. The second case is a balcony beam. It is 6 m long and rests on walls at 0 m and at 4 m, so 2 m stick out. A load of 10 kN stands on the free end.',
          'The left reaction is -5 kN. The minus means that the wall must hold the beam down. If the beam only lies on the wall, it lifts off and the balcony tips over. A negative reaction is never a detail. It asks for an anchor or a heavier load on the inner end.',
        ], { lang: 'python', code: `
def reactions(span, loads):
    """Supports at 0 and span. Loads as (kN, position in m)."""
    right = sum(force * x for force, x in loads) / span
    left = sum(force for force, _ in loads) - right
    return left, right

print("floor beam:", reactions(8, [(20, 3), (5 * 8, 4)]))
print("balcony:   ", reactions(4, [(10, 6)]))
` }],
      ],
      example: 'A billboard blew over although its steel post was strong enough. The post stood in a small concrete block, and nobody had compared the moment of the wind with the weight of the block.',
      resources: {
        'engineering-statics': 'Read the parts on moments, on free-body diagrams and on rigid bodies in equilibrium, and solve a few of the interactive problems.',
      },
      exercises: [
        ['A beam of 5 m carries 18 kN at 2 m from the left and 6 kN/m along its whole length. Find both reactions by hand, then with the function.', 'Right: (18 x 2 + 30 x 2.5) / 5 = 22.2 kN. Left: 48 - 22.2 = 25.8 kN.'],
        ['Lay a wooden ruler on two kitchen scales and put a full bottle on it at five different positions. Compare the readings with your calculation.', 'The sum of both scales stays the same at every position, and each reading lies within about 5% of the calculation.', 'Set the scales to zero with the ruler already lying on them.'],
        ['The signboard of the lesson stands on a loose concrete block, 1.2 m wide and 30 kN heavy, with its top at ground level and 0.8 m deep. Does the wind tip it over? Ignore the soil at its sides.', 'The wind turns with 1.6 x 4.3 = 6.9 kN m about the edge, and the block resists with 30 x 0.6 = 18 kN m. It stays.'],
      ],
      tools: ['python'],
      otherTools: ['Two kitchen scales'],
      skills: ['Equilibrium', 'Free-body diagrams', 'Support reactions'],
      quiz: [
        { q: 'A beam spans 6 m and carries a single load of 24 kN, 2 m from the left support. What is the reaction at the left support?', n: 16, tol: 0.05, unit: 'kN', calc: '24 * 4 / 6', why: 'Moments about the right support: 24 x 4 / 6 = 16 kN. The load stands closer to the left, so the left must carry more than half.' },
        { q: 'Wind of 1.0 kN/m2 acts on a wall 3 m high and 1 m long. What is the moment at the foot of the wall?', n: 4.5, tol: 0.02, unit: 'kN m', calc: '1.0 * 3 * 1.5', why: 'The force is 3 kN, and it acts at half of the height. So 3 x 1.5 = 4.5 kN m, and not 3 x 3 = 9.' },
        { q: 'Why do you take moments about a support when you look for the other reaction?', a: ['The unknown force there has no lever arm, so it drops out', 'Moments are only zero at the supports of a beam', 'The sum of the vertical forces would not be zero at other points'], why: 'In equilibrium the moments cancel about every point. The support is only a clever choice, because one unknown disappears.' },
        { q: 'Your calculation gives -8 kN for one support of a roof beam. What do you do?', a: ['Provide an anchor that can hold the beam down', 'Ignore the sign, since only the size of a force matters', 'Turn the drawing round, so that the value becomes positive'], why: 'The beam wants to lift off at this support. A bearing that can only push would let it go.' },
        { q: 'A post is set deep into a concrete block. Which reactions can this support give?', a: ['A vertical force, a horizontal force and a moment', 'Only a vertical force, because the post stands upright', 'A vertical and a horizontal force, but no moment'], why: 'A fixed support stops moving and turning. Without the moment, the first wind would tilt the post.' },
      ],
      projects: ['path-gradient'],
      completion: ['You can find the reactions of a beam with three loads by hand in ten minutes', 'You check each result with the sum of the forces', 'You scored at least 70% in the assessment'],
      bridge: 'You can now hold a beam still, but the site where it will stand still needs a place on the map and a shape of the ground.',
      replaces: [],
    },
    {
      key: 'gis-terrain',
      title: 'Put a site on the map and read its terrain in QGIS',
      why: 'Roads, drains and foundations follow the ground, and maps with a wrong coordinate system have put real works in the wrong place.',
      hours: 10,
      after: ['calc-scripts'],
      objectives: ['Turn bearings and distances into coordinates and check that they close', 'Choose a coordinate system in metres', 'Calculate slope from an elevation grid', 'Read ridges, valleys and water paths from contour lines'],
      topics: ['Traverse', 'Map projection and EPSG codes', 'Digital elevation model', 'Slope', 'Contours', 'QGIS workflow'],
      terms: {
        'Bearing': 'A direction as an angle, measured clockwise from north.',
        'Traverse': 'A chain of measured lines from point to point, often back to the start.',
        'Projection': 'A rule that turns the curved surface of the earth into a flat map.',
        'EPSG code': 'A number that names one exact coordinate system, so that two programs mean the same.',
        'Digital elevation model': 'A grid of cells in which each cell stores a ground height, short DEM.',
        'Contour': 'A line on a map that joins points of equal height.',
        'Catchment': 'The whole area whose rain flows to one point.',
      },
      lesson: [
        ['From directions to coordinates', [
          'You walk around a plot with a compass or a total station and note a bearing and a distance for each side. A bearing of 62 degrees points between north and east. The step to the east is the distance times the sine, and the step to the north is the distance times the cosine.',
          'After the last side you should stand at 0, 0 again. The program shows a gap of about 17 mm on 289.4 m, or 1 part in 17,500. For a farm plot this is good. A gap of 1 in 500 would mean that you misread something, and spreading the error over all points would only hide it.',
        ], { lang: 'python', code: `
from math import radians, sin, cos, hypot
sides = [(62.0, 84.20), (148.5, 61.75), (241.0, 79.90), (324.7, 63.56)]
east = north = 0.0
for bearing, dist in sides:
    east += dist * sin(radians(bearing))
    north += dist * cos(radians(bearing))
    print(f"E {east:8.3f}   N {north:8.3f}")
gap = hypot(east, north)
total = sum(dist for _, dist in sides)
print(f"gap {gap * 1000:.0f} mm on {total:.1f} m, 1 in {total / gap:.0f}")
` }],
        ['Degrees are not metres', [
          'Phones give latitude and longitude in degrees. One degree of latitude is about 111 km everywhere. One degree of longitude shrinks towards the poles. In Lahore it is only about 95 km. So you cannot measure lengths or areas in degrees.',
          'A projection solves this. The UTM system cuts the earth into 60 zones, each 6 degrees wide, and gives coordinates in metres. Karachi lies in zone 42 north, with the code EPSG:32642. Lahore and Delhi lie in zone 43 north, EPSG:32643. The satellite format in degrees is EPSG:4326. Write the code on every map and in every file name.',
        ]],
        ['Slope from a grid of heights', [
          'A digital elevation model stores one height per cell. This small one has cells of 30 m. The slope of a cell comes from the height differences to its neighbours, east to west and north to south. Both parts are combined like the sides of a right-angled triangle.',
          'In the result, the ground gets steeper towards the lower right, up to 31%. A normal road climbs at 6 to 10%, so it cannot go straight up here and has to cross the slope at an angle. Remember the limit of the data as well. A cell of 30 m cannot show a ditch of 2 m, and its height may be wrong by several metres.',
        ], { lang: 'python', code: `
import numpy as np
z = np.array([[212, 209, 205, 200],      # heights in m, cell size 30 m
              [210, 206, 201, 195],
              [207, 202, 196, 189],
              [205, 199, 192, 184]], float)
down, across = np.gradient(z, 30.0)
slope = 100 * np.hypot(down, across)
print(slope.round(0))
` }],
        ['What contour lines tell you', [
          'Contours that lie close together mean steep ground. On a map at 1:10,000 two lines with 10 m of height between them lie 25 mm apart. That is 250 m in reality, so the slope is 4%.',
          'Where contours bend like a V that points uphill, there is a valley, and water runs through it. A V that points downhill is a ridge. Water always crosses contours at a right angle. Start at a culvert, walk uphill along both ridges until they meet, and you have drawn its catchment.',
        ]],
        ['The same work in QGIS', [
          'Load a DEM, for example from the SRTM satellite mission. It usually arrives in degrees, so use "Warp (Reproject)" in the Raster menu to bring it into your UTM zone first. If you skip this, the slope tool compares metres of height with degrees of distance and paints everything black or red.',
          'Then create a hillshade, a slope map in percent and contours every 5 or 10 m. Add roads and rivers, and set a scale bar. Finally check two known distances with the measuring tool. If a football field is 3 km long, the coordinate system is wrong.',
        ]],
      ],
      example: 'A district office plans a school on a flat-looking plot. The slope map shows a shallow valley across it, and a neighbour confirms that the plot stands under water every monsoon.',
      resources: { 'fhwa-local-aid-catalog': 'See local transport project programmes.',
        'qgis-docs': 'Use the training manual to load a raster and a vector layer, and then find the pages on terrain analysis and on coordinate reference systems.',
      },
      exercises: [
        ['Change the third bearing in the traverse from 241 to 214 degrees, a typical swap of digits. Look at the gap.', 'The gap jumps to more than 35 m, so the closed line shows the mistake at once.'],
        ['Find the UTM zone and EPSG code of your home town.', 'Zone = whole part of ((longitude + 180) / 6) + 1. For the northern half of the earth the code is 32600 plus the zone.', 'Compare your result with the layer properties in QGIS.'],
        ['Load a DEM of hilly ground in QGIS, reproject it, and make contours, hillshade and slope. Mark one ridge, one valley and one catchment.', 'Your catchment border crosses no stream, except at the outlet.'],
      ],
      tools: ['qgis', 'python'],
      otherTools: ['Phone with satellite positioning'],
      skills: ['Coordinate systems', 'Terrain analysis', 'QGIS'],
      quiz: [
        { q: 'A side of a plot has the bearing 150 degrees and a length of 80 m. How far does it lead to the east?', n: 40, tol: 0.1, unit: 'm', calc: '80 * sin(radians(150))', why: '80 x sin 150 = 40 m to the east. The cosine gives -69.3 m, so the line also goes south.' },
        { q: 'Two neighbouring 5 m contours lie 8 mm apart on a map at 1:5,000. What is the slope in percent?', n: 12.5, tol: 0.1, unit: '%', calc: '5 / (0.008 * 5000) * 100', why: '8 mm x 5,000 = 40 m, and 5 / 40 = 12.5%.' },
        { q: 'You calculate the area of a field in QGIS and get 0.0000021. What went wrong?', a: ['The layer uses degrees instead of metres', 'The field is too small for a satellite map', 'The area tool only works after the layer was turned into a raster'], why: 'Square degrees give tiny, useless numbers. Reproject the layer into a system in metres and measure again.' },
        { q: 'The contours on your map form a V that points towards higher ground. What do you expect there?', a: ['A valley with a stream or a dry stream bed that carries water after rain', 'A ridge where a road stays dry', 'A flat area without any slope'], why: 'On the valley floor you must walk further uphill to reach the same height as on the sides, so the line bends uphill.' },
        { q: 'You need the depth of a roadside ditch, 1.5 m wide. Is a satellite elevation model with 30 m cells good enough?', a: ['No, it needs a survey on the ground', 'Yes, if you create contours with an interval of 0.1 m', 'Yes, because the height of each cell is an exact measurement'], why: 'One cell averages 900 m2 of ground. Finer contours only draw invented detail between the same few values.' },
      ],
      projects: ['farm-road-route'],
      completion: ['Your map of a real area has a scale bar, a north arrow and its EPSG code', 'You have checked at least one distance on the map against reality', 'You scored at least 70% in the assessment'],
      bridge: 'The map shows where something should stand, and a drawing now has to show exactly what it looks like.',
      replaces: ['ce-m1'],
    },
    {
      key: 'cad-bim',
      title: 'Draw what the site can build, in CAD and in BIM',
      why: 'The drawing is the order to the building site, and every unclear line on it becomes a guess, a phone call or a wall in the wrong place.',
      hours: 9,
      after: ['statics', 'gis-terrain'],
      objectives: ['Choose plans and sections that explain a part fully', 'Set up scale, layers and text height in CAD', 'Find a wrong dimension with a closed chain', 'Explain what a building model knows that a drawing does not'],
      topics: ['Plan, section and elevation', 'Model space and print scale', 'Dimension chains', 'Parametric parts in FreeCAD', 'BIM and IFC', 'Revisions'],
      terms: {
        'Plan': 'A view from above on a horizontal cut through the building.',
        'Section': 'A view of a vertical cut, which shows heights and hidden layers.',
        'Layer': 'A named group of lines in a drawing that you can show, hide or print together.',
        'Dimension chain': 'A row of sizes whose sum must equal the total size.',
        'BIM': 'Building information modelling: working with a model of objects that know their size, material and place.',
        'IFC': 'An open file format that passes such models between different programs.',
        'Revision': 'A numbered new version of a drawing with a note about what changed.',
      },
      lesson: [
        ['Cuts explain more than pictures', [
          'A photo of a house does not tell a mason how thick the walls are. A plan does. Imagine a saw that cuts the house about one metre above the floor. You take the upper part away and look down. Cut walls get thick lines, and things below the cut get thin ones.',
          'A section is the same with a vertical cut. It shows floor thickness, stairs, footings and ground level. Place it where most happens, for example through the stairs, and mark the place in the plan. Ask yourself for every part: where is its size, and where is its height? If you cannot answer, a view is missing.',
        ]],
        ['Draw full size, print small', [
          'In CAD you always draw at real size. A wall of 3.6 m gets the length 3,600 mm. The scale matters only for the sheet that you print. So one model can give a plan at 1:100 and a detail at 1:10.',
          'Text needs care. It should be 2.5 mm high on paper. If you type it into the full-size drawing and print at 1:50, it must be 2.5 x 50 = 125 mm high there. Give walls, dimensions, reinforcement and pipes their own layers. The electrician can then print a plan without the steel bars.',
        ]],
        ['A chain that must close', [
          'A plan shows a row of sizes: outer wall, room, inner wall, room, outer wall. Above it stands the total. Both come from different hands or different days, so compare them. In the example, the parts give 7,375 mm, but the total says 7,357 mm. Somebody swapped two digits.',
          'On site, one mason would use the parts and another one the total, and the roof frame would be 18 mm off. Do this check for every chain. And never let people measure a drawing with a ruler, because paper shrinks and copies are distorted. Only written sizes count.',
        ], { lang: 'python', code: `
chain_mm = [230, 3600, 115, 3200, 230]
total_on_drawing = 7357
print("sum of the parts:", sum(chain_mm), "mm")
print("difference:", total_on_drawing - sum(chain_mm), "mm")
` }],
        ['Let the size drive the shape', [
          'FreeCAD can be controlled with Python. The script below builds a column on a footing. It runs only inside FreeCAD, in its Python console or as a macro, so no output is shown here. It prints a volume of 1.488 m3: the base has 1.296 and the column 0.192.',
          'Change side from 1800 to 2200, run it again, and everything follows: shape, position of the column and volume. That is the idea behind parametric design. You describe the rules once, and the numbers stay free until the soil report arrives.',
        ], { lang: 'python', run: false, code: `
import FreeCAD as App
import Part
side, depth, col, height = 1800, 400, 400, 1200      # mm
App.newDocument("Footing")
base = Part.makeBox(side, side, depth)
place = App.Vector((side - col) / 2, (side - col) / 2, depth)
column = Part.makeBox(col, col, height, place)
solid = base.fuse(column)
Part.show(solid)
print(round(solid.Volume / 1e9, 3), "m3")
` }],
        ['From lines to objects', [
          'In a CAD drawing, a wall is two parallel lines, and only people know what they mean. In BIM the wall is an object. It has a height, a material, a storey and a fire class. Plans, sections and quantity lists are all views of the same model, so a moved door moves everywhere.',
          'Models of architect, structural engineer and pipe designer can be laid over each other. A duct that runs through a beam then shows up on the screen and not on the scaffold. But a model is not automatically true. Wrong height in, wrong height on every sheet. Use revisions, and build only from sheets that are released for construction.',
        ]],
      ],
      example: 'A foreman calls the office: the window in plan A is 1,200 mm wide and in the list 1,000 mm. Both are official, and nobody noted which one is newer, so ten windows wait for an answer.',
      resources: { ifcopenshell: 'Read building information models.',
        'freecad-docs': 'Look for the introduction to the interface, then for the page on Python scripting, and rebuild the footing of this lesson.',
      },
      exercises: [
        ['Draw the plan and one section of your room in a CAD program at full size, with walls, dimensions and text on separate layers. Print it at 1:50 as a PDF.', 'A wall of 3 m is 60 mm long on the printed sheet, and each dimension chain closes.', 'FreeCAD has a workbench for drafting. LibreCAD is a small 2D program that also works.'],
        ['Run the footing script in FreeCAD and change the side to 2,200 mm.', 'The new volume is 2.128 m3.'],
        ['Give your drawing to a person who does not know the room, and let them mark the position of the door on a sheet of paper from your sizes only.', 'They need no question. Each question that they ask shows you a missing size.'],
      ],
      tools: ['freecad', 'python'],
      otherTools: ['LibreCAD'],
      skills: ['Technical drawing', 'CAD', 'BIM basics', 'Parametric modelling'],
      quiz: [
        { q: 'Your notes should be 3 mm high on a sheet printed at 1:20. How high must the text be in the full-size drawing?', n: 60, tol: 0.1, unit: 'mm', calc: '3 * 20', why: 'Everything in the drawing shrinks 20 times on paper, so 3 x 20 = 60 mm.' },
        { q: 'A worker finds no size for the depth of a beam in the plan. Where should it stand?', a: ['In a section through the beam', 'In the list of drawings on the title sheet', 'Nowhere, because workers measure it on the plan with a ruler'], why: 'A plan looks from above and cannot show depth. A vertical cut shows it, and measuring on paper is never allowed.' },
        { q: 'What can a building model do that a set of plain CAD lines cannot?', a: ['It can list all walls of one material with their volumes', 'It can be printed at different scales', 'It guarantees that the sizes in it are right, because a computer calculated them'], why: 'Objects carry data, so they can be counted and grouped. Scaled prints work with lines as well, and no format prevents wrong input.' },
        { q: 'You receive a changed drawing by mail. The file name and the revision letter are the same as last week. What do you do?', a: ['Ask for a new revision letter and a note on what changed, before anybody uses it', 'Replace the old file, because newer is always right', 'Use both, and let the foreman choose'], why: 'Two different sheets with one name cannot be told apart on site. The letter and the note protect everybody.' },
        { q: 'A dimension chain has the parts 300, 2450, 200, 2450 and 300 mm. Which total belongs on the drawing?', n: 5700, tol: 0.1, unit: 'mm', calc: '300 + 2450 + 200 + 2450 + 300', why: 'The parts add up to 5,700 mm. If the sheet says anything else, one of the six numbers is wrong.' },
      ],
      projects: ['path-gradient', 'farm-road-route'],
      completion: ['You have a printed sheet with plan, section, title, scale and revision', 'You scored at least 70% in the assessment'],
      bridge: 'You can describe a structure completely now, so the next level looks inside its bars and beams and asks what they feel.',
      replaces: ['ce-m2'],
    },
  ],
  projects: [
    {
      key: 'path-gradient', title: 'Survey a path and design an easy gradient for it', hours: 12,
      problem: 'A path near you is too steep in places for a wheelchair or a loaded handcart. You measure its heights with a home-made water level, design a new surface line, and calculate how much soil has to be moved.',
      useCase: 'Every road, pipe and railway starts with the same three things: a line of heights, a design line and the volumes between them.',
      skills: ['Levelling', 'Longitudinal sections', 'Cut and fill', 'Python'], tools: ['python', 'freecad'], otherTools: ['Clear plastic hose', 'Tape measure'],
      materials: 'A public path of 60 to 100 m that rises at least 2 m. A clear hose of 8 to 10 m, filled with water without air bubbles, two straight sticks with a ruler taped to each, chalk and a helper. The water stands at the same height at both ends of the hose, so it works like a level.',
      requires: ['measure-place', 'calc-scripts', 'cad-bim'],
      steps: [
        ['Mark the stations', 'Mark a point every 5 m along the middle of the path with chalk, and number them. Choose a fixed stone or step as benchmark and give it the height 100.000 m.'],
        ['Test the instrument', 'Hold both sticks on the same spot. Both rulers must show the same water height within 3 mm. If not, look for bubbles in the hose.'],
        ['Level out and back', 'Measure the height difference from station to station to the end, and then back again. Note every reading at once. The misclosure should stay below 30 mm for a line of 100 m and back.'],
        ['Calculate the heights', 'Write a script that reads your readings from a list, prints the height of every station and the gradient of every piece, and stops with an assert if the misclosure is too large.'],
        ['Draw the section', 'Draw height over distance, with the height scale 10 times larger than the length scale. Mark all pieces that are steeper than 8%.'],
        ['Design a new line', 'Find a surface that is nowhere steeper than 5%, or 8% if the ground allows nothing else, with a flat rest of 1.5 m after every 0.75 m of rise. Keep start and end heights where doors or gates need them. If the path is too short for this, show with numbers how much length is missing.'],
        ['Calculate the soil', 'Take the height difference at every station, multiply it with the path width, and average neighbouring sections to get the volume between them. Add up cut and fill separately.'],
        ['Check with a second method', 'Calculate one 5 m piece by hand and compare it with the script.'],
      ],
      deliverables: ['The original field notes with both directions and the misclosure', 'A longitudinal section with ground, new line and gradients', 'The script and a table with cut and fill per 5 m', 'One page that explains the chosen line'],
      expected: 'For a path of 80 m with a rise of 3.4 m, the average is 4.3%, but single pieces reach 9 or 10%. The new line stays at or below 5%, and cut and fill are each a few cubic metres.',
      rubric: [
        ['Survey', 30, 'Measured in both directions, misclosure stated and below 30 mm'],
        ['Design line', 25, 'The limits are kept, or the missing length is calculated, and both ends fit to the surroundings'],
        ['Volumes', 25, 'Cut and fill are separate, and a hand check of one piece agrees within 2%'],
        ['Presentation', 20, 'A stranger can read station, height and gradient at any point of the drawing'],
      ],
      mistakes: ['Air bubbles in the hose, which cause errors of several centimetres. Repeat the test on one spot after every break', 'Measuring the distance along the slope instead of horizontally. Below 10% the difference is under 0.5%, but say what you did', 'Showing the average gradient only. Wheels feel the steepest piece'],
      extensions: ['Move the line sideways to gain length, and compare the volumes', 'Add a cross slope of 1.5% and show where the rain water goes'],
      documentation: 'Keep photos of the marked stations and the raw readings. State the accuracy of your hose test.',
      portfolio: 'Put the section with the old and the new line first, and one photo of the steepest spot next to it.',
      interview: 'Explain how you knew that your heights were good enough, and what you would do if the misclosure had been 60 mm.',
      safety: 'Work in daylight, away from cars, and with a helper who watches the traffic. This is a study. Do not dig in public ground, and leave the building of ramps to the owner and qualified people.',
    },
    {
      key: 'farm-road-route', title: 'Compare three routes for a farm road on a terrain map', hours: 14,
      problem: 'A group of farms on a hillside needs a road of 2 to 5 km to the next main road. You find three possible routes in QGIS, measure length, gradient and stream crossings, and recommend one.',
      useCase: 'Road departments compare such alternatives on a map before a survey team spends weeks in the field.',
      skills: ['GIS analysis', 'Route planning', 'Comparing alternatives'], tools: ['qgis', 'python'], otherTools: [],
      materials: 'An elevation model with cells of about 30 m, such as SRTM, which you can load from the USGS EarthExplorer with a free account. Roads and rivers from OpenStreetMap. Choose a hilly area of about 10 km by 10 km that you know or find interesting.',
      requires: ['gis-terrain', 'cad-bim'],
      steps: [
        ['Set up the project', 'Load the elevation model, reproject it to your UTM zone and check one known distance. Save the EPSG code in the project notes.'],
        ['Prepare the terrain', 'Create hillshade, contours every 10 m and a slope map in percent with the classes 0 to 5, 5 to 15, 15 to 30 and above 30.'],
        ['Fix the end points', 'Choose the farms and a safe place for the junction on the main road, away from bends. Write down their coordinates and heights.'],
        ['Draw three routes', 'Draw route A as short as possible, route B with a gradient of at most 8%, and route C with as few stream crossings as possible. To hold 8% between contours of 10 m, the line needs at least 125 m of length from one contour to the next.'],
        ['Read the heights', 'Place points every 50 m along each route, read their heights from the elevation model and export them as a CSV file. Smooth the heights over three points, because the grid is rough.'],
        ['Calculate the profile', 'Write a script that gives length, total climb, steepest 200 m and the share of the length above 8% for each route.'],
        ['Judge the ground beside the road', 'Read the cross slope from the slope map. Where it is above 30%, the road needs a deep cut or a wall. Count these metres. Count the stream crossings too.'],
        ['Recommend', 'Put all values into one table, choose weights for the criteria, and test whether another reasonable set of weights changes the winner.'],
      ],
      deliverables: ['A map sheet with three routes, scale bar, north arrow and legend', 'Three height profiles', 'A comparison table with your weights', 'A recommendation of one page with the points that must be surveyed on site'],
      expected: 'Usually the shortest route is far too steep, for example 2.1 km with pieces of 18%. The 8% route is longer, for example 3.6 km. Your recommendation says what the extra length buys.',
      rubric: [
        ['Correct coordinates', 20, 'The system is in metres and named, and a known distance was checked'],
        ['Routes', 25, 'Three really different ideas, each following its own rule'],
        ['Numbers', 30, 'Length, climb, steepest 200 m, steep cross slopes and crossings are given for all routes in the same way'],
        ['Recommendation', 25, 'The choice follows from the table, survives a second set of weights or says that it does not, and names the limits of the data'],
      ],
      mistakes: ['Trusting single height steps of the grid. A jump of 5 m between two cells is often noise, so judge pieces of 200 m', 'Drawing a road straight through a village or a graveyard. Look at the satellite image before you decide', 'Hiding a bad value in a weighted sum. Show the plain values as well'],
      extensions: ['Calculate the catchment above the largest crossing and keep it for the drainage project', 'Let a least-cost tool of QGIS find a route, and explain where it differs from yours'],
      documentation: 'Write the date and source of all map data. Save the QGIS project with relative paths, so that it opens on another computer.',
      portfolio: 'Lead with the map and the table. Reviewers want to see the comparison before the method.',
      interview: 'Be ready to explain why you did not choose the shortest route, and what could change your mind after a site visit.',
      safety: 'This is desk work. If you visit the area, stay on public roads, ask before you enter private land, and do not go alone into steep terrain.',
    },
  ],
};
