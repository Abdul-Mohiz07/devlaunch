export default {
  goal: 'Calculate alternating-current circuits with complex numbers, predict how capacitors and coils change a signal over time and with frequency, and size power-factor correction for a three-phase load.',
  modules: [
    {
      key: 'ac-phasors',
      title: 'Describe alternating voltage with phasors',
      why: 'The grid, every motor and every audio signal alternates, and phasors turn its difficult mathematics into arithmetic with complex numbers.',
      hours: 7,
      after: ['spice-simulation'],
      objectives: ['Convert between peak value, RMS value, period and frequency', 'Read the phase shift between two waves in degrees and in milliseconds', 'Write a voltage as a complex number in polar and in rectangular form', 'Add voltages that have different phases'],
      topics: ['Sine wave', 'RMS value', 'Phase shift', 'Complex numbers', 'Phasors', 'Python cmath'],
      terms: {
        'Alternating current': 'A current that changes its direction again and again, usually in the shape of a sine wave.',
        'Period': 'The time of one complete cycle of a wave, in seconds.',
        'RMS value': 'The direct voltage that gives the same heat in a resistor. For a sine wave it is the peak value divided by 1.414.',
        'Phase': 'How far one wave is shifted in time against another, given as an angle in degrees.',
        'Complex number': 'A number with a real part and an imaginary part, written a + jb.',
        'Phasor': 'A complex number that stores the size and the phase of one sine wave.',
      },
      lesson: [
        ['Why 230 V is not 230 V', [
          'The voltage at a socket swings between +325 V and -325 V, fifty times each second. The label does not show this peak. It shows the RMS value, which is the direct voltage that heats a resistor equally. For a sine wave, the peak is the RMS value times 1.414. So 230 V RMS reaches 230 x 1.414 = 325 V.',
          'A heater of 46 ohm takes 230 x 230 / 46 = 1,150 W, on alternating voltage as well as on direct voltage of 230 V. Meters, labels and power formulas all use RMS values. Insulation and capacitors are different. They must survive the peak, so a capacitor for a 230 V supply needs a rating well above 325 V.',
        ]],
        ['Frequency, period and phase', [
          'The period is one over the frequency. At 50 Hz it is 20 ms, and at 60 Hz it is 16.7 ms. One cycle is 360 degrees, so one degree lasts 20 ms / 360 = 55.6 µs at 50 Hz. This lets you move between time and angle.',
          'Two waves with the same frequency usually do not cross zero at the same moment. Suppose the voltage crosses zero at 0 ms and the current follows at 2.5 ms. The delay is 2.5 / 20 of a cycle, which is 45 degrees. The current lags the voltage. Lagging means later. You will see this delay on an oscilloscope, and it decides how much useful power a load takes.',
        ]],
        ['Complex numbers in five minutes', [
          'The number j is the square root of -1. Engineers write j and not i, because i already means current. A complex number a + jb is a point in a plane. The real part a goes to the right, and the imaginary part b goes up. The length of the arrow is the square root of a x a + b x b, and its angle is the arctangent of b / a.',
          'The number 3 + j4 has length 5 and an angle of 53.1 degrees. Multiplying two complex numbers multiplies their lengths and adds their angles. The program turns 230 V at an angle of -30 degrees into rectangular form and back. Python needs radians for the angle, so it converts them first.',
        ], { lang: 'python', code: `
import cmath, math
v = cmath.rect(230, math.radians(-30))
print(f"{v.real:.1f} {v.imag:+.1f}j")
size, angle = cmath.polar(v)
print(f"{size:.1f} V at {math.degrees(angle):.1f} degrees")
` }],
        ['A phasor is one wave on a card', [
          'A phasor holds two facts about a sine wave: its RMS value and its phase. A voltage of 100 V with a phase of 90 degrees is written 100 V at 90 degrees. All waves in the circuit share one frequency, so the frequency stays out of the card.',
          'To add two waves, add their phasors. Take 100 V at 0 degrees and 100 V at 90 degrees in series. The sum is 100 + j100, which has a length of 141.4 V and an angle of 45 degrees. It is not 200 V, because the two waves reach their peaks at different times. The second part of the program adds the two waves point by point in time and measures the RMS value of the result. Both ways give 141.4 V.',
        ], { lang: 'python', code: `
import numpy as np, cmath, math
total = cmath.rect(100, 0) + cmath.rect(100, math.radians(90))
print(f"{abs(total):.1f} V at {math.degrees(cmath.phase(total)):.0f} degrees")
t = np.linspace(0, 0.02, 2000, endpoint=False)
w = 2 * np.pi * 50
wave = 141.42 * np.sin(w * t) + 141.42 * np.sin(w * t + np.pi / 2)
print(f"{np.sqrt(np.mean(wave ** 2)):.1f} V RMS in the time domain")
` }],
        ['Where phasors stop', [
          'Phasors work for one frequency and for circuits that behave linearly. Resistors, capacitors and coils qualify. A rectifier does not, because it makes currents with several frequencies. Then you treat each frequency alone, as a later module shows.',
          'Three mistakes appear again and again. People add RMS values as plain numbers. Two voltages of 100 V with a phase of 60 degrees give 173.2 V, not 200 V. People mix peak and RMS values in one formula. And they give Python an angle in degrees, although cmath.rect expects radians. If an answer looks wrong by a factor of 57, this is the reason.',
        ]],
      ],
      example: 'An engineer in a textile mill reads 230 V on each of two supply wires, but the voltage between them is 398 V and not 460 V. The phase shift of 120 degrees between them explains the difference.',
      resources: {
        'openstax-physics': 'Look for the part on alternating-current circuits, and redo its example with the peak and the RMS value.',
        'ocw-circuits': 'Look for the lectures on the sinusoidal steady state and watch how the phasor replaces the differential equation.',
      },
      exercises: [
        ['A US socket gives 120 V RMS at 60 Hz. Calculate its peak voltage, its period and the time of one degree.', 'The peak is 169.7 V, the period is 16.67 ms and one degree lasts 46.3 µs.'],
        ['Write 150 V at 40 degrees and 80 V at -20 degrees in rectangular form, add them, and give the sum in polar form.', 'The first is 114.9 + j96.4 and the second is 75.2 - j27.4. The sum is 190.1 + j69.1, which is 202.2 V at 20.0 degrees.', 'Use cmath.rect with math.radians for both.'],
        ['On a measurement plot, the voltage peaks at 4.0 ms and the current at 5.5 ms. The frequency is 50 Hz. Find the phase angle and say which one leads.', '1.5 ms is 27 degrees, and the voltage leads, so the current lags by 27 degrees.'],
        ['Change the second program so that the second wave is shifted by 60 degrees. Predict the RMS value first.', 'The prediction and the program both give 173.2 V.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['RMS and peak values', 'Phase angle', 'Phasor arithmetic', 'Complex numbers in Python'],
      quiz: [
        { q: 'A meter shows 120 V RMS on a sine wave. What is the peak value?', n: 169.7, tol: 0.1, unit: 'V', calc: '120 * 1.41421', why: 'The peak is the RMS value times 1.414. The value of 120 x 1.414 is 169.7 V. Dividing by 1.414 would give the RMS value of a given peak.' },
        { q: 'At 50 Hz the current peaks 3 ms after the voltage. What is the phase angle?', n: 54, tol: 0.5, unit: 'degrees', calc: '3 / 20 * 360', why: 'The period is 20 ms. 3 ms are 3 / 20 of a cycle, which is 54 degrees of 360. The current lags.' },
        { q: 'Two series sources of 100 V RMS each have a phase shift of 120 degrees. What do they give together?', a: ['100 V, because the phasors form a triangle with equal sides', '200 V, because two sources of 100 V in series always add their values', '173 V, because the angle of 120 degrees is multiplied by the same factor'], why: 'The sum of 100 V at 0 degrees and 100 V at 120 degrees is 100 V. Plain addition works only when both waves have the same phase.' },
        { q: 'A student calls cmath.rect(230, 30) to build 230 V at 30 degrees. The result is wrong. What is the reason?', a: ['The function expects the angle in radians', 'The function expects a peak value, not an RMS value', 'The angle must be negative for voltages'], why: 'cmath uses radians, so 30 is read as 30 radians, which is about 4.4 turns. Convert with math.radians(30).' },
        { q: 'What does this print?', lang: 'python', code: `print(abs(3 + 4j))`, prints: true, a: ['5.0', '7.0', '25.0'], why: 'The length of 3 + j4 is the square root of 9 + 16, which is 5. Adding the parts gives 7, and 25 is the square before the root.' },
      ],
      projects: [],
      completion: ['You convert peak, RMS and phase between time and angle without a table', 'You add two voltages with different phases and check the sum with a second method', 'You scored at least 70% in the assessment'],
      bridge: 'You can now describe a wave, but not yet how a capacitor or a coil changes it, and that starts with their behaviour in time.',
      replaces: [],
    },
    {
      key: 'rc-rl-transients',
      title: 'Predict how a capacitor or a coil delays a change',
      why: 'Every power supply, motor starter and relay driver contains a part that cannot change its voltage or current at once, and the delay decides whether the circuit works.',
      hours: 7,
      after: ['ac-phasors'],
      objectives: ['Calculate the charge and the energy of a capacitor', 'Predict the voltage of a charging and a discharging RC circuit', 'Calculate how a coil limits the rise of a current', 'Explain why a coil needs a flyback diode'],
      topics: ['Capacitance', 'Time constant', 'Charging and discharging', 'Inductance', 'Stored energy', 'Flyback diode'],
      terms: {
        'Capacitor': 'A part that stores charge between two plates and keeps its voltage from changing quickly.',
        'Farad': 'The unit of capacitance. One farad stores one coulomb at one volt.',
        'Time constant': 'The time that a charging voltage needs to reach 63.2% of its final value. For an RC circuit it is R x C.',
        'Inductor': 'A coil of wire that stores energy in a magnetic field and keeps its current from changing quickly.',
        'Henry': 'The unit of inductance. One henry produces one volt when the current changes by one ampere per second.',
        'Flyback diode': 'A diode across a coil that gives the current a path when the switch opens.',
      },
      lesson: [
        ['A capacitor stores charge', [
          'A capacitor holds the charge Q = C x V. A capacitor of 4,700 µF at 25 V holds 4.7 x 10 to the power of -3 F x 25 V = 0.1175 C. The energy is half of C x V x V, which is 0.5 x 0.0047 x 625 = 1.47 J. That is not much. It equals the energy needed to lift a bag of 1 kg by 15 cm.',
          'The current in a capacitor is its capacity times the speed of the voltage change: i = C x dv/dt. So a capacitor passes a fast change and blocks a constant voltage. The voltage cannot jump, because that would need an infinite current. Remember this sentence, because it explains the next three sections.',
        ]],
        ['Charging takes time', [
          'Connect an empty capacitor of 100 µF through 10 kohm to 10 V. At the first moment the capacitor is like a wire, and 1 mA flows. As the voltage rises, the current falls. The voltage follows V x (1 - e to the power of -t/RC). The product R x C is the time constant: 10,000 x 0.0001 = 1 s.',
          'After one time constant the voltage reaches 63.2% of the final value, after two 86.5%, after three 95.0%, and after five 99.3%. For 90% you need 2.3 time constants. The SPICE text lets the program find the time when the output passes 6.32 V and 9 V. Use "uic", so that the capacitor starts empty. The results fit the formula: 1.0 s and 2.3 s.',
        ], { lang: 'spice', code: `
RC charging
V1 in 0 DC 10
R1 in out 10k
C1 out 0 100u ic=0
.control
tran 10m 5 uic
meas tran t63 WHEN v(out)=6.32
meas tran t90 WHEN v(out)=9
quit
.endc
.end
` }],
        ['Discharging and respect for stored charge', [
          'A charged capacitor lets its voltage fall as V x e to the power of -t/RC. This matters for safety. A supply with a rectified 325 V often holds a capacitor of 470 µF. Its energy is 0.5 x 470 x 10 to the power of -6 x 325 x 325 = 24.8 J, enough for a painful shock and burns.',
          'Designers add a bleeder resistor, for example 220 kohm, so the charge drains after switching off. The program shows how long it takes. This is knowledge for understanding a device. Never open a mains device, because a bleeder can fail, and the label "discharged after a few minutes" is no proof. Service work on supplies belongs to trained technicians.',
        ], { lang: 'python', code: `
import math
c, r, v0 = 470e-6, 220e3, 325
tau = r * c
t_safe = tau * math.log(v0 / 50)
print(f"energy {0.5 * c * v0 ** 2:.1f} J, time constant {tau:.1f} s")
print(f"time to fall below 50 V: {t_safe:.0f} s = {t_safe / 60:.1f} min")
` }],
        ['A coil resists a change of current', [
          'A coil behaves as the capacitor does, with voltage and current exchanged. Its voltage is v = L x di/dt, and it stores 0.5 x L x I x I. The current cannot jump. A relay coil of 100 ohm and 0.5 H on 12 V ends at 120 mA. The time constant is L / R = 0.5 / 100 = 5 ms.',
          'After 5 ms the current has reached 63.2% of 120 mA, which is 75.8 mA. After 25 ms it is nearly 120 mA. This is why a relay needs a moment to close, and why motors and transformers draw a large current before their magnetic field has built up.',
        ]],
        ['What happens when the switch opens', [
          'The coil above carries 120 mA. Suppose a switch stops it within 1 µs. The formula gives v = L x di/dt = 0.5 x 0.12 / 0.000001 = 60,000 V. The real voltage is lower, because a spark and stray capacitance take over, but it is far above 12 V and destroys a transistor in a moment.',
          'The remedy is a flyback diode across the coil, with the stripe at the plus side. While the coil is switched on, the diode blocks. When the switch opens, the coil current flows through the diode and falls slowly. Every driver for a relay, a valve or a motor needs this part. If a circuit dies in the moment of switching off, look at the diode first.',
        ]],
      ],
      example: 'A student drives a 12 V relay from a small transistor, and the transistor fails after a few days. The coil produced voltage spikes at every switch-off, and a diode of a few cents across the coil ended the failures.',
      resources: {
        'openstax-college-physics': 'Look for the part on RC circuits and compare the curves with your own calculation.',
        'openstax-physics': 'Look for the part on inductance and RL circuits, and solve the example of the time constant.',
      },
      exercises: [
        ['A capacitor of 22 µF charges through 4.7 kohm from 5 V. Calculate the time constant and the voltage after 0.2 s.', 'The time constant is 0.1034 s, and the voltage after 0.2 s is 5 x (1 - e to the power of -1.934), which is 4.28 V.'],
        ['Change the SPICE text so that the capacitor starts at 10 V and discharges through the resistor. Find the time to fall to 1 V.', 'The time is 2.3 time constants, which is 2.3 s.', 'Use ic=10 and remove the source, or set it to 0 V.'],
        ['A coil of 200 mH and 8 ohm is connected to 24 V. Find the final current, the time constant and the current after 50 ms.', 'The final current is 3 A. The time constant is 25 ms. After 50 ms the current is 3 x 0.865 = 2.59 A.'],
        ['Change the bleeder program to a resistor of 1 Mohm and to 100 kohm. Find the times for both and decide which is better for a safety margin.', 'About 880 s for 1 Mohm and 88 s for 100 kohm. The smaller resistor is faster, but it wastes 1.06 W at 325 V, so designers compromise.'],
      ],
      tools: ['python', 'ltspice'],
      otherTools: ['ngspice'],
      skills: ['Time constants', 'Transient analysis', 'Stored energy', 'Switching safely'],
      quiz: [
        { q: 'A capacitor of 22 µF charges through 4.7 kohm. What is the time constant?', n: 103.4, tol: 0.5, unit: 'ms', calc: '4700 * 22e-6 * 1000', why: 'The time constant is R x C = 4,700 x 0.000022 = 0.1034 s = 103.4 ms. A common error is to forget that µ means 10 to the power of -6.' },
        { q: 'A capacitor of 2,200 µF is charged to 16 V. How much energy does it store?', n: 0.282, tol: 0.002, unit: 'J', calc: '0.5 * 2200e-6 * 16 * 16', why: 'Energy is 0.5 x C x V x V = 0.5 x 0.0022 x 256 = 0.282 J. Using C x V x V without the half gives twice the right value.' },
        { q: 'The current in a coil of 2 H rises by 0.5 A in 10 ms. What voltage does the coil show?', n: 100, tol: 0.5, unit: 'V', calc: '2 * 0.5 / 0.010', why: 'The voltage is L x di/dt = 2 x 50 A/s = 100 V. The current changes only 0.5 A, but it changes quickly.' },
        { q: 'An empty capacitor is connected to a supply through a resistor. What is the current in the first moment?', a: ['Supply voltage divided by the resistor', 'Zero, because the capacitor is still empty', 'Infinite, because the capacitor has no voltage'], why: 'The capacitor has 0 V, so the full supply voltage falls on the resistor. The capacitor acts like a wire for a moment, and the resistor limits the current.' },
        { q: 'A relay driver fails whenever the relay switches off. What do you check first?', a: ['Whether a diode lies across the coil with the right polarity', 'Whether the supply voltage is stable at 12 V', 'Whether the transistor is large enough for the switch-on current'], why: 'At switch-off the coil makes a large voltage spike, since its current cannot stop at once. A diode with the right polarity gives the current a safe path.' },
      ],
      projects: ['rc-filter-design'],
      completion: ['You calculate a time constant and the time to reach 90% without a table', 'You can explain why a coil needs a flyback diode', 'You scored at least 70% in the assessment'],
      bridge: 'Delays matter for a step, but most signals repeat, and for them you need to know how capacitors and coils behave at each frequency.',
      replaces: [],
    },
    {
      key: 'impedance-filters',
      title: 'Calculate how a circuit treats each frequency',
      why: 'Filters keep the signal and remove noise, and the same calculation tells a power engineer why a capacitor bank can resonate with the grid.',
      hours: 8,
      after: ['rc-rl-transients'],
      objectives: ['Calculate the reactance of a capacitor and a coil at a given frequency', 'Use complex impedance in Ohm\'s law to find a current and its phase', 'Design an RC low-pass filter and state its gain in decibel', 'Find the resonance frequency of a series RLC circuit'],
      topics: ['Reactance', 'Impedance', 'Low-pass filter', 'Cutoff frequency', 'Decibel', 'Resonance'],
      terms: {
        'Reactance': 'The opposition of a capacitor or coil to alternating current, in ohm. It depends on frequency.',
        'Impedance': 'The complete opposition of a part or circuit to alternating current, written as a complex number in ohm.',
        'Cutoff frequency': 'The frequency at which a filter passes 70.7% of the voltage.',
        'Decibel': 'A logarithmic unit for ratios. A voltage ratio of 10 is 20 dB, and a ratio of 0.707 is -3 dB.',
        'Resonance': 'The frequency at which the effects of a coil and a capacitor in series cancel each other.',
        'Quality factor': 'A number Q that says how sharp a resonance is. A high Q means a narrow and strong peak.',
      },
      lesson: [
        ['Reactance depends on frequency', [
          'A capacitor opposes the current by X = 1 / (2 x pi x f x C). A coil opposes it by X = 2 x pi x f x L. A capacitor of 100 nF has 31.8 kohm at 50 Hz and 159 ohm at 10 kHz. A coil of 100 mH has 31.4 ohm at 50 Hz and 6.3 kohm at 10 kHz. The two behave in opposite ways.',
          'In complex form, the coil has +jX and the capacitor has -jX. The resistor has no imaginary part. A circuit of such parts has an impedance Z = R + jX. It follows Ohm\'s law with phasors: I = V / Z. This one rule replaces all differential equations in steady state.',
        ]],
        ['Ohm\'s law with complex numbers', [
          'A coil of 0.1 H with a series resistance of 40 ohm lies across 230 V at 50 Hz. The coil has a reactance of 31.4 ohm. So Z = 40 + j31.4, with a length of 50.9 ohm and an angle of 38.1 degrees. The current is 230 / 50.9 = 4.52 A.',
          'The angle of the current is the voltage angle minus the angle of Z, so the current lags by 38.1 degrees. Every inductive load, like a motor, behaves this way. The program checks the numbers. Notice that the current is not 230 / 71.4 = 3.2 A, as you would get by adding 40 and 31.4. Resistance and reactance add as lengths in a right-angled triangle.',
        ], { lang: 'python', code: `
import cmath, math
f, v = 50, 230
z = 40 + 1j * 2 * math.pi * f * 0.1
i = v / z
print(f"Z = {abs(z):.1f} ohm at {math.degrees(cmath.phase(z)):.1f} degrees")
print(f"I = {abs(i):.2f} A at {math.degrees(cmath.phase(i)):.1f} degrees")
` }],
        ['The RC low-pass filter', [
          'Put a resistor in series with the signal and a capacitor to ground. The capacitor lets high frequencies go to ground and keeps the low ones. The output is V x 1 / (1 + j x 2 x pi x f x R x C). The cutoff frequency is fc = 1 / (2 x pi x R x C). With 1.6 kohm and 100 nF it is 995 Hz.',
          'At the cutoff, the gain is 0.707, which is -3 dB. Each decade above the cutoff, the gain falls by a factor of 10, which is -20 dB. The decibel value of a voltage ratio is 20 x log10(ratio). The program prints three frequencies. Read them against the rule: 100 Hz passes almost fully, 1 kHz is at -3 dB and 10 kHz is at -20 dB.',
        ], { lang: 'python', code: `
import math
r, c = 1600, 100e-9
print(f"cutoff {1 / (2 * math.pi * r * c):.0f} Hz")
for f in (100, 1000, 10000):
    x = 2 * math.pi * f * r * c
    gain = 1 / math.sqrt(1 + x * x)
    print(f"{f:6} Hz: gain {gain:.3f} = {20 * math.log10(gain):6.2f} dB")
` }],
        ['Resonance of a coil and a capacitor', [
          'In series, the coil and the capacitor have reactances of opposite sign. At one frequency they are equal and cancel. This is f0 = 1 / (2 x pi x square root of L x C). For 1 mH and 10 µF it is 1,592 Hz. At this frequency only the resistor limits the current, so the impedance is at its lowest.',
          'The sharpness is Q = square root of (L / C) / R. With a resistor of 5 ohm, Q = 10 / 5 = 2. The voltage across the capacitor at resonance is Q times the supply voltage. With 10 V in, the capacitor sees 20 V. In power systems a capacitor bank and the inductance of the grid form such a circuit, and it can ring at a harmonic of 50 Hz. Engineers check this before they install a bank.',
        ]],
        ['Choosing the filter for a real task', [
          'A sensor delivers a signal that changes slowly, and mains hum of 50 Hz sits on it. A cutoff of 995 Hz does nothing against the hum. The cutoff has to lie well below 50 Hz and well above the speed of the signal. For a signal below 1 Hz, take a cutoff of 3 to 5 Hz. The price is a slow response of about five time constants.',
          'Two practical points decide whether the filter works. The load after the filter acts in parallel with the capacitor, so a load of 10 kohm after 47 kohm changes the gain at once. And a part tolerance of 20% on a capacitor moves the cutoff by 20%. Calculate the worst case, as in the earlier lessons.',
        ]],
      ],
      example: 'A power engineer adds a capacitor bank to correct the power factor of a factory. The factory then trips every evening, because the bank and the supply transformer resonate near the fifth harmonic of 50 Hz, which is 250 Hz.',
      resources: {
        'ocw-circuits': 'Look for the lectures on filters and on impedance, and compare the plots with the ones from your own code.',
        'scipy-docs': 'Look for scipy.signal.freqs. It computes the frequency response of a filter from its coefficients.',
      },
      exercises: [
        ['Calculate the reactance of 1 µF at 50 Hz and at 5 kHz, and of 10 mH at the same frequencies.', 'The capacitor has 3.18 kohm and 31.8 ohm. The coil has 3.14 ohm and 314 ohm.'],
        ['A motor model is 12 ohm in series with 25 mH at 50 Hz and 230 V. Find the current, its phase, and the real power in the resistor.', 'Z = 12 + j7.85, which is 14.3 ohm at 33.2 degrees. The current is 16.0 A, lagging 33.2 degrees. The power is 16.0 x 16.0 x 12 = 3.09 kW.'],
        ['Design an RC low-pass filter with a cutoff of 4 Hz. Choose a capacitor of 10 µF and calculate the resistor. Then pick the nearest standard value and give the real cutoff.', 'The resistor is 3.98 kohm. With 3.9 kohm the cutoff is 4.08 Hz.'],
        ['Extend the second program to print the gain at 50 Hz and 500 Hz for a cutoff of 4 Hz, in dB.', 'The gain at 50 Hz is about -22 dB, and at 500 Hz it is about -42 dB.'],
      ],
      tools: ['python', 'ltspice'],
      otherTools: ['ngspice or Qucs-S'],
      skills: ['Impedance', 'Filter design', 'Decibel', 'Resonance'],
      quiz: [
        { q: 'A capacitor of 220 nF is used at 1 kHz. What is its reactance?', n: 723.4, tol: 1, unit: 'ohm', calc: '1 / (2 * pi * 1000 * 220e-9)', why: 'The formula 1 / (2 x pi x f x C) gives 1 / 0.001382 = 723 ohm. The mistake of leaving out 2 x pi gives 4,545 ohm.' },
        { q: 'An RC filter has 10 kohm and 1 µF. What is its cutoff frequency?', n: 15.9, tol: 0.1, unit: 'Hz', calc: '1 / (2 * pi * 10000 * 1e-6)', why: 'The cutoff is 1 / (2 x pi x 0.01) = 15.9 Hz. The time constant is 10 ms, and its inverse alone would give 100 per second.' },
        { q: 'A filter reduces a 50 Hz hum from 200 mV to 20 mV. What is its gain at 50 Hz?', n: -20, tol: 0.5, unit: 'dB', calc: '20 * log10(20 / 200)', why: 'The ratio is 0.1, and 20 x log10(0.1) = -20 dB. A voltage ratio of 10 always corresponds to 20 dB.' },
        { q: 'Why is the current of a 40 ohm resistor in series with a coil of 31.4 ohm not 230 V / 71.4 ohm?', a: ['Resistance and reactance add at a right angle, not as plain numbers', 'The coil has no resistance at 50 Hz, so only its reactance counts here', 'The 230 V is an RMS value, so the sum of both parts must be halved first'], why: 'The impedance is the length of 40 + j31.4, which is 50.9 ohm. Plain addition is right only for parts of the same kind.' },
        { q: 'You put a load of 10 kohm after an RC low-pass filter with R of 47 kohm. What is the main effect on the direct signal?', a: ['The load and the resistor form a divider that reduces the signal', 'The cutoff frequency rises by a factor of 47 because of the larger resistor', 'Nothing happens, since the capacitor blocks direct current and so the load too'], why: 'At very low frequency the capacitor passes no current, but the load does. The signal is divided by 47 + 10 over 10, so only 17.5% arrives.' },
      ],
      projects: ['rc-filter-design'],
      completion: ['You calculate the cutoff and the gain in dB of an RC filter', 'You find the current and the phase of a series R and L circuit', 'You scored at least 70% in the assessment'],
      bridge: 'With impedance you can find current and phase, and the next question is how much of that current actually does useful work.',
      replaces: [],
    },
    {
      key: 'ac-power-factor',
      title: 'Separate useful power from reactive power',
      why: 'A factory with a poor power factor needs thicker cables and larger transformers for the same work, and many tariffs charge for this.',
      hours: 7,
      after: ['impedance-filters'],
      objectives: ['Calculate real, reactive and apparent power from voltage, current and phase', 'Read the power triangle', 'Compute the extra current and loss of a poor power factor', 'Size a capacitor that corrects the power factor of a single-phase load'],
      topics: ['Real power', 'Reactive power', 'Apparent power', 'Power factor', 'Power triangle', 'Capacitor correction'],
      terms: {
        'Real power': 'The part of the power that does work or makes heat. The unit is the watt (W).',
        'Reactive power': 'Power that swings back and forth between source and load without doing work. The unit is the var.',
        'Apparent power': 'The product of RMS voltage and RMS current. The unit is the volt-ampere (VA).',
        'Power factor': 'Real power divided by apparent power. For a sine wave, it equals the cosine of the phase angle.',
        'Lagging': 'A load is lagging when its current is later than its voltage, as in a motor.',
        'Power triangle': 'A right-angled triangle with real power, reactive power and apparent power as its sides.',
      },
      lesson: [
        ['Power that swings back and forth', [
          'The power at any moment is the voltage times the current. When the current lags by an angle, the product is sometimes negative, so power flows back to the source for part of each cycle. The average over a cycle is P = V x I x cos(angle), with V and I as RMS values.',
          'Take a single-phase motor on 230 V that draws 10 A with a lag of 45.6 degrees. Then V x I = 2,300 VA is the apparent power S. The real power is P = 2,300 x 0.7 = 1,610 W, and the cosine of 0.7 is the power factor. The rest is the reactive power Q = 2,300 x sin(45.6 degrees) = 1,642 var. The meter at home counts only the real power, but the cable and the transformer feel the whole current.',
        ]],
        ['The power triangle', [
          'The three powers form a right-angled triangle. Real power is the side next to the angle, reactive power is the opposite side, and apparent power is the long side. So S x S = P x P + Q x Q. In the example, 1,610 x 1,610 + 1,642 x 1,642 = 2,300 x 2,300, and this is a check you should always make.',
          'Inductive loads, like motors, transformers and fluorescent lamps with a coil, take reactive power and have a lagging power factor. A capacitor gives reactive power. Place one at the load, and the supply no longer needs to deliver it. The real power does not change at all.',
        ]],
        ['What a poor power factor costs', [
          'A load of 10 kW on 230 V with a power factor of 1 takes 43.5 A. With a power factor of 0.7 the same work needs 62.1 A, which is 1.43 times more. The loss in the supply cable depends on the current squared, so it becomes 2.04 times larger. The cable, the fuse and the transformer must carry the larger current.',
          'This is why utilities ask industrial customers for a power factor of about 0.9 or better. Many tariffs include a penalty or a charge by kVA. The program calculates the line current and the loss in a line of 0.1 ohm for three power factors.',
        ], { lang: 'python', code: `
p, v, line = 10_000, 230, 0.1
for pf in (1.0, 0.9, 0.7):
    i = p / (v * pf)
    print(f"pf {pf}: {i:5.1f} A, line loss {i * i * line:6.0f} W")
` }],
        ['Correct the power factor with a capacitor', [
          'The motor above has P = 1,610 W at a power factor of 0.7. You want 0.95. The reactive power must fall to P x tan(18.2 degrees) = 529 var. Now it is 1,642 var. The capacitor has to deliver the difference: Qc = P x (tan(45.6) - tan(18.2)) = 1,113 var.',
          'A capacitor takes the reactive power Qc = 2 x pi x f x C x V x V. So C = 1,113 / (314.2 x 52,900) = 67 µF. After correction the current falls to 1,610 / (230 x 0.95) = 7.37 A, down from 10 A. The program does the same steps for any load.',
        ], { lang: 'python', code: `
import math
p, v, f = 1610, 230, 50
tan1 = math.tan(math.acos(0.7))
tan2 = math.tan(math.acos(0.95))
qc = p * (tan1 - tan2)
c = qc / (2 * math.pi * f * v * v)
print(f"Qc = {qc:.0f} var, C = {c * 1e6:.1f} uF")
print(f"current before {p / (v * 0.7):.2f} A, after {p / (v * 0.95):.2f} A")
` }],
        ['Limits of correction', [
          'Correction has limits. A capacitor that is too large turns the load leading and can push the voltage up. A motor that runs only part of the time needs a switched bank with a controller, not one fixed value. Harmonic currents from drives can overload capacitors, as the filter module showed for resonance.',
          'Capacitor banks keep their charge after switching off, and the energy is large in industrial banks. Choosing, protecting and connecting them is work for a qualified electrician under the local rules. On paper, you learn the size and the effect. The project of this level uses the calculation for a small workshop.',
        ]],
      ],
      example: 'A school receives a letter from the utility about a low power factor of 0.72. An engineer calculates a bank in switched steps and checks it against the lightest load. The electricity bill drops, and the transformer stops running hot.',
      resources: {
        'openstax-physics': 'Look for the part on power in an alternating-current circuit and check the cosine formula with its example.',
        'fe-electrical-spec': 'Open the outline and find the power section. Note which power calculations the exam expects you to do by hand.',
      },
      exercises: [
        ['A load of 3 kW has a power factor of 0.8 lagging on 230 V. Calculate S, Q and the current.', 'S is 3,750 VA, Q is 2,250 var and the current is 16.3 A.'],
        ['Find the capacitor in µF that lifts the load of exercise 1 from 0.8 to 0.95 at 50 Hz.', 'Qc = 3,000 x (0.75 - 0.329) = 1,263 var, and C = 1,263 / (314.2 x 52,900) = 76 µF.', 'First find the two tangents.'],
        ['Two motors share a supply. The first takes 2 kW at 0.8, the second 1.5 kW at 0.6, both lagging. Find the total P, Q, S and power factor.', 'P = 3.5 kW and Q = 1.5 + 2.0 = 3.5 kvar. S = 4.95 kVA and the power factor is 0.71.', 'Add the P and Q values, never the S values.'],
        ['Change the second program so that it prints the capacitor for a target of 1.0. Explain why that is rarely done.', 'The capacitor is larger. A small change of load then makes the factor leading, and the cost does not pay off.'],
      ],
      tools: ['python'],
      skills: ['Power triangle', 'Power factor', 'Capacitor sizing', 'Reading tariffs'],
      quiz: [
        { q: 'A load takes 8 A at 230 V with a power factor of 0.8. What is its real power?', n: 1472, tol: 1, unit: 'W', calc: '230 * 8 * 0.8', why: 'S is 230 x 8 = 1,840 VA, and P is 0.8 of it, which is 1,472 W. Without the power factor you would overstate the work done.' },
        { q: 'A load has P = 6 kW and Q = 8 kvar. What is its apparent power?', n: 10, tol: 0.05, unit: 'kVA', calc: 'sqrt(36 + 64)', why: 'S is the square root of 6 x 6 + 8 x 8, which is the square root of 100, and so 10 kVA. The sum 14 is not right, because P and Q are at right angles.' },
        { q: 'A load of 10 kW changes its power factor from 1.0 to 0.7 at 230 V. By what factor does the current rise?', n: 1.43, tol: 0.01, unit: '', calc: '1 / 0.7', why: 'Current is P / (V x pf). With a power factor of 0.7 it is 1 / 0.7 = 1.43 times larger.' },
        { q: 'A workshop adds a capacitor bank. Its real power stays the same. What falls?', a: ['The apparent power and the line current', 'The real power, because less energy is wasted', 'The voltage of the motors, since the capacitor takes current'], why: 'A capacitor delivers reactive power locally, so less reactive power comes from the supply. The motors do the same work and need the same real power.' },
        { q: 'A fixed capacitor is sized for full load. At night the machines run at one third of the load. What can go wrong?', a: ['The load becomes leading, and the voltage may rise', 'The motors run too slowly, because the capacitor takes their current', 'The meter stops counting real power, since the capacitor supplies it now'], why: 'At light load the motors need less reactive power, but the capacitor still delivers its full amount. The surplus makes the net load leading.' },
      ],
      projects: ['workshop-pf-study'],
      completion: ['You draw a power triangle and read P, Q, S and the power factor from it', 'You size a capacitor in µF for a single-phase load', 'You scored at least 70% in the assessment'],
      bridge: 'Industry does not run on a single phase, so the next step is the three-phase supply that feeds every large motor.',
      replaces: [],
    },
    {
      key: 'three-phase',
      title: 'Calculate a balanced three-phase load',
      why: 'Factories, pumps and the whole grid use three phases, and their formulas differ from single-phase ones by a factor of 1.732.',
      hours: 8,
      after: ['ac-power-factor'],
      objectives: ['Relate line and phase voltages in star and delta connections', 'Calculate the current of a three-phase motor from its output power', 'Find the neutral current of an unbalanced load', 'Size a three-phase capacitor bank on paper'],
      topics: ['Three phases', 'Star and delta', 'Line and phase quantities', 'Three-phase power', 'Neutral current', 'Power factor correction'],
      terms: {
        'Phase': 'In a three-phase system, one of the three wires, whose voltage is shifted by 120 degrees against the others.',
        'Line voltage': 'The voltage between two phase wires, 400 V in a common low-voltage system.',
        'Phase voltage': 'The voltage between one phase wire and the neutral, 230 V in the same system.',
        'Star connection': 'Three loads joined at one common point, which may be connected to the neutral.',
        'Delta connection': 'Three loads connected in a triangle, each between two phase wires.',
        'Neutral': 'The return wire for the unbalanced part of the currents.',
      },
      lesson: [
        ['Three voltages, 120 degrees apart', [
          'A three-phase source has three sine waves of equal size, shifted by 120 degrees. Each one is 230 V against the neutral. The voltage between two phase wires is the difference of two phasors. For 230 V at 0 degrees and 230 V at -120 degrees, the difference is 398 V, which is 230 x 1.732. The grid calls it 400 V.',
          'The factor 1.732 is the square root of 3. In a star connection, the line voltage is 1.732 times the phase voltage, and the line current equals the phase current. In a delta connection, the line voltage equals the phase voltage, and the line current is 1.732 times the phase current. A motor plate such as "230/400 V, delta/star" tells you how to connect its three coils to the supply.',
        ]],
        ['The power of a balanced load', [
          'Each phase carries V x I x cos(angle). Three phases give P = 1.732 x V(line) x I(line) x cos(angle). Take a motor with 15 kW on the shaft, an efficiency of 90%, a power factor of 0.85 and 400 V. The input is 15 / 0.9 = 16.67 kW. The current is 16,670 / (1.732 x 400 x 0.85) = 28.3 A.',
          'You see why the factor is useful. Never use the phase voltage of 230 V with the line current in the formula for three phases. If you do, you lose a factor of 1.732 and the cable is chosen too small. The program calculates the current, and it also adds the three instantaneous powers of the phases.',
        ], { lang: 'python', code: `
import numpy as np
p_in, v, pf = 16_667, 400, 0.85
print(f"line current {p_in / (np.sqrt(3) * v * pf):.1f} A")
t = np.linspace(0, 0.02, 400, endpoint=False)
w, vp, ip, phi = 2 * np.pi * 50, 230 * 2 ** 0.5, 28.3 * 2 ** 0.5, np.arccos(pf)
p = sum(vp * np.sin(w * t - k) * ip * np.sin(w * t - k - phi) for k in (0, 2.0944, 4.1888))
print(f"total power min {p.min():.0f} W, max {p.max():.0f} W")
` }],
        ['Why three phases are used', [
          'A single-phase load has a power that pulses at twice the line frequency. The sum of the three phases of a balanced load is constant, as the program showed. A motor on three phases therefore runs smoothly and needs no starting trick, because the three currents make a rotating magnetic field. This is the key to the motor module that follows.',
          'For the same power, three wires carry less current each than one single-phase pair. The grid saves copper. Compare 15 kW at 400 V: three-phase takes 28.3 A, single-phase at 230 V takes about 85 A at the same power factor. Remember that these are calculations. The work on real supplies is for licensed electricians.',
        ]],
        ['When the load is not balanced', [
          'A building has loads of 10 A, 6 A and 2 A on the three phases, all resistive. If they were equal, the neutral would carry nothing. Now it carries the sum of three phasors: 10 + 6 x (-0.5 - j0.866) + 2 x (-0.5 + j0.866) = 6 - j3.46. The neutral current has a length of 6.93 A.',
          'The result is surprising, as it is more than the smallest phase current. A broken neutral is dangerous, because the phase voltages then shift, and a small load can see well above 230 V. The program shows how large the neutral current becomes. This is why designers split single-phase loads evenly over the phases.',
        ], { lang: 'python', code: `
import cmath, math
loads = (10, 6, 2)
total = sum(i * cmath.rect(1, -math.radians(120 * k)) for k, i in enumerate(loads))
print(f"neutral {abs(total):.2f} A at {math.degrees(cmath.phase(total)):.0f} degrees")
` }],
        ['Correct a workshop on paper', [
          'A workshop takes 45 kW at 400 V with a power factor of 0.78. It needs 45,000 / (1.732 x 400 x 0.78) = 83.3 A. To reach 0.95 it needs Qc = 45 x (tan(38.7 degrees) - tan(18.2 degrees)) = 45 x (0.802 - 0.329) = 21.3 kvar. After correction the current is 68.4 A.',
          'Split the bank in three equal parts of 7.1 kvar. In delta, each part sees 400 V and needs C = 7,100 / (314.2 x 400 x 400) = 141 µF. In star, each part sees 230 V and needs three times as much, 424 µF. This is why banks use delta. The calculation is the same as for one phase, and the project of this level extends it.',
        ]],
      ],
      example: 'A pump motor on a farm trips its protection at starting, and the owner blames the pump. The neutral and one phase are overloaded because three single-phase heaters were all added to the same phase.',
      resources: {
        'fe-electrical-spec': 'Find the list of power topics in the exam outline and check which ones you can now calculate.',
        'nptel-courses': 'Search for a course on electrical machines or power systems, and look for the lectures on three-phase circuits.',
      },
      exercises: [
        ['A 7.5 kW motor has an efficiency of 88% and a power factor of 0.82 at 400 V. Find the input power and the line current.', 'The input is 8.52 kW, and the current is 15.0 A.'],
        ['A star-connected load of three resistors of 40 ohm lies on a 400 V line. Find the phase voltage, the line current and the total power.', 'The phase voltage is 231 V. The current is 5.77 A. The power is 1.732 x 400 x 5.77 = 4.0 kW.'],
        ['The same three resistors of 40 ohm are connected in delta on 400 V. Compare the power with the star case.', 'The line current is 17.3 A, and the power is 12 kW, three times the power of the star case.', 'The phase voltage is now 400 V.'],
        ['Change the third program to loads of 8, 8 and 8 A, then to 12, 0 and 0 A. Explain both results.', 'Balanced gives about 0 A at the neutral. One phase alone gives the full 12 A.'],
      ],
      tools: ['python'],
      skills: ['Three-phase calculation', 'Star and delta', 'Neutral current', 'Capacitor bank sizing'],
      quiz: [
        { q: 'A balanced load takes 20 A per phase at a power factor of 0.9 from a 400 V line. What is its real power?', n: 12470, tol: 10, unit: 'W', calc: '1.732 * 400 * 20 * 0.9', why: 'P = 1.732 x 400 x 20 x 0.9 = 12,470 W. Using 230 V would give only 4.14 kW per phase and be confusing.' },
        { q: 'A delta-connected motor winding carries 10 A. What is the line current?', n: 17.32, tol: 0.05, unit: 'A', calc: '1.732 * 10', why: 'In delta the line current is 1.732 times the phase current. In star the two would be equal.' },
        { q: 'Three heaters of 2 kW each are connected in star on 400 V. What current does each wire carry?', n: 8.66, tol: 0.02, unit: 'A', calc: '6000 / (1.732 * 400)', why: 'The total is 6 kW at a power factor of 1, and 6,000 / (1.732 x 400) = 8.66 A. Check: each heater sees 230 V, and 2,000 / 230 = 8.7 A.' },
        { q: 'What happens to the neutral current when a three-phase load is perfectly balanced?', a: ['It is zero, because the three currents cancel', 'It is three times the phase current, since three wires return through it', 'It equals the largest phase current, because that phase has no partner to cancel it'], why: 'Three equal currents shifted by 120 degrees add up to zero. That is why a balanced three-phase system needs no neutral return.' },
        { q: 'A bank of three capacitors is connected in delta instead of star. What is the effect for the same reactive power?', a: ['Each capacitor needs only one third of the capacitance', 'Each capacitor needs three times the capacitance, because the delta voltage is higher', 'The reactive power doubles, because two capacitors now lie in each loop'], why: 'In delta each capacitor sees 400 V instead of 230 V. Reactive power grows with the square of the voltage, so the same power needs a third of the capacitance.' },
      ],
      projects: ['workshop-pf-study'],
      completion: ['You compute the line current of a three-phase motor from its output power, efficiency and power factor', 'You can convert a bank between star and delta', 'You scored at least 70% in the assessment'],
      bridge: 'You can now describe supply and loads, and the next level turns to the machines that make the supply and the ones that use it.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'rc-filter-design', title: 'Design a low-pass filter for a noisy sensor signal', hours: 10,
      problem: 'A temperature sensor gives 0.5 V at most, and it changes slowly, below 1 Hz. The signal carries 0.2 V of 50 Hz hum and 0.05 V of switching noise at 2 kHz. You design an RC filter, simulate it, test it on a synthetic signal and check what a load does to it.',
      useCase: 'Every measuring instrument has a filter between the sensor and the converter, and the same calculation limits the noise that a power supply sends to its load.',
      skills: ['Filter design', 'Frequency response', 'SPICE simulation', 'Worst-case analysis'], tools: ['python', 'ltspice'], otherTools: ['ngspice or Qucs-S as an alternative'],
      materials: 'A computer with Python and LTspice (or ngspice or Qucs-S). No parts are needed. The test signal is generated by your program: 1 Hz sine of 0.5 V amplitude, 0.2 V at 50 Hz, 0.05 V at 2 kHz, sample rate 20 kHz, 10 seconds. Standard values to use: E12 resistors and capacitors from 1 µF to 22 µF.',
      requires: ['rc-rl-transients', 'impedance-filters', 'spice-simulation'],
      steps: [
        ['Write the requirements', 'The 1 Hz signal may lose at most 10% of its amplitude, including the effect of the load. The hum must be below 15 mV. Settling must take less than 0.5 s. The converter after the filter has an input resistance of 100 kohm.'],
        ['Calculate the cutoff range', 'First ignore the load. Find the lowest cutoff that keeps 90% at 1 Hz, and the highest cutoff that gives the hum below 15 mV. Expect a range from about 2.1 Hz to 3.7 Hz. Show both calculations with units.'],
        ['Choose standard values', 'Pick R and C from the standard series so that the cutoff lies inside your range. Test 47 kohm with 1 µF and 4.7 kohm with 10 µF, and write down why the first one fails with the load.'],
        ['Simulate the response', 'Draw the circuit with the load and run an AC sweep from 0.1 Hz to 10 kHz. Read the gain at 1 Hz, 50 Hz and 2 kHz from the plot or with .meas.'],
        ['Simulate the step', 'Apply a step of 1 V and read the time to reach 99%. Compare with five time constants.'],
        ['Filter the synthetic signal', 'Generate the signal in Python. Filter it with the recursive form y[n] = y[n-1] + a x (x[n] - y[n-1]), where a = dt / (R x C + dt). Include the divider factor of the load. Measure the three amplitudes before and after.'],
        ['Check the tolerances', 'Run 10,000 random values with capacitor tolerance of 20% and resistor tolerance of 5%. Report the share of cases in which all requirements still hold.'],
      ],
      deliverables: ['The requirements and the calculation of the cutoff range', 'The simulation files and the plots of gain and step', 'The Python program with the printed amplitudes', 'A report of one page with the tolerance study'],
      expected: 'With 4.7 kohm, 10 µF and the load, the cutoff is near 3.5 Hz. The gain at 1 Hz is about 0.92, the hum falls from 200 mV to about 13.5 mV, and the noise at 2 kHz becomes less than 0.1 mV. With 47 kohm and the 100 kohm load, the signal at low frequency is only 68% of the input, so the second set of values is the right one.',
      rubric: [
        ['Requirements and calculation', 20, 'Both limits of the cutoff are derived with units, and the chosen value lies between them'],
        ['Simulation', 25, 'AC and step results match the formula within 2%'],
        ['Load effect', 20, 'The effect of the 100 kohm load is calculated and simulated for both candidates'],
        ['Python test', 20, 'The measured amplitudes agree with the predicted ones within 5%'],
        ['Tolerance study', 15, 'The result is stated as a share, with the assumptions written down'],
      ],
      mistakes: ['Forgetting the load. A filter with large resistors loses signal when the converter after it takes current', 'Using 2 x pi x f in degrees or using the cutoff as a frequency in rad/s in one place and Hz in another. Print both and compare', 'Choosing a cutoff far below the signal. The hum disappears, and the signal does as well'],
      extensions: ['Add a second stage and show the gain at 50 Hz', 'Replace the 50 Hz hum by 60 Hz and repeat the design'],
      documentation: 'Write each requirement with its number, the calculation behind each choice, and the simulation settings.',
      portfolio: 'Show the plot of gain with the three marked frequencies, the filtered signal next to the original, and one sentence on the load effect.',
      interview: 'Explain how you derived the range of the cutoff and why the load changed your first choice.',
      safety: 'This project uses simulation only. If you build the filter later, use signals below 12 V.',
    },
    {
      key: 'workshop-pf-study', title: 'Correct the power factor of a small workshop on paper', hours: 10,
      problem: 'A small workshop receives a letter from its utility about a low power factor. You get the list of its five three-phase machines, calculate its power, find the bank that reaches 0.95, and check what happens at light load.',
      useCase: 'Every industrial customer is checked by the utility, and a consulting engineer prepares such a study before a bank is ordered.',
      skills: ['Three-phase calculation', 'Power factor correction', 'Reporting', 'Engineering judgement'], tools: ['python', 'jupyterlab'], otherTools: ['A spreadsheet program is also possible'],
      materials: 'Only a computer. The data are given and invented: lathe 7.5 kW at 0.82, compressor 11 kW at 0.86, pump 5.5 kW at 0.80, grinder 3.0 kW at 0.75, lighting and office 2.0 kW at 0.95. All values are input power at 400 V and 50 Hz, with the power factor lagging.',
      requires: ['ac-power-factor', 'three-phase'],
      steps: [
        ['Make the load table', 'Put the five loads in a table. Calculate P, Q and S for each machine with Q = P x tan(angle).'],
        ['Add the loads', 'Add all P and all Q values, never the S values. Calculate the total S, the power factor and the line current at 400 V.'],
        ['Find the bank for 0.95', 'Calculate the total Qc needed. Expect 9.7 kvar. Then give the value per phase.'],
        ['Size the capacitors', 'For a delta bank, calculate the capacitance per phase in µF. Repeat for a star bank and compare.'],
        ['Choose steps', 'Divide the bank in steps that you could switch, for example 2.5, 2.5, 5 kvar. List which steps are on for each of the three cases: full load, half load and the light case of lathe and lighting only.'],
        ['Check the light load', 'For the light case, calculate P and Q, subtract what the steps supply, and decide whether the load becomes leading.'],
        ['Write the recommendation', 'State the new line current, the percentage saved, and why a licensed electrician must design, protect and connect the bank.'],
      ],
      deliverables: ['The table of loads with P, Q and S', 'The program or sheet with all steps', 'A drawing of the bank with the steps', 'A one-page recommendation for the owner'],
      expected: 'A total of 29.0 kW, 19.2 kvar and 34.8 kVA. The power factor is 0.83, the current is 50.2 A, and the bank for 0.95 is near 9.7 kvar. In the light case (9.5 kW and 5.9 kvar), a fixed bank of 10 kvar would make the load leading, so steps are needed.',
      rubric: [
        ['Table and sums', 25, 'P, Q and S of each load and the totals are correct within 1%'],
        ['Bank size', 25, 'The total in kvar and the capacitance per phase for delta and for star are correct'],
        ['Steps and light load', 25, 'The light case is calculated, and the choice of steps is justified'],
        ['Current and savings', 10, 'The currents before and after are given, with the percentage'],
        ['Recommendation', 15, 'A clear page that includes the limits of the study and the role of a licensed electrician'],
      ],
      mistakes: ['Adding apparent powers instead of real and reactive powers. The sum is always too high', 'Sizing the capacitor for 400 V in star. The capacitance is then three times too small or large, depending on the direction of the error', 'Forgetting the light-load case. The bank that is right at noon makes trouble at night'],
      extensions: ['Add the effect of a drive that makes harmonics and explain why a detuned bank may be needed', 'Calculate the saved line loss for a cable of 0.05 ohm per wire'],
      documentation: 'List every assumption: values are invented, the power factors are lagging, and all values refer to the input of the machines.',
      portfolio: 'Show the table, the triangle before and after, and the page with the steps. State that the data were given.',
      interview: 'Explain why you added P and Q but not S, and what could go wrong at light load.',
      safety: 'This is a paper study. Capacitor banks keep a dangerous charge, and an installation needs a licensed electrician with correct protection and discharge devices.',
    },
  ],
};
