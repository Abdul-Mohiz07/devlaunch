export default {
  goal: 'You can solve a truss by the matrix stiffness method in code, set out the geometry of a road, and plan a small project with its critical path and quantities.',
  modules: [
    {
      key: 'truss-stiffness',
      title: 'Solve a truss with the stiffness method',
      why: 'Every structural program works by assembling stiffness, and writing a tiny version shows what the software does and when to distrust it.',
      hours: 5,
      objectives: ['Write the stiffness of one bar in a direction', 'Assemble the equations for a symmetric two-bar truss', 'Compute displacement and bar force from a load', 'Check the result by statics'],
      terms: {
        'Stiffness': 'The force needed for a displacement of one unit.',
        'Degree of freedom': 'A direction in which a joint may move.',
        'Axial stiffness': 'EA / L: the force per unit shortening of a bar.',
        'Equilibrium check': 'Comparing a computed result with a simple statics calculation.',
      },
      lesson: [
        ['One bar, one direction', [
          'A bar of length L with area A and modulus E resists extension with an axial stiffness EA / L. If the bar is inclined at an angle to the load, only the part along the load counts, and the stiffness in that direction is EA / L times the square of the sine of the angle.',
          'In a symmetric two-bar truss with a vertical load at the apex, the horizontal movement is zero by symmetry, so only one unknown remains: the vertical displacement.',
        ]],
        ['The program', [
          'The code below sums the two bars, solves for the displacement and then finds the bar force. It must agree with statics, which gives each force as P / (2 sin angle). If it does not, there is an error in the model, not a mystery of the method.',
        ], { lang: 'python', code: `
import math
E, A = 200e6, 500e-6          # kN/m2 and m2
half_span, height, P = 2.0, 3.0, 30.0
L = math.hypot(half_span, height)
s = height / L                 # sine of the bar angle
k_bar = E * A / L
K = 2 * k_bar * s * s          # vertical stiffness of both bars
d = P / K
force = k_bar * d * s          # axial force in one bar
print(f"displacement {d * 1000:.2f} mm, bar force {force:.2f} kN")
print("statics check:", round(P / (2 * s), 2), "kN")
` }],
      ],
      example: 'A student models a roof truss in a program, and the apex moves 40 mm instead of 1 mm. The hand model shows a missing support, which the program had treated as a free joint.',
      exercises: [
        ['Change the height to 2 m and rerun. Predict first whether displacement and force go up or down.', 'Your prediction is written before the run and matches the output, and you can explain why.'],
        ['Change the area to 250 mm2 and check that the displacement doubles while the force stays the same.', 'The force is unchanged and the displacement is twice as large.'],
      ],
      tools: ['python', 'vscode'],
      skills: ['Structural analysis', 'Model checking'],
      quiz: [
        { q: 'Two bars carry a 30 kN vertical load at the apex, with sine of the angle 0.832. What is the force in each bar in kN (rounded)?', n: 18.03, tol: 0.05, calc: '30 / (2 * 0.83205)', why: 'Statics gives P / (2 sin angle) = 30 / 1.664 = 18.03 kN.' },
        { q: 'The area of both bars is halved. What happens to the apex displacement?', a: ['It doubles', 'It halves', 'It stays the same'], why: 'The stiffness is proportional to the area, so the displacement under the same load doubles.' },
        { q: 'Why check a computed force by statics?', a: ['A simple check can reveal a wrong model', 'Statics is always more accurate', 'The program cannot compute forces'], why: 'A hand check is independent of the program and finds modelling errors.' },
      ],
      completion: ['You solved the two-bar truss in code and checked it by statics', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'road-geometry',
      title: 'Set out road geometry and stopping distance',
      why: 'Road geometry decides whether a driver can stop in time, and it is calculated from speed, reaction and friction.',
      hours: 4,
      objectives: ['Convert speed units correctly', 'Compute stopping distance from reaction and braking', 'Compute a gradient and a cross-fall', 'Say how a slope changes braking'],
      terms: {
        'Stopping sight distance': 'The distance a driver needs to see ahead to stop before an obstacle.',
        'Reaction distance': 'The distance travelled while the driver reacts.',
        'Gradient': 'The rise divided by the horizontal distance, often in percent.',
        'Friction coefficient': 'The ratio between braking force and the weight of the vehicle.',
      },
      lesson: [
        ['Why the geometry matters', [
          'A road is a promise that a driver can see trouble early enough to stop. Designers therefore set the speed first, then check every bend and crest against the distance a vehicle needs.',
        ]],
        ['Two parts of a stop', [
          'The vehicle first travels at full speed during the reaction time, then brakes. Reaction distance is v x t. Braking distance is v squared divided by 2 g f, where g is 9.81 m/s2 and f is the friction coefficient. Speed must be in metres per second: divide km/h by 3.6.',
          'Wet roads have lower friction and downhill slopes lengthen the braking distance. The values for design come from the national road standard. The sample uses stated values for study only.',
        ], { lang: 'python', code: `
def stopping(kmh, t=2.5, f=0.35):
    v = kmh / 3.6
    return v * t + v * v / (2 * 9.81 * f)

for speed in (40, 60, 80):
    print(speed, "km/h:", round(stopping(speed), 1), "m")
print("gradient of a 3 m rise over 120 m:", round(3 / 120 * 100, 2), "%")
` }],
      ],
      example: 'A village road has a bend with trees that limit the view to 70 m. A bus at 60 km/h needs about 82 m to stop, so the speed limit at the bend must go down or the trees must be cut.',
      exercises: [
        ['Compute the stopping distance at 50 km/h with f = 0.25 for a wet road.', 'The speed is converted to m/s and the answer is longer than for f = 0.35.'],
        ['Find the speed at which a stop needs 60 m with t = 2.5 s and f = 0.35.', 'You test values in the program until the result is close to 60 m.'],
      ],
      tools: ['python', 'qgis'],
      skills: ['Road geometry', 'Unit handling'],
      quiz: [
        { q: 'A vehicle travels at 60 km/h, reaction time 2.5 s, f = 0.35. What is the stopping distance in m (rounded)?', n: 82, tol: 0.5, calc: '16.667 * 2.5 + 16.667**2 / (2 * 9.81 * 0.35)', why: '41.7 m of reaction plus 40.5 m of braking gives about 82 m.' },
        { q: 'What is 90 km/h in m/s?', n: 25, tol: 0, calc: '90 / 3.6', why: 'Divide by 3.6: 90 / 3.6 = 25 m/s.' },
        { q: 'What does a wet road do to the stopping distance?', a: ['It lengthens it by lowering friction', 'It shortens it', 'It leaves it unchanged'], why: 'A lower friction coefficient raises the braking distance.' },
      ],
      completion: ['You computed stopping distance for several speeds', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'plan-and-cost',
      title: 'Plan a small project and estimate quantities',
      why: 'Even a small job needs an order of tasks and a quantity list, and the longest chain of tasks decides the finishing date.',
      hours: 4,
      objectives: ['Build a task list with durations and dependencies', 'Find the critical path by calculation', 'Compute concrete volume and a cost from unit rates', 'Add an allowance for risk'],
      terms: {
        'Critical path': 'The longest chain of dependent tasks; any delay on it delays the project.',
        'Float': 'The time a task can slip without delaying the end.',
        'Bill of quantities': 'A list of items with quantity, unit and rate.',
        'Contingency': 'An allowance added to the cost for risks that are not yet known.',
      },
      lesson: [
        ['Why plan before digging', [
          'A plan turns a list of jobs into an order. It shows which jobs wait for others, which jobs can run side by side, and where extra workers would help or would only add cost.',
        ]],
        ['Find the critical path', [
          'Write each task with its duration and the tasks it must wait for. The earliest finish of a task is its duration plus the latest earliest finish of its predecessors. The project length is the largest finish time.',
        ], { lang: 'python', code: `
tasks = {
    "clear": (3, []), "excavate": (4, ["clear"]),
    "formwork": (2, ["clear"]), "pour": (5, ["excavate", "formwork"]),
}
finish = {}
for name, (days, deps) in tasks.items():
    finish[name] = days + max((finish[d] for d in deps), default=0)
print(finish, "project length:", max(finish.values()), "days")
volume = 4.0 * 0.6 * 0.3
print("footing volume", round(volume, 2), "m3, cost at 120 per m3:", round(volume * 120))
` }],
        ['Quantities and risk', [
          'Compute volumes from the drawing, multiply by unit rates, and add a contingency such as 10% when the ground or the price is uncertain. State the date of the rates, since prices change.',
          'Keep the quantity list next to the plan. If a quantity changes, the duration of the task and the cost change with it, and a reader should see both at once.',
        ]],
      ],
      example: 'A school builds a latrine block. The plan shows that curing, not digging, is on the critical path, so extra workers on the digging would not finish the job earlier.',
      exercises: [
        ['Add a task "backfill" of 2 days after "pour" to the sample and rerun.', 'The project length increases by 2 days and the new task is on the critical path.'],
        ['Compute the concrete volume and cost for a wall of 6 m x 2.4 m x 0.2 m at a stated rate.', 'The volume is 2.88 m3 and the cost uses the rate you stated.'],
      ],
      tools: ['python', 'freecad'],
      skills: ['Project planning', 'Quantity estimation'],
      quiz: [
        { q: 'Tasks: A 3 days; B 4 days after A; C 2 days after A; D 5 days after B and C. What is the project length in days?', n: 12, tol: 0, calc: '3 + 4 + 5', why: 'The longest chain is A, B, D: 3 + 4 + 5 = 12 days.' },
        { q: 'What does the critical path show?', a: ['The chain of tasks that sets the finishing date', 'The most expensive tasks', 'The tasks with the most workers'], why: 'Any delay on the longest dependent chain delays the whole project.' },
        { q: 'A footing 4 m x 0.6 m x 0.3 m uses how many m3 of concrete?', n: 0.72, tol: 0.01, calc: '4 * 0.6 * 0.3', why: 'Volume is length x width x depth: 4 x 0.6 x 0.3 = 0.72 m3.' },
      ],
      completion: ['You found a critical path and a quantity cost by calculation', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'truss-solver-report',
      title: 'A small truss solver and its check report',
      hours: 14,
      problem: 'Extend the two-bar program to a four-bar roof truss, check it against hand calculations and a free tool, and write a report that states what the model does not include.',
      useCase: 'Structural engineers must understand and check the programs they use; a student who has written a small solver can do this.',
      skills: ['Stiffness method', 'Verification', 'Reporting'],
      tools: ['python', 'freecad'],
      materials: 'Python, a spreadsheet, and optionally the free tool PyNite for comparison.',
      steps: [
        ['Define the truss', 'Draw the joints, bars, supports and loads with coordinates and units.'],
        ['Hand check', 'Find the support reactions and the force in two bars by the method of sections.'],
        ['Assemble the stiffness', 'Build the global matrix in code with a loop over the bars.'],
        ['Solve and compare', 'Solve for displacements and bar forces and compare them with the hand check.'],
        ['Test the model', 'Remove a bar and check that the program warns or the result changes as expected.'],
        ['Write the report', 'Model, assumptions, results, comparison and list of what is not covered, such as buckling and connections.'],
      ],
      deliverables: ['The commented program', 'The hand calculation', 'The comparison table', 'The two-page report'],
      expected: 'Hand and program results agree within a small tolerance, and the report names what the model leaves out.',
      rubric: [['Program is correct and readable', 30, 'Results match the hand check and the code is commented.'], ['Verification is independent', 30, 'Hand calculation and a second tool agree.'], ['Limits are stated', 20, 'Buckling, connections and real loads are listed as not covered.'], ['Report is clear', 20, 'Units, assumptions and results are laid out for a reader.']],
      mistakes: ['Mixing metres and millimetres', 'Trusting the program without a hand check', 'Forgetting that long compression bars may buckle'],
      extensions: ['Add a thermal load to one bar'],
      documentation: 'Keep the code, hand sheets and report in one folder with a readme.',
      portfolio: 'Publish the program and report as a verification study; do not present it as a design of a real structure.',
      interview: 'Explain how you checked the program and which effects it ignores.',
    },
    {
      key: 'village-road-plan',
      title: 'A plan and cost estimate for a short village road',
      hours: 12,
      problem: 'A village wants 800 m of road to its school. You set out the geometry, check sight distance at a bend, plan the work with a critical path and estimate quantities and cost with a contingency.',
      useCase: 'Local-authority engineers and consultants prepare such feasibility estimates before detailed design.',
      skills: ['Road geometry', 'Planning', 'Quantity estimation', 'GIS'],
      tools: ['qgis', 'python'],
      materials: 'A map or satellite image of the area, elevation data from a named public source and a list of unit rates with their date.',
      steps: [
        ['Trace the route', 'Draw the route in QGIS, and read the length and the elevation along it.'],
        ['Check gradients', 'Compute gradients along the route and mark sections steeper than your chosen limit.'],
        ['Check sight distance', 'At the sharpest bend compute stopping distance for the design speed and compare it with the visible distance.'],
        ['List quantities', 'Compute earthwork and surface volumes from width and depth, and list them with units.'],
        ['Plan the work', 'Write tasks with durations and dependencies and find the critical path in code.'],
        ['Estimate the cost', 'Apply dated unit rates and add contingency; show the total and a range.'],
      ],
      deliverables: ['The map and profile', 'The quantity list', 'The plan with critical path', 'The cost estimate'],
      expected: 'The estimate shows sources for all rates and the plan matches the quantities.',
      rubric: [['Route and gradients are correct', 25, 'Length and slopes are read correctly from data.'], ['Sight-distance check is correct', 20, 'Units, reaction and braking are correct.'], ['Quantities and cost are traceable', 30, 'Each rate has a source and a date.'], ['Plan and risk are sensible', 25, 'Critical path is found and contingency is justified.']],
      mistakes: ['Using old rates without a date', 'Forgetting drainage in the quantities', 'Treating the estimate as a design'],
      extensions: ['Add a culvert from the drainage module'],
      documentation: 'A readme that lists all data sources and assumptions.',
      portfolio: 'Publish the map, the plan and the estimate with a note that it is a feasibility study.',
      interview: 'Explain what decides the finishing date and how you set the contingency.',
    },
  ],
};
