export default {
  goal: 'You can build features safely, explain and train tree ensembles, tune them within a budget, and deliver probabilities that hold for rare cases.',
  modules: [
    {
      key: 'features',
      title: 'Turn raw columns into features a model can use',
      why: 'On tables, a good column often brings more than a better algorithm, and a careless one brings leakage or a crash in production.',
      hours: 13,
      after: ['validation', 'overfitting'],
      objectives: ['Handle gaps, categories and numbers in one pipeline', 'Encode a column with thousands of categories without leaking the label', 'Express time, ratios and skewed amounts in a useful form', 'Keep training and serving calculations identical'],
      topics: ['ColumnTransformer', 'One-hot encoding', 'Target encoding', 'Missing indicators', 'Cyclic time', 'Logarithms and ratios'],
      terms: {
        'One-hot encoding': 'One column of 0 and 1 for each category.',
        'Imputation': 'Filling an empty cell with a learned value, such as the mean.',
        'Missing indicator': 'An extra column that says whether the value was missing.',
        'Target encoding': 'Replacing a category by the mean label of its rows.',
        'Cardinality': 'The number of different values in a column.',
        'Training-serving skew': 'The same feature is calculated differently in training and in live use.',
      },
      lesson: [
        ['One object that prepares and predicts', [
          'Six flats have an area, a city and a rent in thousand rupees. One area is missing. A linear model needs numbers without gaps, so each kind of column gets its own path. ColumnTransformer joins the paths.',
          'The first output rows show the result: scaled area, a flag for "was missing", then one column for each city. The third flat has the mean area, so its value is 0, but the flag is raised. A gap can carry information, because an owner who hides the area may have a reason.',
          'The new flat in Quetta has no area and an unknown city. The pipeline still answers. With handle_unknown="ignore", all city columns are 0. Test such a row in every project, because production will send one.',
        ], { lang: 'python', code: `
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
flats = pd.DataFrame({
    "area": [45, 80, None, 120, 60, 95],
    "city": ["Lahore", "Multan", "Lahore", "Karachi", "Multan", "Karachi"],
    "rent": [30, 35, 52, 90, 27, 72]})                 # thousand rupees
number = make_pipeline(SimpleImputer(add_indicator=True), StandardScaler())
category = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
prepare = make_column_transformer((number, ["area"]), (category, ["city"]))
model = make_pipeline(prepare, Ridge(alpha=0.1))
model.fit(flats[["area", "city"]], flats["rent"])
print(prepare.fit_transform(flats).round(1)[:3])
new = pd.DataFrame({"area": [70, None], "city": ["Lahore", "Quetta"]})
print(model.predict(new).round(0))
` }],
        ['A thousand shops in one column', [
          'One-hot encoding of 1,000 shops makes 1,000 thin columns. Target encoding uses one: the mean label of the shop. But each row then helps to calculate its own feature.',
          'In the program the labels are coin flips. On its own training rows, the naive mean reaches a ROC AUC of 0.82. On new rows it has 0.50, which is worthless. A model would trust this column more than any honest one. TargetEncoder calculates the value of each row from the other folds, and the false signal disappears: 0.49 is chance again. It also pulls shops with few rows towards the general mean.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import KFold, train_test_split
from sklearn.preprocessing import TargetEncoder
rng = np.random.default_rng(0)
shop = rng.integers(0, 1000, 4000).reshape(-1, 1)       # about 4 rows per shop
y = rng.integers(0, 2, 4000)                            # returns are pure chance
A, B, a, b = train_test_split(shop, y, random_state=0)
means = {s: a[A[:, 0] == s].mean() for s in np.unique(A)}
known = [means[s] for s in A[:, 0]]
new = [means.get(s, 0.5) for s in B[:, 0]]
print("naive, training rows:", round(roc_auc_score(a, known), 2))
print("naive, new rows:", round(roc_auc_score(b, new), 2))
encoder = TargetEncoder(cv=KFold(5, shuffle=True, random_state=0))
safe = encoder.fit_transform(A, a)[:, 0]
print("cross-fitted, training rows:", round(roc_auc_score(a, safe), 2))
` }],
        ['Give numbers their real meaning', [
          'On paper, 23:00 and midnight are 23 apart, while midnight and noon are 12 apart. Place the hour on a circle with sine and cosine. The distances become 0.26 and 2.0, as they should be. Trees need this less than linear models and neighbours do.',
          'Incomes of 20,000, 40,000 and 2,000,000 become 4.3, 4.6 and 6.3 after a logarithm, so one rich customer no longer rules the scale. Ratios often say more than their parts: debt divided by income, or price divided by area. Before you divide, decide what a zero below the line should give.',
        ], { lang: 'python', code: `
import numpy as np
hour = np.array([23, 0, 12])
angle = 2 * np.pi * hour / 24
clock = np.column_stack([np.sin(angle), np.cos(angle)])
print(abs(hour[0] - hour[1]), abs(hour[1] - hour[2]))
print(np.linalg.norm(clock[0] - clock[1]).round(2),
      np.linalg.norm(clock[1] - clock[2]).round(2))
print(np.log10([20_000, 40_000, 2_000_000]).round(1))
` }],
        ['Calculate every feature once', [
          'In training, "orders in the last 7 days" comes from a nightly SQL query. In the app, another team writes it in another language and counts today as well. Nothing crashes, and the predictions become quietly worse. This is training-serving skew.',
          'Use the same function for both, or store the feature values that the live system used and train on those. Give every feature an owner, a unit, and a sentence that says when it is known.',
        ]],
      ],
      example: 'A lender replaced income and instalment by one ratio, instalment divided by income. The simple model with this column beat the complicated one without it.',
      resources: {
        'sklearn-mooc': 'Do the parts on categorical variables and on using numerical and categorical columns together.',
        'sklearn-pitfalls': 'Read about inconsistent preprocessing and compare it with training-serving skew.',
      },
      exercises: [
        ['Repeat the shop program with 100 shops instead of 1,000.', 'The naive value on training rows falls to about 0.59, because every shop now has about 30 rows. The danger grows with the cardinality.'],
        ['Add the feature "rooms" with one gap to the flats and extend the pipeline.', 'The prepared table has two more columns, and a new flat with both numbers missing still gets a prediction.'],
        ['Place the seven weekdays on a circle and calculate the distances Sunday to Monday and Sunday to Wednesday.', 'The first distance is 0.87 and the second 1.95.', 'Use 7 in place of 24.'],
        ['For five features of your own project, write the owner, the unit and the moment when the value is known.', 'At least one feature turns out to be late, unclear or calculated in two places, and you wrote down the repair.'],
      ],
      tools: ['python', 'jupyterlab', 'postgresql'],
      skills: ['Feature engineering', 'Categorical encoding', 'Preprocessing pipelines'],
      quiz: [
        { q: 'A table has 3 numeric columns, one column with 5 cities and one with 12 months. How many columns remain after one-hot encoding both categories?', n: 20, tol: 0, calc: '3 + 5 + 12', why: '3 numeric columns stay, and the categories give 5 and 12 columns: 20 in total.' },
        { q: 'A column with 40,000 customer numbers is target-encoded with plain means. The training score jumps, and the validation score falls. Why?', a: ['Each row helped to build its own feature', 'The encoder cannot work with more than 10,000 values', 'The means are too large and must be standardized first'], why: 'With one or two rows per customer, the mean is almost the label itself. Cross-fitting removes the row from its own mean.' },
        { q: 'In 15% of the loan requests, the employer is missing. What do you try first?', a: ['A category "missing", so that the model can use the gap', 'Deleting these rows from training and refusing them in use', 'Filling in the most frequent employer without any mark'], why: 'The gap may be related to the risk, and live requests will have it too. Filling without a mark destroys this information.' },
        { q: 'A linear model gets the month as a number from 1 to 12. What does it assume?', a: ['Each month adds the same amount as the one before', 'December and January are neighbours, as in a real year', 'Every month has its own effect, whatever the number is'], why: 'One weight times the number is a straight line over the year. One-hot columns or a circle remove this assumption.' },
        { q: 'The offline test is excellent, but the live predictions are poor from the first hour on. What do you compare first?', a: ['The feature values of the same case in both systems', 'The learning rates of the last three training runs', 'The accuracy of this week with that of last month'], why: 'A fault from the first hour is rarely drift. Take one case and compare the stored live features with those that the training code calculates.' },
      ],
      projects: ['fraud-alerts'],
      completion: ['One pipeline object takes raw columns and returns predictions', 'A row with an unknown category and a gap does not crash it', 'You scored at least 70% in the assessment'],
      bridge: 'You have shaped the columns for linear models; trees read raw columns in another way, and they are the main tool for tables.',
    },
    {
      key: 'trees',
      title: 'Grow a decision tree from scratch',
      why: 'Forests and boosting, which win on most tables, are made of trees, and their settings make sense only when you know how a tree grows.',
      hours: 12,
      after: ['validation', 'overfitting'],
      objectives: ['Calculate the Gini impurity of a group', 'Search for the best question over all columns', 'Grow a tree with a recursive function', 'Control the size of a tree'],
      topics: ['Gini impurity', 'Split search', 'Recursion', 'Leaves', 'Tree size', 'Limits of greedy search'],
      terms: {
        'Node': 'A place in the tree where one question is asked.',
        'Leaf': 'An end of the tree that holds the answer.',
        'Gini impurity': 'How mixed a group is: 0 for one class only, 0.5 for an even mix of two.',
        'Split': 'One column and one limit that divide the rows into two groups.',
        'Recursion': 'A function that calls itself for a smaller part of the problem.',
        'Greedy': 'Taking the best step now, without planning for later steps.',
      },
      lesson: [
        ['Measure how mixed a group is', [
          'Eight people took a loan, and four did not pay it back. If you draw two of them at random, with replacement, how often do they differ? For a share p of one class, this is 2 x p x (1 - p). It is 0.5 for our group and 0 for a group with one class only. This number is the Gini impurity.',
          'A good question divides the people into two groups that are less mixed. The program tries each value of each column as a limit. The winner is "late payments <= 1". Five people go left, and one of them failed to pay: 2 x 0.2 x 0.8 = 0.32. The other three all failed: 0. The weighted mean is 5/8 x 0.32 = 0.2, much less than 0.5. No question about income does better.',
        ], { lang: 'python', code: `
import numpy as np

def gini(y):
    return 2 * y.mean() * (1 - y.mean())

def best_split(X, y):
    best = (gini(y), None, None)
    for c in range(X.shape[1]):
        for limit in np.unique(X[:, c])[:-1]:
            left = X[:, c] <= limit
            mixed = left.mean() * gini(y[left]) + (~left).mean() * gini(y[~left])
            if mixed < best[0]:
                best = (mixed, c, limit)
    return best

#             income (thousand), late payments
X = np.array([[20, 0], [25, 3], [30, 1], [45, 0], [50, 4], [60, 0], [70, 2], [90, 0]])
y = np.array([0, 1, 0, 1, 1, 0, 1, 0])           # 1 = not paid back
mixed, column, limit = best_split(X, y)
print(round(gini(y), 2), "->", round(mixed, 2), " column", column, " limit", limit)
` }],
        ['Repeat the question in each group', [
          'The function grow finds the best question, divides the rows and calls itself for both parts. It stops when the depth is used up or when no question helps. A leaf stores the share of class 1. The function answer walks from the top to a leaf.',
          'On the tumour table, a single question is right for 88.8% of the 143 test rows. Four levels reach 91.6%. The model is 25 lines long, and you wrote it yourself. scikit-learn sorts each column once and is far faster, but it follows the same plan.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

def gini(y):
    return 2 * y.mean() * (1 - y.mean())

def grow(X, y, depth):
    best = (gini(y), None, None)
    for c in range(X.shape[1] if depth > 0 else 0):
        for t in np.unique(X[:, c])[:-1]:
            left = X[:, c] <= t
            mixed = left.mean() * gini(y[left]) + (~left).mean() * gini(y[~left])
            if mixed < best[0]:
                best = (mixed, c, t)
    _, c, t = best
    if c is None:
        return float(y.mean())                    # a leaf: the share of class 1
    left = X[:, c] <= t
    return c, t, grow(X[left], y[left], depth - 1), grow(X[~left], y[~left], depth - 1)

def answer(tree, x):
    while isinstance(tree, tuple):
        c, t, low, high = tree
        tree = low if x[c] <= t else high
    return tree

X, y = load_breast_cancer(return_X_y=True)
A, B, a, b = train_test_split(X, y, stratify=y, random_state=0)
for depth in [1, 4]:
    tree = grow(A, a, depth)
    hits = [(answer(tree, x) > 0.5) == truth for x, truth in zip(B, b)]
    print("depth", depth, round(np.mean(hits), 3))
` }],
        ['How large should the leaves be?', [
          'A tree without a limit asks until each leaf is pure. The setting min_samples_leaf demands a minimum number of rows per leaf. With 1, the tree has 149 leaves and knows all training rows, but only 0.81 of the new ones. With 25 it has 27 leaves and reaches 0.88. With 400 a single question is left, and the score is 0.80.',
          'This is the same hill that you saw with k in nearest neighbours. A minimum leaf size is easy to explain, too: "every answer rests on at least 25 cases".',
        ], { lang: 'python', code: `
from sklearn.datasets import make_moons
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier
X, y = make_moons(1000, noise=0.35, random_state=0)
for leaf in [1, 5, 25, 100, 400]:
    tree = DecisionTreeClassifier(min_samples_leaf=leaf, random_state=0)
    new = cross_val_score(tree, X, y, cv=5).mean()
    tree.fit(X, y)
    print(f"{leaf:3}: {tree.get_n_leaves():3} leaves  known {tree.score(X, y):.2f}  new {new:.2f}")
` }],
        ['What trees do well and badly', [
          'A tree needs no scaling, because "income <= 45" and "log income <= 1.65" separate the same people. It finds combinations by itself: late payments may matter only below a certain income. For numbers instead of classes, the leaf holds the mean, and the split reduces the squared error.',
          'The search is greedy, so it can miss two questions that help only together. A slanted border needs many small steps. And trees are restless: remove a few rows, and the first question may change, with everything below it. The next module turns this last weakness into a strength.',
        ]],
      ],
      example: 'A clinic network printed a tree with four questions on a card for its reception desks. A stronger model existed, but nobody could use that one during a power cut.',
      resources: {
        'islp': 'Read the first half of the chapter on tree-based methods and compare its regression tree with yours.',
        'sklearn-mooc': 'Do the module on decision tree models, especially the part on the settings that control size.',
      },
      exercises: [
        ['Calculate by hand the weighted Gini impurity for the question "income <= 25" on the eight loans.', 'Left are two people with one failure: 0.5. Right are six with three failures: 0.5. The mean is 0.5, so this question is useless.'],
        ['Add a minimum number of rows per leaf to grow.', 'With a minimum of 25, no leaf of your tree rests on fewer than 25 rows, and a small assert proves it.'],
        ['Change grow into a regression tree: use the variance instead of Gini and the mean as the answer.', 'On the solar data of an earlier module, depth 3 gives at most eight different answers.'],
        ['Train the library tree on five random halves of the tumour table and note the first question each time.', 'The first question is not the same column in all five, or its limit moves. You wrote one sentence on what this means for explanations.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Decision trees', 'Algorithm implementation', 'Recursion'],
      quiz: [
        { q: 'A group has 10 rows, and 3 of them belong to class 1. What is its Gini impurity?', n: 0.42, tol: 0.001, calc: '2 * 0.3 * 0.7', why: '2 x 0.3 x 0.7 = 0.42.' },
        { q: 'A split gives 6 rows with impurity 0 and 4 rows with impurity 0.5. What is the weighted impurity?', n: 0.2, tol: 0.001, calc: '(6 * 0 + 4 * 0.5) / 10', why: 'Weight by size: 0.6 x 0 + 0.4 x 0.5 = 0.2. A plain mean of 0.25 would ignore the sizes.' },
        { q: 'You divide the income column by 1,000 and train the same tree again. What changes?', a: ['Only the limits that are written in the nodes', 'The order of the questions, and so the predictions', 'The accuracy, because small numbers are easier to split'], why: 'A tree uses only the order of the values. Dividing keeps the order, so the same rows go left and right.' },
        { q: 'A tree with min_samples_leaf = 1 scores 1.00 on known and 0.79 on new rows. What do you try?', a: ['Larger leaves', 'A deeper tree', 'Standardized columns'], why: 'The gap shows overfitting. Larger leaves average over more rows. Scaling does nothing for a tree.' },
        { q: 'A flat costs more when it is large and central, and nothing else matters. Why can a tree learn this without a new column?', a: ['Its second question applies only to one branch of the first', 'It multiplies the columns before the first question is asked', 'It tests every pair of columns in every single node'], why: 'Asking "central?" only among large flats is an interaction. A linear model would need a column for the product.' },
      ],
      projects: ['machine-rules'],
      completion: ['Your own tree reaches about the same score as a library tree of the same depth', 'You can calculate a split on paper', 'You scored at least 70% in the assessment'],
      bridge: 'One tree changes with every small change in the data; many trees together do not.',
    },
    {
      key: 'ensembles',
      title: 'Combine many trees: forests and boosting',
      why: 'For customer, payment, sensor and sales tables, boosted trees are the model that you will have to beat, or the one that you will deliver.',
      hours: 13,
      after: ['trees'],
      objectives: ['Build bagging and boosting from single trees', 'Explain what each new tree in boosting learns', 'Stop boosting at the right moment', 'Use categories, gaps and monotonic rules in a boosted model'],
      topics: ['Bagging', 'Random forest', 'Out-of-bag score', 'Gradient boosting', 'Early stopping', 'Monotonic constraints'],
      terms: {
        'Ensemble': 'Several models whose answers are combined.',
        'Bagging': 'Training each model on a random draw of the rows and averaging the answers.',
        'Random forest': 'Bagged trees that may look at only a random part of the columns for each question.',
        'Out-of-bag rows': 'Rows that a tree did not draw, so they can test it for free.',
        'Residual': 'The truth minus the present prediction.',
        'Early stopping': 'Ending the training when a validation score no longer improves.',
        'Monotonic constraint': 'A rule that the prediction may only rise, or only fall, with a feature.',
      },
      lesson: [
        ['Two hundred trees vote', [
          'Draw 1,000 rows from 1,000 with repetition, grow a full tree, and repeat. Each tree has seen about 63% of the different rows and makes its own mistakes. One tree is right for 83.0% of new points, and the vote of 200 trees for 84.5%.',
          'A random forest goes further. For each question it offers only a random part of the columns, so the trees differ more. With at least 10 rows per leaf it reaches 87%. The out-of-bag score tests every row only with trees that did not draw it. It says 0.887 without any extra test data, close to the truth. More trees never hurt a forest. They only cost time and memory.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import make_moons
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
X, y = make_moons(3000, noise=0.35, random_state=0)
A, a, B, b = X[:1000], y[:1000], X[1000:], y[1000:]
rng = np.random.default_rng(0)
votes = np.zeros(len(B))
for n in range(1, 201):
    rows = rng.integers(0, len(A), len(A))              # draw with repetition
    votes += DecisionTreeClassifier(random_state=n).fit(A[rows], a[rows]).predict(B)
    if n in (1, 25, 200):
        print(n, "trees:", ((votes / n > 0.5) == b).mean().round(3))
forest = RandomForestClassifier(200, min_samples_leaf=10, oob_score=True, random_state=0)
forest.fit(A, a)
print("forest:", round(forest.score(B, b), 3), " out-of-bag:", round(forest.oob_score_, 3))
` }],
        ['Boosting repairs what is left', [
          'Boosting starts with the mean and asks: what is still wrong? It trains a small tree on these residuals and adds a tenth of its answer. Then it calculates new residuals and repeats. The factor 0.1 is the learning rate. For squared error the residual is the negative slope of the loss, up to a constant factor, so this is gradient descent with trees as steps.',
          'The error on new data falls from 19.2 to 6.8 after 100 trees. After 400 trees the known error is lower still, but the new error has risen to 7.1. Unlike a forest, boosting can have too many trees.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.tree import DecisionTreeRegressor
rng = np.random.default_rng(0)

def demand(n):
    x = rng.uniform(0, 24, n)                           # hour of the day
    return x.reshape(-1, 1), 50 + 30 * np.sin(x / 24 * 4 * np.pi) + rng.normal(0, 8, n)

X, y = demand(400)
X_new, y_new = demand(2000)
now, new = np.full(400, y.mean()), np.full(2000, y.mean())
for n in range(1, 401):
    tree = DecisionTreeRegressor(max_depth=2).fit(X, y - now)    # learn the residuals
    now += 0.1 * tree.predict(X)
    new += 0.1 * tree.predict(X_new)
    if n in (1, 10, 50, 100, 400):
        print(n, "known", abs(y - now).mean().round(1), " new", abs(y_new - new).mean().round(1))
` }],
        ['Settings that matter', [
          'Fix a small learning rate such as 0.05 and let early stopping find the number of trees on a validation part. Then try the size of the trees and the minimum rows per leaf. In time-ordered data, the validation part must be the latest one.',
          'HistGradientBoosting in scikit-learn sorts the values into at most 255 bins and handles 100,000 rows in seconds. It accepts gaps directly and learns to which side they go. LightGBM, XGBoost and CatBoost are separate packages with the same basic idea and more options.',
        ]],
        ['Teach the model what you know', [
          'Larger flats should not become cheaper. The free model breaks this rule at 67 of 180 steps, because it follows the noise. With monotonic_cst=[1] it can only rise, and the number is 0. Its mean distance to the true line even falls from 0.36 to 0.19 million rupees.',
          'Such rules help with prices, risks and doses, and they save you painful conversations: "Why does my loan become more expensive when I earn more?"',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor
rng = np.random.default_rng(0)
size = rng.uniform(20, 200, 1500)
price = 0.05 * size + rng.normal(0, 1.5, 1500)           # million rupees
grid = np.arange(20, 201, 1.0).reshape(-1, 1)
for name, rule in [("free", None), ("rising", [1])]:
    m = HistGradientBoostingRegressor(monotonic_cst=rule, random_state=0)
    curve = m.fit(size.reshape(-1, 1), price).predict(grid)
    falls = (np.diff(curve) < -1e-9).sum()
    print(name, " falls:", falls, " error:", abs(curve - 0.05 * grid[:, 0]).mean().round(2))
` }],
      ],
      example: 'In a credit team, the first boosted model was rejected by the risk department because the risk fell with more missed payments. One line with a monotonic rule solved it, at a cost of 0.001 in ROC AUC.',
      resources: {
        'islp': 'Read the second half of the chapter on tree-based methods: bagging, random forests and boosting.',
        'sklearn-mooc': 'Do the module on ensembles of models, and compare its bagging and boosting examples with your two loops.',
      },
      exercises: [
        ['Run the boosting program with the learning rates 0.5 and 0.02, up to 1,500 trees, and find the best number of trees for each.', 'The rate 0.5 is best after about 25 trees and 0.02 after nearly 600. The best errors are almost equal, about 6.8 to 6.9.'],
        ['Calculate the share of different rows in a draw of 1,000 from 1,000 with repetition, by formula and by simulation.', 'Both give about 0.632.', '1 - (1 - 1/1000) ** 1000'],
        ['Train HistGradientBoostingRegressor with early_stopping=True on the demand data and read n_iter_.', 'The model stops by itself before max_iter when you set max_iter to 1,000.'],
        ['Replace 20% of the sizes in the flat example by NaN and train again.', 'The training works without any imputation, and predict([[np.nan]]) returns a value near the mean price.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      otherTools: ['LightGBM or XGBoost'],
      skills: ['Random forests', 'Gradient boosting', 'Early stopping', 'Constrained models'],
      quiz: [
        { q: 'What is the target of the 50th tree in boosting with squared error?', a: ['The errors that the first 49 trees left', 'The original labels on another random draw', 'The mean prediction of the first 49 trees'], why: 'Each tree learns the residuals. Original labels on new draws would describe bagging.' },
        { q: 'The current prediction for a row is 40, the truth is 60, and the leaf of the new tree says 18. The learning rate is 0.1. What is the new prediction?', n: 41.8, tol: 0.001, calc: '40 + 0.1 * 18', why: 'Add a tenth of the answer of the tree: 40 + 1.8 = 41.8.' },
        { q: 'You raise the number of trees from 300 to 3,000, in a forest and in boosting. What do you expect?', a: ['The forest stays stable, and boosting may overfit', 'Both overfit, because both have ten times more trees', 'Boosting stays stable, and the forest may overfit'], why: 'A forest averages independent trees. Boosting keeps correcting and at some point corrects the noise.' },
        { q: 'Why does a random forest hide some columns at each question?', a: ['So that the trees differ and their errors cancel better', 'So that unimportant columns are removed from the table', 'So that each tree fits into the memory of the computer'], why: 'If one strong column started every tree, all trees would make similar mistakes, and averaging would help little.' },
        { q: 'You sell insurance, and the price must never fall with the number of past accidents. What do you do?', a: ['Set a monotonic constraint for this column', 'Remove the column, so that nobody can complain', 'Check ten customers by hand after each training'], why: 'The constraint guarantees the rule for every input. Ten examples cannot prove it, and the column is useful.' },
      ],
      projects: ['machine-rules', 'fraud-alerts'],
      completion: ['You built boosting with a loop around single trees', 'Your boosted model stops on a validation part and not at a guessed number', 'You scored at least 70% in the assessment'],
      bridge: 'These models have many settings, so you need a search that is fast, fair and written down.',
    },
    {
      key: 'tuning',
      title: 'Tune within a budget and record every run',
      why: 'Without a record, a team repeats old experiments, and without a budget, tuning eats the weeks that better data needed.',
      hours: 10,
      after: ['ensembles', 'features'],
      objectives: ['Explain why random search beats a grid', 'Run a search over a whole pipeline', 'Estimate how much a best score is inflated by luck', 'Record data, settings, code and result of each run'],
      topics: ['Random search', 'Search spaces', 'Selection luck', 'Nested validation', 'Experiment tracking', 'MLflow'],
      terms: {
        'Search space': 'The settings and ranges that a search may try.',
        'Random search': 'Trying settings that are drawn at random from the space.',
        'Log-uniform': 'Drawing so that 0.001 to 0.01 is as likely as 0.1 to 1.',
        'Nested cross-validation': 'An outer loop that tests the whole search, including its choices.',
        'Run': 'One training with fixed data, code and settings.',
        'Experiment tracking': 'Storing the inputs and results of all runs in one place.',
      },
      lesson: [
        ['Why a grid wastes your runs', [
          'You have 25 runs for two settings, and only one of them matters, but you do not know which. A grid of 5 x 5 tries only five values of the one that matters. Random search tries 25 different ones.',
          'The simulation puts the best value at a random place 2,000 times. On average the grid misses it by 0.063 and random search by 0.02. Draw learning rates and penalties on a log scale, because the step from 0.01 to 0.02 is as large as the step from 0.1 to 0.2.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
grid, free = [], []
for _ in range(2000):                       # only the first of two settings matters
    best = rng.random()
    grid.append(min(abs(np.linspace(0, 1, 5) - best)))     # 25 runs, 5 values
    free.append(min(abs(rng.random(25) - best)))           # 25 runs, 25 values
print("grid:", np.mean(grid).round(3), " random:", np.mean(free).round(3))
` }],
        ['A search, and an honest comparison', [
          'The search draws 25 combinations, and each is judged with five folds. On the diabetes table it prefers trees with only 3 leaves. The test error falls from 49.3 to 47.8 points, a gain of 3%.',
          'Now look at the last number. A plain ridge regression reaches 44.6 without any search. The table has only 442 rows and mostly straight relationships, so the simple model wins. Tuning the wrong model is a common way to lose a week. Compare several kinds of models with default settings first, and then tune the best one.',
        ], { lang: 'python', code: `
from scipy.stats import loguniform, randint
from sklearn.datasets import load_diabetes
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import RandomizedSearchCV, train_test_split
X, y = load_diabetes(return_X_y=True)
A, B, a, b = train_test_split(X, y, random_state=0)
space = {"learning_rate": loguniform(0.01, 0.3), "max_iter": randint(20, 200),
         "min_samples_leaf": randint(5, 80), "max_leaf_nodes": randint(3, 32)}
boosting = HistGradientBoostingRegressor(random_state=0)
search = RandomizedSearchCV(boosting, space, n_iter=25, cv=5, random_state=0,
                            scoring="neg_mean_absolute_error").fit(A, a)
print("leaves:", search.best_params_["max_leaf_nodes"])
ridge = RidgeCV(alphas=[0.01, 0.1, 1])
for name, m in [("default", boosting.fit(A, a)), ("tuned", search), ("ridge", ridge.fit(A, a))]:
    print(name, round(abs(m.predict(B) - b).mean(), 1))
` }],
        ['The winner was also lucky', [
          'All models in the next simulation are equally good: their true accuracy is 0.80. Each is measured on 200 rows. The best of 10 shows 0.844, and the best of 1,000 shows 0.886. No model improved. Only the luck of the winner grew.',
          'So never report best_score_ as the quality. Use a test part that the search has not seen, or put the entire search inside an outer cross-validation, which is called nested. And when you can choose, spend the effort on a larger validation set before you make the search longer.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
for tries in [1, 10, 100, 1000]:
    # every model has the true accuracy 0.80 and is measured on 200 rows
    seen = rng.binomial(200, 0.80, size=(500, tries)) / 200
    print(tries, "tries, best score:", seen.max(axis=1).mean().round(3))
` }],
        ['A notebook for machines', [
          'Six weeks later somebody asks: "Which data gave us the 0.91?" A run is repeatable only if you stored four things: the version of the data, the version of the code, the settings with the seed, and the result with its spread. A CSV file is enough to begin.',
          'MLflow does the same with a web page for comparing runs. The code below shows the idea. It needs the package mlflow, so it was not run here. After the training, start "mlflow ui" in the terminal and sort the runs by their score. Log failed ideas as well: they save your colleagues from repeating them.',
        ], { lang: 'python', run: false, code: `
import mlflow
mlflow.set_experiment("late-orders")
with mlflow.start_run(run_name="boosting-small-trees"):
    mlflow.set_tag("git_commit", commit)          # from: git rev-parse HEAD
    mlflow.log_params({"learning_rate": 0.05, "max_leaf_nodes": 7, "seed": 0})
    mlflow.log_param("data_sha256", data_hash)
    mlflow.log_metric("cv_mae_mean", 6.8)
    mlflow.log_metric("cv_mae_std", 0.3)
    mlflow.log_artifact("errors_by_hour.png")
` }],
      ],
      example: 'Two people in one team spent a month on the same search, because the first had kept the results in a private notebook. Since then, a result without a run number does not count in their meetings.',
      resources: {
        'mlflow': 'Follow the quickstart for tracking and log three runs of your own from this module.',
        'sklearn-mooc': 'Do the module on hyperparameter tuning, including the part on nested cross-validation.',
      },
      exercises: [
        ['Write a function log_run that adds one line with date, data hash, Git commit, settings, mean and spread to a CSV file.', 'Three runs give three lines, and when you change one cell of the data, the hash changes.', 'hashlib.sha256(X.tobytes()).hexdigest()'],
        ['Repeat the luck simulation with 2,000 validation rows instead of 200.', 'The best of 1,000 now shows about 0.83 instead of 0.89.'],
        ['Extend the search to a pipeline with TargetEncoder and boosting, and also search the smoothing of the encoder.', 'The names in the space look like "targetencoder__smooth", and each fold trains the encoder again.'],
        ['Set a budget of 30 minutes for one of your projects. Write down before the start which gain would be worth using.', 'Your log ends with a decision to keep or to drop the tuned model, based on the limit that you wrote first.'],
      ],
      tools: ['python', 'git', 'jupyterlab'],
      otherTools: ['MLflow'],
      skills: ['Hyperparameter search', 'Experiment tracking', 'MLflow', 'Reproducible runs'],
      quiz: [
        { q: 'A search tries 40 combinations with 5 folds. One training takes 30 seconds, one after the other. How many minutes does it take?', n: 100, tol: 0, unit: 'min', calc: '40 * 5 * 30 / 60', why: '40 x 5 = 200 trainings of 30 seconds are 6,000 seconds, or 100 minutes.' },
        { q: 'You draw a learning rate between 0.001 and 1. Why log-uniform and not uniform?', a: ['Uniform draws would almost never try values below 0.1', 'Uniform draws are not allowed to contain decimal numbers', 'Log-uniform draws always end closer to the best value'], why: 'About 90% of uniform draws lie above 0.1. The small rates, which are often the good ones, would hardly be tested.' },
        { q: 'After 500 tries, the best validation score is 0.874 on 300 rows. The test shows 0.851. What happened?', a: ['The winner was partly lucky, as expected', 'The test set is broken and must be replaced', 'The model became worse between the two measurements'], why: 'The best of many noisy scores is too high on average. The test gives the more honest number.' },
        { q: 'Which entry is missing if a run log holds the settings, the seed, the score and the date?', a: ['The versions of the data and of the code', 'The name of the person who had the idea', 'The number of lines in the training program'], why: 'With other data or other code, the same settings give another result. The date is not enough to find them again.' },
        { q: 'Four kinds of models have been tried with default settings. One is clearly ahead. What is a sensible next step?', a: ['Tune this one with a fixed budget', 'Tune all four until they have the same score', 'Tune the weakest one, because it can improve most'], why: 'Tuning usually brings a small gain, so spend it on the leader. A fixed budget keeps time for better data.' },
      ],
      projects: ['fraud-alerts'],
      completion: ['Every run of your current project can be repeated from its log line', 'Your reported score comes from rows that the search never saw', 'You scored at least 70% in the assessment'],
      bridge: 'Your best model ranks well, but its numbers may not be true probabilities, and for rare cases the usual tricks make this worse.',
      replaces: ['ml-m3'],
    },
    {
      key: 'rare-cases',
      title: 'Handle rare cases and repair the probabilities',
      why: 'Fraud, failures and defaults are rare, and decisions about money need a probability of 3% that really happens in 3 of 100 cases.',
      hours: 11,
      after: ['ensembles', 'thresholds'],
      objectives: ['Say what class weights and undersampling change, and what they do not', 'Correct probabilities after undersampling', 'Check calibration in groups of predictions', 'Calibrate a model with separate data'],
      topics: ['Class imbalance', 'Class weights', 'Undersampling', 'Calibration', 'Brier score', 'Alert budgets'],
      terms: {
        'Imbalance': 'One class is much rarer than the other.',
        'Class weight': 'A factor that makes mistakes on one class count more during training.',
        'Undersampling': 'Training with only a part of the frequent class.',
        'Calibration': 'The agreement between predicted probabilities and real shares.',
        'Brier score': 'The mean squared distance between the probability and the outcome, 0 or 1.',
        'Isotonic regression': 'A flexible rising step curve that maps scores to probabilities.',
      },
      lesson: [
        ['What balancing really does', [
          'Many guides say that rare classes must be balanced. Test it. Only 2% of the rows are positive. The plain model predicts 0.019 on average, which fits. The balanced model weights the rare class 49 times more and predicts 0.183, nine times too much.',
          'At the usual limit 0.5, the balanced one finds more cases: a recall of 0.90 against 0.37. But the plain model could do that as well with a lower limit. Its ranking is better here, with an average precision of 0.56 against 0.35. The Brier score, the mean squared distance to the truth, is 0.012 against 0.093, and lower is better.',
          'So first leave the data alone and move the limit. Use weights only if the ranking on validation data improves.',
        ], { lang: 'python', code: `
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss
from sklearn.model_selection import train_test_split
X, y = make_classification(40_000, n_features=12, n_informative=5, weights=[0.98],
                           flip_y=0, random_state=4)
A, B, a, b = train_test_split(X, y, stratify=y, random_state=0)
print("real share:", b.mean().round(3))
for name, weight in [("plain", None), ("balanced", "balanced")]:
    model = LogisticRegression(class_weight=weight, max_iter=1000).fit(A, a)
    p = model.predict_proba(B)[:, 1]
    recall = ((p > 0.5) & (b == 1)).sum() / b.sum()
    print(f"{name:8} mean p {p.mean():.3f}  recall {recall:.2f}",
          f"avg precision {average_precision_score(b, p):.2f}",
          f"Brier {brier_score_loss(b, p):.3f}")
` }],
        ['Throw rows away, then correct', [
          'With 300 million payments, you may keep all frauds and only 5% of the honest rows. The training becomes cheap, but the model now lives in a world with 20 times too much fraud. The repair is exact arithmetic: multiply the odds by the share that you kept.',
          'A predicted 0.5 has odds of 1. Times 0.05 this is 0.05, and as a probability 0.05 / 1.05 = 0.048. A predicted 0.9 becomes 0.31. Validation and test rows must keep the natural mix, otherwise precision is pure fantasy.',
        ], { lang: 'python', code: `
def repair(p, kept):          # kept = share of the frequent class left in training
    odds = p / (1 - p) * kept
    return odds / (1 + odds)

for p in [0.2, 0.5, 0.9]:
    print(p, "->", round(repair(p, kept=0.05), 3))
` }],
        ['Does 90% mean 90%?', [
          'Collect all cases with a prediction between 0.9 and 1 and count how many came true. The raw naive Bayes model says 0.99 on average, but only 0.89 happen. This model treats related columns as if each were independent proof, so it becomes far too sure.',
          'CalibratedClassifierCV trains the model on some folds and fits a correction curve on the others. After that, 0.94 is said and 0.93 happens. Use method="sigmoid" when you have fewer than about 1,000 calibration rows, and "isotonic" when you have more.',
        ], { lang: 'python', code: `
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
X, y = make_classification(20_000, n_features=20, n_informative=4, n_redundant=12,
                           random_state=3)
A, B, a, b = train_test_split(X, y, random_state=0)
fixed = CalibratedClassifierCV(GaussianNB(), method="isotonic", cv=5)
for name, m in [("raw", GaussianNB()), ("calibrated", fixed)]:
    p = m.fit(A, a).predict_proba(B)[:, 1]
    print(name)
    for low, high in [(0.0, 0.1), (0.4, 0.6), (0.9, 1.01)]:
        part = (p >= low) & (p < high)
        print(f"  says {p[part].mean():.2f}  happens {b[part].mean():.2f}")
` }],
        ['When it matters, and when not', [
          'If you only take the 100 highest scores a day, the order is enough, and calibration changes nothing. You need it when a price or a limit uses the number: expected loss = probability x amount. It also matters when two models are compared or combined.',
          'Check it for important groups separately. A model can be right on average and still be 3 points too high for new customers and 3 too low for old ones. Calibrate again after a change in the share of cases, because an old curve describes an old world.',
        ]],
      ],
      example: 'An insurer multiplied fraud scores by the claim amount to sort its inspections. The scores came from a balanced model, so small claims with inflated probabilities filled the list until the odds were corrected.',
      resources: {
        'sklearn-mooc': 'Return to the part on classification metrics and repeat its exercise with a class share of 2%.',
        'islp': 'Read the part on naive Bayes in the chapter on classification and find the assumption that makes it too sure.',
      },
      exercises: [
        ['Correct by hand a prediction of 0.8 from a training set in which 10% of the honest rows were kept.', 'The odds are 4, corrected 0.4, and the probability is 0.286.'],
        ['Undersample the 2% data to an even mix, train, repair the probabilities and compare the mean prediction with the real share.', 'Before the repair the mean is far above 0.02, and afterwards it is close to it.'],
        ['Draw a calibration figure with ten groups for one of your classifiers.', 'The figure shows the diagonal, ten points and the number of cases in each group, and you say in which range the model is too sure.', 'sklearn.calibration.calibration_curve'],
        ['Calculate the Brier score for a model that always predicts the true share of 2%.', 'It is 0.02 x 0.98 = 0.0196. A model has to be below this value to be of any use.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Imbalanced data', 'Probability calibration', 'Sampling correction'],
      quiz: [
        { q: 'A model trained with 1% of the honest rows predicts 0.5. What is the corrected probability?', n: 0.0099, tol: 0.0002, calc: '0.01 / 1.01', why: 'The odds 1 are multiplied by 0.01. The probability is 0.01 / 1.01 = 0.0099.' },
        { q: 'Which rows may you undersample?', a: ['Only the training rows', 'Training and validation rows, but not the test rows', 'All rows, so that the three parts have the same mix'], why: 'Validation and test must show the natural mix, because precision depends on it.' },
        { q: 'Predictions between 0.2 and 0.3 were made for 400 cases, and 160 of them came true. How is the model in this range?', a: ['It says too little', 'It says too much', 'It is well calibrated'], why: '160 of 400 is 0.40, clearly above the predicted 0.2 to 0.3. The model underestimates the risk here.' },
        { q: 'Your team checks the 50 highest scores each day. The probabilities are all twice as high as they should be. What is the effect on the list?', a: ['None, because the order stays the same', 'It contains twice as many honest customers', 'It becomes shorter, because the limit is reached earlier'], why: 'The list depends only on the order. The numbers matter once somebody multiplies them by an amount.' },
        { q: 'Balanced class weights raised the recall at the limit 0.5 from 0.30 to 0.85, and average precision fell. What is the best reaction?', a: ['Keep the plain model and lower its limit', 'Keep the weights, because recall is much higher', 'Raise the weights further, until recall reaches 1.0'], why: 'The gain came from more alarms, not from a better order. The plain model with a lower limit gives the same recall with fewer false alarms.' },
      ],
      projects: ['fraud-alerts'],
      completion: ['You checked the calibration of a model in at least five groups', 'You can correct a probability after undersampling on paper', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build strong models for labelled tables; the next level covers what does not fit this form: no labels, time, rankings and networks.',
    },
  ],
  projects: [
    {
      key: 'machine-rules',
      title: 'Rediscover the failure rules of a milling machine with your own tree',
      hours: 18,
      problem: 'A factory wants to know in plain words when its milling machine fails. Write a decision tree yourself, give it features that an engineer would calculate, and compare the rules it finds with the published rules behind the data.',
      useCase: 'Maintenance teams accept a warning much sooner when it comes as a readable rule and not as a bare score.',
      skills: ['Decision trees', 'Feature engineering', 'Recursion and tests', 'Rare classes'],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['pytest'],
      materials: 'The AI4I 2020 Predictive Maintenance data of the UCI Machine Learning Repository, free: 10,000 artificial records of a milling machine with product type, two temperatures, rotational speed, torque and tool wear. 339 records are failures. The description on the same page lists how each kind of failure is produced. Do not read it before step 6.',
      requires: ['trees', 'features', 'ensembles'],
      steps: [
        ['Find the columns that give the answer away', 'Five columns name the kind of failure (TWF, HDF, PWF, OSF, RNF). Keep them out of the features, and explain in one sentence why they would leak.'],
        ['Split and set a baseline', 'Hold back 25% with equal shares of failures. Note the average precision of a random list, which is about 0.034.'],
        ['Write the tree', 'Extend the lesson code with min_samples_leaf, class probabilities and a function that prints the tree as if-then lines. Speed up the search by sorting each column once.'],
        ['Test it', 'Write tests for a pure group, a group without a useful question, equal values in a column, and agreement with DecisionTreeClassifier on small data.'],
        ['Add physical features', 'Calculate the difference of the two temperatures, the mechanical power (torque x rotational speed in rad/s, in watts) and the product of tool wear and torque. Train again and compare.'],
        ['Compare with the truth', 'Now read the data description. Make a table: published rule, rule that your tree found, difference in the limit.'],
        ['Build a small forest', 'Bag 100 of your trees and compare the average precision with one tree and with RandomForestClassifier.'],
        ['Write the instruction', 'Turn the three most useful rules into one page for the machine operators, with the number of failures that each rule catches and of false alarms that it causes.'],
      ],
      deliverables: ['A package with your tree, its printer and its tests', 'The table of published and found rules', 'A comparison of one tree, your forest and the library', 'The one-page instruction for operators'],
      expected: 'With the raw columns the tree finds part of the failures. With the three physical features, a shallow tree finds limits close to the published ones, for example for the power and for the temperature difference. Random failures remain unexplained, and your report says so.',
      rubric: [
        ['Own tree', 30, 'It agrees with the library on test data within one percentage point, and all tests pass'],
        ['Features', 25, 'The power is in watts with the right conversion, and the gain of each feature is measured'],
        ['Rule table', 25, 'At least three published rules are compared with the limits that were found'],
        ['Instruction', 20, 'An operator can follow it, and each rule states what it catches and what it misses'],
      ],
      mistakes: ['Multiplying torque by revolutions per minute: convert first with 2 x pi / 60, otherwise the power is wrong by a factor of about 9.5', 'Reporting accuracy: "never fails" is right in 96.6% of the records', 'Letting the recursion copy the whole table at each level: pass row numbers instead when it becomes slow'],
      extensions: ['Add a cost for each false alarm and prune the rules that cost more than they save', 'Train one small tree for each kind of failure and compare readability'],
      documentation: 'Describe the data as artificial in the first paragraph, and list the conversion of units.',
      portfolio: 'The rule table is the picture to show. It proves that your code finds a known truth.',
      interview: 'Explain why a single product column replaced dozens of splits, and how you tested code whose result you did not know in advance.',
      safety: 'The rules come from artificial data. Never change the settings or the maintenance of a real machine because of them.',
    },
    {
      key: 'fraud-alerts',
      title: 'Find card fraud with 100 alerts a day',
      hours: 24,
      problem: 'A card company can check 100 suspicious payments a day. Train on the first day of payments, choose the 100 most suspicious of the second day, and state how much money the list saves compared with a simple rule.',
      useCase: 'Banks, wallets and online shops all run such a queue, where a small team works through a list that a model has sorted.',
      skills: ['Imbalanced classification', 'Gradient boosting', 'Experiment tracking', 'Calibration', 'Cost analysis'],
      tools: ['python', 'git', 'jupyterlab', 'kaggle-notebooks'],
      otherTools: ['MLflow'],
      materials: 'The Credit Card Fraud Detection data on Kaggle, free with an account: 284,807 card payments from two days, 492 of them fraud, with the columns Time, Amount, Class and V1 to V28, which are anonymous. The file has about 150 MB. A computer with 8 GB of memory or a Kaggle notebook is enough.',
      requires: ['ensembles', 'tuning', 'rare-cases'],
      steps: [
        ['Cut by time', 'Time counts seconds from the first payment. Use the first 24 hours for training and choices, and the rest as the test day. Within the first day, use the last 6 hours for validation.'],
        ['Fix the metric', 'The main metric is the number of frauds among the 100 highest scores. The second one is the saved amount. Assume 150 currency units of work for the whole list, and write it into a configuration file.'],
        ['Set two baselines', 'Rank by amount alone, and train a plain logistic regression on scaled columns.'],
        ['Compare model families', 'Train a forest and a boosted model with default settings. Log every run with a data hash, the commit and the settings.'],
        ['Tune the leader', 'Give one random search a budget of 30 runs. Decide before it starts which gain is worth it.'],
        ['Test the balancing advice', 'Repeat the best run with balanced weights and with 5% of the honest rows. Compare the ranking and the mean probability, with and without correction.'],
        ['Calibrate and choose by money', 'Calibrate on validation rows. Rank once by probability, and once by probability x amount, and compare frauds and savings.'],
        ['Open the test day once', 'Report both metrics with a bootstrap interval, and list ten missed frauds with their amounts and scores.'],
      ],
      deliverables: ['A training script and a scoring script that write the list of 100 payments', 'A run log with at least 35 runs', 'A calibration figure before and after', 'A report of two pages with frauds found, money saved, interval and missed cases'],
      expected: 'The logistic baseline is already strong, and the boosted model or the forest improves it by a modest amount. Balancing raises the mean probability far above the real share of about 0.2%. Ranking by expected loss usually finds fewer frauds and saves more money than ranking by probability. Check whether this holds in your run.',
      rubric: [
        ['Time-aware evaluation', 25, 'Training, validation and test follow each other in time, and the test day was used once'],
        ['Run log', 20, 'Any of the runs can be repeated from its line, including the failed ones'],
        ['Rare-class work', 30, 'Weights, undersampling and correction are compared with numbers, and calibration is shown'],
        ['Decision', 25, 'The recommendation is given in frauds and in money, with an interval and an honest list of missed cases'],
      ],
      mistakes: ['Splitting at random: fraud often comes in series, and a random split puts parts of one series on both sides', 'Undersampling before the split: the validation precision then looks many times better than it is', 'Believing a difference of two frauds: the interval for the first 100 is wide, so compare it before you choose'],
      extensions: ['Simulate that the checkers find fraud in only 90% of the true cases and see what the savings become', 'Add features from the recent past, such as the number of payments of the same amount in the last hour'],
      documentation: 'State the assumed costs, the time cut in seconds, and the exact command that rebuilds the list of 100.',
      portfolio: 'Show one screen: the sorted list, the money curve and the sentence "with 100 checks we find x of y".',
      interview: 'Be ready to say why you did not balance the classes, or why you did, and what the numbers showed.',
      safety: 'The data is anonymous. Do not try to identify people, and never publish real payment data from an employer.',
    },
  ],
};
