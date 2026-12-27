export default {
  goal: 'You can make a model smaller and cheaper, explain how training is spread over several machines, and report a model honestly with its limits.',
  modules: [
    {
      key: 'quantization-memory',
      title: 'Estimate memory and shrink a model by quantization',
      why: 'A model that does not fit in memory cannot run, and small number formats are the cheapest way to make it fit.',
      hours: 5,
      objectives: ['Estimate the memory of a model from its parameter count and number format', 'Quantize weights to 8-bit integers and measure the error', 'Explain mixed precision training', 'State the trade-off between size and accuracy'],
      terms: {
        'Quantization': 'Storing numbers with fewer bits, for example 8-bit integers instead of 32-bit floats.',
        'Scale': 'The factor that maps integers back to real values.',
        'Mixed precision': 'Training with 16-bit numbers for most work and 32-bit numbers where precision matters.',
        'Memory footprint': 'The bytes needed to hold the weights.',
      },
      lesson: [
        ['Why memory decides', [
          'Whether a model runs at all depends on memory first and speed second. Knowing the bytes per weight lets you tell, before any download, whether a model can fit on a given card or phone.',
        ]],
        ['Bytes per weight', [
          'Memory for the weights is the number of parameters times the bytes per number: 4 for 32-bit, 2 for 16-bit and 1 for 8-bit. A model with 7 billion parameters needs 28 GB in 32-bit and 14 GB in 16-bit, before counting activations, optimizer states and caches. Training needs several times more than running.',
        ]],
        ['Quantize and measure', [
          'To quantize, find the largest absolute weight, divide it by 127 to get a scale, divide all weights by the scale and round to integers. The error of each weight is at most half the scale. The sample measures it.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(1)
w = rng.normal(0, 0.5, 1000).astype(np.float32)
scale = np.abs(w).max() / 127
q = np.round(w / scale).astype(np.int8)
back = q.astype(np.float32) * scale
print("max error:", round(float(np.abs(w - back).max()), 5), "| half scale:", round(float(scale / 2), 5))
print("bytes:", w.nbytes, "->", q.nbytes)
` }],
      ],
      example: 'A team wants to run a 7-billion-parameter model on a 16 GB card. In 16-bit it needs 14 GB for weights alone and fails once the cache is added, while 8-bit weights need 7 GB and fit with room.',
      exercises: [
        ['Compute the weight memory of a 1.5 billion parameter model in 32-bit, 16-bit and 8-bit.', 'You get 6 GB, 3 GB and 1.5 GB.'],
        ['Run the sample with 4-bit style rounding (levels from -7 to 7) and compare the error.', 'The error is about 18 times larger and you can explain it from the scale.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Quantization', 'Memory estimation'],
      quiz: [
        { q: 'A model has 7 billion parameters stored in 16-bit numbers. How many GB do the weights need (1 GB = 1e9 bytes)?', n: 14, tol: 0, calc: '7 * 2', why: 'Each weight takes 2 bytes: 7 billion x 2 = 14 billion bytes = 14 GB.' },
        { q: 'What is the largest error of one quantized weight?', a: ['Half the scale', 'The full scale of one quantization step', 'Zero, because rounding never changes a value'], why: 'Rounding to the nearest integer step moves a value by at most half a step.' },
        { q: 'Why is training memory larger than running memory?', a: ['Gradients, optimizer states and activations are stored too', 'Training uses fewer bits for every stored number', 'The weights are copied ten times on every device'], why: 'Training stores extra tensors besides the weights, often several times their size.' },
      ],
      completion: ['You estimated memory and quantized weights with a measured error', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'distributed-training',
      replaces: ['deep-learning-m5'],
      title: 'Understand training on many GPUs',
      why: 'Large models and data sets are trained on many devices, and knowing the ideas lets you read the documentation and reason about cost.',
      hours: 5,
      objectives: ['Explain data parallelism and gradient averaging', 'Compute the effective batch size', 'Describe why communication limits speedup', 'Name the main memory-saving ideas such as sharding'],
      terms: {
        'Data parallelism': 'Every device holds a full model copy and processes different data.',
        'Gradient accumulation': 'Adding gradients from several small batches before one update.',
        'Effective batch size': 'Examples per device x devices x accumulation steps.',
        'Sharding': 'Splitting the weights, gradients or optimizer states across devices.',
      },
      lesson: [
        ['Copies and averages', [
          'In data parallel training each device computes gradients for its own part of the batch. The devices then average the gradients, and every copy takes the same step, so the copies stay equal. The effective batch is the per-device batch times devices times accumulation steps.',
          'A larger batch usually calls for a larger learning rate, but not in a simple proportion, so scaling is tested with short runs.',
        ], { lang: 'python', code: `
per_device, devices, accum = 32, 8, 4
print("effective batch:", per_device * devices * accum)
compute, comms = 1.0, 0.15           # seconds per step, assumed
for n in (1, 2, 4, 8):
    step = compute / n + (comms if n > 1 else 0)
    print(n, "devices: speedup", round(compute / step, 2))
` }],
        ['When the model does not fit', [
          'If one device cannot hold the model, sharding splits weights, gradients and optimizer states across devices, and model parallelism splits layers. These methods trade memory for communication, so networks between devices matter. For learning, a single free GPU session is enough; this lesson is about understanding and not about running a cluster.',
        ]],
      ],
      example: 'A lab trains on 8 GPUs with a batch of 32 each and 4 accumulation steps. The effective batch is 1024, and the learning rate schedule from the single-GPU run is adjusted and tested before the long run.',
      exercises: [
        ['Compute the effective batch for 4 devices, 16 per device and 8 accumulation steps.', 'The result is 512.'],
        ['Change the communication time in the sample to 0.4 and describe how the speedup changes.', 'The speedup at 8 devices drops sharply, and you explain that communication does not shrink with more devices.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Distributed training concepts', 'Cost reasoning'],
      quiz: [
        { q: '8 devices, 32 examples per device and 4 accumulation steps. What is the effective batch size?', n: 1024, tol: 0, calc: '32 * 8 * 4', why: '32 x 8 x 4 = 1024.' },
        { q: 'What do devices exchange in data parallel training?', a: ['Gradients, which are averaged', 'Whole data sets that are copied to every device', 'Different models that are merged after the training'], why: 'Averaged gradients keep all copies of the model identical after every step.' },
        { q: 'Why does speedup grow slower than the number of devices?', a: ['Communication takes time that does not shrink', 'More devices always make each step longer by design', 'Gradients become smaller when more devices are used'], why: 'The time to exchange gradients stays, so it limits the gain from more devices.' },
      ],
      completion: ['You computed an effective batch and explained the speedup limit', 'You scored at least 70% in the assessment'],
    },
    {
      key: 'responsible-reporting',
      title: 'Report a model honestly',
      why: 'A model is used by people who did not train it, so they need to know what it was trained on, where it works and where it does not.',
      hours: 4,
      objectives: ['Evaluate a model by subgroup and not only overall', 'Write a model card with data, use and limits', 'Estimate the energy of a training run', 'Name risks of misuse and propose safeguards'],
      terms: {
        'Subgroup evaluation': 'Measuring accuracy separately for different groups of cases.',
        'Model card': 'A short document about a model: data, intended use, results and limits.',
        'Out-of-scope use': 'A use for which the model was not built or tested.',
        'Energy estimate': 'Power of the hardware times the hours of use.',
      },
      lesson: [
        ['Who uses the model', [
          'A model is rarely used only by its authors. Other people place it in products and decisions, so they need to know where it can be trusted and where it cannot, in numbers and in plain words.',
        ]],
        ['Overall numbers hide failures', [
          'A model with 94% accuracy overall may have 99% on common cases and 70% on a rare group. Report accuracy for each group that matters, with the number of cases in each. A small group needs a warning, since its number is uncertain.',
        ], { lang: 'python', code: `
groups = {"daylight": (950, 940), "night": (50, 35)}     # cases, correct
total = sum(c for c, _ in groups.values()); right = sum(r for _, r in groups.values())
print("overall:", round(right / total * 100, 1), "%")
for name, (c, r) in groups.items():
    print(name, round(r / c * 100, 1), "% of", c, "cases")
` }],
        ['The model card and the energy', [
          'A model card names the training data and its source, the intended use, the results by group, the known limits and the uses to avoid. Estimate the energy of a run as power in kilowatts times hours; a 300 W card running 10 hours uses 3 kWh. Reporting this helps others judge the cost.',
        ]],
      ],
      example: 'A traffic-sign model reports 96% overall. The subgroup table shows 99% in daylight and 70% at night, so the card states "not for night use", and the team collects night images before release.',
      exercises: [
        ['Write a model card of one page for the classifier from the earlier project.', 'The card has data, intended use, results by group, limits and out-of-scope uses.'],
        ['Estimate the energy of your last training run from the power of the card and the hours.', 'You show the multiplication with the power value and its source.'],
      ],
      tools: ['python', 'google-colab'],
      skills: ['Subgroup evaluation', 'Model cards'],
      quiz: [
        { q: 'Daylight 950 cases with 940 correct, night 50 cases with 35 correct. What is the night accuracy in percent?', n: 70, tol: 0, calc: '35 / 50 * 100', why: '35 of 50 is 70%.' },
        { q: 'A 300 W card runs for 10 hours. How many kWh does it use?', n: 3, tol: 0, calc: '0.3 * 10', why: '0.3 kW x 10 h = 3 kWh.' },
        { q: 'Why report accuracy by group?', a: ['An overall number can hide a weak group', 'Groups always make the overall number look higher', 'It is required by the optimizer for training to work'], why: 'Failures on a small group vanish in the average but may harm the people in it.' },
      ],
      completion: ['You wrote a model card with subgroup results and limits', 'You scored at least 70% in the assessment'],
    },
  ],
  projects: [
    {
      key: 'compress-and-report',
      title: 'Shrink a model and publish a model card',
      hours: 16,
      problem: 'Take the image classifier from the earlier project, reduce its size by quantization, measure what is lost and publish a model card with subgroup results.',
      useCase: 'Teams ship models to phones and small devices, where size, speed and honest reporting are all required.',
      skills: ['Quantization', 'Evaluation', 'Model cards', 'Reproducibility'],
      tools: ['python', 'google-colab'],
      materials: 'The trained classifier, its test set and a free notebook environment.',
      steps: [
        ['Measure the baseline', 'Record size in bytes, accuracy and time per image on a fixed machine.'],
        ['Quantize', 'Convert the weights to 8-bit with the method of this level, in your own code or with the framework tool.'],
        ['Measure again', 'Record size, accuracy and time again and compute the changes.'],
        ['Evaluate by group', 'Split the test set by a meaningful property such as brightness and report accuracy per group.'],
        ['Write the model card', 'Include data, use, results, limits and out-of-scope uses.'],
        ['Make it reproducible', 'List seeds, versions and commands so another person can repeat the numbers.'],
      ],
      deliverables: ['The notebook', 'A table of before and after', 'The model card'],
      expected: 'The table shows size, accuracy and speed before and after, and the model card states which groups lose accuracy.',
      rubric: [['Measurements are correct and comparable', 30, 'Same data and machine for both versions.'], ['Quantization is explained and checked', 25, 'The error is measured and the method is described.'], ['Subgroup results are shown', 20, 'At least two groups with their counts.'], ['The model card is honest', 25, 'Limits and out-of-scope uses are stated.']],
      mistakes: ['Timing on different machines', 'Reporting only overall accuracy', 'Leaving out what the model should not be used for'],
      extensions: ['Try 4-bit style rounding and show where accuracy breaks down'],
      documentation: 'A readme with commands, versions and seeds beside the model card.',
      portfolio: 'Publish the notebook and the model card; the card shows the maturity that employers look for.',
      interview: 'Explain what quantization changes, how you measured the loss, and which group suffers most.',
    },
  ],
};
