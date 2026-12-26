import type { CurriculumLevel } from '@devlaunch/shared';

export const advanced: CurriculumLevel = {
  id: 'advanced',
  goal: 'Choose stronger methods for the right reasons, forecast over time, find structure without labels, and check whom a model treats badly.',
  modules: [
    {
      id: 'ds-4-trees',
      title: 'Trees and forests',
      why: 'For tables with rows and columns, groups of trees are still among the strongest methods, and they need little preparation.',
      hours: 7,
      prerequisites: ['ds-3-validation'],
      objectives: ['Read a decision tree as a list of rules', 'Explain why many weak trees beat one deep tree', 'Tune a model without fooling yourself'],
      topics: ['Decision trees', 'Random forests', 'Gradient boosting', 'Tuning', 'Limits of trees'],
      lesson: [
        {
          heading: 'A game of questions',
          text: [
            'A decision tree asks one question about one column at a time. While training, it tries many questions and keeps the one that separates the answers best. Then it repeats this in each part. Here the tree sorts flowers into three species, using only the width of the petals.',
            'You can print it and discuss it with an expert who has never programmed. A deep tree, however, asks until every training row is alone. It has then learned everything by heart.',
          ],
          code: 'from sklearn.datasets import load_iris\nfrom sklearn.tree import DecisionTreeClassifier, export_text\ndata = load_iris()\ntree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(data.data, data.target)\nprint(export_text(tree, feature_names=data.feature_names, decimals=1))', output: '|--- petal width (cm) <= 0.8\n|   |--- class: 0\n|--- petal width (cm) >  0.8\n|   |--- petal width (cm) <= 1.8\n|   |   |--- class: 1\n|   |--- petal width (cm) >  1.8\n|   |   |--- class: 2',
        },
        {
          heading: 'Many trees, two ideas',
          text: [
            'A random forest trains hundreds of trees, each on a different random draw of the rows and columns, and takes the average. The trees make different mistakes, and these partly cancel out. Gradient boosting builds small trees one after the other, and each one corrects the errors of those before.',
            'On the tumour data, both are clearly better than the single tree, and equal to each other. Now remember the scaled logistic regression from the module on categories: on its test part, it made only two mistakes. The complicated model is not always worth it. Compare first.',
          ],
          code: 'from sklearn.datasets import load_breast_cancer\nfrom sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.tree import DecisionTreeClassifier\nX, y = load_breast_cancer(return_X_y=True)\nfor model in [DecisionTreeClassifier(random_state=0), RandomForestClassifier(random_state=0), HistGradientBoostingClassifier(random_state=0)]:\n    print(type(model).__name__, round(cross_val_score(model, X, y, cv=5).mean(), 2))', output: 'DecisionTreeClassifier 0.92\nRandomForestClassifier 0.96\nHistGradientBoostingClassifier 0.96',
        },
        {
          heading: 'Trees cannot continue a line',
          text: [
            'The forest learned y = 3x for x from 0 to 10. For x = 5 it answers 15, which is right. For x = 20 it answers 29 instead of 60. A tree can only return averages of values that it has seen.',
            'So be careful with prices during inflation, growing companies and rising temperatures. Predict the change instead of the level, or use a model that can continue a trend.',
          ],
          code: 'import numpy as np\nfrom sklearn.ensemble import RandomForestRegressor\nx = np.arange(0, 10, 0.1).reshape(-1, 1)\nforest = RandomForestRegressor(random_state=0).fit(x, 3 * x.ravel())\nprint(forest.predict([[5.0], [20.0]]).round(0))', output: '[15. 29.]',
        },
        {
          heading: 'Tune little, and in the right place',
          text: [
            'Settings such as the size of the leaves are not learned but chosen. GridSearchCV tries each value with cross-validation on the training data and then trains the best one again. Only after that comes the single look at the test data.',
            'Start with the default settings. For boosting, the learning rate, the number of trees and the size of the leaves matter most. In many projects, one hour spent on better columns brings more than a night of tuning.',
          ],
          code: 'from sklearn.datasets import load_breast_cancer\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import GridSearchCV, train_test_split\nX, y = load_breast_cancer(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, random_state=0)\nsearch = GridSearchCV(RandomForestClassifier(n_estimators=50, random_state=0), {"min_samples_leaf": [1, 5, 20]}, cv=5)\nsearch.fit(X_train, y_train)\nprint(search.best_params_, round(search.score(X_test, y_test), 2))', output: '{\'min_samples_leaf\': 1} 0.94',
        },
      ],
      example: 'Banks and insurers often use boosted trees for tables with customer data. For image and language tasks they use neural networks, which suit such data better.',
      resources: [
        { id: 'islp', use: 'Chapter 8, Tree-Based Methods.' },
        { id: 'sklearn-mooc', use: 'The modules on decision trees and on ensembles, with their exercises.' },
      ],
      exercises: [
        { id: 'ds-4-1-e1', task: 'Train trees with a depth from 1 to 15 on the tumour data. Draw the training score and the cross-validation score.', check: 'The training score reaches 1.0, but the cross-validation score stops improving much earlier.' },
        { id: 'ds-4-1-e2', task: 'Add a scaled logistic regression to the comparison in this lesson.', check: 'It is at least as good as the forest. Write one sentence on which model you would choose, and why.' },
        { id: 'ds-4-1-e3', task: 'Create data with a rising trend and let a forest predict the next part. Then let it predict the change from step to step.', check: 'The first version stays flat after the training range, and the second follows the trend.' },
      ],
      toolIds: ['python', 'jupyterlab'],
      skills: ['Tree-based models', 'Hyperparameter tuning'],
      assessment: [
        { id: 'ds-4-1-q1', kind: 'choice', prompt: 'Why does a random forest use a different random part of the data for each tree?', options: ['To save memory', 'So that the trees make different mistakes, which partly cancel out', 'So that each single tree becomes as deep and as exact as possible'], answer: 1, why: 'Averaging copies of the same tree would change nothing.' },
        { id: 'ds-4-1-q2', kind: 'choice', prompt: 'A forest was trained on house prices up to 30 million. A palace worth 90 million comes along. What does it predict?', options: ['About 90 million', 'It reports an error for unknown sizes', 'At most about 30 million'], answer: 2, why: 'Its answers are averages of prices that it has seen.' },
        { id: 'ds-4-1-q3', kind: 'number', prompt: 'You try 4 values of one setting and 5 of another, with 5-fold cross-validation. How many models are trained during the search?', answer: 100, tolerance: 0, why: '4 x 5 x 5 = 100, plus one final training with the best values.' },
        { id: 'ds-4-1-q4', kind: 'choice', prompt: 'Boosting scores 0.912 and logistic regression 0.909. The folds vary by 0.02. What is reasonable?', options: ['Choose the simpler model, or collect more evidence', 'Choose boosting, because 0.912 is higher than 0.909', 'Average both numbers'], answer: 0, why: 'The difference is far smaller than the noise, and the simple model is easier to explain and maintain.' },
      ],
      projectIds: ['ds-p4-model-audit'],
      completion: ['You compared a tree model with a simple model on the same splits', 'You scored at least 70% in the assessment'],
      replaces: ['ds-m4'],
    },
    {
      id: 'ds-4-structure',
      title: 'Find groups and reduce columns',
      why: 'Often nobody has labelled the data, and you must find a useful order without inventing one.',
      hours: 6,
      prerequisites: ['ds-3-validation'],
      objectives: ['Group rows with k-means after sensible preparation', 'Judge whether the groups are real and useful', 'Use PCA to look at many columns at once'],
      topics: ['Distance and scaling', 'k-means', 'Number of groups', 'Principal component analysis', 'Limits of clustering'],
      lesson: [
        {
          heading: 'Similar means close, but close in what?',
          text: [
            'k-means puts rows into k groups so that each row is near the centre of its group. Near is a distance, so units matter. These six customers clearly form two types: three come rarely, and three come almost daily.',
            'The first attempt mixes them, because spending is in the thousands and a difference of 200 rupees outweighs 20 visits. After scaling, both columns count equally, and the two types appear. The numbers 0 and 1 are only names; their order means nothing. Which columns you use, and with what weight, is your decision, and it shapes the result.',
          ],
          code: 'import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.preprocessing import StandardScaler\n# visits per month, spending per month in PKR\ncustomers = np.array([[2, 9000], [3, 8800], [2, 9100], [20, 9050], [22, 8900], [21, 9000]])\nraw = KMeans(2, n_init=10, random_state=0).fit_predict(customers)\nscaled = KMeans(2, n_init=10, random_state=0).fit_predict(StandardScaler().fit_transform(customers))\nprint(raw)\nprint(scaled)', output: '[0 1 0 0 1 0]\n[1 1 1 0 0 0]',
        },
        {
          heading: 'How many groups?',
          text: [
            'The silhouette compares the distance to the own group with the distance to the nearest other group. It ranges from -1 to 1. The left number belongs to data with three real groups, and it is highest at k = 3. The right number belongs to pure noise.',
            'Look at the noise again. k-means divides it into groups without hesitation and still gets 0.43. The method always finds groups, even where there are none. So compare with shuffled data, repeat it with a different sample, and ask whether the groups stay the same.',
          ],
          code: 'import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\nrng = np.random.default_rng(12)\ncenters = np.array([[0, 0], [6, 0], [3, 6]])\ngroups = np.concatenate([rng.normal(c, 1, (50, 2)) for c in centers])\nnoise = rng.uniform(-3, 9, (150, 2))\nfor k in [2, 3, 4]:\n    line = [round(silhouette_score(d, KMeans(k, n_init=10, random_state=0).fit_predict(d)), 2) for d in (groups, noise)]\n    print(k, line)', output: '2 [0.53, 0.37]\n3 [0.71, 0.43]\n4 [0.59, 0.43]',
        },
        {
          heading: 'Thirteen columns on one sheet',
          text: [
            'Principal component analysis, or PCA, builds new axes as mixtures of the old columns. The first axis points where the data varies most. The wine data has 13 columns. Without scaling, one axis seems to explain everything, but only because a single column has very large numbers. After scaling, two axes keep 55% of the variation.',
            'Use PCA to draw complex data, to remove repeated information or to make other methods faster. An axis is a mixture and rarely has a simple name. And keep in mind what is lost: here 45%.',
          ],
          code: 'from sklearn.datasets import load_wine\nfrom sklearn.decomposition import PCA\nfrom sklearn.preprocessing import StandardScaler\nX = load_wine().data\nprint(X.shape)\nprint(PCA(2).fit(X).explained_variance_ratio_.round(2))\nprint(PCA(2).fit(StandardScaler().fit_transform(X)).explained_variance_ratio_.round(2))', output: '(178, 13)\n[1. 0.]\n[0.36 0.19]',
        },
        {
          heading: 'Are the groups worth anything?',
          text: [
            'Describe each group with its size and with the original columns, not the scaled ones. Show the description to somebody who knows the field. If the groups do not lead to different actions, they are decoration.',
            'Be careful with people. A group called "low value" can become a label that decides how somebody is treated, although the method only measured a distance. Do not present groups as natural types of human beings.',
          ],
        },
      ],
      example: 'Bike rental systems group their stations by the hours at which bikes leave and arrive. Commuter stations and leisure stations appear, and vans can be planned for each type.',
      resources: [
        { id: 'sklearn-clustering', use: 'The overview table compares the methods and shows when k-means fails.' },
        { id: 'islp', use: 'Chapter 12, Unsupervised Learning.' },
      ],
      exercises: [
        { id: 'ds-4-2-e1', task: 'Group the wine data without its labels, scaled and unscaled. Compare both results with the real types of wine.', check: 'With scaling, nearly all wines of a type land in the same group. Without scaling, many do not.' },
        { id: 'ds-4-2-e2', task: 'Draw two half-moons with make_moons, and try k-means and DBSCAN on them.', check: 'k-means cuts both moons apart. You can explain why, using the idea of a centre.' },
        { id: 'ds-4-2-e3', task: 'Repeat your grouping on five random samples of 80% of the rows.', check: 'You can say how many rows change their group, and what this means for trust.', hint: 'adjusted_rand_score compares two groupings and ignores the names of the groups.' },
      ],
      toolIds: ['python', 'jupyterlab'],
      skills: ['Clustering', 'Dimensionality reduction'],
      assessment: [
        { id: 'ds-4-2-q1', kind: 'choice', prompt: 'You group people by age in years and income in rupees, without scaling. What happens?', options: ['Income decides almost everything', 'Age decides almost everything', 'Both count equally'], answer: 0, why: 'Differences in income are in the thousands and drown the differences in age.' },
        { id: 'ds-4-2-q2', kind: 'choice', prompt: 'k-means returns 5 groups. What have you proven?', options: ['There are exactly 5 natural types in the data', 'The data has no noise', 'Nothing yet, because it always returns k groups'], answer: 2, why: 'You chose k. Whether the groups are real needs separate checks.' },
        { id: 'ds-4-2-q3', kind: 'number', prompt: 'Three components explain 48%, 22% and 9% of the variation. What percentage is lost if you keep these three?', answer: 21, tolerance: 0.01, unit: '%', why: '100 - 48 - 22 - 9 = 21.' },
        { id: 'ds-4-2-q4', kind: 'choice', prompt: 'How do you describe a group to the sales team?', options: ['With its number', 'With its size and its typical values in the original units', 'With the coordinates of its centre after scaling all columns'], answer: 1, why: '"400 customers who visit about 20 times a month" is useful. "Group 3 with a centre at 1.2" is not.' },
      ],
      projectIds: [],
      completion: ['You tested whether your groups stay the same on new samples', 'You scored at least 70% in the assessment'],
      replaces: ['ds-m4'],
    },
    {
      id: 'ds-4-time',
      title: 'Forecast what comes next',
      why: 'Orders, staff and energy are planned with forecasts, and time breaks the usual rules of testing.',
      hours: 8,
      prerequisites: ['ds-4-trees'],
      objectives: ['See trend and season in a series', 'Beat, or fail to beat, a seasonal baseline', 'Test on the future and give a range instead of a single number'],
      topics: ['Trend and season', 'Naive forecasts', 'Lags and rolling means', 'Rolling evaluation', 'Prediction intervals'],
      lesson: [
        {
          heading: 'Draw, then copy last week',
          text: [
            'The canteen now has 140 days of sales, with a weekly rhythm and a slow rise. Draw such a series first, and mark holidays and gaps. Then build the two simplest forecasts. The first says that every day will be like yesterday, and it is off by about 42 meals, because yesterday was a quiet Sunday. The second repeats the last week and is off by about 4.',
            'This seasonal naive forecast is the one to beat. Many expensive systems do not manage it. Report your error next to it, always.',
          ],
          code: 'import numpy as np\nimport pandas as pd\nrng = np.random.default_rng(13)\ndays = pd.date_range("2026-01-05", periods=140, freq="D")\nweek = np.tile([80, 85, 90, 88, 70, 30, 25], 20)\nsales = pd.Series(week + np.arange(140) * 0.2 + rng.normal(0, 4, 140), index=days)\ntrain, test = sales[:-14], sales[-14:]\nlast = np.repeat(train.iloc[-1], 14)\nweekly = np.tile(train[-7:], 2)\nprint(round(abs(test - last).mean(), 1))\nprint(round(abs(test - weekly).mean(), 1))', output: '41.8\n4.2',
        },
        {
          heading: 'Give the model only the past',
          text: [
            'To use a normal regression model, turn the series into a table. shift(1) moves the values down by one row, so that each day sees the value of the day before. The rolling mean is calculated after the shift. Without the shift it would contain the value that you want to predict, and that is leakage.',
            'If you forecast seven days ahead, yesterday is not known yet for the later days. Then the newest usable value is seven days old. Write down for each column when its value becomes known.',
          ],
          code: 'import pandas as pd\nsales = pd.Series([10, 12, 11, 15, 14])\nd = pd.DataFrame({"sales": sales, "yesterday": sales.shift(1), "mean_3": sales.shift(1).rolling(3).mean()})\nprint(d)', output: '   sales  yesterday     mean_3\n0     10        NaN        NaN\n1     12       10.0        NaN\n2     11       12.0        NaN\n3     15       11.0  11.000000\n4     14       15.0  12.666667',
        },
        {
          heading: 'Test forward, never at random',
          text: [
            'A random split would let the model learn from Friday in order to predict Thursday. TimeSeriesSplit always trains on earlier rows and tests on the next ones. Then the window moves on. You get several scores from different times of the year, and you see whether the model does badly in some of them.',
          ],
          code: 'import numpy as np\nfrom sklearn.model_selection import TimeSeriesSplit\nfor train, test in TimeSeriesSplit(3, test_size=2).split(np.arange(10)):\n    print(train[0], "to", train[-1], "then", test)', output: '0 to 3 then [4 5]\n0 to 5 then [6 7]\n0 to 7 then [8 9]',
        },
        {
          heading: 'A range is part of the forecast',
          text: [
            'The kitchen must decide how much to buy, and for this a single number is not enough. Collect the errors from the forward test and take their 10th and 90th percentiles. Add them to the forecast, and you have a simple 80% range. Then check it on new data: about 80% of the days should fall inside.',
            'Ranges grow with the distance. A forecast for next year with the same narrow range as for tomorrow is wrong. And no range covers a flood, a strike or a new competitor. Say so in the report.',
          ],
        },
      ],
      example: 'Hospitals forecast how many patients will arrive per hour. The weekly rhythm explains so much that many models add only a little to it, mainly on public holidays.',
      resources: [
        { id: 'fpp-python', use: 'Chapters 2 and 3 for graphs and season, 5 for baselines, intervals and testing, then 8 for exponential smoothing.' },
      ],
      exercises: [
        { id: 'ds-4-3-e1', task: 'Create a year of daily values with a trend, a weekly rhythm and noise. Compare three baselines: yesterday, the same day last week, and the mean.', check: 'Each has an MAE over several forward tests, and the weekly one wins.' },
        { id: 'ds-4-3-e2', task: 'Train a boosted tree on lags 7 and 14, a shifted rolling mean and the weekday.', check: 'You can say by how many percent it beats the weekly baseline, or that it does not.' },
        { id: 'ds-4-3-e3', task: 'Build an 80% range from past errors and count how many new days fall inside.', check: 'You report the real share, even if it is not 80%.' },
      ],
      toolIds: ['python', 'jupyterlab'],
      skills: ['Time series forecasting', 'Rolling evaluation', 'Prediction intervals'],
      assessment: [
        { id: 'ds-4-3-q1', kind: 'choice', prompt: 'Sales have a strong weekly rhythm. Which baseline is the fairest opponent for your model?', options: ['The value of yesterday', 'The value of the same weekday last week', 'The mean of all days since the shop was opened'], answer: 1, why: 'It already contains the rhythm. Beating the others is too easy.' },
        { id: 'ds-4-3-q2', kind: 'choice', prompt: 'What is wrong with d["mean"] = d["sales"].rolling(7).mean() as an input for the sales of the same day?', options: ['It contains the value to be predicted', 'Seven days are too few for a mean', 'Rolling means are not allowed'], answer: 0, why: 'The window ends with the current day. Shift by one first.' },
        { id: 'ds-4-3-q3', kind: 'number', prompt: 'The weekly baseline has an error of 20 and your model one of 17. By how many percent is your model better?', answer: 15, tolerance: 0.01, unit: '%', why: '(20 - 17) / 20 = 15%.' },
        { id: 'ds-4-3-q4', kind: 'choice', prompt: 'Your 80% range contained 55% of the real values last month. What does this mean?', options: ['The range is too wide, so it should be made smaller next time', 'The range is too narrow, so the forecast promises too much', 'The forecast is perfect'], answer: 1, why: 'Too many values fall outside. Widen the range, and look for a change in the data.' },
        { id: 'ds-4-3-q5', kind: 'choice', prompt: 'Which split fits a monthly forecast?', options: ['Random rows, so that every season is in both parts', 'Every second month', 'Training until June, testing on July, then moving forward'], answer: 2, why: 'It copies the real situation: only the past is known.' },
      ],
      projectIds: ['ds-p4-forecast'],
      completion: ['Your model was tested on several future periods', 'You scored at least 70% in the assessment'],
    },
    {
      id: 'ds-4-neural',
      title: 'Neural networks, and when to leave them out',
      why: 'Neural networks run image, speech and language products, and knowing how they learn protects you from both fear and hype.',
      hours: 8,
      prerequisites: ['ds-3-validation', 'ds-2-numpy'],
      objectives: ['Explain training as many small steps against the error', 'Say what a hidden layer adds', 'Decide whether a problem needs a network at all'],
      topics: ['Gradient descent', 'Learning rate', 'Hidden layers', 'PyTorch', 'Pretrained models and cloud GPUs'],
      lesson: [
        {
          heading: 'Learning is walking downhill',
          text: [
            'Start with a wrong line: w = 0 and b = 0. Measure the error. Then ask for each number in which direction the error would fall, and move it a tiny bit in this direction. Repeat this 3,000 times. The program finds the true values 3 and 5 by itself.',
            'This is gradient descent. A language model with billions of numbers learns with the same idea. Only the calculation of the directions is automatic, because nobody could write it down by hand.',
          ],
          code: 'import numpy as np\nrng = np.random.default_rng(14)\nx = rng.uniform(0, 10, 100)\ny = 3 * x + 5 + rng.normal(0, 1, 100)\nw, b = 0.0, 0.0\nfor step in range(3_000):\n    error = w * x + b - y\n    w -= 0.01 * (2 * error * x).mean()\n    b -= 0.01 * (2 * error).mean()\nprint(round(w, 1), round(b, 1))', output: '3.0 5.0',
        },
        {
          heading: 'The size of the steps',
          text: [
            'The learning rate says how large each step is. The goal here is 3. With a rate of 0.1 the program arrives. With 1.1 it jumps over the goal, lands further away on the other side and gets worse with every step.',
            'If your training error grows or becomes nan, make the rate smaller first. If the error hardly moves, make it larger. Draw the training and the validation error after every round. When the validation error rises again, stop: this is overfitting in slow motion.',
          ],
          code: 'import numpy as np\nw = 0.0\nfor rate in [0.1, 1.1]:\n    w = 0.0\n    for step in range(20):\n        w -= rate * 2 * (w - 3)\n    print(rate, round(w, 1))', output: '0.1 3.0\n1.1 -112.0',
        },
        {
          heading: 'What a hidden layer adds',
          text: [
            'The answer should be yes if exactly one of two switches is on. No straight line can separate these cases, so logistic regression gets half of them right, which is guessing. A network with one hidden layer of eight units bends the space and solves it.',
            'Each unit multiplies its inputs, adds them up and passes them through a bend. Without the bend, ten layers would be no more than one straight line.',
          ],
          code: 'import numpy as np\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.neural_network import MLPClassifier\nX = np.array([[0, 0], [0, 1], [1, 0], [1, 1]] * 50)\ny = X[:, 0] ^ X[:, 1]\nprint(LogisticRegression().fit(X, y).score(X, y))\nprint(MLPClassifier((8,), max_iter=3_000, random_state=0).fit(X, y).score(X, y))', output: '0.5\n1.0',
        },
        {
          heading: 'Do you need one?',
          text: [
            'For tables with some thousand rows, start with regression and boosted trees. Networks shine when the input is an image, a sound or a text, because they learn the useful features themselves. Even then you rarely start from nothing. Take a pretrained model and adapt its last layers with a few hundred examples of your own.',
            'For your first networks, use PyTorch. A small one trains on a normal PC. For larger ones, Google Colab and Kaggle offer notebooks with a graphics card, within limits that change from time to time. Do not upload private data there. If this subject grips you, continue with the Deep Learning discipline.',
          ],
        },
      ],
      example: 'A small farm project can photograph leaves with a phone and adapt a pretrained image model to recognize one disease. Training from nothing would need a hundred times as many pictures.',
      resources: [
        { id: 'pytorch-basics', use: 'Go through Learn the Basics from tensors to saving a model. It uses small pictures of clothes and runs on a normal PC.' },
        { id: 'islp', use: 'Chapter 10, Deep Learning, for the ideas behind the code.' },
      ],
      exercises: [
        { id: 'ds-4-4-e1', task: 'Extend the first program to two inputs, and compare your result with LinearRegression.', check: 'Both agree to one digit after the decimal point.' },
        { id: 'ds-4-4-e2', task: 'Finish the PyTorch basics tutorial, and draw the training and validation loss for ten rounds.', check: 'You can point to the round at which you would stop.' },
        { id: 'ds-4-4-e3', task: 'Compare MLPClassifier with a boosted tree on the tumour data, with scaling in a pipeline.', check: 'Your table shows the score, its spread and the training time of both.' },
      ],
      toolIds: ['python', 'jupyterlab', 'google-colab', 'kaggle-notebooks'],
      skills: ['Neural network basics', 'Gradient descent', 'PyTorch basics'],
      assessment: [
        { id: 'ds-4-4-q1', kind: 'choice', prompt: 'The training error grows from step to step. What do you try first?', options: ['More layers and more units', 'A smaller learning rate', 'More rounds'], answer: 1, why: 'Growing errors are the typical sign of steps that are too large.' },
        { id: 'ds-4-4-q2', kind: 'number', prompt: 'A weight is 2.0, its gradient is 4 and the learning rate is 0.1. What is the weight after one step of gradient descent?', answer: 1.6, tolerance: 0.001, why: '2.0 - 0.1 x 4 = 1.6. The step goes against the gradient.' },
        { id: 'ds-4-4-q3', kind: 'choice', prompt: 'Why does a network need a non-linear step between its layers?', options: ['It makes training faster and saves a lot of memory', 'It saves memory', 'Otherwise all layers together are one linear model'], answer: 2, why: 'A linear function of a linear function is still linear.' },
        { id: 'ds-4-4-q4', kind: 'choice', prompt: 'You have a table with 3,000 rows and 12 columns. Where do you begin?', options: ['With regression and boosted trees', 'With a large network on a rented graphics card', 'With a language model'], answer: 0, why: 'They are strong for tables of this size, quick to train and easier to check.' },
        { id: 'ds-4-4-q5', kind: 'choice', prompt: 'You have 400 photos of two types of damage. What is most promising?', options: ['Training a deep network from nothing', 'Adapting a pretrained image model', 'Using logistic regression on the file names'], answer: 1, why: 'The pretrained model already recognizes edges and shapes, so 400 photos can be enough for the last step.' },
      ],
      projectIds: [],
      completion: ['You trained one PyTorch model and can explain its loss curve', 'You scored at least 70% in the assessment'],
      replaces: ['ds-m6'],
    },
    {
      id: 'ds-4-responsible',
      title: 'Explain models and check for harm',
      why: 'A model with a good average can fail one group of people again and again, and the average will not tell you.',
      hours: 7,
      prerequisites: ['ds-4-trees', 'ds-3-experiments'],
      objectives: ['Show which inputs a model relies on', 'Measure errors for each group separately', 'Say when a model should not be built or used'],
      topics: ['Permutation importance', 'What explanations cannot say', 'Errors by group', 'Fairness measures', 'Privacy and appeals'],
      lesson: [
        {
          heading: 'What does the model rely on?',
          text: [
            'Take one column of the test data, shuffle it and measure how much worse the model gets. A large loss means that the model needs this column. This is permutation importance, and it works for every model. For the diabetes data, the body mass index comes first.',
            'Two warnings. If two columns carry the same information, each looks unimportant, because the other replaces it. And important for the model does not mean cause in the world. A forest that uses umbrellas to predict rain does not show that umbrellas make rain.',
          ],
          code: 'from sklearn.datasets import load_diabetes\nfrom sklearn.ensemble import RandomForestRegressor\nfrom sklearn.inspection import permutation_importance\nfrom sklearn.model_selection import train_test_split\ndata = load_diabetes(as_frame=True)\nX_train, X_test, y_train, y_test = train_test_split(data.data, data.target, random_state=0)\nmodel = RandomForestRegressor(random_state=0).fit(X_train, y_train)\nresult = permutation_importance(model, X_test, y_test, n_repeats=20, random_state=0)\norder = result.importances_mean.argsort()[::-1][:3]\nprint([data.feature_names[i] for i in order], result.importances_mean[order].round(2))', output: '[\'bmi\', \'s5\', \'bp\'] [0.14 0.09 0.04]',
        },
        {
          heading: 'Look at each group',
          text: [
            'A model decides on loans. In group X, 80 of 100 people would pay back, and in group Y 50 of 100. The first line shows that it is right in 92% of cases in X and in 75% in Y. The second line looks only at people who would pay back. In X, 95% of them get the loan. In Y, it is 60%.',
            'So 40% of the reliable people in Y are refused, against 5% in X. The overall accuracy of about 84% hides it completely. Always break your measures down by the groups that matter in your case, and give the number of people in each.',
          ],
          code: 'import pandas as pd\nd = pd.DataFrame({\n    "group": ["X"] * 100 + ["Y"] * 100,\n    "good": [1] * 80 + [0] * 20 + [1] * 50 + [0] * 50,\n    "approved": [1] * 76 + [0] * 4 + [1] * 4 + [0] * 16 + [1] * 30 + [0] * 20 + [1] * 5 + [0] * 45,\n})\nprint((d["good"] == d["approved"]).groupby(d["group"]).mean().to_dict())\nprint(d[d["good"] == 1].groupby("group")["approved"].mean().to_dict())', output: '{\'X\': 0.92, \'Y\': 0.75}\n{\'X\': 0.95, \'Y\': 0.6}',
        },
        {
          heading: 'Fair has more than one meaning',
          text: [
            'You could demand the same share of approvals in every group, or the same chance for all who would pay back, or that a score of 70% means the same for everybody. If the groups differ in their past, these goals usually cannot all be reached at once. This is mathematics, not a lack of effort. People must decide which goal matters here, and the decision belongs in the report.',
            'Removing the column for gender or origin does not solve the problem. The postcode, the school or a first name can carry the same information. Without the column, you only lose the ability to check.',
          ],
        },
        {
          heading: 'Sometimes the answer is no',
          text: [
            'Ask before you build. Can somebody lose a job, money, freedom or health because of a mistake? Can they find out, and appeal to a person? Do you have the right to use this data for this purpose? Many countries have laws about it, so ask a specialist and do not guess.',
            'Write a model card: one page that says what the model is for, what it is not for, which data it learned from, how well it works for each group, and who is responsible. If you cannot fill it in, the model is not ready.',
          ],
        },
      ],
      example: 'A program for sorting applications learned from ten years of hiring, mostly of men, and marked down résumés that contained the word "women\'s". The company stopped it.',
      resources: [
        { id: 'molnar-iml', use: 'Chapter 23 on permutation importance, 19 on partial dependence and 18 on SHAP. Read the parts on disadvantages twice.' },
      ],
      exercises: [
        { id: 'ds-4-5-e1', task: 'Calculate the permutation importance for your prediction project. Then add a copy of the most important column and repeat it.', check: 'The importance of both copies is lower than before. You can explain why.' },
        { id: 'ds-4-5-e2', task: 'Break down the recall and precision of your model by at least two groups, with the number of cases.', check: 'Each number has an interval, and you say which differences may be chance.' },
        { id: 'ds-4-5-e3', task: 'Write a model card for your project on one page.', check: 'It names at least two uses that you advise against.' },
      ],
      toolIds: ['python', 'jupyterlab'],
      skills: ['Model explanation', 'Fairness checks', 'Model cards'],
      assessment: [
        { id: 'ds-4-5-q1', kind: 'choice', prompt: 'Shuffling the column "age" makes the model much worse. What do you know?', options: ['Age is the true cause of the result in real life', 'The model uses age, or something that belongs to it', 'The model is unfair'], answer: 1, why: 'Importance describes the model. Causes and fairness need other checks.' },
        { id: 'ds-4-5-q2', kind: 'number', prompt: 'In a group, 50 people would pay back, and 35 of them were approved. What percentage of the reliable people was refused?', answer: 30, tolerance: 0.01, unit: '%', why: '15 of 50 were refused: 30%.' },
        { id: 'ds-4-5-q3', kind: 'choice', prompt: 'A team deletes the column "gender" and says that the model is now fair. What is your answer?', options: ['Right, because a model can only use the columns that it was given during training', 'Now it is less accurate, so it is fairer', 'Other columns may carry the same information, so measure the errors by group'], answer: 2, why: 'You need the column for the check, even if the model does not use it.' },
        { id: 'ds-4-5-q4', kind: 'choice', prompt: 'What belongs in a model card?', options: ['Intended use, limits, data and results by group', 'Only the accuracy', 'The complete source code with all of its versions'], answer: 0, why: 'It helps a reader to decide whether the model fits their case.' },
        { id: 'ds-4-5-q5', kind: 'choice', prompt: 'A school wants a model that reports pupils who may cheat, without any human check. What do you advise?', options: ['Build it with more data until its accuracy is above 95%, and then switch it on', 'Do not decide like this: mistakes hurt pupils who cannot defend themselves', 'Use a neural network'], answer: 1, why: 'Cheating is rare, so many alarms would be false, and nobody could correct them.' },
      ],
      projectIds: ['ds-p4-model-audit'],
      completion: ['Your model card was read by somebody who does not program', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      id: 'ds-p4-forecast',
      title: 'A forecast for a real decision',
      hours: 20,
      problem: 'Forecast a daily or hourly series for the next one to four weeks, with ranges, and turn the forecast into a decision such as an order quantity or a staff plan.',
      useCase: 'Supermarkets, power grids and call centres live on forecasts like this. The value lies in the decision and not in the third decimal place.',
      skills: ['Time series forecasting', 'Rolling evaluation', 'Prediction intervals', 'Communication'],
      toolIds: ['python', 'jupyterlab', 'git'],
      materials: 'A public series with at least two years of daily values or half a year of hourly ones, such as electricity use, bike rentals, visitors or air quality. Do not use share prices: they are very close to unpredictable, and the exercise would teach you the wrong lesson.',
      steps: [
        { title: 'Describe the decision', detail: 'Who decides what, how many days before, and what does it cost to have too much or too little?' },
        { title: 'Look at the series', detail: 'Draw the whole series, one month and the average week. Mark gaps, holidays and breaks.' },
        { title: 'Set up the forward test', detail: 'At least five test periods, each as long as the real forecast.' },
        { title: 'Measure the baselines', detail: 'The last value, the last season and a moving average.' },
        { title: 'Build two models', detail: 'One classical method, such as exponential smoothing, and one tree model with lags and calendar columns. Note when each input becomes known.' },
        { title: 'Add ranges', detail: 'Build an 80% range and check how many values really fall inside.' },
        { title: 'Decide', detail: 'Turn the forecast and the costs into an action, and calculate what it would have saved in the test periods.' },
        { title: 'Report', detail: 'One page for the person who decides, one page of technical detail, and a list of events that the forecast cannot know.' },
      ],
      deliverables: ['A repository that makes a new forecast with one command', 'A table with all models and baselines over all test periods', 'A report with a recommendation'],
      rubric: [
        { criterion: 'Forward test', weight: 30, full: 'Several periods, nothing from the future in any input' },
        { criterion: 'Comparison with baselines', weight: 20, full: 'The seasonal baseline is included, and losing to it is admitted' },
        { criterion: 'Ranges', weight: 20, full: 'Checked against reality, with the true share reported' },
        { criterion: 'Decision', weight: 20, full: 'The recommendation follows from the costs of both mistakes' },
        { criterion: 'Code', weight: 10, full: 'One command, tested functions, fixed versions' },
      ],
      mistakes: ['Using the real weather of the forecast day as an input, although only a weather forecast is known in advance', 'Showing only the test period that looks best', 'Smoothing the test data before measuring the error'],
      extensions: ['Forecast ten related series and check that the parts add up to the total', 'Track the error every week and raise an alarm when it doubles'],
      documentation: 'List every input with the time at which its value is known.',
      portfolio: 'Lead with the decision and the saving. Show the period in which the forecast failed, and explain it.',
      interview: 'Be ready for "Why not simply use last week?" Your table should answer it.',
    },
    {
      id: 'ds-p4-model-audit',
      title: 'Audit a model like an outsider',
      hours: 16,
      problem: 'Take a trained model, your own or a public one, and examine it as if you had to approve it: does it work, for whom does it fail, and what could go wrong?',
      useCase: 'Banks, hospitals and public offices have models reviewed before use. Laws in several places now demand it for risky uses.',
      skills: ['Model explanation', 'Fairness checks', 'Model evaluation', 'Writing'],
      toolIds: ['python', 'jupyterlab', 'git'],
      materials: 'A model for a decision about people, trained on public data that includes at least one group column, such as age or gender. OpenML has suitable census and credit tables. Read how the data was collected, and treat old data about people with respect.',
      steps: [
        { title: 'Describe the purpose', detail: 'Write down who is affected, what they can lose, and how they could object.' },
        { title: 'Repeat the result', detail: 'Reproduce the reported score. If you cannot, this is your first finding.' },
        { title: 'Search for leaks', detail: 'Check each column and the split.' },
        { title: 'Measure by group', detail: 'Error rates with intervals and counts, also for combinations such as young women.' },
        { title: 'Explain', detail: 'Permutation importance and partial dependence for the most important inputs. Look for substitutes of protected columns.' },
        { title: 'Stress it', detail: 'Feed in missing values, extreme values and slightly changed rows. Note strange jumps.' },
        { title: 'Weigh the options', detail: 'Compare at least two repairs, such as another limit or better data, with their side effects.' },
        { title: 'Decide', detail: 'Write the report with a clear verdict: use, use with conditions, or do not use.' },
      ],
      deliverables: ['An audit report of three to five pages with a verdict', 'The code of every check', 'A completed model card'],
      rubric: [
        { criterion: 'Checks', weight: 30, full: 'Leaks, groups, explanations and strange inputs are all covered' },
        { criterion: 'Statistics by group', weight: 25, full: 'Counts and intervals are given, and small groups are treated with care' },
        { criterion: 'Verdict', weight: 25, full: 'Follows from the findings and names conditions' },
        { criterion: 'Writing', weight: 20, full: 'A decision maker understands it, and the affected people are described with respect' },
      ],
      mistakes: ['Choosing the one fairness measure that looks good', 'Treating a group of 15 people like one of 5,000', 'Describing importance as cause'],
      extensions: ['Ask a second person to audit the same model, and compare the verdicts', 'Look up which rules apply to such a model in your country, and ask a specialist about the open points'],
      documentation: 'Number the findings, and link each one to the code that shows it.',
      portfolio: 'An audit that ends with "do not use" shows judgement. Do not soften it.',
      interview: 'Explain a finding to somebody who wants to launch the model tomorrow.',
      safety: 'Use public data only. Do not try to find out who the people in it are.',
    },
  ],
};
