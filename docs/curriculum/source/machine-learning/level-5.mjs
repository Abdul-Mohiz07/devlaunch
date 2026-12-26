export default {
  goal: 'You can run a model as a product: trained by an automatic pipeline, served within a time and cost limit, watched, renewed, and stopped when it harms people.',
  modules: [
    {
      key: 'training-pipeline',
      title: 'Turn a notebook into a training pipeline with tests',
      why: 'A model that only its author can rebuild is a risk, because it must be trained again many times and often without the author.',
      hours: 14,
      after: ['tuning', 'time', 'features'],
      objectives: ['Check incoming data against written rules', 'Make a training run repeatable and prove it', 'Test the behaviour of a model and not only its code', 'Let a gate decide whether a new model may replace the old one'],
      topics: ['Data checks', 'Reproducible training', 'Behaviour tests', 'Model registry', 'Promotion gates', 'Scheduling'],
      terms: {
        'Data contract': 'Written rules for a table: columns, units, limits and the usual number of rows.',
        'Artifact': 'A file that a run produces, such as a model or a report.',
        'Model registry': 'A list of model versions with their origin and their present role.',
        'Champion': 'The model that is in use now.',
        'Challenger': 'A new model that wants to replace the champion.',
        'Gate': 'An automatic check that stops the process when a condition fails.',
        'Idempotent': 'A step that gives the same state when it is started twice.',
      },
      lesson: [
        ['Refuse bad data at the door', [
          'Split the notebook into steps that are started by one command: load, check, build features, train, evaluate, register. Each step reads files and writes files, so a failed step can be repeated alone. Starting it twice must not add rows twice.',
          'The check comes first. Each column has a lowest and a highest value and an allowed share of gaps. The good table gives an empty list. In the second table, somebody changed kilometres to metres and dropped a column, and the program names both faults. Without this step, the training would have run without any error and produced a useless model.',
        ], { lang: 'python', code: `
import pandas as pd
RULES = {"km": (0, 50, 0.05), "dishes": (1, 40, 0.0), "minutes": (3, 180, 0.0)}

def check(table, usual_rows):
    problems = []
    if not 0.5 * usual_rows < len(table) < 2 * usual_rows:
        problems.append(f"{len(table)} rows, usual are {usual_rows}")
    for column, (low, high, gaps) in RULES.items():
        if column not in table:
            problems.append(f"{column}: missing")
            continue
        values = table[column]
        if values.isna().mean() > gaps:
            problems.append(f"{column}: {values.isna().mean():.0%} empty")
        outside = ((values < low) | (values > high)).sum()
        if outside:
            problems.append(f"{column}: {outside} values outside {low} to {high}")
    return problems

good = pd.DataFrame({"km": [2.0, 3.5, 1.2], "dishes": [1, 4, 2], "minutes": [22, 35, 18]})
metres = good.assign(km=good["km"] * 1000)
print(check(good, 3))
print(check(metres.drop(columns="dishes"), 3))
` }],
        ['Same input, same model', [
          'A run should be a function of data, code, settings and seed. The fingerprint below is a short code of 50 predictions. The same seed gives the same fingerprint, another seed gives another one, and saving and loading changes nothing.',
          'The last line is a behaviour test: a higher body mass index should not lower the predicted progress of the illness for this person. Write five to ten such rules for your model, for example "a longer distance never makes the delivery faster". They catch faults that a mean error hides. Never load a joblib or pickle file from an unknown source, because loading it can run any code.',
        ], { lang: 'python', code: `
import hashlib
import io
import joblib
from sklearn.datasets import load_diabetes
from sklearn.ensemble import RandomForestRegressor
X, y = load_diabetes(return_X_y=True)

def train(seed):
    return RandomForestRegressor(50, min_samples_leaf=5, random_state=seed).fit(X, y)

def fingerprint(model):
    return hashlib.sha256(model.predict(X[:50]).round(6).tobytes()).hexdigest()[:8]

one, two, other = train(1), train(1), train(2)
print("same seed:", fingerprint(one) == fingerprint(two))
print("other seed:", fingerprint(one) == fingerprint(other))
memory = io.BytesIO()
joblib.dump(one, memory)
memory.seek(0)
print("after loading:", fingerprint(joblib.load(memory)) == fingerprint(one))
heavier = X[:1].copy()
heavier[0, 2] += 0.05                                  # column 2 is the body mass index
print("behaviour:", bool(one.predict(heavier)[0] >= one.predict(X[:1])[0]))
` }],
        ['The gate: is the challenger really better?', [
          'Both models predict the same new rows. For each row, take the old error minus the new error. Draw these gains again and again with repetition, as in a bootstrap, and look at the middle 90% of the means.',
          'With 200 rows, the interval runs from -0.32 to 0.11 minutes, so the gate stays closed. With 2,000 rows and a larger gain it runs from 0.10 to 0.24, and the gate opens. Add more conditions: no important slice becomes worse, all behaviour tests pass, and the answer time stays within the limit.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)

def gate(old_errors, new_errors):
    gain = old_errors - new_errors                     # same rows for both models
    means = [rng.choice(gain, len(gain)).mean() for _ in range(2000)]
    low, high = np.percentile(means, [5, 95])
    return f"{low:.2f} to {high:.2f}  open: {low > 0}"

old = rng.exponential(6, 2000)                         # minutes of error per order
print("200 rows: ", gate(old[:200], np.abs(old[:200] - 0.15 + rng.normal(0, 2, 200))))
print("2000 rows:", gate(old, np.abs(old - 0.5 + rng.normal(0, 2, 2000))))
` }],
        ['Register, schedule, step back', [
          'Store each model with its data hash, commit, settings, scores and package versions. Give it a role: challenger, champion or archived. The service loads "the champion", never a file name in the code. Stepping back then means changing one entry.',
          'A simple daily timer is enough for most teams. Larger tools such as Airflow or Prefect help when many steps depend on each other. Whatever you use, a failed run must send a message, and the old model simply stays in place.',
        ]],
      ],
      example: 'A weekly training ran for months without a problem, until a supplier sent an empty file. The pipeline trained on yesterday\'s copy, reported success, and nobody noticed for five weeks that the rows were old.',
      resources: {
        'mlops-zoomcamp': 'Follow the parts on experiment tracking and on orchestration, and bring one of your own projects into that form.',
        'mlflow': 'Read about the model registry and compare its versions and aliases with the roles in this lesson.',
      },
      exercises: [
        ['Add a rule to check that the newest date in the table is at most two days old.', 'The story in the example would now stop with a clear message on the first day.'],
        ['Write three behaviour tests for a model of yours: one direction, one input that must not matter, one simple case with a known answer.', 'All three run with pytest, and at least one of them fails for a model trained on shuffled labels.'],
        ['Run the training twice in two fresh environments made from the same requirements file.', 'The fingerprints agree. If not, you found the unfixed seed, the unfixed version or the changed row order.'],
        ['Write a gate that also refuses the challenger when one of four slices becomes worse by more than 5%.', 'A challenger that is better overall but 10% worse on new customers is refused, with the name of the slice in the message.'],
      ],
      tools: ['python', 'git', 'docker-desktop', 'vscode'],
      otherTools: ['pytest', 'MLflow'],
      skills: ['Training pipelines', 'Data validation', 'Model testing', 'Model registry'],
      quiz: [
        { q: 'A training step fails after it has written half of its rows. The timer starts it again. What prevents double rows?', a: ['The step replaces the whole output for that day', 'The step adds its rows and sorts the table afterwards', 'The step waits until the next day before it writes again'], why: 'Replacing the output makes the step idempotent: one start or three starts end in the same state.' },
        { q: 'The interval for the gain of the challenger runs from -0.2 to 1.4 minutes. What does the gate do?', a: ['It keeps the champion and asks for more rows', 'It takes the challenger, because the mean is positive', 'It removes both models and goes back to a fixed rule'], why: 'A gain below zero is still plausible. More evaluation rows will make the interval narrower.' },
        { q: 'A data rule allows 5% gaps. Today 1,840 of 23,000 rows have no distance. What share is that in percent, and does it pass?', n: 8, tol: 0.01, unit: '%', calc: '1840 / 23000 * 100', why: '1,840 / 23,000 = 8%, which is above 5%. The run stops and names the column.' },
        { q: 'Which test would catch a sign error in the feature "days since last order"?', a: ['A behaviour test with one customer who has been away longer', 'A test that the model file is smaller than the allowed size', 'A test that two training runs with one seed are identical'], why: 'Both runs with the wrong sign would be identical. Only a statement about the expected direction shows the fault.' },
        { q: 'Someone sends you a model as a pickle file by mail. What do you do?', a: ['Do not load it, and ask for the training code', 'Load it once on your computer to see what it contains', 'Load it if its size and its name look plausible'], why: 'Loading a pickle file can run hidden commands. Build the model from code and data, or use a format without code.' },
      ],
      projects: ['air-warning'],
      completion: ['One command rebuilds your model from raw data', 'A broken input file stops the run with a message that names the column', 'You scored at least 70% in the assessment'],
      bridge: 'The pipeline delivers a tested model file, and now other programs need its answers in milliseconds.',
    },
    {
      key: 'serving',
      title: 'Serve predictions fast enough and cheap enough',
      why: 'A model earns nothing until its answer arrives in time at the place of the decision, and its running cost must stay below its gain.',
      hours: 15,
      after: ['training-pipeline'],
      objectives: ['Choose between batch and online predictions', 'Build a checked prediction service and pack it in a container', 'Read latency as percentiles and plan for peaks', 'Calculate the cost of a prediction'],
      topics: ['Batch and online serving', 'FastAPI', 'Containers', 'Latency percentiles', 'Queues', 'Running cost', 'Fallbacks'],
      terms: {
        'Batch prediction': 'Calculating many answers at once, for example every night.',
        'Online prediction': 'Calculating one answer at the moment when it is needed.',
        'API': 'An agreed way in which programs send requests to each other.',
        'Latency': 'The time from the request to the answer.',
        'p99': 'The latency that 99% of the requests do not exceed.',
        'Container': 'A package with a program and everything it needs, which runs the same way on every computer.',
        'Shadow mode': 'A new model gets real requests, but its answers are only stored.',
      },
      lesson: [
        ['Does the answer have to be fresh?', [
          'A list of customers to call can be calculated at night and stored in a table. This is batch prediction. It is cheap and easy to repeat. In our test, 20,000 rows in one call cost far less than 1/50 of the time per row of single calls, because each call has a fixed overhead.',
          'A payment needs an answer now, with features from this second. This is online prediction. Choose it only when the input changes within minutes and the decision cannot wait. Mixed forms are common: slow features are prepared at night, and the fast ones arrive with the request.',
        ]],
        ['A service that refuses nonsense', [
          'The class Order describes the allowed input. FastAPI checks each request before your function runs. The normal order gets 25.1 minutes together with the version of the model. Somebody sends metres instead of kilometres, and gets the code 422 with a clear message instead of a crazy prediction.',
          'TestClient calls the service without a network, so these two requests belong in your tests. In real use, load the model once at the start and not for each request. Log the input, the answer, the version and a request number, but no names.',
        ], { lang: 'python', code: `
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

class Order(BaseModel):
    km: float = Field(ge=0, le=50)
    dishes: int = Field(ge=1, le=40)
    rain: bool = False

app = FastAPI()
MODEL = {"version": "2026-03-02", "w": [4.2, 1.5, 6.0], "b": 9.5}

@app.post("/predict")
def predict(order: Order):
    x = [order.km, order.dishes, order.rain]
    minutes = MODEL["b"] + sum(w * v for w, v in zip(MODEL["w"], x))
    return {"minutes": round(minutes, 1), "model": MODEL["version"]}

client = TestClient(app)
print(client.post("/predict", json={"km": 3, "dishes": 2}).json())
answer = client.post("/predict", json={"km": 3000, "dishes": 2})
print(answer.status_code, answer.json()["detail"][0]["msg"])
` }],
        ['Pack it, so that it runs elsewhere', [
          'The container file starts from a small Python image, installs fixed versions, copies the code and the model, and starts the server as a user without special rights. Copy requirements.txt before the code: then Docker reuses the installed packages when only the code has changed.',
        ], { lang: 'dockerfile', code: `
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY service.py model.joblib ./
RUN useradd --create-home runner
USER runner
EXPOSE 8000
CMD ["uvicorn", "service:app", "--host", "0.0.0.0", "--port", "8000"]
` }],
        ['Why 94% busy is too busy', [
          'Each request takes exactly 20 ms of work, and one worker handles them in turn. Requests arrive at random moments. At 10 per second, 99% are done within 48 ms. At 47 per second the worker is 94% busy and still keeps up, but the p99 is 859 ms, because requests queue behind each other.',
          'So plan for the peak hour and keep the workers below about 60% to 70%. Judge a service by p99 and never by the mean. One slow answer in a hundred still means thousands of annoyed people a day.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)

def latency(per_second, work_ms=20, n=200_000):
    arrive = np.cumsum(rng.exponential(1000 / per_second, n))    # random arrivals
    free, total = 0.0, np.empty(n)
    for k, t in enumerate(arrive):
        free = max(free, t) + work_ms                            # one worker
        total[k] = free - t
    return np.percentile(total, [50, 99]).round(0)

for load in [10, 25, 40, 47]:
    print(f"{load} per second, busy {load * 20 / 1000:.0%}, p50 and p99:", latency(load))
` }],
        ['What does one answer cost?', [
          'Six million requests a day are 69 per second on average, and perhaps 280 at the peak. One worker at 60% handles 30 per second, so you need 10. If a worker costs 5 dollars a day, that is 50 dollars for six million answers. A model that is ten times slower costs 500. Ask whether its better score brings more than the extra 450 dollars.',
          'Plan the failure as well: after 100 ms without an answer, the app uses a simple rule. Start a new model in shadow mode, then give it 5% of the traffic, and only then all of it.',
        ]],
      ],
      example: 'A ranking model with a slightly better NDCG made the search page 300 ms slower. In the live test, people bought less than before, and the team went back to the smaller model within a day.',
      resources: {
        'fastapi-tutorial': 'Work through the first steps, request bodies and the numeric checks, then add them to your own service.',
        'mlops-zoomcamp': 'Follow the part on model deployment and compare its web service, streaming and batch versions.',
      },
      exercises: [
        ['Add a health address to the service that returns the model version, and test it with TestClient.', 'GET /health answers with the code 200 and the version, without calculating a prediction.'],
        ['Change the queue program so that two workers share the requests at 47 per second.', 'The p99 falls from 859 ms to well below 100 ms.', 'Keep two values for "free" and always use the smaller one.'],
        ['Measure your own model: 1,000 single predictions, then one call with 1,000 rows. Report p50, p99 and the time per row.', 'The single calls are many times slower per row, and your table names the computer.'],
        ['Build the container, start it, and send one good and one bad request with Postman or curl.', 'You see one prediction and one answer with the code 422, and the container does not run as root.', 'docker build -t eta . and docker run -p 8000:8000 eta'],
      ],
      tools: ['python', 'docker-desktop', 'postman', 'git'],
      otherTools: ['FastAPI'],
      skills: ['Model serving', 'FastAPI', 'Docker', 'Latency and capacity', 'Cost estimates'],
      quiz: [
        { q: 'A service gets 180 requests per second at the peak. One worker needs 25 ms per request and should be at most 60% busy. How many workers do you need?', n: 8, tol: 0, calc: 'ceil(180 / (0.6 * 1000 / 25))', why: 'One worker handles 40 per second at full load and 24 at 60%. 180 / 24 = 7.5, so 8 workers.' },
        { q: 'A shop sends a discount mail each Monday, based on a churn score. How do you serve the score?', a: ['As a batch job on Sunday night', 'As an online service with a p99 below 50 ms', 'As a stream that updates each score after every click'], why: 'The decision is made once a week for everybody. A nightly table is cheaper and easier to check and repeat.' },
        { q: 'The mean latency is 30 ms and the p99 is 900 ms. What does this tell you?', a: ['Most answers are fast, and 1 in 100 is very slow', 'The service is fast, because the mean is what counts', 'Nearly all users have to wait for almost a second'], why: 'The mean hides the tail. Look for queues, cold starts or a slow feature lookup.' },
        { q: 'The feature database does not answer. What should the payment service do?', a: ['Use a simple rule after a short time limit and log it', 'Wait until the database is back, so that the score is exact', 'Accept every payment, because no score is available'], why: 'The shop needs an answer now. A planned fallback keeps the business running with a known, limited risk.' },
        { q: 'What does shadow mode show you before any customer sees the new model?', a: ['Its speed and its answers on real requests', 'How customers react to the new answers', 'How much more money the new model earns'], why: 'The answers are only stored, so nobody can react. For the reaction you need a small share of live traffic.' },
      ],
      projects: ['score-service', 'air-warning'],
      completion: ['Your service runs in a container and refuses impossible input', 'You can say its p99 and its cost for 1,000 predictions', 'You scored at least 70% in the assessment'],
      bridge: 'The service answers quickly today, but the world behind it changes, and the model does not notice by itself.',
      replaces: ['ml-m4'],
    },
    {
      key: 'monitoring',
      title: 'Watch a live model and decide when to retrain',
      why: 'Software fails with an error message, but a model fails with a confident wrong answer, so somebody has to measure it continuously.',
      hours: 14,
      after: ['serving', 'time'],
      objectives: ['Monitor service, inputs, predictions and results separately', 'Calculate and interpret a drift score', 'Explain why drift and damage are different things', 'Choose a window and a rhythm for retraining by backtest'],
      topics: ['Four layers of monitoring', 'Population stability index', 'Data drift and concept drift', 'Late labels', 'Retraining windows', 'Incidents'],
      terms: {
        'Data drift': 'The inputs change, for example more long trips than before.',
        'Concept drift': 'The relation between input and answer changes.',
        'PSI': 'Population stability index: a number for the difference between two distributions.',
        'Label delay': 'The time until the true answer is known.',
        'Alert': 'A message that asks a person to act now.',
        'Runbook': 'Short written steps for a known kind of trouble.',
      },
      lesson: [
        ['Four layers, from fast to slow', [
          'Layer one is the service: errors, p99, share of fallbacks. You see a problem within minutes. Layer two is the input: gaps, unknown categories, moved distributions. Layer three is the predictions: their mean and their spread. These need hours.',
          'Layer four is the only real proof: predictions compared with true results. A delivery time is known after an hour, card fraud after weeks, a loan after a year. The longer the delay, the more you depend on the first three layers. Store each prediction with its number and version, so that you can join the truth later.',
        ]],
        ['Measure how far an input has moved', [
          'PSI cuts the training values into ten equal groups and compares the shares with those of this week. A common rule of thumb says: below 0.1 calm, 0.1 to 0.25 worth a look, above 0.25 a clear change.',
          'A normal week gives 0.00. Trips that are 30% longer give 0.25. A supplier who suddenly sends metres gives 8.28. But 60 normal trips give 0.23 as well, only because the sample is small. Use thousands of rows, or compare with the PSI of earlier normal weeks of the same size. With 200 features and a strict limit, you would get a false alarm every day, so watch the ten most important ones.',
        ], { lang: 'python', code: `
import numpy as np
def psi(old, new, bins=10):
    edges = np.quantile(old, np.linspace(0, 1, bins + 1)[1:-1])
    a = np.bincount(np.searchsorted(edges, old), minlength=bins) / len(old)
    b = np.bincount(np.searchsorted(edges, new), minlength=bins) / len(new)
    a, b = np.maximum(a, 1e-4), np.maximum(b, 1e-4)      # no division by zero
    return ((b - a) * np.log(b / a)).sum()

rng = np.random.default_rng(0)
train = rng.gamma(4, 1.0, 20_000)                        # distance in km
for name, week in [("normal week", rng.gamma(4, 1.0, 3000)),
                   ("longer trips", rng.gamma(4, 1.3, 3000)),
                   ("metres", rng.gamma(4, 1.0, 3000) * 1000),
                   ("only 60 trips", rng.gamma(4, 1.0, 60))]:
    print(f"{name:13} PSI {psi(train, week):.2f}")
` }],
        ['Moved inputs may be harmless, and the reverse', [
          'In week two all inputs have moved from 5 to 8, and any drift alarm would ring. The error is 0.80, as good as before, because the learned relation still holds. In week three the inputs look exactly the same as in training, but the relation has changed. The error jumps from 0.82 to 4.01, and no input monitor can see it.',
          'The first case is data drift, the second concept drift. So an input alarm is a question, not a verdict. If labels come late, let people check a small random sample each week. It costs money, and it is often the only honest number that you have.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(0)

def week(centre, slope):
    x = rng.normal(centre, 1, 2000)
    return x.reshape(-1, 1), 10 + slope * x + rng.normal(0, 1, 2000)

model = LinearRegression().fit(*week(5, 2.0))
for name, centre, slope in [("as before", 5, 2.0), ("inputs moved", 8, 2.0),
                            ("relation changed", 5, 2.8)]:
    X, y = week(centre, slope)
    print(f"{name:17} mean input {X.mean():.1f}  error {abs(model.predict(X) - y).mean():.2f}")
` }],
        ['How often, and with how much past?', [
          'Replay the past to decide. In this simulation the relation changes in week 30. A model that is never renewed has a mean error of 6.17. Training every 4 weeks on all data gives 4.64, because old weeks keep teaching the old relation. With the last 8 weeks only, the error is 2.40.',
          'A short window adapts quickly but knows less and forgets the last winter. Test several windows with your own history. Every retraining still passes the gate, since a new model from broken data is worse than an old one.',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import Ridge
rng = np.random.default_rng(0)
weeks, data = 60, []
for w in range(weeks):
    x = rng.uniform(0, 10, 300)
    slope = 2 if w < 30 else 3.5                         # the relation changes once
    data.append((x.reshape(-1, 1), 5 + slope * x + rng.normal(0, 2, 300)))

def replay(window, every):
    errors = []
    for w in range(20, weeks):
        if (w - 20) % every == 0:
            use = data[max(0, w - window):w]
            X, y = np.vstack([a for a, _ in use]), np.concatenate([b for _, b in use])
            model = Ridge().fit(X, y)
        X, y = data[w]
        errors.append(abs(model.predict(X) - y).mean())
    return f"{np.mean(errors):.2f}"

print("never again:", replay(20, 999))
print("every 4 weeks, all data:", replay(60, 4))
print("every 4 weeks, last 8 weeks:", replay(8, 4))
` }],
        ['When the alarm rings', [
          'Write a runbook before the first incident. Step one: is a unit, a source or a release new? Most sudden changes are data faults, and retraining would teach the fault to the model. Step two: go back to the last good version or to the rule. Step three: repair and replay the damaged days. Step four: add the test that would have caught it.',
        ]],
      ],
      example: 'An arrival-time model became 5 minutes too optimistic overnight. The cause was not traffic: a new phone app sent the time in another time zone, and the old model was back after ten minutes, because the runbook began with "what was released today?".',
      resources: {
        'evidently': 'Read how its data drift reports choose a test for each column, and create one report for two of your own months.',
        'mlops-zoomcamp': 'Follow the part on model monitoring and build one small dashboard.',
      },
      exercises: [
        ['Calculate by hand the PSI part of one group whose share rises from 10% to 20%.', '(0.20 - 0.10) x ln(2) = 0.069.'],
        ['Draw 60 normal trips 500 times and look at the spread of the PSI.', 'You find a limit for samples of 60 that only 1 in 20 normal weeks exceeds, and it is far above 0.1.'],
        ['Add windows of 2, 16 and 30 weeks to the replay, and a second change in week 45.', 'Your table names the best window for this history, and one sentence says why another history could prefer a longer one.'],
        ['Write a runbook of one page for "the mean prediction rose by 30% since yesterday".', 'It names who acts, the first three checks in order, how to step back, and when the incident is closed.'],
      ],
      tools: ['python', 'jupyterlab', 'postgresql'],
      otherTools: ['Evidently', 'Grafana'],
      skills: ['Model monitoring', 'Drift detection', 'Retraining strategy', 'Incident response'],
      quiz: [
        { q: 'The PSI of an important input is 0.9 since this morning. What do you do first?', a: ['Compare the raw values and the latest releases', 'Start a retraining with the data of this morning', 'Raise the limit, because the alarm disturbs the team'], why: 'A jump within hours usually has a technical cause. Retraining would teach the model the fault.' },
        { q: 'All input monitors are calm, but the weekly sample of true results is much worse. What is likely?', a: ['The relation between input and answer has changed', 'The input monitors are set far too strictly for this model', 'The weekly sample must be wrong, because inputs are calm'], why: 'This is concept drift. New competitors, laws or habits can change the outcome for the same inputs.' },
        { q: 'A group had a share of 0.20 in training and has 0.10 now. What does it add to the PSI?', n: 0.0693, tol: 0.0005, calc: '(0.10 - 0.20) * log(0.10 / 0.20)', why: '(-0.10) x ln(0.5) = 0.0693. Falling and rising shares both add a positive amount.' },
        { q: 'A loan model gets its true labels after 12 months. What helps you in month two?', a: ['Early signs, such as a missed first payment', 'The accuracy on the training data of last year', 'Nothing, so monitoring starts after a year'], why: 'Early signs are weaker labels but arrive in time. Together with input checks they warn you months earlier.' },
        { q: 'Demand has a strong yearly pattern. A team trains on the last 6 weeks only. Which risk do you name?', a: ['The model has never seen the coming season', 'The model adapts too slowly to new habits of the customers', 'The model needs more memory than with all the data'], why: 'Short windows adapt fast and forget. Keep last year in the data, perhaps with a lower weight.' },
      ],
      projects: ['air-warning', 'score-service'],
      completion: ['You have limits that come from normal weeks and not from a blog', 'Your runbook was tried once with a fault that somebody else caused on purpose', 'You scored at least 70% in the assessment'],
      bridge: 'You can keep a model correct on average; the last question is whether it is right for each group of people it judges.',
    },
    {
      key: 'people',
      title: 'Judge a model that decides about people',
      why: 'Loans, jobs, prices and controls change lives, and the engineer is often the only person who can see whom the model fails.',
      hours: 12,
      after: ['why-wrong', 'rare-cases', 'monitoring'],
      objectives: ['Compare error rates between groups with enough data', 'Explain why fairness measures can contradict each other', 'Find features that stand in for a protected attribute', 'Write a model card with limits and a way to appeal'],
      topics: ['Group error rates', 'Conflicting fairness goals', 'Proxy features', 'Biased labels', 'Model cards', 'Human review'],
      terms: {
        'Protected attribute': 'A property such as sex, religion or disability that the law often forbids as a reason.',
        'Proxy': 'A harmless-looking feature that reveals a protected attribute.',
        'Equal opportunity': 'People who would pay back are accepted at the same rate in each group.',
        'Demographic parity': 'Each group is accepted at the same rate, whatever the outcome is.',
        'Model card': 'A short document about purpose, data, results, limits and responsible people.',
        'Appeal': 'The right and the way to have a decision checked by a person.',
      },
      lesson: [
        ['A perfect score, and still an open question', [
          'This simulation gives the bank something that no real bank has: the exact risk of every person. Everybody below 15% risk is accepted, whatever the group. Among the accepted, 8% and 9% do not pay back, so the score means the same in both groups.',
          'Yet 54% of the reliable people in group B are refused, against 29% in group A. The reason is that risks in B are higher on average, so more good payers stand above the limit. You can have equal meaning of the score or equal chances for good payers. When the groups differ in their base rate, you usually cannot have both.',
          'No code can choose between them. It is a decision about values and law, and it belongs to people who carry the responsibility. Your job is to put these numbers on the table.',
        ], { lang: 'python', code: `
import numpy as np
rng = np.random.default_rng(0)
n = 100_000
group = rng.integers(0, 2, n)
risk = rng.beta(2, np.where(group == 0, 14, 8))         # true chance of a default
default = rng.random(n) < risk
accept = risk < 0.15                                    # one limit for everybody
for g in (0, 1):
    m = group == g
    good = m & ~default
    print("AB"[g], f"defaults {default[m].mean():.0%}, accepted {accept[m].mean():.0%},",
          f"good payers refused {(~accept[good]).mean():.0%},",
          f"defaults among accepted {default[m & accept].mean():.0%}")
` }],
        ['Deleting the column does not help', [
          'A team removes the group from the table and calls the model fair. But 90% of each group live in one of two districts, and incomes differ a little. From these two harmless columns, a small model guesses the group with a ROC AUC of 0.92. The information is still there. It is only harder to see.',
          'So keep the attribute apart, where the law allows it, and use it only for testing. Without it you cannot measure anything. Try the same guess on your own features and look at the strongest ones. Ask for each: does it describe the risk, or only the group?',
        ], { lang: 'python', code: `
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(0)
n = 20_000
group = rng.integers(0, 2, n)
district = (group + (rng.random(n) < 0.1)) % 2          # 90% live in "their" district
income = rng.normal(50 - 5 * group, 10, n)
X = np.column_stack([district, income])
model = LogisticRegression().fit(X[:10_000], group[:10_000])
p = model.predict_proba(X[10_000:])[:, 1]
print("group guessed from district and income:", round(roc_auc_score(group[10_000:], p), 2))
` }],
        ['The label may carry the old injustice', [
          'If a company promoted few women, a model trained on "was promoted" learns this habit and calls it talent. If police search one area more often, more finds are recorded there. Better algorithms do not repair such labels. Change the target, collect data in another way, or do not build the model.',
          'Refused people are missing too: nobody knows whether they would have paid. Some lenders accept a small random share near the limit in order to learn this. That costs money and gives honest data.',
        ]],
        ['Write down what it is for', [
          'A model card has one or two pages: purpose, forbidden uses, data and period, results for each group with the number of people, known weaknesses, the responsible person and the date of the next check. Report small groups with intervals, because 3 of 20 can be chance.',
          'Decide who can stop the model, how a person learns the main reasons, and who reads an appeal. A person who must decide 200 cases an hour does not really review them. Laws differ between countries and change, and many treat credit, work and health as sensitive uses. Ask a lawyer early, and never invent the legal answer yourself.',
        ]],
      ],
      example: 'A hospital group used past costs as a sign of future illness. Patients who had received less care in the past had lower costs, so the model placed them behind equally ill people. A better label repaired much of it.',
      resources: {
        'molnar-iml': 'Read the parts on counterfactual explanations and think about what a refused person could do with one.',
        'ms-ml': 'Return to the lesson on fairness and compare its harms with the numbers of this module.',
      },
      exercises: [
        ['In the first program, give group B its own limit so that as many good payers are refused as in group A. Then look at the defaults among the accepted.', 'With a higher limit for B, the refusals agree near 29%, and the defaults among accepted people in B rise clearly above those in A. You wrote one sentence about who gains and who pays.', 'Take the 71% quantile of the risks of the good payers in B.'],
        ['Predict a protected attribute from the features of one of your projects.', 'You report the ROC AUC and the two features that reveal most, and decide for each whether it stays.'],
        ['Write a model card for a finished project with at least one forbidden use.', 'Another person can say after two minutes of reading for whom the model was not tested.'],
        ['Calculate a 95% interval for an error of 3 in 20 and for one of 150 in 1,000, by bootstrap.', 'Both have the same share of 15%. The first interval reaches from about 0 to 30%, the second from about 13% to 17%.'],
      ],
      tools: ['python', 'jupyterlab'],
      skills: ['Fairness testing', 'Model documentation', 'Risk assessment', 'Responsible decisions'],
      quiz: [
        { q: 'Of 400 reliable applicants in group B, 260 were accepted. In group A it was 720 of 900. How large is the gap in percentage points?', n: 15, tol: 0.01, calc: '(720 / 900 - 260 / 400) * 100', why: '80% minus 65% is 15 points. This compares only reliable people, so it is the gap in equal opportunity.' },
        { q: 'A colleague says: "The model is fair, because sex is not in the table." What do you answer?', a: ['Other columns may reveal it, so we must test', 'Right, a model cannot use what it does not get', 'Then we should add it, and the model becomes fair'], why: 'Purchases, first names or part-time work can stand in for the missing column. Only a test by group shows the effect.' },
        { q: 'The error for a group of 18 people is 33%, and 20% for all others. What do you report?', a: ['The value with its interval and a plan for more data', 'A proven disadvantage of the group by 13 points', 'Nothing, because groups below 100 people do not count'], why: 'Six of 18 can be chance, and it can also be a real problem. Hiding the group would be as wrong as claiming proof.' },
        { q: 'The base rates of two groups differ. The score is equally well calibrated in both, with one limit. What must you expect?', a: ['Different refusal rates for good payers', 'The same rates of all kinds of mistakes', 'An error in the calculation of one group'], why: 'With different base rates, equal calibration and equal error rates cannot in general hold together. Someone must choose and give reasons.' },
        { q: 'A company wants to sort applications with a model trained on its hires of the last ten years. What is your main concern?', a: ['The label repeats earlier decisions, not later success', 'Ten years of data are too many for this kind of model', 'The model will be too slow for a large number of files'], why: '"Was hired" records what managers preferred. Without a better target, the model automates their habits.' },
      ],
      projects: ['credit-audit'],
      completion: ['You tested a model by group and reported the size of each group', 'Your model card names a responsible person and a way to appeal', 'You scored at least 70% in the assessment'],
      bridge: 'You have the whole chain from question to responsible operation; the final project joins all parts over twelve simulated months.',
    },
  ],
  projects: [
    {
      key: 'credit-audit',
      title: 'Audit a credit model for groups, reasons and harm',
      hours: 24,
      problem: 'A lender plans to use a default model and asks for an independent check. Build a plausible model yourself, test its probabilities and its errors for each group, look for proxies, and recommend whether and under which conditions it may be used.',
      useCase: 'Banks, insurers and public offices need such audits before and during the use of a model that decides about people.',
      skills: ['Fairness testing', 'Calibration', 'Interpretability', 'Report writing'],
      tools: ['python', 'jupyterlab', 'git'],
      otherTools: ['shap'],
      materials: 'The Default of Credit Card Clients data of the UCI Machine Learning Repository, free: 30,000 customers in Taiwan in 2005 with limit, sex, education, marital status, age, six months of bills and payments, and whether they defaulted in the next month (about 22%). The file has about 5 MB.',
      requires: ['people', 'why-wrong', 'rare-cases'],
      steps: [
        ['Write the assignment', 'State the decision, who is affected, what a wrong refusal and a wrong acceptance cost, and which groups you will compare. Keep sex, age and marital status out of the features.'],
        ['Build the model to be audited', 'Train a boosted model with a time budget of two hours, calibrate it, and freeze it with a fingerprint. From now on you are the auditor and do not change it.'],
        ['Check the data', 'Find codes that the description does not explain, for example in education and marital status, and say how many people they concern.'],
        ['Measure by group', 'For sex, three age bands and education, report size, default rate, calibration, refusal of good payers and missed defaults, all with bootstrap intervals.'],
        ['Search for proxies', 'Predict sex and age band from the features. List the strongest hints and test what happens to accuracy and gaps when they are removed.'],
        ['Explain ten people', 'Calculate Shapley values for ten refused people near the limit. Write for three of them a reason in plain words that is true and useful.'],
        ['Compare three policies', 'One limit for everybody, equal refusal of good payers, and a zone near the limit that a person decides. Report money, gaps and the number of cases for review.'],
        ['Give your verdict', 'Write a model card and a letter of one page: use, use with conditions, or do not use. Name what you could not test.'],
      ],
      deliverables: ['The frozen model with its fingerprint', 'A table by group with sizes and intervals', 'A comparison of three policies', 'A model card and the one-page letter'],
      expected: 'The payment status of the last months dominates all other features. Default rates and calibration differ somewhat between groups, and some gaps have intervals that include zero. The three policies differ visibly in money and in gaps, and your letter says which conflict the lender must decide.',
      rubric: [
        ['Measurements', 30, 'Four rates for each group with size and interval, and no conclusion from groups that are too small'],
        ['Proxies and reasons', 25, 'The guess of protected attributes is measured, and the reasons agree with the model'],
        ['Policies', 25, 'Three policies are compared on the same test people, in money and in gaps'],
        ['Verdict', 20, 'The letter is clear for a reader without technical knowledge and names the limits of the audit'],
      ],
      mistakes: ['Improving the model during the audit: freeze it first, and note wishes in a separate list', 'Calling a gap unfair or fair without its interval: calculate it before you write the sentence', 'Writing "because of your age" when age is not a feature: explain only what the model uses'],
      extensions: ['Repeat the audit with a model trained on only 2,000 people and compare the gaps', 'Let two people decide the review zone with and without the score, and compare their answers'],
      documentation: 'Keep an audit log with date, question, command and result, so that another auditor can repeat each number.',
      portfolio: 'The letter is the piece to show. Few candidates can write a clear verdict about a model.',
      interview: 'Explain the conflict between equal calibration and equal chances with your own numbers, and say who decided what.',
      safety: 'The data is public and anonymous. The audit is an exercise and no legal opinion. Real credit decisions need legal and professional review.',
    },
    {
      key: 'score-service',
      title: 'Put a fraud scorer behind an API with a time limit',
      hours: 30,
      problem: 'The payment team wants your fraud model as a service that answers 99 of 100 requests within 50 ms at 50 requests per second on one laptop. Build it, pack it, break it on purpose, and state what it would cost to run.',
      useCase: 'Every online model, from fraud checks to arrival times, has to pass such a load and failure test before customers depend on it.',
      skills: ['FastAPI', 'Docker', 'Load testing', 'Failure planning', 'Cost estimates'],
      tools: ['python', 'docker-desktop', 'git', 'postman', 'postgresql'],
      otherTools: ['FastAPI', 'pytest', 'A load tool such as Locust or k6'],
      materials: 'Your boosted model from the fraud project, or any own model with at least 10 features. Docker Desktop, a laptop with 8 GB of memory (16 GB is more comfortable) and the free load tool.',
      requires: ['serving', 'training-pipeline', 'monitoring'],
      steps: [
        ['Write the agreement', 'Define on one page the request, the answer, the error codes, the limit of 50 ms at p99, and what happens when the limit is missed.'],
        ['Build the service', 'Load the champion once at the start. Offer /predict, /health and /version. Refuse missing, unknown and impossible values with a clear message.'],
        ['Test the contract', 'Write at least ten tests, among them a gap, a text in a number field, an extra field, and equality of the service answer with the offline prediction for 100 rows.'],
        ['Pack it', 'Build an image with fixed versions that runs without root rights. Note its size and find the largest part of it.'],
        ['Store the predictions', 'Write request number, time, version, inputs and score into PostgreSQL without slowing down the answer, for example from a queue in the background.'],
        ['Load it', 'Raise the load from 10 to 200 requests per second in steps of two minutes. Draw p50, p99 and the error rate, and find the point where the queue begins.'],
        ['Make it faster', 'Find the slowest part with a profiler. Try fewer trees, plain arrays instead of data frames, and more workers. Measure the loss in average precision for each gain in time.'],
        ['Break it', 'Stop the database, send a wrong model file, and send ten times the load. The service must answer with the fallback or a clean error, and recover without help.'],
        ['Release in steps', 'Run a second model version in shadow mode, compare its answers, then send it 10% of the requests, and practise going back.'],
      ],
      deliverables: ['A repository with service, tests and image recipe', 'A load report with curves for p50 and p99', 'A table of speed against quality', 'A runbook of one page and a cost estimate for 5 million requests a day'],
      expected: 'The first version often misses the limit at 50 requests per second, because building a data frame for each request costs more than the model itself. After two or three changes, the p99 is below 50 ms. The report shows a sharp bend in the curve when the workers get close to full load.',
      rubric: [
        ['Contract and tests', 25, 'Ten or more tests pass, and the online answers equal the offline ones'],
        ['Speed', 30, 'The p99 is measured under load for at least 10 minutes, before and after the changes'],
        ['Failure behaviour', 25, 'All three planned failures end in a fallback or a clean error, and recovery is shown'],
        ['Operation', 20, 'Versions, shadow run, way back and cost are documented'],
      ],
      mistakes: ['Running the load tool and the service on the same core: the tool then slows down what it measures, so limit the cores of the container', 'Loading the model in the request function: each answer then pays for reading the file', 'Reporting the mean latency: it can look perfect while the p99 is ten times over the limit'],
      extensions: ['Export the model to ONNX and compare speed and equality of the answers', 'Add a small dashboard with p99, error rate and mean score'],
      documentation: 'The README starts the service with one command and shows one good and one bad request.',
      portfolio: 'Show the latency curve before and after with the name of the change that caused each step.',
      interview: 'Tell how you found the slowest part, and why you accepted or refused a faster model with a lower score.',
      safety: 'Send load only to your own machine. A load test against a foreign service is an attack.',
    },
    {
      key: 'air-warning',
      title: 'Run an air pollution warning for twelve simulated months',
      hours: 60,
      problem: 'A school network wants a warning at 18:00 when the air of the next day will be unhealthy. Build the whole system from raw data to a daily message, then live through one year month by month with new data, faults that you do not know in advance, retraining decisions and a monthly report.',
      useCase: 'Cities, hospitals and schools act on such warnings, and the same operating cycle runs behind demand, risk and maintenance models.',
      skills: ['End-to-end ML', 'Time-aware validation', 'Pipelines', 'Serving', 'Monitoring', 'Retraining', 'Communication'],
      tools: ['python', 'git', 'docker-desktop', 'postgresql', 'vscode'],
      otherTools: ['MLflow', 'FastAPI', 'Evidently', 'pytest'],
      materials: 'The Beijing PM2.5 data of the UCI Machine Learning Repository, free: 43,824 hours from 2010 to 2014 with fine dust, dew point, temperature, pressure, wind, snow and rain. The dust value is missing in about 2,000 hours. About 2 MB. A normal laptop is enough. If your own city publishes several years of hourly values, you may use them.',
      requires: ['training-pipeline', 'serving', 'monitoring', 'people', 'time'],
      steps: [
        ['Agree on the task', 'A day is unhealthy when its mean PM2.5 is above 150 micrograms per cubic metre. Write down who acts, what a missed day and a false alarm cost, the main metric and the smallest useful gain over "tomorrow is like today".'],
        ['Build the deliveries', 'Cut the file into 2010 to 2012 for training, 2013 for choices, and 12 monthly files for 2014. Lock the 12 files away. They arrive one after the other.'],
        ['Build the pipeline', 'Write the steps load, check, features, train, evaluate and register with one command. Features use only hours up to 18:00, and a test proves it.'],
        ['Choose the model', 'Compare the simple rule, logistic regression and boosting in a monthly backtest over 2013. Calibrate, and derive the warning limit from the costs.'],
        ['Serve it', 'A batch job writes the daily warning into a table, and a small API shows the latest one with its probability, version and main reason.'],
        ['Let somebody plant faults', 'Ask a friend to change three of the 12 files in secret, for example wind in another unit, a week of frozen sensor values, or hours shifted by one time zone. Without a helper, write a program that chooses at random.'],
        ['Live through the year', 'Process one month at a time in order. Before you open the next, write the report: checks, drift, warnings, misses, and your decision to keep, retrain, step back or stop.'],
        ['Compare the strategies', 'Afterwards replay the year with three plans: never retrain, retrain monthly on all data, retrain when the gate says so. Compare quality and effort.'],
        ['Hand it over', 'Give the repository to another person. This person must start the system, process one month and answer three questions with your documents only. Repair what was unclear.'],
      ],
      deliverables: ['A repository that rebuilds everything with one command', 'Twelve monthly reports of at most one page, dated before the next month was opened', 'An incident log for the planted faults: found or missed, and after how many days', 'A model card, a runbook and a final report of three pages'],
      expected: 'The rule "tomorrow is like today" is a serious opponent. A good model beats it by finding more changes of weather, mainly through wind and pressure. Quality differs between winter and summer. Unit changes are found on the day of arrival by the data checks, while frozen values need a check that you may only invent after the first miss.',
      rubric: [
        ['System', 30, 'One command rebuilds data, model and service, and all tests pass on a second computer'],
        ['Honest operation', 30, 'The reports were written month by month, as the Git history shows, and wrong decisions were not removed'],
        ['Quality', 20, 'The model is compared with the simple rule in every month, with calibration and costs'],
        ['Handover', 20, 'Another person processed a month without help, and the changes that followed are documented'],
      ],
      mistakes: ['Looking at the year 2014 while building the features: the simulation is then worthless, so lock the files with a script', 'Retraining on a month with a planted fault: check the data before each training', 'Filling long gaps in the dust values with the mean: mark the day as unknown and count it separately'],
      extensions: ['Predict the mean dust value with an interval and derive the warning from it', 'Add a second city and test whether one shared model beats two separate ones'],
      documentation: 'Beside the code, keep a decision log with date, options, choice and reason. It becomes the most useful file of the project.',
      portfolio: 'Lead with a time line of the twelve months: warnings, misses, faults, decisions. Link to one monthly report that describes a bad month.',
      interview: 'Tell the story of the worst month: what you saw first, what you believed wrongly, how you found the cause, and what you changed.',
      safety: 'This is a learning project. Do not present its warnings as official. For health decisions, refer to the public air quality service of the city.',
    },
  ],
};
