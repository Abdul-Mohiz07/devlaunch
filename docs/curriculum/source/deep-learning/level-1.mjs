export default {
  goal: 'Calculate with arrays, read a layer as a matrix product, and train a single neuron with your own gradient code.',
  modules: [
    {
      key: 'arrays',
      title: 'Put data into arrays and watch the shapes',
      why: 'Most bugs in deep learning are arrays with a wrong shape, order or number type, and many of them raise no error.',
      hours: 8,
      after: ['python-for-training'],
      objectives: ['Read and predict the shape of an array', 'Choose the right axis for a mean or a sum', 'Use broadcasting and notice when it goes wrong', 'Tell reshape and transpose apart'],
      topics: ['Shape and axis', 'float32 and uint8', 'Standardizing columns', 'Broadcasting', 'reshape and transpose'],
      terms: {
        'Array': 'A block of numbers of the same type with a fixed length in every direction.',
        'Shape': 'The list of these lengths, for example (32, 3, 224, 224).',
        'Axis': 'One direction of an array, counted from 0.',
        'Broadcasting': 'The rule by which NumPy stretches a smaller array so that it fits a larger one.',
        'Standard deviation': 'A number that says how far values usually lie from their mean.',
        'Overflow': 'What happens when a result is too large for its number type.',
      },
      lesson: [
        ['Every block has a shape', [
          'Photos reach a network as one block of numbers, an array. A color photo with 224 x 224 points has three values per point, for red, green and blue. Thirty-two photos together have the shape (32, 3, 224, 224), which means photo, color, row and column. These directions are the axes 0 to 3.',
          'Multiply the lengths and you get 4,816,896 values. The type float32 uses 4 bytes for each, together 19.3 MB. The type uint8 holds only whole numbers from 0 to 255 and needs a quarter of that. So photos are stored as uint8 and converted just before the calculation. One index removes the first axis: photos[0] is a single photo.',
        ], { lang: 'python', code: `
import numpy as np
photos = np.zeros((32, 3, 224, 224), dtype=np.float32)
print(photos.shape, photos.ndim, photos.size)
print(photos.nbytes / 1e6, "MB as float32")
print(photos.astype(np.uint8).nbytes / 1e6, "MB as uint8")
print("one photo:", photos[0].shape, " red channel:", photos[0, 0].shape)
` }],
        ['Say in which direction you calculate', [
          'The table holds three people with height in cm, mass in kg and age. mean(axis=0) walks down the rows and gives one mean per column. mean(axis=1) walks along the columns and mixes centimeters with kilograms. The result has no meaning, but Python does not complain.',
          'The last lines subtract the column mean and divide by the standard deviation. Now every column has mean 0 and a similar spread. Networks learn faster from such inputs, because no column dominates only through its unit.',
        ], { lang: 'python', code: `
import numpy as np
x = np.array([[170, 60, 21],
              [160, 80, 35],
              [180, 70, 28]], dtype=np.float32)
print("mean per column:", x.mean(axis=0))
print("mean per row:   ", x.mean(axis=1).round(1))
scaled = (x - x.mean(axis=0)) / x.std(axis=0)
print(scaled.round(2))
` }],
        ['Broadcasting helps, and hides mistakes', [
          'Above, an array of shape (3, 3) minus an array of shape (3,) worked. NumPy compares shapes from the right. Two lengths fit if they are equal or if one of them is 1 or missing. The smaller array is then repeated.',
          'Here the same rule does damage. The scores have shape (3,) and the labels (3, 1). NumPy stretches both to (3, 3) and compares every score with every label. The loss is 0.337 instead of 0.137, and a network trained with it learns badly without any error message. Compare the shapes of both sides before you subtract.',
        ], { lang: 'python', code: `
import numpy as np
scores = np.array([0.9, 0.2, 0.4])            # shape (3,)
labels = np.array([[1.0], [0.0], [1.0]])      # shape (3, 1)
wrong = scores - labels
print(wrong.shape, "loss:", round((wrong ** 2).mean(), 3))
right = scores - labels.reshape(3)
print(right.shape, "loss:", round((right ** 2).mean(), 3))
` }],
        ['Moving axes is not cutting again', [
          'Image files usually give (height, width, color), but PyTorch expects (color, height, width). transpose moves the axes. reshape keeps the numbers in one long row and only cuts it into new pieces.',
          'In the tiny image, the red values are 0, 3, 6 and 9. After transpose they are still together. After reshape, "red" contains 0, 1, 2 and 3, a mix of all colors. Both results have the shape (3, 2, 2), so a shape check cannot find this mistake. Draw one image after every new loading step.',
        ], { lang: 'python', code: `
import numpy as np
image = np.arange(12).reshape(2, 2, 3)     # height 2, width 2, 3 colors
print("red as stored:    ", image[:, :, 0].tolist())
print("red after move:   ", image.transpose(2, 0, 1)[0].tolist())
print("red after reshape:", image.reshape(3, 2, 2)[0].tolist())
` }],
        ['Small types run over', [
          'Two photos should be averaged. 200 + 100 is 300, but uint8 ends at 255 and starts again at 0, so the output shows 44. Bright skies turn black this way. Convert to float32 first, and the mean is 150.',
          'Also avoid Python loops over single values. An array operation runs in compiled code over the whole block and is often a hundred times faster.',
        ], { lang: 'python', code: `
import numpy as np
a = np.array([200, 100], dtype=np.uint8)
b = np.array([100, 100], dtype=np.uint8)
print(a + b)
print((a.astype(np.float32) + b) / 2)
` }],
      ],
      example: 'A drone team wondered why its network found no fields. The loading code used reshape instead of transpose, and the first picture that somebody drew on the screen was colored noise.',
      resources: {
        'numpy-tutorials': 'Do the tutorial that treats an image as an array, and predict every shape before you run a cell.',
      },
      exercises: [
        ['Create an array of shape (10, 28, 28) with random values. Predict the shapes of a[0], a[:, 0], a.mean(axis=0) and a.reshape(10, -1), then print them.', 'The shapes are (28, 28), (10, 28), (28, 28) and (10, 784).', 'The -1 tells NumPy to calculate this length itself.'],
        ['Load the digits from scikit-learn and standardize every one of the 64 columns. Find out why warnings or "nan" values appear and repair it.', 'You can name columns that are 0 in every picture, and after the repair no value is "nan".', 'Those columns have the standard deviation 0. Add a small number such as 1e-6 to the divisor.'],
        ['Write a function check(scores, labels) that stops with a clear message if the two shapes differ.', 'It stops for (64, 1) with (64,) and lets (64,) with (64,) pass.', 'Use "raise ValueError(...)".'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['NumPy'],
      skills: ['NumPy arrays', 'Shape checks', 'Standardizing inputs'],
      quiz: [
        { q: 'A batch holds 64 color photos of 128 x 128 points as float32. How many megabytes (1 MB = 1,000,000 bytes) are that?', n: 12.58, tol: 0.05, unit: 'MB', calc: '64*3*128*128*4/1e6', why: '64 x 3 x 128 x 128 = 3,145,728 values. With 4 bytes each this gives 12.58 million bytes.' },
        { q: 'What does this program print?', lang: 'python', code: `
import numpy as np
x = np.ones((5, 3))
print((x - x.mean(axis=0)).shape, x.mean(axis=1).shape)
`, prints: true, a: ['(5, 3) (5,)', '(5, 3) (3,)', '(3,) (5, 1)'], why: 'The mean over axis 0 has shape (3,) and is stretched over 5 rows. The mean over axis 1 leaves one value per row, so (5,).' },
        { q: 'A network returns scores of shape (64, 1), the labels have shape (64,), and training goes badly without an error. What is the likely reason?', a: ['The difference becomes a table of 64 x 64 values', 'NumPy uses only the first score and drops the other 63', 'The labels are silently converted to whole numbers'], why: 'Each score is compared with every label. The mean of this table pulls all scores toward the mean label.' },
        { q: 'After loading, a photo looks like colored stripes and noise, but its shape (3, 224, 224) is right. What do you check?', a: ['Whether the axes were changed with reshape instead of transpose', 'Whether the photo was stored with too few colors for 224 points', 'Whether the batch size is a power of two'], why: 'Both functions can give the right shape. Only transpose keeps the values of one color together.' },
        { q: 'You add 60 to every value of a uint8 photo to make it brighter, and the sky turns dark. Why?', a: ['Sums above 255 start again at 0', 'NumPy limits all sums to 128 and cuts off the rest', 'The sky already had the highest value, so it was reversed'], why: 'A sky value of 220 becomes 280 - 256 = 24. Convert to float32, add, limit to 255, and convert back.' },
      ],
      projects: ['leaf-neuron'],
      completion: ['You predict the shape of every array in this lesson before you print it', 'You scored at least 70% in the assessment'],
      bridge: 'You can store a batch of inputs, and now you combine it with a block of weights.',
      replaces: ['deep-learning-m1'],
    },
    {
      key: 'layers-as-matrices',
      title: 'Read a layer as a matrix product',
      why: 'If you can read shapes and count weights, you can predict the size and the memory of a network before you build it.',
      hours: 8,
      after: ['arrays'],
      objectives: ['Calculate a weighted sum by hand', 'Predict the shape of a matrix product', 'Count the parameters of a network and their memory', 'Explain why a bend between two layers is necessary'],
      topics: ['Dot product', 'Matrix product', 'Batches', 'Parameter count', 'ReLU'],
      terms: {
        'Vector': 'A row of numbers, for example all inputs of one example.',
        'Matrix': 'A table of numbers with rows and columns.',
        'Dot product': 'Multiply two vectors place by place and add the results.',
        'Bias': 'The extra number that a unit adds to its weighted sum.',
        'Parameter': 'Any number that training changes, so all weights and biases.',
        'ReLU': 'A function that replaces negative numbers by 0 and keeps the others.',
      },
      lesson: [
        ['One unit is one weighted sum', [
          'A unit has one weight per input. A positive weight says that this input speaks for something, a negative one that it speaks against it. With the inputs 2, -1 and 3 and the weights 0.5, 1 and -0.5 the sum is 1 - 1 - 1.5 = -1.5. This is the dot product, and Python writes it as x @ w.',
          'A second unit has its own weights. Write the weights of each unit as a column, and you get a matrix W with 3 rows and 2 columns. One product x @ W then calculates both units. Finally each unit adds its bias: -1.5 + 0.1 = -1.4, and 8 - 4 = 4.',
        ], { lang: 'python', code: `
import numpy as np
x = np.array([2.0, -1.0, 3.0])
w = np.array([0.5, 1.0, -0.5])
print("by hand:", 2.0 * 0.5 + -1.0 * 1.0 + 3.0 * -0.5)
print("as dot product:", x @ w)
W = np.array([[0.5, 1.0],
              [1.0, 0.0],
              [-0.5, 2.0]])
b = np.array([0.1, -4.0])
print("two units:", x @ W + b)
` }],
        ['Read the shapes like dominoes', [
          'A batch puts one example into each row. In a product, the two inner lengths must be equal, and they disappear. The outer lengths stay: (32, 784) @ (784, 128) gives (32, 128). So 32 examples now have 128 new values each.',
          'The program sends 32 pictures with 784 points through two layers. Between them, ReLU sets negative values to 0. The last shape is (32, 10), one row of ten scores per picture. The batch size appears only in the data and never in the weights. Therefore the same network accepts 1 picture or 1,000.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
batch = rng.normal(size=(32, 784))
W1, b1 = rng.normal(size=(784, 128)), np.zeros(128)
W2, b2 = rng.normal(size=(128, 10)), np.zeros(10)
hidden = np.maximum(0, batch @ W1 + b1)
scores = hidden @ W2 + b2
print(batch.shape, "->", hidden.shape, "->", scores.shape)
print("adjustable numbers:", W1.size + b1.size + W2.size + b2.size)
` }],
        ['Count before you build', [
          'A layer from a inputs to b units has a x b weights and b biases. For 784 to 128 these are 100,480, and for 128 to 10 another 1,290. The sum is 101,770, as printed above. Each parameter takes 4 bytes in float32.',
          'The third line is a warning. A color photo with 224 x 224 points has 150,528 values. A single layer with 512 units on top of it has 77 million parameters and fills 308 MB. Nearly all of them sit in the first layer. That is one reason why photos get a different kind of layer later in this path.',
        ], { lang: 'python', code: `
def count(sizes):
    return sum(a * b + b for a, b in zip(sizes, sizes[1:]))
for sizes in ([784, 128, 10], [784, 512, 512, 10], [150_528, 512, 10]):
    n = count(sizes)
    print(f"{str(sizes):24}{n:12,} numbers {n * 4 / 1e6:8.1f} MB")
` }],
        ['Two straight layers are one', [
          'Leave out ReLU, and depth is wasted. (x @ A) @ B always equals x @ (A @ B), so two layers do no more than one layer with the matrix A @ B. The first output line shows the same result for both ways.',
          'A straight calculation also has to turn its answer around when the input is turned around: for -x it would give -7 and -1. With ReLU in between the program prints 8 and 0 for x, but 1 and -1 for -x. The two cases now use different units, and the layers no longer melt into one.',
        ], { lang: 'python', code: `
import numpy as np
A = np.array([[1.0, -2.0], [3.0, 1.0]])
B = np.array([[2.0, 0.0], [1.0, -1.0]])
x = np.array([1.0, 1.0])
print("two layers:", x @ A @ B, " one layer:", x @ (A @ B))
relu = lambda z: np.maximum(0, z)
print("with ReLU: ", relu(x @ A) @ B, relu(-x @ A) @ B)
` }],
        ['What bends can build', [
          'Take two units with one input. The first calculates relu(x), the second relu(-x). Their sum is the distance from zero: for x = -3 the units give 0 and 3, for x = 3 they give 3 and 0. No single straight line has this V shape.',
          'Every further unit can add one more bend. With enough bends a network follows almost any curve. The next layer bends the results again, so later layers can describe shapes that one wide layer would need far more units for.',
        ]],
      ],
      example: 'Before a team orders a graphics card, someone counts the parameters of the planned model on paper. The count shows that one careless layer after the photo would fill most of the memory.',
      resources: {
        'mml-book': 'Read the first pages on vectors, matrices and matrix multiplication in the part on linear algebra, and skip the proofs.',
        'd2l': 'Look for the part on multilayer perceptrons and compare its formula with x @ W + b.',
      },
      exercises: [
        ['Calculate by hand the output of two units with ReLU for the input (1, 2), the weights (3, -1) and (-2, 0.5) and the biases 0 and 1. Check with NumPy.', 'The sums are 1 and 0, so the outputs after ReLU are 1 and 0.'],
        ['Count the parameters of a network with the sizes 64, 100, 100 and 10, first on paper and then with the function "count".', 'Both ways give 17,610.', 'The layers have 6,500, 10,100 and 1,010 parameters.'],
        ['Build a network with one input and three ReLU units whose output is a triangle: 0 up to x = 1, then rising to 1 at x = 2, and back to 0 at x = 3 and beyond.', 'The outputs for x = 0, 1, 1.5, 2, 3 and 5 are 0, 0, 0.5, 1, 0 and 0.', 'Combine relu(x - 1), relu(x - 2) and relu(x - 3) with the weights 1, -2 and 1.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['NumPy'],
      skills: ['Matrix products', 'Parameter and memory estimates', 'Reading network diagrams'],
      quiz: [
        { q: 'A network takes 3,072 inputs, has one hidden layer with 256 units and gives 10 scores. How many parameters does it have, biases included?', n: 789258, calc: '3072*256 + 256 + 256*10 + 10', why: '786,432 + 256 = 786,688 for the first layer and 2,560 + 10 = 2,570 for the second one.' },
        { q: 'A unit with ReLU has the weights 3, -1 and 2 and the bias 0.5. What does it output for the inputs 1, 2 and -1?', n: 0, tol: 0.001, calc: 'max(0, 3*1 - 1*2 + 2*(-1) + 0.5)', why: '3 - 2 - 2 + 0.5 = -0.5. The sum is negative, so ReLU passes on 0.' },
        { q: 'A batch has the shape (16, 300). A layer should turn each example into 50 values. Which shape does its weight matrix need in the form batch @ W?', a: ['(300, 50)', '(16, 50)', '(50, 300)'], why: 'The inner lengths must match, 300 with 300, and the outer ones give the result (16, 50). The batch size does not belong to the weights.' },
        { q: 'A colleague stacks five linear layers without ReLU to get a "deep" network. What does he gain?', a: ['Nothing that a single linear layer could not do', 'Five bends, one for each layer', 'A network that handles curved borders, but trains more slowly'], why: 'The product of five matrices is one matrix. The bends come from ReLU or a similar function, not from the number of layers.' },
        { q: 'You raise the batch size from 32 to 64. What happens to the number of parameters?', a: ['It stays the same', 'It doubles, because twice as many examples are stored', 'It doubles in the first layer only'], why: 'The batch size belongs to the data. The memory for the data and for the values inside the network grows, the weights do not.' },
      ],
      projects: ['leaf-neuron'],
      completion: ['You count the parameters of any stack of layers on paper', 'You can explain with two matrices why ReLU is needed', 'You scored at least 70% in the assessment'],
      bridge: 'A layer can calculate now, but its weights are still random, so you need a rule that says how to change them.',
      replaces: [],
    },
    {
      key: 'slopes',
      title: 'Follow a slope downhill',
      why: 'Every network, from ten weights to billions, is trained by the same move: measure the slope of the loss and step against it.',
      hours: 9,
      after: ['layers-as-matrices'],
      objectives: ['Calculate a mean squared error', 'Measure a slope and compare it with a formula', 'Carry out gradient descent by hand', 'Recognize a learning rate that is too small or too large'],
      topics: ['Mean squared error', 'Derivative as slope', 'Gradient descent', 'Learning rate', 'Gradient with several weights'],
      terms: {
        'Mean squared error': 'The mean of the squared differences between prediction and true value.',
        'Slope': 'How much the loss changes when a weight grows by a tiny amount, divided by that amount.',
        'Derivative': 'The mathematical name for this slope, usually given as a formula.',
        'Gradient': 'The list of the slopes for all weights.',
        'Learning rate': 'The factor that decides how far one step moves the weights.',
        'Gradient descent': 'Moving the weights again and again against the gradient.',
      },
      lesson: [
        ['One number for "how wrong"', [
          'A small solar plant delivered 2.1, 3.9, 6.2 and 7.8 kWh on days with 1, 2, 3 and 4 hours of full sun. You want to predict the energy as w x hours. Which w is best? For each w, take the four errors, square them and calculate the mean. Squares make every error positive and punish large ones more.',
          'The output shows a valley. The loss is 29.7 at w = 0, only 0.025 at w = 2, and 7.7 at w = 3. Training means finding the bottom of this valley without trying every value.',
        ], { lang: 'python', code: `
import numpy as np
hours = np.array([1.0, 2.0, 3.0, 4.0])
energy = np.array([2.1, 3.9, 6.2, 7.8])
def loss(w):
    return ((w * hours - energy) ** 2).mean()
for w in (0, 1, 2, 3):
    print(w, round(loss(w), 3))
` }],
        ['Measure the slope, then calculate it', [
          'Go a tiny step to the right and to the left and compare the two losses. This gives the slope. At w = 1 it is -14.85, so a larger w lowers the loss. At w = 3 it is 15.15, so you have gone too far. Close to the bottom it is almost 0.',
          'There is also a formula. If w grows by a tiny h, each error grows by h x hours, and its square grows by about 2 x error x h x hours. So the slope is the mean of 2 x error x hours. Both columns agree. The measured slope needs two loss calculations per weight. For 100,000 weights that is hopeless, so networks use formulas.',
        ], { lang: 'python', code: `
import numpy as np
hours = np.array([1.0, 2.0, 3.0, 4.0])
energy = np.array([2.1, 3.9, 6.2, 7.8])
loss = lambda w: ((w * hours - energy) ** 2).mean()
h = 1e-4
for w in (1.0, 2.0, 3.0):
    measured = (loss(w + h) - loss(w - h)) / (2 * h)
    formula = (2 * (w * hours - energy) * hours).mean()
    print(w, round(measured, 3), round(formula, 3))
` }],
        ['Walk down, but not too fast', [
          'One step is: new w = old w - learning rate x slope. The minus sign leads downhill. The program starts at 0 and takes six steps with four learning rates. With 0.005 the weight creeps and only reaches 0.743. With 0.05 it arrives at 1.99.',
          'With 0.12 it jumps across the valley from side to side but still comes closer. With 0.14 each jump is longer than the last one, and the loss grows without limit. In a real network this shows as a loss of "nan". When you see it, first divide the learning rate by ten.',
        ], { lang: 'python', code: `
import numpy as np
hours = np.array([1.0, 2.0, 3.0, 4.0])
energy = np.array([2.1, 3.9, 6.2, 7.8])
def train(rate, steps):
    w, path = 0.0, []
    for _ in range(steps):
        slope = (2 * (w * hours - energy) * hours).mean()
        w -= rate * slope
        path.append(round(float(w), 3))
    return path
for rate in (0.005, 0.05, 0.12, 0.14):
    print(rate, train(rate, 6))
` }],
        ['Two weights, two slopes', [
          'Now a small battery adds the same amount every day, so the model becomes w x hours + b. Each weight gets its own slope while the other one is held still. For b the input is always 1, so its slope is the mean of 2 x error. The list of all slopes is the gradient.',
          'After 100 steps w is 1.94 and b is 0.65. The function polyfit, which solves this simple case exactly, confirms both. The loss stays at 0.0205 and not at 0, because the points do not lie on one line.',
        ], { lang: 'python', code: `
import numpy as np
hours = np.array([1.0, 2.0, 3.0, 4.0])
energy = np.array([2.6, 4.4, 6.7, 8.3])
w, b = 0.0, 0.0
for step in range(1, 401):
    error = w * hours + b - energy
    dw, db = (2 * error * hours).mean(), (2 * error).mean()
    w, b = w - 0.1 * dw, b - 0.1 * db
    if step in (1, 10, 100, 400):
        print(step, round(w, 3), round(b, 3), "loss", round((error ** 2).mean(), 4))
print(np.polyfit(hours, energy, 1).round(3))
` }],
      ],
      example: 'A training run on a rented GPU ends with a loss of "nan" after twenty minutes. The engineer lowers the learning rate from 0.1 to 0.01 before she looks at anything else, and the next run is stable.',
      resources: {
        'openstax-calculus': 'Read the introduction to derivatives as slopes and rates of change, and solve ten simple derivatives including the chain rule.',
      },
      exercises: [
        ['Take the points (1, 3) and (2, 5) and the model w x input. Calculate the loss, the slope and one step with learning rate 0.1 from w = 1 on paper.', 'The loss is 6.5, the slope is -8, and the new w is 1.8.', 'The errors at w = 1 are -2 and -3.'],
        ['Find the largest learning rate, to two decimals, for which the first solar program still settles after 200 steps.', 'You find 0.13. With 0.14 the values explode.', 'Print only the last value for the rates from 0.10 to 0.15.'],
        ['Write a function that measures the slope of any loss function for a list of weights, one weight after the other. Compare it with dw and db of the last program.', 'At w = 1 and b = 0 both methods agree to at least four digits.', 'Change one weight by h, calculate the loss, set the weight back, and go to the next one.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Derivatives', 'Gradient descent', 'Choosing a learning rate'],
      quiz: [
        { q: 'A model predicts 1.5 x input. The data points are (2, 4) and (4, 7). What is the mean squared error?', n: 1, tol: 0.001, calc: '((1.5*2 - 4)**2 + (1.5*4 - 7)**2)/2', why: 'The errors are 3 - 4 = -1 and 6 - 7 = -1. Both squares are 1, and so is their mean.' },
        { q: 'A weight has the value 2, its slope is 6, and the learning rate is 0.05. What is the weight after one step?', n: 1.7, tol: 0.001, calc: '2 - 0.05*6', why: '2 - 0.05 x 6 = 2 - 0.3 = 1.7. The slope is positive, so the weight must get smaller.' },
        { q: 'The loss for one example is (3w - 6) squared. What is its slope at w = 1?', n: -18, tol: 0.001, calc: '2*(3*1 - 6)*3', why: 'The slope is 2 x error x input = 2 x (3 - 6) x 3 = -18.' },
        { q: 'The loss of a run is 0.9, 1.4, 3.8, 17 and then "nan". What do you change first?', a: ['The learning rate, to a tenth of its value', 'The number of steps, because the run was too short', 'The loss function, because squares grow too fast'], why: 'A loss that grows faster and faster is the picture of steps that jump across the valley.' },
        { q: 'At the present weight, the slope of the loss is negative. What does this tell you?', a: ['A slightly larger weight would lower the loss', 'The weight itself is negative and should be set to 0', 'The loss is already below zero, so training is finished'], why: 'The slope describes the change of the loss, not the sign of the weight. Subtracting a negative slope makes the weight larger.' },
      ],
      projects: ['leaf-neuron'],
      completion: ['You can do one step of gradient descent on paper', 'You recognize a too large learning rate from five loss values', 'You scored at least 70% in the assessment'],
      bridge: 'You can fit a line to numbers, but most tasks ask for a decision, and for that the output must become a probability.',
      replaces: ['deep-learning-m2'],
    },
    {
      key: 'one-neuron',
      title: 'Teach one neuron to decide',
      why: 'The output layer of almost every classifier works exactly like this neuron, with the same loss and the same simple gradient.',
      hours: 9,
      after: ['slopes'],
      objectives: ['Turn a weighted sum into a probability', 'Calculate the cross-entropy loss of a prediction', 'Train a neuron in NumPy and test it on new data', 'Explain which problems one neuron cannot solve'],
      topics: ['Sigmoid', 'Cross-entropy', 'Error times input', 'Training and test part', 'Limits of a straight border'],
      terms: {
        'Classification': 'A task whose answer is one of several classes, for example ripe or unripe.',
        'Sigmoid': 'A function that squeezes any number into the range from 0 to 1.',
        'Cross-entropy': 'A loss that is small if the right class got a high probability and large if it got a low one.',
        'Decision border': 'The line on which a classifier gives both classes the probability 0.5.',
        'Test part': 'Examples that are used only at the end to measure the finished model.',
      },
      lesson: [
        ['From a sum to a probability', [
          'A weighted sum can be any number, but you want an answer such as "ripe with 88%". The sigmoid function 1 / (1 + e^-z) squeezes the sum z into the range from 0 to 1. A sum of 0 becomes 0.5, 1 becomes 0.731, and 4 becomes 0.982. Negative sums mirror this.',
          'The loss must reward honest probabilities. Cross-entropy takes minus the natural logarithm of the probability that the right class received. A 0.9 costs 0.105, a 0.5 costs 0.693, and a 0.01 costs 4.605. Being sure and wrong is expensive. Being unsure costs a moderate price.',
        ], { lang: 'python', code: `
from math import exp, log
def sigmoid(z):
    return 1 / (1 + exp(-z))
for z in (-4, -1, 0, 1, 4):
    print(z, round(sigmoid(z), 3))
print("loss for a true 1:", [round(-log(p), 3) for p in (0.9, 0.5, 0.1, 0.01)])
` }],
        ['The slope is the error', [
          'Sigmoid and cross-entropy fit together so well that their slope is very short. For the sum z it is p - y, the probability minus the true answer 0 or 1. For a weight you multiply this error by the input that belongs to the weight. For the bias it stays as it is.',
          'Take the inputs 0.5 and -1, the weights 1 and 1 and the bias 0. The sum is -0.5, so p = 0.378. The true answer is 1, which makes the error -0.622. The slopes are -0.311 and 0.622, and -0.622 for the bias. After one step with learning rate 1 the weights are 1.311 and 0.378, and the bias is 0.622. The new sum is 0.90, and p has risen to 0.711.',
        ]],
        ['Sort mangoes by color and firmness', [
          'The program invents 200 mangoes with a yellow value and the force in newtons that presses the skin in. Ripe fruit is yellower and softer, but the groups overlap. The first 150 train the neuron, the last 50 test it. Mean and standard deviation come only from the training part, so the test fruit has no influence on the model.',
          'The loss begins at 0.693, the value for "no idea" with two classes, and falls to 0.217. Read the weights: 2.66 for the color speaks for ripe, and -2.2 for the firmness speaks against it. On new fruit 90% are right. The rest lies in the zone where both groups mix, and no training can separate it with these two measurements.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(3)
ripe = rng.integers(0, 2, 200)                              # 1 = ripe
color = rng.normal(np.where(ripe == 1, 48, 38), 5)          # yellow value
push = rng.normal(np.where(ripe == 1, 22, 34), 6)           # firmness in newtons
X = np.column_stack([color, push])
X = (X - X[:150].mean(0)) / X[:150].std(0)
w, b = np.zeros(2), 0.0
for step in range(201):
    p = 1 / (1 + np.exp(-(X[:150] @ w + b)))
    error = p - ripe[:150]
    if step in (0, 20, 200):
        loss = -np.where(ripe[:150] == 1, np.log(p), np.log(1 - p)).mean()
        print("step", step, "loss", round(loss, 3))
    w -= 0.5 * X[:150].T @ error / 150
    b -= 0.5 * error.mean()
print("weights", w.round(2))
print("new fruit right:", (((X[150:] @ w + b) > 0) == ripe[150:]).mean())
` }],
        ['Where one neuron must fail', [
          'The border of one neuron is a straight line: all points where the sum is 0. Two switches show the limit. "Or" means that at least one switch is on, and a line separates the single "off" case from the other three. The neuron learns it.',
          '"Either-or" means that exactly one switch is on. The two cases with answer 1 stand in opposite corners of a square, and no line separates them from the others. After 5,000 steps the neuron still answers 0.5 four times. More steps or more data do not help. You need a hidden layer that first builds new features, and then a neuron on top of it.',
        ], { lang: 'python', code: `
import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
for name, y in (("or", [0, 1, 1, 1]), ("either-or", [0, 1, 1, 0])):
    w, b = np.array([0.1, -0.1]), 0.0
    for _ in range(5000):
        error = 1 / (1 + np.exp(-(X @ w + b))) - np.array(y)
        w -= X.T @ error / 4
        b -= error.mean()
    p = 1 / (1 + np.exp(-(X @ w + b)))
    print(f"{name:10} wanted {y}  got {p.round(2).tolist()}")
` }],
      ],
      example: 'A packing station lets a neuron decide with two sensor values which crates go to the far market. Fruit with a probability between 0.4 and 0.6 goes to a person, because there the two groups mix.',
      resources: {
        'd2l': 'Look for the parts on linear neural networks for regression and for classification, and find the same loss and the same error term.',
        'fastbook': 'Read the part that builds a digit classifier from the first principles of gradient descent.',
      },
      exercises: [
        ['Repeat the step of the second section on paper with the learning rate 0.5, then check it in Python.', 'The weights become 1.156 and 0.689, the bias 0.311, and the new p is 0.550.', 'The new sum is 0.5 x 1.156 - 0.689 + 0.311.'],
        ['Remove the color from the mango program, then the firmness instead. Compare the share of correct new fruit.', 'Both single inputs do worse in training than the two together, and the loss at step 200 is higher than 0.217 in both cases.'],
        ['Use the limit 0.8 instead of 0.5 for "ripe". Count how many unripe fruits are called ripe, and how many ripe ones are missed.', 'The first number falls or stays equal, and the second rises or stays equal. You can say which limit suits a long transport.', 'A probability above 0.8 is the same as a sum above 1.386.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Logistic regression from scratch', 'Cross-entropy', 'Train and test split'],
      quiz: [
        { q: 'The weighted sum of a neuron is 2. Which probability does the sigmoid function give?', n: 0.881, tol: 0.002, calc: '1/(1+exp(-2))', why: '1 / (1 + e^-2) = 1 / (1 + 0.135) = 0.881.' },
        { q: 'The right class received the probability 0.25. What is the cross-entropy loss of this example?', n: 1.386, tol: 0.005, calc: '-log(0.25)', why: 'Minus the natural logarithm of 0.25 is 1.386. That is twice the loss for 0.5.' },
        { q: 'In the mango neuron the weight of the firmness is -2.2. What does the minus sign mean?', a: ['Firmer fruit gets a lower probability of being ripe', 'Firmness is unimportant and could be removed from the data', 'The sensor measured negative forces, so it was mounted the wrong way'], why: 'The sign gives the direction of the influence. The size, compared with the other weight, gives its strength.' },
        { q: 'A neuron answers 0.5 for all four cases of "either-or". What helps?', a: ['A hidden layer with a bend before the neuron', 'Ten times more training steps with the same model', 'A smaller learning rate, so that it does not jump over the solution'], why: 'No straight border solves this task. The model has to change, not the training.' },
        { q: 'Why do mean and standard deviation for the scaling come from the training part only?', a: ['Otherwise information about the test part enters the model', 'Because the training part has more examples than the test part', 'Because the test part is already scaled by the sensor'], why: 'The test part must stand for fruit that nobody has seen yet. In real use you do not know the mean of future fruit either.' },
      ],
      projects: ['leaf-neuron'],
      completion: ['You wrote the training loop of a neuron without copying', 'You can say what a loss of 0.693 means for two classes', 'You scored at least 70% in the assessment'],
      bridge: 'One neuron needs a hidden layer in front of it, and that raises the question how the error reaches the weights behind the last layer.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'leaf-neuron', title: 'Tell two plants apart from the size of their leaves', hours: 14,
      problem: 'Two plants near your home have similar leaves. You measure 120 leaves with a ruler and train one neuron in NumPy that names the plant. You also find out whether it works on plants that it has never seen.',
      useCase: 'Field teams often start like this: a cheap measurement, a small table and a simple model that shows whether a larger data collection is worth the money.',
      skills: ['Data collection', 'Gradient descent in NumPy', 'Honest testing'], tools: ['python', 'jupyterlab'], otherTools: ['Ruler with millimeters', 'NumPy and matplotlib'],
      materials: 'Two kinds of plants with at least 6 single plants of each, a ruler and paper. Fallen leaves are fine if you know the plant they come from. If you cannot go outside, use the iris table in scikit-learn, take only versicolor and virginica, and skip the test with unseen plants.',
      requires: ['arrays', 'slopes', 'one-neuron'],
      steps: [
        ['Measure', 'Take 10 leaves from each of 6 plants per kind, in total 120. Write length and width in millimeters, the kind, and the number of the plant into a CSV file. Measure 10 leaves twice on different days and note the difference.'],
        ['Look first', 'Draw all leaves as points, length to the right and width upward, with one color per kind. Mark values that look like typing mistakes and check them.'],
        ['Split by plant', 'Keep 2 whole plants of each kind as the test part, so 40 leaves. The other 80 leaves are for training. Calculate the scaling only from these 80.'],
        ['Build a baseline', 'Find the best single limit for width divided by length on the training part. Note how many test leaves it gets right.'],
        ['Train the neuron', 'Write the sigmoid function, the loss and the two gradient lines yourself. Train for 500 steps and store the loss every 10 steps. It must begin at 0.693 if all weights start at 0.'],
        ['Check the gradient', 'Compare your formula with the measured slope for both weights and the bias at a random starting point. The values must agree to at least four digits.'],
        ['Draw the border', 'Draw the line on which the probability is 0.5 into the picture with the leaves. Mark the wrong test leaves and look at them again if you kept them.'],
        ['Test the split', 'Repeat the training with a random split over all leaves. Compare its test result with the split by plant and explain the difference.'],
      ],
      deliverables: ['The CSV file with 120 leaves and a short description of the measurement', 'A script without any machine learning library that trains and tests the neuron', 'Two charts: the loss over the steps, and the leaves with the border', 'Half a page with baseline, both test results and one explanation'],
      expected: 'A table, a falling loss curve that begins at 0.693, and a straight border between two clouds. For clearly different leaves more than 90% of the test leaves are right. For similar ones 70 to 80% is a normal and honest result.',
      rubric: [
        ['Data', 25, 'There are 120 leaves with the number of the plant, and the error of the measurement was checked with 10 repeated leaves'],
        ['Own training code', 30, 'Loss and gradient are written by hand, and the check against the measured slope agrees to four digits'],
        ['Testing', 25, 'The test plants are never used for scaling or training, and baseline and neuron are compared on the same leaves'],
        ['Explanation', 20, 'The text explains wrong leaves and the difference between the two splits with the data'],
      ],
      mistakes: ['Scaling with the mean of all 120 leaves. Search your code for a mean that is calculated before the split', 'Forgetting which plant a leaf came from. Number the plants before the first measurement', 'A loss that rises. Divide the learning rate by ten and check the sign of the update'],
      extensions: ['Add a third measurement, such as the length of the stem, and test whether it helps on unseen plants', 'Train on 10, 20, 40 and 80 leaves and draw how the test result changes'],
      documentation: 'Describe how and where you measured, with date and weather, so that somebody else could repeat it.',
      portfolio: 'Show the picture with the border and tell in two sentences why you split by plant and not by leaf.',
      interview: 'Explain your gradient formula on a whiteboard, and say how you proved that your code calculates it correctly.',
      safety: 'Take only a few leaves per plant and ask the owner first. Do not touch plants that you do not know, because some of them irritate the skin or are poisonous.',
    },
  ],
};
