export default {
  goal: 'Run a small training script, change its settings, and say what its numbers prove and what they do not prove.',
  modules: [
    {
      key: 'first-network',
      title: 'Let a network learn digits from examples',
      why: 'Every later topic improves one part of the loop that you see here, so you need the whole loop in your head first.',
      hours: 4,
      after: [],
      objectives: ['Explain how learning from examples differs from writing rules', 'Name the inputs, weights, scores and loss of a small network', 'Judge a network by its score on new pictures', 'Name tasks where deep learning is the wrong tool'],
      topics: ['Examples and labels', 'Layers and weights', 'Loss and correction', 'Seen and new data', 'When not to use deep learning'],
      terms: {
        'Label': 'The right answer that belongs to one example, for instance the digit that a picture shows.',
        'Weight': 'An adjustable number inside a network that is multiplied with an input.',
        'Layer': 'A group of units that all receive the same inputs and pass their results on together.',
        'Neural network': 'A calculation made of layers whose weights are found from examples.',
        'Loss': 'One number that says how wrong the answers of the network are. Smaller is better.',
        'Training': 'Changing the weights again and again so that the loss gets smaller.',
        'Accuracy': 'The share of answers that are right.',
      },
      lesson: [
        ['Rules that nobody can write down', [
          'Try to write a rule that recognizes a handwritten 4. Many people close it at the top, others leave it open, and a hurried 9 looks almost the same. For every rule you find a picture that breaks it. The program shows one 4 as the computer receives it: 64 numbers from 0 (paper) to 16 (full ink).',
          'Deep learning turns the task around. You collect pictures and write the right answer, the label, next to each one. Then a program adjusts itself until its answers fit the labels. The pictures used here come with the library scikit-learn.',
        ], { lang: 'python', code: `
from sklearn.datasets import load_digits
digits = load_digits()
picture = digits.images[4].astype(int)
print("label:", digits.target[4], "  examples:", len(digits.images))
for row in picture:
    print(" ".join(f"{value:2}" for value in row))
` }],
        ['What sits between picture and answer', [
          'A neural network is a calculation with many adjustable numbers, called weights. They are arranged in layers. Each unit of the first layer multiplies all 64 inputs by its own weights, adds the products and one extra number, and passes the sum on if it is positive. The next layer does the same with the results of the first.',
          'The network in the next section has 32 units in the middle and 10 outputs, one score per digit. The highest score is the answer. It has 64 x 32 + 32 + 32 x 10 + 10 = 2,410 adjustable numbers. "Deep" means that many layers follow each other. Networks for photos have dozens of layers, and large language models have billions of weights.',
        ]],
        ['Learning is repeated correction', [
          'At the start all weights are random. Then one step repeats. Calculate the loss, a number for how wrong the scores are. Find out for every weight whether a slightly larger value would raise or lower the loss. Move each weight a little in the better direction.',
          'The program takes 300 such steps with 1,200 pictures. Before the first step only 4.7% of the answers are right. After 10 steps it is 67.8%, and after 300 steps 99.1%. Do not worry about the single lines. You will write every one of them yourself in the Foundation level.',
        ], { lang: 'python', code: `
import torch
from torch import nn
from sklearn.datasets import load_digits
torch.manual_seed(0)
data = load_digits()
X = torch.tensor(data.data / 16, dtype=torch.float32)
y = torch.tensor(data.target)
net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
improve = torch.optim.SGD(net.parameters(), lr=0.5)

def accuracy(pictures, labels):
    return (net(pictures).argmax(1) == labels).float().mean().item()

for step in range(301):
    if step in (0, 10, 50, 100, 300):
        seen, new = accuracy(X[:1200], y[:1200]), accuracy(X[1200:], y[1200:])
        print(f"step {step:3}: {seen:.1%} of seen, {new:.1%} of new pictures")
    loss = nn.functional.cross_entropy(net(X[:1200]), y[:1200])
    improve.zero_grad()
    loss.backward()
    improve.step()
` }],
        ['The only score that counts', [
          'Look at the right column of the output. The last 597 pictures took no part in the correction. On them the network ends at 91.6%, not at 99.1%. From step 100 to step 300 it gained 2.5 points on the seen pictures, but only 1.3 points on the new ones.',
          'With enough weights, a network can learn single pictures by heart. A score on seen pictures therefore proves little. Whoever uses your network will show it pictures that you never had. So keep some data aside before you start, and report the score on that part.',
        ]],
        ['When deep learning is the wrong tool', [
          'It pays where the input is raw: photos, sound, text or sensor signals. There nobody can list the useful features by hand. The price is many labeled examples, a lot of computing time and answers that are hard to explain.',
          'A table with 500 rows of floor area, age and rent is a different case. Its columns already have a meaning, and simple methods such as decision trees train in a second and often score just as well. A tax calculation has exact rules, so it needs no learning at all. Ask first what kind of input you have, how many labeled examples exist, and what a wrong answer costs.',
        ]],
      ],
      example: 'A dairy films its bottles on the belt. Written rules for "label sits crooked" failed with every new light, while a small network trained on 3,000 sorted photos kept working.',
      resources: {
        'ms-ai': 'Read the introduction to neural networks and compare its words for layer, weight and loss with the ones in this lesson.',
      },
      exercises: [
        ['Run both programs, on your computer or in Google Colab. Then change picture number 4 to 5 and to 9, and guess the label before you look.', 'The program prints the label that you guessed from the numbers, or you can say which stroke misled you.', 'In Colab, torch and scikit-learn are already installed. On your own computer, first run "pip install torch scikit-learn".'],
        ['Change lr=0.5 to 0.01 and then to 5. Write down the last line of each run.', 'With 0.01 the network is still below 50% after 300 steps, and with 5 it does no better than guessing. You can say in one sentence what the setting does.'],
        ['Train with only 100 pictures: replace :1200 by :100 in the line with the loss and in the line that measures the seen pictures.', 'The score on seen pictures reaches 100% or almost, and the score on new pictures is clearly below 91.6%.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Explaining neural networks', 'Reading training output', 'Choosing the right tool'],
      quiz: [
        { q: 'A network has 64 inputs, one hidden layer with 20 units and 10 outputs. Every unit and every output has one weight per input and one extra number. How many adjustable numbers are there?', n: 1510, calc: '64*20 + 20 + 20*10 + 10', why: '64 x 20 + 20 = 1,300 for the hidden layer and 20 x 10 + 10 = 210 for the outputs.' },
        { q: 'A clinic wants a network that sorts X-ray pictures into "broken" and "not broken". What is the label of one example?', a: ['The finding of a doctor for this picture', 'The picture, because the network learns from it', 'The score that the network gives to the picture'], why: 'The label is the right answer that you supply. The score is what the network calculates, and training compares the two.' },
        { q: 'A network answers 99.8% of the seen pictures correctly and 71% of the new ones. What do you conclude?', a: ['It learned many seen pictures by heart', 'It works almost perfectly, because 99.8% is close to 100%', 'The new pictures must have wrong labels, or the scores would agree'], why: 'A large distance between the two scores is the sign of learning by heart. Only the 71% predicts what users will see.' },
        { q: 'Which of these tasks suits deep learning best?', a: ['Hearing engine faults in sound recordings', 'Adding up the invoices of a shop for the tax office', 'Estimating rents from five columns with 300 rows'], why: 'Sound is a raw signal without ready features. Sums have exact rules, and a small table is served well by simpler methods.' },
        { q: 'What happens to the weights in one training step?', a: ['Each one moves a little in the direction that lowers the loss', 'Those that caused a wrong answer are set back to random values', 'A new weight is added for every picture that was wrong'], why: 'The number of weights stays the same. Many small moves in the better direction add up to a useful network.' },
      ],
      projects: ['digit-error-report'],
      completion: ['You can explain the training loop to a friend in four sentences without looking', 'You scored at least 70% in the assessment'],
      bridge: 'You can run a training script, but to change one safely you must be able to read its Python.',
      replaces: [],
    },
    {
      key: 'python-for-training',
      title: 'Read and change a training script',
      why: 'Training scripts are ordinary Python programs, and most of your working day is spent reading, changing and repairing them.',
      hours: 12,
      after: ['first-network'],
      objectives: ['Use variables, lists, loops and conditions', 'Write a function that measures something', 'Read a class with a start method and an update method', 'Find the cause of an error from its last line'],
      topics: ['Variables and f-strings', 'Lists and loops', 'Functions', 'Classes', 'Error messages'],
      terms: {
        'Variable': 'A name that stands for a value.',
        'Function': 'A named piece of program that takes inputs and gives back a result.',
        'Class': 'A plan for objects that keep values and bring the functions that work on them.',
        'Batch': 'A small group of examples that the network handles in one step.',
        'Epoch': 'One pass through all training examples.',
        'Traceback': 'The error report of Python. It lists the lines that led to the error.',
      },
      lesson: [
        ['Settings stand at the top', [
          'A training script begins with settings. Each one is a variable: a name, an equals sign and a value. Whole numbers and numbers with a decimal point can be mixed in a calculation. The sign // divides and drops the rest, and % gives only the rest.',
          'The network does not see all 1,200 pictures at once, but in batches of 64. The program shows that 18 batches are full and that the last one has 48 pictures. One pass through all of them is an epoch. An f before the quotation mark lets you put variables in curly brackets into a text.',
        ], { lang: 'python', code: `
images, batch_size, epochs = 1200, 64, 5
learning_rate = 0.1
full = images // batch_size
rest = images % batch_size
print(full, "full batches, then one with", rest, "images")
print(f"{epochs} epochs at learning rate {learning_rate}")
` }],
        ['Lists and loops keep the log', [
          'A run produces one loss per epoch. A list keeps such values in order, and its first place has the number 0. The loop "for" takes the values one after the other, and "enumerate" adds the position. The indented lines belong to the loop.',
          'This loop looks for the best epoch. It remembers a position and replaces it whenever a smaller loss appears. The answer is epoch 4 with 0.33. Afterwards the loss rises again, so the last state of a network is not always the best one. The slice [-3:] means "from the third last value to the end".',
        ], { lang: 'python', code: `
losses = [2.31, 1.12, 0.64, 0.41, 0.33, 0.35, 0.38]
best_epoch = 0
for epoch, loss in enumerate(losses):
    if loss < losses[best_epoch]:
        best_epoch = epoch
print("best epoch:", best_epoch, "with loss", losses[best_epoch])
print("last three:", losses[-3:])
` }],
        ['Functions measure the same way every time', [
          'You need the accuracy after every epoch and at the end. Write the calculation once, as a function. The names in brackets receive the inputs. The word "return" hands the result back. The function "zip" pairs the first guess with the first label, the second with the second, and so on.',
          'Three of the five guesses below are right, so the result is 0.6. Test each function with a tiny case that you can check in your head. An error in a measuring function is worse than an error in the network, because it makes a bad network look good.',
        ], { lang: 'python', code: `
def accuracy(guesses, labels):
    right = 0
    for guess, label in zip(guesses, labels):
        if guess == label:
            right += 1
    return right / len(labels)

print(accuracy([3, 8, 1, 7, 7], [3, 3, 1, 7, 1]))
` }],
        ['Classes keep values between calls', [
          'A function forgets its inner values when it ends. A class remembers them. "__init__" runs once, when an object is created, and "self" is the object itself. Networks and datasets in PyTorch are classes, so you will meet this form daily.',
          'The class below calculates the mean loss of an epoch. The third batch has only 2 examples and a loss of 2.00. Because the class counts examples and not batches, the mean rises only from 0.70 to 0.72. A plain mean of the three batches would be 1.13 and would mislead you.',
        ], { lang: 'python', code: `
class RunningMean:
    def __init__(self):
        self.total = 0.0
        self.count = 0

    def update(self, value, n):
        self.total += value * n
        self.count += n
        return self.total / self.count

loss = RunningMean()
print(loss.update(0.80, 64))
print(loss.update(0.60, 64))
print(round(loss.update(2.00, 2), 4))
` }],
        ['Read an error from the bottom', [
          'The last line of a traceback names the error, and the lines above show where it happened. The sample is the most common error in deep learning. The script handed over 32 pictures with 784 numbers each, but the first layer was built for 64 numbers.',
          'So the picture size and the layer do not fit. Either the pictures have the wrong size, or the layer has. Print the shape of the data directly before the line that failed. Guessing and changing several lines at once usually adds a second error.',
        ], { lang: 'text', code: `
Traceback (most recent call last):
  File "train.py", line 14, in <module>
    scores = net(pictures)
  ...
RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x784 and 64x32)
` }],
      ],
      example: 'A new colleague reports a jump of the loss at the end of each epoch. The last batch held 2 images and was averaged like a full one, and four changed lines in the logging class repaired the curve.',
      resources: {
        'cs50p': 'Work through the parts on functions, conditionals, loops and exceptions, and solve at least two problems from each.',
      },
      exercises: [
        ['Write a function steps(images, batch_size, epochs) that returns the number of training steps, counting the smaller last batch.', 'steps(1200, 64, 5) gives 95, and steps(1280, 64, 5) gives 100.', 'Add one batch only if the rest is larger than 0.'],
        ['Extend the loop over the losses: stop as soon as the loss has not improved for two epochs in a row, and print the epoch where you stop.', 'For the list in the lesson the loop stops at epoch 6 and still names epoch 4 as the best.', 'Count the epochs since the last improvement and set the counter back to 0 at each improvement. "break" leaves a loop.'],
        ['Write a class Best with a method update(epoch, score) that keeps the highest score and its epoch. Feed it the values 0.71, 0.84, 0.83 and 0.88.', 'After the third call it still holds epoch 1 with 0.84, and after the fourth call epoch 3 with 0.88.'],
        ['Produce three errors on purpose: a missing bracket, an unknown name and a text plus a number. Note the last line of each traceback.', 'You have seen SyntaxError, NameError and TypeError, and can say what each of them means.'],
      ],
      tools: ['python', 'vscode', 'google-colab'],
      skills: ['Python basics', 'Reading tracebacks', 'Writing small tested functions'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `
losses = [0.9, 0.5, 0.7]
best = losses[0]
for loss in losses:
    if loss < best:
        best = loss
print(best)
`, prints: true, a: ['0.5', '0.7', '0.9'], why: 'The loop replaces "best" only when a value is smaller. 0.7 comes later, but it is not smaller than 0.5.' },
        { q: 'You train on 50,000 images with batches of 128 for 10 epochs, and the smaller last batch counts too. How many steps are that?', n: 3910, calc: 'ceil(50000/128)*10', unit: 'steps', why: '50,000 / 128 = 390.6, so one epoch has 391 batches, and ten epochs have 3,910.' },
        { q: 'An epoch has a batch of 90 examples with loss 0.4 and a batch of 10 examples with loss 1.4. What is the mean loss per example?', n: 0.5, tol: 0.001, calc: '(90*0.4 + 10*1.4)/100', why: '(90 x 0.4 + 10 x 1.4) / 100 = (36 + 14) / 100 = 0.5. The mean of the two batches would be 0.9.' },
        { q: 'A script stops with "mat1 and mat2 shapes cannot be multiplied (16x3072 and 784x128)". What does this tell you?', a: ['Each example has 3,072 numbers, but the layer expects 784', 'The batch of 16 is too small for a layer with 784 units and must be raised', 'The computer has too little memory for 3,072 x 784 numbers'], why: 'The two inner numbers must be equal. The first number, 16, is only the batch size and may have any value.' },
        { q: 'Why do you test a measuring function on five examples that you can check in your head?', a: ['A mistake in it would make every later result wrong', 'Python runs a function faster after its first call', 'The network learns from the examples in the test'], why: 'All decisions rest on this number. A wrong measure does not crash, so nobody notices it unless it is tested.' },
      ],
      projects: ['digit-error-report'],
      completion: ['You typed all programs of this lesson yourself and changed at least one value in each', 'You can point to the line that caused an error in your own script', 'You scored at least 70% in the assessment'],
      bridge: 'Lists and loops are easy to read but far too slow for millions of weights, so the next level replaces them by arrays.',
      replaces: ['deep-learning-m1'],
    },
  ],
  projects: [
    {
      key: 'digit-error-report', title: 'Report where a digit network fails', hours: 6,
      problem: 'A small museum wants to read handwritten inventory numbers with the network from the first lesson. One accuracy figure does not tell them which digits they can trust. You train the network, look at every mistake and write a report for people who cannot program.',
      useCase: 'Before a team uses any recognizer, somebody has to say which errors it makes, how often, and what they would cost.',
      skills: ['Running a training script', 'Error analysis', 'Writing for non-experts'], tools: ['python', 'google-colab'], otherTools: [],
      materials: 'The 1,797 pictures of 8 x 8 points from load_digits() in scikit-learn, which are installed with the library, and the program from the first lesson. A free Google Colab notebook is enough. Paper and a pencil for your own digits.',
      requires: ['first-network', 'python-for-training'],
      steps: [
        ['Set a baseline', 'Calculate the mean picture of each digit from the first 1,200 examples. Answer every new picture with the digit whose mean picture is closest, that is, where the sum of squared differences is smallest. Note the accuracy on the last 597 pictures.'],
        ['Train the network', 'Run the network for 300 steps with seed 0 and note its accuracy on the same 597 pictures. Repeat with the seeds 1 and 2, and write down all three values.'],
        ['Count the confusions', 'Make a table with 10 rows and 10 columns. The row is the true digit and the column is the answer. Fill it with a loop over the new pictures from the run with seed 0.'],
        ['Look at the mistakes', 'Print or draw at least 20 wrong pictures with the label and the answer. Sort them into three piles: unreadable even for you, unusual shape, and clear picture with a wrong answer.'],
        ['Use the score as a warning', 'Turn the ten scores into probabilities with torch.softmax. Send every picture to a human if the highest probability is below 0.9. Count how many pictures that are, and how many mistakes remain among the others.'],
        ['Test your own hand', 'Draw five digits on a grid of 8 x 8 boxes with numbers from 0 to 16 and let the network read them. Note what happens, also when it fails.'],
        ['Write one page', 'Give the museum the accuracy, the two most frequent confusions, the share that a human must check, and one recommendation. Explain every technical word in the text.'],
      ],
      deliverables: ['The notebook with baseline, three runs and the table of confusions', 'A picture page with at least 20 mistakes, sorted into three piles', 'One page for the museum with a clear recommendation'],
      expected: 'The network beats the mean pictures only by a few points, which surprises most people. A handful of digit pairs cause most mistakes. With the limit of 0.9, about every fifth picture goes to a human, and the accuracy on the rest rises to roughly 98%.',
      rubric: [
        ['Baseline and runs', 25, 'Baseline and network are measured on the same 597 pictures, and all three seeds are reported'],
        ['Table of confusions', 20, 'The table adds up to 597, and its diagonal agrees with the stated accuracy'],
        ['Error analysis', 30, 'At least 20 mistakes are shown and sorted, and the two most frequent pairs are named with their counts'],
        ['Report', 25, 'One page, no unexplained technical word, and the recommendation follows from the numbers'],
      ],
      mistakes: ['Measuring the baseline on pictures that were used for the means. Check that both scores come from index 1,200 to the end', 'Reporting only the best of three seeds. Write all three values next to each other', 'Swapping rows and columns in the table. The sum of each row must equal the number of true examples of that digit'],
      extensions: ['Try the limits 0.5, 0.7, 0.9 and 0.99, and draw how many pictures and how many mistakes are left', 'Photograph digits on paper, shrink them to 8 x 8 points, and find out why the scores fall'],
      documentation: 'Write down the seed, the number of steps and the learning rate of each run, and keep the notebook in an order in which it runs from top to bottom.',
      portfolio: 'Show the picture page of mistakes first. It proves that you look at data and not only at one figure.',
      interview: 'Explain why the accuracy on seen pictures was no argument, and how you chose the limit for the human check.',
    },
  ],
};
