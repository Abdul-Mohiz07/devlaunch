import { m, proj, lvl, nr } from '../_h.mjs';
export default {
  index: {
    introduction: ['The Internet of Things connects physical devices to software: a soil sensor in a field, a meter in a building, a pump in a factory. The value comes from the whole chain, which runs from sensor to network, to a backend, to a dashboard or an alarm, and each link has limits in power, range, cost and security.', 'You learn the architecture first, then sensors and small computers, the networks that devices use, the MQTT messaging protocol, data formats, gateways and edge processing, storage of time series, dashboards and alarms, device identity and updates, security and privacy, power budgets, fleets, industrial and agricultural uses and the business case. Every project can be built with simulated devices. So no hardware is required.'],
    whoFor: 'Learners who want to build connected products, developers who move toward devices, and students of electronics or software who want a full-chain project.',
    prerequisites: 'Basic programming in Python. Some electronics helps and is explained.',
    start: 'Begin with "From sensor to user". If you already know MQTT, take the placement check.',
    equipment: 'A computer with 8 to 16 GB of memory. Python is enough for all samples. A low-cost board and sensors are useful but optional. Never connect mains-powered equipment to a project without qualified supervision.',
    careers: [
      { title: 'IoT engineer', stage: 'entry', does: 'Builds the chain from device to dashboard and keeps it running. Reachable after the Intermediate level.', skills: ['MQTT', 'Python', 'Time series', 'Dashboards'], tools: ['python', 'docker-desktop'], interview: ['How would you design telemetry for ten thousand sensors?', 'What happens when a device goes offline?'] },
      { title: 'Edge systems developer', stage: 'middle', does: 'Runs logic on gateways and small computers close to the devices. Reachable after the Advanced level.', skills: ['Edge processing', 'Containers', 'Reliability'], tools: ['docker-desktop', 'python'], interview: ['What do you process at the edge and what in the cloud?'] },
      { title: 'Connected devices engineer', stage: 'entry', does: 'Works on firmware, connectivity and updates of products. Reachable after the Advanced level.', skills: ['Firmware', 'Security', 'Power budgets'], tools: ['python', 'vscode'], interview: ['How do you update a fleet safely?'] },
    ],
    career: { overview: 'IoT work appears in agriculture, energy, buildings, logistics, health devices and industry. Employers value people who can show a complete chain with honest numbers on power, data volume and failure handling. No certification is listed here, because work samples count more: a repository with a simulated fleet, a dashboard and a security note is strong evidence.', entryRoutes: ['Publish a simulated fleet project with MQTT, storage and a dashboard', 'Move from embedded, backend or data work toward connected products', 'Contribute to open-source IoT tools and documentation', 'Join a university or maker project that deploys real sensors'], portfolio: ['A simulated sensor fleet with a broker, storage and dashboard', 'A power and data budget for a battery sensor', 'A security and update plan for a device fleet'], certifications: [] },
    readiness: ['I can draw the architecture from sensor to user', 'I can compute a battery life and a data volume', 'I can choose a radio technology by range and power', 'I can design MQTT topics and choose a quality of service', 'I can store and query time series data', 'I can set an alarm rule that avoids false alarms', 'I can describe device identity and a safe update', 'I can write a cost and risk note for a project'],
    specializations: ['Industrial IoT', 'Smart agriculture', 'Smart buildings', 'Edge machine learning'],
  },
  levels: [
    lvl('You can describe the chain from sensor to user and its main limits.', [
      m('sensor-to-user', 'From sensor to user', 'A connected product has several layers, and a problem in any of them breaks the whole.', ['Name the layers of an IoT system', 'Follow one reading through the chain', 'Estimate the data volume'], { 'Telemetry': 'Measurements sent from a device to a system.', 'Gateway': 'A device that connects local devices to a wider network.', 'Backend': 'The servers that receive, store and process data.' },
        'A typical chain has a sensor, a small computer, a network link, sometimes a gateway, a message broker, storage, processing and an interface for people. Each reading takes a path through all of them, and each link can fail or delay it. Start by estimating the data volume: a message of 50 bytes every 10 seconds from 1,000 devices makes about 430 megabytes per day, which decides the choice of network and storage.', 'The sample computes data volume for a fleet.',
        `
devices, msg_bytes, every_s = 1000, 50, 10
per_day = devices * msg_bytes * 86400 / every_s
print("messages per day:", devices * 86400 // every_s, "| MB per day:", round(per_day / 1e6), "| GB per year:", round(per_day * 365 / 1e9, 1))
`, ['Draw the chain for a plant watering system and mark where each failure would be noticed.', 'Every layer has a check.'],
        [['1,000 devices send a message every 10 seconds. How many messages per day?', 8640000, 0, '1000 * 86400 / 10', 'Devices times messages per day.'], ['50 bytes times 8,640,000 messages is how many MB?', 432, 0, '50 * 8640000 / 1e6', 'Bytes divided by one million.'], ['What is a gateway?', 'A device that connects local devices to a network', 'A kind of sensor', 'A database', 'It bridges local radios and the internet.']],
        { tools: ['python'], skills: ['IoT architecture', 'Data estimation'], example: 'A team plans to send full-resolution data every second from every device and finds that the mobile data cost is ten times the product price.', resources: { 'ms-iot': 'Start the IoT for Beginners lessons', 'raspberrypi-docs': 'See small computers used as gateways' }, replaces: ['internet-of-things-m1'] }),
      m('sensors-boards', 'Sensors and small computers', 'The choice of sensor and board decides accuracy, cost and power use.', ['Name common sensor types and outputs', 'Compare microcontrollers and small computers', 'Read sensor accuracy figures'], { 'Accuracy': 'How close a reading is to the true value.', 'Resolution': 'The smallest change that a sensor can report.', 'Microcontroller': 'A small chip with built-in memory for dedicated tasks.' },
        'Sensors give analog voltages or digital data over buses, and each has an accuracy and a range. A low-cost temperature sensor may be accurate to half a degree, and a soil moisture sensor needs calibration for each soil. A microcontroller sleeps on tiny current and starts fast, and a small computer runs Linux and costs more energy. Choose the smallest device that does the job.', 'The sample checks if a sensor accuracy meets a requirement.',
        `
need_c = 0.5
sensors = {"cheap analog": 2.0, "digital I2C": 0.5, "precision": 0.1}
for n, acc in sensors.items(): print(n, "accuracy +-", acc, "C ->", "meets" if acc <= need_c else "too coarse", "the +-", need_c, "C requirement")
`, ['Choose a sensor and a board for a cold room monitor and state accuracy, range and power.', 'You justify each choice.'],
        [['A sensor has an accuracy of 2 C and you need 0.5 C. By what factor is it too coarse?', 4, 0, '2 / 0.5', 'Ratio of the two numbers.'], ['Which device sleeps on tiny current?', 'A microcontroller', 'A laptop', 'A server', 'Small chips have deep sleep.'], ['Why calibrate a soil sensor?', 'Readings depend on the soil', 'It is cheaper', 'It looks neat', 'Different soils change the signal.']],
        { tools: ['arduino-ide', 'python'], skills: ['Sensor choice', 'Board choice'], example: 'A soil moisture project reads wrong values after one season because the cheap sensor corrodes, and a capacitive one lasts.', resources: { 'arduino-docs': 'See sensor examples', micropython: 'See a friendly language for boards', 'ms-iot': 'Use the soil moisture lessons' } }),
      m('radio-technologies', 'Networks for devices', 'Wi-Fi, Bluetooth, LoRaWAN and cellular trade range, data rate and power against each other.', ['Compare wireless technologies', 'Compute air time and data limits', 'Choose by range, power and rules'], { 'Range': 'The distance over which a link works.', 'Air time': 'The time a transmission occupies the channel.', 'Duty cycle (radio)': 'A legal limit on the share of time that a device may transmit.' },
        'Wi-Fi gives high data rates and short range at a high energy cost, Bluetooth Low Energy suits phones and short links, LoRaWAN gives kilometres of range at tiny data rates, and cellular covers wide areas with a subscription. Low-power wide-area radios limit how often a device may transmit by law. So the message rate has to be computed. A 20-byte message at low data rate can take more than 100 milliseconds on air, and a one percent duty cycle then limits you to a message every few minutes.', 'The sample computes the allowed message interval for a duty cycle limit.',
        `
air_ms = 200
duty = 0.01
min_interval_s = air_ms / 1000 / duty
print("with one percent duty cycle, one message every at least", min_interval_s, "s ->", round(86400 / min_interval_s), "messages per day")
for tech, rng, rate, power in (("Wi-Fi", "50 m", "Mbit/s", "high"), ("BLE", "30 m", "100 kbit/s", "low"), ("LoRaWAN", "several km", "0.3-5 kbit/s", "very low"), ("LTE-M", "cell", "100 kbit/s", "medium")): print(f"{tech:8} range {rng:11} rate {rate:13} power {power}")
`, ['Choose a network for a farm sensor 3 km from the barn that sends a reading every 15 minutes and runs on a battery for a year.', 'You give the reason and the limit.'],
        [['An air time of 200 ms at a one percent limit gives a minimum interval of how many s?', 20, 0, '0.2 / 0.01', 'Air time over duty cycle.'], ['How many messages per day does a 20 s interval allow?', 4320, 0, '86400 / 20', 'Seconds per day over interval.'], ['Which technology suits kilometres at tiny data rates?', 'LoRaWAN', 'Wi-Fi', 'Wired Ethernet', 'It is designed for long range and low power.']],
        { tools: ['python', 'wireshark'], skills: ['Wireless choice', 'Air time'], example: 'A project plans a message every 10 seconds on a long-range radio and finds that the law and the channel capacity allow one every 3 minutes.', resources: { 'netacad-networking-basics': 'Review networking basics', 'ocw-wireless-intro': 'See an introduction to wireless communication' } }),
    ]),
    lvl('You can use MQTT and data formats to move device data reliably.', [
      m('mqtt-basics', 'MQTT: topics, quality of service and retained messages', 'MQTT is the main protocol of device messaging, and its settings decide what is lost or repeated.', ['Explain publish and subscribe', 'Design topic names', 'Choose a quality of service level'], { 'Broker': 'The server that receives messages and passes them to subscribers.', 'Topic': 'A name that groups messages, like a path.', 'QoS': 'Quality of service: 0 at most once, 1 at least once, 2 exactly once.' },
        'Devices publish messages to topics at a broker, and other clients subscribe to topics. So senders and receivers know nothing about each other. Topics like site1/room2/temperature allow wildcards for groups. Quality of service level 0 may lose messages, level 1 may repeat them and level 2 avoids both at more cost. A retained message gives a new subscriber the last value at once, and a last will message tells others when a device vanished.', 'The sample is a small simulated broker with wildcard matching.',
        `
class Broker:
    def __init__(self): self.subs = []; self.retained = {}
    @staticmethod
    def match(flt, topic):
        f, t = flt.split("/"), topic.split("/")
        for i, p in enumerate(f):
            if p == "#": return True
            if i >= len(t) or (p != "+" and p != t[i]): return False
        return len(f) == len(t)
    def subscribe(self, flt, cb):
        self.subs.append((flt, cb))
        for t, v in self.retained.items():
            if self.match(flt, t): cb(t, v)
    def publish(self, topic, value, retain=False):
        if retain: self.retained[topic] = value
        for flt, cb in self.subs:
            if self.match(flt, topic): cb(topic, value)
b = Broker(); got = []
b.subscribe("farm/+/temp", lambda t, v: got.append((t, v)))
b.publish("farm/barn/temp", 18.5, retain=True); b.publish("farm/barn/humidity", 60); b.publish("farm/field/temp", 21.0)
b.subscribe("farm/#", lambda t, v: got.append(("late:" + t, v)))
print(got)
`, ['Design a topic tree for a building with floors, rooms and sensor types and write three wildcard filters.', 'Each filter has a purpose.'],
        [['How many QoS levels does MQTT have?', 3, 0, '3', 'Levels 0, 1 and 2.'], ['Which QoS may lose messages?', 'Level 0', 'Level 1', 'Level 2', 'It is at most once.'], ['What does a retained message do?', 'Gives new subscribers the last value', 'Deletes old data', 'Encrypts data', 'The broker stores one value per topic.']],
        { tools: ['python'], skills: ['MQTT', 'Topic design'], example: 'A dashboard shows empty tiles after a restart until sensors publish again, and retained messages show the last value at once.', resources: { mqtt: 'Read the specification overview', mosquitto: 'Try a real broker', 'ms-iot': 'See the lessons on messaging' }, replaces: ['internet-of-things-m2'] }),
      m('data-formats-payloads', 'Payloads, time and units', 'A message must say what, when and in which unit, and it must be small enough for the link.', ['Design a JSON payload', 'Compare JSON with a compact binary format', 'Handle time and units correctly'], { 'Payload': 'The content of a message.', 'Timestamp': 'The time at which a measurement was taken.', 'Schema': 'A description of the fields that a message must have.' },
        'A payload needs a device id, a timestamp in UTC, the value and a unit. JSON is easy to read and costs bytes, while a binary format may take a third of the size, which matters on a slow radio. Use the time of measurement, not the time of arrival, because messages can be delayed or sent later in a batch. Validate every message against a schema, because a faulty device must not corrupt the storage.', 'The sample compares formats and validates a message.',
        `
import json, struct, datetime
reading = {"id": 17, "t": 1735300000, "temp_c": 21.4, "hum": 53}
js = json.dumps(reading, separators=(",", ":"))
binary = struct.pack("<HIhB", reading["id"], reading["t"], round(reading["temp_c"] * 10), reading["hum"])
print("json bytes:", len(js), "| binary bytes:", len(binary), "| saving:", round(100 - 100 * len(binary) / len(js)), "%")
def valid(m): return isinstance(m.get("id"), int) and -50 <= m.get("temp_c", 999) <= 100 and 0 <= m.get("hum", -1) <= 100
print(valid(reading), valid({"id": 1, "temp_c": 900, "hum": 5}), datetime.datetime.fromtimestamp(reading["t"], datetime.timezone.utc).isoformat())
`, ['Design a payload for a sensor that sends five readings in a batch and add a validation rule for each field.', 'Timestamps are per reading.'],
        [['A message of 61 bytes is shrunk to 9 bytes. What share is saved in percent (round)?', 85, 1, '(1 - 9 / 61) * 100', 'One minus the ratio.'], ['Which time should a reading carry?', 'The time of measurement in UTC', 'The arrival time', 'Local time without zone', 'Delays do not change when it was measured.'], ['Why validate messages?', 'A faulty device must not corrupt storage', 'It adds colour', 'It saves power', 'Bad data spreads.']],
        { tools: ['python'], skills: ['Payload design', 'Validation'], example: 'Sensor values arrive in Fahrenheit from a few devices and are stored as Celsius. So the dashboard shows impossible spikes.', resources: { 'node-red': 'Try a flow tool for message processing', 'pymodbus': 'See how industrial data is read' } }),
      m('reliability-offline', 'Reliability, offline devices and retries', 'Networks fail, and a device that cannot send must keep its data and recover without flooding the server.', ['Buffer data when offline', 'Use retries with backoff', 'Detect silent devices'], { 'Backoff': 'Waiting longer after each failed attempt.', 'Idempotent': 'Safe to apply more than once with the same result.', 'Heartbeat': 'A regular message that shows a device is alive.' },
        'A device keeps readings in a buffer while the network is down and sends them later with their original timestamps. After a failure, it retries with growing waits and a random spread. So that thousands of devices do not all reconnect at once. Because retries can repeat a message, the server must treat repeats safely, for example by using a message id. A missing heartbeat tells you that a device is silent.', 'The sample simulates retries with backoff and duplicate handling.',
        `
import random
random.seed(5)
def backoff(attempt, base=1, cap=60): return min(cap, base * 2 ** attempt) * random.uniform(0.5, 1.0)
print([round(backoff(a), 1) for a in range(8)])
seen, stored = set(), []
for mid, v in [(1, 20.1), (2, 20.3), (2, 20.3), (3, 20.4), (1, 20.1)]:
    if mid not in seen: seen.add(mid); stored.append(v)
print("stored:", stored, "| duplicates dropped:", 5 - len(stored))
`, ['Write the behaviour of a device that loses its network for six hours and has room for 200 readings, at one reading every 5 minutes.', 'You decide what happens when the buffer is full.'],
        [['Six hours at one reading every 5 minutes make how many readings?', 72, 0, '6 * 60 / 5', 'Minutes over interval.'], ['Why add random spread to retries?', 'Devices must not reconnect all at once', 'It looks tidy', 'It saves RAM', 'A crowd can overload the server.'], ['What does idempotent mean?', 'Repeating it gives the same result', 'It is fast', 'It is encrypted', 'Duplicates are harmless.']],
        { tools: ['python'], skills: ['Retries', 'Offline buffering'], example: 'After a power cut, ten thousand devices reconnect together and the server falls over for an hour, and backoff with jitter prevents it.', resources: { mosquitto: 'See keepalive and last will options', 'esp-idf': 'See reconnect strategies in a framework' } }),
    ], [proj('simulated-fleet', 'A simulated sensor fleet with a broker and validation', 'Build a Python simulation of 50 sensors that publish through a broker with retained messages, a last will, batching with offline buffers, validation of payloads and a duplicate-safe receiver, and report data volume and loss.', 'It proves that you can move device data safely without any hardware.', ['MQTT', 'Reliability', 'Data design'], ['python'],
      ['Define the payload: Fields, units, schema and the budget in bytes.', 'Build the simulated devices: Random readings, faults and offline periods.', 'Build the broker and receiver: Topics, retained values and duplicate removal.', 'Add failure cases: Network loss, duplicates and invalid readings.', 'Measure the results: Count lost, duplicated and rejected messages.', 'Write the report: Data volume per day and the main risk found.'], ['The code', 'The measurement table', 'The report'], 'No valid reading is lost in the offline case and every rejected message has a reason.',
      [['Simulation covers faults', 30, 'Loss and duplicates.'], ['Validation is correct', 25, 'Rules tested.'], ['Measurements are honest', 25, 'Counts are shown.'], ['Report is clear', 20, 'Risks named.']], ['No duplicate handling', 'Using arrival time as measurement time'], ['Add a second broker'], 'Publish the repository.', 'Explain how you avoid a reconnect storm.', 'Python.')]),
    lvl('You can store time series, process at the edge and show alarms on dashboards.', [
      m('time-series-storage', 'Storing and querying time series', 'Sensor data is a stream of timestamped values, and storage and queries must handle its volume and shape.', ['Design a time series table', 'Aggregate data by time windows', 'Plan retention and downsampling'], { 'Time series': 'A sequence of values ordered by time.', 'Downsampling': 'Replacing detailed data with averages over longer windows.', 'Retention': 'How long data is kept.' },
        'A table with device id, timestamp and value, indexed by both, is the base design. Queries group values by time windows to give averages, minimums and maximums. Raw data takes space. So you keep it for days and store hourly summaries for years. Plan the volume from the first module: at 432 megabytes per day, a year of raw data is more than 150 gigabytes, while hourly summaries are tiny.', 'The sample stores readings in SQLite and aggregates by hour.',
        `
import sqlite3, random
random.seed(1)
db = sqlite3.connect(":memory:")
db.execute("create table r (dev int, ts int, v real)"); db.execute("create index i on r(dev, ts)")
db.executemany("insert into r values (?,?,?)", [(d, 1735300000 + 300 * k, 20 + random.gauss(0, 0.5) + k / 100) for d in (1, 2) for k in range(48)])
for row in db.execute("select dev, ts / 3600 * 3600 as hr, round(avg(v), 2), round(min(v), 2), round(max(v), 2), count(*) from r group by dev, hr order by dev, hr limit 4"): print(row)
raw = 8_640_000 * 50 * 365 / 1e9; print("raw GB per year at 1000 devices:", round(raw), "| hourly summary rows per year:", 1000 * 24 * 365)
`, ['Design the tables and the retention rule for 1,000 sensors that send a reading every 10 seconds.', 'You estimate the storage for a year.'],
        [['A reading every 5 minutes makes how many readings per day per device?', 288, 0, '24 * 60 / 5', 'Minutes per day over five.'], ['Hourly rows for 1,000 devices over a year number how many?', 8760000, 0, '1000 * 24 * 365', 'Devices times hours.'], ['What is downsampling for?', 'Keeping long history in less space', 'Adding noise', 'Speeding up sensors', 'Averages replace detail.']],
        { tools: ['postgresql', 'python'], skills: ['Time series', 'SQL aggregation'], example: 'A project stores every reading for five years in one table and the dashboards take a minute to open, and summaries make them instant.', resources: { 'grafana-docs': 'See time series queries in dashboards', 'ms-iot': 'See data storage lessons' }, replaces: ['internet-of-things-m3'] }),
      m('edge-processing', 'Processing at the edge', 'Doing work near the device saves bandwidth, speeds reaction and keeps working offline.', ['Filter and aggregate at a gateway', 'Compare edge and cloud processing', 'Run a rule engine locally'], { 'Edge': 'Computing close to the devices.', 'Threshold': 'A limit that triggers an action.', 'Dead band': 'A margin that avoids repeated triggers around a threshold.' },
        'A gateway can average readings, send only changes and run local rules, which cuts bandwidth by a large factor and still works when the internet is down. Decisions that need speed or safety belong at the edge, and analysis that needs history belongs in the cloud. A threshold with a dead band avoids flapping, where a value close to the limit switches an alarm on and off all the time.', 'The sample compares send-on-change with periodic sending and a dead band.',
        `
import random
random.seed(4)
vals = [20 + random.gauss(0, 0.15) + (3 if 40 < i < 60 else 0) for i in range(120)]
sent, last = 0, None
for v in vals:
    if last is None or abs(v - last) >= 0.5: sent += 1; last = v
print("periodic sends:", len(vals), "| send on change (0.5 C):", sent, "| saving:", round(100 - 100 * sent / len(vals)), "%")
state, flips = False, 0
for v in vals:
    new = True if v > 22 else (False if v < 21.5 else state)
    flips += new != state; state = new
print("alarm changes with dead band:", flips)
`, ['Decide for four tasks in a greenhouse which run at the edge and which in the cloud and justify them.', 'One task is a safety stop.'],
        [['Sending 12 of 120 readings saves what percent?', 90, 0, '100 - 100 * 12 / 120', 'One minus the share sent.'], ['Which decision belongs at the edge?', 'A safety stop that must be quick', 'A yearly report', 'A price check', 'It needs speed and offline operation.'], ['What does a dead band prevent?', 'Flapping around a limit', 'Cooling', 'Data storage', 'It adds hysteresis.']],
        { tools: ['python', 'docker-desktop'], skills: ['Edge logic', 'Rules'], example: 'A cold room alarm sends a message every few seconds because a temperature sits at the limit, and a dead band reduces it to one message.', resources: { 'node-red': 'Build flows on a gateway', 'k3s-docs': 'See lightweight orchestration for edge sites', 'home-assistant': 'See a local automation platform' } }),
      m('dashboards-alarms', 'Dashboards and alarms', 'People need a clear view and a few alarms they can trust, because too many alarms are ignored.', ['Design a dashboard for a role', 'Write alarm rules with context', 'Reduce alarm fatigue'], { 'Dashboard': 'A screen that shows key values at a glance.', 'Alarm': 'A message that demands action.', 'Alarm fatigue': 'Ignoring alarms because there are too many.' },
        'Design the dashboard for one reader, such as a farmer who needs current values and a trend, or an operator who needs the state of all devices. An alarm should say what is wrong, where, how bad and what to do, and it should fire only if a person must act. Rules that need a value to stay beyond the limit for several minutes remove short spikes. Review the alarms regularly, and remove the ones that nobody acts on.', 'The sample evaluates an alarm rule that needs a sustained breach.',
        `
vals = [4.0, 4.2, 8.5, 4.1, 4.3, 8.6, 8.8, 9.0, 8.7, 4.2]
limit, need = 8.0, 3
run, alarms = 0, []
for i, v in enumerate(vals):
    run = run + 1 if v > limit else 0
    if run == need: alarms.append(i)
print("naive alarms:", sum(v > limit for v in vals), "| sustained alarms:", len(alarms), "at index", alarms)
`, ['Sketch a dashboard for a cold storage manager with five elements and write three alarm rules with an action for each.', 'Every alarm has a person who acts.'],
        [['Five readings above the limit are 8.6, 8.8, 9.0, 8.7 and 8.5. How many exceed 8.0?', 5, 0, '5', 'All of them.'], ['Why require a sustained breach?', 'To remove short spikes', 'To slow the server', 'To add colour', 'Spikes do not need action.'], ['What does an alarm message need?', 'What, where, how bad and what to do', 'A joke', 'A logo', 'The reader must be able to act.']],
        { tools: ['python'], skills: ['Dashboards', 'Alarm design'], example: 'An operations team ignores a loud alarm that fires every night and misses the one real fault.', resources: { 'grafana-docs': 'Study panels and alerting', 'node-red': 'See dashboards and flows', 'inductive-university': 'See industrial dashboard design' }, replaces: ['internet-of-things-m4'] }),
    ], [proj('farm-monitor', 'A farm monitoring system with edge rules, storage and a dashboard', 'Build a simulated farm monitor: sensors for soil moisture and temperature, edge send-on-change logic, a SQLite time series store with hourly summaries, an alarm rule with a dead band and sustained breach, and a simple dashboard in text or HTML.', 'It shows the complete chain with honest numbers.', ['Edge logic', 'Storage', 'Dashboards'], ['python'],
      ['Define the questions: What decisions should the farmer make with the data.', 'Simulate the sensors: Daily cycles, noise, faults and gaps.', 'Write the edge logic: Send on change and local watering rule.', 'Store and summarise: Raw data for days and hourly values for months.', 'Build the dashboard: Current value, trend and alarms for one reader.', 'Test alarms: Replay data with spikes and check the false alarm count.'], ['The code', 'The dashboard', 'The test results'], 'Alarms fire for real faults, and spikes do not trigger them.',
      [['Edge logic works', 25, 'Saves bandwidth.'], ['Storage is planned', 25, 'Volume estimate.'], ['Dashboard serves the reader', 25, 'Clear and short.'], ['Alarm tests are honest', 25, 'False alarms counted.']], ['Alarm on every spike', 'Keeping raw data forever'], ['Add weather data'], 'Publish the repository with screenshots.', 'Explain your dead band choice.', 'Python and SQLite.')]),
    lvl('You can secure devices, manage identities and plan power and updates.', [
      m('device-identity-security', 'Device identity, security and privacy', 'Every device needs its own identity and the minimum of access, because one weak device can expose the fleet.', ['Give each device unique credentials', 'Encrypt links and sign updates', 'Protect privacy of personal data'], { 'Certificate': 'A signed document that proves an identity.', 'Least privilege': 'Giving only the access that is needed.', 'Personal data': 'Information that relates to a person.' },
        'A shared password in all devices means that one stolen device opens the whole fleet. Give each device its own certificate or key, allow it to publish only to its own topics and to nothing else, and encrypt links with TLS. Data from homes and workers is personal data. So collect only what you need, tell people what you collect and keep it only as long as necessary. Check the rules of your country.', 'The sample checks topic permissions per device.',
        `
acl = {"dev-17": {"pub": ["farm/dev-17/#"], "sub": ["farm/dev-17/cmd"]}}
def allowed(dev, action, topic):
    for pat in acl.get(dev, {}).get(action, []):
        if pat == topic or (pat.endswith("/#") and topic.startswith(pat[:-1])): return True
    return False
print(allowed("dev-17", "pub", "farm/dev-17/temp"), allowed("dev-17", "pub", "farm/dev-18/temp"), allowed("dev-99", "pub", "farm/dev-99/temp"))
`, ['Write the access rules for a fleet of devices and name the damage if one device is stolen.', 'The damage is limited to that device.'],
        [['Three tests give True, False and False. How many are allowed?', 1, 0, '1', 'Only the first.'], ['Why use unique keys per device?', 'A stolen device exposes only itself', 'It is faster', 'It saves RAM', 'Damage stays small.'], ['What does least privilege mean?', 'Only the needed access', 'All access', 'No logging', 'Limit what each device can do.']],
        { tools: ['python', 'wireshark'], skills: ['Device security', 'Privacy'], example: 'A product uses one shared password, and researchers publish it after reading it from one device, which exposes all customers.', resources: { mosquitto: 'See authentication and ACL options', 'wireshark-docs': 'Look at your own lab traffic to see that it is encrypted' } }),
      m('power-budgets', 'Power and battery budgets', 'A battery sensor lives by its average current, and radios dominate it.', ['Compute average current', 'Estimate battery life', 'Find the largest consumer'], { 'Average current': 'The current averaged over a full cycle of modes.', 'mAh': 'Milliampere hours, the capacity of a battery.', 'Self-discharge': 'Loss of charge when the battery is not used.' },
        'Add up the charge of each mode over one cycle and divide by the period. A sensor that sleeps on 5 microamperes and transmits for 2 seconds at 120 milliamperes once an hour has an average of about 72 microamperes, dominated by the radio. A battery of 2,400 milliampere hours then lasts about 3.8 years in theory, and less in practice because of temperature, self-discharge and unused reserve. So apply a safety factor.', 'The sample computes average current and life for several reporting intervals.',
        `
sleep_a, tx_a, tx_s = 5e-6, 0.120, 2.0
cap_ah, derate = 2.4, 0.7
for interval_min in (1, 10, 60):
    period = interval_min * 60
    avg = (tx_a * tx_s + sleep_a * (period - tx_s)) / period
    print(f"every {interval_min:3} min: avg {avg * 1e6:7.1f} uA -> life {cap_ah * derate / avg / 24 / 365:5.2f} years")
`, ['Compute the battery life of your own sensor design and change one parameter to double it.', 'You state which parameter and why.'],
        [['120 mA for 2 s every 3,600 s averages about how many uA (radio only, round)?', 67, 1, '0.120 * 2 / 3600 * 1e6', 'Charge over the period.'], ['Which part usually dominates the energy use?', 'The radio', 'The sleep mode', 'The label', 'Transmission takes high current.'], ['Why apply a derating factor?', 'Real batteries give less than the label', 'It looks nice', 'To raise the capacity', 'Temperature and ageing reduce it.']],
        { tools: ['python'], skills: ['Power budget', 'Battery life'], example: 'A sensor is promised for five years and lasts one, because a leaky voltage divider drew 50 microamperes all the time.', resources: { 'esp-idf': 'See low-power modes', 'zephyr-docs': 'See power management concepts' } }),
      m('fleet-updates-management', 'Fleet management and safe updates', 'A fleet needs inventory, monitoring and updates that never leave devices unusable.', ['Keep an inventory with versions and state', 'Roll out updates in stages', 'Roll back on failure'], { 'Fleet': 'All the deployed devices of a product.', 'Staged rollout': 'Updating a small group first and then more.', 'Rollback': 'Returning to the previous version.' },
        'Keep a record of each device with its version, last contact and health. Roll out an update to one percent of devices first, watch error and restart rates, and then widen it in steps. The device must verify the signature, keep the old version until the new one confirms that it works and roll back on its own if it does not. A kill switch that stops the rollout is part of the plan.', 'The sample simulates a staged rollout that halts on failures.',
        `
import random
random.seed(11)
fleet = 2000; bad_rate = 0.03
done, stages = 0, [0.01, 0.1, 0.5, 1.0]
for s in stages:
    target = int(fleet * s); batch = target - done
    fails = sum(random.random() < bad_rate for _ in range(batch))
    print(f"stage {s:>4}: updated {batch:4} devices, {fails} failed ({100 * fails / max(batch, 1):.1f} %)")
    if fails / max(batch, 1) > 0.05 and batch >= 100: print("HALT rollout"); break
    done = target
`, ['Write a rollout plan with stage sizes, observation times and the stop rule.', 'The stop rule is a number.'],
        [['One percent of 2,000 devices is how many?', 20, 0, '2000 * 0.01', 'Share times total.'], ['What should happen to the old version until the new one is confirmed?', 'It is kept', 'It is deleted', 'It is printed', 'It allows rollback.'], ['Why roll out in stages?', 'To catch faults before they reach everyone', 'To be slow', 'To save memory', 'Small groups limit damage.']],
        { tools: ['python', 'docker-desktop'], skills: ['Fleet management', 'Updates'], example: 'A faulty update reaches all devices at once and every unit needs a visit to repair, which costs more than the product margin.', resources: { bootlin: 'Read about update systems for embedded Linux', 'zephyr-docs': 'See the update tooling', 'k3s-docs': 'See rollout ideas for edge clusters' } }),
    ]),
    lvl('You can plan industrial and machine learning uses and judge the business case.', [
      m('industrial-iot', 'Industrial IoT and legacy protocols', 'Factories use older protocols and strict safety rules, and a connection to them needs care.', ['Describe Modbus and OPC style data', 'Connect read-only', 'Respect safety and network separation'], { 'Modbus': 'A simple industrial protocol for reading and writing registers.', 'PLC': 'A programmable logic controller, an industrial computer for machines.', 'Network segmentation': 'Separating networks so that faults and attacks stay contained.' },
        'Many machines speak Modbus, which exposes numbered registers that you read as values, often as two registers for one 32-bit number. Start read-only. So that your system can never change the process, and separate the machine network from the office and the internet with a firewall or a one-way gateway. Never connect to a production system without the permission and the supervision of the people who own it.', 'The sample decodes Modbus registers into values.',
        `
import struct
regs = [0x41A8, 0x0000, 0x0064, 0xFFF6]          # float32 across two registers, uint16, int16
f = struct.unpack(">f", struct.pack(">HH", regs[0], regs[1]))[0]
u = regs[2]; s = struct.unpack(">h", struct.pack(">H", regs[3]))[0]
print("temperature:", f, "C | counter:", u, "| signed offset:", s)
`, ['Write a plan to read three values from a machine without any write access and name two safety rules.', 'One rule is about permission.'],
        [['A float32 needs how many 16-bit registers?', 2, 0, '32 / 16', 'Two registers.'], ['Why start read-only?', 'The system cannot change the process', 'It is faster', 'It is prettier', 'A mistake cannot harm the machine.'], ['What does segmentation do?', 'Contains faults and attacks', 'Adds speed', 'Adds colour', 'Networks are separated.']],
        { tools: ['python'], skills: ['Industrial protocols', 'Safe connection'], example: 'A student writes to a register on a real machine to test it and stops a line, because the register started a pump.', resources: { pymodbus: 'Use the library with a simulated server', 'inductive-university': 'Study SCADA basics', 'netacad-networking-basics': 'Review separation of networks' } }),
      m('edge-ml-iot', 'Machine learning on devices', 'Small models can run on microcontrollers for tasks such as detecting vibration or keywords, at the cost of tight memory limits.', ['Judge when on-device ML is useful', 'Estimate model size and memory', 'Plan data collection and evaluation'], { 'Quantisation': 'Storing model weights with fewer bits.', 'Inference': 'Running a trained model on new data.', 'False positive': 'A detection when nothing happened.' },
        'On-device inference saves bandwidth and works offline, and it fits tasks like anomaly detection on vibration. A model with 20,000 weights at one byte each needs 20 kilobytes. That is small enough for a microcontroller, and quantisation to 8 bits cuts the size by four. Collect data from the real device and conditions, split by device or time for the evaluation, and count false alarms, because they decide whether people trust the system.', 'The sample computes model size and a simple anomaly detector.',
        `
import random, statistics as st
random.seed(3)
print("weights 20000: float32", 20000 * 4 // 1000, "KB | int8", 20000 // 1000, "KB")
normal = [random.gauss(1.0, 0.1) for _ in range(500)]
mu, sd = st.mean(normal), st.stdev(normal)
test = [random.gauss(1.0, 0.1) for _ in range(200)] + [random.gauss(1.8, 0.1) for _ in range(20)]
flag = [abs(x - mu) / sd > 4 for x in test]
print("false alarms:", sum(flag[:200]), "of 200 normal | detected:", sum(flag[200:]), "of 20 faults")
`, ['Write the evaluation plan for a vibration anomaly detector: data sources, split and the false alarm limit.', 'The test data comes from other days.'],
        [['20,000 weights as float32 need how many KB?', 80, 0, '20000 * 4 / 1000', 'Four bytes each.'], ['Quantising to 8 bits shrinks the size by what factor?', 4, 0, '32 / 8', 'From 32 to 8 bits.'], ['Why count false alarms?', 'They decide trust in the system', 'They add colour', 'They save power', 'Too many make people ignore it.']],
        { tools: ['python'], skills: ['Edge ML', 'Evaluation'], example: 'A detector works on the test day and raises hundreds of false alarms in the next week, because the machine ran at a new speed.', resources: { 'tflite-micro': 'See inference on microcontrollers', 'edge-impulse': 'Follow embedded ML courseware' } }),
      m('iot-platforms', 'Cloud and local platforms', 'You can build on a platform or run your own stack, and the choice decides cost, control and lock-in.', ['Compare cloud, self-hosted and local platforms', 'List the services a platform must provide', 'Plan an exit route'], { 'Platform': 'A ready-made set of services for connecting and managing devices.', 'Lock-in': 'Difficulty of leaving a provider because of proprietary parts.', 'Self-hosted': 'Run on servers that you control.' },
        'A cloud platform gives device registry, messaging, rules and dashboards for a fee per device or message, a self-hosted stack with a broker, a database and a dashboard tool gives control and costs your time, and a local platform runs in the building without a cloud. Compare the monthly cost at your fleet size, the effort to run it and the cost of leaving. Keep device logic and data formats standard. So that you can move, and keep a copy of your data.', 'The sample compares monthly cost of two options as the fleet grows.',
        `
def cloud(n): return 0.10 * n + 20
def self_hosted(n): return 60 + 0.01 * n + 400 / 12 * (n > 0)     # server, per device, share of admin time
for n in (100, 1000, 10000, 100000): print(n, "devices: cloud", round(cloud(n)), "| self-hosted", round(self_hosted(n)))
`, ['Choose a platform for a 300-device project and state the decision rule and the exit route.', 'You compare monthly costs at 300 and at 30,000 devices.'],
        [['A cloud price of 0.10 per device for 1,000 devices plus 20 base is how much per month?', 120, 0, '0.10 * 1000 + 20', 'Per device times count plus base.'], ['What is lock-in?', 'Difficulty of leaving a provider', 'A door lock', 'A cable', 'Proprietary parts make moving costly.'], ['Why keep a copy of your data?', 'It allows you to move', 'It looks nice', 'It saves space', 'It protects against provider problems.']],
        { tools: ['docker-desktop', 'python'], skills: ['Platform choice', 'Cost comparison'], example: 'A small company builds on a free tier and receives a large bill when the fleet grows, because the pricing changed above a message limit.', resources: { 'home-assistant': 'See a local platform', 'k3s-docs': 'See a light cluster for self-hosting', 'node-red': 'See flow-based glue code' } }),
    ]),
    lvl('You can plan real deployments and judge their business value.', [
      m('business-case-law', 'Cost, business case and law', 'A technically good system fails if the cost per device and the rules were ignored.', ['Compute cost per device and over its life', 'Describe data protection duties', 'Write a short risk note'], { 'Total cost of ownership': 'The cost of buying, running and maintaining over the whole life.', 'Data protection': 'Rules about how personal data may be collected and used.', 'Pilot': 'A small trial before a full rollout.' },
        'Add the hardware, installation, connectivity, cloud and support costs per device and per year, and compare them with the saving or revenue. Many projects fail on installation and maintenance, not on the sensor price. If you collect data about people, such as in homes or workplaces, data protection law applies, and you must check the rules of the country and ask a qualified adviser. Start with a pilot, measure the real benefit and then scale.', 'The sample computes the cost per device over five years and the break-even.',
        `
hw, install, per_year = 35.0, 25.0, 4.0 * 12 / 12 + 6.0   # connectivity+cloud 4, support 6 per year
years = 5
tco = hw + install + per_year * years
saving_per_year = 18.0
print("cost per device over", years, "years:", tco, "| saving:", saving_per_year * years, "| break-even years:", round((hw + install) / (saving_per_year - per_year), 1))
`, ['Compute the five-year cost for a fleet of 200 devices and the break-even point with your own assumptions.', 'You list the three assumptions that matter most.'],
        [['Hardware 35 plus install 25 is how much per device?', 60, 0, '35 + 25', 'Add the two.'], ['A device costs 60 up front and saves 8 net per year. Break-even in years (1 decimal)?', 7.5, 0.05, '60 / 8', 'Cost over net saving.'], ['What should come before a full rollout?', 'A pilot', 'A press release', 'A discount', 'Real data reduces risk.']],
        { tools: ['python'], skills: ['Cost analysis', 'Risk notes'], example: 'A smart building project is cancelled after a pilot shows that installation is half of the cost and the energy saving is smaller than planned.', resources: { 'ms-iot': 'See project ideas to test in a pilot', 'home-assistant': 'See what existing platforms already do' } }),
      m('smart-domains', 'Agriculture and smart buildings', 'Two large application areas show how the same chain adapts to different needs.', ['Describe the data needs of a farm', 'Describe the data needs of a building', 'Match sensors and networks to each'], { 'Evapotranspiration': 'Water lost from soil and plants to the air.', 'Occupancy': 'How many people are present in a space.', 'Setpoint': 'The target value of a control system.' },
        'On a farm, long distances, no mains power and slow changes favour low-power wide-area radios with readings every 15 to 60 minutes, and the decision is often when to water. In a building, power and Wi-Fi exist, rooms change quickly with people, and the aim is comfort at low energy cost, with setpoints and schedules. The same chain applies, but the numbers for interval, network, power and alarms differ completely.', 'The sample computes watering volume from a simple water balance and a heating saving from a setback.',
        `
et_mm, rain_mm, area_m2 = 5.0, 1.0, 200
need_l = max(0, et_mm - rain_mm) * area_m2
print("water needed today:", need_l, "litres")
degree_diff, hours, loss_w_per_k = 3, 8, 120
saving_kwh = degree_diff * loss_w_per_k * hours / 1000
print("night setback of 3 K for 8 h saves about", round(saving_kwh, 2), "kWh per night")
`, ['Compare the design of a farm project and a building project in a table with five rows.', 'Rows include interval, network and power.'],
        [['A water need of 4 mm on 200 square metres equals how many litres?', 800, 0, '4 * 200', 'One mm on one square metre is one litre.'], ['Which setting gives the most savings in heating?', 'Lower setpoints when nobody is present', 'A brighter display', 'A faster clock', 'Less heating needs less energy.'], ['Which network suits remote farms?', 'A low-power wide-area radio', 'A wired network', 'A short-range cable', 'Distances are large and power is scarce.']],
        { tools: ['python'], skills: ['Domain design', 'Water and energy balance'], example: 'A farm uses a building design with Wi-Fi and finds that no signal covers the fields, while a long-range radio reaches them.', resources: { 'ms-iot': 'See the farm and building projects', 'home-assistant': 'See building automation examples' } }),
      m('maintenance-lifecycle', 'Maintenance, support and the end of life', 'Devices live for years. So maintenance and end of life are part of the design from the start.', ['Plan monitoring and spare parts', 'Plan support periods for software', 'Plan recycling and data deletion'], { 'Mean time between failures': 'The average time between failures of a repairable item.', 'Support period': 'The time for which the maker provides updates.', 'End of life': 'The point at which a product is retired.' },
        'Plan how you will notice failures, how many spare units you need and who visits a site. If a device has a mean time between failures of 5 years and you have 1,000 devices, you can expect about 200 failures per year, which decides the size of the support team. State how long you will provide security updates, and plan the deletion of data and the recycling of electronics at the end.', 'The sample computes the expected failures and spare stock.',
        `
mtbf_years, fleet = 5, 1000
fail_per_year = fleet / mtbf_years
print("expected failures per year:", fail_per_year, "| per week:", round(fail_per_year / 52, 1))
visit_h, tech_year_h = 1.5, 1600
print("technician share needed:", round(fail_per_year * visit_h / tech_year_h, 2), "of a full-time person (visits only)")
`, ['Write the support plan for a fleet of 500 devices with failure rate, visits and a support period.', 'You name the date from which no updates are provided.'],
        [['A fleet of 1,000 with an MTBF of 5 years has how many failures per year on average?', 200, 0, '1000 / 5', 'Fleet over MTBF.'], ['What should be deleted at end of life?', 'The data on the device', 'The manual', 'The box', 'Personal data must not leak.'], ['Why state a support period?', 'Customers need to know about updates', 'It is decoration', 'It saves power', 'Security fixes have an end.']],
        { tools: ['python'], skills: ['Maintenance planning', 'Lifecycle'], example: 'A company stops updating a camera after two years without telling customers, and the cameras remain online with known flaws.', resources: { 'ms-iot': 'See full project lifecycles', bootlin: 'Read about long-term maintenance of embedded software' } }),
    ], [proj('iot-capstone', 'A complete IoT design package with a simulated pilot', 'Design a connected product end to end: architecture, network choice with air-time maths, payloads, security and update plan, power and cost budgets, and a simulated pilot with an alarm evaluation and a risk note.', 'It is the capstone that shows a full-chain view.', ['Systems design', 'Security', 'Business case'], ['python', 'docker-desktop'],
      ['Define the use case: Who decides what with the data and what a failure costs.', 'Choose the technology: Sensors, network, protocol and storage with reasons.', 'Do the maths: Data volume, air time, battery life and storage.', 'Plan security and updates: Identity, access rules, staged rollout and rollback.', 'Simulate the pilot: Run fleet data through alarms and count false alarms.', 'Write the case: Costs, break-even, risks and what the pilot would measure.'], ['The design document', 'The simulation', 'The risk note'], 'The numbers hold together and the simulated pilot shows an acceptable false alarm rate.',
      [['Architecture is coherent', 20, 'Choices explained.'], ['Calculations are correct', 30, 'Volume, power, cost.'], ['Security and updates planned', 25, 'Identity and rollback.'], ['Pilot and risks are honest', 25, 'Numbers and limits.']], ['Ignoring installation cost', 'Shared device passwords'], ['Add a second radio option'], 'Publish the design and code without secrets.', 'Explain the weakest assumption in your case.', 'Python and a simulation.')]),
  ],
};
