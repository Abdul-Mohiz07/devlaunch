export default {
  goal: 'You can explain and build convolution, pooling and attention on small examples, and train a small image model and a small sequence model with PyTorch.',
  modules: [
    {
      key: 'convolution',
      title: 'Slide a filter over an image',
      why: 'Convolution reuses the same few weights at every place, which is why image networks need far fewer parameters than a fully connected layer.',
      hours: 6,
      objectives: ['Compute a one-dimensional convolution by hand', 'Calculate output size and parameter count of a convolution layer', 'Explain weight sharing and why it suits images', 'Describe what pooling does'],
      terms: {
        'Kernel': 'A small grid of weights that slides over the input.',
        'Stride': 'The number of steps the kernel moves each time.',
        'Weight sharing': 'The use of the same weights at every position.',
        'Pooling': 'A step that keeps one value, such as the maximum, from each small region.',
      },
      lesson: [
        ['One filter, many places', [
          'A kernel of three numbers slides along a signal. At each place it multiplies its weights with the three values under it and adds the results. A kernel of -1, 0, 1 gives the difference between the right and the left neighbour, so it reacts to edges.',
          'The same three weights are used everywhere. A fully connected layer would need its own weight for every pair of input and output, and it would not know that a pattern at the left and at the right is the same pattern.',
        ], { lang: 'python', code: `
import numpy as np
signal = np.array([0, 0, 1, 1, 1, 0, 0], dtype=float)
kernel = np.array([-1, 0, 1], dtype=float)
out = np.correlate(signal, kernel, mode="valid")
print("edge response:", out)
print("max pooling of size 2:", [max(out[i:i + 2]) for i in range(0, len(out) - 1, 2)])
` }],
        ['Sizes and parameters', [
          'For an input of width n, a kernel k, padding p and stride s, the output width is (n - k + 2p) / s + 1. A layer from 3 channels to 16 channels with a 3 x 3 kernel has 3 x 3 x 3 x 16 weights plus 16 biases, which is 448 numbers, no matter how large the image is.',
          'Pooling shrinks the map and makes the result less sensitive to small shifts. It has no weights to train.',
        ]],
      ],
      example: 'A photo of 224 x 224 pixels has 150,528 input values. A fully connected layer with 1,000 units would need 150 million weights, while a convolution with 3 x 3 kernels and 64 filters needs fewer than two thousand.',
      exercises: [
        ['Convolve the signal [0, 1, 1, 0, 0] with the kernel [1, -1] by hand and check it with NumPy.', 'Your hand result equals the NumPy output.'],
        ['Compute the output width for n = 28, k = 5, p = 0, s = 1 and for n = 28, k = 3, p = 1, s = 2.', 'You get 24 and 14 and can explain each term of the formula.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Convolution', 'Layer arithmetic'],
      quiz: [
        { q: 'A convolution layer maps 3 channels to 16 with 3 x 3 kernels and a bias for each output channel. How many parameters does it have?', n: 448, tol: 0, calc: '3*3*3*16 + 16', why: '3 x 3 x 3 x 16 = 432 weights plus 16 biases = 448.' },
        { q: 'Input width 28, kernel 5, no padding, stride 1. What is the output width?', n: 24, tol: 0, calc: '(28 - 5 + 0) / 1 + 1', why: '(28 - 5) / 1 + 1 = 24.' },
        { q: 'What does weight sharing give a convolution layer?', a: ['The same pattern is detected at every position with few weights', 'A separate weight for every pixel in every position of the image', 'A guaranteed higher accuracy on all possible data sets'], why: 'The same kernel is applied everywhere, so parameters stay few and patterns are found in any place.' },
      ],
      completion: ['You computed a convolution by hand and checked it in NumPy', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'small-cnn',
      replaces: ['deep-learning-m4'],
      title: 'Train a small convolutional network',
      why: 'A small CNN trained on tiny images shows the whole recipe of an image model in a few minutes on a CPU.',
      hours: 6,
      objectives: ['Stack convolution, activation and pooling layers', 'Flatten features for a classifier', 'Count the parameters of the whole model', 'Read the training and validation accuracy'],
      terms: {
        'Feature map': 'The output of one filter over the whole input.',
        'Flatten': 'Turning a stack of maps into one long vector.',
        'Classifier head': 'The last layers that turn features into class scores.',
        'Validation accuracy': 'The share of correct answers on data not used for training.',
      },
      lesson: [
        ['The pattern of a CNN', [
          'A typical small network repeats convolution, ReLU and pooling two or three times. The first layers find edges, the later layers find parts, and a linear layer on the flattened result scores the classes. Each pooling halves the width, so the number of channels is usually doubled to keep the capacity.',
          'The parameter count tells you where the model is large. In the sample below, the final linear layer holds most weights, which is typical.',
        ], { lang: 'python', code: `
conv1 = 1 * 3 * 3 * 8 + 8          # 1 -> 8 channels
conv2 = 8 * 3 * 3 * 16 + 16        # 8 -> 16 channels
after_pool = 16 * 7 * 7            # 28 -> 14 -> 7 after two poolings
head = after_pool * 10 + 10
print("conv1", conv1, "conv2", conv2, "head", head, "total", conv1 + conv2 + head)
` }],
        ['The code in PyTorch', [
          'The model is a short sequence of layers. Training uses the loop from the earlier level: forward, loss, backward, step. The code below needs PyTorch, so it is shown here and not run by the course checks; run it in your own environment.',
        ], { lang: 'python', run: false, code: `
import torch.nn as nn
model = nn.Sequential(
    nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(8, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(16 * 7 * 7, 10),
)
print(sum(p.numel() for p in model.parameters()))
` }],
      ],
      example: 'A student trains this model on 28 x 28 digit images. After three passes through the data the validation accuracy is above 95%, and the parameter count of about 8,000 numbers fits in a few kilobytes.',
      exercises: [
        ['Compute by hand the total parameter count of a model with one 3 x 3 convolution from 1 to 4 channels and a linear head from 4 x 14 x 14 to 10.', 'The count is 40 plus 7,850 and matches the formula.'],
        ['Train the model on a digit data set in your own environment and write down the training and validation accuracy after each pass.', 'You have a table of accuracy by pass and say whether the model overfits.'],
      ],
      tools: ['python', 'google-colab', 'jupyterlab'],
      skills: ['CNN design', 'Training and validation'],
      quiz: [
        { q: 'A conv layer maps 8 channels to 16 with 3 x 3 kernels and 16 biases. How many parameters?', n: 1168, tol: 0, calc: '8*3*3*16 + 16', why: '8 x 9 x 16 = 1152 weights plus 16 biases = 1168.' },
        { q: 'A 28 x 28 map goes through two poolings of size 2. What is the width afterwards?', n: 7, tol: 0, calc: '28 / 2 / 2', why: 'Each pooling halves the width: 28, 14, 7.' },
        { q: 'Training accuracy is 99% and validation accuracy is 80%. What does this suggest?', a: ['The model overfits the training data', 'The model is too small to learn the training images at all', 'The labels are perfect so the model must be perfect'], why: 'A large gap between training and validation accuracy is the typical sign of overfitting.' },
      ],
      completion: ['You counted the parameters of a small CNN and read its accuracy', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'attention',
      replaces: ['deep-learning-m4'],
      title: 'Let each word look at the others',
      why: 'Attention is the operation inside every modern language model, and it is small enough to write in a few lines.',
      hours: 6,
      objectives: ['Turn words into vectors with an embedding table', 'Compute attention weights with queries and keys', 'Explain why the scores are divided by the square root of the dimension', 'Combine values with the weights'],
      terms: {
        'Embedding': 'A vector of numbers that stands for a word or token.',
        'Query, key, value': 'Three vectors made from each token: what it asks for, what it offers and what it passes on.',
        'Attention weights': 'Numbers between 0 and 1 that sum to 1 and say how much each token is used.',
        'Softmax': 'A function that turns scores into positive numbers that sum to 1.',
      },
      lesson: [
        ['Scores, weights, mixture', [
          'Each token makes a query, a key and a value. The score between two tokens is the dot product of one query with the other key. A large score means "this token is relevant for me". Softmax turns the scores of one token into weights that sum to 1, and the output is the mixture of the values with these weights.',
          'The scores are divided by the square root of the vector length d. Without this, long vectors give large scores, softmax becomes extremely sharp and the training signal almost disappears.',
        ], { lang: 'python', code: `
import numpy as np
Q = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
K = Q.copy()
V = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
scores = Q @ K.T / np.sqrt(Q.shape[1])
w = np.exp(scores) / np.exp(scores).sum(axis=1, keepdims=True)
print(np.round(w, 3))
print("row sums:", w.sum(axis=1))
print(np.round(w @ V, 2))
` }],
        ['Where order comes from', [
          'Attention alone does not know the order of the words, because it compares every pair in the same way. A position signal is therefore added to each embedding. Without it, "dog bites man" and "man bites dog" would look the same.',
        ]],
      ],
      example: 'In the sentence "The animal did not cross the street because it was tired", the word "it" gives its highest weight to "animal". The weights are learned from data, not written by a person.',
      exercises: [
        ['Change K in the sample so that the third key points the same way as the first query and see how the first row of weights moves.', 'You can say which weight grows and why.'],
        ['Compute the scores for a query (2, 0) and keys (1, 0) and (0, 1) with d = 2 by hand and apply softmax.', 'The weights are about 0.80 and 0.20.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Attention', 'Embeddings'],
      quiz: [
        { q: 'A query and a key have a dot product of 8 and the vector length is 16. What is the scaled score?', n: 2, tol: 0, calc: '8 / 16 ** 0.5', why: 'The square root of 16 is 4, and 8 / 4 = 2.' },
        { q: 'What must the attention weights of one token add up to?', a: ['1', '0', 'The number of tokens'], why: 'Softmax makes the weights positive and gives them a sum of exactly 1.' },
        { q: 'Why is a position signal added to the embeddings?', a: ['Attention itself does not know the order of tokens', 'To make all embedding vectors longer than the token vocabulary', 'To remove the need for any training of the embeddings'], why: 'Attention compares all pairs equally, so order must be put in by an extra signal.' },
      ],
      completion: ['You computed attention weights and outputs by hand and in NumPy', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'small-image-classifier',
      title: 'A small image classifier with a fair evaluation',
      hours: 14,
      problem: 'Train a small CNN on a public image data set and show honestly how good it is, including where it fails.',
      useCase: 'Deep learning engineers start nearly every vision task with a small baseline and a clear evaluation.',
      skills: ['CNN design', 'Training loop', 'Evaluation'],
      tools: ['python', 'google-colab'],
      materials: 'A free notebook environment with PyTorch and a small public image data set such as digits or small clothing images.',
      steps: [
        ['Split the data', 'Make training, validation and test sets and never touch the test set until the end.'],
        ['Train a baseline', 'Start with a linear model to know what to beat.'],
        ['Train the CNN', 'Use the layers of this level and write the accuracy for each pass.'],
        ['Look at errors', 'Show twenty wrong predictions and a table of confusions between classes.'],
        ['Change one thing', 'Change only one setting, such as the number of filters, and report the effect.'],
        ['Report', 'State the test accuracy once, with the settings, the seed and the time.'],
      ],
      deliverables: ['The notebook', 'The accuracy table', 'The error analysis'],
      expected: 'The CNN beats the linear baseline, the test accuracy is reported once, and the failures are described.',
      rubric: [['The split is clean', 20, 'Test data is used once, at the end.'], ['The CNN beats the baseline', 25, 'Both numbers are shown with the same split.'], ['Errors are analysed', 30, 'Wrong cases and confused classes are shown and discussed.'], ['The report is reproducible', 25, 'Seed, settings and library versions are listed.']],
      mistakes: ['Choosing settings by looking at the test set', 'Reporting only the best of many runs', 'Skipping the baseline'],
      extensions: ['Add data augmentation and measure its effect'],
      documentation: 'Write the settings, seed and result in the notebook itself.',
      portfolio: 'Publish the notebook with the error analysis; the analysis shows judgement.',
      interview: 'Explain what a convolution does, how you avoided leaking the test data, and what the model gets wrong.',
    },
  ],
};
