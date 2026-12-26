export default {
  goal: 'Design and test a feedback controller for a motor, calculate fault currents and voltage profiles of a small network in per-unit values, and design a switching converter with a checked efficiency.',
  modules: [
    {
      key: 'feedback-control',
      title: 'Design a speed controller and test it in simulation',
      why: 'Almost every motor, converter and grid device has a loop that measures a value and corrects it, and a bad loop oscillates or never reaches its target.',
      hours: 9,
      after: ['motors-generators', 'signals-spectra'],
      objectives: ['Build a first-order model of a direct-current motor from its constants', 'Predict the steady-state error of proportional control', 'Tune a PI controller by cancelling the plant time constant', 'Explain how sampling delay limits the gain'],
      topics: ['Plant model', 'Transfer function', 'Proportional control', 'PI control', 'Step response', 'Sampling delay'],
      terms: {
        'Plant': 'The part of the system that you control, for example a motor with its load.',
        'Setpoint': 'The value that you want the output to reach, for example a speed.',
        'Error': 'The setpoint minus the measured value.',
        'Transfer function': 'A formula that gives the output of a linear system divided by its input, as a function of s.',
        'Integral action': 'A part of the controller that sums the error over time and removes a constant error.',
        'Overshoot': 'The amount by which the output goes beyond the setpoint, as a share of the setpoint.',
      },
      lesson: [
        ['A model of the motor', [
          'You need a model before you can design a loop. For the direct-current motor of the earlier module, the voltage equation is V = k x w + R x I, and the torque equation is J x dw/dt = k x I, if no load torque acts. Insert I and you get a first-order equation. The speed rises exponentially toward V / k.',
          'The gain is K = 1 / k. The time constant is tau = J x R / k x k. For k = 0.05, R = 0.8 ohm and a rotor inertia of 0.0002 kg m², the program gives K = 20 rad/s per volt and tau = 64 ms. So 24 V give 480 rad/s without load, which is about 4,584 rpm. The transfer function is G(s) = 20 / (0.064 s + 1).',
        ], { lang: 'python', code: `
import math
k, r, j = 0.05, 0.8, 2e-4          # V s/rad, ohm, kg m2
gain = 1 / k
tau = j * r / k ** 2
print(f"gain {gain:.0f} rad/s per volt, time constant {tau * 1000:.0f} ms")
print(f"24 V gives {gain * 24:.0f} rad/s = {gain * 24 * 60 / (2 * math.pi):.0f} rpm")
` }],
        ['Proportional control leaves an error', [
          'A proportional controller sets the voltage to Kp times the error. Close the loop, and the speed settles where the error is just large enough to produce the voltage that holds the speed. With a loop gain Kp x K = 4, the final speed is only 4 / (1 + 4) = 80% of the setpoint.',
          'More gain reduces the error but never removes it: a loop gain of 10 gives 91%. A larger gain also makes the loop faster, because its time constant becomes tau / (1 + Kp x K). The program uses the library python-control and prints the final value and the settling time for three gains. With a real load the error grows, since the motor needs a voltage to carry the load.',
        ], { lang: 'python', code: `
import control
plant = control.tf([20], [0.064, 1])
for kp in (0.05, 0.2, 0.5):
    info = control.step_info(control.feedback(kp * plant, 1))
    print(f"Kp {kp}: loop gain {kp * 20:4.1f}, final {info['SteadyStateValue']:.3f},",
          f"settles in {info['SettlingTime'] * 1000:.0f} ms")
` }],
        ['Integral action removes the error', [
          'A PI controller adds a term that sums the error. As long as an error exists, the sum grows and the voltage keeps rising. It stops only when the error is zero. So the final error is zero for a constant setpoint and a constant load.',
          'A simple way to tune it is to choose the integral time equal to the plant time constant, Ti = tau. The plant pole is then cancelled. The loop becomes an integrator with a gain, and the closed loop behaves like a first-order system with the time constant tau / (Kp x K). For a loop gain of 3 you take Kp = 3 / 20 = 0.15 V per rad/s and Ki = Kp / tau = 2.34. The program shows no overshoot, a final value of 1.000 and a settling time of 85 ms.',
        ], { lang: 'python', code: `
import control
plant = control.tf([20], [0.064, 1])
kp = 3 / 20
ki = kp / 0.064
pi = control.tf([kp, ki], [1, 0])
info = control.step_info(control.feedback(pi * plant, 1))
print(f"Kp {kp:.2f}, Ki {ki:.2f}, final {info['SteadyStateValue']:.3f}")
print(f"overshoot {info['Overshoot']:.1f}%, settles in {info['SettlingTime'] * 1000:.0f} ms")
` }],
        ['Delay limits the gain', [
          'Every real loop has a delay: the sensor, the calculation and the update of the output. In a digital controller with a sample time of 5 ms, the output of this step reaches the motor one step later. The earlier design assumed no delay. With a delay, a high gain turns correction into amplification, and the speed oscillates with growing size.',
          'The program simulates the plant and the PI controller sample by sample, with one step of delay. A loop gain of 3 settles without overshoot. A gain of 10 overshoots by about 77%, and a gain of 30 is unstable. The designer must choose the gain so that the loop is fast enough and has a safe margin. Test the margin in simulation, never on the real machine first.',
        ], { lang: 'python', code: `
import numpy as np
k_plant, tau, ts = 20, 0.064, 0.005
a = np.exp(-ts / tau)
b = k_plant * (1 - a)
for loop_gain in (3, 10, 30):
    kp = loop_gain / k_plant
    ki = kp / tau
    w = integral = u_old = 0.0
    peak = 0.0
    for _ in range(200):
        error = 1 - w
        integral += error * ts
        u = kp * error + ki * integral
        w = a * w + b * u_old          # the output of the last step acts now
        u_old = u
        peak = max(peak, w)
    print(f"loop gain {loop_gain:2}:", "unstable" if abs(w) > 2 else f"overshoot {peak - 1:.0%}")
` }],
        ['What a real controller needs besides the gains', [
          'The supply limits the voltage to 24 V, and the current may need a limit as well. If the controller asks for more than the supply gives, the sum of the error keeps growing while the output stays at its limit. This is windup, and the speed then overshoots for a long time. Stop the sum while the output is at the limit.',
          'Measure the real plant before you trust the model. Apply a voltage step and record the speed. The time to reach 63% of the final value gives tau. Tune with a loop gain that is well below the one where the delay makes the loop ring. This work, with Python or Octave, is what a control engineer does before a motor starts.',
        ]],
      ],
      example: 'A conveyor drive overshoots whenever the belt is loaded, and the operator reduces the setpoint by hand. The engineer finds that the integral time is far too short for the load. Setting Ti to the time constant of the motor ends the oscillation.',
      resources: {
        'python-control': 'Read the part on the step response and on feedback, and repeat the programs of this lesson with a different plant.',
        'ocw-feedback-control': 'Look at the laboratory assignments and note how they connect a model, a simulation and a measurement.',
      },
      exercises: [
        ['A motor has k = 0.04 V s/rad, R = 1.2 ohm and J = 0.0003 kg m². Find the gain and the time constant.', 'The gain is 25 rad/s per volt and the time constant is 225 ms.'],
        ['Use the proportional program with the plant of exercise 1. Find the final value for a loop gain of 5, and the time constant of the closed loop.', 'The final value is 5 / 6 = 83%. The time constant is 225 / 6 = 37.5 ms.'],
        ['Design a PI controller for the plant of exercise 1 with a loop gain of 4. Give Kp and Ki and the expected settling time.', 'Kp = 0.16 and Ki = 0.71. The closed-loop time constant is 56 ms, so the settling is about 4 times that, 225 ms.', 'The closed loop time constant is tau divided by the loop gain.'],
        ['In the delay program change the sample time to 20 ms. Find which loop gains still work.', 'With the longer step, even a loop gain of 3 loses its margin. Try 1, 2 and 3 and note the largest gain without overshoot above 10%.'],
      ],
      tools: ['python', 'octave'],
      skills: ['Plant modelling', 'PI tuning', 'Step response', 'Control simulation'],
      quiz: [
        { q: 'A plant has K = 20 and a proportional controller with Kp = 0.2. What is the final value of a unit step in closed loop?', n: 0.8, tol: 0.005, unit: '', calc: '4 / (1 + 4)', why: 'The loop gain is 4, so the final value is 4 / (1 + 4) = 0.8. The error is 20% of the setpoint.' },
        { q: 'A motor has k = 0.1 V s/rad, R = 2 ohm and J = 0.001 kg m². What is its time constant?', n: 0.2, tol: 0.002, unit: 's', calc: '0.001 * 2 / 0.1 ** 2', why: 'tau = J x R / (k x k) = 0.002 / 0.01 = 0.2 s. Using k once instead of squared would give 0.02 s.' },
        { q: 'A PI controller with Ti = tau is used, and the loop gain is 5. What is the time constant of the closed loop if tau = 100 ms?', n: 20, tol: 0.2, unit: 'ms', calc: '100 / 5', why: 'The plant pole is cancelled, so the closed loop is first order with tau divided by the loop gain, which is 20 ms.' },
        { q: 'A speed loop works well in the simulation, but the real motor oscillates at the same gain. What is the most likely cause?', a: ['A delay in the sensor or the controller that the model lacks', 'The setpoint is too small for the controller to see', 'The integral term has made the final error too large'], why: 'Delays add phase lag and turn correction into amplification at a high gain. The simple model had none, so it showed a safe loop.' },
        { q: 'The output of a PI controller sits at its limit for several seconds while the error stays. What do you expect after the error disappears?', a: ['A long overshoot, because the sum of the error has grown too large', 'An immediate return to the setpoint with no overshoot', 'A permanent error, since the sum is reset to zero by the limit'], why: 'This is windup. The integral kept growing during saturation and must be emptied by an opposite error. Stop the sum while the output is limited.' },
      ],
      projects: ['dc-motor-speed-loop'],
      completion: ['You derive the gain and the time constant of a motor from its constants', 'You tune a PI controller and show the step response without overshoot in a simulation', 'You scored at least 70% in the assessment'],
      bridge: 'A controller needs a power supply to act on, so next you turn to the network itself, starting with a way of comparing quantities at different voltages.',
      replaces: ['ee-m2'],
    },
    {
      key: 'per-unit-faults',
      title: 'Calculate fault currents in per-unit values',
      why: 'The breakers, cables and busbars of every substation are chosen against the largest fault that can happen, and per-unit values make this calculation clear.',
      hours: 8,
      after: ['transformers', 'cable-sizing'],
      objectives: ['Choose a base power and base voltage and calculate base current and base impedance', 'Convert transformer, line and grid data to per-unit values', 'Calculate the three-phase fault current at a bus', 'Select a breaking capacity from the result'],
      topics: ['Per-unit system', 'Base values', 'Change of base', 'Short-circuit power of the grid', 'Three-phase fault', 'Breaking capacity'],
      terms: {
        'Per-unit value': 'A quantity divided by its base value, so that it becomes a plain number such as 0.95.',
        'Base value': 'A reference size that you choose, such as 1 MVA or 11 kV, and use to divide quantities.',
        'Short-circuit power': 'The apparent power that a source would deliver into a three-phase fault, equal to the voltage times the fault current.',
        'Fault level': 'The largest short-circuit current that can occur at a point of the network.',
        'Breaking capacity': 'The highest short-circuit current that a breaker can interrupt without harm.',
        'Bus': 'A node of the network, such as a busbar in a substation.',
      },
      lesson: [
        ['Why per unit', [
          'A network has many voltage levels: 132 kV, 11 kV, 400 V. A transformer of 400 kVA has an impedance of 4.5% on its own base, but the ohm values on its two sides differ by the square of the turns ratio. Calculating in ohms means converting at every transformer, and mistakes enter.',
          'In the per-unit system you divide every quantity by a base. If you choose one base power for the whole network and base voltages that follow the transformer ratios, the transformer has the same per-unit impedance on both sides. Then there is no conversion at all. The result is a plain number that you can compare with experience: a voltage of 0.95 is 5% low everywhere.',
        ]],
        ['Choose bases and convert', [
          'Take a base power of 1 MVA and base voltages of 11 kV and 0.4 kV. The base impedance is voltage squared divided by power. On the 11 kV side it is 11 x 11 / 1 = 121 ohm. The base current at 0.4 kV is 1 MVA / (1.732 x 0.4 kV) = 1.443 kA.',
          'A line of 5 km with 0.3 + j0.35 ohm per km has 1.5 + j1.75 ohm. In per-unit values this is (1.5 + j1.75) / 121 = 0.0124 + j0.0145. A transformer of 400 kVA with 4.5% is on another base. Its value on the 1 MVA base is 0.045 x (1 / 0.4) = 0.1125. You multiply by the ratio of the new base power to its own rating.',
        ]],
        ['The grid as a source', [
          'The utility gives the short-circuit power of the grid at the connection, for example 150 MVA. This is the power that the grid would deliver into a fault. On a base of 1 MVA, the grid impedance is 1 / 150 = 0.00667. It is nearly all reactance, so you write it as j0.00667.',
          'A strong grid has a large short-circuit power and a small impedance. A weak grid, like the end of a long rural line, has a small short-circuit power. It gives a small fault current, but it also gives a big voltage drop when a motor starts. Both numbers matter, and per-unit values show them at once.',
        ]],
        ['The fault current at the low-voltage bus', [
          'With a short circuit at the 0.4 kV bus, the current is limited by the series sum of grid, line and transformer. The program adds the three impedances. Take the transformer with a resistance of 1.2% on its own base, so 0.03 on the new base. The total is 0.0424 + j0.1295, which has a size of 0.1363 per unit.',
          'The fault current is 1 per unit divided by 0.1363 = 7.34 per unit. The base current is 1.443 kA, so the fault current is 10.6 kA. If the grid were infinitely strong, the transformer alone would allow 577 / 0.045 = 12.8 kA. The line and the grid reduce the value by one sixth. A breaker at this bus must be able to interrupt more than 10.6 kA.',
        ], { lang: 'python', code: `
import math
base_mva, kv_hv, kv_lv = 1.0, 11.0, 0.4
z_base_hv = kv_hv ** 2 / base_mva
grid = 1j * base_mva / 150                   # 150 MVA short-circuit power
line = 5 * (0.3 + 0.35j) / z_base_hv         # 5 km of line at 11 kV
z_t, r_t = 0.045 / 0.4, 0.012 / 0.4          # 400 kVA transformer on a 1 MVA base
trafo = complex(r_t, math.sqrt(z_t ** 2 - r_t ** 2))
total = grid + line + trafo
i_base = base_mva / (math.sqrt(3) * kv_lv)   # kA at 0.4 kV
print(f"Z total {total.real:.4f} + j{total.imag:.4f} = {abs(total):.4f} pu")
print(f"fault current {i_base / abs(total):.1f} kA, base current {i_base:.3f} kA")
` }],
        ['Using the result', [
          'The calculation gives the largest current for a three-phase fault, which is the usual case for choosing devices. A breaker has a rated breaking capacity, and it must exceed the fault level at its position. If the result is 10.6 kA, a device rated at 10 kA is not enough. You take the next larger step of the maker.',
          'The result is a first estimate. Motors that run during the fault also feed current into it, and faults between one phase and earth need extra methods. Real studies use software and are signed by a licensed engineer. Your task is to understand the method and to catch an impossible value, such as a fault level of 50 kA at the end of a thin rural line.',
        ]],
      ],
      example: 'A factory doubles its transformer from 400 to 800 kVA. The fault level on the new low-voltage bus rises beyond the rating of the old breakers, and the engineer finds this in a short per-unit study before the new transformer is ordered.',
      resources: {
        'fe-electrical-spec': 'Look at the outline for the topics on per-unit systems and fault analysis, and check what a student is expected to calculate.',
        'nptel-courses': 'Search for a course on power system analysis and find the lectures on the per-unit system and on fault calculation.',
      },
      exercises: [
        ['A transformer of 250 kVA with uk = 4% is used on a base of 1 MVA. Find its per-unit impedance on this base.', '0.04 x (1,000 / 250) = 0.16 per unit.'],
        ['A grid has a short-circuit power of 300 MVA at 11 kV. Find its per-unit impedance on a base of 1 MVA and the fault current at 11 kV, with a base current of 52.5 A.', 'The impedance is 0.00333, and the fault current is 1 / 0.00333 x 52.5 A = 15.7 kA.'],
        ['Change the program to a line of 2 km and a transformer of 630 kVA, with 4.0% and a resistance of 1.0%. Find the new fault current.', 'The transformer is 0.0635 on the new base, and the fault level at 0.4 kV rises to about 20 kA.'],
        ['A breaker has a rated breaking capacity of 15 kA. Is it enough for the result of the lesson? And what would you check next?', 'Yes, since 10.6 kA is less than 15 kA, if the data hold. Then check the motors that feed the fault, and the data of the grid.'],
      ],
      tools: ['python'],
      skills: ['Per-unit calculation', 'Fault current estimation', 'Breaker selection', 'Network data handling'],
      quiz: [
        { q: 'A base power of 5 MVA and a base voltage of 11 kV are chosen. What is the base impedance?', n: 24.2, tol: 0.1, unit: 'ohm', calc: '11 ** 2 / 5', why: 'The base impedance is the voltage squared divided by the power: 121 / 5 = 24.2 ohm.' },
        { q: 'A transformer of 2 MVA has uk = 6%. What is its impedance in per-unit on a base of 10 MVA?', n: 0.3, tol: 0.005, unit: 'pu', calc: '0.06 * 10 / 2', why: 'You multiply by the ratio of the new base to the rating: 0.06 x 10 / 2 = 0.3. Dividing instead would give 0.012.' },
        { q: 'The total impedance up to a fault is 0.2 per unit on a base of 1 MVA at 0.4 kV (base current 1.443 kA). What is the fault current?', n: 7.2, tol: 0.05, unit: 'kA', calc: '1.443 / 0.2', why: 'The fault current is 1 per unit divided by 0.2 = 5 per unit. Multiplied by the base current of 1.443 kA, this is 7.2 kA.' },
        { q: 'A new line connects a village to a weak grid of 20 MVA at 11 kV. What does the weak grid mean for a motor start in the village?', a: ['A large voltage dip, but also a low fault current', 'A small voltage dip, but a very high fault current', 'No effect, since the grid is far from the village'], why: 'A small short-circuit power means a high source impedance. Any current, such as a motor start, makes a large drop across it. The fault current is also small for the same reason.' },
        { q: 'You find a fault level of 4 kA at a bus, and the breaker there has a breaking capacity of 3 kA. What do you do?', a: ['Choose a breaker of a higher rating, because it cannot interrupt this fault', 'Keep it, since a fault is a rare event for a breaker', 'Add a fuse of 3 A behind the breaker to reduce the current'], why: 'A breaker that cannot interrupt the fault may explode or stay closed. Rated values are limits, and the result must stay within them.' },
      ],
      projects: ['village-feeder-study'],
      completion: ['You convert transformer, line and grid data to a common base', 'You calculate a three-phase fault current at a bus and pick a breaking capacity', 'You scored at least 70% in the assessment'],
      bridge: 'Faults show the worst case. In normal operation the question is what voltages the customers get, and that is the load flow.',
      replaces: [],
    },
    {
      key: 'load-flow',
      title: 'Calculate the voltage profile of a feeder',
      why: 'Utilities must keep customers within a voltage band, and they find the weak points by calculating the flow of power before complaints arrive.',
      hours: 9,
      after: ['per-unit-faults', 'ac-power-factor'],
      objectives: ['Estimate the voltage drop of a line from active and reactive power', 'Solve a radial feeder by the forward and backward sweep in Python', 'Compare losses and voltages for a reactive compensation', 'Describe what a load-flow program such as pandapower does'],
      topics: ['Power balance', 'Slack bus', 'Voltage drop formula', 'Forward-backward sweep', 'Losses', 'Compensation'],
      terms: {
        'Load flow': 'The calculation of all bus voltages and line flows from the given loads and generation.',
        'Slack bus': 'The bus with a fixed voltage that delivers whatever power is missing in the calculation, usually the substation.',
        'Radial feeder': 'A network without loops, in which power flows from the source to the end along one path.',
        'Constant-power load': 'A load that takes the same power whatever its voltage is.',
        'Voltage band': 'The range around the nominal voltage that customers must receive, often plus and minus 5 or 10%.',
        'Reactive compensation': 'A capacitor or similar device that supplies reactive power near the load.',
      },
      lesson: [
        ['The voltage drops with P and Q', [
          'A line with resistance R and reactance X carries the power P + jQ at the voltage V. The drop is nearly (R x P + X x Q) / V. In per unit, with a voltage near 1.0, it is R x P + X x Q. The reactive power has an effect through the reactance, which is large in overhead lines.',
          'Take one section of 11 kV with 1.0 + j0.76 ohm and a load of 500 kW at a power factor of 0.9, so Q is 242 kvar. The drop is (1.0 x 0.5 + 0.76 x 0.242) MW-ohm / 11 kV = (0.5 + 0.184) / 11 = 0.062 kV, or 0.56%. A power factor of 1 would give 0.45%. This is why compensation near the load lifts the voltage.',
        ]],
        ['A feeder as a table of numbers', [
          'Picture a village feeder from a substation: three sections of 3, 2 and 2 km, with 0.5 + j0.38 ohm per km at 11 kV. Three loads sit at the ends of the sections: 500 kW at 0.9, 400 kW at 0.85 and 700 kW at 0.8, all lagging. The substation holds 1.0 per unit. What do the customers at the end receive?',
          'The loads are constant-power loads, so the current depends on the voltage, and you cannot solve it in one step. The forward and backward sweep does it by iteration. First assume 1.0 everywhere. Calculate the currents from the loads and add them backward from the end. Then calculate the voltages forward from the substation. Repeat until the voltages stop changing.',
        ]],
        ['The sweep in Python', [
          'The program defines one function, so that the same feeder can be run with and without a capacitor. A capacitor is a load with negative reactive power. It prints the voltage at each bus and the loss in the line.',
          'Without a capacitor, the voltage at the end falls to 0.945 per unit, which is 10.39 kV, below the limit of 0.95. The loss is 72.6 kW, which is 4.5% of the 1,600 kW of load. With a bank of 600 kvar at the end bus, the end voltage rises to 0.959 and the loss falls to 52.0 kW. One cheap device cures both problems.',
        ], { lang: 'python', code: `
import numpy as np, math
def feeder(caps_kvar):
    loads = [(500, 0.9), (400, 0.85), (700, 0.8)]      # kW and power factor
    s = [p / 1e3 * (1 + 1j * math.tan(math.acos(f))) - 1j * c / 1e3
         for (p, f), c in zip(loads, caps_kvar)]        # per unit on 1 MVA
    z = [km * (0.5 + 0.38j) / 121 for km in (3, 2, 2)]  # per unit, 121 ohm base
    v = np.ones(4, complex)
    for _ in range(30):
        i, cur = [0, 0, 0], 0
        for k in (2, 1, 0):
            cur += np.conj(s[k] / v[k + 1])
            i[k] = cur
        for k in range(3):
            v[k + 1] = v[k] - z[k] * i[k]
    return abs(v), sum(abs(i[k]) ** 2 * z[k].real for k in range(3)) * 1000
for caps in ((0, 0, 0), (0, 0, 600)):
    v, loss = feeder(caps)
    print("caps", caps, "voltages", np.round(v, 3), f"loss {loss:.1f} kW")
` }],
        ['What the standard program does', [
          'For networks with loops, the sweep does not work, and engineers use Newton-Raphson methods. The Python package pandapower solves them. You describe buses, lines and loads in a table and call one function. The listing shows the first line and the first load of this feeder. It needs the package, so it is shown and not run here.',
          'Use a package for real work, and use your own sweep to check it on a small case. If both agree, you trust the larger network. If they differ, look first at the units of the line data, then at the sign of the reactive power. A load flow also needs good data. A wrong conductor type in the table gives a result that looks right and is wrong.',
        ], { lang: 'python', run: false, code: `
import pandapower as pp
net = pp.create_empty_network()
b0 = pp.create_bus(net, vn_kv=11.0)
b1 = pp.create_bus(net, vn_kv=11.0)
pp.create_ext_grid(net, bus=b0, vm_pu=1.0)
pp.create_line_from_parameters(net, b0, b1, length_km=3, r_ohm_per_km=0.5,
                               x_ohm_per_km=0.38, c_nf_per_km=0, max_i_ka=0.3)
pp.create_load(net, bus=b1, p_mw=0.5, q_mvar=0.242)
pp.runpp(net)
print(net.res_bus.vm_pu)
` }],
        ['From calculation to a decision', [
          'A load flow answers questions before work begins. Where does the voltage fall below the limit? How large are the losses? What does a capacitor or a thicker conductor change? In the example, 600 kvar saved about 20 kW of loss. Over a year of 8,760 hours at an average load that is a lot of energy, but the real saving depends on the load curve.',
          'A real study repeats the calculation for the peak and for the minimum load. At low load a capacitor can push the voltage too high, as the power factor module warned. The work of a utility engineer is to find a setting that works in every case, and to check it with measurements on site.',
        ]],
      ],
      example: 'Farmers at the end of a long rural feeder complain that their pumps burn out in the evening. A load-flow study shows 0.90 per unit at the end bus during the peak, and a capacitor and a new conductor on the first section bring it to 0.96.',
      resources: {
        'pandapower': 'Read the getting-started pages, and rebuild the three-section feeder of this lesson with its table of buses and lines.',
        'nptel-courses': 'Look for lectures on load-flow analysis, and compare the Gauss-Seidel and Newton-Raphson methods that they present.',
      },
      exercises: [
        ['A line of 1.2 + j0.9 ohm carries 800 kW at 0.85 lagging at 11 kV. Estimate the voltage drop in volt and percent.', 'Q = 496 kvar. The drop is (1.2 x 0.8 + 0.9 x 0.496) / 11 = 0.128 kV, or 1.2%.'],
        ['Run the program with the capacitor at the middle bus (0, 600, 0) and compare the end voltage with the other two cases.', 'The end voltage lies between the two earlier results, and the loss is a little higher than for a capacitor at the end.'],
        ['Raise all loads by 20% (multiply kW by 1.2) and find the end voltage without a capacitor.', 'The end voltage falls below 0.93 per unit, so the problem grows faster than the load.'],
        ['Use a conductor with half the resistance and reactance (0.25 + j0.19 ohm per km). What is the end voltage and loss without a capacitor?', 'The end voltage is about 0.972 per unit, and the loss is about 36 kW.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Load flow', 'Voltage drop estimation', 'Loss calculation', 'Network modelling'],
      quiz: [
        { q: 'A line of 2 + j1.5 ohm carries 1 MW and 0.4 Mvar at 11 kV. Estimate the voltage drop.', n: 0.236, tol: 0.003, unit: 'kV', calc: '(2 * 1.0 + 1.5 * 0.4) / 11', why: 'The drop is (R x P + X x Q) / V = (2.0 + 0.6) / 11 = 0.236 kV, which is 2.1% of 11 kV.' },
        { q: 'A feeder carries 400 A and has a resistance of 1.5 ohm per phase. What is the loss in the three phases?', n: 720, tol: 1, unit: 'kW', calc: '3 * 400 ** 2 * 1.5 / 1000', why: 'The loss is 3 x I x I x R = 3 x 160,000 x 1.5 = 720,000 W = 720 kW. Forgetting the factor 3 gives only a third.' },
        { q: 'A capacitor of 300 kvar is placed at the end of a feeder. What is its main effect on the voltage profile?', a: ['It lifts the voltage along the feeder by cutting the reactive current', 'It lowers the voltage at the end, because it adds load', 'It changes nothing, since a capacitor does no real work'], why: 'The capacitor supplies reactive power locally. The line carries less reactive current, so the drop through the reactance gets smaller.' },
        { q: 'A load-flow program for a meshed network finds no solution, but the sweep for the radial part works. What is the most likely reason?', a: ['The input data or the load are too extreme for the network to carry', 'The sweep method is always more accurate than the program', 'The network needs no slack bus for a solution'], why: 'No solution often means that the loads exceed what the network can deliver, or a data error. The sweep may hide this with a very low voltage.' },
        { q: 'A student gets an end voltage of 1.04 per unit on a loaded feeder with no generation. What should be suspected first?', a: ['A sign error of the reactive power or a wrong unit in the line data', 'The load is so small that the line charges the voltage', 'The substation voltage is set to 1.0 and cannot fall'], why: 'Voltage on a loaded passive feeder falls along the line. A rise means a mistake, such as the sign of Q or ohm per km used as ohm.' },
      ],
      projects: ['village-feeder-study'],
      completion: ['You compute a voltage profile with the sweep and judge it against a band', 'You show the effect of a capacitor on voltage and loss with numbers', 'You scored at least 70% in the assessment'],
      bridge: 'Power also needs to be converted from one voltage to another inside devices, and the most common method is a switching converter.',
      replaces: [],
    },
    {
      key: 'buck-converter',
      title: 'Design a buck converter and check it in simulation',
      why: 'Chargers, vehicles and computers lower a voltage with a switching converter, because a linear regulator would turn the difference into heat.',
      hours: 10,
      after: ['rc-rl-transients', 'power-and-heat'],
      objectives: ['Calculate the duty cycle, inductor and capacitor of a buck converter', 'Estimate the losses and the efficiency', 'Simulate the converter in SPICE and read the ripple', 'List what sets the ratings of the inductor, switch and diode'],
      topics: ['Switching', 'Duty cycle', 'Inductor ripple current', 'Output capacitor', 'Losses', 'SPICE simulation'],
      terms: {
        'Buck converter': 'A circuit that makes a lower direct voltage from a higher one by switching and filtering.',
        'Duty cycle': 'The share of each period in which the switch is on.',
        'Switching frequency': 'How many times per second the switch turns on.',
        'Ripple': 'The small variation of a current or voltage at the switching frequency.',
        'Saturation current': 'The current at which an inductor loses most of its inductance.',
        'Continuous conduction': 'The operating mode in which the inductor current never falls to zero.',
      },
      lesson: [
        ['Why a switch beats a resistor', [
          'A linear regulator that makes 5 V from 12 V at 2 A turns (12 - 5) x 2 = 14 W into heat, while the load receives 10 W. Its efficiency is 42%. A buck converter does the same job with an efficiency of about 90%, and the loss is about 1 W. This is the difference between a hot heat sink and a cool board.',
          'The idea is to switch the input on and off quickly. A switch that is fully on or fully off dissipates almost nothing. Then an inductor and a capacitor average the pulses into a smooth voltage. The same principle works in the charger of your phone and in the converter between the battery and the drive of an electric vehicle, with higher voltages.',
        ]],
        ['Duty cycle and inductor current', [
          'In continuous conduction, the output voltage is the duty cycle D times the input voltage, if losses are ignored. For 12 V to 5 V the duty is 5 / 12 = 0.417. During the on time the inductor sees 12 - 5 = 7 V, and its current rises. During the off time it sees -5 V, and the current falls. The current is a triangle around the load current.',
          'The ripple of the inductor current is (Vin - Vout) x D / (L x f). At 100 kHz with 47 µH it is 7 x 0.417 / (47e-6 x 100,000) = 0.62 A. A common aim is 20 to 40% of the load current. For a load of 2 A, the current rises to 2.31 A at its peak, so the inductor must not saturate below that value.',
        ]],
        ['The output capacitor and the numbers', [
          'The capacitor takes the ripple current of the inductor and keeps the output voltage smooth. For an ideal capacitor, the voltage ripple is dI / (8 x f x C). With dI = 0.62 A, f = 100 kHz and C = 22 µF, it is 35 mV. A real capacitor has an equivalent series resistance, and it often adds more ripple than the capacitance itself.',
          'The program collects the design numbers and an estimate of the losses with assumed values: a switch of 50 mohm, a diode of 0.45 V, an inductor resistance of 50 mohm and a transition time of 20 ns. The result is about 92%. Real parts must be read from the data sheets. The estimate shows which loss dominates, here the diode.',
        ], { lang: 'python', code: `
vin, vout, iout, f = 12, 5, 2.0, 100e3
d = vout / vin
l = 47e-6
ripple = (vin - vout) * d / (l * f)
dv = ripple / (8 * f * 22e-6)
print(f"duty {d:.3f}, inductor ripple {ripple:.2f} A, peak {iout + ripple / 2:.2f} A")
print(f"capacitor ripple (ideal) {dv * 1000:.0f} mV")
loss_switch = iout ** 2 * 0.05 * d + vin * iout * 40e-9 / 2 * f
loss_diode = iout * 0.45 * (1 - d)
loss_coil = iout ** 2 * 0.05
total = loss_switch + loss_diode + loss_coil
print(f"losses {total:.2f} W, efficiency {vout * iout / (vout * iout + total):.1%}")
` }],
        ['Check it in SPICE', [
          'The simulation uses a voltage-controlled switch, a Schottky diode, the inductor and the capacitor of the design, and a load of 2.5 ohm, which draws 2 A at 5 V. The gate signal is a pulse of 10 µs with 4.17 µs on time. The program measures the average, maximum and minimum of the output between 2.5 and 3 ms, when the start is over.',
          'The average output is lower than the design value because the diode and the switch drop voltage. The spread between maximum and minimum is the ripple. If the average is 4.8 V instead of 5 V, a real converter corrects this with a feedback loop that changes the duty, the same loop as in the control module. Compare the ripple with the formula, and you know that your model and your calculation agree.',
        ], { lang: 'spice', code: `
Buck converter 12 V to 5 V
Vin in 0 DC 12
Vg g 0 PULSE(0 5 0 10n 10n 4.17u 10u)
S1 in sw g 0 SMOD
D1 0 sw DMOD
L1 sw out 47u
C1 out 0 22u
Rload out 0 2.5
.model SMOD SW(Vt=2.5 Vh=0.1 Ron=0.05 Roff=1Meg)
.model DMOD D(Is=1e-6 N=1.1 Rs=0.05)
.control
tran 0.05u 3m uic
meas tran vavg AVG v(out) FROM=2.5m TO=3m
meas tran vmax MAX v(out) FROM=2.5m TO=3m
meas tran vmin MIN v(out) FROM=2.5m TO=3m
quit
.endc
.end
` }],
        ['Parts and safety', [
          'The ratings follow from the design. The inductor needs a saturation current above the peak of 2.31 A, with margin. The switch and the diode must withstand the input voltage with margin, and the switch must carry the load current. The capacitor needs a voltage rating above 5 V and a low series resistance. Heat from the diode is a first check: 0.5 W is small, but not zero.',
          'Layout matters as much as the values. The loop of the switch, the diode and the input capacitor carries fast current pulses, so keep it small. Switching converters can disturb radios and other circuits. Build only low-voltage converters, with 12 V or less, and never work on converters connected to the mains. Their capacitors can hold a dangerous charge long after switching off.',
        ]],
      ],
      example: 'A solar lamp loses most of its battery energy as heat in a linear regulator that feeds the LED board. A buck converter with 90% efficiency makes the lamp run twice as long on one charge.',
      resources: {
        'qucs-s': 'Build the buck converter in the program with the same values, and compare the transient plot with your numbers.',
        'ocw-circuits': 'Look for the lectures on switching circuits and on the energy in inductors and capacitors, and find the same formulas as in this lesson.',
      },
      exercises: [
        ['Design a buck converter from 12 V to 3.3 V for 1.5 A at 200 kHz with 30% ripple current. Find the duty cycle and the inductor.', 'The duty is 0.275. The ripple is 0.45 A, so L = (12 - 3.3) x 0.275 / (0.45 x 200,000) = 26.6 µH. Choose 27 µH.'],
        ['For the design of exercise 1, find the capacitor for a ripple of 30 mV with an ideal capacitor.', 'C = 0.45 / (8 x 200,000 x 0.03) = 9.4 µF. Choose 22 µF, because a real part loses part of its value and has series resistance.'],
        ['Change the loss program to a switch of 20 mohm and a diode of 0.3 V. What changes in efficiency?', 'The diode loss and the switch loss fall, and the efficiency rises to about 94%.'],
        ['Run the SPICE text with a pulse of 3 µs. What happens to the output? Does it fit with the duty cycle?', 'The average output falls to about 3 V, since it is the duty cycle times the input minus the drops.', 'The on time sets the duty: 3 / 10 = 0.3.'],
      ],
      tools: ['ltspice', 'python'],
      otherTools: ['ngspice or Qucs-S'],
      skills: ['Switching converter design', 'Loss estimation', 'SPICE transient analysis', 'Component ratings'],
      quiz: [
        { q: 'A buck converter lowers 24 V to 6 V and ignores all losses. What is the duty cycle?', n: 0.25, tol: 0.002, unit: '', calc: '6 / 24', why: 'The output is D times the input, so D = 6 / 24 = 0.25.' },
        { q: 'A converter has Vin = 12 V, Vout = 5 V and L = 33 µH at 150 kHz. What is the inductor ripple current?', n: 0.589, tol: 0.005, unit: 'A', calc: '(12 - 5) * (5 / 12) / (33e-6 * 150e3)', why: 'The duty is 0.4167. The ripple is 7 x 0.4167 / (33e-6 x 150,000) = 2.917 / 4.95 = 0.589 A.' },
        { q: 'A buck converter delivers 5 V at 3 A and loses 1.5 W. What is its efficiency?', n: 90.9, tol: 0.2, unit: '%', calc: '15 / (15 + 1.5) * 100', why: 'Output power is 15 W, and input power is 16.5 W. The efficiency is 15 / 16.5 = 90.9%.' },
        { q: 'A designer picks an inductor whose saturation current equals the load current. What is the risk?', a: ['At the ripple peak the inductor saturates and the current spikes', 'The inductor stores too little energy for the load', 'The output voltage becomes too high for the load'], why: 'The inductor current is the load current plus half the ripple at its peak. If the core saturates there, the inductance collapses and the current rises quickly.' },
        { q: 'The simulation shows an output of 4.8 V against a design of 5.0 V. What is the most likely reason?', a: ['The drops in the switch and the diode were not part of the calculation', 'The inductor is too small to hold the average voltage', 'The simulator has a fault with switches'], why: 'The ideal formula ignores drops. The loop of a real converter changes the duty to correct this. A ripple error would not change the average.' },
      ],
      projects: ['buck-converter-design'],
      completion: ['You calculate duty, inductor and capacitor for a given specification', 'You compare your estimate of the ripple and the average output with a simulation', 'You scored at least 70% in the assessment'],
      bridge: 'You can now convert power inside a device, and the last level puts it together in complete systems with renewable sources, power quality and standards.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'dc-motor-speed-loop', title: 'Tune a speed controller for a small motor in simulation', hours: 16,
      problem: 'A small direct-current motor drives a conveyor and must hold its speed when the load changes. You derive a model from the constants, design a P and a PI controller, test them in a sampled simulation with a voltage limit, and judge how large a gain the delay allows.',
      useCase: 'Every drive engineer builds such a model and tests it in simulation before the first run on a machine, because a bad loop can damage a conveyor.',
      skills: ['Modelling', 'Control design', 'Simulation', 'Technical reporting'], tools: ['python', 'jupyterlab'], otherTools: ['Octave as an alternative to Python'],
      materials: 'A computer with Python and the package python-control. The motor data are given: k = 0.05 V s/rad, R = 0.8 ohm, J = 0.0002 kg m², supply 24 V, current limit 15 A. A load torque of 0.2 N m acts from the time 1 s onward. The sample time of the controller is 5 ms with one step of delay.',
      requires: ['feedback-control', 'motors-generators'],
      steps: [
        ['Derive the model', 'Calculate the gain and the time constant from the constants. Check the no-load speed at 24 V against the formula. Expect 20 rad/s per volt and 64 ms.'],
        ['Simulate the open loop', 'Simulate the speed after a step to 12 V, with and without the load torque, and read the drop in speed that the load causes.'],
        ['Design the P controller', 'Choose three loop gains and simulate the closed loop. Report the final error with and without load.'],
        ['Design the PI controller', 'Choose Ti equal to the time constant and a loop gain of 3. Report the settling time and the overshoot.'],
        ['Add the limits', 'Limit the output voltage to 24 V and the current to 15 A in the sampled simulation. Run a setpoint of 400 rad/s and watch the integral term.'],
        ['Add anti-windup', 'Stop the integration when the output is limited. Compare the overshoot with and without it.'],
        ['Test the delay', 'Increase the loop gain in steps and find the largest gain with an overshoot below 10%, and the gain at which the loop becomes unstable.'],
        ['Write the report', 'Show the plots, state the final controller with its numbers, and write what you would measure on a real motor before using it.'],
      ],
      deliverables: ['The Python program with all simulations', 'Plots of the step responses and the disturbance response', 'A table of gain, overshoot and settling time', 'A report of two pages with the final controller and the limits of the model'],
      expected: 'The model has 20 rad/s per volt and 64 ms. A P controller with a loop gain of 4 leaves an error of 20% without load, and more with the load torque. A PI controller with a loop gain of 3 settles without overshoot in about 85 ms and removes the error after the load step. Without anti-windup, the limited run shows a clear overshoot. The loop with one step of delay becomes unstable near a loop gain of 20.',
      rubric: [
        ['Model', 15, 'Gain and time constant are derived with units and agree with the first simulation'],
        ['P and PI design', 25, 'Both controllers are simulated, and the error of P and the zero error of PI are shown with numbers'],
        ['Limits and windup', 20, 'Saturation is modelled, and the effect of anti-windup is shown on a plot'],
        ['Delay study', 20, 'The largest safe gain is found by experiment and explained'],
        ['Report', 20, 'Clear plots with labelled axes and units, and a list of what to measure on a real machine'],
      ],
      mistakes: ['Tuning with a loop gain that is only safe without delay. Always test with the delay included', 'Letting the integral term grow while the output is limited. The speed then overshoots for seconds', 'Forgetting that the load torque needs a voltage. A P controller then shows a larger error than in the no-load calculation'],
      extensions: ['Add a current loop inside the speed loop and discuss why drives use two loops', 'Add measurement noise to the speed and filter it, then look at the price in delay'],
      documentation: 'List all parameters with units at the top of the program, and print them in the report.',
      portfolio: 'Show one plot with P and PI side by side after the load step, and the plot of the unstable case.',
      interview: 'Explain why you chose Ti equal to the time constant, and what you would check before running the controller on a real motor.',
      safety: 'This is a simulation. A real motor with a controller can spin up suddenly, so test with the load removed, with a limit on current and speed, and with a way to switch the supply off.',
    },
    {
      key: 'village-feeder-study', title: 'Study the voltage and faults of a rural 11 kV feeder', hours: 24,
      problem: 'A rural feeder of 11 kV supplies three villages and farms through a long line. Customers at the end receive too low a voltage in the evening. You calculate the voltage profile, losses and fault levels, test two remedies, and recommend one with numbers.',
      useCase: 'Distribution utilities and their consultants prepare such a study for every complaint of low voltage and before every new connection.',
      skills: ['Load flow', 'Per-unit calculation', 'Fault levels', 'Engineering recommendation'], tools: ['python', 'jupyterlab'], otherTools: ['pandapower as an optional check'],
      materials: 'A computer with Python. The data are given and invented: substation 11 kV, short-circuit power 120 MVA. Five sections of 4, 3, 3, 2 and 2 km with 0.5 + j0.38 ohm per km. Peak loads at the ends of the sections in kW and power factor: 300 at 0.9, 450 at 0.85, 600 at 0.8, 400 at 0.85, 350 at 0.8, all lagging. Each village load is fed through a 11/0.4 kV transformer of 400 kVA with 4.5% and 1.2% resistance. Limit of the voltage: 0.95 per unit.',
      requires: ['per-unit-faults', 'load-flow', 'transformers', 'cable-sizing'],
      steps: [
        ['Set up the data', 'Write the network data in a table with units. Choose a base of 1 MVA and 11 kV, and convert all lines to per-unit values.'],
        ['Calculate the voltage profile', 'Extend the sweep program of the lesson to five sections and calculate the voltage at each bus and the loss at peak load.'],
        ['Find the problem', 'List the buses below 0.95 per unit and give the loss as a share of the load.'],
        ['Remedy one: capacitor', 'Place a bank at the best bus, and test three sizes. Show voltage and loss for each, and check the light-load case at 30% of the peak for over-voltage.'],
        ['Remedy two: conductor', 'Replace the first two sections by a conductor with half the impedance. Calculate voltage and loss.'],
        ['Calculate fault levels', 'Calculate the three-phase fault current at the substation bus and at the end of the feeder at 11 kV, and at the low-voltage bus of the last transformer.'],
        ['Check the protection data', 'State the minimum breaking capacity for devices at the substation, and say whether the fault current at the end of the feeder is high enough for a fuse to blow quickly, using 5 times a rating of 40 A as an example.'],
        ['Write the recommendation', 'Compare both remedies by voltage, loss and the number of devices, and recommend one. State the risks and what data a utility would still need.'],
      ],
      deliverables: ['The program with the network data', 'Tables of voltage and loss for the base case and each remedy', 'A table of fault levels', 'A recommendation of two pages with the reasons and the limits'],
      expected: 'The base case has several buses below 0.95 per unit at peak load, and a loss of several percent of the load. A capacitor lifts the voltage and cuts the loss, but at light load it needs a check for over-voltage. A better conductor on the first sections helps both. The fault level falls from the substation to the end of the feeder. Your numbers will follow from your own run, so write down how you checked them.',
      rubric: [
        ['Data and per-unit set-up', 15, 'All units are stated, and the conversion to the base is correct for at least two sections'],
        ['Voltage profile and loss', 25, 'The sweep converges, the profile is plausible, and the loss is checked by a hand calculation for one section'],
        ['Remedies', 25, 'Both remedies are simulated with numbers, including the light-load case for the capacitor'],
        ['Fault levels', 20, 'Three fault currents are correct within 5% of an independent hand calculation'],
        ['Recommendation', 15, 'A clear decision with reasons, risks and open questions'],
      ],
      mistakes: ['Mixing ohm and per-unit values in one line. Convert everything first and print the base values', 'Checking only the peak case. A capacitor that cures the peak can create over-voltage at night', 'Presenting the result as a design. It is a study, and the utility engineer must check it with measured data'],
      extensions: ['Run the same feeder with pandapower and compare all voltages', 'Add a solar plant of 300 kW at the end of the feeder and study the voltage at noon and in the evening'],
      documentation: 'Keep a table of all data with its source and mark every invented value, so the reader can replace them with real ones.',
      portfolio: 'Show the voltage profile of the base case and of the recommended remedy in one plot, and the table of fault levels.',
      interview: 'Explain how you checked that your sweep program is right, and why the light-load case matters for a capacitor.',
      safety: 'This is a calculation. Work on medium-voltage lines is done only by trained and authorized utility staff.',
    },
    {
      key: 'buck-converter-design', title: 'Design, simulate and review a 12 V to 5 V converter', hours: 24,
      problem: 'A battery lamp needs 5 V at up to 2 A from a 12 V battery pack. You design a buck converter with calculated parts, simulate it, estimate the efficiency and the heat of each part, compare it with a linear regulator, and prepare a design review.',
      useCase: 'Power electronics engineers in companies for chargers, vehicles and solar products produce such a design package before the first board is made.',
      skills: ['Converter design', 'Loss analysis', 'SPICE simulation', 'Design review'], tools: ['ltspice', 'python', 'kicad'], otherTools: ['ngspice or Qucs-S as an alternative'],
      materials: 'A computer with LTspice or ngspice, Python and KiCad. Specification: input 10 to 14 V, output 5 V, load 0.2 to 2 A, switching frequency 100 kHz, output ripple below 50 mV, inductor ripple 20 to 40% of 2 A. Assumed part data: switch 50 mohm, Schottky diode 0.45 V, inductor resistance 50 mohm, transition time 20 ns, capacitor with an equivalent series resistance of 30 mohm.',
      requires: ['buck-converter', 'rc-rl-transients', 'power-and-heat'],
      steps: [
        ['Specification and calculation', 'Write the specification, and calculate the duty cycle at the lowest and highest input. Choose an inductor so that the ripple at 14 V stays below 40%.'],
        ['Capacitor and ratings', 'Choose the capacitor from the ripple formula including its series resistance. List the voltage and current ratings of the inductor, switch, diode and capacitor, with margins.'],
        ['Estimate the losses', 'Write a program that calculates the loss of each part and the efficiency at 0.2 A, 1 A and 2 A for 12 V input. Find which loss dominates.'],
        ['Simulate at 12 V', 'Simulate the converter at the full load with a switch, a diode and your values. Measure the average, ripple and the peak of the inductor current, and compare them with the calculation.'],
        ['Simulate the corners', 'Run the simulation at 10 V and 14 V input, with the duty cycle changed to keep 5 V, and at the load of 0.2 A. Note the mode of the inductor current at the light load.'],
        ['Compare with a linear regulator', 'Calculate the heat of a linear regulator in the same job at 14 V and 2 A, and the temperature rise with a thermal resistance of 30 K/W. Compare it with your converter.'],
        ['Draw the schematic', 'Draw the schematic of the power stage and its feedback divider in KiCad, run the electrical rules check, and note the layout rules for the switching loop.'],
        ['Review', 'Write a one-page design review that lists the results, the open risks, such as heat and noise, and what you would test on a real prototype at low voltage.'],
      ],
      deliverables: ['The calculation program and its output', 'The simulation files and plots of voltage and inductor current', 'The schematic as a PDF', 'The design review page with the comparison against the linear regulator'],
      expected: 'A duty cycle of 0.417 at 12 V, an inductor near 47 µH with a ripple of 0.6 A at 12 V, an ideal capacitor ripple of 35 mV that grows with the series resistance, and an efficiency of about 90 to 94% at full load. The linear regulator would burn 14 W at 12 V and 2 A, which is far too much. Your simulated average output is lower than 5 V by the drops in the diode and switch, and the loop must correct it.',
      rubric: [
        ['Calculations', 20, 'Duty, inductor, capacitor and ratings are calculated with units and margins'],
        ['Loss and efficiency', 20, 'Losses of each part and the efficiency at three loads, with the dominant loss named'],
        ['Simulation', 25, 'Average, ripple and peak current are within 10% of the calculation, or the difference is explained'],
        ['Corners and comparison', 15, 'Both input extremes and the light load are simulated, and the linear regulator is compared with numbers'],
        ['Schematic and review', 20, 'The schematic has zero rule errors, and the review names real risks and tests'],
      ],
      mistakes: ['Using the ideal duty cycle in the simulation and expecting exactly 5 V. The drops lower the average, so adjust the duty or add feedback', 'Choosing an inductor by value alone. Its saturation current must exceed the peak current at the highest input', 'Ignoring the light load. The inductor current may fall to zero, and the converter then behaves differently'],
      extensions: ['Add a feedback loop to the simulation with an error amplifier and see the output hold 5 V over the input range', 'Build the calculation as a small Python function that takes a specification and returns a part list'],
      documentation: 'Write every assumption of the part data in a table, and keep the program and the simulation with the same numbers.',
      portfolio: 'Show the plot of the inductor current and the output, the efficiency curve and the comparison with the linear regulator.',
      interview: 'Explain why the diode dominates the loss, and what you would change to improve the efficiency.',
      safety: 'Use simulation and extra-low voltage only. Do not build converters from mains voltage, because their capacitors can hold a lethal charge. A prototype at 12 V can still heat parts and batteries, so use a fuse and watch the temperature.',
    },
  ],
};
