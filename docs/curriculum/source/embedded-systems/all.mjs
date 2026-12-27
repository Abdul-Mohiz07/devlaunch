import { m, proj, lvl, nr } from '../_h.mjs';
const c = (code) => ({ lang: 'c', code });
export default {
  index: {
    introduction: ['Embedded software runs inside devices: thermostats, medical pumps, cars, sensors and toys. It has little memory, no operating system to hide behind, and it must often react within a fixed time, so careful, measured code matters more than clever code.', 'You learn C for hardware (bits, registers, volatile), inputs and outputs, timers and interrupts, serial buses, sensors, state machines, memory and the linker, power and battery life, real-time scheduling, watchdogs and updates, testing on a PC, and the workflow of a product. Samples are C programs that run on a PC with simulated registers, so you can test the logic without a board. A board is useful but not required.'],
    whoFor: 'Learners who want to write firmware, developers who work close to hardware, and electronics students who need a software base.',
    prerequisites: 'Some programming experience. C is introduced from the first modules, and basic electronics helps.',
    start: 'Begin with "What is inside a microcontroller". If you already know C, take the placement check and start at interrupts.',
    equipment: 'A computer with 8 to 16 GB of memory, a C compiler and an editor. A low-cost board and a few sensors are helpful. Work with low voltages only, and never connect mains power to your projects.',
    careers: [
      { title: 'Embedded software engineer', stage: 'entry', does: 'Writes and tests firmware for devices and fixes problems found on hardware. Reachable after the Intermediate level.', skills: ['C', 'Peripherals', 'Debugging', 'Testing'], tools: ['vscode', 'python'], interview: ['What does volatile do and when is it needed?', 'How do you share data between an interrupt and the main loop?'] },
      { title: 'Firmware engineer', stage: 'middle', does: 'Owns the software of a product, including drivers, updates and reliability. Reachable after the Advanced level.', skills: ['RTOS', 'Bootloaders', 'Memory budgets'], tools: ['vscode'], interview: ['How would you update firmware in the field safely?'] },
      { title: 'IoT firmware developer', stage: 'entry', does: 'Builds connected devices with sensors, radios and low power. Reachable after the Advanced level.', skills: ['Low power', 'Networking', 'Security'], tools: ['vscode', 'python'], interview: ['How do you make a battery device last a year?'] },
    ],
    career: { overview: 'Embedded skills are needed wherever a product has a processor: consumer devices, vehicles, medical equipment, industry and agriculture. Employers look for working samples more than certificates: a repository with tested drivers, a state machine and a power estimate says more than a list of tools. No certification is listed for this path, because work samples count more here.', entryRoutes: ['Publish three firmware projects with tests that run on a PC', 'Move from electronics, testing or general software work toward firmware', 'Contribute to open-source embedded libraries or documentation', 'Join an internship or a hardware club that ships real devices'], portfolio: ['A driver for a sensor with a host test using a simulated bus', 'A state machine product with a clear diagram and tests', 'A power budget with a calculation of battery life'], certifications: [] },
    readiness: ['I can use bit operations and volatile correctly', 'I can configure a timer for a PWM duty cycle and a period', 'I can write an interrupt service routine that is short and safe', 'I can write a driver with a simulated bus and test it on a PC', 'I can design a state machine', 'I can read a map file and budget memory', 'I can estimate battery life', 'I can check a task set against rate monotonic limits'],
    specializations: ['Real-time systems', 'Low-power IoT', 'Safety-critical firmware', 'Embedded Linux'],
  },
  levels: [
    lvl('You know what is inside a microcontroller and can use C for bits and registers.', [
      m('mcu-inside', 'What is inside a microcontroller', 'A microcontroller is a small computer on one chip, and its limits shape every design decision.', ['Name the parts of a microcontroller', 'Compare flash, RAM and registers', 'Explain the clock and its role'], { 'Flash': 'Memory that keeps the program without power.', 'RAM': 'Fast memory for variables that is lost without power.', 'Peripheral': 'A hardware block such as a timer or a serial port.' },
        'A microcontroller has a processor, flash for the program, a little RAM for data and peripherals that handle timing and communication, all connected by buses. A typical small chip has 64 kilobytes of flash and 8 kilobytes of RAM, so you cannot use large libraries or waste memory. The clock sets the speed: at 16 MHz, one instruction takes about 62.5 nanoseconds.', 'The program prints how long a loop takes at a given clock and how much memory a table uses.',
        c(`
#include <stdio.h>
#include <stdint.h>
int main(void) {
    double clock_hz = 16e6, cycles = 4.0;
    printf("instruction time: %.1f ns\\n", 1e9 / clock_hz);
    printf("loop of 1000 x %.0f cycles: %.2f ms\\n", cycles, 1000 * cycles / clock_hz * 1e3);
    uint16_t table[500];
    printf("table of %zu entries uses %zu bytes of 8192\\n", sizeof table / sizeof table[0], sizeof table);
    return 0;
}
`), ['Compute how many bytes a table of 1,000 readings of 16 bits needs and say if it fits in 8 KB of RAM with 2 KB left for the rest.', 'You give the answer in bytes.'],
        [['At 16 MHz, how many nanoseconds is one clock cycle?', 62.5, 0, '1e9 / 16e6', 'One over the frequency.'], ['A table of 500 entries of 2 bytes uses how many bytes?', 1000, 0, '500 * 2', 'Entries times size.'], ['Where is the program stored?', 'In flash', 'In RAM', 'In a register', 'Flash keeps it without power.']],
        { tools: ['vscode'], skills: ['Microcontroller basics', 'Memory limits'], example: 'A project fails to fit because a developer stores a 12 KB table in RAM on a chip with 8 KB, and moving it to flash solves it.', resources: { 'arduino-docs': 'Read the reference of a small board', 'aac-textbook': 'Review the basics of digital electronics' }, replaces: ['emb-m1'] }),
      m('c-bit-operations', 'Bit operations in C', 'Hardware registers are controlled by single bits, so setting, clearing and testing them is a daily skill.', ['Set, clear, toggle and test bits', 'Use masks and shifts', 'Pack and unpack fields'], { 'Mask': 'A number with the bits of interest set.', 'Shift': 'Moving bits left or right.', 'Register': 'A hardware location that controls a peripheral.' },
        'To set bit n, OR the value with one shifted left by n, to clear it AND with the inverted mask, and to toggle it XOR. A test is an AND with the mask. Use named constants for bit positions, and avoid magic numbers. Fields wider than one bit are read by shifting and masking, which is how you read a sensor status register.', 'The program uses bit operations on a simulated control register.',
        c(`
#include <stdio.h>
#include <stdint.h>
#define BIT(n) (1u << (n))
#define EN BIT(0)
#define IRQ BIT(3)
#define MODE_SHIFT 4
#define MODE_MASK (0x3u << MODE_SHIFT)
int main(void) {
    uint8_t reg = 0;
    reg |= EN; reg |= IRQ;
    reg = (uint8_t)((reg & ~MODE_MASK) | (2u << MODE_SHIFT));
    printf("reg=0x%02X enabled=%d irq=%d mode=%u\\n", reg, !!(reg & EN), !!(reg & IRQ), (reg & MODE_MASK) >> MODE_SHIFT);
    reg &= (uint8_t)~IRQ; reg ^= EN;
    printf("after clear and toggle: 0x%02X\\n", reg);
    return 0;
}
`), ['Write macros for a status register with a ready bit and a 3-bit error code and test them.', 'You print the values before and after a change.'],
        [['Setting bit 0 and bit 3 of a zero byte gives what decimal value?', 9, 0, '1 + 8', 'Bit 0 is 1 and bit 3 is 8.'], ['What operation clears a bit?', 'AND with the inverted mask', 'OR with the mask', 'Shift left', 'Zeroes remove the bit.'], ['What does 0x30 >> 4 give?', 3, 0, '0x30 >> 4', 'Shift right by four bits.']],
        { tools: ['vscode'], skills: ['Bit manipulation', 'C macros'], example: 'A driver writes a whole register to change one bit and wipes other settings, and a read-modify-write with masks fixes it.', resources: { 'compiler-explorer': 'See the assembly produced by bit operations', 'ocw-computation-structures': 'Review binary representation' } }),
      m('volatile-pointers-memory', 'Volatile, pointers and fixed-width types', 'The compiler assumes that memory only changes when your code changes it, and hardware breaks that assumption.', ['Explain volatile', 'Use pointers to hardware addresses', 'Choose fixed-width integer types'], { 'volatile': 'A keyword that tells the compiler a value can change without notice.', 'Memory-mapped register': 'A register that is accessed like a variable at a fixed address.', 'Fixed-width type': 'An integer type of known size such as uint16_t.' },
        'A status register can change at any moment, so the variable must be volatile, or the compiler may read it once and loop forever on the old value. Peripherals appear at fixed addresses and are accessed through volatile pointers. Use uint8_t, uint16_t and uint32_t, never plain int, because the size of int depends on the chip. A simulated register block lets you test such code on a PC.', 'The program simulates a peripheral and polls its volatile status register.',
        c(`
#include <stdio.h>
#include <stdint.h>
typedef struct { volatile uint32_t status; volatile uint32_t data; } uart_t;
static uart_t fake;                                   /* stands in for hardware at a fixed address */
#define UART (&fake)
static void hardware_tick(int t) { if (t == 3) { fake.data = 'A'; fake.status |= 1u; } }
int main(void) {
    int t = 0;
    while (!(UART->status & 1u)) { hardware_tick(t++); }
    printf("received '%c' after %d ticks, sizeof(uart_t)=%zu\\n", (char)UART->data, t, sizeof(uart_t));
    return 0;
}
`), ['Explain in two sentences what could go wrong with the polling loop above without volatile.', 'You mention optimisation.'],
        [['A struct of two uint32_t values has how many bytes?', 8, 0, '4 + 4', 'Four bytes each.'], ['Why is volatile needed for a status register?', 'The value can change without code writing it', 'It is faster', 'It saves RAM', 'The compiler must reread it.'], ['Which type has a known size?', 'uint16_t', 'int', 'long', 'Fixed-width types are exact.']],
        { tools: ['vscode'], skills: ['volatile', 'Memory-mapped IO'], example: 'A loop that waits for a flag works in debug builds and hangs in release builds, because the flag was not volatile and the compiler read it only once.', resources: { 'compiler-explorer': 'Compare the assembly with and without volatile', 'embedded-rust': 'See how another language models registers' } }),
    ]),
    lvl('You can use timers, interrupts and serial ports with correct calculations.', [
      m('gpio-timers-pwm', 'GPIO, timers and PWM', 'Pins, timers and pulse-width modulation are the base of all control, and the settings come from arithmetic.', ['Configure a pin as input or output', 'Compute timer reload values', 'Compute a PWM duty cycle'], { 'GPIO': 'A general purpose pin that software can read or write.', 'Prescaler': 'A divider that slows the clock of a timer.', 'Duty cycle': 'The share of a period for which a signal is high.' },
        'A timer counts clock ticks, and with a prescaler of p at clock f it ticks f over p times per second. For a period of T seconds the reload value is T times the tick rate minus one. PWM varies the duty cycle to control brightness or motor speed: the compare value is the duty times the period in ticks. Choose the prescaler so that the reload value fits in the register.', 'The program computes timer settings and checks the error.',
        c(`
#include <stdio.h>
#include <stdint.h>
#include <math.h>
int main(void) {
    double f = 16e6; unsigned presc = 64; double target_hz = 1000;
    double tick = f / presc;
    unsigned reload = (unsigned)lround(tick / target_hz) - 1;
    double actual = tick / (reload + 1);
    printf("tick %.0f Hz, reload %u (fits 16 bit: %d), actual %.3f Hz, error %.3f %%\\n", tick, reload, reload <= 65535, actual, (actual - target_hz) / target_hz * 100);
    double duty = 0.35; unsigned cmp = (unsigned)lround(duty * (reload + 1));
    printf("PWM compare for 35%%: %u of %u\\n", cmp, reload + 1);
    return 0;
}
`), ['Choose the prescaler and reload value for a 50 Hz servo signal on a 16 MHz clock with a 16-bit timer.', 'You report the error.'],
        [['16 MHz with a prescaler of 64 gives how many ticks per second?', 250000, 0, '16e6 / 64', 'Clock over prescaler.'], ['A 1 kHz period at 250 kHz tick has how many ticks?', 250, 0, '250000 / 1000', 'Tick rate over frequency.'], ['A 20 percent duty on 250 ticks has a compare value of what?', 50, 0, '0.2 * 250', 'Duty times the period.']],
        { tools: ['vscode', 'arduino-ide'], skills: ['Timers', 'PWM'], example: 'A motor controller runs rough because the PWM frequency is in the audible range, and a different prescaler moves it to 20 kHz.', resources: { 'arduino-docs': 'See the timer and PWM reference', platformio: 'Use a build system for several boards' } }),
      m('interrupts-isr', 'Interrupts and rules for service routines', 'Interrupts let hardware call your code at once, and they come with strict rules.', ['Explain interrupt flow and latency', 'Keep service routines short', 'Share data safely with the main loop'], { 'ISR': 'Interrupt service routine, code that runs when an interrupt happens.', 'Latency': 'The time from the event to the first instruction of the routine.', 'Race condition': 'A fault that depends on the timing of two parts of a program.' },
        'When an interrupt occurs, the processor saves its state and runs the routine, so the routine should only set a flag, store a value or push to a queue, and leave the work for the main loop. Shared variables must be volatile, and multi-byte values need protection, because an interrupt in the middle of a read can give half old and half new data. A safe pattern is a ring buffer with one writer and one reader.', 'The program shows a ring buffer filled by a simulated ISR and read by the main loop.',
        c(`
#include <stdio.h>
#include <stdint.h>
#define N 8
static volatile uint8_t buf[N]; static volatile uint8_t head, tail;
static void isr_put(uint8_t v) { uint8_t next = (head + 1) % N; if (next != tail) { buf[head] = v; head = next; } }
static int main_get(int *v) { if (tail == head) return 0; *v = buf[tail]; tail = (tail + 1) % N; return 1; }
int main(void) {
    for (int i = 10; i < 14; i++) isr_put((uint8_t)i);
    int v, sum = 0, n = 0;
    while (main_get(&v)) { sum += v; n++; }
    printf("read %d values, sum %d, buffer empty: %d\\n", n, sum, tail == head);
    return 0;
}
`), ['List three things that a service routine must not do and say why for each.', 'One of them is a long wait.'],
        [['A ring buffer of size 8 holds at most how many items with the full/empty rule used?', 7, 0, '8 - 1', 'One slot stays empty.'], ['What should an ISR do?', 'Set a flag or store data and return', 'Run long calculations', 'Wait for a button', 'Short routines keep latency low.'], ['Why can a 32-bit variable be read wrongly on an 8-bit chip?', 'The read takes several instructions', 'It is too big', 'It is signed', 'An interrupt can occur between the parts.']],
        { tools: ['vscode'], skills: ['Interrupts', 'Concurrency'], example: 'A control loop reads a timestamp that an interrupt updates, and once in a while it sees a time that jumps backwards, because the read was not protected.', resources: { 'quantum-leaps': 'Study event-driven design lessons', 'freertos-book': 'Read about interrupts in a real-time system' } }),
      m('uart-serial', 'Serial communication with UART', 'Serial ports are the first way to talk to a board, and the baud rate and framing must match on both sides.', ['Compute baud rate and byte time', 'Describe framing', 'Write a safe line reader'], { 'Baud rate': 'The number of symbols per second on a serial line.', 'Frame': 'A start bit, data bits and a stop bit that form one byte.', 'Buffer overflow': 'Writing past the end of a buffer.' },
        'A common frame has one start bit, eight data bits and one stop bit, so ten bits per byte. At 115,200 baud a byte takes about 87 microseconds and the line carries about 11,520 bytes per second. Receive data into a buffer with a size limit, because a long message without a line end can overflow it. The clock error between the two sides must be below about two percent.', 'The program parses lines from a byte stream with a size limit.',
        c(`
#include <stdio.h>
#include <string.h>
#define LINE_MAX_LEN 16
static char line[LINE_MAX_LEN]; static size_t len; static int overflowed;
static void on_byte(char b) {
    if (b == '\\n') { line[len] = 0; printf("line: '%s'%s\\n", line, overflowed ? " (was truncated)" : ""); len = 0; overflowed = 0; return; }
    if (len < LINE_MAX_LEN - 1) line[len++] = b; else overflowed = 1;
}
int main(void) {
    const char *stream = "T=21.5\\nHUM=40\\nTHIS LINE IS FAR TOO LONG FOR THE BUFFER\\nOK\\n";
    for (const char *p = stream; *p; p++) on_byte(*p);
    double baud = 115200; printf("byte time %.1f us, bytes per s %.0f\\n", 10 / baud * 1e6, baud / 10);
    return 0;
}
`), ['Compute the time to send a 64-byte message at 9,600 baud and decide if a 10 ms deadline can be met.', 'You show the calculation.'],
        [['At 115,200 baud with 10 bits per byte, how many bytes per second?', 11520, 0, '115200 / 10', 'Baud over bits per byte.'], ['How many bits does one 8N1 frame have?', 10, 0, '1 + 8 + 1', 'Start, data and stop.'], ['Why limit the line buffer size?', 'A long line could overflow it', 'It makes the line faster', 'It saves colours', 'Overflow corrupts memory.']],
        { tools: ['vscode', 'arduino-ide'], skills: ['UART', 'Safe input handling'], example: 'A device crashes when a terminal sends a line of 300 characters into a 64-byte buffer, and a length check fixes it.', resources: { 'arduino-docs': 'Read the serial reference', 'esp-idf': 'See the UART driver guide' }, replaces: ['emb-m1'] }),
    ], [proj('host-tested-blinker', 'A timer-driven LED controller with host tests', 'Write a timer and PWM calculation module and a serial command parser in C, test both on a PC with simulated registers, and document the timing numbers.', 'It is the first firmware sample that proves testing without hardware.', ['C', 'Timers', 'Testing'], ['vscode'],
      ['Define the requirements: Blink rate, brightness steps and the serial commands.', 'Write the timing module: Reload and compare values with a range check.', 'Write the parser: Bounded line buffer and command handling.', 'Write the host tests: Table-driven tests with expected values.', 'Simulate the registers: A fake register block for the module.', 'Document the numbers: Clock, prescaler, error and the memory used.'], ['The C source', 'The test output', 'The timing note'], 'All tests pass on a PC and the note explains each number.',
      [['Timing is correct', 30, 'Error stated.'], ['Parser is safe', 25, 'No overflow.'], ['Tests are meaningful', 25, 'Table-driven.'], ['Documentation is clear', 20, 'Numbers explained.']], ['Unbounded buffers', 'Tests that need hardware'], ['Add a second timer channel'], 'Publish the repository.', 'Explain how you test code without a board.', 'A C compiler and an editor.')]),
    lvl('You can read sensors over buses and structure code with state machines.', [
      m('adc-sensor-scaling', 'ADC readings and sensor scaling', 'A raw reading is a number of steps, and turning it into units needs scaling, calibration and filtering.', ['Convert counts to volts and units', 'Apply a linear calibration', 'Smooth readings with a simple filter'], { 'Count': 'The raw number from the converter.', 'Calibration': 'Adjusting values using known reference points.', 'Moving average': 'The average of the last few readings.' },
        'An ADC returns a count between zero and two to the power n minus one, and the voltage is the count times the reference divided by the number of steps. A sensor datasheet gives the relation between voltage and unit, for example 10 millivolts per degree with an offset. Use integer arithmetic where possible to save time and space, and smooth noisy readings with a moving average or an exponential filter.', 'The program converts counts to temperature with integer maths and filters them.',
        c(`
#include <stdio.h>
#include <stdint.h>
int main(void) {
    const uint16_t counts[] = {512, 515, 509, 700, 513, 511};       /* 700 is a spike */
    int32_t ema = counts[0] * 16;
    for (unsigned i = 0; i < sizeof counts / sizeof counts[0]; i++) {
        ema += (counts[i] * 16 - ema) / 4;                       /* alpha 1/4, fixed point */
        int32_t mv = (int32_t)(ema / 16) * 3300 / 1023;
        int32_t tenths = (mv - 500) ;                           /* 10 mV per degree, 500 mV at 0 C: tenths of a degree */
        printf("count %3u filtered %4d -> %4d mV -> %d.%d C\\n", counts[i], (int)(ema / 16), (int)mv, (int)(tenths / 10), (int)((tenths < 0 ? -tenths : tenths) % 10));
    }
    return 0;
}
`), ['Calibrate a sensor at two known points and compute the slope and offset for your own numbers.', 'You check the error at a third point.'],
        [['A 10-bit ADC at count 512 and a 3.3 V reference reads about how many mV (round)?', 1652, 1, '512 * 3300 / 1023', 'Count times reference over steps.'], ['Why use a filter?', 'To reduce noise and spikes', 'To add noise', 'To save power', 'Readings fluctuate.'], ['What does calibration use?', 'Known reference points', 'Random values', 'The colour', 'It fixes the scale and offset.']],
        { tools: ['vscode', 'python'], skills: ['ADC scaling', 'Filtering'], example: 'A temperature display jumps by 20 degrees when a motor starts, and a median filter hides the spikes.', resources: { 'arduino-docs': 'See analogRead and the reference voltage', 'edge-impulse': 'See sensor data preparation ideas' } }),
      m('i2c-spi-drivers', 'I2C and SPI drivers', 'Most sensors use I2C or SPI, and a driver that hides the bus makes code testable.', ['Compare I2C and SPI', 'Write a driver with a bus interface', 'Test a driver with a fake bus'], { 'I2C': 'A two-wire bus where devices have addresses.', 'SPI': 'A four-wire bus with a chip select for each device.', 'Bus abstraction': 'An interface that separates a driver from the real hardware.' },
        'I2C uses two lines and addresses, which saves pins and is slower, and SPI uses a clock, data lines and one select line per device, which costs pins and is faster. A good driver calls functions such as read register and write register through a table of functions, so on a PC you can supply a fake bus that returns known values. Then you can test conversion code and error handling without hardware.', 'The program tests a sensor driver with a fake I2C bus.',
        c(`
#include <stdio.h>
#include <stdint.h>
typedef struct { int (*read)(uint8_t addr, uint8_t reg, uint8_t *buf, int n); } bus_t;
static int fake_read(uint8_t addr, uint8_t reg, uint8_t *buf, int n) {
    if (addr != 0x48) return -1;                                   /* device not found */
    if (reg == 0x00 && n == 2) { buf[0] = 0x19; buf[1] = 0x80; return 0; }   /* 25.5 C: 0x1980 */
    return -2;
}
static int read_temp_tenths(const bus_t *b, uint8_t addr, int *out) {
    uint8_t d[2]; int r = b->read(addr, 0x00, d, 2); if (r) return r;
    int16_t raw = (int16_t)((d[0] << 8) | d[1]);
    *out = (raw >> 8) * 10 + ((raw & 0xFF) * 10) / 256;
    return 0;
}
int main(void) {
    bus_t bus = { fake_read }; int t;
    printf("ok: %d tenths, status %d\\n", (read_temp_tenths(&bus, 0x48, &t), t), read_temp_tenths(&bus, 0x48, &t));
    printf("wrong address status: %d\\n", read_temp_tenths(&bus, 0x49, &t));
    return 0;
}
`), ['Add a test for a bus that returns an error in the middle of a transfer and handle it in the driver.', 'The driver returns an error code and not garbage.'],
        [['A device at 7-bit address 0x48 equals which decimal address?', 72, 0, '0x48', 'Convert from hex.'], ['Which bus needs one select line per device?', 'SPI', 'I2C', 'UART', 'SPI uses chip select lines.'], ['Why use a bus interface?', 'The driver can be tested on a PC', 'It is shorter', 'It uses less RAM', 'A fake bus replaces hardware.']],
        { tools: ['vscode'], skills: ['I2C and SPI', 'Driver design'], example: 'A sensor driver is tested against a fake bus that returns error codes, and a missing check is found before the board is built.', resources: { platformio: 'Organise drivers and tests in a project', 'esp-idf': 'See driver APIs for buses', 'zephyr-docs': 'See a device model with buses' }, replaces: ['emb-m2'] }),
      m('state-machines', 'State machines', 'A device that reacts to events is a state machine, and writing it as one makes the behaviour clear and testable.', ['Describe states, events and transitions', 'Implement a table-driven machine', 'Test every transition'], { 'State': 'A condition in which a device waits for events.', 'Event': 'A trigger such as a button press or a timeout.', 'Transition': 'A change from one state to another.' },
        'List the states and the events, and for each pair decide the next state and the action. A table makes missing cases visible, and a test can walk through every row. Add timeouts as events, and a default for unexpected events, which is often an error state. Such machines are easy to draw, review and test, unlike nested conditions.', 'The program runs a door lock machine through a sequence of events.',
        c(`
#include <stdio.h>
typedef enum { LOCKED, OPENING, OPEN, ALARM, N_STATES } state_t;
typedef enum { E_KEY_OK, E_KEY_BAD, E_TIMEOUT, E_CLOSE, N_EVENTS } event_t;
static const state_t next[N_STATES][N_EVENTS] = {
    /* LOCKED    */ { OPENING, ALARM, LOCKED, LOCKED },
    /* OPENING */ { OPEN, ALARM, LOCKED, OPENING },
    /* OPEN      */ { OPEN, OPEN, LOCKED, LOCKED },
    /* ALARM     */ { ALARM, ALARM, LOCKED, ALARM },
};
static const char *name[] = {"LOCKED", "OPENING", "OPEN", "ALARM"};
int main(void) {
    event_t seq[] = { E_KEY_OK, E_KEY_OK, E_CLOSE, E_KEY_BAD, E_TIMEOUT };
    state_t s = LOCKED;
    for (unsigned i = 0; i < sizeof seq / sizeof seq[0]; i++) { state_t n = next[s][seq[i]]; printf("%s --%d--> %s\\n", name[s], (int)seq[i], name[n]); s = n; }
    printf("table cells: %d\\n", N_STATES * N_EVENTS);
    return 0;
}
`), ['Draw a state diagram for a coffee machine with four states and write the table.', 'Every cell has a value.'],
        [['A machine has 4 states and 4 events. How many table cells exist?', 16, 0, '4 * 4', 'States times events.'], ['What does a table make visible?', 'Missing cases', 'Colours', 'Speed', 'Empty cells stand out.'], ['What is a good default for an unexpected event?', 'A safe or error state', 'Ignore it silently', 'Reboot always', 'Unexpected input needs a defined result.']],
        { tools: ['vscode'], skills: ['State machines', 'Behaviour design'], example: 'A device hangs when a button is pressed during a firmware update, because the nested conditions did not cover that case, and a table would have shown the gap.', resources: { 'quantum-leaps': 'Study state machine lessons', 'nand2tetris': 'See state in hardware design' } }),
    ], [proj('sensor-node-firmware', 'A sensor node firmware core with drivers and a state machine, tested on a PC', 'Write the firmware core of a sensor node: an ADC reading and scaling module, an I2C driver with a fake bus, a state machine for sampling and reporting, and host tests for every transition.', 'It shows that you can structure firmware so that it can be tested.', ['Drivers', 'State machines', 'Testing'], ['vscode'],
      ['Specify the node: Sampling period, reporting rule and error handling.', 'Write the ADC module: Scaling, calibration and a filter.', 'Write the I2C driver: A bus interface and a fake bus.', 'Write the state machine: Table with timeouts and an error state.', 'Write the tests: Every transition and every bus error.', 'Measure resources: Report the size of the code and data and the worst-case time per cycle.'], ['The source files', 'The test report', 'The resource note'], 'All transitions are tested, bus errors are handled and the resource numbers are stated.',
      [['Drivers are testable', 30, 'Fake bus.'], ['State machine is complete', 25, 'No empty cells.'], ['Error handling is shown', 25, 'Bus errors tested.'], ['Resource note is honest', 20, 'Measured.']], ['Hardware-only testing', 'Ignoring bus errors'], ['Add a low-power state'], 'Publish the repository and report.', 'Explain how a bus error travels through your code.', 'A C compiler.')]),
    lvl('You can debug, budget memory and power, and read hardware documents.', [
      m('debugging-schematics', 'Debugging and reading schematics', 'Most bugs sit between hardware and software, so you must read both and measure.', ['Use a systematic debugging order', 'Read a schematic and a data sheet', 'Use logs, assertions and test pins'], { 'Assertion': 'A check that stops the program when something impossible happens.', 'Test pin': 'A pin that you toggle to measure timing.', 'Debug probe': 'A tool that connects the computer to the chip.' },
        'Start with power, clock and reset, then pins and buses, then software, and change one thing at a time. Read the schematic to see which pin is connected to what, which pull-ups exist and which voltage the part expects, and compare with the data sheet limits. A pin that you set high at the start of a routine and low at the end shows its duration on an oscilloscope, which is often the quickest way to measure timing.', 'The program checks a pin table against the schematic.',
        `
schematic = {"PA0": "button", "PA1": "led", "PB6": "i2c_scl", "PB7": "i2c_sda", "PA9": "uart_tx"}
firmware = {"PA0": "button", "PA1": "uart_tx", "PB6": "i2c_scl", "PB7": "i2c_sda"}
for pin in sorted(set(schematic) | set(firmware)):
    s, f = schematic.get(pin), firmware.get(pin)
    print(pin, "ok" if s == f else f"MISMATCH schematic={s} firmware={f}")
`, ['Write the debugging order for a board that prints nothing on the serial port.', 'It starts with power.'],
        [['A routine takes 40 microseconds and runs every 1 ms. What share of time is it in percent?', 4, 0, '40 / 1000 * 100', 'Duration over period.'], ['What do you check first on a dead board?', 'Power, clock and reset', 'The colour of the code', 'The font', 'Basics fail most often.'], ['What does a test pin show?', 'The duration of a routine', 'The code size', 'The price', 'Its width on a scope.']],
        { tools: ['vscode'], skills: ['Debugging', 'Schematic reading'], example: 'A serial output stays silent because the firmware uses a pin that the schematic connects to an LED.', resources: { 'kicad-docs': 'Read the schematic editor guide', 'ocw-circuits': 'Review circuit reading' } }),
      m('memory-map-linker', 'The memory map and the linker', 'The linker decides where code and data live, and the map file tells you how much room is left.', ['Read sections of a map file', 'Compute stack and heap budgets', 'Avoid dynamic allocation'], { 'Section': 'A group of code or data, such as text, data and bss.', 'Stack': 'Memory for function calls and local variables.', 'Heap': 'Memory for dynamic allocation.' },
        'Code goes to flash, initialised data is copied from flash to RAM at start, and uninitialised data is zeroed, so RAM use is data plus bss plus stack plus heap. Dynamic allocation can fail or fragment memory after months of use, so many embedded projects allocate everything statically. Estimate the stack from the deepest call chain, add a margin and fill the stack with a pattern to find how much was used.', 'The program computes a memory budget from section sizes.',
        c(`
#include <stdio.h>
int main(void) {
    int flash_total = 65536, ram_total = 8192;
    int text = 41200, rodata = 6100, data = 380, bss = 2210, stack = 1024, heap = 0;
    int flash_used = text + rodata + data;                          /* data is stored in flash too */
    int ram_used = data + bss + stack + heap;
    printf("flash: %d of %d (%.1f %%), free %d\\n", flash_used, flash_total, 100.0 * flash_used / flash_total, flash_total - flash_used);
    printf("ram:   %d of %d (%.1f %%), free %d\\n", ram_used, ram_total, 100.0 * ram_used / ram_total, ram_total - ram_used);
    return 0;
}
`), ['Read the map file of a small program and make the budget table with a 20 percent reserve.', 'You say which resource limits you first.'],
        [['Data 380, bss 2,210 and stack 1,024 bytes use how many bytes of RAM?', 3614, 0, '380 + 2210 + 1024', 'Add the three parts.'], ['What is a risk of dynamic allocation?', 'Fragmentation and failure over time', 'Faster code', 'Less memory', 'Long-running devices suffer.'], ['How can you measure stack use?', 'Fill it with a pattern and check it', 'Guess', 'Read the colour', 'The untouched part keeps the pattern.']],
        { tools: ['vscode', 'python'], skills: ['Memory budgeting', 'Linker maps'], example: 'A device resets after three days because the heap fragments, and replacing dynamic allocation with fixed pools removes the failure.', resources: { 'compiler-explorer': 'See how code size changes with options', 'bootlin': 'Read about linker scripts and boot' } }),
      m('power-battery-life', 'Power consumption and battery life', 'A battery device lives or dies by its average current, and sleeping most of the time is the main tool.', ['Compute average current from duty cycle', 'Estimate battery life', 'Use sleep modes'], { 'Duty cycle (power)': 'The share of time that the device is active.', 'Sleep current': 'The current drawn while the processor sleeps.', 'Capacity': 'The charge a battery stores, in ampere hours.' },
        'Average current is the weighted sum of the currents of each mode: active current times active time plus sleep current times sleep time, divided by the period. A device that wakes for 20 milliseconds each minute at 15 milliamperes and sleeps at 5 microamperes averages about 5 microamperes plus 5 microamperes, so ten microamperes. Battery life is capacity divided by average current, reduced by self-discharge and temperature effects.', 'The program computes the average current and the life of a battery.',
        c(`
#include <stdio.h>
int main(void) {
    double active_a = 0.015, sleep_a = 5e-6, t_active = 0.020, period = 60.0;
    double avg = (active_a * t_active + sleep_a * (period - t_active)) / period;
    double cap_ah = 0.220, derate = 0.8;                             /* coin cell, usable share */
    double hours = cap_ah * derate / avg;
    printf("average %.2f uA, life %.0f days (%.2f years)\\n", avg * 1e6, hours / 24, hours / 24 / 365);
    return 0;
}
`), ['Compute the battery life for your own duty cycle and find which mode dominates.', 'You say what you would change first.'],
        [['15 mA for 20 ms every 60 s averages about how many uA (round, active part only)?', 5, 0.5, '0.015 * 0.020 / 60 * 1e6', 'Charge per period over the period.'], ['A 176 mAh usable battery at 10 uA lasts how many days (round)?', 733, 1, '0.176 / 10e-6 / 24', 'Capacity over current, in days.'], ['What is the main tool for long battery life?', 'Sleeping most of the time', 'A faster clock', 'More LEDs', 'The sleep current dominates.']],
        { tools: ['python', 'vscode'], skills: ['Power estimation', 'Low-power design'], example: 'A sensor node is promised for two years and lasts four months, because a pull-up resistor leaked 40 microamperes during sleep, which was eight times the design target.', resources: { 'esp-idf': 'See sleep mode guidance', 'raspberrypi-docs': 'See power notes of a small board' } }),
    ]),
    lvl('You can schedule tasks in real time, protect devices and update them safely.', [
      m('rtos-tasks-queues', 'RTOS tasks, queues and priorities', 'A real-time operating system lets several activities run with priorities, and it brings new risks such as priority inversion.', ['Explain tasks, queues and semaphores', 'Describe priority inversion', 'Choose between a loop and an RTOS'], { 'Task': 'An independent activity scheduled by the RTOS.', 'Queue': 'A safe channel to pass messages between tasks.', 'Priority inversion': 'A low-priority task blocks a high-priority one.' },
        'An RTOS runs the highest-priority ready task and switches when a more important one becomes ready. Tasks should communicate through queues and not by shared variables. Priority inversion happens when a low-priority task holds a lock that a high-priority task needs, while a medium task keeps the low one from running, and priority inheritance fixes it. Use a simple loop with interrupts when the system is small, and an RTOS when activities have different timing needs.', 'The program simulates a fixed-priority scheduler and measures the response of a high-priority task.',
        c(`
#include <stdio.h>
typedef struct { const char *name; int prio, period, wcet, remaining; } task_t;
int main(void) {
    task_t t[] = { {"sense", 3, 10, 2, 0}, {"control", 2, 20, 5, 0}, {"log", 1, 50, 10, 0} };
    int worst_sense_resp = 0, start_sense = -1;
    for (int tick = 0; tick < 100; tick++) {
        for (int i = 0; i < 3; i++) if (tick % t[i].period == 0) { t[i].remaining = t[i].wcet; if (i == 0) start_sense = tick; }
        int run = -1;
        for (int i = 0; i < 3; i++) if (t[i].remaining > 0 && (run < 0 || t[i].prio > t[run].prio)) run = i;
        if (run >= 0) { t[run].remaining--; if (run == 0 && t[0].remaining == 0) { int r = tick + 1 - start_sense; if (r > worst_sense_resp) worst_sense_resp = r; } }
    }
    printf("worst response of sense: %d ticks (period 10)\\n", worst_sense_resp);
    return 0;
}
`), ['Draw the timeline of three tasks with priorities and mark one possible priority inversion.', 'You name the fix.'],
        [['A task needs 2 ticks of computing every 10 ticks. What is its utilisation in percent?', 20, 0, '2 / 10 * 100', 'Time over period.'], ['What fixes priority inversion?', 'Priority inheritance', 'A faster clock', 'More tasks', 'The lock holder runs with the higher priority.'], ['How should tasks communicate?', 'Through queues', 'Through global variables only', 'Through colours', 'Queues are safe.']],
        { tools: ['vscode'], skills: ['RTOS', 'Scheduling'], example: 'A logging task holds a lock that the control task needs, and the control task misses its deadline, which is a classic inversion.', resources: { 'freertos-book': 'Read the chapters on tasks and queues', 'zephyr-docs': 'See the kernel services overview' } }),
      m('real-time-analysis', 'Real-time analysis with rate monotonic scheduling', 'You can check by calculation whether tasks will meet their deadlines.', ['Compute utilisation', 'Apply the rate monotonic bound', 'Run response time analysis'], { 'Utilisation': 'The share of processor time that a task set needs.', 'Deadline': 'The time by which a task must finish.', 'Worst-case execution time': 'The longest time that a task can take.' },
        'For a set of periodic tasks, add the ratios of worst-case execution time to period. With rate monotonic priorities, where shorter periods get higher priority, a set is surely schedulable if the utilisation is at most n times two to the power one over n minus one, which is 0.78 for three tasks. If it exceeds that, response time analysis can still show that the deadlines are met.', 'The program checks a task set against the bound and by response time analysis.',
        `
import math
tasks = [("sense", 10, 2), ("control", 20, 5), ("log", 50, 10)]   # name, period, wcet
U = sum(c / t for _, t, c in tasks); n = len(tasks); bound = n * (2 ** (1 / n) - 1)
print("U =", round(U, 3), "bound =", round(bound, 3), "->", "safe by bound" if U <= bound else "check by response time")
def response(i):
    c_i = tasks[i][2]; r = c_i
    while True:
        r_new = c_i + sum(math.ceil(r / tasks[j][1]) * tasks[j][2] for j in range(i))
        if r_new == r or r_new > tasks[i][1]: return r_new
        r = r_new
for i, (nme, t, c) in enumerate(tasks): print(nme, "response", response(i), "deadline", t, "OK" if response(i) <= t else "MISSED")
`, ['Check your own task set for utilisation and response time and say which task has the least margin.', 'You give the margin in time units.'],
        [['Tasks with C/T of 0.2, 0.25 and 0.2 have which total utilisation?', 0.65, 0.001, '0.2 + 0.25 + 0.2', 'Add the ratios.'], ['What is the rate monotonic bound for 3 tasks (3 decimals)?', 0.78, 0.005, '3 * (2 ** (1 / 3) - 1)', 'n times two to the one over n minus one.'], ['Which task gets the highest priority?', 'The one with the shortest period', 'The longest', 'The newest', 'This is the rate monotonic rule.']],
        { tools: ['python'], skills: ['Schedulability', 'Timing analysis'], example: 'A system passes every test but misses a deadline once a week, and response time analysis shows that the lowest task has no margin at its worst case.', resources: { 'freertos-book': 'Read the section on scheduling', 'quantum-leaps': 'See timing-focused lessons' } }),
      m('watchdog-bootloader-updates', 'Watchdogs, bootloaders and safe updates', 'Devices in the field must recover from faults and be updated without bricking.', ['Use a watchdog correctly', 'Describe a bootloader with two images', 'Verify an update before use'], { 'Watchdog': 'A timer that resets the chip if software does not check in.', 'Bootloader': 'A small program that starts the main firmware and can update it.', 'Image signature': 'A cryptographic proof that firmware comes from the maker.' },
        'A watchdog resets the device if it is not fed in time, but feeding it from a timer interrupt hides a stuck main loop, so feed it only after the important tasks have run. A safe update writes the new firmware into a second slot, checks its checksum and signature, boots it once and keeps the old image until the new one confirms that it works. Signing prevents attackers from loading their own code.', 'The program simulates an update with checksum verification and rollback.',
        c(`
#include <stdio.h>
#include <stdint.h>
static uint32_t crc(const uint8_t *d, int n) { uint32_t c = 0xFFFFFFFFu; for (int i = 0; i < n; i++) { c ^= d[i]; for (int k = 0; k < 8; k++) c = (c >> 1) ^ (0xEDB88320u & (0u - (c & 1u))); } return ~c; }
int main(void) {
    uint8_t fw[] = "firmware v2 image bytes";
    uint32_t expected = crc(fw, sizeof fw);
    fw[5] ^= 1;                                                   /* one bit flipped in transfer */
    int ok = crc(fw, sizeof fw) == expected;
    printf("slot B valid: %d -> %s\\n", ok, ok ? "boot slot B" : "keep running slot A (rollback)");
    return 0;
}
`), ['Write the steps of an update that never leaves the device without a working image.', 'You include the case of power loss during the update.'],
        [['An image slot is 64 KB and the firmware is 40 KB. How many KB are free in the slot?', 24, 0, '64 - 40', 'Slot minus image.'], ['Why not feed a watchdog from a timer interrupt?', 'It hides a stuck main loop', 'It is slower', 'It uses more RAM', 'The interrupt still runs when the loop is stuck.'], ['What does a signature prove?', 'The firmware comes from the maker', 'The firmware is fast', 'The battery is full', 'It protects against loading foreign code.']],
        { tools: ['vscode'], skills: ['Watchdogs', 'Safe updates'], example: 'An update is interrupted by a power cut and the device cannot start, and a two-slot bootloader with rollback would have kept it running.', resources: { 'zephyr-docs': 'See the bootloader and update guides', bootlin: 'Read the boot process material', tinyusb: 'See a USB stack used for updates' } }),
    ], [proj('reliable-device-design', 'A reliable device design with timing, power and update analysis', 'Produce the design and analysis of a battery device: task set with schedulability, a power budget, a watchdog strategy and a safe update procedure, with calculations and a C simulation.', 'It shows firmware-engineer thinking about reliability.', ['Real time', 'Power', 'Reliability'], ['vscode', 'python'],
      ['List the tasks: Periods, worst-case times and priorities.', 'Check schedulability: Utilisation, bound and response times.', 'Build the power budget: Modes, currents and battery life.', 'Design the watchdog use: Which tasks must report before feeding.', 'Design the update: Two slots, checks and rollback, simulated in C.', 'Write the review: The weakest assumption and how you would test it.'], ['The analysis sheet', 'The C simulation', 'The review note'], 'The numbers support the design and the update simulation recovers from a corrupted image.',
      [['Timing analysis is correct', 25, 'Response times.'], ['Power budget is honest', 25, 'Modes and life.'], ['Update is safe', 30, 'Rollback proven.'], ['Review names risks', 20, 'Weakest assumption.']], ['Ignoring worst-case time', 'Feeding the watchdog blindly'], ['Add a signature check'], 'Publish the analysis and simulation.', 'Explain what happens on a power cut during an update.', 'Python and a C compiler.')]),
    lvl('You can test, secure and ship firmware, and understand the wider ecosystem.', [
      m('host-testing-standards', 'Testing on the host and coding standards', 'Most firmware logic can be tested on a PC, and standards reduce the common mistakes.', ['Design code to be testable on a PC', 'Write table-driven tests', 'Apply a coding standard and static checks'], { 'Hardware abstraction': 'A layer that hides hardware details from the logic.', 'Unit test': 'A small automatic test of one function.', 'Static analysis': 'Checking code for mistakes without running it.' },
        'Separate logic from hardware access, so that the logic compiles on a PC and the hardware layer is replaced by a fake. Table-driven tests list inputs and expected outputs, and are easy to extend. A coding standard such as MISRA C limits risky constructs, and a compiler with all warnings on plus a static analyser finds many faults early. Keep every test in the build so that nobody skips it.', 'The program runs a table-driven test of a conversion function.',
        c(`
#include <stdio.h>
#include <stdint.h>
static int32_t counts_to_mv(uint16_t c, uint16_t full, int32_t vref_mv) { return (int32_t)((int64_t)c * vref_mv / full); }
typedef struct { uint16_t c; int32_t expect; } case_t;
int main(void) {
    const case_t t[] = { {0, 0}, {1023, 3300}, {512, 1651}, {1, 3} };
    int fails = 0;
    for (unsigned i = 0; i < sizeof t / sizeof t[0]; i++) {
        int32_t got = counts_to_mv(t[i].c, 1023, 3300);
        if (got != t[i].expect) { printf("FAIL c=%u got %d expect %d\\n", t[i].c, (int)got, (int)t[i].expect); fails++; }
    }
    printf("%d failures of %zu\\n", fails, sizeof t / sizeof t[0]);
    return fails;
}
`), ['Add three edge cases to the table and fix the function if a case fails.', 'All cases pass at the end.'],
        [['A test table has 12 cases and 2 fail. How many pass?', 10, 0, '12 - 2', 'Twelve minus two.'], ['Why separate logic from hardware access?', 'The logic can be tested on a PC', 'It is shorter', 'It uses less RAM', 'Fakes replace the hardware layer.'], ['What does static analysis do?', 'Finds mistakes without running code', 'Runs the board', 'Makes code faster', 'It scans the source.']],
        { tools: ['vscode', 'git'], skills: ['Unit testing', 'Coding standards'], example: 'A conversion function overflows for large counts on a 16-bit integer, and a table test on the PC finds the case in seconds.', resources: { platformio: 'Run host tests in a project', 'pro-git': 'Keep tests in version control' } }),
      m('security-embedded-linux', 'Security and the step to embedded Linux', 'Connected devices are attacked, and larger devices run Linux, which changes the skills that you need.', ['List basic security measures for devices', 'Compare a microcontroller and embedded Linux', 'Choose a platform for a product'], { 'Secure boot': 'Starting only firmware that has a valid signature.', 'Attack surface': 'The ways in which a device can be attacked.', 'Embedded Linux': 'A Linux system on a small computer inside a product.' },
        'Basic measures are unique credentials per device and no default passwords, signed updates, encrypted connections, least privilege and a way to patch. A small microcontroller is cheap and uses little power, and a Linux system offers networking, file systems and many libraries at the cost of memory, boot time and power. Choose by the requirements: timing, power, cost and the effort of maintenance for years.', 'The program scores a platform choice with simple criteria.',
        `
reqs = {"hard real time": 3, "battery years": 3, "rich networking": 1, "touch display": 0, "low unit cost": 2}
scores = {"microcontroller": {"hard real time": 3, "battery years": 3, "rich networking": 1, "touch display": 1, "low unit cost": 3},
          "embedded linux":  {"hard real time": 1, "battery years": 1, "rich networking": 3, "touch display": 3, "low unit cost": 1}}
for p, s in scores.items(): print(p, sum(reqs[k] * s[k] for k in reqs))
`, ['Choose a platform for a device of your own with five weighted criteria and explain the result.', 'You say what would change the decision.'],
        [['A requirement has a weight of 3 and a score of 3. What is the product?', 9, 0, '3 * 3', 'Weight times score.'], ['Why avoid default passwords?', 'They are widely known', 'They are long', 'They use memory', 'Attackers try them first.'], ['What is an advantage of embedded Linux?', 'Rich networking and libraries', 'Lower power', 'Simpler timing', 'It brings a large software ecosystem.']],
        { tools: ['python'], skills: ['Device security', 'Platform choice'], example: 'Thousands of cameras with the same default password are found by a scan, and unique passwords per device would have prevented it.', resources: { bootlin: 'Study embedded Linux training materials', 'raspberrypi-docs': 'See a small Linux board', micropython: 'See a higher-level option for small chips' } }),
      m('product-development-workflow', 'Product development workflow', 'A product is more than firmware: requirements, testing, documentation and a plan for the years after release.', ['Write requirements that can be tested', 'Plan builds, tests and releases', 'Plan support and updates'], { 'Requirement': 'A statement of what the product must do, written so that it can be tested.', 'Continuous integration': 'Building and testing automatically on every change.', 'Release candidate': 'A version that may become the final release.' },
        'A good requirement has a number and a test, such as response to a button within 100 milliseconds. Keep the code in version control, build and run the host tests automatically on every change and keep a record of which firmware version is on which device. Plan support: how updates are delivered, how long the product is supported and how problems are reported. The tools in this path, such as PlatformIO and Git, support this workflow.', 'The program checks requirements for a testable number.',
        `
reqs = ["Respond to a button within 100 ms", "Be user friendly", "Run 1 year on a coin cell", "Fast boot", "Survive a power cut during update"]
import re
for r in reqs: print("testable" if re.search(r"\\d", r) or "survive" in r.lower() else "vague   ", "-", r)
`, ['Rewrite two vague requirements of a project of yours so that each has a number and a test.', 'A colleague can write the test from your text.'],
        [['A product has 40 requirements and 6 are vague. How many are testable?', 34, 0, '40 - 6', 'Forty minus six.'], ['What should a requirement include?', 'A measurable limit', 'An opinion', 'A colour', 'It must be testable.'], ['What does continuous integration do?', 'Builds and tests on every change', 'Sells the product', 'Writes code', 'Problems are found early.']],
        { tools: ['vscode', 'git'], skills: ['Requirements', 'Workflow'], example: 'A team ships a product with a requirement of fast start, and nobody can say whether it was met, because it was never measured.', resources: { platformio: 'Set up builds and tests', 'pro-git': 'Review branching and tags', fprime: 'See a flight software framework for inspiration' } }),
    ], [proj('firmware-capstone', 'A complete firmware design package with host tests', 'Deliver the firmware design for a small connected device: requirements, drivers with fake buses, a state machine, timing and power analysis, a safe update design, security measures and a test report that runs on a PC.', 'It is the capstone that shows the full firmware engineering cycle.', ['Firmware design', 'Testing', 'Reliability'], ['vscode', 'python'],
      ['Write testable requirements: Numbers and a named test for each requirement.', 'Implement the core: Drivers, state machine and parser in C.', 'Test on the PC: Table tests and error cases for all modules.', 'Analyse timing and power: Schedulability, response times and battery life.', 'Design update and security: Two slots, signature check and credentials per device.', 'Write the review: Weakest assumption, open risks and what you would test on hardware.'], ['The repository', 'The test report', 'The analysis and review'], 'Tests pass on a PC, analysis supports the requirements and the review lists real risks.',
      [['Requirements are testable', 20, 'Numbers.'], ['Code is tested', 30, 'Edge cases.'], ['Analysis is honest', 25, 'Worst case.'], ['Update and security designed', 25, 'Rollback and keys.']], ['Vague requirements', 'No test for failure cases'], ['Port the code to a real board'], 'Publish the repository without secrets.', 'Explain what you could not test without hardware.', 'A C compiler, Python and Git.')]),
  ],
};
