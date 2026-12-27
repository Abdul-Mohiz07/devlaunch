export default {
  introduction: [
    'Deep learning trains networks with many layers to recognise images, understand text and sound, and generate new content. The ideas are old, but the tools and the data made them practical.',
    'You start by training a single neuron and you end with a small transformer, a compressed model and an honest model card. The path builds each idea from small examples that train in seconds on a normal computer, and uses free notebook services only when a GPU helps.',
  ],
  whoFor: 'Students and programmers who want to understand how neural networks work, and engineers who use pretrained models and want to know what happens inside them.',
  prerequisites: 'You can write short Python programs. School algebra is enough; the calculus and linear algebra you need are taught in the first levels.',
  start: 'Begin with "Train a first small network". If you already know Python and NumPy, take the placement check.',
  equipment: 'A computer with 8 GB of memory runs all NumPy lessons. PyTorch lessons run on a CPU for small models. Free notebook services offer a GPU for larger examples; their limits change, so check the current terms.',
  careers: [
    { title: 'Machine learning engineer', stage: 'entry', does: 'Prepares data, trains and evaluates models, and puts them into products with a team. Reachable after the Intermediate level and a portfolio.', skills: ['Python', 'PyTorch', 'Evaluation', 'Data handling'], tools: ['python', 'google-colab'], interview: ['Explain overfitting and three ways to reduce it.', 'How do you check that a training run has no bug?'] },
    { title: 'Deep learning engineer', stage: 'middle', does: 'Builds and tunes neural networks for vision, speech or language, and makes them fit the cost and speed targets. Reachable after the Advanced level and practice.', skills: ['Neural architectures', 'Optimization', 'Compression', 'Experiment tracking'], tools: ['python', 'jupyterlab'], interview: ['Describe how attention works.', 'How would you reduce the memory of a model by half?'] },
    { title: 'Research engineer', stage: 'senior', does: 'Turns research ideas into reliable experiments and code, and helps research teams reproduce results. Usually reachable after several years and strong evidence of work.', skills: ['Reproducibility', 'Experiment design', 'Distributed training'], tools: ['python'], interview: ['How do you make sure a result is not a lucky seed?', 'Walk through a training curve that goes wrong.'] },
  ],
  career: {
    overview: 'Employers in this field look at what you have built and how clearly you explain it, more than at certificates; no certification is listed for this path for that reason. Roles range from engineering positions that use deep learning in products to research roles that need advanced degrees. Good work samples are a notebook with honest evaluation, a small model written from scratch and a model card.',
    entryRoutes: ['Build three projects with clean evaluation and publish them with their notebooks', 'Work as a data or software engineer and take over model-related tasks', 'Contribute fixes or examples to an open-source machine learning project', 'Do an internship or a research assistant role at a university'],
    portfolio: ['A NumPy network library with gradient checks', 'A small image classifier with error analysis', 'A tiny language model with loss curves and findings', 'A compressed model with a model card'],
    certifications: [],
  },
  readiness: ['I can derive and code backpropagation for a two-layer network', 'I can write a training loop with validation and a fixed seed', 'I can count the parameters of a layer and of a whole model', 'I can explain attention and the causal mask with a small example', 'I can fine-tune a pretrained model and check its licence', 'I can find the fault in a bad training curve', 'I can report a model with subgroup results and its limits'],
  specializations: ['Computer vision', 'Natural language processing', 'Generative models', 'Efficient and on-device machine learning'],
};
