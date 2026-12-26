export default {
  goal: 'Build agents that decide under uncertainty and learn from rewards, train and honestly evaluate models that learn from data, and explain how a small neural network learns.',
  modules: [
    {
      key: 'mdp',
      title: 'Decide when actions have uncertain results',
      why: 'Robots slip, customers do not answer and networks drop packets, so real agents must plan with probabilities and not with certain results.',
      hours: 10,
      after: ['probability', 'informed-search'],
      objectives: ['Describe a decision problem as states, actions, transition probabilities and rewards', 'Calculate the value of an action as an expected sum of future rewards', 'Run value iteration until the values stop changing', 'Read a policy from the values and explain why it can be surprising'],
      topics: ['Markov decision process', 'Reward and discount', 'Expected value', 'Bellman update', 'Value iteration', 'Policy'],
      terms: {
        'Markov decision process': 'A model with states, actions, probabilities for the next state and a reward. Short MDP.',
        'Reward': 'A number that the agent receives after an action, positive for good and negative for bad.',
        'Discount': 'A factor between 0 and 1 that makes a reward later worth less than a reward now.',
        'Value': 'The expected sum of discounted rewards that an agent collects from a state if it acts well.',
        'Policy': 'A rule that tells the agent which action to take in every state.',
        'Value iteration': 'Repeating the Bellman update for every state until the values no longer change.',
      },
      lesson: [
        ['Search with dice', [
          'A delivery robot moves in a small yard. When it tries to go up, it goes up in 8 of 10 cases and slides to the left or the right in 1 of 10 cases each. Now a plan is not a fixed path. The robot needs a rule for every place where it might end up, because it cannot know where it will be.',
          'A Markov decision process holds exactly the pieces for this. There are states, actions, and a probability for each next state given the state and the action. Every arrival gives a reward. "Markov" means that the next state depends only on the present state and action, not on the past.',
        ]],
        ['Value and discount', [
          'The goal is the sum of all rewards, but if the robot walks for ever, this sum is infinite. A discount between 0 and 1 solves it. A reward after k steps is multiplied by the discount to the power of k. With a discount of 0.9, a reward of 10 that comes after three steps is worth 10 x 0.9 x 0.9 = 8.1 now.',
          'The discount also expresses taste. A value near 1 makes the agent patient. A value near 0 makes it greedy. Each step may also cost a small penalty, such as -0.04. Then the agent prefers the short way, because waiting costs something.',
        ]],
        ['The Bellman update', [
          'The value of a state is the best choice of action, where the value of an action is the average over what can happen. For each result you add the reward and the discounted value of the new state, weighted by its probability. This is the Bellman equation, and value iteration turns it into a loop. Start with all values at zero and apply it to every state, again and again.',
          'The program below uses a yard of 3 x 4 cells. The top right cell is a charging station with +1. The cell below it is a drain with -1, and the middle cell of the second row is a wall. All other steps cost 0.04. It converged after 19 sweeps. The values grow as the cells come nearer to the station, and the cell next to the drain is worth less.',
        ], { lang: 'python', code: `
ROWS, COLS = 3, 4
WALL, GOOD, BAD = (1, 1), (0, 3), (1, 3)
MOVES = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}
SIDE = {"up": ("left", "right"), "down": ("left", "right"),
        "left": ("up", "down"), "right": ("up", "down")}
GAMMA = 0.95
cells = [(r, c) for r in range(ROWS) for c in range(COLS) if (r, c) != WALL]
def go(cell, move):
    r, c = cell[0] + MOVES[move][0], cell[1] + MOVES[move][1]
    return (r, c) if 0 <= r < ROWS and 0 <= c < COLS and (r, c) != WALL else cell
def outcomes(cell, action):
    left, right = SIDE[action]
    return [(0.8, go(cell, action)), (0.1, go(cell, left)), (0.1, go(cell, right))]
def reward(cell):
    return 1.0 if cell == GOOD else -1.0 if cell == BAD else -0.04
def q(s, a, V):
    return sum(p * (reward(t) + GAMMA * V[t]) for p, t in outcomes(s, a))
V = {c: 0.0 for c in cells}
for sweep in range(1, 200):
    new = {s: 0.0 if s in (GOOD, BAD) else max(q(s, a, V) for a in MOVES) for s in cells}
    change = max(abs(new[s] - V[s]) for s in cells)
    V = new
    if change < 1e-4:
        break
print(sweep, "sweeps")
for r in range(ROWS):
    print("  ".join("  wall" if (r, c) == WALL else "  end " if (r, c) in (GOOD, BAD)
                    else f"{V[(r, c)]:6.3f}" for c in range(COLS)))
arrow = {"up": "^", "down": "v", "left": "<", "right": ">"}
for r in range(ROWS):
    print(" ".join("#" if (r, c) == WALL else "*" if (r, c) in (GOOD, BAD)
                   else arrow[max(MOVES, key=lambda a: q((r, c), a, V))] for c in range(COLS)))
` }],
        ['Read the policy', [
          'Values give a policy: in every cell pick the action with the best average. The arrows show that the robot goes up the left column and then right along the top row. This route is far from the drain. A path through the middle of the yard has the same length in steps, but it passes a cell above the drain, where one slide costs 1 point.',
          'Look at the bottom row. The cell at the right edge points left, away from the goal. The drain lies directly above this cell. Going left is the only action that does not risk a slide into it. A policy of an MDP is not always the shortest path. It is the best way in an average sense, and this is a different thing.',
        ]],
      ],
      example: 'A parcel company models each delivery attempt as a state with probabilities that the customer is at home. A value iteration over the week tells which day to try next.',
      resources: {
        'aima-python': 'Find the part on Markov decision processes and compare its value iteration with the loop in this lesson.',
        'hf-rl-course': 'Read the first units for the idea of states, actions and rewards, and skip the code that needs a graphics card.',
      },
      exercises: [
        ['Change the step cost from -0.04 to -2 and run the program again. Describe what the agent now does and why.', 'Arrows next to the drain now point into it. When each step costs 2, ending in the drain with -1 is better than walking on.'],
        ['Set the discount to 0.5 and then to 0.99. Compare the value of the bottom left cell in the three cases.', 'The value rises with the discount: about -0.04 with 0.5, 0.53 with 0.95 and 0.70 with 0.99. You can say how patient the agent is in each case.'],
        ['Change the probabilities so that every move succeeds with probability 1.0. Compare the value of the start cell and the arrows with the slippery yard.', 'The start value rises from 0.531 to 0.666, and only one arrow changes: the cell in the bottom row, second from the left, now points right. You can explain the change in one sentence.', 'Replace the three outcomes by one outcome with probability 1.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Markov decision processes', 'Value iteration', 'Reading policies'],
      quiz: [
        { q: 'An agent gets rewards 0, 0 and 10 in three steps. The discount is 0.9. What is the discounted sum, if the first reward comes without discount?', n: 8.1, tol: 0.01, calc: '0 + 0.9 * 0 + 0.9 ** 2 * 10', why: 'The third reward is multiplied by 0.9 twice: 10 x 0.81 = 8.1. A value of 10 would be correct only without discount.' },
        { q: 'An action leads with probability 0.8 to a state of value 5, and with 0.2 to a state of value -10. All rewards are zero and the discount is 1. What is the value of the action?', n: 2, calc: '0.8 * 5 + 0.2 * (-10)', why: 'The average is 0.8 x 5 + 0.2 x (-10) = 4 - 2 = 2. Looking only at the likely result would give 5.' },
        { q: 'Why is a discount below 1 used?', a: ['It keeps the sum of rewards finite and prefers earlier rewards', 'It makes the agent slowly forget the states that it saw a long time before', 'It makes the transition probabilities add up to one'], why: 'With a discount below 1 the sum has an upper limit if the rewards are limited. Forgetting is not part of it, because the Markov property already says that the past is not needed.' },
        { q: 'Value iteration changes the values by less than 0.0001 in one sweep. What do you do?', a: ['Stop and read the policy from the values', 'Run it again with a higher discount', 'Reset the values to zero and start again'], why: 'The values have converged, so further sweeps change nothing visible. The policy is the best action in each state.' },
        { q: 'The best policy of a slippery yard leads around a drain on a longer route. What explains this?', a: ['Short routes next to the drain risk a slide with a high penalty', 'The program found the shortest route and then drew the arrows wrongly', 'The discount makes all long routes better than short ones'], why: 'An average over slides counts the small chance of -1 many times along the short way. A longer route can have a higher average.' },
      ],
      projects: ['courier-agent'],
      completion: ['Your value iteration prints the same values as the lesson for the 3 x 4 yard', 'You scored at least 70% in the assessment'],
      bridge: 'Value iteration needs the probabilities of the world, but a real agent often does not know them and must learn them from experience.',
      replaces: [],
    },
    {
      key: 'q-learning',
      title: 'Learn what to do from rewards alone',
      why: 'When nobody can write the model of the world, as in games, traffic control or ad placement, an agent has to find a good policy by trying.',
      hours: 10,
      after: ['mdp'],
      objectives: ['Explain how Q-learning updates one value after one step', 'Write tabular Q-learning with epsilon-greedy exploration in plain Python', 'Compare the learned policy with the result of value iteration', 'Name the typical failures of reinforcement learning'],
      topics: ['Learning from experience', 'Q-values', 'Temporal difference update', 'Exploration and exploitation', 'Learning rate', 'Failures'],
      terms: {
        'Q-value': 'The expected discounted reward when you take one action in one state and then act well. Written Q(s, a).',
        'Episode': 'One run of the agent from the start state to the end of the task.',
        'Epsilon-greedy': 'A rule that picks a random action with probability epsilon and the best known action otherwise.',
        'Exploration': 'Trying actions that look worse, to find out whether they are better.',
        'Learning rate': 'A number between 0 and 1 that says how far each new experience moves the estimate.',
        'Reinforcement learning': 'Learning a policy from rewards that come after actions, without a teacher who shows the right action.',
      },
      lesson: [
        ['Learn without the map', [
          'In the last module the program used the probabilities of the yard. Now the agent knows nothing about them. It can try an action and see the new state and the reward. After thousands of such steps it must know what to do. This is reinforcement learning. Nobody tells the agent the right action. It sees only the result.',
          'The agent keeps a table of Q-values, one for every state and action. At the start all values are zero. The table is filled by experience, one step at a time.',
        ]],
        ['One update', [
          'After the agent takes action a in state s, it sees the reward r and the new state s2. The new estimate is r plus the discount times the best Q-value of s2. This is the target. The old value moves a little towards the target: new = old + alpha x (target - old).',
          'Take a numeric case. Q is 0.5, the reward is 1, the discount is 0.9 and the best value of s2 is 2. The target is 1 + 0.9 x 2 = 2.8. With alpha 0.1 the new Q is 0.5 + 0.1 x 2.3 = 0.73. The estimate moves 10% of the way. Because the target uses another estimate, good news travels backwards from the goal over many episodes.',
        ]],
        ['Try, explore, repeat', [
          'If the agent always takes the best known action, it may never find a better one. Epsilon-greedy takes a random action in 20% of the steps here. The program below runs 5,000 episodes in the same yard as before, with the same slides, but without any knowledge of them. It runs in a fraction of a second.',
          'Compare the arrows with those of value iteration. They agree in all cells except one. In the cell next to the drain, up and left differ by only 0.06 in value, so a small error flips the choice. The Q-value of the start cell, 0.555, is also close to the value of 0.531 from value iteration. Different seeds change the last digits and sometimes another arrow.',
        ], { lang: 'python', code: `
import random
random.seed(1)
ROWS, COLS = 3, 4
WALL, GOOD, BAD = (1, 1), (0, 3), (1, 3)
MOVES = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}
SIDE = {"up": ("left", "right"), "down": ("left", "right"),
        "left": ("up", "down"), "right": ("up", "down")}
def go(cell, move):
    r, c = cell[0] + MOVES[move][0], cell[1] + MOVES[move][1]
    return (r, c) if 0 <= r < ROWS and 0 <= c < COLS and (r, c) != WALL else cell
def step(cell, action):
    actual = random.choices([action, *SIDE[action]], [0.8, 0.1, 0.1])[0]
    new = go(cell, actual)
    reward = 1.0 if new == GOOD else -1.0 if new == BAD else -0.04
    return new, reward, new in (GOOD, BAD)
cells = [(r, c) for r in range(ROWS) for c in range(COLS) if (r, c) != WALL]
Q = {(s, a): 0.0 for s in cells for a in MOVES}
alpha, gamma, eps = 0.1, 0.95, 0.2
for episode in range(5000):
    s, done = (2, 0), False
    while not done:
        if random.random() < eps:
            a = random.choice(list(MOVES))
        else:
            a = max(MOVES, key=lambda m: Q[(s, m)])
        s2, r, done = step(s, a)
        target = r if done else r + gamma * max(Q[(s2, m)] for m in MOVES)
        Q[(s, a)] += alpha * (target - Q[(s, a)])
        s = s2
arrow = {"up": "^", "down": "v", "left": "<", "right": ">"}
for r in range(ROWS):
    print(" ".join("#" if (r, c) == WALL else "*" if (r, c) in (GOOD, BAD)
                   else arrow[max(MOVES, key=lambda m: Q[((r, c), m)])] for c in range(COLS)))
print(round(max(Q[((2, 0), m)] for m in MOVES), 3))
` }],
        ['Where it goes wrong', [
          'Reinforcement learning is fragile. Rewards that come late make learning slow, because the news must travel back step by step. A reward that is easy to cheat is cheated, as with the cleaner of the first module. A table needs one row for every state, so a game with a billion states does not fit. Then a neural network replaces the table, which is called deep reinforcement learning.',
          'Results also differ between random seeds, sometimes by a lot. A single good run proves little. Report the average and the spread of at least five runs, and never tune the exploration on the same runs that you report.',
        ]],
      ],
      example: 'A data centre team trained a controller in a simulator of its cooling system first, and let it act on the real machines only with a limit on how far it may change a setting.',
      resources: {
        'gymnasium': 'Open the page on the basic usage and find the loop of reset, step, reward and done.',
        'hf-rl-course': 'Read the unit on Q-learning and compare its update formula with the one in this lesson.',
      },
      exercises: [
        ['Run the program with 200 episodes and then with 20,000. Print the Q-value of the start cell each time.', 'With 200 episodes the arrows are wrong in several cells. With 20,000 the value is close to the one from value iteration.'],
        ['Set epsilon to 0 and then to 1.0. Describe what the agent learns in each case.', 'With epsilon 0 the agent may learn a poor policy because it never tries anything else, and with 1.0 it never uses what it knows. You can name one cell where the arrow is wrong.', 'Run each setting with three different seeds.'],
        ['Change the reward for the drain from -1 to -10. Predict how the policy changes, then check.', 'The robot keeps even more distance from the drain, and your prediction names the cells where the arrows change.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Q-learning', 'Exploration', 'Comparing learned and computed policies'],
      quiz: [
        { q: 'Q is 0.5, the reward is 1, the discount is 0.9, the best Q of the next state is 2 and alpha is 0.1. What is the new Q?', n: 0.73, tol: 0.005, calc: '0.5 + 0.1 * (1 + 0.9 * 2 - 0.5)', why: 'The target is 1 + 0.9 x 2 = 2.8. The difference to the old value is 2.3, and 10% of it is 0.23.' },
        { q: 'Why does an agent need exploration?', a: ['An action that looks poor today may be better after more experience', 'Random actions make the table of Q-values smaller and easier to store', 'Without randomness the rewards cannot be computed'], why: 'Estimates start at zero and are noisy. If the agent never tries other actions, it may keep a bad habit for ever.' },
        { q: 'Which change makes each new experience count more?', a: ['A higher learning rate', 'A lower exploration rate', 'A smaller table of states'], why: 'The learning rate sets how far one step moves the estimate. A very high rate makes estimates jump, so there is a balance.' },
        { q: 'A game has 20 cells in each of 4 positions that are tracked together. How many rows does a Q-table need for 6 actions?', n: 960000, calc: '20 ** 4 * 6', unit: 'values', why: 'There are 20 to the power of 4 = 160,000 states, and each has 6 actions. A table of this size is possible, but with 10 positions it is not.' },
        { q: 'An agent reaches a high score in one run. What should you do before you trust it?', a: ['Repeat with several seeds and report average and spread', 'Report the score of this run and then stop the training', 'Increase the discount a little and run the same seed again'], why: 'Learning depends on random choices. One lucky run can look like a method that works.' },
      ],
      projects: ['courier-agent'],
      completion: ['Your Q-learning agent reaches the goal in more than 90% of test episodes', 'You scored at least 70% in the assessment'],
      bridge: 'Tables work for small worlds, and for the rest the agent must generalise from examples, which is the task of learning from data.',
      replaces: [],
    },
    {
      key: 'learn-from-data',
      title: 'Learn a rule from labelled examples',
      why: 'Most AI that people meet in daily life, from spam filters to credit scores, is a model that was fitted to labelled data.',
      hours: 10,
      after: ['q-learning'],
      objectives: ['Split data into a training and a test part and say why', 'Write nearest-neighbour classification with numpy', 'Fit a line by gradient descent and compare it with the exact answer', 'Recognise overfitting from the gap between training and test results'],
      topics: ['Features and labels', 'Training and test data', 'k nearest neighbours', 'Linear regression', 'Gradient descent', 'Overfitting'],
      terms: {
        'Feature': 'One measured property of an example, such as the height of a person.',
        'Training set': 'The examples from which the model learns.',
        'Test set': 'Examples that the model has never seen, used only to measure the result.',
        'Overfitting': 'A model that remembers the training examples, including their noise, and does poorly on new ones.',
        'Loss': 'A number that says how wrong the model is on the data. Learning tries to make it small.',
        'Gradient descent': 'Changing the parameters in small steps in the direction in which the loss falls fastest.',
      },
      lesson: [
        ['Learning means fitting', [
          'Until now the rules were written by people or found by search. In supervised learning you give the program examples with right answers, and it finds the rule itself. Each example has features, such as the weight and the length of a fruit, and a label, such as "mango" or "guava".',
          'The goal is not to repeat the labels of the examples. It is to do well on new examples. So you hold some data back. The model learns from the training set, and you measure it once on the test set. A model that you judge on its own training data tells you only how good its memory is.',
        ]],
        ['Nearest neighbours', [
          'The simplest learner has no training at all. To classify a new point, find the k training points that are closest and take a vote. The program below makes two overlapping groups of points in the plane, 60 for training and 400 for testing, and tries four values of k.',
          'With k = 1 the training accuracy is 1.00, because each point is its own nearest neighbour. On the test set it drops to 0.88. With k = 5 and k = 15 train and test are close, around 0.92. With k = 59 the vote covers almost the whole training set, and the result falls to 0.55, near a coin flip. Small k fits the noise, large k ignores the structure.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
def make(n):
    y = rng.integers(0, 2, n)
    x = rng.normal(0, 1, (n, 2)) + np.where(y[:, None] == 1, [1.0, 1.0], [-1.0, -1.0])
    return x, y
xtr, ytr = make(60)
xte, yte = make(400)
def knn(x, k):
    d = ((x[:, None, :] - xtr[None, :, :]) ** 2).sum(axis=2)
    nearest = np.argsort(d, axis=1)[:, :k]
    return (ytr[nearest].mean(axis=1) > 0.5).astype(int)
for k in (1, 5, 15, 59):
    print(f"k={k:2d} train {np.mean(knn(xtr, k) == ytr):.2f}  test {np.mean(knn(xte, k) == yte):.2f}")
` }],
        ['A line fitted by small steps', [
          'The second learner has parameters. Linear regression predicts y as w x + b. The loss is the mean of the squared errors. Gradient descent computes how the loss changes with w and with b, and moves both a little in the direction that lowers it. The step size is the learning rate.',
          'The program fits 40 points that were made from y = 2x + 1 plus noise. The loss starts at 140.6 and falls to 2.3 within 10 steps. The slope is 2.02 after 1,000 steps, and the exact least squares answer is 2.02 as well. The intercept is 0.681 against 0.684. The noise explains why the result is not exactly 1.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(3)
x = rng.uniform(0, 10, 40)
y = 2.0 * x + 1.0 + rng.normal(0, 1.5, 40)
w, b, lr = 0.0, 0.0, 0.01
for step in range(1, 1001):
    err = (w * x + b) - y
    w -= lr * 2 * (err * x).mean()
    b -= lr * 2 * err.mean()
    if step in (1, 10, 100, 1000):
        print(step, round(w, 3), round(b, 3), round((err ** 2).mean(), 3))
A = np.c_[x, np.ones_like(x)]
print(np.linalg.lstsq(A, y, rcond=None)[0].round(3))
` }],
        ['What usually goes wrong', [
          'Features with very different sizes, such as income in rupees and age in years, confuse both methods. The big numbers decide all distances. Scale each feature first. A learning rate that is too large makes the loss grow instead of fall. Try a smaller one when this happens.',
          'The worst error is to use the test set many times. Each time you choose a setting because the test score looks better, the test set becomes part of your training. Keep a second part for choosing settings, and look at the final test set once.',
        ]],
      ],
      example: 'A mobile phone shop in a market town fits a line to its weekly sales and the rainfall. It uses the line only inside the range of rain that it has really seen.',
      resources: {
        'ms-ml': 'Work through one regression lesson and one classification lesson and compare them with the two learners of this module.',
        'islp': 'Read the part on the training error and the test error, and look at the plot with the U shape.',
        'ml-zoomcamp': 'Look at the early lessons on regression and note how they split the data.',
      },
      exercises: [
        ['Run the neighbour program with 20 different seeds for the data and record the best k each time. Report how often each value wins.', 'Small values such as k = 1 do not win often. You can say why the best k changes between seeds.'],
        ['Scale the data: multiply the second feature by 100 and run the classifier again. Then divide each feature by its standard deviation.', 'The accuracy drops after the multiplication and recovers after scaling. You can explain it with distances.'],
        ['Fit a line with a learning rate of 0.05 instead of 0.01, and then 0.2. Print the loss at steps 1, 10 and 100.', 'At some rate the loss grows or gives not a number, which shows a step that is too large. You can name the rate.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Train and test split', 'Nearest neighbours', 'Gradient descent'],
      quiz: [
        { q: 'A model has 100% accuracy on its training data and 70% on new data. What is the likely cause?', a: ['Overfitting', 'A test set that is too large', 'A learning rate that is too small'], why: 'A large gap between training and test results shows that the model has memorised details of the training data.' },
        { q: 'A line predicts 12 for a point whose true value is 9, and 4 for a point whose true value is 5. What is the mean squared error?', n: 5, calc: '((12 - 9) ** 2 + (4 - 5) ** 2) / 2', why: 'The squared errors are 9 and 1. Their mean is 10 / 2 = 5.' },
        { q: 'Why do we scale the features before using nearest neighbours?', a: ['A feature with large numbers would decide all distances', 'Scaled features need no training set, because they are already normal', 'Distances cannot be computed for numbers above 100'], why: 'The method compares distances. If one feature is measured in thousands, the others are ignored.' },
        { q: 'You try 30 settings and report the best test score. What is the problem?', a: ['The test set was used to choose, so the score is too optimistic', 'Thirty settings are too few to be sure to find the best model', 'The test score must be lower than the training score'], why: 'With many tries, one setting looks good by luck. A separate validation set absorbs this choice.' },
        { q: 'In gradient descent the learning rate is 0.1 and the slope of the loss is 4 at the present value w = 3. What is the new w?', n: 2.6, tol: 0.01, calc: '3 - 0.1 * 4', why: 'The step goes against the slope: 3 - 0.1 x 4 = 2.6. A positive slope means that the loss grows with w.' },
      ],
      projects: ['digit-readers'],
      completion: ['You fitted a line by gradient descent and your result matches the exact answer to two digits', 'You scored at least 70% in the assessment'],
      bridge: 'A single accuracy number hides how a model fails, and the next module shows how to measure and compare models honestly.',
      replaces: ['artificial-intelligence-m3'],
    },
    {
      key: 'evaluate-models',
      title: 'Measure a model so that the number can be trusted',
      why: 'A model that reports 98% can still be useless, and the person who builds it is the one who must find out first.',
      hours: 9,
      after: ['learn-from-data'],
      objectives: ['Calculate precision, recall and the confusion table from counts', 'Show that accuracy misleads on rare events', 'Choose a threshold according to the cost of each kind of error', 'Use cross-validation and detect leakage between training and test data'],
      topics: ['Confusion table', 'Accuracy, precision and recall', 'Rare events', 'Thresholds', 'Cross-validation', 'Leakage'],
      terms: {
        'True positive': 'A case that the model flagged and that really is positive.',
        'False positive': 'A case that the model flagged although it is not positive.',
        'Precision': 'Of all cases that the model flagged, the share that is really positive.',
        'Recall': 'Of all really positive cases, the share that the model found.',
        'Cross-validation': 'Splitting the data into parts and letting each part be the test set once.',
        'Leakage': 'Information from the test data or from the future that gets into training and makes the result look better than it is.',
      },
      lesson: [
        ['Four kinds of results', [
          'A fraud detector flags a payment or not, and the payment is fraud or not. This gives four counts. A true positive is a flagged fraud. A false positive is a flagged honest payment. A false negative is a missed fraud, and a true negative is an honest payment that was left alone. Together they form the confusion table.',
          'Precision is true positives divided by all flags. Recall is true positives divided by all real frauds. Accuracy counts everything that was right. If 36 frauds are found, 38 honest payments are flagged and 68 frauds are missed, precision is 36 / 74 = 0.49 and recall is 36 / 104 = 0.35.',
        ]],
        ['The trap of rare events', [
          'The program below creates 5,000 payments of which about 2% are fraud. The detector has a real signal: fraud gets a score that is larger by 2 on average. The first line is a program that never flags anything. It has an accuracy of 0.979 and finds no fraud at all.',
          'Then three cut points follow. A low cut finds 97% of the frauds, but flags 1,531 honest payments, so precision is 0.06. A high cut has the same accuracy as the lazy program, 0.979, and recall of only 0.35. Accuracy cannot tell these cases apart. You must look at both errors.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(5)
n = 5000
y = (rng.random(n) < 0.02).astype(int)
score = rng.normal(0, 1, n) + 2.0 * y
def report(pred):
    tp = int(((pred == 1) & (y == 1)).sum())
    fp = int(((pred == 1) & (y == 0)).sum())
    fn = int(((pred == 0) & (y == 1)).sum())
    prec = tp / (tp + fp) if tp + fp else 0.0
    return f"acc {np.mean(pred == y):.3f}  precision {prec:.2f}  recall {tp / (tp + fn):.2f}"
print("always no :", report(np.zeros(n, dtype=int)))
for t in (0.5, 1.5, 2.5):
    print(f"cut {t}   :", report((score > t).astype(int)))
` }],
        ['Choose the cut by its cost', [
          'No cut is right in general. Suppose a missed fraud costs the bank 5,000 rupees, and a check by a person costs 100. A false alarm is then cheap, and recall should be high. If instead each flag blocks the card of a customer, who then leaves, a false alarm is expensive.',
          'Write the costs down first, count the errors at each cut, and pick the cut with the lowest total. The cut is a business decision that the model team must put in numbers, not a property of the model.',
        ]],
        ['Cross-validation and leakage', [
          'With small data a single split is a gamble. Cross-validation divides the data into five parts. Each part is the test set once, and the other four train the model. The five scores show the spread. The program shows five-fold cross-validation for 200 points and a nearest neighbour classifier. The five scores run from 0.58 to 0.85. This spread is a warning that one split could have said anything.',
          'Leakage is worse. A model that predicts a hospital stay and uses a column "date of discharge" has seen the answer. Another case is scaling the data before the split, so that the test data influences the training. Duplicate rows on both sides do the same. If a result looks too good, look for a leak first.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
x = rng.normal(0, 1, (200, 2))
y = (x[:, 0] + x[:, 1] + rng.normal(0, 1, 200) > 0).astype(int)
def knn(xtr, ytr, xq, k=5):
    d = ((xq[:, None] - xtr[None]) ** 2).sum(2)
    return (ytr[np.argsort(d, 1)[:, :k]].mean(1) > 0.5).astype(int)
folds = np.array_split(rng.permutation(200), 5)
scores = []
for i in range(5):
    test = folds[i]
    train = np.concatenate([folds[j] for j in range(5) if j != i])
    scores.append(np.mean(knn(x[train], y[train], x[test]) == y[test]))
print(np.round(scores, 3), round(np.mean(scores), 3), round(np.std(scores), 3))
` }],
      ],
      example: 'A bank team found that its early-warning model had a recall of 0.9. The cause was a column that was filled only after a customer had already left, and it vanished from the model.',
      resources: {
        'islp': 'Look for the part on resampling and cross-validation, and compare it with the five parts in this lesson.',
        'ml-zoomcamp': 'Find the lesson on metrics and note how it handles the classes that are not balanced.',
      },
      exercises: [
        ['Take 4 flagged and 6 not flagged cases: 3 flagged are fraud, 2 of the not flagged are fraud. Draw the confusion table and compute precision and recall.', 'Precision is 3 / 4 = 0.75 and recall is 3 / 5 = 0.60. Your table has four cells that add up to 10.'],
        ['Add costs to the fraud program: 5,000 for a missed fraud and 100 for a false alarm. Calculate the total cost at ten cut points between 0 and 3.', 'You can name the cut with the lowest cost and show that it is not the cut with the highest accuracy.', 'Count the errors with the same expressions as in the report function.'],
        ['Use five-fold cross-validation with k = 15 and k = 1 on the data of the cross-validation example. Compare mean and spread.', 'The two means differ, and you can say whether the difference is larger than the spread between the folds.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Precision and recall', 'Cross-validation', 'Detecting leakage'],
      quiz: [
        { q: 'A detector flags 80 payments. 20 are fraud. There are 50 frauds in total. What is the recall?', n: 0.4, tol: 0.01, calc: '20 / 50', why: 'Recall is the share of real frauds that were found: 20 of 50. The precision would be 20 of 80, which is 0.25.' },
        { q: 'A detector flags 80 payments and 20 of them are fraud. What is the precision?', n: 0.25, tol: 0.01, calc: '20 / 80', why: 'Precision is the share of flags that were right. Three out of four flags were honest payments.' },
        { q: 'A model for a disease that affects 1 person in 100 is 99% accurate. What do you ask next?', a: ['How many sick people it finds', 'How many people were tested', 'Whether it uses the newest software'], why: 'A model that never finds the disease also scores 99%. Recall shows what accuracy hides.' },
        { q: 'A column "refund paid" is used to predict whether an order will be returned. Why is the result unreliable?', a: ['The column is only known after the answer, so it leaks the answer', 'Columns with text cannot be used as inputs to a model at all', 'The model has too many features for the number of orders'], why: 'The refund is paid because the order was returned. At prediction time the column does not exist yet.' },
        { q: 'You do five-fold cross-validation on 200 examples. How many examples does each model train on?', n: 160, calc: '200 * 4 / 5', unit: 'examples', why: 'One fifth, 40 examples, is held out. The remaining 160 train the model.' },
      ],
      projects: ['digit-readers'],
      completion: ['Your report for a model shows precision, recall and the spread over five folds', 'You scored at least 70% in the assessment'],
      bridge: 'You can now measure a model, and the next step is the model family that learns its own features and runs behind most modern AI.',
      replaces: ['artificial-intelligence-m3'],
    },
    {
      key: 'neural-nets',
      title: 'Train a small neural network and see how it learns',
      why: 'Image, speech and language systems are neural networks, and you cannot judge them without knowing how the training works.',
      hours: 12,
      after: ['evaluate-models'],
      objectives: ['Describe a neuron, a layer and an activation function', 'Count the parameters of a network', 'Follow one training step with forward pass, loss and backward pass', 'Train a tiny network in numpy and in PyTorch and compare'],
      topics: ['Neuron', 'Layers and activation', 'Forward pass', 'Loss', 'Backpropagation', 'PyTorch'],
      terms: {
        'Neuron': 'A small function that multiplies its inputs by weights, adds a bias and applies an activation function.',
        'Activation function': 'A bend in the calculation, such as tanh, that lets a network learn more than a straight line.',
        'Layer': 'A group of neurons that all look at the same inputs.',
        'Backpropagation': 'Computing, from the output back to the input, how much each weight contributed to the loss.',
        'Parameter': 'A number inside the model, a weight or a bias, that training changes.',
        'Epoch': 'One pass over all training examples.',
      },
      lesson: [
        ['From a line to a network', [
          'A neuron computes a weighted sum of its inputs plus a bias, and then applies an activation function. If you stack neurons in layers, each layer works on the output of the layer before. Without the activation, any number of layers would still be a single line. With it, the network can bend.',
          'The classic proof is XOR. The output is 1 when exactly one of two inputs is 1. No straight line separates the four cases. A network with a hidden layer of four tanh neurons solves it. It has 2 x 4 + 4 weights and biases in the first layer, and 4 x 1 + 1 in the second, 17 parameters in all.',
        ]],
        ['One training step', [
          'Training repeats four moves. The forward pass computes the output from the input. The loss compares it with the right answer. The backward pass uses the chain rule to find the slope of the loss for every parameter. The update moves each parameter against its slope, scaled by the learning rate. This is gradient descent again, with many more numbers.',
          'The next program does all of this by hand with numpy. The loss falls from 0.26 at the first step to 0.017 after 100 steps and 0.0003 after 2,000 steps. The final outputs are 0.01, 0.98, 0.98 and 0.02. The network has learned XOR from four examples.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(2)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], float)
y = np.array([[0], [1], [1], [0]], float)
W1, b1 = rng.normal(0, 1, (2, 4)), np.zeros(4)
W2, b2 = rng.normal(0, 1, (4, 1)), np.zeros(1)
sig = lambda z: 1 / (1 + np.exp(-z))
for step in range(1, 2001):
    h = np.tanh(X @ W1 + b1)
    p = sig(h @ W2 + b2)
    loss = np.mean((p - y) ** 2)
    dp = 2 * (p - y) / len(X) * p * (1 - p)
    dh = dp @ W2.T * (1 - h ** 2)
    W2 -= h.T @ dp
    b2 -= dp.sum(0)
    W1 -= X.T @ dh
    b1 -= dh.sum(0)
    if step in (1, 100, 500, 2000):
        print(step, round(loss, 4))
print(p.round(2).ravel())
` }],
        ['Let a library do the slopes', [
          'Writing the backward pass by hand is useful once and tiring after that. PyTorch records every operation of the forward pass and computes all slopes by itself with loss.backward(). You describe the layers and call the optimiser. The same network needs five lines of model code.',
          'The second program trains the same network with PyTorch. It reaches a loss of 0.0002 and the same four outputs, and it reports 17 parameters, as counted above. Importing the library takes a few seconds on a computer without a graphics card, and the training itself is instant for such a small task.',
        ], { lang: 'python', code: `
import torch
torch.manual_seed(0)
X = torch.tensor([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
y = torch.tensor([[0.], [1.], [1.], [0.]])
net = torch.nn.Sequential(torch.nn.Linear(2, 4), torch.nn.Tanh(),
                          torch.nn.Linear(4, 1), torch.nn.Sigmoid())
opt = torch.optim.SGD(net.parameters(), lr=1.0)
for step in range(2000):
    loss = torch.nn.functional.mse_loss(net(X), y)
    opt.zero_grad()
    loss.backward()
    opt.step()
print(round(loss.item(), 4), [round(v, 2) for v in net(X).flatten().tolist()])
print(sum(p.numel() for p in net.parameters()), "parameters")
` }],
        ['Habits that matter', [
          'Start with a small network and a small part of the data. If it cannot even fit 20 examples, there is a fault in the code. Watch the training loss and the test loss together. If the first keeps falling and the second rises, the network overfits, and more data, a smaller network or earlier stopping help.',
          'A network is not a magic box. Its numbers are random at the start, so run several seeds. Different seeds can give different results, and a weak result on one seed is not a proof that the idea is bad.',
        ]],
      ],
      example: 'A team that reads number plates trains a small network on 50,000 cropped pictures. It checks the code first by overfitting 20 pictures, and finds a wrong label order in ten minutes.',
      resources: {
        'pytorch-basics': 'Follow the quickstart and find the training loop, then compare it with the one in this lesson.',
        'd2l': 'Read the part on multilayer perceptrons and look at how it explains the activation function.',
        'ms-ai': 'Find the neural network lessons for a second view of perceptrons and backpropagation.',
      },
      exercises: [
        ['Change the number of hidden neurons from 4 to 2 and to 8 in the numpy program. Print the loss after 2,000 steps for three seeds each.', 'With 8 neurons the loss is usually small. With 2 it sometimes stays high, and you can count how many of the three seeds fail.'],
        ['Replace tanh by a function that returns its input unchanged. Train again. What happens?', 'The network cannot learn XOR and the loss stays near 0.25. Without a bend the network is a single line.'],
        ['Count the parameters of a network with 784 inputs, a hidden layer of 128 neurons and 10 outputs. Check the answer with PyTorch.', 'The count is 101,770 and PyTorch prints the same.', 'Each layer has inputs x outputs weights plus one bias for each output.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      skills: ['Neural networks', 'Backpropagation', 'PyTorch basics'],
      quiz: [
        { q: 'How many parameters does a network with 4 inputs, a hidden layer of 8 neurons and 3 outputs have?', n: 67, calc: '4 * 8 + 8 + 8 * 3 + 3', unit: 'parameters', why: 'The first layer has 4 x 8 weights and 8 biases. The second has 8 x 3 weights and 3 biases. The sum is 40 + 27 = 67.' },
        { q: 'Why does a network without an activation function not learn XOR?', a: ['Stacked linear layers are still one linear function', 'XOR needs many more than four examples to be learned', 'A hidden layer cannot have as many as four neurons'], why: 'Without a bend every layer is a matrix, and a product of matrices is a matrix. A line cannot separate XOR.' },
        { q: 'The training loss falls, and the test loss rises after epoch 30. What do you do?', a: ['Stop around epoch 30 or use a smaller network', 'Train for 100 more epochs to be sure', 'Remove the test set because it disturbs the result'], why: 'The network begins to memorise. The test loss is the honest signal and should not be removed.' },
        { q: 'What does loss.backward() compute in PyTorch?', a: ['The slope of the loss for every parameter', 'The output of the network for the test data', 'The best learning rate for the next step'], why: 'Backpropagation delivers gradients. The optimiser then uses them to update the parameters.' },
        { q: 'Why do you try to overfit 20 examples first?', a: ['A network that cannot do that has a fault in code or data', 'It makes the later training on the full data faster', 'It shows how well the network will generalise to new data'], why: 'Memorising 20 examples is easy for a correct network. Failing here points to a bug, and the test of generalisation comes later.' },
      ],
      projects: ['digit-readers'],
      completion: ['You trained the XOR network in numpy and PyTorch and counted its parameters by hand', 'You scored at least 70% in the assessment'],
      bridge: 'Small networks learn small tasks, and the next level scales the idea up to language and images, where the same training loop runs on billions of parameters.',
      replaces: ['artificial-intelligence-m4'],
    },
  ],
  projects: [
    {
      key: 'courier-agent', title: 'Teach a courier agent to cross a city with traffic', hours: 20,
      problem: 'A courier must reach a customer in a grid city of 8 x 8 blocks. Some blocks are jammed, and the jam moves randomly. You model the city as an MDP, solve it exactly with value iteration, then let an agent learn it by Q-learning, and compare the two.',
      useCase: 'Delivery and taxi companies simulate their routing policies first, because tests on real streets cost money and time.',
      skills: ['Markov decision processes', 'Q-learning', 'Experiment design', 'Debugging learning'], tools: ['python', 'git', 'jupyterlab'], otherTools: ['matplotlib'],
      materials: 'Your computer with Python. You write the city yourself: 8 x 8 cells, 6 jammed cells with a step cost of -3 instead of -1, a goal with +20 and a start in the corner. Moves succeed with probability 0.85. No download.',
      requires: ['mdp', 'q-learning'],
      steps: [
        ['Write the city', 'Create a class with states, actions, transition probabilities and rewards. Print the grid as text. Test that probabilities add up to 1 for every state and action.'],
        ['Solve exactly', 'Write value iteration with a discount of 0.95. Print the value grid and the policy as arrows, and the number of sweeps.'],
        ['Check the solution', 'Simulate 1,000 episodes with the policy from step 2. Report the average return and the share of episodes that reach the goal within 100 steps.'],
        ['Write the learner', 'Write Q-learning with epsilon-greedy exploration. The agent may call only step() and reset() of the city and must never read its probabilities.'],
        ['Train and watch', 'Train for 20,000 episodes. Every 1,000 episodes run 100 test episodes with epsilon 0 and store the average return.'],
        ['Draw the learning curve', 'Plot the average return against the episode, for five seeds in one picture. Add the return of the exact policy as a horizontal line.'],
        ['Compare policies', 'Count the cells in which the learned policy differs from the exact one. For three of them, compare the two Q-values and say whether the difference matters.'],
        ['Break it on purpose', 'Change the jam reward to -30, and then change the exploration to 0. Explain both curves.'],
      ],
      deliverables: ['A Git repository with the city, the exact solver and the learner', 'A plot of learning curves for five seeds with the exact policy as reference', 'A table that compares exact and learned policy', 'A page that explains two failures'],
      expected: 'The learner approaches the return of the exact policy after some thousand episodes, and the seeds differ at the start but mostly agree later. The policies differ in a few cells with nearly equal values. Epsilon 0 shows a clearly worse or slower result.',
      rubric: [
        ['City and tests', 15, 'Transition probabilities are tested, and the grid prints correctly'],
        ['Exact solution', 25, 'Value iteration converges and a simulation confirms the average return'],
        ['Learner', 25, 'The agent uses only step and reset, and test episodes use epsilon 0'],
        ['Experiments', 20, 'Five seeds are plotted with a reference line, and the policy differences are counted'],
        ['Analysis', 15, 'Both broken cases are explained with the Q-values or the curve'],
      ],
      mistakes: ['Training and measuring with exploration on. Measure with epsilon 0, or the curve shows your random actions', 'Letting the learner read the transition table. Then it is a planner and the comparison means nothing', 'Reporting one seed. A learner can look perfect or broken by chance'],
      extensions: ['Add a charging station and a battery that limits the number of steps', 'Use a decaying epsilon and compare with a fixed one', 'Replace the table by a small PyTorch network with an encoding of the cell and compare'],
      documentation: 'A README with the model, all parameters, the command for each plot and the seeds.',
      portfolio: 'Show the plot with five curves and the two policies side by side as arrows.',
      interview: 'Explain why exact and learned policies can differ even when both are right, and how you tested that the learner had no hidden knowledge.',
    },
    {
      key: 'digit-readers', title: 'Compare three digit readers honestly', hours: 18,
      problem: 'A post office wants a program that reads handwritten digits. You build three readers: nearest neighbours, a linear classifier and a small neural network, and you decide which one to use by a fair and complete evaluation.',
      useCase: 'Every team that picks a model needs a comparison that holds up when a manager asks how you know.',
      skills: ['Supervised learning', 'Evaluation', 'Cross-validation', 'Error analysis'], tools: ['python', 'jupyterlab', 'git'], otherTools: ['scikit-learn', 'matplotlib'],
      materials: 'The small digits set that ships with scikit-learn: 1,797 pictures of 8 x 8 grey pixels, 10 classes. Load it with load_digits(). No download and no account are needed.',
      requires: ['learn-from-data', 'evaluate-models', 'neural-nets'],
      steps: [
        ['Look at the data', 'Print the number of examples per digit and show 20 pictures with labels. Note which digits look alike to you.'],
        ['Split once', 'Keep 20% as a final test set with a fixed seed, and do not touch it until step 7. Use the other 80% for everything else.'],
        ['Write nearest neighbours', 'Write your own numpy version and check it against scikit-learn on 100 test points. They must agree on most of them.'],
        ['Add the linear classifier', 'Use logistic regression from scikit-learn. Scale the pixels first, and fit the scaler on the training part only.'],
        ['Add the network', 'Write a small PyTorch network with one hidden layer of 64 neurons. Train for up to 50 epochs and plot training and validation loss.'],
        ['Tune with cross-validation', 'Use five-fold cross-validation on the 80% to choose k, the strength of regularisation and the number of epochs. Report mean and spread.'],
        ['Test once', 'Evaluate the three tuned readers on the final test set. Print accuracy and the confusion table of each.'],
        ['Analyse errors', 'Show 12 pictures that the best reader got wrong. Say for each whether a person would also be unsure.'],
      ],
      deliverables: ['A notebook or script that runs from top to bottom', 'A table with cross-validated and final test results for three readers', 'A confusion table and 12 error pictures', 'A recommendation of half a page'],
      expected: 'All three readers reach high accuracy on this small data set, and the differences between them are small compared with the spread between folds. The same pairs of digits are confused by all of them. Your recommendation must say whether the differences are real.',
      rubric: [
        ['Data handling', 20, 'The final test set is separated first, and scalers are fitted on training data only'],
        ['Three readers', 25, 'All three run, and your own nearest neighbour agrees with the library'],
        ['Evaluation', 30, 'Cross-validation gives mean and spread, and the final test is used once'],
        ['Error analysis', 15, 'Wrong pictures and confused pairs are shown and explained'],
        ['Recommendation', 10, 'It states whether differences are larger than the spread, and what is still unknown'],
      ],
      mistakes: ['Choosing the reader by its result on the test set and then reporting that same result. Choose on folds, test once', 'Scaling all data before the split. The test data then influences the training', 'Calling a difference of 0.5 points a win when the folds vary by 2 points'],
      extensions: ['Add a rejection rule: the reader says "unsure" below a confidence and passes the picture to a person. Measure accuracy and the share rejected', 'Draw the pictures that are most unclear for the network', 'Test the readers on your own handwriting, scanned to 8 x 8, and report the drop'],
      documentation: 'State the seeds, the library versions and the exact split. Keep the table of fold results.',
      portfolio: 'Show the comparison table with spreads and the grid of errors with your comments.',
      interview: 'Explain why you used the test set once, and how you decided that two readers are really different.',
    },
  ],
};
