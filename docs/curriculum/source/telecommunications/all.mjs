import { m, proj, lvl, nr } from '../_h.mjs';
export default {
  index: {
    introduction: ['Telecommunications engineering is about moving information over distance: through copper, glass fibre, radio waves and IP networks. Every system has the same questions: how much signal arrives, how much noise comes with it, how many bits can be sent per second, and how many users the network can serve at once.', 'You start with signals, decibels and bandwidth, then learn noise and the Shannon limit, modulation and sampling, error correction and multiplexing, antennas and link budgets, optical fibre, IP networks and packet analysis, VoIP, cellular networks from 2G to 5G, Wi-Fi, satellites, traffic engineering with Erlang, software-defined radio and the rules of spectrum and safety. Samples run in Python, and you receive or simulate; transmit only where you are licensed.'],
    whoFor: 'Learners who want to work in telecom operators, network equipment, radio and wireless products, and students of electrical engineering.',
    prerequisites: 'School algebra and trigonometry. Some programming is helpful, and Python is taught as you go.',
    start: 'Begin with "Signals, frequency and bandwidth". If you already know signals, take the placement check and start at modulation.',
    equipment: 'A computer with 8 to 16 GB of memory and Python. A low-cost receive-only radio dongle is optional. Do not transmit radio signals unless you hold a licence for that band.',
    careers: [
      { title: 'Telecommunications engineer', stage: 'entry', does: 'Plans, tests and maintains communication links and networks. Reachable after the Advanced level.', skills: ['Link budgets', 'Modulation', 'IP networking', 'Documentation'], tools: ['python', 'wireshark'], interview: ['How do you compute a link budget?', 'What limits the capacity of a channel?'] },
      { title: 'RF engineer', stage: 'middle', does: 'Designs and optimises radio links, antennas and coverage. Reachable after the Expert level.', skills: ['Propagation', 'Antennas', 'Measurement', 'Interference analysis'], tools: ['python'], interview: ['How do you find the cause of interference in a cell?', 'What is a path loss exponent?'] },
      { title: 'Network architect', stage: 'senior', does: 'Designs the structure of large networks and chooses technologies. Reachable after years of experience beyond the Expert level.', skills: ['Traffic planning', 'Routing', 'Reliability', 'Cost modelling'], tools: ['python', 'wireshark'], interview: ['How do you size a trunk group for a given blocking probability?', 'How would you design for failure of a link?'] },
    ],
    career: { overview: 'Telecommunications work spans operators, equipment makers, satellite companies, broadcasters and consulting. Employers value people who can calculate a link, read a packet capture and explain a trade-off with numbers. Vendor certificates such as CCNA and Network+ show networking knowledge, and an engineering registration depends on the country. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Publish a simulation project: modulation, errors and a link budget', 'Start in network operations or field work and move toward planning', 'Work with open-source tools such as GNU Radio, ns-3 or Open5GS', 'Study engineering at a university and use this path for practice'], portfolio: ['A modulation and error simulation with bit error curves', 'A link budget for a wireless link with assumptions', 'A packet capture analysis report of a network problem'], certifications: [['cisco-ccna', 'Shows associate-level networking knowledge; the exam costs money and the price was not seen.'], ['comptia-network', 'Shows foundational networking skills. Named from general knowledge and not checked online; look at the issuer site before you pay.'], ['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can convert between decibels and ratios', 'I can compute the Shannon capacity of a channel', 'I can simulate a modulation and measure the bit error rate', 'I can build and decode a Hamming code', 'I can compute a free-space link budget and a margin', 'I can compute a fibre loss budget', 'I can read a packet capture and find a fault', 'I can size a trunk group with Erlang B'],
    specializations: ['RF and antennas', 'Optical networks', 'Mobile core networks', 'Satellite communications'],
  },
  levels: [
    lvl('You can describe signals, decibels and noise in numbers.', [
      m('signals-bandwidth', 'Signals, frequency and bandwidth', 'Every communication system carries signals, and the frequencies they use decide how much information fits.', ['Describe a sine wave by frequency, amplitude and phase', 'Compute a spectrum with the Fourier transform', 'Relate bandwidth to data rate'], { 'Frequency': 'The number of cycles per second, in hertz.', 'Bandwidth': 'The width of the range of frequencies that a signal uses.', 'Spectrum': 'The amount of a signal at each frequency.' },
        'A signal can be seen as a sum of sine waves, and the Fourier transform shows which frequencies it contains. A pure tone has one peak, and a square wave has odd harmonics that fall off slowly. A channel passes only a range of frequencies, and a rule of thumb says that a faster signal needs more bandwidth, so telephone speech is limited to about 3.4 kilohertz. The sample finds the frequencies in a mixed signal.', 'The sample computes the spectrum of a mixture of two tones with noise.',
        `
import numpy as np
fs, T = 8000, 1.0
t = np.arange(0, T, 1 / fs)
x = np.sin(2 * np.pi * 440 * t) + 0.5 * np.sin(2 * np.pi * 1200 * t) + 0.2 * np.random.default_rng(1).normal(size=t.size)
X = np.abs(np.fft.rfft(x)) / t.size * 2; f = np.fft.rfftfreq(t.size, 1 / fs)
peaks = [(round(float(f[i])), round(float(X[i]), 2)) for i in np.argsort(X)[-2:][::-1]]
print("strongest frequencies (Hz, amplitude):", peaks)
`, ['Create a signal with three tones and find them in the spectrum.', 'You list the frequencies and the amplitudes.'],
        [['A signal repeats 440 times per second. What is its frequency in Hz?', 440, 0, '440', 'Cycles per second.'], ['A voice channel passes 300 to 3,400 Hz. What is its bandwidth in Hz?', 3100, 0, '3400 - 300', 'High minus low.'], ['What does the Fourier transform show?', 'The frequencies in a signal', 'The price', 'The distance', 'It splits a signal into sine waves.']],
        { tools: ['python'], skills: ['Spectrum', 'Bandwidth'], example: 'A recording sounds muffled on a phone line, because the channel keeps only frequencies below about 3.4 kHz.', resources: { 'think-dsp': 'Learn spectra with Python', 'ocw-signals': 'See the signals lectures', 'ocw-signals-video': 'Watch the lectures' }, replaces: ['telecommunications-m1'] }),
      m('decibels-noise', 'Decibels, noise and signal-to-noise ratio', 'Telecom engineers use decibels because gains and losses add, and noise sets the limit of every link.', ['Convert between ratios and decibels', 'Compute thermal noise power', 'Compute signal-to-noise ratio'], { 'Decibel': 'A logarithmic unit for ratios of power.', 'dBm': 'Decibels relative to one milliwatt.', 'SNR': 'Signal-to-noise ratio, the signal power over the noise power.' },
        'A ratio of power P1 to P2 in decibels is ten times the logarithm of the ratio, so a doubling is 3 dB and a factor of ten is 10 dB. Gains and losses in a chain are simply added. Thermal noise power is Boltzmann constant times temperature times bandwidth, which at room temperature is minus 174 dBm per hertz, so a 1 MHz bandwidth has about minus 114 dBm of noise. The signal must be well above this noise to be received.', 'The sample converts units and computes noise and SNR for a receiver.',
        `
import math
db = lambda r: 10 * math.log10(r); frm = lambda d: 10 ** (d / 10)
print("x2:", round(db(2), 2), "dB | x10:", db(10), "dB | 30 dBm =", frm(30 - 30), "W")
k, T = 1.380649e-23, 290
for bw in (1e3, 1e6, 20e6):
    n_dbm = 10 * math.log10(k * T * bw / 1e-3); print(f"bandwidth {bw:>10.0f} Hz: thermal noise {n_dbm:6.1f} dBm")
rx_dbm = -85; noise_dbm = 10 * math.log10(k * T * 20e6 / 1e-3) + 6      # 6 dB noise figure
print("SNR at -85 dBm on 20 MHz with 6 dB noise figure:", round(rx_dbm - noise_dbm, 1), "dB")
`, ['Compute the noise floor and the SNR for a 5 MHz receiver with a 5 dB noise figure and a received power of minus 90 dBm.', 'You state if the link can work.'],
        [['A gain of 100 times in power is how many dB?', 20, 0, '10 * 2', 'Ten times the logarithm of 100.'], ['Doubling power is about how many dB (1 decimal)?', 3.0, 0.1, '10 * 0.30103', 'Ten times log of two.'], ['Why use decibels?', 'Gains and losses add', 'They are shorter words', 'They are legal', 'Logs turn products into sums.']],
        { tools: ['python'], skills: ['Decibels', 'Noise'], example: 'A link works at 1 MHz and fails at 20 MHz, because the noise power grew by 13 dB with the bandwidth.', resources: { 'aac-textbook': 'Review basics of signals and units', 'ocw-digital-communications': 'See the noise and capacity chapters' } }),
      m('shannon-capacity', 'The Shannon limit', 'The capacity formula shows the best possible rate of a channel and what you can trade to reach it.', ['Compute the Shannon capacity', 'Explain the trade between bandwidth and power', 'Compare real rates with the limit'], { 'Capacity': 'The highest rate at which information can be sent with arbitrarily few errors.', 'Spectral efficiency': 'Bits per second per hertz of bandwidth.', 'Eb/N0': 'Energy per bit over noise power density.' },
        'The capacity of a channel is its bandwidth times the logarithm to base two of one plus the signal-to-noise ratio. Doubling the bandwidth doubles the capacity at fixed SNR, while doubling the signal power adds only about one bit per second per hertz at high SNR. A voice line with 3 kHz and 30 dB SNR has a capacity of about 30 kilobits per second, which explains the speed limit of analog modems.', 'The sample computes capacities and shows the diminishing return of power.',
        `
import math
C = lambda bw, snr_db: bw * math.log2(1 + 10 ** (snr_db / 10))
print("voice line 3.1 kHz, 30 dB:", round(C(3100, 30) / 1000, 1), "kbit/s")
print("Wi-Fi 20 MHz, 25 dB:", round(C(20e6, 25) / 1e6, 1), "Mbit/s")
for snr in (0, 10, 20, 30): print(f"SNR {snr:2} dB -> {math.log2(1 + 10 ** (snr / 10)):.2f} bit/s/Hz")
`, ['Compute the capacity for a 10 MHz channel at 15 dB and say how much power you would add to double it at a fixed bandwidth.', 'You show the formula steps.'],
        [['A channel has SNR 1023. What is log2 of one plus SNR?', 10, 0, '__import__("math").log2(1 + 1023)', 'Log2 of 1024.'], ['3.1 kHz at SNR 1000 gives about how many kbit/s (round)?', 31, 1, '3.1 * __import__("math").log2(1 + 1000)', 'Bandwidth times bits per hertz.'], ['What gives the larger gain at high SNR?', 'More bandwidth', 'A little more power', 'A longer cable', 'Capacity is linear in bandwidth.']],
        { tools: ['python'], skills: ['Channel capacity', 'Trade-offs'], example: 'A designer doubles the transmit power to double the speed and gets only a small gain, because capacity grows with the logarithm of power.', resources: { 'ocw-digital-communications': 'Study the capacity theorem', 'ocw-wireless': 'See capacity in wireless channels' } }),
    ]),
    lvl('You can modulate, sample and protect data against errors.', [
      m('modulation-ber', 'Modulation and bit error rate', 'Modulation puts bits onto a carrier, and the error rate shows how well it survives noise.', ['Explain amplitude, frequency and phase modulation', 'Simulate BPSK and QPSK', 'Measure the bit error rate'], { 'Carrier': 'A wave that is changed to carry information.', 'Symbol': 'A unit of the signal that carries one or more bits.', 'BER': 'Bit error rate, the share of bits received wrongly.' },
        'AM varies the amplitude, FM the frequency, and digital systems change the phase or the amplitude of the carrier. BPSK sends one bit per symbol with two phases, and QPSK sends two bits with four phases, which doubles the rate at a small noise penalty. QAM with 16 or 64 points sends even more bits per symbol and needs higher SNR. A simulation adds Gaussian noise and counts how many bits are wrong.', 'The sample simulates BPSK and QPSK over noise and compares with theory.',
        `
import numpy as np, math
rng = np.random.default_rng(7)
def q(x): return 0.5 * math.erfc(x / math.sqrt(2))
n = 400_000
for snr_db in (0, 4, 8):
    ebn0 = 10 ** (snr_db / 10)
    bits = rng.integers(0, 2, n); s = 2 * bits - 1.0
    rx = s + rng.normal(scale=math.sqrt(1 / (2 * ebn0)), size=n)
    ber = np.mean((rx > 0) != bits)
    print(f"Eb/N0 {snr_db} dB: simulated BER {ber:.4f} | theory {q(math.sqrt(2 * ebn0)):.4f}")
`, ['Simulate QPSK with Gray mapping and compare the BER with BPSK at the same Eb/N0.', 'You explain why they match.'],
        [['BPSK carries how many bits per symbol?', 1, 0, '1', 'Two phases.'], ['16-QAM carries how many bits per symbol?', 4, 0, '__import__("math").log2(16)', 'Log2 of 16.'], ['What does a higher order modulation need?', 'A higher SNR', 'A lower frequency', 'A shorter cable', 'The points are closer together.']],
        { tools: ['python'], skills: ['Modulation', 'Simulation'], example: 'A Wi-Fi link falls back to a slower rate when the signal weakens, because the access point switches to a lower-order modulation.', resources: { pysdr: 'Follow the modulation chapters', gnuradio: 'Build flowgraphs', 'ocw-digital-communications': 'See the theory of detection' }, replaces: ['telecommunications-m2'] }),
      m('sampling-quantisation', 'Sampling and quantisation', 'Analog signals become digital through sampling and quantisation, and the rules of Nyquist prevent aliasing.', ['State the sampling theorem', 'Show aliasing', 'Compute quantisation noise'], { 'Sampling rate': 'The number of samples per second.', 'Aliasing': 'A false low frequency that appears when sampling too slowly.', 'Quantisation': 'Rounding a sample to one of a limited number of levels.' },
        'To keep a signal without loss, sample at more than twice its highest frequency. Sampling a 3 kHz tone at 4 kHz makes it look like a 1 kHz tone, which is aliasing, so a filter must remove high frequencies before the converter. Each extra bit of quantisation improves the signal to quantisation noise ratio by about 6 dB, which gives about 98 dB for 16 bits.', 'The sample shows aliasing and the effect of bit depth.',
        `
import numpy as np
fs = 4000; t = np.arange(0, 1, 1 / fs); x = np.sin(2 * np.pi * 3000 * t)
X = np.abs(np.fft.rfft(x)); f = np.fft.rfftfreq(t.size, 1 / fs)
print("3000 Hz sampled at 4000 Hz appears at", f[np.argmax(X)], "Hz")
fs = 48000; t = np.arange(0, 1, 1 / fs); sig = np.sin(2 * np.pi * 1000 * t)
for bits in (4, 8, 12, 16):
    L = 2 ** bits; xq = np.round((sig + 1) / 2 * (L - 1)) / (L - 1) * 2 - 1
    print(bits, "bits: SQNR", round(10 * np.log10(np.mean(sig ** 2) / np.mean((sig - xq) ** 2)), 1), "dB | rule 6.02n+1.76 =", round(6.02 * bits + 1.76, 1))
`, ['Choose the sampling rate and bit depth for telephone quality speech and justify them with numbers.', 'You compute the bit rate.'],
        [['A 3 kHz tone sampled at 4 kHz appears at what frequency in Hz?', 1000, 0, '4000 - 3000', 'The alias folds around half the rate.'], ['16 bits give about how many dB of SQNR (round)?', 98, 1, '6.02 * 16 + 1.76', 'Six dB per bit plus 1.76.'], ['What bit rate does 8,000 samples per second at 8 bits give in kbit/s?', 64, 0, '8000 * 8 / 1000', 'Rate times bits.']],
        { tools: ['python'], skills: ['Sampling', 'Quantisation'], example: 'A recording has a strange low whistle after sampling, because a high tone was not filtered and aliased into the audible range.', resources: { 'think-dsp': 'See sampling and aliasing examples', 'ocw-signals': 'Study the sampling theorem' } }),
      m('error-correction-hamming', 'Error detection and correction', 'Noise causes errors, and codes add redundancy so that the receiver can detect and fix them.', ['Compute parity and checksums', 'Encode and decode a Hamming code', 'Explain the cost of redundancy'], { 'Parity bit': 'An extra bit that makes the number of ones even or odd.', 'Hamming code': 'A code that can correct any single bit error.', 'Code rate': 'The ratio of data bits to total bits.' },
        'A parity bit detects one error but cannot say where it is. A Hamming (7,4) code adds three check bits to four data bits and locates and fixes any single error, with a code rate of 4 over 7. More redundancy corrects more errors and lowers the useful rate. Real systems use stronger codes, but the principle is the same: trade rate for reliability.', 'The sample encodes four bits, flips one and recovers the data.',
        `
import itertools
G = [[1,1,0,1],[1,0,1,1],[1,0,0,0],[0,1,1,1],[0,1,0,0],[0,0,1,0],[0,0,0,1]]    # rows: p1 p2 d1 p3 d2 d3 d4
def encode(d): return [sum(g * x for g, x in zip(row, d)) % 2 for row in G]
def decode(r):
    s = [(r[0] ^ r[2] ^ r[4] ^ r[6]), (r[1] ^ r[2] ^ r[5] ^ r[6]), (r[3] ^ r[4] ^ r[5] ^ r[6])]
    pos = s[0] + 2 * s[1] + 4 * s[2]
    if pos: r = r[:]; r[pos - 1] ^= 1
    return [r[2], r[4], r[5], r[6]], pos
ok = 0
for d in itertools.product([0, 1], repeat=4):
    c = encode(list(d))
    for i in range(7):
        bad = c[:]; bad[i] ^= 1; out, pos = decode(bad); ok += out == list(d) and pos == i + 1
print("single errors corrected:", ok, "of", 16 * 7, "| code rate:", round(4 / 7, 3))
`, ['Encode the message 1011, flip bit 5 and decode it by hand and with the code.', 'You show the syndrome.'],
        [['A (7,4) code has a rate of what (2 decimals)?', 0.57, 0.01, '4 / 7', 'Data bits over total bits.'], ['How many errors can Hamming (7,4) correct?', 1, 0, '1', 'Any single bit error.'], ['What does parity alone give?', 'Detection of an odd number of errors', 'Correction', 'Encryption', 'It cannot find the position.']],
        { tools: ['python'], skills: ['Error correction', 'Coding'], example: 'A data link with a bit error rate of 1 in 1,000 delivers clean data after adding a code, at the cost of 43 percent of the capacity.', resources: { 'ocw-digital-communications': 'See coding theory chapters', pysdr: 'See coding in SDR practice' } }),
    ], [proj('link-simulator', 'A digital link simulator with modulation, noise and error correction', 'Build a Python simulator that sends bits through a noisy channel using BPSK and QPSK, with and without a Hamming code, and plot or tabulate the bit error rate against Eb/N0 compared with theory.', 'It proves that you can simulate and measure a communication link.', ['Modulation', 'Coding', 'Measurement'], ['python'],
      ['Define the system: Bit rate, modulation options and the channel model.', 'Write the transmitter and channel: Mapping, noise addition and a reproducible seed.', 'Write the receiver: Detection, decoding and error counting.', 'Run the experiments: Vary Eb/N0 from 0 to 10 dB with enough bits per point.', 'Compare with theory: Plot or list simulated and theoretical BER.', 'Write the report: Coding gain, rate loss and the limits of your model.'], ['The code', 'The results table', 'The report'], 'Simulated BER matches theory within statistical error and the coding gain is explained.',
      [['Simulation is correct', 30, 'Matches theory.'], ['Experiments are sufficient', 25, 'Enough bits per point.'], ['Coding is evaluated fairly', 25, 'Rate loss counted.'], ['Report is clear', 20, 'Limits named.']], ['Too few bits per point', 'Comparing different Eb/N0 definitions'], ['Add a fading channel'], 'Publish the code and the results.', 'Explain what coding gain means.', 'Python.')]),
    lvl('You can plan radio links with antennas and propagation.', [
      m('antennas-propagation', 'Antennas and propagation', 'The signal that arrives depends on the antennas and on how waves travel and fade.', ['Compute free-space path loss', 'Explain antenna gain', 'Describe fading and shadowing'], { 'Path loss': 'The loss of power over the distance between antennas.', 'Antenna gain': 'How much an antenna concentrates power in one direction.', 'Fading': 'Variation of signal strength caused by multiple paths and obstacles.' },
        'In free space, the loss grows with the square of the distance and the square of the frequency, which gives 32.4 dB plus 20 times log of the distance in kilometres plus 20 times log of the frequency in megahertz. In towns, the loss grows faster, with a path loss exponent of 3 to 4. Reflected waves add and cancel, so the signal at a point changes with position, which is fading, and buildings cause shadowing.', 'The sample computes path loss for several distances and frequencies.',
        `
import math
fspl = lambda d_km, f_mhz: 32.45 + 20 * math.log10(d_km) + 20 * math.log10(f_mhz)
for f in (900, 2400, 5800): print(f, "MHz:", [round(fspl(d, f), 1) for d in (0.1, 1, 10)], "dB at 0.1, 1, 10 km")
print("doubling distance adds", round(fspl(2, 900) - fspl(1, 900), 1), "dB in free space,", round(10 * 3.5 * math.log10(2), 1), "dB with exponent 3.5")
`, ['Compute the path loss for a 2.4 GHz link of 500 m in free space and with an exponent of 3.', 'You compare the two.'],
        [['Free-space loss at 1 km and 900 MHz is about how many dB (round)?', 91, 1, '32.45 + 20 * __import__("math").log10(1) + 20 * __import__("math").log10(900)', 'Use the formula.'], ['Doubling distance in free space adds about how many dB (1 decimal)?', 6.0, 0.1, '20 * __import__("math").log10(2)', 'Twenty times log of two.'], ['What does shadowing mean?', 'Slow variation caused by obstacles', 'A dark screen', 'Faster speed', 'Buildings block the signal.']],
        { tools: ['python'], skills: ['Propagation', 'Antennas'], example: 'A link planned with free-space numbers fails in a town, because the real path loss exponent was 3.5 and not 2.', resources: { 'ocw-wireless-intro': 'See the introduction to wireless', 'ocw-wireless': 'See propagation and fading', sionna: 'Look at a simulation library for channels' }, replaces: ['telecommunications-m4'] }),
      m('link-budget', 'Link budgets', 'A link budget adds all gains and losses to show if the received power is high enough.', ['Build a link budget in dB', 'Compute the margin', 'Choose the parameter to change'], { 'EIRP': 'Effective isotropic radiated power: transmit power plus antenna gain minus cable loss.', 'Sensitivity': 'The lowest received power at which a receiver works.', 'Fade margin': 'Extra power reserved for fading.' },
        'Start with the transmit power, add the transmit antenna gain, subtract the path loss and other losses, add the receive antenna gain and compare the result with the receiver sensitivity. The difference is the margin. A margin of 10 to 20 dB is common for fading. If the margin is too small, you can raise the antenna gain, lower the frequency, shorten the distance or accept a lower data rate.', 'The sample computes the margin of a 5 km 5.8 GHz link.',
        `
import math
fspl = lambda d_km, f_mhz: 32.45 + 20 * math.log10(d_km) + 20 * math.log10(f_mhz)
tx_dbm, g_tx, g_rx, cable = 20, 23, 23, 2
loss = fspl(5, 5800); rx = tx_dbm + g_tx - cable - loss + g_rx - cable
sens = -90
print("path loss:", round(loss, 1), "dB | received:", round(rx, 1), "dBm | margin over", sens, "dBm:", round(rx - sens, 1), "dB")
for d in (5, 10, 20, 40): print(d, "km margin:", round(tx_dbm + 2 * g_tx - 2 * cable - fspl(d, 5800) - sens, 1), "dB")
`, ['Design a link of 8 km at 2.4 GHz with a margin of at least 15 dB and choose the antennas.', 'You show the table of gains and losses.'],
        [['Transmit 20 dBm, gains 23 plus 23, losses 2 plus 2 and path loss 121.7 dB give how many dBm received?', -59.7, 0.1, '20 + 23 + 23 - 2 - 2 - 121.7', 'Add gains and subtract losses.'], ['Received minus 59.7 dBm with a sensitivity of minus 90 dBm gives what margin in dB?', 30.3, 0.1, '-59.7 + 90', 'Difference between the two levels.'], ['What gives more margin for the same distance?', 'Higher antenna gain', 'A thinner cable', 'A taller tower name', 'Gain adds in dB at both ends.']],
        { tools: ['python'], skills: ['Link budget', 'Margins'], example: 'A rural link is planned with no fade margin and drops every rainy day, and a larger dish adds 6 dB and fixes it.', resources: { 'ocw-wireless': 'See link analysis', 'ocw-digital-communications': 'See the receiver requirements' } }),
      m('optical-fibre', 'Optical fibre and the loss budget', 'Fibre carries enormous capacity with low loss, and the loss budget decides how far a link reaches.', ['Describe single-mode and multi-mode fibre', 'Compute a loss budget', 'Explain wavelength division multiplexing'], { 'Attenuation': 'Loss of optical power per kilometre.', 'Splice': 'A permanent joint of two fibres.', 'WDM': 'Wavelength division multiplexing, many wavelengths on one fibre.' },
        'Single-mode fibre has low loss, about 0.35 decibels per kilometre at 1310 nanometres and 0.2 at 1550 nanometres, and carries signals over tens of kilometres. The budget sums the fibre loss, the splices at about 0.1 dB each and the connectors at about 0.5 dB each, and compares it with the power budget of the transmitter and the receiver. WDM sends many wavelengths on the same fibre and multiplies its capacity. Never look into a fibre end: the light is invisible and can damage the eye.', 'The sample computes a loss budget for a 40 km link.',
        `
tx_dbm, rx_sens = 0, -28
length_km, att = 40, 0.25
splices, conns = 12, 4
loss = length_km * att + splices * 0.1 + conns * 0.5
margin = tx_dbm - loss - rx_sens
print("total loss:", round(loss, 1), "dB | margin:", round(margin, 1), "dB", "(add 3 dB for ageing and repairs)" if margin > 3 else "(too small)")
print("channels x rate:", 40, "x 100 Gbit/s =", 40 * 100 / 1000, "Tbit/s on one fibre pair")
`, ['Compute the maximum length of a link with a budget of 25 dB and say how many splices you assume.', 'You keep a margin of 3 dB.'],
        [['40 km at 0.25 dB/km plus 12 splices at 0.1 dB and 4 connectors at 0.5 dB total how many dB?', 13.2, 0.01, '40 * 0.25 + 12 * 0.1 + 4 * 0.5', 'Add the three parts.'], ['Why add margin to a fibre budget?', 'Ageing and repairs add loss', 'The fibre grows', 'Light is slower', 'Future splices cost loss.'], ['What is a safety rule for fibre?', 'Never look into a fibre end', 'Bend it sharply', 'Touch the glass', 'Invisible light can harm the eye.']],
        { tools: ['python'], skills: ['Optical budgets', 'Fibre basics'], example: 'A new link works in the lab and fails on site, because a damaged connector added 3 dB, which is more than the margin.', resources: { 'ocw-digital-communications': 'See capacity ideas applied to fibre', 'netacad-networking-basics': 'Review physical media' } }),
    ]),
    lvl('You can analyse IP traffic, voice and mobile networks.', [
      m('ip-packets-wireshark', 'IP networks and packet analysis', 'Most traffic now travels as IP packets, and a capture shows what really happens on the wire.', ['Describe layers and headers', 'Read a capture for delay and loss', 'Measure throughput'], { 'Packet': 'A unit of data with a header and a payload.', 'Latency': 'The time that a packet takes to travel.', 'Throughput': 'The rate of useful data delivered.' },
        'Data travels in packets with headers for addressing and control. A capture on your own network shows each packet, and you can measure round-trip time, retransmissions and the share of overhead. TCP throughput is limited by the window and the round-trip time: a window of 64 kilobytes at 100 milliseconds allows about 5 megabits per second. Capture only on networks that you own or may inspect.', 'The sample computes the TCP window limit and the efficiency of headers.',
        `
win_bytes, rtt_s = 65535, 0.100
print("max TCP throughput with 64 KB window and 100 ms RTT:", round(win_bytes * 8 / rtt_s / 1e6, 2), "Mbit/s")
for payload in (64, 512, 1460): print(payload, "bytes payload: efficiency", round(payload / (payload + 20 + 20 + 14) * 100, 1), "% (Ethernet+IP+TCP headers)")
bdp = 100e6 * rtt_s / 8; print("window needed for 100 Mbit/s at 100 ms:", round(bdp / 1024), "KB")
`, ['Analyse a capture of your own browsing and report the round-trip time, one retransmission if present and the largest transfer.', 'You describe what you found.'],
        [['A 65,535-byte window and 100 ms RTT allow how many Mbit/s (2 decimals)?', 5.24, 0.01, '65535 * 8 / 0.1 / 1e6', 'Window over round-trip time.'], ['A 1,460-byte payload with 54 bytes of headers has what efficiency in percent (round)?', 96, 1, '1460 / 1514 * 100', 'Payload over total.'], ['What is latency?', 'The time a packet takes to travel', 'The size of a packet', 'The price', 'It is a delay.']],
        { tools: ['wireshark', 'python'], skills: ['Packet analysis', 'Throughput'], example: 'A file transfer is slow on a satellite link, because the window is small compared with the long round-trip time.', resources: { 'wireshark-docs': 'Learn the capture and filters', iperf: 'Measure throughput', cnp3: 'Study protocols in depth', mininet: 'Build test networks in software' }, replaces: ['telecommunications-m3'] }),
      m('voip-sip', 'Voice over IP and call quality', 'Voice needs steady delivery, and a few numbers decide if a call sounds good.', ['Compute VoIP bandwidth', 'Explain jitter and loss', 'Describe SIP signalling'], { 'Codec': 'A method that compresses and decompresses audio.', 'Jitter': 'Variation in the delay of packets.', 'SIP': 'Session Initiation Protocol, used to set up calls.' },
        'A voice codec at 64 kilobits per second sends 160 bytes every 20 milliseconds, and with headers each packet is 214 bytes, which gives about 85.6 kilobits per second on the line. Delay above about 150 milliseconds, jitter and loss above one percent reduce quality. A jitter buffer smooths delay variation at the cost of extra delay. SIP sets up and ends calls, and the audio travels separately.', 'The sample computes the bandwidth and the mouth-to-ear delay.',
        `
codec_kbps, ptime_ms = 64, 20
payload = codec_kbps * 1000 / 8 * ptime_ms / 1000
pkt = payload + 12 + 8 + 20 + 14
rate = pkt * 8 * (1000 / ptime_ms) / 1000
print("payload", payload, "bytes | packet", pkt, "bytes | line rate", round(rate, 1), "kbit/s")
delay = 20 + 20 + 40 + 40 + 20       # packetising, encoding, network, jitter buffer, decoding (ms)
print("mouth-to-ear delay:", delay, "ms ->", "good" if delay < 150 else "poor")
print("calls on a 10 Mbit/s link at 70 percent load:", int(10_000 * 0.7 / rate))
`, ['Compute the number of calls on a 2 Mbit/s uplink for a codec at 8 kbit/s with 20 ms packets.', 'You include header overhead.'],
        [['64 kbit/s for 20 ms makes how many bytes of payload?', 160, 0, '64000 / 8 * 0.02', 'Rate over eight times time.'], ['What is jitter?', 'Variation in packet delay', 'Packet size', 'Cable length', 'Delay changes between packets.'], ['What does SIP do?', 'Sets up and ends calls', 'Compresses audio', 'Cools servers', 'It handles signalling.']],
        { tools: ['wireshark', 'python'], skills: ['VoIP', 'Call quality'], example: 'Calls sound choppy at certain times, and a capture shows bursts of jitter when a backup runs on the same link.', resources: { 'asterisk-docs': 'Set up a test PBX in a lab', kamailio: 'See a SIP server', 'wireshark-docs': 'Use the telephony analysis tools' } }),
      m('cellular-5g', 'Cellular networks from 2G to 5G', 'Mobile networks reuse frequencies in cells and hand calls over as users move, and each generation improved the radio and the core.', ['Explain cells and frequency reuse', 'Compare generations', 'Describe the parts of a mobile core network'], { 'Cell': 'The area served by one base station.', 'Handover': 'Moving a call from one cell to another without breaking it.', 'Core network': 'The part of the network that manages users, sessions and routing.' },
        'Reusing the same frequency in distant cells multiplies capacity, and a reuse factor of 7 means each cell gets one seventh of the channels. Handover keeps calls alive while users move. 2G brought digital voice, 3G data, 4G all-IP networks and 5G adds higher speed, lower delay and many devices, with a core split into network functions. Open-source cores let you test this in a lab with simulated users.', 'The sample computes capacity from reuse and sector counts.',
        `
channels, reuse, sectors = 420, 7, 3
per_cell = channels // reuse
print("channels per cell with reuse 7:", per_cell, "| per sector:", per_cell // sectors)
cell_radius_km = 2; area = 2.598 * cell_radius_km ** 2
users_per_km2 = 5000
print("cell area:", round(area, 1), "km2 -> users in the cell:", round(area * users_per_km2), "| per channel:", round(area * users_per_km2 / per_cell, 1))
for g, rate, lat in (("2G", "0.1 Mbit/s", "500 ms"), ("3G", "2-40 Mbit/s", "100 ms"), ("4G", "10-150 Mbit/s", "30 ms"), ("5G", "50-1000 Mbit/s", "1-20 ms")): print(g, rate, lat)
`, ['Draw a cell plan for a small town with reuse factor 3 and explain the interference trade-off.', 'You compute channels per cell.'],
        [['420 channels with a reuse factor of 7 give how many channels per cell?', 60, 0, '420 / 7', 'Divide the channels.'], ['Which generation introduced all-IP networks?', '4G', '2G', '3G', 'LTE is all-IP.'], ['What does handover do?', 'Keeps a call alive while moving between cells', 'Raises the price', 'Cools the tower', 'It switches the serving cell.']],
        { tools: ['python'], skills: ['Cellular design', 'Network generations'], example: 'A crowded stadium has full signal and no data, because too many users share too few channels in one cell.', resources: { open5gs: 'Run a core network in a lab with simulated users', 'ocw-wireless': 'See cellular system design', ns3: 'Simulate networks' } }),
    ], [proj('network-analysis-report', 'A network and link analysis report with measurements', 'Analyse a network of your own: capture traffic, measure round-trip time and throughput, compute the TCP limit, and design a wireless link budget for an extension, with a report that explains every number.', 'It shows that you can combine measurement and planning.', ['Analysis', 'Planning', 'Reporting'], ['wireshark', 'python'],
      ['Plan the measurements: Which paths and times and how to repeat them.', 'Capture and measure: Round-trip time, throughput and retransmissions on your own network.', 'Compute the limits: TCP window limit and header efficiency for the observed paths.', 'Design the extension: A link budget with antennas, losses and a margin.', 'Check the design: Compare with measured signal levels if available or with a simulation.', 'Write the report: Findings, the design and the risks, with all assumptions.'], ['The measurement data', 'The link budget', 'The report'], 'Every number in the report can be traced to a measurement or a stated assumption.',
      [['Measurements are reproducible', 25, 'Method stated.'], ['Computations are correct', 30, 'Units checked.'], ['Design has a margin', 20, 'Margin justified.'], ['Report is clear', 25, 'Assumptions listed.']], ['Capturing on networks you do not own', 'Single measurement only'], ['Compare two frequency bands'], 'Publish the report without private data.', 'Explain how you measured the round-trip time.', 'Wireshark and Python.')]),
    lvl('You can plan capacity, satellites and software radios and respect the rules.', [
      m('traffic-erlang', 'Traffic engineering with Erlang B', 'A network cannot serve everyone at once, so engineers size it from the traffic and an accepted blocking rate.', ['Compute traffic in erlangs', 'Use the Erlang B formula', 'Size a trunk group'], { 'Erlang': 'A unit of traffic: one channel busy for the whole hour.', 'Blocking probability': 'The chance that a call finds all channels busy.', 'Busy hour': 'The hour with the highest traffic.' },
        'Traffic in erlangs is the number of calls per hour times the average duration in hours: 300 calls of 3 minutes make 15 erlangs. The Erlang B formula gives the share of calls that are blocked for a given number of channels, and with 15 erlangs and 22 channels the blocking is about 1 percent. The same method sizes call centres and radio channels, and the busy hour decides the design.', 'The sample computes Erlang B and the number of channels for 1 percent blocking.',
        `
def erlang_b(a, n):
    b = 1.0
    for k in range(1, n + 1): b = a * b / (k + a * b)
    return b
a = 300 * 3 / 60
print("traffic:", a, "erlang")
for n in (15, 18, 20, 22, 25): print(n, "channels: blocking", round(erlang_b(a, n) * 100, 2), "%")
n = next(n for n in range(1, 200) if erlang_b(a, n) <= 0.01); print("channels for 1 percent blocking:", n)
`, ['Size a trunk group for 40 erlangs at 2 percent blocking and say how it changes at 1 percent.', 'You give both channel counts.'],
        [['600 calls per hour of 2 minutes make how many erlangs?', 20, 0, '600 * 2 / 60', 'Calls times hours.'], ['What does blocking probability mean?', 'The chance that all channels are busy', 'The cable length', 'The price', 'A call is refused.'], ['Which hour sizes a network?', 'The busy hour', 'The quietest hour', 'The average hour', 'Peak load decides.']],
        { tools: ['python'], skills: ['Erlang B', 'Capacity planning'], example: 'A call centre is sized for the daily average and fails on Monday mornings, because the busy hour carries three times the traffic.', resources: { 'ocw-digital-communications': 'See the queueing and traffic parts', ns3: 'Simulate traffic on networks' } }),
      m('satellite-sdr', 'Satellite links and software-defined radio', 'Satellites have very long links with large delays, and software-defined radio lets you receive and study them.', ['Compute satellite path loss and delay', 'Explain a software-defined receiver', 'Work within the rules'], { 'Geostationary orbit': 'An orbit at 35,786 km where a satellite stays above one point.', 'Round-trip delay': 'The time for a signal to go there and back.', 'SDR': 'A radio whose processing is done by software.' },
        'A geostationary satellite is 35,786 kilometres away, so a signal needs about 120 milliseconds one way and about 480 milliseconds for a request and reply through the satellite. The path loss at 12 GHz is about 205 dB, which needs large dishes and low-noise receivers. A software-defined radio samples a wide band and lets you demodulate in Python, and it is a good tool for learning. Receive only, and transmit only if you hold a licence.', 'The sample computes delay and path loss for a geostationary link.',
        `
import math
c = 299792.458
d = 35786
print("one-way delay:", round(d / c * 1000), "ms | request and reply via satellite:", round(4 * d / c * 1000), "ms")
fspl = lambda d_km, f_mhz: 32.45 + 20 * math.log10(d_km) + 20 * math.log10(f_mhz)
for f in (4000, 12000, 20000): print(f / 1000, "GHz path loss:", round(fspl(d, f), 1), "dB")
leo = 550; print("LEO at", leo, "km one-way delay:", round(leo / c * 1000, 1), "ms")
`, ['Compare the round-trip delay and path loss for a geostationary and a low-orbit link and say which suits video calls.', 'You use the numbers.'],
        [['35,786 km at the speed of light takes how many ms (round)?', 119, 1, '35786 / 299792.458 * 1000', 'Distance over speed.'], ['How many ms is a request and reply through a geostationary satellite (round)?', 478, 2, '4 * 35786 / 299792.458 * 1000', 'Four legs of the path.'], ['What may you do with a receive-only SDR?', 'Receive and analyse signals', 'Transmit on any band', 'Jam others', 'Transmitting needs a licence.']],
        { tools: ['python'], skills: ['Satellite links', 'SDR'], example: 'A video call over a geostationary link feels awkward, because each reply needs about half a second.', resources: { pysdr: 'Follow the receive exercises', gnuradio: 'Build receivers in a flowgraph', 'ocw-wireless': 'See link design for systems' } }),
      m('wifi-ofdm-mimo', 'Wi-Fi, OFDM and MIMO', 'Modern wireless systems split the band into many slow carriers and use several antennas, and the numbers show why this works.', ['Explain OFDM and the cyclic prefix', 'Compute rates from subcarriers and modulation', 'Explain what MIMO adds'], { 'OFDM': 'Orthogonal frequency division multiplexing, sending data on many narrow subcarriers.', 'Cyclic prefix': 'A copy of the end of a symbol placed before it to absorb delay spread.', 'MIMO': 'Using several transmit and receive antennas.' },
        'OFDM divides a wide channel into many narrow subcarriers, so each symbol is long and a multipath echo does not blur it, and a cyclic prefix absorbs the echoes. The rate is the number of data subcarriers times bits per symbol times the code rate, over the symbol time. With 234 data subcarriers, 6 bits per symbol, a code rate of 3 over 4 and 4 microseconds per symbol, the rate is 263 megabits per second. MIMO with two spatial streams doubles this when the channel is rich enough.', 'The sample computes OFDM rates and shows the IFFT in action.',
        `
import numpy as np
n_sc, bits, rate_code, t_sym = 234, 6, 3 / 4, 4e-6
print("OFDM rate:", round(n_sc * bits * rate_code / t_sym / 1e6), "Mbit/s per stream | two streams:", round(2 * n_sc * bits * rate_code / t_sym / 1e6), "Mbit/s")
rng = np.random.default_rng(2)
sym = rng.choice([-1, 1], 64) + 1j * rng.choice([-1, 1], 64)
tx = np.fft.ifft(sym); tx_cp = np.concatenate([tx[-16:], tx])
rx = np.convolve(tx_cp, [1, 0.5, 0.2])[:tx_cp.size][16:]              # multipath channel
eq = np.fft.fft(rx) / np.fft.fft([1, 0.5, 0.2], 64)
print("symbols recovered with a cyclic prefix:", int(np.sum(np.sign(eq.real) == sym.real) + np.sum(np.sign(eq.imag) == sym.imag)), "of 128 components")
`, ['Compute the rate for 52 subcarriers, 4 bits, rate 1/2 and 4 microseconds and compare it with the example above.', 'You explain the difference.'],
        [['234 subcarriers, 6 bits, rate 0.75 and 4 us per symbol give how many Mbit/s (round)?', 263, 1, '234 * 6 * 0.75 / 4', 'Bits per symbol over symbol time.'], ['What does the cyclic prefix absorb?', 'Multipath echoes', 'Heat', 'Noise from space', 'It protects against delay spread.'], ['What does MIMO add?', 'Parallel streams or better reliability', 'A longer cable', 'A lower frequency', 'Several antennas use the channel better.']],
        { tools: ['python'], skills: ['OFDM', 'MIMO'], example: 'A Wi-Fi link in a metal warehouse works well with several antennas, because reflections help to separate the spatial streams.', resources: { pysdr: 'See OFDM examples', 'ocw-wireless': 'Study multipath and diversity', gnuradio: 'Build an OFDM chain' } }),
    ]),
    lvl('You can run networks reliably, securely and with quality in mind.', [
      m('regulation-safety-career', 'Spectrum rules, safety and your next step', 'Radio spectrum is shared by law, and high-power transmitters can harm people, so professionals follow the rules.', ['Explain licensing of spectrum', 'List basic safety rules for RF and optics', 'Plan a portfolio and further study'], { 'Licence': 'Legal permission to use a frequency band or to operate a station.', 'Exposure limit': 'The maximum level of radio energy that people may be exposed to.', 'ISM band': 'A band that may be used without a licence under power limits.' },
        'Governments allocate bands to services, and transmitting without permission can cause harmful interference with emergency radio and carry penalties. Licence-exempt bands, such as the one at 2.4 GHz, have power limits and share the band with others. High-power antennas need safe distances, and the work at heights, with lasers and with mains voltage needs training. Check the rules of your country, and practise with receive-only tools and simulations.', 'The sample computes a safe distance for an antenna from a power density limit.',
        `
import math
limit_w_m2 = 10.0                          # an example limit for a general public band; check the rules of your country
for eirp_w in (1, 100, 1000): print(eirp_w, "W EIRP: distance for", limit_w_m2, "W/m2 =", round(math.sqrt(eirp_w / (4 * math.pi * limit_w_m2)), 2), "m")
`, ['Write a plan for the next six months with one project, one course and one safety check.', 'The plan names the proof for each.'],
        [['A 100 W EIRP and a limit of 10 W/m2 give a distance of about how many m (2 decimals)?', 0.89, 0.01, '(100 / (4 * 3.14159 * 10)) ** 0.5', 'Square root of power over area.'], ['Why does spectrum need rules?', 'Users interfere with each other', 'Radio is slow', 'Antennas are heavy', 'Shared channels need order.'], ['What is a safe way to learn radio?', 'Receive-only tools and simulations', 'Transmit on any band', 'Use high power', 'This avoids interference.']],
        { tools: ['python'], skills: ['Regulation', 'RF safety'], example: 'A hobbyist transmits on an aviation band by mistake and is traced by the regulator, which is avoidable with a check of the band plan.', resources: { 'ocw-technical-communication': 'Practise technical reports for your portfolio', 'fe-electrical-spec': 'See topics of a licensing exam', 'nptel-courses': 'Find further telecom courses' } }),
      m('telecom-security', 'Security of communication systems', 'Networks carry private data and critical services, so security is part of the design, not an add-on.', ['Describe threats to links and signalling', 'Apply encryption and authentication', 'Plan monitoring and response'], { 'Encryption': 'Scrambling data so that only the holder of a key can read it.', 'Authentication': 'Proving who a user or device is.', 'Signalling attack': 'Abuse of control messages rather than of user data.' },
        'Radio links can be overheard, so data needs encryption, and users and devices need authentication so that rogue stations cannot join. Control messages, such as the setup of calls, can be abused to track users or to cause fraud, so networks filter signalling from outside. Monitor for unusual patterns, keep software updated and plan how to respond. Test only your own lab and never probe public networks.', 'The sample compares the time to try all keys of different lengths, to show why length matters.',
        `
rate = 1e12                                        # an attacker with a very large number of guesses per second
for bits in (40, 56, 80, 128): years = 2 ** bits / rate / 3.15e7; print(f"{bits}-bit key: about {years:.3g} years to try every key")
`, ['Write a short threat list for a small rural network with three threats, one control for each and the evidence you would watch.', 'You separate user data from signalling.'],
        [['A 128-bit key has how many times more keys than a 120-bit key?', 256, 0, '2 ** 8', 'Eight extra bits.'], ['Why authenticate devices?', 'To keep rogue stations out', 'To raise the speed', 'To lower the price', 'Only valid devices may join.'], ['Where may you test attacks?', 'In your own lab', 'On public networks', 'On a neighbour network', 'Testing others is illegal.']],
        { tools: ['wireshark', 'python'], skills: ['Network security', 'Threat lists'], example: 'A rural network uses an open wireless link without encryption and customers data is read by anyone in range.', resources: { 'wireshark-docs': 'Inspect your own lab traffic', frr: 'See routing security options' } }),
      m('network-planning-quality', 'Network planning, quality and operations', 'A good network is planned for growth and measured against targets, and operations keep it that way.', ['Set service targets', 'Compute availability from component failures', 'Plan monitoring and capacity growth'], { 'Availability': 'The share of time that a service works.', 'SLA': 'Service level agreement, a promise about quality and availability.', 'Redundancy': 'Duplicate parts so that one failure does not stop the service.' },
        'An availability of 99.9 percent allows about 8.8 hours of failure per year, and 99.99 percent allows under an hour. Two links in parallel, each 99 percent available, give 99.99 percent if failures are independent, but shared power or a shared duct breaks this assumption. Measure throughput, delay and loss all the time, and plan capacity so that peak use stays below about 70 percent of the link.', 'The sample computes downtime and availability of series and parallel systems.',
        `
year_h = 8760
for a in (0.99, 0.999, 0.9999): print(f"{a * 100:.2f} % -> downtime {year_h * (1 - a):.1f} h per year")
a = 0.99; print("two parallel 99 % links:", 1 - (1 - a) ** 2, "| two in series:", a * a)
growth, util = 0.3, 0.45
yrs = 0
while util < 0.7: util *= 1 + growth; yrs += 1
print("years until 70 percent load at 30 percent growth from 45 percent:", yrs)
`, ['Compute the yearly downtime for your own design with two parallel links and the shared failure cause.', 'You explain what is not independent.'],
        [['99.9 percent availability allows how many hours of downtime per year (1 decimal)?', 8.8, 0.1, '8760 * 0.001', 'One in a thousand of the year.'], ['Two parallel 99 percent links give what availability in percent?', 99.99, 0.001, '(1 - 0.01 ** 2) * 100', 'One minus both failing.'], ['Why does a shared duct matter?', 'One cut breaks both links', 'It adds speed', 'It lowers loss', 'The failures are not independent.']],
        { tools: ['python'], skills: ['Availability', 'Capacity growth'], example: 'Two redundant links share the same trench, and a single digger cuts both, which makes the redundancy worthless.', resources: { ns3: 'Model networks and failures', iperf: 'Measure link quality over time' } }),
    ], [proj('telecom-capstone', 'A complete communication system design with simulation and planning', 'Design a rural broadband solution: link budgets for a radio backhaul, a capacity plan with Erlang B or data traffic for 500 households, a simulated modulation and coding choice and a safety and regulation note.', 'It is the capstone that joins physical links, capacity and rules.', ['Systems design', 'Planning', 'Simulation'], ['python', 'wireshark'],
      ['Define the requirements: Households, services, coverage and budget.', 'Plan the radio backhaul: Link budget with margin for rain and fading.', 'Plan the capacity: Busy hour traffic and the number of channels or the data rate.', 'Choose modulation and coding: Simulate bit error for your options.', 'Plan safety and rules: Licence status, exposure distances and work safety.', 'Write the proposal: Design, numbers, risks and the cost estimate.'], ['The design package', 'The simulations', 'The proposal'], 'The numbers support the design with margins and the proposal states what could go wrong.',
      [['Link budget is sound', 25, 'Margin included.'], ['Capacity is planned', 25, 'Busy hour.'], ['Simulations support choices', 25, 'BER curves.'], ['Proposal covers rules and risks', 25, 'Licence and safety.']], ['Ignoring the busy hour', 'No fade margin'], ['Add a backup link'], 'Publish the design without private data.', 'Explain what happens in the busy hour.', 'Python.')]),
  ],
};
