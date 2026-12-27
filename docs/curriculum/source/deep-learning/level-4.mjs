export default {
  goal: 'You can assemble a small transformer, fine-tune a pretrained model on a small data set, and read training curves to find out what is wrong.',
  modules: [
    {
      key: 'transformer-block',
      title: 'Assemble a transformer block',
      why: 'A transformer is a stack of the same block, so understanding one block with its normalization and residual path explains the whole model.',
      hours: 6,
      objectives: ['List the parts of a transformer block', 'Explain the residual connection and layer normalization', 'Count the parameters of attention and of the feed-forward part', 'Describe the causal mask in a language model'],
      terms: {
        'Residual connection': 'A path that adds the input of a layer to its output, so gradients flow easily.',
        'Layer normalization': 'A step that rescales the values of one token to mean 0 and variance 1.',
        'Feed-forward layer': 'Two linear layers with an activation between them, applied to each token.',
        'Causal mask': 'A mask that stops a token from looking at later tokens.',
      },
      lesson: [
        ['The parts', [
          'A block first applies attention, then a feed-forward network on every token. Around each part sit a residual connection and layer normalization. The residual path lets the signal and the gradient pass through many blocks without fading.',
          'For text generation a causal mask sets the scores for later positions to minus infinity before softmax, so the weights for the future are zero. The model then learns to predict the next token from earlier tokens only.',
        ], { lang: 'python', code: `
import numpy as np
n = 4
mask = np.triu(np.ones((n, n)), k=1) * -1e9
scores = np.zeros((n, n)) + mask
w = np.exp(scores) / np.exp(scores).sum(axis=1, keepdims=True)
print(np.round(w, 2))
` }],
        ['Counting parameters', [
          'With model width d, attention has four matrices of d x d: query, key, value and output, so 4 d squared weights. The feed-forward part usually expands to 4 d and back, which gives 8 d squared. For d = 512 one block has about 3.1 million weights, and twelve blocks hold about 38 million before the embedding table.',
        ]],
      ],
      example: 'A small model for a game chat uses 6 blocks of width 256. It has about 4.7 million block weights, and it trains in minutes on a laptop for a vocabulary of a few thousand words.',
      exercises: [
        ['Compute the parameters of one block for d = 128 and for d = 256.', 'The second is four times the first, and you can say why.'],
        ['Change the mask size to 6 in the sample and check that every row still sums to 1.', 'Row sums are 1 and the upper triangle is 0.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Transformers', 'Parameter counting'],
      quiz: [
        { q: 'Width d = 512. How many weights do the four attention matrices hold?', n: 1048576, tol: 0, calc: '4 * 512 * 512', why: 'Four matrices of d x d: 4 x 512 x 512 = 1,048,576.' },
        { q: 'What does a causal mask do?', a: ['It blocks attention to later tokens', 'It hides the labels of all tokens from the loss function', 'It removes the residual path around the attention part'], why: 'Future positions get a score of minus infinity, so their weights are zero.' },
        { q: 'Why do transformer blocks use residual connections?', a: ['Signal and gradient pass through deep stacks', 'They reduce the number of parameters', 'They make attention faster'], why: 'The added input gives gradients a direct path, which makes deep stacks trainable.' },
      ],
      completion: ['You counted the weights of a block and explained the mask', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'transfer-learning',
      title: 'Fine-tune a pretrained model',
      why: 'Training from scratch needs more data and compute than most people have; reusing a pretrained model is the normal way to work.',
      hours: 6,
      objectives: ['Explain what a pretrained model has already learned', 'Freeze layers and train only the head', 'Choose a learning rate for fine-tuning', 'Check the licence and the data of a pretrained model'],
      terms: {
        'Pretrained model': 'A model trained earlier on a large data set and shared for reuse.',
        'Fine-tuning': 'Continuing training on your own small data set.',
        'Frozen layer': 'A layer whose weights are not updated.',
        'Model licence': 'The terms that say how a model may be used.',
      },
      lesson: [
        ['Reuse before training', [
          'The first layers of an image model find edges and textures that are useful for almost every task. You keep them, replace the last layer by one for your classes and train only that layer at first. With a few hundred images this often reaches a good result in minutes.',
          'When the head works, you may unfreeze the last blocks and train with a learning rate ten to a hundred times smaller than the one used for the head, so that the useful features are not destroyed.',
        ], { lang: 'python', run: false, code: `
import torch.nn as nn
from torchvision import models
model = models.resnet18(weights="DEFAULT")
for p in model.parameters():
    p.requires_grad = False          # freeze everything
model.fc = nn.Linear(model.fc.in_features, 3)   # new head for 3 classes
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
print("trainable parameters:", trainable)
` }],
        ['Check what you reuse', [
          'Read the licence of the model and the data it was trained on. Some models forbid commercial use, and some data sets contain personal data. Write the name, version and licence of every pretrained model in your project documentation.',
        ]],
      ],
      example: 'A clinic app sorts photos of plant leaves into three diseases. A pretrained image model with a new head reaches 92% on 300 photos, while a model trained from scratch on the same photos stays near 60%.',
      exercises: [
        ['List three tasks for which a pretrained image model is a good start and one for which it may not be.', 'The poor fit comes from a very different kind of image, such as medical scans or satellite bands.'],
        ['Write the model name, version, licence and training data of a model you could use, from its official page.', 'Each item is taken from the model page and any missing item is marked as unknown.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Transfer learning', 'Model licences'],
      quiz: [
        { q: 'A 512-input head for 3 classes has weights and biases. How many trainable parameters does it have?', n: 1539, tol: 0, calc: '512 * 3 + 3', why: '512 x 3 = 1536 weights plus 3 biases = 1539.' },
        { q: 'Why use a smaller learning rate when unfreezing pretrained layers?', a: ['To avoid destroying useful learned features', 'To make the training run slower on purpose to save energy', 'Because frozen layers always need a different learning rate'], why: 'Large steps would overwrite the features that make the pretrained model useful.' },
        { q: 'What must you record about a pretrained model?', a: ['Name, version, licence and training data', 'Only its size', 'Only its accuracy'], why: 'These facts decide whether you may use it and how far you can trust it.' },
      ],
      completion: ['You described how to freeze layers and replace a head', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'training-diagnostics',
      title: 'Read the training curves and find the fault',
      why: 'Most failed trainings can be diagnosed from the shape of two curves and a few checks, before anyone changes a setting.',
      hours: 5,
      objectives: ['Recognise overfitting, underfitting and a too-large learning rate on a curve', 'Run the overfit-one-batch test', 'Keep a log of experiments with seeds', 'Change one thing at a time'],
      terms: {
        'Loss curve': 'A plot of the loss against training steps.',
        'Overfit one batch': 'A test where the model must reach near-zero loss on a single small batch.',
        'Seed': 'A number that fixes the random choices of a run.',
        'Ablation': 'An experiment that removes or changes one part to see its effect.',
      },
      lesson: [
        ['Four shapes', [
          'If both training and validation loss stay high, the model underfits: it is too small, trained too briefly or the learning rate is wrong. If training loss falls and validation loss rises, it overfits. If the loss jumps up and down or becomes not-a-number, the learning rate is too high or the data contains a fault.',
          'Before long runs, train on one batch of eight examples. A model that cannot reach almost zero loss there has a bug in the code, the labels or the loss, not a problem of data size.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
x = rng.normal(size=(8, 3)); y = x @ np.array([1.0, -2.0, 0.5])
w = np.zeros(3)
for step in range(200):
    grad = 2 * x.T @ (x @ w - y) / len(x)
    w -= 0.1 * grad
print("loss after 200 steps:", round(float(((x @ w - y) ** 2).mean()), 8))
` }],
        ['One change, one log line', [
          'Keep a table: date, seed, settings, result. Change one setting per run, or you cannot tell which change helped. Run the best setting with three seeds and report the spread, since one lucky run proves little.',
        ]],
      ],
      example: 'A model never goes below a loss of 2.3, which is ln of 10 for ten classes. The overfit-one-batch test fails too, and the cause is labels that were shuffled apart from the images.',
      exercises: [
        ['Run the sample with a learning rate of 2.0 and describe what happens to the loss.', 'The loss grows or becomes huge, and you can explain that the step is too large.'],
        ['Start an experiment log with five columns and fill in three runs of the sample with different learning rates.', 'Each run has seed, setting and result.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Training diagnostics', 'Experiment logs'],
      quiz: [
        { q: 'Ten classes and a model that guesses at random. What is the expected cross-entropy loss (natural log, rounded to 2 decimals)?', n: 2.3, tol: 0.01, calc: 'log(10)', why: 'Guessing uniformly gives a loss of ln(10), about 2.30.' },
        { q: 'Training loss falls and validation loss rises. What is the likely problem?', a: ['Overfitting', 'Underfitting because the model is too small to learn', 'A learning rate of zero that stops all learning'], why: 'The model memorises the training data while it generalises worse.' },
        { q: 'A model cannot overfit one small batch. What does this point to?', a: ['A bug in code, labels or loss', 'Too much training data for the size of the model', 'A model that is too large for the memory of the device'], why: 'Any working model can memorise eight examples, so failure means a fault in the pipeline.' },
      ],
      completion: ['You can diagnose a curve and run the one-batch test', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'tiny-language-model',
      title: 'A tiny character-level language model',
      hours: 18,
      problem: 'Train a small transformer that predicts the next character of a text, generate text from it and explain what it has and has not learned.',
      useCase: 'Researchers and engineers use such a toy to understand the training of language models before they use larger ones.',
      skills: ['Transformers', 'Training diagnostics', 'Experiment logs'],
      tools: ['python', 'google-colab'],
      materials: 'A public-domain text of a few hundred kilobytes and a free notebook environment with PyTorch.',
      steps: [
        ['Prepare the text', 'Build a vocabulary of characters and split the text into training and validation parts.'],
        ['Build the block', 'Write attention with a causal mask, a feed-forward part, residual paths and layer normalization.'],
        ['Overfit one batch', 'Check that the loss reaches almost zero on one batch before the real training.'],
        ['Train and log', 'Train with three seeds and record training and validation loss.'],
        ['Generate text', 'Sample text with different temperatures and describe the differences.'],
        ['Write the findings', 'Explain what the model learned, such as spelling, and what it did not, such as meaning.'],
      ],
      deliverables: ['The notebook', 'The loss table with three seeds', 'Generated samples and the findings'],
      expected: 'The validation loss decreases from the start value, samples look like the style of the text, and the findings are honest about the limits.',
      rubric: [['The model is correct and masked', 25, 'The causal mask is verified with a test.'], ['Training is diagnosed and logged', 30, 'One-batch test and three seeds are shown.'], ['Samples are analysed', 20, 'Different temperatures are compared.'], ['Findings are honest', 25, 'Limits and overfitting are discussed.']],
      mistakes: ['Forgetting the causal mask so the model sees the answer', 'Reporting training loss as the result', 'Believing that fluent text means understanding'],
      extensions: ['Change width and depth and plot validation loss against parameter count'],
      documentation: 'A readme with the settings, seeds, loss table and samples.',
      portfolio: 'Publish the notebook and the findings; it shows that you understand the model and not only the library.',
      interview: 'Explain the causal mask, how you tested it, and why validation loss and not training loss is the result.',
    },
  ],
};
