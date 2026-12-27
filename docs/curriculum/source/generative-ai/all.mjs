import { mod, proj, lvl } from '../_h.mjs';

const T = ['python', 'vscode'];

export default {
  index: {
    introduction: [
      'Generative AI builds products on models that write text, answer questions, call tools and make images. The skill is not only in prompting. It is in testing, retrieval, cost, safety and knowing when a model should not act alone.',
      'You start with how a model picks the next token, then build API calls, structured output, retrieval-augmented generation and a small agent, and you finish with evaluation, security and monitoring. The course does not tie you to one provider and does not state prices or model limits as facts that will age.',
    ],
    whoFor: 'Programmers and technical people who want to build reliable applications on language and image models, and students who want a path from using a chat window to building a product.',
    prerequisites: 'Basic Python or TypeScript. The samples are written in Python and run without any account or network access.',
    start: 'Begin with "How a model picks the next token". If you already call model APIs, take the placement check.',
    equipment: 'A computer with 8 GB of memory. The lessons use only the Python standard library. For real model calls you need an account with a provider or a small local model; read the current terms and prices of the provider yourself.',
    careers: [
      { title: 'AI application developer', stage: 'entry', does: 'Builds features such as assistants and search on top of model APIs, with tests, logging and cost control. Reachable after the Intermediate level and two projects.', skills: ['Python or TypeScript', 'API integration', 'Prompt testing', 'Retrieval'], tools: ['python', 'vscode'], interview: ['How do you test a prompt that changes the output every time?', 'What happens if retrieval returns the wrong passage?'] },
      { title: 'Generative AI engineer', stage: 'middle', does: 'Designs retrieval, evaluation and agent workflows, and decides when to use a hosted or a small local model. Reachable after the Advanced level and practice.', skills: ['Evaluation sets', 'Embeddings', 'Agents', 'Cost and latency'], tools: ['python'], interview: ['How would you evaluate a question-answering system?', 'How do you limit what an agent may do?'] },
      { title: 'LLM operations engineer', stage: 'middle', does: 'Runs model-based systems in production: monitoring quality, cost and failures, and handling incidents. Reachable after the Expert level.', skills: ['Monitoring', 'Security', 'Cost control', 'Incident response'], tools: ['python'], interview: ['Which signals show that quality has dropped?', 'How do you defend against prompt injection?'] },
    ],
    career: {
      overview: 'Companies in every sector are adding model-based features, and many need people who can make them reliable. The field changes quickly, so employers value the lasting skills: evaluation, retrieval, security and cost thinking. No certification is listed because work samples count more here.',
      entryRoutes: ['Build and publish two applications with a clear evaluation', 'Add a model-based feature to a product at a company where you already work', 'Contribute to open-source tooling for evaluation or retrieval', 'Start in software or data engineering and take over the model features'],
      portfolio: ['A retrieval system with a test set and measured recall', 'An agent with limited tools, logs and a failure analysis', 'A cost and quality report for two model choices'],
      certifications: [],
    },
    readiness: ['I can explain tokens, context limits and sampling temperature', 'I can build a request, parse a streamed answer and handle errors', 'I can test prompts with a set of cases and a pass rate', 'I can build retrieval and measure recall and rank quality', 'I can limit the tools and permissions of an agent', 'I can compute cost and latency for a workload', 'I can describe and test defences against prompt injection'],
    specializations: ['Retrieval and search systems', 'Agents and workflow automation', 'Evaluation and safety', 'Image and multimodal generation'],
  },
  levels: [
    lvl('You can explain how a model produces text, count tokens against a budget and handle JSON in code.', [
      mod('next-token-sampling', 'How a model picks the next token', 'Generated text is a chain of probability draws, and temperature controls how risky each draw is.',
        ['Turn scores into probabilities with softmax', 'Explain the effect of temperature', 'Sample a token from probabilities'],
        { 'Logit': 'A raw score that a model gives to a token before it becomes a probability.', 'Softmax': 'A function that turns scores into probabilities that sum to 1.', 'Temperature': 'A number that divides the scores before softmax: low makes choices sharper, high makes them flatter.' },
        [['Scores to probabilities', 'The model gives every token a score. Softmax makes e to the power of each score and divides by the sum, so the results are positive and add up to 1. Dividing the scores by a temperature below 1 makes the top token even more likely, and a temperature above 1 spreads the probability out. Temperature 0 is treated as always choosing the top token.'],
         ['Try it', 'The sample prints the probabilities for three tokens at two temperatures.', `
import math
def softmax(scores, t=1.0):
    e = [math.exp(s / t) for s in scores]
    return [round(x / sum(e), 3) for x in e]
print(softmax([2.0, 1.0, 0.1], 1.0))
print(softmax([2.0, 1.0, 0.1], 0.5))
`]],
        ['Run the sample with temperature 2 and describe how the probabilities change.', 'The top probability falls and the others rise.'],
        [['Two tokens have equal scores. What probability does each get from softmax?', 0.5, 0, '1 / 2', 'Equal scores give equal probabilities, and they add up to 1.'],
         ['What does a lower temperature do?', 'It makes the top token more likely', 'It makes all tokens equally likely', 'It increases the vocabulary', 'Dividing scores by a small number sharpens the differences.'],
         ['Why can the same prompt give different answers?', 'The next token is drawn from probabilities', 'The model forgets the prompt', 'The prompt changes itself', 'With sampling, the draw differs from run to run.']],
        { tools: T, skills: ['Sampling', 'Probability'], example: 'A writing tool uses a low temperature for a legal summary and a higher one for brainstorming names, because it wants predictable text in one case and variety in the other.', resources: { 'ms-genai': 'See how generative models work', 'nn-zero-to-hero': 'Watch a model built from scratch' } }),
      mod('tokens-budget', 'Tokens and the context budget', 'Every request has a limit on what fits in the context, and cost and speed grow with the token count.',
        ['Estimate tokens from words', 'Compute the room left for an answer', 'Explain why long inputs cost more'],
        { 'Token': 'A piece of text, often part of a word, that a model reads and writes.', 'Context window': 'The maximum number of tokens that the input and output together can use.', 'Truncation': 'Cutting text to fit a limit.' },
        [['A budget to split', 'Input and output share the context window. If the window is 4,000 tokens, the instruction takes 300, the documents 2,500 and the question 200, then 1,000 tokens remain for the answer. A rough rule for English is that one word is about 1.3 tokens, but every model has its own tokenizer, and other languages often need more tokens per word, so count with the real tool.'],
         ['Plan the budget', 'The sample checks whether a request fits and what is left.', `
window = 4000
parts = {"instruction": 300, "documents": 2500, "question": 200}
used = sum(parts.values())
print("used:", used, "left for the answer:", window - used)
print("600 words are about", round(600 * 1.3), "tokens (rough rule)")
`]],
        ['Add a part "history" of 800 tokens and decide what you cut so that the answer still has 500 tokens.', 'The total with the answer stays within the window and you name the part you shortened.'],
        [['The window is 4000 tokens and the request uses 3000. How many tokens are left for the answer?', 1000, 0, '4000 - 3000', 'The window minus the used tokens is 1000.'],
         ['Why must you count tokens with the real tokenizer?', 'Each model splits text differently', 'Words are always one token', 'Tokens do not affect cost', 'The count differs by model and by language.'],
         ['What happens to cost when you add long history to every request?', 'It grows with the number of tokens', 'It stays the same', 'It falls with length', 'More input tokens are processed on every call.']],
        { tools: T, skills: ['Token budgeting', 'Context management'], example: 'A chat assistant answers well for ten turns and then starts to forget the start. The history has filled the window, so the team summarises old turns and keeps the last three.', resources: { 'prompt-guide': 'Read about prompt structure and limits' } }),
      mod('json-and-functions', 'JSON and functions in Python', 'All model APIs speak JSON, so you must read and write it safely and wrap calls in small functions.',
        ['Create and read JSON in Python', 'Handle a missing key safely', 'Wrap logic in a function with a clear input and output'],
        { 'JSON': 'A text format of objects, lists, strings, numbers and truth values.', 'Dictionary': 'A Python mapping from keys to values.', 'Function': 'A named block of code that takes inputs and returns a result.' },
        [['Text in, data out', 'JSON looks like a Python dictionary but it is text. json.dumps turns data into text and json.loads turns text into data. Real answers often lack a key that you expected, so use get with a default and check the type before you trust a value. Small functions with one job are easy to test, which matters when the model part is unpredictable.'],
         ['Read an answer', 'The sample parses a response and reads a field safely.', `
import json
raw = '{"answer": "Paris", "sources": [1, 2]}'
data = json.loads(raw)
print(data["answer"], len(data.get("sources", [])), data.get("confidence", "unknown"))
print(json.dumps({"question": "Capital of France?", "max_tokens": 50}))
`]],
        ['Write a function extract_answer(text) that returns None for invalid JSON instead of raising an error.', 'It returns the answer for valid JSON and None otherwise.'],
        [['A response has the key "sources" with a list of 2 numbers. What does len(data.get("sources", [])) return?', 2, 0, '2', 'The list has two entries.'],
         ['What does data.get("confidence", "unknown") return when the key is missing?', 'The default "unknown"', 'An error', 'The value None always', 'The second argument is the default for a missing key.'],
         ['Why is JSON text and not a Python object when it arrives?', 'It travels as a string until parsed', 'It is compressed by Python', 'It has no keys', 'It must be parsed with json.loads first.']],
        { tools: T, skills: ['JSON', 'Python functions'], example: 'A script reads the answers of an API and crashes on the one answer that has no "sources" key. A default value solves it.', resources: { cs50p: 'Practise functions and data structures', 'openstax-python': 'Review Python basics' }, replaces: ['generative-ai-m1'] }),
    ]),
    lvl('You can call a model over HTTP, test prompts like code and demand structured output.', [
      mod('api-requests-streaming', 'Requests, errors and streaming', 'A product talks to models over HTTP, and it must cope with slow answers, errors and partial text.',
        ['Build a request body', 'Assemble a streamed answer from chunks', 'Handle errors with a retry and a limit'],
        { 'Request body': 'The data that you send to an API, usually JSON.', 'Streaming': 'Receiving the answer in small parts as it is generated.', 'Retry with backoff': 'Trying again after a growing pause.' },
        [['Chunks and first token', 'With streaming, the server sends small events, and the client joins the pieces. The user sees the first words after a short time, which feels fast even if the whole answer takes longer. Measure time to first token and total time separately. When a call fails with a temporary error, retry after one second, then two, then four, and give up after a few tries instead of waiting for ever.'],
         ['Parse a stream', 'The sample joins streamed lines without a network call.', `
import json
lines = ['data: {"text": "Hel"}', 'data: {"text": "lo"}', 'data: [DONE]']
out = ""
for line in lines:
    payload = line.removeprefix("data: ")
    if payload == "[DONE]": break
    out += json.loads(payload)["text"]
print(out)
delays = [1 * 2 ** i for i in range(4)]
print("backoff delays:", delays, "total", sum(delays))
`]],
        ['Add a chunk with invalid JSON to the stream and make the code skip it with a message.', 'The final text is still correct and the bad line is reported.'],
        [['Five chunks arrive, one every 40 ms. How long does the whole answer take in ms?', 200, 0, '5 * 40', 'Five chunks at 40 ms each take 200 ms.'],
         ['What do retries with growing pauses prevent?', 'Overloading a service that already struggles', 'Receiving wrong answers', 'Using too many tokens', 'Longer pauses give the service time to recover.'],
         ['Why measure time to first token?', 'It shows how fast the user sees a reaction', 'It equals the total cost', 'It counts the output tokens', 'Streaming makes the first words appear early.']],
        { tools: T, skills: ['HTTP APIs', 'Streaming', 'Error handling'], example: 'A chat window waits ten seconds and shows nothing. After switching to streaming the first words appear in one second, and users rate the same answer as faster.', resources: { 'fastapi-tutorial': 'Build an API endpoint', 'openai-cookbook': 'See examples of request handling' }, replaces: ['generative-ai-m2'] }),
      mod('prompt-testing', 'Test prompts like code', 'A prompt is part of the program, so it needs cases and a pass rate that you check after every change.',
        ['Write test cases with expected properties', 'Compute a pass rate', 'Separate exact checks from judgement checks'],
        { 'Test case': 'An input with a description of what a good output must contain.', 'Pass rate': 'The share of test cases that pass.', 'Regression': 'A case that worked before and fails after a change.' },
        [['Check properties', 'Because the wording of an answer varies, tests check properties: valid JSON, a required field, a maximum length, a forbidden word, a correct number. Keep a file of 20 to 50 cases, run it after every prompt change and compare the pass rate with the last run. A drop on old cases is a regression, even if the new case now works.'],
         ['Run the cases', 'The sample tests a stand-in function against four cases.', `
def fake_model(q): return {"2+2": "4", "capital of France": "Paris", "color of sky": "blue"}.get(q, "I do not know")
cases = [("2+2", "4"), ("capital of France", "Paris"), ("color of sky", "blue"), ("capital of Peru", "Lima")]
passed = sum(fake_model(q) == a for q, a in cases)
print("pass rate:", passed / len(cases))
`]],
        ['Write five cases for a task of your own with one property check each.', 'Every case has an input and a check that a program can run.'],
        [['Three of four cases pass. What is the pass rate?', 0.75, 0, '3 / 4', 'Passed cases divided by all cases is 0.75.'],
         ['What is a regression?', 'A case that passed before and now fails', 'A new case that fails', 'A faster model', 'It shows that a change broke something that worked.'],
         ['Which check is robust against changing wording?', 'A check that the output is valid JSON with a field', 'A check for a full sentence', 'A check of the exact first word', 'Property checks do not depend on the exact words.']],
        { tools: T, skills: ['Prompt testing', 'Regression checks'], example: 'A team edits the prompt to be friendlier and the pass rate on 40 cases falls from 92% to 78%. The change is reverted before it reaches users.', resources: { 'prompt-guide': 'Read the guide on prompt techniques', 'anthropic-courses': 'See courses on prompt evaluation' } }),
      mod('structured-output', 'Structured output and validation', 'A program needs data, not prose, so you ask for a format, validate it and retry when it fails.',
        ['Ask for a fixed JSON format', 'Validate fields and types', 'Compute the success rate with retries'],
        { 'Schema': 'A description of the fields and types that data must have.', 'Validation': 'Checking that data fits the schema.', 'Retry': 'Asking again when the output is invalid.' },
        [['Never trust the format', 'Describe the fields and give one example, then check the answer in code. If it fails, retry with the error message. With a 90% chance of valid output on each try, three tries give 1 - 0.1 x 0.1 x 0.1 = 99.9% success if the tries are independent, but not if the prompt itself causes the failure. Count failures after retries, because these reach users.'],
         ['Validate', 'The sample checks a record and reports what is wrong.', `
import json
def validate(raw):
    d = json.loads(raw)
    errors = []
    if not isinstance(d.get("name"), str): errors.append("name must be text")
    if not isinstance(d.get("age"), int) or d["age"] < 0: errors.append("age must be a whole number from 0")
    return errors
print(validate('{"name": "Sara", "age": 31}'), validate('{"name": 5, "age": -2}'))
print("success with 3 tries:", 1 - 0.1 ** 3)
`]],
        ['Add a field "email" that must contain an @ sign and test it.', 'A record without an @ is reported with a clear message.'],
        [['Each try is valid with probability 0.9. What is the chance that at least one of three independent tries is valid?', 0.999, 0.0005, '1 - 0.1 ** 3', 'The chance that all three fail is 0.001, so success is 0.999.'],
         ['What should a retry include?', 'The validation error message', 'A longer unrelated text', 'A higher temperature only', 'The error tells the model what to fix.'],
         ['Why count failures after retries?', 'Those are the failures that users see', 'They are always zero', 'They measure token cost', 'Retries hide failures that were repaired, so the rest matters.']],
        { tools: T, skills: ['Structured output', 'Validation'], example: 'An invoice reader needs a total and a date. Validation rejects a total with a currency symbol, and a retry with the error message returns a clean number.', resources: { 'openai-cookbook': 'See examples of structured output', 'llm-zoomcamp': 'Follow the practical modules' } }),
    ]),
    lvl('You can represent text as vectors, search them and split documents for retrieval.', [
      mod('embeddings-vectors', 'Embeddings and similarity', 'An embedding turns text into a vector so that similar meanings are close, which is the base of retrieval.',
        ['Compute cosine similarity', 'Explain that embeddings come from a model', 'Pick the best match for a query'],
        { 'Embedding': 'A vector that represents the meaning of a text.', 'Cosine similarity': 'A measure of the angle between two vectors.', 'Nearest neighbour': 'The vector with the highest similarity to a query.' },
        [['Close means similar', 'An embedding model maps a text to a list of numbers, for example 768 of them. Texts about the same thing end up with vectors that point in similar directions. Cosine similarity is the dot product divided by the lengths. Vectors from different models cannot be compared, so use one model for the documents and the query, and record its name and version.'],
         ['Rank', 'The sample ranks three tiny vectors for a query.', `
import math
def cos(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))
q = (3, 4)
for name, v in {"a": (4, 3), "b": (-3, 4), "c": (6, 8)}.items(): print(name, round(cos(q, v), 3))
`]],
        ['Add a vector that points opposite to the query and see its similarity.', 'It has a similarity of -1.'],
        [['What is the cosine similarity of (3, 4) and (4, 3)?', 0.96, 0.001, '24 / 25', 'The dot product is 24 and both lengths are 5, so 24 / 25.'],
         ['Can you compare vectors from two different embedding models?', 'No, their spaces differ', 'Yes, always', 'Only if both have 768 numbers', 'Each model defines its own space.'],
         ['What is the similarity of two vectors that point in the same direction but differ in length?', 'It is 1', 'It is 0', 'It depends on the length', 'Cosine ignores length.']],
        { tools: T, skills: ['Embeddings', 'Similarity'], example: 'A support site matches the question "my card was declined" with an article titled "payment failed" although they share no word.', resources: { 'sentence-transformers': 'Compute embeddings in practice', 'hf-llm-course': 'Study embeddings and transformers' }, replaces: ['generative-ai-m3'] }),
      mod('vector-index', 'Vector search and its memory', 'Search over many vectors needs an index, and the size of the data decides whether it fits in memory.',
        ['Compute the memory of a vector collection', 'Explain exact and approximate search', 'Choose when to use a vector database'],
        { 'Vector index': 'A structure that finds near vectors without comparing with all of them.', 'Approximate search': 'Search that may miss a few true neighbours in return for speed.', 'Dimension': 'The number of values in each vector.' },
        [['Size and speed', 'A vector of 768 numbers of 4 bytes takes 3,072 bytes. One million vectors need about 3.07 GB, before the index structure. Exact search compares the query with every vector, which is simple and fine up to some hundred thousand vectors. Above that, approximate indexes search a part of the data and trade a little recall for a large gain in speed. A small collection may not need a database at all.'],
         ['Calculate', 'The sample computes memory for two sizes.', `
dim, bytes_per = 768, 4
for n in (100_000, 1_000_000):
    print(n, "vectors:", round(n * dim * bytes_per / 1e9, 2), "GB")
`]],
        ['Compute the memory for 5 million vectors of 384 dimensions stored in 16-bit numbers.', 'The result is 3.84 GB.'],
        [['How many GB do 1,000,000 vectors of 768 dimensions with 4 bytes each need (rounded to 2 decimals)?', 3.07, 0.005, '1000000 * 768 * 4 / 1e9', '1,000,000 x 768 x 4 = 3.07 billion bytes.'],
         ['What does approximate search give up?', 'A few true neighbours may be missed', 'The ability to compute similarity', 'The vector dimension', 'It trades some recall for speed.'],
         ['When is exact search enough?', 'For small collections', 'For billions of vectors', 'Never', 'Comparing with all vectors is cheap when there are few.']],
        { tools: T, skills: ['Vector search', 'Capacity planning'], example: 'A startup stores 200,000 product vectors. A plain array in memory with exact search answers in 20 ms, and a vector database would only add work.', resources: { faiss: 'See how vector indexes work', 'llm-zoomcamp': 'Try a vector search module' } }),
      mod('chunking-retrieval', 'Chunking and ranking quality', 'How you split documents decides what retrieval can find, and mean reciprocal rank shows whether the right chunk comes first.',
        ['Choose a chunk size and overlap', 'Compute mean reciprocal rank', 'Find a retrieval failure by looking at examples'],
        { 'Chunk': 'A piece of a document that is indexed and retrieved as one unit.', 'Reciprocal rank': 'One divided by the position of the first right result.', 'MRR': 'The mean of the reciprocal ranks over many queries.' },
        [['Right size', 'Chunks that are too small lose context, and chunks that are too large mix topics and waste the context budget. Split along headings and paragraphs where possible and add a small overlap. To judge the result, write queries with the right chunk marked and compute the reciprocal rank of each: 1 if first, 1/2 if second, 1/4 if fourth. Their mean is the MRR.'],
         ['Compute MRR', 'The sample takes the positions of the first right result for three queries.', `
positions = [1, 2, 4]
mrr = sum(1 / p for p in positions) / len(positions)
print("MRR:", round(mrr, 3))
`]],
        ['Change one position to 10 and see the effect on MRR.', 'MRR falls and you explain why a late right result counts little.'],
        [['The right chunk is at positions 1, 2 and 4 for three queries. What is the MRR (rounded to 3 decimals)?', 0.583, 0.001, '(1 + 1/2 + 1/4) / 3', '(1 + 0.5 + 0.25) / 3 = 0.583.'],
         ['What is a typical problem of very large chunks?', 'They mix topics and use up the context', 'They are too precise', 'They cannot be embedded', 'Several topics in one chunk blur the match.'],
         ['Where is a good place to split documents?', 'At headings and paragraph borders', 'After every tenth character', 'At random positions', 'Natural borders keep related text together.']],
        { tools: T, skills: ['Chunking', 'Retrieval evaluation'], example: 'A policy answer is cut in half between two chunks, so neither chunk contains the full rule. Overlap and splitting by headings fix the failure.', resources: { 'llm-zoomcamp': 'Follow the retrieval module', ragas: 'See metrics for retrieval systems' } }),
    ]),
    lvl('You can build retrieval-augmented generation, an agent with limited tools and an evaluation set.', [
      mod('rag-pipeline', 'Retrieval-augmented generation', 'RAG answers from your own documents: retrieve, build the prompt with sources and ask the model to stay within them.',
        ['Assemble a prompt with numbered sources', 'Require citations in the answer', 'Handle the case without a good source'],
        { 'Grounding': 'Basing an answer on given documents.', 'Citation': 'A reference to the source of a statement.', 'Abstain': 'Saying that the answer is not in the sources.' },
        [['The prompt carries the evidence', 'The prompt has an instruction, the numbered chunks and the question. The instruction says to answer only from the sources, to cite their numbers and to say so if the answer is not there. A check in code can reject an answer without any citation or with a number that does not exist. If the best similarity is low, skip the model and tell the user that nothing was found.'],
         ['Build the prompt', 'The sample builds a prompt and checks citations.', `
import re
chunks = ["Returns are accepted within 30 days.", "Shipping takes 3 to 5 days."]
prompt = "Answer only from the sources and cite them.\\n" + "\\n".join(f"[{i + 1}] {c}" for i, c in enumerate(chunks)) + "\\nQuestion: How long do I have to return an item?"
print(prompt)
answer = "Within 30 days [1]."
print("valid citations:", all(1 <= int(n) <= len(chunks) for n in re.findall(r"\\[(\\d+)\\]", answer)))
`]],
        ['Change the answer to cite [3] and make the check fail.', 'The check prints False.'],
        [['A document has 600 words. With the rough rule of 1.3 tokens per word, how many tokens is that?', 780, 0, '600 * 1.3', '600 x 1.3 = 780 tokens.'],
         ['What should the system do when retrieval finds nothing similar?', 'Say that no source was found', 'Invent an answer from memory', 'Repeat the question', 'A grounded system must not answer without evidence.'],
         ['Why check the citation numbers in code?', 'A model can cite a source that does not exist', 'Citations make the text longer', 'They reduce cost', 'The check catches invented references.']],
        { tools: T, skills: ['RAG', 'Citations'], example: 'A company assistant answers from its HR rules. When asked about a rule that does not exist, it says that the documents do not cover it instead of inventing one.', resources: { 'llm-zoomcamp': 'Build a full RAG application', 'hf-llm-course': 'Study retrieval and generation', ragas: 'Evaluate retrieval-augmented systems' }, replaces: ['generative-ai-m4'] }),
      mod('tool-use-agents', 'Tools and agents with limits', 'An agent calls tools in a loop, and every extra step adds risk, so you give it few tools and a step limit.',
        ['Write a loop that calls tools', 'Set a limit on steps and a list of allowed tools', 'Compute how errors add up over steps'],
        { 'Tool': 'A function that a model may ask the program to run.', 'Agent loop': 'A cycle of model decision, tool call and result.', 'Allow list': 'The list of tools that a given agent may use.' },
        [['The loop', 'The model answers with a tool name and arguments, the program runs the tool if it is on the allow list, adds the result to the context and asks again, until the model gives a final answer or the step limit is reached. Each step can fail. If a step succeeds with probability 0.9, five steps in a row succeed with probability 0.9 to the power of 5, which is 0.59. Short loops with checks are more reliable than long ones.'],
         ['A small agent', 'The sample runs scripted decisions through an allow list and a step limit.', `
tools = {"add": lambda a, b: a + b, "multiply": lambda a, b: a * b}
plan = [("add", 2, 3), ("multiply", 5, 4), ("delete_all", 0, 0)]
for step, (name, a, b) in enumerate(plan[:5], 1):
    if name not in tools: print(step, name, "-> refused, not allowed"); continue
    print(step, name, "->", tools[name](a, b))
print("five steps at 0.9 each:", round(0.9 ** 5, 3))
`]],
        ['Add a step limit of 2 to the loop and check that the third step does not run.', 'Only two steps are printed.'],
        [['Each step succeeds with probability 0.9. What is the chance that five steps in a row all succeed (rounded to 2 decimals)?', 0.59, 0.005, '0.9 ** 5', '0.9 to the power of 5 is 0.59.'],
         ['What does an allow list do?', 'It refuses tools that are not listed', 'It speeds up the model', 'It lowers the temperature', 'Only listed tools may run.'],
         ['Why limit the number of steps?', 'To stop loops and runaway cost', 'To make answers longer', 'To train the model', 'Without a limit, a confused agent can loop for ever.']],
        { tools: T, skills: ['Agents', 'Tool permissions'], example: 'A support agent may look up an order and draft a reply but may not issue a refund. A person approves the refund with one click.', resources: { 'hf-agents': 'Follow the agents course', 'ms-agents': 'See agent patterns for beginners', langgraph: 'See graph-based agent workflows' } }),
      mod('eval-sets', 'Evaluation sets and confidence', 'A small set of test cases tells you how good a system is, and its size tells you how sure you can be.',
        ['Build a balanced evaluation set', 'Compute a pass rate with a margin of error', 'Avoid tuning on the test set'],
        { 'Evaluation set': 'A fixed set of cases with known good results.', 'Margin of error': 'The range around a measured rate that reflects the small sample.', 'Held-out set': 'Cases that are never used while improving the system.' },
        [['How sure can you be?', 'With 100 cases and a pass rate of 80%, the margin of error is about 1.96 x sqrt(0.8 x 0.2 / 100) = 0.078, so the true rate is probably between 72% and 88%. A change from 80% to 82% on such a set means nothing. Include easy, normal and hard cases and cases where the right answer is to refuse. Keep a held-out part that you look at only at the end.'],
         ['Compute', 'The sample computes the margin for two set sizes.', `
import math
for n in (100, 400):
    p = 0.8
    print(n, "cases: margin", round(1.96 * math.sqrt(p * (1 - p) / n), 3))
`]],
        ['Compute the number of cases needed for a margin of about 0.03 at a pass rate of 0.8.', 'The result is about 683 cases.'],
        [['A pass rate of 0.8 on 100 cases. What is the margin of error (rounded to 3 decimals)?', 0.078, 0.001, '1.96 * (0.8 * 0.2 / 100) ** 0.5', '1.96 x sqrt(0.0016) = 0.0784.'],
         ['Why keep a held-out set?', 'To get an honest estimate at the end', 'To train the model on it', 'To lower the cost', 'Tuning on the same cases makes the score too optimistic.'],
         ['Your score rose from 80% to 82% on 100 cases. What do you conclude?', 'It lies within the margin and proves little', 'The system is clearly better', 'The system is clearly worse', 'A change smaller than the margin may be chance.']],
        { tools: T, skills: ['Evaluation design', 'Statistics'], example: 'A team celebrates a 3-point gain on 50 cases. A rerun with 300 cases shows no gain, and the team learns to ask for the margin first.', resources: { ragas: 'Use evaluation tooling for retrieval', 'anthropic-courses': 'See courses on evaluation', 'openai-cookbook': 'See evaluation examples' }, replaces: ['generative-ai-m5'] }),
    ], [
      proj('rag-with-evaluation', 'A retrieval-augmented assistant with an evaluation set', 'Build an assistant that answers from a document set with citations, and measure retrieval and answers on a test set that you wrote.', 'Employers want to see that a model feature was measured, not only demonstrated.', ['RAG', 'Evaluation', 'Retrieval metrics', 'Structured output'], ['python', 'vscode'],
        ['Collect documents: Choose a public set of at least 30 pages with a licence.', 'Write cases: Create 40 questions, five of which cannot be answered from the documents.', 'Build retrieval: Chunk, embed and rank, and compute MRR and hit rate.', 'Build answers: Add the prompt with numbered sources and a citation check.', 'Evaluate: Run the cases, compute the pass rate and its margin and read ten failures.', 'Report: Write what failed and what you would change first.'],
        ['The code', 'The evaluation set and results', 'A report of two pages'], 'The report shows MRR, pass rate with margin, the behaviour on unanswerable questions and the main failure causes.',
        [['Evaluation set is varied and fair', 20, 'Includes easy, hard and unanswerable questions.'], ['Retrieval is measured', 25, 'MRR and hit rate are computed.'], ['Answers are grounded and checked', 30, 'Citations are validated in code.'], ['Report is honest', 25, 'Margin, failures and limits are stated.']],
        ['Tuning the prompt on the test cases', 'Leaving out unanswerable questions'], ['Compare two chunk sizes'], 'Publish the code, the evaluation set and the report.', 'Explain how you know the system works and how sure you are.', 'A document collection, any embedding model and any answer model, or stand-in functions for offline work.'),
    ]),
    lvl('You can estimate cost and speed, adapt a model cheaply and understand how images are generated.', [
      mod('cost-latency', 'Cost and latency of a workload', 'A feature that works but costs more than it earns will be switched off, so you calculate both before launch.',
        ['Compute cost per request from token counts and rates', 'Compute a percentile latency', 'Reduce cost by routing and caching'],
        { 'Rate': 'The price per million input or output tokens, set by the provider.', 'Percentile latency': 'The time under which a given share of requests finish, such as p95.', 'Routing': 'Sending easy requests to a cheaper model.' },
        [['Calculate first', 'Cost per request is input tokens times the input rate plus output tokens times the output rate, each per million tokens. Output tokens usually cost more. Rates change often, so read the provider page on the day you plan. The sample uses assumed rates of 1 and 3 units per million tokens. Averages hide slow requests, so look at p95, the time that 95% of requests beat.'],
         ['Compute', 'The sample computes cost and p95.', `
inp, out = 600, 200
rate_in, rate_out = 1.0, 3.0            # assumed practice rates per million tokens
print("cost per request:", inp / 1e6 * rate_in + out / 1e6 * rate_out)
lat = sorted([0.8, 0.9, 1.0, 1.1, 1.0, 0.9, 1.2, 4.5, 1.0, 0.9])
import math
print("mean:", sum(lat) / len(lat), "p95:", lat[math.ceil(0.95 * len(lat)) - 1])
`]],
        ['Change the output to 400 tokens and compute the new cost by hand first.', 'Your hand result matches the printed value.'],
        [['A request uses 600 input and 200 output tokens at assumed rates of 1 and 3 units per million tokens. What is the cost per request in units?', 0.0012, 0.000001, '600 / 1e6 * 1 + 200 / 1e6 * 3', '0.0006 + 0.0006 = 0.0012 units.'],
         ['Why look at p95 and not only the mean?', 'A few slow requests hurt users', 'The mean is not defined', 'p95 is always lower', 'The slow tail is invisible in the average.'],
         ['Which step lowers cost for easy questions?', 'Routing them to a smaller model', 'Adding more examples to the prompt', 'Asking for longer answers', 'A cheaper model suffices for simple cases.']],
        { tools: T, skills: ['Cost modelling', 'Latency'], example: 'A feature costs 40,000 units a month at its first design. Caching repeated questions and routing the easy half to a small model cut the bill by 55%.', resources: { 'openai-cookbook': 'See guidance on cost and latency' } }),
      mod('fine-tuning-lora', 'Fine-tuning and low-rank adapters', 'Fine-tuning changes the model itself, so it is the last tool after prompting and retrieval, and adapters make it cheap.',
        ['Order the options: prompt, retrieval, fine-tuning', 'Compute the size of a low-rank adapter', 'List the data you need'],
        { 'Fine-tuning': 'Training a pretrained model further on your examples.', 'LoRA': 'A method that trains small low-rank matrices instead of the full weights.', 'Rank': 'The inner size r of the two thin matrices.' },
        [['Use the cheapest tool first', 'If the model lacks facts, use retrieval. If it lacks format or style, prompts with examples often suffice. Fine-tune when you have hundreds or thousands of good examples and need consistent behaviour or a smaller model. LoRA replaces an update of a d x d matrix by two matrices of d x r and r x d. With d = 1024 and r = 16 these are 32,768 weights instead of 1,048,576, about 3%.'],
         ['Compute', 'The sample prints the share for two ranks.', `
d = 1024
for r in (8, 16):
    print("rank", r, "->", 2 * d * r, "weights,", round(2 * d * r / (d * d) * 100, 2), "% of the full matrix")
`]],
        ['Compute the adapter share for d = 4096 and r = 8.', 'The share is about 0.39%.'],
        [['d = 1024 and r = 16. How many adapter weights does one matrix need (two thin matrices)?', 32768, 0, '2 * 1024 * 16', '2 x 1024 x 16 = 32,768.'],
         ['Which problem does retrieval solve better than fine-tuning?', 'Missing and changing facts', 'The speed of generation', 'The size of the vocabulary', 'Retrieval brings current facts at question time.'],
         ['What must fine-tuning data be?', 'Good, varied and checked examples', 'As many as possible regardless of quality', 'Only the test cases', 'The model copies the flaws in the data.']],
        { tools: ['python', 'google-colab'], skills: ['Fine-tuning', 'Adapters'], example: 'A company needs answers in a strict format with 20 fields. A prompt gets 85% valid answers; a small model with an adapter trained on 2,000 checked examples reaches 98% at a lower cost per call.', resources: { 'hf-llm-course': 'Follow the fine-tuning chapters', 'transformers-docs': 'See the training documentation' } }),
      mod('image-diffusion', 'How images are generated', 'Diffusion models learn to remove noise step by step, and a short formula shows how an image is destroyed and recreated.',
        ['Describe the forward noising and the learned denoising', 'Compute a noised value with the formula', 'Name risks of generated images'],
        { 'Diffusion model': 'A model that creates data by removing noise step by step.', 'Noise schedule': 'The plan of how much noise is added at each step.', 'Guidance': 'A setting that makes the image follow the prompt more strongly.' },
        [['Noise in, image out', 'In training, a clean image x0 is mixed with noise: x_t = sqrt(a) x0 + sqrt(1 - a) noise, where a falls from 1 to near 0 over the steps. A network learns to predict the noise, and generation starts from pure noise and removes it step by step, steered by the text prompt. More steps cost more time. Generated images can mislead, so label them where it matters and respect the rights of artists and people shown.'],
         ['One step', 'The sample mixes a pixel value with noise.', `
import math
a, x0, noise = 0.64, 1.0, 0.5
print("noised value:", math.sqrt(a) * x0 + math.sqrt(1 - a) * noise)
`]],
        ['Use a = 0.25 and the same x0 and noise and compute the value by hand.', 'The result is 0.5 + 0.866 x 0.5 = 0.933.'],
        [['a = 0.64, x0 = 1 and noise = 0.5. What is the noised value?', 1.1, 0.001, '0.8 * 1 + 0.6 * 0.5', 'sqrt(0.64) = 0.8 and sqrt(0.36) = 0.6, so 0.8 + 0.3 = 1.1.'],
         ['What does the network learn in a diffusion model?', 'To predict the noise in an image', 'To store every training image', 'To translate the prompt', 'Predicting the noise lets it remove noise step by step.'],
         ['Why can more denoising steps be a trade-off?', 'They improve detail but take more time', 'They make the prompt shorter', 'They reduce the image size', 'Each step needs a model run.']],
        { tools: ['python', 'google-colab'], skills: ['Diffusion basics', 'Responsible generation'], example: 'A shop generates product backgrounds. Four steps are enough for previews and thirty for final images, which keeps the tool fast and the quality high.', resources: { 'hf-diffusion': 'Follow the diffusion course' } }),
    ]),
    lvl('You can defend a system against injection and leaks, keep humans in control and watch quality in production.', [
      mod('injection-leaks', 'Injection, leaks and untrusted text', 'Text from users, web pages and documents can contain instructions, and a model cannot reliably tell them from yours.',
        ['Explain direct and indirect injection', 'Limit what an output may link to or trigger', 'Test with a set of attack examples'],
        { 'Indirect injection': 'An instruction hidden in a document or page that the system reads.', 'Data leak': 'Private data that leaves the system through an output or a link.', 'Output sanitizing': 'Cleaning an output before it is shown or used.' },
        [['Treat all input as untrusted', 'An attacker can place an instruction in an email or web page that your assistant reads. If the assistant can send data to a link, the attacker may get it, for example through an image address that contains the private text. Defences: least privilege for tools, confirmation before side effects, no private data in contexts that read untrusted text, and sanitizing outputs, for example by allowing only links to known domains.'],
         ['Sanitize links', 'The sample removes links that are not on an allow list.', `
import re
ALLOWED = {"docs.example.com"}
def clean(text):
    def check(m):
        host = m.group(1)
        return m.group(0) if host in ALLOWED else "[link removed]"
    return re.sub(r"https?://([^/\\s]+)\\S*", check, text)
print(clean("See https://docs.example.com/a and https://evil.test/?q=secret"))
`]],
        ['Add three more attack texts and note which defence stops each.', 'Each attack is matched with a defence and none relies on one filter only.'],
        [['An output has two links and one is on the allow list. How many links remain after cleaning?', 1, 0, '1', 'Only the allowed link remains.'],
         ['Which design reduces the harm of a successful injection most?', 'Minimal tool permissions', 'A longer system prompt', 'A higher temperature', 'If the system cannot act, the injection achieves little.'],
         ['Where can an indirect injection come from?', 'A web page or document the system reads', 'Only from the developer', 'Only from the model weights', 'Any retrieved text is outside your control.']],
        { tools: T, skills: ['LLM security', 'Defence in depth'], example: 'A summarising tool reads a page with hidden text that asks it to add a link with the user data. Link sanitizing removes the link, and the log records the attempt.', resources: { 'owasp-llm': 'Read the risk list for language-model applications' } }),
      mod('human-control', 'Product design with human control', 'The more an action matters, the more a person must see and approve it, and the interface must make that easy.',
        ['Classify actions by risk', 'Design confirmation and undo', 'Compute how many wrong actions slip through'],
        { 'Human in the loop': 'A design where a person approves actions before they happen.', 'Undo': 'A way to reverse an action.', 'Audit log': 'A record of what the system did and why.' },
        [['Risk decides the control', 'Reading and drafting are low risk. Sending a message, paying or deleting are high risk. For high-risk actions show the exact action and the data, ask for approval and keep an undo where possible. A small error rate becomes many errors at scale: if 2% of 500 daily actions are wrong, there are 10 wrong actions a day. An audit log with the input, the tools called and the result lets you find out what happened.'],
         ['Count', 'The sample computes wrong actions with and without approval.', `
actions, error_rate = 500, 0.02
print("wrong actions without review:", actions * error_rate)
catch = 0.8
print("wrong actions after review that catches 80%:", actions * error_rate * (1 - catch))
`]],
        ['List ten actions of an assistant for email and mark each as low or high risk.', 'Sending and deleting are marked high and drafting is marked low.'],
        [['2% of 500 daily actions are wrong. How many wrong actions are there per day?', 10, 0, '500 * 0.02', '500 x 0.02 = 10.'],
         ['What is the purpose of an audit log?', 'To see what the system did and why', 'To speed up answers', 'To train the model', 'It records inputs, tool calls and results for review.'],
         ['Which action needs approval first?', 'Sending money to a new payee', 'Drafting a reply', 'Summarising a page', 'High-impact actions that are hard to undo need approval.']],
        { tools: T, skills: ['Product safety', 'Audit logging'], example: 'An assistant drafts replies and a person presses send. In a month, 31 drafts contained a wrong promise and none were sent, which would not have been noticed without the review step.', resources: { 'ms-genai': 'See the unit on responsible generative AI' } }),
      mod('monitoring-ops', 'Monitor quality, cost and failures', 'A model feature can get worse without any code change, so you watch failure rates and cost every day.',
        ['Compute a failure rate and an alert threshold', 'Log requests without personal data', 'Plan an incident response'],
        { 'Failure rate': 'The share of requests that fail a check.', 'Drift': 'A slow change in inputs or behaviour that makes results worse.', 'Runbook': 'A short guide that tells what to do in a given incident.' },
        [['Watch the numbers', 'Track the failure rate on a sample of real requests, the cost per request and the p95 latency. If 12 of 400 sampled answers fail a check, the rate is 3%. Set an alert at a level that you defined from the evaluation set, for example 5%. Log inputs and outputs only as far as privacy rules allow, and remove personal data. Write a runbook that tells who to call and how to switch to a safe fallback.'],
         ['Alert rule', 'The sample checks a week of daily rates against a threshold.', `
daily = [0.02, 0.03, 0.025, 0.04, 0.06, 0.07, 0.05]
threshold = 0.05
print("alert days:", [i + 1 for i, r in enumerate(daily) if r > threshold])
print("failure rate:", 12 / 400)
`]],
        ['Add a rule that alerts after two days in a row above the threshold and run it on the data.', 'It alerts on day 6.'],
        [['12 of 400 sampled answers fail a check. What is the failure rate?', 0.03, 0, '12 / 400', '12 / 400 = 0.03.'],
         ['Why monitor after launch?', 'Behaviour and inputs can change without code changes', 'Models never change', 'It replaces testing', 'Provider updates and new inputs can lower quality.'],
         ['What belongs in a runbook?', 'Who acts and how to switch to a fallback', 'The history of the project', 'The training data', 'It tells people what to do during an incident.']],
        { tools: T, skills: ['Monitoring', 'Incident response'], example: 'A support bot gets worse after a provider update. The daily check shows the failure rate rising from 3% to 8%, and the team switches to the fallback answer while it adjusts the prompt.', resources: { 'llm-zoomcamp': 'See the monitoring module' } }),
    ], [
      proj('safe-agent', 'An agent with limited tools, approvals and a failure report', 'Build a small agent that uses two or three tools, asks for approval before a side effect, logs every step and has a test set of normal and attack cases.', 'Companies need people who can build agents that are useful and safe to run.', ['Agents', 'Security', 'Logging', 'Evaluation'], ['python', 'vscode'],
        ['Choose the task: Define a task such as handling a mailbox of sample messages.', 'Define tools: Write two read tools and one tool with a side effect.', 'Add limits: Use an allow list, a step limit and an approval step for the side effect.', 'Log: Write a log of every step with inputs and results, without personal data.', 'Test: Run 20 normal and 10 attack cases and compute the pass rate and the margin.', 'Report: List the failures and the changes you would make first.'],
        ['The code', 'The test set and results', 'A report of two pages'], 'No attack case triggers the side effect without approval, and the report shows pass rate and margin.',
        [['Limits are enforced in code', 30, 'Allow list, step limit and approval work.'], ['Logging is useful and private', 20, 'Steps can be reconstructed without personal data.'], ['Tests include attacks', 30, 'Ten attack cases with results.'], ['Report is honest', 20, 'Failures and margin are stated.']],
        ['Relying on the prompt alone for safety', 'Logging private data'], ['Add a second agent that reviews actions'], 'Publish the code, the test set and the report.', 'Explain how your design limits the harm of a successful injection.', 'Python and either a real model or a stand-in function that plays scripted decisions.'),
    ]),
  ],
};
