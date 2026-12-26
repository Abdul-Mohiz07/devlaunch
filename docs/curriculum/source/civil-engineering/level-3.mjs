export default {
  goal: 'You can describe a soil and the stress in it, check a footing and a small wall, calculate flow in pipes and channels, size a drain for a storm, and explain how reinforced concrete and steel members resist bending and compression.',
  modules: [
    {
      key: 'soil-mechanics',
      title: 'Describe a soil and the stress inside it',
      why: 'Every structure ends in the ground, and the ground is the part of the design that you can see least and change least.',
      hours: 10,
      after: ['loads-safety'],
      objectives: ['Calculate the unit weight of a soil from its void ratio and grain density', 'Tell sand, silt and clay apart by behaviour and by plasticity', 'Calculate total, pore and effective stress at a depth', 'Find the shear strength of a soil from its friction angle'],
      topics: ['Soil phases and void ratio', 'Grain size and plasticity', 'Effective stress', 'Shear strength', 'Permeability', 'Ground investigation'],
      terms: {
        'Void ratio': 'The volume of the empty spaces in a soil divided by the volume of the solid grains.',
        'Pore water pressure': 'The pressure of the water in the spaces between the grains, written u.',
        'Effective stress': 'The stress that the grains carry, which is the total stress minus the pore water pressure.',
        'Plasticity index': 'The liquid limit minus the plastic limit, which shows how much a clay changes with water.',
        'Friction angle': 'An angle that describes how much shear a grain contact can carry for a given push, written phi.',
        'Permeability': 'How fast water flows through a soil, written k, in metres per second.',
        'Water table': 'The level below which the spaces of the soil are full of water.',
      },
      lesson: [
        ['Grains, water and air', [
          'A soil is a pile of mineral grains with spaces between them. The spaces hold air, water or both. The void ratio e is the volume of the spaces divided by the volume of the grains. The grains are mostly mineral, with a density near 2.65 times that of water.',
          'If a soil is full of water, its unit weight is (2.65 + e) x 9.81 / (1 + e). For e = 0.7 this gives 3.35 x 9.81 / 1.7 = 19.3 kN/m3. Dry, it weighs 15.3 kN/m3. Most soils lie between about 16 and 21 kN/m3.',
        ]],
        ['Sand, silt and clay', [
          'Grain size gives the first picture. Sand grains are larger than about 0.06 mm, silt grains lie between about 0.002 and 0.06 mm, and clay grains are smaller. Sand drains fast, and its strength comes from friction. Clay drains very slowly, and it is sticky.',
          'Clay changes with its water content. The liquid limit is the water content at which it starts to flow, and the plastic limit is the one at which it starts to crumble. Their difference is the plasticity index. Limits of 52% and 24% give an index of 28, which is high. Such clays swell when wet and shrink when dry, and they crack light buildings.',
        ]],
        ['Effective stress', [
          'Soil carries load only through its grains. The water between them takes part of the total stress as pore water pressure u. The part that presses the grains together is the effective stress: sigma prime = sigma - u. Strength and settlement depend on this value, and not on the total.',
          'Take a soil of 17 kN/m3 above the water table at 2 m, and 19 kN/m3 below it. At 6 m depth the total stress is 17 x 2 + 19 x 4 = 110 kPa. The water is 4 m deep, so u = 39.2 kPa. The effective stress is 110 - 39.2 = 70.8 kPa. A flood that raises the water to the surface lowers the effective stress and the strength.',
        ], { lang: 'python', code: `
g_above, g_below, table = 17.0, 19.0, 2.0     # kN/m3, kN/m3, m
for z in (2, 4, 6):
    total = g_above * min(z, table) + g_below * max(z - table, 0)
    u = 9.81 * max(z - table, 0)
    print(f"depth {z} m  total {total:5.1f}  pore {u:5.1f}  effective {total - u:5.1f} kPa")
` }],
        ['Shear strength', [
          'Soil fails by sliding along a surface. The shear strength there is c + sigma prime x tan(phi). Here c is cohesion, which clean sand does not have, and phi is the friction angle. Sand has a friction angle of roughly 30 to 40 degrees.',
          'For sand with phi = 32 degrees under an effective stress of 100 kPa, the strength is 100 x 0.625 = 62.5 kPa. A heap of dry sand rests at an angle near phi. A clay that is loaded fast has no time to drain, so its strength is quoted as an undrained value and not from phi.',
        ]],
        ['Water flow and ground investigation', [
          'Water flows through soil with the speed v = k x i, where i is the hydraulic gradient, the head lost per metre of path. Clean sand has a k of roughly 10^-5 to 10^-3 m/s, and clay often less than 10^-9 m/s. For k = 10^-5 m/s, i = 0.2 and a flow area of 50 m2, the flow is 10^-4 m3/s, or 0.1 litre per second.',
          'You cannot guess these numbers from the surface. A ground investigation uses boreholes, samples and tests, and its report gives the layers, the water level and the design values. A real foundation needs this report and a geotechnical engineer.',
        ]],
      ],
      example: 'A school boundary wall stands well for ten dry years. After a heavy monsoon the water table rises behind it, the effective stress in the soil under its footing falls, and the wall leans.',
      resources: {
        'fhwa-structures-training': 'Browse the geotechnical training topics to see what a ground investigation covers, before you read about any one test.',
        'ocw-groundwater': 'Look for the notes on Darcy law and hydraulic conductivity, and compare their symbols with the ones used here.',
      },
      exercises: [
        ['A soil has grains with a density of 2.70 times that of water and a void ratio of 0.6. Find its saturated unit weight.', 'The result is (2.70 + 0.6) x 9.81 / 1.6 = 20.2 kN/m3.'],
        ['The water table is at 3 m. The soil above is 18 kN/m3, and below it 20 kN/m3. Find the effective stress at 8 m depth. Check it with the script.', 'The total stress is 54 + 100 = 154 kPa, the pore pressure is 49.1 kPa, and the effective stress is about 105 kPa.', 'Change the three parameters in the script and compare.'],
        ['With permission, take a handful of garden soil, wet it and roll it into a thread on your palm. Note the width at which the thread starts to crack.', 'A thread that cracks at about 3 mm shows a soil near its plastic limit. A soil that will not roll at all is sandy or silty.'],
      ],
      tools: ['python'],
      otherTools: ['Garden trowel'],
      skills: ['Soil description', 'Effective stress', 'Shear strength'],
      quiz: [
        { q: 'A soil has grain density 2.65 times that of water and a void ratio of 0.8. What is its dry unit weight?', n: 14.4, tol: 0.1, unit: 'kN/m3', calc: '2.65 * 9.81 / 1.8', why: 'The dry unit weight is 2.65 x 9.81 / (1 + 0.8) = 14.44 kN/m3. A dry soil with a higher void ratio is lighter.' },
        { q: 'The water table is at the ground surface and the unit weight is 19 kN/m3. What is the effective stress at 5 m depth?', n: 45.95, tol: 0.1, unit: 'kPa', calc: '19 * 5 - 9.81 * 5', why: 'The total stress is 95 kPa and the pore pressure is 49.05 kPa. The difference is 45.95 kPa.' },
        { q: 'A soil has c = 10 kPa and phi = 25 degrees. What is its shear strength under an effective stress of 80 kPa?', n: 47.3, tol: 0.1, unit: 'kPa', calc: '10 + 80 * tan(radians(25))', why: 'The strength is 10 + 80 x tan 25 = 10 + 37.3 = 47.3 kPa.' },
        { q: 'A heavy rain lifts the water table to the surface of a slope. What happens to the effective stress?', a: ['It falls, because pore pressure rises', 'It rises, because the soil is heavier when wet', 'It stays the same, because the total stress is the same'], why: 'The weight rises a little, but the pore pressure rises more. Strength follows the effective stress, so slopes fail during and after heavy rain.' },
        { q: 'A building on clay settles for years after the construction, but a building on sand settles in days. Why?', a: ['Water leaves the clay very slowly', 'Clay has a larger friction angle than sand', 'Sand loses its strength when it is loaded'], why: 'Squeezing out the water lets the grains move closer. In clay the flow is far slower than in sand. The friction angle of clay is not larger.' },
      ],
      projects: ['plot-footing-wall'],
      completion: ['You can calculate total, pore and effective stress in a layered soil', 'You can explain why a soil investigation cannot be replaced by a guess', 'You scored at least 70% in the assessment'],
      bridge: 'You know what the soil carries and how it fails, so the next module uses this to find out how large a footing and a wall must be.',
      replaces: [],
    },
    {
      key: 'foundations',
      title: 'Check a footing and a retaining wall',
      why: 'Foundations hide the largest cost and the largest risk of a building, and a mistake there can be repaired only with great effort.',
      hours: 10,
      after: ['soil-mechanics'],
      objectives: ['Name the two checks that every foundation needs', 'Calculate the bearing capacity of a strip footing in sand', 'Estimate the settlement of a clay layer', 'Check a gravity retaining wall against sliding and overturning'],
      topics: ['Footings, rafts and piles', 'Bearing capacity', 'Settlement', 'Earth pressure', 'Sliding and overturning', 'Water behind a wall'],
      terms: {
        'Bearing capacity': 'The largest pressure that a soil can carry under a footing before it fails.',
        'Settlement': 'The downward movement of a structure as the soil under it compresses.',
        'Differential settlement': 'Settlement that is different from one part of a building to another.',
        'Active earth pressure': 'The push of a soil on a wall that is allowed to move slightly away from it.',
        'Pile': 'A long, slim column that is driven or cast into the ground to pass load to deeper layers.',
        'Raft': 'A wide slab under a whole building that spreads the load over a large area.',
      },
      lesson: [
        ['Two checks for every footing', [
          'An isolated footing carries one column, and a strip footing runs under a wall. A raft is a slab under the whole building, and piles reach through weak soil to a better layer.',
          'Each foundation needs two checks. The soil must not fail under the load, which is the bearing check. And the building must not sink too much or unevenly, which is the settlement check. In clay the second one often decides.',
        ]],
        ['Bearing capacity', [
          'For a strip footing of width B at depth D in sand, the ultimate pressure is q = gamma x D x Nq + 0.5 x gamma x B x Ngamma. The factors depend on the friction angle. For 30 degrees they are Nq = 18.4 and Ngamma = 22.4, as the script shows.',
          'With gamma = 18 kN/m3, D = 1.0 m and B = 1.5 m, the ultimate pressure is 331 + 302 = 634 kPa. You do not design for this value. Divide by a factor of safety such as 3, which must come from your code, and you get about 211 kPa. A wider footing raises the second term, and a deeper one raises the first.',
        ], { lang: 'python', code: `
from math import exp, pi, tan, radians
phi = radians(30)
Nq = exp(pi * tan(phi)) * tan(pi / 4 + phi / 2) ** 2
Ng = 2 * (Nq + 1) * tan(phi)
gamma, D, B = 18.0, 1.0, 1.5
q_ult = gamma * D * Nq + 0.5 * gamma * B * Ng
print(f"Nq {Nq:.1f}  Ngamma {Ng:.1f}")
print(f"ultimate {q_ult:.0f} kPa, allowable with factor 3: {q_ult / 3:.0f} kPa")
` }],
        ['Settlement of a clay layer', [
          'In clay, load squeezes out water, and the layer gets thinner for years. For a layer of thickness H, the change is S = Cc x H / (1 + e0) x log10((s0 + ds) / s0). Here s0 is the effective stress in the middle of the layer before loading, ds is the added stress, and Cc and e0 come from a test.',
          'Take H = 4 m, Cc = 0.3, e0 = 0.9, s0 = 60 kPa and ds = 40 kPa. Then S = 0.3 x 4 / 1.9 x log10(100 / 60) = 0.14 m. This is 140 mm, too large for a house. Even a small settlement hurts if one side sinks more than the other, because walls crack and doors jam. Engineers use rafts or piles when the numbers are too large.',
        ]],
        ['A gravity retaining wall', [
          'Soil behind a wall pushes it. For a wall that may move slightly, the active pressure coefficient is Ka = (1 - sin phi) / (1 + sin phi), which is 1/3 for 30 degrees. For a wall of height H = 3 m and a soil of 18 kN/m3, the push is 0.5 x Ka x gamma x H2 = 27 kN for every metre of wall. It acts at one third of the height, so it turns the wall about the toe with 27 kN m.',
          'Suppose the wall is a concrete block of 2 m by 3 m. It weighs 2 x 3 x 24 = 144 kN per metre and resists overturning with 144 kN m, so the factor is 144 / 27 = 5.3. For sliding, assume a friction coefficient of 0.5. The resistance is 72 kN, and the factor is 2.7. Many codes ask for about 1.5 and 2, but check yours.',
        ]],
        ['Water decides', [
          'If rain fills the soil behind the wall, water adds its own push of 0.5 x 9.81 x 3^2 = 44 kN per metre. A rough sum with the soil push gives 71 kN. The overturning factor falls to 2.0, and the sliding factor to 1.0.',
          'So walls have drains, weep holes and gravel behind them. Blocked drains appear in many failures. Always calculate the wet case, not only the dry one.',
        ]],
      ],
      example: 'A homeowner builds a garden wall of brick on the edge of a slope without drains. After the first monsoon, the wall leans forward by 10 cm, and the cracks follow the line of the joints.',
      resources: {
        'fhwa-structures-training': 'Look at the geotechnical topics to see how many separate checks are listed for one foundation or wall.',
        'ocw-groundwater': 'Use the notes on seepage and flow nets to see how water moves under and behind a structure.',
      },
      exercises: [
        ['Find the allowable pressure with a factor of 3 for a strip footing of 2.0 m width at 1.0 m depth in the same sand. Use the script.', 'The ultimate pressure is 734 kPa and the allowable pressure is 245 kPa.', 'Change B in the script from 1.5 to 2.0.'],
        ['Calculate Ka for phi = 35 degrees and the push on a wall of 4 m height with gamma = 18 kN/m3.', 'Ka = 0.271 and the push is 0.5 x 0.271 x 18 x 16 = 39 kN per metre.'],
        ['Look at a retaining wall or terrace wall near you. Photograph the top, the face and the foot. Find drains or weep holes and look for water stains or leaning.', 'You can say if the wall has drains and where its water goes.', 'Stay on the public side, and do not stand below a wall that looks damaged.'],
      ],
      tools: ['python'],
      otherTools: ['Phone camera'],
      skills: ['Bearing capacity', 'Settlement estimate', 'Retaining wall checks'],
      quiz: [
        { q: 'A strip footing of 2.0 m width at 1.0 m depth in sand has Nq = 18.4 and Ngamma = 22.4. Take gamma = 18 kN/m3. What is the allowable pressure with a factor of 3?', n: 245, tol: 1, unit: 'kPa', calc: '(18 * 1 * 18.4 + 0.5 * 18 * 2 * 22.4) / 3', why: 'The ultimate pressure is 331.2 + 403.2 = 734.4 kPa, and 734.4 / 3 = 244.8 kPa.' },
        { q: 'A clay layer of 3 m has Cc = 0.25 and e0 = 0.8. The stress in its middle rises from 50 to 100 kPa. What is the settlement?', n: 125, tol: 1, unit: 'mm', calc: '0.25 * 3 / 1.8 * log10(100 / 50) * 1000', why: 'S = 0.25 x 3 / 1.8 x log10(2) = 0.1254 m, which is 125 mm.' },
        { q: 'What is Ka for a soil with a friction angle of 35 degrees?', n: 0.271, tol: 0.002, unit: '', calc: '(1 - sin(radians(35))) / (1 + sin(radians(35)))', why: 'sin 35 = 0.574, so Ka = 0.426 / 1.574 = 0.271.' },
        { q: 'A wall leans forward after the rainy season, and its weep holes are filled with mud. What is the likely cause?', a: ['Water pressure built up behind the wall', 'The concrete of the wall lost its strength in the rain', 'The friction angle of the soil rose when wet'], why: 'Water pushes with 0.5 x 9.81 x H2 in addition to the soil. Blocked drains let it grow. Concrete does not weaken quickly, and a wet soil does not gain friction.' },
        { q: 'Two neighbouring columns carry the same load, but one stands on sand and the other on clay. Why is this a problem?', a: ['They settle by different amounts and crack the frame', 'The sand footing will always fail in bearing', 'The columns will carry different loads in the beginning'], why: 'Differential settlement is often worse than total settlement, because it bends the structure. Sand does not fail in bearing by itself.' },
      ],
      projects: ['plot-footing-wall'],
      completion: ['You can calculate allowable bearing pressure and say which values you assumed', 'You can check a wall for sliding and overturning in a dry and a wet case', 'You scored at least 70% in the assessment'],
      bridge: 'Water was the villain in this module, so the next one learns to calculate how water moves in pipes and channels.',
      replaces: [],
    },
    {
      key: 'hydraulics-pipes',
      title: 'Calculate flow in pipes, channels and pumps',
      why: 'Water supply, sewers, drains and dams all depend on how much water moves, how fast and with what loss of energy.',
      hours: 10,
      after: ['statics', 'calc-scripts'],
      objectives: ['Convert between height of water and pressure', 'Calculate velocity from flow and pipe size', 'Estimate the head loss of a pipe with the Hazen-Williams formula', 'Find the flow of a channel with the Manning formula'],
      topics: ['Pressure and head', 'Continuity', 'Head loss in pipes', 'Open channel flow', 'Froude number', 'Pump power and water hammer'],
      terms: {
        'Head': 'The energy of water expressed as a height in metres.',
        'Discharge': 'The volume of water that passes a section each second, written Q, in m3/s.',
        'Head loss': 'The part of the head that friction uses up along a pipe.',
        'Hydraulic radius': 'The area of the flow divided by its wetted perimeter.',
        'Roughness': 'A number that tells how much a surface slows the water, such as Manning n.',
        'Water hammer': 'A pressure surge in a pipe, caused by a sudden change of flow.',
      },
      lesson: [
        ['Pressure is height', [
          'A column of water of height h presses with 9.81 x h kPa. A tank with its water surface 25 m above a tap gives 245 kPa when the tap is closed. Engineers say "25 m of head". Pipes, hills and pumps are all measured in metres.',
          'Along a pipe, the total head is the height above a reference plus the pressure head plus v2 / 2g. If water flows, friction uses up head, and the pressure at the tap falls.',
        ]],
        ['How much and how fast', [
          'The discharge is the area times the velocity: Q = A x v. A pipe of 200 mm diameter has an area of 0.0314 m2. If it carries 30 litres per second, which is 0.03 m3/s, the velocity is 0.03 / 0.0314 = 0.95 m/s.',
          'A velocity of about 0.6 to 2 m/s is common in water mains. Too slow lets dirt settle, and too fast gives noise, wear and large losses. A pipe of half the diameter has a quarter of the area, so the velocity is four times larger.',
        ]],
        ['Friction in pipes', [
          'Water loses head along a pipe. For water supply the Hazen-Williams formula is common: h = 10.67 x L x Q^1.852 / (C^1.852 x D^4.87), with L and D in metres and Q in m3/s. The factor C describes the pipe wall. Here 120 is an assumption, and the real value depends on the material and age.',
          'For a pipe of 1,000 m with 30 litres per second, the table shows how strongly the diameter matters. A pipe of 150 mm loses 23.4 m, and one of 200 mm only 5.8 m, which is about one quarter. A bigger pipe costs more, and a small one costs pump energy every day.',
        ], { lang: 'python', code: `
from math import pi
def hazen_williams(q, d, length, c=120):
    return 10.67 * length * q ** 1.852 / (c ** 1.852 * d ** 4.87)

for d in (0.15, 0.20, 0.25, 0.30):
    v = 0.03 / (pi * d * d / 4)
    print(f"D {d * 1000:.0f} mm  v {v:.2f} m/s  loss {hazen_williams(0.03, d, 1000):5.2f} m per km")
` }],
        ['Open channels', [
          'In a drain or a river, gravity moves the water, and the surface is free. The Manning formula gives the velocity: v = R^(2/3) x S^(1/2) / n. R is the hydraulic radius, which is area divided by wetted perimeter. S is the slope of the channel, and n is the roughness.',
          'Take a concrete channel, 1.0 m wide, with 0.5 m of water, a slope of 0.002 and n = 0.013. The area is 0.5 m2, the perimeter is 2.0 m, and R = 0.25 m. Then v = 1.37 m/s and Q = 0.68 m3/s. An earth channel with n = 0.025 gives only 0.35 m3/s. The Froude number v / sqrt(g x y) is 0.62, so the flow is slow and calm. Above 1 it is fast and shooting, and a hydraulic jump can form.',
        ]],
        ['Pumps and surges', [
          'A pump that lifts Q = 0.02 m3/s by H = 30 m needs a water power of 9.81 x 0.02 x 30 = 5.9 kW. With an efficiency of 65%, the motor takes 9.1 kW.',
          'If you close a valve fast, the moving water cannot stop at once. It builds a pressure wave that can burst pipes. For a stiff pipe, a wave speed near 1,000 m/s and a change of velocity of 1 m/s give about 1 MPa, which is 100 m of head. Slow valves and air vessels prevent this. Never design a pump line without checking the surge.',
        ]],
      ],
      example: 'A village pump lifts water to a tank by a pipe of 100 mm. The operator replaces it with a pump that is twice as strong, and the pipe joints leak within a month, because the surge when the pump stops was never calculated.',
      resources: {
        'openstax-physics': 'Look for the parts on fluid mechanics and Bernoulli equation, and compare the symbols with this lesson.',
        'ocw-unified-fluids': 'Find the first notes on fluid statics and flow, and check your pressure calculation with theirs.',
      },
      exercises: [
        ['A pipe of 250 mm carries 50 litres per second. Find the velocity. Then find the head loss for 800 m with C = 120.', 'The velocity is 1.02 m/s, and the loss is about 4.0 m for 800 m.', 'Use the function in the script.'],
        ['Find the flow of a rectangular channel of 1.5 m width, 0.6 m water depth, a slope of 0.001 and n = 0.015.', 'A = 0.9 m2, P = 2.7 m, R = 0.333 m, v = 1.01 m/s and Q = 0.91 m3/s.'],
        ['Put a hose or a tube on a tap and lift the free end by 1 m, 2 m and 3 m on a stair. Watch how the water jet changes at the end, and write down the maximum height of the jet.', 'The jet never rises above the height of the water surface of the supply, less friction.'],
      ],
      tools: ['python'],
      otherTools: ['Garden hose'],
      skills: ['Pipe hydraulics', 'Open channel flow', 'Pump power'],
      quiz: [
        { q: 'A tank has its water level 30 m above a tap. What is the static pressure at the closed tap?', n: 294.3, tol: 0.5, unit: 'kPa', calc: '9.81 * 30', why: 'Pressure = 9.81 x head = 9.81 x 30 = 294.3 kPa. This is the highest the pressure can be, and it falls when the water flows.' },
        { q: 'A pipe of 250 mm diameter carries 0.05 m3/s. What is the velocity?', n: 1.02, tol: 0.01, unit: 'm/s', calc: '0.05 / (pi * 0.25**2 / 4)', why: 'The area is 0.0491 m2, and 0.05 / 0.0491 = 1.02 m/s.' },
        { q: 'A pump lifts 0.01 m3/s by 20 m with an efficiency of 60%. What is the power taken from the motor?', n: 3.27, tol: 0.02, unit: 'kW', calc: '9.81 * 0.01 * 20 / 0.6', why: 'The water power is 9.81 x 0.01 x 20 = 1.96 kW, and 1.96 / 0.6 = 3.27 kW.' },
        { q: 'A pipe of 150 mm loses 23 m of head per km at a given flow. The same flow goes through a pipe of 200 mm. What is the loss about?', a: ['A quarter of the first value', 'Half of the first value', 'Three quarters of the first value'], why: 'The loss depends on the diameter to the power of about 4.87. A pipe that is one third larger has a loss of about 0.25 of the first.' },
        { q: 'A channel has the same slope and depth, but its lining changes from smooth concrete to rough earth. What happens to the flow?', a: ['It falls, because n is larger', 'It rises, because the earth is softer', 'It stays the same, because the slope is the same'], why: 'The flow is proportional to 1/n. A rougher wall slows the water, so the same depth carries less flow.' },
      ],
      projects: ['catchment-culvert'],
      completion: ['You can find the velocity and the head loss in a pipe', 'You can calculate the flow of a simple channel with the Manning formula', 'You scored at least 70% in the assessment'],
      bridge: 'You can move water through channels and pipes, and the next module asks how much water the rain will bring to them.',
      replaces: [],
    },
    {
      key: 'hydrology-drainage',
      title: 'Size a drain for the rain of one storm',
      why: 'Flooding is what most people see of civil engineering, and it happens when a drain was sized for less rain than fell.',
      hours: 10,
      after: ['hydraulics-pipes', 'gis-terrain'],
      objectives: ['Explain a return period as a probability', 'Estimate the peak flow of a small catchment with the rational method', 'Choose a pipe or culvert size from its full flow capacity', 'Estimate the storage that cuts a peak to a limit'],
      topics: ['Rainfall and return period', 'Runoff coefficient', 'Rational method', 'Time of concentration', 'Culvert capacity', 'Detention storage'],
      terms: {
        'Return period': 'The average number of years between storms of at least a given size.',
        'Runoff coefficient': 'The share of the rain that runs off the surface and does not soak into the ground.',
        'Time of concentration': 'The time that water needs to run from the farthest point of a catchment to the outlet.',
        'Intensity': 'The rate of the rain in millimetres per hour.',
        'Culvert': 'A short pipe or box that carries a stream or a drain under a road.',
        'Detention': 'Holding water in a pond or tank for a while, to release it more slowly.',
      },
      lesson: [
        ['A storm has a probability', [
          'A "10-year storm" does not come every 10 years. It has a chance of 1 in 10 in any year. Over 20 years the chance to see at least one is 1 - 0.9^20 = 88%. A bridge that will stand for 100 years will see a 100-year storm with a chance of 63%.',
          'A garden drain may use 2 years, a road culvert 25 years, and a bridge much more. The intensities for each return period come from your weather office as intensity-duration-frequency curves. Without local data a design is only a guess.',
        ]],
        ['The rational method', [
          'For small catchments, the peak flow is Q = C x i x A / 360, with Q in m3/s, intensity i in mm/h, and the area A in hectares. The runoff coefficient C is about 0.1 to 0.3 for gardens and fields, and 0.8 to 0.95 for roofs and asphalt.',
          'A catchment of 12 ha with C = 0.6 and a storm of 75 mm/h gives 0.6 x 75 x 12 / 360 = 1.5 m3/s. Now suppose that the same land is covered by houses and roads. If C rises from 0.3 to 0.7, the peak goes from 0.75 to 1.75 m3/s. Building on the field has more than doubled the flood, and no drain was changed.',
        ]],
        ['Which rain counts', [
          'The rain must last long enough that the whole catchment can contribute. This duration is the time of concentration. If the water needs 10 minutes over the ground and then runs 600 m through a channel at 1.2 m/s, which takes 500 seconds, the time is about 18 minutes. You read the intensity for 18 minutes, and not for a short shower.',
          'A short storm gives too much intensity and an oversized drain. A long one gives too little and a flooded street. The method works only for small areas, and your drainage manual gives the limit. Larger areas need a model such as SWMM.',
        ]],
        ['Choose the pipe', [
          'Use the Manning formula for a pipe that runs full. A pipe of 1.0 m, with a slope of 0.5% and n = 0.013, has a velocity of 2.16 m/s and carries 1.70 m3/s. This covers 1.5 m3/s, but with only 13% in reserve, so the script rejects it. A pipe of 0.9 m carries only 1.28 m3/s. The script shows more sizes.',
          'A real culvert also depends on its entrance and on the upstream water level. Debris can block a small pipe, so designers keep a reserve.',
        ], { lang: 'python', code: `
from math import pi
q_peak = 0.6 * 75 * 12 / 360
print(f"peak flow {q_peak:.2f} m3/s")
for d in (0.75, 0.9, 1.0, 1.2):
    area, r = pi * d * d / 4, d / 4
    v = r ** (2 / 3) * 0.005 ** 0.5 / 0.013
    note = "ok" if v * area >= q_peak * 1.15 else "too small or no reserve"
    print(f"D {d:.2f} m  v {v:.2f} m/s  Q {v * area:.2f} m3/s  {note}")
` }],
        ['Hold it back', [
          'A pond can cut the peak. Suppose the inflow rises to 1.5 m3/s and falls again over one hour, as a triangle. If the pond releases 0.5 m3/s, the water above this line must be stored. The volume is 0.5 x 3,600 s x (1 - 0.5 / 1.5) x (1.5 - 0.5) = 1,200 m3. This is a quick estimate, because a real outlet releases more as the pond fills.',
          'Planners often ask for a pond so that the peak after building does not exceed the peak before. Also add a margin, because rain is becoming heavier in many regions.',
        ]],
      ],
      example: 'A new road with a pipe of 600 mm is built across a stream. Houses are built upstream over the next ten years, and the road floods in the first heavy storm, because the pipe was sized for the farm land.',
      resources: {
        'swmm': 'Find the user documentation and look at the basic example of a subcatchment that drains into a pipe, to see how the same numbers go into a model.',
        'epa-basins': 'Look through the tutorials for the watershed topics and see which inputs are needed for a whole river basin.',
      },
      exercises: [
        ['Find the peak flow of a catchment of 20 ha with C = 0.5 and a storm of 60 mm/h. Select a pipe diameter from the script that carries it with a reserve of 15%.', 'The peak is 1.67 m3/s, and the pipe of 1.2 m is the smallest in the list with enough reserve.', 'Change the first line of the script to your values.'],
        ['Find the chance that a 25-year storm happens at least once in 10 years.', 'The chance is 1 - 0.96^10 = 33.5%.'],
        ['Walk around your street after the next rain. Note where water stands, where it flows and where it enters a drain. Make a simple sketch with arrows.', 'Your sketch shows at least one low point where water collects, and one outlet.', 'Do not enter flowing water or open drains.'],
      ],
      tools: ['python', 'qgis'],
      otherTools: [],
      skills: ['Rational method', 'Culvert sizing', 'Detention estimate'],
      quiz: [
        { q: 'A catchment of 20 ha has C = 0.5 and a storm of 60 mm/h. What is the peak flow?', n: 1.67, tol: 0.02, unit: 'm3/s', calc: '0.5 * 60 * 20 / 360', why: 'Q = C x i x A / 360 = 0.5 x 60 x 20 / 360 = 1.67 m3/s.' },
        { q: 'What is the chance that a 25-year storm occurs at least once in 10 years?', n: 33.5, tol: 0.2, unit: '%', calc: '(1 - (1 - 1 / 25) ** 10) * 100', why: 'The chance of no event in one year is 0.96. Over 10 years it is 0.96^10 = 0.665, so the chance of at least one is 33.5%.' },
        { q: 'An inflow of 2.0 m3/s rises and falls as a triangle over 1,800 s. A pond releases 0.5 m3/s. What is the storage volume?', n: 1012.5, tol: 1, unit: 'm3', calc: '0.5 * 1800 * (1 - 0.5 / 2.0) * (2.0 - 0.5)', why: 'The part of the triangle above 0.5 has a base of 1,800 x 0.75 = 1,350 s and a height of 1.5 m3/s, so its area is 0.5 x 1,350 x 1.5 = 1,012.5 m3.' },
        { q: 'A field is changed to a car park. What happens to the peak flow of the catchment?', a: ['It rises, because the runoff coefficient rises', 'It stays the same, because the rain is the same', 'It falls, because water runs off faster and leaves earlier'], why: 'More of the rain runs off, and faster. Both raise the peak. Smooth surfaces also shorten the time of concentration.' },
        { q: 'A catchment has a time of concentration of 40 minutes. You use the intensity of a 5-minute storm. What is the result?', a: ['An oversized drain, because the intensity is too high', 'A too small drain, because the storm is too short', 'The same pipe, because the storm duration does not matter'], why: 'Short bursts are more intense than long rains. The whole catchment contributes only after 40 minutes, so using the 5-minute value overestimates the peak.' },
      ],
      projects: ['catchment-culvert'],
      completion: ['You can estimate a peak flow and choose a pipe with a reserve', 'You can say what you need from the weather office for a drainage design', 'You scored at least 70% in the assessment'],
      bridge: 'Water and soil are now in your calculations, and the next module turns to the material that carries most buildings, reinforced concrete.',
      replaces: [],
    },
    {
      key: 'rc-design',
      title: 'See how reinforced concrete resists bending',
      why: 'Most buildings around you are reinforced concrete, and its behaviour is the base for understanding both good design and the cracks that you see.',
      hours: 10,
      after: ['beam-diagrams', 'construction-materials', 'loads-safety'],
      objectives: ['Explain where the steel goes in a beam and why', 'Calculate the moment capacity of a rectangular beam', 'Check that the steel yields before the concrete crushes', 'Explain the job of stirrups, cover and anchorage'],
      topics: ['Cracked section', 'Stress block', 'Moment capacity', 'Ductile and brittle failure', 'Shear and stirrups', 'Cover and detailing'],
      terms: {
        'Effective depth': 'The distance from the top of the beam to the centre of the tension steel, written d.',
        'Stress block': 'A rectangle that replaces the real stress in the compressed concrete, to make the calculation simple.',
        'Under-reinforced': 'A beam with so little steel that the steel yields before the concrete crushes.',
        'Stirrup': 'A closed loop of thin bar around the main bars, which resists shear and holds them in place.',
        'Cover': 'The concrete between the surface and the steel bars.',
        'Anchorage': 'The length of bar that is needed so that it cannot be pulled out of the concrete.',
      },
      lesson: [
        ['Steel where the pull is', [
          'In a beam that sags, the bottom is pulled and the top is pushed. Concrete in tension cracks at a small load, so the steel takes all the pull. Thin cracks do no harm, and the concrete above them carries the push.',
          'In a beam that is continuous over a column, the top is pulled at the support, so the steel goes to the top there. Begin with the moment diagram, and put the steel on the side that it pulls.',
        ]],
        ['The capacity of a section', [
          'At failure, the concrete near the top carries the push in a rectangle of depth a, and the steel carries the pull. Both forces are equal. The push is 0.85 x f x b x a, where f is the concrete strength and b the width. The pull is As x fy. So a = As x fy / (0.85 x f x b).',
          'Take a beam with b = 250 mm and d = 450 mm, three bars of 20 mm so that As = 942 mm2, steel fy = 500 MPa and concrete f = 25 MPa. Then a = 942 x 500 / (0.85 x 25 x 250) = 88.7 mm. The two forces act with the lever arm d - a/2, so M = 942 x 500 x (450 - 44.4) = 191 million N mm, which is 191 kN m. Codes multiply this by a reduction factor below 1, and the details differ between codes.',
        ]],
        ['Let the steel yield first', [
          'With too much steel, the concrete crushes before the steel yields, and the beam breaks suddenly. With less steel, the bars yield first, the cracks widen and the beam sags, so people see the danger. Codes ask for the second case.',
          'A simple measure is the neutral axis depth c = a / 0.85 divided by d. For fy = 500 MPa, the balanced value is about 0.545. Our beam has c / d = 0.23, well below. The script runs the same beam with two to eight bars. With eight bars the value is 0.62, and the section is over-reinforced. Codes also set a minimum of steel, so that a beam does not fail at the first crack.',
        ], { lang: 'python', code: `
from math import pi
b, d, fc, fy = 250, 450, 25, 500             # mm, mm, MPa, MPa
for n in range(2, 9):
    area = n * pi * 20 ** 2 / 4
    a = area * fy / (0.85 * fc * b)
    moment = area * fy * (d - a / 2) / 1e6
    ratio = a / 0.85 / d
    note = "over-reinforced" if ratio > 0.545 else ""
    print(f"{n} bars  As {area:5.0f}  M {moment:5.0f} kN m  c/d {ratio:.2f} {note}")
` }],
        ['Shear and stirrups', [
          'Near the supports the shear force is largest, and it opens cracks at about 45 degrees. Concrete carries a part of the shear, and stirrups carry the rest. Shear failure can be sudden. The spacing is smaller near the supports and larger in the middle, as the shear diagram says.',
          'Stirrups also hold the main bars in place during pouring, and they confine the concrete in columns and in earthquake zones.',
        ]],
        ['Cover, anchorage and the drawing', [
          'The cover protects the steel from rust and from fire. A thin cover gives rust stains within a few years. The code gives the value by exposure. Bars must also be anchored beyond the point where they carry force, and overlaps must be long enough. Both lengths come from the code.',
          'A beam of 6 m with a factored load of 20 kN/m needs 20 x 36 / 8 = 90 kN m. With a reduction factor of 0.9 as an illustration, three bars of 20 mm give 172 kN m and two bars give 119 kN m. Both pass for strength, and then shear, sag, cracking and detailing remain.',
        ]],
      ],
      example: 'A mason moves the bars of a slab 40 mm lower to save concrete. Effective depth falls from 120 mm to 80 mm, and the slab has less than half of the capacity that was intended.',
      resources: {
        'concrete-properties': 'Use the documentation to see how a section is described by points and materials, and recompute the beam of this lesson.',
        'ocw-mechanics-materials-2': 'Browse the course for notes on beams of different materials, and compare their reasoning with this lesson.',
      },
      exercises: [
        ['Find the moment capacity of the beam with four bars of 16 mm and d = 400 mm. Use b = 250 mm, f = 25 MPa and fy = 500 MPa.', 'As = 804 mm2, a = 75.7 mm and M = 146 kN m.'],
        ['Change the script to bars of 25 mm and find the number of bars at which the beam becomes over-reinforced.', 'With 25 mm bars the beam becomes over-reinforced at five bars, and four are still fine.', 'Replace 20 by 25 in the two places of the script.'],
        ['Look at a concrete beam or slab edge that is broken, for example at a building site or a repair, with permission. Find the bars, the cover and the stirrups.', 'You can say which bars are main bars and which are stirrups, and measure the cover.', 'Stay outside the work area. Do not go under loaded structures.'],
      ],
      tools: ['python'],
      otherTools: ['Phone camera'],
      skills: ['Reinforced concrete behaviour', 'Moment capacity', 'Detailing awareness'],
      quiz: [
        { q: 'What is the area of four bars of 16 mm diameter?', n: 804, tol: 1, unit: 'mm2', calc: '4 * pi * 16**2 / 4', why: 'One bar has an area of 201 mm2, and 4 x 201 = 804 mm2.' },
        { q: 'A beam has b = 250 mm, As = 804 mm2, fy = 500 MPa and f = 25 MPa. What is the stress block depth a?', n: 75.7, tol: 0.2, unit: 'mm', calc: '804.2 * 500 / (0.85 * 25 * 250)', why: 'a = As x fy / (0.85 x f x b) = 402,100 / 5,312.5 = 75.7 mm.' },
        { q: 'The same beam has d = 400 mm. What is its nominal moment capacity?', n: 145.6, tol: 0.5, unit: 'kN m', calc: '804.2 * 500 * (400 - 75.7 / 2) / 1e6', why: 'M = As x fy x (d - a/2) = 402,100 x (400 - 37.85) = 145.6 million N mm.' },
        { q: 'Why does a design aim at steel that yields before the concrete crushes?', a: ['The beam gives a visible warning before it fails', 'The steel is cheaper than the concrete', 'The beam becomes lighter'], why: 'Yielding bars widen the cracks and let the beam sag, so people can see the damage. Crushing is sudden. The cost and the weight have little to do with it.' },
        { q: 'Where should the stirrups be closest together in a simply supported beam under a uniform load?', a: ['Near the supports', 'In the middle of the span', 'At the same spacing everywhere'], why: 'The shear force is largest at the supports and zero in the middle. The stirrups follow the shear diagram.' },
      ],
      projects: ['plot-footing-wall'],
      completion: ['You can calculate the capacity of a rectangular beam and check its ductility', 'You can explain what a stirrup and the cover do', 'You scored at least 70% in the assessment'],
      bridge: 'Concrete is one of the two main materials, and steel members behave differently, because they are slender and can buckle.',
      replaces: [],
    },
    {
      key: 'steel-design',
      title: 'Check a steel beam and a steel column',
      why: 'Steel members are light and slender, so a steel design depends on bracing and buckling as much as on strength.',
      hours: 10,
      after: ['beam-diagrams', 'trusses', 'loads-safety'],
      objectives: ['Explain why an I-section beats a rectangle of equal weight', 'Calculate the yield moment of a section', 'Explain lateral buckling and how bracing prevents it', 'Calculate slenderness and the Euler stress of a column'],
      topics: ['Section shapes', 'Yield moment', 'Lateral-torsional buckling', 'Column slenderness', 'Effective length', 'Connections, fire and corrosion'],
      terms: {
        'Flange': 'The wide top or bottom plate of an I-beam.',
        'Web': 'The thin plate that joins the two flanges of an I-beam.',
        'Radius of gyration': 'A length that shows how far the material lies from the centre of a section, written r.',
        'Slenderness': 'The effective length of a column divided by its radius of gyration.',
        'Effective length': 'The length of an equal pinned column that buckles at the same load.',
        'Lateral bracing': 'A support that stops the compression flange of a beam from moving sideways.',
      },
      lesson: [
        ['Put the steel far away', [
          'In bending, the material near the centre line does little work. An I-section puts most of the steel in the flanges, far from the centre. Take flanges of 150 mm by 12 mm, a web of 8 mm by 276 mm, and a total depth of 300 mm. The area is 5,808 mm2, and the section modulus is 591,000 mm3.',
          'A solid rectangle of the same area and the same depth would be 19.4 mm thick, and its section modulus is only 290,000 mm3. The I-section is twice as strong for the same weight of steel. So steel beams use I-shapes and boxes, and not solid bars.',
        ]],
        ['Bending capacity', [
          'The beam reaches yield first at the outer edge. The yield moment is the section modulus times the yield strength: 591,000 x 250 = 148 million N mm, so 148 kN m for the section above. When the whole section yields, the plastic moment is about 10 to 15% larger for I-shapes.',
          'Codes apply reduction factors, so the usable moment is lower. For real work use the section tables of the supplier, because rolled sections have rounded inner corners that this simple sketch ignores.',
        ], { lang: 'python', code: `
def i_section(bf, tf, tw, h):
    web = h - 2 * tf
    inertia = (bf * h ** 3 - (bf - tw) * web ** 3) / 12
    area = 2 * bf * tf + tw * web
    return area, inertia, inertia / (h / 2)

area, inertia, modulus = i_section(150, 12, 8, 300)
print(f"area {area:.0f} mm2, I {inertia / 1e6:.1f} million mm4, S {modulus:.0f} mm3")
print(f"yield moment {modulus * 250 / 1e6:.0f} kN m")
rect = area / 300
print(f"rectangle of equal area: S {rect * 300 ** 2 / 6:.0f} mm3")
` }],
        ['The flange that wants to escape', [
          'The top flange of a loaded beam is in compression, and like a slender bar it wants to buckle. It can move sideways, and the beam then twists. This is lateral-torsional buckling. A beam on edge, such as a ruler on its narrow side, shows it at once.',
          'The remedy is bracing. A floor slab that is fixed to the top flange holds it. In a workshop with no floor, a cross beam every few metres does the job. A long beam without bracing may carry only a fraction of its yield moment, so the drawing must show the bracing, also for the stage of erection.',
        ]],
        ['Columns', [
          'A column fails by buckling when it is slender. The Euler stress is pi squared x E / (KL/r)^2. Here r is the radius of gyration, and K is the effective length factor. It is 1.0 for a column pinned at both ends, 0.5 for both ends fixed in the ideal case, and 2.0 for a free-standing post fixed at the base.',
          'A hollow square section of 100 mm by 100 mm with a wall of 5 mm has an area of 1,900 mm2 and I = 2.87 million mm4, so r = 38.8 mm. For a length of 4 m and K = 1, the slenderness is 103. The Euler stress is 186 MPa and the load is 354 kN. Real columns are never perfectly straight, so codes use curves below the Euler line.',
        ]],
        ['Connections, fire and rust', [
          'Steel buildings often fail at the joints and not at the members. Bolts can shear, plates can tear, and a block of steel can pull out. A weld needs a qualified welder, because a hidden flaw looks like a good weld.',
          'Steel loses about half of its strength at a temperature of around 550 to 600 degrees, which a normal building fire can reach. Coating, boards or concrete protect it, as the fire rules demand. Rust works slowly, and painting, galvanising and drainage keep water from the steel.',
        ]],
      ],
      example: 'A workshop roof of steel stands well on a calm day. A gust lifts the roof sheets, the purlins lose their side support, and a beam twists sideways, because the bracing that the drawing showed was never fitted.',
      resources: {
        'pynite': 'Read the introduction and run one of the beam examples, then compare its moment with your own calculation.',
        'ocw-mechanics-materials-2': 'Look for the lecture notes on buckling of columns and compare with Euler in this lesson.',
      },
      exercises: [
        ['A section has S = 450,000 mm3 and fy = 275 MPa. Find its yield moment, and the load per metre that a simply supported beam of 5 m can carry in yield.', 'The moment is 123.75 kN m and w = 8 x 123.75 / 25 = 39.6 kN/m.'],
        ['Use the script for a flange of 200 mm by 15 mm, a web of 10 mm and a height of 400 mm. Compare it with a rectangle of equal area.', 'The I-section has a much larger modulus than the rectangle, by a factor of more than 2.'],
        ['Stand a long flat ruler on its narrow edge and press down on the top edge in the middle. Then hold it with a finger to one side in the middle and try again.', 'The ruler twists and falls over by itself the first time, and the second time it carries much more.'],
      ],
      tools: ['python'],
      otherTools: ['Flat ruler'],
      skills: ['Steel section properties', 'Column buckling', 'Bracing'],
      quiz: [
        { q: 'A section has S = 450,000 mm3 and fy = 275 MPa. What is the yield moment?', n: 123.75, tol: 0.1, unit: 'kN m', calc: '450000 * 275 / 1e6', why: 'The moment is S x fy = 450,000 x 275 = 123.75 million N mm, which is 123.75 kN m.' },
        { q: 'A column of 3.5 m effective length has r = 29 mm. What is its slenderness?', n: 120.7, tol: 0.2, unit: '', calc: '3500 / 29', why: 'The slenderness is KL / r = 3,500 / 29 = 120.7.' },
        { q: 'What is the Euler stress for a slenderness of 120 and E = 200,000 MPa?', n: 137.1, tol: 0.3, unit: 'MPa', calc: 'pi**2 * 200000 / 120**2', why: 'The Euler stress is 9.87 x 200,000 / 14,400 = 137.1 MPa. Real columns carry less.' },
        { q: 'A free-standing post is fixed at its base and free at the top. Its effective length factor is 2.0. How does its buckling load compare with the same post pinned at both ends?', a: ['One quarter', 'One half', 'The same'], why: 'The buckling load depends on 1 / (KL)^2, and with K = 2 this is a quarter of the pinned case.' },
        { q: 'Why does a long steel beam without a floor on it carry less than its yield moment?', a: ['The compression flange can buckle sideways', 'Steel loses strength when it is long', 'The tension flange gets longer than the compression flange'], why: 'This is lateral-torsional buckling. The length of the steel has no effect on its yield strength, but unbraced length lets the flange escape.' },
      ],
      projects: ['plot-footing-wall'],
      completion: ['You can calculate the section modulus and the yield moment of an I-shaped section', 'You can explain why bracing is part of the design and not of the building process', 'You scored at least 70% in the assessment'],
      bridge: 'Hand formulas stop being practical for a bridge with many members, and the next level lets Python do the work in matrices.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'catchment-culvert', title: 'Size the drainage of a small catchment and its culvert', hours: 18,
      problem: 'A small catchment drains under a road through a pipe that floods often. You outline the catchment, estimate the peak flow for a chosen storm, choose a pipe diameter, and check what a bigger storm or a future development does.',
      useCase: 'Local road offices and housing schemes must show that drains can carry the rain of a chosen storm before they get approval.',
      skills: ['Catchment mapping', 'Rational method', 'Pipe sizing', 'Sensitivity checks'], tools: ['qgis', 'python'], otherTools: [],
      materials: 'An elevation model of 30 m cells for an area of about 5 to 20 square kilometres and a known road crossing a stream, for example the farm road project. Rain data: an intensity-duration table from your national weather office, or the assumed values 60, 75 and 90 mm/h for 30, 20 and 10 minutes if none is available. Mark every assumed value in your report.',
      requires: ['hydrology-drainage', 'hydraulics-pipes', 'gis-terrain'],
      steps: [
        ['Choose the outlet', 'Pick a place where a stream crosses a road. Write down its coordinates, the local slope and the existing pipe size if you can see it on satellite images.'],
        ['Outline the catchment', 'Use contours and a slope map in QGIS to draw the catchment border above the outlet. Measure its area in hectares in a projection in metres.'],
        ['Assign land use', 'Divide the area into fields, buildings and roads. Give each a runoff coefficient, and calculate a weighted C. State the source of each value.'],
        ['Find the time of concentration', 'Measure the longest flow path. Divide it into steep and flat parts and estimate the velocity of each. Add the times.'],
        ['Calculate the peak flow', 'Read the intensity for this duration. Calculate the flow with the rational method for a 10-year storm and for a 50-year storm.'],
        ['Size the pipe', 'Use the Manning formula to find the smallest diameter of a full pipe that carries the 10-year flow with a reserve of 15%. Check the velocity against a range of 0.6 to 3 m/s as a first rule, and note that your local rules decide.'],
        ['Test the future', 'Raise C by the effect of a possible housing development and the intensity by 20%. Find what the pipe does in the 50-year storm.'],
        ['Propose a measure', 'Give one measure, such as a bigger pipe, a pond with its volume, or an overflow path. Estimate its volume or size with a calculation.'],
      ],
      deliverables: ['A map with the catchment, the longest flow path and the outlet', 'A calculation sheet or script with all inputs, sources and results', 'A one-page proposal with the chosen pipe, the effect of the 50-year storm and one measure'],
      expected: 'For a catchment of 10 to 50 hectares with mixed land, the peak flow of the 10-year storm is typically between 1 and 6 m3/s. A pipe of 1.0 to 1.5 m is then needed, and the 50-year storm and development usually exceed a pipe that was sized without reserve.',
      rubric: [
        ['Catchment', 20, 'The border follows the terrain, and the area is measured in a projection in metres'],
        ['Peak flow', 30, 'All inputs have sources, and the weighted C and the time are clearly derived'],
        ['Pipe sizing', 25, 'The Manning calculation is checked by hand for one size, and the reserve is stated'],
        ['Sensitivity and proposal', 25, 'The effect of larger rain and development is calculated, and the measure is supported by numbers'],
      ],
      mistakes: ['A catchment border that crosses a stream, which means that it was drawn through a valley. Check with the flow lines', 'Using hectares as square kilometres in the formula. Check the factor of 360', 'Choosing the pipe for the average flow and not for the peak'],
      extensions: ['Run the same case in SWMM with a design storm and compare the peak with the rational result', 'Compute the cost difference between the pipe and a small pond using rough rates'],
      documentation: 'Write the date and source of the map data, the rainfall data and every coefficient. Keep the QGIS project with relative paths.',
      portfolio: 'Show the map, the table of inputs and the final proposal. State the assumptions on the first page.',
      interview: 'Explain why the rational method is limited to small areas, and what you would change if the catchment were ten times larger.',
      safety: 'This is desk work. If you visit the outlet, stay on the road side, away from fast water and from the pipe opening, and never enter a culvert or a drain. A real design must be made by a licensed engineer using local rules.',
    },
    {
      key: 'plot-footing-wall', title: 'Check a footing and a retaining wall for a hillside plot', hours: 16,
      problem: 'A small house is planned on a plot with a slope. A column carries a load to a footing, and a wall holds the earth on the uphill side. You check both with assumed soil values, find the reinforcement area of the footing with the theory of the course, and list what a real ground investigation must find out.',
      useCase: 'A designer or a plan checker does these hand checks first to see if a plot and a scheme are possible, before expensive tests are ordered.',
      skills: ['Soil parameters', 'Bearing check', 'Wall stability', 'Concrete bending'], tools: ['python'], otherTools: [],
      materials: 'Assumed values: a sand with phi = 30 degrees, no cohesion, 18 kN/m3 and a water table below 5 m, concrete of 25 MPa, bars of 500 MPa, a column load of 400 kN unfactored, a wall of 3 m height. If a public soil report for your region exists, use it instead and state the source.',
      requires: ['soil-mechanics', 'foundations', 'rc-design'],
      steps: [
        ['List the assumptions', 'Write the soil values, the loads and the water level in a table. Mark the values that only a ground investigation can supply.'],
        ['Size the footing', 'Calculate the ultimate bearing pressure of a square footing of 1.8 m by 1.8 m at 1.0 m depth, divide it by a factor of 3 as an illustration, and compare it with the pressure from the column and the footing weight.'],
        ['Find the settlement risk', 'Add a clay layer of 3 m below as a test case with Cc = 0.2 and e0 = 0.8. Estimate the settlement and say whether the house can accept it.'],
        ['Check the wall for sliding', 'Calculate Ka, the push on the wall, and the sliding factor for a wall of 3 m height with a base width of 1.8 m and a friction coefficient of 0.5, in the dry case.'],
        ['Check the wall for overturning', 'Calculate the overturning moment about the toe and the moment of the weight. Give the factor.'],
        ['Run the wet case', 'Add the water pressure behind the wall for a full wet backfill, and recalculate both factors. Find the base width at which both pass the values 1.5 and 2.'],
        ['Design the footing steel', 'Treat the projection of the footing beyond the column as a cantilever of 1 m width. Calculate the moment from the soil pressure and find the steel area with the formula from the module. Check c / d.'],
        ['Write the investigation list', 'List the tests and the borehole depths that a real design would need, and the three results that could change your sizes most.'],
      ],
      deliverables: ['A script that prints all factors for the dry and the wet wall', 'A table of assumptions, with a mark for those that must be tested', 'A two-page summary with sketches of the footing and the wall'],
      expected: 'With these values a square footing of 1.8 m carries 400 kN with a pressure of about 150 kPa, and the wall is safe when dry. When wet, the sliding factor falls close to 1 for a base of 1.8 m, and the base must grow or drains must be built.',
      rubric: [
        ['Assumptions', 20, 'Every input is listed, and the ones that need tests are marked'],
        ['Footing', 25, 'Pressure and settlement are calculated, and units and factors are clear'],
        ['Wall', 30, 'Dry and wet cases are calculated correctly, and the base width that passes is found by the script'],
        ['Steel and report', 25, 'The steel area is calculated, the section is checked for yielding, and the report lists what is not checked'],
      ],
      mistakes: ['Forgetting the weight of the footing and of the soil above it in the pressure', 'Checking only the dry wall', 'Using the friction angle of the soil as the friction coefficient of the wall base without conversion'],
      extensions: ['Add a surcharge of 10 kPa from a path above the wall and recalculate', 'Use a raft instead of a footing and compare the settlement'],
      documentation: 'Keep all parameters in one block at the top of the script, with a note for each. Save the version of the script with the date.',
      portfolio: 'Present a one-page sheet with the assumption table and the two sketches. Say clearly that the results are for study.',
      interview: 'Explain what you would ask the ground investigation to measure first, and why the wet case controls the design of the wall.',
      safety: 'This is a study exercise. Real foundations and walls need a ground investigation, a licensed engineer and the national code. Never dig below an existing wall or footing, and never stand below an unsupported cut.',
    },
  ],
};
