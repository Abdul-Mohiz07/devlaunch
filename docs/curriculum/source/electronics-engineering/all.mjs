import { m, proj, lvl, nr } from '../_h.mjs';
export default {
  index: {
    introduction: ['Electronics engineers design circuits that sense, compute and control: from a single LED to the boards inside phones and machines. The work joins theory, calculation, simulation and measurement, and a design is not finished until it has been built and tested.', 'You start with voltage, current and safe use of a multimeter, then build up through diodes, transistors, filters, amplifiers, power supplies, digital logic, converters and sensors, microcontroller bring-up, schematics and boards in KiCad, signal integrity, thermal design, an introduction to hardware description languages and manufacturing. Calculations are run in Python so that you can check every number. Safety comes first: this path uses only low voltages from batteries or a limited bench supply, and never mains power.'],
    whoFor: 'Learners who want to become electronics or PCB engineers, students of engineering, and makers who want to design reliable boards.',
    prerequisites: 'School algebra. Basic physics helps. Programming is introduced with small samples.',
    start: 'Begin with "Voltage, current and resistance". If you already build circuits, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory, KiCad and a circuit simulator. A breadboard, a multimeter and a few components cost little. Never work on mains power or on devices that plug into the wall without qualified supervision.',
    careers: [
      { title: 'Electronics engineer', stage: 'entry', does: 'Designs and tests circuits and boards and writes the documents that go with them. Reachable after the Advanced level.', skills: ['Circuit analysis', 'Schematic design', 'Testing'], tools: ['kicad', 'ltspice'], interview: ['How do you choose a resistor for an LED?', 'How do you debug a board that does not start?'] },
      { title: 'PCB layout engineer', stage: 'entry', does: 'Turns schematics into manufacturable boards with good signal and power design. Reachable after the Advanced level.', skills: ['KiCad', 'Signal integrity', 'Manufacturing rules'], tools: ['kicad'], interview: ['How do you place a decoupling capacitor?'] },
      { title: 'Hardware test engineer', stage: 'middle', does: 'Builds test setups and finds faults with instruments. Reachable after the Expert level.', skills: ['Oscilloscope', 'Measurement', 'Automation'], tools: ['python'], interview: ['How would you test a power supply?'] },
    ],
    career: { overview: 'Electronics skills are needed in consumer devices, industry, vehicles, medical equipment and communications. Employers value people who calculate before they build, measure honestly and document designs. A professional licence or registration is separate from a job and depends on the country. So check the council of your country. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Build and document three small boards from schematic to tested prototype', 'Start as a technician or test engineer and move toward design', 'Contribute to open hardware projects with schematics and tests', 'Study engineering at a university and use this path for practice'], portfolio: ['A schematic, board and test report for a small sensor board', 'A power supply design with calculations and measurements', 'A simulation with a comparison to a measured result'], certifications: [['ncees-fe', 'Shows graduate-level engineering fundamentals for licensing in the USA; the exam costs 225 US dollars according to the page.'], ['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can apply Ohm law and power calculations with units', 'I can choose resistors and check power ratings', 'I can explain a transistor switch and size its base resistor', 'I can compute a filter cutoff and an amplifier gain', 'I can read a data sheet and find the limits that matter', 'I can draw a schematic and a board in KiCad', 'I can estimate heat and temperature rise', 'I can debug with a multimeter and an oscilloscope'],
    specializations: ['Embedded hardware', 'Power electronics', 'RF and communications', 'FPGA and digital design'],
  },
  levels: [
    lvl('You can use voltage, current and resistance safely and measure them.', [
      m('v-i-r-basics', 'Voltage, current and resistance', 'Every circuit calculation starts from these three quantities and the law that links them.', ['Define voltage, current and resistance with units', 'Apply Ohm law and power', 'Choose a safe working voltage'], { 'Voltage': 'The push that moves charge, measured in volts.', 'Current': 'The flow of charge, measured in amperes.', 'Resistance': 'Opposition to current, measured in ohms.' },
        'Voltage is like pressure, current like the flow and resistance like a narrow pipe. Ohm law says that voltage equals current times resistance, and power is voltage times current, measured in watts. A 9 volt battery across a 450 ohm resistor drives 20 milliamperes and dissipates 0.18 watts. Work with batteries and limited supplies below 12 volts, because mains voltage can kill.', 'The sample computes current, power and checks the power rating of a resistor.',
        `
V, R = 9.0, 450.0
I = V / R; P = V * I
rating = 0.25
print(f"I = {I * 1000:.1f} mA, P = {P:.3f} W, rating {rating} W ->", "ok" if P <= rating * 0.5 else "too hot: use a larger resistor or a higher power rating")
`, ['Compute current and power for three resistor values on a 5 volt supply and pick the safe ones for a quarter-watt resistor.', 'You keep power at half the rating or less.'],
        [['A 9 V supply drives a 450 ohm resistor. How many mA flow?', 20, 0, '9 / 450 * 1000', 'Voltage over resistance.'], ['What is the power in watts at 9 V and 20 mA (3 decimals)?', 0.18, 0.001, '9 * 0.020', 'Voltage times current.'], ['Which supply is safe for beginners?', 'A battery below 12 V', 'The wall socket', 'A neon sign', 'Low voltage limits the risk.']],
        { tools: ['python', 'ltspice'], skills: ['Ohm law', 'Power calculation'], example: 'A student puts a resistor of 10 ohms across a 12 volt supply and it smokes, because the power was 14.4 watts, far above its rating.', resources: { 'aac-textbook': 'Read the first chapters on basic quantities', 'openstax-college-physics': 'Review electric current and resistance' }, replaces: ['electronics-engineering-m1'] }),
      m('components-multimeter', 'Components, breadboards and the multimeter', 'You must be able to recognise parts, build on a breadboard and measure without breaking anything.', ['Recognise common components', 'Measure voltage, current and resistance', 'Use the right meter setting'], { 'Breadboard': 'A board for building circuits without soldering.', 'Multimeter': 'An instrument that measures voltage, current and resistance.', 'Polarity': 'The correct orientation of a component.' },
        'A breadboard connects holes in rows, and power rails run along the sides. Measure voltage in parallel with the part, resistance with the power off and current in series, which means opening the circuit. Setting the meter to current and then measuring a voltage source can blow its fuse or damage it. So set the range first and start with the highest one.', 'The sample checks a measurement plan against rules.',
        `
plan = [("voltage across LED", "parallel", "V"), ("resistance of resistor", "parallel with power off", "ohm"), ("current through LED", "series", "A"), ("voltage across battery", "series", "A")]
valid = {"V": "parallel", "ohm": "parallel with power off", "A": "series"}
for what, how, unit in plan: print(what, "->", "ok" if valid[unit] == how else "WRONG: this can damage the meter or circuit")
`, ['Build an LED circuit on a breadboard at 5 V and measure the three quantities, writing the meter setting for each.', 'No measurement is taken with the wrong setting.'],
        [['A circuit has 3 rails and 2 of them are wired wrongly. How many are right?', 1, 0, '3 - 2', 'Three minus two.'], ['How do you measure current?', 'In series with the circuit', 'In parallel', 'With power off', 'The current must flow through the meter.'], ['What should you do with a meter on current range before measuring a battery?', 'Change the setting first', 'Connect anyway', 'Measure twice', 'The wrong range can blow the fuse.']],
        { tools: ['arduino-ide', 'python'], skills: ['Breadboarding', 'Measurement'], example: 'A student measures a battery voltage with the meter on the current range and blows its fuse.', resources: { 'arduino-docs': 'See the guides on building simple circuits', 'aac-textbook': 'Read about measuring instruments' } }),
      m('resistor-codes-networks', 'Resistor codes, series and parallel', 'Resistors are combined to get the values you need, and the colour code tells you what you hold.', ['Read a resistor colour code', 'Compute series and parallel resistance', 'Build a voltage divider'], { 'Tolerance': 'How far the real value may differ from the marked value.', 'Series': 'Connected one after the other.', 'Voltage divider': 'Two resistors that give a fraction of a voltage.' },
        'The first two bands give digits, the third a multiplier and the fourth the tolerance. So red, red, brown, gold is 220 ohms with 5 percent. In series resistances add, and in parallel the reciprocal of the total is the sum of the reciprocals. A voltage divider gives an output equal to the input times the lower resistor over the sum, but a load changes it. So keep the load much larger than the lower resistor.', 'The sample decodes a colour code and computes a divider with and without load.',
        `
colours = {"black": 0, "brown": 1, "red": 2, "orange": 3, "yellow": 4, "green": 5, "blue": 6, "violet": 7, "grey": 8, "white": 9}
def value(b1, b2, mult): return (colours[b1] * 10 + colours[b2]) * 10 ** colours[mult]
print(value("red", "red", "brown"), value("brown", "black", "orange"))
par = lambda *r: 1 / sum(1 / x for x in r)
Vin, R1, R2 = 5.0, 10_000, 4_700
print("divider:", round(Vin * R2 / (R1 + R2), 3), "V | with 4.7k load:", round(Vin * par(R2, 4700) / (R1 + par(R2, 4700)), 3), "V")
`, ['Design a divider that gives 3.3 V from 5 V and check the effect of a 10 kilohm load.', 'You report the output with and without load.'],
        [['Red, red, brown bands give how many ohms?', 220, 0, '22 * 10', 'Digits 2 and 2, multiplier ten.'], ['Two 1 kilohm resistors in parallel give how many ohms?', 500, 0, '1 / (1 / 1000 + 1 / 1000)', 'Half of one resistor.'], ['What does a load do to a divider?', 'Lowers its output', 'Raises it', 'Nothing', 'The load is in parallel with the lower resistor.']],
        { tools: ['python', 'ltspice'], skills: ['Resistor networks', 'Voltage dividers'], example: 'A divider that gives 3.3 volts to a sensor reads 2.4 volts once the sensor is connected, because the sensor draws current.', resources: { 'aac-textbook': 'Read about series and parallel circuits', 'ocw-circuits': 'See the first lectures on resistive circuits' } }),
    ]),
    lvl('You can use diodes, transistors and filters in basic circuits.', [
      m('diodes-leds', 'Diodes and LEDs', 'Diodes pass current in one direction, and LEDs need a series resistor. That is the first design calculation of many engineers.', ['Explain forward voltage', 'Size an LED resistor', 'Use a diode for protection'], { 'Forward voltage': 'The voltage that a diode drops when it conducts.', 'Reverse polarity': 'A supply connected the wrong way round.', 'Flyback diode': 'A diode that absorbs the voltage spike of a coil.' },
        'A diode conducts above its forward voltage, about 0.7 volts for silicon and 2 volts for a red LED, and blocks the other direction. An LED has no resistance of its own to limit current. So the resistor is the supply minus the forward voltage, divided by the wanted current. A diode across a relay coil gives the spike a path, and a diode in the supply line protects against reversed polarity at the cost of a voltage drop.', 'The sample sizes the LED resistor and rounds it to a standard value.',
        `
Vs, Vf, I = 5.0, 2.0, 0.010
R = (Vs - Vf) / I
e24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]
vals = sorted(v * 10 ** p for v in e24 for p in range(0, 5))
std = min((v for v in vals if v >= R), default=None)
print("exact:", R, "ohm | next standard:", std, "ohm | current then:", round((Vs - Vf) / std * 1000, 2), "mA | resistor power:", round((Vs - Vf) ** 2 / std, 3), "W")
`, ['Choose the resistor for a blue LED at 3.1 V forward voltage on a 5 V supply at 10 mA.', 'You pick a standard value and check the current.'],
        [['A 5 V supply, a 2 V LED and 10 mA need how many ohms?', 300, 0, '(5 - 2) / 0.010', 'Voltage across the resistor over current.'], ['Why add a diode across a relay coil?', 'It absorbs the voltage spike', 'It makes the coil stronger', 'It saves power', 'The coil makes a spike when current stops.'], ['Why does an LED need a resistor?', 'To limit current', 'To change colour', 'To cool it', 'Without it the current is too high.']],
        { tools: ['python', 'ltspice'], skills: ['Diodes', 'LED design'], example: 'An LED connected directly to a 5 V pin burns out in a second, and a 330 ohm resistor makes it last for years.', resources: { skywater: 'See an open chip process kit.', 'ocw-circuits': 'Read about nonlinear elements', 'aac-textbook': 'See the section on diodes' } }),
      m('transistor-switch', 'The transistor as a switch', 'A small signal can control a large load when a transistor is used as a switch, and the base resistor decides if it is saturated.', ['Describe a bipolar transistor as a switch', 'Compute the base resistor', 'Choose between a transistor and a MOSFET'], { 'Transistor': 'A part where a small current or voltage controls a larger current.', 'Saturation': 'The fully on state of a switch transistor.', 'Gain (beta)': 'The ratio of collector current to base current.' },
        'To switch a 100 mA load, you need base current of about a tenth of the load current to be sure of saturation. That is 10 mA, and then the base resistor is the control voltage minus 0.7 volts, divided by that current. A logic-level MOSFET is controlled by voltage and needs almost no gate current. So it suits larger loads. Always add a flyback diode when the load is a coil.', 'The sample computes the base resistor and the power that the transistor dissipates.',
        `
Vcc, Iload, Vctrl, Vbe, Vce_sat = 12.0, 0.100, 3.3, 0.7, 0.2
Ib = Iload / 10
Rb = (Vctrl - Vbe) / Ib
print("Ib:", Ib * 1000, "mA | Rb:", round(Rb), "ohm | transistor power:", round(Vce_sat * Iload * 1000, 1), "mW | load power:", round((Vcc - Vce_sat) * Iload, 2), "W")
`, ['Design a switch for a 12 V buzzer that draws 80 mA from a 3.3 V logic pin.', 'You compute the base resistor and check the pin current.'],
        [['A load needs 100 mA and you use a base current of one tenth. How many mA is the base current?', 10, 0, '100 / 10', 'One tenth of the load.'], ['What is the base resistor in ohms for 3.3 V control, 0.7 V drop and 10 mA?', 260, 0, '(3.3 - 0.7) / 0.010', 'Voltage across it over current.'], ['Why prefer a MOSFET for large loads?', 'It needs almost no control current', 'It is bigger', 'It is louder', 'It is controlled by voltage.']],
        { tools: ['python', 'ltspice'], skills: ['Transistors', 'Switching loads'], example: 'A relay is driven directly from a microcontroller pin and the pin fails, while a transistor stage with a flyback diode works for years.', resources: { 'ocw-circuits': 'See the lectures on active devices', 'aac-textbook': 'Read the transistor chapters' } }),
      m('rc-timing-filters', 'RC circuits, time constants and filters', 'A resistor and a capacitor give delays, smoothing and filters, and the numbers follow one formula.', ['Compute a time constant', 'Compute a cutoff frequency', 'Choose a filter for a task'], { 'Time constant': 'The product of R and C, the time to reach about 63 percent.', 'Cutoff frequency': 'The frequency at which the output has fallen to 70.7 percent.', 'Low-pass filter': 'A filter that passes low frequencies and blocks high ones.' },
        'A capacitor charges through a resistor with a time constant of R times C, and after five time constants it is practically full. The same pair forms a low-pass filter with cutoff frequency equal to one over two pi R C. Use it to remove fast noise from a slow sensor signal, and remember that a lower cutoff also makes the signal slower to respond.', 'The sample computes the time constant, the cutoff and simulates the charging curve.',
        `
import math
R, C = 10_000, 100e-9
tau = R * C; fc = 1 / (2 * math.pi * R * C)
print("tau:", tau * 1000, "ms | cutoff:", round(fc, 1), "Hz")
v = lambda t: 5 * (1 - math.exp(-t / tau))
print([round(v(k * tau), 2) for k in (1, 2, 3, 5)], "V after 1, 2, 3, 5 tau")
`, ['Design a low-pass filter with a 50 Hz cutoff using a 100 nF capacitor.', 'You choose a standard resistor and check the cutoff.'],
        [['10 kilohm and 100 nF give a time constant of how many ms?', 1, 0, '10000 * 100e-9 * 1000', 'R times C.'], ['What is the cutoff in Hz for 10 kilohm and 100 nF (round)?', 159, 1, '1 / (2 * 3.14159 * 10000 * 100e-9)', 'One over two pi RC.'], ['What does a low-pass filter do?', 'Blocks high frequencies', 'Blocks low frequencies', 'Amplifies', 'Slow signals pass.']],
        { tools: ['python', 'ltspice'], skills: ['RC circuits', 'Filters'], example: 'A noisy temperature sensor is smoothed with a 1 Hz low-pass filter and the reading becomes stable, at the cost of a delay of a second.', resources: { 'ocw-circuits': 'Study first-order circuits', 'ocw-signals': 'See the idea of frequency response' } }),
    ], [proj('sensor-front-end', 'A sensor front end with a divider, a filter and a switch', 'Design, simulate and breadboard a small circuit that reads a light sensor through a divider and a low-pass filter and switches a load with a transistor, with all values calculated.', 'It combines the first calculations into a working circuit.', ['Circuit design', 'Calculation', 'Measurement'], ['kicad', 'python'],
      ['Write the requirements: Supply, signal range, cutoff and load current.', 'Calculate the values: Divider, filter and base resistor with power checks.', 'Simulate the circuit: Compare the calculated and the simulated values.', 'Build on a breadboard: Use low voltage and measure each node.', 'Compare and explain: A table of calculated, simulated and measured values.', 'Write the notes: What differed and the likely reasons.'], ['The calculations', 'The simulation', 'The measurement table'], 'All three value sets are shown and differences are explained with tolerances.',
      [['Calculations are correct', 25, 'Units and ratings.'], ['Simulation matches theory', 20, 'Within tolerance.'], ['Measurements are honest', 30, 'Table of three columns.'], ['Notes explain differences', 25, 'Tolerance and load.']], ['Ignoring tolerance', 'Using more than 12 V'], ['Add a second filter stage'], 'Publish the notes and schematic.', 'Explain why measured values differ.', 'KiCad, a simulator, a breadboard and a multimeter.')]),
    lvl('You can use op-amps, power supplies and digital logic in designs.', [
      m('op-amps', 'Operational amplifiers', 'Op-amps with feedback give precise gain, and their rules of thumb make many designs simple.', ['State the ideal op-amp rules', 'Compute inverting and non-inverting gain', 'Check supply and output limits'], { 'Feedback': 'Feeding part of the output back to the input.', 'Gain': 'The ratio of output to input.', 'Rail': 'The supply voltage that limits the output.' },
        'With negative feedback an ideal op-amp keeps both inputs at the same voltage and draws no input current. A non-inverting amplifier has a gain of one plus Rf over Rg, and an inverting one has a gain of minus Rf over Rin. The output cannot go beyond the supply rails and a real device stops a little short of them. So choose a gain that keeps the output inside the limits.', 'The sample computes gain and checks clipping for a sensor signal.',
        `
Rf, Rg, Vcc = 47_000, 10_000, 5.0
gain = 1 + Rf / Rg
for vin in (0.1, 0.5, 1.0):
    vout = gain * vin
    print(vin, "V in ->", round(min(vout, Vcc - 0.1), 2), "V out", "(CLIPPED)" if vout > Vcc - 0.1 else "")
print("gain:", gain)
`, ['Design an amplifier that turns 0 to 100 millivolts into 0 to 2.5 volts for a converter.', 'You compute the gain and choose the resistors.'],
        [['A non-inverting gain with 47 kilohm and 10 kilohm is what?', 5.7, 0.01, '1 + 47 / 10', 'One plus the ratio.'], ['Which input current does an ideal op-amp draw?', 'None', 'Large', 'Alternating', 'Inputs have very high resistance.'], ['What limits the output?', 'The supply rails', 'The input colour', 'The resistor colour', 'The output cannot exceed the supply.']],
        { tools: ['python', 'ltspice'], skills: ['Op-amp circuits', 'Gain design'], example: 'A strain sensor gives 2 millivolts and an amplifier with a gain of 1,000 brings it to a range that a converter can read.', resources: { 'ocw-circuits': 'Study the lectures on operational amplifiers', 'aac-textbook': 'See the amplifier chapters' } }),
      m('power-supplies', 'Power supplies: linear and switching', 'Almost every board needs a regulated supply, and the choice between linear and switching decides heat and noise.', ['Compute the heat of a linear regulator', 'Explain a buck converter', 'Choose the type by efficiency and noise'], { 'Linear regulator': 'A regulator that burns the excess voltage as heat.', 'Switching regulator': 'A regulator that chops the input and filters it, with high efficiency.', 'Efficiency': 'The ratio of output power to input power.' },
        'A linear regulator dropping 12 volts to 5 volts at 500 milliamperes dissipates seven volts times half an ampere. That is 3.5 watts and needs a heat sink. A buck converter chops the input and uses an inductor and a capacitor to smooth the output, with efficiency of 85 to 95 percent, but it adds switching noise. For noise-sensitive circuits, use a switcher followed by a small linear regulator.', 'The sample compares heat and battery life of both types.',
        `
Vin, Vout, Iout = 12.0, 5.0, 0.5
lin_loss = (Vin - Vout) * Iout
eff = 0.90
sw_in = Vout * Iout / eff; sw_loss = sw_in - Vout * Iout
print("linear loss:", lin_loss, "W | switcher loss:", round(sw_loss, 2), "W")
battery_wh = 12 * 2.0
print("hours on a 12 V 2 Ah battery: linear", round(battery_wh / (Vin * Iout), 1), "| switcher", round(battery_wh / sw_in, 1))
`, ['Choose a supply for a 3.3 V sensor board that draws 80 mA from a 9 V battery and justify it with the heat and runtime.', 'You compare both types.'],
        [['A linear regulator drops 12 V to 5 V at 0.5 A. How many watts become heat?', 3.5, 0.01, '(12 - 5) * 0.5', 'Voltage drop times current.'], ['A switcher is 90 percent efficient and delivers 2.5 W. How many watts does it take in (2 decimals)?', 2.78, 0.01, '2.5 / 0.9', 'Output over efficiency.'], ['Why add a linear stage after a switcher?', 'To remove switching noise', 'To make heat', 'To raise voltage', 'It cleans the output for sensitive circuits.']],
        { tools: ['python', 'ltspice'], skills: ['Power supply design', 'Efficiency'], example: 'A battery device with a linear regulator lasts one day, and a switching regulator makes it last three days.', resources: { 'ocw-circuits-labs': 'See lab ideas on power circuits', 'ocw-heat-transfer': 'Read about heat flow for regulators' } }),
      m('digital-logic', 'Digital logic and timing', 'All digital systems are built from gates and memory, and timing decides if they work.', ['Use gates and truth tables', 'Explain a flip-flop and a clock', 'Check setup and hold time'], { 'Gate': 'A circuit that combines logic signals.', 'Flip-flop': 'A one-bit memory that changes on a clock edge.', 'Setup time': 'How long data must be stable before the clock edge.' },
        'AND, OR and NOT gates combine bits, and any logic function can be built from NAND gates. A flip-flop stores one bit and changes only on a clock edge. So a register is a row of flip-flops. The clock period must exceed the delay of the slowest path plus the setup time, which gives the highest clock frequency. NAND to Tetris and hardware exercises let you practise building these blocks.', 'The sample builds an adder from gates and computes a maximum frequency.',
        `
NAND = lambda a, b: 1 - (a & b)
NOT = lambda a: NAND(a, a); AND = lambda a, b: NOT(NAND(a, b)); OR = lambda a, b: NAND(NOT(a), NOT(b)); XOR = lambda a, b: AND(OR(a, b), NAND(a, b))
def full_add(a, b, c):
    s = XOR(XOR(a, b), c); cout = OR(AND(a, b), AND(c, XOR(a, b))); return s, cout
print([full_add(a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1)])
delay_ns, setup_ns = 6.5, 1.5
print("max clock:", round(1000 / (delay_ns + setup_ns), 1), "MHz")
`, ['Write the truth table of a half adder and build it from NAND gates in the sample.', 'It adds all four input pairs correctly.'],
        [['A path delay of 6.5 ns and a setup time of 1.5 ns give a clock period of how many ns?', 8, 0, '6.5 + 1.5', 'Add delay and setup.'], ['What is the maximum clock in MHz for a period of 8 ns?', 125, 0, '1000 / 8', 'One over the period.'], ['Which gate can build all others?', 'NAND', 'OR', 'Buffer', 'NAND is universal.']],
        { tools: ['python'], skills: ['Digital logic', 'Timing'], example: 'A design fails at high temperature because the slowest path becomes longer than the clock period.', resources: { nand2tetris: 'Build the chips of a computer from gates', hdlbits: 'Practise small logic problems', 'ocw-computation-structures': 'See the digital design lectures' } }),
    ], [proj('regulated-sensor-board', 'A regulated analog sensor board with a power budget', 'Design the schematic of a board with a regulator, an amplifier and an analog-to-digital reading of a sensor, with a power budget, thermal calculation and a simulation.', 'It is the core of many entry-level hardware jobs.', ['Analog design', 'Power', 'Documentation'], ['kicad', 'ltspice'],
      ['Write the specification: Supply, sensor range, accuracy and power limit.', 'Choose the regulator: Compute heat and efficiency for two options.', 'Design the amplifier: Gain, resistor values and clipping check.', 'Simulate: Show the output for the minimum, typical and maximum input.', 'Write the power budget: Current of each part and the total at worst case.', 'Review the design: List three risks and the checks you would make on hardware.'], ['The schematic', 'The calculation sheet', 'The review note'], 'Another engineer can check each calculation and the worst-case budget fits the supply.',
      [['Calculations are complete', 30, 'Units and worst case.'], ['Simulation supports design', 25, 'Three input cases.'], ['Power budget is honest', 25, 'Worst case.'], ['Review is useful', 20, 'Risks named.']], ['Using typical values only', 'No check of heat'], ['Add reverse polarity protection'], 'Publish the schematic and notes.', 'Explain which part limits your accuracy.', 'KiCad and a simulator.')]),
    lvl('You can convert signals, bring up microcontrollers, simulate and measure circuits.', [
      m('adc-dac-sensors', 'Converters and sensors', 'The real world is analog, and conversion to numbers has resolution, noise and error that you can calculate.', ['Compute the resolution of an ADC', 'Scale a sensor reading', 'Estimate quantisation and noise'], { 'ADC': 'A converter from voltage to a number.', 'Resolution': 'The smallest voltage step that the converter can tell apart.', 'Quantisation error': 'The error from rounding to the nearest step.' },
        'An ADC with n bits divides its reference voltage into two to the power n steps. So a 10-bit converter with 3.3 volts has steps of about 3.2 millivolts. A sensor that changes 10 millivolts per degree gives a temperature resolution of a third of a degree at best, and noise adds more. Averaging several readings reduces random noise by the square root of the number of readings.', 'The sample computes resolution and the gain from averaging.',
        `
import math, random
bits, vref = 10, 3.3
lsb = vref / 2 ** bits
print("step:", round(lsb * 1000, 2), "mV | degrees per step at 10 mV/C:", round(lsb / 0.010, 3))
random.seed(2)
noisy = lambda: 1.650 + random.gauss(0, 0.004)
single = [noisy() for _ in range(2000)]; avg16 = [sum(noisy() for _ in range(16)) / 16 for _ in range(2000)]
sd = lambda x: (sum((v - sum(x) / len(x)) ** 2 for v in x) / len(x)) ** 0.5
print("noise sd single (mV):", round(sd(single) * 1000, 2), "avg of 16:", round(sd(avg16) * 1000, 2), "| expected ratio:", math.sqrt(16))
`, ['Choose the ADC bits for a sensor that must resolve 0.1 degree over 100 degrees.', 'You compute the steps needed.'],
        [['A 12-bit converter has how many steps?', 4096, 0, '2 ** 12', 'Two to the twelfth.'], ['A 10-bit ADC with 3.3 V has a step of how many mV (2 decimals)?', 3.22, 0.01, '3.3 / 1024 * 1000', 'Reference over steps.'], ['Averaging 16 readings reduces random noise by what factor?', 4, 0, '16 ** 0.5', 'The square root of the number.']],
        { tools: ['python', 'arduino-ide'], skills: ['Converters', 'Sensor scaling'], example: 'A 10-bit converter cannot show changes of 0.05 degrees, and a 16-bit one or averaging does.', resources: { 'arduino-docs': 'See analog input reference', 'ocw-signals': 'Read about sampling' } }),
      m('mcu-bringup', 'Microcontroller bring-up', 'A new board must be brought to life step by step, and each step has a check.', ['Plan a bring-up sequence', 'Check power, clock and reset', 'Blink an LED and read a sensor'], { 'Bring-up': 'The first steps to make a new board work.', 'Reset': 'A signal that starts the processor from a known state.', 'Debug interface': 'A connection that lets you load and inspect code.' },
        'First check power rails without the chip fitted if possible, then the current on first power-up, which should be well below a short circuit level. Next verify the clock and reset, connect the debug interface and run a blink program. Add one peripheral at a time and measure each step. So that a fault is traced to the last change. Keep a log of what you measured and the date.', 'The sample checks a bring-up log against the planned sequence.',
        `
plan = ["rails unloaded", "current at power-up", "reset line", "clock", "debug connection", "blink", "adc read", "serial output"]
done = ["rails unloaded", "current at power-up", "reset line", "debug connection"]
print("next step:", next(s for s in plan if s not in done), "| skipped:", [s for s in plan[:plan.index(done[-1])] if s not in done])
`, ['Write the bring-up checklist for a board of your own with an expected value for each check.', 'The first step needs no chip.'],
        [['A plan has 8 steps and 4 are done. How many remain?', 4, 0, '8 - 4', 'Eight minus four.'], ['What do you check first on a new board?', 'The power rails', 'The code', 'The colour', 'A short circuit can destroy parts.'], ['Why add one peripheral at a time?', 'A fault can be traced to the last change', 'It is shorter', 'It saves power', 'You know the cause.']],
        { tools: ['arduino-ide', 'python'], skills: ['Bring-up', 'Debugging'], example: 'A board does not start, and the missing step in the log shows that the clock was never measured.', resources: { 'arduino-docs': 'See the reference for boards', 'ocw-circuits-labs': 'See lab practices' }, replaces: ['electronics-engineering-m4'] }),
      m('spice-simulation', 'Circuit simulation with SPICE ideas', 'Simulation checks a design before you build, and understanding what it does helps you trust it.', ['Explain nodal analysis', 'Solve a resistor network by matrices', 'Compare simulation and measurement'], { 'Node': 'A point where parts connect.', 'Nodal analysis': 'Solving for node voltages with equations from Kirchhoff current law.', 'Transient analysis': 'A simulation of behaviour over time.' },
        'A simulator writes one equation per node so that currents sum to zero and solves them as a matrix. You can do this in Python for a small network and compare it with a hand calculation. For time behaviour, it steps through small time intervals. A simulation is only as good as its models and parameters. So always compare with a measurement and note the tolerances of the real parts.', 'The sample solves a three-node network with a matrix.',
        `
import numpy as np
# nodes 1,2,3; source 10 V through R1 to node1, R2 node1-node2, R3 node2-gnd, R4 node1-gnd
G = lambda r: 1 / r
R1, R2, R3, R4 = 100, 220, 330, 470
A = np.array([[G(R1) + G(R2) + G(R4), -G(R2)], [-G(R2), G(R2) + G(R3)]])
b = np.array([10 * G(R1), 0])
v1, v2 = np.linalg.solve(A, b)
print("node 1:", round(v1, 3), "V | node 2:", round(v2, 3), "V | current from source:", round((10 - v1) / R1 * 1000, 2), "mA")
`, ['Solve a small network by hand, by the matrix method and in a simulator and compare the three.', 'All three agree within rounding.'],
        [['With 1.82 V and 1.06 V at two nodes, what is the difference in V (2 decimals)?', 0.76, 0.01, '1.82 - 1.06', 'Subtract.'], ['What does nodal analysis use?', 'Currents sum to zero at each node', 'Colours', 'The size of parts', 'Kirchhoff current law.'], ['Why compare with a measurement?', 'Models and parts have errors', 'Simulations are always right', 'Boards are slow', 'Tolerances and models differ.']],
        { tools: ['ltspice', 'python'], skills: ['Simulation', 'Nodal analysis'], example: 'A simulated filter peaks at 1 kHz, while the board peaks at 1.2 kHz, because the capacitors are 20 percent off their marked value.', resources: { 'qucs-s': 'Try an open circuit simulator', 'ocw-circuits': 'See the analysis lectures' }, replaces: ['electronics-engineering-m2'] }),
    ]),
    lvl('You can turn a schematic into a board and control noise, heat and test quality.', [
      m('kicad-schematic-to-board', 'KiCad: from schematic to board', 'A good board starts with a clear schematic and follows rules for placement and routing.', ['Draw a schematic with checks', 'Assign footprints', 'Place and route a simple two-layer board'], { 'Schematic': 'A diagram of the electrical connections.', 'Footprint': 'The copper pattern of a component on the board.', 'Design rule check': 'An automatic check of spacing and connections.' },
        'Draw the schematic with clear names and run the electrical rules check. Assign a footprint to each part, update the board from the schematic and place connectors and the parts that need short connections first, with decoupling capacitors next to the power pins of each chip. Route power wider than signals, run the design rule check and read the result before you send files for manufacture.', 'The sample estimates trace width for a current and the resistance of a trace.',
        `
def width_mm(I, rise_c=10, oz=1.0, outer=True):      # IPC-2221 style estimate
    k = 0.048 if outer else 0.024
    area_mil2 = (I / (k * rise_c ** 0.44)) ** (1 / 0.725)
    return area_mil2 / (1.378 * oz) * 0.0254
for i in (0.5, 1.0, 2.0): print(i, "A ->", round(width_mm(i), 2), "mm (outer layer, 1 oz, 10 C rise)")
rho, t = 1.72e-8, 35e-6
w, L = 0.25e-3, 0.1
print("resistance of 100 mm at 0.25 mm wide:", round(rho * L / (w * t) * 1000), "mOhm")
`, ['Draw a board for a sensor circuit with a regulator and run all rule checks.', 'You fix every error and explain each warning.'],
        [['A trace of 0.25 mm width, 35 micrometre copper and 100 mm length has about how many mOhm (round)?', 197, 3, '1.72e-8 * 0.1 / (0.25e-3 * 35e-6) * 1000', 'Resistivity times length over area.'], ['Where does a decoupling capacitor go?', 'Next to the power pin of the chip', 'At the other end of the board', 'Anywhere', 'It supplies fast current locally.'], ['What should you read before ordering?', 'The design rule check result', 'The paint colour', 'The logo', 'Violations can make the board unusable.']],
        { tools: ['kicad'], skills: ['KiCad', 'PCB layout'], example: 'A board works on the bench but fails when the capacitor is placed far from the chip, because the trace is long and inductive.', resources: { 'kicad-docs': 'Follow the getting started guide', 'ocw-circuits-labs': 'See lab practices for boards' }, replaces: ['electronics-engineering-m3'] }),
      m('signal-integrity-emc', 'Noise, signal integrity and EMC', 'Fast edges and long traces make circuits misbehave, and good layout habits prevent most problems.', ['Explain ground return and loops', 'Estimate the critical trace length', 'Name basic EMC measures'], { 'Signal integrity': 'The quality of a signal as it travels.', 'Ground plane': 'A large copper area that gives a low-impedance return.', 'EMC': 'Electromagnetic compatibility, not disturbing others and not being disturbed.' },
        'Current must return to its source. So a continuous ground plane under signals keeps loops small. When the rise time of an edge is short compared with the travel time on a trace, the trace behaves as a transmission line and may need termination. A rule of thumb treats a trace as long when it exceeds about one sixth of the length of the edge in the board. That is about 25 millimetres for a one nanosecond edge on a common board. Keep noisy switching loops small and away from sensitive inputs.', 'The sample estimates the critical trace length from the rise time.',
        `
c = 3e8; er_eff = 3.2
v = c / er_eff ** 0.5
for tr_ns in (5, 1, 0.3):
    edge_len = v * tr_ns * 1e-9
    print(f"rise {tr_ns} ns: edge length {edge_len * 1000:.0f} mm, critical trace length about {edge_len / 6 * 1000:.0f} mm")
`, ['Mark on a board layout the three loops with the largest area and propose a change for each.', 'You say how the change reduces noise.'],
        [['The velocity on a board is 1.68e8 m/s and a rise time is 1 ns. What is the edge length in mm (round)?', 168, 1, '1.68e8 * 1e-9 * 1000', 'Velocity times time.'], ['Why use a ground plane?', 'It keeps return loops small', 'It looks tidy', 'It makes heat', 'Return current follows below the signal.'], ['What makes a trace behave as a transmission line?', 'A short rise time relative to its length', 'A long name', 'A bright colour', 'Fast edges need controlled impedance.']],
        { tools: ['kicad', 'python'], skills: ['Signal integrity', 'EMC basics'], example: 'A product fails an emissions test because a clock trace runs along the board edge, and moving it inward and adding a ground guard fixes the margin.', resources: { 'ocw-circuits': 'Review the lectures on transmission', 'ocw-signals': 'See spectrum and bandwidth ideas' } }),
      m('thermal-reliability', 'Heat and reliability', 'Heat is the main cause of failure. So temperature rise is calculated before the design is frozen.', ['Compute junction temperature', 'Choose a heat sink or a layout change', 'Apply derating'], { 'Thermal resistance': 'The temperature rise per watt of power.', 'Junction temperature': 'The temperature of the silicon of a part.', 'Derating': 'Using a part below its maximum ratings for a longer life.' },
        'The junction temperature is the ambient temperature plus the power times the thermal resistance from junction to ambient. A regulator that dissipates 1 watt with 60 degrees per watt rises 60 degrees above the air. So at 40 degrees ambient it reaches 100 degrees. Reliability falls quickly with temperature. So derate: keep parts at half of their power or voltage rating, and leave margin at the hottest case.', 'The sample calculates junction temperature and the effect of a heat sink.',
        `
Ta, P = 40.0, 1.0
for name, theta in (("bare", 60), ("copper area", 40), ("heat sink", 15)): print(name, "->", Ta + P * theta, "C")
tj_max = 125
print("max power without sink at 40 C:", round((tj_max - Ta) / 60, 2), "W | with derating to 100 C:", round((100 - Ta) / 60, 2), "W")
`, ['Compute the junction temperature for a regulator in your own design at the hottest ambient.', 'You say whether you need a change.'],
        [['40 C ambient, 1 W and 60 C per watt give what junction temperature?', 100, 0, '40 + 1 * 60', 'Ambient plus power times thermal resistance.'], ['What is derating?', 'Using a part below its maximum ratings', 'Using it at maximum', 'Painting it', 'Margin extends life.'], ['Which case do you design for?', 'The hottest ambient', 'The coldest', 'The average', 'Failures occur at the extreme.']],
        { tools: ['python'], skills: ['Thermal design', 'Derating'], example: 'A board runs for a week in the lab and fails in a hot enclosure within days, because the regulator reached 130 degrees.', resources: { 'ocw-heat-transfer': 'Study heat conduction and convection', 'ocw-circuits': 'Review power calculations' } }),
      m('soldering-oscilloscope', 'Soldering safety, testing and the oscilloscope', 'Building and debugging need safe habits and the right instrument.', ['Follow safe soldering practice', 'Set up an oscilloscope', 'Measure rise time, frequency and noise'], { 'Probe': 'A cable and tip that connects the scope to the circuit.', 'Trigger': 'A setting that makes the display stable.', 'Bandwidth': 'The highest frequency that an instrument measures well.' },
        'Solder in a ventilated place with the iron in its stand, and wash your hands after handling leaded solder. On an oscilloscope, use the ground spring on the probe tip for fast edges, set the trigger and the time base until the wave is stable and read the period to compute the frequency. As a rule, the bandwidth of the scope should be at least five times the highest frequency you want to see.', 'The sample estimates the bandwidth needed for a signal edge.',
        `
tr_ns = 2.0
bw_signal = 0.35 / (tr_ns * 1e-9)
print("signal bandwidth:", round(bw_signal / 1e6), "MHz | scope bandwidth wanted (x3):", round(3 * bw_signal / 1e6), "MHz")
period_div, divs = 0.5e-3, 4
print("a wave of", divs, "divisions at", period_div * 1000, "ms/div has f =", 1 / (divs * period_div), "Hz")
`, ['Measure the frequency and the rise time of a square wave from a microcontroller with a scope or a simulation.', 'You compare with the program setting.'],
        [['A period of 2 ms is how many Hz?', 500, 0, '1 / 0.002', 'One over the period.'], ['A rise time of 2 ns needs about how many MHz of signal bandwidth (round)?', 175, 1, '0.35 / 2e-9 / 1e6', 'Bandwidth is 0.35 over the rise time.'], ['Why use the ground spring on a probe?', 'It keeps the ground lead short', 'It looks neat', 'It heats the tip', 'Long leads add ringing.']],
        { tools: ['python'], skills: ['Oscilloscope use', 'Safe soldering'], example: 'A clean-looking signal on a scope with a long ground lead shows ringing that is not on the board, and the spring ground removes it.', resources: { 'ocw-circuits-labs': 'See labs with instruments', 'ocw-technical-communication': 'Practise writing test reports' } }),
    ], [proj('first-pcb-prototype', 'A first board from schematic to test report', 'Design, lay out and document a small board with a regulator, a microcontroller and a sensor, produce manufacturing files, and write the test plan and a bring-up log from a prototype or a simulation.', 'It shows the complete hardware cycle that employers expect.', ['PCB design', 'Bring-up', 'Documentation'], ['kicad', 'python'],
      ['Define the requirements: Function, supply, size and test points.', 'Draw the schematic: Run rule checks and calculate key values.', 'Lay out the board: Placement, routing, planes and decoupling.', 'Review the design: Check heat, noise and rules with a second reader.', 'Write the bring-up plan: Steps and expected values for each.', 'Run the plan: Use a prototype or a simulation and record the results.'], ['The schematic and board files', 'The review notes', 'The bring-up log'], 'The log matches the plan and every difference has an explanation.',
      [['Design is correct and checked', 30, 'Rules pass.'], ['Layout follows good practice', 25, 'Decoupling and planes.'], ['Plan and log are honest', 25, 'Expected and measured.'], ['Documentation is clear', 20, 'Another engineer can follow.']], ['Skipping the rule check', 'No test points'], ['Add a second revision'], 'Publish the design files.', 'Explain the first three steps of your bring-up.', 'KiCad and test instruments or a simulator.')]),
    lvl('You can describe digital hardware, design for manufacture and read the wider field.', [
      m('verilog-fpga-intro', 'Introduction to hardware description and FPGAs', 'Hardware description languages describe circuits, and FPGAs let you test them on real hardware.', ['Explain a hardware description language', 'Read a small Verilog module', 'Simulate with a testbench'], { 'HDL': 'A language that describes hardware.', 'FPGA': 'A chip whose wiring can be reprogrammed.', 'Testbench': 'A program that checks a design in simulation.' },
        'Verilog describes what happens at each clock edge and what is combinational, and a tool turns it into gates. An FPGA holds many small lookup tables and registers that can be wired in different ways. So you can test a design without making a chip. Always write a testbench that checks results against expected values, because a design that was never simulated rarely works. The code is shown and not run here, because it needs a simulator.', 'The module is a counter with enable and reset.',
        nr('verilog', `
module counter #(parameter W = 4) (
    input  wire clk, rst, en,
    output reg  [W-1:0] q
);
    always @(posedge clk) begin
        if (rst)      q <= 0;
        else if (en)  q <= q + 1;
    end
endmodule
`), ['Describe in words how the counter behaves for the sequence reset, enable on for five clocks, enable off for two clocks.', 'You write the expected values of q.'],
        [['A 4-bit counter has how many states?', 16, 0, '2 ** 4', 'Two to the fourth.'], ['After reset and five enabled clock edges, what is q?', 5, 0, '5', 'It counts up by one per edge.'], ['Why write a testbench?', 'To check against expected results', 'To make it larger', 'To hide errors', 'Simulation finds faults early.']],
        { tools: ['python'], skills: ['HDL', 'Simulation'], example: 'A counter stops at the wrong value in a testbench, and a missing reset case is found before the design is put on hardware.', resources: { hdlbits: 'Practise Verilog exercises', projf: 'Follow FPGA tutorials', cocotb: 'See testbenches in Python' } }),
      m('design-for-manufacture', 'Data sheets and design for manufacture', 'A design that cannot be built or sourced is not finished. So rules and documents matter.', ['Read a data sheet for the limits that matter', 'Apply design for manufacture rules', 'Plan the bill of materials and testing'], { 'Absolute maximum rating': 'The limit beyond which a part may be damaged.', 'BOM': 'Bill of materials, the list of parts.', 'Design for manufacture': 'Designing so that a board is easy and cheap to build.' },
        'In a data sheet, read the absolute maximum ratings, the recommended operating conditions and the typical circuit, and check that your design stays inside with margin. Follow the rules of the board maker for track width, spacing and hole sizes, choose parts that are in stock from more than one source and add test points for the signals that you will need. Keep the BOM with exact part numbers.', 'The sample checks a design against the ratings of a part.',
        `
part = {"vmax": 6.0, "vop_min": 3.0, "vop_max": 5.5, "tmax": 125}
design = {"supply": 5.0, "supply_ripple": 0.3, "tj": 105}
v = design["supply"] + design["supply_ripple"]
print("peak supply", v, "V:", "inside operating range" if part["vop_min"] <= v <= part["vop_max"] else "OUTSIDE", "| margin to abs max:", round(part["vmax"] - v, 2), "V | thermal margin:", part["tmax"] - design["tj"], "C")
`, ['Read the data sheet of a regulator and write the five numbers that limit your design.', 'You compute your margin for each.'],
        [['The absolute maximum is 6 V and your peak is 5.3 V. What is the margin in V?', 0.7, 0.01, '6 - 5.3', 'Subtract.'], ['Why use more than one source for a part?', 'Supply can fail', 'It is cheaper to read', 'It looks good', 'Shortages happen.'], ['What do test points help with?', 'Measurement during debugging', 'Looks', 'Weight', 'You need access to key signals.']],
        { tools: ['kicad'], skills: ['Data sheets', 'Manufacturing rules'], example: 'A board is redesigned after a part goes out of stock, and a second source with the same footprint would have avoided it.', resources: { 'kicad-docs': 'See the manufacturing output guides', 'ocw-technical-communication': 'Practise clear technical documents' } }),
      m('rf-overview-career', 'RF overview and the wider field', 'Radio and signal processing are large fields, and a first view of them shows where to go next.', ['Explain frequency, wavelength and bandwidth', 'Describe a simple radio chain', 'Plan further study and licensing'], { 'Wavelength': 'The distance of one cycle of a wave.', 'Antenna': 'A part that couples a circuit to radio waves.', 'Software-defined radio': 'A radio in which processing is done in software.' },
        'The wavelength equals the speed of light divided by the frequency. So a 2.4 GHz signal has a wavelength of about 12.5 centimetres, and a quarter-wave antenna is about three centimetres. A radio chain has an antenna, an amplifier, a mixer, filters and a converter. Radio use is regulated. So check the rules of your country before transmitting, and use receive-only experiments with software-defined radios to learn.', 'The sample computes wavelengths and antenna lengths.',
        `
c = 299_792_458
for name, f in (("FM radio", 100e6), ("Wi-Fi", 2.4e9), ("5 GHz Wi-Fi", 5.8e9)):
    lam = c / f
    print(f"{name}: wavelength {lam * 100:.1f} cm, quarter-wave {lam / 4 * 100:.1f} cm")
`, ['Choose a field you want to continue in and write a six-month study plan with one project.', 'The plan names a way to prove the skill.'],
        [['A 2.4 GHz wave has a wavelength of about how many cm (1 decimal)?', 12.5, 0.1, '299792458 / 2.4e9 * 100', 'Speed of light over frequency.'], ['What is a quarter-wave length for 12.5 cm?', 3.1, 0.05, '12.5 / 4', 'Divide by four.'], ['What should you check before transmitting?', 'The radio rules of your country', 'The weather', 'The colour', 'Spectrum use is regulated.']],
        { tools: ['python'], skills: ['RF basics', 'Career planning'], example: 'A student starts with receive-only experiments on a software radio, learns the spectrum and then builds a small antenna project.', resources: { pysdr: 'Read the guide to radio and signal processing', gnuradio: 'See the flowgraph tool', 'nptel-courses': 'Find further courses' } }),
    ], [proj('electronics-capstone', 'A complete small product design with calculations and a reviewable file set', 'Design a battery-powered sensor product: requirements, power budget, schematic, board, thermal and signal checks, manufacturing files and a test plan, and have it reviewed by a second reader.', 'It is the capstone that shows the cycle from idea to reviewed design.', ['Systems design', 'Review', 'Documentation'], ['kicad', 'python'],
      ['Write the requirements: Function, battery life, size and environment.', 'Plan the power: Budget for active and sleep modes and the battery life.', 'Design and lay out: Schematic and board with rule checks.', 'Check the physics: Thermal, noise and tolerance calculations.', 'Prepare manufacture: Files, BOM with second sources and test points.', 'Review and respond: A second reader checks and you record the changes.'], ['The design files', 'The calculation set', 'The review record'], 'A second reader finds fewer than three serious problems and each is answered.',
      [['Requirements are measurable', 20, 'Numbers.'], ['Calculations support the design', 30, 'Worst case.'], ['Manufacture is prepared', 25, 'Files and BOM.'], ['Review is answered', 25, 'Changes recorded.']], ['Typical values only', 'No second reader'], ['Add a firmware test plan'], 'Publish the design files without private data.', 'Explain the weakest assumption in your design.', 'KiCad, Python and a reviewer.')]),
  ],
};
