export default {
  introduction: [
    'Civil engineers plan, design and look after the structures and networks that society uses: buildings, bridges, roads, water supply, drainage and flood protection. The work joins mathematics, materials, the ground and the local rules.',
    'You begin by reading a plan and measuring a place. You end with a feasibility study for a small bridge. The path teaches calculation and judgement with free tools. Real structures must be designed and approved by a licensed engineer under the national code, and this path does not replace that.',
  ],
  whoFor: 'Students of civil engineering, technicians who want to understand the calculations behind their work, and career changers who like building and infrastructure.',
  prerequisites: 'School algebra and basic physics. Python is used for calculation from the start, with samples that can be run without knowing the language.',
  start: 'Begin with "Trace the path of a load". If you already know statics, take the placement check.',
  equipment: 'A computer with 8 GB of memory. Python, QGIS and FreeCAD are free. A tape measure and a phone camera help with the field tasks.',
  careers: [
    { title: 'Junior civil engineer', stage: 'entry', does: 'Prepares calculations and drawings for senior engineers, records site data and checks quantities. Reachable after the Intermediate level.', skills: ['Statics', 'Calculations with units', 'CAD', 'Reporting'], tools: ['python', 'freecad'], interview: ['How do you find the reactions of a simply supported beam?', 'What is the difference between stress and strain?'] },
    { title: 'GIS or survey technician', stage: 'entry', does: 'Maps terrain and infrastructure and prepares data for design. Reachable after the Beginner level.', skills: ['QGIS', 'Surveying basics', 'Data cleaning'], tools: ['qgis'], interview: ['What is a coordinate reference system and why does it matter?', 'How do you check the accuracy of a map layer?'] },
    { title: 'Structural or geotechnical engineer', stage: 'middle', does: 'Designs structural members or foundations under a licensed lead and the national code. Reachable after the Advanced level, a degree and a licence route.', skills: ['Structural analysis', 'Soil mechanics', 'Code application'], tools: ['python'], interview: ['How do you check a footing for bearing and settlement?', 'What loads would you consider for a small bridge?'] },
    { title: 'Project engineer', stage: 'senior', does: 'Plans work, controls cost and safety on site and coordinates contractors and designers. Usually reachable after several years.', skills: ['Planning', 'Cost control', 'Safety management'], tools: ['python'], interview: ['How do you find the critical path of a small project?', 'What do you do when a site hazard cannot be removed?'] },
  ],
  career: {
    overview: 'Civil engineers work for consultants, contractors, public authorities and utilities. Most design roles need a degree and later a licence to sign drawings. Technicians and GIS roles can start sooner. This path builds the calculation, planning and reporting skills that all these roles use, and the habit of stating limits clearly.',
    entryRoutes: ['Work as a site assistant or surveyor and learn the calculations behind the tasks', 'Join a consultancy as a junior assistant', 'Build a portfolio of studies for a GIS or design office', 'Prepare for the Fundamentals of Engineering exam where it applies'],
    portfolio: ['A beam and truss calculation with hand check and a program', 'A QGIS map with a route and elevation profile', 'The footbridge feasibility study with its report'],
    certifications: [['ncees-fe', 'The first step toward licensing in the USA; the exam costs money. Rules in other countries differ.'], ['pmp', 'Useful for project management roles; not needed for design work. Check the issuer before paying.']],
  },
  readiness: ['I can find reactions and internal forces for a beam and a truss', 'I can draw shear and moment diagrams and check them', 'I can describe a soil and compute effective stress', 'I can size a drain from a storm by calculation', 'I can read a map and compute a gradient and a volume', 'I can plan a small job with a critical path and a cost', 'I always state limits and name the work for a licensed engineer'],
  specializations: ['Structural engineering', 'Geotechnical engineering', 'Water and environmental engineering', 'Transport and infrastructure planning'],
};
