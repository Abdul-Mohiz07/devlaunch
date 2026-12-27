import { m, proj, lvl, nr } from '../_h.mjs';
const c = (code) => ({ lang: 'c', code });
const v = (code) => ({ lang: 'verilog', code });
export default {
  index: {
    introduction: ['Computer engineering sits between hardware and software. You learn how bits become gates, gates become processors, and processors run the operating systems and programs that people use. The field rewards people who can move between a transistor-level idea and a line of C, and who measure instead of guess.', 'The path starts with number systems and logic, then builds circuits with Verilog that run in a simulator, goes through state machines, arithmetic, a small processor and the RISC-V instruction set, then pipelines, caches, memory and input and output, operating systems, systems programming in C, performance and parallelism, FPGA flow and verification, and the security and power limits of hardware. Samples run in Python, C or Icarus Verilog.'],
    whoFor: 'Learners who want to work on processors, firmware, systems software or digital design, and students of computer or electrical engineering.',
    prerequisites: 'School mathematics and some programming. C and Verilog are taught from the start.',
    start: 'Begin with "Number systems and Boolean algebra". If you already know logic, take the placement check and start at the processor.',
    equipment: 'A computer with 8 to 16 GB of memory, a C compiler, Python and Icarus Verilog. An FPGA board is useful but not needed. Never connect mains-powered equipment to your experiments.',
    careers: [
      { title: 'Computer engineer', stage: 'entry', does: 'Works across hardware and software on devices and systems. Reachable after the Intermediate level.', skills: ['Digital logic', 'C', 'Computer architecture'], tools: ['python', 'vscode'], interview: ['Explain how a cache improves performance.', 'What is a pipeline hazard?'] },
      { title: 'Hardware and software engineer', stage: 'middle', does: 'Designs drivers, firmware and the interfaces between them and hardware. Reachable after the Advanced level.', skills: ['Drivers', 'Operating systems', 'Debugging'], tools: ['vscode'], interview: ['How does a device interrupt reach a driver?'] },
      { title: 'Systems architect', stage: 'senior', does: 'Chooses processors, memory and software structure for a product. Reachable after years of experience beyond the Expert level.', skills: ['Performance modelling', 'Trade-offs', 'Memory systems', 'Documentation'], tools: ['python'], interview: ['How would you decide between more cores and a faster core?', 'How do you estimate the effect of a cache change before building it?'] },
    ],
    career: { overview: 'Computer engineers work in chip companies, device makers, cloud providers and embedded teams. Employers value people who can reason about performance with numbers and show working designs: a repository with Verilog and testbenches, a small processor simulator and a performance model is strong evidence. A professional engineering registration depends on your country, so check the council that applies to you. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Publish a Verilog design with a testbench and a short report', 'Build a small processor simulator and benchmark it', 'Move from software toward hardware through firmware and drivers', 'Study engineering at a university and use this path for practice'], portfolio: ['A small CPU in Verilog with tests', 'A cache and pipeline performance model', 'A systems program in C that uses system calls'], certifications: [['ncees-fe', 'Shows graduate-level engineering fundamentals for licensing in the USA; the exam costs 225 US dollars according to the page.'], ['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can convert between binary, hexadecimal and decimal and use two-complement', 'I can simplify Boolean expressions and build circuits from gates', 'I can write and test small Verilog modules', 'I can explain a simple processor datapath', 'I can compute pipeline speed-up and stall cost', 'I can compute cache hit rate and average access time', 'I can write systems programs in C that use files and processes', 'I can apply Amdahl law to a speed-up question'],
    specializations: ['CPU and FPGA design', 'Systems software', 'Embedded and drivers', 'Performance engineering'],
  },
  levels: [
    lvl('You can work with binary numbers and Boolean logic.', [
      m('number-systems', 'Number systems and two-complement', 'Computers use binary, so you need to read it, convert it and understand how negative numbers and overflow work.', ['Convert between decimal, binary and hexadecimal', 'Explain two-complement', 'Detect overflow'], { 'Bit': 'A binary digit, zero or one.', 'Two-complement': 'The usual way to store negative integers in binary.', 'Overflow': 'A result that does not fit in the available bits.' },
        'Each binary place is a power of two, and one hexadecimal digit stands for four bits. In two-complement the top bit has a negative weight, so an 8-bit value ranges from minus 128 to 127. Adding two large positive numbers can give a negative result, which is overflow, and hardware sets a flag for it. A byte is eight bits, and 255 is the largest unsigned value.', 'The sample converts numbers and shows overflow in 8 bits.',
        `
def to8(n): return n & 0xFF
def signed8(b): return b - 256 if b >= 128 else b
print(bin(37), hex(255), int("1010", 2), int("FF", 16))
for a, b in ((100, 27), (100, 50), (-100, -50)):
    r = to8(a + b); print(a, "+", b, "=", signed8(r), "(true", a + b, ")", "OVERFLOW" if signed8(r) != a + b else "ok")
print("-5 as 8 bit:", format(to8(-5), "08b"))
`, ['Convert 0xB7 to decimal, binary and signed 8-bit value, and add 90 and 60 in 8-bit two-complement.', 'You say if the sum overflows.'],
        [['What is 0xFF in decimal?', 255, 0, '0xFF', 'Fifteen times sixteen plus fifteen.'], ['What is the largest signed 8-bit number?', 127, 0, '2 ** 7 - 1', 'Seven bits of magnitude.'], ['What does overflow mean?', 'The result does not fit in the bits', 'The result is zero', 'The computer is hot', 'A flag shows the wrong result.']],
        { tools: ['python'], skills: ['Binary', 'Two-complement'], example: 'A counter stored in a signed byte jumps from 127 to minus 128 and a device shows a negative temperature, which is an overflow.', resources: { 'nand2tetris': 'Start with the Boolean logic and arithmetic chapters', 'ocw-computation-structures': 'Review binary representation' }, replaces: ['computer-engineering-m1'] }),
      m('boolean-gates', 'Boolean algebra and logic gates', 'All digital circuits come from a few operations, and simplifying them saves hardware.', ['Write truth tables', 'Simplify expressions', 'Build any function from NAND gates'], { 'Truth table': 'A list of all inputs and the output for each.', 'Gate': 'A circuit that computes a Boolean operation.', 'Universal gate': 'A gate from which all others can be built.' },
        'AND, OR and NOT combine bits, and De Morgan laws show that the inverse of an AND is the OR of the inverses. A truth table has two to the power n rows for n inputs, so five inputs have 32 rows. NAND is universal: you can build NOT, AND and OR from it. A simplified expression uses fewer gates, which means less area, less delay and less power.', 'The sample checks an equivalence of two expressions by testing all inputs.',
        `
from itertools import product
f1 = lambda a, b, c: (a and b) or (a and c) or (not a and b)
f2 = lambda a, b, c: b or (a and c)
rows = list(product([0, 1], repeat=3))
print("equivalent:", all(bool(f1(*r)) == bool(f2(*r)) for r in rows), "| rows:", len(rows))
nand = lambda a, b: 1 - (a & b)
print("XOR from 4 NAND:", [nand(nand(a, nand(a, b)), nand(b, nand(a, b))) for a, b in product([0, 1], repeat=2)])
`, ['Simplify a three-input expression of your own and prove the result by a truth table in code.', 'You count gates before and after.'],
        [['A function of 5 inputs has how many truth table rows?', 32, 0, '2 ** 5', 'Two to the fifth.'], ['How many NAND gates make an XOR in the standard form?', 4, 0, '4', 'Four gates.'], ['Which gate is universal?', 'NAND', 'XOR', 'Buffer', 'Everything can be built from NAND.']],
        { tools: ['python'], skills: ['Boolean algebra', 'Logic design'], example: 'A design with 40 gates is reduced to 25 after simplification, and the circuit becomes faster and smaller.', resources: { nand2tetris: 'Build the gates in the first project', hdlbits: 'Practise logic exercises' } }),
      m('verilog-first', 'Your first Verilog modules and tests', 'Verilog describes hardware, and a testbench checks it before it is ever built.', ['Write a combinational module', 'Write a testbench', 'Read a simulation output'], { 'Module': 'A block of hardware in Verilog.', 'Testbench': 'A program that drives a design and checks its outputs.', 'Simulation': 'Running the design in software to see its behaviour.' },
        'A module has inputs and outputs and describes what the outputs are as a function of the inputs. A testbench applies inputs, waits a short time and compares the outputs with the expected values. Run the full truth table whenever the number of inputs is small. This sample is run with Icarus Verilog, so you see the real simulator output.', 'The sample is a full adder with a self-checking testbench.',
        v(`
module full_adder(input a, b, cin, output sum, cout);
    assign sum  = a ^ b ^ cin;
    assign cout = (a & b) | (cin & (a ^ b));
endmodule

module tb;
    reg a, b, cin; wire sum, cout; integer i, errors = 0;
    full_adder dut(a, b, cin, sum, cout);
    initial begin
        for (i = 0; i < 8; i = i + 1) begin
            {a, b, cin} = i[2:0]; #1;
            if ({cout, sum} !== (a + b + cin)) begin errors = errors + 1; $display("FAIL %b%b%b", a, b, cin); end
        end
        $display("done, errors = %0d of 8 cases", errors);
    end
endmodule
`), ['Write a 2-bit comparator with a testbench that checks all 16 input combinations.', 'It prints the number of errors.'],
        [['Three inputs give how many test cases?', 8, 0, '2 ** 3', 'Two to the third.'], ['What is a self-checking testbench?', 'It compares outputs with expected values by itself', 'It draws pictures', 'It is a board', 'It reports errors automatically.'], ['Why simulate before building?', 'Faults are cheaper to fix early', 'It is prettier', 'It saves a license', 'Chips cannot be changed after making.']],
        { tools: ['python'], skills: ['Verilog', 'Testbenches'], example: 'A student builds a board before simulating and cannot see inside the chip, while a testbench would have found the bug in seconds.', resources: { hdlbits: 'Practise Verilog problems online', cocotb: 'See testbenches written in Python', projf: 'Follow FPGA tutorials' } }),
    ]),
    lvl('You can design arithmetic circuits, memory elements and state machines.', [
      m('arithmetic-circuits', 'Arithmetic circuits and delay', 'Adders are the heart of a processor, and their delay limits the clock speed.', ['Build a ripple-carry adder', 'Compute the critical path', 'Compare with faster adders'], { 'Ripple carry': 'An adder where each carry waits for the previous stage.', 'Critical path': 'The slowest path between registers.', 'Carry lookahead': 'A faster adder that computes carries in parallel.' },
        'A ripple-carry adder chains full adders, and the carry of the last bit waits for all the others, so the delay grows with the number of bits. With 0.5 nanoseconds per stage, a 32-bit adder needs 16 nanoseconds, which limits the clock to about 60 MHz. A lookahead adder computes carries with extra logic and needs about log of the number of bits in stages.', 'The sample simulates a ripple adder in Verilog and compares delay estimates.',
        v(`
module adder4(input [3:0] a, b, input cin, output [3:0] s, output cout);
    wire [4:0] c; assign c[0] = cin;
    genvar i;
    generate for (i = 0; i < 4; i = i + 1) begin : g
        assign s[i] = a[i] ^ b[i] ^ c[i];
        assign c[i+1] = (a[i] & b[i]) | (c[i] & (a[i] ^ b[i]));
    end endgenerate
    assign cout = c[4];
endmodule
module tb;
    reg [3:0] a, b; wire [3:0] s; wire cout; integer i, j, err = 0;
    adder4 d(a, b, 1'b0, s, cout);
    initial begin
        for (i = 0; i < 16; i = i + 1) for (j = 0; j < 16; j = j + 1) begin a = i; b = j; #1; if ({cout, s} !== i + j) err = err + 1; end
        $display("256 cases, errors = %0d", err);
    end
endmodule
`), ['Compute the delay of a 16-bit ripple adder and a lookahead adder with four stages at 0.5 ns each.', 'You compare the maximum clock.'],
        [['A 32-bit ripple adder with 0.5 ns per stage has a delay of how many ns?', 16, 0, '32 * 0.5', 'Stages times delay.'], ['What maximum clock in MHz does a 16 ns path allow?', 62.5, 0.1, '1000 / 16', 'One over the period.'], ['What limits the speed of a ripple adder?', 'The carry chain', 'The colour', 'The inputs only', 'Each carry waits for the previous.']],
        { tools: ['python'], skills: ['Adders', 'Timing'], example: 'A processor cannot reach its target clock because its 64-bit adder is a ripple design, and a faster adder removes the limit.', resources: { nand2tetris: 'Build the ALU in project two', 'ocw-computation-structures': 'See lectures on arithmetic' } }),
      m('sequential-state', 'Registers, flip-flops and state machines', 'Memory in hardware comes from flip-flops, and sequences of behaviour come from state machines.', ['Explain a clocked register', 'Write a state machine in Verilog', 'Test every transition'], { 'Flip-flop': 'A one-bit memory that updates on a clock edge.', 'FSM': 'Finite state machine, a design with a fixed set of states.', 'Reset': 'A signal that puts a design in a known state.' },
        'A register copies its input on each clock edge, and everything between registers is combinational logic that must settle within one clock period. A state machine has a register for the state and logic for the next state and the outputs. Always include a reset, and test every transition. A sequence detector that finds the bits 1011 is a typical example.', 'The sample is a sequence detector for 1011 with a testbench, run in Icarus Verilog.',
        v(`
module det(input clk, rst, x, output reg found);
    reg [1:0] s; // 0 none, 1 saw 1, 2 saw 10, 3 saw 101
    always @(posedge clk) begin
        if (rst) begin s <= 0; found <= 0; end
        else begin
            found <= 0;
            case (s)
                0: s <= x ? 1 : 0;
                1: s <= x ? 1 : 2;
                2: s <= x ? 3 : 0;
                3: if (x) begin found <= 1; s <= 1; end else s <= 2;
            endcase
        end
    end
endmodule
module tb;
    reg clk = 0, rst = 1, x = 0; wire found; integer n = 0, i;
    reg [15:0] bits = 16'b0010110101101100;
    det d(clk, rst, x, found);
    always #5 clk = ~clk;
    always @(posedge clk) if (found) n = n + 1;
    initial begin
        #12 rst = 0;
        for (i = 15; i >= 0; i = i - 1) begin x = bits[i]; #10; end
        #10 $display("pattern 1011 found %0d times", n);
        $finish;
    end
endmodule
`), ['Draw the state diagram for a detector of 110 and write the table of next states.', 'Each state has two exits.'],
        [['A machine with 4 states needs how many state bits?', 2, 0, '2', 'Two bits cover four states.'], ['What is the purpose of a reset?', 'To start from a known state', 'To raise the clock', 'To erase the code', 'Registers start unknown.'], ['What must settle within a clock period?', 'The logic between registers', 'The power cable', 'The testbench', 'This path decides the clock speed.']],
        { tools: ['python'], skills: ['Sequential logic', 'State machines'], example: 'A bus controller hangs after power-up because it has no reset and starts in an unknown state.', resources: { hdlbits: 'Practise finite state machines', projf: 'See state machines in FPGA projects', 'ocw-computation-structures': 'Study sequential logic' } }),
      m('memory-registers-ram', 'Memory: registers, RAM and ROM', 'Computers store information at different levels, and each level trades speed against size and cost.', ['Describe the memory hierarchy', 'Compute address bits and sizes', 'Describe a register file'], { 'Address': 'A number that selects a memory location.', 'Register file': 'A small, fast array of registers inside the processor.', 'Hierarchy': 'Levels of memory from small and fast to large and slow.' },
        'A memory with n address bits holds two to the power n locations, so 16 address bits give 65,536 locations, and with 8 bits each that is 64 kilobytes. Registers in the processor take under a nanosecond, caches a few, main memory about 60 to 100 nanoseconds and storage far longer. The hierarchy works because programs reuse recent data and nearby data.', 'The sample computes sizes and shows access time across levels.',
        `
for bits, width in ((10, 8), (16, 8), (20, 32), (32, 8)): print(bits, "address bits x", width, "bit =", 2 ** bits * width // 8, "bytes")
levels = [("register", 0.3), ("L1 cache", 1), ("L2 cache", 4), ("RAM", 80), ("SSD", 100_000), ("disk", 5_000_000)]
for n, ns in levels: print(f"{n:9} {ns:>10} ns  (x{ns / 0.3:,.0f} of a register)")
`, ['Compute the address bits needed for a memory of 4 MB with 32-bit words.', 'You state the number of words.'],
        [['16 address bits select how many locations?', 65536, 0, '2 ** 16', 'Two to the sixteenth.'], ['A memory of 2**20 words of 4 bytes has how many bytes?', 4194304, 0, '2 ** 20 * 4', 'Words times size.'], ['Why does the memory hierarchy work?', 'Programs reuse nearby and recent data', 'Memory is free', 'The clock is slow', 'Locality makes small fast memories effective.']],
        { tools: ['python'], skills: ['Memory', 'Address calculation'], example: 'A design needs 24-bit addresses to reach 16 MB, and a 16-bit design cannot, which forces bank switching.', resources: { 'nand2tetris': 'Build RAM chips from gates', 'ocw-computation-structures': 'See memory hierarchy lectures' }, replaces: ['computer-engineering-m2'] }),
    ], [proj('mini-alu', 'A small ALU with a testbench and a timing report', 'Design a 4-bit ALU in Verilog that adds, subtracts, ANDs, ORs and compares, with flags for zero and overflow, a self-checking testbench for all inputs and a note on the delay of its critical path.', 'It is the first complete digital design with proof of correctness.', ['Verilog', 'Verification', 'Timing'], ['python'],
      ['Specify the ALU: Operations, flags and the encoding of the control input.', 'Write the Verilog module: Combinational logic for each operation and each flag.', 'Write the testbench: Check all 2048 combinations against a reference in the testbench.', 'Run and fix: Run the simulator and correct every mismatch you find.', 'Estimate the delay: Count gate levels on the longest path and compute the clock.', 'Write the report: Operations, test results and the speed limit.'], ['The Verilog files', 'The test output', 'The timing note'], 'The testbench reports zero errors on all cases and the delay estimate is explained.',
      [['Design is correct', 30, 'Zero errors.'], ['Testbench is complete', 25, 'All cases.'], ['Flags are right', 20, 'Zero and overflow.'], ['Timing note is honest', 25, 'Clear assumptions.']], ['Testing only a few inputs', 'Wrong overflow rule'], ['Add shifts'], 'Publish the repository.', 'Explain how the overflow flag works.', 'Icarus Verilog.')]),
    lvl('You can describe a processor and its instruction set.', [
      m('instruction-sets-riscv', 'Instruction sets and RISC-V', 'The instruction set is the contract between hardware and software, and RISC-V is an open example.', ['Explain what an instruction set is', 'Decode a RISC-V instruction', 'Compare RISC and CISC ideas'], { 'ISA': 'The set of instructions that a processor understands.', 'Register': 'A named storage location inside the processor.', 'Opcode': 'The part of an instruction that says which operation to perform.' },
        'RISC-V has 32 registers and fixed 32-bit instructions with fields for the operation, the registers and an immediate value. An add instruction names two source registers and one destination, and the processor reads, adds and writes. Simple, regular instructions make hardware small and fast. The sample decodes some instructions in Python, which helps to see the fields.', 'The sample decodes R-type and I-type RISC-V instruction words.',
        `
def decode(w):
    op = w & 0x7F; rd = (w >> 7) & 31; f3 = (w >> 12) & 7; rs1 = (w >> 15) & 31; rs2 = (w >> 20) & 31
    if op == 0x33: return f"R-type: x{rd} = x{rs1} {'+' if (w >> 30) == 0 else '-'} x{rs2}" if f3 == 0 else "R-type other"
    if op == 0x13 and f3 == 0:
        imm = w >> 20; imm = imm - 4096 if imm >= 2048 else imm
        return f"addi x{rd} = x{rs1} + {imm}"
    return "other"
for w in (0x002081B3, 0x40208133, 0x00A00093, 0xFFF00113): print(hex(w), decode(w))
`, ['Write a short RISC-V program in words that sums the numbers 1 to 5 using registers and a loop.', 'Name which register holds what.'],
        [['How many registers does RISC-V base have?', 32, 0, '2 ** 5', 'Five bits address 32 registers.'], ['How many bytes is one RISC-V instruction?', 4, 0, '32 / 8', 'Fixed 32 bits.'], ['What is the ISA?', 'The instructions a processor understands', 'A kind of memory', 'A cable', 'It is the hardware-software contract.']],
        { tools: ['python'], skills: ['Instruction sets', 'Decoding'], example: 'A compiler produces code for one instruction set that cannot run on another processor family, because the contract is different.', resources: { 'riscv-manual': 'Look up instruction formats', 'compiler-explorer': 'See the assembly for small C functions', 'ocw-computation-structures': 'See machine language lectures' } }),
      m('simple-cpu', 'A simple processor datapath', 'A processor repeats fetch, decode, execute and write back, and a simulator makes this concrete.', ['Describe the steps of an instruction cycle', 'Write a CPU simulator in C', 'Explain the control unit'], { 'Program counter': 'A register that holds the address of the next instruction.', 'Datapath': 'The registers, ALU and buses that carry data.', 'Control unit': 'The logic that sets the datapath for each instruction.' },
        'The program counter gives the address, the processor fetches the instruction, decodes its fields, reads registers, uses the ALU and writes the result back, then increases the counter by four unless a branch changes it. A simulator in C needs only a loop with a switch, arrays for memory and registers, and it lets you run programs and count instructions. The same structure is used in hardware.', 'The sample is a small simulator in C that runs a loop.',
        c(`
#include <stdio.h>
#include <stdint.h>
enum { ADDI, ADD, BNE, HALT };
typedef struct { int op, rd, rs1, rs2; int imm; } ins_t;
int main(void) {
    ins_t prog[] = { {ADDI,1,0,0,5}, {ADDI,2,0,0,0}, {ADD,2,2,1,0}, {ADDI,1,1,0,-1}, {BNE,0,1,0,-2}, {HALT,0,0,0,0} };
    int32_t x[8] = {0}; int pc = 0; long steps = 0;
    for (;;) {
        ins_t i = prog[pc]; steps++;
        switch (i.op) {
            case ADDI: x[i.rd] = x[i.rs1] + i.imm; pc++; break;
            case ADD:  x[i.rd] = x[i.rs1] + x[i.rs2]; pc++; break;
            case BNE:  pc += (x[i.rs1] != x[i.rs2]) ? i.imm : 1; break;
            case HALT: printf("sum 5+4+3+2+1 = %d after %ld instructions\\n", x[2], steps); return 0;
        }
    }
}
`), ['Extend the simulator with a subtract and a store instruction and write a program that uses them.', 'You count instructions executed.'],
        [['A loop of 3 instructions runs 5 times plus 2 setup and 1 halt. How many instructions run?', 18, 0, '3 * 5 + 2 + 1', 'Loop times count plus extras.'], ['By how much does the program counter normally increase?', 4, 0, '4', 'Each instruction is four bytes.'], ['What does the control unit do?', 'Sets the datapath for each instruction', 'Stores files', 'Cools the chip', 'It steers the data.']],
        { tools: ['python', 'vscode'], skills: ['CPU design', 'Simulation'], example: 'A student writes a CPU simulator and finds that a loop with a branch takes more instructions than the same code with unrolling.', resources: { 'nand2tetris-projects': 'Build the Hack computer', 'ocw-computation-structures': 'Study the processor design lectures' } }),
      m('assembly-c-link', 'From C to assembly', 'Seeing what a compiler produces teaches you the cost of source code and helps with debugging.', ['Read simple assembly', 'Explain the stack and a function call', 'Compare optimisation levels'], { 'Assembly': 'A readable form of machine instructions.', 'Stack frame': 'The memory of one function call for locals and the return address.', 'Optimisation': 'Compiler changes that make code faster or smaller without changing results.' },
        'A function call puts arguments in registers or on the stack, saves the return address and creates a frame for local variables. At no optimisation, every variable is stored in memory, and with optimisation the compiler keeps values in registers and removes unneeded work. Tools such as Compiler Explorer show the assembly beside the C. Use this to understand why a loop is slow or why a variable must be volatile.', 'The sample measures the effect of optimisation on a C loop.',
        c(`
#include <stdio.h>
#include <time.h>
static long sum_to(long n) { long s = 0; for (long i = 1; i <= n; i++) s += i * i % 7; return s; }
int main(void) {
    clock_t t = clock(); long r = sum_to(200000000L); double s = (double)(clock() - t) / CLOCKS_PER_SEC;
    printf("result %ld; loop of 2e8 iterations took %s\\n", r, s < 5 ? "a few seconds or less" : "a long time");
    printf("a function call frame holds at least the return address (%zu bytes on this machine)\\n", sizeof(void *));
    return 0;
}
`), ['Write a C function for the sum of an array, look at its assembly in a tool and count the instructions in the loop at two optimisation levels.', 'You report both numbers.'],
        [['A pointer on a 64-bit machine has how many bytes?', 8, 0, '64 / 8', 'Sixty-four bits.'], ['What does a stack frame hold?', 'Locals and the return address', 'The whole disk', 'The BIOS', 'Each call has its own.'], ['Why use a tool to see assembly?', 'To understand the cost of code', 'To make code longer', 'To avoid compilers', 'It shows what actually runs.']],
        { tools: ['vscode'], skills: ['Assembly reading', 'Compiler output'], example: 'A loop is slow because the compiler cannot move a value into a register, since the variable is accessed through a pointer that might alias another one.', resources: { 'compiler-explorer': 'Compare optimisation levels live', 'riscv-manual': 'Look up instruction meanings' } }),
    ]),
    lvl('You can model pipelines, caches and performance with numbers.', [
      m('pipelining-hazards', 'Pipelining and hazards', 'Overlapping instruction steps raises throughput, and hazards cost stall cycles that you can calculate.', ['Compute pipeline speed-up', 'Name data, control and structural hazards', 'Compute cycles per instruction with stalls'], { 'Pipeline': 'Overlapping the steps of several instructions.', 'Hazard': 'A situation that prevents the next instruction from running at once.', 'CPI': 'Cycles per instruction.' },
        'In a five-stage pipeline, up to five instructions are in progress, and the ideal speed-up approaches five. A load followed by an instruction that uses its result needs a stall, and a mispredicted branch flushes some stages, so the real CPI is one plus the average stall cycles per instruction. If 20 percent of instructions are loads with a stall of one cycle, and 15 percent are branches with 20 percent misprediction at a cost of 3 cycles, CPI rises noticeably.', 'The sample computes CPI and speed-up from stall rates.',
        `
base = 1.0
load_stalls = 0.20 * 0.5 * 1                      # 20% loads, half followed by a dependent instruction, 1 cycle stall
branch_stalls = 0.15 * 0.20 * 3                   # 15% branches, 20% mispredicted, 3 cycle penalty
cpi = base + load_stalls + branch_stalls
speedup_vs_unpipelined = 5 / cpi
print("CPI:", round(cpi, 3), "| speed-up vs a 5-cycle machine:", round(speedup_vs_unpipelined, 2), "(ideal 5)")
`, ['Compute the CPI for a program mix of your own and say which hazard costs most.', 'You show the numbers.'],
        [['A pipeline with CPI 1.19 has what speed-up over a 5-cycle machine (2 decimals)?', 4.2, 0.01, '5 / 1.19', 'Five divided by CPI.'], ['Which hazard follows a load that is used at once?', 'Data hazard', 'Control hazard', 'Structural hazard', 'The data is not ready.'], ['What is the ideal CPI of a pipeline?', 1, 0, '1', 'One instruction per cycle.']],
        { tools: ['python'], skills: ['Pipelines', 'CPI'], example: 'A processor with deep pipeline runs a branch-heavy program slowly, because every misprediction flushes many stages.', resources: { 'ocw-computation-structures': 'See the pipelining lectures', gem5: 'Look at a processor simulator', 'riscv-manual': 'See the base instruction behaviour' } }),
      m('caches-memory-performance', 'Caches and memory performance', 'Memory is slower than the processor, so caches decide real speed, and the formulas are simple.', ['Compute hit rate and average access time', 'Explain direct mapped and associative caches', 'Measure locality effects in C'], { 'Hit rate': 'The share of accesses found in the cache.', 'Miss penalty': 'The extra time of an access that misses.', 'Locality': 'The tendency to reuse recent and nearby data.' },
        'The average memory access time equals the hit time plus the miss rate times the miss penalty. With a 1 nanosecond hit time, 5 percent miss rate and 80 nanosecond penalty, it is 5 nanoseconds. A direct-mapped cache puts each block in one place and is simple but suffers conflicts, while associative caches reduce conflicts at a cost of complexity. Walking an array row by row uses the cache well, and column by column does not.', 'The sample simulates a direct-mapped cache on two access patterns.',
        `
def run(addrs, lines=64, block=16):
    tags = [None] * lines; hits = 0
    for a in addrs:
        b = a // block; idx = b % lines
        if tags[idx] == b: hits += 1
        else: tags[idx] = b
    return hits / len(addrs)
N = 128
row = [(i * N + j) * 4 for i in range(N) for j in range(N)]
col = [(i * N + j) * 4 for j in range(N) for i in range(N)]
h_row, h_col = run(row), run(col)
print("row-major hit rate:", round(h_row, 3), "| column-major:", round(h_col, 3))
for h in (h_row, h_col): print("average access time:", round(1 + (1 - h) * 80, 1), "ns")
`, ['Compute the average access time for a hit rate of 90, 95 and 99 percent with a 1 ns hit time and 100 ns penalty.', 'You plot or list the three values.'],
        [['1 ns hit time, 5 percent misses and 80 ns penalty give how many ns?', 5, 0, '1 + 0.05 * 80', 'Hit time plus miss rate times penalty.'], ['What is the hit rate if 95 of 100 accesses hit?', 95, 0, '95', 'Share of hits in percent.'], ['Which access pattern uses a cache well?', 'Sequential through memory', 'Jumping by large steps', 'Random addresses', 'Spatial locality fills a block.']],
        { tools: ['python', 'vscode'], skills: ['Caches', 'Locality'], example: 'Changing the order of two nested loops makes a matrix program four times faster, because it now walks memory in order.', resources: { gem5: 'See cache models in a simulator', 'ocw-computation-structures': 'See cache lectures' } }),
      m('io-interrupts-dma', 'Input and output, interrupts and DMA', 'Devices communicate with the processor through registers, interrupts and direct memory access.', ['Compare polling and interrupts', 'Explain DMA', 'Compute transfer time and overhead'], { 'Polling': 'Checking a device again and again.', 'Interrupt': 'A signal from a device that makes the processor run a handler.', 'DMA': 'Direct memory access, moving data without using the processor for each word.' },
        'Polling wastes processor time, and an interrupt lets the processor do other work until the device is ready. For large transfers, DMA moves a block between a device and memory while the processor does something else. Each interrupt costs a fixed overhead, so a device that interrupts for every byte can overload a processor, and a design that collects a block per interrupt reduces the load.', 'The sample compares processor load for different strategies.',
        `
rate_Bps = 1_000_000          # device sends one MB per second
irq_cost_us = 5
for name, per_irq in (("interrupt per byte", 1), ("interrupt per 64 bytes", 64), ("DMA, one interrupt per 4 KB", 4096)):
    irqs = rate_Bps / per_irq
    load = irqs * irq_cost_us * 1e-6
    print(f"{name:30} {irqs:12,.0f} irq/s -> CPU load {min(load, 9.99) * 100:7.1f} %" + ("  (impossible)" if load > 1 else ""))
`, ['Compute the processor load for a network card with 100 MB per second at your own interrupt cost.', 'You choose a strategy.'],
        [['One interrupt per 4,096 bytes at 1 MB per s is about how many interrupts per second (round)?', 244, 1, '1000000 / 4096', 'Rate over block size.'], ['What does DMA avoid?', 'The processor moving every word', 'Memory', 'The clock', 'The device writes memory directly.'], ['What is wrong with polling?', 'It wastes processor time', 'It is silent', 'It is too safe', 'The processor checks without need.']],
        { tools: ['python'], skills: ['I/O', 'DMA'], example: 'A serial driver that interrupts for every byte at a high speed uses most of the processor, and a buffered DMA design fixes it.', resources: { 'ostep-projects': 'See how drivers and the kernel handle devices', 'freertos-book': 'See interrupt handling in a small kernel' } }),
    ], [proj('cpu-and-cache-model', 'A processor simulator with a cache and a performance report', 'Build a small instruction-set simulator in C or Python with a direct-mapped cache model, run three programs and report instruction counts, hit rates, CPI with stalls and the effect of cache size.', 'It shows that you can model performance with numbers.', ['Simulation', 'Performance', 'Reporting'], ['python', 'vscode'],
      ['Define the instruction set: Eight instructions with encoding and semantics.', 'Write the simulator: Fetch, decode, execute with a register file and memory.', 'Add the cache model: Direct mapped with block size and number of lines as parameters.', 'Write three programs: A loop, an array sum in two orders and a function call.', 'Collect the data: Instructions, hits, misses and CPI for each program.', 'Write the analysis: Which design change gives the largest gain and why.'], ['The simulator source', 'The result table', 'The analysis'], 'The data shows a clear effect of access order and cache size and the analysis explains it.',
      [['Simulator is correct', 30, 'Programs give right results.'], ['Cache model is right', 25, 'Hand-checked cases.'], ['Data is complete', 20, 'Tables.'], ['Analysis is sound', 25, 'Explains numbers.']], ['Not checking by hand', 'Changing two parameters at once'], ['Add a branch predictor'], 'Publish the repository.', 'Explain why the loop order matters.', 'Python or C.')]),
    lvl('You can explain operating systems and write systems programs in C.', [
      m('os-processes-scheduling', 'Operating systems: processes and scheduling', 'The operating system shares the processor and memory among programs, and its scheduler decides who runs.', ['Explain processes and threads', 'Compute scheduling metrics', 'Describe virtual memory'], { 'Process': 'A running program with its own memory.', 'Context switch': 'Saving one task state and loading another.', 'Virtual memory': 'A mapping from program addresses to physical memory.' },
        'A process has its own address space, and threads share one. The scheduler gives each process time slices, and a context switch costs a few microseconds. First come first served is simple and can make short jobs wait for long ones, while round robin gives each job a turn. Virtual memory gives each program the illusion of a large private memory and allows protection, with pages of 4 kilobytes mapped by tables.', 'The sample computes the average waiting time for two scheduling policies.',
        `
jobs = [("A", 24), ("B", 3), ("C", 3)]
def fcfs(jobs):
    t, waits = 0, []
    for _, d in jobs: waits.append(t); t += d
    return sum(waits) / len(waits)
def rr(jobs, q=4):
    rem = {n: d for n, d in jobs}; t = 0; fin = {}
    while rem:
        for n in list(rem):
            r = min(q, rem[n]); t += r; rem[n] -= r
            if rem[n] == 0: fin[n] = t; del rem[n]
    return sum(fin[n] - d for n, d in jobs) / len(jobs)
print("average wait FCFS:", fcfs(jobs), "| round robin q=4:", round(rr(jobs), 2))
print("pages for 1 GB with 4 KB pages:", 2 ** 30 // 4096)
`, ['Compute the average waiting time for four jobs of your own under both policies and state which one is fairer.', 'You show the timeline.'],
        [['A 1 GB address space with 4 KB pages has how many pages?', 262144, 0, '2 ** 30 / 4096', 'Size over page size.'], ['Which policy lets short jobs wait behind a long job?', 'First come first served', 'Round robin', 'Priority only', 'The long job runs first.'], ['What does a context switch do?', 'Saves one task state and loads another', 'Deletes memory', 'Cools the chip', 'It changes the running task.']],
        { tools: ['vscode'], skills: ['Scheduling', 'Virtual memory'], example: 'A server with one very long job makes all short requests wait, and a time slice policy brings the wait down.', resources: { 'ostep-projects': 'Do the projects for operating systems', 'missing-semester': 'Learn the shell and tools for system work' }, replaces: ['computer-engineering-m3'] }),
      m('systems-c-linux', 'Systems programming in C on Linux', 'System calls are the interface to the kernel, and C programs use them for files, processes and pipes.', ['Use system calls for files', 'Create processes with fork', 'Check every return value'], { 'System call': 'A request from a program to the kernel.', 'File descriptor': 'A small number that identifies an open file.', 'Fork': 'A call that creates a copy of a process.' },
        'A program calls open, read, write and close, and each returns a value that tells if it worked, which you must check. Fork creates a child process that runs the same code, and the parent waits for it. A pipe connects the output of one process to the input of another. Missing checks of return values are the usual source of rare bugs in systems code.', 'The sample runs a child process and collects its output through a pipe.',
        c(`
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/wait.h>
#include <string.h>
int main(void) {
    int p[2]; if (pipe(p) != 0) { perror("pipe"); return 1; }
    pid_t pid = fork(); if (pid < 0) { perror("fork"); return 1; }
    if (pid == 0) { close(p[0]); const char *msg = "hello from the child"; if (write(p[1], msg, strlen(msg)) < 0) _exit(2); close(p[1]); _exit(0); }
    close(p[1]); char buf[64] = {0}; ssize_t n = read(p[0], buf, sizeof buf - 1); close(p[0]);
    int status; waitpid(pid, &status, 0);
    printf("parent read %zd bytes: '%s', child exit status %d\\n", n, buf, WEXITSTATUS(status));
    return 0;
}
`), ['Write a program that copies a file with read and write and checks every return value.', 'It reports the bytes copied.'],
        [['Which call makes a copy of the current process?', 'fork', 'open', 'close', 'Fork creates a child.'], ['How many ends does a pipe have?', 2, 0, '2', 'One for reading and one for writing.'], ['Why check return values?', 'Calls can fail', 'It is polite', 'It is faster', 'Ignoring errors causes rare bugs.']],
        { tools: ['vscode'], skills: ['System calls', 'Processes'], example: 'A program ignores a failed write on a full disk and reports success, which loses data silently.', resources: { 'ostep-projects': 'Practise with the process and file projects', 'missing-semester': 'Review the command line and debugging tools' } }),
      m('parallelism-amdahl', 'Parallelism, Amdahl law and GPUs', 'More cores help only for the part that can run in parallel, and the law of Amdahl gives the limit.', ['Apply Amdahl law', 'Explain threads, locks and races', 'Describe why GPUs suit some tasks'], { 'Speed-up': 'The ratio of old time to new time.', 'Race condition': 'A fault in which the result depends on timing.', 'Lock': 'A tool that lets only one thread use a resource at a time.' },
        'If a share p of a program can run in parallel on n processors, the speed-up is one over the sum of the serial share and p over n. With 90 percent parallel code on 16 cores, the speed-up is about 6.4, and with infinite cores it is capped at 10. Threads that share data need locks, and missing locks give races. GPUs have thousands of simple cores, good for the same operation on much data, and poor for branching code.', 'The sample computes Amdahl speed-ups and shows a race with and without a lock.',
        `
import threading
amdahl = lambda p, n: 1 / ((1 - p) + p / n)
for n in (2, 4, 16, 64, 10**6): print(n, "cores ->", round(amdahl(0.9, n), 2))
counter = 0
def work(lock=None):
    global counter
    for _ in range(100_000):
        if lock:
            with lock: counter += 1
        else: counter += 1
lock = threading.Lock(); counter = 0
ts = [threading.Thread(target=work, args=(lock,)) for _ in range(4)]; [t.start() for t in ts]; [t.join() for t in ts]
print("with lock:", counter, "(expected 400000)")
`, ['Compute the speed-up for a program that is 75 percent parallel on 8 cores and say if buying 64 cores is worthwhile.', 'You give the limit.'],
        [['90 percent parallel code on 16 cores gives a speed-up of about how much (1 decimal)?', 6.4, 0.05, '1 / (0.1 + 0.9 / 16)', 'Amdahl formula.'], ['What is the limit of the speed-up for 90 percent parallel code?', 10, 0, '1 / 0.1', 'One over the serial share.'], ['What do locks prevent?', 'Race conditions', 'Heat', 'Colour', 'Only one thread changes data at once.']],
        { tools: ['python', 'vscode'], skills: ['Parallel performance', 'Synchronisation'], example: 'A team buys a 64-core server for a program that is 80 percent parallel and gets less than five times the speed, because the serial share dominates.', resources: { 'ostep-projects': 'Do the threading projects', gem5: 'Model multicore behaviour', 'ocw-algorithms-advanced': 'See parallel algorithm ideas' } }),
    ]),
    lvl('You can take a design through FPGA flow, verification and review the limits of hardware.', [
      m('fpga-flow-verification', 'FPGA flow and verification', 'A design becomes hardware through synthesis and implementation, and verification finds faults before that.', ['Describe the FPGA design flow', 'Write assertions and directed tests', 'Interpret timing and resource reports'], { 'Synthesis': 'Turning a hardware description into gates.', 'Timing closure': 'Reaching the clock speed that you require.', 'Coverage': 'A measure of how much of a design the tests exercised.' },
        'The flow runs from the Verilog source to synthesis, placement, routing, a timing report and a bit file. Open-source tools such as Yosys do synthesis, and Icarus Verilog or a Python testbench simulates. Test with directed cases, random inputs compared with a reference model, and assertions that stop on impossible states. A coverage report tells you which parts of the design no test reached.', 'The sample runs a self-checking randomised test of a small counter in Icarus Verilog.',
        v(`
module cnt(input clk, rst, en, output reg [3:0] q);
    always @(posedge clk) if (rst) q <= 0; else if (en) q <= q + 1;
endmodule
module tb;
    reg clk = 0, rst = 1, en = 0; wire [3:0] q; reg [3:0] model = 0; integer i, err = 0, seed = 7;
    cnt d(clk, rst, en, q);
    always #5 clk = ~clk;
    initial begin
        #12 rst = 0;
        for (i = 0; i < 200; i = i + 1) begin
            en = $random(seed) & 1;
            @(posedge clk); #1;
            if (en) model = model + 1;
            if (q !== model) begin err = err + 1; $display("mismatch at %0d: %0d vs %0d", i, q, model); end
        end
        $display("random test of 200 cycles: errors = %0d", err); $finish;
    end
endmodule
`), ['Write three assertions for a FIFO design and the test that would check each.', 'One covers overflow.'],
        [['A 4-bit counter wraps after how many counts?', 16, 0, '2 ** 4', 'Sixteen states.'], ['What does coverage tell you?', 'What the tests did not reach', 'The price', 'The colour', 'Untested parts hide faults.'], ['What does synthesis do?', 'Turns the description into gates', 'Prints the board', 'Sells chips', 'It maps code to logic.']],
        { tools: ['python'], skills: ['FPGA flow', 'Verification'], example: 'A design passes the directed tests and fails in the field on a rare input sequence that random testing finds in a minute.', resources: { yosys: 'See open synthesis', cocotb: 'Write testbenches in Python', projf: 'Follow an FPGA flow with a board', openroad: 'See the open chip design flow' }, replaces: ['computer-engineering-m4'] }),
      m('power-security-hardware', 'Power, thermal limits and hardware security', 'Power sets the ceiling for performance, and hardware faults can be security faults.', ['Compute dynamic power', 'Explain thermal limits', 'Name classes of hardware security faults'], { 'Dynamic power': 'Power used when circuits switch, proportional to capacitance, voltage squared and frequency.', 'Throttling': 'Lowering the clock when a chip gets too hot.', 'Side channel': 'Information leaked through timing, power or other physical effects.' },
        'Dynamic power grows with the square of the voltage and linearly with the frequency, so lowering the voltage is the strongest lever. A chip that exceeds its thermal limit slows down by throttling. Hardware security faults include speculative execution leaks that expose data through timing, and physical attacks. This module is about defence: keep software and firmware updated and treat secrets with care.', 'The sample computes the power saving of lower voltage and frequency.',
        `
def p(c, v, f): return c * v * v * f
base = p(1e-9, 1.2, 2e9)
for v, f in ((1.2, 2e9), (1.0, 2e9), (1.0, 1.5e9), (0.9, 1.0e9)): print(f"V={v} f={f / 1e9} GHz power={p(1e-9, v, f):.2f} W ({p(1e-9, v, f) / base * 100:.0f} % of base)")
`, ['Compute the saving when you lower the voltage by 10 percent and the frequency by 25 percent.', 'You state the loss in speed.'],
        [['Power scales with the square of voltage. A drop from 1.2 to 1.0 V gives what power ratio (2 decimals)?', 0.69, 0.01, '(1.0 / 1.2) ** 2', 'Square of the ratio.'], ['What does throttling do?', 'Lowers the clock when too hot', 'Raises the voltage', 'Adds memory', 'It protects the chip.'], ['How should you defend against hardware flaws?', 'Apply updates and limit exposure of secrets', 'Ignore them', 'Turn off the clock', 'Updates and care reduce risk.']],
        { tools: ['python'], skills: ['Power', 'Hardware security basics'], example: 'A phone throttles during a long game, because the chip reaches its thermal limit and the clock is lowered.', resources: { gem5: 'See power and performance modelling ideas', 'ocw-circuits': 'Review power in circuits' } }),
      m('embedded-boards-career', 'Boards, embedded systems and the next step', 'The skills of this path connect to real boards, and a plan for the next step keeps progress going.', ['Describe the parts of a development board', 'Choose a platform for a task', 'Plan a portfolio'], { 'SoC': 'System on a chip, a chip with processor, memory interfaces and peripherals.', 'Bootloader': 'A first program that starts the system.', 'Portfolio': 'A set of samples that prove your skills.' },
        'A development board has a system on a chip, memory, power, a debug connection and pins for peripherals. At power-up, a bootloader initialises the hardware and loads the operating system or the program. The skills of this path appear in each part: logic in peripherals, caches in performance, drivers in the kernel. A portfolio should show a design, a test, a measurement and a short report.', 'The sample scores platform choices for a task.',
        `
req = {"real time": 3, "low power": 2, "linux software": 3, "low cost": 2}
opts = {"microcontroller": {"real time": 3, "low power": 3, "linux software": 0, "low cost": 3}, "small linux board": {"real time": 1, "low power": 1, "linux software": 3, "low cost": 2}, "FPGA board": {"real time": 3, "low power": 2, "linux software": 1, "low cost": 1}}
for n, s in opts.items(): print(n, sum(req[k] * s[k] for k in req))
`, ['Choose a platform for a project of your own with weights and write a three-item portfolio plan.', 'You name the proof for each item.'],
        [['Weights 3, 2, 3, 2 and scores 3, 3, 0, 3 give what total?', 21, 0, '3 * 3 + 2 * 3 + 3 * 0 + 2 * 3', 'Sum of weight times score.'], ['What does a bootloader do?', 'Starts the system and loads software', 'Draws the screen', 'Cools the chip', 'It runs first.'], ['What proves a skill best?', 'A working, tested sample', 'A list of tools', 'A long résumé', 'Evidence beats claims.']],
        { tools: ['python'], skills: ['Platform choice', 'Portfolio planning'], example: 'A graduate with a tested processor simulator and a Verilog design gets interviews that a list of courses does not.', resources: { 'ocw-technical-communication': 'Practise technical writing for your portfolio', 'nptel-courses': 'Find further courses', 'fe-electrical-spec': 'See topics for licensing exams' } }),
    ], [proj('computer-engineering-capstone', 'A small processor in Verilog with software and a performance report', 'Design a simple 8-instruction processor in Verilog, write an assembler or a hand-assembled program, run it in simulation with a testbench, and report instruction counts, CPI, the critical path estimate and a power note.', 'It is the capstone that shows the link between hardware and software.', ['Verilog', 'Architecture', 'Verification'], ['python'],
      ['Specify the processor: Registers, instruction formats and memory size.', 'Write the datapath and control: Verilog modules for ALU, registers and control unit.', 'Write programs: A sum loop and a small search using your instructions.', 'Verify the design: Compare against a Python simulator for each program.', 'Estimate the performance: Instructions, CPI and the critical path from gate levels.', 'Write the report: Design decisions, test results and a list of limitations.'], ['The Verilog source', 'The test results', 'The report'], 'The processor runs both programs with results that match the reference simulator.',
      [['Design is correct', 30, 'Matches the reference.'], ['Verification is thorough', 25, 'Compared on all programs.'], ['Performance numbers are honest', 25, 'Assumptions stated.'], ['Report is clear', 20, 'Limitations named.']], ['Not comparing with a reference', 'Hidden assumptions about delay'], ['Add a pipeline'], 'Publish the repository.', 'Explain how a branch is executed in your design.', 'Icarus Verilog and Python.')]),
  ],
};
