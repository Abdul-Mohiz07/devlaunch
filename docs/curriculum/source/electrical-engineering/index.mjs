export default {
  introduction: [
    'Electrical engineers design and look after the systems that generate, move and use electric energy, and the circuits that sense and control. The field runs from a small circuit board to a national grid.',
    'You start with energy at home and Ohm\'s law. You end with a design study for a solar system, with simulations, hand calculations and a report. Most work is calculation and simulation with free tools. Mains voltage is studied on paper, and real work on it is left to licensed people.',
  ],
  whoFor: 'Students and career changers who like mathematics and physics applied to real devices, and technicians who want to understand the calculations behind their work.',
  prerequisites: 'School algebra and basic physics. Python is used from the first lessons, and the samples can be run without knowing the language.',
  start: 'Begin with "Follow the energy of a household". If you already know circuits, take the placement check.',
  equipment: 'A computer with 8 GB of memory. LTspice, KiCad and Python are free; LTspice runs on Windows and macOS. No mains work is part of this path. Experiments, if any, use batteries below 12 V.',
  careers: [
    { title: 'Junior electrical engineer', stage: 'entry', does: 'Prepares calculations and drawings for a senior engineer, checks datasheets and helps with tests. Reachable after the Intermediate level.', skills: ['Circuit analysis', 'Calculations with units', 'Drawings', 'Reporting'], tools: ['ltspice', 'python'], interview: ['Explain how to find the current in a series-parallel circuit.', 'What is power factor and why does it matter?'] },
    { title: 'Hardware design engineer', stage: 'entry', does: 'Designs and tests circuit boards, simulates circuits and chooses components. Reachable after the KiCad module and project.', skills: ['Schematics', 'PCB layout', 'Simulation', 'Datasheets'], tools: ['kicad', 'ltspice'], interview: ['How do you choose a decoupling capacitor?', 'Describe how you would test a new board.'] },
    { title: 'Power systems engineer', stage: 'middle', does: 'Studies networks with load flow and fault calculations and works with utilities and plant owners. Reachable with the Advanced level and practice.', skills: ['Per unit', 'Load flow', 'Protection basics'], tools: ['python'], interview: ['Why do engineers use the per unit system?', 'What does a load-flow study tell you?'] },
    { title: 'Controls engineer', stage: 'middle', does: 'Designs feedback loops for motors, converters and processes. Reachable with the Advanced level.', skills: ['Feedback control', 'Simulation', 'Power electronics'], tools: ['python', 'ltspice'], interview: ['What does the integral term in a controller do?', 'How do you check that a loop is stable?'] },
  ],
  career: {
    overview: 'Electrical engineers work in utilities, manufacturing, building services, consulting, electronics and renewable energy. Many roles need a degree and, for design approval, a licence. The practical path here builds the skills employers test: calculation, simulation and clear reports. It does not replace a degree or a licence.',
    entryRoutes: ['Work as a technician or in a test lab and add calculation skills', 'Join a consulting or contracting firm as a junior assistant', 'Build a portfolio of simulations and reports for a hardware or energy role', 'Study for the Fundamentals of Engineering exam where it applies'],
    portfolio: ['A set of simulated circuits with hand calculations beside them', 'A KiCad board with schematic, layout and a short test plan', 'The off-grid design study with its report'],
    certifications: [['ncees-fe', 'The first step toward licensing in the USA; it shows graduate-level fundamentals and costs money.'], ['pe-licence', 'Registration with the national engineering body is the route to signing designs. Rules differ by country.']],
  },
  readiness: ['I can solve series, parallel and mixed circuits and check them in a simulation', 'I can explain AC with phasors and compute power factor', 'I can size a cable on paper and say why a licensed engineer must confirm it', 'I can design a buck converter and simulate it', 'I can draw a schematic and a two-layer board in KiCad', 'I can write a report with units, sources and limits', 'I know which electrical work I must never do without a licence'],
  specializations: ['Power systems and renewable energy', 'Power electronics', 'Control systems', 'Embedded hardware design'],
};
