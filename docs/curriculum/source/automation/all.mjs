import { m, proj, lvl, nr, bash } from '../_h.mjs';
export default {
  index: {
    introduction: ['Automation makes machines and processes run with little human effort. A good automation engineer starts by asking what should be automated, then builds logic, control, networks and monitoring that stay safe when something fails.', 'You begin with the case for automation and the sensors and actuators of a plant. Then come relay and PLC logic, timers, sequences, structured text, operator screens, PID tuning, motors and pneumatics. Later levels cover Modbus and OPC UA, SCADA and historians, functional safety, commissioning, plant cybersecurity, robot cells, vision, OEE and the migration of old systems. Logic is simulated in Python so you can practise with no hardware.'],
    whoFor: 'Learners who want to work in factories, utilities and building systems, students of electrical, mechanical or computer engineering, and technicians who want to move into design.',
    prerequisites: 'School mathematics and basic electricity. Python is taught from the start.',
    start: 'Begin with "What to automate and why". If you already know PLCs, take the placement check and start at networks.',
    equipment: 'A computer is enough for all lessons. A small PLC or a software PLC such as OpenPLC and a few switches and lamps help. Real machines are dangerous: only trained and authorised people may work on live equipment.',
    careers: [
      { title: 'Automation engineer', stage: 'entry', does: 'Designs, programs and commissions automated machines and lines. Reachable after the Advanced level.', skills: ['PLC logic', 'Industrial networks', 'Python', 'Commissioning'], tools: ['python', 'git'], interview: ['How do you structure a sequence so it recovers after a fault?', 'How would you find a fault on a Modbus link?'] },
      { title: 'Controls engineer', stage: 'middle', does: 'Designs control loops, safety functions and the electrical documentation of a plant. Reachable after the Expert level.', skills: ['PID tuning', 'Functional safety', 'Drives', 'Documentation'], tools: ['python'], interview: ['How do you tune a loop that has a long delay?', 'What do you check before a safety function goes live?'] },
      { title: 'Test systems engineer', stage: 'entry', does: 'Builds automated test rigs that measure products and record results. Reachable after the Intermediate level.', skills: ['Python', 'Serial and Modbus', 'Data logging', 'Measurement'], tools: ['python', 'git'], interview: ['How do you make a test rig repeatable?', 'How do you decide the limits of a pass or fail check?'] },
    ],
    career: { overview: 'Automation work appears in manufacturing, energy, water, food, buildings and logistics. Employers value people who can read drawings, write clear logic, test it safely and document it. A portfolio with simulated PLC logic, a monitored process and a test rig written in Python, all with tests and notes, shows real skill. Licences and certificates depend on your country. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Technician or trainee in a factory, then move into programming', 'Engineering degree with PLC and control courses', 'Software or electronics background with a PLC course added', 'Systems integrator companies that train juniors'], portfolio: ['A simulated PLC sequence with tests and a state diagram', 'A Python Modbus simulation with a dashboard', 'An OEE and payback report for a real or imagined line'], certifications: [['asq-cssgb', 'Process improvement certificate. Check the issuer for the current price and exam.'], ['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can decide whether a task is worth automating with numbers', 'I can write ladder or structured text logic for a sequence', 'I can use timers and counters correctly', 'I can tune a PID loop from a step test', 'I can build and decode a Modbus frame', 'I can describe a SCADA and historian architecture', 'I can explain a safety function and its integrity level', 'I can calculate OEE and a payback period'],
    specializations: ['Machine automation', 'Process control', 'Industrial networks and SCADA', 'Test automation'],
  },
  levels: [
    lvl('You can judge what to automate and name the parts of an automated system.', [
      m('what-to-automate', 'What to automate and why', 'Automation costs money and creates risk, so every project must start with a clear benefit in numbers.', ['Describe the benefits and limits of automation', 'Calculate the payback of a project', 'Write a process description'], { 'Payback': 'The time a saving needs to repay the cost.', 'Process description': 'A plain text description of what a machine must do.', 'Cycle time': 'The time to complete one unit of work.' },
        'Automation can raise speed, quality and safety, and it lowers repeated manual work. It does not suit tasks that change every day, or tasks where the cost is larger than the saving. A simple payback is the cost divided by the yearly saving, and it ignores interest and risk, so it is a first filter. Write a short process description before any code: inputs, outputs, steps, limits, and what must happen when something fails.', 'The sample compares two ideas by payback and cycle time.',
        `
ideas = {"labelling cell": dict(cost=60000, saving_year=24000, manual_s=12, auto_s=4), "box turner": dict(cost=15000, saving_year=2000, manual_s=6, auto_s=5)}
for name, d in ideas.items():
    print(f"{name}: payback {d['cost'] / d['saving_year']:.1f} years | cycle time {d['manual_s']} s -> {d['auto_s']} s | speed-up x{d['manual_s'] / d['auto_s']:.1f}")
`, ['Write a half-page process description for a bottle filling machine, with inputs, outputs, steps and three failure cases.', 'The cases have reactions.'],
        [['A cost of 60,000 and a saving of 24,000 a year pays back in how many years?', 2.5, 0.001, '60000 / 24000', 'Cost over yearly saving.'], ['A cycle that falls from 12 s to 4 s is how many times faster?', 3, 0.001, '12 / 4', 'Old time over new time.'], ['What should come before any code?', 'A process description', 'A purchase order', 'A colour scheme', 'The description states what the machine must do.']],
        { tools: ['python'], skills: ['Payback', 'Process description'], example: 'A company buys a robot for a task that changes weekly, and it sits idle because each change needs a week of reprogramming.', resources: { 'ocw-manufacturing': 'See how manufacturing systems are designed', 'ocw-optimization-management': 'Review cost and decision methods' } }),
      m('sensors-actuators-industry', 'Sensors, actuators and electrical basics', 'Every automated system is built from sensors that read the process and actuators that change it, all on a safe electrical supply.', ['Name common industrial sensors and actuators', 'Explain 24 volt DC control and signal types', 'Read a simple wiring description'], { 'Digital signal': 'A signal that is either on or off.', 'Analogue signal': 'A signal that varies, such as 4 to 20 milliamps.', 'Sinking and sourcing': 'Two ways to wire a switching input or output.' },
        'Inductive and photoelectric sensors give on or off signals, while pressure, level and temperature sensors usually give 4 to 20 milliamps. The current loop value of 4 mA stands for the bottom of the range, so a broken wire at 0 mA is detected as a fault. Most control circuits use 24 volts DC because it is safer than mains voltage. Valves, contactors and motors are the usual actuators, and each needs a suitable output and protection.', 'The sample scales a 4 to 20 mA signal and flags a wire break.',
        `
def scale(ma, lo=0.0, hi=10.0):
    if ma < 3.6: return None, "wire break or sensor fault"
    if ma > 21: return None, "over range"
    return round(lo + (ma - 4) / 16 * (hi - lo), 3), "ok"
for ma in (4, 12, 20, 0.2, 22): print(ma, "mA ->", scale(ma))
`, ['Scale a 4 to 20 mA level sensor for 0 to 5 metres and test the values 4, 8, 12, 20 and a broken wire.', 'The fault case gives an alarm.'],
        [['A 12 mA signal on a 4 to 20 mA, 0 to 10 bar sensor is how many bar?', 5, 0.001, '(12 - 4) / 16 * 10', 'Half way up the range.'], ['Why does the range start at 4 mA?', 'So 0 mA shows a broken wire', 'To save power only', 'Because of a law', 'A live zero lets you detect faults.'], ['Which voltage is common for control circuits?', '24 V DC', '400 V AC', '1000 V DC', 'It is low and safer.']],
        { tools: ['python'], skills: ['Signals', 'Wiring basics'], example: 'A level transmitter fails open and the tank overflows, because the system treated 0 mA as an empty tank.', resources: { 'aac-textbook': 'Review electrical basics', 'openstax-college-physics': 'Review current and voltage', 'ocw-technical-communication': 'Practise clear technical notes' }, replaces: ['automation-m1'] }),
      m('relays-ladder-plc', 'Relays, ladder logic and the PLC', 'Ladder logic grew from relay circuits, and a PLC runs it in a repeating scan.', ['Read a ladder rung', 'Explain the PLC scan cycle', 'Write a start and stop circuit with a latch'], { 'PLC': 'A programmable logic controller, an industrial computer for machines.', 'Scan cycle': 'The loop of reading inputs, running logic and writing outputs.', 'Latch': 'Logic that keeps an output on after a short start pulse.' },
        'A PLC reads all inputs, runs the program from top to bottom, writes all outputs and repeats, usually in a few milliseconds. A start and stop circuit uses a latch: the output stays on through its own contact until the normal-closed stop contact opens. The stop button is wired normally closed, so a cut wire stops the motor, which is fail-safe. The sample simulates ladder logic with scans in Python.', 'The sample simulates a motor latch over several scans.',
        `
def scan(inputs, mem):
    start, stop_nc, overload_nc = inputs["start"], inputs["stop_nc"], inputs["overload_nc"]
    mem["motor"] = (start or mem["motor"]) and stop_nc and overload_nc          # rung 1: latch
    return mem
mem = {"motor": False}
steps = [dict(start=False, stop_nc=True, overload_nc=True), dict(start=True, stop_nc=True, overload_nc=True), dict(start=False, stop_nc=True, overload_nc=True), dict(start=False, stop_nc=False, overload_nc=True), dict(start=False, stop_nc=True, overload_nc=True)]
for i, s in enumerate(steps): print("scan", i, "start", s["start"], "stop wire ok", s["stop_nc"], "-> motor", scan(s, mem)["motor"])
`, ['Extend the circuit with a second stop button, an overload input and a lamp that shows the motor state.', 'You test every input.'],
        [['With a normally closed stop and a cut wire, what does the motor do?', 'Stops', 'Keeps running', 'Speeds up', 'Fail-safe wiring removes the output.'], ['What does the PLC repeat in order?', 'Read inputs, run logic, write outputs', 'Write, read, sleep', 'Print, run, copy', 'This is the scan cycle.'], ['A scan of 5 ms means how many scans per second?', 200, 0, '1 / 0.005', 'One over the time.']],
        { tools: ['python'], skills: ['Ladder logic', 'PLC scan'], example: 'A technician wires the stop button normally open, and a broken cable stops it from working when it is needed.', resources: { 'aac-plc': 'Study PLC fundamentals', openplc: 'Try a free software PLC' }, replaces: ['automation-m2'] }),
    ]),
    lvl('You can write the logic for timers, sequences and structured text.', [
      m('timers-counters', 'Timers and counters', 'Timers and counters add time and memory to logic, and each type behaves differently.', ['Explain on-delay and off-delay timers', 'Use a counter with a preset', 'Avoid scan-time mistakes'], { 'On-delay timer': 'A timer that turns on after its input has been on for a set time.', 'Preset': 'The target value of a timer or counter.', 'Edge': 'The moment a signal changes from off to on, or on to off.' },
        'An on-delay timer turns its output on only after the input has stayed on for the preset time, which filters short noise. A counter counts edges, not levels, so the input must be edge-triggered or a long signal counts many times. Test the case of a signal that changes during a scan. Reset values and what happens at power-up need to be defined, as a counter that restarts at zero may lose parts.', 'The sample simulates an on-delay timer and an edge counter.',
        `
dt = 0.1
sig = [0] * 5 + [1] * 8 + [0] * 3 + [1] * 25 + [0] * 5
acc, out, last, count, outs = 0.0, 0, 0, 0, []
for s in sig:
    acc = acc + dt if s else 0.0
    out = 1 if acc >= 1.0 else 0                         # 1 s on-delay
    if s and not last: count += 1                        # edge counter
    last = s; outs.append(out)
print("pulses seen:", count, "| timer output was on for", sum(outs) * dt, "s (the short 0.8 s pulse was filtered)")
`, ['Add an off-delay timer to keep a fan running for 30 seconds after a heater turns off and test it with a pulse sequence.', 'You check the power-up case.'],
        [['A 1 s on-delay with a 0.8 s pulse gives how many seconds of output?', 0, 0, '0', 'The pulse is shorter than the preset.'], ['Does a counter count edges or levels?', 'Edges', 'Levels', 'Colours', 'It counts changes from off to on.'], ['A preset of 10 s on a 0.1 s scan needs how many scans?', 100, 0, '10 / 0.1', 'Time over scan time.']],
        { tools: ['python'], skills: ['Timers', 'Counters'], example: 'A packing machine counts one box 40 times, because the counter input is a level and the sensor stays on during the scan.', resources: { 'aac-plc': 'See timers and counters in PLC programs', openplc: 'Try the examples in a PLC editor' } }),
      m('sequences-state-machines', 'Sequences and state machines', 'Most machines follow a sequence of steps, and a state machine keeps the logic clear and recoverable.', ['Design a sequence with states and transitions', 'Add fault and reset handling', 'Test every transition'], { 'State': 'A step of the machine in which certain outputs are on.', 'Transition': 'The condition to move from one state to another.', 'Interlock': 'A rule that prevents an unsafe or wrong action.' },
        'Describe a machine as states such as idle, filling, mixing, emptying and fault, with a clear condition for every transition. Each state turns on only its own outputs, which avoids the tangle of many latches. Add a fault state that every state can reach, and a reset path back to idle after a person has checked the machine. Interlocks stop an action when a condition is false, such as no filling when the outlet valve is open.', 'The sample runs a tank sequence with a fault and checks the outputs.',
        `
def next_state(s, i):
    if i["estop"] or i["overfill"]: return "FAULT"
    t = {("IDLE", i["start"]): "FILL", ("FILL", i["level_hi"]): "MIX", ("MIX", i["mix_done"]): "EMPTY", ("EMPTY", i["level_lo"]): "IDLE", ("FAULT", i["reset"] and not i["estop"]): "IDLE"}
    return next((v for (st, c), v in t.items() if st == s and c), s)
outputs = {"IDLE": [], "FILL": ["inlet"], "MIX": ["mixer"], "EMPTY": ["outlet"], "FAULT": ["alarm"]}
base = dict(estop=False, overfill=False, start=False, level_hi=False, mix_done=False, level_lo=False, reset=False)
s = "IDLE"
for ev in (dict(start=True), dict(), dict(level_hi=True), dict(mix_done=True), dict(overfill=True), dict(reset=True)):
    s = next_state(s, {**base, **ev}); print(ev, "->", s, outputs[s])
`, ['Draw the state diagram of a two-door airlock with interlocks so that both doors can never open together.', 'You list the faults.'],
        [['A machine with 5 states and 7 transitions has how many transitions to test at least?', 7, 0, '7', 'Each transition needs a test.'], ['Which state can all states reach?', 'Fault', 'Mixing', 'Filling', 'Faults can happen at any step.'], ['What does an interlock do?', 'Prevents a wrong or unsafe action', 'Speeds up the sequence', 'Counts parts', 'It blocks an action when a condition is false.']],
        { tools: ['python'], skills: ['State machines', 'Interlocks'], example: 'A mixer starts while the outlet is open, because the sequence had no interlock between the two steps.', resources: { 'aac-plc': 'See sequence programming', 'think-python': 'Practise structured thinking in code' } }),
      m('structured-text', 'Structured text and good program structure', 'Structured text is a readable language for calculations and larger programs, and good structure makes machines maintainable.', ['Read and write structured text', 'Split a program into blocks with clear names', 'Compare ladder and text'], { 'Structured text': 'A Pascal-like language defined for PLCs.', 'Function block': 'A reusable program part with its own memory.', 'Tag': 'A named variable of a PLC.' },
        'Structured text uses assignments, IF and CASE statements and loops, and suits maths, arrays and state machines better than ladder. Ladder is easy for electricians to read for simple logic. Use function blocks for repeated devices such as a valve or a motor, give tags clear names with units, and keep one block for one job. The structured text below is shown and not run, but the same logic is run in Python next to it.', 'The sample shows a motor block in text with the same logic run in Python.',
        nr('text', `
FUNCTION_BLOCK Motor
VAR_INPUT start, stop_nc, overload_nc : BOOL; END_VAR
VAR_OUTPUT run : BOOL; END_VAR
    run := (start OR run) AND stop_nc AND overload_nc;
END_FUNCTION_BLOCK
`), ['Write a valve block with open command, feedback and a timeout fault if the feedback does not arrive within 3 seconds.', 'You test the timeout.'],
        [['A tag name that includes its unit is easier to read for whom?', 'A person who maintains the machine', 'The CPU', 'The sensor', 'Clear names help people later.'], ['What is a function block good for?', 'Reusing the same logic for many devices', 'Hiding errors', 'Making the CPU hotter', 'It keeps a pattern in one place.'], ['A loop with 10 steps runs at 5 ms scan: how long do 20 scans take in ms?', 100, 0, '20 * 5', 'Scans times the scan time.']],
        { tools: ['python', 'vscode'], skills: ['Structured text', 'Program structure'], example: 'A plant has the same motor logic copied 40 times with small changes, and a bug fix needs 40 edits.', resources: { openplc: 'Write and simulate structured text', 'aac-plc': 'Compare languages of PLCs' } }),
    ], [proj('plc-sequence-sim', 'A tested sequence for a simulated machine', 'Write a Python simulation of a bottling machine with a conveyor, a sensor, a filler and a capper. Build it as a state machine with interlocks, faults, a reset and tests for every transition, and record the results in a table.', 'It practises logic in a form that can be moved to a PLC.', ['State machines', 'Testing', 'Interlocks'], ['python', 'git'],
      ['Write the process description: Inputs, outputs, steps and the three main failure cases.', 'Draw the state diagram: States, transitions and the fault and reset paths.', 'Write the state machine code: One function for the transitions and one for the outputs.', 'Add interlocks and timeouts: No filling without a bottle and a stuck-step timeout.', 'Write the transition tests: One test per transition and per fault.', 'Document the results: A table of test cases with pass or fail and notes on limits.'], ['The code', 'The state diagram', 'The test table'], 'Every transition and fault is tested, the machine reaches a safe state in all failure cases and the table is complete.',
      [['Logic is clear', 25, 'States and outputs.'], ['Interlocks work', 25, 'Tested.'], ['Faults are handled', 25, 'Safe state.'], ['Documentation', 25, 'Table complete.']], ['No fault state', 'No timeout'], ['Add a counter and a batch report'], 'Publish the repository and the diagram.', 'Explain how your machine recovers after a fault.', 'Python and Git.')]),
    lvl('You can build operator screens, tune loops and size motors and actuators.', [
      m('hmi-alarms', 'Operator screens and alarms', 'A good operator screen shows what matters, and a good alarm tells the operator to act.', ['Design a simple operator screen', 'Explain alarm priorities and hysteresis', 'Avoid alarm floods'], { 'HMI': 'Human machine interface, the operator screen.', 'Hysteresis': 'A gap between the on and off values that stops chatter.', 'Alarm flood': 'So many alarms in a short time that the operator cannot respond.' },
        'An operator screen shows the state of the process, the values that matter and the actions that are allowed, with the least clutter. An alarm must need an operator action, have a priority and appear once. Hysteresis stops an alarm from switching on and off when a value hovers around the limit. A flood of dozens of alarms from one fault hides the cause, so suppress consequential alarms and review every alarm that is never acted on.', 'The sample shows the effect of hysteresis and an on-delay on an alarm.',
        `
import random
random.seed(2)
vals = [80 + random.gauss(0, 1.5) for _ in range(300)]                  # temperature hovering around 80
def alarm(vals, hi=80, hyst=0.0, delay=0):
    on, n, cnt, run = False, 0, 0, 0
    for v in vals:
        if not on and v > hi: run += 1
        else: run = 0
        if not on and run > delay: on = True; cnt += 1
        elif on and v < hi - hyst: on = False
    return cnt
print("alarms with no filter:", alarm(vals), "| hysteresis 3 degrees:", alarm(vals, hyst=3), "| hysteresis and 5-sample delay:", alarm(vals, hyst=3, delay=5))
`, ['Draw a screen for a water tank with level, pump state, alarms and one safe manual action and mark what is alarm, warning and information.', 'You keep it simple.'],
        [['An alarm that shows 6 times per minute for one fault in an hour is how many alarms?', 360, 0, '6 * 60', 'Rate times minutes.'], ['What does hysteresis prevent?', 'Chattering on and off', 'Slow response only', 'Display colours', 'It separates the on and off values.'], ['What should every alarm require?', 'An operator action', 'A sound only', 'A long name', 'Without action it is only noise.']],
        { tools: ['python'], skills: ['HMI design', 'Alarm management'], example: 'A plant has 300 alarms in ten minutes after a power dip, and the operator misses the one that matters.', resources: { 'inductive-university': 'See how SCADA screens are built', 'ocw-technical-communication': 'Practise clear display of information' } }),
      m('pid-tuning', 'PID control and tuning', 'PID loops hold temperature, flow, pressure and level, and tuning from a step test is the standard method.', ['Run a step test and read the response', 'Use a tuning rule for a first guess', 'Spot saturation and wind-up'], { 'Setpoint': 'The value that the loop should reach.', 'Process variable': 'The measured value that the loop controls.', 'Dead time': 'A delay before the process starts to respond.' },
        'In a step test you change the output by a known amount and record the response to find the gain, the time constant and the dead time. A tuning rule such as Ziegler-Nichols gives a first set of gains, which you then refine with care since it can be aggressive. Long dead time limits how fast a loop can be. When the output saturates, the integral term should stop, which is anti-windup. Never test on a live process without permission.', 'The sample simulates a first-order process with a PI loop and compares two settings.',
        `
import numpy as np
def run(kp, ti, T=60.0, dt=0.1, K=2.0, tau=10.0, sp=50.0):
    y, integ, ys = 20.0, 0.0, []
    for _ in range(int(T / dt)):
        e = sp - y; u = kp * e + kp / ti * integ; u_c = min(100.0, max(0.0, u))
        if u == u_c: integ += e * dt
        y += dt * (K * u_c / 10 - (y - 20) * 1.0) / tau * 1.0; ys.append(y)
    ys = np.array(ys); return round(float(ys.max() - sp), 2), round(float(abs(ys[-1] - sp)), 2)
for kp, ti in ((2, 5), (8, 5), (8, 20)): print("kp", kp, "ti", ti, "-> overshoot, final error:", run(kp, ti))
print("Z-N from Ku=8, Tu=2:", dict(kp=0.6 * 8, ti=2 / 2, td=2 / 8))
`, ['Run a simulated step test, estimate gain and time constant and propose PI settings with your reasoning.', 'You state the overshoot.'],
        [['The Ziegler-Nichols proportional gain 0.6 times Ku of 8 is how much?', 4.8, 0.001, '0.6 * 8', 'Multiply.'], ['What does anti-windup protect?', 'The integral term when the output saturates', 'The sensor wire', 'The program name', 'It stops the state from growing.'], ['Why is long dead time a problem?', 'The loop sees the effect late', 'It saves energy', 'It makes sensors noisy', 'Late feedback limits gain.']],
        { tools: ['python'], skills: ['PID tuning', 'Step test'], example: 'A heater loop oscillates for hours after a quick tuning, because the dead time of the pipe was ignored.', resources: { 'python-control': 'Analyse loops with a library', 'ocw-feedback-control': 'Study feedback theory', cbe30338: 'See process control notebooks' } }),
      m('motors-drives-pneumatics', 'Motors, drives and pneumatics', 'Motors and cylinders do the work, and a few formulas size them and predict their behaviour.', ['Compute motor speed and power', 'Explain what a variable speed drive does', 'Compute cylinder force'], { 'Synchronous speed': 'The rotating field speed set by frequency and pole count.', 'VSD': 'Variable speed drive, an electronic unit that changes motor frequency.', 'Bore': 'The inner diameter of a cylinder.' },
        'The speed of an AC motor field is 120 times the frequency divided by the number of poles, so a 4 pole motor on 50 hertz turns at 1500 rpm before slip. A variable speed drive changes the frequency, so it controls speed and can save energy on pumps and fans. Mechanical power is torque times angular speed. A pneumatic cylinder gives a force equal to the pressure times the piston area, minus friction and the load of the spring.', 'The sample computes speed, power and cylinder force.',
        `
import math
f, poles, torque_nm = 50, 4, 20
n_rpm = 120 * f / poles; omega = 2 * math.pi * n_rpm / 60
print("field speed:", n_rpm, "rpm | power at 20 Nm:", round(torque_nm * omega / 1000, 2), "kW")
for f2 in (25, 37.5, 50): print("at", f2, "Hz:", 120 * f2 / poles, "rpm")
bore_m, p_pa = 0.050, 6e5
print("cylinder force at 6 bar and 50 mm bore:", round(p_pa * math.pi * (bore_m / 2) ** 2), "N")
`, ['Choose a motor speed and a drive frequency to move a conveyor at 0.5 m/s with a roller of 0.1 m diameter and a gearbox of 20 to 1.', 'You show the steps.'],
        [['A 6 pole motor on 50 Hz has what field speed in rpm?', 1000, 0, '120 * 50 / 6', 'One hundred twenty times f over poles.'], ['At 25 Hz a 4 pole motor has a field speed of how many rpm?', 750, 0, '120 * 25 / 4', 'Speed follows frequency.'], ['Cylinder force grows with what?', 'Pressure and piston area', 'Cable length', 'Colour', 'Force is pressure times area.']],
        { tools: ['python'], skills: ['Motor sizing', 'Pneumatics'], example: 'A cylinder cannot lift a load at 4 bar although it works at 6 bar, because force falls in proportion to pressure.', resources: { 'ocw-machine-design': 'See machine design basics', 'aac-textbook': 'Review electric machines', 'openstax-college-physics': 'Review work, power and torque' } }),
    ]),
    lvl('You can connect devices with Modbus and OPC UA and monitor a plant with SCADA.', [
      m('modbus-serial-python', 'Modbus and serial communication with Python', 'Modbus is simple and everywhere, and Python can read and test it for rigs and gateways.', ['Build a Modbus RTU request frame', 'Check a CRC and decode a reply', 'Write a test script against a simulated device'], { 'Register': 'A 16-bit value in a device memory map.', 'CRC': 'A check value that detects errors in a frame.', 'Function code': 'A byte that says what the request does, such as 3 for reading holding registers.' },
        'A Modbus RTU request has the device address, a function code, the data and a two-byte CRC. To read three holding registers from address 107, send function 3, the start address and the count. The reply holds the byte count and the register values, and a wrong CRC means the frame must be dropped. A test script can talk to a simulated device first and check that scaling, byte order and timeouts are handled before it touches real hardware.', 'The sample builds a frame, checks its CRC and decodes a simulated reply.',
        `
import struct
def crc16(data):
    crc = 0xFFFF
    for b in data:
        crc ^= b
        for _ in range(8): crc = (crc >> 1) ^ 0xA001 if crc & 1 else crc >> 1
    return crc
req = struct.pack(">BBHH", 1, 3, 107, 3); frame = req + struct.pack("<H", crc16(req))
print("request:", frame.hex(" "), "| length:", len(frame))
reply = struct.pack(">BBB3H", 1, 3, 6, 220, 215, 1013); reply += struct.pack("<H", crc16(reply))
ok = crc16(reply[:-2]) == struct.unpack("<H", reply[-2:])[0]
regs = struct.unpack(">3H", reply[3:9]); print("reply CRC ok:", ok, "| registers:", regs, "| temperature:", regs[0] / 10, "C")
bad = bytearray(reply); bad[4] ^= 1; print("flipped bit detected:", crc16(bytes(bad[:-2])) != struct.unpack("<H", reply[-2:])[0])
`, ['Write a test that polls a simulated device ten times, checks a timeout case and a bad CRC case and logs the results to a CSV file.', 'You count failures.'],
        [['A read of 3 registers has a reply of how many bytes with the address, function, count, data and CRC?', 11, 0, '1 + 1 + 1 + 3 * 2 + 2', 'Header, data and CRC.'], ['How long is a read request frame in bytes?', 8, 0, '1 + 1 + 2 + 2 + 2', 'Six bytes and the CRC.'], ['What should be done with a frame that has a wrong CRC?', 'Drop it and retry', 'Use it anyway', 'Double it', 'The data may be wrong.']],
        { tools: ['python', 'wireshark'], skills: ['Modbus', 'Python test scripts'], example: 'A rig reads temperatures 256 times too large, because the byte order of the registers was swapped.', resources: { pymodbus: 'Use a library for Modbus', 'python-tutorial': 'Review Python files and exceptions', 'openstax-python': 'Practise the basics of Python' }, replaces: ['automation-m3'] }),
      m('opcua-scada-historians', 'OPC UA, SCADA and historians', 'SCADA gathers data from many devices, shows it and stores it, and OPC UA is the modern way to exchange it.', ['Describe a SCADA architecture', 'Explain OPC UA nodes and subscriptions', 'Plan a historian with sample rates'], { 'SCADA': 'Supervisory control and data acquisition, a system to monitor and control a plant.', 'OPC UA': 'A secure industrial data exchange standard with a node model.', 'Historian': 'A database for time series of plant data.' },
        'A SCADA system has field devices, controllers, a server that collects data, clients with screens and a historian that stores values over time. OPC UA organises data as nodes with names and types and allows secure subscriptions, so a client gets changes instead of polling. Storing every value at the highest rate costs space, so use sample rates by importance and deadbands. The code below is shown and not run, because it needs a server.', 'The sample shows an OPC UA client and computes the size of a historian.',
        nr('python', `
import asyncio
from asyncua import Client

async def main():
    async with Client("opc.tcp://localhost:4840") as client:
        node = client.get_node("ns=2;i=2")
        print("temperature:", await node.read_value())

asyncio.run(main())
`), ['Compute the storage of 2,000 tags sampled every second for a year with 16 bytes per sample, and then with a 1 percent deadband that stores only 5 percent of the samples.', 'You show both numbers.'],
        [['2,000 tags at 1 sample per second and 16 bytes give how many GB per year (decimal, 2 decimals)?', 1009.15, 0.5, '2000 * 3600 * 24 * 365 * 16 / 1e9', 'Tags times seconds times bytes.'], ['A deadband that keeps 5 percent of samples reduces storage to how many percent?', 5, 0, '5', 'Only that share is stored.'], ['What does an OPC UA subscription deliver?', 'Changes as they happen', 'Only a daily file', 'A paper report', 'It avoids constant polling.']],
        { tools: ['python'], skills: ['SCADA', 'OPC UA', 'Historians'], example: 'A historian fills its disk in a month because every tag is stored at the highest rate with no deadband.', resources: { 'opcua-asyncio': 'See a Python OPC UA client and server', 'inductive-university': 'Learn a SCADA product from its courses', 'node-red': 'Build simple flows and dashboards' }, replaces: ['automation-m4'] }),
      m('batch-process-control', 'Batch control and process recipes', 'Many plants make products in batches with recipes, and the logic must keep the product and the people safe.', ['Describe recipes, phases and units', 'Handle holds and aborts', 'Log batch data for traceability'], { 'Recipe': 'A list of steps and parameters for making a product.', 'Phase': 'A basic action of a unit, such as heat or dose.', 'Traceability': 'The ability to show which materials and settings made a product.' },
        'A batch system separates the recipe, which says what to make, from the equipment logic, which says how a unit works. Phases such as fill, heat and hold are reused in many recipes with different parameters. Every phase needs hold, restart and abort behaviour, and the data of the batch such as times, temperatures and operators must be recorded. A quality issue months later can then be traced to one batch.', 'The sample runs a recipe with a limit check and records the batch.',
        `
recipe = [("fill", dict(volume_l=500)), ("heat", dict(target_c=70, max_c=75)), ("hold", dict(minutes=30)), ("empty", dict())]
log = []
def run_phase(name, p, measured):
    if name == "heat" and measured > p["max_c"]: return "ABORT"
    log.append((name, p, measured)); return "DONE"
for name, p in recipe:
    status = run_phase(name, p, measured=72 if name == "heat" else 0); print(name, status)
print("batch records:", len(log))
print("over-limit case:", run_phase("heat", recipe[1][1], measured=80))
`, ['Write a recipe for a three-step mix and describe the abort and hold action of each phase.', 'You name the data to record.'],
        [['A hold of 30 minutes at 70 degrees is a recipe parameter or a phase?', 'A recipe parameter of a hold phase', 'A sensor', 'A motor', 'The phase is hold and the numbers are parameters.'], ['Why record batch data?', 'For traceability', 'To fill the disk', 'To slow the PLC', 'It shows which settings made a product.'], ['What must every phase have?', 'Hold and abort behaviour', 'A long name', 'A logo', 'Plants need safe stops.']],
        { tools: ['python'], skills: ['Batch control', 'Recipes'], example: 'A food plant must recall a product, and without batch data the whole production of a month is withdrawn.', resources: { 'ocw-manufacturing': 'See process and manufacturing systems', 'ocw-optimization-management': 'See planning methods' } }),
    ], [proj('monitored-process-rig', 'A Modbus-monitored process with alarms and a log', 'Build a Python program that simulates a heated tank with a Modbus-style register map, polls it, applies scaling and alarm logic with hysteresis, controls the temperature with a PI loop and writes a CSV log and a summary of alarms and control quality.', 'It combines communication, control, alarms and data logging.', ['Modbus', 'Alarms', 'Logging'], ['python', 'git'],
      ['Define the register map: Names, addresses, scaling, units and read or write access.', 'Simulate the device: A tank model with sensor noise and a heater with limits.', 'Write the polling code: Frames, CRC checks, timeouts and retries with tests.', 'Add control and alarms: A PI loop with anti-windup and alarms with hysteresis.', 'Log and analyse: A CSV file and a summary with overshoot and alarm counts.', 'Test the failures: Bad CRC, lost reply and a stuck sensor with the expected reaction.'], ['The code', 'The register map', 'The log and summary'], 'The loop holds the setpoint, alarms do not chatter and every failure case ends in a defined safe state.',
      [['Communication is correct', 25, 'CRC and timeouts.'], ['Control is tuned', 25, 'Overshoot reported.'], ['Alarms are clean', 25, 'Hysteresis.'], ['Tests and log', 25, 'Failures tested.']], ['No timeout handling', 'Chattering alarms'], ['Add an OPC UA view'], 'Publish the repository and the summary.', 'Explain how you handle a lost reply.', 'Python and Git.')]),
    lvl('You can design safe, documented and secure automation systems.', [
      m('functional-safety', 'Functional safety and emergency stop', 'Safety functions reduce risk when a machine can hurt people, and they follow strict methods and standards.', ['Describe risk assessment and safety functions', 'Calculate a simple failure probability', 'Explain the principles of an emergency stop'], { 'Safety function': 'A function that reduces a risk when a dangerous event occurs.', 'SIL': 'Safety integrity level, a measure of how reliable a safety function must be.', 'Diagnostic coverage': 'The share of dangerous faults that the system detects.' },
        'Start with a risk assessment: find the hazard, the severity, the exposure and how it can be avoided, then choose a safety function and the reliability it needs. An emergency stop must act through hard wiring or a certified safety controller and must not depend on normal program logic. A simple estimate for a single channel with a dangerous undetected failure rate and a test interval gives an average failure probability. The numbers here are illustrative, and real designs follow the standards and a qualified safety engineer.', 'The sample estimates the failure probability of a single channel.',
        `
lam_du, test_h = 1e-6, 8760                  # dangerous undetected failures per hour, yearly proof test
pfd = lam_du * test_h / 2
band = "SIL 1" if 1e-2 <= pfd < 1e-1 else "SIL 2" if 1e-3 <= pfd < 1e-2 else "SIL 3" if 1e-4 <= pfd < 1e-3 else "outside these bands"
print("PFD average:", round(pfd, 5), "->", band, "(low demand bands, illustrative)")
print("with a test every 6 months:", lam_du * 4380 / 2)
`, ['Describe the hazard, the safety function, the reaction and the test of an emergency stop on a conveyor.', 'You say who must check it.'],
        [['A rate of 1e-6 per hour and 8,760 h gives an average failure probability of how much (5 decimals)?', 0.00438, 0.00001, '1e-6 * 8760 / 2', 'Rate times interval over two.'], ['Which should the emergency stop not rely on?', 'Normal program logic alone', 'A red button', 'A hard-wired circuit', 'Safety must work if software fails.'], ['What does a shorter proof test interval do to the failure probability?', 'Lowers it', 'Raises it', 'Nothing', 'Faults are found earlier.']],
        { tools: ['python'], skills: ['Risk assessment', 'Safety functions'], example: 'A guard switch is bypassed with tape to speed up work, and a worker is hurt when the machine starts.', resources: { 'osha-library': 'Read safety training material', 'nptel-industrial-safety': 'Study industrial safety engineering', 'fe-industrial-spec': 'See the topics of the engineering exam' } }),
      m('commissioning-documentation', 'Commissioning and documentation', 'A machine is only done when it is tested, documented and handed over so that others can maintain it.', ['Plan factory and site acceptance tests', 'List the documents of a project', 'Use version control for PLC projects'], { 'FAT': 'Factory acceptance test, done at the builder before delivery.', 'SAT': 'Site acceptance test, done at the customer site.', 'P&ID': 'A drawing of pipes, instruments and equipment of a process.' },
        'Commissioning follows a plan: check wiring and power first, then input and output checks, then single devices, then sequences, and last the full process with load. The test sheets record each check with the result and the date. The handover package holds electrical drawings, a P&ID, the I/O list, the program with comments, the settings and the safety documents. Store the program in version control with notes so that every change can be traced.', 'The sample checks an I/O list against a test result list.',
        `
io_list = {"I0.0": "Start button", "I0.1": "Stop NC", "I0.2": "Overload", "Q0.0": "Motor contactor", "Q0.1": "Alarm lamp"}
tested = {"I0.0": "pass", "I0.1": "pass", "Q0.0": "pass", "Q0.1": "fail"}
missing = [k for k in io_list if k not in tested]; failed = [k for k, v in tested.items() if v != "pass"]
print("not tested:", missing, "| failed:", failed, "| ready for handover:", not missing and not failed)
`, ['Write a short site acceptance test plan for a pump station with ten checks, the expected result and who signs.', 'You include a safety check.'],
        [['A list of 5 I/O points with 4 tested leaves how many untested?', 1, 0, '5 - 4', 'Subtract.'], ['What does a FAT happen at?', 'The builder before delivery', 'The customer site after start', 'A shop', 'It is the first acceptance test.'], ['Why use version control for PLC programs?', 'To trace and reverse changes', 'To make them larger', 'To lower voltage', 'History shows who changed what.']],
        { tools: ['git', 'python'], skills: ['Commissioning', 'Documentation'], example: 'A plant stops for a day because the only copy of the program is on a laptop that was lost.', resources: { 'ocw-technical-communication': 'Write clear reports and manuals', 'aac-textbook': 'See electrical drawing and wiring' } }),
      m('plant-cybersecurity', 'Cybersecurity of industrial plants', 'Industrial systems are connected now, and an attack can cause physical harm, so defence must be part of the design.', ['Describe zones and conduits', 'List basic defences for a control network', 'Check allowed network flows'], { 'Zone': 'A group of assets with the same security needs.', 'Conduit': 'A controlled path between zones.', 'Least privilege': 'Giving only the access that a job needs.' },
        'Divide the plant network into zones, such as the office, a demilitarised zone, the control network and safety systems, and allow only the needed flows through firewalls between them. Use least privilege, strong accounts, patching with tests, backups of programs and logs that someone reads. Old protocols such as Modbus have no security, so keep them off untrusted networks. This lesson is defensive: it covers design and checks of your own systems, with permission.', 'The sample checks planned flows against an allow-list.',
        `
allowed = {("office", "dmz", 443), ("dmz", "scada", 4840), ("scada", "plc", 502), ("engineering", "plc", 44818)}
observed = [("office", "dmz", 443), ("scada", "plc", 502), ("office", "plc", 502), ("dmz", "scada", 3389)]
for flow in observed: print(flow, "OK" if flow in allowed else "NOT ALLOWED - investigate")
`, ['Draw the zones of a small plant and write the allowed flows with a reason for each.', 'You list the logs to keep.'],
        [['Four observed flows with two allowed leave how many to investigate?', 2, 0, '4 - 2', 'Subtract.'], ['What does least privilege mean?', 'Only the access that a job needs', 'Access for everyone', 'No passwords', 'It limits damage from mistakes.'], ['Why keep Modbus off untrusted networks?', 'It has no security of its own', 'It is too slow only', 'It uses cables', 'It has no login or encryption.']],
        { tools: ['python', 'wireshark'], skills: ['Network zones', 'Defensive design'], example: 'A remote desktop port is open from the internet to an engineering PC, and an attacker changes a setpoint.', resources: { 'ocw-technical-communication': 'Write clear security notes', 'osha-library': 'See safety consequences of control failures' } }),
    ]),
    lvl('You can plan robot cells, measure performance and migrate old systems.', [
      m('robot-cells-vision', 'Robot cells and machine vision', 'Robots and cameras join many lines, and their integration depends on safety, timing and calibration.', ['Describe the parts of a robot cell', 'Compute the takt time and robot cycle', 'Calibrate pixels to millimetres'], { 'Takt time': 'The time available per unit to meet demand.', 'Calibration': 'Measuring a conversion, such as millimetres per pixel.', 'Cell': 'A work area with a robot, fixtures, sensors and guarding.' },
        'The takt time is the available time divided by the demand, and the robot cycle must be shorter with margin. A cell has guarding or safety sensors, a fixture for the parts, a robot and often a camera. For vision, a calibration target of known size gives millimetres per pixel, which is needed to turn a pixel position into a pick position. Lighting and a fixed camera matter more than the algorithm.', 'The sample computes the takt time and calibrates a camera.',
        `
avail_s, demand = 7.5 * 3600, 3000
takt = avail_s / demand; robot_cycle = 8.2
print("takt:", takt, "s | robot cycle:", robot_cycle, "s | margin:", round((takt - robot_cycle) / takt * 100, 1), "%")
target_mm, target_px = 50.0, 412.0; mm_per_px = target_mm / target_px
print("mm per pixel:", round(mm_per_px, 4), "| part width of 640 px =", round(640 * mm_per_px, 1), "mm | one pixel error =", round(mm_per_px, 3), "mm")
`, ['Plan a pick and place cell for 2,400 parts per shift and list the sensors, guarding and tests.', 'You include the cycle time.'],
        [['7.5 hours for 3,000 units gives a takt time of how many seconds?', 9, 0, '7.5 * 3600 / 3000', 'Time over demand.'], ['A 50 mm target of 400 px gives how many mm per pixel?', 0.125, 0.0001, '50 / 400', 'Size over pixels.'], ['What matters most for reliable vision?', 'Stable lighting and a fixed camera', 'A bigger screen', 'A new logo', 'The image must be repeatable.']],
        { tools: ['python'], skills: ['Robot cells', 'Machine vision'], example: 'A vision pick fails in the afternoon, because sunlight through a window changes the image.', resources: { 'ocw-robotics': 'See robotics lectures', 'ros2-docs': 'See how robot software is organised', webots: 'Simulate a cell' } }),
      m('oee-roi-digital-twin', 'OEE, return on investment and digital twins', 'Numbers decide which improvements pay off, and a digital twin lets you test before you change the real line.', ['Calculate OEE', 'Compare options by payback and risk', 'Explain the use and limits of a digital twin'], { 'OEE': 'Overall equipment effectiveness: availability times performance times quality.', 'Digital twin': 'A model of a machine or plant fed with real data.', 'Bottleneck': 'The step that limits the output of a line.' },
        'OEE multiplies the share of planned time that the machine ran, the speed against the ideal and the share of good parts. An OEE of 85 percent is often called world class, though many lines run at lower values and it depends on the product. The bottleneck sets the output, so improving another station gains nothing. A digital twin lets you test a change on a model first, but its results are only as good as its data and its assumptions.', 'The sample computes OEE and finds the bottleneck.',
        `
planned, down, ideal_cycle, total, good = 480, 48, 1.0, 380, 361
run = planned - down; A = run / planned; P = ideal_cycle * total / run; Q = good / total
print("A", round(A, 3), "P", round(P, 3), "Q", round(Q, 3), "-> OEE", round(A * P * Q * 100, 1), "%")
stations = {"fill": 3.0, "cap": 2.5, "label": 4.2, "pack": 3.1}
b = max(stations, key=stations.get); print("bottleneck:", b, "-> max output", round(3600 / stations[b]), "per hour")
`, ['Compute the OEE of a line from your own data and say which of the three factors to improve first and why.', 'You show the numbers.'],
        [['Availability 0.9, performance 0.88 and quality 0.95 give an OEE of how many percent (1 decimal)?', 75.2, 0.1, '0.9 * 0.88 * 0.95 * 100', 'Multiply the three.'], ['A bottleneck of 4.2 s gives how many parts per hour (round)?', 857, 1, '3600 / 4.2', 'Seconds per hour over cycle.'], ['What limits the output of a line?', 'The slowest step', 'The fastest step', 'The average step', 'Flow is set by the bottleneck.']],
        { tools: ['python'], skills: ['OEE', 'Bottlenecks', 'Digital twins'], example: 'A team speeds up the cap station by 20 percent and the line output does not change, because the label station is the bottleneck.', resources: { 'ocw-manufacturing': 'See line performance', 'ocw-optimization-management': 'See decision and optimisation tools' } }),
      m('migration-career', 'Migrating old systems and planning your career', 'Old control systems still run many plants, and a safe migration is planned in stages with a way back.', ['Plan a staged migration', 'List the risks and tests', 'Plan study and a portfolio'], { 'Migration': 'Moving from an old system to a new one.', 'Rollback': 'Returning to the old system if the new one fails.', 'Obsolescence': 'The state of parts that are no longer made or supported.' },
        'Start a migration with an inventory of the hardware, programs, networks and documents, since old plants often have drawings that no longer match the wiring. Plan stages by area with a rollback plan, test each stage on a copy, and schedule the cut-over in a planned stop. Keep spare parts and backups of the old system until the new one is proven. For your own path, finish projects, publish tests and notes, and learn one PLC family and one SCADA product well.', 'The sample scores risks of a migration plan.',
        `
risks = [("drawings differ from wiring", 4, 4), ("no spare for old CPU", 3, 3), ("cut-over longer than the stop", 5, 2), ("operators not trained", 3, 4)]
for name, impact, likely in sorted(risks, key=lambda r: -r[1] * r[2]): print(f"{name:32} score {impact * likely:2}")
`, ['Write a staged migration plan for a pump station with a rollback step and the tests for each stage.', 'You name the owner of each stage.'],
        [['Impact 5 and likelihood 2 give what risk score?', 10, 0, '5 * 2', 'Multiply.'], ['What is a rollback?', 'Returning to the old system', 'A new speed', 'A new colour', 'A way back if the new system fails.'], ['What should come first in a migration?', 'An inventory of the old system', 'The new logo', 'A holiday', 'You must know what exists.']],
        { tools: ['python', 'git'], skills: ['Migration', 'Portfolio'], example: 'A plant replaces a controller and finds that no one knows what a hidden relay does, and the line stops for two days.', resources: { 'ocw-technical-communication': 'Write migration and test plans', 'ocw-feedback-control': 'Continue with control theory', 'fe-industrial-spec': 'Plan exam study if you need registration' } }),
    ], [proj('line-analysis-capstone', 'A line analysis with logic, OEE, safety and a migration plan', 'Choose a real or imagined packaging line. Simulate its sequence in Python, compute OEE from simulated data, find the bottleneck, estimate the payback of one improvement, write a safety function description and a staged migration plan for its old controller, and report the results with tests.', 'It joins logic, performance, safety and planning in one report.', ['Integration', 'Analysis', 'Safety'], ['python', 'git'],
      ['Define the line and the data: Stations, cycle times, failure rates and demand with sources.', 'Simulate the sequence: State machines with faults and a log of events.', 'Compute the OEE and the bottleneck: Tables for each shift and the main loss.', 'Evaluate one improvement: Payback with the assumptions written down.', 'Write the safety and migration notes: One safety function and a staged plan with rollback.', 'Test and report: Unit tests, a results table and a list of limits and unverified numbers.'], ['The repository', 'The results tables', 'The report'], 'The simulation is tested, the OEE and payback follow from stated data, and the safety and migration notes are specific and honest about limits.',
      [['Simulation is tested', 25, 'Faults covered.'], ['Numbers are traceable', 25, 'Assumptions shown.'], ['Safety and migration notes', 25, 'Specific.'], ['Report is honest', 25, 'Limits listed.']], ['Hiding assumptions', 'Ignoring faults'], ['Add a dashboard'], 'Publish the repository and the report.', 'Explain your biggest assumption.', 'Python and Git.')]),
  ],
};
