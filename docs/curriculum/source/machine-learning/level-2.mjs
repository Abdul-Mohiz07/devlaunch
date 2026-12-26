export default {
  goal: 'You can train linear and logistic models from scratch, test a whole pipeline without cheating, and choose a metric and a threshold that fit the costs.',
  modules: [
    {
      key: 'gradient-descent',
      title: 'Fit a line step by step with gradient descent',
      why: 'The same few lines train a two-weight line and a network with millions of weights, so this is the one algorithm that you should know by heart.',
      hours: 13,
      after: ['neighbours'],
      objectives: ['Explain a derivative as the slope of the loss', 'Train a linear regression with your own loop', 'Recognize a learning rate that is too small or too large', 'Compare your result with the exact solution of a library'],
      topics: ['Loss functions', 'Derivatives', 'Gradient descent', 'Learning rate', 'Linear regression', 'Mini-batches'],
      terms: {
        'Loss': 'One number that says how wrong a model is. Training makes it smaller.',
        'Derivative': 'How fast a result changes when one input grows a little.',
        'Gradient': 'All derivatives together, one for each weight.',
        'Learning rate': 'The factor that decides how large each training step is.',
        'Convergence': 'The state in which further steps hardly change the weights.',
        'Linear regression': 'A model that predicts a number as a weighted sum plus a constant.',
        'Mini-batch': 'A small random part of the training rows that is used for one step.',
      },
      lesson: [
        ['In which direction should the weight move?', [
          'Take one example: 3 km took 12 minutes, and the model says minutes = w x 3. The squared error (3w - 12) x (3w - 12) is the loss. For w = 2 the loss is 36, for w = 4 it is 0, and for w = 5 it is 9.',
          'The derivative tells you the slope at a point. The program measures it by moving w a tiny bit up and down. At w = 2 the slope is -36: the loss falls when w grows, so raise w. At w = 5 the slope is +18, so lower w. The last column uses the formula 2 x error x input and agrees. Always step against the slope.',
        ], { lang: 'python', code: `
def loss(w):
    return (3 * w - 12) ** 2        # one example: x = 3, truth = 12

def slope(w, h=0.0001):
    return (loss(w + h) - loss(w - h)) / (2 * h)

for w in [2, 5]:
    print(w, loss(w), round(slope(w), 2), 2 * (3 * w - 12) * 3)
` }],
        ['Two weights and five orders', [
          'The full model is minutes = w x km + b, with a weight w and a constant b. The loss is now the mean of the squared errors. Each weight has its own derivative while the other one is held still: 2 x mean(error x km) for w and 2 x mean(error) for b. Together they are the gradient.',
          'The loop starts at zero and repeats: predict, measure the errors, step. The loss falls from 766.8 to 0.68. After 2,000 steps the program has found 4.24 minutes per kilometre plus 9.49 minutes, which is what the exact formula in np.polyfit returns.',
        ], { lang: 'python', code: `
import numpy as np
km = np.array([1.0, 2, 3, 5, 8])
minutes = np.array([14.0, 19, 21, 30, 44])
w, b = 0.0, 0.0
for step in range(2001):
    error = w * km + b - minutes
    if step in (0, 10, 100, 2000):
        print(step, round(w, 2), round(b, 2), round((error ** 2).mean(), 2))
    w = w - 0.02 * 2 * (error * km).mean()
    b = b - 0.02 * 2 * error.mean()
print(np.polyfit(km, minutes, 1).round(2))
` }],
        ['The learning rate decides', [
          'The factor 0.02 is the learning rate. Below, three rates get 50 steps each, and the program prints the final loss. With 0.0001 the model has barely moved. With 0.06 every step jumps over the valley and lands higher on the other side, until the loss has 23 digits.',
          'If a loss grows or becomes nan, divide the rate by 10. If it falls in a slow straight line, multiply the rate by 3. Standardize the columns first: then one rate suits all weights, and far fewer steps are needed.',
        ], { lang: 'python', code: `
import numpy as np
km = np.array([1.0, 2, 3, 5, 8])
minutes = np.array([14.0, 19, 21, 30, 44])
for rate in [0.0001, 0.02, 0.06]:
    w = b = 0.0
    for _ in range(50):
        error = w * km + b - minutes
        w = w - rate * 2 * (error * km).mean()
        b = b - rate * 2 * error.mean()
    print(rate, f"{((w * km + b - minutes) ** 2).mean():.3g}")
` }],
        ['The same loop for ten columns', [
          'With a matrix the loop does not grow. Z @ w predicts all rows, and Z.T @ error collects the derivative of every weight at once. The table holds 442 people with diabetes, ten measurements each, and a score for the progress of the illness one year later.',
          'Our weights agree with those of LinearRegression. The mean absolute error is 43.3 points, and the lazy answer "always the mean" has 65.8. The library uses a direct formula, which is faster here. Gradient descent wins when there are very many weights, or when no formula exists.',
          'With millions of rows, each step uses only a random mini-batch, for example 256 rows. The direction is a little noisy, but the steps are thousands of times cheaper.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
X, y = load_diabetes(return_X_y=True, scaled=False)
Z = (X - X.mean(axis=0)) / X.std(axis=0)
w, b = np.zeros(Z.shape[1]), 0.0
for _ in range(20_000):
    error = Z @ w + b - y
    w -= 0.1 * 2 * Z.T @ error / len(y)
    b -= 0.1 * 2 * error.mean()
exact = LinearRegression().fit(Z, y)
print(X.shape, np.allclose(w, exact.coef_, atol=0.01))
print(round(abs(Z @ w + b - y).mean(), 1), round(abs(y - y.mean()).mean(), 1))
` }],
      ],
      example: 'An engineer sees a training loss of nan after 200 steps. The cause is one column in metres instead of kilometres, whose large values made the usual learning rate far too big.',
      resources: {
        'openstax-calculus': 'Read the parts that introduce the derivative as a rate of change, and solve the exercises on powers and the chain rule.',
        'mml-book': 'Read the parts on partial derivatives and on gradient descent.',
      },
      exercises: [
        ['For the loss (2w - 6) x (2w - 6), calculate the slope at w = 1 and take one step with the learning rate 0.1. Use paper only.', 'The slope is -16, the new w is 2.6, and the loss falls from 16 to 0.64.'],
        ['Find the largest learning rate with which the five orders still converge in 500 steps.', 'It lies between 0.046 and 0.047. Just above it, the loss explodes instead of growing slowly.'],
        ['Standardize km, and repeat the search for the best rate.', 'A rate of 0.4 now reaches the loss 0.684 in fewer than 50 steps.', 'The constant b becomes the mean of the minutes, 25.6.'],
        ['Change the last program so that each step uses 32 random rows. Draw the loss of both versions.', 'The curve of the mini-batches shakes but falls to nearly the same level.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Gradient descent', 'Linear regression', 'Calculus for ML', 'Debugging of training'],
      quiz: [
        { q: 'The loss is (4w - 20) squared. What is its slope at w = 4?', n: -32, tol: 0.001, calc: '2 * (4*4 - 20) * 4', why: 'The error is 16 - 20 = -4. The formula 2 x error x input gives 2 x (-4) x 4 = -32.' },
        { q: 'A weight is 3.0, its slope is 12, and the learning rate is 0.05. What is the weight after one step?', n: 2.4, tol: 0.001, calc: '3.0 - 0.05 * 12', why: 'Step against the slope: 3.0 - 0.05 x 12 = 2.4.' },
        { q: 'The loss of a training run is 12, 40, 900, 51000. What do you change first?', a: ['Make the learning rate smaller', 'Run more steps until the loss comes down again', 'Add more columns, so that the model fits better'], why: 'A growing loss means that each step jumps over the valley. More steps make it worse.' },
        { q: 'Why does the program divide the gradient by the number of rows?', a: ['So that the step size does not depend on the size of the table', 'So that rows with large errors count less than the other rows', 'Because NumPy cannot add up more than a few thousand numbers'], why: 'A sum over twice as many rows would be twice as large, and the learning rate would have to change with every new table.' },
        { q: 'A linear regression says 4.24 minutes per kilometre, learned from orders between 1 and 8 km. Somebody asks for 60 km. What do you answer?', a: ['The model has no evidence for this distance', 'About 264 minutes, because the line continues for ever', 'The model needs a smaller learning rate for long distances'], why: 'The formula gives a number for every input, but nobody has tested it far outside the range of the data.' },
      ],
      projects: ['concrete-strength'],
      completion: ['You can write the training loop for a line from memory', 'Your weights agree with LinearRegression on the diabetes table', 'You scored at least 70% in the assessment'],
      bridge: 'A line can predict any number, even minus five, but many questions need a probability between 0 and 1.',
    },
    {
      key: 'logistic',
      title: 'Turn scores into probabilities with logistic regression',
      why: 'Fraud, illness, payment and clicks are yes-or-no questions, and logistic regression is the first model that most teams try on them.',
      hours: 12,
      after: ['gradient-descent'],
      objectives: ['Explain likelihood with a simple count', 'Calculate a log loss by hand', 'Train logistic regression from scratch', 'Read a weight as a change of the odds'],
      topics: ['Likelihood', 'Log loss', 'Sigmoid', 'Decision boundary', 'Odds', 'More than two classes'],
      terms: {
        'Likelihood': 'The probability of the observed data if a certain model were true.',
        'Logarithm': 'A function that turns products into sums. The code uses the natural logarithm.',
        'Log loss': 'The mean of minus the logarithm of the probability that was given to the true answer.',
        'Sigmoid': 'An S-shaped function that turns any number into a value between 0 and 1.',
        'Odds': 'The probability of yes divided by the probability of no.',
        'Decision boundary': 'The line or surface where the model changes its answer.',
      },
      lesson: [
        ['Which value makes the data most likely?', [
          'Seven of ten small loans were paid back. Which chance p of payment explains this best? For each candidate, multiply the chance of every single result: p for a paid loan, 1 - p for an unpaid one. This product is the likelihood.',
          'It is largest at p = 0.7. That is no surprise, but the idea carries much further: choose the model under which the observed answers are most probable. A product of thousands of small numbers becomes zero in a computer, so people add logarithms instead. The highest log value, -6.11, stands in the same line.',
        ], { lang: 'python', code: `
import numpy as np
paid = np.array([1, 1, 0, 1, 1, 0, 1, 1, 1, 0])     # 7 of 10 paid
for p in [0.5, 0.6, 0.7, 0.8]:
    chance = np.where(paid == 1, p, 1 - p)
    print(p, round(chance.prod(), 5), round(np.log(chance).sum(), 2))
` }],
        ['From a score to a probability', [
          'A weighted sum can be any number. The sigmoid 1 / (1 + e^-z) squeezes it: a score of 0 becomes 0.5, a score of 4 becomes 0.982, and a score of -4 becomes 0.018.',
          'The log loss judges the probability. If the true answer is 1 and the model said 0.9, the loss is 0.11. For 0.5 it is 0.69. For 0.01 it is 4.61, because the model was sure and wrong. A model that knows nothing and always says 0.5 has a log loss of 0.69, so anything above that is worse than silence on balanced data.',
        ], { lang: 'python', code: `
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))

for z in [-4, -1, 0, 1, 4]:
    print(z, round(float(sigmoid(z)), 3))
for truth, p in [(1, 0.9), (1, 0.5), (1, 0.01)]:
    print(truth, p, round(float(-np.log(p)), 2))
` }],
        ['The training loop hardly changes', [
          'The table describes 569 breast tumours. The label 1 means benign, which is harmless. We use only two columns, the mean radius and the mean texture. The model calculates a score, sends it through the sigmoid and compares p with y.',
          'The derivative of the log loss with respect to the score is simply p - y. The gradient therefore looks like the one for the line, only without the factor 2. The loss starts at 0.693, which is the value for "always 0.5", and falls to 0.256. The library finds the same weights.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
X, y = load_breast_cancer(return_X_y=True)
X = X[:, [0, 1]]                       # mean radius and mean texture
Z = (X - X.mean(axis=0)) / X.std(axis=0)
w, b = np.zeros(2), 0.0
for step in range(3001):
    p = 1 / (1 + np.exp(-(Z @ w + b)))
    if step in (0, 100, 3000):
        print(step, round(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)), 3))
    w -= 0.5 * Z.T @ (p - y) / len(y)
    b -= 0.5 * (p - y).mean()
exact = LogisticRegression(C=1e6).fit(Z, y)
print(w.round(2), round(b, 2), exact.coef_.round(2))
` }],
        ['Read the weights with care', [
          'The weight of the radius is -3.72. One typical difference more in radius multiplies the odds of "benign" by e^-3.72, which is about 0.02. The sign is easy to read: larger tumours are less often harmless in this table. The size of a weight can be compared only when the columns are standardized.',
          'If two columns say nearly the same, such as radius and circumference, the model may share the weight between them in any way. One can even become positive. The prediction stays good, but the single weights lose their meaning.',
        ]],
        ['Straight borders and many classes', [
          'The answer changes where the score is 0, and for two columns this is a straight line. If the classes lie in a ring around each other, no straight line helps, and you need new columns or another model.',
          'For more than two classes, the model calculates one score per class, and the softmax function turns them into probabilities that add up to 1. LogisticRegression does this by itself.',
        ]],
      ],
      example: 'Many banks still use logistic regression for credit decisions, because each weight can be shown to a supervisor and turned into points on a scorecard.',
      resources: {
        'islp': 'Read the part on logistic regression in the chapter on classification, and do its lab.',
        'mml-book': 'Look for the part on maximum likelihood estimation when you want the derivation step by step.',
      },
      exercises: [
        ['Calculate on paper the log loss of two predictions: truth 1 with p = 0.8, and truth 0 with p = 0.3.', 'The two losses are 0.223 and 0.357, and the mean is 0.290.', 'For truth 0, use the logarithm of 1 - p.'],
        ['Find the most likely p for 3 payments in 4 loans with a grid from 0.01 to 0.99.', 'The program returns 0.75.'],
        ['Print the accuracy of the two-column model at the limit 0.5 and compare it with the lazy baseline.', 'The model reaches about 0.89 on its own training rows, and always "benign" reaches 0.63.'],
        ['Add the column mean perimeter to the two columns and train again. Compare the weights.', 'The two size columns now have weights near 21 and -26, with opposite signs, although both measure size. The log loss falls from 0.256 to 0.192, so the prediction improved while the weights became unreadable.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Logistic regression', 'Maximum likelihood', 'Log loss', 'Model reading'],
      quiz: [
        { q: 'A logistic model has the constant -2 and the weight 0.5 for the number of late payments. What probability does it give for 6 late payments?', n: 0.731, tol: 0.002, calc: '1 / (1 + exp(-(-2 + 0.5 * 6)))', why: 'The score is -2 + 3 = 1, and the sigmoid of 1 is 0.731.' },
        { q: 'The truth is 0, and the model said p = 0.9 for class 1. What is the log loss of this case?', n: 2.303, tol: 0.01, calc: '-log(1 - 0.9)', why: 'The model gave only 0.1 to the true answer, and -ln(0.1) = 2.303.' },
        { q: 'Model A gives the true class 0.51 in every case. Model B gives it 0.99 in nine cases and 0.0001 in the tenth. Which sentence about the log loss is right?', a: ['B is punished hard for the one confident mistake', 'B has the lower loss, because it is right more often', 'Both have the same loss, because both are mostly right'], why: 'The tenth case alone costs 9.21, which is 0.92 on average over ten cases. A has 0.67 everywhere.' },
        { q: 'A standardized weight for "number of open loans" is 0.7. What does one typical difference more do to the odds of default?', a: ['It multiplies them by about 2', 'It adds 0.7 to the probability', 'It adds 70% to the number of defaults'], why: 'e^0.7 is about 2.01. The change of the probability depends on where the person started.' },
        { q: 'Points of class 1 form a small disc, and class 0 lies in a ring around it. What happens to plain logistic regression on x and y?', a: ['It fails, because no straight line separates them', 'It works after enough steps of gradient descent', 'It works when the learning rate is made small enough'], why: 'The boundary is straight whatever the training does. Adding the squared distance from the centre as a column would solve the task.' },
      ],
      projects: ['call-list'],
      completion: ['Your own loop and the library return the same weights', 'You can say what a log loss of 0.69 means on balanced data', 'You scored at least 70% in the assessment'],
      bridge: 'Both models were measured on rows that they had already seen, so their scores are still too good to believe.',
      replaces: ['ml-m2'],
    },
    {
      key: 'validation',
      title: 'Test the whole pipeline without cheating',
      why: 'A wrong test is worse than no test, because it sends a useless model into production with a good number attached to it.',
      hours: 10,
      after: ['logistic'],
      objectives: ['Use cross-validation and report its spread', 'Put every learned step into one pipeline', 'Choose a split that matches the later use', 'Keep the final test for a single look'],
      topics: ['Cross-validation', 'Pipelines', 'Leakage', 'Grouped rows', 'Train, validation and test'],
      terms: {
        'Cross-validation': 'Split the rows into parts, test on each part once and train on the others.',
        'Fold': 'One of the parts in cross-validation.',
        'Leakage': 'Information reaches the model that it will not have in real use.',
        'Pipeline': 'Several steps, such as scaling and a model, that are trained and used as one object.',
        'Validation set': 'Rows that you use to choose between models.',
        'Grouped split': 'A split that keeps all rows of one person, machine or place on the same side.',
      },
      lesson: [
        ['One split is a lottery', [
          'The same model is trained six times on the diabetes table, and only the random split changes. The score is R², the share of the variation that the model explains, where 1 is perfect and 0 is as good as the mean. It runs from 0.34 to 0.52. Whoever reports only the best split is not lying about the number, but about the model.',
          'Five-fold cross-validation uses every row once for testing. It reports 0.48, with a spread of 0.05 between the folds. If a second model scores 0.49, you have no reason to call it better.',
        ], { lang: 'python', code: `
from sklearn.datasets import load_diabetes
from sklearn.linear_model import Ridge
from sklearn.model_selection import cross_val_score, train_test_split
X, y = load_diabetes(return_X_y=True)
scores = []
for seed in range(6):
    A, B, a, b = train_test_split(X, y, test_size=0.2, random_state=seed)
    scores.append(round(Ridge(alpha=0.1).fit(A, a).score(B, b), 2))
print("six single splits:", scores)
cv = cross_val_score(Ridge(alpha=0.1), X, y, cv=5)
print("five folds:", cv.round(2), "mean", cv.mean().round(2), "+-", cv.std().round(2))
` }],
        ['A model for pure noise', [
          'Here are 100 rows with 5,000 random columns, and the labels are random as well. Nothing can be learned. The first version picks the 20 columns that fit the labels best and then cross-validates. It claims an accuracy of 0.89.',
          'The trick is hidden in the order. The choice of columns has seen all labels, also those of the test folds. The second version puts the choice into a pipeline, so it is repeated inside each fold with training rows only. The result is 0.44, which is chance. The rule is simple: every step that learns something from the data belongs in the pipeline. That includes scaling, filling gaps, choosing columns and balancing classes.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
rng = np.random.default_rng(3)
X, y = rng.normal(size=(100, 5000)), rng.integers(0, 2, 100)   # pure noise
chosen = SelectKBest(f_classif, k=20).fit_transform(X, y)
wrong = cross_val_score(LogisticRegression(), chosen, y, cv=5).mean()
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
right = cross_val_score(pipe, X, y, cv=5).mean()
print(round(wrong, 2), round(right, 2))
` }],
        ['Keep the rows of one person together', [
          'Forty people each gave ten voice recordings. In this simulation the voice says nothing about the illness, but it does identify the person. If recordings of one person land on both sides, the model recognizes the voice and remembers the diagnosis. It scores 0.94.',
          'GroupKFold keeps each person on one side. The score drops to 0.42, no better than chance. Ask who or what repeats in your table: a patient, a shop, a machine, a street.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupKFold, KFold, cross_val_score
rng = np.random.default_rng(0)
patient = np.repeat(np.arange(40), 10)        # 40 people, 10 recordings each
sick = rng.integers(0, 2, 40)[patient]
voice = rng.normal(size=(40, 8))[patient]     # typical for the person only
X = voice + rng.normal(0, 0.3, size=(400, 8))
model = RandomForestClassifier(n_estimators=100, random_state=0)
mixed = cross_val_score(model, X, sick, cv=KFold(5, shuffle=True, random_state=0))
apart = cross_val_score(model, X, sick, cv=GroupKFold(5), groups=patient)
print("rows mixed:", mixed.mean().round(2))
print("people kept apart:", apart.mean().round(2))
` }],
        ['Three parts with three jobs', [
          'Training rows set the weights. Validation rows, or the folds of cross-validation, choose between models and settings. Each choice uses them up a little, because the winner was also lucky. The test rows are opened once, after all choices, and give the number for the report.',
          'Split in the way the model will be used. New customers need a split by customer, and next month needs a split by time. If the test disappoints you and you change the model, that test part has become a validation part, and you need fresh data for the next report.',
        ]],
      ],
      example: 'A hospital model for lung pictures looked excellent until somebody split the data by hospital. It had learned the marks of the different machines, and one hospital simply had more ill patients.',
      resources: {
        'sklearn-pitfalls': 'Read the part on data leakage and rewrite each wrong example into the right one from memory.',
        'sklearn-mooc': 'Do the parts on cross-validation and on the choice of a splitting strategy, including the exercises.',
      },
      exercises: [
        ['Run the noise program with 1,000 rows instead of 100.', 'The wrong version still claims about 0.66, and the right one stays near 0.5. More rows reduce the damage but do not remove the mistake.'],
        ['Write a table with five data sets from your life and the right split for each: random, by group, or by time.', 'For each one you name what repeats, or what lies in the future.'],
        ['Find the mistake: a team fills missing ages with the mean of the whole table and splits afterwards. Rewrite it with SimpleImputer in a pipeline.', 'Your code calls fit only on training rows, and cross_val_score receives the pipeline and the raw table.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Cross-validation', 'Leakage detection', 'scikit-learn pipelines', 'Experimental design'],
      quiz: [
        { q: 'You compare 6 models with 5-fold cross-validation. How many times is a model trained?', n: 30, tol: 0, calc: '6 * 5', why: 'Each model is trained once per fold: 6 x 5 = 30. The final training on all rows would be one more.' },
        { q: 'A table contains 4,000 photos of 200 shops. The model will be used for shops that nobody has photographed yet. How do you split?', a: ['By shop, so that no shop is on both sides', 'At random, because 4,000 photos are enough', 'By photo quality, so that both sides look alike'], why: 'With a random split, the model could recognize a wall or a sign. The question is about new shops, so the test needs new shops.' },
        { q: 'Which step may be done on the whole table before splitting?', a: ['Converting grams to kilograms', 'Filling gaps with the median of the column', 'Choosing the ten columns that fit the label best'], why: 'The conversion uses a fixed number and learns nothing from the data. The median and the choice of columns are learned.' },
        { q: 'Two models score 0.812 and 0.819. The five folds differ by about 0.03. What do you report?', a: ['No clear difference with this data', 'The second is better, because it won on average', 'The first is better, because simple models score lower'], why: 'The gap is much smaller than the spread between folds. Prefer the simpler or cheaper one, or test with more data.' },
        { q: 'After the final test, you change two features, and the test score rises from 0.71 to 0.75. What is 0.75?', a: ['A validation score, probably a little too good', 'The true quality of the model for new customers', 'A test score, because the same rows were used again'], why: 'You chose the change with the help of these rows. For an honest number you need rows that influenced no decision.' },
      ],
      projects: ['concrete-strength', 'call-list'],
      completion: ['All learned steps of your project stand in one pipeline', 'You can explain in one sentence why the noise model claimed 0.89', 'You scored at least 70% in the assessment'],
      bridge: 'You can now measure the gap between known and new rows, and the next module shows what to do about it.',
    },
    {
      key: 'overfitting',
      title: 'See overfitting and stop it',
      why: 'When a score is poor, you must know whether to ask for more data, a larger model or a tighter one, because each costs time and only one helps.',
      hours: 9,
      after: ['validation'],
      objectives: ['Tell overfitting from underfitting by two numbers', 'Read a learning curve and decide what to do next', 'Use ridge and lasso to keep weights small', 'Choose the strength of regularization by cross-validation'],
      topics: ['Model complexity', 'Learning curves', 'Ridge', 'Lasso', 'Irreducible error'],
      terms: {
        'Underfitting': 'The model is too simple, so it is wrong on known rows and on new ones.',
        'Regularization': 'A price for large weights that keeps a model from following accidents.',
        'Ridge': 'Linear regression that also punishes the sum of the squared weights.',
        'Lasso': 'Linear regression that punishes the absolute weights and sets many of them to zero.',
        'Learning curve': 'A drawing of the error for growing numbers of training rows.',
        'Irreducible error': 'The part of the error that no model can remove with the given features.',
      },
      lesson: [
        ['The curve that fits too well', [
          'A solar panel follows a smooth curve over the day, and clouds and the sensor add some noise. We have 20 measurements and fit polynomials, which are curves with more bends for a higher degree. Then we test them on 500 new measurements.',
          'The straight line, degree 1, is poor on both: 65 watts and 82 watts. That is underfitting. Degree 2 has 19 and 21, so it has found the shape. Degree 12 looks best on the known points with 12.5 watts, and is wrong by 900 watts on new ones. It passes close to each point and swings wildly between them.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
rng = np.random.default_rng(2)

def panel_power(n):                       # power of a solar panel over the day
    hour = rng.uniform(6, 18, n)
    watt = 300 * np.sin((hour - 6) / 12 * np.pi) + rng.normal(0, 25, n)
    return hour.reshape(-1, 1), watt

X, y = panel_power(20)
X_new, y_new = panel_power(500)
for degree in [1, 2, 4, 12]:
    m = make_pipeline(StandardScaler(), PolynomialFeatures(degree), LinearRegression())
    m.fit(X, y)
    old, new = abs(m.predict(X) - y).mean(), abs(m.predict(X_new) - y_new).mean()
    print(f"degree {degree:2}: known {old:5.1f} W   new {new:6.1f} W")
` }],
        ['Would more data help?', [
          'A learning curve answers this before you pay for labels. Two decision trees read digits, one with only three levels of questions and one without a limit. The small tree has 0.47 on known and 0.44 on new rows. Both numbers meet at a low level, so more data is wasted on it. It needs a richer model or better features.',
          'The full tree is perfect on known rows, and its score on new rows climbs from 0.54 to 0.73 to 0.81. The gap is still open and shrinking. Here more rows, or a method that calms the model, will pay.',
        ], { lang: 'python', code: `
from sklearn.datasets import load_digits
from sklearn.model_selection import learning_curve
from sklearn.tree import DecisionTreeClassifier
X, y = load_digits(return_X_y=True)
for name, depth in [("small tree", 3), ("full tree", None)]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0)
    sizes, old, new = learning_curve(tree, X, y, train_sizes=[100, 400, 1400],
                                     cv=5, shuffle=True, random_state=0)
    for n, a, b in zip(sizes, old.mean(axis=1), new.mean(axis=1)):
        print(f"{name:10} {n:5} rows  known {a:.2f}  new {b:.2f}")
` }],
        ['Make large weights expensive', [
          'Now 50 rows have 40 columns, and only the first two matter. Their true weights are 3 and -2. Plain regression spreads weight over all 40 columns and has an error of 3.62. Ridge adds alpha times the sum of squared weights to the loss. With alpha = 20 the error is 2.45, although the two good weights became too small. With 2,000 everything shrinks to nearly zero, and the model is useless again.',
          'Lasso uses absolute values instead. This sets 32 of the 40 weights to exactly zero, and the error falls to 1.72. The noise alone causes 1.56, and no model can get below that for long.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import Lasso, LinearRegression, Ridge
rng = np.random.default_rng(1)

def data(n):
    X = rng.normal(size=(n, 40))          # 38 of the 40 columns are useless
    return X, 3 * X[:, 0] - 2 * X[:, 1] + rng.normal(0, 2, n)

X, y = data(50)
X_new, y_new = data(2000)
for m in [LinearRegression(), Ridge(alpha=20), Ridge(alpha=2000), Lasso(alpha=0.4)]:
    m.fit(X, y)
    error = abs(m.predict(X_new) - y_new).mean()
    zeros = (m.coef_ == 0).sum()
    print(f"{str(m):18} {m.coef_[:2].round(1)} zeros {zeros:2} error {error:.2f}")
print("noise alone", round(abs(y_new - 3 * X_new[:, 0] + 2 * X_new[:, 1]).mean(), 2))
` }],
        ['A short plan for a poor score', [
          'Compare the known and the new score first. Both bad: give the model more freedom, better features, or a weaker penalty. Known good and new bad: collect rows, remove columns, or raise the penalty. Both good, but the product still fails: the test does not look like real use.',
          'Standardize before ridge or lasso, because the penalty compares the weights with each other. Choose alpha from a wide grid such as 0.01, 0.1, 1, 10 and 100 by cross-validation. In LogisticRegression, the setting C works the other way round: a small C means a strong penalty.',
        ]],
      ],
      example: 'A team planned to pay for 50,000 more labels. The learning curve had been flat since 8,000 rows, so they spent the money on a second sensor instead and halved the error.',
      resources: {
        'islp': 'Read the chapter on linear model selection and regularization, and do the ridge and lasso part of its lab.',
        'sklearn-mooc': 'Do the module on overfitting and underfitting with validation curves and learning curves.',
      },
      exercises: [
        ['Run the solar program with 200 instead of 20 measurements.', 'Degree 12 is now close to degree 2 on new data, and degree 1 stays bad. More data repairs overfitting but not underfitting.'],
        ['Add a ridge penalty to the polynomial of degree 12 and try alpha from 0.001 to 100.', 'At least one alpha brings the error on new data below 40 watts.', 'Replace LinearRegression() by Ridge(alpha=...).'],
        ['Draw the learning curve of your nearest-neighbour digit reader.', 'You wrote one sentence that says whether 5,000 more pictures would be worth paying for, and which part of the curve shows it.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      skills: ['Regularization', 'Learning curves', 'Bias and variance', 'Model diagnosis'],
      quiz: [
        { q: 'A model has an error of 4% on known rows and 19% on new rows. A colleague has an error of 17% and 18%. Which advice fits?', a: ['Calm the first model and enlarge the second', 'Enlarge the first model and calm the second', 'Collect more rows for both, because both are near 18%'], why: 'The first one has a wide gap, which is overfitting. The second one is equally bad on known rows, which is underfitting.' },
        { q: 'What happens to the ridge weights when alpha grows from 1 to 1,000,000?', a: ['They shrink towards zero', 'They grow until the training error is zero', 'Most of them become exactly zero, and the others stay'], why: 'A higher price for weights makes them smaller. Exact zeros are typical for lasso, not for ridge.' },
        { q: 'Ridge loss: the sum of squared errors is 120, the weights are 3 and -4, and alpha is 2. What is the total?', n: 170, tol: 0, calc: '120 + 2 * (3**2 + (-4)**2)', why: 'The penalty is 2 x (9 + 16) = 50, and 120 + 50 = 170.' },
        { q: 'The learning curve has been flat for the last 20,000 rows, and both scores are equal. What will 20,000 more rows bring?', a: ['Almost nothing', 'About the same gain as the first 20,000', 'A smaller training error, but no other change'], why: 'Both curves have met. A richer model or new features can help, and more of the same rows cannot.' },
        { q: 'You raise C in LogisticRegression from 0.01 to 100. What did you do?', a: ['You weakened the penalty', 'You strengthened the penalty', 'You changed the limit between the two classes'], why: 'C is the inverse of the penalty strength. A large C lets the weights grow.' },
      ],
      projects: ['concrete-strength'],
      completion: ['You can sketch the known and the new error for a growing model', 'You chose a penalty by cross-validation and not by feeling', 'You scored at least 70% in the assessment'],
      bridge: 'You can train a model that holds on new rows; now decide what "good" means when mistakes have different prices.',
    },
    {
      key: 'thresholds',
      title: 'Choose a metric and a threshold that fit the costs',
      why: 'A model returns a score, but somebody must decide where the alarm starts, and this choice often matters more than the choice of the model.',
      hours: 10,
      after: ['logistic', 'validation'],
      objectives: ['Calculate precision and recall from counts', 'Explain why ROC AUC looks good on rare cases', 'Set a threshold from the price of each mistake', 'Choose between absolute and squared error'],
      topics: ['Confusion matrix', 'Precision and recall', 'ROC AUC and average precision', 'Cost-based threshold', 'MAE and RMSE'],
      terms: {
        'Confusion matrix': 'The four counts of right and wrong alarms and right and wrong silences.',
        'Precision': 'The share of alarms that were right.',
        'Recall': 'The share of real cases that were found.',
        'Threshold': 'The score from which the system acts.',
        'ROC AUC': 'The chance that a random positive case gets a higher score than a random negative one.',
        'Average precision': 'The mean precision over all levels of recall, which reacts to false alarms on rare cases.',
        'RMSE': 'The root of the mean squared error, which punishes large errors more.',
      },
      lesson: [
        ['Two questions about every alarm', [
          'Twelve payments are sorted by the score of a model, and four of them are fraud. Each alarm costs a check by a person. Precision asks: how many alarms were right? Recall asks: how many frauds did we catch?',
          'At the limit 0.85 there are two alarms, both right, but half of the frauds escape. At 0.35 every fraud is found, and half of the eight alarms are false. The model did not change at all. Moving the limit trades one kind of mistake for the other, so a single pair of numbers never describes a model completely.',
        ], { lang: 'python', code: `
import numpy as np
score = np.array([.95, .90, .80, .70, .60, .55, .40, .35, .30, .20, .15, .10])
fraud = np.array([1,   1,   0,   1,   0,   0,   1,   0,   0,   0,   0,   0])
for limit in [0.85, 0.65, 0.35]:
    alarm = score >= limit
    tp, fp = (alarm & (fraud == 1)).sum(), (alarm & (fraud == 0)).sum()
    precision, recall = tp / (tp + fp), tp / fraud.sum()
    print(limit, "alarms", alarm.sum(), f"precision {precision:.2f} recall {recall:.2f}")
` }],
        ['Good numbers for a rare case', [
          'Next, only 1% of 10,000 test payments are fraud. The accuracy of 0.993 sounds perfect, but "never fraud" reaches 0.99. The ROC AUC of 0.96 says that a fraud almost always scores higher than an honest payment.',
          'Average precision is only 0.59. With 9,900 honest payments, even a small share of them fills the list of alarms. For rare cases, report average precision, or the precision among the first 100 alarms if 100 is what your team can check.',
        ], { lang: 'python', code: `
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import train_test_split
X, y = make_classification(40_000, n_features=12, n_informative=5, weights=[0.99],
                           class_sep=1.1, flip_y=0, random_state=4)
A, B, a, b = train_test_split(X, y, stratify=y, random_state=0)
p = LogisticRegression(max_iter=1000).fit(A, a).predict_proba(B)[:, 1]
print("accuracy:", round(((p > 0.5) == b).mean(), 3), " never:", round(1 - b.mean(), 3))
print("ROC AUC:", round(roc_auc_score(b, p), 2))
print("average precision:", round(average_precision_score(b, p), 2))
MISS, CHECK = 5000, 200          # rupees: a missed fraud, a check by a person
for limit in [0.5, 0.2, 0.04, 0.01]:
    alarm = p >= limit
    cost = MISS * ((~alarm) & (b == 1)).sum() + CHECK * alarm.sum()
    print(limit, alarm.sum(), "checks, cost", f"{cost:,}")
` }],
        ['Let the prices set the limit', [
          'A missed fraud costs 5,000 rupees and a check costs 200. Check a payment when the expected loss is larger than the cost of the check: p x 5,000 > 200, so p > 0.04. The last lines of the program confirm it. The usual limit 0.5 costs 328,000 rupees, and the limit 0.04 costs 191,200.',
          'This calculation needs probabilities that mean what they say. A later module shows how to test and repair them. If your team can check only 100 cases a day, the capacity sets the limit instead: take the 100 highest scores.',
        ]],
        ['Numbers have prices too', [
          'Two models predict delivery times for four orders. Model A is wrong by 2 minutes each time. Model B is exact three times and wrong by 8 minutes once. The mean absolute error (MAE) is 2.0 for both. The root mean squared error (RMSE) is 2.0 for A and 4.0 for B, because squaring makes one large error count more.',
          'Choose RMSE when one large miss hurts more than many small ones, for example in power supply. Choose MAE when every minute costs the same, or when a few strange labels must not rule the training. Look at the mean error with its sign as well: a model that is always 2 minutes too early disappoints every customer.',
        ]],
        ['Write the metric down first', [
          'Agree on one main metric, one limit that must hold, and the smallest gain that is worth a launch. For example: "highest recall with at most 300 checks a day, at least 5 points better than the rules". If you choose the metric after the results, you will find one that praises your model.',
        ]],
      ],
      example: 'A wallet app moved the limit of an old fraud model from 0.5 to the value that the prices suggested. The losses fell in the first month, while the new model was still in development.',
      resources: {
        'sklearn-mooc': 'Do the module on evaluating model performance, with the parts on classification and regression metrics.',
        'islp': 'Reread the comparison of error types and the ROC curve in the chapter on classification.',
      },
      exercises: [
        ['For the twelve payments, calculate precision and recall at the limit 0.55 by hand.', 'There are 6 alarms with 3 frauds, so precision is 0.50 and recall is 0.75.'],
        ['Calculate the ROC AUC of the twelve payments by counting pairs of one fraud and one honest payment.', '28 of 32 pairs are in the right order, so the value is 0.875. roc_auc_score agrees.', 'The fraud with 0.40 beats only five of the eight honest payments.'],
        ['Change the price of a check to 1,000 rupees. Calculate the new limit first, then test five limits with the program.', 'The formula gives 0.2. Between 0.1 and 0.4 the cost hardly changes, and at 0.05 it is clearly higher. The exact limit matters less than the right region.'],
        ['Write the metric sentence for a model that predicts how many loaves a bakery needs.', 'It names one main metric, a second limit and the smallest useful gain, and it says whether too many or too few loaves cost more.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Metrics', 'Threshold selection', 'Cost analysis', 'Rare events'],
      quiz: [
        { q: 'A system raised 80 alarms, and 60 were right. It missed 40 real cases. What is the recall?', n: 0.6, tol: 0.001, calc: '60 / (60 + 40)', why: 'There were 60 + 40 = 100 real cases, and 60 were found. The precision would be 60 / 80 = 0.75.' },
        { q: 'A missed machine failure costs 90,000 rupees and an inspection 4,500. From which failure probability on is an inspection worth it?', n: 0.05, tol: 0.0005, calc: '4500 / 90000', why: 'Inspect when p x 90,000 > 4,500, so p > 0.05.' },
        { q: 'A model for a disease that affects 1 in 1,000 people has a ROC AUC of 0.97. Which statement is safe?', a: ['It ranks ill people above healthy ones very often', 'About 97% of its alarms are ill people', 'It is right for 97% of all people who are tested'], why: 'ROC AUC compares pairs. The share of right alarms is precision, and with such a rare disease it can still be very low.' },
        { q: 'Raising the threshold of a working spam filter usually has which effect?', a: ['Fewer false alarms and more missed spam', 'More false alarms and fewer missed spam mails', 'Fewer mistakes of both kinds at the same time'], why: 'Only mails with a very high score are blocked now. Both kinds of mistakes fall together only with a better model.' },
        { q: 'A model for electricity demand is usually off by little, but sometimes by a lot, and those days cost a fortune. Which metric do you optimize?', a: ['RMSE, because it reacts to large errors', 'MAE, because it treats all errors in the same way', 'Accuracy, because it counts how often the model is right'], why: 'Squaring gives large errors more weight. Accuracy does not fit a prediction of numbers.' },
      ],
      projects: ['call-list'],
      completion: ['Your project states a main metric before the first model', 'You can derive a threshold from two prices', 'You scored at least 70% in the assessment'],
      bridge: 'You know how to train and judge simple models; the next level gives them better inputs and stronger competitors.',
    },
  ],
  projects: [
    {
      key: 'concrete-strength',
      title: 'Predict the strength of concrete with your own gradient descent',
      hours: 18,
      problem: 'A laboratory wants a first estimate of the strength of a concrete mixture before the test sample is broken. Write linear regression with a ridge penalty yourself, find features that a civil engineer would suggest, and prove the error on mixtures that the model has never seen.',
      useCase: 'Factories save material and waiting time when they can rank candidate mixtures before testing the best ones.',
      skills: ['Gradient descent', 'Regularization', 'Grouped validation', 'Feature ideas from the subject'],
      tools: ['python', 'git', 'jupyterlab'],
      materials: 'The Concrete Compressive Strength data of the UCI Machine Learning Repository, free: 1,030 samples with 8 inputs (cement, slag, fly ash, water, superplasticizer, coarse and fine aggregate, age in days) and the strength in MPa. The Excel file is far below 1 MB.',
      requires: ['gradient-descent', 'validation', 'overfitting'],
      steps: [
        ['Read about the columns', 'Write one sentence about each of the 8 inputs. Find out why engineers talk about the ratio of water to cement and why age matters less after four weeks.'],
        ['Find the repeated mixtures', 'The same mixture was often tested at several ages. Build a group number from the seven ingredient columns and count the groups and the exact doubles.'],
        ['Split by mixture', 'Hold back 20% of the groups as the test. Use 5-fold GroupKFold on the rest for every decision.'],
        ['Write the model', 'Create a class with fit and predict that uses gradient descent, standardization inside fit and a ridge penalty without punishing the constant. Stop when the loss changes by less than 0.0001.'],
        ['Prove that it is right', 'Compare your weights with Ridge from scikit-learn on the same data. State in a comment how your alpha and theirs are related.'],
        ['Add features from the subject', 'Add the logarithm of the age and the ratio of water to cement. Measure the gain of each one alone and of both together with cross-validation.'],
        ['Choose the penalty', 'Try alpha on a grid from 0.001 to 100, draw the error of the known and the new folds, and choose one value.'],
        ['Test once and look at the rest', 'Report MAE and RMSE in MPa on the held-back mixtures. Draw the errors against the prediction and against the age, and describe where the model is weak.'],
      ],
      deliverables: ['A module with your ridge class and at least five tests', 'A notebook or script with the feature comparison', 'A figure of the errors against the age', 'A one-page report for an engineer who does not program'],
      expected: 'With the raw columns, the mean absolute error is roughly 8 MPa. The logarithm of the age removes a large part of it, often a quarter or more. A random split looks better than the split by mixture, and the report shows both numbers.',
      rubric: [
        ['Correct algorithm', 30, 'The weights agree with the library to three digits, and the relation between the two alphas is explained'],
        ['Honest validation', 25, 'No mixture appears on both sides, and the test groups were used once'],
        ['Useful features', 25, 'Each new feature has a reason from the subject and a measured gain'],
        ['Report', 20, 'The error is given in MPa, the weak areas are named, and the limits of use are clear'],
      ],
      mistakes: ['Punishing the constant b: the predictions are then too low on average, so leave b out of the penalty', 'Splitting rows at random: the same mixture at 7 and at 28 days gives the answer away', 'Forgetting that the loss is a mean: alpha then has another size than in scikit-learn, where the squared errors are summed'],
      extensions: ['Replace full gradient descent by mini-batches and compare the time to the same loss', 'Predict an interval by training one model on each of 200 bootstrap samples of the mixtures'],
      documentation: 'Include the group rule, the grid, the seed and the versions of the packages, so that another person gets the same table.',
      portfolio: 'Show the figure "random split against split by mixture". It proves in one look that you test the way the model will be used.',
      interview: 'Explain the gradient of the penalty on a whiteboard, and tell what the logarithm of the age has to do with the hardening of concrete.',
      safety: 'The predictions are for learning only. Concrete for a real structure must be tested and approved by qualified engineers.',
    },
    {
      key: 'call-list',
      title: 'Choose the thousand customers whom a bank should call',
      hours: 18,
      problem: 'A bank can call 1,000 of its next customers to offer a savings contract. Rank the customers by their chance of saying yes, find the column that must not be used, and show how much the ranked list earns compared with calling at random.',
      useCase: 'Call centres, repair teams and tax offices all have more cases than people, and a ranked list decides where the hours go.',
      skills: ['Logistic regression', 'Leakage detection', 'Ranking metrics', 'Cost calculation'],
      tools: ['python', 'jupyterlab', 'git'],
      materials: 'The Bank Marketing data of the UCI Machine Learning Repository, free: the file bank-full.csv has 45,211 customers, 16 inputs and the label y, separated by semicolons and ordered by date from 2008 to 2010. About 12% said yes.',
      requires: ['logistic', 'validation', 'thresholds'],
      steps: [
        ['State the decision', 'Write one page: what one row is, when the ranking is made, which prices you assume. Use 60 rupees for a call and 900 rupees for a contract, and mark them as assumptions.'],
        ['Check every column in time', 'Go through all 16 inputs and note whether the bank knows them before the call. One of them, the length of the call, is known only afterwards. Decide also about the number of contacts in this campaign.'],
        ['Split by order', 'Use the first 60% of the rows for training, the next 20% for choices and the last 20% for the test. Compare the share of yes in the three parts.'],
        ['Set the baselines', 'Calculate the profit of calling 1,000 customers at random, and of one simple rule, such as customers who said yes in an earlier campaign.'],
        ['Build the pipeline', 'Encode the text columns with OneHotEncoder, standardize the numbers and train LogisticRegression in one pipeline. Choose C on the second part.'],
        ['Measure the list', 'Report average precision, the share of yes among the first 1,000, and the profit. Draw the profit for lists from 100 to 9,000 customers.'],
        ['Show the forbidden version', 'Train once with the length of the call and put the wonderful score next to the honest one, clearly marked as leakage.'],
        ['Recommend', 'Say in half a page whom to call, how many, what it should earn, and what could make the result worse next year.'],
      ],
      deliverables: ['The table of all columns with "known before the call: yes or no"', 'A script that writes the ranked list as a CSV file', 'The profit curve with the random line', 'The half-page recommendation'],
      expected: 'The honest model finds clearly more contracts among 1,000 calls than a random list, and the version with the call length looks far better still. The share of yes is not constant over time, so the three parts have different baselines.',
      rubric: [
        ['Decision and prices', 20, 'Row, moment, prices and the size of the list are stated before the first model'],
        ['Leakage check', 30, 'Every column has a decision with a reason, and the effect of the forbidden column is measured'],
        ['Evaluation', 30, 'The test is later in time than the training, and the profit is compared with two baselines'],
        ['Recommendation', 20, 'A manager can act on it, and the changing share of yes is mentioned as a risk'],
      ],
      mistakes: ['Shuffling the rows: the file is ordered by date, so a random split mixes the crisis years and hides the change', 'Treating the value -1 in pdays as a number of days: it means that the customer was never contacted before', 'Reporting accuracy: with 12% yes, the answer "nobody" already reaches 0.88 on average'],
      extensions: ['Replace the fixed prices by three scenarios and show whether the size of the best list changes', 'Rank with nearest neighbours as well, and count how many customers appear in both lists'],
      documentation: 'Keep the assumptions in one configuration file, and print them at the top of every result.',
      portfolio: 'Lead with the profit curve in rupees and put the metric names into the appendix.',
      interview: 'Tell the story of the forbidden column: how you noticed it, how much it improved the score, and why you threw it out.',
      safety: 'Use only the published data. For real customers, calls need their consent, and age or marital status may be protected by law as reasons for a decision.',
    },
  ],
};
