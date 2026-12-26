export default {
  goal: 'You can turn raw records into a training table and write a small learner yourself that predicts new cases from similar old ones.',
  modules: [
    {
      key: 'python-learner',
      title: 'Write a learner with functions, dictionaries and a class',
      why: 'Every model in this path has the same two actions, fit and predict, and you understand libraries faster after you have written both once.',
      hours: 14,
      after: ['first-score'],
      objectives: ['Write functions with inputs and a returned result', 'Collect numbers per group in a dictionary', 'Build a class with fit and predict', 'Protect a learner against cases that it has never seen'],
      topics: ['Functions', 'Dictionaries', 'Classes', 'Mean absolute error', 'Unseen categories'],
      terms: {
        'Function': 'A named piece of code that takes inputs and returns a result.',
        'Dictionary': 'A collection that finds a value by its name, written in curly brackets.',
        'Class': 'A plan for objects that keep their own data together with the functions that use it.',
        'Method': 'A function that belongs to a class, such as fit.',
        'Mean absolute error': 'The average distance between predictions and truth, without the sign.',
        'Fallback': 'The answer that a program gives when it has no specific information.',
      },
      lesson: [
        ['Give a calculation a name', [
          'You will measure errors hundreds of times, so write the calculation once. The word "def" starts a function. The names in brackets are its inputs, and "return" hands the result back.',
          'The predictions 12 and 17 miss the truths 10 and 20 by 2 and 3 minutes, so the mean absolute error is 2.5 minutes. The function abs removes the sign. Without it, +2 and -3 would partly cancel out, and a bad model could look good.',
          'The line with "assert" is a small test. It stays silent when the statement is true and stops the program when it is false. Write such a line for every function whose result you can calculate in your head.',
        ], { lang: 'python', code: `
def mean_error(truth, predicted):
    total = 0
    for t, p in zip(truth, predicted):
        total = total + abs(t - p)
    return total / len(truth)

print(mean_error([10, 20], [12, 17]))
assert mean_error([5, 5], [5, 5]) == 0
` }],
        ['Collect numbers per dish', [
          'A kitchen wants to predict how long a dish takes. The simplest idea is the mean time of the same dish in the past. A dictionary keeps one number for each dish. The call total.get(dish, 0) returns the present sum, or 0 when the dish is new.',
          'Rice took 14, 18 and 16 minutes, so the program learns 16.0. For soup it has seen a single order. That 9.0 is a very weak piece of knowledge, although it is printed with the same confidence. Keep the count next to each mean, so that you can tell a solid number from a lucky one.',
        ], { lang: 'python', code: `
dishes  = ["rice", "pizza", "rice", "soup", "pizza", "rice"]
minutes = [14, 25, 18, 9, 31, 16]

total = {}
count = {}
for dish, m in zip(dishes, minutes):
    total[dish] = total.get(dish, 0) + m
    count[dish] = count.get(dish, 0) + 1

means = {}
for dish in total:
    means[dish] = total[dish] / count[dish]
print(means)
` }],
        ['A learner has two verbs', [
          'A class ties the learned numbers to the functions that need them. The method fit looks at old orders and stores what it learned in self, the object itself. The method predict only reads these stored numbers and never sees the truth of the new orders.',
          'Curry was never on the menu before. Without a plan, the program would stop with a KeyError in the middle of the lunch rush. The fallback is the mean over all orders, 18.8 minutes. Real systems meet new shops, new products and new cities every week, so write the fallback before the clever part.',
        ], { lang: 'python', code: `
class DishMeans:
    def fit(self, dishes, minutes):
        groups = {}
        for dish, m in zip(dishes, minutes):
            groups.setdefault(dish, []).append(m)
        self.means = {d: sum(v) / len(v) for d, v in groups.items()}
        self.fallback = sum(minutes) / len(minutes)
        return self

    def predict(self, dishes):
        return [self.means.get(d, self.fallback) for d in dishes]

model = DishMeans()
model.fit(["rice", "pizza", "rice", "soup", "pizza", "rice"],
          [14, 25, 18, 9, 31, 16])
print([round(p, 1) for p in model.predict(["pizza", "soup", "curry"])])
` }],
        ['Judge it on orders it has not seen', [
          'On the next day four orders arrive. The learner misses them by 2.5 minutes on average. The answer "18.8 minutes for everything" misses them by 4.75. The dish therefore carries real information, and the learner beats its baseline.',
          'Measuring on the six old orders would have looked better: the soup error would be exactly zero, because the learner had memorized that one order. Keep this picture in mind. A score on known cases measures memory, and only new cases measure learning.',
        ], { lang: 'python', code: `
new_minutes = [20, 26, 12, 15]      # rice, pizza, soup, rice
learned = [16, 28, 9, 16]
always_mean = [18.8, 18.8, 18.8, 18.8]

def mean_error(truth, predicted):
    return sum(abs(t - p) for t, p in zip(truth, predicted)) / len(truth)

print(round(mean_error(new_minutes, learned), 2))
print(round(mean_error(new_minutes, always_mean), 2))
` }],
      ],
      example: 'Means per restaurant and hour of the day were the first arrival-time model of many delivery services, and they still serve as the fallback when the large model does not answer in time.',
      resources: {
        'kaggle-python': 'Work through the lessons on functions, lists, loops and dictionaries, and do the exercise after each.',
        'cs50p': 'Use the parts on functions, unit tests and object-oriented programming when a line in this lesson stays unclear.',
      },
      exercises: [
        ['Change the learner so that it uses the median instead of the mean. Then add one rice order of 95 minutes and compare both versions.', 'With the extra order, the mean for rice jumps from 16 to 35.75 minutes, and the median moves only from 16 to 17.', 'from statistics import median'],
        ['Add a minimum: a dish needs at least 2 orders, otherwise the fallback is used.', 'The prediction for soup changes from 9.0 to 18.8, and pizza stays at 28.0.'],
        ['Write three asserts for DishMeans: a known dish, an unknown dish, and a dish with one order.', 'All three pass. When you remove the fallback from predict on purpose, the second one fails.'],
        ['Move the class into the file learner.py and import it in a second file with "from learner import DishMeans".', 'The second file has fewer than ten lines and prints the same three predictions.'],
      ],
      tools: ['python', 'vscode', 'git'],
      skills: ['Python functions', 'Python classes', 'Unit tests', 'Error measures'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `
seen = {}
for shop in ["A", "B", "A", "A"]:
    seen[shop] = seen.get(shop, 0) + 1
print(seen["A"], seen.get("C", 0))
`, prints: true, a: ['3 0', '3 1', '4 0'], why: 'Shop A appears three times. C is missing, so get returns the replacement value 0 instead of an error.' },
        { q: 'Truth: 10, 12, 20. Predictions: 13, 12, 14. What is the mean absolute error?', n: 3, tol: 0.001, calc: '(3 + 0 + 6) / 3', why: 'The distances are 3, 0 and 6. Their sum is 9, and 9 divided by 3 is 3. The signs do not matter.' },
        { q: 'Why must predict not receive the true minutes?', a: ['They do not exist yet when the prediction is needed', 'Python allows only one input for each method of a class', 'The calculation would take too long with two lists'], why: 'In daily use, the order has just arrived. A method that needs the truth could not be used at all.' },
        { q: 'A learner has a mean error of 0.0 minutes on the orders used in fit. What do you conclude?', a: ['Nothing about new orders yet', 'The learner is perfect and can be used', 'The program contains a bug and must be rewritten'], why: 'Zero error on known orders can simply mean that each dish was seen once. Only new orders tell you more.' },
        { q: 'A new shop joins the platform tonight. What should the preparation-time model do for its first order?', a: ['Use a sensible fallback and mark the case', 'Stop with an error, so that somebody notices it', 'Answer 0 minutes, because nothing is known about it'], why: 'The customer still needs an answer. The mean of similar shops is a fair start, and the mark lets you check later how good it was.' },
      ],
      projects: ['digit-reader'],
      completion: ['Your class passes its three asserts', 'You can explain what is stored during fit and what is read during predict', 'You scored at least 70% in the assessment'],
      bridge: 'Your learner received tidy lists, but companies store events; the next module turns events into a table that a model can learn from.',
    },
    {
      key: 'training-table',
      title: 'Build a training table with pandas',
      why: 'Most models that fail in use were trained on a table that contained information from the future or counted the same case twice.',
      hours: 11,
      after: ['python-learner'],
      objectives: ['Decide what one row of a training table stands for', 'Build features only from events before a cutoff', 'Find missing, doubled and impossible values', 'Question where a label comes from'],
      topics: ['One row per decision', 'Cutoff dates', 'Grouping', 'Missing values and duplicates', 'Label quality'],
      terms: {
        'pandas': 'A Python package for tables with named columns.',
        'DataFrame': 'The table object of pandas.',
        'Cutoff': 'The moment of the prediction: features come from before it, the label from after it.',
        'Duplicate': 'A case that appears more than once in the table.',
        'Missing value': 'An empty cell, shown by pandas as NaN.',
        'Proxy label': 'A substitute for the answer that you really want, such as a click instead of satisfaction.',
      },
      lesson: [
        ['What does one row stand for?', [
          'A shop stores orders, but the question is "Will this customer come back?". One order is therefore the wrong row. The right row is one customer at one moment, because that is what you will decide about.',
          'Write the sentence down before you program: "One row is one ... at the moment ..., and the label is ...". For card fraud, a row is one payment at the moment of paying. For machine failure, it is one machine on one morning. If two people in a team complete the sentence differently, their scores cannot be compared.',
        ]],
        ['Draw a line through time', [
          'Eight orders of three customers are given, with day numbers. The cutoff is day 30. Everything up to that day may become a feature: the number of orders, the sum spent and the days since the last order. Everything after it is used only for the label.',
          'Customer 1 ordered on day 41, so the label "returned" is 1. That order appears nowhere among the features. If you had counted all orders of all days, a high count would have revealed the answer, and the model would look wonderful until its first real day.',
        ], { lang: 'python', code: `
import pandas as pd
events = pd.DataFrame({
    "customer": [1, 1, 1, 2, 2, 3, 3, 3],
    "day": [3, 20, 41, 5, 12, 8, 29, 55],
    "amount": [500, 700, 300, 900, 400, 250, 250, 800],
})
cutoff = 30
past = events[events["day"] <= cutoff]
table = past.groupby("customer").agg(
    orders=("amount", "size"), spent=("amount", "sum"), last=("day", "max"))
table["days_since"] = cutoff - table.pop("last")
future = events[events["day"] > cutoff]["customer"].unique()
table["returned"] = table.index.isin(future).astype(int)
print(table)
` }],
        ['Three checks before every training', [
          'Count empty cells, doubles and impossible values. Order 102 appears twice. If one copy lands in the training part and the other in the test part, the model is asked a question whose answer it has already seen.',
          'Order 105 has no label, so it must go. Order 103 lacks only a feature and stays, because the distance will sometimes be missing in real use too. A distance of 310 km for a food delivery cannot be true and is removed. The program reports that 3 of 6 rows remain. Always print this number, since a filter that is too strict changes the problem without a sound.',
        ], { lang: 'python', code: `
import pandas as pd
raw = pd.DataFrame({
    "order": [101, 102, 102, 103, 104, 105],
    "km": [2.5, 4.0, 4.0, None, 310.0, 3.1],
    "minutes": [24, 33, 33, 28, 30, None],
})
print(raw.isna().sum().to_dict(), "duplicates:", raw.duplicated("order").sum())
clean = raw.drop_duplicates("order").dropna(subset=["minutes"])
clean = clean[clean["km"].isna() | (clean["km"] < 50)]
print(len(raw), "->", len(clean))
print(clean)
` }],
        ['Who made the label?', [
          'Labels are measurements, and measurements have faults. Fraud is reported weeks later, so the newest payments look honest because nobody has complained yet. Leave out the most recent weeks, or wait.',
          'A click is not satisfaction. An arrest is not a crime. A bank knows who paid back only for the people it accepted, and it knows nothing about those it refused. A model learns exactly what the label says, including these gaps. Note for each label who or what creates it, how late it comes, and for whom it is missing.',
        ]],
      ],
      example: 'A telephone company predicted which customers would leave and reached an accuracy near 100%. One column was the date of the last invoice, and for customers who had left, it was simply older.',
      resources: { 'mckinney-pandas': 'Read the parts on loading data, on cleaning and preparation, and on group operations, and run the examples with your own small table.' },
      exercises: [
        ['Move the cutoff in the lesson to day 15 and predict the new table on paper before you run it.', 'The order counts are 1, 2 and 1, the sums 500, 1,300 and 250, and the labels stay 1, 0 and 1.'],
        ['Add a feature with the mean amount per order, and one that says whether the customer ordered in the last 7 days before the cutoff.', 'For customer 1 the mean is 600 and the second feature is 0. For customer 3 the values are 250 and 1.', 'day > cutoff - 7'],
        ['Write a function check(table) that stops with an assert if an order number is doubled, a label is empty or a distance is outside 0 to 50 km.', 'The function accepts the clean table of the lesson and stops at the raw one.'],
        ['Complete the sentence "One row is ..." for a loan, a bus arrival and a film recommendation.', 'Each sentence names a thing and a moment, and the label lies after that moment.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['pandas', 'Training data design', 'Leakage prevention', 'Data checks'],
      quiz: [
        { q: 'You predict each Monday which machines will fail during the week. What is one row?', a: ['One machine on one Monday', 'One machine, with its whole history in one row', 'One failure, with the date on which it happened'], why: 'You decide about every machine every Monday. A table with failures only would contain no healthy cases to learn from.' },
        { q: 'A table has 12,000 rows. 300 are exact doubles, and 450 of the remaining rows have no label. How many rows can you train on?', n: 11250, tol: 0, calc: '12000 - 300 - 450', why: '12,000 - 300 - 450 = 11,250. Rows without a label cannot teach the answer.' },
        { q: 'The feature "total spent" is calculated over all orders in the database. The model predicts whether a customer returns after day 30. What is wrong?', a: ['It also counts orders after day 30', 'It mixes large orders with small orders', 'It must be divided by the number of all customers first'], why: 'Spending after the cutoff exists only if the customer returned. The feature therefore contains the answer.' },
        { q: 'Card fraud is usually reported within 60 days. Today you build a table of all payments up to yesterday. What happens with the newest rows?', a: ['Many frauds among them are still labelled as honest', 'They have more frauds than the older rows of the table', 'They are the best rows, because they are the most recent'], why: 'The complaints have not arrived yet. Leave out the last 60 days, or mark these labels as unknown.' },
        { q: 'In 8% of the rows, the distance is missing. New orders will lack it as well. What do you do?', a: ['Keep these rows and let the model handle the gap', 'Delete these rows, so that the model sees complete data only', 'Fill the gaps with 0 km, because pandas needs a number'], why: 'The model must also answer for such orders. Zero kilometres would be a false statement, and deleting the rows hides the problem.' },
      ],
      projects: ['digit-reader'],
      completion: ['Your table comes with one written sentence that says what a row is', 'The check function runs before every training in your project', 'You scored at least 70% in the assessment'],
      bridge: 'You have a clean table of numbers; now you need a way to calculate with whole rows at once and to say how similar two rows are.',
    },
    {
      key: 'vectors',
      title: 'Treat every row as a point: vectors and distances',
      why: 'Almost every model is built from two operations, the weighted sum and the distance, and both are short once you see a row as a vector.',
      hours: 9,
      after: ['python-learner'],
      objectives: ['Calculate a dot product by hand and with NumPy', 'Predict for a whole table with one matrix product', 'Measure the distance between two rows', 'Explain why features need the same scale before you compare rows'],
      topics: ['Vectors', 'Dot product', 'Matrices and shapes', 'Euclidean distance', 'Standardization'],
      terms: {
        'Vector': 'A list of numbers in a fixed order, for example the features of one order.',
        'Dot product': 'Multiply two vectors place by place and add the results.',
        'Weight': 'A number that says how much one feature adds to the prediction.',
        'Matrix': 'A table of numbers with rows and columns, usually called X in machine learning.',
        'Shape': 'The number of rows and columns of an array.',
        'Euclidean distance': 'The straight-line distance between two points.',
        'Standardization': 'Subtract the mean of a column and divide by its standard deviation.',
      },
      lesson: [
        ['A prediction is often a weighted sum', [
          'An order is 3 km away, has 2 dishes, and it rains. As a vector this is [3, 2, 1]. Suppose each kilometre costs 4 minutes, each dish 5 and rain 6. These are the weights.',
          'Multiply place by place: 12, 10 and 6. The sum is 28 minutes. Multiplying and adding in this way is called the dot product. NumPy writes it as np.dot or with the sign @. A linear model, a logistic regression and each unit of a neural network all begin with this one operation.',
        ], { lang: 'python', code: `
import numpy as np
order = np.array([3.0, 2.0, 1.0])     # km, dishes, rain (1 = yes)
weight = np.array([4.0, 5.0, 6.0])    # minutes for each unit
print(order * weight)
print(np.dot(order, weight), order @ weight)
` }],
        ['A table is a matrix', [
          'Three orders form a matrix X with three rows and three columns, so its shape is (3, 3). The product X @ w calculates the dot product of every row with the weights. The added 8 stands for the minutes that every order needs, whatever its features are.',
          'For the first order, this gives 28 + 8 = 36. The mean with axis=0 runs down the rows and returns one value per column. When a program fails, print the shapes first. A table with shape (3, 3) needs exactly 3 weights, and most error messages in this field come from a mismatch here.',
        ], { lang: 'python', code: `
import numpy as np
X = np.array([[3.0, 2, 1],
              [1.0, 1, 0],
              [6.0, 4, 0]])
w = np.array([4.0, 5, 6])
print(X.shape)
print(X @ w + 8)
print(X.mean(axis=0).round(2))
` }],
        ['How far apart are two people?', [
          'The distance between two rows follows the theorem of Pythagoras: subtract, square, add, take the root. For the points (1, 2) and (4, 6), the differences are 3 and 4, and the distance is the root of 9 + 16, which is 5.',
          'Now compare customers by age and income. A is 25 and earns 60,000 rupees, B is 26 and earns 61,000, C is 70 and earns 60,100. The raw distances are 1000.0 to B and 109.7 to C. A student seems more similar to a pensioner than to another student, only because rupees are large numbers.',
        ], { lang: 'python', code: `
import numpy as np
#             age  income in rupees
a = np.array([25,  60_000])
b = np.array([26,  61_000])
c = np.array([70,  60_100])
print(np.linalg.norm(a - b).round(1), np.linalg.norm(a - c).round(1))
X = np.array([a, b, c, [40, 95_000], [33, 42_000]], dtype=float)
Z = (X - X.mean(axis=0)) / X.std(axis=0)
print(np.linalg.norm(Z[0] - Z[1]).round(2), np.linalg.norm(Z[0] - Z[2]).round(2))
` }],
        ['Put all columns on one scale', [
          'The last lines of the program standardize the table. Each column loses its mean and is divided by its standard deviation, which is the typical distance from the mean. Afterwards every column has mean 0 and spread 1, and one unit means "one typical difference" in each of them. Now B is close with 0.08, and C is far away with 2.73.',
          'Standardizing is a decision: it says that a typical difference in age counts as much as one in income. If you know better, multiply a column by a weight of your own.',
        ]],
        ['Let NumPy run the loop', [
          'You could write all of this with loops. NumPy stores the numbers side by side in memory and runs the loop in compiled code. For 20,000 rows with 50 columns, the product X @ w took less than one fiftieth of the time of the Python loop on our test computer. In training, such products are repeated thousands of times, so this difference decides between seconds and hours.',
        ]],
      ],
      example: 'A map service calculates the arrival time for a driver as a weighted sum of road sections, and the same product runs for thousands of drivers in one matrix.',
      resources: {
        'numpy-tutorials': 'Do the beginner tutorials on arrays and on linear algebra, and predict every shape before you print it.',
        'mml-book': 'Read the first pages on vectors and on lengths and distances. Skip the proofs for now.',
      },
      exercises: [
        ['Calculate by hand the dot product of [2, 1, 0.5] and [10, 4, 6], then check it with NumPy.', 'Both give 27.'],
        ['In the customer example, divide income by 1,000 instead of standardizing, and calculate both distances again.', 'You get about 1.41 to B and 45.00 to C, so B is closer again. The choice of the unit was a hidden weight.'],
        ['Write a function distances(X, z) that returns the distance of every row of X to one row z without a Python loop.', 'For X with the shape (5, 2), the result has the shape (5,), and the distance of a row to itself is 0.', 'Subtract, square, sum over axis=1, take the root.'],
        ['Multiply X with a weight vector of length 2 and read the error message.', 'You can point to the two numbers in the message that do not match.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['NumPy', 'Linear algebra basics', 'Feature scaling'],
      quiz: [
        { q: 'A row is [4, 2] and the weights are [3, 5]. The constant is 10. What does the linear model predict?', n: 32, tol: 0, calc: '4*3 + 2*5 + 10', why: '4 x 3 + 2 x 5 = 22, and the constant 10 makes 32.' },
        { q: 'X has the shape (800, 12). Which shape must the weights w have for X @ w?', a: ['(12,)', '(800,)', '(800, 12)'], why: 'There is one weight for each column. The result then has 800 values, one per row.' },
        { q: 'What is the straight-line distance between (2, 1) and (8, 9)?', n: 10, tol: 0.001, calc: 'sqrt(6**2 + 8**2)', why: 'The differences are 6 and 8. The root of 36 + 64 = 100 is 10.' },
        { q: 'You compare flats by the number of rooms (1 to 6) and the price (2 to 40 million). Without scaling, which column decides the distance?', a: ['The price, because its numbers are far larger', 'The rooms, because there are fewer different values', 'Both equally, because each column counts once in the sum'], why: 'A difference of one million is squared and added, and beside it a difference of five rooms vanishes.' },
        { q: 'What does X.mean(axis=0) return for a table with 800 rows and 12 columns?', a: ['12 means, one for each column', '800 means, one for each row', 'One single mean of all 9,600 numbers'], why: 'axis=0 runs down the rows, so the rows disappear and the columns remain. For one mean per row, use axis=1.' },
      ],
      projects: ['digit-reader'],
      completion: ['You can say the shape of a matrix product before you run it', 'Your distance function works without a loop', 'You scored at least 70% in the assessment'],
      bridge: 'You can measure similarity, and the next module turns this measure into a complete model.',
    },
    {
      key: 'neighbours',
      title: 'Predict from the nearest neighbours',
      why: 'The method has no training formula at all, so you can see clearly what every model must do: remember the past in a form that also fits new cases.',
      hours: 9,
      after: ['training-table', 'vectors'],
      objectives: ['Write k-nearest neighbours with NumPy', 'Test a model on rows that were kept apart', 'Explain what a small k and a large k do', 'Estimate memory and time for one prediction'],
      topics: ['k-nearest neighbours', 'Training and test rows', 'Choice of k', 'Scaling inside the model', 'Cost of prediction'],
      terms: {
        'k': 'The number of similar old cases that vote on the answer.',
        'Training set': 'The rows that a model learns from.',
        'Test set': 'Rows that are kept apart and used only to measure the finished model.',
        'Overfitting': 'A model follows accidents of the training rows, so that it is worse on new ones.',
        'Hyperparameter': 'A setting that you choose before training, such as k.',
        'scikit-learn': 'The standard Python package for classic machine learning, imported as sklearn.',
      },
      lesson: [
        ['Ask the most similar cases', [
          'A sorting machine sees fruit on a belt and knows the diameter in centimetres and the weight in grams. Is the next one a lemon or an orange? Find the k most similar fruits in the records and let them vote.',
          'The class follows the pattern that you know. In fit, it stores the scaled table together with the mean and the spread. In predict, it calculates all distances, sorts them with argsort and takes the first k. bincount counts the votes, and argmax returns the winner. The first new fruit is called 0, a lemon, and the second 1, an orange. Note that the new rows are scaled with the numbers from fit and not with their own.',
        ], { lang: 'python', code: `
import numpy as np

class Neighbours:
    def __init__(self, k):
        self.k = k

    def fit(self, X, y):
        self.mean, self.std = X.mean(axis=0), X.std(axis=0)
        self.X, self.y = (X - self.mean) / self.std, y
        return self

    def predict(self, X):
        Z = (X - self.mean) / self.std
        answers = []
        for z in Z:
            distance = np.sqrt(((self.X - z) ** 2).sum(axis=1))
            nearest = np.argsort(distance)[:self.k]
            answers.append(np.bincount(self.y[nearest]).argmax())
        return np.array(answers)

X = np.array([[4.1, 140], [4.4, 150], [6.9, 160], [7.2, 170], [7.0, 150]])
y = np.array([0, 0, 1, 1, 1])      # 0 = lemon, 1 = orange
print(Neighbours(k=3).fit(X, y).predict(np.array([[4.6, 155], [6.5, 150]])))
` }],
        ['Keep some rows apart', [
          'scikit-learn contains the same method and a table of 178 wines with 13 chemical measurements. The function train_test_split puts 30% of the rows aside. The model never sees them during fit, and score returns its accuracy on them.',
          'Without scaling the accuracy is 0.72, with scaling 0.96. One of the 13 columns has values around 700, and it had decided almost everything. The function make_pipeline ties scaling and model together, so nobody can forget the first step.',
        ], { lang: 'python', code: `
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = load_wine(return_X_y=True)
A, B, a, b = train_test_split(X, y, test_size=0.3, stratify=y, random_state=0)
plain = KNeighborsClassifier(5).fit(A, a)
scaled = make_pipeline(StandardScaler(), KNeighborsClassifier(5)).fit(A, a)
print(X.shape, round(plain.score(B, b), 2), round(scaled.score(B, b), 2))
` }],
        ['One neighbour or three hundred?', [
          'The next data set has two classes that overlap. Each line shows k, the accuracy on the training rows and the accuracy on the test rows. With k = 1, every training row finds itself, so the first number is 1.0. The test rows reach only 0.83, because the model also believed every accident.',
          'With 25 neighbours, both numbers are 0.87. With 299 of the 300 training rows, nearly everybody votes on every question, and the model is as good as a coin. Too small a k overfits, and too large a k ignores the case in front of it. One honest note: this table looks at the test rows five times. To report a final score, you need a third part of the data, and the project of this level uses one.',
        ], { lang: 'python', code: `
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
X, y = make_moons(600, noise=0.35, random_state=1)
A, B, a, b = train_test_split(X, y, test_size=0.5, random_state=1)
for k in [1, 5, 25, 101, 299]:
    m = KNeighborsClassifier(k).fit(A, a)
    print(k, round(m.score(A, a), 2), round(m.score(B, b), 2))
` }],
        ['The bill comes at prediction time', [
          'Training costs nothing here, but each prediction reads the whole memory. One million rows with 50 features of 8 bytes need 400 MB, and each question needs 50 million subtractions. Search indexes shorten this with approximate answers.',
          'The method also weakens with many columns. When 90 of 100 features are noise, all rows look about equally far away. Use neighbours as a quick second baseline, for small tables, and for "show me similar cases".',
        ]],
      ],
      example: 'A support team shows its staff the five most similar solved tickets for every new one. That is nearest neighbours, and no category had to be predicted.',
      resources: {
        'sklearn-mooc': 'Do the first modules on the predictive modeling pipeline, which fit a nearest-neighbour model on numeric columns.',
        'islp': 'Read the part on assessing model accuracy, where K-nearest neighbours illustrates flexible and rigid models.',
      },
      exercises: [
        ['Change the class so that it predicts a number: return the mean label of the k neighbours.', 'With k equal to the number of training rows, every prediction equals the mean of y.'],
        ['Compare your class with KNeighborsClassifier on the wine data, both with scaling and k = 5.', 'The predictions agree on all or nearly all test rows, and you can explain a difference by a tie in the votes.'],
        ['Add 50 columns of random numbers to the wine table and score the scaled model again.', 'The accuracy falls clearly, although no information was removed.', 'np.hstack and rng.normal(size=(178, 50))'],
        ['Calculate the memory for 200,000 rows with 30 features of 8 bytes, and the number of subtractions for 1,000 questions.', '48 MB and 6 billion subtractions.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      skills: ['Nearest neighbours', 'Holdout testing', 'scikit-learn basics', 'Model complexity'],
      quiz: [
        { q: 'A model with k = 1 has a training accuracy of 1.0. What does this tell you?', a: ['Each row found itself', 'The classes do not overlap at all', 'The model will also be right for new rows'], why: 'The nearest neighbour of a training row is the row itself. The number says nothing about new cases.' },
        { q: 'Why does the class store the mean and the spread during fit?', a: ['New rows must be scaled with the training numbers', 'They are needed to count the votes of the neighbours', 'They replace the training rows, which can then be deleted'], why: 'A single new row has no spread of its own, and other numbers would move it to a wrong place among the stored rows.' },
        { q: 'A memory holds 500,000 rows with 40 features of 4 bytes each. How many megabytes is that (1 MB = 1,000,000 bytes)?', n: 80, tol: 0, unit: 'MB', calc: '500000 * 40 * 4 / 1e6', why: '500,000 x 40 x 4 = 80,000,000 bytes, which is 80 MB.' },
        { q: 'You raise k from 5 to 250 for 260 training rows. What do you expect?', a: ['Nearly the same answer for every question', 'A higher training accuracy than before', 'Predictions that follow single unusual rows'], why: 'Almost all rows vote each time, so the largest class wins nearly always. Following single rows is the problem of a small k.' },
        { q: 'The five nearest neighbours of a loan request have the labels 1, 0, 1, 1, 0. What share of them says 1, and what does the model answer for k = 5?', a: ['0.6, so the answer is 1', '0.4, so the answer is 0', '0.5, so there is no answer'], why: 'Three of five vote for 1. The share can also serve as a rough probability, but with k = 5 it can only take six values.' },
      ],
      projects: ['digit-reader'],
      completion: ['Your own class and the library agree on the wine data', 'You can draw from memory how training and test accuracy change with k', 'You scored at least 70% in the assessment'],
      bridge: 'Neighbours only copy old cases; the next level compresses the past into a few weights, and for that you need slopes.',
    },
  ],
  projects: [
    {
      key: 'digit-reader',
      title: 'Read handwritten digits with your own nearest-neighbour package',
      hours: 14,
      problem: 'A post office wants to read digits from small grey pictures. Write a nearest-neighbour classifier as a small tested Python package, find a good k without touching the test part, and say how fast and how reliable it is.',
      useCase: 'Reading digits from forms, meters and letters was one of the first tasks for which companies paid for machine learning.',
      skills: ['NumPy', 'Python classes', 'Holdout testing', 'Unit tests', 'Timing'],
      tools: ['python', 'git', 'vscode'],
      otherTools: ['pytest'],
      materials: 'The digits data set inside scikit-learn (load_digits): 1,797 pictures with 8 x 8 grey values, so 64 features, and 10 classes of about 180 pictures each. No download is needed, and any computer with 4 GB of memory is enough.',
      requires: ['neighbours'],
      steps: [
        ['Look at the pictures', 'Draw 40 pictures with their labels in one figure. Write down three that you would read wrongly yourself.'],
        ['Split into three parts', 'Put 60% of the pictures into training, 20% into choosing and 20% into the test, each with all ten digits in equal shares. Store the row numbers in a file.'],
        ['Write the package', 'Create the folder nearest with a module that contains your class. It must reject a k below 1 or above the number of rows, and tables with different numbers of columns.'],
        ['Test the code', 'Write at least six pytest tests, among them one with a tie, one with k = 1 on the training rows, and one with wrong input.'],
        ['Choose k', 'Score k = 1, 3, 5, 9, 15 and 51 on the choosing part only. Draw the curve and choose the simplest good value.'],
        ['Make it faster', 'Replace the loop over questions by one matrix calculation for all distances. Measure the time for 360 questions before and after.'],
        ['Run the final test', 'Score the chosen model once on the test part, and make a 10 x 10 table that shows which digit was taken for which.'],
        ['Add "I do not know"', 'Refuse to answer when fewer than 80% of the neighbours agree. Report the share of refused pictures and the accuracy on the rest.'],
      ],
      deliverables: ['The package nearest with its tests', 'A figure with the curve for k', 'The 10 x 10 table of confusions with a comment on the two most frequent ones', 'A README with test accuracy, speed before and after, and the effect of refusing'],
      expected: 'A test accuracy between about 0.96 and 0.99. The few mistakes fall on pairs that look alike, such as 8 and 1 or 3 and 8. The matrix version is many times faster than the loop, and refusing doubtful pictures raises the accuracy on the rest.',
      rubric: [
        ['Correct method', 30, 'The class agrees with KNeighborsClassifier on at least 99% of the test pictures, and differences are explained'],
        ['Honest choice', 25, 'k was chosen on the choosing part, and the test part was scored once'],
        ['Code quality', 25, 'Six or more tests pass, wrong input gives a clear message, and the package installs in a fresh environment'],
        ['Explanation', 20, 'The README shows the most frequent confusions as pictures and gives the price of refusing'],
      ],
      mistakes: ['Choosing k by the test score: the reported number is then too good, so go back to the choosing part', 'Dividing by a spread of zero: some corner pixels are always 0, so replace a zero spread by 1', 'Running out of memory in the fast version: calculate the questions in blocks of 100'],
      extensions: ['Shift each training picture by one pixel in four directions and measure whether the larger memory helps', 'Photograph 20 digits of your own, reduce them to 8 x 8 and test them'],
      documentation: 'Explain how to install the package, show a five-line example, and state on which computer the times were measured.',
      portfolio: 'Put the figure of the refused digits at the top. It shows at once that you think about what happens after a wrong prediction.',
      interview: 'Explain why the first version was slow, which matrix identity made it faster, and how you made sure that both versions give the same answers.',
    },
  ],
};
