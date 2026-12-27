export default {
  goal: 'You can defend a simulation, lead a design from an unclear request to a safe release, and find out why a part failed so that it does not fail again.',
  modules: [
    {
      key: 'credible-fea',
      title: 'Get finite element results that you can defend',
      why: 'A simulation always gives a picture, and your signature says whether somebody may build a machine from it.',
      hours: 16,
      after: ['finite-elements', 'fatigue', 'bolts-welds'],
      objectives: ['Turn a design question into a suitable model', 'Judge loads and supports as assumptions', 'Show convergence and estimate the remaining error', 'Recognize a false peak at a sharp corner', 'Write a report that another engineer can check'],
      topics: ['Purpose of the model', 'Idealization', 'Supports and contacts', 'Mesh convergence', 'Singularities', 'Verification and validation', 'Analysis report'],
      terms: {
        'Idealization': 'The planned simplification of a real part for a model.',
        'Shell element': 'A flat element for thin walls that carries its thickness as a number.',
        'Extrapolation': 'An estimate of the result for an infinitely fine mesh from several real meshes.',
        'Singularity': 'A point where the calculated stress has no limit and grows with every refinement.',
        'Verification': 'The check that the equations were solved correctly.',
        'Validation': 'The check that the model describes the real part, usually with a test.',
      },
      lesson: [
        ['Start with the decision', [
          'A manager says: "Please simulate this bracket." Ask which decision depends on it. Does it bend too far? Will it break after a million cycles? Will it shake? Each question needs another model. Bending needs a coarse mesh and correct supports. Fatigue needs a fine mesh at one fillet.',
          'Then calculate by hand first. A cantilever formula takes two minutes and gives a stress of, say, 150 MPa at the root. If the program later shows 15 or 1,500, you have a mistake to find. Without this number you would only have a colourful picture. Thin walls want shell elements, long profiles want beam elements, and compact bodies want solid elements with middle nodes.',
        ]],
        ['Supports are opinions', [
          'You click on a face and choose "fixed". With this click you say that the wall behind it is infinitely stiff and holds every point. A real bracket hangs on two bolts, and its upper edge lifts from the wall. The fixed model bends too little and hides the pull in the bolts.',
          'Try the two extremes. Calculate once with the whole face fixed and once with only the bolt areas fixed. If both answers lead to the same decision, you are done. If not, model the contact between bracket and wall. Do the same with loads. A force on a single node has no real area, so spread it over the face where the neighbour touches.',
        ]],
        ['Refine until the answer stops', [
          'Calculate the fillet stress with elements of 4, 2 and 1 mm. The steps between the results should shrink. From three meshes you can even estimate where the series ends. The first case in the program goes 142.1, 151.8, 154.9 MPa. The extrapolated value is 156 MPa, so the finest mesh is about 1% low. That is good enough.',
          'The second series comes from a sharp inner corner: 150, 206, 282 MPa. The steps grow. There is no end value, and the program says so.',
        ], { lang: 'python', code: `
from math import log
def judge(coarse, middle, fine):
    first, second = middle - coarse, fine - middle
    if abs(second) >= abs(first):
        return "steps grow: no limit, look for a sharp corner"
    order = log(first / second) / log(2)
    end = fine + second / (2**order - 1)
    return f"order {order:.2f}, limit {end:.1f} MPa, error {fine / end - 1:.1%}"

print("fillet:", judge(142.1, 151.8, 154.9))
print("corner:", judge(150, 206, 282))
` }],
        ['The red spot that is not real', [
          'In theory the stress at a perfectly sharp inner corner is infinite. At a right angle each halving of the element size raises the peak by about 37%. You can print any number you like by choosing the mesh. The same happens at a point load and at the edge of a fixed face.',
          'So never report such a peak, and never hide it either. Model the real fillet if this place matters. If it does not matter, read the stress a little away from the corner and compare it with the hand calculation. For welds, special methods exist that read the stress at fixed distances from the seam.',
        ]],
        ['Write it so that others can attack it', [
          'A good report answers in its first three sentences: question, result, decision. Then it lists what a reviewer needs. These are geometry version, material with source, loads, supports, element type, mesh study, sum of reactions, hand calculation and limits of the model. Linear analysis, for example, is worthless when the result lies above the yield strength over a larger area.',
          'Verification shows that you solved the equations correctly. Validation shows that you solved the right ones, and only a measurement can do this. A strain gauge or a simple dial gauge on the first real part is worth more than ten further meshes.',
        ]],
      ],
      example: 'Two analysts report 180 and 410 MPa for the same lug. The reviewer finds that both modelled a sharp corner, with different meshes. With the real 3 mm fillet both reach 236 MPa.',
      resources: { 'dolfinx-tutorial': 'Follow a finite element tutorial.',
        'calculix': 'Install the pre-processor, follow a static example and find where element type, contact and reactions are set.',
        'freecad-docs': 'Read about the FEM workbench, which can send your own model to a solver.',
      },
      exercises: [
        ['Model a plate of 100 x 60 x 6 mm with a hole of 12 mm in the middle under 20 kN. Use three meshes and compare the peak with the handbook value from the torsion module.', 'The peak settles near 174 MPa, within about 5%.', 'Use symmetry: a quarter of the plate is enough.'],
        ['Take the values 88, 96 and 99 MPa from meshes of 4, 2 and 1 mm. Estimate the limit and the remaining error by hand.', 'Order 1.42, limit 100.8 MPa, about 1.8% low.'],
        ['Calculate your wall bracket with a fully fixed back face, and again with only the areas around the screws fixed. Compare sag and peak.', 'The second model sags more, and you can say which one is nearer to the truth.'],
        ['Take any published or own simulation picture. Write down five questions that you would ask before you trust it.', 'The questions cover supports, loads, mesh, material and the comparison with a test or a formula.'],
      ],
      tools: ['freecad', 'python'],
      otherTools: ['PrePoMax or another CalculiX front end'],
      skills: ['Finite element practice', 'Mesh convergence', 'Technical review', 'Analysis reporting'],
      quiz: [
        { q: 'Meshes of 4, 2 and 1 mm give 100, 112 and 115 MPa. Which limit does the extrapolation give?', n: 116, tol: 0.3, unit: 'MPa', calc: '115 + 3 / (12 / 3 - 1)', why: 'The steps are 12 and 3, so each halving divides the step by 4. The rest is 3 / (4 - 1) = 1, and the limit is 116 MPa.' },
        { q: 'The peak at a sharp corner rises with each refinement. What do you write into the report?', a: ['That the corner has no valid peak, and that the real fillet was modelled instead', 'The value of the finest mesh, since it is the most accurate', 'The average of all meshes with a note about the scatter'], why: 'There is no limit at this point, so neither the finest value nor an average means anything. Only a real radius gives a real stress.' },
        { q: 'A bracket is bolted to a thin sheet wall, but the model holds its back face fixed. In which direction is the result wrong?', a: ['The real bracket moves more', 'The real bracket moves less', 'Only the colours change, not the movement'], why: 'A fixed face is infinitely stiff, while the sheet gives way. The model underestimates movement, and it also shifts the stress.' },
        { q: 'The mesh study is perfect, and the measured strain is twice the calculated one. What failed?', a: ['Validation: loads, supports or material do not match reality', 'Verification: the solver made a rounding error', 'Nothing, because measurements usually scatter by a factor of two'], why: 'Convergence shows that the equations were solved well. The wrong equations or inputs still give a wrong answer.' },
        { q: 'A hand calculation gives 120 MPa for the root of a lever, and the simulation 12 MPa. What is the best next step?', a: ['Check units and total load in the model', 'Trust the simulation, since it knows the whole shape', 'Refine the mesh until both agree'], why: 'A factor of ten is typical for a load or a length in the wrong unit. No mesh repairs that.' },
      ],
      projects: ['broken-lever'],
      completion: ['You did a mesh study with three sizes on a part of your own', 'Your report contains the sum of reactions and a hand calculation', 'You scored at least 70% in the assessment'],
      bridge: 'One proven part is not yet a product, so next you guide a whole design with its people, rules and risks.',
      replaces: [],
    },
    {
      key: 'design-release',
      title: 'Lead a design from request to safe release',
      why: 'Many products fail although every calculation was right, because the task was unclear or a danger was found too late.',
      hours: 14,
      after: ['manufacturing-cost', 'credible-fea', 'control-mechatronics'],
      objectives: ['Write requirements that a test can confirm', 'Compare concepts and test how stable the choice is', 'Find possible failures with an FMEA', 'Reduce risks in the right order', 'Release and change drawings under control'],
      topics: ['Requirements', 'Concept selection', 'FMEA', 'Risk reduction', 'Standards', 'Design review', 'Revision control'],
      terms: {
        'Requirement': 'A statement about the product that can be confirmed by a test or a check.',
        'FMEA': 'Failure mode and effects analysis: a table of what can fail, what follows and what you do about it.',
        'Hazard': 'A possible source of harm, such as a moving edge or a stored pressure.',
        'Residual risk': 'The risk that is left after all measures, of which users must be informed.',
        'Standard': 'A document in which experts agreed on methods, sizes or safety rules.',
        'Release': 'The step that allows drawings to be used for buying and making.',
      },
      lesson: [
        ['Make wishes measurable', [
          'A customer wants "a strong and light trolley". Nobody can test this. Ask until numbers appear: it carries 250 kg on a floor with 10 mm joints, its mass is below 18 kg, and one person can push it with less than 150 N. Now each sentence has a test.',
          'Separate what must be from what would be nice. Write down who asked for it and why. The reason often opens a better way. Perhaps the trolley has to be light only because two people lift it over a step. Then a small ramp is a cheaper answer than aluminium.',
        ]],
        ['Choose a concept, then attack your choice', [
          'Collect at least three ideas that work in really different ways. Give each one points for the main criteria and weight the criteria. The table helps you to talk about reasons. It does not decide for you, because the weights are opinions.',
          'So test them. The program changes all weights at random by up to 50% and counts the winners. The welded frame wins in 69% of the trials and the folded sheet in the other 31%. That is a lead and not a proof. The right reaction is a quick test of the weakest point of both ideas, and not a third decimal in the table.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(2)
names = ["welded tube", "folded sheet", "bolted profile"]
weights = np.array([5, 4, 3, 2])              # stiffness, mass, cost, repair
points = np.array([[9, 6, 6, 5],
                   [6, 8, 8, 4],
                   [7, 4, 5, 9]])
print(dict(zip(names, (points @ weights).tolist())))
trials = weights * rng.uniform(0.5, 1.5, (20_000, 4))
winner = (trials @ points.T).argmax(axis=1)
for i, name in enumerate(names):
    print(f"{name}: wins {np.mean(winner == i):.0%}")
` }],
        ['Look for failures before they happen', [
          'Sit down with people from production, service and testing. Go through each function and ask how it can fail, what the user then notices, and why it could happen. For the trolley: the weld at the wheel fork cracks, the wheel folds, the load falls on a foot. The cause is fatigue from floor joints.',
          'Rate severity, frequency and the chance to notice it in time, each from 1 to 10. Do not only multiply the three numbers. A rare failure that can kill comes first, even if its product is small. The value of an FMEA lies in the actions: a gusset, a test with 50,000 bumps, and a name and a date behind each one.',
        ]],
        ['Remove, guard, warn, in this order', [
          'For machines, ISO 12100 describes how to assess and reduce risk, and the order is fixed. First change the design so that the danger disappears: a lower force, a rounded edge, a gap too small for a finger. What is left gets guards and protective devices. Only the rest is handled with instructions and warning signs.',
          'A sign cannot repair a bad design. People get tired, work in gloves and look away. Then find the standards for your product early, because they fix sizes, tests and documents. Laws differ by country, and lifting gear, pressure equipment and vehicles need approval by authorized people.',
        ]],
        ['Freeze it, and change it in the open', [
          'Before release, hold a review with somebody who did not work on the design. Then freeze the set: drawings, parts list, calculation, test report and risk assessment, all with the same revision. From this moment nobody edits a file quietly.',
          'Changes will come. A supplier runs out of a bearing, a customer finds a rattle. Write a short change request: what, why, which parts, what happens to the stock, and who agreed. Give the drawing a new letter. In ten years somebody will ask which version broke, and this habit gives the answer within minutes.',
        ]],
      ],
      example: 'A buyer replaces a screw by a cheaper one with the same size. The drawing named only "M8 x 30", without a grade. The next revision names grade, coating and standard, and purchasing joins the review.',
      resources: {
        'osha-library': 'Look for the material on machine guarding and collect the typical danger points of moving parts.',
        'fe-mechanical-spec': 'Compare the official list of exam topics with your own knowledge and mark the gaps.',
      },
      exercises: [
        ['Rewrite three soft wishes for a bicycle stand, such as "stable", as requirements with a number and a test.', 'A stranger could carry out each test and would get a clear yes or no.'],
        ['Change one weight in the program so that the folded sheet wins the first line. How large must the change be?', 'A mass weight of 6 instead of 4 is enough: 110 points against 109.', 'Raise only the second weight, step by step.'],
        ['Write an FMEA with six lines for a ladder or a hand cart. Add one action for the most severe line.', 'The action changes the design or the test, and it has a person and a date.'],
        ['Find a machine or tool with a warning label. Suggest one design change and one guard that would make the label less necessary.', 'Your design change removes the danger itself instead of describing it.'],
      ],
      tools: ['python', 'git', 'freecad'],
      skills: ['Requirements engineering', 'FMEA', 'Risk assessment', 'Configuration management'],
      quiz: [
        { q: 'Which sentence is a usable requirement for a hand crane?', a: ['It lifts 200 kg by 1 m with a crank force below 120 N', 'It has a robust frame and is comfortable to use for all common workshop tasks', 'It uses the best available steel'], why: 'Only the first sentence can be tested. The others need more questions: how robust, best for what?' },
        { q: 'A saw has an open blade. What do you try first?', a: ['Change the design so that no hand can reach the blade', 'Fix a yellow warning sign beside the blade', 'Offer safety training to every user once a year'], why: 'The order is design, then guards, then information. Training and signs rely on people who never get tired.' },
        { q: 'Two lines of an FMEA: A has severity 10, frequency 2, detection 3. B has 4, 5 and 4. Which one do you handle first?', a: ['A, because the consequence can be fatal', 'B, because its product of 80 is higher', 'Neither, because both products are below 100'], why: 'The product of A is only 60, but severity 10 means danger to life. A fixed limit for the product hides such cases.' },
        { q: 'A concept has points 8, 5 and 6 with the weights 3, 2 and 1. What is its total?', n: 40, tol: 0, unit: 'points', calc: '8*3 + 5*2 + 6*1', why: '24 + 10 + 6 = 40. The total means something only next to the other concepts and with tested weights.' },
        { q: 'After release you find a wrong hole size. The workshop starts tomorrow. What do you do?', a: ['Stop the order, issue a new revision and inform everybody who has the old one', 'Correct the file and keep the revision letter, because it is only one hole', 'Call the workshop and tell them the new size by phone'], why: 'Without a new letter two different drawings carry the same name. A phone call leaves no trace, and the next batch repeats the error.' },
      ],
      projects: ['conveyor-gearbox'],
      completion: ['Every requirement of one own project has a test', 'You wrote an FMEA with actions, names and dates', 'You scored at least 70% in the assessment'],
      bridge: 'Even a careful design can break one day, and then the broken part is the best teacher that you can get.',
      replaces: [],
    },
    {
      key: 'failure-analysis',
      title: 'Find out why a part broke',
      why: 'Replacing a broken part without knowing the cause only starts the clock for the next failure.',
      hours: 14,
      after: ['fatigue', 'design-release'],
      objectives: ['Protect the evidence after a failure', 'Tell fatigue, ductile and brittle fracture apart', 'Test a theory with a crack growth calculation', 'Read a Weibull plot', 'Turn causes into measures that can be checked'],
      topics: ['Evidence', 'Fracture surfaces', 'Crack growth life', 'Weibull analysis', 'Root causes', 'Corrective action'],
      terms: {
        'Fracture surface': 'The new face on which a part broke. It shows how the crack ran.',
        'Beach marks': 'Curved lines on a fatigue surface that show stops of the slowly growing crack.',
        'Origin': 'The place where the crack began.',
        'Weibull shape': 'A number that tells whether failures come early, at random or from wear.',
        'Root cause': 'The deepest cause that you can change so that the failure does not return.',
        'Corrective action': 'A measure against the cause, with a check that it works.',
      },
      lesson: [
        ['Do not touch it yet', [
          'A pump shaft has broken. The first person on site wants to clean the pieces and press them together to see whether they fit. This destroys the evidence, because the fine marks on both faces rub off. Take photos first, from far and near, with a scale. Keep the pieces dry, separate and wrapped.',
          'Then collect the story. When did it happen? How many hours had it run? What was changed in the last weeks? Secure the machine first. A broken drive may still hold a load, a pressure or a tight spring.',
        ]],
        ['The surface tells how it broke', [
          'A fatigue crack leaves a fairly smooth area, often with curved beach marks. They spread around the origin like rings in water. The rest is rough. A small rough area means a low load. A large one means that the part was heavily loaded.',
          'A ductile overload looks different: the part is stretched or bent, the surface is dull, and its edges are sloped. A brittle fracture is flat, bright and without deformation. Lines like arrow heads point back to its origin. Find the origin, and look there with a magnifier for a scratch, a pore, rust or a sharp corner.',
        ]],
        ['Check the story with numbers', [
          'The surface says fatigue. Can this happen within four weeks? Cracks in steel grow per cycle by a constant times the stress intensity range to the third power. For ordinary structural steels 6.9 x 10 to the power -12 is a careful constant, in metres and MPa root metre.',
          'The program adds up the growth from 1 mm to 15 mm. With a stress range of 100 MPa it needs 0.9 million cycles. At 1,450 turns per minute that is 10 hours, and at 60 MPa it is 46 hours. So the story fits. The shaft spent nearly all of the four weeks before the crack was 1 mm deep. A monthly inspection would never have found it.',
        ], { lang: 'python', code: `
from math import pi, sqrt
def cycles(stress_range, start=0.001, end=0.015, steps=2000):
    total, a = 0.0, start
    ratio = (end / start)**(1 / steps)
    for _ in range(steps):
        step = a * (ratio - 1)                         # m
        k = 1.12 * stress_range * sqrt(pi * (a + step / 2))
        total += step / (6.9e-12 * k**3)
        a += step
    return total

for s in [100, 80, 60]:
    n = cycles(s)
    print(f"{s} MPa: {n / 1e6:5.1f} million cycles, {n / 1450 / 60:5.0f} h")
` }],
        ['One failure or a pattern?', [
          'Seven pumps of the same type failed after 1,900 to 6,100 hours. The Weibull method sorts the times, gives each one an estimated share of failed parts and fits a line. Its slope is the shape number. Below 1, failures come early, often from faulty assembly. Around 1 they come at random. Clearly above 1 means wear or fatigue.',
          'Here the shape is 2.7, so the parts wear out. The fit also says that 10% fail before about 1,900 hours. With seven values this is rough, but it helps to set the first inspection. Include the pumps that still run. If you leave them out, your estimate is too dark.',
        ], { lang: 'python', code: `
import numpy as np
hours = np.array([1900, 2600, 3200, 3900, 4400, 5200, 6100])
n = len(hours)
failed = (np.arange(1, n + 1) - 0.3) / (n + 0.4)     # median ranks
shape, start = np.polyfit(np.log(hours), np.log(-np.log(1 - failed)), 1)
scale = np.exp(-start / shape)
b10 = scale * (-np.log(0.9))**(1 / shape)
print(f"shape {shape:.1f}, typical life {scale:.0f} h, 10% failed at {b10:.0f} h")
` }],
        ['From the cause to a measure', [
          'Keep asking why. The shaft broke from fatigue. Why? The shoulder was sharp. Why? The drawing gave no radius. Why? The checklist for reviews does not ask for one. Often several causes meet. "Human error" is never the end of the list. Ask what made the error easy.',
          'Separate in your report what you saw, what you calculated and what you suppose. Then name a measure for each cause and a date to check it. A new shaft repairs one pump. A new line in the checklist and a letter to the owners of the other pumps repair the cause.',
        ]],
      ],
      example: 'Three crane hooks of one delivery crack. The team first blames overload. The surfaces show brittle fracture. Hydrogen had entered the hard steel in the acid bath before zinc plating, and the whole batch is taken out of service.',
      resources: {
        'ocw-mechanics-materials-2': 'Repeat the notes on fracture and crack growth and compare them with the program.',
      },
      exercises: [
        ['Break a paper clip by bending it to and fro, tear another one with pliers, and snap a piece of chalk by twisting it. Look at all surfaces with a magnifier or a phone.', 'The chalk breaks along a spiral of about 45 degrees. The clip shows little stretching when it is bent and a thin neck when it is torn. Wear eye protection.'],
        ['Use the program at 100 MPa: how many hours does the crack need from 1 to 4 mm, and how many from 4 to 15 mm?', 'About 7 hours and 3 hours. The crack spends most of its life while it is hard to see.'],
        ['Fit the Weibull line to the hours 50, 120, 300, 700, 1,500 and 4,000. What does the shape say?', 'The shape is about 0.65, below 1. Look for faults in assembly or material, and not for wear.'],
        ['Take a broken thing from your home. Write one page: story, surface, origin, two theories, and one test that separates them.', 'Observation and interpretation stand in separate paragraphs.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['Magnifier', 'Phone camera with macro mode'],
      skills: ['Fracture analysis', 'Crack growth calculation', 'Weibull analysis', 'Root cause analysis'],
      quiz: [
        { q: 'A broken axle shows a large smooth area with curved lines and a small rough rest. What happened?', a: ['A fatigue crack grew slowly at a low load', 'One very high load tore the axle in a moment', 'The steel was much too brittle for its load'], why: 'Beach marks show slow growth. The small final area shows that little metal was enough for the load, so the load was low.' },
        { q: 'Crack growth per cycle follows the third power of the stress range. You lower the range by 20%. By which factor does the growth life rise?', n: 1.95, tol: 0.02, unit: '', calc: '1 / 0.8**3', why: '1 / 0.8 cubed = 1.95. A small reduction of the stress nearly doubles the life.' },
        { q: 'A Weibull analysis of new pumps gives a shape of 0.6. Where do you look?', a: ['At assembly and incoming parts', 'At the wear limit after many years', 'At the inspection interval, which should become shorter with age'], why: 'A shape below 1 means that the failure rate falls with time. Weak units fail early, so the origin lies in production or assembly.' },
        { q: 'The operator overloaded the hoist, and the report ends with "human error". What is missing?', a: ['Why the overload was possible and went unnoticed', 'The name of the operator and a suitable punishment for the mistake', 'Nothing, since the cause is known'], why: 'A cause that you can change lies deeper: no overload protection, a missing label or time pressure.' },
        { q: 'Two halves of a broken shaft lie on the table. What do you avoid?', a: ['Pressing the faces together to see whether they fit', 'Taking photos with a ruler beside the faces', 'Storing the halves dry and in separate bags'], why: 'Contact crushes the fine marks that show origin and direction. Photos and dry storage protect them.' },
      ],
      projects: ['broken-lever', 'conveyor-gearbox'],
      completion: ['You can point to the origin on a photo of a fatigue surface', 'Each cause in your report has a measure and a check', 'You scored at least 70% in the assessment'],
      bridge: 'You have the full circle from load to failure and back, and the final project asks you to walk it alone.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'broken-lever', title: 'Explain a cracked lever and prove the repair', hours: 24,
      problem: 'The steel lever of a press cracks after about 400,000 strokes, always at the same step. Find the cause with a hand calculation, a finite element study and a fatigue check. Then change the design so that it lasts, and convince a sceptical reviewer.',
      useCase: 'Service and design departments write such reports after each field failure, and customers demand them.',
      skills: ['Finite element practice', 'Fatigue analysis', 'Root cause analysis', 'Technical communication'], tools: ['freecad', 'python', 'git'], otherTools: ['PrePoMax or the FEM workbench of FreeCAD'],
      materials: 'Invented data. The lever is 12 mm thick, flame cut from S355 with a tensile strength of 510 MPa. Its height steps from 40 mm to 30 mm with a radius of 1 mm on both sides. The force of 0 to 1,200 N acts 250 mm from the step on the thin side. The lever is held 60 mm behind the step. A photo note says: smooth surface with curved lines, origin at the upper corner, rough rest of about one fifth of the area.',
      requires: ['credible-fea', 'failure-analysis', 'fatigue', 'beams'],
      steps: [
        ['Read the evidence', 'Write down what the photo note proves and what it only suggests. State two theories, for example overload and fatigue, and one observation that separates them.'],
        ['Calculate by hand', 'Find the bending stress at the step without the notch. Split it into alternating and mean stress for a load from zero to full.'],
        ['Build the model', 'Model the lever with the real radius of 1 mm. Choose supports and explain them. Check that the reactions equal the load.'],
        ['Study the mesh', 'Use at least three meshes at the radius with solid or plane elements that have middle nodes. Extrapolate the peak and state the remaining error.'],
        ['Check the fatigue', 'Estimate the endurance limit for a rough surface, use the notch factor from your model, and calculate the Goodman safety factor and a rough life.'],
        ['Change the design', 'Try at least three changes, such as a radius of 6 mm, more height or a machined edge. Aim for a safety factor of 1.5 with as little extra mass as possible.'],
        ['Let somebody attack it', 'Give the report to a critical reader. Answer five objections in writing, and correct what was wrong.'],
        ['Write the measures', 'Say what happens to levers in use, on the drawing and in the review checklist, and how you will notice that the repair works.'],
      ],
      deliverables: ['A report of at most 8 pages with a summary on page one', 'The model files with three meshes', 'A Python notebook for fatigue and extrapolation', 'A drawing of the new lever', 'A list of objections and answers'],
      expected: 'Without the notch the bending stress is about 167 MPa. The step with a radius of 1 mm raises it by a factor of about 2.5, and with 6 mm by about 1.5. The old lever has a safety factor below 1 against endless life. The larger radius alone helps a lot but does not reach 1.5.',
      rubric: [
        ['Evidence and theories', 15, 'Observation and interpretation are separated, and the overload theory is tested and not just dismissed'],
        ['Hand calculation', 20, 'Bending stress, alternating and mean part are correct, and used as a check for the model'],
        ['Model quality', 30, 'Three meshes, extrapolated peak within 5% of the handbook factor, balanced reactions, reasoned supports'],
        ['Redesign', 20, 'Three variants compared by safety and mass, and the choice reaches 1.5'],
        ['Report', 15, 'The decision stands on page one, limits are named, and all objections are answered'],
      ],
      mistakes: ['Modelling the step without a radius: the peak then grows with each mesh', 'Using the peak stress of the model and a notch factor together, so that the notch counts twice', 'Choosing a stronger steel but keeping the flame cut edge, which lowers the gain in fatigue'],
      extensions: ['Calculate how long a crack of 1 mm needs to grow, and suggest an inspection interval', 'Cut a cardboard or plastic model with both radii and show the stress with bending until it cracks'],
      documentation: 'Report, models, notebook and drawing in one repository. Each figure names the file and the version from which it comes.',
      portfolio: 'Show the lever before and after with both safety factors, and the chart of the mesh study.',
      interview: 'Tell the story in two minutes: symptom, evidence, cause, proof, repair. Then name the weakest point of your proof.',
      safety: 'The data are invented. For a real cracked part, stop the machine, secure loads and pressure, and let the responsible engineer decide about further use.',
    },
    {
      key: 'conveyor-gearbox', title: 'Design a gearbox for a grain conveyor, ready for release', hours: 60,
      problem: 'A rice mill needs a drive for a conveyor: 2.2 kW at 1,420 turns per minute in, about 355 out, dusty air, 8,000 hours of life. Design the complete gear unit and deliver a release package that a workshop and a buyer could use without calling you.',
      useCase: 'Gear units like this one run in mills, farms and factories everywhere, and their design uses nearly every subject of the profession.',
      skills: ['Gear design', 'Shaft design', 'Tolerance analysis', 'Finite element practice', 'FMEA', 'Technical drawing', 'Project management'], tools: ['freecad', 'python', 'git', 'vscode'], otherTools: ['Bearing, seal and motor catalogues as PDF', 'A finite element program'],
      materials: 'FreeCAD, Python and free catalogues from makers of bearings, seals and gears. Requirements: single stage, ratio between 3.9 and 4.1, foot mounting, oil bath, sealed against dust, a guard over the coupling, and a target mass that you set yourself. The surrounding air has up to 45 degrees.',
      requires: ['gears-bearings', 'design-release', 'credible-fea', 'tolerances', 'manufacturing-cost', 'vibration', 'heat-transfer'],
      steps: [
        ['Settle the task', 'Write at least 15 requirements with a test for each. Make a plan with five milestones and an estimate in hours. Record your real hours from the first day.'],
        ['Compare concepts', 'Sketch three arrangements, for example gears in a cast, a welded or a bolted housing. Choose with a weighted table and test the weights.'],
        ['Size the gears', 'Choose module, teeth, width and material. Check tooth bending with a dynamic factor, and flank pressure with a method from a textbook or a standard. Begin with module 2 and 20 to 80 teeth.'],
        ['Size shafts, keys and bearings', 'Draw the bending moment and torque of both shafts. Check strength, fatigue at each shoulder, sag at the gear and bearing life. Fix one bearing per shaft and free the other.'],
        ['Design the housing', 'Model housing, covers, seals, oil level, drain, breather and feet. Choose the bolts and their torque. Leave room for tools and for lifting it.'],
        ['Check heat and vibration', 'Estimate the lost power and the surface temperature at 45 degrees air. Compare the turning and tooth meshing frequencies with the first natural frequency of the shafts.'],
        ['Analyse one critical part', 'Pick the housing or the output shaft for a finite element study with mesh study, hand calculation and report.'],
        ['Fix tolerances and drawings', 'Give all fits, calculate the chain for the axial play of both shafts, and draw the assembly and every part that is not bought.'],
        ['Risk, cost and release', 'Write an FMEA with at least 12 lines, a risk assessment for moving parts and hot surfaces, a cost table for 5 and 200 units, and an assembly and test instruction. Hold a review, correct everything and release revision A.'],
      ],
      deliverables: ['Requirements with tests', 'A calculation notebook for gears, shafts, bearings, bolts, heat and vibration', 'A complete assembly model', 'A drawing set with a parts list', 'A finite element report', 'FMEA and risk assessment', 'Assembly, oil and test instruction', 'Review record and time sheet'],
      expected: 'The input torque is 14.8 N m. With a pinion of 40 mm the force along the pitch circle is about 740 N, and the total tooth force about 787 N. All bearings pass 8,000 hours with a small common size, so shaft diameter and seals decide more than the load does.',
      rubric: [
        ['Requirements and concept', 15, 'All requirements can be tested, and the choice stays plausible when the weights change'],
        ['Calculations', 30, 'Gears, shafts, bearings, bolts and heat are complete, with units, checks and named sources'],
        ['Model and drawings', 25, 'It can be assembled in the planned order, fits and chains are correct, and the parts list is complete'],
        ['Proof', 15, 'The finite element report meets the rules of its module and agrees with a hand calculation'],
        ['Risk, cost and release', 15, 'Severe risks are solved by design first, two quantities are priced, and the review is documented'],
      ],
      mistakes: ['Finishing the housing model before the shafts are calculated, and then starting again', 'Placing both bearings fixed on both shafts: check with a warm shaft 0.05 mm longer', 'Forgetting how the parts get into the housing: write the assembly order while you design', 'Copying catalogue values without the conditions behind them, such as speed, grease and temperature'],
      extensions: ['Print a model with plastic gears in full size and test assembly and play', 'Offer a second ratio with the same housing and compare what changes', 'Ask a local gear workshop for an offer and discuss the drawings with the people there'],
      documentation: 'One repository with folders for requirements, calculation, model, drawings, proof, risk and release. A README leads the reader through it in ten minutes.',
      portfolio: 'Make a two-page summary with an exploded view, the main numbers, one hard decision and one mistake that you corrected. Link the full package.',
      interview: 'Be ready to defend any dimension that somebody points at. Prepare one example in which cost, strength and assembly wanted different things.',
      safety: 'Keep it a design study unless a qualified engineer has checked it. A real unit needs guards over all turning parts, a motor connected by an electrician, and a lockable switch for maintenance. Grain dust can explode, so real mills have special rules for hot surfaces and motors.',
    },
  ],
};
