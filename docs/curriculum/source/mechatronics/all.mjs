import { m, proj, lvl, nr } from '../_h.mjs';
const c = (code) => ({ lang: 'c', code });
export default {
  index: {
    introduction: ['Mechatronics joins mechanics, electronics, control and software in one machine: a robot arm, a 3D printer, a washing machine, a drone. The skill is not any single part but making them work together, which means calculating torques, choosing sensors, tuning feedback and writing software that keeps the machine safe.', 'You start with the system view and sensors, then actuators with torque and gear calculations, motor drivers, stepper and servo motors, and microcontroller programming. Next come models with differential equations, kinematics, PID control simulated in Python, tuning and limits, state estimation, embedded software structure, mechanical design for motion, system identification, power and heat, machine safety, digital twins and project management. Every project has a simulation version, so no hardware is required.'],
    whoFor: 'Learners who want to build smart machines, students of mechanical, electrical or computer engineering, and makers who want a rigorous base.',
    prerequisites: 'School algebra and basic physics. Programming basics help, and Python and C are introduced in context.',
    start: 'Begin with "The mechatronic system". If you already know motors and sensors, take the placement check and start at modelling.',
    equipment: 'A computer with 8 to 16 GB of memory, Python and an optional low-cost microcontroller board with a small motor. Use low-voltage supplies only. Moving parts can injure: keep fingers, hair and loose clothing away from them.',
    careers: [
      { title: 'Mechatronics engineer', stage: 'entry', does: 'Designs and integrates machines with sensors, actuators and control software. Reachable after the Advanced level.', skills: ['Control', 'Sensors', 'Actuators', 'Embedded C'], tools: ['python'], interview: ['How would you choose a motor for a given load?', 'How do you tune a PID controller?'] },
      { title: 'Automation engineer', stage: 'entry', does: 'Builds and commissions automated lines and machines. Reachable after the Advanced level.', skills: ['PLC basics', 'Safety', 'Commissioning'], tools: ['python'], interview: ['What do you check before starting a machine for the first time?'] },
      { title: 'Electromechanical designer', stage: 'middle', does: 'Designs the mechanical and electrical parts of a product together. Reachable after the Expert level.', skills: ['CAD', 'Power budgets', 'Mechanical design'], tools: ['freecad'], interview: ['How do you check that a motor will not overheat?'] },
    ],
    career: { overview: 'Mechatronics work appears in manufacturing, vehicles, medical devices, consumer products and robotics. Employers value people who connect disciplines and can show a working system with a model, a controller and test results. Certificates such as the FE exam and CAD associate programmes show specific knowledge, and a professional registration depends on your country. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Publish a simulated and, if possible, a built machine with a model, controller and tests', 'Move from mechanical, electrical or software work and add the missing discipline', 'Join a robotics or student engineering team', 'Study engineering at a university and use this path for projects'], portfolio: ['A motor control project with a model, PID tuning and step response plots', 'A mechanism design with torque and power calculations', 'A state machine and safety analysis for a small machine'], certifications: [['ncees-fe', 'Shows graduate-level engineering fundamentals for licensing in the USA; the exam costs 225 US dollars according to the page.'], ['cswa', 'Shows CAD skills with SolidWorks. Named from general knowledge and not checked online; look at the issuer site before you pay.'], ['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can choose a motor and gearbox from torque and speed needs', 'I can write a differential equation model of a motor and simulate it', 'I can compute forward kinematics of a two-link arm', 'I can tune a PID controller and explain overshoot and settling time', 'I can handle saturation and integrator windup', 'I can write a state machine for a machine with a safe stop', 'I can compute a power budget and a temperature rise', 'I can describe a risk assessment for a machine'],
    specializations: ['Robotics', 'Industrial automation', 'Medical devices', 'Vehicles and drones'],
  },
  levels: [
    lvl('You can describe a mechatronic system and choose basic sensors and motors.', [
      m('mechatronic-system', 'The mechatronic system', 'A machine is a loop of sensing, deciding and acting, and every part must fit the others.', ['Name the parts of a mechatronic system', 'Draw a block diagram of a control loop', 'List requirements as numbers'], { 'Actuator': 'A part that makes something move, such as a motor.', 'Sensor': 'A part that measures a physical quantity.', 'Feedback': 'Using the measured output to correct the input.' },
        'A machine has a controller that reads sensors, computes a command and drives actuators, and mechanics that turn the actuator motion into the useful motion. Requirements must be numbers: a positioning arm that must reach within 0.5 millimetres in 2 seconds with a load of 1 kilogram. These numbers drive the choice of motor, sensor resolution and controller speed. A block diagram shows the signals between parts.', 'The sample turns requirements into derived numbers.',
        `
travel_mm, time_s, tol_mm, load_kg = 200, 2.0, 0.5, 1.0
avg_speed = travel_mm / time_s
peak_speed = 1.5 * avg_speed                       # trapezoid profile estimate
steps_needed = travel_mm / tol_mm
force_N = load_kg * 9.81 + load_kg * (peak_speed / 1000) / 0.3
print("average speed:", avg_speed, "mm/s | peak speed about", peak_speed, "mm/s | sensor resolution counts over travel >=", steps_needed * 4, "(4x margin)")
print("force for load and 0.3 s acceleration:", round(force_N, 1), "N")
`, ['Write five numeric requirements for a camera slider and derive the speed and the sensor resolution.', 'You show the derivation.'],
        [['A travel of 200 mm in 2 s has an average speed of how many mm/s?', 100, 0, '200 / 2', 'Distance over time.'], ['A 0.5 mm tolerance over 200 mm needs at least how many positions?', 400, 0, '200 / 0.5', 'Travel over tolerance.'], ['Why write requirements as numbers?', 'They can be tested', 'They look neat', 'They are shorter', 'Numbers drive the design.']],
        { tools: ['python'], skills: ['System thinking', 'Requirements'], example: 'A team buys a motor before writing down the load and speed, and finds that it cannot move the arm fast enough.', resources: { 'ocw-ll-mechanical': 'See a mechanical engineering overview', 'aac-textbook': 'Review electrical basics for machines' }, replaces: ['mechatronics-m1'] }),
      m('sensors-conditioning', 'Sensors and signal conditioning', 'Sensors give small, noisy signals that must be scaled, filtered and converted before a controller can use them.', ['Choose sensors for position, speed, force and temperature', 'Scale a signal to the converter range', 'Filter noise'], { 'Encoder': 'A sensor that gives pulses as a shaft turns.', 'Signal conditioning': 'Amplifying, filtering and level shifting a signal.', 'Resolution': 'The smallest change that can be measured.' },
        'An encoder with 1,000 lines gives 4,000 counts per revolution when both edges of two channels are counted, which is 0.09 degrees per count. A strain gauge gives millivolts and needs an amplifier. A converter with 10 bits and a 5 volt range has steps of 4.9 millivolts. Choose a sensor with a resolution about ten times finer than your tolerance, and filter noise without adding too much delay.', 'The sample computes encoder resolution and the effect of a moving average.',
        `
import numpy as np
lines = 1000; counts = lines * 4
print("counts per rev:", counts, "| degrees per count:", 360 / counts, "| mm per count on a 5 mm lead screw:", 5 / counts)
lsb = 5 / 2 ** 10; print("10-bit ADC step:", round(lsb * 1000, 2), "mV")
rng = np.random.default_rng(1); sig = np.sin(np.linspace(0, 6.28, 200)) + rng.normal(0, 0.15, 200)
for k in (1, 5, 15): f = np.convolve(sig, np.ones(k) / k, "same"); print("window", k, "noise rms:", round(float(np.std(f - np.sin(np.linspace(0, 6.28, 200)))), 3))
`, ['Choose a position sensor for a 100 mm slider with a 0.05 mm tolerance and compute the counts needed.', 'You compare two options.'],
        [['An encoder with 1,000 lines in quadrature gives how many counts per revolution?', 4000, 0, '1000 * 4', 'Four edges per line.'], ['How many degrees is one count?', 0.09, 0.001, '360 / 4000', 'A full turn over counts.'], ['What does a moving average add?', 'Delay', 'Speed', 'Voltage', 'Smoothing uses past samples.']],
        { tools: ['python', 'arduino-ide'], skills: ['Sensors', 'Signal conditioning'], example: 'A speed reading is noisy and the controller shakes, and a filter with a small delay makes it smooth.', resources: { 'arduino-docs': 'See how to read sensors', 'ocw-circuits': 'Review amplifiers and filters' } }),
      m('motors-torque-gears', 'Motors, torque and gears', 'The motor and gearbox must supply the torque and speed that the load needs, with margin.', ['Compute torque, speed and power', 'Choose a gear ratio', 'Compare motor types'], { 'Torque': 'A turning force, in newton metres.', 'Gear ratio': 'The ratio of input speed to output speed.', 'Stall': 'A condition where the motor is held and cannot turn.' },
        'Power is torque times angular speed. A gearbox with ratio N multiplies torque by N and divides speed by N, minus losses of 10 to 30 percent. To lift a 2 kilogram load on a 5 centimetre radius drum at 0.1 metre per second needs about 1 newton metre at the drum, and a motor with 0.05 newton metres then needs a gear ratio of at least 20 plus margin. Choose a DC motor for speed, a stepper for simple positioning and a servo for position with feedback.', 'The sample chooses a gear ratio and checks the motor.',
        `
import math
m_kg, r_m, v = 2.0, 0.05, 0.10
T_load = m_kg * 9.81 * r_m; w_load = v / r_m
print("load torque:", round(T_load, 2), "Nm | load speed:", w_load, "rad/s =", round(w_load * 60 / (2 * math.pi), 1), "rpm | power:", round(T_load * w_load, 2), "W")
T_motor, rpm_motor, eff = 0.05, 3000, 0.75
N = 24; T_out = T_motor * N * eff; w_out = rpm_motor * 2 * math.pi / 60 / N
print("gear ratio", N, "-> output torque", round(T_out, 2), "Nm, speed", round(w_out, 2), "rad/s | margin torque:", round(T_out / T_load, 2), "| speed ok:", w_out >= w_load)
`, ['Choose a motor and gearbox for lifting 5 kg at 0.05 m/s on a 4 cm drum with a safety factor of 2.', 'You list the three numbers that you checked.'],
        [['2 kg on a 0.05 m radius needs how many N m (2 decimals)?', 0.98, 0.01, '2 * 9.81 * 0.05', 'Force times radius.'], ['A gear ratio of 24 and 75 percent efficiency turn 0.05 N m into how many N m?', 0.9, 0.01, '0.05 * 24 * 0.75', 'Torque times ratio times efficiency.'], ['What does a gearbox do to speed?', 'Reduces it by the ratio', 'Raises it', 'Keeps it', 'Torque goes up and speed goes down.']],
        { tools: ['python'], skills: ['Torque and power', 'Gear choice'], example: 'A motor that is 30 percent too weak overheats in a few minutes and fails, while a larger gear ratio would have fixed it.', resources: { 'ocw-mechanics-materials': 'Review forces and torque', 'engineering-statics': 'Practise static force problems', 'openstax-college-physics': 'Review rotational motion' } }),
    ]),
    lvl('You can drive motors and program microcontrollers.', [
      m('dc-motor-drivers-pwm', 'DC motors, H-bridges and PWM', 'A microcontroller cannot power a motor directly, so a driver switches the current and PWM sets the average voltage.', ['Explain an H-bridge', 'Compute PWM average voltage and current', 'Protect against stall and back voltage'], { 'H-bridge': 'A circuit of four switches that drives a motor in both directions.', 'PWM': 'Pulse-width modulation, switching fast so that the average voltage is controlled.', 'Back EMF': 'The voltage that a turning motor generates.' },
        'An H-bridge lets current flow through the motor in either direction, and PWM sets the average voltage as the duty cycle times the supply. At a duty of 40 percent on a 12 volt supply, the average is 4.8 volts. The current is limited by the winding resistance minus the back voltage, so at stall it is the supply over the resistance, which can be many times the running current. Add current limits and diodes, and never switch both transistors of one side on at once.', 'The sample computes average voltage, stall current and a start-up check.',
        `
supply, duty, R, kv = 12.0, 0.40, 1.2, 0.02    # winding ohm, volt per rad/s
v_avg = supply * duty
print("average voltage:", v_avg, "V | stall current at that duty:", round(v_avg / R, 2), "A | at full duty:", round(supply / R, 1), "A")
w = 200.0; back = kv * w
print("running at 200 rad/s: back EMF", back, "V -> current", round((supply * 0.8 - back) / R, 2), "A at 80 percent duty")
print("driver rating needed (stall at full duty, margin 1.5):", round(supply / R * 1.5, 1), "A")
`, ['Compute the stall current and choose the driver rating for a motor with 0.8 ohm winding on 12 V.', 'You add a margin.'],
        [['A 12 V supply at 40 percent duty gives how many V on average (2 decimals)?', 4.8, 0.01, '12 * 0.4', 'Supply times duty.'], ['Stall current of 12 V over 1.2 ohm is how many A?', 10, 0, '12 / 1.2', 'Ohm law.'], ['What must never happen in an H-bridge?', 'Both switches on one side on together', 'A reverse turn', 'A low duty', 'It makes a short circuit.']],
        { tools: ['python', 'arduino-ide'], skills: ['Motor drivers', 'PWM'], example: 'A driver chip burns out the first time the arm hits a stop, because the stall current was ten times its rating.', resources: { 'ocw-circuits-labs': 'See lab ideas for power circuits', 'arduino-docs': 'See motor driver examples' } }),
      m('steppers-servos', 'Stepper motors and servos', 'Steppers move in fixed steps without feedback, and servos use feedback to reach a position.', ['Compute step resolution with microstepping', 'Choose between a stepper and a servo', 'Explain lost steps'], { 'Step angle': 'The angle moved per full step.', 'Microstepping': 'Dividing a full step into smaller steps with current control.', 'Lost steps': 'Steps that are skipped when torque is insufficient.' },
        'A typical stepper has 200 full steps per revolution, which is 1.8 degrees, and with 16 microsteps this becomes 3,200 positions. On a lead screw of 8 millimetres per revolution, one microstep moves 2.5 micrometres, though the real accuracy is worse. If the load torque exceeds the available torque at a speed, the motor skips steps and the controller does not know it. A servo uses an encoder and corrects, so it never loses position without notice.', 'The sample computes resolution and the step rate for a speed.',
        `
steps_rev, micro, lead_mm = 200, 16, 8.0
res_um = lead_mm / (steps_rev * micro) * 1000
print("positions per rev:", steps_rev * micro, "| resolution:", res_um, "um per microstep")
v_mm_s = 100
rate = v_mm_s / lead_mm * steps_rev * micro
print("step rate for", v_mm_s, "mm/s:", round(rate), "steps/s (pulse every", round(1e6 / rate, 1), "us)")
for rpm, torque in ((60, 0.40), (300, 0.30), (900, 0.12)): print(rpm, "rpm: available torque", torque, "Nm")
`, ['Choose between a stepper and a servo for a 3D printer axis and for a conveyor with varying load and justify each.', 'You mention lost steps.'],
        [['200 steps with 16 microsteps give how many positions per revolution?', 3200, 0, '200 * 16', 'Steps times microsteps.'], ['A stepper step angle is how many degrees?', 1.8, 0.001, '360 / 200', 'A turn over steps.'], ['What can a servo do that a plain stepper cannot?', 'Detect that it missed a position', 'Move without power', 'Run silently only', 'It has feedback.']],
        { tools: ['python'], skills: ['Stepper control', 'Resolution'], example: 'A printer layer shifts sideways in the middle of a job, because the stepper lost steps at high acceleration.', resources: { 'arduino-docs': 'See stepper and servo libraries', platformio: 'Run the same code on several boards' } }),
      m('microcontroller-io', 'Microcontroller programming for machines', 'Machine code must run at fixed times, read inputs and set outputs without blocking.', ['Structure a control loop with a fixed period', 'Use timers and interrupts', 'Test control code on a PC'], { 'Control loop': 'Code that reads, computes and writes at a regular period.', 'Timer interrupt': 'An interrupt that fires at a fixed interval.', 'Fixed point': 'Using integers to represent fractions.' },
        'A timer interrupt sets a flag every 1 millisecond, and the main loop runs the control step when the flag is set, so the period is steady. Keep the interrupt short and never wait inside the loop. On small chips, fixed-point integers replace floating point to save time. Code that contains only calculation can be compiled and tested on a PC with simulated inputs, which is a great way to test a controller before it moves a machine.', 'The sample is C code of a fixed-point control step tested on a PC.',
        c(`
#include <stdio.h>
#include <stdint.h>
/* Q8 fixed point: value * 256 */
typedef struct { int32_t kp, ki; int32_t integ; int32_t out_min, out_max; } pi_t;
static int32_t pi_step(pi_t *c, int32_t err_q8) {
    c->integ += (c->ki * err_q8) >> 8;
    if (c->integ > c->out_max) c->integ = c->out_max; if (c->integ < c->out_min) c->integ = c->out_min;
    int32_t u = ((c->kp * err_q8) >> 8) + c->integ;
    if (u > c->out_max) u = c->out_max; if (u < c->out_min) u = c->out_min;
    return u;
}
int main(void) {
    pi_t c = { 2 * 256, 32, 0, -255 * 256, 255 * 256 };
    int32_t pos = 0, sp = 100 * 256;                         /* position in Q8 */
    for (int t = 0; t < 60; t++) {
        int32_t u = pi_step(&c, sp - pos);
        pos += (u >> 6) - (pos >> 6) / 2;                    /* toy plant: integrates the command and has friction */
        if (t % 10 == 0) printf("t=%2d ms pos=%3d command=%4d\\n", t, pos >> 8, u >> 8);
    }
    return 0;
}
`), ['Port the sample to Python and compare the trajectories to find a rounding difference.', 'You state the difference in counts.'],
        [['A timer interrupt every 1 ms gives a loop rate of how many Hz?', 1000, 0, '1 / 0.001', 'One over the period.'], ['In Q8 fixed point, what integer represents 2.0?', 512, 0, '2 * 256', 'Multiply by 256.'], ['Why keep an interrupt short?', 'It blocks other work and adds jitter', 'It saves paint', 'It is louder', 'Long handlers delay the loop.']],
        { tools: ['vscode'], skills: ['Embedded control code', 'Fixed point'], example: 'A controller on a small chip uses floating point and misses its period, and a fixed-point version meets it.', resources: { platformio: 'Build and test projects', 'freertos-book': 'See real-time scheduling', 'arduino-docs': 'See timer functions' }, replaces: ['mechatronics-m2'] }),
    ], [proj('motor-position-sim', 'A simulated motor position system with a driver and a fixed-point controller', 'Build a simulation of a DC motor with an H-bridge limit, a quadrature encoder and a fixed-point PI controller in C or Python, record the step response and report overshoot, settling time and the peak current.', 'It shows the full loop from driver to controller without hardware.', ['Modelling', 'Control', 'Embedded code'], ['python'],
      ['Write the requirements: Position tolerance, settling time and current limit.', 'Model the motor and driver: Voltage, current, torque and an encoder with its resolution.', 'Write the controller: Fixed-point PI with limits and a fixed period.', 'Simulate a step: Log position, current and command over time.', 'Compute the metrics: Overshoot, settling time and the peak current from the data.', 'Write the report: Whether the requirements are met and what you would change.'], ['The code', 'The plots or tables', 'The report'], 'The metrics are computed from data and compared with the requirements.',
      [['Model is plausible', 25, 'Units checked.'], ['Controller works', 30, 'No windup problem.'], ['Metrics are computed', 25, 'From logged data.'], ['Report is clear', 20, 'Changes proposed.']], ['Ignoring current limits', 'Eyeballing the response'], ['Add a disturbance'], 'Publish the repository.', 'Explain how you computed settling time.', 'Python or C.')]),
    lvl('You can model machines, compute kinematics and tune feedback.', [
      m('modelling-ode', 'Modelling machines with differential equations', 'A model predicts how a machine responds, and you can simulate it before building anything.', ['Write the equations of a DC motor', 'Simulate with a numerical method', 'Check a model against data'], { 'Differential equation': 'An equation that links a quantity and its rate of change.', 'Time constant': 'The time to reach about 63 percent of the final value.', 'Euler method': 'A simple step-by-step numerical solution.' },
        'A DC motor has an electrical equation, with voltage across the resistance, the inductance and the back voltage, and a mechanical equation, with torque equal to inertia times acceleration plus friction. With a small inductance the motor behaves as a first-order system with a mechanical time constant of inertia times resistance over the square of the motor constant. You simulate with small time steps and check the result against known limits: the final speed and the time constant.', 'The sample simulates a motor step and compares with theory.',
        `
import numpy as np
R, L, Kt, Ke, J, b = 1.2, 0.002, 0.05, 0.05, 2e-4, 1e-4
dt, T, V = 1e-4, 0.4, 12.0
i = w = 0.0; ws = []
for k in range(int(T / dt)):
    di = (V - R * i - Ke * w) / L; dw = (Kt * i - b * w) / J
    i += di * dt; w += dw * dt; ws.append(w)
ws = np.array(ws); w_final = Kt * V / (R * b + Kt * Ke)
tau = J * R / (R * b + Kt * Ke)
t63 = np.argmax(ws >= 0.632 * ws[-1]) * dt
print("final speed:", round(ws[-1], 1), "rad/s | theory:", round(w_final, 1), "| time constant sim:", round(t63 * 1000, 1), "ms | theory:", round(tau * 1000, 1), "ms")
`, ['Change the inertia to double the load and predict the new time constant before you run the simulation.', 'You compare the prediction with the result.'],
        [['A time constant of 25 ms means that after 5 time constants how many ms have passed?', 125, 0, '25 * 5', 'Multiply.'], ['Doubling inertia does what to the mechanical time constant?', 'Doubles it', 'Halves it', 'Keeps it', 'It is proportional to inertia.'], ['Why check a model against limits?', 'To catch errors in equations or units', 'To make it larger', 'To avoid tests', 'Known results reveal mistakes.']],
        { tools: ['python'], skills: ['Modelling', 'Simulation'], example: 'A simulated motor reaches a speed three times the datasheet value, which reveals a unit error between rpm and rad/s.', resources: { 'ocw-dynamics': 'Study dynamics and equations of motion', openmodelica: 'See acausal modelling tools', 'scipy-docs': 'Use ODE solvers' }, replaces: ['mechatronics-m4'] }),
      m('kinematics-arms', 'Kinematics of arms and mechanisms', 'Kinematics links joint angles to the position of the tool, and it is the base of every robot arm.', ['Compute forward kinematics of a two-link arm', 'Solve inverse kinematics', 'Detect unreachable points'], { 'Forward kinematics': 'Computing the tool position from the joint angles.', 'Inverse kinematics': 'Computing the joint angles for a wanted tool position.', 'Workspace': 'The set of points that the tool can reach.' },
        'For a two-link arm with lengths L1 and L2, the tool position follows from the sum of the two link vectors. Inverse kinematics uses the law of cosines to find the elbow angle, and there are usually two solutions, elbow up and elbow down. Points outside the circle of radius L1 plus L2 or inside the circle of radius the difference of the lengths cannot be reached, and near these edges small tool moves need large joint moves.', 'The sample solves both directions and checks the round trip.',
        `
import math
L1, L2 = 0.30, 0.20
def fk(a, b): return (L1 * math.cos(a) + L2 * math.cos(a + b), L1 * math.sin(a) + L2 * math.sin(a + b))
def ik(x, y, up=True):
    d = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
    if abs(d) > 1: return None
    b = math.acos(d) * (1 if up else -1)
    a = math.atan2(y, x) - math.atan2(L2 * math.sin(b), L1 + L2 * math.cos(b)); return a, b
tgt = (0.35, 0.15); sol = ik(*tgt)
print("angles (deg):", [round(math.degrees(v), 1) for v in sol], "| back to position:", [round(v, 3) for v in fk(*sol)])
print("point (0.6, 0): reachable?", ik(0.6, 0) is not None, "| max reach", L1 + L2)
`, ['Compute the workspace limits of an arm with L1 of 0.4 and L2 of 0.25 and test one point inside and one outside.', 'You state the minimum reach.'],
        [['Maximum reach of an arm with links 0.30 and 0.20 is how many m?', 0.5, 0.001, '0.30 + 0.20', 'Sum of lengths.'], ['Minimum reach of the same arm is how many m?', 0.1, 0.001, '0.30 - 0.20', 'Difference of lengths.'], ['How many solutions does a reachable point usually have?', 2, 0, '2', 'Elbow up and elbow down.']],
        { tools: ['python'], skills: ['Kinematics', 'Workspace'], example: 'A pick-and-place arm cannot reach the edge of the table because the end point is outside the circle of maximum reach.', resources: { 'modern-robotics': 'Study the code library for kinematics', 'python-robotics': 'See arm navigation examples', 'ocw-robotics': 'See the lectures on kinematics' } }),
      m('pid-control', 'PID control', 'PID is the standard feedback controller, and a simulation shows how each term changes the response.', ['Explain proportional, integral and derivative action', 'Simulate a step response', 'Measure overshoot and settling time'], { 'Setpoint': 'The value that the controller should reach.', 'Overshoot': 'How far the output goes beyond the setpoint.', 'Settling time': 'The time to stay within a small band of the setpoint.' },
        'The proportional term reacts to the present error, the integral term removes the remaining steady error by summing past error, and the derivative term damps by reacting to the rate of change. A high gain gives a fast response and more overshoot, and too high gives oscillation. You judge a controller by the step response: overshoot in percent, the rise time and the settling time within two percent of the final value.', 'The sample simulates a motor speed with three controllers and prints the metrics.',
        `
import numpy as np
def sim(kp, ki, kd, T=3.0, dt=0.001):
    tau, K = 0.25, 1.0; y = 0.0; integ = 0.0; prev = 1.0; ys = []
    for k in range(int(T / dt)):
        e = 1.0 - y; integ += e * dt; d = (e - prev) / dt; prev = e
        u = kp * e + ki * integ + kd * d
        y += dt * (K * u - y) / tau; ys.append(y)
    return np.array(ys)
for name, g in (("P", (4, 0, 0)), ("PI", (4, 6, 0)), ("PID", (4, 6, 0.1))):
    y = sim(*g); os_ = max(0, (y.max() - 1) * 100); out = np.where(abs(y - 1) > 0.02)[0]; ts = (out[-1] + 1) / 1000 if len(out) else 0
    print(f"{name:4} final {y[-1]:.3f} | overshoot {os_:5.1f} % | settling (2 %) {ts:.2f} s")
`, ['Tune Kp, Ki and Kd for a given plant until overshoot is under 10 percent and settling under 1 second and keep your trials in a table.', 'You show at least five trials.'],
        [['A step to 1.0 reaches 1.12. What is the overshoot in percent?', 12, 0.01, '(1.12 - 1.0) * 100', 'Excess over setpoint.'], ['Which term removes steady error?', 'Integral', 'Derivative', 'Proportional only', 'It sums the error over time.'], ['What does the derivative term do?', 'Damps fast changes', 'Adds steady error', 'Heats the motor', 'It reacts to the rate of change.']],
        { tools: ['python'], skills: ['PID', 'Step response'], example: 'A heater controller oscillates around the setpoint, and lowering the gain by half makes it settle smoothly.', resources: { 'python-control': 'Use the control library for analysis', 'ocw-feedback-control': 'See the theory of feedback', 'scipy-docs': 'Use signal tools' } }),
    ]),
    lvl('You can handle limits, estimation and the software structure of a machine.', [
      m('tuning-windup-limits', 'Tuning, saturation and windup', 'Real actuators have limits, and a controller that ignores them winds up and overshoots badly.', ['Apply a tuning rule', 'Explain integrator windup', 'Add anti-windup'], { 'Saturation': 'The actuator cannot deliver more than its limit.', 'Windup': 'The integral term grows while the output is saturated.', 'Ziegler-Nichols': 'A classic rule that sets gains from the oscillation point.' },
        'The Ziegler-Nichols method raises the proportional gain until the loop oscillates steadily at the ultimate gain Ku and period Pu, then sets Kp to 0.6 Ku, Ki to 1.2 Ku over Pu and Kd to 0.075 Ku times Pu. These values are a start that usually needs reduction. When the actuator saturates, the integral keeps growing, and after the target is reached the output overshoots for a long time. Clamping the integral or stopping it while saturated fixes this.', 'The sample compares a controller with and without anti-windup.',
        `
import numpy as np
def run(anti, umax=1.0, T=6.0, dt=0.002):
    tau, y, integ = 0.5, 0.0, 0.0; ys = []
    for k in range(int(T / dt)):
        e = 2.0 - y
        u_raw = 3.0 * e + 4.0 * integ; u = max(-umax, min(umax, u_raw))
        if not anti or u == u_raw: integ += e * dt
        y += dt * (3 * u - y) / tau; ys.append(y)
    ys = np.array(ys); return ys.max(), np.where(abs(ys - 2) > 0.04)[0][-1] * dt
for anti in (False, True): mx, ts = run(anti); print("anti-windup" if anti else "plain      ", "peak:", round(mx, 2), "| settling:", round(ts, 2), "s")
Ku, Pu = 8.0, 0.5; print("Ziegler-Nichols PID:", 0.6 * Ku, round(1.2 * Ku / Pu, 2), round(0.075 * Ku * Pu, 2))
`, ['Add anti-windup to a controller of your own and show the response to a large step with a limited actuator.', 'You compare peaks.'],
        [['Ku of 8 gives a Ziegler-Nichols Kp of how much?', 4.8, 0.01, '0.6 * 8', 'Zero point six Ku.'], ['What causes windup?', 'The integral grows while the output is saturated', 'A low gain', 'A cold motor', 'The error cannot be corrected.'], ['What is a fix for windup?', 'Stop or clamp the integral during saturation', 'Raise the gain', 'Remove the sensor', 'This keeps the state bounded.']],
        { tools: ['python'], skills: ['Tuning', 'Anti-windup'], example: 'A heater overshoots by 20 degrees after a cold start, because the integral grew while the heater was at full power.', resources: { 'python-control': 'Analyse loops', 'ocw-feedback-control': 'See limits in feedback design' } }),
      m('state-estimation', 'State space and estimation', 'Machines often cannot measure everything, and an estimator combines a model with noisy sensors.', ['Write a state-space model', 'Explain a Kalman filter in one dimension', 'Choose process and measurement noise'], { 'State': 'The set of numbers that describes a system at one moment.', 'Kalman filter': 'An estimator that weighs a model prediction against a measurement.', 'Innovation': 'The difference between a measurement and its prediction.' },
        'A state-space model writes the next state as a matrix times the state plus an input term. A Kalman filter predicts the state, grows its uncertainty, then corrects with the measurement by an amount that depends on the ratio of the uncertainties. The gain is high when the sensor is trusted and low when it is noisy. The sample estimates a position from noisy measurements of a moving object.', 'The sample runs a one-dimensional Kalman filter and compares errors.',
        `
import numpy as np
rng = np.random.default_rng(3)
n, v, dt = 200, 1.0, 0.1
truth = np.arange(n) * v * dt; meas = truth + rng.normal(0, 1.0, n)
x, P, Q, R = 0.0, 1.0, 0.001, 1.0; est = []
for z in meas:
    x += v * dt; P += Q
    K = P / (P + R); x += K * (z - x); P *= (1 - K); est.append(x)
est = np.array(est)
print("rms error raw measurement:", round(float(np.sqrt(np.mean((meas - truth) ** 2))), 3), "| Kalman:", round(float(np.sqrt(np.mean((est - truth) ** 2))), 3), "| final gain:", round(K, 3))
`, ['Change the measurement noise to 4 and predict whether the gain goes up or down before running it.', 'You confirm with the result.'],
        [['With P = 0.1 and R = 0.9 the gain K = P/(P+R) is what?', 0.1, 0.001, '0.1 / (0.1 + 0.9)', 'Ratio of uncertainties.'], ['Higher measurement noise makes the gain do what?', 'Fall', 'Rise', 'Stay', 'Trust the sensor less.'], ['What is innovation?', 'The measurement minus the prediction', 'A patent', 'A gain', 'It is the surprise.']],
        { tools: ['python'], skills: ['State space', 'Kalman filter'], example: 'A drone attitude estimate drifts with a gyro alone and jumps with a noisy accelerometer, and a filter that combines them is stable.', resources: { 'kalman-book': 'Read the practical introduction', 'python-control': 'See state-space tools' } }),
      m('machine-software-structure', 'Software structure and buses', 'A machine program is a set of states, tasks and messages, and a clear structure makes it safe and testable.', ['Design a state machine for a machine', 'Describe CAN and I2C use', 'Handle faults and a safe stop'], { 'State machine': 'A design where behaviour depends on the current state and events.', 'CAN bus': 'A robust serial bus used in vehicles and machines.', 'Safe state': 'A state in which the machine cannot cause harm.' },
        'A machine has states such as idle, homing, running, fault and emergency stop, and events cause transitions between them. Every state has a defined action for an emergency stop, and the fault state must lead to a safe state, such as motors off with brakes on. Devices talk over buses: I2C for short distances on one board, and CAN for noisy environments with many nodes. A watchdog restarts the controller if the program hangs.', 'The sample runs a table-driven machine through events including a fault.',
        `
states = ["IDLE", "HOMING", "RUN", "FAULT", "ESTOP"]
events = ["start", "homed", "stop", "fault", "estop", "reset"]
T = {("IDLE", "start"): "HOMING", ("HOMING", "homed"): "RUN", ("RUN", "stop"): "IDLE", ("RUN", "fault"): "FAULT", ("HOMING", "fault"): "FAULT", ("FAULT", "reset"): "IDLE", ("ESTOP", "reset"): "IDLE"}
def step(s, e):
    if e == "estop": return "ESTOP"
    return T.get((s, e), s)
s = "IDLE"; trace = [s]
for e in ["start", "homed", "fault", "start", "reset", "start", "estop", "start", "reset"]:
    s = step(s, e); trace.append(s)
print(" -> ".join(trace))
print("emergency stop reachable from every state:", all(step(x, "estop") == "ESTOP" for x in states))
`, ['Draw the state machine for a conveyor with a door switch and write the safe-state outputs for each state.', 'Each state names its outputs.'],
        [['A machine has 5 states and 6 events. How many table cells?', 30, 0, '5 * 6', 'States times events.'], ['What must an emergency stop lead to?', 'A safe state', 'Full speed', 'A long delay', 'Motion must stop safely.'], ['Which bus suits a noisy vehicle?', 'CAN', 'A loose wire', 'A radio toy link', 'It is built for noisy environments.']],
        { tools: ['python'], skills: ['State machines', 'Safety states'], example: 'A machine keeps running after a door opens, because the door event was not handled in the running state.', resources: { 'freertos-book': 'See tasks and queues', 'aac-plc': 'See how PLC logic handles states', openplc: 'Try PLC programming in software' } }),
    ], [proj('arm-control-sim', 'A simulated two-link arm with kinematics, PID and a state machine', 'Build a simulation of a two-link arm with motor models, inverse kinematics for a path, joint PID controllers with anti-windup, a Kalman filter on a noisy encoder and a state machine with a safe stop, and report tracking error.', 'It integrates the disciplines in one machine without hardware.', ['Kinematics', 'Control', 'Software structure'], ['python'],
      ['Define the task: A path, the speed limits and the accuracy needed.', 'Model the joints: Motors, gears and limits with units checked.', 'Plan the motion: Inverse kinematics along the path with reach checks.', 'Add control and estimation: PID with anti-windup and an estimator for noisy measurements.', 'Add the machine logic: States, a safe stop and fault handling in a table.', 'Evaluate the machine: Tracking error, peak torque and the response to a fault.'], ['The simulation code', 'The result table', 'The report'], 'Tracking error is within the requirement and the safe stop works in every state.',
      [['Kinematics is correct', 25, 'Round trip tested.'], ['Control is sound', 30, 'Limits handled.'], ['Safety logic works', 25, 'All states tested.'], ['Report is clear', 20, 'Numbers shown.']], ['Ignoring torque limits', 'No test of the fault path'], ['Add a third joint'], 'Publish the repository.', 'Explain how your safe stop works.', 'Python.')]),
    lvl('You can design the mechanics, power and test of a complete machine.', [
      m('mechanical-design-motion', 'Mechanical design for motion and CAD', 'Good motion needs stiff, light and well-supported parts, and CAD lets you check them before making.', ['Choose a transmission for a task', 'Compute the load on bearings and shafts', 'Use CAD with parameters'], { 'Lead screw': 'A screw that turns rotation into linear motion.', 'Backlash': 'Free play in a transmission.', 'Parametric CAD': 'CAD in which dimensions are variables that drive the model.' },
        'A lead screw turns rotation into linear motion, and its force is torque times two pi times efficiency over the lead, so a screw with a lead of 8 millimetres and efficiency of 40 percent turns 0.5 newton metres into about 160 newtons. Belts are fast and have some stretch, and gears are stiff and have backlash. Parametric CAD lets you change a dimension and update the whole design, and scripts in CadQuery or OpenSCAD make a design reproducible.', 'The sample computes the force of a lead screw and the bending of a shaft.',
        `
import math
T, lead, eff = 0.5, 0.008, 0.40
F = T * 2 * math.pi * eff / lead
print("lead screw force:", round(F), "N | self-locking if efficiency below about 0.5:", eff < 0.5)
# cantilever shaft: deflection = F L^3 / (3 E I)
Fl, L, d, E = 50.0, 0.1, 0.008, 200e9
I = math.pi * d ** 4 / 64; defl = Fl * L ** 3 / (3 * E * I)
print("shaft tip deflection:", round(defl * 1e6, 1), "um for", Fl, "N at", L * 1000, "mm")
`, ['Choose a screw lead and a shaft diameter for a 100 N load with a deflection limit of 20 micrometres and show the numbers.', 'You compare two diameters.'],
        [['Force from 0.5 N m, lead 0.008 m and efficiency 0.4 is about how many N (round)?', 157, 1, '0.5 * 2 * 3.14159 * 0.4 / 0.008', 'Torque times two pi times efficiency over lead.'], ['Which transmission has free play?', 'Gears with backlash', 'A rigid weld', 'A solid block', 'Backlash is play between teeth.'], ['What is parametric CAD?', 'A model driven by variables', 'A paint tool', 'A printer', 'Changing a number updates the design.']],
        { tools: ['freecad', 'python'], skills: ['Mechanism design', 'CAD'], example: 'A positioning axis wobbles because the shaft is too thin, and a larger diameter reduces deflection sixteen times.', resources: { 'freecad-docs': 'Learn parametric modelling', cadquery: 'Script CAD with Python', openscad: 'Describe parts in code', 'ocw-machine-design': 'See machine element notes', 'ocw-cad': 'See a course on CAD and fabrication' }, replaces: ['mechatronics-m3'] }),
      m('system-identification', 'System identification', 'When you do not know the model parameters, you can measure a step response and fit them.', ['Run a step test safely', 'Fit a first-order model', 'Validate with new data'], { 'System identification': 'Estimating a model from measured input and output data.', 'Least squares': 'Choosing parameters that minimise the sum of squared errors.', 'Validation': 'Checking a model on data that was not used to fit it.' },
        'Apply a small step to the input, record the output and fit a first-order model with a gain and a time constant. The gain is the final output over the step size, and the time constant is the time to reach 63 percent. Then test the model on another experiment, such as a different step size, because a model that fits only its training data is not useful. Keep experiments within safe limits of speed and force.', 'The sample fits a model to noisy step data and validates it on a second step.',
        `
import numpy as np
from scipy.optimize import curve_fit
rng = np.random.default_rng(5)
f = lambda t, K, tau: K * (1 - np.exp(-t / tau))
t = np.linspace(0, 2, 100)
y1 = 3.0 * f(t, 1.8, 0.35) + rng.normal(0, 0.05, t.size)
(Kf, tauf), _ = curve_fit(lambda t, K, tau: 3.0 * f(t, K, tau), t, y1, p0=[1, 0.1])
y2 = 6.0 * f(t, 1.8, 0.35) + rng.normal(0, 0.05, t.size)
pred = 6.0 * f(t, Kf, tauf)
print("fitted gain:", round(Kf, 2), "time constant:", round(tauf, 3), "| validation rms error on a 6 V step:", round(float(np.sqrt(np.mean((pred - y2) ** 2))), 3))
`, ['Plan a step test for a motor with a safe voltage, a duration and the data to record, and write the fit steps.', 'You include the validation step.'],
        [['A step of 3 V gives a final output of 5.4. What is the gain (1 decimal)?', 1.8, 0.01, '5.4 / 3', 'Output over input.'], ['After one time constant the output reaches about what percent of final?', 63, 1, '(1 - 2.718281828 ** -1) * 100', 'One minus one over e.'], ['Why validate on new data?', 'A model must work beyond the data it was fitted on', 'It saves time', 'It adds noise', 'Otherwise it may only memorise.']],
        { tools: ['python'], skills: ['System identification', 'Curve fitting'], example: 'A model fitted at low speed fails at high speed because friction changes, and validation at a second speed shows it.', resources: { 'scipy-docs': 'Use curve fitting', 'python-control': 'Use identification tools', openmodelica: 'See model-based tools' } }),
      m('power-thermal-budget', 'Power and thermal budget', 'A machine fails when its supply or its parts get too hot, so power and heat are calculated early.', ['Sum the power of all loads', 'Compute motor heating and duty', 'Choose a supply and a fuse'], { 'RMS current': 'The effective current that determines heating over a cycle.', 'Duty cycle (motor)': 'The share of time that a motor runs under load.', 'Thermal resistance': 'The temperature rise per watt.' },
        'Add the peak and the average power of every part and size the supply for the peak with margin. Motor heating depends on the root mean square of the current, which is higher than the average for a cycle with short strong pulses. A motor with 1.2 ohm winding at 2 amperes RMS dissipates 4.8 watts, and with a thermal resistance of 10 degrees per watt it rises 48 degrees, which may exceed its limit. A fuse protects against a short circuit, not against slow overheating.', 'The sample computes RMS current, heating and the supply size for a duty cycle.',
        `
import numpy as np
cycle = [(0.5, 3.0), (1.0, 0.5), (0.5, 0.0), (1.0, 1.5)]       # (seconds, amps)
T = sum(t for t, _ in cycle); i_rms = (sum(t * i * i for t, i in cycle) / T) ** 0.5; i_avg = sum(t * i for t, i in cycle) / T
R, theta, amb = 1.2, 10.0, 30
P = i_rms ** 2 * R
print("average:", round(i_avg, 2), "A | RMS:", round(i_rms, 2), "A | heating:", round(P, 2), "W | winding temperature:", round(amb + P * theta, 1), "C")
loads_w = {"motors peak": 70, "controller": 4, "sensors": 2, "driver losses": 8}
print("peak supply power:", sum(loads_w.values()), "W -> choose >=", round(sum(loads_w.values()) * 1.3), "W supply")
`, ['Compute the winding temperature of a motor under your own duty cycle and decide whether you need cooling.', 'You compare it with a limit of 100 C.'],
        [['A current of 2 A RMS in 1.2 ohm gives how many W?', 4.8, 0.01, '2 ** 2 * 1.2', 'I squared R.'], ['4.8 W with 10 C per W gives how many C of rise?', 48, 0, '4.8 * 10', 'Power times thermal resistance.'], ['Why is RMS current used for heating?', 'Heat depends on the square of current', 'It is smaller', 'It is easier', 'Pulses count more than their average.']],
        { tools: ['python'], skills: ['Power budget', 'Thermal calculation'], example: 'A robot runs for ten minutes and a motor overheats, because the average current looked fine and the RMS current was twice as large.', resources: { 'ocw-circuits': 'Review power in circuits', 'ocw-circuits-labs': 'See lab practices' } }),
    ]),
    lvl('You can make a machine safe, test it with a digital twin and manage the project.', [
      m('machine-safety', 'Machine safety and risk assessment', 'Machines can injure people, so safety is designed in with a documented risk assessment and independent protective functions.', ['Identify hazards of a machine', 'Estimate risk and choose measures', 'Describe emergency stops and guards'], { 'Hazard': 'A source of possible harm.', 'Risk': 'The combination of the severity of harm and the likelihood that it happens.', 'Interlock': 'A device that prevents a machine from running when a guard is open.' },
        'List the hazards: moving parts, crushing, heat, electricity and unexpected start. Rate the severity and the likelihood and reduce risk in a fixed order: remove the hazard by design, add guards and protective devices, and only then use warnings and training. An emergency stop must work independently of the normal software, usually by cutting power to the actuators with a hardware circuit. Rules and standards differ by country, so a certified safety engineer must approve real machines. This module teaches the way of thinking.', 'The sample scores hazards and ranks them.',
        `
hazards = [("crushing at the joint", 4, 3), ("hot motor surface", 2, 4), ("unexpected start after fault", 5, 2), ("loose wire contact", 3, 2)]    # severity 1-5, likelihood 1-5
for name, s, l in sorted(hazards, key=lambda h: -h[1] * h[2]): print(f"{name:30} severity {s} x likelihood {l} = risk {s * l:2} ->", "reduce by design now" if s * l >= 12 else "guard or label")
`, ['Write a risk table for a small robot arm with five hazards, a measure for each and the residual risk.', 'You apply the order of measures.'],
        [['Severity 4 and likelihood 3 give what risk score?', 12, 0, '4 * 3', 'Multiply the two.'], ['What is the first measure to reduce risk?', 'Remove the hazard by design', 'Add a warning label', 'Train the user', 'Design out the hazard first.'], ['What should an emergency stop not depend on?', 'The normal software alone', 'A red button', 'Power', 'It must work if the software fails.']],
        { tools: ['python'], skills: ['Risk assessment', 'Safety design'], example: 'A student robot restarts by itself after a fault is cleared, which would have injured someone if it had not been caught in testing.', resources: { 'aac-plc': 'See safety in PLC systems', 'inductive-university': 'See industrial safety concepts' } }),
      m('digital-twin-testing', 'Digital twins and testing', 'A simulation of the machine lets you test control and fault cases before the real machine exists.', ['Build a test plan with simulation levels', 'Run fault injection', 'Compare simulation with the real machine'], { 'Digital twin': 'A simulation model that tracks a real machine.', 'Fault injection': 'Adding failures on purpose to test the response.', 'Hardware in the loop': 'Testing real controller hardware against a simulated machine.' },
        'Test in levels: the model alone, the control code against the model, the real controller against the model, and finally the real machine at reduced speed. Inject faults such as a sensor that sticks, a motor that stalls or a lost message, and check that the machine reaches its safe state. Compare the simulation with measurements, and update the model when they differ. Tools such as Webots provide ready simulations of robots.', 'The sample injects sensor faults into a control loop and checks the safe stop.',
        `
def run(fault=None):
    pos, v, safe = 0.0, 0.0, False
    for k in range(400):
        meas = pos if not (fault == "stuck" and k > 100) else 0.5          # sensor sticks at 0.5
        err = 1.0 - meas; u = 4 * err; v += (u - v) * 0.05; pos += v * 0.01
        if abs(pos - meas) > 0.3 or abs(v) > 5: safe = True; break          # plausibility check -> safe stop
    return round(pos, 2), safe, k
print("no fault:", run()); print("stuck sensor:", run("stuck"))
`, ['Write a fault list of six faults for a machine and the expected reaction of each, and check two by simulation.', 'You report the result.'],
        [['Four test levels: how many steps come before the real machine?', 3, 0, '4 - 1', 'Model, code and controller.'], ['What is fault injection?', 'Adding failures on purpose', 'Giving a medicine', 'Cleaning code', 'It tests the response to faults.'], ['Why compare the twin with the machine?', 'To correct the model', 'To make a poster', 'To waste time', 'Differences show model errors.']],
        { tools: ['python'], skills: ['Simulation testing', 'Fault injection'], example: 'A fault injection test shows that a stuck encoder makes a robot arm run away, and a plausibility check is added before the machine is built.', resources: { webots: 'Run robot simulations', 'px4': 'See simulation in the loop for drones', 'ros2-docs': 'See simulation tools for robots' } }),
      m('project-management-integration', 'Integration and project management', 'Most mechatronic projects fail at the interfaces between disciplines, so planning and documentation matter.', ['Define interfaces between parts', 'Plan integration steps and tests', 'Write documentation that others can use'], { 'Interface': 'The agreed connection between two parts, with signals, units and limits.', 'Integration': 'Joining parts and testing that they work together.', 'Bill of materials': 'The list of all parts with quantities.' },
        'Write down every interface: the connector, the voltage, the signal type, the timing and the units. Integrate in small steps and test after each, starting with the power, then one actuator, then sensors, then control. Keep a bill of materials, wiring diagrams, parameters and the test results under version control. A short risk register lists what could go wrong and who acts, and a schedule with margin avoids the usual overrun.', 'The sample checks interfaces for mismatched voltage or units.',
        `
interfaces = [("controller out", "5V PWM", "driver in", "3.3V logic"), ("encoder", "5V quadrature", "controller in", "3.3V logic"), ("driver", "12V", "motor", "12V"), ("sensor", "0-10V", "ADC", "0-3.3V")]
for a, va, b, vb in interfaces: print(f"{a:14} -> {b:14}", "ok" if va.split("V")[0] == vb.split("V")[0] or va == vb else f"MISMATCH ({va} vs {vb}): add level shifting or a divider")
`, ['Write an interface table for your own project with at least eight signals and their limits.', 'Mismatches are marked.'],
        [['A schedule of 10 weeks with 30 percent margin is how many weeks?', 13, 0, '10 * 1.3', 'Add the margin.'], ['Where do projects usually fail?', 'At interfaces between disciplines', 'In the font', 'In the name', 'Parts built by different people meet there.'], ['What should be under version control?', 'Code, parameters and documents', 'Only the case', 'Nothing', 'They change and must be tracked.']],
        { tools: ['python', 'git'], skills: ['Integration', 'Documentation'], example: 'A project connects a 5 V sensor to a 3.3 V input, which damages the controller in the first test.', resources: { 'ocw-technical-communication': 'Practise technical documents', 'fe-mechanical-spec': 'See the exam topics for mechanical engineers', 'fe-other-spec': 'See the topics for other disciplines' } }),
    ], [proj('mechatronics-capstone', 'A complete mechatronic machine design with simulation and a safety case', 'Design a small automated machine such as a pick-and-place unit: requirements, motor and gear selection, a model and controller, a state machine with a safe stop, a power and thermal budget, a risk assessment, a simulated test with faults and a documented bill of materials.', 'It is the capstone that joins mechanics, electronics, control and software.', ['Integration', 'Safety', 'Simulation'], ['python', 'freecad'],
      ['Write the requirements: Speed, accuracy, load, safety and cost.', 'Select the components: Motor, gearbox, sensors and driver with calculations.', 'Model and control: A simulation with a tuned controller and an estimator.', 'Design the machine logic: States, interlocks and a safe stop.', 'Check power and heat: RMS currents, temperature rise and the supply size.', 'Test and document: Fault injection, risk table, interface list and bill of materials.'], ['The design package', 'The simulation results', 'The safety and test documents'], 'Requirements are met in simulation, faults lead to a safe state and every calculation can be checked.',
      [['Requirements met in simulation', 25, 'Data shown.'], ['Component selection justified', 25, 'Margins stated.'], ['Safety case is credible', 25, 'Hazards and measures.'], ['Documentation is complete', 25, 'Interfaces and BOM.']], ['No margins', 'No test of the fault path'], ['Build a prototype'], 'Publish the package without private data.', 'Explain your riskiest assumption.', 'Python and FreeCAD.')]),
  ],
};
