import { m, proj, lvl, js, nr } from '../_h.mjs';
const T = ['vscode', 'nodejs'];
export default {
  index: {
    introduction: ['Mobile developers build apps for phones and tablets, where the screen is small, the battery is limited, the network comes and goes and the operating system can stop your app at any time. These limits shape every design choice.', 'You learn the ideas that hold on every platform first: life cycle, state, navigation, storage, networking, permissions and release. Kotlin with Jetpack Compose is the main example, with Flutter, React Native and Swift compared. Most logic samples run in Python or JavaScript, because the phone languages cannot run in the course checks.'],
    whoFor: 'Beginners who want to build phone apps, web developers who want to move to mobile, and students who want a portfolio of real apps.',
    prerequisites: 'Basic programming helps. Level one introduces the ideas you need.',
    start: 'Begin with "Why mobile is different". If you have shipped an app, take the placement check.',
    equipment: 'A computer with 16 GB of memory for the Android emulator, or a real Android phone. Android Studio is free. Building for iPhone needs a Mac, which this path does not require.',
    careers: [
      { title: 'Mobile app developer', stage: 'entry', does: 'Builds screens, navigation and data handling for an app in one platform or a cross-platform tool, with tests. Reachable after the Intermediate level.', skills: ['Kotlin or Dart or TypeScript', 'UI layout', 'REST APIs', 'Local storage'], tools: ['vscode', 'git'], interview: ['Explain the life cycle of a screen.', 'How do you keep data when the app is killed?'] },
      { title: 'Android developer', stage: 'middle', does: 'Owns features in an Android app with Compose, architecture, testing and release. Reachable after the Advanced level.', skills: ['Kotlin', 'Jetpack Compose', 'MVVM', 'Testing'], tools: ['git'], interview: ['How do you survive a configuration change?', 'How do you cache network data?'] },
      { title: 'Flutter developer', stage: 'entry', does: 'Builds cross-platform apps from one Dart code base. Reachable after the Intermediate level.', skills: ['Dart', 'Widgets', 'State management'], tools: ['vscode'], interview: ['How does Flutter rebuild the screen when state changes?'] },
    ],
    career: { overview: 'Companies of every size need apps, and cross-platform tools reduce the cost of two code bases. Employers want to see apps that are published or at least installable, with clean code and tests. Work samples count more than certificates, and none is listed here.', entryRoutes: ['Publish two small apps and keep the code public', 'Join an agency or start-up as a junior', 'Port a web tool to a mobile app for a local business', 'Contribute to an open-source app'], portfolio: ['A small app with navigation, storage and a network call', 'An offline-first app with sync and tests', 'A release package with a store listing and a privacy note'], certifications: [] },
    readiness: ['I can explain the life cycle of an app and a screen', 'I can build lists and forms and navigate between screens', 'I can keep state in one place and show request states', 'I can store data locally and work offline', 'I can ask for permissions at the right moment', 'I can test logic and one screen flow', 'I can prepare a signed release and a privacy note', 'I can find a crash from a report'],
    specializations: ['Android with Kotlin', 'Cross-platform with Flutter or React Native', 'iOS with Swift', 'Mobile security'],
  },
  levels: [
    lvl('You can explain how a mobile app differs from a web page and write small logic in a mobile language.', [
      m('why-mobile-differs', 'Why mobile is different', 'Phones are killed, rotated, offline and low on battery, and an app that ignores this loses users.', ['Name five limits of a phone', 'Explain why an app can be stopped at any time', 'Choose between native and cross-platform'], { 'Life cycle': 'The states an app or screen passes through, such as started, paused and stopped.', 'Native app': 'An app written with the tools of one platform.', 'Cross-platform': 'One code base that runs on several platforms.' },
        'A phone has a small screen, touch input, a battery, a changing network and little memory. The system can pause or kill your app at any time to save resources, so state must be saved early. Native apps give full access to the platform, and cross-platform tools such as Flutter and React Native share code and trade some platform detail.', 'The sample models the app being stopped and restarted and shows what survives.',
        `
state = {"draft": "", "saved": ""}
def type_text(t): state["draft"] += t
def stop_app(save): 
    if save: state["saved"] = state["draft"]
    state["draft"] = ""
def start_app(): state["draft"] = state["saved"]
type_text("Hello"); stop_app(save=False); start_app(); print("without saving:", repr(state["draft"]))
type_text("Hello"); stop_app(save=True); start_app(); print("with saving:", repr(state["draft"]))
`, ['List what an app should save when it is paused and what it can recompute.', 'Your list separates user input from derived data.'],
        [['Why must state be saved early?', 'The system can kill the app at any time', 'Phones have no memory', 'Users forget text', 'The app gets no warning before it is stopped.'], ['Which is a cross-platform tool?', 'Flutter', 'A battery', 'A SIM card', 'Flutter builds several platforms from one code base.'], ['In the sample, how many characters survive without saving "Hello"?', 0, 0, '0', 'Without a save the draft is lost.']],
        { tools: T, skills: ['Mobile constraints', 'Platform choice'], example: 'A user writes a long note, takes a phone call and returns to an empty field. Saving the draft when the screen pauses prevents the loss.', resources: { 'android-basics-compose': 'Follow the first lessons of the course', 'flutter-docs': 'See the introduction to Flutter' } }),
      m('mobile-lang-basics', 'Language basics for mobile', 'Whatever the platform, you write functions, collections and null-safe code, and these habits transfer between Kotlin, Dart, Swift and TypeScript.', ['Write functions and collections', 'Handle a missing value safely', 'Read a short typed function'], { 'Null safety': 'A language feature that makes missing values explicit.', 'Collection': 'A list, set or map of values.', 'Lambda': 'A small function written inline.' },
        'Modern mobile languages make a missing value part of the type, so the compiler forces you to handle it. The same ideas appear everywhere: a list of items, a function that maps one value to another and a safe default when something is missing. The first sample is Kotlin and is shown only; the second is the same logic in runnable code.', 'The sample filters and maps a list and uses a default for a missing name.',
        js(`
const users = [{ name: "Sara", age: 31 }, { name: null, age: 17 }, { name: "Ali", age: 24 }];
const adults = users.filter((u) => u.age >= 18).map((u) => (u.name ?? "Guest").toUpperCase());
console.log(adults);
`), ['Write the same logic in your chosen language and handle the missing name.', 'The result matches the sample.'],
        [['Which values are in the output of the sample?', 'SARA and ALI', 'SARA, GUEST and ALI', 'Only GUEST', 'The user with age 17 is filtered out.'], ['What does null safety force you to do?', 'Handle a missing value', 'Skip tests', 'Use fewer lists', 'The type shows that a value may be missing.'], ['How many users are adults in the sample?', 2, 0, '2', 'Sara is 31 and Ali is 24.']],
        { tools: T, skills: ['Language basics', 'Null safety'], example: 'An app crashes when a user has no nickname. A default value handled by the type system removes the crash.', resources: { 'kotlin-docs': 'Read the basics of Kotlin', 'javascript-info': 'Practise with JavaScript' }, replaces: ['mobile-development-m1'] }),
      m('layout-touch', 'Layout and touch targets', 'Screens come in many sizes, and a button that is too small or too close to another causes errors for everyone.', ['Use a layout that adapts to the screen', 'Apply the minimum touch target size', 'Describe density-independent units'], { 'Density-independent pixel': 'A unit that has the same physical size on screens of different sharpness.', 'Touch target': 'The area that reacts to a tap.', 'Constraint': 'A rule that tells a layout how big a part may be.' },
        'Use density-independent pixels, so a button has the same size on a sharp and a coarse screen. Android guidance sets a minimum touch target of 48 by 48 of these units, and the space between targets should be about 8. Lay screens out with flexible rows and columns and test on a small and a large device.', 'The sample checks the targets of a toolbar.',
        `
targets = {"back": 48, "share": 32, "menu": 48}
bad = [k for k, v in targets.items() if v < 48]
print("too small:", bad)
dp = 48; density = 2.75
print("pixels on this screen:", dp * density)
`, ['Measure the targets on a screen of your own phone with a ruler in millimetres and compare with 48 dp.', 'Your measurement is close to 9 mm.'],
        [['A 48 dp target on a screen with density 2.75 has how many pixels?', 132, 0, '48 * 2.75', '48 times 2.75.'], ['Why use density-independent units?', 'Buttons keep their physical size', 'Code gets shorter', 'Memory is saved', 'The unit scales with the density of the screen.'], ['Which target in the sample is too small?', 'share', 'back', 'menu', 'Only the share button is 32.']],
        { tools: T, skills: ['Layout', 'Touch targets'], example: 'A cancel button of 28 dp sits next to Pay. Users hit Pay by mistake until the targets get 48 dp and some space.', resources: { 'compose-samples': 'Study layouts in the samples', 'laws-of-ux': 'Read about touch and Fitts law' } }),
    ]),
    lvl('You can build screens with state, lists and navigation.', [
      m('state-ui', 'State drives the screen', 'The screen is a picture of the state, and changing the state is the only way to change the screen.', ['Describe a screen as a function of state', 'Hold state in one place', 'Handle events as state changes'], { 'State': 'The data that decides what the screen shows.', 'Event': 'An action such as a tap that asks for a change.', 'Unidirectional flow': 'State flows down to the screen and events flow up.' },
        'In Compose, Flutter and React Native you describe what the screen looks like for a given state, and the framework redraws when the state changes. Events go up to a function that makes a new state. This one-way flow makes bugs easy to find, because every screen has a known state behind it.', 'The sample is a reducer for a counter screen.',
        js(`
const reduce = (s, e) => e === "inc" ? { ...s, n: s.n + 1 } : e === "reset" ? { n: 0 } : s;
let s = { n: 0 };
for (const e of ["inc", "inc", "reset", "inc"]) { s = reduce(s, e); console.log(e, "->", s.n); }
`), ['Add a "dec" event that never goes below zero.', 'The state never shows a negative number.'],
        [['After the events in the sample, what is the final value?', 1, 0, '1', 'Reset sets 0 and one more inc gives 1.'], ['Where do events go in one-way flow?', 'Up to the code that changes state', 'Directly to the screen', 'To the database only', 'State flows down and events flow up.'], ['Why keep state in one place?', 'Bugs are easier to trace', 'Screens look better', 'Apps start faster', 'One source avoids conflicting copies.']],
        { tools: T, skills: ['State management', 'Unidirectional flow'], example: 'A cart badge shows 3 while the cart shows 2 because two copies of the count drifted apart. A single state removes the mismatch.', resources: { 'compose-samples': 'Read how samples keep state', 'react-native-docs': 'See state in React Native' } }),
      m('lists-navigation', 'Lists and navigation', 'Most apps are lists that open details, and the back stack decides what back does.', ['Render long lists lazily', 'Model navigation as a stack', 'Pass an id and not a whole object'], { 'Lazy list': 'A list that creates only the rows that are visible.', 'Back stack': 'The list of screens the user can go back through.', 'Route': 'The name and arguments of a screen.' },
        'A lazy list creates rows only when they scroll into view, so ten thousand items cost the same memory as ten. Navigation keeps a stack: opening a detail pushes a screen, back pops it. Pass an id to the next screen and load the data there, because a copy of the object can become stale.', 'The sample models a back stack.',
        `
stack = ["home"]
def go(r): stack.append(r)
def back(): 
    if len(stack) > 1: stack.pop()
go("list"); go("detail/7"); back(); go("settings")
print(stack, "depth:", len(stack))
`, ['Draw the screens of an app you use and write the stack after three actions.', 'The stack matches what back would do.'],
        [['What is the depth of the stack at the end of the sample?', 3, 0, '3', 'home, list and settings remain.'], ['Why pass an id to the detail screen?', 'The screen loads fresh data', 'Ids are shorter than screens', 'Objects cannot be sent', 'A copied object may be stale.'], ['What does a lazy list save?', 'Memory and time', 'Rows', 'Users', 'It builds only visible rows.']],
        { tools: T, skills: ['Navigation', 'Lists'], example: 'A feed of 5,000 items freezes the app because all rows are created at once. A lazy list fixes it.', resources: { 'android-basics-compose': 'Follow the navigation lessons', 'flutter-docs': 'Read about lists and navigation' }, replaces: ['mobile-development-m2'] }),
      m('forms-validation-mobile', 'Forms, keyboards and validation', 'Typing on a phone is slow, so the right keyboard and instant, clear validation decide whether a form is finished.', ['Choose the keyboard type for a field', 'Validate while the user types', 'Explain why autofill matters'], { 'Input type': 'A hint that selects the keyboard, such as email or number.', 'Inline validation': 'A message next to the field as soon as it is wrong.', 'Autofill': 'The system filling known values into fields.' },
        'Set the input type, so an email field shows the keyboard with an at sign and a phone field shows digits. Validate when the user leaves the field, with a message that says what to fix, and allow autofill and password managers. Keep forms short, because every extra field loses users.', 'The sample validates three fields.',
        `
import re
rules = {"email": lambda v: re.fullmatch(r"[^@\\s]+@[^@\\s]+\\.[a-z]{2,}", v) is not None, "phone": lambda v: v.isdigit() and 7 <= len(v) <= 15, "pin": lambda v: len(v) == 4 and v.isdigit()}
vals = {"email": "sara@example.com", "phone": "12ab", "pin": "1234"}
print({k: rules[k](v) for k, v in vals.items()})
`, ['Reduce a signup form of your own to the fields that are truly needed.', 'You can justify each remaining field.'],
        [['How many of the three fields in the sample are valid?', 2, 0, '2', 'The phone value has letters.'], ['Which keyboard fits a phone number field?', 'The numeric keyboard', 'The emoji keyboard', 'No keyboard', 'The input type selects a suitable keyboard.'], ['Why validate when the user leaves a field?', 'It gives fast, relevant feedback', 'It hides errors', 'It slows the app', 'The user can fix a mistake at once.']],
        { tools: T, skills: ['Forms', 'Validation'], example: 'A signup form had nine fields and 40% finished. Cutting it to three raised completion to 70%.', resources: { 'nng-ux-basics': 'Read the study guide on forms', 'laws-of-ux': 'Review patterns for effort' } }),
    ], [proj('notes-app', 'A notes app with lists, navigation and validation', 'Build a notes app with a list, a detail and an edit screen, with one state source, validation and a saved draft.', 'It combines the first skills of mobile work in one portfolio app.', ['State', 'Navigation', 'Forms', 'Layout'], T,
      ['Sketch the screens: Draw the list, detail and edit screens and the back stack.', 'Model the state: Write one state and the events that change it.', 'Build the list and detail: Use a lazy list and pass the id.', 'Build the form: Add validation and the right input types.', 'Save the draft: Keep the draft when the app pauses.', 'Test on a device: Rotate it, kill the app and record what survives.'], ['The code', 'A short test report', 'Screenshots'], 'Notes can be created and edited, and a draft survives rotation and a stop of the app.',
      [['State is in one place', 25, 'One source and clear events.'], ['Navigation is correct', 25, 'Back works as expected.'], ['Forms are usable', 25, 'Input types and messages.'], ['Draft survival is tested', 25, 'Documented results.']], ['Copies of state in several screens', 'Touch targets that are too small'], ['Add search'], 'Publish the code and screenshots.', 'Explain what happens to the draft when the system kills the app.', 'An emulator or a phone and an editor.')]),
    lvl('You can load data from a server, store it on the device and work without a network.', [
      m('rest-client', 'Calling an API from an app', 'Networks are slow and fail often on a phone, so every call needs a timeout, an error state and a retry plan.', ['Make a request off the main thread', 'Handle timeouts and errors', 'Parse a response safely'], { 'Main thread': 'The thread that draws the screen and must not block.', 'Timeout': 'The longest time to wait for a response.', 'Serialization': 'Turning data into text or text into data.' },
        'Never call the network on the main thread, because the screen would freeze. Set a timeout, parse the response defensively and map failures to states the user understands: offline, server error or try again. A retry with growing waits helps with short problems, and a cache shows old data while new data loads.', 'The sample retries a flaky call with growing waits.',
        `
import random
random.seed(3)
def flaky():
    if random.random() < 0.6: raise ConnectionError("offline")
    return {"ok": True}
wait = 1; total = 0
for attempt in range(1, 5):
    try: print("attempt", attempt, flaky()); break
    except ConnectionError: total += wait; print("failed, wait", wait); wait *= 2
print("waited", total, "seconds")
`, ['Write the error message you would show for offline, server error and bad data.', 'Each message tells the user what to do.'],
        [['Waits of 1, 2 and 4 seconds happen before the fourth attempt. How many seconds in total?', 7, 0, '1 + 2 + 4', 'The waits add up to 7.'], ['Why not call the network on the main thread?', 'The screen would freeze', 'It is forbidden by law', 'It costs money', 'Drawing and input would wait for the network.'], ['What should a cache show while loading?', 'Old data with a hint', 'Nothing at all', 'An error', 'Users prefer slightly old data to a blank screen.']],
        { tools: T, skills: ['Networking', 'Error handling'], example: 'An app freezes on a slow train because the call runs on the main thread. Moving it to a background task keeps the screen alive.', resources: { 'android-basics-compose': 'Follow the lessons on internet data', 'expo-docs': 'See fetch in Expo' }, replaces: ['mobile-development-m3'] }),
      m('local-storage', 'Storing data on the device', 'Local data makes an app fast and usable offline, and the choice of store depends on the shape of the data.', ['Choose preferences, a database or a file', 'Write parameterized local queries', 'Plan a schema migration'], { 'Preferences': 'Small key and value settings.', 'Local database': 'A structured store such as SQLite on the device.', 'Migration': 'A versioned change of the stored structure.' },
        'Use preferences for small settings, a SQLite database for structured data you query, and files for large blobs. Queries use parameters, as on a server. When the app is updated, the old database on the phone must be upgraded by a migration, or users lose data or crash at start.', 'The sample uses SQLite with a migration.',
        `
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("create table notes(id integer primary key, title text)"); db.execute("pragma user_version = 1")
db.execute("insert into notes(title) values (?)", ("First",))
if db.execute("pragma user_version").fetchone()[0] < 2:
    db.execute("alter table notes add column pinned int default 0"); db.execute("pragma user_version = 2")
print(db.execute("select id, title, pinned from notes").fetchall(), db.execute("pragma user_version").fetchone())
`, ['Write the migration for adding a created_at column to your notes table.', 'Existing rows get a default value.'],
        [['Which store fits the data of a thousand notes you search by title?', 'A local database', 'Preferences', 'A text message', 'A database supports queries and indexes.'], ['What version number does the sample database have at the end?', 2, 0, '2', 'The migration sets version 2.'], ['Why write migrations?', 'Old data must work with the new version', 'To slow the app', 'To change colours', 'An update must not break stored data.']],
        { tools: ['python', 'vscode'], skills: ['Local storage', 'Migrations'], example: 'An update renames a column without a migration, and every existing user crashes at start. A migration prevents it.', resources: { 'sqlite-docs': 'Read the documentation on SQLite', 'android-basics-compose': 'Follow the lessons on databases' } }),
      m('offline-first', 'Offline-first and sync', 'The best apps work without a network and sync later, and syncing needs rules for conflicts.', ['Explain offline-first', 'Queue changes while offline', 'Resolve a conflict with a clear rule'], { 'Offline-first': 'A design in which the local store is the source for the screen.', 'Sync queue': 'A list of changes waiting to be sent.', 'Conflict': 'Two changes to the same item made on different devices.' },
        'In an offline-first app the screen reads from the local database, and the network only updates it. Changes made offline go into a queue and are sent when a connection returns. When two devices changed the same note, a rule such as the latest change wins is simple, and for important data you may need to merge or ask the user.', 'The sample resolves a conflict by timestamp.',
        `
local = {"id": 1, "text": "Buy milk", "t": 100}
remote = {"id": 1, "text": "Buy oat milk", "t": 140}
winner = max(local, remote, key=lambda x: x["t"])
queue = [("update", 1, "Buy tea", 150)]
print("winner:", winner["text"], "| queued:", len(queue))
`, ['Describe what your app does when a user edits a note offline on two devices.', 'You pick a rule and name its cost.'],
        [['Which version wins by timestamp in the sample?', 'Buy oat milk', 'Buy milk', 'Buy tea', 'It has the highest timestamp of the two.'], ['Where does the screen read from in an offline-first app?', 'The local database', 'Always the server', 'A random place', 'The network only refreshes the local store.'], ['What is a cost of latest wins?', 'An earlier change may be lost', 'More memory', 'Slower screens', 'The older edit is discarded.']],
        { tools: ['python', 'vscode'], skills: ['Offline-first', 'Sync'], example: 'A field worker enters data in a tunnel. With a queue the data is stored locally and sent when the signal returns.', resources: { nowinandroid: 'Study the offline-first architecture of this app', 'compose-samples': 'See data layers in samples' } }),
    ]),
    lvl('You can ask for permissions respectfully, run work in the background and debug on a device.', [
      m('permissions-privacy', 'Permissions and privacy', 'Users grant access when they understand why, and apps that ask too early or too much get uninstalled.', ['Ask for a permission at the moment it is needed', 'Explain the reason before the system dialog', 'Collect the minimum data'], { 'Runtime permission': 'A permission the user grants while using the app.', 'Data minimization': 'Collecting only what the feature needs.', 'Privacy policy': 'A document that tells what data you use and why.' },
        'Ask for the camera when the user taps scan, not at the first start. Explain the reason in one sentence and handle a refusal gracefully, because the user may say no and the app should still work. Collect only what you need, store sensitive data safely and write a privacy policy that matches what the app does.', 'The sample models the flow with a refusal.',
        `
def scan(permission):
    if permission == "granted": return "scanning"
    if permission == "denied": return "show: type the code by hand"
    return "ask with reason"
for p in ("unknown", "granted", "denied"): print(p, "->", scan(p))
`, ['List the permissions of an app you use and mark which you think it really needs.', 'You can name the feature behind each one.'],
        [['When should an app ask for the camera?', 'When the user starts a scan', 'At first launch', 'At every start', 'Context makes the reason clear.'], ['What should the app do after a refusal?', 'Offer an alternative', 'Crash', 'Ask again at once', 'The app must stay usable.'], ['How many of the three states in the sample show an alternative path?', 1, 0, '1', 'Only the denied state.']],
        { tools: T, skills: ['Permissions', 'Privacy'], example: 'A flashlight app asks for contacts and location and receives bad reviews. Removing them doubles installs.', resources: { 'owasp-mastg': 'Read the guide on mobile privacy and security' } }),
      m('background-notifications', 'Background work and notifications', 'The system limits background work to save battery, so apps must use its schedulers and notify with care.', ['Explain why background work is limited', 'Use a scheduler for deferred work', 'Write a useful notification'], { 'Work scheduler': 'A system service that runs tasks when conditions allow.', 'Push notification': 'A message sent from a server to the device.', 'Notification channel': 'A category the user can switch off separately.' },
        'Apps cannot run freely in the background. Hand deferred work such as uploads to the system scheduler with conditions such as network and charging, and let it decide when to run. Send notifications only when they matter to the user, group them in channels and never use them for advertising without consent.', 'The sample decides whether a job may run.',
        `
def can_run(job, net, charging, battery):
    if job["needs_wifi"] and net != "wifi": return False
    if job["needs_charging"] and not charging: return False
    return battery > 15
job = {"needs_wifi": True, "needs_charging": False}
print(can_run(job, "wifi", False, 60), can_run(job, "mobile", False, 60), can_run(job, "wifi", False, 10))
`, ['Choose three tasks of an app and the conditions under which each should run.', 'Heavy tasks need wifi or charging.'],
        [['How many of the three checks in the sample allow the job?', 1, 0, '1', 'Only wifi with enough battery.'], ['Why does the system limit background work?', 'To save battery', 'To show ads', 'To reduce screens', 'Constant background work drains the battery.'], ['What is a channel for?', 'Users can control one kind of notification', 'Faster delivery', 'Cheaper messages', 'It separates categories.']],
        { tools: T, skills: ['Background work', 'Notifications'], example: 'A photo app uploads on mobile data and uses a user data plan. The scheduler with a wifi condition fixes the complaint.', resources: { 'android-basics-compose': 'See the lessons on background work', 'expo-docs': 'Read about notifications' } }),
      m('emulators-debugging', 'Emulators, logs and debugging', 'You cannot own every phone, so you need an emulator, logs and a method for finding a bug.', ['Use an emulator and a real device', 'Read a stack trace', 'Debug a layout and a network problem'], { 'Emulator': 'A program that imitates a phone on your computer.', 'Stack trace': 'The chain of calls that led to an error.', 'Breakpoint': 'A marked line where the program pauses.' },
        'Test on an emulator for many sizes and on a real device for speed and sensors. Read a stack trace from the top: the first line names the error, and the first line of your own code is the likely place. Use logs, breakpoints and the network inspector, and change one thing at a time.', 'The sample finds your own frame in a stack trace.',
        `
trace = """NullPointerException: name
  at kotlin.collections.List.get(List.kt:12)
  at com.shop.app.CartViewModel.total(CartViewModel.kt:40)
  at com.shop.app.CartScreen.render(CartScreen.kt:18)"""
own = [l.strip() for l in trace.splitlines() if "com.shop.app" in l][0]
print("look here first:", own)
`, ['Create a deliberate bug in a practice app and find it with a breakpoint.', 'You record the line and the cause.'],
        [['Which line of the trace in the sample is the first of your own code?', 'CartViewModel.kt:40', 'List.kt:12', 'CartScreen.kt:18', 'It is the first line with the app package.'], ['Why test on a real device too?', 'Speed and sensors differ from an emulator', 'Emulators are illegal', 'It is cheaper', 'Real hardware shows real behaviour.'], ['How many lines of the trace are in the app package?', 2, 0, '2', 'CartViewModel and CartScreen.']],
        { tools: ['vscode', 'git'], skills: ['Debugging', 'Emulators'], example: 'A crash only appears on a small phone. The emulator with that screen size reproduces it in a minute.', resources: { 'android-basics-compose': 'Follow the lessons on testing and debugging', 'flutter-docs': 'Use the debugging guide' }, replaces: ['mobile-development-m4'] }),
    ], [proj('offline-app', 'An offline-first app with sync, permissions and tests', 'Build an app that stores data locally, syncs with a server API, asks for one permission correctly and has tests for its logic.', 'This shows the skills that employers ask for in a junior mobile role.', ['Local storage', 'Networking', 'Permissions', 'Testing'], ['vscode', 'nodejs'],
      ['Choose the idea: Pick an app such as a tracker with one device feature.', 'Build the local store: Add a database with a migration.', 'Add sync: Queue changes and send them when online.', 'Add the permission: Ask in context and handle a refusal.', 'Test the logic: Write unit tests for sync and conflict rules.', 'Test on devices: Try offline, rotation and a killed app and record results.'], ['The code', 'The tests', 'A device test report'], 'The app works offline, syncs later and handles a refused permission.',
      [['Offline behaviour is correct', 30, 'Works without network.'], ['Sync and conflicts are tested', 25, 'Rules documented and tested.'], ['Permission flow is respectful', 20, 'Context and refusal.'], ['Report is honest', 25, 'Failures included.']], ['Reading directly from the network on screen', 'Asking permissions at launch'], ['Add push notifications'], 'Publish the repository and the report.', 'Explain your conflict rule and its cost.', 'An emulator, an editor and a small mock server.')]),
    lvl('You can structure an app, make it fast and protect its data.', [
      m('mvvm-architecture', 'Architecture with MVVM and layers', 'A clear structure lets you change the screen without touching the data code and test each part alone.', ['Separate screen, view model and repository', 'Inject dependencies for tests', 'Explain a single source of truth'], { 'ViewModel': 'A class that holds screen state and survives rotation.', 'Repository': 'A class that hides where data comes from.', 'Dependency injection': 'Passing the parts a class needs instead of creating them inside.' },
        'The screen shows state and sends events. The view model holds the state and calls a repository, and the repository decides between the local database and the network. Because the repository is passed in, a test can give the view model a fake one. The local database is the single source of truth.', 'The sample tests a view model with a fake repository.',
        `
class FakeRepo:
    def items(self): return [3, 5, 8]
class ViewModel:
    def __init__(self, repo): self.repo = repo
    def total(self): return sum(self.repo.items())
print(ViewModel(FakeRepo()).total())
`, ['Draw the layers of an app of yours and mark what each may know.', 'The screen knows nothing about the network.'],
        [['What total does the view model in the sample return?', 16, 0, '3 + 5 + 8', 'It sums the three items from the fake repository.'], ['Why inject the repository?', 'A test can use a fake one', 'It saves memory', 'It draws faster', 'The class does not create its own dependencies.'], ['What is the single source of truth?', 'The local database', 'The screen', 'The network request', 'All screens read from it.']],
        { tools: ['vscode'], skills: ['Architecture', 'Dependency injection'], example: 'A screen calls the network directly, and every test needs a server. After adding a repository, tests run in milliseconds.', resources: { nowinandroid: 'Study the architecture of the app', 'compose-samples': 'Compare sample structures' }, replaces: [] }),
      m('mobile-performance', 'Startup, memory and smooth scrolling', 'Users judge an app in seconds, and a dropped frame or a slow start is felt immediately.', ['State the frame budget', 'Find work that blocks drawing', 'Reduce start time'], { 'Frame budget': 'The time to draw one frame, 16.7 ms at 60 frames per second.', 'Jank': 'Visible stutter from dropped frames.', 'Cold start': 'Starting the app when its process is not running.' },
        'At 60 frames per second each frame must be ready in about 16.7 milliseconds, and at 120 in 8.3. Heavy work on the main thread, large images and layouts that rebuild too much cause jank. Measure with the platform profiler, move work off the main thread, size images to the screen and delay what is not needed at start.', 'The sample computes budgets and finds frames over them.',
        `
for fps in (60, 90, 120): print(fps, "fps ->", round(1000 / fps, 1), "ms")
frames = [12, 14, 15, 48, 13, 16, 40, 12]
print("slow frames:", sum(1 for f in frames if f > 1000 / 60))
`, ['Measure the start time of a practice app and list two things you could delay.', 'You have a number before any change.'],
        [['How many milliseconds does one frame have at 120 frames per second (1 decimal)?', 8.3, 0.05, '1000 / 120', '1000 divided by 120.'], ['How many frames in the sample are over the 60 fps budget?', 2, 0, '2', 'The 48 and 40 are slow.'], ['What causes jank?', 'Heavy work on the main thread', 'Dark mode', 'Short lists', 'Drawing waits for the work.']],
        { tools: ['vscode'], skills: ['Performance', 'Profiling'], example: 'A feed scrolls badly because every row decodes a 4 MB image. Resizing images to the display size fixes it.', resources: { 'compose-samples': 'Look at performance guidance in samples', 'react-native-docs': 'Read the performance overview' } }),
      m('mobile-security', 'Securing an app and its data', 'Phones get lost and apps get unpacked, so secrets and data must be protected in the app and on the server.', ['Keep secrets out of the app', 'Store tokens in secure storage', 'Use TLS and check inputs'], { 'Secure storage': 'A system store for secrets backed by hardware where available.', 'Certificate pinning': 'Accepting only a known server certificate.', 'Obfuscation': 'Making code harder to read, which is not real protection.' },
        'Anything inside the app can be extracted, so API keys that grant powerful rights must stay on the server. Store session tokens in the secure storage of the system, use TLS for all traffic and validate input on the server, because the app can be modified. The OWASP Mobile guide lists the checks to run before release.', 'The sample scans source text for secrets.',
        `
import re
src = 'val url = "https://api.shop.test"\\nval key = "sk_live_9f8a7b6c5d4e3f2a1b0c"\\nval name = "Shop"'
hits = re.findall(r'(sk_live_\\w+|AKIA\\w{12,})', src)
print("secrets found:", len(hits))
`, ['Check an app of yours for keys in the source and decide where each one belongs.', 'No powerful key is left in the app.'],
        [['How many secrets does the scan in the sample find?', 1, 0, '1', 'One live key is in the source.'], ['Does obfuscation protect a secret?', 'No, it only slows reading', 'Yes, completely', 'Only on Android', 'Determined people can still extract it.'], ['Where should session tokens be stored?', 'In secure storage', 'In a text file', 'In the app name', 'The system store protects them better.']],
        { tools: ['vscode'], skills: ['Mobile security'], example: 'An app with a payment key in its code is unpacked in ten minutes. Moving the key to the server removes the risk.', resources: { 'owasp-mastg': 'Use the testing guide as a checklist', 'owasp-cheatsheets': 'Read the mobile cheat sheet' } }),
    ], [proj('architected-app', 'A tested, layered app with a performance and security review', 'Refactor your app into screen, view model and repository, add unit tests, measure two performance numbers and run a security checklist.', 'It proves that you can build an app that a team can maintain.', ['Architecture', 'Testing', 'Performance', 'Security'], ['vscode', 'git'],
      ['Draw the layers: Write down which layer may call which other layer.', 'Refactor: Move network and storage into a repository.', 'Test: Unit tests with a fake repository.', 'Measure: Record start time and slow frames before and after.', 'Review security: Run a checklist from the OWASP guide.', 'Write a note: Describe findings, fixes and open risks.'], ['The code', 'The tests', 'The measurements', 'The security note'], 'Tests run without a device and the numbers show an improvement.',
      [['Layers are clean', 25, 'No cross-layer shortcuts.'], ['Tests run without a device', 25, 'Fakes used.'], ['Measurements are honest', 25, 'Before and after.'], ['Security review is real', 25, 'Findings fixed.']], ['Putting logic in screens', 'Measuring only on one device'], ['Add screenshot tests'], 'Publish the code and the note.', 'Explain why the view model survives rotation.', 'An emulator and a test runner.')]),
    lvl('You can release an app, watch it in the field and choose a platform strategy.', [
      m('release-signing', 'Build, sign and release', 'A store release is a signed package that must pass a checklist, and losing the signing key can block updates forever.', ['Explain app signing', 'Version a release', 'Run the pre-release checklist'], { 'Signing key': 'The key that proves an update comes from you.', 'Version code': 'A number that must grow with each release.', 'Staged rollout': 'Releasing to a small share of users first.' },
        'Every release is signed with a key, and the store only accepts updates signed with the same key, so keep it backed up and secret or use the store managed signing. Increase the version for each upload. Run a checklist for crashes, permissions, privacy text and store rules, and release to a small share of users first, so a fault hits few.', 'The sample checks a release checklist and a rollout plan.',
        `
checklist = {"version raised": True, "signed": True, "privacy policy linked": False, "no debug logs": True}
print("blockers:", [k for k, v in checklist.items() if not v])
share = 5
for day in range(1, 5): print("day", day, "rollout", min(100, share * 2 ** (day - 1)), "%")
`, ['Write the release checklist for an app of yours and run it.', 'Every item has an owner and a result.'],
        [['A rollout starts at 5% and doubles each day. What share on day 4?', 40, 0, '5 * 2 ** 3', '5 doubled three times is 40.'], ['What happens if you lose the signing key?', 'You may not be able to update the app', 'Nothing', 'The app becomes faster', 'Updates must be signed with the same key.'], ['Why do a staged rollout?', 'A fault hits few users', 'It is cheaper', 'It hides bugs', 'You can stop before everyone has it.']],
        { tools: ['git', 'vscode'], skills: ['Release', 'Signing'], example: 'A release with a crash goes to 5% of users, the crash rate alarm fires and the rollout is stopped before most users are affected.', resources: { fastlane: 'Automate builds and uploads', 'expo-docs': 'See the build and submit guide' }, replaces: ['mobile-development-m5'] }),
      m('crash-analytics', 'Crash reports and analytics with consent', 'After release you learn about problems from reports, and you may only measure users with their consent.', ['Read a crash-free rate', 'Prioritize crashes by users affected', 'Collect analytics with consent'], { 'Crash-free users': 'The share of users who did not meet a crash.', 'Analytics event': 'A recorded user action for product decisions.', 'Consent': 'The user agrees to the data collection.' },
        'Crash reports group crashes by cause, and you fix the one that affects the most users first. A crash-free rate of 99.5% means 5 of 1,000 users had a crash. Analytics events should be few, named clearly and collected only with consent and without personal data, and the user must be able to refuse.', 'The sample ranks crashes by affected users.',
        `
crashes = {"NPE in Cart": 420, "Timeout in Sync": 130, "OOM in Gallery": 45}
users = 20000
for k, n in sorted(crashes.items(), key=lambda x: -x[1]): print(k, n, "users", round(n / users * 100, 2), "%")
print("crash-free:", round((1 - sum(crashes.values()) / users) * 100, 2), "%")
`, ['Choose five events for an app of yours and write the question each answers.', 'Each event serves a decision and avoids personal data.'],
        [['420 of 20,000 users meet one crash. What percent is that?', 2.1, 0.01, '420 / 20000 * 100', '420 divided by 20,000.'], ['Which crash should be fixed first?', 'The one affecting the most users', 'The newest one', 'The shortest one', 'It removes the most pain.'], ['What is needed before analytics?', 'The consent of the user', 'A bigger phone', 'A new logo', 'Collection without consent is not acceptable.']],
        { tools: ['vscode'], skills: ['Crash reporting', 'Analytics ethics'], example: 'A new release raises crashes from 0.4% to 2.1% of users. The report shows one cause and a hotfix restores the rate.', resources: { 'owasp-cheatsheets': 'Read about logging and privacy', fastlane: 'See release automation' } }),
      m('platform-strategy', 'Choosing native or cross-platform', 'The right platform strategy depends on the team, the app and the budget, not on fashion.', ['Compare Kotlin, Swift, Flutter and React Native', 'Weigh team skills and app needs', 'Decide with criteria'], { 'Native': 'Using the platform language and tools directly.', 'Shared code': 'Logic or interface used on several platforms.', 'Total cost': 'Build, maintain and staff cost over the life of the app.' },
        'Native apps give the best access to new platform features and the smoothest feel, but you need two teams for two platforms. Flutter and React Native share most code and speed up small teams, with some limits for special hardware features and a dependency on the framework. A web developer team may prefer React Native, and a design heavy app may prefer Flutter. Decide with weighted criteria, and revisit when the situation changes.', 'The sample scores three options with weights that you can change.',
        `
w = {"team skill": 4, "platform features": 2, "time to market": 3}
opts = {"Kotlin+Swift": {"team skill": 2, "platform features": 5, "time to market": 2}, "Flutter": {"team skill": 3, "platform features": 3, "time to market": 5}, "React Native": {"team skill": 5, "platform features": 3, "time to market": 4}}
for k, v in opts.items(): print(k, sum(w[c] * v[c] for c in w))
`, ['Choose weights for an app idea of your own and score the options.', 'The result and the weights are written down.'],
        [['What total does Flutter score in the sample?', 33, 0, '4 * 3 + 2 * 3 + 3 * 5', '12 + 6 + 15.'], ['When might native be best?', 'When you need new platform features and have teams for both', 'Always', 'Never', 'The strengths of native fit the need and the team.'], ['Why revisit the decision later?', 'Teams and needs change', 'Tools never change', 'It is fun', 'The best option can change over time.']],
        { tools: ['vscode'], skills: ['Platform strategy', 'Trade-offs'], example: 'A web agency chooses React Native because its developers know React, and ships two platforms in four months.', resources: { 'react-native-docs': 'Read the overview', 'flutter-docs': 'Read the introduction', 'swift-book': 'See the Swift language guide', 'apple-develop-in-swift': 'Try the Swift tutorials' } }),
    ], [proj('store-ready-app', 'A store-ready release package with monitoring and a platform note', 'Prepare an app for release: signed build, store listing text, privacy policy, a staged rollout plan, crash monitoring and a written platform decision.', 'It shows the end of the road from code to users.', ['Release', 'Monitoring', 'Privacy', 'Strategy'], ['git', 'vscode'],
      ['Prepare the build: Version, sign and test the release build.', 'Write the listing: Store text, screenshots and a privacy policy that matches the app.', 'Plan the rollout: Define stages and the numbers that stop it.', 'Add monitoring: Crash reports and three consented events.', 'Run the checklist: Test permissions, offline and a killed app.', 'Write the platform note: Explain your platform choice with criteria.'], ['The release package', 'The checklist result', 'The rollout plan', 'The platform note'], 'A reviewer can build the package from your notes and the checklist has no open blockers.',
      [['Release package is complete', 30, 'Signed and versioned.'], ['Privacy text matches the app', 25, 'No hidden data.'], ['Rollout and monitoring are defined', 25, 'Stop numbers named.'], ['Platform note is reasoned', 20, 'Criteria and costs.']], ['Losing the signing key', 'A privacy text that does not match the app'], ['Automate the build with a script'], 'Publish the notes and the package description.', 'Explain how you would stop a bad release.', 'A finished app and a build tool.')]),
  ],
};
