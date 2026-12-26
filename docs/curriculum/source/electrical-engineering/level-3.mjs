export default {
  goal: 'Choose and check a transformer, a motor, its protection and its cable on paper, find the frequencies inside a measured signal, and turn a schematic into a two-layer circuit board.',
  modules: [
    {
      key: 'transformers',
      title: 'Calculate a transformer from its plate',
      why: 'Every step in the chain from power plant to socket is a transformer, and its rating, losses and impedance decide what the supply can deliver.',
      hours: 8,
      after: ['three-phase'],
      objectives: ['Use the turns ratio to find voltages and currents on both sides', 'Explain why a transformer works only with alternating voltage', 'Calculate the efficiency of a transformer at partial load', 'Estimate the voltage drop and the fault current from the impedance in percent'],
      topics: ['Turns ratio', 'Flux and saturation', 'Rating in kVA', 'Core and copper losses', 'Impedance in percent', 'Vector group'],
      terms: {
        'Turns ratio': 'The number of turns of the primary winding divided by the number of turns of the secondary winding.',
        'Primary': 'The winding that is connected to the source.',
        'Secondary': 'The winding that is connected to the load.',
        'Core loss': 'Power that heats the iron core. It exists whenever the transformer is energized, even without a load.',
        'Copper loss': 'Power that heats the windings. It grows with the square of the load current.',
        'Impedance voltage': 'The percentage of the rated voltage that drives the rated current through the transformer when the secondary is shorted.',
      },
      lesson: [
        ['Voltage follows the turns', [
          'Two coils share one iron core. A changing flux in the core induces a voltage in each turn. So the voltage of a winding is proportional to its number of turns. A transformer with 2,000 turns on the primary and 73 on the secondary turns 11,000 V into 400 V. The ratio is 27.5.',
          'The power on both sides is nearly the same, so currents follow the inverse ratio. A distribution transformer of 250 kVA takes 250,000 / (1.732 x 11,000) = 13.1 A on the high side and delivers 250,000 / (1.732 x 400) = 361 A on the low side. This is why the low-voltage side needs thick bars and the high-voltage side thin wires.',
        ]],
        ['Why direct voltage burns a transformer', [
          'The flux in the core is the integral of the voltage over time. With a sine wave, the flux swings up and down. With a constant voltage, the flux keeps rising until the iron saturates. Then the winding has only its small resistance left, and the current is huge. This is the reason that a transformer is never connected to direct voltage.',
          'It also explains the plate. A transformer made for 50 Hz may be used at 60 Hz, because the flux is smaller. The opposite is not allowed, since lower frequency means more flux. A badly sized core makes the humming sound that you hear from a pole transformer, and it grows when the supply voltage is too high.',
        ]],
        ['Rating and losses', [
          'A transformer is rated in kVA, not in kW. The windings must carry the current, and the core must bear the voltage, whatever the power factor of the load. Two kinds of loss heat it. Core loss is constant, because the voltage is constant. Copper loss grows with the square of the load.',
          'Take a 250 kVA unit with 0.5 kW of core loss and 3.0 kW of copper loss at full load. The program calculates its efficiency for a load with a power factor of 0.9. It is highest where the copper loss equals the core loss, at about 41% of the full load. Utilities choose low-loss cores for transformers that run at part load for most of the day.',
        ], { lang: 'python', code: `
import math
s, core, cu_full = 250, 0.5, 3.0     # kVA, kW, kW
for load in (0.25, 0.5, 0.8, 1.0):
    out = load * s * 0.9
    losses = core + cu_full * load ** 2
    print(f"{load:4.0%} load: {out:6.1f} kW out, losses {losses:5.2f} kW, {out / (out + losses):.1%}")
print(f"best efficiency near {math.sqrt(core / cu_full):.0%} of full load")
` }],
        ['Impedance: voltage drop and fault current', [
          'The plate says "uk = 4%". This means that 4% of the rated voltage drives the rated current through the windings when the secondary is shorted. If the source is strong, the current of a short circuit on the low side is at most 361 / 0.04 = 9,020 A. This number decides which breakers the panel needs.',
          'The same impedance lowers the voltage under load. With a resistive part of 1.2% (3.0 kW of 250 kVA) the reactive part is the square root of 4.0 x 4.0 - 1.2 x 1.2 = 3.82%. At full load and a power factor of 0.9 the drop is about 1.2 x 0.9 + 3.82 x 0.436 = 2.74%. So 400 V becomes 389 V. A tap changer lets the utility compensate.',
        ], { lang: 'python', code: `
import math
s, v, z, r, pf = 250e3, 400, 0.04, 0.012, 0.9
i_rated = s / (math.sqrt(3) * v)
x = math.sqrt(z * z - r * r)
drop = r * pf + x * math.sqrt(1 - pf * pf)
print(f"rated {i_rated:.0f} A, short-circuit current at most {i_rated / z:.0f} A")
print(f"voltage drop {drop:.2%}, so {v * (1 - drop):.0f} V at full load")
` }],
        ['Three-phase transformers in practice', [
          'A three-phase transformer has three pairs of windings. The common distribution type is called Dyn11. The high-voltage side is in delta, the low-voltage side is in star with an available neutral, and the two sides have a phase shift of 30 degrees. The shift matters only when two transformers run in parallel. Their vector groups must be the same.',
          'Real units are filled with oil, which insulates and carries heat to the radiator fins. The oil is part of the safety design, and the unit must never be opened. Work on transformers belongs to trained utility staff. Your task on paper is to read the plate, to check the current, the loss and the drop, and to see whether a load fits.',
        ]],
      ],
      example: 'A small factory adds a second compressor, and the lights flicker whenever it starts. The engineer reads the plate of the 100 kVA transformer, sees a high impedance of 6%, and calculates the dip before anyone buys a bigger unit.',
      resources: {
        'openstax-physics': 'Look for the part on transformers in the chapter on alternating-current circuits, and check the current ratio with its example.',
        'nptel-courses': 'Search for a course on electrical machines and watch the lectures on the transformer test with short circuit and open circuit.',
      },
      exercises: [
        ['A single-phase transformer of 5 kVA turns 230 V into 24 V. Find the turns ratio and the rated currents on both sides.', 'The ratio is 9.58. The currents are 21.7 A on the 230 V side and 208 A on the 24 V side.'],
        ['A transformer of 100 kVA has 0.35 kW core loss and 1.6 kW copper loss at full load. Find the efficiency at half load and a power factor of 1.', '50 kW out, losses 0.35 + 0.4 = 0.75 kW. The efficiency is 50 / 50.75 = 98.5%.'],
        ['The plate of a 400 kVA, 400 V transformer says uk = 4.5%. Find the rated current and the highest short-circuit current on the low side.', 'The rated current is 577 A. The short-circuit current is at most 577 / 0.045 = 12.8 kA.'],
        ['Change the second program to uk = 6%, r = 1.2%. Compare the voltage at full load and say what the factory in the example should expect.', 'The reactive part is 5.88%, and the drop is about 3.6%. A motor start with a large current gives a much larger dip.'],
      ],
      tools: ['python'],
      skills: ['Transformer ratings', 'Efficiency calculation', 'Short-circuit estimation', 'Reading a plate'],
      quiz: [
        { q: 'A transformer of 630 kVA runs at 400 V on the low side. What is its rated current there?', n: 909, tol: 1, unit: 'A', calc: '630000 / (1.732 * 400)', why: 'The rated current is S / (1.732 x V) = 630,000 / 692.8 = 909 A. Without the factor 1.732 you would get 1,575 A.' },
        { q: 'A transformer with uk = 5% has a rated current of 800 A on the low side. What is the highest short-circuit current there?', n: 16000, tol: 10, unit: 'A', calc: '800 / 0.05', why: 'The short-circuit current is the rated current divided by uk as a fraction: 800 / 0.05 = 16,000 A, and only if the source is strong.' },
        { q: 'A transformer of 200 kVA has 0.4 kW core loss and 2.4 kW copper loss at full load. At what share of the full load is its efficiency highest?', n: 40.8, tol: 0.5, unit: '%', calc: 'sqrt(0.4 / 2.4) * 100', why: 'The efficiency peaks when the copper loss equals the core loss. The copper loss grows with the load squared, so load = square root of 0.4 / 2.4 = 0.408.' },
        { q: 'A transformer on a 50 Hz plate is connected to a 60 Hz supply at the same voltage. What happens to the flux in the core?', a: ['It becomes smaller, so the transformer runs cooler', 'It becomes larger, so the iron may saturate', 'It stays the same, because the voltage is the same'], why: 'For a given voltage the flux is inversely proportional to the frequency. The opposite change, 60 Hz to 50 Hz, raises the flux by 20% and can saturate the core.' },
        { q: 'Two transformers of the same rating are to run in parallel. One is Dyn11 and the other is Yy0. What is the problem?', a: ['A phase shift of 30 degrees makes a large circulating current', 'The ratings differ, so they share the load unequally and one runs hotter', 'The oil of both units would mix and lose its insulating property over time'], why: 'The secondary voltages are shifted by 30 degrees against each other. Connecting them would force a large current between the units. Parallel units need the same vector group.' },
      ],
      projects: ['pump-motor-supply-study'],
      completion: ['You calculate rated currents on both sides from a plate', 'You estimate the efficiency and the short-circuit current of a transformer', 'You scored at least 70% in the assessment'],
      bridge: 'The transformer delivers the supply, and the largest consumer on that supply is the electric motor, which comes next.',
      replaces: [],
    },
    {
      key: 'motors-generators',
      title: 'Predict speed, torque and current of motors and generators',
      why: 'Motors use most of the electrical energy of industry, and generators make nearly all of it, so both appear in nearly every project of this profession.',
      hours: 8,
      after: ['transformers'],
      objectives: ['Calculate the synchronous speed, the slip and the shaft torque of an induction motor', 'Explain the starting current and compare direct starting with star-delta starting', 'Use back-EMF to predict the current of a direct-current motor', 'Relate the frequency of a generator to its speed and poles'],
      topics: ['Rotating field', 'Slip', 'Torque from power and speed', 'Starting current', 'Back-EMF', 'Synchronous generator'],
      terms: {
        'Rotating field': 'A magnetic field that turns around the stator, made by three currents that are shifted by 120 degrees.',
        'Stator': 'The fixed part of a machine, with the windings that connect to the supply.',
        'Rotor': 'The turning part of a machine.',
        'Slip': 'How far the rotor lags behind the rotating field, as a share of the field speed.',
        'Back-EMF': 'The voltage that a turning motor induces against its supply. It grows with speed.',
        'Torque': 'The turning force of a shaft, in newton-metres. Power is torque times angular speed.',
      },
      lesson: [
        ['A field that turns without moving parts', [
          'Three coils in the stator, fed by three phases, make a magnetic field that turns around. Its speed in revolutions per minute is 120 x f / p, where f is the frequency and p the number of poles. For 50 Hz and 4 poles it is 120 x 50 / 4 = 1,500 rpm. With 2 poles it is 3,000 rpm, and with 6 poles 1,000 rpm.',
          'The turning field cuts the bars of the rotor and induces currents in them. These currents feel a force in the field, and the rotor follows. It can never reach the field speed. At exactly that speed the bars would see no change of flux, and no current and no torque would exist. The difference is the slip.',
        ]],
        ['Slip, torque and the rated current', [
          'A 15 kW motor with 4 poles turns at 1,450 rpm at full load. The slip is (1,500 - 1,450) / 1,500 = 3.33%. The currents in the rotor have the frequency of slip x 50 Hz, only 1.67 Hz. The shaft torque is power divided by angular speed: 15,000 / (2 x pi x 1,450 / 60) = 98.8 N m.',
          'The rated current follows from the three-phase formula of the earlier module. With an efficiency of 90% and a power factor of 0.85 at 400 V it is 28.3 A. The program prints these numbers and the starting currents of the next section. Motor plates give the same values, plus the insulation class and the protection class of the housing.',
        ], { lang: 'python', code: `
import math
f, poles, n = 50, 4, 1450
p_shaft, v, eff, pf = 15_000, 400, 0.90, 0.85
ns = 120 * f / poles
slip = (ns - n) / ns
torque = p_shaft / (2 * math.pi * n / 60)
i_rated = p_shaft / eff / (math.sqrt(3) * v * pf)
print(f"sync {ns:.0f} rpm, slip {slip:.2%}, rotor frequency {slip * f:.2f} Hz")
print(f"torque {torque:.1f} N m, rated current {i_rated:.1f} A")
for name, share in (("direct", 1), ("star-delta", 1 / 3)):
    print(f"{name:10}: start current about {6 * i_rated * share:.0f} A")
` }],
        ['The start is the hard part', [
          'At standstill the slip is 100%, and the motor behaves like a transformer with a short-circuited secondary. The starting current is often five to eight times the rated current. Take six times: 6 x 28.3 = 170 A for a 15 kW motor. It lasts a few seconds, but it makes a voltage dip in the cable and the transformer.',
          'Star-delta starting reduces it. The windings start in star, so each sees 230 V instead of 400 V. The line current falls to one third, 57 A, and the starting torque falls to one third as well. After a few seconds, the starter switches to delta. Soft starters and drives with a variable frequency do the same job electronically. The motor must be built for delta at 400 V for this method.',
        ]],
        ['The direct-current motor and its back-EMF', [
          'A turning coil in a magnetic field induces a voltage, the back-EMF E = k x w, where w is the angular speed. The current is I = (V - E) / R. The torque is T = k x I. The same constant k appears in both formulas, when you use volts per radian per second and newton-metres per ampere.',
          'Take V = 24 V, R = 0.8 ohm and k = 0.05. At standstill there is no back-EMF, so the current is 24 / 0.8 = 30 A. At 3,000 rpm the back-EMF is 15.7 V, and the current falls to 10.4 A. This is why a stalled motor burns and why a small motor draws little current when it runs freely. The program prints the table.',
        ], { lang: 'python', code: `
import math
v, r, k = 24, 0.8, 0.05      # V, ohm, V s/rad (equal to N m/A)
print(f"stall current {v / r:.1f} A, stall torque {k * v / r:.2f} N m")
for rpm in (0, 1500, 3000, 4000):
    e = k * rpm * 2 * math.pi / 60
    i = (v - e) / r
    print(f"{rpm:5} rpm: back-EMF {e:5.1f} V, current {i:5.1f} A, torque {k * i:.2f} N m")
` }],
        ['Generators and the frequency of the grid', [
          'A synchronous generator is a motor run backwards. A rotor with a magnetic field is turned by a turbine, and it induces a voltage in the stator windings. The frequency is f = p x n / 120. A steam turbine with 2 poles at 3,000 rpm gives 50 Hz. A hydro generator at 250 rpm needs 24 poles for the same 50 Hz.',
          'This tight link is why the frequency of the grid shows the balance between supply and demand. All generators of the grid turn in step. Before a generator is connected to the grid, its voltage, frequency and phase must match. Doing it at the wrong moment gives a large current and can destroy the shaft. That is why synchronizing is automatic in a power plant.',
        ]],
      ],
      example: 'A cement plant replaces direct starting with soft starters on its 90 kW motors. The lights in the office no longer dim, and the supply transformer is no longer loaded by the starting current of six times the rated value.',
      resources: {
        'nptel-courses': 'Search for a course on electrical machines and look for the lectures on the induction motor and its torque-speed curve.',
        'openstax-physics': 'Look for the parts on motors and generators and on induced voltage, to see where back-EMF comes from.',
      },
      exercises: [
        ['A 6-pole motor runs on 50 Hz at 960 rpm. Find the synchronous speed, the slip and the rotor frequency.', 'The synchronous speed is 1,000 rpm. The slip is 4% and the rotor frequency is 2 Hz.'],
        ['A 5.5 kW motor has 1,440 rpm, an efficiency of 87% and a power factor of 0.80 at 400 V. Calculate its torque and rated current.', 'The torque is 36.5 N m. The rated current is 11.4 A.', 'The shaft power is the output, so divide it by the efficiency for the input.'],
        ['Use the second program for a motor of 37 kW. Give the starting current in direct and in star-delta start, with a factor of 6.', 'With efficiency 0.93 and power factor 0.87, the rated current is 66 A. The starts are about 396 A and 132 A.'],
        ['In the direct-current program, use R = 1.5 ohm instead of 0.8. Find the stall current and the speed at which the current is 5 A.', 'The stall current is 16 A. At 5 A the back-EMF is 16.5 V, which is about 3,150 rpm.'],
      ],
      tools: ['python'],
      skills: ['Induction motor calculation', 'Motor starting', 'Back-EMF', 'Generator frequency'],
      quiz: [
        { q: 'A 4-pole motor on 50 Hz turns at 1,470 rpm. What is its slip?', n: 2, tol: 0.05, unit: '%', calc: '(1500 - 1470) / 1500 * 100', why: 'The synchronous speed is 1,500 rpm. The slip is (1,500 - 1,470) / 1,500 = 2%.' },
        { q: 'A motor delivers 7.5 kW at 1,450 rpm. What is the shaft torque?', n: 49.4, tol: 0.2, unit: 'N m', calc: '7500 / (2 * pi * 1450 / 60)', why: 'The angular speed is 151.8 rad/s. Torque is 7,500 / 151.8 = 49.4 N m. Using rpm directly would give 5.2, with the wrong unit.' },
        { q: 'A 12 V motor with R = 0.4 ohm runs freely and draws 1.5 A. Which back-EMF does it have?', n: 11.4, tol: 0.05, unit: 'V', calc: '12 - 1.5 * 0.4', why: 'The voltage on the resistance is 1.5 x 0.4 = 0.6 V. The back-EMF is the rest of the supply, 11.4 V.' },
        { q: 'Why does the starting current of an induction motor exceed the rated current by a large factor?', a: ['At standstill the rotor cuts the field at full speed, so it behaves like a short-circuited transformer', 'The motor starts with a higher supply voltage, which the starter adds for a few seconds', 'The windings are cold, and a cold copper wire has almost no resistance at all'], why: 'With a slip of 100% the rotor sees the full field frequency and takes a large current. The current falls as the speed rises.' },
        { q: 'A hydro generator turns at 125 rpm and must give 50 Hz. How many poles does it need?', n: 48, tol: 0.1, unit: 'poles', calc: '120 * 50 / 125', why: 'From f = p x n / 120, the number of poles is 120 x 50 / 125 = 48.' },
      ],
      projects: ['pump-motor-supply-study'],
      completion: ['You find the speed, slip, torque and rated current from a motor plate', 'You compare two starting methods with numbers', 'You scored at least 70% in the assessment'],
      bridge: 'Large currents, such as the ones in motor starts, need devices that interrupt them before a cable or a person is harmed.',
      replaces: [],
    },
    {
      key: 'protection-earthing',
      title: 'Understand how breakers, fuses and earthing protect',
      why: 'Protection is the reason an installation can fail without a fire or a death, and every design is checked against it.',
      hours: 7,
      after: ['motors-generators'],
      objectives: ['Distinguish overload from short circuit and say which device acts on each', 'Read the tripping classes B, C and D of a breaker', 'Calculate the earth-fault current from the loop impedance', 'Explain what an earth-leakage device detects and why it is not a replacement for earthing'],
      topics: ['Overload and short circuit', 'Fuse and breaker', 'Tripping curves', 'Earth-fault loop', 'Earth-leakage device', 'Selectivity'],
      terms: {
        'Overload': 'A current above the rating that lasts for some time, for example a motor with a jammed shaft.',
        'Short circuit': 'A connection with almost no resistance between conductors, with a very large current.',
        'Earth fault': 'A live conductor that touches a metal part or the ground.',
        'Loop impedance': 'The total impedance of the path of an earth fault, from the source through the fault and back.',
        'Residual current device': 'A device that opens when the current in the live wires differs from the current in the return wire.',
        'Selectivity': 'The property that only the device nearest to a fault trips, and the rest of the installation keeps its supply.',
      },
      lesson: [
        ['Two different dangers', [
          'An overload is a current a little above the rating. The cable gets warm slowly, and the insulation ages or burns after minutes or hours. A short circuit is a current of hundreds or thousands of amperes. It heats the cable in a fraction of a second and can make an arc. The two dangers need different reactions.',
          'A fuse has a thin wire that melts. A small overload melts it slowly, a large short circuit very quickly. A circuit breaker has two parts: a thermal part, which is a bimetal strip for overload, and a magnetic part for short circuits. The device protects the cable. It does not protect the load, which needs its own overload relay.',
        ]],
        ['Reading B, C and D', [
          'A breaker is rated in amperes, for example 16 A, and has a letter. The letter says at which multiple of the rating the magnetic part trips at once. Under the standard for house breakers, type B trips between 3 and 5 times the rating, type C between 5 and 10, and type D between 10 and 20.',
          'A motor has a starting current of six times the rated current, so type B would trip at every start, and type C or D suits it. The price is that the breaker needs a larger fault current to trip fast. A C16 breaker is sure to trip within a fraction of a second at 160 A. A D16 breaker needs 320 A.',
        ]],
        ['The earth-fault loop', [
          'A metal housing is connected to earth through a protective wire. If a live wire touches the housing, the fault current flows through the source, the live wire, the housing and the protective wire. Its size is the phase voltage divided by the loop impedance Zs: I = 230 / Zs.',
          'With Zs = 0.8 ohm the fault current is 288 A. A C16 breaker needs 160 A and trips at once. A D16 needs 320 A and may take seconds. With Zs = 1.6 ohm the current is only 144 A, and even the C16 may be slow. While the fault lasts, the housing carries a dangerous voltage. So the loop impedance must be low, and the breaker must be quick. The program lists these cases.',
        ], { lang: 'python', code: `
u0 = 230
breakers = {"B16": 5 * 16, "C16": 10 * 16, "D16": 20 * 16}
for zs in (0.8, 1.6):
    fault = u0 / zs
    for name, need in breakers.items():
        verdict = "trips fast" if fault >= need else "may be slow"
        print(f"Zs {zs} ohm: {fault:4.0f} A, {name} needs {need:3d} A: {verdict}")
` }],
        ['The residual current device', [
          'A residual current device compares the current that goes out in the live wire with the one that returns. If they differ by more than a set value, some current flows through another path, perhaps through a person. A device of 30 mA opens within a fraction of a second. This level is far below the one that harms the heart for such a short time.',
          'This device supports earthing and does not replace it. It protects against shock, but only if the fault current leaves in the live wire and returns by another way. It does not protect against a short circuit or an overload. The test button must be pressed from time to time, and a device that trips again and again points to a real fault, not to a bad device.',
        ]],
        ['Coordination and your own limits', [
          'In a panel, devices lie in a chain: a main breaker, a smaller one for each circuit. If a fault happens in a socket circuit, only the breaker of that circuit should trip. This is selectivity. It needs data from the makers, and the settings of the upstream devices must be slower or higher.',
          'This module gives knowledge, so that you understand what the licensed engineer does and why. Testing earth loops, replacing breakers and working inside panels need training, instruments, and a legal permit. Never test or change protection yourself. A wrong breaker can pass a fault silently until a fire starts.',
        ]],
      ],
      example: 'After an electrician replaces a C16 breaker by a D16 because of nuisance trips, the pump housing has a dangerous voltage during an earth fault, because the loop impedance is too high for the D type. A test of the loop shows the problem, and the C16 is restored.',
      resources: {
        'osha-library': 'Look for the material on electrical safety and on grounding, and note three reasons why a metal housing must be connected to earth.',
        'fe-electrical-spec': 'Find the topic on protection in the outline, and list the questions that you could now answer.',
      },
      exercises: [
        ['A circuit has a loop impedance of 1.1 ohm at 230 V. Find the fault current, and say which of B16, C16 and D16 would trip fast.', 'The fault current is 209 A. B16 needs 80 A and C16 needs 160 A, so both trip fast. D16 needs 320 A and does not.'],
        ['Find the highest loop impedance for which a C20 breaker is sure to trip magnetically.', 'The device needs 200 A, so Zs must be at most 230 / 200 = 1.15 ohm.'],
        ['A person of 1,500 ohm touches a housing at 230 V, and a 30 mA device is installed. Compare the current with the trip value and say what limits the duration.', 'The current is 153 mA, above 30 mA, so the device trips. It is the speed of the device that limits the harm, so it must be tested.'],
        ['Add a case with Zs = 0.4 ohm to the program. Does every breaker trip fast? What does a small Zs mean for the short-circuit current?', 'The fault current is 575 A, so all three trip fast. A small impedance also gives a large short-circuit current, so the breaker must be able to interrupt it.'],
      ],
      tools: ['python'],
      skills: ['Protection concepts', 'Earth-fault analysis', 'Breaker selection', 'Safety awareness'],
      quiz: [
        { q: 'A fault loop has Zs = 0.46 ohm at 230 V. What is the earth-fault current?', n: 500, tol: 1, unit: 'A', calc: '230 / 0.46', why: 'The current is U0 / Zs = 230 / 0.46 = 500 A. Check the result against what the breaker needs.' },
        { q: 'What is the largest loop impedance at 230 V for which a C32 breaker surely trips with its magnetic part?', n: 0.719, tol: 0.005, unit: 'ohm', calc: '230 / (10 * 32)', why: 'The device needs 10 x 32 = 320 A. So Zs must not exceed 230 / 320 = 0.719 ohm.' },
        { q: 'A motor has a starting current of 6 times its rated current. Which breaker type avoids nuisance trips and still protects the cable?', a: ['Type C, with a magnetic trip at 5 to 10 times the rating', 'Type B, because it is the most sensitive and protects the cable best at the start', 'No breaker is needed, since the motor winding protects itself against overload'], why: 'Type B would trip at the start. Type C passes the start and still trips on a short circuit. A separate overload relay protects the motor.' },
        { q: 'What does a residual current device of 30 mA detect?', a: ['A difference between outgoing and returning current of 30 mA', 'Any current above 30 mA in the live wire, such as the load current of a heater', 'A voltage above 30 V on the earth wire, measured against the neutral'], why: 'It compares two currents and acts on the difference. A large load current is not a reason to trip, so it gives no overload protection.' },
        { q: 'A fault loop has a very high impedance. A resident says that the residual current device will save a life anyway. What is the best reply?', a: ['It helps with shock, but the loop must still be fixed, since earthing protects the other cases', 'He is right, because the device does the work of the earth wire and makes it useless', 'He is right, since the device acts on every kind of fault and also on overloads'], why: 'The device does not act on overload or short circuit and can fail. Earthing and fast protection are the first line, and the device is the second.' },
      ],
      projects: ['pump-motor-supply-study'],
      completion: ['You calculate an earth-fault current from a loop impedance and compare it with the trip current of a breaker', 'You explain the difference between overload, short circuit and earth fault', 'You scored at least 70% in the assessment'],
      bridge: 'Protection must protect something, and the cable is the weakest part of the chain, so its size decides the settings.',
      replaces: [],
    },
    {
      key: 'cable-sizing',
      title: 'Size a cable on paper for current, voltage drop and fault',
      why: 'A cable that is too small heats, drops voltage and burns, and one that is too large wastes money, so both errors are costly.',
      hours: 8,
      after: ['protection-earthing'],
      objectives: ['List the three conditions that a cable must meet', 'Apply a derating factor to a current rating', 'Calculate the voltage drop of a three-phase cable', 'Check a cable against the heat of a short circuit'],
      topics: ['Design current', 'Current rating and derating', 'Voltage drop', 'Fault heating', 'Standards awareness', 'Limits of a paper study'],
      terms: {
        'Design current': 'The current that the circuit is expected to carry in normal use.',
        'Current rating': 'The highest current that a cable may carry for a long time, for a given way of installation.',
        'Derating factor': 'A number below one that lowers the rating, for example for high ambient temperature.',
        'Voltage drop': 'The voltage that is lost along the cable, as a share of the supply voltage.',
        'Let-through energy': 'The value of current squared times time that a protective device lets pass during a fault.',
        'Installation method': 'The way a cable is laid, for example in conduit, on a tray or in the ground.',
      },
      lesson: [
        ['Three conditions, not one', [
          'A cable must meet three conditions at once. First, the current rating, after all corrections, must be larger than the breaker rating, which in turn is larger than the design current. Second, the voltage drop must stay within a limit, which standards set, often in the range of 3 to 5%. Third, the cable must survive the heat of a fault until the breaker opens.',
          'Beginners check only the first. Over long distances the second decides. For a short cable with a large fault current, the third decides. Your job is to check all three and take the largest cable that any of them demands.',
        ]],
        ['Current rating and derating', [
          'The rating comes from a table in a standard, and it depends on the insulation, the number of loaded cores and the installation method. The program uses round example values for practice, not values from a standard. A real design reads the table of the current standard of the country, for the real installation method.',
          'The table is given for a reference temperature. A hot place lowers the rating. A factor of about 0.87 is typical for PVC cable at an ambient temperature of 40 °C. The motor of the earlier module takes 28.3 A, and a breaker of 32 A protects it. The cable must carry 32 A after derating, so the table must give at least 32 / 0.87 = 36.8 A. The size of 4 mm² (32 A in the example table) fails here, and 6 mm² (41 A) passes.',
        ]],
        ['Voltage drop in three phases', [
          'The drop of a balanced three-phase cable is 1.732 x I x R x cos(angle), where R is the resistance of one conductor, and the reactance is neglected. For thin cables the reactance is small against the resistance. Copper at its working temperature of about 70 °C has 0.0206 ohm mm²/m.',
          'For 80 m and 6 mm², R = 0.0206 x 80 / 6 = 0.275 ohm. At 28.3 A and a power factor of 0.85 the drop is 1.732 x 28.3 x 0.275 x 0.85 = 11.4 V, which is 2.9% of 400 V. The program tries all sizes. Look at 4 mm²: its rating is too small and its drop is 4.3% as well. Notice that a motor start with six times the current causes a much larger short dip.',
        ], { lang: 'python', code: `
import math
table = {2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76}     # example ratings in ampere
ib, breaker, derate, length, pf, rho = 28.3, 32, 0.87, 80, 0.85, 0.0206
for area, amps in table.items():
    drop = math.sqrt(3) * ib * rho * length / area * pf
    ok = amps * derate >= breaker
    print(f"{area:4} mm2: {amps * derate:4.1f} A usable ({'ok' if ok else 'small'}),",
          f"drop {drop:4.1f} V = {drop / 400:.1%}")
` }],
        ['The heat of a fault', [
          'During a short circuit the heat has no time to leave the cable. The standards use the rule that the energy I x I x t must stay below k x k x S x S. For copper with PVC insulation, k is 115 when S is in mm². A cable of 6 mm² can take 115 x 115 x 36 = 476,100 A²s.',
          'A fault of 3,000 A that lasts 0.1 s gives 3,000 x 3,000 x 0.1 = 900,000 A²s. That is too much. A fast breaker that opens within 10 ms gives 90,000 A²s and is safe. The maker publishes the let-through energy of the breaker, and the designer compares it with the cable. This is why the breaker and the cable are chosen together.',
        ]],
        ['What this study does not cover', [
          'A real design has more factors: several cables in one conduit, soil temperature, harmonics, the neutral, the starting of motors and the cable between the panel and the transformer. Local rules also differ. Many countries follow the IEC 60364 series, and the United States uses the National Electrical Code. Know which one applies in your country.',
          'The paper study gives you a first size and shows which condition decides. A qualified, licensed engineer must check it and sign it. An installation with a wrong cable can be legal in the drawing and unsafe in the wall.',
        ]],
      ],
      example: 'A farm pump 150 m from the panel keeps tripping its starter. The cable is large enough for the current, but the voltage drop during the start is so high that the starter drops out. A cable of the next larger size fixes it.',
      resources: {
        'aac-textbook': 'Look for the parts on wire gauge and current rating, and compare them with how a standard presents the same table.',
        'osha-library': 'Look for the material on electrical hazards in the workplace, and find what it says about overloaded conductors.',
      },
      exercises: [
        ['A single-phase circuit of 16 A runs 30 m at 230 V on copper of 2.5 mm². Find the drop in volt and percent, with 0.0206 ohm mm²/m. Remember the return wire.', 'R = 0.0206 x 60 / 2.5 = 0.494 ohm. The drop is 7.9 V, which is 3.4%.'],
        ['Change the program to a load of 52 A on a breaker of 63 A, with a length of 45 m. Add the size 25 mm² with 101 A. Find the smallest size that meets both conditions.', 'The smallest size is 16 mm², with a usable rating of 66.1 A. Its drop is 4.4 V, which is 1.1%.', 'Change ib, breaker and length at the top.'],
        ['Check a cable of 10 mm² against a fault of 4 kA that the breaker clears in 20 ms.', 'The energy is 4,000 x 4,000 x 0.02 = 320,000 A²s. The cable can take 115 x 115 x 100 = 1,322,500 A²s, so it is safe.'],
        ['Write a short list of the information that a licensed designer would need from the site for the pump of the program, not counting the data that you already have.', 'The list contains the installation method, the ambient temperature, the source impedance, the exact cable type, and the local standard.'],
      ],
      tools: ['python'],
      skills: ['Cable selection', 'Voltage drop', 'Derating', 'Design checking'],
      quiz: [
        { q: 'A three-phase circuit of 40 A at 400 V runs 100 m in 10 mm² copper (0.0206 ohm mm²/m) at a power factor of 0.9. What is the voltage drop?', n: 12.8, tol: 0.1, unit: 'V', calc: '1.732 * 40 * 0.0206 * 100 / 10 * 0.9', why: 'The resistance is 0.206 ohm. The drop is 1.732 x 40 x 0.206 x 0.9 = 12.8 V, which is 3.2% of 400 V.' },
        { q: 'A breaker of 25 A protects a PVC cable at 40 °C ambient with a derating factor of 0.87. What is the lowest table rating that is sufficient?', n: 28.7, tol: 0.1, unit: 'A', calc: '25 / 0.87', why: 'The usable rating must be at least 25 A. The table value is therefore 25 / 0.87 = 28.7 A at least.' },
        { q: 'A cable of 4 mm² has k = 115. How much let-through energy can it take?', n: 211600, tol: 10, unit: 'A²s', calc: '115 ** 2 * 4 ** 2', why: 'The limit is k x k x S x S = 13,225 x 16 = 211,600 A²s.' },
        { q: 'A cable meets the current condition, but the drop is 6% where 4% is the limit. What should you do?', a: ['Choose the next larger cross-section and check again', 'Choose a smaller cross-section, since it lowers the current', 'Keep the cable and use a breaker with a smaller rating'], why: 'A larger cross-section lowers the resistance and thus the drop. A smaller breaker does not change the drop, and it may trip on the load.' },
        { q: 'A student sizes a cable from a table in a book for her own house and installs it. What is wrong with this?', a: ['The installation needs a licensed designer, and the table must fit the real method and local rules', 'Nothing is wrong, because a table in a book is a legal document for any installation', 'The table is correct only for three-phase systems, so the house needs a different one'], why: 'A study teaches the method. A real installation depends on many factors and legal rules, and it must be designed and tested by qualified people.' },
      ],
      projects: ['pump-motor-supply-study'],
      completion: ['You check a cable for rating, drop and fault with numbers', 'You say which of the three conditions decided, and why', 'You scored at least 70% in the assessment'],
      bridge: 'So far every signal was a clean sine, and measured signals are not, so you need to find out which frequencies they contain.',
      replaces: [],
    },
    {
      key: 'signals-spectra',
      title: 'Find the frequencies inside a measured signal',
      why: 'Vibration, motor current and grid voltage show their faults as lines in a spectrum long before the fault is visible in the time signal.',
      hours: 8,
      after: ['impedance-filters'],
      objectives: ['Choose a sampling rate and explain aliasing', 'Compute the spectrum of a signal with the FFT and read amplitudes', 'Explain leakage and the effect of a window', 'Filter a signal in Python and state the price of the filter'],
      topics: ['Sampling', 'Nyquist limit', 'Aliasing', 'FFT', 'Windowing', 'Digital filter'],
      terms: {
        'Sampling rate': 'The number of measurements per second that a converter takes.',
        'Nyquist frequency': 'Half of the sampling rate. Higher frequencies cannot be shown correctly.',
        'Aliasing': 'The effect that a frequency above the Nyquist frequency appears as a lower one.',
        'FFT': 'A fast algorithm that splits a sampled signal into its frequencies.',
        'Window': 'A weighting of the samples that reduces the spreading of a spectral line.',
        'Bin': 'One frequency value of the FFT. Its width is the sampling rate divided by the number of samples.',
      },
      lesson: [
        ['Sampling turns a wave into numbers', [
          'A converter measures the voltage at fixed intervals. At 1,000 samples per second, one value arrives every millisecond. A 50 Hz wave of 20 ms then has 20 values per cycle, which is enough to see its shape. The Nyquist limit says that the sampling rate must exceed twice the highest frequency in the signal.',
          'The same rule leads to the filter in front of every converter. Any signal above half the sampling rate must be removed before sampling, with an RC or a better filter, as the earlier project did. Otherwise it folds down and cannot be separated again.',
        ]],
        ['Aliasing in numbers', [
          'Suppose you sample at 1,000 Hz. A tone of 600 Hz is above the Nyquist frequency of 500 Hz. Its samples are identical to those of a tone of 400 Hz, since 1,000 - 600 = 400. The program shows it for four tones. The tones of 100 and 400 Hz appear in the right place, and 600 Hz appears at 400 Hz and 900 Hz at 100 Hz.',
          'In a plant, such a false line can make you look for a fault at a frequency where nothing turns. The only cure is a filter before the converter, or a higher sampling rate. Never try to repair aliasing in software afterwards.',
        ], { lang: 'python', code: `
import numpy as np
fs = 1000
t = np.arange(0, 1, 1 / fs)
for f in (100, 400, 600, 900):
    spectrum = np.abs(np.fft.rfft(np.sin(2 * np.pi * f * t))) * 2 / len(t)
    k = spectrum.argmax()
    print(f"{f} Hz tone appears at {k} Hz, size {spectrum[k]:.2f}")
` }],
        ['The FFT in Octave', [
          'The fast Fourier transform splits a block of N samples into N frequencies. The width of a bin is the sampling rate divided by N. With 2,000 samples at 2,000 Hz, each bin is 1 Hz wide, and bin k + 1 holds the frequency k in Octave. To get amplitudes, multiply the magnitude by 2 / N.',
          'The example is the current of a motor drive: 10 A at 50 Hz, a fifth harmonic of 2 A at 250 Hz and a little noise. The fixed seed makes the output repeatable. The lines of 50 and 250 Hz show the amplitudes, and the line at 100 Hz shows only noise. The last line compares the RMS value of the time signal with the value of the formula.',
        ], { lang: 'octave', code: `
randn("state", 1);
fs = 2000;
t = (0:fs-1) / fs;
x = 10 * sin(2*pi*50*t) + 2 * sin(2*pi*250*t + 0.5) + 0.3 * randn(1, fs);
a = abs(fft(x)) * 2 / fs;
for f = [50 250 100]
  printf("%3d Hz: %.2f A\\n", f, a(f + 1));
end
printf("rms %.2f A, formula %.2f A\\n", sqrt(mean(x .^ 2)), sqrt((100 + 4) / 2));
` }],
        ['Leakage and windows', [
          'The FFT assumes that the block repeats forever. If the block holds a whole number of cycles, the line is sharp. Take 50.5 Hz and a block of exactly one second. The cycles do not fit, the ends do not meet, and the energy spreads over the neighbouring bins. The program uses a half-bin offset, the worst case.',
          'The plain block shows 0.64 instead of 1.00, because the energy is split between two bins. A Hann window tapers the ends and gives 0.85 and smaller side lines. No window is perfect. If you need accurate amplitudes, measure a whole number of cycles of the grid, or use a window made for amplitude accuracy.',
        ], { lang: 'python', code: `
import numpy as np
fs, n = 1000, 1000
t = np.arange(n) / fs
x = np.sin(2 * np.pi * 50.5 * t)
for name, w in (("none", np.ones(n)), ("hann", np.hanning(n))):
    spec = np.abs(np.fft.rfft(x * w)) * 2 / w.sum()
    print(f"{name:5} window: peak {spec.max():.2f} at bin {spec.argmax()}")
` }],
        ['Filtering and its price', [
          'A digital filter removes frequencies from stored data. The Butterworth type has a flat pass band. The program takes a wave of 5 Hz with a disturbance of 120 Hz and applies a filter of order 4 with a cutoff of 20 Hz. The RMS value falls from 0.79 to 0.71, which is the RMS of the 5 Hz wave alone.',
          'The function filtfilt runs the filter forward and backward, so it adds no delay. It needs the whole record and cannot work in real time. A real-time filter delays the signal, and a control loop that uses it becomes slower. A sharper filter has more delay. So you choose the filter by the noise that you must remove and the delay that the system tolerates.',
        ], { lang: 'python', code: `
import numpy as np
from scipy import signal
fs = 1000
t = np.arange(0, 2, 1 / fs)
x = np.sin(2 * np.pi * 5 * t) + 0.5 * np.sin(2 * np.pi * 120 * t)
b, a = signal.butter(4, 20, fs=fs)
y = signal.filtfilt(b, a, x)
rms = lambda v: np.sqrt(np.mean(v ** 2))
print(f"rms before {rms(x):.3f}, after {rms(y):.3f}, expected {1 / np.sqrt(2):.3f}")
` }],
      ],
      example: 'A maintenance team records the current of a pump motor each week. A new line at a few hertz beside the 50 Hz line, growing from week to week, points to a problem with the rotor, long before the pump stops.',
      resources: {
        'think-dsp': 'Read the part on spectrums and on aliasing, and run its programs with your own sounds.',
        'scipy-docs': 'Look for scipy.signal.butter and scipy.fft in the reference, and read what the function parameters mean.',
      },
      exercises: [
        ['A sensor delivers a signal with content up to 800 Hz. Give the lowest usable sampling rate and a practical one, and explain the difference.', 'The limit is more than 1,600 Hz. A practical rate is 2,500 Hz or more, because no filter before the converter cuts off sharply.'],
        ['Change fs to 2,000 in the first program and use a tone of 1,100 Hz. Predict the place of the line first.', 'The line appears at 900 Hz, since 2,000 - 1,100 = 900.'],
        ['Change the Octave program to a 60 Hz fundamental and a 180 Hz third harmonic of 3 A, and compute the share of the third harmonic.', 'The lines are at 60 and 180 Hz, and the share is 3 / 10 = 30% for amplitudes of 10 A and 3 A.', 'Change the frequencies in the sine terms and in the loop.'],
        ['In the leakage program use 50.0 Hz. What peak do you see, and why?', 'The peak is 1.00 in bin 50, because exactly 50 cycles fit in the block.'],
      ],
      tools: ['python', 'octave'],
      skills: ['Sampling', 'Spectrum analysis', 'Digital filtering', 'Octave'],
      quiz: [
        { q: 'A signal is sampled at 4,000 Hz. What is the highest frequency that can be shown correctly?', n: 2000, tol: 1, unit: 'Hz', calc: '4000 / 2', why: 'The Nyquist frequency is half of the sampling rate. A tone at 2,500 Hz would fold to 1,500 Hz.' },
        { q: 'A signal is sampled at 2,000 Hz, and a tone of 1,300 Hz is present without a filter. Where does its line appear?', n: 700, tol: 1, unit: 'Hz', calc: '2000 - 1300', why: 'The tone is above 1,000 Hz and folds down: 2,000 - 1,300 = 700 Hz. Nothing on the screen says that it is false.' },
        { q: 'An FFT uses 4,096 samples at a sampling rate of 8,192 Hz. How wide is one bin?', n: 2, tol: 0.01, unit: 'Hz', calc: '8192 / 4096', why: 'The bin width is the sampling rate divided by the number of samples, so 2 Hz.' },
        { q: 'The spectrum of a sine of exact amplitude 1 shows a peak of 0.64 and a second peak next to it. What is the most likely reason?', a: ['The frequency lies between two bins, and the block does not hold whole cycles', 'The converter has an offset of 0.36, which lowers every line in the spectrum', 'The signal contains noise at the same frequency, which cancels part of the line'], why: 'The energy of a line between two bins is split between them, and each shows less than the true amplitude. A window or a block of whole cycles reduces this.' },
        { q: 'A control engineer wants to filter the measured speed and uses filtfilt for the real controller. What goes wrong?', a: ['The function needs the whole record, so it cannot run in real time', 'The filter amplifies the noise by a factor of 2 at the edge of its pass band', 'The function works only for signals below 20 Hz, the cutoff of the filter'], why: 'filtfilt looks at samples that are in the future of each point. A running controller has only the past, so it needs a causal filter with delay.' },
      ],
      projects: [],
      completion: ['You predict where an aliased tone will appear', 'You read amplitudes of the first harmonics from a spectrum and explain the leakage', 'You scored at least 70% in the assessment'],
      bridge: 'Signals show what a system does, and a controller uses them to make the system do what you want, which is the subject of the next level.',
      replaces: ['ee-m2'],
    },
    {
      key: 'kicad-board',
      title: 'Draw a schematic and lay out a two-layer board in KiCad',
      why: 'A circuit that works on a breadboard becomes a product only when it is on a board that someone else can build, test and repair.',
      hours: 9,
      after: ['measure-safely', 'impedance-filters'],
      objectives: ['Draw a schematic that passes the electrical rules check', 'Assign footprints and place parts so that wires are short', 'Choose a track width from the current', 'Run the design rules check and export the files for a board maker'],
      topics: ['Schematic', 'Electrical rules check', 'Footprints', 'Placement', 'Routing and ground plane', 'Design rules and Gerber files'],
      terms: {
        'Schematic': 'A drawing that shows which parts connect to which, without showing where they lie.',
        'Footprint': 'The pattern of copper pads on the board that fits the legs of a part.',
        'Net': 'A set of pins that are connected, and carry the same signal.',
        'Track': 'A strip of copper on the board that connects pads.',
        'Via': 'A plated hole that connects a track on one layer to a track on another layer.',
        'Gerber file': 'A standard file that tells the board maker where the copper, the holes and the outline are.',
      },
      lesson: [
        ['The schematic describes connections', [
          'In KiCad, the Schematic Editor draws symbols and wires. Place a symbol with the key A, draw a wire with W, and name a wire with L. Power symbols give 5 V and ground a name, and all pins with the same name are connected. Every part gets a value and a unique reference like R1 or C3.',
          'After the drawing, the electrical rules check finds open pins, outputs that touch each other and power pins that no source drives. A typical message says that a power input pin is not driven. Place a power flag at the source. Do not silence the message without understanding it. A clean check does not prove that the circuit is right. It proves only that the drawing is consistent.',
        ]],
        ['Footprints decide whether the part fits', [
          'Every symbol needs a footprint. A resistor of 1 kohm may be a through-hole part with 7.62 mm spacing or a small surface part with a size code such as 0805. The symbol is the same, the footprint is not. Choose it from the data sheet of the part you can buy, and check the drawing at a scale of 1:1.',
          'Choose simple parts for a first board: through-hole or 0805 parts that you can solder by hand. Add decoupling capacitors of 100 nF next to the supply pins of every chip. The tracks from the capacitor to the pins should be short, so the capacitor can deliver the fast current peaks.',
        ]],
        ['Placement comes before routing', [
          'In the PCB Editor, update the board from the schematic. All footprints arrive in a heap, with thin lines that show the nets. Move them into a sensible order: connectors at the edge, the parts of one function together, and the thin lines as short as possible. A good placement makes routing easy, and a bad one cannot be saved by routing.',
          'Keep a distance between the sensitive signal part and any switching part. Put the connector for the supply near the regulator. Draw the board outline on the edge layer. Allow a margin of a few millimetres between the parts and the edge, and place mounting holes if the board must be screwed down.',
        ]],
        ['Track width follows the current', [
          'A track is a resistor and heats like one. A common estimate comes from the IPC-2221 standard: A = (I / (k x dT to the power of 0.44)) to the power of 1/0.725, with k = 0.048 for outer layers, A in square mil and dT the allowed rise in kelvin. With copper of 35 µm, which is 1.378 mil, the width is A divided by 1.378.',
          'The program prints the width for four currents with a rise of 10 K. At 1 A, the result is 0.30 mm. A thin track is no problem for signals, but a supply track must be wider. Makers also have a smallest width, often 0.15 mm or 0.2 mm for cheap services, so read their page before you set the rules. The result is an estimate. Use wider tracks when there is room.',
        ], { lang: 'python', code: `
k, rise, thick = 0.048, 10, 1.378     # outer layer, kelvin, mil of 35 um copper
for amps in (0.5, 1, 2, 3):
    area = (amps / (k * rise ** 0.44)) ** (1 / 0.725)      # square mil
    print(f"{amps} A: track about {area / thick * 0.0254:.2f} mm wide")
` }],
        ['Ground plane, rules check and files', [
          'On a two-layer board, route most tracks on the top layer and keep the bottom layer for a ground plane. Fill the zone with the key B, and the ground connects through short vias. A plane gives every part a short way to ground and reduces noise. Use vias at several places so that current has more than one path.',
          'Then run the design rules check. It tests the clearance between copper parts, the track width, the hole size and the unconnected nets. Fix every message. Finally, export the Gerber and drill files and look at them in the Gerber viewer. A board maker reads these files. The project of this level asks you to prepare them, and ordering is optional.',
        ]],
      ],
      example: 'A student sends a first board to a maker. The plated holes are too small for the legs of the connector, because the footprint was taken from a similar part. She learns to check every footprint against the data sheet.',
      resources: {
        'kicad-docs': 'Follow the getting-started guide from the first schematic to the Gerber files, and repeat it with your own small circuit.',
        'ocw-circuits-labs': 'Look at how the laboratory instructions describe the layout of a small circuit and what they ask you to record.',
      },
      exercises: [
        ['Draw the schematic of a 5 V supply with a filter of 4.7 kohm and 10 µF and a test point. Run the electrical rules check and fix all messages.', 'The check reports zero errors. If it says that a power pin is not driven, add a power flag.', 'Use the symbols from the KiCad library.'],
        ['Find the data sheet of a 0805 resistor and a through-hole resistor. Compare the footprint sizes and the distance between the pads.', 'An 0805 part has pads about 2 mm apart. A through-hole part at 7.62 mm spacing is much larger.'],
        ['Calculate the track width for 1.5 A with a rise of 20 K, and then with a rise of 10 K. Use the program of the lesson.', 'The result is about 0.35 mm for 20 K and 0.53 mm for 10 K. A larger rise allows a narrower track, but the board gets hotter.', 'Change both amps and rise in the program.'],
        ['Lay out a board of 40 x 30 mm with the circuit of exercise 1 and a three-pin connector. Run the design rules check with a clearance of 0.2 mm.', 'The check shows zero violations, all nets are connected, and the ground plane is filled.'],
      ],
      tools: ['kicad', 'python'],
      skills: ['Schematic capture', 'PCB layout', 'Design rules', 'Fabrication files'],
      quiz: [
        { q: 'A part has a footprint of the wrong size. Where does the error show up?', a: ['At assembly, when the legs do not fit the holes or pads', 'In the electrical rules check, as a red marker on the symbol of the part', 'In the Gerber viewer, as a missing layer in the list of the files'], why: 'The rules check works with the connections only. The size of the footprint is visible when you compare it with the real part or with a 1:1 print.' },
        { q: 'A supply track must carry 2 A with a rise of 10 K on 35 µm copper, outer layer. What is the width by the formula?', n: 0.78, tol: 0.02, unit: 'mm', calc: '(2 / (0.048 * 10 ** 0.44)) ** (1 / 0.725) / 1.378 * 0.0254', why: 'The area is about 42 square mil, divided by 1.378 mil, and converted at 0.0254 mm per mil gives 0.78 mm.' },
        { q: 'A decoupling capacitor is placed 3 cm away from the supply pin of a chip. What is the problem?', a: ['The long track adds inductance and slows the current for the chip', 'The capacitor loses part of its capacitance when it lies far from the chip', 'The chip needs a higher supply voltage to compensate for the distance'], why: 'A long loop has inductance. At the fast current changes of a chip, the capacitor cannot deliver current in time. Place it next to the pin.' },
        { q: 'A board has 60 mm of track of 0.3 mm width on 35 µm copper, with a resistivity of 0.0172 ohm mm²/m. What is its resistance?', n: 0.098, tol: 0.002, unit: 'ohm', calc: '0.0172 * 0.060 / (0.3 * 0.035)', why: 'The area is 0.3 mm x 0.035 mm = 0.0105 mm². R = 0.0172 x 0.06 / 0.0105 = 0.098 ohm.' },
        { q: 'The design rules check reports a clearance violation between two tracks. A friend says to ignore it because the board is only a hobby project. What do you do?', a: ['Fix it or change the rule on purpose, with a reason', 'Ignore it, since the board maker will repair the problem before production', 'Delete the rules check from the project, since it is too strict for you'], why: 'The maker builds exactly what the files show, and two tracks that are too close may touch. If a rule is too strict for your maker, change it knowingly.' },
      ],
      projects: ['kicad-sensor-board'],
      completion: ['You complete a schematic with zero errors in the rules check', 'You export a complete set of fabrication files from a board with zero violations', 'You scored at least 70% in the assessment'],
      bridge: 'You can now design the hardware of a sensor, and the next level gives it a brain: control systems, the power grid and converters.',
      replaces: ['ee-m3'],
    },
  ],
  projects: [
    {
      key: 'pump-motor-supply-study', title: 'Size the supply of a borewell pump motor on paper', hours: 16,
      problem: 'A farm wants to install a three-phase pump motor of 7.5 kW, 4 poles, with 60 m between the panel and the motor. You calculate the current, the starting method, the breaker, the cable and the transformer reserve, and you check the earth-fault protection against given data.',
      useCase: 'Consulting engineers and contractors make such a calculation sheet for every new motor, and the inspector reads it with the single-line diagram.',
      skills: ['Motor calculation', 'Cable sizing', 'Protection check', 'Calculation sheet'], tools: ['python', 'jupyterlab'], otherTools: ['A spreadsheet program'],
      materials: 'Only a computer. The data are given and invented: motor 7.5 kW shaft power, efficiency 88%, power factor 0.82, 1,450 rpm, 400 V, 50 Hz. Supply transformer 100 kVA with uk = 4% and r = 1.4%. Ambient 40 °C, derating 0.87. Example table: 2.5 mm² 24 A, 4 mm² 32 A, 6 mm² 41 A, 10 mm² 57 A, 16 mm² 76 A. Copper 0.0206 ohm mm²/m. Loop impedance at the motor: 0.9 ohm for phase to earth.',
      requires: ['transformers', 'motors-generators', 'protection-earthing', 'cable-sizing'],
      steps: [
        ['Motor data', 'Calculate the input power, the rated current and the shaft torque. Expect 15.0 A and about 49 N m.'],
        ['Starting method', 'Calculate the starting current for direct start with a factor of 6 and for star-delta start. Compare both with the rating of the transformer.'],
        ['Transformer check', 'Find the rated current of the transformer and the voltage drop at full load for the motor alone at its power factor. Calculate the dip at the direct start with the same method, and give a verdict.'],
        ['Breaker and relay', 'Choose a motor protection setting near the rated current, and a short-circuit device. Explain why type C is chosen for the short-circuit part.'],
        ['Cable size', 'Apply the derating, then check the drop for the 60 m at the rated current and at the direct start, where the power factor is about 0.4. Use a limit of 3% while running and 5% at the start. Choose the smallest size that meets all conditions, and state which one decided.'],
        ['Fault check', 'Calculate the earth-fault current from the loop impedance and compare it with the trip current of the breaker. Check the let-through energy of the cable for an assumed fault of 3 kA that the breaker clears in 10 ms.'],
        ['Single-line diagram', 'Draw the diagram from the transformer to the motor with all devices and their ratings, in KiCad or on paper.'],
        ['Write the sheet and the limits', 'Collect all results in a two-page sheet, and list in a box what a licensed engineer must check on site.'],
      ],
      deliverables: ['The calculation program or sheet', 'The single-line diagram', 'A two-page calculation sheet with all results and units', 'A list of open questions for the licensed engineer'],
      expected: 'A rated current of 15.0 A and a torque of 49.4 N m. A direct start of about 90 A and a star-delta start of about 30 A. A transformer rated current of 144 A, with a drop of about 0.3% while running and 2.5% at a direct start. A cable of 4 mm². The size of 2.5 mm² passes the current and the running drop, but it fails at the start and under the fault energy of 90,000 A²s. The earth-fault current of 256 A is above the 160 A that a C16 breaker needs.',
      rubric: [
        ['Motor and starting', 20, 'Rated current, torque and both starting currents are right within 2%'],
        ['Transformer and dip', 15, 'The rated current and the voltage drop are calculated with correct formulas'],
        ['Cable', 25, 'Derating, drop and fault energy are checked, and the deciding condition is named'],
        ['Protection', 20, 'The earth-fault current is compared with the breaker, with a verdict'],
        ['Documentation', 20, 'Diagram, units, assumptions and a clear list of what needs a licensed engineer'],
      ],
      mistakes: ['Taking the shaft power as the input power. The current is then about 12% too small', 'Forgetting the derating, or applying it to the breaker instead of the cable', 'Calling the study a design. It is a first calculation, and a licensed engineer must review and sign the real one'],
      extensions: ['Add a power factor correction for the motor and calculate the capacitor', 'Repeat the study for a distance of 200 m and find which condition decides'],
      documentation: 'Write every given value with its source and every assumption in a table at the start of the sheet.',
      portfolio: 'Show the one-page summary with the diagram, the cable result with its deciding condition, and the list for the engineer.',
      interview: 'Explain which of the three cable conditions decided the size, and what you would ask the site before you built anything.',
      safety: 'This is a paper study. A real motor installation works at lethal voltage and must be designed, installed and tested by licensed professionals.',
    },
    {
      key: 'kicad-sensor-board', title: 'Design a two-layer sensor board in KiCad', hours: 20,
      problem: 'You design a small board with an input of 5 V, a 3.3 V regulator, a temperature sensor with an NTC resistor in a divider, the low-pass filter of the earlier project, and a header for the output. You draw the schematic, lay out the board and prepare all files for a board maker.',
      useCase: 'Hardware companies and start-ups design such boards for every sensor product, and the design review checks exactly the points of this project.',
      skills: ['Schematic capture', 'PCB layout', 'Design rules', 'Documentation'], tools: ['kicad', 'python'], otherTools: ['A PDF viewer'],
      materials: 'A computer with KiCad 8. All parts come from the standard KiCad libraries: one low-drop 3.3 V regulator, an NTC of 10 kohm with a fixed resistor of 10 kohm, the filter parts, two capacitors of 100 nF and 10 µF for the regulator, one 4-pin header. Board size 50 x 40 mm, two layers. Supply only 5 V. Ordering the board is optional, and the maker needs no more than your files.',
      requires: ['kicad-board', 'impedance-filters', 'measure-safely'],
      steps: [
        ['Requirements and calculation', 'Write the requirements: input 5 V, output 3.3 V for a sensor with 50 mA, a filter cutoff near 3.4 Hz. Calculate the regulator dissipation and the divider output at 25 °C.'],
        ['Schematic', 'Draw the schematic with reference names and values. Add test points for 3.3 V and the sensor voltage.'],
        ['Rules check', 'Run the electrical rules check and fix everything. Explain every message that you fixed by a power flag or a label.'],
        ['Footprints', 'Assign footprints to all parts. Compare the dimensions of two of them with a data sheet.'],
        ['Placement', 'Place all parts inside the outline. Put the connector at the edge and the capacitors next to the pins of the regulator.'],
        ['Routing', 'Route the tracks. Use 0.5 mm for supply and 0.25 mm for signals, check the width for 100 mA with the formula, and fill the ground plane on the bottom layer.'],
        ['Design rules check', 'Run the design rules check with a clearance of 0.2 mm. Fix all violations and report zero.'],
        ['Files and review', 'Export the Gerber and drill files, check them in the viewer, produce the bill of materials and the PDF of the schematic, and review the board against a checklist.'],
      ],
      deliverables: ['The KiCad project folder', 'The PDF of the schematic and screenshots of the board in 2D and 3D', 'The Gerber and drill files in one archive', 'The bill of materials and a one-page review'],
      expected: 'A schematic with zero errors and a board with zero violations. The regulator dissipates (5 - 3.3) x 0.05 = 0.085 W. The divider gives 1.65 V at 25 °C if the NTC is 10 kohm there. A filter cutoff near 3.4 Hz needs about 4.7 kohm with 10 µF. A ground plane on the bottom layer is filled and connected.',
      rubric: [
        ['Calculations', 15, 'Dissipation, divider and filter are calculated with units before the drawing'],
        ['Schematic', 25, 'Zero rule errors, clear names, values and test points'],
        ['Layout', 25, 'Sensible placement, short supply paths and a filled ground plane'],
        ['Rules and files', 20, 'Zero violations, and the Gerber files open correctly in a viewer'],
        ['Review and documentation', 15, 'A checklist that covers footprints, polarity, widths and connectors'],
      ],
      mistakes: ['Using a footprint from a similar part. Compare each one with the data sheet', 'Wrong polarity of capacitors or headers. Mark pin 1 on the silkscreen and check it in the 3D view', 'Routing before placement. Move the parts first, and the routing becomes easy'],
      extensions: ['Add a second sensor input and a jumper to select the filter cutoff', 'Write a Python script that reads the KiCad bill of materials and prints the cost for ten boards using prices that you enter'],
      documentation: 'Keep a short log of each decision, for example why a track has a width, and commit the project folder with a clear name.',
      portfolio: 'Show the schematic PDF, the 3D picture, the zero-error reports of both checks and the review page.',
      interview: 'Explain how you chose the track widths and the placement, and which mistake in a first board you would now check for.',
      safety: 'Use only 5 V from a USB supply or a battery pack. Soldering irons are hot and solder fumes should not be inhaled, so work in a ventilated place.',
    },
  ],
};
