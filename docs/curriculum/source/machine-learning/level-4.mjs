export default {
  goal: 'You can work without labels, across time, with rankings and with small neural networks, and you can say where a model fails and why.',
  modules: [
    {
      key: 'without-labels',
      title: 'Group, compress and inspect rows without labels',
      why: 'Labels are expensive, and most companies have far more unlabelled rows, which can still give groups, compact features and warnings.',
      hours: 12,
      after: ['vectors', 'rare-cases'],
      objectives: ['Write k-means and explain why it needs several starts', 'Test whether groups are real or invented', 'Compress columns with PCA and measure the loss', 'Find unusual combinations of normal values'],
      topics: ['k-means', 'Starting points', 'Stability of clusters', 'PCA', 'Anomaly detection', 'Isolation forest'],
      terms: {
        'Cluster': 'A group of rows that are close to each other.',
        'Centre': 'The mean of all rows in a cluster.',
        'Inertia': 'The sum of the squared distances from each row to its centre.',
        'Silhouette': 'A value up to 1 that compares the distance to the own group with that to the next one.',
        'PCA': 'Principal component analysis: new axes that keep as much spread as possible.',
        'Anomaly': 'A row that does not fit the pattern of the others.',
      },
      lesson: [
        ['Two steps, repeated', [
          'k-means needs a number of groups k and some starting centres. Step one: give each row to its nearest centre. Step two: move each centre to the mean of its rows. Repeat until nothing moves. Neither step can raise the sum of squared distances, so the method always ends.',
          'But it may end in the wrong place. Four of the five starts reach 872, and one stops at 2123, because two centres share one group while a third covers two. The library therefore tries ten starts with n_init=10 and keeps the best. Its default starting rule, k-means++, also spreads the first centres out.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs

def k_means(X, k, seed):
    rng = np.random.default_rng(seed)
    centres = X[rng.choice(len(X), k, replace=False)]
    for _ in range(100):
        distance = ((X[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
        group = distance.argmin(axis=1)                              # step one
        moved = np.array([X[group == g].mean(axis=0) for g in range(k)])   # step two
        if np.allclose(moved, centres):
            break
        centres = moved
    return distance.min(axis=1).sum()

X, _ = make_blobs(600, centers=5, cluster_std=0.9, random_state=6)
print("five starts:", [int(k_means(X, 5, seed)) for seed in range(5)])
print("library:", int(KMeans(5, n_init=10, random_state=0).fit(X).inertia_))
` }],
        ['Are the groups real?', [
          'k-means returns k groups even for pure noise. So train it twice, on two halves of the rows, and let both versions sort all rows. The agreement is 1.0 when both draw the same borders and near 0 when they agree only by chance.',
          'The first data set has four true groups. The silhouette is highest at 4, and the agreement is 1.0. The noise reaches a silhouette of only 0.41, but its agreement at 4 is 0.82, because a square can be cut into four corners again and again. No single number is proof. Ask in addition: would we treat these groups differently?',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import adjusted_rand_score, silhouette_score
X, _ = make_blobs(600, centers=4, cluster_std=0.9, random_state=6)
noise = np.random.default_rng(0).uniform(-10, 10, (600, 2))
for name, data in [("groups", X), ("noise", noise)]:
    for k in [3, 4, 5]:
        one = KMeans(k, n_init=10, random_state=0).fit(data[:300]).predict(data)
        two = KMeans(k, n_init=10, random_state=0).fit(data[300:]).predict(data)
        shape, same = silhouette_score(data, one), adjusted_rand_score(one, two)
        print(f"{name} k={k}  silhouette {shape:.2f}  agreement {same:.2f}")
` }],
        ['Fewer columns, nearly the same answer', [
          'Neighbouring pixels of a digit are alike, so 64 columns repeat themselves. PCA turns the axes: the first new column points in the direction of the largest spread, the second is at right angles to it, and so on. The function svd from linear algebra delivers these directions.',
          'Ten new columns keep 74% of the spread and give an accuracy of 0.936. Twenty reach 0.961, and all 64 pixels 0.967. Fewer columns mean less memory and faster search. Two are fine for a picture, but they lose too much for a model: 0.573.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
X, y = load_digits(return_X_y=True)
_, s, directions = np.linalg.svd(X - X.mean(axis=0), full_matrices=False)
share = (s ** 2 / (s ** 2).sum()).cumsum()
near = KNeighborsClassifier(3)
for k in [2, 10, 20]:
    score = cross_val_score(make_pipeline(PCA(k, random_state=0), near), X, y, cv=5)
    print(k, "columns keep", share[k - 1].round(2), " accuracy", score.mean().round(3))
print("all 64:", cross_val_score(near, X, y, cv=5).mean().round(3))
` }],
        ['Every value normal, the pair impossible', [
          'A motor runs hotter under load. A temperature of 75 degrees is fine at full load, but not at 25%. All three test rows pass the simple limits. An isolation forest cuts the data at random places, and rows that are alone after few cuts look strange.',
          'Only 0.6% and 0.0% of the normal rows look stranger than the first two test rows. The third is ordinary with 83%. Remember that strange does not mean broken. Let a person label the first 50 alarms, and you own the start of a supervised data set.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import IsolationForest
rng = np.random.default_rng(0)
load = rng.uniform(20, 100, 1000)                       # percent
heat = 40 + 0.4 * load + rng.normal(0, 2, 1000)         # degrees
X = np.column_stack([load, heat])
test = np.array([[25, 75], [95, 45], [60, 64]])
print("inside the limits:", [bool(20 <= a <= 100 and 40 <= b <= 85) for a, b in test])
forest = IsolationForest(n_estimators=300, random_state=0).fit(X)
usual, now = forest.score_samples(X), forest.score_samples(test)
print("normal rows that look stranger:", [(usual < n).mean().round(3).item() for n in now])
` }],
      ],
      example: 'A telephone company named seven customer groups and printed posters about them. A repeated run one month later gave seven other groups, and nobody had checked the agreement before the posters were printed.',
      resources: {
        'sklearn-clustering': 'Compare the overview table of methods, and read the parts on k-means and on evaluating clusters.',
        'mml-book': 'Read about principal component analysis when you want to know why the directions of largest spread come from linear algebra.',
      },
      exercises: [
        ['Draw the 600 points and the final centres for the start that ends at 2123.', 'You can see one centre between two groups and two centres that share one group.'],
        ['Run k-means with k = 2 on make_circles(400, noise=0.1, factor=0.4) and compare with the true rings.', 'About half of the points are wrong. k-means cuts a ring in two, because it can only draw straight borders between centres.'],
        ['Give each digit the distances to 30 k-means centres as new features and train a logistic regression on them.', 'You report the accuracy next to that of the raw pixels, and the centres were learned inside the pipeline.', 'KMeans has a transform method.'],
        ['Add 1% of swapped load and temperature values to the motor data and measure how many of them are among the strangest 1%.', 'You report a recall and one example of a swapped row that no method can notice.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Clustering', 'Dimensionality reduction', 'Anomaly detection'],
      quiz: [
        { q: 'A cluster holds the points 2, 4 and 9 on one axis. What is the sum of the squared distances to its centre?', n: 26, tol: 0.001, calc: '(2-5)**2 + (4-5)**2 + (9-5)**2', why: 'The mean is 5. The squared distances are 9, 1 and 16, together 26.' },
        { q: 'Five starts of k-means end at 410, 408, 408, 730 and 408. Which result do you use?', a: ['One with 408, because the sum is smallest', 'The mean of the five results, about 473', 'The one with 730, because its groups are widest'], why: 'All five solve the same task, and a smaller sum is a better solution. Centres of different runs cannot be averaged.' },
        { q: 'A manager wants 6 customer groups because there are 6 sales teams. The agreement of two halves is 0.31. What do you say?', a: ['Six groups are not stable in this data', 'Six groups are proven, because the method returned them', 'Six groups are right as soon as there are more rows'], why: 'k-means always returns the number you ask for. Low agreement says that the borders are mostly accidental.' },
        { q: 'PCA is trained on the whole table before cross-validation. What is this?', a: ['A small leak, because the test rows shaped the axes', 'Correct, because PCA does not use the labels at all', 'Correct, as long as the columns were standardized before'], why: 'Without labels the damage is usually small, but the score is still not from unseen rows. Put PCA into the pipeline.' },
        { q: 'An anomaly detector flags 200 of 20,000 machine hours, and 12 were real faults. What is its precision?', n: 0.06, tol: 0.0005, calc: '12 / 200', why: '12 of 200 is 0.06. This may still be useful if a check is cheap, and the 200 checked hours become labels.' },
      ],
      projects: [],
      completion: ['Your own k-means reaches the same sum as the library with enough starts', 'Every clustering that you report comes with an agreement value', 'You scored at least 70% in the assessment'],
      bridge: 'So far the order of the rows did not matter; for demand, prices and sensors it decides everything.',
    },
    {
      key: 'time',
      title: 'Predict the future with time-aware validation',
      why: 'Demand, load and traffic models are used tomorrow, and a shuffled test tells you how well you could have predicted yesterday.',
      hours: 13,
      after: ['ensembles', 'validation'],
      objectives: ['Test forward in time with several cut points', 'Build lag and window features that respect the lead time', 'Find a feature that looks into the future', 'Predict the quantile that a stock decision needs'],
      topics: ['Forward validation', 'Lag features', 'Rolling windows', 'Lead time', 'Quantile loss', 'Seasonal baselines'],
      terms: {
        'Lag': 'An earlier value used as a feature, such as the demand 7 days ago.',
        'Rolling window': 'A calculation over the last n days that moves forward with time.',
        'Lead time': 'The time between the prediction and the day it is for.',
        'Backtest': 'Repeating the past: train up to a day, predict what follows, move on.',
        'Seasonality': 'A pattern that repeats, for example every week or year.',
        'Quantile': 'The value that a given share of the outcomes does not exceed.',
      },
      lesson: [
        ['The shuffled test knows both neighbours', [
          'A demand series wanders slowly and has a weekly pattern. With shuffled folds, the model is asked about day 500 after it has seen days 499 and 501. It fills a gap and is wrong by only 5.2 units.',
          'TimeSeriesSplit trains on the past and tests on the days that follow. Now the error is 16.5. Copying the value of last week, with no model at all, has 7.8. The shuffled test would have sent a model into use that is twice as bad as a copy. Always write this seasonal copy down as your baseline.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import KFold, TimeSeriesSplit, cross_val_score
rng = np.random.default_rng(0)
day = np.arange(1000)
level = np.cumsum(rng.normal(0, 3, 1000))               # demand wanders slowly
y = 200 + level + 15 * np.sin(2 * np.pi * day / 7) + rng.normal(0, 4, 1000)
X = np.column_stack([day, day % 7])
model = HistGradientBoostingRegressor(random_state=0)
shuffled, forward = KFold(5, shuffle=True, random_state=0), TimeSeriesSplit(5)
for name, cv in [("shuffled", shuffled), ("forward", forward)]:
    s = -cross_val_score(model, X, y, cv=cv, scoring="neg_mean_absolute_error")
    print(name, s.mean().round(1))
print("copy last week:", abs(y[7:] - y[:-7]).mean().round(1))
` }],
        ['Features that existed on the day of the order', [
          'The shop orders goods 7 days ahead. So on each row, only values that are at least 7 days old may appear: the demand 7, 14 and 21 days before, and a mean over 28 days that is shifted by 7. The function shift does this.',
          'The honest model misses by 5.65 units and the copy by 5.81. That is a gain of 3%, small but real. Then somebody adds a "7-day mean" and forgets the shift. The window contains the day itself, and the error drops to 3.88. A sudden, large gain from a simple feature is a reason to search for a fault, not to celebrate.',
        ], { lang: 'python', code: `
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
rng = np.random.default_rng(0)
n, lead = 1000, 7                                        # we order 7 days ahead
level = np.cumsum(rng.normal(0, 1.5, n))
week = 15 * np.sin(2 * np.pi * np.arange(n) / 7)
t = pd.DataFrame({"y": 200 + level + week + rng.normal(0, 4, n)})
for lag in [7, 14, 21]:
    t[f"lag{lag}"] = t["y"].shift(lag)
t["mean28"] = t["y"].shift(lead).rolling(28).mean()
t["fault"] = t["y"].rolling(7).mean()                    # contains the day itself
t = t.dropna()
train, test = t[:-200], t[-200:]

def error(columns):
    model = Ridge().fit(train[columns], train["y"])
    return abs(model.predict(test[columns]) - test["y"]).mean().round(2)

honest = ["lag7", "lag14", "lag21", "mean28"]
print("copy last week:", abs(test["y"] - test["lag7"]).mean().round(2))
print("honest:", error(honest), " with the fault:", error(honest + ["fault"]))
` }],
        ['How many meals should the kitchen prepare?', [
          'A meal too few loses 90 rupees, and a meal too many wastes 30. If you prepare the mean, you run out far too often. The best amount is the quantile 90 / (90 + 30) = 0.75: enough in three of four hours.',
          'Boosting can learn a quantile directly with loss="quantile". The kitchen that prepares the mean pays 133.2 rupees per hour for its errors, and the one with the 75% quantile pays 109.1. The model did not become more accurate. It answers the right question now.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor
rng = np.random.default_rng(1)
hour = rng.integers(8, 22, 4000)
meals = rng.poisson(5 + 12 * np.exp(-((hour - 13) / 2.0) ** 2))
X = hour.reshape(-1, 1)
A, B, a, b = X[:3000], X[3000:], meals[:3000], meals[3000:]

def cost(stock):
    lost, waste = np.maximum(b - stock, 0), np.maximum(stock - b, 0)
    return (90 * lost + 30 * waste).mean().round(1)      # rupees per hour

mean = HistGradientBoostingRegressor(random_state=0)
q75 = HistGradientBoostingRegressor(loss="quantile", quantile=0.75, random_state=0)
for name, m in [("mean", mean), ("75% quantile", q75)]:
    stock = m.fit(A, a).predict(B)
    print(name, cost(stock), "rupees, enough in", f"{(b <= stock).mean():.0%}")
` }],
        ['Test it like a year of work', [
          'One cut point can be a lucky week. Move it forward several times, train again each time and list the error per period. The spread shows holidays and sudden changes. Leave a gap between training and test when labels arrive late.',
          'Trees cannot follow a rising level beyond the values that they know. Predict the difference to last week instead, and add last week again afterwards. For hundreds of products, train one model on all of them with the product as a category. It learns shared patterns that a single short series cannot show.',
        ]],
      ],
      example: 'An energy supplier tested with the measured weather of the target day and was very satisfied. In use, only the weather forecast of the day before was available, and the error rose by a third.',
      resources: {
        'fpp-python': 'Read the parts on evaluating forecast accuracy and on time series cross-validation, and use its simple methods as baselines.',
        'sklearn-mooc': 'Look for the part on non-i.i.d. data, which shows how a shuffled split misleads for time series.',
      },
      exercises: [
        ['Change the lead time in the second program to 14 days and repair every feature that is no longer allowed.', 'lag7 is gone, the window is shifted by 14, and the baseline copies the value from 14 days before. The errors grow.'],
        ['Calculate the best quantile when a missing meal costs 45 rupees and a wasted one 45, and when they cost 200 and 10.', 'The quantiles are 0.5 and about 0.952.'],
        ['Write a test that finds future values: change y from day 700 on and calculate all features again.', 'Features of rows up to day 706 stay identical for a lead time of 7 days. The faulty window fails this test at day 700.', 'pandas.testing.assert_frame_equal'],
        ['Train the first model on the difference to last week.', 'The forward error falls to about the level of the copy or below it, because the wandering level is gone.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Time series validation', 'Lag features', 'Quantile prediction', 'Backtesting'],
      quiz: [
        { q: 'You predict sales 3 days ahead. Which feature is allowed?', a: ['The mean of days 3 to 9 before the target day', 'The mean of days 1 to 7 before the target day', 'The sales on the day before the target day'], why: 'On the day of the prediction, the last two days before the target have not happened yet.' },
        { q: 'A missing spare part costs 700 and a part too many costs 100. Which quantile of the demand do you store?', n: 0.875, tol: 0.001, calc: '700 / (700 + 100)', why: '700 / 800 = 0.875. The more a shortage costs, the higher the quantile.' },
        { q: 'The shuffled error is 4, the forward error 11, and the seasonal copy has 9. What do you do?', a: ['Improve the model until it beats 9 in the forward test', 'Use it, because it beats the copy in the shuffled test', 'Average both errors and compare the result with 9'], why: 'Only the forward test looks like real use, and there the copy still wins.' },
        { q: 'Demand grew by 20% every year. A forest predicts flat values for next year. Why?', a: ['It can only return averages of known values', 'It has too few trees to see the growth of the demand', 'It needs standardized columns to continue a trend'], why: 'A leaf holds the mean of training labels. Let it predict the change or the ratio to last year instead.' },
        { q: 'A new 30-day window halves the error. What do you check first?', a: ['Whether the window contains days after the prediction', 'Whether a window of 60 days would halve it again', 'Whether the training becomes too slow with this window'], why: 'Such gains are rare and leaks are common. Change future values on purpose and see whether the feature moves.' },
      ],
      projects: ['bike-demand'],
      completion: ['Your forecast is compared with a seasonal copy at several cut points', 'An automatic test proves that no feature sees the future', 'You scored at least 70% in the assessment'],
      bridge: 'You can predict one number well; an app with 10,000 films must instead choose which ten to show.',
    },
    {
      key: 'recommend-rank',
      title: 'Recommend and rank items for each user',
      why: 'Shops, video apps, job boards and search pages earn or lose with the first five places, so ranking has its own models and metrics.',
      hours: 15,
      after: ['gradient-descent', 'thresholds', 'without-labels'],
      objectives: ['Train a matrix factorization with your own loop', 'Calculate NDCG for one list', 'Learn an order from pairs', 'Plan a two-stage system and name its feedback loops'],
      topics: ['Matrix factorization', 'Embeddings', 'NDCG', 'Pairwise learning to rank', 'Two-stage systems', 'Cold start', 'Position bias'],
      terms: {
        'Matrix factorization': 'Describing each user and each item by a short vector whose dot product predicts the rating.',
        'Embedding': 'A learned vector that stands for a user, an item or a word.',
        'NDCG': 'A list score from 0 to 1 that counts good items more when they stand higher.',
        'Candidate generation': 'The fast first stage that picks some hundred items out of millions.',
        'Cold start': 'The problem that new users and new items have no history.',
        'Position bias': 'Items get clicks because they stand at the top, not because they are better.',
      },
      lesson: [
        ['Describe people and films by four numbers', [
          'We have 300 users, 120 films, and 40 ratings from each user. Nobody told us what makes a film funny or slow. Matrix factorization gives each user and each film four unknown numbers. Their dot product, plus a constant for each film, is the predicted rating.',
          'The training is the gradient descent that you know, one rating at a time. The error on hidden ratings falls from 0.95 stars for the plain mean to 0.46. The random part of the ratings alone is 0.4. The four numbers have become embeddings: films with similar vectors are liked by the same people.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
users, films, k = 300, 120, 4
taste, style = rng.normal(0, 0.6, (users, k)), rng.normal(0, 0.6, (films, k))
seen = [(u, i) for u in range(users) for i in rng.choice(films, 40, replace=False)]
u, i = np.array(seen).T
quality = rng.normal(0, 0.4, films)
stars = 3.5 + quality[i] + (taste[u] * style[i]).sum(axis=1) + rng.normal(0, 0.4, len(u))
test = rng.random(len(u)) < 0.2
mean, bias = stars[~test].mean(), np.zeros(films)
P, Q = rng.normal(0, 0.1, (users, k)), rng.normal(0, 0.1, (films, k))

def rmse(part):
    guess = mean + bias[i[part]] + (P[u[part]] * Q[i[part]]).sum(axis=1)
    return np.sqrt(((guess - stars[part]) ** 2).mean()).round(2)

print("nearly only the mean:", rmse(test))
for epoch in range(1, 41):
    for r in rng.permutation(np.flatnonzero(~test)):
        a, b = u[r], i[r]
        e = stars[r] - (mean + bias[b] + P[a] @ Q[b])
        bias[b] += 0.02 * (e - 0.05 * bias[b])
        P[a], Q[b] = (P[a] + 0.02 * (e * Q[b] - 0.05 * P[a]),
                      Q[b] + 0.02 * (e * P[a] - 0.05 * Q[b]))
    if epoch in (1, 10, 40):
        print("epoch", epoch, " known", rmse(~test), " hidden", rmse(test))
` }],
        ['Score the list, not the stars', [
          'A user sees ten items, so an error on place 500 is irrelevant. NDCG gives each item its usefulness, here 0 to 3, and divides it by the logarithm of its place plus one. The sum is compared with the best possible order.',
          'The first list has its good items on top and scores 0.976. The second holds the same items in reverse and gets 0.53. Compare every system with "most popular items", which is hard to beat for new users.',
        ], { lang: 'python', code: `
import numpy as np
def ndcg(gains, k):
    gains = np.array(gains, dtype=float)
    weight = 1 / np.log2(np.arange(2, k + 2))           # place 1, 2, ... k
    best = np.sort(gains)[::-1][:k]
    return (gains[:k] * weight).sum() / (best * weight).sum()

print("good items first:", round(ndcg([3, 2, 0, 0, 1], 5), 3))
print("good items last: ", round(ndcg([0, 0, 1, 2, 3], 5), 3))
` }],
        ['Learn the order from pairs', [
          'In a search result, the exact score has no meaning. Only the order counts. So train on pairs: the features of item A minus those of item B, and the label "A was more useful". A logistic regression on these differences learns weights for ranking.',
          'The learned order puts the best of ten items on the first place in 66% of the test searches. Sorting by rating alone manages 26%. LightGBM and XGBoost offer the same idea with boosted trees, under the name LambdaMART. Keep all results of one search on the same side of the split.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0)
searches, shown = 400, 10
X = rng.normal(size=(searches, shown, 3))               # text match, price, rating
useful = X @ np.array([1.5, -1.0, 0.8]) + rng.normal(0, 1, (searches, shown))
pairs, first = [], []
for s in range(300):                                    # the last 100 are the test
    for a, b in rng.integers(0, shown, (15, 2)):
        if a != b:
            pairs.append(X[s, a] - X[s, b])
            first.append(int(useful[s, a] > useful[s, b]))
model = LogisticRegression(fit_intercept=False).fit(pairs, first)

def best_on_top(score):
    return np.mean([useful[s, score[s].argmax()] == useful[s].max()
                    for s in range(300, searches)]).round(2)

print("learned order:", best_on_top(X @ model.coef_[0]))
print("by rating only:", best_on_top(X[:, :, 2]))
` }],
        ['Two stages, and a mirror', [
          'No system scores two million items in 50 milliseconds with a large model. Stage one fetches about 500 candidates: neighbours of the user vector, popular items, new items. Stage two ranks these with many features. New users get popular items and one or two questions.',
          'The system then learns from clicks that it caused itself. Items on place one get clicks because of the place, and items that were never shown get none. Store the place with every click, and show a small random share of other items, so that the data does not become a mirror. An A/B test decides in the end, because old clicks cannot tell how people react to a new list.',
        ]],
      ],
      example: 'A music app improved its offline NDCG by 4%, and the listening time stayed flat. The new model had only pushed songs upwards that users would have found anyway.',
      resources: {
        'd2l': 'Read the chapter on recommender systems, beginning with matrix factorization, and compare its loss with yours.',
        'mml-book': 'Look for the singular value decomposition, the algebra behind factorizing a matrix.',
      },
      exercises: [
        ['Calculate by hand the NDCG for the gains [0, 3, 1] with k = 3.', 'The sum is 0 + 3 x 0.631 + 1 x 0.5 = 2.393, the best is 3 + 0.631 = 3.631, and the result is 0.659.'],
        ['Change k in the factorization to 1, 4 and 30 and compare the hidden error.', 'One number per film is too few. With 30 the known error keeps falling while the hidden error is no better than with 4.'],
        ['Write the popularity baseline: rank films by their mean rating, pulled towards the general mean for films with few ratings.', 'A film with one rating of 5 stars does not stand on place one.', '(sum + 10 * mean) / (count + 10)'],
        ['Draw a two-stage system for a job board. Write numbers for each stage: items in, items out, milliseconds.', 'The times add up to less than 200 ms, and new jobs have a way to be shown.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      otherTools: ['LightGBM or XGBoost'],
      skills: ['Recommender systems', 'Learning to rank', 'Ranking metrics', 'Embeddings'],
      quiz: [
        { q: 'A user vector is [0.5, -1.0] and a film vector is [0.8, -0.4]. The mean is 3.5 and the film constant is 0.2. What rating is predicted?', n: 4.5, tol: 0.001, calc: '3.5 + 0.2 + 0.5*0.8 + (-1.0)*(-0.4)', why: 'The dot product is 0.4 + 0.4 = 0.8, and 3.5 + 0.2 + 0.8 = 4.5.' },
        { q: 'Why can a system with a better rating error still be worse in the app?', a: ['The error counts all items, but users see only the top', 'The error is measured in stars, but users give clicks', 'Better predictions always need more time for the answer'], why: 'Small improvements on items that nobody sees lower the error and change nothing on the first page.' },
        { q: 'A new film has no ratings. What helps in the first week?', a: ['Its genre and cast, and a few planned showings', 'More training epochs for the matrix factorization', 'A longer vector for each user and for each film'], why: 'Without ratings, the film vector stays near its random start. Content features and exploration give it a first signal.' },
        { q: 'Clicks show that place 1 gets 30% and place 5 gets 4%. What follows for the training?', a: ['The place must be taken into account', 'Items on place 5 are of low quality', 'Clicks can be used as they are, because users chose freely'], why: 'Many users never look at place 5. Without a correction, the model learns to repeat the old order.' },
        { q: 'You split the rows of a search log at random into training and test. What is wrong?', a: ['Results of the same search land on both sides', 'Search logs must not be used for training', 'The test part has too few different items'], why: 'The rows of one search share the user, the words and the moment. Split by search, and better still by time as well.' },
      ],
      projects: ['film-ranker'],
      completion: ['Your factorization beats the mean and the popularity baseline on hidden ratings', 'You can calculate NDCG for five items on paper', 'You scored at least 70% in the assessment'],
      bridge: 'Embeddings are already a small neural network; the next module adds hidden layers and automatic gradients.',
    },
    {
      key: 'neural',
      title: 'Build a first neural network and know when to use it',
      why: 'You must be able to train a small network, and just as important, to say when a boosted tree is the better tool.',
      hours: 15,
      after: ['logistic', 'overfitting', 'tuning'],
      objectives: ['Explain what a hidden layer adds', 'Write forward and backward steps in NumPy', 'Train a network with mini-batches in PyTorch', 'Choose between trees, networks and pretrained models'],
      topics: ['Hidden units', 'ReLU', 'Backpropagation', 'PyTorch training loop', 'Dropout', 'Networks or trees'],
      terms: {
        'Hidden layer': 'Units between input and output that calculate their own features.',
        'ReLU': 'A function that keeps positive numbers and turns negative ones into 0.',
        'Backpropagation': 'Calculating all gradients from the output back to the input with the chain rule.',
        'Epoch': 'One pass through all training rows.',
        'Tensor': 'An array in PyTorch that can also record how it was calculated.',
        'Dropout': 'Switching off random units during training to reduce overfitting.',
        'Pretrained model': 'A network that was already trained on a very large data set.',
      },
      lesson: [
        ['A ring that no line can separate', [
          'One class forms an inner ring and the other an outer one. Logistic regression gets half of the points right, like a coin. Add a hidden layer: eight units, each a weighted sum followed by ReLU. Each unit bends the plane along one line, and together they fence in the inner ring.',
          'The forward part calculates h, then p. The backward part starts with p - y, exactly as in logistic regression. It passes this error through the weights v to the hidden units, but only where the unit was active. This is the chain rule, and it is called backpropagation. After 200 steps all 400 training points are right.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import make_circles
X, y = make_circles(400, noise=0.1, factor=0.4, random_state=0)
rng = np.random.default_rng(0)
W, b = rng.normal(0, 1, (2, 8)), np.zeros(8)          # input -> 8 hidden units
v, c = rng.normal(0, 1, 8), 0.0                       # hidden units -> score
for step in range(2001):
    h = np.maximum(0, X @ W + b)                      # forward, with ReLU
    p = 1 / (1 + np.exp(-(h @ v + c)))
    if step in (0, 200, 2000):
        loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
        print(step, loss.round(3), ((p > 0.5) == y).mean())
    d = (p - y) / len(y)                              # backward, start with p - y
    back = np.outer(d, v) * (h > 0)                   # share of each hidden unit
    v, c = v - 0.5 * h.T @ d, c - 0.5 * d.sum()
    W, b = W - 0.5 * X.T @ back, b - 0.5 * back.sum(axis=0)
` }],
        ['PyTorch writes the backward part for you', [
          'The next network reads the 8 x 8 digits. PyTorch records each calculation, and loss.backward() fills in all gradients. The five lines inside the inner loop are the same in almost every project: predict, loss, clear old gradients, backward, step. Forgetting zero_grad adds up the gradients of all batches and is a classic mistake.',
          'AdamW is a version of gradient descent that adapts the step for each weight. Dropout works only after model.train() and rests after model.eval(). After 40 epochs the network is right for 97.6% of the 450 test digits. Your nearest neighbours reached about the same.',
        ], { lang: 'python', code: `
import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn
torch.manual_seed(0)
X, y = load_digits(return_X_y=True)
A, B, a, b = train_test_split(X / 16, y, stratify=y, random_state=0)
A, B = torch.tensor(A, dtype=torch.float32), torch.tensor(B, dtype=torch.float32)
a, b = torch.tensor(a), torch.tensor(b)
model = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Dropout(0.2), nn.Linear(64, 10))
optimizer = torch.optim.AdamW(model.parameters(), lr=0.003)
for epoch in range(1, 41):
    model.train()
    for rows in torch.randperm(len(A)).split(64):
        loss = nn.functional.cross_entropy(model(A[rows]), a[rows])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    if epoch in (1, 10, 40):
        model.eval()
        with torch.no_grad():
            right = (model(B).argmax(dim=1) == b).float().mean().item()
        print("epoch", epoch, " test accuracy", round(right, 3))
print(sum(p.numel() for p in model.parameters()), "weights")
` }],
        ['When training goes wrong', [
          'Test the machinery before the model. Train on 20 rows only: the loss must go to almost zero. If it does not, there is a fault in the code or in the labels. Check the first loss as well. With 10 classes and no knowledge it should be near ln(10) = 2.3.',
          'If the loss jumps, lower the learning rate. If the validation loss rises while the training loss falls, stop earlier, add dropout, or use weight decay, which is the ridge penalty under another name. Scale the inputs, just as you did for the line.',
        ]],
        ['Trees, networks or a rented brain?', [
          'For a table with 50,000 rows of mixed columns, begin with boosted trees. They train in seconds, need no scaling and are hard to beat. Networks win where the raw input has structure: pixels, sound, text, long sequences. They also help when several inputs or several targets must be learned together.',
          'You rarely start from zero there. Take a pretrained model, use its output vectors as columns, and put a logistic regression on top. With 500 labelled pictures this often beats a network of your own by far. The disciplines Deep Learning, Computer Vision and Natural Language Processing continue from here.',
        ]],
      ],
      example: 'A marketplace added text vectors from a pretrained model to its table of prices and sellers. The boosted trees stayed in charge, and the new columns cut the wrong product categories by a fifth.',
      resources: {
        'pytorch-basics': 'Work through all pages of this tutorial and rebuild its training loop without looking.',
        'd2l': 'Read the parts on multilayer perceptrons and backpropagation, and run the versions from scratch.',
      },
      exercises: [
        ['Set all starting weights of the NumPy network to zero and run it again.', 'The loss stays at 0.693. All units are identical and inactive, so no gradient flows.'],
        ['Remove ReLU from the forward and the backward part.', 'The accuracy stays near 0.5. Two linear layers without a bend are still one linear model.'],
        ['Reduce the hidden layer to 2 units.', 'The accuracy stays clearly below 1.0, because two lines cannot fence in a ring.'],
        ['Train a boosted model and a PyTorch network on the same table of your choice with the same time budget of one hour.', 'Your table shows score, spread, training time and hours of work for both, and one sentence recommends one of them.'],
      ],
      tools: ['python', 'google-colab', 'jupyterlab'],
      otherTools: ['PyTorch'],
      skills: ['Neural networks', 'Backpropagation', 'PyTorch', 'Model selection'],
      quiz: [
        { q: 'A network has 30 inputs, one hidden layer with 20 units and 1 output, each with a constant. How many weights does it have?', n: 641, tol: 0, calc: '30*20 + 20 + 20*1 + 1', why: '30 x 20 + 20 constants = 620, and 20 + 1 = 21 for the output: 641.' },
        { q: 'A hidden unit has the inputs 2 and -1, the weights 0.5 and 3, and the constant 1. What does it return after ReLU?', n: 0, tol: 0, calc: 'max(0, 2*0.5 + (-1)*3 + 1)', why: 'The sum is 1 - 3 + 1 = -1, and ReLU turns negative numbers into 0.' },
        { q: 'Your network cannot learn even 20 training rows. What do you suspect?', a: ['A fault in the code or in the labels', 'Too few rows to learn something useful from', 'Too strong overfitting on these few rows'], why: 'Learning 20 rows by heart is easy for a network. If it fails, look for a wrong loss, mixed-up labels or gradients that never arrive.' },
        { q: 'You have 30,000 customers, 40 columns of numbers and categories, and one week. What do you start with?', a: ['Boosted trees with default settings', 'A network with ten hidden layers', 'A pretrained model for pictures'], why: 'For mixed tables of this size, boosted trees give a strong result within minutes. A network may be tried later.' },
        { q: 'What happens if you forget model.eval() before measuring?', a: ['Dropout still switches units off and lowers the score', 'The network continues to change its weights while testing', 'The gradients are calculated twice, which takes more time'], why: 'eval() changes the behaviour of layers such as dropout. Weights change only through optimizer.step().' },
      ],
      projects: [],
      completion: ['You wrote the backward step for one hidden layer yourself', 'You compared a network with boosted trees on the same split', 'You scored at least 70% in the assessment'],
      bridge: 'Your models are strong and hard to read, so you need methods that show where they fail and what they rely on.',
    },
    {
      key: 'why-wrong',
      title: 'Find out where a model fails and what it relies on',
      why: 'The way from a good model to a better one leads through its mistakes, and users, managers and supervisors ask for reasons.',
      hours: 12,
      after: ['ensembles', 'rare-cases'],
      objectives: ['Find groups with an unusual error rate', 'Measure importance by shuffling a column', 'Calculate Shapley values for a small model by hand', 'Say what an explanation does not prove'],
      topics: ['Error slices', 'Permutation importance', 'Partial dependence', 'Shapley values', 'Correlated features', 'Limits of explanations'],
      terms: {
        'Slice': 'A group of rows that is measured separately, such as evening orders.',
        'Permutation importance': 'How much the score falls when the values of one column are shuffled.',
        'Partial dependence': 'The mean prediction when one feature is set to a fixed value for all rows.',
        'Shapley value': 'A fair division of the difference between one prediction and the average prediction among the features.',
        'Global explanation': 'A statement about the model as a whole.',
        'Local explanation': 'A statement about one single prediction.',
      },
      lesson: [
        ['Search the mistakes for a pattern', [
          'A model says whether deliveries will be late and is wrong in 27.4% of the cases. Is that noise, or is there a cause? Take predictions from cross-validation, so that no row judges itself, and group the mistakes by columns that the model does not use.',
          'Three of the four groups are wrong in about 25% of the cases. Evening orders from the old app version are wrong in 66%. There are only 298 of them, so the total hardly showed it. A programmer finds that the old app sends no address details in the evening form. With the version as a feature, the overall error falls to 25.1%.',
          'Read 50 single mistakes as well, one by one. You will find wrong labels, strange units and cases that no human could decide.',
        ], { lang: 'python', code: `
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import cross_val_predict
rng = np.random.default_rng(0)
n = 8000
d = pd.DataFrame({"hour": rng.integers(0, 24, n), "km": rng.exponential(4, n),
                  "old_app": (rng.random(n) < 0.15).astype(int)})
d["evening"] = (d["hour"] >= 18).astype(int)
risk = 1 / (1 + np.exp(2 - 0.35 * d["km"]))
risk = risk.where((d["old_app"] == 0) | (d["evening"] == 0), 0.9)
d["late"] = (rng.random(n) < risk).astype(int)

def wrong(columns):
    model = HistGradientBoostingClassifier(random_state=0)
    return cross_val_predict(model, d[columns], d["late"], cv=5) != d["late"]

d["wrong"] = wrong(["hour", "km"])
print(d.groupby(["old_app", "evening"])["wrong"].agg(["mean", "size"]).round(2))
print("overall before:", d["wrong"].mean().round(3))
print("overall after: ", wrong(["hour", "km", "old_app"]).mean().round(3))
` }],
        ['Shuffle a column and see what breaks', [
          'If the model needs a column, shuffling its values makes the predictions worse. On test rows, the error for the price of flats grows by 32.3 when the area is shuffled, by 5.8 for the floor, and by nothing for a column of noise.',
          'The number of rooms gets 16.4, although it is only a copy of the area with some noise. Two columns with the same information share the importance. Remove the rooms, and the area rises to 49.2 while the model stays as good. So a low value does not prove that a column is useless. Shuffle related columns together, as one group.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance
rng = np.random.default_rng(0)
n = 3000
area = rng.uniform(30, 200, n)
t = {"area": area, "rooms": area / 30 + rng.normal(0, 0.2, n),   # nearly a copy
     "floor": rng.integers(0, 10, n), "noise": rng.random(n)}
price = area + 3 * t["floor"] + rng.normal(0, 5, n)
for names in [["area", "rooms", "floor", "noise"], ["area", "floor", "noise"]]:
    X = np.column_stack([t[c] for c in names])
    m = RandomForestRegressor(100, min_samples_leaf=5, max_features=0.5, random_state=0)
    m.fit(X[:2000], price[:2000])
    r = permutation_importance(m, X[2000:], price[2000:], n_repeats=10, random_state=0,
                               scoring="neg_mean_absolute_error")
    print(dict(zip(names, r.importances_mean.round(1).tolist())))
` }],
        ['Divide one prediction fairly', [
          'An average customer has a risk of 4 points, and this person has 18. Which feature is responsible for the 14 points? Change the features from average to personal one after the other and note each jump. The result depends on the order, because debt and low income have an extra effect together.',
          'The Shapley value is the mean over all orders: 9 points for the debt, 5 for the income, 0 for the age. The sum is exactly 14. With 30 features there are far too many orders, so the package shap uses fast methods, and for trees an exact one.',
        ], { lang: 'python', code: `
from itertools import permutations
average = {"income": 50, "debt": 10, "age": 40}
person = {"income": 30, "debt": 25, "age": 23}

def risk(c):
    extra = 6 if c["debt"] > 20 and c["income"] < 40 else 0
    return 5 + 0.4 * c["debt"] - 0.1 * c["income"] + extra

share = dict.fromkeys(average, 0.0)
orders = list(permutations(average))
for order in orders:
    c = dict(average)
    for name in order:
        before = risk(c)
        c[name] = person[name]
        share[name] += (risk(c) - before) / len(orders)
print("average", risk(average), " this person", risk(person))
print({k: round(v, 1) for k, v in share.items()}, "sum", round(sum(share.values()), 1))
` }],
        ['An explanation of the model, not of the world', [
          'These methods tell you what the model uses. They do not say what causes the outcome. If umbrellas predict rain damage, forbidding umbrellas helps nobody. Never tell a customer "raise your income, and you will be accepted" because of a Shapley value.',
          'Partial dependence draws the mean prediction for each value of one feature. It is easy to read, but it also invents impossible rows, such as a flat of 200 square metres with one room. Use explanations to find faults: a feature that should not matter is the best discovery of the week.',
        ]],
      ],
      example: 'A model for skin pictures looked very good until a doctor saw that it paid attention to rulers in the photo. Doctors had placed rulers beside the spots that worried them.',
      resources: {
        'molnar-iml': 'Read the parts on permutation feature importance, partial dependence and Shapley values, and note the disadvantages listed for each.',
        'sklearn-mooc': 'Look for the part on feature importance and compare the importance of trees with the permutation version.',
      },
      exercises: [
        ['Take a classifier from an earlier project and calculate the error for at least 12 slices with more than 100 rows each.', 'You name the worst slice, its size, and what the overall error would become if this slice were as good as the rest.'],
        ['Calculate the Shapley values of the program by hand for the order income, debt, age and for debt, income, age.', 'In the first order, income gets 2 and debt 12. In the second, debt gets 6 and income 8. The means are 5 for income and 9 for debt, and age always gets 0.', 'The extra 6 points go to whichever of the two changes last.'],
        ['Add a random column to one of your models and look at its importance.', 'All real features that you keep have a clearly higher permutation importance than the random one, or you explain why you keep them anyway.'],
        ['Read 50 mistakes of a model and give each one a cause.', 'You have a table with causes and counts, and the largest cause leads to a concrete next step.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['shap'],
      skills: ['Error analysis', 'Interpretability', 'Shapley values', 'Debugging of models'],
      quiz: [
        { q: 'A slice has 500 of 10,000 rows and an error of 40%. The other rows have 10%. What is the overall error in percent?', n: 11.5, tol: 0.01, unit: '%', calc: '(500 * 0.40 + 9500 * 0.10) / 10000 * 100', why: '200 + 950 = 1,150 mistakes in 10,000 rows are 11.5%. The bad slice is nearly invisible in the total.' },
        { q: 'Income and tax paid are almost copies. Both show a low permutation importance. What do you conclude?', a: ['They may be important together', 'Neither of them is needed in the model', 'The model has a bug, because income must matter'], why: 'When one is shuffled, the model still reads the information from the other. Shuffle both together to see their joint importance.' },
        { q: 'The Shapley values of one prediction are +4, -1 and +2. The average prediction is 20. What did the model predict?', n: 25, tol: 0, calc: '20 + 4 - 1 + 2', why: 'The values add up to the distance from the average: 20 + 5 = 25.' },
        { q: 'A Shapley value says that "long contract" lowers the risk of leaving. Marketing wants to push everybody into long contracts. What do you say?', a: ['The value explains the model and does not prove an effect', 'Good idea, because the value was calculated exactly', 'Wrong idea, because long contracts raise the risk of leaving'], why: 'Loyal customers may simply choose long contracts. An experiment would show whether the contract itself changes anything.' },
        { q: 'Why do you take predictions from cross-validation for the error analysis?', a: ['Each row is judged by a model that has not seen it', 'The mistakes become fewer than on the test part', 'The model can then be trained on the mistakes only'], why: 'On its own training rows, a flexible model hides its weak areas, because it knows the answers.' },
      ],
      projects: ['bike-demand'],
      completion: ['You found one weak slice in a model of yours and named a probable cause', 'You can calculate Shapley values for two features on paper', 'You scored at least 70% in the assessment'],
      bridge: 'You can build and understand a model at your desk; the last level makes it run every day without you.',
    },
  ],
  projects: [
    {
      key: 'bike-demand',
      title: 'Forecast hourly bike rentals for the next day',
      hours: 26,
      problem: 'A bike rental service moves bikes at night and needs the demand for each hour of the next day. Build a forecast with honest features, choose the amount by the cost of empty stations and idle bikes, and test it over many days as if you had been there.',
      useCase: 'Shops, kitchens, clinics and power companies plan staff and stock from the same kind of forecast.',
      skills: ['Time-aware validation', 'Lag features', 'Quantile models', 'Error analysis'],
      tools: ['python', 'jupyterlab', 'git'],
      materials: 'The Bike Sharing data of the UCI Machine Learning Repository, free: hour.csv has 17,379 hours from 2011 and 2012 in Washington with weather, holiday and three counts (casual, registered and their sum cnt). About 1 MB.',
      requires: ['time', 'ensembles', 'why-wrong'],
      steps: [
        ['Fix the clock', 'The forecast is made at 20:00 for the 24 hours of the next day. Write down for every column whether it is known at 20:00. Two of the counts add up to the target and must go.'],
        ['Repair the calendar', 'Some hours without rentals are missing from the file. Build the complete list of hours and fill the count with 0, so that a shift by 24 rows really means one day.'],
        ['Build the baselines', 'Copy the same hour of last week, and take the mean of the last four equal weekdays and hours.'],
        ['Build the features', 'Add lags and windows that respect 20:00, the hour, the weekday, holidays and the weather. Write a test that changes the future and checks that no feature moves.'],
        ['Set up the backtest', 'Use the last six months. Train at the start of each month, predict every day of that month, and move on.'],
        ['Train and compare', 'Compare ridge regression and boosted trees, each on the count and on the change since last week. Rentals grew strongly from 2011 to 2012, so watch how the trees handle the higher level.'],
        ['Choose by cost', 'Assume that a missing bike costs three times as much as an idle one. Train the matching quantile and compare the total cost with that of the mean forecast.'],
        ['Look at the failures', 'Calculate the error by hour, weekday, weather and holiday. Describe the five worst days, among them storms and holidays.'],
      ],
      deliverables: ['A module that builds the features, with its test against future values', 'A table of errors per month for all baselines and models', 'The cost comparison of mean and quantile', 'A two-page report with the five worst days'],
      expected: 'The mean of four equal weekdays is a strong baseline. Boosted trees with lags beat it clearly in normal weeks and lose much of the lead on holidays and stormy days. The measured weather in the file makes the result too good, because in reality only a weather forecast is known at 20:00. Your report says this.',
      rubric: [
        ['No look into the future', 30, 'Every feature is known at 20:00, and an automatic test proves it'],
        ['Backtest', 25, 'Six monthly cut points with results per month, including both baselines'],
        ['Decision', 20, 'The quantile follows from the costs, and the saving is given as a number'],
        ['Error analysis', 25, 'At least four slices and five single days are explained with causes'],
      ],
      mistakes: ['Using casual or registered as a feature: their sum is the target', 'Shifting by 24 rows while hours are missing: lags then point to the wrong hour, so repair the calendar first', 'Judging the quantile model by the mean absolute error: use the cost, for which it was trained'],
      extensions: ['Add random errors to the weather to imitate a forecast, and measure how much accuracy is lost', 'Compare one model for all hours with 24 separate ones'],
      documentation: 'Begin with a drawing of the time line: 20:00, the known data, the 24 hours to predict.',
      portfolio: 'Show one normal week and one holiday week with forecast and truth. Honest pictures of a bad week impress more than a single average.',
      interview: 'Explain how you proved that no feature sees the future, and why the most accurate forecast was not the cheapest decision.',
    },
    {
      key: 'film-ranker',
      title: 'Build a two-stage film recommender',
      hours: 30,
      problem: 'A film club wants ten suggestions for each member. Build a first stage that fetches candidates and a second stage that orders them, compare both with a simple popularity list, and explain what the test cannot tell you.',
      useCase: 'Shops, news sites, music apps and job boards use the same two stages with other items.',
      skills: ['Matrix factorization', 'Learning to rank', 'Ranking metrics', 'Cold start'],
      tools: ['python', 'google-colab', 'git'],
      otherTools: ['LightGBM or XGBoost'],
      materials: 'The small MovieLens data (ml-latest-small) of GroupLens, free for study: 100,836 ratings of 9,742 films by 610 users, with genres, tags and time stamps. About 1 MB as a zip file.',
      requires: ['recommend-rank', 'ensembles', 'tuning'],
      steps: [
        ['Cut by time for each user', 'The last 20% of the ratings of each user are the test, the 20% before them are for training the second stage and for choices. A rating of 4 or more counts as "liked".'],
        ['Write the metrics', 'Program recall at 100 for the first stage, and NDCG at 10 for the final list. Test both functions on small lists that you calculated by hand.'],
        ['Build the popularity list', 'Rank films by their number of likes in the training part and leave out films that the user has already rated.'],
        ['Train the factorization', 'Extend the lesson code by a constant for each user. Choose the length of the vectors and the penalty on the middle part, and compare your result with item neighbours based on co-ratings.'],
        ['Fetch candidates', 'Join 100 films from the factorization, 50 popular films and 50 films of the favourite genres. Report the recall of each source alone and together.'],
        ['Train the ranker', 'Build features for user and film pairs: vector product, popularity, genre match, year, number of ratings by the user. Train a boosted ranker or your pairwise model on the middle part.'],
        ['Test once', 'Report NDCG at 10 for popularity, first stage alone and both stages, with a bootstrap interval over the users.'],
        ['Check the side effects', 'Count how many different films are ever suggested, compare users with few and many ratings, and read the lists of five users yourself.'],
      ],
      deliverables: ['A package with metrics, both stages and tests', 'A script that prints ten films with a short reason for a given user', 'A table with recall, NDCG and catalogue coverage', 'A report that names what only a live experiment could answer'],
      expected: 'Popularity is a hard opponent on this small data. The joined candidates have a higher recall than each source alone. The ranker improves NDCG by a moderate amount, and users with few ratings gain least. All values are far from 1, because users rated only a tiny part of the films.',
      rubric: [
        ['Honest split', 25, 'All training ratings of a user lie before the test ratings, and the ranker was trained on the middle part only'],
        ['Metrics', 20, 'Recall and NDCG are tested against results calculated by hand'],
        ['Two stages', 35, 'Each source and each stage has its own number, and the gain has an interval'],
        ['Side effects', 20, 'Coverage and differences between user groups are reported and discussed'],
      ],
      mistakes: ['Recommending films that the user has already rated: remove them before the metric is calculated', 'Training the ranker on the ratings that trained the vectors: the vector product then looks far too reliable, so use the middle part', 'Treating unrated films as disliked: they are mostly unseen, so say this in the report'],
      extensions: ['Give new users three questions about genres and measure how much this helps', 'Mix 10% random candidates into the list and describe which data this would bring in a real app'],
      documentation: 'Draw the two stages with the number of films that go in and come out, and link each box to a file.',
      portfolio: 'Let visitors type in a user number and see the list with reasons. A small web page or a notebook form is enough.',
      interview: 'Explain why you needed three parts in time, and what your offline test cannot know about films that nobody has seen.',
      safety: 'The ratings are anonymous. Do not try to match them with real people.',
    },
  ],
};
