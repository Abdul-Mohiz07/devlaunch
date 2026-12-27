import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['python', 'vscode'];
export default {
  index: {
    introduction: ['Blockchain developers build systems in which many parties who do not trust each other agree on a shared record, using hashes, signatures and consensus rules. Smart contracts are programs on such a chain, and a mistake in one can lose other people\'s money for good.', 'You first build the core ideas in Python: hashing, linked blocks, signatures and a small proof of work. Then you study consensus, wallets, Ethereum and Solidity, testing, security and design choices, including when a normal database is the better answer. All practice uses test networks and no real money; the course gives no investment advice and does not discuss prices.'],
    whoFor: 'Developers who want to build or audit smart contracts, students of computer science and security, and anyone who wants to understand the technology behind the headlines.',
    prerequisites: 'Basic programming in Python or JavaScript. The first level covers hashes and keys.',
    start: 'Begin with "Hashes and fingerprints". If you know the basics of cryptography, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory. Python, Node.js, Foundry or Hardhat are free. No graphics card is needed.',
    careers: [
      { title: 'Smart contract developer', stage: 'entry', does: 'Writes and tests contracts and the web code that calls them, with attention to gas and security. Reachable after the Advanced level.', skills: ['Solidity', 'Testing', 'TypeScript', 'Security basics'], tools: ['nodejs', 'vscode'], interview: ['What is reentrancy and how do you prevent it?', 'How do you test a contract?'] },
      { title: 'Blockchain engineer', stage: 'middle', does: 'Builds the services around chains: nodes, indexers, wallets and bridges to normal systems. Reachable after the Expert level.', skills: ['Consensus', 'Networking', 'Data indexing'], tools: ['nodejs'], interview: ['How does a node verify a block?', 'How do you handle a chain reorganization?'] },
      { title: 'Protocol auditor', stage: 'middle', does: 'Reviews contracts and protocols for flaws and writes reports with fixes. Reachable after the Expert level.', skills: ['Vulnerability patterns', 'Static analysis', 'Report writing'], tools: ['python'], interview: ['Walk me through an access control review.'] },
    ],
    career: { overview: 'The field is young and uneven. Employers value people who understand security and can explain trade-offs, including when a blockchain is not needed. Public work samples, audits of test contracts and capture-the-flag results count more than certificates, and none is listed here. Treat any promise of quick money with suspicion.', entryRoutes: ['Publish tested contracts with a clear write-up on a test network', 'Solve public security challenges and document the lessons', 'Contribute to open-source tools such as testing libraries', 'Start as a backend or security engineer and move into the field'], portfolio: ['A tested token or vault contract with a written threat model', 'A small chain built from scratch in Python with tests', 'An audit report on a deliberately vulnerable contract'], certifications: [] },
    readiness: ['I can explain hashes, signatures and why a chain is tamper evident', 'I can build and verify a small chain with proof of work', 'I can explain consensus and finality in my own words', 'I can write and test a simple contract', 'I can name and repair the main vulnerability patterns', 'I can estimate gas and storage cost', 'I can say when a normal database is the better choice', 'I can recognise scams and legal limits'],
    specializations: ['Smart contract security', 'Protocol engineering', 'Decentralized applications', 'Permissioned blockchains for business'],
  },
  levels: [
    lvl('You can explain hashes, build a tamper-evident chain and see why it works.', [
      m('hash-fingerprints', 'Hashes and fingerprints', 'A hash is the fingerprint of data, and everything in a blockchain relies on it being quick to compute and impossible to reverse in practice.', ['Compute a SHA-256 hash', 'Explain the avalanche effect', 'Explain why a hash is not encryption'], { 'Hash function': 'A function that maps any data to a fixed-size fingerprint.', 'Avalanche effect': 'A tiny change of input changes the whole hash.', 'Collision': 'Two different inputs with the same hash.' },
        'A good hash function always gives the same output for the same input, gives a very different output after a one-bit change and cannot be run backwards. SHA-256 outputs 256 bits, written as 64 hexadecimal characters. A hash is not encryption, because there is no key and nothing to decrypt. It only lets you check that data is unchanged.', 'The sample hashes two nearly equal texts and counts the differing bits.',
        `
import hashlib
h = lambda s: hashlib.sha256(s.encode()).digest()
a, b = h("Pay Sara 10"), h("Pay Sara 11")
diff = sum(bin(x ^ y).count("1") for x, y in zip(a, b))
print(a.hex()[:16], b.hex()[:16], "differing bits:", diff, "of 256")
`, ['Hash three versions of a sentence and check that equal text gives equal hashes.', 'A one-letter change gives a completely different hash.'],
        [['How many hexadecimal characters does a SHA-256 hash have?', 64, 0, '256 / 4', 'Each hexadecimal character is 4 bits.'], ['Is a hash a form of encryption?', 'No, it cannot be decrypted', 'Yes, with the right key', 'Only for numbers', 'It is a one-way fingerprint.'], ['What does the avalanche effect mean?', 'A tiny change alters the whole hash', 'Hashes get longer', 'Hashes are random each time', 'Equal input still gives equal output.']],
        { tools: T, skills: ['Hash functions', 'Data integrity'], example: 'A download page lists the hash of a file. After downloading, you hash the file, and a different value shows that it was changed.', resources: { 'mastering-bitcoin': 'Read the chapter on keys and hashes', 'ethereum-dev': 'See the introduction to Ethereum' } }),
      m('linked-blocks', 'Blocks linked by hashes', 'Putting the hash of the previous block into the next one makes any change to the past visible to everyone.', ['Build a chain of blocks', 'Verify a chain', 'Explain why editing an old block breaks all later blocks'], { 'Block': 'A bundle of data with the hash of the block before it.', 'Chain': 'Blocks joined by these hashes.', 'Tamper evident': 'Any change leaves a visible mark.' },
        'Each block stores its data and the hash of the previous block, and its own hash covers both. If you change data in block 2, its hash changes, so block 3 no longer points to it, and the chain fails verification from that point. An attacker would have to redo every later block, which proof of work makes expensive.', 'The sample builds a chain, changes a block and verifies again.',
        `
import hashlib, json
def block(prev, data): b = {"prev": prev, "data": data}; b["hash"] = hashlib.sha256(json.dumps([prev, data]).encode()).hexdigest(); return b
def valid(chain): return all(c["prev"] == p["hash"] and c["hash"] == hashlib.sha256(json.dumps([c["prev"], c["data"]]).encode()).hexdigest() for p, c in zip(chain, chain[1:]))
chain = [block("0", "genesis")]
for d in ("A pays B 5", "B pays C 2", "C pays D 1"): chain.append(block(chain[-1]["hash"], d))
print(valid(chain)); chain[1]["data"] = "A pays B 500"; print(valid(chain))
`, ['Change the last block and the first block in turn and note where verification fails.', 'You can explain the difference.'],
        [['A chain has a genesis block and three more. How many blocks is that?', 4, 0, '1 + 3', 'The genesis block counts.'], ['Why does editing an old block break the chain?', 'Later blocks still point to its old hash', 'Blocks are locked by law', 'The network deletes it', 'The stored previous hash no longer matches.'], ['What does tamper evident mean?', 'Changes are visible', 'Changes are impossible', 'Data is secret', 'The structure shows that something was altered.']],
        { tools: T, skills: ['Blockchain structure', 'Verification'], example: 'A shipping log chains each record. A clerk who edits an old entry breaks every later hash and the audit finds it at once.', resources: { 'mastering-bitcoin': 'Read how blocks are built', 'bitcoin-core': 'See how a reference node checks blocks' }, replaces: ['blockchain-m1'] }),
      m('keys-signatures', 'Keys and signatures', 'A signature proves that the owner of a private key approved a message without revealing the key.', ['Explain public and private keys', 'Verify a signature', 'Explain why a lost key cannot be recovered'], { 'Private key': 'A secret number that only the owner knows.', 'Public key': 'A value derived from the private key that anyone can know.', 'Digital signature': 'Proof that a message was approved by the owner of a key.' },
        'The owner signs a message with the private key, and anyone can check the signature with the public key. Real systems use elliptic curves; the toy sample uses small numbers so you can see the idea, and it is not secure. Whoever holds the private key controls the funds, and nobody can restore a lost key, which is why wallets use a recovery phrase kept offline.', 'The sample uses a toy signature scheme with tiny numbers, for learning only.',
        `
# Toy Schnorr-style signature over a tiny group. NOT secure; for understanding only.
import hashlib
p, q, g = 2039, 1019, 4          # g has order q modulo p
H = lambda *a: int(hashlib.sha256("|".join(map(str, a)).encode()).hexdigest(), 16) % q
x = 77; y = pow(g, x, p)          # private x, public y
def sign(msg, k=123): r = pow(g, k, p); e = H(r, msg); return e, (k - x * e) % q
def verify(msg, sig): e, s = sig; r = (pow(g, s, p) * pow(y, e, p)) % p; return H(r, msg) == e
sig = sign("Pay Sara 10"); print(verify("Pay Sara 10", sig), verify("Pay Sara 99", sig))
`, ['Sign three messages and show that a signature for one message fails for another.', 'The verification returns False for the changed message.'],
        [['Why can a lost private key not be recovered?', 'Nobody else holds it', 'The chain deletes it', 'It is printed on the block', 'Only the owner has the secret.'], ['Which key verifies a signature?', 'The public key', 'The private key', 'The hash', 'Anyone can verify with the public key.'], ['How many of the two verifications in the sample return True?', 1, 0, '1', 'The changed message fails.']],
        { tools: T, skills: ['Digital signatures', 'Key management'], example: 'A user writes their recovery phrase on paper and keeps it offline. When the phone breaks, the wallet is restored from the phrase.', resources: { 'mastering-bitcoin': 'Read the chapters on keys', 'mastering-ethereum': 'Read about accounts and keys' } }),
    ]),
    lvl('You can build proof of work and explain how a network agrees on one history.', [
      m('proof-of-work', 'Proof of work', 'Making blocks costly to produce makes rewriting history costly too.', ['Mine a block with a difficulty target', 'Compute expected work', 'Explain why difficulty adjusts'], { 'Nonce': 'A number that a miner changes to search for a valid hash.', 'Difficulty': 'How rare a valid hash is.', 'Expected work': 'The average number of tries to find a valid hash.' },
        'A miner changes a nonce until the block hash starts with a required number of zero bits. Each extra zero bit doubles the expected number of tries. Checking the result takes one hash, but finding it takes many, and that asymmetry protects the history. Networks adjust the difficulty so blocks arrive at a steady pace.', 'The sample mines at three difficulties and counts the tries.',
        `
import hashlib
def mine(data, bits):
    n = 0; target = 1 << (256 - bits)
    while int(hashlib.sha256(f"{data}{n}".encode()).hexdigest(), 16) >= target: n += 1
    return n
for bits in (8, 12, 16): print(bits, "bits -> tries:", mine("block-1", bits), "expected about", 2 ** bits)
`, ['Mine the same data at 14 bits and compare the tries with 2 to the power of 14.', 'The number of tries is close to the expectation.'],
        [['Each added zero bit doubles the work. How many times more work are 4 more bits?', 16, 0, '2 ** 4', 'Doubling four times.'], ['Why is checking a proof cheap?', 'It needs only one hash', 'It needs a miner', 'It is secret', 'Finding is hard and checking is easy.'], ['Why adjust difficulty?', 'To keep block times steady', 'To reward miners more', 'To hide blocks', 'More computers would otherwise speed blocks up.']],
        { tools: T, skills: ['Proof of work', 'Probability'], example: 'A network doubles its computing power, so blocks come twice as often until the difficulty rises to restore the pace.', resources: { 'mastering-bitcoin': 'Read the chapter on mining and consensus', 'bitcoin-core': 'See the reference implementation' } }),
      m('consensus-finality', 'Consensus, forks and finality', 'Nodes may see different blocks at the same time, and the rules decide which history wins and when a transaction can be trusted.', ['Explain the longest chain rule', 'Explain a reorganization', 'Explain probabilistic and economic finality'], { 'Fork': 'Two valid blocks at the same height.', 'Reorganization': 'Switching to a different chain that has become the heavier one.', 'Finality': 'The point after which a transaction is not reversed.' },
        'Two miners may find a block at nearly the same time, and nodes follow the chain with the most accumulated work. The losing block is dropped and its transactions return to the pool, so a recent transaction can be undone. The more blocks follow, the less likely a reversal, and proof of stake chains add explicit finality that is expensive to reverse.', 'The sample estimates the chance that an attacker with a share of power catches up.',
        `
import math
def catch_up(q, z):
    p = 1 - q; lam = z * q / p
    s = 1.0
    for k in range(0, z + 1):
        poisson = math.exp(-lam) * lam ** k / math.factorial(k)
        s -= poisson * (1 - (q / p) ** (z - k))
    return s
for z in (1, 3, 6): print(z, "confirmations:", round(catch_up(0.1, z), 5))
`, ['Compute the chance for an attacker with 30 percent of the power and 6 confirmations.', 'It is much larger than for 10 percent.'],
        [['Two chains have 12 and 14 blocks of equal difficulty. Which wins by the longest chain rule?', 'The one with 14 blocks', 'The one with 12 blocks', 'Neither', 'The chain with more work wins.'], ['What happens to the transactions of the dropped block?', 'They return to the pool', 'They are lost forever', 'They are paid twice', 'They can be included again.'], ['Why wait for several confirmations?', 'Reversal gets less likely', 'It makes fees lower', 'It hides the sender', 'Each block makes a reorganization harder.']],
        { tools: T, skills: ['Consensus', 'Probability'], example: 'A shop accepts a payment after one block, a reorganization removes it and the goods are gone. Waiting for more blocks for large sums prevents it.', resources: { 'mastering-bitcoin': 'Read about forks and confirmations', 'mastering-ethereum': 'Read about consensus in Ethereum' }, replaces: ['blockchain-m2'] }),
      m('wallets-transactions', 'Wallets, transactions and fees', 'A wallet manages keys and signs transactions, and fees let a network price its limited space.', ['Describe what a transaction contains', 'Explain a nonce against replay', 'Explain why fees exist'], { 'Wallet': 'Software that holds keys and signs transactions.', 'Transaction': 'A signed instruction to change the state of the chain.', 'Replay attack': 'Sending a valid signed message a second time.' },
        'A transaction names the sender, the receiver or contract, an amount, data and a counter called a nonce. The counter makes each transaction unique, so a copy of an old one is rejected. Blocks have limited space, so senders offer fees, and miners or validators choose the transactions that pay best.', 'The sample rejects a replayed transaction.',
        `
accounts = {"alice": {"balance": 100, "nonce": 0}, "bob": {"balance": 0, "nonce": 0}}
def apply(tx):
    a = accounts[tx["from"]]
    if tx["nonce"] != a["nonce"] or a["balance"] < tx["amount"] + tx["fee"]: return "rejected"
    a["balance"] -= tx["amount"] + tx["fee"]; a["nonce"] += 1; accounts[tx["to"]]["balance"] += tx["amount"]; return "ok"
tx = {"from": "alice", "to": "bob", "amount": 30, "fee": 1, "nonce": 0}
print(apply(tx), apply(tx), accounts)
`, ['Add a second transaction with nonce 1 and show it is accepted once.', 'The balances add up with the fee removed.'],
        [['Alice has 100, sends 30 and pays a fee of 1. What is her balance?', 69, 0, '100 - 30 - 1', 'Amount and fee both leave her account.'], ['What does the nonce prevent?', 'Replaying an old transaction', 'Slow blocks', 'Wallet theft by hand', 'Each nonce can be used once.'], ['Why do fees exist?', 'Block space is limited', 'To pay the wallet maker', 'To fund the nonce', 'Senders compete for space.']],
        { tools: T, skills: ['Transactions', 'Wallets'], example: 'A user sends the same signed message twice by mistake. The second is rejected because the nonce is already used.', resources: { 'ethereum-dev': 'Read about transactions and accounts', 'mastering-ethereum': 'Study accounts and gas' } }),
    ], [proj('mini-chain', 'A small blockchain in Python with tests', 'Build a chain with transactions, signatures, a nonce check, proof of work and a verifier, with automated tests.', 'It shows that you understand the base, which every later topic relies on.', ['Hashing', 'Signatures', 'Consensus'], ['python', 'vscode'],
      ['Design the data: Define blocks, transactions and the rules for validity.', 'Add signatures: Sign transactions with the toy scheme or a library.', 'Add proof of work: Mine blocks at a difficulty that takes about a second.', 'Add the verifier: Reject bad signatures, nonces and linkage.', 'Test attacks: Write tests that edit an old block and replay a transaction.', 'Write the explanation: Describe what your chain cannot do.'], ['The code', 'The tests', 'A one-page explanation'], 'Every attack test fails to fool the verifier, and the explanation lists limits such as no network.',
      [['Verification is complete', 30, 'Hash, signature, nonce and work.'], ['Attacks are tested', 25, 'Edits and replays.'], ['Code is clear', 20, 'Readable and small.'], ['Limits are honest', 25, 'Named in the explanation.']], ['Trusting a transaction without checking the signature', 'Claiming the toy signature is secure'], ['Add a simple peer network'], 'Publish the code and the explanation.', 'Explain why changing one old transaction breaks the chain.', 'Python.')]),
    lvl('You can write, compile and test a simple smart contract and explain storage and gas.', [
      m('evm-accounts-gas', 'Ethereum accounts, the EVM and gas', 'Contracts run on a virtual machine where every step has a price, and understanding gas explains most design rules.', ['Distinguish accounts and contracts', 'Explain gas and the gas limit', 'Estimate the fee of a transaction'], { 'EVM': 'The virtual machine that runs contract code.', 'Gas': 'The unit that measures the work of a transaction.', 'Gas limit': 'The most gas a transaction may use.' },
        'An account controlled by a key can send transactions, and a contract account holds code and storage. Every operation costs gas, writing to storage costs much more than arithmetic, and a transaction that runs out of gas fails and still pays. The fee is the gas used multiplied by the price per unit of gas, which changes with demand.', 'The sample computes a fee on a test network in gwei, a small unit of the currency.',
        `
gas_used = 21000 + 20000          # base transfer cost plus one new storage slot (illustrative figures)
price_gwei = 15
fee_gwei = gas_used * price_gwei
print("fee in gwei:", fee_gwei, "= in coin:", fee_gwei / 1e9)
`, ['Compute the fee for 65,000 gas at 10 gwei and at 40 gwei.', 'The higher price gives four times the fee.'],
        [['A transaction uses 41,000 gas at 15 gwei. What is the fee in gwei?', 615000, 0, '41000 * 15', 'Gas used times price.'], ['Which operation is the most expensive?', 'Writing to storage', 'Adding two numbers', 'Reading a local variable', 'Storage is permanent and every node must keep it.'], ['What happens when a transaction runs out of gas?', 'It fails and the gas is still paid', 'It is retried free', 'It succeeds', 'The work was done by the network.']],
        { tools: T, skills: ['Gas', 'EVM'], example: 'A contract loops over a growing list and one day the call needs more gas than the limit allows, so nobody can use it.', resources: { 'ethereum-dev': 'Read about gas and the EVM', 'mastering-ethereum': 'Study the chapter on the EVM' } }),
      m('solidity-first-contract', 'A first contract in Solidity', 'A contract is code with state that everybody can call, so simple, small and well-checked is the rule.', ['Write state variables and functions', 'Use require to check inputs', 'Emit an event'], { 'Solidity': 'The main language for Ethereum contracts.', 'require': 'A check that reverts the whole call when it fails.', 'Event': 'A log entry that outside programs can read.' },
        'A contract declares its state, functions that change it and events that report changes. A require statement checks the conditions at the start and undoes the call if one is false. Contracts cannot be changed after deployment unless you design for it, so test before you deploy. The code is shown and compiled by your tools; the course checks do not run Solidity, so the Python line models the same rule.', 'The Solidity below is a small counter and the Python model checks the rule.',
        nr('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract Counter {
    uint256 public count;
    event Incremented(address indexed by, uint256 newCount);
    function increment(uint256 step) external {
        require(step > 0 && step <= 10, "step out of range");
        count += step;
        emit Incremented(msg.sender, count);
    }
}
`), ['Compile and test the contract with Foundry or Hardhat on a local network.', 'A call with step 11 reverts.'],
        [['The counter is 4 and increment(3) is called. What is the new value?', 7, 0, '4 + 3', 'The step is added.'], ['What does require do on a failed check?', 'It undoes the call', 'It changes the state', 'It sends coins', 'The whole transaction reverts.'], ['What is an event used for?', 'Outside programs read it', 'Storing the password', 'Fixing a bug', 'Events are logs for interfaces and tools.']],
        { tools: ['vscode', 'nodejs'], skills: ['Solidity', 'Reverts'], example: 'A contract without input checks lets anyone set a negative-looking huge value. A require with a range fixes it.', resources: { 'solidity-docs': 'Read the language documentation', 'foundry-book': 'Learn to test with Foundry' }, replaces: ['blockchain-m3'] }),
      m('testing-contracts', 'Testing contracts', 'A deployed contract cannot be patched, so tests must cover normal use, edge cases and attacks before deployment.', ['Write unit tests for a contract', 'Test failing cases', 'Use fuzz tests for ranges'], { 'Unit test': 'A test of one function.', 'Fuzz test': 'A test that tries many random inputs.', 'Invariant': 'A rule that must always be true.' },
        'Test each function for the normal case and for each revert. A fuzz test tries many random inputs and checks an invariant, such as the total supply equals the sum of balances. Run tests on a local chain, which is fast and free, and measure coverage to find code that no test reaches. The sample is a fuzz-style test of a rule in Python.', 'The sample checks an invariant over many random operations.',
        `
import random
random.seed(1)
bal = {"a": 100, "b": 50, "c": 0}; total = sum(bal.values())
def transfer(x, y, n):
    if bal[x] >= n > 0: bal[x] -= n; bal[y] += n
for _ in range(10000): transfer(random.choice("abc"), random.choice("abc"), random.randint(-5, 60))
print("invariant holds:", sum(bal.values()) == total, "| all non-negative:", min(bal.values()) >= 0)
`, ['Break the rule on purpose by removing the balance check and see that the invariant fails.', 'The test fails with a clear message.'],
        [['Three accounts hold 100, 50 and 0. What must the total always be?', 150, 0, '100 + 50 + 0', 'Transfers move value and do not create it.'], ['What does a fuzz test do?', 'Tries many random inputs', 'Reads the manual', 'Deploys to the main network', 'It searches for inputs that break a rule.'], ['Where should tests run first?', 'On a local chain', 'On the main network', 'In production', 'Local chains are fast and free.']],
        { tools: ['vscode', 'nodejs'], skills: ['Contract testing', 'Fuzzing'], example: 'A fuzz test finds that transferring zero to oneself corrupts the total, a case the developer never thought of.', resources: { 'foundry-book': 'Read about fuzz and invariant tests', hardhat: 'See the testing guide' } }),
    ]),
    lvl('You can find and repair the main contract vulnerabilities.', [
      m('reentrancy-checks', 'Reentrancy and the checks-effects-interactions rule', 'Sending value to an unknown contract hands it control, and the order of your steps decides whether it can steal.', ['Describe a reentrancy attack', 'Apply checks, effects, interactions', 'Use a reentrancy guard'], { 'Reentrancy': 'An outside contract calls back into yours before the first call has finished.', 'Effects before interactions': 'Update your state before you call outside code.', 'Guard': 'A lock that blocks a second entry.' },
        'In a vulnerable vault, withdraw sends the money first and sets the balance to zero afterwards. The receiving contract runs code on receipt and calls withdraw again, and the balance is still full. The fix is to check, then update the state, then send, and optionally add a lock. The sample plays this out in Python with a callback.', 'The sample runs a vulnerable and a fixed vault against the same attacker.',
        `
def vault(fixed):
    bal = {"attacker": 10}; pool = 100
    def withdraw(who, hook, depth=0):
        nonlocal pool
        amt = bal[who]
        if amt <= 0 or pool < amt: return
        if fixed: bal[who] = 0
        pool -= amt
        if depth < 5: hook(depth + 1)
        if not fixed: bal[who] = 0
    withdraw("attacker", lambda d: withdraw("attacker", lambda d2: None, d))
    return pool
print("pool left, vulnerable:", vault(False), "| fixed:", vault(True))
`, ['Write the fixed order of steps for a withdraw function in words and in code.', 'The state is updated before the call.'],
        [['A pool holds 100 and an attacker with 10 withdraws twice because of reentrancy. What is left?', 80, 0, '100 - 10 - 10', 'Twice the balance leaves.'], ['What order prevents reentrancy?', 'Checks, then state update, then call', 'Call, then update', 'Update after sending', 'The state is already changed when outside code runs.'], ['Why is an outside call dangerous?', 'It hands over control', 'It costs nothing', 'It is private', 'The receiver can run any code.']],
        { tools: ['python', 'vscode'], skills: ['Reentrancy', 'Secure patterns'], example: 'A famous attack drained a fund by calling back into a contract before its balance was reduced.', resources: { 'contract-security': 'Read the best practices on reentrancy', ethernaut: 'Try the reentrancy level on a test network' } }),
      m('access-arithmetic', 'Access control and arithmetic', 'Many losses come from a missing permission check or a number that wraps around.', ['Add owner and role checks', 'Explain overflow and the checks of Solidity 0.8', 'Avoid unsafe use of tx.origin'], { 'Access control': 'Rules about who may call a function.', 'Overflow': 'A result too large for the number type.', 'Role': 'A named permission such as minter.' },
        'Every function that changes important state needs a check of who calls it, and the pattern of owner or roles from a tested library such as OpenZeppelin avoids hand-written mistakes. Since Solidity 0.8, arithmetic reverts on overflow, but a type that is too small, an unchecked block or a division that rounds down can still hurt. Never use tx.origin for permissions, because a middle contract can trick the user.', 'The sample shows a wrap-around of an 8-bit number, as old compilers allowed.',
        `
def add_u8(a, b, checked):
    s = a + b
    if checked and s > 255: raise OverflowError("revert")
    return s % 256
print(add_u8(250, 10, False))
try: add_u8(250, 10, True)
except OverflowError as e: print(e)
`, ['List the functions of a contract you wrote and mark who may call each.', 'Every state-changing function has an explicit rule.'],
        [['An 8-bit number holds 250 and 10 is added without a check. What is the result?', 4, 0, '(250 + 10) % 256', 'The value wraps around at 256.'], ['Why use a tested access control library?', 'Hand-written checks often have gaps', 'It is shorter', 'It is free of gas', 'Libraries are reviewed by many people.'], ['Why avoid tx.origin for permissions?', 'A middle contract can use the user as cover', 'It costs gas', 'It is private', 'It names the first sender, not the direct caller.']],
        { tools: ['python', 'vscode'], skills: ['Access control', 'Integer safety'], example: 'A token contract forgets to restrict mint, and a stranger mints a billion tokens in one call.', resources: { openzeppelin: 'Use the access control contracts', 'contract-security': 'Read about common attacks' } }),
      m('oracles-static-analysis', 'Oracles and static analysis', 'Contracts cannot see the outside world, and the data that you bring in is a trust decision, while tools can catch many mistakes before an audit.', ['Explain the oracle problem', 'Run a static analyzer', 'Triage a finding'], { 'Oracle': 'A service that brings outside data to a contract.', 'Price manipulation': 'Moving a price source for a short time to cheat a contract.', 'Static analysis': 'Checking code for known patterns without running it.' },
        'A contract that reads a price from one small pool can be attacked by moving that pool within a single transaction. Use sources that are hard to move, such as averages over time or several independent feeds, and add limits. A static analyzer such as Slither finds many known patterns quickly, but it also reports false alarms, so each finding must be read and judged.', 'The sample compares a spot price and an average after a short manipulation.',
        `
prices = [100, 101, 99, 100, 100, 100, 100, 100, 100, 100]
manipulated = prices[:-1] + [400]
spot = manipulated[-1]; avg = sum(manipulated) / len(manipulated)
print("spot:", spot, "| average:", avg)
`, ['Run an analyzer on a sample contract and sort the findings into real and false alarms.', 'You give a reason for each.'],
        [['The average of ten values with one manipulated value of 400 and nine near 100 is about?', 130, 1, '(100 + 101 + 99 + 100 * 6 + 400) / 10', 'One big value moves the average only by a part.'], ['Why is a spot price risky?', 'It can be moved within one transaction', 'It is too slow', 'It is always wrong', 'A single pool can be pushed briefly.'], ['What must you do with analyzer findings?', 'Read and judge each one', 'Ignore them', 'Delete the contract', 'Tools also report false alarms.']],
        { tools: ['python'], skills: ['Oracles', 'Static analysis'], example: 'A lending protocol reads a thin pool price and loses funds when an attacker moves it in the same transaction.', resources: { slither: 'Run the analyzer on a test contract', 'secure-contracts': 'Study the guide on secure patterns' }, replaces: ['blockchain-m4'] }),
    ], [proj('audit-vulnerable-vault', 'An audit of a deliberately vulnerable contract with fixes and tests', 'Take a small contract with several planted flaws, find them, write the attack tests, fix the contract and write an audit report.', 'This is the core work of a security reviewer.', ['Vulnerability patterns', 'Testing', 'Report writing'], ['python', 'vscode'],
      ['Read the contract: Draw who may call what and where value moves.', 'Run the tools: Run a static analyzer and sort the findings.', 'Write attack tests: Show each real flaw with a failing test.', 'Fix: Repair each flaw and show the tests pass.', 'Write the report: Severity, description, impact and fix for each finding.', 'Review your report: Check that a developer can follow every step.'], ['The fixed contract', 'The tests', 'The audit report'], 'Each finding has a test that fails before the fix and passes after it.',
      [['Real flaws are found', 30, 'Not only tool output.'], ['Attack tests are convincing', 25, 'Fail before, pass after.'], ['Fixes are correct', 20, 'No new flaws.'], ['Report is clear', 25, 'Severity and impact.']], ['Reporting tool output without reading', 'Fixes that introduce new flaws'], ['Add fuzz tests'], 'Publish the report and tests, not the funds or keys.', 'Walk through the most serious finding.', 'A local test environment.')]),
    lvl('You can work with tokens, upgrades, scaling and the web, and judge when a chain is the right tool.', [
      m('tokens-standards', 'Tokens and standards', 'Standards let wallets and apps work with every token the same way, and following them exactly avoids surprises.', ['Describe a fungible token standard', 'Describe a non-fungible token', 'Use a tested library'], { 'ERC-20': 'The standard interface for fungible tokens.', 'ERC-721': 'The standard interface for unique tokens.', 'Allowance': 'The amount that another address may spend for you.' },
        'A fungible token keeps a balance for each address and provides transfer, approve and transferFrom. A non-fungible token gives each token its own identity. Use audited libraries instead of writing the standard yourself, and remember that an allowance can be abused when it is set larger than needed, so approve only the amount required.', 'The sample models balances and allowances in Python.',
        `
bal = {"alice": 100, "bob": 0, "shop": 0}; allow = {}
def approve(o, s, n): allow[(o, s)] = n
def transfer_from(s, o, to, n):
    if allow.get((o, s), 0) < n or bal[o] < n: return False
    allow[(o, s)] -= n; bal[o] -= n; bal[to] += n; return True
approve("alice", "shop", 30)
print(transfer_from("shop", "alice", "shop", 20), transfer_from("shop", "alice", "shop", 20), bal)
`, ['Write the checks that a transferFrom function needs and test an over-allowance.', 'The second call fails.'],
        [['Alice approves 30 and the shop spends 20. How much allowance is left?', 10, 0, '30 - 20', 'Thirty minus twenty.'], ['Why use an audited token library?', 'The standard is easy to get subtly wrong', 'It is required by law', 'It is cheaper to run', 'Reviewed code has fewer flaws.'], ['What is different about a non-fungible token?', 'Each token has its own identity', 'It has no owner', 'It cannot be sent', 'Tokens are not interchangeable.']],
        { tools: ['python', 'vscode'], skills: ['Token standards'], example: 'A user approves an unlimited allowance to a new site and loses a balance when the site is compromised. Approving only the needed amount limits the loss.', resources: { openzeppelin: 'Read the token contracts', eips: 'Read the standards of the interfaces' } }),
      m('upgrades-layer2-storage', 'Upgrades, layer 2 and decentralized storage', 'Because contracts are permanent, upgrades, scaling and file storage need designs with clear trust assumptions.', ['Explain a proxy upgrade and its risk', 'Describe rollups in one paragraph', 'Explain content addressing with hashes'], { 'Proxy': 'A contract that forwards calls to a logic contract that can be replaced.', 'Rollup': 'A layer that executes many transactions and posts compact proofs or data to the main chain.', 'Content address': 'An address that is the hash of the content.' },
        'A proxy keeps the data and forwards calls to logic that an admin can replace, so a bug can be fixed, but the admin is a power that users must trust, and a time lock and a multi-party key reduce the risk. A rollup runs transactions elsewhere and records the result on the main chain to cut fees. Large files are stored by content address, as in IPFS, and only the hash goes on the chain.', 'The sample shows a content address detecting a changed file.',
        `
import hashlib
store = {}
def put(data): cid = hashlib.sha256(data).hexdigest(); store[cid] = data; return cid
cid = put(b"My certificate PDF bytes")
print(cid[:16], hashlib.sha256(store[cid]).hexdigest() == cid)
store[cid] = b"changed bytes"; print(hashlib.sha256(store[cid]).hexdigest() == cid)
`, ['List who can change a proxied contract and write the controls you would add.', 'The list includes a time lock or multiple approvers.'],
        [['A file is stored by hash. If one byte changes, does the address still match (1 = yes, 0 = no)?', 0, 0, '0', 'The hash of changed data is different.'], ['What is the main risk of a proxy?', 'The admin can change the logic', 'It costs less gas', 'It cannot store data', 'Users must trust the upgrade power.'], ['Why put only a hash on the chain?', 'Storage on chain is expensive', 'Hashes are secret', 'Files cannot be hashed', 'The hash proves the file without storing it.']],
        { tools: ['vscode'], skills: ['Upgradeability', 'Scaling'], example: 'A project fixes a bug through a proxy and gives the key to a multi-party wallet with a delay, so users can leave if they distrust the change.', resources: { 'ipfs-docs': 'Read the concepts of content addressing', 'ethereum-dev': 'Read the pages on scaling' } }),
      m('web-and-dapps', 'Reading contracts from a web page', 'A decentralized application is a normal web page that talks to a wallet and a node, and it must never ask for more than it needs.', ['Read chain data with a library', 'Ask the wallet to sign', 'Show transaction states'], { 'Provider': 'A connection to a node that reads the chain.', 'Signer': 'An object that asks the wallet to sign.', 'Confirmation': 'A report that a block has included the transaction.' },
        'A page reads state through a provider, which needs no key. To send a transaction it asks the wallet, which shows the user what will be signed, and the page then waits for the receipt and shows pending, failed and done states, because chain actions are slow. Never ask for a recovery phrase and show clear, human-readable messages for each signature request. The code below is shown and not run.', 'The sketch shows a read and a write with ethers.',
        nr('typescript', `
import { BrowserProvider, Contract } from "ethers";
const provider = new BrowserProvider((window as any).ethereum);
const signer = await provider.getSigner();
const counter = new Contract(address, abi, signer);
const tx = await counter.increment(2);      // the wallet asks the user
const receipt = await tx.wait();            // pending until included
console.log(await counter.count(), receipt.status);
`), ['Write the states of a page that sends a transaction and the message for each state.', 'Pending, failed and done each have a clear message.'],
        [['Which part needs no key to read chain data?', 'A provider', 'A signer', 'A recovery phrase', 'Reading is public.'], ['What must a page never ask for?', 'A recovery phrase', 'A signature on a clear message', 'A network name', 'Anyone with it controls the funds.'], ['Why show a pending state?', 'Inclusion takes time', 'Users like waiting', 'It saves gas', 'The transaction is not final at once.']],
        { tools: ['nodejs', 'vscode'], skills: ['Web3 interfaces', 'ethers.js'], example: 'A page signs a vague message that is really an approval of all tokens. A clear message with the real meaning prevents it.', resources: { 'ethers-docs': 'Read the documentation on providers and signers', hardhat: 'Run a local network for the page' } }),
    ], [proj('tested-vault-dapp', 'A tested vault contract with a small web page and a threat model', 'Build a vault with deposits, withdrawals and an owner role, test it with fuzz tests, add a page that reads and writes on a local or test network and write a threat model.', 'It combines contract, tests and web work in one small, honest project.', ['Solidity', 'Testing', 'Web integration', 'Threat modelling'], ['vscode', 'nodejs'],
      ['Write the specification: Describe functions, rules and invariants.', 'Write the contract: Use checks, effects and interactions and tested libraries.', 'Write the tests: Unit, revert and fuzz tests for each invariant.', 'Build the page: Read the balance and send a deposit with clear states.', 'Write the threat model: List actors, assets, attacks and your controls.', 'Review: Run an analyzer and fix or explain each finding.'], ['The contract', 'The tests', 'The page', 'The threat model'], 'The invariants hold in fuzz tests and every threat has a control or a stated risk.',
      [['Contract follows safe patterns', 25, 'Order and access control.'], ['Tests include fuzzing', 25, 'Invariants checked.'], ['Page is clear and safe', 20, 'States and no secrets.'], ['Threat model is honest', 30, 'Residual risks named.']], ['Deploying to a main network', 'Testing only the happy path'], ['Add a time lock'], 'Publish the code and threat model, using test networks only.', 'Explain your invariants and how you tested them.', 'Foundry or Hardhat and a local network.')]),
    lvl('You can judge when a blockchain is the right tool and work within law and ethics.', [
      m('when-database-better', 'When a normal database is better', 'Most problems do not need a blockchain, and saying so is a skill that employers value.', ['List the conditions that justify a chain', 'Compare cost and speed with a database', 'Decide with a checklist'], { 'Trust assumption': 'What you must believe about other parties.', 'Permissioned chain': 'A chain whose participants are known and admitted.', 'Single writer': 'Only one party writes the data.' },
        'A chain makes sense when several parties who do not fully trust each other need to write to a shared record and no neutral operator is acceptable. If one party controls the data, a database with an audit log is cheaper, faster and simpler. Ask who writes, who reads, who is trusted and what is gained by removing the trusted party.', 'The sample runs a small decision checklist.',
        `
q = {"several writers": True, "parties distrust each other": True, "no neutral operator acceptable": False, "data must be public or verifiable by outsiders": True}
score = sum(q.values())
print(score, "of", len(q), "->", "consider a chain" if score >= 3 else "use a database")
`, ['Apply the checklist to three real ideas and write the result.', 'At least one idea ends with a database.'],
        [['How many of the four answers in the sample are yes?', 3, 0, '3', 'Three conditions are true.'], ['When is a database the better choice?', 'When one party controls the data', 'When many parties distrust each other', 'When no one needs the data', 'A trusted operator is cheaper and faster.'], ['What does a permissioned chain assume?', 'Participants are known and admitted', 'Anyone can join without checks', 'There are no nodes', 'It is used among business partners.']],
        { tools: ['vscode'], skills: ['Technology choice', 'Trade-offs'], example: 'A company wants a chain for its own inventory. The checklist shows one writer, so a database with signed logs does the job at a tenth of the cost.', resources: { 'fabric-docs': 'Read about permissioned networks', 'mastering-ethereum': 'Read the chapter on when to use a chain' } }),
      m('law-scams-ethics', 'Law, scams and responsible work', 'The field attracts fraud, and a developer must know the warning signs, the legal duties and the limits of the code they ship.', ['Recognise common scams', 'Explain why a hack is not a legal excuse', 'Write honest risk text'], { 'Rug pull': 'A project whose creators drain the funds of its users.', 'Phishing': 'A fake page or message that tricks users into signing.', 'Disclosure': 'Reporting a flaw responsibly to the owner first.' },
        'Warning signs of fraud are promises of guaranteed returns, pressure to act fast, anonymous teams that control upgrade keys and requests for recovery phrases. A flaw in code does not make taking funds legal, and laws on securities, money transmission and data protection differ by country, so ask a lawyer. Report vulnerabilities to the owner privately and give time to fix them, and say clearly in your documents what your code does not protect.', 'The sample scores a project against a warning list.',
        `
signs = {"guaranteed returns": True, "anonymous team with upgrade key": True, "no audit": True, "open source with tests": False}
red = [k for k, v in signs.items() if v and k != "open source with tests"]
print(len(red), "red flags:", red)
`, ['Write the risk text for a contract of yours in plain language.', 'It names what could go wrong, including loss of all funds.'],
        [['How many red flags does the sample find?', 3, 0, '3', 'Three of the signs are present.'], ['What is responsible disclosure?', 'Telling the owner privately first', 'Posting the flaw at once', 'Selling the flaw', 'The owner gets time to fix it.'], ['Does a flaw in code make taking funds legal?', 'No', 'Yes', 'Only on weekends', 'Law does not depend on how the code behaves.']],
        { tools: ['vscode'], skills: ['Ethics', 'Risk communication'], example: 'A researcher finds a flaw, writes to the team privately and receives a thank you and a fix, while a public post would have cost users their funds.', resources: { 'contract-security': 'Read the security philosophy', 'secure-contracts': 'Read the guidance on incident response' } }),
      m('security-review-process', 'A review process for a team', 'Good contracts come from a process: specification, tests, tools, reviews, an audit and a plan for incidents.', ['List the stages of a release process', 'Prepare for an audit', 'Plan an incident response'], { 'Audit': 'An independent review of code for flaws.', 'Bug bounty': 'A reward for responsibly reported flaws.', 'Pause switch': 'A control that stops a contract during an incident.' },
        'A release process moves from a written specification to tests and tools, then an internal review, an external audit and a staged launch with limits on funds. Prepare for the audit with documentation and a frozen code base. Plan for failure with a pause switch, a contact for reporters and a bounty, and decide in advance who may act and how users are told.', 'The sample checks a launch checklist.',
        `
steps = {"spec written": True, "tests and fuzz pass": True, "static analysis clean": True, "external audit done": False, "limits on funds": True, "pause plan": False}
print("blockers:", [k for k, v in steps.items() if not v])
`, ['Write a launch checklist for a contract project and mark what is missing.', 'No contract goes live with open blockers.'],
        [['How many steps in the sample are missing?', 2, 0, '2', 'The audit and the pause plan.'], ['Why limit the funds at launch?', 'A flaw loses less', 'It is cheaper', 'It looks nicer', 'Limits reduce the damage of an unknown bug.'], ['What is a bug bounty?', 'A reward for responsible reports', 'A tax', 'A game', 'It encourages private disclosure.']],
        { tools: ['vscode'], skills: ['Release process', 'Incident planning'], example: 'A protocol launches with a cap on deposits and a bounty. A researcher reports a bug in week two and the team fixes it before the cap is raised.', resources: { 'secure-contracts': 'Use the guides on development process', 'contract-security': 'Read about incident response' } }),
    ], [proj('protocol-design-note', 'A design and risk note for a real-world use case with a prototype', 'Choose a real use case, decide with the checklist whether a chain fits, build a small prototype and write a design note with risks, costs and a launch process.', 'It shows judgement, which matters more than any single tool.', ['Judgement', 'Prototyping', 'Risk analysis'], ['python', 'vscode'],
      ['Choose the case: Describe actors, data and trust problems.', 'Decide honestly: Apply the checklist and compare with a database.', 'Build the prototype: Implement the core rule with tests.', 'Estimate cost: Compute gas or hosting cost for expected use.', 'Analyse risks: List threats, legal questions and your controls.', 'Write the note: Two pages that a manager can read.'], ['The prototype', 'The tests', 'The design note'], 'The note makes a clear recommendation, including a recommendation against a chain if that is right.',
      [['Decision is honest', 30, 'Compares with a database.'], ['Prototype is tested', 25, 'Core rule checked.'], ['Costs are estimated', 20, 'Numbers and assumptions.'], ['Risks and law are covered', 25, 'Controls and open questions.']], ['Choosing a chain by fashion', 'Ignoring legal questions'], ['Add a launch checklist'], 'Publish the note and the code.', 'Explain why you would or would not use a chain here.', 'Python or a contract toolchain.')]),
  ],
};
