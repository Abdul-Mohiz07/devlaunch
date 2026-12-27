import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['godot', 'vscode'];
export default {
  index: {
    introduction: ['Game developers build interactive worlds where code, maths, art and sound meet. A game runs a loop many times per second, reads input, moves things, checks collisions and draws the result, and it must feel good while doing it.', 'You learn the loop, vectors, collision, state machines, path finding and balancing with small programs that run in Python, and you apply them in Godot with GDScript. Engine code is shown and not run by the course checks; the logic samples are run and checked.'],
    whoFor: 'Beginners who want to make games, students of computer science who like graphics and interaction, and artists who want to script.',
    prerequisites: 'Basic school maths. Programming is introduced from the start.',
    start: 'Begin with "The game loop and delta time". If you have made a small game, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory and a graphics card that supports OpenGL or Vulkan, and Godot, which is free. A web-based alternative such as Phaser or p5.js works on weaker machines.',
    careers: [
      { title: 'Gameplay programmer', stage: 'entry', does: 'Implements player controls, enemies, rules and tools in an engine, with profiling and bug fixing. Reachable after the Intermediate level.', skills: ['Game loop', 'Vector maths', 'State machines', 'An engine'], tools: ['godot', 'git'], interview: ['Why use delta time?', 'How does A* find a path?'] },
      { title: 'Game developer', stage: 'entry', does: 'Builds complete small games or features with art, audio and interface, often in a small team. Reachable after the Advanced level.', skills: ['Godot or Unity', 'Level design', 'Optimization'], tools: ['godot'], interview: ['How do you decide what to cut from scope?'] },
      { title: 'Technical artist', stage: 'middle', does: 'Connects art and code: shaders, import pipelines and performance of assets. Reachable after the Expert level.', skills: ['Shaders', 'Profiling', 'Asset pipelines'], tools: ['godot'], interview: ['How do you reduce draw calls?'] },
    ],
    career: { overview: 'The games industry is competitive, and hiring managers look at finished playable work and the explanation of your choices. Small finished games, jam entries and good tools weigh more than certificates, and none is listed here.', entryRoutes: ['Finish and publish three small games with playable builds', 'Take part in game jams and keep the entries public', 'Join an indie team or a mod community', 'Start in testing or tools and move to gameplay'], portfolio: ['A polished small game with a build and a short video', 'A tool or system such as path finding or dialogue with a clear write-up', 'A postmortem that says what you would change'], certifications: [] },
    readiness: ['I can explain the game loop and use delta time', 'I can move objects with vectors and check collisions', 'I can structure behaviour with a state machine', 'I can build scenes and scripts in Godot', 'I can find a path with A* on a grid', 'I can profile a game and fix the slowest part', 'I can playtest and change a design from the results', 'I can scope a game that I can finish'],
    specializations: ['Gameplay programming', 'Graphics and shaders', 'Tools and engine programming', 'Game design'],
  },
  levels: [
    lvl('You can explain the game loop, move objects with vectors and read input.', [
      m('game-loop-delta', 'The game loop and delta time', 'Every game repeats read, update and draw, and delta time keeps movement the same on fast and slow computers.', ['Describe the three steps of the loop', 'Use delta time for movement', 'Explain a fixed time step'], { 'Game loop': 'The cycle of reading input, updating the world and drawing a frame.', 'Delta time': 'The time since the last frame.', 'Fixed time step': 'An update that always advances by the same small time.' },
        'Each frame the game reads input, updates the world and draws it. If you move an object by 5 pixels per frame, it moves twice as fast at 120 frames per second as at 60. Multiply the speed by delta time, and the distance per second stays the same on any machine.', 'The sample compares movement with and without delta time at two frame rates.',
        `
def run(fps, seconds, use_dt):
    x, speed, dt = 0.0, 300.0, 1 / fps
    for _ in range(int(fps * seconds)): x += speed * dt if use_dt else 5
    return round(x)
for fps in (30, 60, 120): print(fps, "fps: with dt", run(fps, 1, True), "| fixed 5 px", run(fps, 1, False))
`, ['Change the speed to 450 pixels per second and predict the distance after 2 seconds.', 'The distance matches at every frame rate.'],
        [['An object moves at 300 pixels per second. How far does it go in 2 seconds?', 600, 0, '300 * 2', 'Speed times time.'], ['Why multiply by delta time?', 'Speed stays the same at any frame rate', 'Frames get drawn twice', 'Memory is saved', 'Distance depends on seconds and not on frames.'], ['What are the three steps of the loop?', 'Read input, update, draw', 'Save, load, quit', 'Compile, link, run', 'This is the basic cycle of a game.']],
        { tools: T, skills: ['Game loop', 'Delta time'], example: 'A platformer feels slow on a laptop at 30 fps and wildly fast on a monitor at 144. Delta time makes both feel the same.', resources: { pygame: 'Build a 2D game loop in Python.', 'game-patterns': 'Read the chapter on the game loop', 'godot-docs': 'Follow the first steps in Godot' } }),
      m('vectors-movement', 'Vectors and movement', 'Positions, velocities and directions are vectors, and a few operations cover most movement code.', ['Add and scale vectors', 'Normalize a direction', 'Explain why diagonal movement needs it'], { 'Vector': 'A value with x and y parts, such as a position or a velocity.', 'Magnitude': 'The length of a vector.', 'Normalize': 'Scale a vector to length one.' },
        'A velocity vector says how far to move per second in x and y. Pressing right and up gives (1, 1), whose length is 1.41, so the player would move 41% faster on the diagonal. Normalizing the direction to length one before multiplying by the speed fixes it.', 'The sample moves a player with and without normalizing.',
        `
import math
def move(dx, dy, speed, normalize):
    if normalize and (dx or dy):
        n = math.hypot(dx, dy); dx, dy = dx / n, dy / n
    return round(math.hypot(dx * speed, dy * speed), 1)
print("right:", move(1, 0, 200, False), "| diagonal raw:", move(1, 1, 200, False), "| diagonal normalized:", move(1, 1, 200, True))
`, ['Add a second input pair, left and down, and check that all eight directions give the same speed.', 'All speeds equal 200.'],
        [['What is the length of the vector (3, 4)?', 5, 0, '(3 ** 2 + 4 ** 2) ** 0.5', 'The square root of 9 plus 16.'], ['Why is the raw diagonal faster?', 'Its length is more than one', 'The screen is wider', 'Two keys add speed twice', 'The vector (1, 1) has length 1.41.'], ['What does normalizing give?', 'A vector of length one', 'A faster vector', 'A negative vector', 'Only the direction remains.']],
        { tools: T, skills: ['Vectors', 'Movement'], example: 'A player circle-strafes faster than it runs forward, and the community calls it a feature until the developer normalizes the input.', resources: { 'nature-of-code': 'Read the chapter on vectors', 'openstax-algebra': 'Review the maths of coordinates' } }),
      m('input-handling', 'Input and responsiveness', 'The player judges a game by how it responds, so input must be read every frame and small tricks make controls forgiving.', ['Read input once per frame', 'Buffer a jump press', 'Add a short coyote time'], { 'Input buffer': 'Remembering a press for a few frames.', 'Coyote time': 'A short window to jump after leaving a ledge.', 'Dead zone': 'A small stick range that is ignored.' },
        'Read input once at the start of each frame and store it, so all code sees the same state. A buffer remembers a jump pressed a few frames before landing, and coyote time allows a jump for a moment after walking off a ledge. These forgiving rules are tiny but players feel them strongly.', 'The sample decides whether a jump is accepted.',
        `
def can_jump(frames_since_ground, frames_since_press, coyote=6, buffer=6):
    return frames_since_ground <= coyote and frames_since_press <= buffer
print(can_jump(0, 0), can_jump(4, 0), can_jump(9, 0), can_jump(2, 5), can_jump(2, 10))
`, ['Change the coyote window to 3 frames and list which of the five calls change.', 'Your list matches the output.'],
        [['At 60 frames per second, how many milliseconds is a coyote window of 6 frames?', 100, 0, '6 / 60 * 1000', 'Six sixtieths of a second.'], ['Why buffer a jump press?', 'Players press slightly early', 'It saves memory', 'It makes jumps higher', 'The press is not lost.'], ['How many of the five calls in the sample return True?', 3, 0, '3', 'The first, second and fourth.']],
        { tools: T, skills: ['Input', 'Game feel'], example: 'Players complain that jumps do not register at ledges. Six frames of coyote time fix it without anyone noticing the rule.', resources: { 'godot-docs': 'Read the input documentation', 'learn-gdscript': 'Practise GDScript basics' }, replaces: ['gd-m1'] }),
    ]),
    lvl('You can detect collisions, structure behaviour and build scenes in an engine.', [
      m('collision-checks', 'Collision with circles and boxes', 'Almost every rule in a game starts with the question whether two things touch.', ['Check a circle against a circle', 'Check two boxes', 'Choose a simple shape for speed'], { 'Collider': 'The simple shape used for collision checks.', 'Axis-aligned box': 'A rectangle whose sides are parallel to the axes.', 'Broad phase': 'A cheap first check that skips most pairs.' },
        'Two circles touch when the distance between their centres is less than the sum of their radii. Two axis-aligned boxes touch when they overlap on both axes. Use simple shapes, not the real outline of the art, because they are fast and good enough. Compare squared distances to avoid a square root.', 'The sample checks both kinds.',
        `
def circles(a, b): return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < (a[2] + b[2]) ** 2
def boxes(a, b): return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]
print(circles((0, 0, 5), (8, 0, 5)), circles((0, 0, 5), (11, 0, 5)))
print(boxes((0, 0, 10, 10), (5, 5, 10, 10)), boxes((0, 0, 10, 10), (20, 0, 5, 5)))
`, ['Add a circle against box check and test a touching and a missing case.', 'Both cases give the expected answer.'],
        [['Two circles of radius 5 have centres 8 apart. Do they touch (1 = yes, 0 = no)?', 1, 0, '1 if 8 < 10 else 0', 'The distance 8 is less than 10.'], ['Why use simple colliders?', 'They are fast and good enough', 'They look better', 'The engine forbids others', 'Exact outlines cost much more time.'], ['Why compare squared distances?', 'It avoids a square root', 'It is more accurate', 'It looks shorter', 'The root is slow and unnecessary for a comparison.']],
        { tools: T, skills: ['Collision', 'Geometry'], example: 'A shooter checks 2,000 bullets against 500 enemies every frame. A grid for the broad phase cuts the checks by 95%.', resources: { 'game-patterns': 'See spatial partition', 'openstax-college-physics': 'Review motion and geometry' } }),
      m('state-machines', 'State machines for behaviour', 'Characters, menus and levels are in exactly one state at a time, and a state machine makes the rules visible.', ['Draw states and transitions', 'Implement a state machine in code', 'Avoid flags that contradict each other'], { 'State': 'A mode such as idle, run or jump.', 'Transition': 'A rule that moves from one state to another.', 'Enter and exit': 'Code that runs when a state starts or ends.' },
        'Draw the states of a character as boxes and the allowed changes as arrows. Put the rules in one place: an idle character can run or jump, a jumping one can only land. This avoids the pile of boolean flags where a character is running and jumping and dead at once.', 'The sample uses a table of allowed transitions.',
        `
allowed = {"idle": {"run", "jump"}, "run": {"idle", "jump"}, "jump": {"idle"}}
state = "idle"
for want in ("run", "jump", "run", "idle"):
    if want in allowed[state]: state = want; print("->", state)
    else: print("blocked:", state, "->", want)
`, ['Add a "hurt" state that can be entered from every state and leaves only to idle.', 'The table shows the new rules and the sample runs.'],
        [['How many moves are blocked in the sample?', 1, 0, '1', 'Jump cannot go directly to run.'], ['Why prefer a state machine to several flags?', 'Impossible combinations cannot occur', 'It uses fewer files', 'It makes games faster', 'The character is in exactly one state.'], ['Where do the transition rules live?', 'In one table or function', 'In every script', 'In the art files', 'One place keeps them consistent.']],
        { tools: T, skills: ['State machines', 'Game design patterns'], example: 'An enemy attacks while stunned because two flags disagree. A single state field prevents it.', resources: { p5js: 'Prototype visuals in the browser.', 'game-patterns': 'Read the chapter on state', 'godot-docs': 'See how nodes and scripts fit' } }),
      m('godot-scenes', 'Scenes, nodes and GDScript', 'Godot builds games from scenes that contain nodes, and small scripts give the nodes behaviour.', ['Describe scenes and nodes', 'Write a movement script', 'Use signals for events'], { 'Node': 'A building block of a Godot scene, with one job.', 'Scene': 'A tree of nodes saved as a reusable unit.', 'Signal': 'A message that a node sends when something happens.' },
        'A player is a scene with a body node, a sprite and a collision shape. A script on the body reads input and moves it every physics frame. Signals decouple parts: the coin sends a collected signal and the score display listens, so neither needs to know the other. The script below is shown and not run by the course checks.', 'The GDScript below moves a body with normalized input.',
        nr('gdscript', `
extends CharacterBody2D
@export var speed := 220.0
signal hit
func _physics_process(delta):
    var dir := Input.get_vector("left", "right", "up", "down")
    velocity = dir * speed
    move_and_slide()
`), ['Build a scene with a player and a coin that emits a signal when touched.', 'The score changes without a direct link between the nodes.'],
        [['A scene tree has a body, a sprite and a collision shape. How many nodes is that?', 3, 0, '3', 'One body and two children.'], ['Why use signals?', 'Parts stay independent', 'Scripts run faster', 'Nodes use less memory', 'The sender does not need to know the listener.'], ['Where does the movement script run in the sample?', 'Every physics frame', 'Only at start', 'Only on click', 'The physics process runs at a fixed rate.']],
        { tools: ['godot'], skills: ['Godot', 'GDScript'], example: 'A coin that finds the score label by a long path breaks when the layout changes. A signal avoids the dependency.', resources: { 'godot-docs': 'Follow the getting started guide', 'learn-gdscript': 'Learn the language interactively' }, replaces: ['gd-m2'] }),
    ], [proj('first-game', 'A small finished game with a loop, collision and states', 'Build a small 2D game, such as a coin collector, with movement, collision, a state machine, a score and a game over screen.', 'Finishing one small game teaches more than starting ten big ones.', ['Game loop', 'Collision', 'State machines', 'Godot'], ['godot', 'vscode'],
      ['Write the one-page design: Describe goal, rules, controls and what the player feels.', 'Build movement: Use delta time and normalized input.', 'Add collision and rules: Add coins, hazards and a score with clear rules.', 'Add states: Menu, playing and game over with one table.', 'Playtest with two people: Watch without helping and write down where they struggled.', 'Fix and export: Change three things from the playtests and export a build.'], ['The project', 'A playable build', 'The playtest notes'], 'Two people can play the build and the notes list three changes made from their play.',
      [['The game is finished and playable', 30, 'Start to game over.'], ['Movement and collision are correct', 25, 'Delta time and normalization.'], ['States are clean', 20, 'One source of state.'], ['Playtest notes are honest', 25, 'Changes tied to observations.']], ['Adding features before finishing the loop', 'Not testing with other people'], ['Add sound'], 'Publish the build and a short video.', 'Explain what you cut and why.', 'Godot and an editor.')]),
    lvl('You can simulate physics, build menus and make enemies find their way.', [
      m('physics-jump', 'Gravity, jumping and simple physics', 'Gravity and jumps are a few lines of integration, and understanding them lets you tune a jump instead of guessing.', ['Integrate velocity and position each frame', 'Compute jump height from speed and gravity', 'Tune a jump with numbers'], { 'Gravity': 'A constant acceleration that pulls objects down.', 'Integration': 'Adding velocity to position and acceleration to velocity each step.', 'Jump height': 'The peak of a jump, equal to speed squared divided by twice the gravity.' },
        'Each frame, gravity changes the vertical velocity, and the velocity changes the position. A jump that starts with an upward speed v under gravity g reaches a height of v squared divided by two g. Designers choose the height and the time to the peak first, then compute the speed and gravity that give them.', 'The sample simulates a jump and compares the result with the formula.',
        `
v, g, y, dt, peak = 600.0, 1800.0, 0.0, 1 / 240, 0.0
while True:
    v -= g * dt; y += v * dt; peak = max(peak, y)
    if y <= 0: break
print("simulated peak:", round(peak, 1), "| formula:", round(600 ** 2 / (2 * 1800), 1))
`, ['Choose a height of 120 pixels and a time to the peak of 0.4 seconds and compute the speed and gravity.', 'A simulation reaches your height.'],
        [['A jump starts at 600 px/s with gravity 1800 px/s squared. What is the peak height in pixels?', 100, 0, '600 ** 2 / (2 * 1800)', 'Speed squared over twice the gravity.'], ['What does gravity change each frame?', 'The vertical velocity', 'The sprite colour', 'The frame rate', 'Acceleration changes velocity.'], ['Why choose height and time first?', 'The feel is easier to design in those terms', 'It saves memory', 'Engines require it', 'Speed and gravity follow from them.']],
        { tools: T, skills: ['Physics', 'Jump design'], example: 'A platformer jump feels floaty. Doubling the gravity on the way down and keeping the same height makes it feel snappy.', resources: { phaser: 'Build browser games.', libgdx: 'See a Java game framework.', 'openstax-college-physics': 'Review motion under constant acceleration', 'godot-docs': 'See physics bodies' } }),
      m('ui-menus-flow', 'Menus, scenes and the flow of a game', 'Players meet the menu, pause screen and game over before they meet your gameplay, and a clear flow keeps them in the game.', ['Draw the screen flow of a game', 'Keep the pause state from running the game', 'Build a readable interface'], { 'Screen flow': 'The graph of screens such as menu, play, pause and game over.', 'Pause': 'A state in which the world stops updating.', 'Safe area': 'The part of the screen that is never cut off.' },
        'Draw the screens as boxes and the buttons as arrows: menu to play, play to pause and back, play to game over and to the menu. Pausing stops the update of the world but not the interface. Put important information inside a safe margin, make text large enough to read at a distance and give every button a keyboard or controller path.', 'The sample checks that every screen can be left and every screen can be reached.',
        `
flow = {"menu": ["play", "quit"], "play": ["pause", "game_over"], "pause": ["play", "menu"], "game_over": ["menu"], "quit": []}
reach = {"menu"}; stack = ["menu"]
while stack:
    for n in flow[stack.pop()]:
        if n not in reach: reach.add(n); stack.append(n)
print("unreachable:", set(flow) - reach, "| dead ends:", [k for k, v in flow.items() if not v])
`, ['Draw the screen flow of a game you know and mark dead ends.', 'The only dead end is quitting.'],
        [['A flow has five screens and one is quit. How many screens can the player leave and come back from?', 4, 0, '5 - 1', 'Only quit ends the game.'], ['What should pause stop?', 'The update of the world', 'The interface', 'The operating system', 'Menus must still work.'], ['Why add a controller path to every button?', 'Not every player uses a mouse', 'Buttons are heavy', 'It saves art', 'Players play with keyboard or pad.']],
        { tools: T, skills: ['Interface', 'Game flow'], example: 'A game over screen with no button forces players to close the window. One button to retry doubles session length.', resources: { 'godot-docs': 'See the user interface documentation', 'laws-of-ux': 'Review patterns for interface clarity' } }),
      m('pathfinding-astar', 'Path finding with A*', 'Enemies must find a way around walls, and A* finds a short path without checking the whole map.', ['Describe a grid as a graph', 'Explain cost plus heuristic', 'Run A* on a small map'], { 'Graph': 'Nodes joined by edges, such as grid cells joined to neighbours.', 'Heuristic': 'A cheap estimate of the remaining distance.', 'Open set': 'The cells that are still to be explored.' },
        'A* always expands the cell with the lowest cost so far plus the estimated distance to the goal. With a heuristic that never overestimates, such as the Manhattan distance on a grid, it finds the shortest path and explores far fewer cells than a blind search. Walls are simply cells that cannot be entered.', 'The sample finds a path on a small map.',
        `
import heapq
grid = ["S..#....", ".#.#.##.", ".#...#..", ".####.#.", "......#G"]
H, W = len(grid), len(grid[0])
find = lambda ch: next((r, c) for r in range(H) for c in range(W) if grid[r][c] == ch)
s, g = find("S"), find("G"); h = lambda p: abs(p[0] - g[0]) + abs(p[1] - g[1])
pq, best, seen = [(h(s), 0, s)], {s: 0}, 0
while pq:
    _, d, p = heapq.heappop(pq); seen += 1
    if p == g: break
    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
        n = (p[0] + dr, p[1] + dc)
        if 0 <= n[0] < H and 0 <= n[1] < W and grid[n[0]][n[1]] != "#" and d + 1 < best.get(n, 99):
            best[n] = d + 1; heapq.heappush(pq, (d + 1 + h(n), d + 1, n))
print("path length:", best[g], "cells explored:", seen)
`, ['Add a wall to block the shortest route and check how the length changes.', 'The path gets longer or no path exists.'],
        [['A move of 1 per step. What is the Manhattan distance from (0, 0) to (4, 7)?', 11, 0, '4 + 7', 'Rows plus columns.'], ['Why does A* explore fewer cells than a blind search?', 'The heuristic points toward the goal', 'It skips walls only', 'It uses less memory', 'It prefers cells that look closer to the goal.'], ['What happens if a heuristic overestimates?', 'The path may not be shortest', 'The path is always shortest', 'The game stops', 'Admissibility is needed for guaranteed shortest paths.']],
        { tools: ['python', 'godot'], skills: ['Path finding', 'Graphs'], example: 'Enemies walk into walls with a straight-line chase. A* on the navigation grid lets them go around.', resources: { ods: 'Study graphs and priority queues', 'game-patterns': 'See patterns for AI and updates' } }),
    ]),
    lvl('You can add enemies that find their way, make levels and polish the feel.', [
      m('level-design-balance', 'Level design and balancing by simulation', 'A level teaches one idea at a time, and numbers such as health and damage are tuned by testing, including simulated tests.', ['Introduce one mechanic at a time', 'Use a simulation to compare balance', 'Read a result with randomness'], { 'Difficulty curve': 'How the challenge changes during play.', 'Balance': 'The fairness of numbers such as damage and health.', 'Monte Carlo simulation': 'Estimating a result by many random trials.' },
        'Good levels introduce a mechanic in a safe place, then test it, then combine it with others. Numbers are balanced by playing and by simulation: run a fight thousands of times with random hits and see how often the player wins. If a fight meant to be fair is won 95% of the time, the numbers need work.', 'The sample simulates a fight many times.',
        `
import random
random.seed(7)
def fight(php, pdmg, ehp, edmg, hit=0.8):
    while True:
        if random.random() < hit: ehp -= pdmg
        if ehp <= 0: return True
        if random.random() < hit: php -= edmg
        if php <= 0: return False
wins = sum(fight(30, 6, 40, 5) for _ in range(5000))
print("player wins:", round(wins / 5000 * 100, 1), "%")
`, ['Change the enemy health until the player wins about 60% of the fights.', 'You record the number and the win rate.'],
        [['A player wins 3,100 of 5,000 simulated fights. What percent is that?', 62, 0, '3100 / 5000 * 100', 'Wins divided by trials.'], ['Why simulate many fights?', 'One fight is too random to judge', 'It is more fun', 'It trains the player', 'Many trials show the typical result.'], ['What should a new mechanic first be tried in?', 'A safe situation', 'The final boss', 'A random place', 'Players learn best when failure is cheap.']],
        { tools: ['python', 'godot'], skills: ['Level design', 'Balancing'], example: 'A boss is beaten by 98% of testers. A simulation shows the damage is too low, and a change brings it to 55%.', resources: { tiled: 'Design tile maps and levels.', 'game-patterns': 'Read about data-driven design', 'nature-of-code': 'See random processes' } }),
      m('game-feel-audio', 'Game feel, sound and interface', 'Small effects such as screen shake, sound and quick feedback make actions feel powerful, and the interface must stay readable.', ['Add feedback to an action', 'Mix sound without clipping', 'Make text and icons readable'], { 'Game feel': 'How good the controls and feedback feel to the player.', 'Easing': 'A curve that makes a movement start or end smoothly.', 'Audio bus': 'A channel to which sounds are routed and mixed.' },
        'Add a short sound, a flash and a tiny screen shake to a hit and the same damage feels stronger. Easing makes menus move naturally. Keep volume in sections: music below effects, with headroom, so sounds do not clip when they add up. Use a readable font size and contrast for text, and never rely on colour alone.', 'The sample computes an eased value over time.',
        `
def ease_out(t): return 1 - (1 - t) ** 3
print([round(ease_out(t / 5), 2) for t in range(6)])
vol = [0.6, 0.5, 0.4]
print("sum of sounds:", sum(vol), "-> clipping" if sum(vol) > 1 else "ok")
`, ['Add three feedback effects to one action in a game and test each by turning it off.', 'You can say which effect mattered most.'],
        [['Three sounds play at volumes 0.6, 0.5 and 0.4. What is the sum?', 1.5, 0, '0.6 + 0.5 + 0.4', 'Add the three volumes.'], ['What does easing do?', 'Starts and ends a movement smoothly', 'Removes sound', 'Doubles speed', 'The curve changes the speed over time.'], ['Why not use colour alone for information?', 'Some players cannot tell the colours apart', 'Colour is expensive', 'Engines forbid it', 'Add shape or text as a second signal.']],
        { tools: ['godot'], skills: ['Game feel', 'Audio'], example: 'A sword hit feels weak until a 60 ms freeze, a spark and a sound are added with the same damage.', resources: { 'godot-docs': 'See audio and animation guides', 'laws-of-ux': 'Review readability patterns' } }),
      m('save-load', 'Saving and loading safely', 'Players lose trust when a save breaks, so saves must be versioned, validated and written safely.', ['Choose what to save', 'Version a save format', 'Write a file so that a crash cannot corrupt it'], { 'Serialization': 'Turning game state into text or bytes.', 'Save version': 'A number that tells which format a file uses.', 'Atomic write': 'Writing to a temporary file and renaming it.' },
        'Save the minimum that rebuilds the world: positions, inventory and flags, not the scene itself. Put a version number in the file, so a later release can upgrade old saves. Write to a temporary file and rename it, so a crash in the middle cannot destroy the old save, and check values when loading, because files can be edited or damaged.', 'The sample saves and loads with a version and a check.',
        `
import json, os, tempfile
def save(path, data):
    tmp = path + ".tmp"
    json.dump({"version": 2, **data}, open(tmp, "w")); os.replace(tmp, path)
def load(path):
    d = json.load(open(path))
    if d.get("version") == 1: d["coins"] = d.pop("gold", 0); d["version"] = 2
    if not 0 <= d["hp"] <= 100: raise ValueError("bad hp")
    return d
p = os.path.join(tempfile.mkdtemp(), "slot1.json"); save(p, {"hp": 80, "coins": 12}); print(load(p))
`, ['Write the upgrade step from version 2 to 3 where a new field armor is added.', 'Old files load with armor 0.'],
        [['Why write to a temporary file first?', 'A crash cannot destroy the old save', 'Files are smaller', 'It saves time', 'The rename is a single step.'], ['What does the version number allow?', 'Upgrading old saves', 'Faster loading', 'Free updates', 'The loader knows the format.'], ['hp must be between 0 and 100. How many values are valid (integers)?', 101, 0, '100 - 0 + 1', 'Both ends count.']],
        { tools: ['godot', 'python'], skills: ['Save systems', 'Data validation'], example: 'An update renames a field and all old saves load with zero coins. A version and an upgrade step prevent the loss.', resources: { 'godot-docs': 'Read about saving games', 'game-patterns': 'See serialization ideas' } }),
    ], [proj('enemy-ai-level', 'A level with path-finding enemies and a balance report', 'Add A* enemies, three levels that teach one mechanic each, a simulation of the main fight and a short report on the balance changes.', 'Employers read this as proof that you can build systems and tune them.', ['Path finding', 'Level design', 'Balancing', 'Feedback'], ['godot', 'python'],
      ['Design three levels: One new mechanic in each, in a safe order.', 'Build the enemy: Use A* on a navigation grid so it walks around walls.', 'Simulate the fight: Write a simulation in Python for the main numbers.', 'Tune the numbers: Aim for a win rate that you choose and justify.', 'Add feedback: At least three effects on a key action.', 'Playtest and report: Write down changes with before and after numbers.'], ['The game', 'The simulation script', 'The balance report'], 'The report shows a win rate before and after tuning and the playtests confirm it feels fair.',
      [['Enemies find paths correctly', 25, 'Around walls.'], ['Simulation is used well', 25, 'Many trials, clear numbers.'], ['Levels teach clearly', 25, 'One idea at a time.'], ['Report is honest', 25, 'Before and after.']], ['Tuning by guessing', 'Too many mechanics at once'], ['Add a boss'], 'Publish the build, script and report.', 'Explain how you chose the target win rate.', 'Godot and Python.')]),
    lvl('You can save and load games, work in 3D basics and find the slowest part of a game.', [
      m('three-d-basics', '3D basics: transforms and cameras', 'A 3D game moves objects with transforms and shows them through a camera, and rotation is where beginners meet the hardest bugs.', ['Combine move, rotate and scale', 'Explain the camera and the field of view', 'Avoid gimbal-style bugs'], { 'Transform': 'The position, rotation and scale of an object.', 'Field of view': 'The angle the camera can see.', 'Quaternion': 'A way to store rotation that avoids gimbal lock.' },
        'A transform places an object: rotate, scale, then move. A camera projects the 3D world to the screen, and a wide field of view shows more but distorts the edges. Euler angles can lose a degree of freedom, known as gimbal lock, which is why engines use quaternions internally.', 'The sample rotates a point and checks that rotation keeps the length.',
        `
import math
def rotate(p, deg):
    a = math.radians(deg); return (p[0] * math.cos(a) - p[1] * math.sin(a), p[0] * math.sin(a) + p[1] * math.cos(a))
p = (3, 4); q = rotate(p, 90)
print([round(v, 3) for v in q], round(math.hypot(*p), 3), round(math.hypot(*q), 3))
`, ['Rotate the point by 45 degrees four times and check that you reach the same result as one rotation by 180.', 'The two results agree within rounding.'],
        [['Rotating (3, 4) by any angle keeps its length. What is that length?', 5, 0, '(3 ** 2 + 4 ** 2) ** 0.5', 'Rotation does not change the length.'], ['What is field of view?', 'The angle the camera can see', 'The distance to the sun', 'The number of objects', 'It decides how much of the world is visible.'], ['Why do engines use quaternions?', 'They avoid gimbal lock', 'They are shorter to type', 'They use less colour', 'They represent rotation without losing a degree of freedom.']],
        { tools: ['godot'], skills: ['3D transforms', 'Cameras'], example: 'A flight game locks its pitch at 90 degrees because of Euler angles, and quaternions fix the control.', resources: { learnopengl: 'Read the chapters on transformations and the camera', 'godot-docs': 'See the 3D documentation' } }),
      m('profile-optimize', 'Profiling and optimization', 'Games must keep a frame budget, so you measure which part is slow before changing code.', ['State the frame budget', 'Read a profiler', 'Reduce the cost of the biggest item'], { 'Profiler': 'A tool that shows where time goes.', 'Draw call': 'A request to the graphics card to draw something.', 'Object pool': 'A set of reusable objects that avoids creating new ones.' },
        'At 60 frames per second a frame has 16.7 milliseconds in total for logic, physics and drawing. A profiler shows which part uses the most. Common fixes are fewer draw calls through batching, object pools instead of creating and deleting many objects, and a broad phase for collision. Measure again after each change.', 'The sample finds the largest cost in a frame.',
        `
frame = {"physics": 3.1, "ai": 2.4, "draw": 11.8, "audio": 0.5}
budget = 1000 / 60
total = sum(frame.values())
print("total:", round(total, 1), "ms of", round(budget, 1), "->", "over" if total > budget else "ok")
print("biggest:", max(frame, key=frame.get))
`, ['Profile a game of yours and write down the three biggest costs.', 'You change one and compare the numbers.'],
        [['The frame costs add up to 17.8 ms. Is it over the 60 fps budget of 16.7 ms (1 = yes, 0 = no)?', 1, 0, '1 if 17.8 > 16.7 else 0', 'It exceeds the budget by 1.1 ms.'], ['What do you do first for a slow game?', 'Profile it', 'Add more art', 'Change the engine', 'Measure which part is slow.'], ['What is an object pool for?', 'Reusing objects instead of creating new ones', 'Swimming levels', 'Saving files', 'It avoids repeated creation and deletion.']],
        { tools: ['godot'], skills: ['Profiling', 'Optimization'], example: 'A game drops to 40 fps in a crowded room. The profiler shows 9 ms of drawing, and batching the sprites restores 60.', resources: { 'game-patterns': 'Read about object pools and data locality', 'godot-docs': 'Use the optimization section' } }),
      m('shaders-overview', 'Shaders: small programs on the graphics card', 'Effects such as water, outlines and damage flashes run as shaders, and knowing how they work explains many performance limits.', ['Describe vertex and fragment stages', 'Explain why shaders run per pixel in parallel', 'Write the idea of a simple colour effect'], { 'Fragment shader': 'A small program that computes the colour of one pixel.', 'Uniform': 'A value that the game passes to a shader.', 'Parallelism': 'Many pixels are computed at the same time.' },
        'A vertex shader places the corners of a shape on the screen and a fragment shader chooses the colour of each pixel. The graphics card runs the same small program on thousands of pixels at once, so avoid branches and heavy maths per pixel. A damage flash simply mixes the colour with white by an amount that the game sends as a uniform. The shader below is shown and not run.', 'The Python line applies the same mix to one pixel.',
        `
def flash(rgb, amount): return tuple(round(c + (255 - c) * amount) for c in rgb)
print(flash((200, 40, 40), 0.0), flash((200, 40, 40), 0.5), flash((200, 40, 40), 1.0))
`, ['Write the formula of a darken effect for a pixel and test it on three colours.', 'Amount 0 leaves the pixel unchanged.'],
        [['A pixel with red 200 is mixed halfway with white. What red value results?', 228, 1, '200 + (255 - 200) * 0.5', 'Halfway between 200 and 255.'], ['Why are shaders fast?', 'Many pixels are computed in parallel', 'They skip drawing', 'They use no memory', 'The card runs the same program on many pixels at once.'], ['What is a uniform?', 'A value passed from the game to the shader', 'A kind of pixel', 'A file type', 'The game controls the effect with it.']],
        { tools: ['godot'], skills: ['Shaders', 'Graphics'], example: 'A hit flash is made by mixing white into the sprite for six frames, which costs almost nothing on the card.', resources: { raylib: 'Try a small C game library.', 'book-of-shaders': 'Read the first chapters', learnopengl: 'Study the shader pipeline' } }),
    ], [proj('complete-game', 'A complete game with saves, profiling and a postmortem', 'Build a game of 10 to 20 minutes with menus, a save system, audio and a profiled performance target, and write a postmortem.', 'A finished, polished game is the best portfolio item.', ['Save systems', 'Optimization', 'Polish', 'Reflection'], ['godot', 'git'],
      ['Scope the game: Write what is in and what is out, with a week plan.', 'Build the core loop: Reach a playable version in the first third of the time.', 'Add saves: Write a versioned save that cannot be corrupted by a crash.', 'Profile: Set a frame target and record before and after.', 'Polish: Audio, feedback and readable interface.', 'Release and reflect: Build, test on a second computer and write the postmortem.'], ['A playable build', 'The profile numbers', 'The postmortem'], 'The game runs on a second computer at the target frame rate and the postmortem names what you would change.',
      [['The game is complete', 30, 'Beginning, middle and end.'], ['Performance is measured', 25, 'Before and after.'], ['Saves are robust', 20, 'Versioned and safe.'], ['Postmortem is honest', 25, 'Mistakes named.']], ['Scope that is too large', 'Polishing before the loop works'], ['Port to the web'], 'Publish the build, video and postmortem.', 'Explain one cut that saved the project.', 'Godot and a second computer.')]),
    lvl('You can network a simple game, work in a team and release responsibly.', [
      m('networking-games', 'Networking basics for games', 'Online play must cope with delay, so games hide latency and decide who is in charge of the truth.', ['Explain latency and tick rate', 'Describe an authoritative server', 'Use prediction and correction'], { 'Latency': 'The time for a message to travel and return.', 'Authoritative server': 'A server whose state is the truth that clients follow.', 'Client prediction': 'The client guesses the result of its input before the server confirms.' },
        'A message to a server and back takes tens of milliseconds, so a player cannot wait for each answer before moving. The client predicts its own movement at once, and the server sends the true state that the client corrects toward. An authoritative server also stops cheating, because the client only sends inputs.', 'The sample shows a correction after prediction.',
        `
client_x = 0; server_x = 0; speed = 10
inputs = [1, 1, 1, 0, 1]
for i, a in enumerate(inputs):
    client_x += a * speed
    if i % 2 == 1: server_x = sum(inputs[: i - 0]) * speed  # server is a step behind
    err = client_x - server_x
    print("tick", i, "client", client_x, "server", server_x, "error", err)
`, ['Compute the round trip time for a one-way delay of 45 ms and say how many frames at 60 fps it is.', 'You get 90 ms and 5 frames.'],
        [['A one-way delay is 45 ms. What is the round trip in ms?', 90, 0, '45 * 2', 'There and back.'], ['Why is an authoritative server useful?', 'The client cannot decide the truth', 'It saves bandwidth only', 'It removes delay', 'Clients send inputs and the server decides.'], ['What does prediction hide?', 'Latency', 'Graphics', 'Sound', 'The player sees their own action at once.']],
        { tools: ['godot', 'python'], skills: ['Networking', 'Latency'], example: 'A shooter lets the client decide hits and cheaters win. Moving the decision to the server fixes it.', resources: { 'godot-docs': 'See the high-level multiplayer guide', 'game-patterns': 'Read about the game loop and updates' } }),
      m('production-scope', 'Production, scope and teamwork', 'Most games fail because the scope is too big, so a plan, cuts and clear roles matter as much as code.', ['Plan with milestones', 'Cut scope with a rule', 'Work in a team with version control'], { 'Vertical slice': 'A short part of the game finished to final quality.', 'Scope creep': 'The slow growth of a project beyond the plan.', 'Milestone': 'A checkpoint with a clear result.' },
        'Build a vertical slice early to prove that the game is fun and to measure how long finished content takes. Then plan the rest from real numbers, add a buffer and cut features when time is short, starting with the ones players will miss least. Use version control with small commits, and store large art files in a way that suits them.', 'The sample estimates the time of a plan from slice numbers.',
        `
slice_hours = 40; slice_minutes = 5
target_minutes = 30; buffer = 1.3
need = slice_hours * target_minutes / slice_minutes * buffer
print("estimated hours:", need, "-> weeks at 15 h/week:", round(need / 15, 1))
`, ['Write a cut list for a game of your own, ordered by how much players would miss each item.', 'The first cuts are polish and extras.'],
        [['A 5 minute slice took 40 hours. How many hours for 30 minutes without a buffer?', 240, 0, '40 * 30 / 5', 'Six times the slice.'], ['Why build a vertical slice early?', 'It measures real cost and fun', 'It is the final game', 'It needs no art', 'Real numbers beat guesses.'], ['What do you cut first?', 'What players would miss least', 'The core loop', 'The menu', 'Protect the core experience.']],
        { tools: ['git', 'godot'], skills: ['Production', 'Scope'], example: 'A jam team cuts the multiplayer mode on day two and ships a polished single-player game on time.', resources: { 'game-patterns': 'Read the sequencing patterns', 'laws-of-ux': 'See design heuristics' } }),
      m('ethics-monetization', 'Accessibility, ethics and monetization', 'A game should be playable by many people and honest about money.', ['List three accessibility options', 'Explain why some monetization is harmful', 'Disclose odds and costs'], { 'Remapping': 'Letting players choose their own buttons.', 'Loot box': 'A paid random reward.', 'Dark pattern': 'A design that tricks a player into an action.' },
        'Accessibility options such as remapping, subtitles, colour-blind modes and difficulty settings let more people play. Monetization should not trick players: a one-time price or honest cosmetic items are simple. Random paid rewards are regulated in some countries, so state the odds, and never design pressure that targets children or uses fake timers.', 'The sample computes the expected cost of a random reward.',
        `
p = 0.02
print("expected tries:", 1 / p, "| chance of no luck in 50 tries:", round((1 - p) ** 50 * 100, 1), "%")
`, ['Write an accessibility checklist of five items for a game of yours and test one.', 'Each item can be checked in the game.'],
        [['A reward drops with a chance of 2%. How many tries on average for one?', 50, 0, '1 / 0.02', 'One divided by the chance.'], ['What does remapping allow?', 'Players choose their own buttons', 'Faster loading', 'More levels', 'Different bodies need different layouts.'], ['What must be disclosed with random paid rewards?', 'The odds', 'The code', 'The colour', 'Players need to judge the cost.']],
        { tools: ['godot'], skills: ['Accessibility', 'Ethics'], example: 'A puzzle game adds colour-blind patterns in one afternoon and gains a loyal community.', resources: { 'laws-of-ux': 'Read about inclusive design patterns', 'godot-docs': 'See input remapping' } }),
    ], [proj('online-or-portfolio-game', 'A portfolio game with a networked or tool feature and a release page', 'Extend a game with one advanced system such as a simple online mode, a level editor or a dialogue tool, and publish a build with a page and a postmortem.', 'It shows depth in one area, which is what hiring teams look for.', ['Advanced systems', 'Release', 'Documentation'], ['godot', 'git'],
      ['Choose the system: Pick one system and write what done means.', 'Prototype it: Build the smallest working version.', 'Test it hard: Break it on purpose and fix the failures.', 'Document it: Write how it works for another developer.', 'Release: Publish a build with a page and a short video.', 'Write the postmortem: Include what failed and what you learned.'], ['The build', 'The documentation', 'The release page', 'The postmortem'], 'Another developer can read your document and understand the system, and the build runs on a second machine.',
      [['The system works and is tested', 30, 'Failures handled.'], ['Documentation is clear', 25, 'Another developer can follow.'], ['Release is professional', 20, 'Page and build.'], ['Postmortem is honest', 25, 'Failures included.']], ['No plan for failure cases', 'No written explanation'], ['Add analytics with consent'], 'Publish everything on a page.', 'Explain the hardest bug in the system.', 'Godot, a second computer and a hosting page.')]),
  ],
};
