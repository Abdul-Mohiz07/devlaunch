export default {
  goal: 'You can explain how structures respond to earthquakes, how inspection and site safety keep people from harm, and how to compare designs by their carbon cost.',
  modules: [
    {
      key: 'earthquake-basics',
      title: 'Understand how a building shakes',
      why: 'During an earthquake a building moves like a mass on a spring, and the period decides how strongly the shaking is felt.',
      hours: 4,
      objectives: ['Model a floor as a mass on a spring', 'Compute the natural period', 'Explain why stiff, regular and ductile structures survive better', 'Name common failure modes such as soft storeys'],
      terms: {
        'Natural period': 'The time of one free swing of the structure.',
        'Ductility': 'The ability to deform a lot without breaking.',
        'Soft storey': 'A storey that is much weaker or more flexible than those above it.',
        'Resonance': 'Strong response when shaking matches the natural period.',
      },
      lesson: [
        ['Mass and spring', [
          'A simple model has the mass m of a building on a spring of lateral stiffness k. The natural period is T = 2 pi times the square root of m / k. A heavy or flexible building has a long period, and a light stiff one has a short period.',
          'The ground shakes with a range of periods. When the period of the building matches a strong part of that range, the response grows. Soft ground can lengthen periods and raise the danger.',
        ], { lang: 'python', code: `
import math
def period(mass_kg, k_n_per_m):
    return 2 * math.pi * math.sqrt(mass_kg / k_n_per_m)

for storeys, k in ((2, 4e6), (6, 4e6), (6, 1.2e7)):
    m = storeys * 150e3
    print(storeys, "storeys, k =", k, "->", round(period(m, k), 2), "s")
` }],
        ['Why shape matters', [
          'Regular plans and uniform strength let the building move as one. A weak ground floor with open shops, a soft storey, concentrates the damage there. Ductile details let the structure bend and absorb energy instead of breaking suddenly. The design itself must follow the national code and a licensed engineer.',
        ]],
      ],
      example: 'After an earthquake, buildings with open ground floors for shops collapse into that storey, while neighbours with walls on all floors stand. The cause is the soft storey, not the quality of the concrete.',
      exercises: [
        ['Change the stiffness in the sample and describe how the period changes.', 'You state that a stiffer structure has a shorter period and show it in the output.'],
        ['Sketch two plans of a building, one regular and one with a weak corner, and explain which is safer.', 'The explanation names twisting or a soft storey as a risk.'],
      ],
      tools: ['python'],
      skills: ['Structural dynamics', 'Seismic awareness'],
      quiz: [
        { q: 'A mass of 10,000 kg sits on a spring of 1,000,000 N/m. What is the natural period in s (rounded to 2 decimals)?', n: 0.63, tol: 0.01, calc: '2 * 3.14159 * (10000 / 1e6) ** 0.5', why: 'T = 2 pi x sqrt(0.01) = 0.628 s.' },
        { q: 'What is a soft storey?', a: ['A storey much weaker or more flexible than the others', 'A storey with soft paint', 'A storey made only of timber'], why: 'Damage concentrates in such a storey and can cause it to collapse.' },
        { q: 'What does ductility give a structure?', a: ['The ability to deform without sudden breaking', 'A lower weight', 'A higher price'], why: 'Ductile members absorb energy by bending instead of fracturing.' },
      ],
      completion: ['You computed natural periods and named failure modes', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'inspection-site-safety',
      title: 'Inspect a structure and keep a site safe',
      why: 'Most harm on construction sites and in old buildings comes from known hazards that nobody checked.',
      hours: 4,
      objectives: ['Record defects with location, size and photograph', 'Rank defects by risk to people', 'List the main site hazards and controls', 'State when to stop work and call a licensed engineer'],
      terms: {
        'Defect record': 'A note with place, description, size and a photograph of a fault.',
        'Risk ranking': 'Ordering hazards by how likely and how severe the harm would be.',
        'Hierarchy of controls': 'Ordering of measures from removing the hazard to protective equipment.',
        'Stop-work rule': 'A condition under which work must stop until it is made safe.',
      },
      lesson: [
        ['Look and record', [
          'An inspector walks the structure in a fixed order and notes each defect: where it is, what it is, how large, and a photograph with a scale. Cracks are measured in width and direction, and a mark with a date shows whether they grow.',
          'Do not guess causes on site. Record facts, rank the risk, and hand the findings to a licensed engineer for diagnosis.',
        ]],
        ['Hazards and controls', [
          'Falls, falling objects, excavation collapse, electricity and moving vehicles cause most serious harm. The best control removes the hazard, for example by working at ground level. Next come barriers, safe methods and training, and last personal protective equipment.',
          'Set clear stop-work rules: an unsupported trench deeper than the safe limit, a damaged scaffold or a crack that grows between visits must stop the work.',
        ], { lang: 'python', code: `
defects = [("column crack 0.3 mm, stable", 2, 2), ("scaffold tie missing", 4, 5), ("loose railing", 3, 3)]
for text, likelihood, severity in sorted(defects, key=lambda d: -d[1] * d[2]):
    print(likelihood * severity, text)
` }],
      ],
      example: 'During a school visit a student notes a scaffold with a missing tie. Its risk is the highest on the list, so work stops until the contractor fixes it, and the record shows the date and photograph.',
      exercises: [
        ['Make a defect record for three faults in a building near you with photographs, places and sizes.', 'Each record has place, description, size and a photograph with a scale.'],
        ['Rank five site hazards by likelihood x severity and name the best control for each.', 'The list is sorted by risk and each control sits at the highest possible level of the hierarchy.'],
      ],
      tools: ['python', 'qgis'],
      skills: ['Inspection', 'Site safety'],
      quiz: [
        { q: 'A hazard has likelihood 4 and severity 5 on a scale of 5. What is its risk score?', n: 20, tol: 0, calc: '4 * 5', why: 'Risk is likelihood times severity: 4 x 5 = 20.' },
        { q: 'Which control is the strongest?', a: ['Removing the hazard', 'Wearing protective equipment', 'Putting up a warning sign'], why: 'Removing the hazard needs nobody to behave correctly; equipment is the last line.' },
        { q: 'A crack grows between two visits. What should you do?', a: ['Record it and call a licensed engineer', 'Fill it with paint', 'Wait for the next year'], why: 'A growing crack may signal a structural problem that needs expert assessment.' },
      ],
      completion: ['You made a defect record and ranked hazards', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'carbon-lifecycle',
      title: 'Compare designs by carbon and life cost',
      why: 'Materials carry a carbon cost, and the cheapest design to build is not always the cheapest to keep.',
      hours: 3,
      objectives: ['Compute embodied carbon from quantity and a stated factor', 'Compare two designs on carbon and on life cost', 'Explain the trade-off between first cost and maintenance', 'State the source and the date of every factor'],
      terms: {
        'Embodied carbon': 'The greenhouse-gas emissions caused by making and placing the materials.',
        'Emission factor': 'The emissions per unit of a material, taken from a named database.',
        'Life-cycle cost': 'The cost of building, using, maintaining and removing a structure over its life.',
        'Discount rate': 'A rate used to convert future costs to today\'s value.',
      },
      lesson: [
        ['Why count carbon', [
          'Cement and steel production release large amounts of carbon dioxide. A designer who counts this at the start can still change the material, the shape or the amount, while later the only choice left is to accept it.',
        ]],
        ['Multiply and compare', [
          'Embodied carbon is the quantity of each material multiplied by its emission factor. Factors depend on the product and the country, so take them from a named database and write down the source. The numbers in the sample are assumptions for practice.',
          'Compare two bridge decks over 50 years. One is cheaper to build and needs repainting every 15 years; the other costs more at first and needs less maintenance. The life cost decides.',
        ], { lang: 'python', code: `
factors = {"concrete": 300, "steel": 1800}        # kg CO2e per m3 or per tonne: assumed values
a = 12 * factors["concrete"] + 2 * factors["steel"]
b = 9 * factors["concrete"] + 4 * factors["steel"]
print("design A:", a, "kg CO2e, design B:", b, "kg CO2e")
def life_cost(first, upkeep, years=50, rate=0.05):
    return first + sum(upkeep / (1 + rate) ** y for y in range(1, years + 1))
print("life cost A:", round(life_cost(100, 3)), "life cost B:", round(life_cost(120, 1)))
` }],
      ],
      example: 'A town compares a steel footbridge with a concrete one. The steel one has lower weight but higher carbon per tonne, and the table shows which wins once repainting is included.',
      exercises: [
        ['Replace the factors in the sample with values from a named database and recompute.', 'The source of each factor is named next to it.'],
        ['Change the discount rate from 5% to 2% and see which design is cheaper over its life.', 'You report whether the ranking changes and explain why.'],
      ],
      tools: ['python'],
      skills: ['Life-cycle thinking', 'Sustainability'],
      quiz: [
        { q: 'A design uses 12 m3 of concrete at an assumed 300 kg CO2e per m3. How many kg CO2e is that?', n: 3600, tol: 0, calc: '12 * 300', why: 'Quantity times factor: 12 x 300 = 3600 kg.' },
        { q: 'Why must an emission factor be tied to a source?', a: ['Factors differ by product and country and can be checked', 'Sources make numbers larger', 'Factors never change'], why: 'A named source lets a reader check and update the value.' },
        { q: 'What does life-cycle cost add to the first cost?', a: ['Maintenance and removal over the life', 'Only the design fee', 'Nothing'], why: 'It sums all costs over the life, discounted to today.' },
      ],
      completion: ['You compared two designs on carbon and life cost with named sources', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'footbridge-feasibility',
      title: 'Feasibility study for a village footbridge',
      hours: 18,
      problem: 'A village needs a footbridge over a stream. You study the site, estimate loads and flow, compare two designs by safety, cost and carbon, and write the report that a licensed engineer takes over.',
      useCase: 'Consultants and local engineers prepare such studies at the start of small infrastructure projects.',
      skills: ['Loads', 'Hydrology', 'Truss analysis', 'Cost', 'Reporting'],
      tools: ['python', 'qgis', 'freecad'],
      materials: 'A map of the stream, flood marks or rainfall data from a named source, and a list of unit rates and emission factors with sources.',
      steps: [
        ['Study the site', 'Record span, banks, flood level and access with photographs and a map.'],
        ['Define loads', 'List dead load, crowd load and flood effect with stated assumptions.'],
        ['Compare two designs', 'Sketch a timber truss and a concrete slab and compute the main forces by hand or with your solver.'],
        ['Check the water', 'Estimate the flood flow and the clearance needed under the bridge.'],
        ['Cost and carbon', 'Compute quantities, cost with contingency and embodied carbon for both designs.'],
        ['Write the report', 'State the recommendation, the limits and the work that a licensed engineer must do, including foundations and code checks.'],
      ],
      deliverables: ['Site record and map', 'Calculations for both designs', 'Cost and carbon table', 'Report of five pages'],
      expected: 'The report recommends one design with reasons, shows every assumption and lists all work reserved for a licensed engineer.',
      rubric: [['Site and loads are recorded with sources', 20, 'Data and assumptions are traceable.'], ['Calculations are correct and checked', 30, 'Hand and program results agree.'], ['Cost and carbon comparison is traceable', 25, 'Rates and factors have sources and dates.'], ['Report states limits and handover', 25, 'Licensed work and code checks are named.']],
      mistakes: ['Ignoring flood level', 'Comparing designs on first cost only', 'Presenting a feasibility study as a final design'],
      extensions: ['Add a seismic check of the period of the structure'],
      documentation: 'One folder with the data, calculations, report and a sources list.',
      portfolio: 'Publish the report and calculations as a feasibility study, not as a construction design.',
      interview: 'Explain why you recommended your design and what you left to the licensed engineer.',
    },
  ],
};
