import { m, proj, lvl, nr, bash } from '../_h.mjs';
const c = (code) => ({ lang: 'c', code });
export default {
  index: {
    introduction: ['A robot is a machine that senses, decides and acts in the physical world. The hard part is that sensors are noisy, motors are imperfect and the world changes, so every robot needs numbers, models and tests, not only code.', 'You start with what a robot is and the tools of the trade: Python, C++, Linux and Git. Then come coordinate frames, sensors and motors, wheeled robots and odometry, arm kinematics, control and behaviours. Next you learn probability and the Kalman filter, mapping and path planning with A star and RRT, then ROS 2, simulation, vision and sensor fusion, safety with people and field testing. Every project can be done in simulation, so a physical robot is optional.'],
    whoFor: 'Learners who want to build autonomous machines, students of engineering and computer science, and makers who want to move from kits to real methods.',
    prerequisites: 'School mathematics and some programming. Python and C++ are covered from the first level.',
    start: 'Begin with "What is a robot". If you already program, take the placement check and start at coordinate frames.',
    equipment: 'A computer with 16 to 32 GB of memory and a graphics card is recommended for simulators, although most samples run on any computer. A low-cost robot kit is optional. Moving robots can injure: test at low speed with an emergency stop within reach.',
    careers: [
      { title: 'Robotics engineer', stage: 'entry', does: 'Builds and tests robot software and integrates sensors and actuators. Reachable after the Advanced level.', skills: ['Python', 'C++', 'Kinematics', 'ROS 2'], tools: ['python', 'git'], interview: ['How do you transform a point between frames?', 'How would you debug a robot that drifts?'] },
      { title: 'Control systems engineer', stage: 'middle', does: 'Designs and tunes controllers and estimators for machines. Reachable after the Expert level.', skills: ['PID', 'State estimation', 'Modelling'], tools: ['python'], interview: ['How do you tune a controller with limited actuators?'] },
      { title: 'Perception engineer', stage: 'middle', does: 'Turns sensor data into maps, objects and positions. Reachable after the Expert level.', skills: ['Vision', 'Filtering', 'Sensor fusion'], tools: ['python'], interview: ['How do you combine a camera and a range sensor?'] },
    ],
    career: { overview: 'Robotics work appears in warehouses, factories, agriculture, inspection, medical devices and research. Employers value people who show a working system in simulation or on hardware, with measurements. A repository with a simulated robot that localises, plans and avoids obstacles, with tests and plots, is strong evidence. A professional engineering registration depends on your country. Content here is written by an author, and no qualified engineer has reviewed it yet.', entryRoutes: ['Publish a simulated mobile robot and arm project with tests and plots', 'Join a robotics team or a competition', 'Move from software or mechanical work and add the missing parts', 'Study engineering or computer science and use this path for projects'], portfolio: ['A mobile robot with odometry, a filter and a planner in simulation', 'An arm with kinematics, planning and a state machine', 'A report that compares sensor fusion options with measured errors'], certifications: [['pe-licence', 'National engineering registration. Named from general knowledge and not checked online; ask the engineering council of your country.']] },
    readiness: ['I can write and test Python and C++ for a robot', 'I can transform points between frames with matrices', 'I can compute odometry for a differential-drive robot', 'I can compute forward and inverse kinematics of a two-link arm', 'I can implement a Kalman filter', 'I can plan a path with A star', 'I can structure a ROS 2 node with topics', 'I can state the safety measures for a robot near people'],
    specializations: ['Mobile robots and navigation', 'Manipulation', 'Aerial robots', 'Robot learning'],
  },
  levels: [
    lvl('You know what a robot is and can work with code, Linux and Git.', [
      m('what-is-a-robot', 'What is a robot', 'A robot is a loop of sensing, planning and acting, and each part limits the others.', ['Describe the sense, plan, act loop', 'Name the main parts of a robot', 'Define the requirements of a task in numbers'], { 'Sensor': 'A part that measures the robot or its surroundings.', 'Actuator': 'A part that makes the robot move.', 'Autonomy': 'The ability to act without a person controlling each step.' },
        'A robot reads sensors, builds an estimate of its state and the world, chooses an action and sends commands to actuators, and it repeats this many times per second. The loop rate, the sensor noise and the delay all limit what is possible: a robot that moves at 1 metre per second and looks 10 times per second moves 10 centimetres between looks. Define requirements with numbers, such as speed, accuracy, run time and the heaviest load.', 'The sample derives limits from a loop rate and a speed.',
        `
speed_m_s, loop_hz, sensor_range_m, brake_decel = 1.0, 10, 3.0, 2.0
step = speed_m_s / loop_hz
stop_dist = speed_m_s ** 2 / (2 * brake_decel) + speed_m_s * 2 / loop_hz      # braking plus two loop delays
print("distance per loop:", step, "m | stopping distance:", round(stop_dist, 2), "m | safe if range >", round(stop_dist, 2), "->", sensor_range_m > stop_dist)
`, ['Compute the stopping distance of a robot at 2 m/s with a 20 Hz loop and 1.5 m/s squared braking.', 'You check it against a sensor range of 3 m.'],
        [['A robot at 1 m/s with a 10 Hz loop moves how many metres per loop?', 0.1, 0.001, '1 / 10', 'Speed over rate.'], ['Braking from 1 m/s at 2 m/s squared needs how many m?', 0.25, 0.001, '1 ** 2 / (2 * 2)', 'v squared over two a.'], ['What does the loop repeat?', 'Sense, plan and act', 'Buy and sell', 'Read and forget', 'These are the three steps of the loop.']],
        { tools: ['python'], skills: ['Robot loop', 'Requirements'], example: 'A robot that looks twice per second hits a chair, because it moved half a metre before it saw the obstacle.', resources: { 'autonomous-robots': 'Read the introduction to autonomous robots', 'ocw-robotics': 'See the first lectures' } }),
      m('python-cpp-robot-code', 'Python and C++ for robots', 'Python is fast to write and C++ is fast to run, and robots often use both.', ['Write small, tested functions in Python', 'Compare Python and C++ speed for a hot loop', 'Use units and types to avoid mistakes'], { 'Unit test': 'A small automatic test of one function.', 'Type': 'The kind of data that a variable holds.', 'Hot loop': 'Code that runs very many times per second.' },
        'Write small functions that take numbers with clear units and return numbers, and test each one with a few cases. A loop that runs 1,000 times per second in Python is fine, while image processing on every pixel is better in C++ or with a library. Mixing up degrees and radians, or metres and millimetres, causes many robot bugs, so name variables with their units and convert in one place.', 'The sample converts units safely and times a loop in C.',
        c(`
#include <stdio.h>
#include <math.h>
#include <time.h>
#define PI_C 3.14159265358979323846
static double deg2rad(double d) { return d * PI_C / 180.0; }
static double wrap_pi(double a) { while (a > PI_C) a -= 2 * PI_C; while (a < -PI_C) a += 2 * PI_C; return a; }
int main(void) {
    printf("90 deg = %.4f rad | wrap(3.5 rad) = %.4f | wrap(-7 rad) = %.4f\\n", deg2rad(90), wrap_pi(3.5), wrap_pi(-7));
    clock_t t = clock(); double s = 0; for (long i = 0; i < 100000000L; i++) s += sin(i * 1e-6);
    printf("1e8 sin calls took about %s (sum %.1f)\\n", ((double)(clock() - t) / CLOCKS_PER_SEC) < 5 ? "a few seconds or less" : "a long time", s);
    return 0;
}
`), ['Write a Python function that wraps an angle to the range minus pi to pi and test five cases including the borders.', 'Include both signs.'],
        [['90 degrees equal how many radians (4 decimals)?', 1.5708, 0.0001, '90 * 3.14159265 / 180', 'Degrees times pi over 180.'], ['What is the wrapped value of 3.5 rad into minus pi to pi (3 decimals)?', -2.783, 0.001, '3.5 - 2 * 3.14159265', 'Subtract a full turn.'], ['What helps to avoid unit mistakes?', 'Naming variables with units', 'Using short names', 'Mixing units freely', 'Names carry meaning.']],
        { tools: ['python', 'vscode'], skills: ['Python', 'C++ basics', 'Testing'], example: 'A robot arm spins the wrong way after an update because a function expected degrees and received radians.', resources: { cs50p: 'Learn Python from the start', 'python-robotics': 'See clear robot algorithm code' }, replaces: ['robotics-m1'] }),
      m('linux-git-workflow', 'Linux, Git and a robot workflow', 'Most robots run Linux, and Git keeps your work safe, shareable and reversible.', ['Use the command line to run and inspect programs', 'Commit, branch and merge with Git', 'Keep logs and configuration in a clean structure'], { 'Shell': 'A text interface to run commands.', 'Commit': 'A saved snapshot of your files in Git.', 'Log': 'A record of what a program did.' },
        'The command line lets you start programs, read logs and check processes on a robot that has no screen. Git records every change with a message, so you can compare versions and go back after a mistake. Commit small changes with clear messages, keep configuration in files and not inside code, and write logs with time stamps. When a robot misbehaves, the log and the commit history are the first places to look.', 'The sample is a short shell session in a temporary folder.',
        bash(`
cd "$(mktemp -d)" && git init -q . && git config user.email a@b.c && git config user.name demo
mkdir config && printf 'max_speed: 0.5\\nloop_hz: 20\\n' > config/robot.yaml
git add . && git commit -qm "Add robot configuration" 
sed -i 's/max_speed: 0.5/max_speed: 0.8/' config/robot.yaml
git commit -qam "Raise speed limit to 0.8"
git log --oneline | cat
git diff HEAD~1 --stat | tail -1
`), ['Create a repository with a script, a config file and three commits and explain what each commit changed.', 'Messages are clear.'],
        [['Three commits give how many entries in the log?', 3, 0, '3', 'One per commit.'], ['What does Git let you do after a mistake?', 'Go back to an earlier version', 'Delete the robot', 'Speed up the CPU', 'History is kept.'], ['Where should a robot configuration live?', 'In a file under version control', 'Inside the loop', 'In your head', 'It can be changed and tracked.']],
        { tools: ['git', 'vscode'], skills: ['Linux shell', 'Git'], example: 'A speed limit is changed during a test and nobody remembers the value, and the commit history shows the exact change.', resources: { 'pro-git': 'Read the first chapters', 'raspberrypi-docs': 'See Linux on a small computer' }, replaces: ['robotics-m2'] }),
    ]),
    lvl('You can describe positions with frames and work with sensors and wheels.', [
      m('frames-transforms', 'Coordinate frames and transformations', 'Every robot has several frames, and a point must be moved between them with matrices.', ['Describe rotation and translation in two and three dimensions', 'Chain transformations with matrices', 'Avoid the common order mistakes'], { 'Frame': 'A coordinate system attached to something.', 'Rotation matrix': 'A matrix that turns vectors without stretching them.', 'Homogeneous transform': 'A matrix that combines a rotation and a translation.' },
        'A camera on a robot sees a point in its own frame, and the robot needs it in the world frame. A homogeneous transform in two dimensions is a three-by-three matrix with a rotation and a translation, and chaining frames means multiplying the matrices in the right order. Swapping the order gives a different answer, and the inverse of a transform undoes it. Draw the frames on paper before you write code.', 'The sample moves a point from a sensor frame to the world frame.',
        `
import numpy as np
def T(x, y, th): c, s = np.cos(th), np.sin(th); return np.array([[c, -s, x], [s, c, y], [0, 0, 1]])
world_robot = T(2.0, 1.0, np.deg2rad(90))            # robot pose in the world
robot_sensor = T(0.3, 0.0, 0.0)                      # sensor mounted 0.3 m ahead
p_sensor = np.array([1.0, 0.0, 1.0])                 # obstacle 1 m in front of the sensor
p_world = world_robot @ robot_sensor @ p_sensor
print("obstacle in the world frame:", np.round(p_world[:2], 3))
print("wrong order gives:", np.round((robot_sensor @ world_robot @ p_sensor)[:2], 3))
print("round trip:", np.round((np.linalg.inv(world_robot) @ world_robot @ p_sensor)[:2], 3))
`, ['Place a robot at (3, 2) facing 45 degrees with a camera 0.2 m to the left and find a point seen 2 m ahead of the camera.', 'You draw the frames.'],
        [['Rotating the point (1, 0) by 90 degrees gives a y of how much?', 1, 0.001, '__import__("math").sin(__import__("math").pi / 2)', 'Sine of ninety degrees.'], ['Do T1 times T2 and T2 times T1 usually agree?', 'No', 'Yes always', 'Only in 3D', 'Matrix products depend on order.'], ['What does the inverse of a transform do?', 'Undoes it', 'Doubles it', 'Hides it', 'It maps back to the other frame.']],
        { tools: ['python'], skills: ['Frames', 'Transforms'], example: 'A robot grabs an object 30 centimetres off, because the camera offset was applied before the rotation instead of after.', resources: { 'modern-robotics': 'Study configuration spaces and transforms', 'ocw-robotics': 'See the lectures on frames' } }),
      m('sensors-actuators', 'Sensors and motors on a robot', 'Real sensors have noise, delay and limits, and a robot must be designed around them.', ['Describe encoders, IMUs, range sensors and cameras', 'Model sensor noise', 'Choose a motor and check its limits'], { 'Noise': 'Random variation in a measurement.', 'IMU': 'Inertial measurement unit with accelerometers and gyroscopes.', 'Bias': 'A constant error that does not average away.' },
        'Encoders count wheel turns, IMUs measure acceleration and rotation, range sensors give distances and cameras give images. Each has noise, which you describe with a standard deviation, and some have a bias, which averaging does not remove. A gyroscope with a bias of 0.5 degrees per second drifts 30 degrees in a minute if integrated alone. Motors have limits on speed and torque, so a command can be larger than the robot can follow.', 'The sample shows noise averaging and drift from bias.',
        `
import numpy as np
rng = np.random.default_rng(1)
true = 2.0; meas = true + rng.normal(0, 0.05, 400)
print("single reading error:", round(float(abs(meas[0] - true)), 3), "| mean of 100:", round(float(abs(meas[:100].mean() - true)), 4), "| expected std of the mean:", round(0.05 / 10, 4))
dt, bias, noise = 0.01, np.deg2rad(0.5), np.deg2rad(0.2)
th = np.cumsum((bias + rng.normal(0, noise, 6000)) * dt)
print("heading error after 60 s from a gyro with bias:", round(float(np.degrees(th[-1])), 1), "deg")
`, ['Measure the noise of a simulated range sensor and compute how many readings you need to halve the error.', 'You use the square root rule.'],
        [['Averaging 100 readings reduces random noise by what factor?', 10, 0, '100 ** 0.5', 'Square root of the number.'], ['A gyro bias of 0.5 deg/s over 60 s gives how many degrees?', 30, 0, '0.5 * 60', 'Rate times time.'], ['Does averaging remove a constant bias?', 'No', 'Yes', 'Only in the dark', 'A bias is the same in each reading.']],
        { tools: ['python', 'arduino-ide'], skills: ['Sensor modelling', 'Noise'], example: 'A robot that integrates only a gyroscope believes it faces north after a minute while it faces east, because of bias drift.', resources: { 'arduino-docs': 'See how to read sensors', 'ocw-signals': 'Review noise and filters', 'autonomous-robots': 'See sensors for robots' }, replaces: ['robotics-m3'] }),
      m('wheeled-odometry', 'Wheeled robots and odometry', 'A differential-drive robot estimates where it is from its wheel turns, and the errors grow with distance.', ['Compute pose from wheel encoders', 'Explain how errors grow', 'Compute the wheel speeds for a wanted motion'], { 'Odometry': 'Estimating position from wheel motion.', 'Differential drive': 'A robot with two driven wheels that steer by speed differences.', 'Dead reckoning': 'Finding position from the last known position and motion.' },
        'For wheel distances dl and dr and a wheel separation b, the robot moves forward by their average and turns by their difference over b. Integrating this gives a pose that is exact in theory and drifts in practice because of wheel slip, uneven wheel sizes and encoder resolution. A small error in wheel diameter turns a square path into a spiral. Wheel speeds for a wanted forward speed and turn rate follow from the same equations in reverse.', 'The sample drives a square with an error in one wheel and shows the end point error.',
        `
import numpy as np
def drive(wheel_err=1.0, b=0.30, r=0.05, ticks_per_rev=1000, side=2.0):
    x = y = th = 0.0; true_x = true_y = 0.0
    def step(dl_true, dr_true, x, y, th):
        dl, dr = dl_true, dr_true * wheel_err
        d = (dl + dr) / 2; dth = (dr - dl) / b
        return x + d * np.cos(th + dth / 2), y + d * np.sin(th + dth / 2), th + dth
    for _ in range(4):
        for _ in range(200): x, y, th = step(side / 200, side / 200, x, y, th)
        turn = np.pi / 2
        for _ in range(100): x, y, th = step(-(turn * b / 2) / 100, (turn * b / 2) / 100, x, y, th)
    return x, y
for e in (1.0, 1.01, 1.03): x, y = drive(e); print("right wheel scale", e, "-> end point error:", round(float(np.hypot(x, y)), 3), "m after an 8 m square")
`, ['Compute the wheel speeds for a robot to move at 0.5 m/s while turning at 0.4 rad/s with a wheel base of 0.3 m.', 'You give both speeds.'],
        [['Wheel distances of 0.50 and 0.52 give a forward move of how many m?', 0.51, 0.001, '(0.50 + 0.52) / 2', 'The average.'], ['The turn for 0.02 m difference and a base of 0.30 m is how many rad (3 decimals)?', 0.067, 0.001, '0.02 / 0.30', 'Difference over base.'], ['Why does odometry drift?', 'Small errors add up over distance', 'Wheels are too round', 'Motors are too fast', 'Errors accumulate without correction.']],
        { tools: ['python'], skills: ['Odometry', 'Differential drive'], example: 'A robot is told to return to its start and ends two metres away, because a 3 percent wheel scale error added up.', resources: { 'autonomous-robots': 'Study odometry and drive models', 'python-robotics': 'See odometry and localisation code' } }),
    ]),
    lvl('You can compute arm motions, control joints and structure behaviours.', [
      m('kinematics-arm', 'Forward and inverse kinematics of an arm', 'Kinematics connects joint angles to the tool position, and it is needed by every arm.', ['Compute forward kinematics of a two-link arm', 'Solve inverse kinematics with two solutions', 'Check reachability'], { 'Joint': 'A connection that allows rotation or sliding between links.', 'End effector': 'The tool or hand at the end of an arm.', 'Reachable workspace': 'The set of points that the end effector can reach.' },
        'For link lengths L1 and L2, the end position is the sum of two vectors, and inverse kinematics uses the law of cosines for the elbow angle. There are two solutions, elbow up and elbow down. A target at a distance larger than L1 plus L2 or smaller than the difference cannot be reached. Near these limits a small tool move needs a large joint move, which is a singularity.', 'The sample solves both directions and tests the reach.',
        `
import math
L1, L2 = 0.30, 0.25
fk = lambda a, b: (L1 * math.cos(a) + L2 * math.cos(a + b), L1 * math.sin(a) + L2 * math.sin(a + b))
def ik(x, y, up=True):
    d = (x * x + y * y - L1 ** 2 - L2 ** 2) / (2 * L1 * L2)
    if abs(d) > 1: return None
    b = (1 if up else -1) * math.acos(d); a = math.atan2(y, x) - math.atan2(L2 * math.sin(b), L1 + L2 * math.cos(b)); return a, b
for p in ((0.35, 0.2), (0.5, 0.2), (0.6, 0.0)):
    s = ik(*p); print(p, "->", None if s is None else [round(math.degrees(v), 1) for v in s], "| check:", None if s is None else [round(v, 3) for v in fk(*s)])
`, ['Plan a straight line of 10 points for the tool and compute the joint angles for each, marking any that are not reachable.', 'You check for sudden jumps.'],
        [['Maximum reach of links 0.30 and 0.25 is how many m?', 0.55, 0.001, '0.30 + 0.25', 'Sum.'], ['How many elbow solutions does a reachable point usually have?', 2, 0, '2', 'Up and down.'], ['What happens near the edge of the workspace?', 'Small tool moves need large joint moves', 'Nothing', 'The arm stops using power', 'It is a singularity.']],
        { tools: ['python'], skills: ['Kinematics', 'Reachability'], example: 'A pick-and-place arm fails at the far edge of the table, because the target is 3 centimetres beyond its maximum reach.', resources: { 'modern-robotics': 'Use the library and book for kinematics', 'ocw-robotics': 'Watch the lectures on arms', 'ocw-dynamics': 'Review motion and rotation' }, replaces: ['robotics-m4'] }),
      m('joint-control', 'Control of robot joints and wheels', 'Feedback control makes joints and wheels follow commands, and limits and delay shape the design.', ['Implement a PID loop', 'Add limits and anti-windup', 'Measure the response of a step'], { 'PID': 'Proportional, integral and derivative control.', 'Saturation': 'The command is limited by what the actuator can do.', 'Overshoot': 'Going past the target before settling.' },
        'A PID controller computes a command from the error, its sum and its rate of change. The motor has a limit, so when the command saturates the integral term must be stopped from growing, which is anti-windup. Judge a tuning by the step response: overshoot, settling time and steady error. A robot has a hierarchy of loops, with fast current and velocity loops under slower position and path loops.', 'The sample simulates a velocity loop with a limit and prints the metrics.',
        `
import numpy as np
def sim(kp, ki, umax=2.0, T=4.0, dt=0.002):
    y, integ, ys = 0.0, 0.0, []
    for _ in range(int(T / dt)):
        e = 1.0 - y; u_raw = kp * e + ki * integ; u = max(-umax, min(umax, u_raw))
        if u == u_raw: integ += e * dt
        y += dt * (2.0 * u - y) / 0.4; ys.append(y)
    ys = np.array(ys); out = np.where(abs(ys - 1) > 0.02)[0]
    return round(float((ys.max() - 1) * 100), 1), round(float((out[-1] + 1) * dt), 2)
for gains in ((2, 0), (2, 3), (6, 3)): print("kp, ki =", gains, "-> overshoot %, settling s:", sim(*gains))
`, ['Tune a velocity controller for a motor model so that overshoot is under 5 percent and settling under 1 second.', 'You list your trials.'],
        [['A response that peaks at 1.08 for a target of 1 has what overshoot in percent?', 8, 0.01, '(1.08 - 1) * 100', 'Excess in percent.'], ['What does anti-windup stop?', 'The integral growing while saturated', 'The battery', 'The sensor', 'It keeps the state bounded.'], ['Which loop is usually faster?', 'The inner velocity loop', 'The path loop', 'The mission plan', 'Inner loops run faster than outer loops.']],
        { tools: ['python'], skills: ['PID', 'Control loops'], example: 'A wheel speed controller works at low speed and oscillates at high speed, because the motor saturates and the integral winds up.', resources: { 'stable-baselines': 'Train a control policy in simulation.', 'python-control': 'Analyse loops with a library', 'ocw-feedback-control': 'See feedback theory' } }),
      m('behaviour-state-machines', 'State machines and behaviour trees', 'A robot that does several tasks needs a clear structure for switching between them.', ['Design a state machine for a task', 'Describe a behaviour tree', 'Handle failures and timeouts'], { 'State machine': 'A design with states and transitions caused by events.', 'Behaviour tree': 'A tree of conditions and actions that is checked each cycle.', 'Timeout': 'A limit on how long an action may take.' },
        'A state machine has a few states, such as search, approach, grasp and return, and transitions that depend on events like object found or timeout. A behaviour tree checks priorities in each cycle: first safety, then the task, then idle, and it is easy to extend. Every action needs a failure outcome and a timeout, because real robots miss objects and get stuck. Always include a safe stop that wins over everything else.', 'The sample runs a small behaviour selector with priorities and a timeout.',
        `
def tick(state):
    # priority order: safety, task, idle
    if state["bumper"]: return "stop"
    if state["battery"] < 20: return "dock"
    if state["target"] is not None and state["attempts"] < 3: return "go_to_target"
    return "idle"
cases = [{"bumper": False, "battery": 80, "target": (1, 2), "attempts": 0}, {"bumper": True, "battery": 80, "target": (1, 2), "attempts": 0}, {"bumper": False, "battery": 10, "target": (1, 2), "attempts": 0}, {"bumper": False, "battery": 80, "target": (1, 2), "attempts": 3}]
print([tick(s) for s in cases])
`, ['Draw a behaviour tree for a delivery robot with safety, low battery, delivery and idle and list the failure case of each.', 'Every action has a timeout.'],
        [['Four behaviours in priority order: which is checked first?', 'Safety', 'Idle', 'Delivery', 'Safety wins over the task.'], ['What should every action have?', 'A failure outcome and a timeout', 'A colour', 'A long name', 'Real robots fail.'], ['What does a behaviour tree check each cycle?', 'Conditions in priority order', 'The weather', 'The price', 'It picks the first valid behaviour.']],
        { tools: ['python'], skills: ['Behaviours', 'Failure handling'], example: 'A robot spins forever trying to grasp a missing object, because the grasp action had no limit on attempts.', resources: { 'autonomous-robots': 'See architectures for robots', 'ros2-docs': 'See how nodes cooperate' } }),
    ], [proj('mobile-robot-sim', 'A simulated mobile robot with odometry, control and behaviours', 'Build a Python simulation of a differential-drive robot with noisy wheel encoders, a velocity controller with limits, odometry, a behaviour selector with safety and a test that drives a route and reports the drift.', 'It joins frames, sensors, control and behaviours in a first system.', ['Simulation', 'Control', 'Testing'], ['python', 'git'],
      ['Write the requirements: Speed, accuracy and the safe stop behaviour.', 'Build the robot model: Wheels, noise and limits with units named in the code.', 'Write the controller: Velocity loops with anti-windup and tests for each.', 'Compute the odometry: Pose estimate and a plot or table of the error.', 'Add the behaviour layer: Safety, task and idle with timeouts.', 'Run the route tests: Report drift and the safe stop reaction time.'], ['The code', 'The test results', 'The report'], 'The robot completes the route, stops safely on a bumper event and the drift is reported with numbers.',
      [['Model and units are right', 25, 'Tests pass.'], ['Controller handles limits', 25, 'No windup.'], ['Behaviours are safe', 25, 'Priority tested.'], ['Report is honest', 25, 'Drift measured.']], ['Mixing units', 'No timeouts'], ['Add a second sensor'], 'Publish the repository.', 'Explain why odometry drifts.', 'Python and Git.')]),
    lvl('You can estimate where a robot is and plan where it should go.', [
      m('probability-kalman', 'Probability and the Kalman filter', 'Sensors disagree, so robots must combine them with probability, and the Kalman filter is the standard tool.', ['Describe uncertainty with a Gaussian', 'Implement a Kalman filter', 'Choose noise values'], { 'Gaussian': 'A bell-shaped distribution described by a mean and a variance.', 'Kalman gain': 'The weight given to a new measurement.', 'Covariance': 'A measure of the uncertainty of an estimate.' },
        'A Kalman filter keeps an estimate and its uncertainty. It predicts the next state with a model, which increases the uncertainty, and then corrects with a measurement, which decreases it. The gain is the prediction uncertainty over the sum of the prediction and measurement uncertainties, so a noisy sensor gets a small weight. Choose the noise values from sensor tests, and check that the real errors match the filter claim.', 'The sample estimates the position of a moving robot from noisy measurements.',
        `
import numpy as np
rng = np.random.default_rng(4)
n, dt, v = 300, 0.1, 0.8
truth = np.arange(n) * dt * v; z = truth + rng.normal(0, 0.5, n)
x = np.array([0.0, 0.0]); P = np.eye(2); F = np.array([[1, dt], [0, 1]]); Hm = np.array([[1, 0]]); Q = np.diag([1e-4, 1e-3]); R = np.array([[0.25]]); est = []
for zk in z:
    x = F @ x; P = F @ P @ F.T + Q
    K = P @ Hm.T @ np.linalg.inv(Hm @ P @ Hm.T + R); x = x + (K @ (zk - Hm @ x)).ravel(); P = (np.eye(2) - K @ Hm) @ P; est.append(x[0])
est = np.array(est)
print("rms error raw:", round(float(np.sqrt(np.mean((z - truth) ** 2))), 3), "| Kalman:", round(float(np.sqrt(np.mean((est - truth) ** 2))), 3), "| estimated speed:", round(float(x[1]), 2))
`, ['Increase the measurement noise to 1.0 and tell before running whether the filter will follow the measurements more or less.', 'You check the result.'],
        [['With prediction variance 0.1 and measurement variance 0.4, what is the gain?', 0.2, 0.001, '0.1 / (0.1 + 0.4)', 'Ratio of variances.'], ['Does a noisy sensor get a large or small weight?', 'Small', 'Large', 'Zero always', 'The gain falls with measurement noise.'], ['What does the predict step do to uncertainty?', 'Increases it', 'Removes it', 'Doubles the speed', 'The model is not perfect.']],
        { tools: ['python'], skills: ['Kalman filter', 'Uncertainty'], example: 'A robot position jumps by metres with a GPS-like sensor alone, and a filter combined with odometry gives a smooth track.', resources: { 'kalman-book': 'Read the practical text with code', 'python-robotics': 'See localisation code' } }),
      m('mapping-occupancy', 'Mapping with occupancy grids', 'A robot builds a map from range readings, and each cell holds the probability that it is occupied.', ['Convert range readings to a grid', 'Update cells with log odds', 'Handle free and occupied space'], { 'Occupancy grid': 'A map of cells that are free, occupied or unknown.', 'Log odds': 'The logarithm of the odds, a form that makes updates additive.', 'Ray casting': 'Tracing the path of a measurement through the grid.' },
        'A range reading says that the cells along the ray are free and the cell at its end is occupied. Each cell keeps log odds, and each observation adds a positive number for occupied and a negative number for free. Repeated observations push a cell toward certain, and one wrong reading does not ruin it. The size of a cell sets the resolution: a map of 50 by 50 metres at 5 centimetres has one million cells.', 'The sample updates a grid from simulated range scans.',
        `
import numpy as np
size, res = 40, 0.25
L = np.zeros((size, size)); l_occ, l_free = 0.85, -0.4
walls = {(x, 30) for x in range(5, 35)} | {(34, y) for y in range(5, 30)}
def ray(x0, y0, ang, rng_m=9):
    n = int(rng_m / res)
    for k in range(1, n):
        x = int(x0 + k * np.cos(ang)); y = int(y0 + k * np.sin(ang))
        if not (0 <= x < size and 0 <= y < size): return
        if (x, y) in walls: L[y, x] += l_occ; return
        L[y, x] += l_free
for sweep in range(3):
    for ang in np.linspace(0, np.pi, 91): ray(20, 10, ang)
prob = 1 / (1 + np.exp(-L))
print("cells:", size * size, "| occupied (p>0.7):", int((prob > 0.7).sum()), "| free (p<0.3):", int((prob < 0.3).sum()), "| unknown:", int(((prob >= 0.3) & (prob <= 0.7)).sum()))
print("cells for 50 m x 50 m at 5 cm:", int((50 / 0.05) ** 2))
`, ['Change the cell size to 0.1 m and compute the memory of a 100 m by 100 m map with one byte per cell.', 'You give the number in megabytes.'],
        [['A 50 m by 50 m map at 5 cm has how many cells?', 1000000, 0, '(50 / 0.05) ** 2', 'Cells per side squared.'], ['What does a free ray cell get?', 'A negative log-odds update', 'A positive update', 'No update ever', 'Free space lowers occupancy.'], ['Why use log odds?', 'Updates become additions', 'It is shorter to say', 'It is louder', 'Probabilities multiply and logs add.']],
        { tools: ['python'], skills: ['Occupancy grids', 'Mapping'], example: 'A map shows a ghost wall because a moving person was seen once, and repeated free readings clean it up.', resources: { 'autonomous-robots': 'Study mapping', 'python-robotics': 'See grid mapping examples', nav2: 'See costmaps in a navigation stack' } }),
      m('path-planning', 'Path planning with A star and RRT', 'A planner finds a route that avoids obstacles, and the choice of algorithm depends on the space.', ['Implement A star on a grid', 'Explain RRT for continuous spaces', 'Compare planners by cost and time'], { 'Heuristic': 'An estimate of the remaining cost to the goal.', 'Optimal': 'Having the lowest possible cost.', 'RRT': 'Rapidly exploring random tree, a sampling planner.' },
        'A star keeps a list of cells to explore, ordered by the cost so far plus a heuristic that never overestimates the remaining distance, and it finds a shortest path on a grid. Sampling planners such as RRT grow a tree toward random points and work in spaces with many dimensions, like arms, but give paths that are not optimal. Check paths against the robot size by inflating obstacles, and replan when the map changes.', 'The sample runs A star around a wall and compares it with a straight line.',
        `
import heapq, math
grid = ["..........", "..........", "....####..", "....#.....", "....#.....", "..........", ".........."]
H, W = len(grid), len(grid[0]); start, goal = (0, 0), (6, 9)
def astar():
    pq = [(0, 0, start, None)]; best = {}; parent = {}
    while pq:
        f, g, cur, par = heapq.heappop(pq)
        if cur in parent: continue
        parent[cur] = par
        if cur == goal: break
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            n = (cur[0] + dy, cur[1] + dx)
            if 0 <= n[0] < H and 0 <= n[1] < W and grid[n[0]][n[1]] != "#":
                ng = g + math.hypot(dy, dx); h = math.hypot(goal[0] - n[0], goal[1] - n[1])
                if ng < best.get(n, 1e9): best[n] = ng; heapq.heappush(pq, (ng + h, ng, n, cur))
    p, c = [], goal
    while c: p.append(c); c = parent[c]
    return p[::-1], best[goal]
path, cost = astar(); print("path length:", len(path), "cells | cost:", round(cost, 2), "| straight line:", round(math.hypot(6, 9), 2))
`, ['Add inflation of two cells to the obstacles and compare the new path with the old one.', 'You report both costs.'],
        [['A path of 9 straight moves and 4 diagonal moves costs how much (2 decimals)?', 14.66, 0.01, '9 + 4 * 1.41421356', 'Add the costs.'], ['What must an A star heuristic never do?', 'Overestimate the remaining cost', 'Use a grid', 'Be fast', 'Otherwise optimality is lost.'], ['Which planner suits an arm with many joints?', 'A sampling planner like RRT', 'A grid with a cell per angle only', 'No planner', 'Sampling scales better with dimension.']],
        { tools: ['python'], skills: ['A star', 'Sampling planners'], example: 'A robot scrapes a doorframe because the planner used a point robot, and inflating the obstacles by the robot radius fixes it.', resources: { 'python-robotics': 'Read the planning examples', 'fast-downward': 'See task planning ideas', nav2: 'See a navigation stack' } }),
    ], [proj('navigation-stack-sim', 'A localisation, mapping and planning pipeline in simulation', 'Combine a Kalman filter for the robot pose, an occupancy grid built from simulated range scans and an A star planner with obstacle inflation, drive the robot to three goals and report position error, map quality and path cost.', 'It is the core of every navigation system.', ['Estimation', 'Mapping', 'Planning'], ['python'],
      ['Define the world: A map with walls and the robot size.', 'Simulate the sensors: Noisy odometry and range scans with known noise.', 'Estimate the pose: A Kalman filter or similar with tuned noise values.', 'Build the map: Occupancy grid updates from the scans.', 'Plan and drive: A star on the inflated map and a path follower.', 'Evaluate the system: Pose error, map accuracy and success rate over several runs.'], ['The code', 'The plots', 'The evaluation table'], 'The robot reaches the goals in most runs and the errors are reported with their noise settings.',
      [['Filter works', 25, 'Error below raw.'], ['Map is accurate', 25, 'Compared with truth.'], ['Planner avoids obstacles', 25, 'Inflation used.'], ['Evaluation is honest', 25, 'Several runs.']], ['One run only', 'Planning without robot size'], ['Add a moving obstacle'], 'Publish the repository.', 'Explain how the planner uses the robot size.', 'Python.')]),
    lvl('You can use ROS 2, simulation and vision to build a robot system.', [
      m('ros2-concepts', 'ROS 2 concepts and code', 'ROS 2 is a set of tools for connecting robot software parts, and its core ideas are few.', ['Explain nodes, topics, services and actions', 'Read a simple publisher and subscriber', 'Use launch files and parameters'], { 'Node': 'A program that does one job in a robot system.', 'Topic': 'A named channel for messages.', 'Message': 'A typed data structure that nodes send.' },
        'In ROS 2, each part such as a camera driver, a planner or a controller is a node, and nodes send typed messages over named topics without knowing each other. Services give a request and a reply, and actions handle long tasks with feedback. Parameters and launch files start and configure many nodes together. The code below is shown and not run here, because it needs a ROS 2 installation.', 'The sample is a publisher and a subscriber node in Python.',
        nr('python', `
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32

class Speed(Node):
    def __init__(self):
        super().__init__("speed_pub")
        self.pub = self.create_publisher(Float32, "wheel_speed", 10)
        self.timer = self.create_timer(0.1, self.tick)       # 10 Hz
    def tick(self):
        msg = Float32(); msg.data = 0.5; self.pub.publish(msg)

class Logger(Node):
    def __init__(self):
        super().__init__("logger")
        self.create_subscription(Float32, "wheel_speed", lambda m: self.get_logger().info(f"speed {m.data}"), 10)

def main():
    rclpy.init(); rclpy.spin(Speed()); rclpy.shutdown()
`), ['Draw the node and topic graph of a robot with a camera, a planner and a motor controller and name each message type.', 'You mark the rates.'],
        [['A timer of 0.1 s publishes how many messages per second?', 10, 0, '1 / 0.1', 'One over the period.'], ['Which ROS concept handles a long task with feedback?', 'An action', 'A topic', 'A parameter', 'Actions report progress.'], ['What does a topic do?', 'Carries messages by name', 'Stores files', 'Cools the CPU', 'It connects publishers and subscribers.']],
        { tools: ['python', 'docker-desktop'], skills: ['ROS 2', 'Message passing'], example: 'A team replaces a planner node with a new one without changing the controller, because both use the same message types.', resources: { 'ros2-docs': 'Follow the beginner tutorials', 'nav2': 'See a full navigation system', moveit: 'See motion planning for arms' }, replaces: ['robotics-m5'] }),
      m('simulation-webots-gazebo', 'Simulation with Webots and Gazebo', 'Simulators let you test a robot long before it exists, and their limits must be understood.', ['Choose a simulator for a task', 'Run tests with repeatable scenarios', 'Know the reality gap'], { 'Simulator': 'Software that models a robot and its world.', 'Reality gap': 'The difference between simulation and the real world.', 'Scenario': 'A fixed setup used for a repeatable test.' },
        'Webots and Gazebo model robots, sensors and physics, and they run your real control code with simulated sensors. Use fixed scenarios and random seeds, so that a test can be repeated and failures can be investigated. The reality gap is the difference between the model and the real robot, such as friction, sensor noise and delay, and you reduce it by adding noise and delay to the simulation. A simulation that passes does not prove that the robot works.', 'The sample runs scenarios with randomised friction and counts failures.',
        `
import numpy as np
def run(seed, friction):
    rng = np.random.default_rng(seed); v = 0.0; pos = 0.0
    for _ in range(300):
        u = min(1.0, 2.0 * (5.0 - pos)); v += (u - friction * v) * 0.05 + rng.normal(0, 0.01); pos += v * 0.05
    return abs(pos - 5.0) < 0.3
for fr in (0.5, 1.0, 2.0):
    ok = sum(run(s, fr) for s in range(200)); print(f"friction {fr}: {ok}/200 runs reach the goal")
`, ['Run the same control code with three noise levels in a simulator or in Python and report the success rate for each.', 'You say what the gap could hide.'],
        [['180 successes in 200 runs is what percent?', 90, 0, '180 / 200 * 100', 'Share of runs.'], ['What is the reality gap?', 'Differences between simulation and reality', 'A gap in the code', 'A broken motor', 'Models are not exact.'], ['Why fix random seeds in a test?', 'To repeat a failure', 'To save disk', 'To speed up', 'Repeatability helps debugging.']],
        { tools: ['python', 'docker-desktop'], skills: ['Simulation', 'Scenario testing'], example: 'A grasping routine works in simulation every time and fails on the real robot, because the simulated friction was too high.', resources: { webots: 'Follow the first tutorials', gazebo: 'See the robot simulator documentation', 'ros2-docs': 'See how simulators connect to ROS' } }),
      m('robot-vision', 'Vision for robots', 'Cameras give rich information, and a few classic methods already solve many robot tasks.', ['Find objects by colour and shape', 'Convert image positions to world positions', 'Estimate the distance with a pinhole camera model'], { 'Pixel': 'One point of an image.', 'Focal length': 'A camera property in pixels that links angle and image position.', 'Calibration': 'Measuring the parameters of a camera.' },
        'A pinhole camera maps a point at distance Z with lateral offset X to a pixel offset of focal length times X over Z. If you know the real size of an object, its apparent size gives the distance: a 10 centimetre object that appears 50 pixels wide with a focal length of 600 pixels is at 1.2 metres. Colour thresholds and contours find simple objects, and calibration removes lens distortion. For harder tasks, learned detectors are used.', 'The sample finds a coloured blob in a synthetic image and estimates its distance.',
        `
import numpy as np
img = np.zeros((240, 320, 3), np.uint8); img[100:140, 200:250] = (30, 30, 220)                   # a red box, width 50 px
mask = (img[:, :, 2] > 150) & (img[:, :, 0] < 80)
ys, xs = np.nonzero(mask); cx, w_px = xs.mean(), xs.max() - xs.min() + 1
f_px, real_w = 600.0, 0.10
Z = f_px * real_w / w_px; X = (cx - 160) * Z / f_px
print("blob centre x:", cx, "| width:", w_px, "px | distance:", round(Z, 2), "m | lateral offset:", round(X, 2), "m")
`, ['Compute the distance and the bearing of an object that is 80 px wide with a real width of 0.2 m and a focal length of 700 px.', 'You show the formula.'],
        [['A 10 cm object at 50 px with focal length 600 px is how far in m?', 1.2, 0.001, '600 * 0.10 / 50', 'Focal times real size over pixel size.'], ['If the object appears twice as large, the distance does what?', 'Halves', 'Doubles', 'Stays', 'Distance is inversely proportional.'], ['What does camera calibration measure?', 'Lens and sensor parameters', 'Battery life', 'Colour of the robot', 'It removes distortion and gives the focal length.']],
        { tools: ['python'], skills: ['Robot vision', 'Camera geometry'], example: 'A robot misjudges the distance to a box by 20 percent because the focal length was taken from a wrong datasheet.', resources: { 'opencv-tutorials': 'Learn the basic image operations', 'ocw-robotics': 'See perception for robots' } }),
    ]),
    lvl('You can integrate sensors, keep people safe and test a complete robot.', [
      m('sensor-fusion-avoidance', 'Sensor fusion and obstacle avoidance', 'Several sensors together beat one, and a robot must react to obstacles without freezing or colliding.', ['Fuse two sensors by their uncertainties', 'Compute a safe speed from the sensor range', 'Implement a simple reactive avoidance'], { 'Fusion': 'Combining measurements from several sensors.', 'Reactive': 'Responding directly to current sensor data.', 'Safety margin': 'Extra distance kept beyond the minimum needed.' },
        'Two measurements of the same quantity are combined by weighting each with the inverse of its variance, and the result has a smaller variance than either. For avoidance, the speed must be low enough for the robot to stop within the free distance, including delays. A reactive rule slows the robot as the nearest obstacle approaches and steers away from it, which works in simple spaces and can get stuck in dead ends.', 'The sample fuses two ranges and computes a safe speed.',
        `
import math
z1, s1 = 2.10, 0.10          # lidar: value, std
z2, s2 = 2.30, 0.30          # sonar
w1, w2 = 1 / s1 ** 2, 1 / s2 ** 2
fused = (w1 * z1 + w2 * z2) / (w1 + w2); sf = math.sqrt(1 / (w1 + w2))
print("fused:", round(fused, 3), "m | std:", round(sf, 3), "(better than", s1, ")")
decel, delay = 1.5, 0.15
for free in (0.5, 1.0, 2.0): v = (-decel * delay + math.sqrt((decel * delay) ** 2 + 2 * decel * free * 0.7))     # keep 30 percent margin
print("safe speed at 1 m free distance:", round(-decel * delay + math.sqrt((decel * delay) ** 2 + 2 * decel * 0.7), 2), "m/s")
`, ['Fuse a camera and a lidar distance with your own noise values and compute the safe speed for 2 m of free space.', 'You state the margin.'],
        [['Variances 0.01 and 0.09 weight the first sensor by what fraction (2 decimals)?', 0.9, 0.01, '(1 / 0.01) / (1 / 0.01 + 1 / 0.09)', 'Inverse variance share.'], ['Is the fused variance smaller than both?', 'Yes', 'No', 'Only sometimes', 'More information reduces uncertainty.'], ['What can trap a reactive robot?', 'A dead end', 'A wide corridor', 'A clear room', 'It has no memory of the map.']],
        { tools: ['python'], skills: ['Sensor fusion', 'Avoidance'], example: 'A robot trusts a sonar that reflects off glass and drives into it, and fusion with a lidar prevents it.', resources: { 'kalman-book': 'See sensor fusion in the filter text', nav2: 'See obstacle layers in costmaps' } }),
      m('robot-safety-testing', 'Safety with people and field testing', 'A robot near people must be safe by design, and field tests need a plan with limits and records.', ['List hazards of a robot and the measures', 'Plan a staged field test', 'Record and learn from failures'], { 'Hazard': 'A source of possible harm.', 'Emergency stop': 'A control that removes power to the actuators at once.', 'Test plan': 'A written plan with steps, limits and pass criteria.' },
        'List the hazards: crushing, collision, fast moving parts, batteries and software faults, and reduce risk by design first, by limits on speed and force next, and by signs and training last. An emergency stop must work independently of the software. Test in stages: simulation, a test area with nobody inside, low speed with an operator and the stop in hand, and only then real conditions. Keep records of every test and every failure. Rules and standards differ by country, so a qualified person must approve real robots.', 'The sample scores hazards and prints the order of work.',
        `
hz = [("collision with a person", 5, 3), ("pinch at the gripper", 4, 3), ("battery heating", 4, 1), ("runaway after software fault", 5, 2)]
for n, s, l in sorted(hz, key=lambda h: -h[1] * h[2]): print(f"{n:30} risk {s * l:2}", "-> limit speed and force, add a hardware stop" if s * l >= 10 else "-> guard and procedure")
stages = ["simulation with faults", "empty test area, low speed", "operator with a stop in hand", "supervised with people present at a distance"]
print("test stages:", " > ".join(stages))
`, ['Write a staged test plan for a delivery robot with the pass criteria and the stop conditions of each stage.', 'The criteria are numbers.'],
        [['Severity 5 and likelihood 3 give what risk score?', 15, 0, '5 * 3', 'Multiply.'], ['What should an emergency stop not depend on?', 'The normal software alone', 'A red button', 'Power', 'Software may fail.'], ['What comes first in the order of measures?', 'Removing the hazard by design', 'A warning sign', 'Training', 'Design out the hazard first.']],
        { tools: ['python'], skills: ['Robot safety', 'Test planning'], example: 'A robot is tested with people close by before its stop was verified, and a software fault makes it keep driving.', resources: { 'ocw-technical-communication': 'Practise writing test reports', 'fe-other-spec': 'See topics of the engineering exam', 'autonomous-robots': 'See safety concerns in autonomous robots' } }),
      m('integrated-robot-career', 'The integrated robot and your next step', 'A complete robot is more than the sum of its parts, and a portfolio shows that you can integrate them.', ['Plan the integration of subsystems', 'Measure system-level performance', 'Plan study and a portfolio'], { 'Integration': 'Joining subsystems and testing them together.', 'Regression test': 'A test that checks that old behaviour still works after a change.', 'Portfolio': 'A set of projects that show your skills.' },
        'Integrate in steps: power and drive first, then sensors, then estimation, then planning, and test after each step with the earlier tests re-run as regression tests. Measure at the level of the whole robot: success rate of tasks, average time, position error and the number of safety stops. A portfolio should show the system diagram, a video or plots, the tests and an honest list of limits. Keep learning with a tool such as ROS 2, a simulator and a real kit.', 'The sample computes system-level metrics from run logs.',
        `
runs = [{"ok": True, "t": 62, "err": 0.04}, {"ok": True, "t": 70, "err": 0.07}, {"ok": False, "t": 120, "err": 0.60}, {"ok": True, "t": 66, "err": 0.05}, {"ok": True, "t": 64, "err": 0.03}]
ok = [r for r in runs if r["ok"]]
print("success rate:", len(ok) / len(runs), "| mean time of successes:", sum(r["t"] for r in ok) / len(ok), "s | worst position error:", max(r["err"] for r in runs), "m")
`, ['Write the integration plan for your own robot with four steps, the test for each and the regression tests.', 'You name the metrics.'],
        [['Four successes in five runs is what success rate in percent?', 80, 0, '4 / 5 * 100', 'Successes over runs.'], ['What is a regression test?', 'A test that checks old behaviour after a change', 'A test of speed only', 'A test of colours', 'It guards against breaking things.'], ['What should a portfolio include?', 'Tests and an honest list of limits', 'Only photos', 'Only claims', 'Evidence and honesty build trust.']],
        { tools: ['python', 'git'], skills: ['Integration', 'Portfolio'], example: 'A student shows a robot video with no tests and no limits, and an employer asks for numbers that the student cannot give.', resources: { 'ros2-docs': 'Plan further study with ROS 2', 'ocw-robotics': 'Study further lectures', 'underactuated': 'See advanced control and planning' } }),
    ], [proj('robotics-capstone', 'An integrated robot in simulation with arm, navigation and a safety case', 'Build a simulated mobile manipulator task: the robot navigates to a table with a planner, localises with a filter, finds an object with a camera model, picks it with inverse kinematics, and returns, with a behaviour tree, a safe stop and a test report with several runs.', 'It is the capstone that joins perception, planning, control and safety.', ['Integration', 'Testing', 'Safety'], ['python', 'git'],
      ['Define the task and metrics: Success rate, time, error and safety stops.', 'Build the subsystems: Navigation, vision, arm and the behaviour layer with unit tests.', 'Integrate in steps: Add one subsystem at a time and re-run the earlier tests.', 'Add faults: Sensor dropouts, an obstacle and a lost object with the expected reactions.', 'Run the evaluation: Many runs with different seeds and noise values and a results table.', 'Write the report: Results, safety case and the limits and the reality gap.'], ['The repository', 'The results table', 'The report'], 'The robot completes the task in most runs, fault cases end in a safe state and every metric is reported.',
      [['Subsystems are tested', 25, 'Unit tests.'], ['Integration is staged', 25, 'Regression tests.'], ['Faults are handled', 25, 'Safe states.'], ['Evaluation and report are honest', 25, 'Numbers and limits.']], ['Testing only the success case', 'Hiding failed runs'], ['Run on a real robot kit'], 'Publish the repository and a short video.', 'Explain the biggest difference between your simulation and a real robot.', 'Python, Git and a simulator.')]),
  ],
};
