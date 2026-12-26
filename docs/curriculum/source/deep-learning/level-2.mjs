export default {
  goal: 'Derive backpropagation for a two-layer network, train it in NumPy and in PyTorch, and choose optimizer, initialization, normalization and regularization with measurements.',
  modules: [
    {
      key: 'backprop',
      title: 'Send the error back through a hidden layer',
      why: 'Every framework hides this calculation, and you cannot debug a training run without knowing what the hidden calculation does.',
      hours: 10,
      after: ['one-neuron'],
      objectives: ['Apply the chain rule to a network with one hidden layer', 'Calculate the gradient of every weight by hand for one example', 'Check a gradient formula against a measured slope', 'Write forward and backward passes for a whole batch in NumPy'],
      topics: ['Chain rule', 'ReLU gate', 'Gradient shapes', 'Gradient check', 'Softmax with cross-entropy', 'Batches as matrices'],
      terms: {
        'Chain rule': 'The rule that multiplies the slopes of every link in a chain of calculations.',
        'Backpropagation': 'The method that moves the slope of the loss backward through the layers, from the output to the first weights.',
        'Hidden layer': 'A layer between the inputs and the outputs, whose values nobody asks for directly.',
        'ReLU': 'A function that keeps positive numbers and turns negative numbers into 0.',
        'Gradient': 'The list of slopes of the loss, one for every weight.',
        'Finite difference': 'A measured slope: change one weight by a tiny amount and divide the change of the loss by it.',
      },
      lesson: [
        ['A chain of small steps', [
          'In a network with a hidden layer, the first weights are separated from the loss by two more steps. The loss depends on the output, the output on the hidden values, and these on the weights. Each link has a simple slope, and the chain rule says: multiply the slopes along the chain.',
          'Take a tiny network with input x = (1, 2) and label 1. Two hidden units have the weights W1 = [[0.5, -1.0], [0.3, 0.8]], followed by ReLU. The output is w2 = (1, -0.5) times the hidden values, and the loss is (output - label) squared. Forward, the first unit receives 0.5 - 2.0 = -1.5, and ReLU makes it 0. The second receives 0.3 + 1.6 = 1.9. The output is -0.5 x 1.9 = -0.95, and the loss is (-1.95) squared = 3.8025.',
        ]],
        ['Walk backward, one link at a time', [
          'Start at the loss. Its slope with respect to the output is 2 x (output - label) = -3.9. The slope for each w2 entry is -3.9 times its hidden value: 0 for the first, -7.41 for the second. The slope for each hidden value is -3.9 times its weight in w2.',
          'Now the ReLU. A positive input passes the slope through. A negative input blocks it, so the slope becomes 0. The first unit was off, so its weights cannot change the loss for this example. For the second unit the slope is 1.95. A weight in W1 has the slope of its hidden unit times its input. That gives 1.95 and 3.9 for the second row, and zeros for the first.',
        ], { lang: 'python', code: `
import numpy as np
x = np.array([1.0, 2.0])
W1 = np.array([[0.5, -1.0], [0.3, 0.8]])
w2 = np.array([1.0, -0.5])
y = 1.0

def run(W1):
    h_in = W1 @ x
    h = np.maximum(h_in, 0)
    out = w2 @ h
    return h_in, h, out, (out - y) ** 2

h_in, h, out, loss = run(W1)
print("hidden:", h, "output:", round(out, 2), "loss:", round(loss, 4))
d_out = 2 * (out - y)
d_w2 = d_out * h
d_hin = d_out * w2 * (h_in > 0)
d_W1 = np.outer(d_hin, x)
print("d_w2:", (d_w2 + 0).round(2))
print("d_W1:", (d_W1 + 0).round(2).tolist())
eps = 1e-6
for i, j in ((1, 1), (0, 1)):
    W = W1.copy()
    W[i, j] += eps
    measured = (run(W)[3] - loss) / eps
    print("W1", (i, j), "formula", round(d_W1[i, j] + 0, 3), "measured", round(measured + 0, 3))
` }],
        ['Trust a formula only after a measurement', [
          'The last lines change one weight by 0.000001 and divide the change of the loss by it. This is a finite difference. For W1[1, 1] the formula says 3.9 and the measurement says 3.9. For W1[0, 1] both say 0. Professionals run such a gradient check on every layer that they write by hand.',
          'The check needs one extra forward pass per weight, so use it on a tiny network, in double precision. Float32 has only about seven digits, and the tiny change may vanish.',
        ]],
        ['The same rules for a whole batch', [
          'A batch of n examples is a matrix X with n rows. For softmax with cross-entropy, the slope with respect to the scores is the probabilities minus the one-hot labels, divided by n. The slope of W2 is the hidden matrix transposed times that difference. The slope of the hidden matrix is the difference times W2 transposed, times the ReLU gate. The slope of W1 is X transposed times the hidden slope.',
          'The program uses 1,200 digit pictures, 32 hidden units and learning rate 0.5. After 300 steps the loss falls from 2.32 to 0.046, and the accuracy on 597 new pictures rises from 0.139 to 0.93.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.datasets import load_digits
rng = np.random.default_rng(0)
d = load_digits()
X = d.data / 16
y = d.target
Xtr, ytr, Xte, yte = X[:1200], y[:1200], X[1200:], y[1200:]
Y = np.eye(10)[ytr]
W1 = rng.normal(0, np.sqrt(2 / 64), (64, 32)); b1 = np.zeros(32)
W2 = rng.normal(0, np.sqrt(2 / 32), (32, 10)); b2 = np.zeros(10)

def forward(X):
    h = np.maximum(X @ W1 + b1, 0)
    z = h @ W2 + b2
    z = z - z.max(axis=1, keepdims=True)
    p = np.exp(z)
    return h, p / p.sum(axis=1, keepdims=True)

for step in range(301):
    h, p = forward(Xtr)
    if step in (0, 100, 300):
        acc = (forward(Xte)[1].argmax(1) == yte).mean()
        print(step, "loss", round(-np.log(p[range(1200), ytr]).mean(), 3), "test acc", round(acc, 3))
    dz = (p - Y) / len(Xtr)
    dW2, db2 = h.T @ dz, dz.sum(0)
    dh = dz @ W2.T * (h > 0)
    dW1, db1 = Xtr.T @ dh, dh.sum(0)
    for P, G in ((W1, dW1), (b1, db1), (W2, dW2), (b2, db2)):
        P -= 0.5 * G
` }],
        ['What usually goes wrong', [
          'A gradient always has the shape of its weight. If dW1 does not match W1, a transpose is missing, and NumPy may still run. Forgetting the division by n makes the learning rate n times larger. A unit that is off for every example never changes. People call it a dead unit, so count the zeros in the hidden matrix now and then.',
        ]],
      ],
      example: 'A colleague writes a new activation function by hand and the loss does not fall. A gradient check on four weights shows a sign error in one line, found in ten minutes.',
      resources: {
        'mml-book': 'Look for the part on the chain rule and on gradients of vector functions, and redo the product of two Jacobians by hand.',
        'nn-zero-to-hero': 'Watch the lecture that builds backpropagation by hand and pause before each line to predict it.',
      },
      exercises: [
        ['Change the label in the first program from 1 to 0 and calculate all gradients on paper. Then run the program and compare.', 'The loss is 0.9025, d_out is -1.9, and the program shows the same numbers that you calculated.', 'The second hidden value stays 1.9. Only the label changes.'],
        ['Add a bias b2 to the output of the first program and write its gradient. Check it with a finite difference.', 'The formula and the measured slope agree to three decimals, and both equal d_out.'],
        ['In the digit program, replace the ReLU by the identity (no max in forward, no gate in the backward pass) and train 300 steps. Then build one single layer with the matrix W1 @ W2 and the bias b1 @ W2 + b2.', 'The scores of the single layer equal the scores of the two layers to 1e-9, and you can say why a network without ReLU is only one linear layer.', 'Compare the two score matrices with np.abs(a - b).max().'],
        ['Count how many of the 32 hidden units are 0 for all 1,200 training pictures after training.', 'You print one number, and you can explain what a larger number would mean.'],
      ],
      tools: ['python', 'jupyterlab'],
      otherTools: ['NumPy'],
      skills: ['Backpropagation by hand', 'Gradient checking', 'Matrix calculus basics'],
      quiz: [
        { q: 'A network outputs -0.95 for a label of 1, and the loss is (output - label) squared. What is the slope of the loss with respect to the output?', n: -3.9, tol: 0.001, calc: '2*(-0.95 - 1)', why: 'The slope of a square is 2 times the difference: 2 x (-0.95 - 1) = -3.9.' },
        { q: 'The slope of the loss with respect to the output is -3.9, and the hidden value that feeds the output with weight 1 is 1.9. What is the slope for that weight?', n: -7.41, tol: 0.001, calc: '-3.9 * 1.9', why: 'A weight changes the output by its input times the change of the weight, so the slope is -3.9 x 1.9 = -7.41.' },
        { q: 'A hidden unit receives a negative sum for one example. What slope reaches its incoming weights for that example?', a: ['Zero, because ReLU blocks the slope', 'The same as for an active unit, because the weights are the same', 'A negative slope, because the sum was negative'], why: 'ReLU is flat for negative inputs, so a small change of the weights does not change the output at all.' },
        { q: 'Your gradient for W1 has the shape (32, 64), but W1 has the shape (64, 32). What is the most likely cause?', a: ['A transpose is missing in the matrix product', 'The batch is too small', 'The learning rate is too high'], why: 'A gradient must match the shape of its weight. A swapped shape points to a missing or an extra transpose.' },
        { q: 'You write the loss as a mean over the batch but forget the division by n in the slope of the scores. What happens?', a: ['The steps are n times too large, as if the learning rate were higher', 'The loss is wrong, but the training is not affected', 'The gradient check passes, because it ignores the batch'], why: 'The loss and its slope must belong together. A slope n times too large works like a learning rate n times larger, and a check against the loss would show the difference.' },
      ],
      projects: [],
      completion: ['You can calculate every gradient of the small example by hand', 'You ran a gradient check on a layer that you wrote yourself', 'You scored at least 70% in the assessment'],
      bridge: 'Writing every gradient by hand does not scale to a hundred layers, so the next module lets PyTorch record the calculation and do the backward walk for you.',
      replaces: ['deep-learning-m2'],
    },
    {
      key: 'tensors-autograd',
      title: 'Let PyTorch calculate the slopes',
      why: 'Automatic differentiation is the part of PyTorch that every model depends on, and its rules decide when your gradients are wrong.',
      hours: 8,
      after: ['backprop'],
      objectives: ['Create tensors and move between tensors and NumPy arrays', 'Call backward and read the gradients that it fills in', 'Explain why gradients add up and must be set to zero', 'Switch gradient recording off for evaluation'],
      topics: ['Tensors and dtypes', 'requires_grad', 'backward', 'Gradient accumulation', 'no_grad and detach', 'Common autograd errors'],
      terms: {
        'Tensor': 'The PyTorch array. It can also record the calculations that made it.',
        'Autograd': 'The part of PyTorch that records calculations and walks backward through them.',
        'Computation graph': 'The record of which operation produced which tensor.',
        'requires_grad': 'A switch on a tensor that tells PyTorch to keep track of the slope for it.',
        'Leaf tensor': 'A tensor that you created yourself, such as a weight, and not the result of an operation.',
        'In-place operation': 'A change that writes into an existing tensor instead of making a new one.',
      },
      lesson: [
        ['A tensor is an array with a memory', [
          'A PyTorch tensor looks like a NumPy array. It has a shape, a number type and a device, and it supports the same sums, means and matrix products. The sample builds a 2 x 3 tensor with the numbers 0 to 5. torch.arange makes whole numbers by default, so ask for float32 explicitly, as the sample does.',
          'The two worlds can share memory. The method numpy() gives an array that looks at the same numbers, so a change in one shows in the other. The sample sets one entry through the NumPy view and the tensor shows 99. The method clone() makes a real copy. Also remember the defaults: whole numbers become int64, and numbers with a decimal point become float32.',
        ], { lang: 'python', code: `
import torch
a = torch.arange(6, dtype=torch.float32).reshape(2, 3)
b = torch.ones(3, 2)
print((a @ b).shape, a.dtype, a.device)
print(a.sum(dim=0), a.mean(dim=1))
n = a.numpy()
n[0, 0] = 99
print(a[0, 0].item(), "shares memory with numpy")
c = a.clone()
c[0, 0] = 0
print(a[0, 0].item(), c[0, 0].item())
print(torch.tensor([1, 2]).dtype, torch.tensor([1.0, 2]).dtype)
` }],
        ['Mark the weights and call backward', [
          'Give a tensor requires_grad=True and PyTorch records every operation that uses it. The result remembers its parent operation, and together these links form a computation graph. Calling backward() on the loss walks this graph from the end to the start, just as you did by hand, and writes the slope of each marked tensor into its .grad.',
          'The sample repeats the network of the last module. The loss is 3.8025 and the gradients are the ones that you calculated: 0 and -7.41 for w2, and a first row of zeros and a second row of 1.95 and 3.9 for W1. You did not write a single derivative. The name of the last operation, PowBackward0, shows the graph underneath.',
        ], { lang: 'python', code: `
import torch
x = torch.tensor([1.0, 2.0])
W1 = torch.tensor([[0.5, -1.0], [0.3, 0.8]], requires_grad=True)
w2 = torch.tensor([1.0, -0.5], requires_grad=True)
out = w2 @ torch.relu(W1 @ x)
loss = (out - 1.0) ** 2
loss.backward()
print("loss:", round(loss.item(), 4))
print("w2.grad:", (w2.grad + 0.0).numpy().round(2))
print("W1.grad:", W1.grad.numpy().round(2))
print("last operation:", loss.grad_fn.name())
` }],
        ['Gradients add up', [
          'Each call of backward() adds to .grad. It does not replace it. The sample takes the loss (2w - 4) squared at w = 3. Its slope is 2 x (2w - 4) x 2 = 8. The first call stores 8, the second makes it 16, the third 24. This is a feature: it lets you add up the gradients of several small batches before one update. But in the usual loop it is a trap, and that is why every step calls zero_grad() first.',
          'The last line of the sample shows the three ways of switching recording on and off. Inside torch.no_grad() a new result has no graph, which saves memory and time. Outside, the result keeps its parents. detach() cuts one tensor out of the graph, and it is how you hand a value to a logger or a plot without dragging the whole graph along.',
        ], { lang: 'python', code: `
import torch
w = torch.tensor(3.0, requires_grad=True)
for k in range(3):
    loss = (w * 2 - 4) ** 2
    loss.backward()
    print("after backward", k + 1, "grad =", w.grad.item())
w.grad.zero_()
with torch.no_grad():
    probe = w * 10
print(probe.requires_grad, (w * 10).requires_grad, (w * 10).detach().requires_grad)
` }],
        ['Errors that you will meet', [
          'PyTorch raises an error if you call backward() on a result that has no graph, for instance after a no_grad block or after detach(). It also raises an error if you change a tensor in place that the backward pass still needs, such as the output of a ReLU. The message names the operation. Replace the in-place version by one that makes a new tensor.',
          'Some operations have no slope. argmax and rounding give whole numbers that do not change when the weights change a little. Never put them inside the loss. Use scores or probabilities there, and use argmax only to report accuracy. Call .item() or .detach() before you store a loss in a list. Otherwise the list keeps every graph, and the memory fills up.',
        ]],
      ],
      example: 'A student logs "history.append(loss)" for 2,000 steps. The memory grows until the program is killed, because each stored loss holds its whole graph.',
      resources: {
        'pytorch-basics': 'Do the parts on tensors and on automatic differentiation, and change each sample once to see what breaks.',
        'd2l': 'Look for the part on automatic differentiation and compare its example with the gradients of this lesson.',
      },
      exercises: [
        ['Create a tensor of 10 random numbers, double it, and print the NumPy view before and after you change the tensor with an in-place operation such as add_.', 'You see that the view changes too, and you can say when this is useful and when it is dangerous.'],
        ['Use autograd to find the slope of (w - 5) squared at w = 1 and at w = 5, and compare with the slope that you know.', 'The slopes are -8 and 0, and you can say why the second one means that the minimum is reached.'],
        ['Repeat the second program, but call loss.backward() twice without any change. Predict the gradients first.', 'All gradients are exactly twice the first values, and you can explain the reason in one sentence.', 'Build the loss again before the second call, because PyTorch frees the graph after a backward pass.'],
        ['Store ten losses in a list with and without .item(), and print the type of the first entry in both cases.', 'One entry is a tensor with grad_fn, and the other is a plain number.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      skills: ['PyTorch tensors', 'Automatic differentiation', 'Debugging gradients'],
      quiz: [
        { q: 'What does this program print?', lang: 'python', code: `
import torch
w = torch.tensor(2.0, requires_grad=True)
for _ in range(2):
    (w * 3).backward()
print(w.grad.item())
`, prints: true, a: ['6.0', '3.0', '2.0'], why: 'The slope of 3w is 3. The second call adds another 3 to the stored value, and the sum is 6.0.' },
        { q: 'You evaluate a trained network on 10,000 test images and forget torch.no_grad(). What is the main effect?', a: ['It uses more memory and time, because a graph is built for every batch', 'The weights change slightly with each test image', 'The accuracy comes out lower, because gradients disturb the answers'], why: 'Without the block PyTorch records the graph although nobody will call backward. The results themselves stay the same.' },
        { q: 'The loss is (3w - 6) squared. What does w.grad hold after backward() at w = 1?', n: -18, tol: 0.001, calc: '2*(3*1 - 6)*3', why: 'The slope is 2 x (3w - 6) x 3 = 2 x (-3) x 3 = -18.' },
        { q: 'Why does a training loop call optimizer.zero_grad() before each backward pass?', a: ['backward adds to the old gradients, so old values would mix in', 'zero_grad resets the weights to their starting values', 'backward fails if the gradients are not zero'], why: 'Accumulation is the default. Without zeroing, each step would use the sum of the slopes of all earlier steps.' },
        { q: 'Which expression is a poor choice inside a loss that you want to minimize?', a: ['The accuracy, built from argmax and comparison', 'The mean of squared differences', 'The negative log of a probability'], why: 'argmax and comparison give steps with zero slope almost everywhere. The other two change smoothly with the weights.' },
      ],
      projects: [],
      completion: ['You can predict what .grad holds after two backward calls', 'You know three ways to keep a tensor out of the graph', 'You scored at least 70% in the assessment'],
      bridge: 'You can get gradients without writing them, and next you put them into a complete loop with data batches, evaluation and saved weights.',
      replaces: ['deep-learning-m3'],
    },
    {
      key: 'training-loop',
      title: 'Write the training loop in PyTorch',
      why: 'The loop is the frame for all your later work, and its small details decide whether your results can be trusted.',
      hours: 10,
      after: ['tensors-autograd'],
      objectives: ['Define a network as an nn.Module', 'Feed batches with a DataLoader', 'Write the five steps of a training iteration in the right order', 'Evaluate and save a model correctly'],
      topics: ['nn.Module', 'Dataset and DataLoader', 'The five steps', 'train and eval mode', 'Saving a state_dict', 'Counting parameters'],
      terms: {
        'nn.Module': 'The PyTorch class for a network. It keeps its layers and finds all its weights.',
        'DataLoader': 'An object that hands out shuffled batches from a dataset.',
        'Optimizer': 'An object that updates the weights from their gradients.',
        'Train mode': 'The state of a network in which dropout and batch statistics are active.',
        'state_dict': 'The dictionary of all weights of a network, by name. You save this, not the whole object.',
        'Parameter': 'A weight or a bias that the optimizer is allowed to change.',
      },
      lesson: [
        ['Data in batches, network in a class', [
          'A TensorDataset pairs the inputs with the labels. A DataLoader cuts it into batches and shuffles the order in every epoch. With 1,200 training pictures and batch size 64, an epoch has 19 batches, and the last one holds 48 pictures. The test data needs no shuffling, so it can have a larger batch.',
          'A network is a class that inherits from nn.Module. In __init__ you create the layers, and in forward you say how an input flows through them. PyTorch then finds every weight by itself, so net.parameters() lists them all for the optimizer. The network below has the same 2,410 numbers that you counted in the first lesson.',
        ]],
        ['The five steps, always in this order', [
          'Each iteration does the same five things. Calculate the scores with the network. Calculate the loss. Set the old gradients to zero. Call backward() on the loss. Let the optimizer take its step. The order of zero_grad, backward and step can vary a little, but zero_grad must come before backward and step must come after it.',
          'The sample trains for 20 epochs with learning rate 0.1 and prints the loss of the last batch and the accuracy on the test pictures. The loss of the last batch is noisy, because it comes from only 48 pictures. The test accuracy is the number to follow: 0.223 after one epoch, 0.806 after five, 0.891 after twenty. The slow start is typical for plain gradient steps with a small learning rate. The next module improves it.',
        ], { lang: 'python', code: `
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset
from sklearn.datasets import load_digits
torch.manual_seed(0)
d = load_digits()
X = torch.tensor(d.data / 16, dtype=torch.float32)
y = torch.tensor(d.target)
train = DataLoader(TensorDataset(X[:1200], y[:1200]), batch_size=64, shuffle=True)
test = DataLoader(TensorDataset(X[1200:], y[1200:]), batch_size=256)

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.body = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    def forward(self, x):
        return self.body(x)

def evaluate(net, loader):
    net.eval()
    right = 0
    with torch.no_grad():
        for xb, yb in loader:
            right += (net(xb).argmax(1) == yb).sum().item()
    return right / len(loader.dataset)

net = Net()
opt = torch.optim.SGD(net.parameters(), lr=0.1)
for epoch in range(1, 21):
    net.train()
    for xb, yb in train:
        loss = nn.functional.cross_entropy(net(xb), yb)
        opt.zero_grad()
        loss.backward()
        opt.step()
    if epoch in (1, 5, 20):
        acc = evaluate(net, test)
        print(f"epoch {epoch:2}: last batch loss {loss.item():.3f}, test acc {acc:.3f}")
torch.save(net.state_dict(), "digits.pt")
again = Net()
again.load_state_dict(torch.load("digits.pt"))
count = sum(p.numel() for p in again.parameters())
print("reloaded:", round(evaluate(again, test), 3), " parameters:", count)
` }],
        ['Two modes and one switch', [
          'net.train() and net.eval() change how some layers behave. Dropout drops units only in train mode, and batch normalization uses the statistics of the batch only in train mode. Your evaluate function calls eval(), and the training loop calls train() at the top of every epoch, so the state is right even after an evaluation. Forgetting this is one of the most common reasons for a test score that fluctuates.',
          'torch.no_grad() is a separate switch. It tells autograd not to record. Use both when you test: eval() for the layers and no_grad() for the memory.',
        ]],
        ['Save the weights, not the program', [
          'torch.save(net.state_dict(), file) writes the dictionary of weights. To use it later, create a network of the same class and call load_state_dict. The last line of the sample does this and gets 0.891 again, which proves that nothing was lost. Saving the whole object is possible but ties the file to your folder layout, so it breaks when you move the code.',
          'A real run saves more. Keep the optimizer state, the epoch and the seed in a checkpoint, so that a crash after ten hours costs you minutes. Keep the best checkpoint by validation score, apart from the last one.',
        ]],
        ['What goes wrong in a loop', [
          'A loss that does not move often means that the optimizer got the wrong parameters, or that zero_grad and backward are in the wrong order. A test accuracy far above expectation means that test data entered the training loader. A nan loss means a learning rate that is too high, or a logarithm of 0. Print the shapes and the first batch before a long run.',
        ]],
      ],
      example: 'A team loses a 14-hour run after a power cut, because the script saved weights only at the end. After the repair it writes a checkpoint every epoch and resumes from the last one.',
      resources: {
        'pytorch-basics': 'Work through the parts on data, building the model, optimization and saving. Retype the loop yourself.',
        'nn-zero-to-hero': 'Compare the loop of the lecture on a simple language model with the one in this lesson.',
      },
      exercises: [
        ['Run the program and then change batch_size to 16 and to 1,200. Note the test accuracy after 20 epochs and the time.', 'The small batch learns faster per epoch, the full batch is smoother but slower to improve, and you can explain why.'],
        ['Add a second hidden layer of 32 units and print the number of parameters.', 'The count is 3,466, and you can show the sum: 2,080 + 1,056 + 330.', 'The new layer has 32 x 32 + 32 weights and biases.'],
        ['Remove net.train() from the loop and add dropout (p=0.5) after the ReLU. Explain what happens to the training.', 'Without train() after an evaluate call, the dropout stays off, and you can show it by printing net.training.'],
        ['Write a function that saves a checkpoint with epoch, state_dict of the network and of the optimizer, and a function that resumes from it.', 'After resuming, the next epoch starts at the right number and the loss continues from where it stopped, without a jump.'],
      ],
      tools: ['python', 'jupyterlab', 'google-colab'],
      skills: ['PyTorch training loops', 'Checkpointing', 'Evaluating models'],
      quiz: [
        { q: 'What is the correct order inside one iteration?', a: ['Forward, loss, zero_grad, backward, step', 'Forward, step, loss, backward, zero_grad', 'zero_grad, step, forward, loss, backward'], why: 'Slopes must be computed (backward) from the current loss before the step uses them. zero_grad must come before backward, or old slopes are added in.' },
        { q: 'You train on 50,000 images with batches of 100 and evaluate after every epoch. How many optimizer steps happen in 12 epochs?', n: 6000, calc: '50000/100*12', unit: 'steps', why: '50,000 / 100 = 500 batches per epoch, and 500 x 12 = 6,000 steps.' },
        { q: 'A network has layers 20 to 50 to 3, each with a bias. How many parameters does it have?', n: 1203, calc: '20*50 + 50 + 50*3 + 3', why: '20 x 50 + 50 = 1,050 for the first layer and 50 x 3 + 3 = 153 for the second layer. The sum is 1,203.' },
        { q: 'Your test accuracy changes by two points each time you evaluate the same weights. What do you check first?', a: ['Whether eval() was called before the test', 'Whether the batch size of the test loader is a power of two', 'Whether the learning rate is too small'], why: 'Dropout and batch normalization behave randomly or differently in train mode. The same weights in eval mode give the same answers.' },
        { q: 'Why is saving state_dict better than saving the whole network object?', a: ['The file does not depend on where your code lives', 'The file is always much smaller than a whole object', 'Only a state_dict can be loaded on a computer without Python'], why: 'The dictionary holds only numbers by name. A whole object also stores a path to your class, so a moved file can fail to load.' },
      ],
      projects: ['numpy-network-library'],
      completion: ['You wrote the loop from memory without looking at an example', 'You saved a checkpoint and resumed training from it', 'You scored at least 70% in the assessment'],
      bridge: 'The loop works but learns slowly with plain steps, so you now look at better ways to turn gradients into weight changes.',
      replaces: ['deep-learning-m3'],
    },
    {
      key: 'optimizers',
      title: 'Choose an optimizer and a learning-rate schedule',
      why: 'The same network can fail or succeed depending on this choice, and it is the first setting you tune on every project.',
      hours: 9,
      after: ['training-loop'],
      objectives: ['Explain what momentum does in a narrow valley', 'Compare SGD, momentum and Adam on the same problem', 'Build a warmup and cosine schedule', 'Choose a first learning rate for a new problem'],
      topics: ['Narrow valleys', 'Momentum', 'Adam', 'Warmup and decay', 'Gradient clipping', 'Learning-rate search'],
      terms: {
        'Momentum': 'A running sum of earlier slopes that smooths the steps and carries on in a steady direction.',
        'Adam': 'An optimizer that scales the step of every weight by the size of its recent slopes.',
        'Schedule': 'A rule that changes the learning rate during training.',
        'Warmup': 'A short start with a small learning rate that grows to its planned value.',
        'Gradient clipping': 'Shrinking the gradient if its length is above a limit.',
        'Ill-conditioned': 'Steep in one direction and flat in another, like a long narrow valley.',
      },
      lesson: [
        ['Why plain steps zigzag', [
          'Picture a loss with two weights: 0.5 w0 squared + 12.5 w1 squared. It is a valley, 25 times steeper in w1 than in w0. A step size that is safe for w0 is tiny, and a step size that suits the steep direction jumps across the valley. For plain gradient descent the steep direction sets the limit: the learning rate must stay below 2 divided by 25 = 0.08.',
          'The sample starts at (5, 1). With learning rate 0.07 the loss after 40 steps is 0.0376, because w0 crawls. With 0.081, just above the limit, it grows to 90.1. Momentum keeps a running sum v = 0.7 v + gradient and moves by lr x v. Steps along the valley add up, and the jumps across it partly cancel. With rate 0.03 the loss is 4.31e-06 after 40 steps.',
        ], { lang: 'python', code: `
import numpy as np
def grad(w): return np.array([w[0], 25 * w[1]])
def loss(w): return 0.5 * (w[0] ** 2 + 25 * w[1] ** 2)
def run(lr, beta, steps=40):
    w, v = np.array([5.0, 1.0]), np.zeros(2)
    for _ in range(steps):
        v = beta * v + grad(w)
        w = w - lr * v
    return loss(w)
print("plain, lr 0.07:", f"{run(0.07, 0.0):.4f}")
print("plain, lr 0.081:", f"{run(0.081, 0.0):.1f}")
print("momentum 0.7, lr 0.03:", f"{run(0.03, 0.7):.2e}")
` }],
        ['Adam gives every weight its own step', [
          'Adam keeps two running averages for each weight: one of the slope and one of the squared slope. It divides the first by the square root of the second. A weight with large slopes takes small steps, and one with small slopes takes larger ones, so one learning rate suits many weights. The common first choice is 0.001, the default in PyTorch.',
          'The sample trains the digit network for 100 full-batch steps. Plain SGD at 0.1 reaches a loss of 1.354 and 0.814 test accuracy. Momentum 0.9 reaches 0.080 and 0.901. Adam at 0.003 gives 0.218 and 0.899, and Adam at 0.1 gives 0.002 and 0.920. On this small, smooth problem even the large rate works. On deep networks such a rate often makes the loss explode, so do not take it as a rule.',
        ], { lang: 'python', code: `
import torch
from torch import nn
from sklearn.datasets import load_digits
d = load_digits()
X = torch.tensor(d.data / 16, dtype=torch.float32)
y = torch.tensor(d.target)

def train(make_opt, steps=100):
    torch.manual_seed(0)
    net = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    opt = make_opt(net.parameters())
    for _ in range(steps):
        loss = nn.functional.cross_entropy(net(X[:1200]), y[:1200])
        opt.zero_grad()
        loss.backward()
        opt.step()
    return loss.item(), (net(X[1200:]).argmax(1) == y[1200:]).float().mean().item()

for name, make in [("SGD 0.1", lambda p: torch.optim.SGD(p, lr=0.1)),
                   ("SGD 0.1 + momentum 0.9", lambda p: torch.optim.SGD(p, lr=0.1, momentum=0.9)),
                   ("Adam 0.003", lambda p: torch.optim.Adam(p, lr=0.003)),
                   ("Adam 0.1", lambda p: torch.optim.Adam(p, lr=0.1))]:
    loss, acc = train(make)
    print(f"{name:24} loss {loss:.3f}  test acc {acc:.3f}")
` }],
        ['Change the rate while you train', [
          'A large rate makes fast progress at the start, and a small rate settles into a good minimum at the end. A schedule gives you both. A common shape has two parts. Warmup raises the rate linearly from nearly zero to its peak over the first steps. Cosine decay then lowers it along half a cosine wave. Warmup helps because early gradients are noisy, and Adam has not yet collected good averages.',
          'The sample shows 1,000 steps with a peak of 0.0003 and 100 warmup steps. At step 49 the rate is half the peak, at step 99 it reaches the peak, at step 550 it is half again, and at step 999 it is almost zero. PyTorch has scheduler objects in torch.optim.lr_scheduler that apply such a rule after every step.',
        ], { lang: 'python', code: `
import math
def lr_at(step, total=1000, warm=100, peak=3e-4):
    if step < warm:
        return peak * (step + 1) / warm
    t = (step - warm) / (total - warm)
    return peak * 0.5 * (1 + math.cos(math.pi * t))
for s in (0, 49, 99, 100, 550, 999):
    print(s, f"{lr_at(s):.2e}")
` }],
        ['Find the first learning rate', [
          'Do not guess. Try rates in steps of ten, such as 0.0001, 0.001, 0.01 and 0.1, for a few hundred steps each. The best rate is usually the largest one for which the loss still falls smoothly. If the loss is flat, the rate is too small. If it jumps or becomes nan, it is too large.',
          'Gradient clipping is a safety net. If the length of the gradient is above a limit such as 1.0, you scale it down to the limit before the step. One bad batch then cannot throw the weights far away. In PyTorch it is torch.nn.utils.clip_grad_norm_, placed between backward and step. Log the length of the gradient, because a spike warns you before the loss does.',
        ]],
      ],
      example: 'A speech team sees its loss jump to nan at step 3,000 of every run. Adding 500 warmup steps and clipping the gradient at 1.0 lets all runs finish.',
      resources: {
        'd2l': 'Look for the chapter on optimization algorithms and read the parts on momentum, Adam and learning-rate scheduling.',
        'fastbook': 'Find the part on the learning rate finder, and repeat its idea on the digit network.',
      },
      exercises: [
        ['In the valley program, search learning rates from 0.01 to 0.09 for plain steps and print the loss after 40 steps for each.', 'The loss is smallest just below 0.08 and explodes above it, which matches 2 divided by 25.'],
        ['Add Adam with learning rates 0.0003, 0.003 and 0.03 to the digit program and make a small table of final loss and test accuracy.', 'You have a table with three rows, and you can name the rate that you would take first and say why.'],
        ['Write a loop that doubles the learning rate every 10 steps from 1e-5, records the loss, and stops when the loss is three times the smallest seen.', 'A list of rates and losses where the loss falls, then rises. A rate a little below the minimum is a good first choice.'],
        ['Use torch.optim.lr_scheduler.LambdaLR with the warmup and cosine function and print the rate of the optimizer at steps 0, 99 and 999.', 'Your three numbers match the table in the lesson.', 'The lambda must return a multiplier of the base rate, so divide by the peak.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Optimizer selection', 'Learning-rate schedules', 'Training stability'],
      quiz: [
        { q: 'A loss has curvature 40 in its steepest direction. Plain gradient descent stays stable only if the learning rate is below 2 divided by that number. What is the limit?', n: 0.05, tol: 0.0001, calc: '2/40', why: '2 / 40 = 0.05. Above it each step overshoots the valley by more than it started with, and the loss grows.' },
        { q: 'What does this program print?', lang: 'python', code: `
v, w = 0.0, 0.0
for g in (1.0, 1.0, 1.0):
    v = 0.5 * v + g
    w = w - 0.1 * v
print(round(w, 3))
`, prints: true, a: ['-0.425', '-0.3', '-0.15'], why: 'The running sum v is 1, 1.5 and 1.75. The steps are 0.1, 0.15 and 0.175, which add to 0.425, and w moves in the negative direction.' },
        { q: 'A run with Adam shows its loss falling nicely for 2,000 steps and then jumping to nan once. What do you try first?', a: ['Clip the gradient and lower the peak learning rate', 'Change from Adam to a larger batch size only', 'Train for more epochs, because the loss was still falling'], why: 'A single huge gradient can destroy the weights. Clipping limits it, and a smaller peak rate gives the network more room.' },
        { q: 'Why is warmup used at the start of training?', a: ['The first gradients are large and the optimizer averages are not yet reliable', 'The weights must be zero before the real learning begins', 'It makes the model learn from fewer examples'], why: 'Warmup is a stability measure. It does not change the data or the weights, but only gives the early steps a smaller size.' },
        { q: 'How do you choose a first learning rate for a new network?', a: ['Try rates in steps of ten for a few hundred steps and take the largest one with a smooth falling loss', 'Use the same rate as the last paper that you read', 'Start with 1.0 and lower it until the test accuracy is above 90%'], why: 'The right rate depends on your model, data and optimizer. A short search on the training loss is cheap and reliable.' },
      ],
      projects: [],
      completion: ['You can say in a sentence what momentum and Adam each add to plain steps', 'You ran a learning-rate search on your own network', 'You scored at least 70% in the assessment'],
      bridge: 'The right optimizer helps only if the signals inside the network stay in a sane range, which depends on how the weights start and on normalization.',
      replaces: ['deep-learning-m2'],
    },
    {
      key: 'init-norm',
      title: 'Keep the signals stable with initialization and normalization',
      why: 'Deep networks only train when the size of their signals stays in a usable range from the first to the last layer.',
      hours: 9,
      after: ['optimizers'],
      objectives: ['Predict whether signals grow or shrink through many layers', 'Choose an initialization for ReLU and tanh layers', 'Normalize with batch norm and layer norm', 'Say when batch norm is the wrong tool'],
      topics: ['Vanishing and exploding signals', 'Xavier and He initialization', 'Batch normalization', 'Layer normalization', 'Eval mode and running statistics', 'Residual connections'],
      terms: {
        'Initialization': 'The way the weights get their first random values.',
        'Vanishing signal': 'A signal that gets smaller from layer to layer until it is almost zero.',
        'Batch normalization': 'A layer that shifts and scales each feature to mean 0 and standard deviation 1, using the batch.',
        'Layer normalization': 'A layer that does the same across the features of one example, without a batch.',
        'Running statistics': 'Averages of the batch means and spreads that a batch norm layer stores for use in eval mode.',
        'Residual connection': 'A path that adds the input of a block to its output.',
      },
      lesson: [
        ['Signals grow or shrink with depth', [
          'A layer multiplies its input by a weight matrix. If the weights are too small, the spread of the numbers falls by a fixed factor in every layer. After twenty layers almost nothing is left, and the gradient on the way back is just as small. If the weights are too large, the numbers explode. A network can only learn when the spread stays about the same from layer to layer.',
          'The sample sends 1,000 random inputs through 20 layers of width 256. With weights of standard deviation 0.01 and tanh, the spread after 20 layers is 1e-16, which is nothing. With 0.2 it stays near 0.85. The rule 1 divided by the square root of 256 gives 0.157 with tanh, but only 0.00106 with ReLU, because ReLU sets half of the numbers to zero. A standard deviation of the square root of 2 divided by 256 repairs this and gives 1.2.',
        ], { lang: 'python', code: `
import torch
torch.manual_seed(0)
x = torch.randn(1000, 256)
def spread(scale, act):
    h = x
    for layer in range(20):
        h = act(h @ (torch.randn(256, 256) * scale))
    return h.std().item()
for name, scale, act in [("std 0.01, tanh", 0.01, torch.tanh),
                         ("std 0.2, tanh", 0.2, torch.tanh),
                         ("std 1/sqrt(256), tanh", 256 ** -0.5, torch.tanh),
                         ("std 1/sqrt(256), relu", 256 ** -0.5, torch.relu),
                         ("std sqrt(2/256), relu", (2 / 256) ** 0.5, torch.relu)]:
    print(f"{name:24} std after 20 layers: {spread(scale, act):.3g}")
` }],
        ['Rules that people use', [
          'Xavier (or Glorot) initialization sets the variance of the weights to 2 divided by the sum of the widths in and out. It suits tanh and sigmoid. He (or Kaiming) initialization uses 2 divided by the width in, and it suits ReLU, because ReLU removes half of the signal. The biases start at zero.',
          'PyTorch layers draw weights evenly between minus and plus 1 divided by the square root of the width in, which is acceptable for shallow networks. For deep ReLU networks call torch.nn.init.kaiming_normal_ on the weights. Never start all weights at the same value. Then all units in a layer get the same slope and stay equal forever.',
        ]],
        ['Normalize the signals directly', [
          'Instead of hoping that the weights keep signals stable, a normalization layer forces it. Batch normalization takes one feature across the batch, subtracts its mean and divides by its spread. The sample feeds four features of very different size and shows mean 0 and spread 1 in every column afterwards. Layer normalization does the same across the four features of one row, so the batch size does not matter.',
          'Both layers add a learned scale and shift per feature, so the network can undo the normalization where that helps. Batch norm also stores running averages of the batch statistics, and the sample prints them. In eval mode it uses those averages. So a model with batch norm must be in the right mode, and it works badly with a batch of one or two examples. Layer norm has no such trouble, and transformers use it.',
        ], { lang: 'python', code: `
import torch
from torch import nn
torch.manual_seed(0)
scale = torch.tensor([1.0, 10.0, 0.1, 5.0])
shift = torch.tensor([0.0, 50.0, -3.0, 2.0])
x = torch.randn(8, 4) * scale + shift
bn, ln = nn.BatchNorm1d(4), nn.LayerNorm(4)
b, l = bn(x), ln(x)
print("batch norm, mean per column:", b.mean(0).abs().detach().numpy().round(3))
print("batch norm, std per column: ", b.std(0, unbiased=False).detach().numpy().round(2))
print("layer norm, std per row:    ", l.std(1, unbiased=False).detach().numpy().round(2)[:4])
print("stored running mean:", bn.running_mean.numpy().round(2))
` }],
        ['The effect on a real training run', [
          'The sample trains a network with four hidden layers of 64 units for 60 full-batch steps. At learning rate 0.1 the loss ends at 2.295 without normalization, close to the start value of 2.303, and at 0.082 with batch norm. At 0.5 it is 1.674 against 0.008, and at 2.0 it is 2.315 against 0.003. The normalized network tolerates a learning rate twenty times larger. This is the real gain: a wider range of settings that work.',
          'Residual connections help in the same way. A block computes x + f(x) instead of f(x), so the slope has a direct path to earlier layers. You will meet them in every transformer.',
        ], { lang: 'python', code: `
import torch
from torch import nn
from sklearn.datasets import load_digits
d = load_digits()
X = torch.tensor(d.data / 16, dtype=torch.float32)
y = torch.tensor(d.target)

def run(norm, lr, steps=60):
    torch.manual_seed(0)
    layers, width = [], 64
    for _ in range(4):
        layers += [nn.Linear(width, 64)] + ([nn.BatchNorm1d(64)] if norm else []) + [nn.ReLU()]
    net = nn.Sequential(*layers, nn.Linear(64, 10))
    opt = torch.optim.SGD(net.parameters(), lr=lr)
    for _ in range(steps):
        loss = nn.functional.cross_entropy(net(X[:1200]), y[:1200])
        opt.zero_grad()
        loss.backward()
        opt.step()
    return loss.item()

for lr in (0.1, 0.5, 2.0):
    print(f"lr {lr}: without {run(False, lr):.3f}   with batch norm {run(True, lr):.3f}")
` }],
      ],
      example: 'A team trains a 40-layer network that stays at loss 2.30 for hours. Switching the initialization to He and adding layer norm makes the loss fall in the first 100 steps.',
      resources: {
        'cs231n-notes': 'Look for the part on weight initialization and batch normalization, and compare the variance argument with the experiment here.',
        'pytorch-basics': 'Find the page on building the model and print the default weights of a Linear layer to see their range.',
      },
      exercises: [
        ['In the first program, print the spread after every fifth layer for the He rule with ReLU, and for the rule 0.01 with ReLU.', 'He stays near 1, and 0.01 drops to a very small number within five layers.'],
        ['Add a residual connection to the 4-layer network of the last program (x + layer(x) for layers 2 to 4) and compare the loss at lr 0.5 without batch norm.', 'The loss with residual connections is lower than 1.674, and you can say why.', 'Write a small nn.Module with a forward that returns x + self.block(x).'],
        ['Feed the same single example to a network with batch norm in train mode and in eval mode, and print both outputs.', 'The two outputs differ, and you can explain that train mode uses the batch (here only one example) while eval uses stored averages.'],
        ['Apply torch.nn.init.kaiming_normal_ to the layers of a 10-layer ReLU network and print the standard deviation of the output for random input.', 'The output spread is near 1, within a factor of two.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Weight initialization', 'Normalization layers', 'Diagnosing vanishing signals'],
      quiz: [
        { q: 'A ReLU layer has 128 inputs. What standard deviation does He initialization give to its weights?', n: 0.125, tol: 0.001, calc: '(2/128)**0.5', why: 'The variance is 2 / 128 = 0.015625, and its square root is 0.125.' },
        { q: 'A network has 30 layers and the signal in the last layer is about 1e-12. Which cause is most likely?', a: ['The weights are too small, so the spread shrinks in each layer', 'The learning rate is too large', 'The test set is too small'], why: 'A fixed factor below 1 in each layer, multiplied thirty times, makes any signal vanish. The gradient suffers the same way.' },
        { q: 'You use batch norm and your predictions in production on single examples look strange, but they were fine in testing on batches. What is the most likely mistake?', a: ['The model is still in train mode and uses the statistics of a batch of one', 'The batch norm layer needs more than 64 features', 'The weights were saved in the wrong number type'], why: 'In train mode a batch of one has no useful mean and spread. Eval mode uses the stored running averages instead.' },
        { q: 'Which layer would you choose for a model that must work with a batch of one example, such as a chatbot?', a: ['Layer normalization', 'Batch normalization', 'No normalization, because one example cannot be normalized'], why: 'Layer norm uses only the features of the single example, so it does not depend on the batch.' },
        { q: 'Why is it wrong to start all weights of a layer at the same value?', a: ['All units get the same slope and stay identical', 'The network would then output only zeros', 'The loss cannot be calculated for equal weights'], why: 'Equal weights give equal outputs and equal gradients, so the units never become different. Random values break this symmetry.' },
      ],
      projects: [],
      completion: ['You can predict from a layer width and an activation whether the signal will shrink', 'You trained the same network with and without normalization and compared the loss', 'You scored at least 70% in the assessment'],
      bridge: 'Stable training gets the training loss down, but a low training loss is not the goal, so the next module deals with the gap between training and new data.',
      replaces: ['deep-learning-m3'],
    },
    {
      key: 'regularization',
      title: 'Close the gap between training data and new data',
      why: 'A network with enough weights can fit any training set, so the real work is to make it perform on data that it has not seen.',
      hours: 10,
      after: ['init-norm'],
      objectives: ['Recognize overfitting from a training and a validation curve', 'Apply weight decay, dropout and early stopping', 'Split data into training, validation and test parts correctly', 'Say which of the measures helps for which cause'],
      topics: ['Overfitting', 'Weight decay', 'Dropout', 'Early stopping', 'Validation and test sets', 'More data and augmentation'],
      terms: {
        'Overfitting': 'Learning the training examples, with their noise, so well that new examples are handled worse.',
        'Weight decay': 'A pull that shrinks every weight a little in each step.',
        'Dropout': 'Switching off a random share of the units in each training step.',
        'Early stopping': 'Ending training at the epoch with the best score on the validation data.',
        'Validation set': 'Examples that you use to choose settings, but never to adjust weights.',
        'Data augmentation': 'Creating new training examples by changing old ones in ways that keep their label.',
      },
      lesson: [
        ['See overfitting in numbers', [
          'Twenty noisy points of a sine curve are too few for a network with thousands of weights. The sample draws 20 training points from y = sin(3x) plus noise with spread 0.3, and 300 validation points from the same rule. The noise alone gives an error of about 0.09, the floor for any model. The plain network reaches a training error of 0.010 but a validation error of 0.205. It has fitted the noise.',
          'The best validation error of the plain run was 0.125, reached at step 100, long before the end. This is the idea of early stopping: keep the weights from the step with the best validation score. A training error that keeps falling while the validation error rises is the classic picture of overfitting.',
        ], { lang: 'python', code: `
import torch
from torch import nn
g = torch.Generator().manual_seed(1)
def sample(n):
    x = torch.rand(n, 1, generator=g) * 2 - 1
    return x, torch.sin(3 * x) + 0.3 * torch.randn(n, 1, generator=g)
xtr, ytr = sample(20)
xva, yva = sample(300)

def fit(wd=0.0, drop=0.0, steps=800):
    torch.manual_seed(0)
    net = nn.Sequential(nn.Linear(1, 64), nn.Tanh(), nn.Dropout(drop), nn.Linear(64, 64),
                        nn.Tanh(), nn.Dropout(drop), nn.Linear(64, 1))
    opt = torch.optim.AdamW(net.parameters(), lr=0.01, weight_decay=wd)
    best = (9, 0)
    for s in range(steps):
        net.train()
        loss = ((net(xtr) - ytr) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        net.eval()
        with torch.no_grad():
            v = ((net(xva) - yva) ** 2).mean().item()
        best = min(best, (v, s))
    return loss.item(), v, best

for name, kw in [("plain", {}), ("weight decay 0.5", {"wd": 0.5}),
                 ("weight decay 5", {"wd": 5.0}), ("dropout 0.2", {"drop": 0.2})]:
    tr, va, best = fit(**kw)
    print(f"{name:18} train {tr:.3f}  val {va:.3f}  best val {best[0]:.3f} at step {best[1]}")
` }],
        ['Weight decay and dropout', [
          'Weight decay pulls every weight toward zero in each step. A network with small weights bends less sharply, so it cannot follow every noisy point. In the sample, decay 0.5 raises the training error to 0.048 and lowers the validation error from 0.205 to 0.141. Decay 5 is too strong: the validation error is 0.184, because the network can no longer fit the curve. Find the value by trying. Use AdamW, which applies the decay apart from the gradient.',
          'Dropout switches off a random share of the units in each training step. No unit can rely on one partner, so the units learn features that work in many combinations. With p = 0.2 the sample ends at a validation error of 0.136. PyTorch scales the remaining units during training, so you change nothing at test time except calling eval(). Dropout also makes the training loss noisy, so compare runs by the validation score.',
        ]],
        ['Three data parts, three jobs', [
          'You change settings by looking at a score. If you look at the test score every time, your decisions slowly fit the test set, and its score becomes optimistic. So use three parts. Training data adjusts the weights. Validation data chooses settings such as decay, dropout rate and stopping epoch. Test data is used once, at the end.',
          'Split by the unit that matters in real life. If several pictures show one patient, put all of them in the same part. Otherwise the model sees the patient in training and again in testing, and the score hides a leak. With a time order, validate on later data than you train on. Write down how the split was made.',
        ]],
        ['Choose the measure that fits the cause', [
          'The remedies fit different causes. More data is the best remedy and often the most expensive. Data augmentation is a cheap form of it: you shift, crop or brighten a picture and keep its label. The label must stay true. Flipping a traffic sign with an arrow can reverse its meaning, and turning a 6 upside down makes a 9. A smaller network and weight decay limit what the model can fit. Dropout and early stopping limit how long and how hard it fits.',
          'If the training error is also high, the model is underfitting. Then regularization makes it worse. Make the network larger, train longer or raise the learning rate. Always check the training error first, then the gap, and only then reach for a remedy.',
        ]],
      ],
      example: 'A hospital team trains on 4,000 scans from 400 patients and splits by scan. The test score is 97%. After splitting by patient the score is 81%, and that figure is the one they report.',
      resources: {
        'd2l': 'Look for the chapter on generalization and the parts on weight decay and dropout, and run one of their experiments.',
        'fastbook': 'Find the part on overfitting and read what it says about validation sets and data leakage.',
        'cs231n-notes': 'Read the section on regularization and compare its words for dropout with the lesson.',
      },
      exercises: [
        ['Run the program with seeds 0 to 4 for the plain network and for weight decay 0.5. Print the mean and the spread of the final validation error.', 'The decay run has the lower mean, and the spread tells you whether the difference is larger than the noise between seeds.'],
        ['Add early stopping: restore the weights of the best validation step and report the validation error with them.', 'The restored model has the best validation error of the run, and you can explain why this number is slightly optimistic.', 'Copy net.state_dict() at the best step with clone() on every entry.'],
        ['Increase the training set from 20 to 40, 80 and 160 points for the plain network and plot or tabulate the validation error.', 'The error falls with more data, and it stays above the noise level of about 0.09.'],
        ['Take the digit data and split it so that the first 600 pictures train, the next 600 validate and the rest test. Choose the dropout rate on the validation part and report the test score once.', 'You report one test number and say how often you looked at it, which is once.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Regularization', 'Validation design', 'Diagnosing overfitting'],
      quiz: [
        { q: 'A network reaches a training accuracy of 99% and a validation accuracy of 71%. What do you try first?', a: ['More data, weight decay or dropout', 'A larger network and a longer run', 'A higher learning rate'], why: 'A large gap means overfitting. More capacity or more training would widen the gap. Regularization or more data narrows it.' },
        { q: 'A network reaches 60% on both training and validation data. What does this show?', a: ['It underfits, so you need a stronger model or a longer run', 'It overfits, so you need more dropout', 'The validation set is too small'], why: 'No gap, and a poor score. The model cannot even fit the training set, so removing capacity would not help.' },
        { q: 'The training set has 20 points, the noise has a spread of 0.3, and no model can do better than the noise on new data. What is the best possible mean squared error?', n: 0.09, tol: 0.001, calc: '0.3**2', why: 'The error of the noise is its variance, the spread squared: 0.3 x 0.3 = 0.09.' },
        { q: 'You try 30 settings and report the best test accuracy among them. What is wrong with this?', a: ['The test set was used to choose, so the number is optimistic', 'Nothing, because the test set is meant for comparing settings', 'Thirty settings are too few to compare'], why: 'Choosing the maximum over many looks fits the noise in the test set. Choose on validation data and use the test set once.' },
        { q: 'Which data augmentation is wrong for a network that reads the digits 0 to 9 from photos?', a: ['Rotating by 180 degrees', 'Changing the brightness slightly', 'Shifting by one pixel'], why: 'A turned 6 looks like a 9, so the label is no longer true. Brightness and small shifts keep the digit the same.' },
      ],
      projects: ['regularization-study'],
      completion: ['You can say from two curves whether a model overfits or underfits', 'You split data by the unit that matters and used the test part once', 'You scored at least 70% in the assessment'],
      bridge: 'You now have a trained and regularized network on small tables of numbers, and the next level feeds it real data in files, then images and sequences.',
      replaces: ['deep-learning-m3'],
    },
  ],
  projects: [
    {
      key: 'numpy-network-library', title: 'Write a small neural network library in NumPy', hours: 18,
      problem: 'You write layers with forward and backward methods, a loss, an optimizer and a training function, without using any framework for the gradients. Then you check every gradient and compare your results with PyTorch on the same network and the same starting weights.',
      useCase: 'Engineers who have written backpropagation once find loss spikes, wrong shapes and silent gradient errors much faster in real projects.',
      skills: ['Backpropagation', 'Gradient checking', 'Software design for layers'], tools: ['python', 'jupyterlab', 'git'], otherTools: ['NumPy'],
      materials: 'The 1,797 digit pictures from scikit-learn (1,200 for training, 597 for testing) and PyTorch only for the comparison. A computer with 4 GB of memory is enough, and a run takes seconds.',
      requires: ['backprop', 'tensors-autograd', 'training-loop'],
      steps: [
        ['Design the layer interface', 'Define a small class pattern: forward(x) stores what it needs and returns the output, backward(d_out) returns the gradient for the input and stores the gradients of its weights. Write Linear, ReLU and a combined softmax with cross-entropy.'],
        ['Check each layer', 'Write a function that compares each gradient with a finite difference in float64 for 5 random weights per layer. The relative difference must be below 1e-6. Do not continue until all layers pass.'],
        ['Build the network and optimizer', 'Write a Sequential container that chains the layers, and an SGD class with a momentum option. Train on the 1,200 pictures with batches of 64 for 20 epochs and print the loss per epoch.'],
        ['Reach a test score', 'Tune the learning rate by a search in steps of ten. Report the test accuracy on the 597 pictures. A two-layer network with 64 hidden units should pass 0.90.'],
        ['Add a layer of your own', 'Add dropout or batch normalization, with its backward pass and its gradient check. Say in a comment what changes in eval mode.'],
        ['Compare with PyTorch', 'Build the same network in PyTorch, copy your starting weights into it, and run three steps with the same batch. The weights must agree to 1e-5 after each step.'],
        ['Break it on purpose', 'Introduce three mistakes one at a time: a missing transpose, a missing division by the batch size and a missing ReLU gate. For each, note which check fails and what the loss curve looks like.'],
        ['Write the report', 'Describe the design, the check results and the comparison on two pages, with the loss curve and the table of gradient differences.'],
      ],
      deliverables: ['A git repository with the library, tests and a training script', 'A table of gradient checks for every layer', 'The comparison with PyTorch over three steps', 'A two-page report with the loss curve and the three deliberate mistakes'],
      expected: 'Every layer passes its gradient check, the loss falls in a smooth curve, the test accuracy is between 0.90 and 0.95, and your weights match PyTorch to five decimals after three steps. The three deliberate mistakes each show a clear sign.',
      rubric: [
        ['Correct layers', 30, 'All layers pass the gradient check with a relative difference below 1e-6'],
        ['Training and test result', 20, 'The test accuracy is reported on the 597 unseen pictures and reaches 0.90 or more'],
        ['Comparison with PyTorch', 20, 'The weights agree with PyTorch to 1e-5 after three steps, from the same start'],
        ['Code quality', 15, 'The interface is small, there are tests that run with one command, and shapes are documented'],
        ['Report', 15, 'The three broken variants are explained with their loss curves and the failing checks'],
      ],
      mistakes: ['Checking gradients in float32, where rounding hides the difference. Switch the arrays to float64 for the check', 'Storing the input in forward and then changing it in place. Copy what you need to keep', 'Comparing with PyTorch from a different starting point. Copy the weights from your network before the first step'],
      extensions: ['Add a convolution layer with a loop version of the backward pass and check it', 'Add Adam and compare its curve with SGD with momentum'],
      documentation: 'Write a README with the interface of a layer, the command to run the tests and a picture of the loss curve.',
      portfolio: 'Show the table of gradient checks and the three deliberate failures. It proves that you know what the framework does for you.',
      interview: 'Be ready to derive the gradient of a linear layer and of softmax with cross-entropy on a whiteboard, and to explain how you tested your layers.',
    },
    {
      key: 'regularization-study', title: 'Find out what makes a small network generalize', hours: 20,
      problem: 'You are given only 300 labeled digit pictures and have to build the best classifier that you can defend. You run a planned set of experiments over optimizer, learning rate, normalization, dropout and weight decay, repeat each with several seeds, and report which choices matter and which only look like they do.',
      useCase: 'Teams with small labeled datasets, such as in a clinic or a factory, need a defensible choice of settings, not the luckiest run.',
      skills: ['Experiment design', 'Regularization', 'Reporting uncertainty'], tools: ['python', 'jupyterlab'], otherTools: ['pandas', 'matplotlib'],
      materials: 'The digit pictures from scikit-learn. Use pictures 0 to 299 for training, 300 to 799 for validation and 800 to 1,796 for testing. A normal laptop is enough, because each run takes a few seconds.',
      requires: ['optimizers', 'init-norm', 'regularization'],
      steps: [
        ['Fix the protocol', 'Write down the three parts, the metric, the number of seeds (five) and the training budget (200 epochs) before you run anything. Save this as protocol.md.'],
        ['Build a baseline', 'Train a network with two hidden layers of 128 units, Adam at 0.001 and no regularization. Record training and validation accuracy for five seeds, with mean and spread.'],
        ['Search the learning rate', 'Try four rates for the baseline, in steps of ten, and choose by the validation mean. Explain why the training loss alone would lead you to a different rate.'],
        ['Run the grid', 'Test dropout 0, 0.2 and 0.5, weight decay 0, 0.01 and 0.1 (AdamW), and batch norm on and off. That is 18 settings with five seeds each. Store every run as one row in a CSV file.'],
        ['Read the results', 'Calculate the mean and spread of the validation accuracy per setting. Mark the settings whose gain over the baseline is larger than two times the spread between seeds.'],
        ['Add early stopping', 'Repeat the best three settings with the stopping epoch chosen on the validation part, and say how many epochs it saved.'],
        ['Test once', 'Pick one setting using validation data only and report its accuracy on the 997 test pictures. Then report the baseline on the same pictures.'],
        ['Write the findings', 'Write two pages with one table, one chart with error bars and a list of what you can and cannot conclude from five seeds.'],
      ],
      deliverables: ['protocol.md written before the first run', 'A CSV file with all runs and a notebook that produces the tables', 'A chart with mean and spread for every setting', 'A report that states which differences are larger than the noise'],
      expected: 'Most settings differ by less than the spread between seeds. One or two choices, usually a learning rate and a stronger regularization, give a clear gain on the validation part. The test score of the chosen setting is a little below the validation score.',
      rubric: [
        ['Protocol and fairness', 20, 'The protocol was written first, and each setting has five seeds and the same training budget'],
        ['Experiments', 25, 'All 18 settings and the learning-rate search are in the CSV file and can be rerun with one command'],
        ['Statistics', 25, 'Differences are judged against the spread between seeds, and no claim rests on a single run'],
        ['Test discipline', 15, 'The test part is used once, after the choice, and the baseline is reported on it as well'],
        ['Report', 15, 'The text separates what the data shows from guesses, in two pages'],
      ],
      mistakes: ['Choosing the setting by the test score. Search your notebook for the test arrays before the final cell', 'Reporting the best seed. Report the mean and the spread of all five', 'Comparing settings with different training budgets. Keep the number of epochs fixed or use the same stopping rule'],
      extensions: ['Repeat the study with only 100 training pictures and say which results change', 'Add data augmentation that you can defend for digits and test it'],
      documentation: 'Keep one config per run, with the seed and all settings, so that any row of the CSV file can be reproduced.',
      portfolio: 'Show the chart with error bars and one sentence on what did not matter. Honest negative results show maturity.',
      interview: 'Explain how you knew that a difference was real and not luck, and why the test part was touched only once.',
    },
  ],
};
