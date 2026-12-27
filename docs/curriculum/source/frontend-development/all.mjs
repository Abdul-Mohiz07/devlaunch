import { mod, proj, lvl, js, ts, css } from '../_h.mjs';

const T = ['vscode', 'nodejs'];

export default {
  index: {
    introduction: [
      'Frontend developers build what people see and touch in a browser: pages, forms, dashboards and apps. The work needs more than looks. An interface must load fast, work with a keyboard and a screen reader, handle errors and stay maintainable.',
      'You start with the structure of a page and finish with tested, accessible, fast interfaces built from components with a small design system. Samples run in Node.js, so you need no browser to check the logic, and a browser for the visual parts.',
    ],
    whoFor: 'Beginners who want to build for the web, designers who want to code, and backend developers who want to build their own interfaces.',
    prerequisites: 'You can use a computer and a text editor. No programming is assumed; JavaScript is introduced in the first level.',
    start: 'Begin with "A page is a tree of elements". If you already write HTML and CSS, take the placement check.',
    equipment: 'Any computer with 8 GB of memory, a modern browser, VS Code and Node.js. All are free. Test on a real phone as well if you can.',
    careers: [
      { title: 'Junior frontend developer', stage: 'entry', does: 'Builds pages and components from designs, fixes layout and accessibility bugs and writes simple tests. Reachable after the Intermediate level.', skills: ['HTML and CSS', 'JavaScript', 'Responsive layout', 'Git'], tools: ['vscode', 'git'], interview: ['Explain the box model and box-sizing.', 'What happens when you type a URL and the page appears?'] },
      { title: 'Frontend engineer', stage: 'middle', does: 'Owns features in a React and TypeScript code base, with tests, performance work and accessibility. Reachable after the Advanced level.', skills: ['TypeScript', 'React', 'Testing', 'Web performance'], tools: ['nodejs', 'vscode'], interview: ['How do you prevent a stale value inside an effect?', 'Which metrics do you check for page speed?'] },
      { title: 'Design systems engineer', stage: 'middle', does: 'Builds shared components and tokens that many teams use, and keeps them accessible and documented. Reachable after the Expert level.', skills: ['Design tokens', 'Component APIs', 'Accessibility', 'Documentation'], tools: ['nodejs'], interview: ['How would you version a component library?', 'How do tokens keep a brand consistent?'] },
    ],
    career: {
      overview: 'Almost every company with a website or an app needs frontend developers. Employers look at what you have built: a live project with clean code, tests and good accessibility says more than a certificate, and none is listed for this field.',
      entryRoutes: ['Build three projects and put them online with their code', 'Take over the website of a club, shop or school with the owner\'s permission', 'Contribute fixes to an open-source interface library', 'Join a small agency or start-up as an intern'],
      portfolio: ['An accessible form with validation and keyboard tests', 'A data-driven interface with loading, error and empty states', 'A small component library with tests and documentation'],
      certifications: [],
    },
    readiness: ['I can structure a page with semantic HTML', 'I can lay out a page with flexbox and grid and make it responsive', 'I can explain closures, promises and the event loop with an example', 'I can build components with state in React and TypeScript', 'I can test an interface by keyboard and check colour contrast', 'I can measure and improve page speed', 'I can write a test for a component and run it on every change'],
    specializations: ['Design systems', 'Web performance', 'Accessibility', 'Full-stack web development'],
  },
  levels: [
    lvl('You can describe a page as a tree, lay boxes out with CSS and write simple JavaScript functions.', [
      mod('html-tree-semantics', 'A page is a tree of elements', 'Browsers, search engines and screen readers all read the structure of a page, so the right elements matter more than the look.',
        ['Describe a page as a tree of elements', 'Choose semantic elements for landmarks', 'Count landmarks in a document'],
        { 'Element': 'A part of the page marked by tags such as p or nav.', 'Semantic HTML': 'HTML elements chosen for their meaning, not only for their look.', 'Landmark': 'A region such as header, nav, main or footer that assistive technology can jump to.' },
        [['Meaning first', 'A div says nothing about its content, but a nav says that it holds navigation and a button says that it can be pressed. Screen readers list the landmarks of a page, and keyboard users get a working button for free, with focus and the Enter key. Use headings in order, h1 once and then h2 and h3, because they form the outline of the page.'],
         ['Check a document', 'The sample counts landmarks in a small page with a regular expression, as a stand-in for a real parser.', js(`
const html = "<header></header><nav></nav><main><h1>Shop</h1><h2>Offers</h2></main><footer></footer>";
const count = (tag) => (html.match(new RegExp("<" + tag + "[ >]", "g")) || []).length;
for (const tag of ["header", "nav", "main", "footer", "h1"]) console.log(tag, count(tag));
`)]],
        ['Write the outline of a page for a bakery with header, navigation, main content with two sections and a footer.', 'Every region uses a semantic element and the headings go in order.'],
        [['A page has one h1 and three h2 headings. How many headings does it have?', 4, 0, '1 + 3', 'One h1 plus three h2 is four headings.'],
         ['Why use a button element and not a div with a click handler?', 'A button works with the keyboard and screen readers', 'A div cannot have text', 'A button loads faster', 'The browser gives a button focus and key support by default.'],
         ['What is a landmark?', 'A region that assistive technology can jump to', 'A picture with a caption', 'A link to another site', 'Elements such as nav and main mark the regions of a page.']],
        { tools: T, skills: ['Semantic HTML', 'Page structure'], example: 'A shop page uses divs for everything. A screen reader user cannot find the navigation, and replacing three divs with header, nav and main fixes it.', resources: { 'vite-docs': 'Learn the build tool.', 'mdn-learn': 'Learn HTML structure and elements', 'ms-web': 'Follow the web basics lessons' }, replaces: ['frontend-development-m1'] }),
      mod('css-box-layout', 'The box model and layout', 'Every element is a box with content, padding, border and margin, and most layout bugs are miscounted boxes.',
        ['Compute the real width of a box', 'Explain box-sizing', 'Choose flexbox or grid for a layout'],
        { 'Box model': 'The model in which each element has content, padding, border and margin.', 'Flexbox': 'A layout in one direction that distributes space between items.', 'Grid': 'A layout in rows and columns.' },
        [['Add the boxes', 'With the default box-sizing, a width of 300 px describes only the content. Add padding of 20 px on both sides and a border of 2 px on both sides and the box is 344 px wide. With box-sizing: border-box, the width includes padding and border, so the box stays at 300 px. Most projects set border-box for all elements. Use flexbox to line up items in a row or column, and grid when you need rows and columns together.'],
         ['In CSS', 'The rule below sets border-box for all elements and builds a card list with a grid. It is shown and checked for syntax.', css(`
* { box-sizing: border-box; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; }
.card { padding: 1rem; border: 2px solid #ccc; }
`)]],
        ['Compute the rendered width of a box of 200 px with padding 10 px and border 1 px on all sides, for both box-sizing values.', 'You get 222 px and 200 px.'],
        [['Width 300 px, padding 20 px per side and border 2 px per side with the default box-sizing. How wide is the box in px?', 344, 0, '300 + 2 * 20 + 2 * 2', '300 + 40 + 4 = 344.'],
         ['What does box-sizing: border-box change?', 'Width includes padding and border', 'Margins disappear', 'Text becomes bold', 'The set width is the total of content, padding and border.'],
         ['When is grid better than flexbox?', 'When rows and columns must align together', 'When items are only in one row', 'When there are no items', 'Grid controls both directions at once.']],
        { tools: T, skills: ['CSS layout', 'Box model'], example: 'A developer adds padding to a column of exactly one third of the page and the layout breaks into two rows. Border-box restores the arithmetic.', resources: { 'mdn-learn': 'Learn CSS layout', 'odin': 'Practise with the layout projects' } }),
      mod('js-functions-closures', 'JavaScript values, functions and closures', 'Interfaces are driven by functions that remember state, and closures are how they remember it.',
        ['Write functions and arrow functions', 'Explain a closure with a counter', 'Use array methods map and filter'],
        { 'Function': 'A block of code with a name that takes inputs and returns a value.', 'Closure': 'A function that keeps access to the variables where it was created.', 'Array method': 'A built-in function on lists, such as map or filter.' },
        [['Functions that remember', 'A function can return another function. The inner function still sees the variable of the outer one after the outer function has finished. This is a closure, and it is how a counter, a cache or the state of a component stays alive. The array methods map and filter build new lists without changing the old one, which makes code easier to follow.'],
         ['A counter', 'The sample builds two independent counters and filters a list.', js(`
function makeCounter() { let n = 0; return () => ++n; }
const a = makeCounter(), b = makeCounter();
console.log(a(), a(), a(), b());
console.log([1, 2, 3, 4, 5, 6].filter((x) => x % 2 === 0).map((x) => x * 10));
`)]],
        ['Write a function makeAdder(n) that returns a function adding n, and test it with two values.', 'Each adder keeps its own n.'],
        [['After a = makeCounter(), what does the third call a() return in the sample?', 3, 0, '3', 'The counter starts at 0 and increases by 1 on each call.'],
         ['What does the filter method return?', 'A new list with the items that pass the test', 'The same list changed in place', 'A single number', 'filter builds a new array and leaves the old one unchanged.'],
         ['Why does a closure keep its value after the outer function ends?', 'The inner function holds a reference to the variable', 'The value is copied to disk', 'The browser stores it', 'The variable stays alive as long as a function can reach it.']],
        { tools: T, skills: ['JavaScript functions', 'Closures'], example: 'A like button keeps a count in a closure. Each button created by the same function has its own count.', resources: { 'javascript-info': 'Read the chapters on functions and closures', freecodecamp: 'Practise JavaScript basics' }, replaces: ['frontend-development-m2'] }),
    ]),
    lvl('You can react to events, run asynchronous code in the right order and model the states of a data request.', [
      mod('dom-events', 'DOM events and bubbling', 'User actions arrive as events that travel through the tree, and delegation uses this to handle many items with one listener.',
        ['Explain capture, target and bubbling', 'Use event delegation', 'Prevent default behaviour only when needed'],
        { 'Event': 'A message that something happened, such as a click.', 'Bubbling': 'The way an event moves from the clicked element up through its parents.', 'Event delegation': 'One listener on a parent that handles events from many children.' },
        [['Up the tree', 'A click on a button inside a list item inside a list is also seen by the item and the list, from the inside to the outside. A single listener on the list can check which child was clicked, so new items work without new listeners. Stop the default action, such as following a link, only when your code takes over the whole job.'],
         ['Simulate the path', 'The sample walks the path of an event up a small tree.', js(`
const tree = { id: "button", parent: { id: "li", parent: { id: "ul", parent: { id: "body", parent: null } } } };
const path = [];
for (let n = tree; n; n = n.parent) path.push(n.id);
console.log(path.join(" -> "));
`)]],
        ['Extend the tree with a section above the body and predict the new path.', 'The section comes last in the printed path.'],
        [['An event starts on a button that has three ancestors. How many elements see the event while it bubbles (button included)?', 4, 0, '1 + 3', 'The button and its three ancestors.'],
         ['Why use event delegation for a long list?', 'One listener serves all items, including new ones', 'It stops events from firing', 'It makes the list shorter', 'Items added later still bubble to the parent listener.'],
         ['Which direction does bubbling take?', 'From the target up to the root', 'From the root down to the target', 'Between siblings only', 'Events travel to the parents after the target.']],
        { tools: T, skills: ['DOM events', 'Delegation'], example: 'A to-do list adds items dynamically. One listener on the list handles checking and deleting for every item, old or new.', resources: { 'mdn-reference': 'Look up events and the DOM', 'javascript-info': 'Read the chapters on events' } }),
      mod('async-event-loop', 'Promises and the event loop', 'JavaScript runs one thing at a time, and the order of callbacks decides whether an interface feels right or shows wrong data.',
        ['Predict the order of synchronous, promise and timer callbacks', 'Use async and await', 'Handle a failed promise'],
        { 'Event loop': 'The mechanism that picks the next task when the current code ends.', 'Promise': 'An object that stands for a value that arrives later or an error.', 'Microtask': 'A small task such as a promise callback that runs before the next timer.' },
        [['Order of work', 'The code of the current script runs first. Then promise callbacks run, because they are microtasks. Timers run after that, even with a delay of 0. So the output of the sample below is A, B, C and then D. Async functions pause at await and continue later in the same order. Always handle errors with try and catch or a catch on the promise.'],
         ['See the order', 'The sample prints the order and handles an error.', js(`
console.log("A");
setTimeout(() => console.log("D"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("B");
(async () => { try { await Promise.reject(new Error("fail")); } catch (e) { console.log("caught:", e.message); } })();
`)]],
        ['Add a second promise callback before the timer and predict the output order.', 'Both promise callbacks print before the timer text.'],
        [['In the sample, which letter is printed last of A, B, C and D?', 'D', 'C', 'A', 'The timer runs after synchronous code and promise callbacks.'],
         ['What runs first after the synchronous code ends?', 'Promise callbacks', 'Timers with a delay of 0', 'Network requests', 'Microtasks such as promise callbacks come before timers.'],
         ['What does await do in an async function?', 'It pauses that function until the promise settles', 'It blocks the whole browser', 'It cancels the promise', 'Other code can run while the function waits.']],
        { tools: T, skills: ['Asynchronous code', 'Promises'], example: 'A search box shows results from an older request after a newer one, because the answers came back in a different order. The code must ignore the stale answer.', resources: { 'javascript-info': 'Study promises and async functions' } }),
      mod('request-states', 'Loading, error and empty states', 'Every request has at least four outcomes, and an interface that handles only success looks broken in real life.',
        ['List the states of a data request', 'Model the states as one value', 'Show a useful message for each state'],
        { 'State machine': 'A model in which a system is in exactly one of a set of states.', 'Empty state': 'The view when a request succeeds but there is nothing to show.', 'Optimistic update': 'Showing the result of an action before the server confirms it.' },
        [['Four states', 'A request is idle, loading, failed or done, and a done request can return an empty list. Keep these in one variable, for example a status field, and not in several separate flags that can contradict each other. Each state needs its own view: a spinner or a skeleton while loading, a clear message and a retry button for errors and a helpful text for an empty list.'],
         ['Choose the view', 'The sample maps a state to a message.', js(`
function view(state) {
  switch (state.status) {
    case "loading": return "Loading...";
    case "error": return "Could not load: " + state.message + " [Retry]";
    case "done": return state.items.length ? state.items.length + " items" : "Nothing here yet";
    default: return "";
  }
}
console.log(view({ status: "loading" }), "|", view({ status: "done", items: [] }), "|", view({ status: "error", message: "offline" }));
`)]],
        ['Add a state "stale" for data that is old while a new request loads and decide what to show.', 'Old data is shown with a hint that an update is on the way.'],
        [['A request can be idle, loading, error or done. How many states is that without counting empty?', 4, 0, '4', 'Four named states.'],
         ['Why keep the status in one variable?', 'Separate flags can contradict each other', 'It saves memory', 'It speeds up the network', 'One status cannot be loading and done at once.'],
         ['What should an error state offer the user?', 'A clear message and a way to retry', 'A blank page', 'A longer spinner', 'The user needs to know what happened and what to do.']],
        { tools: T, skills: ['State modelling', 'Error handling'], example: 'A dashboard shows an empty page when the server is slow. Adding skeleton placeholders and an error message with a retry button removes most support complaints.', resources: { fullstackopen: 'See the part on communicating with a server' } }),
    ]),
    lvl('You can type your code with TypeScript and build components with state and effects in React.', [
      mod('typescript-types', 'TypeScript types that catch bugs', 'Types turn many runtime errors into editor warnings, especially at the borders between components.',
        ['Annotate functions and objects', 'Use union types for states', 'Narrow a type with a check'],
        { 'Type': 'A description of the shape of a value.', 'Union type': 'A type that is one of several alternatives.', 'Type narrowing': 'Using a check so the compiler knows which alternative a value has.' },
        [['Describe the data', 'A type says that a user has a name that is a string and an age that is a number. A union such as "loading" | "error" | "done" lists the possible states, and the compiler tells you if a switch forgets one. After a check like typeof x === "string", the compiler knows that x is a string in that branch. Types exist only while you write, and they are removed before the code runs.'],
         ['Union and narrowing', 'The sample uses a union for the result of a request.', ts(`
type Result = { ok: true; value: number } | { ok: false; error: string };
function show(r: Result): string {
  return r.ok ? "value " + r.value : "error " + r.error;
}
console.log(show({ ok: true, value: 7 }), show({ ok: false, error: "offline" }));
`)]],
        ['Add a third alternative "pending" to Result and let the compiler show the places that need an update.', 'Your code handles the new alternative.'],
        [['Which keyword describes a value that is one of several alternatives?', 'Union type', 'Closure', 'Event', 'A union lists the allowed alternatives.'],
         ['When do types exist?', 'While you write and compile', 'In the running browser', 'Only on the server', 'Type annotations are removed from the output code.'],
         ['What does narrowing do?', 'Tells the compiler which alternative applies', 'Deletes unused code', 'Makes the page load faster', 'A check inside a branch fixes the type there.']],
        { tools: T, skills: ['TypeScript', 'Type modelling'], example: 'A function receives a user that may be null. The compiler forces a check before reading the name, and a whole class of crashes disappears.', resources: { 'typescript-handbook': 'Read the handbook on everyday types' }, replaces: ['frontend-development-m3'] }),
      mod('react-state-reducer', 'React state and reducers', 'A component shows a view of its state, and a reducer makes every change to that state explicit and testable.',
        ['Explain that the view is a function of the state', 'Write a reducer as a pure function', 'Avoid duplicating state'],
        { 'State': 'Data that a component remembers between renders.', 'Reducer': 'A function that takes the old state and an action and returns the new state.', 'Derived value': 'A value that can be computed from the state and need not be stored.' },
        [['State in, view out', 'In React, you describe what the screen shows for a given state and React updates the page when the state changes. A reducer collects all changes in one pure function: it never changes the old state but returns a new one. Pure functions are easy to test without a browser. Do not store a value that you can compute, like the total of a cart; compute it from the items.'],
         ['A cart reducer', 'The sample is a reducer that you can run and test in Node.js.', js(`
function cart(state, action) {
  if (action.type === "add") return [...state, action.item];
  if (action.type === "remove") return state.filter((i) => i.id !== action.id);
  return state;
}
let s = [];
s = cart(s, { type: "add", item: { id: 1, price: 5 } });
s = cart(s, { type: "add", item: { id: 2, price: 7 } });
s = cart(s, { type: "remove", id: 1 });
console.log(s.length, s.reduce((t, i) => t + i.price, 0));
`)]],
        ['Add an action "clear" that empties the cart and test it.', 'The state is an empty list after the action.'],
        [['A cart has items at prices 5 and 7, and the first is removed. What is the total price?', 7, 0, '7', 'Only the item with price 7 remains.'],
         ['What must a reducer never do?', 'Change the old state in place', 'Return a new state', 'Read the action type', 'Mutating the old state breaks change detection and tests.'],
         ['Why not store the cart total in state?', 'It can be computed and could get out of sync', 'Numbers cannot be stored', 'It makes the page slower', 'A stored copy can disagree with the items.']],
        { tools: T, skills: ['React state', 'Pure functions'], example: 'A shop cart had a bug where the total did not match the items. Computing the total from the items removed the bug and the code for it.', resources: { 'react-docs': 'Study state and reducers in the docs', fullstackopen: 'Build a React app step by step' }, replaces: ['frontend-development-m4'] }),
      mod('react-effects-data', 'Effects, data and stale values', 'An effect connects a component to the outside world, and a wrong dependency list is the most common source of stale data.',
        ['Explain when an effect runs', 'Write the dependency list correctly', 'Ignore an outdated response'],
        { 'Effect': 'Code that runs after rendering to sync with something outside React.', 'Dependency list': 'The values an effect uses; the effect reruns when one changes.', 'Cleanup': 'A function that undoes the work of an effect before the next run.' },
        [['Sync, not run once', 'An effect describes how to keep something in sync with state, for example a request for the user with a given id. The dependency list names every value the effect reads, so the effect reruns when the id changes. Forgetting the id gives stale data. When the id changes quickly, an older response may arrive after a newer one, so the cleanup marks the old request as ignored.'],
         ['Ignore the stale answer', 'The sample simulates two requests where the first answer arrives late.', js(`
let latest = 0;
function request(id, delay) {
  const mine = ++latest;
  return new Promise((r) => setTimeout(() => r(id), delay)).then((v) => console.log(mine === latest ? "use " + v : "ignore " + v));
}
request("user-1", 30); request("user-2", 5);
`)]],
        ['Change the delays so that the first request finishes first and check what is used.', 'Both answers arrive in order, but only the latest is used.'],
        [['Two requests are started and the first finishes last. How many answers does the interface use?', 1, 0, '1', 'Only the latest request is used; the older answer is ignored.'],
         ['What does the dependency list tell React?', 'When to rerun the effect', 'Which components to remove', 'Which file to load', 'The effect reruns when a listed value changes.'],
         ['What is the job of the cleanup function?', 'To undo or cancel the previous run', 'To start the next request', 'To close the browser', 'Cleanup cancels subscriptions or marks old work as ignored.']],
        { tools: T, skills: ['React effects', 'Data fetching'], example: 'A profile page shows the data of the previous user for a moment when the id changes. Adding the id to the dependency list and ignoring the old answer fixes it.', resources: { 'react-docs': 'Read the pages about effects', 'eslint-docs': 'Use lint rules that check dependency lists' } }),
    ], [
      proj('accessible-form-app', 'An accessible form with validation and states', 'Build a registration form with clear labels, validation messages, keyboard use and all request states, and test it with the keyboard.', 'Forms are the most common interface in business, and accessibility problems in forms stop real users.', ['Semantic HTML', 'JavaScript', 'Request states', 'Accessibility'], ['vscode', 'nodejs'],
        ['Plan the fields: List each field with its label, type and rule.', 'Write the HTML: Use labels, fieldset and native input types.', 'Validate: Write pure functions for each rule and test them in Node.js.', 'Show messages: Link each message to its field and move focus to the first error.', 'Add request states: Show loading, error and success with a simulated server.', 'Test by keyboard: Complete the form without a mouse and write down what you fixed.'],
        ['The code', 'The test results', 'A short accessibility note'], 'A user can complete the form with the keyboard only, and every error message is linked to its field.',
        [['Structure and labels are correct', 30, 'Every input has a visible label and native type.'], ['Validation is tested', 25, 'Pure functions with tests.'], ['States are handled', 20, 'Loading, error and success are shown.'], ['Keyboard use works', 25, 'Focus order and error focus are right.']],
        ['Using placeholders instead of labels', 'Colour as the only sign of an error'], ['Add a language switch'], 'Publish the form online with the tests and the note.', 'Explain how a screen reader user would experience your form.', 'A text editor, Node.js and a browser.'),
    ]),
    lvl('You can build accessible, responsive interfaces and check them against measurable rules.', [
      mod('contrast-forms-a11y', 'Colour contrast and accessible forms', 'Contrast and labels decide whether people with low vision or other needs can use a page, and both can be calculated or tested.',
        ['Compute the contrast ratio of two colours', 'Compare it with the 4.5 to 1 level for normal text', 'Link labels and messages to fields'],
        { 'Contrast ratio': 'The ratio of the relative luminance of two colours, from 1 to 21.', 'Accessible name': 'The text by which assistive technology names an element.', 'WCAG': 'The Web Content Accessibility Guidelines.' },
        [['A number for readability', 'The Web Content Accessibility Guidelines ask for a contrast ratio of at least 4.5 to 1 for normal text at the AA level, and 3 to 1 for large text. The ratio is (L1 + 0.05) / (L2 + 0.05), where L is the relative luminance from 0 for black to 1 for white. Check the current version of the guidelines for the exact rules. Every input needs a label that is connected to it, and error messages must be linked to the field they describe.'],
         ['Compute it', 'The sample computes the ratio for black on white and for a mid grey on white.', js(`
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
console.log(ratio([0, 0, 0], [255, 255, 255]).toFixed(2), ratio([119, 119, 119], [255, 255, 255]).toFixed(2));
`)]],
        ['Find a grey value darker than 119 that passes 4.5 to 1 on white and test it.', 'Your value gives a ratio of at least 4.5.'],
        [['White has a luminance of 1 and black 0. What is their contrast ratio?', 21, 0, '(1 + 0.05) / (0 + 0.05)', '1.05 / 0.05 = 21.'],
         ['What ratio does the AA level ask for normal text?', 'At least 4.5 to 1', 'At least 1.5 to 1', 'Exactly 21 to 1', 'Normal text needs 4.5 to 1 at level AA.'],
         ['What is wrong with using only a placeholder as the label of an input?', 'It disappears and is not a reliable name', 'It is too bright', 'It cannot hold text', 'Placeholders vanish while typing and may not be read as labels.']],
        { tools: T, skills: ['Colour contrast', 'Accessible forms'], example: 'A designer uses light grey text on white that looks elegant. The ratio is 2.8 to 1, and a darker grey that reaches 4.6 to 1 keeps the look and makes the text readable.', resources: { wcag: 'Read the success criteria on contrast', 'wai-tutorials': 'Follow the tutorials on forms', 'a11y-project': 'See practical checklists' } }),
      mod('keyboard-focus-aria', 'Keyboard, focus and ARIA', 'Many people never use a mouse, so every action must work with the keyboard and focus must always be visible and logical.',
        ['Describe the natural tab order', 'Manage focus in a dialog', 'Use ARIA only where HTML is not enough'],
        { 'Focus': 'The element that receives keyboard input.', 'Tab order': 'The order in which the Tab key moves focus.', 'ARIA': 'Attributes that add roles and states for assistive technology.' },
        [['Native first', 'The Tab key moves focus through links, buttons and form fields in the order of the page. Do not take elements out of this order without a reason, and never remove the focus outline without giving a clear replacement. In a modal dialog, move focus into the dialog when it opens, keep it inside while it is open and return it to the opening button when it closes. Use ARIA when no native element does the job, and prefer the native element when one exists, because the first rule of ARIA is not to use it if HTML can do it.'],
         ['Trap focus', 'The sample cycles focus through three controls like a dialog does.', js(`
const controls = ["close", "name", "save"];
let i = 0;
const next = () => (i = (i + 1) % controls.length, controls[i]);
console.log(next(), next(), next(), next());
`)]],
        ['Write the steps a keyboard user takes to open and close a dialog and note where focus must be after each step.', 'Focus goes into the dialog and returns to the opener.'],
        [['A dialog has three controls and focus starts on the first. After four Tab presses inside the dialog, which control (1, 2 or 3) has focus?', 2, 0, '(0 + 4) % 3 + 1', 'Focus moves to 2, 3, 1 and then 2.'],
         ['What is the first rule of ARIA?', 'Use native HTML when it can do the job', 'Use ARIA on every element', 'Never use buttons', 'Native elements already carry roles and behaviour.'],
         ['Where must focus return when a dialog closes?', 'To the element that opened it', 'To the top of the page', 'To the last link in the footer', 'The user continues from where they were.']],
        { tools: T, skills: ['Keyboard access', 'ARIA'], example: 'A custom dropdown works only with the mouse. Replacing it with a native select, or adding the keyboard pattern from the ARIA guide, makes it usable for everyone.', resources: { 'aria-apg': 'Study patterns for dialogs and menus', 'a11y-project': 'Use the checklist for keyboard access' } }),
      mod('responsive-css', 'Responsive layout and fluid type', 'A page must work from a phone to a wide screen, and fluid sizes with a few breakpoints are easier to maintain than many fixed ones.',
        ['Use relative units and fluid sizes', 'Choose breakpoints from the content', 'Use container queries for components'],
        { 'Breakpoint': 'A width at which the layout changes.', 'Fluid type': 'Text whose size grows with the screen between two limits.', 'Container query': 'A rule that depends on the width of the container, not of the screen.' },
        [['Let the content decide', 'Use relative units such as rem and percentages, so text and spaces follow the settings of the user. A function like clamp(1rem, 2vw + 0.5rem, 1.5rem) gives a size that grows with the screen and stays between two limits. Set a breakpoint where your content starts to look bad, not at the width of a popular phone. A container query lets a card change its layout based on the space it gets, so it works in a sidebar and in the main area.'],
         ['Fluid size', 'The rule shows fluid type and a container query. It is checked for syntax.', css(`
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }
.card-wrap { container-type: inline-size; }
@container (min-width: 30rem) { .card { display: grid; grid-template-columns: 8rem 1fr; } }
`)]],
        ['Compute the size of the fluid heading at a width of 800 px with 1 rem equal to 16 px.', 'The size is 1rem + 16 px = 32 px, within the limits of 24 and 40 px.'],
        [['A heading uses 1rem + 2vw. At a screen width of 800 px and 1 rem = 16 px, what is the size in px?', 32, 0, '16 + 0.02 * 800', '16 px + 2% of 800 px = 32 px.'],
         ['What does clamp(a, b, c) do?', 'Keeps the middle value between the limits', 'Rounds the value to a whole number', 'Hides the element', 'The value b is held between a and c.'],
         ['Where should a breakpoint be placed?', 'Where the content starts to break', 'At the width of one phone model', 'At every 100 px', 'Content decides when a layout stops working.']],
        { tools: T, skills: ['Responsive design', 'CSS'], example: 'A team had twelve breakpoints and a layout that nobody understood. Using fluid sizes and two breakpoints cut the CSS by a third.', resources: { 'nextjs-docs': 'See a full-stack web framework.', webdev: 'Read the responsive design course', 'mdn-reference': 'Look up clamp and container queries', 'tailwind-docs': 'See a utility-first approach' } }),
    ]),
    lvl('You can structure components, test them and measure page speed.', [
      mod('component-architecture', 'Component design and shared state', 'Components stay reusable when they take data through props and keep state at the lowest level that needs it.',
        ['Split a page into components', 'Lift state to the nearest common parent', 'Pass behaviour through props'],
        { 'Prop': 'A value that a parent passes to a child component.', 'Lifting state': 'Moving state up to the parent that shares it.', 'Composition': 'Building components by combining smaller ones.' },
        [['Where does state live?', 'Put state in the component that needs it. If two siblings need the same value, move it to their parent and pass it down. If many distant components need it, a context or a store is the next step, but each step adds complexity, so start simple. A component with a clear set of props and no hidden dependencies can be tested and reused. Prefer composition: a Card that accepts children is more flexible than a Card with twenty options.'],
         ['A selector', 'The sample derives a filtered list from the state, which is a common pattern.', js(`
const state = { items: [{ n: "A", done: true }, { n: "B", done: false }, { n: "C", done: false }], filter: "open" };
const visible = (s) => s.items.filter((i) => (s.filter === "open" ? !i.done : true));
console.log(visible(state).map((i) => i.n));
`)]],
        ['Draw the component tree of a page you know and mark where each piece of state lives.', 'Each state value lives in the lowest component that all its users share.'],
        [['Three items, one done. The filter shows only open items. How many are visible?', 2, 0, '3 - 1', 'Two items are not done.'],
         ['Two sibling components need the same value. Where should it live?', 'In their common parent', 'In a global variable', 'In each sibling separately', 'Lifting state to the parent keeps one source of truth.'],
         ['What makes a component reusable?', 'A clear set of props and no hidden dependencies', 'Many hidden settings', 'Reading global values directly', 'Props make its inputs visible and testable.']],
        { tools: T, skills: ['Component design', 'State architecture'], example: 'A product list had its filter state in three places that drifted apart. One filter state in the parent and derived lists made the bugs disappear.', resources: { 'react-docs': 'Read the pages on thinking in React and sharing state', 'storybook-docs': 'Document components in isolation' } }),
      mod('frontend-testing', 'Testing the interface', 'Fast tests of pure logic and a few end-to-end tests of key paths catch most regressions at a low cost.',
        ['Write a unit test for pure logic', 'Choose what to test at each level', 'Test by what the user sees'],
        { 'Unit test': 'A test of one small piece of logic.', 'End-to-end test': 'A test that drives the whole app like a user.', 'Test by role': 'Finding elements by their accessible role and name, as a user would.' },
        [['A pyramid', 'Many fast unit tests of pure functions such as reducers and validators, some tests of components, and a few end-to-end tests of the most important paths such as sign-in and checkout. Find elements by role and name, for example "button named Save", not by internal class names, so tests do not break at each redesign and also check accessibility. Run the tests in the pipeline for every change.'],
         ['A test', 'The sample uses the test runner of Node.js.', js(`
import test from "node:test"; import assert from "node:assert";
const total = (items) => items.reduce((t, i) => t + i.price * i.qty, 0);
test("total adds price times quantity", () => { assert.strictEqual(total([{ price: 5, qty: 2 }, { price: 3, qty: 1 }]), 13); });
test("empty cart is zero", () => { assert.strictEqual(total([]), 0); });
`)]],
        ['Add a test for a negative quantity and decide what the function should do.', 'The test documents your decision and passes.'],
        [['Items cost 5 (quantity 2) and 3 (quantity 1). What is the total?', 13, 0, '5 * 2 + 3 * 1', 'Price times quantity is 10 and 3, which add up to 13.'],
         ['Which tests should be the most numerous?', 'Fast unit tests of pure logic', 'End-to-end tests of every button', 'Manual tests only', 'They are fast and cheap, so many are affordable.'],
         ['Why find elements by role and name in tests?', 'It matches what users and assistive tools see', 'It is faster to type', 'Class names never change', 'It survives redesigns and checks accessibility.']],
        { tools: T, skills: ['Testing', 'Quality'], example: 'After a redesign, tests that used class names fail everywhere. Tests by role and name keep passing and one of them finds a button with no name.', resources: { 'playwright-docs': 'Write end-to-end tests', vitest: 'Run fast unit tests', 'js-testing': 'Read best practices for testing' } }),
      mod('web-performance', 'Page speed and web vitals', 'Slow pages lose users, and speed is measured with a few numbers that you can improve one by one.',
        ['Name the core web vitals', 'Estimate download time from size and speed', 'Reduce the work of the first load'],
        { 'LCP': 'Largest Contentful Paint: when the main content has appeared.', 'CLS': 'Cumulative Layout Shift: how much the layout jumps.', 'INP': 'Interaction to Next Paint: how quickly the page reacts to input.' },
        [['Measure, then fix', 'The three core web vitals are LCP for loading, INP for responsiveness and CLS for stability. The values that count as good are published on web.dev and change over time, so look them up before you set targets. Download time is size divided by speed: 300 KB over a connection of 1.6 megabit per second takes 1.5 seconds. Reduce it by sending less: compress images, split code, load scripts later and cache files.'],
         ['Download time', 'The sample computes times for three bundle sizes on a slow connection.', js(`
const mbps = 1.6;
for (const kb of [100, 300, 1000]) console.log(kb, "KB:", (kb * 8 / 1000 / mbps).toFixed(2), "s");
`)]],
        ['Measure a page you know with the browser tools and write down its three vitals.', 'You have three numbers and one change you would try first.'],
        [['A bundle of 300 KB is loaded at 1.6 megabit per second. How many seconds does it take (1 KB = 8 kilobit)?', 1.5, 0.01, '300 * 8 / 1000 / 1.6', '2.4 megabit divided by 1.6 megabit per second.'],
         ['Which vital describes layout jumps?', 'CLS', 'LCP', 'INP', 'Cumulative Layout Shift measures unexpected movement.'],
         ['Which change usually helps first load most?', 'Sending less code and smaller images', 'Adding more animation', 'Loading all scripts at once', 'Less data means faster loading.']],
        { tools: T, skills: ['Web performance', 'Measurement'], example: 'A shop home page is 4 MB and loads in 12 seconds on a phone. Resizing images and splitting code brings it to 600 KB and about 3 seconds.', resources: { webdev: 'Study performance guides and metrics', 'mdn-reference': 'Look up browser performance APIs' }, replaces: ['frontend-development-m5'] }),
    ], [
      proj('data-dashboard-tested', 'A tested, fast and accessible data dashboard', 'Build a dashboard that loads data from a simulated API, shows charts and a table with all states, passes keyboard and contrast checks and has tests and measured performance.', 'This is the kind of project that frontend teams use to judge candidates.', ['React', 'TypeScript', 'Testing', 'Performance', 'Accessibility'], ['nodejs', 'vscode'],
        ['Design: Draw the layout and name each component.', 'Build: Write components with typed props and a reducer for the state.', 'States: Show loading, error, empty and done for every data block.', 'Test: Write unit tests for logic and two end-to-end tests of key paths.', 'Check access: Test by keyboard and compute the contrast of every colour pair.', 'Measure: Record the web vitals and improve one measured weakness.'],
        ['The code', 'The test results', 'A table of before and after vitals', 'An accessibility note'], 'All key actions work with the keyboard, tests pass and the table shows a measured improvement.',
        [['Components and types are clean', 25, 'Props typed, state lifted correctly.'], ['Tests are meaningful', 25, 'Logic and key paths are tested.'], ['Accessibility is checked', 25, 'Keyboard, labels and contrast verified.'], ['Performance is measured', 25, 'Before and after numbers with one change.']],
        ['Changing many things before measuring', 'Testing only the happy path'], ['Add a dark theme'], 'Put the dashboard online with its code, tests and measurements.', 'Explain one measured improvement and how you proved it.', 'Node.js, a browser and a mock API file.'),
    ]),
    lvl('You can build a small design system, secure the interface against injection and prepare it for other languages and failures.', [
      mod('design-tokens', 'Design tokens and a component library', 'A design system keeps many screens consistent, and tokens turn colours and spacing into named values that code can use.',
        ['Define tokens for colour, space and type', 'Generate CSS variables from tokens', 'Document a component with its states'],
        { 'Design token': 'A named value such as a colour or spacing used across a product.', 'CSS custom property': 'A variable in CSS written with two dashes.', 'Variant': 'A defined version of a component, such as primary or danger.' },
        [['Names, not numbers', 'A token like color-text-muted says what the value is for, and the actual value can change in one place. A build step can turn a list of tokens into CSS variables, and a dark theme only replaces the values. Document each component with its variants and states, hover, focus, disabled and error, and show them in a tool such as Storybook so designers and developers see the same thing.'],
         ['Generate variables', 'The sample turns tokens into CSS custom properties.', js(`
const tokens = { "color-text": "#1a1a1a", "color-bg": "#ffffff", "space-2": "0.5rem", "radius": "6px" };
const css = ":root {\\n" + Object.entries(tokens).map(([k, v]) => "  --" + k + ": " + v + ";").join("\\n") + "\\n}";
console.log(css);
`)]],
        ['Add a dark theme object with new values and generate its CSS under a selector.', 'The dark values replace the light ones only inside the selector.'],
        [['A token list has four entries. How many CSS variables does the generator create?', 4, 0, '4', 'One variable per token.'],
         ['Why name tokens by purpose?', 'The value can change without touching components', 'Names are shorter than values', 'Browsers require it', 'Components refer to the purpose, not to a raw value.'],
         ['Which states should every interactive component document?', 'Hover, focus, disabled and error', 'Only the default state', 'Only the colour', 'Users meet all of these states.']],
        { tools: T, skills: ['Design tokens', 'Component libraries'], example: 'A company changes its brand blue. Because buttons, links and charts use the token, one change updates 40 screens in an hour.', resources: { 'storybook-docs': 'Document components with stories', carbon: 'Study a large design system', 'govuk-design': 'See an accessible public design system' } }),
      mod('browser-security', 'Security in the browser', 'The browser runs code from many sources, so the interface must escape untrusted text and limit what scripts can do.',
        ['Explain cross-site scripting', 'Escape text before it is inserted as HTML', 'Describe the role of a content security policy'],
        { 'XSS': 'Cross-site scripting: an attacker makes your page run their script.', 'Escaping': 'Replacing special characters so they are shown as text and not run as code.', 'Content security policy': 'A header that limits where scripts and other content may come from.' },
        [['Text is not code', 'If you put user text into a page as HTML, a name like an image tag with an error handler can run a script in the page of other users. Frameworks escape text by default, and the danger returns when you use raw HTML insertion. Escape on output, never trust the browser side alone, and add a content security policy that blocks inline scripts as a second layer. Never store secrets such as keys in frontend code, because everyone can read it.'],
         ['Escape', 'The sample escapes the five special characters.', js(`
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
console.log(esc('<img src=x onerror="steal()">'));
`)]],
        ['Find where a project of yours inserts raw HTML and decide how to avoid it.', 'You replace raw insertion by text insertion or by sanitizing.'],
        [['The escape function handles & < > " and \'. How many characters is that?', 5, 0, '5', 'Five characters are replaced.'],
         ['Where is it unsafe to put a secret API key?', 'In frontend code', 'On a server you control', 'In an environment variable on the server', 'Everyone can read code that is sent to the browser.'],
         ['What does a content security policy add?', 'A second layer that limits script sources', 'Faster loading', 'Better colours', 'It blocks scripts that do not come from allowed places.']],
        { tools: T, skills: ['Web security', 'Output escaping'], example: 'A comment field shows names without escaping. One user enters a script tag, and every visitor of the page runs it, which a single escape function would have prevented.', resources: { 'mdn-reference': 'Read about security in the browser', 'wai-tutorials': 'See safe patterns for forms' } }),
      mod('i18n-errors', 'Languages, plurals and error monitoring', 'Interfaces reach people in many languages and break in ways you did not test, so text must be translatable and errors must be seen.',
        ['Use plural rules from the platform', 'Keep text out of code', 'Report errors with enough context'],
        { 'Internationalization': 'Preparing software for many languages and regions.', 'Plural category': 'A form that a language uses for a count, such as one, few or many.', 'Error monitoring': 'Collecting reports of errors from real users.' },
        [['More than two forms', 'English has two plural forms, but Arabic has six and many other languages have different rules, so never build plurals by adding an s. The platform provides plural rules, and a message library takes the right form from a list. Keep all text in separate files, allow for longer text and right-to-left layout. In production, send errors with the page, the version and a short trail of events to a monitoring tool, and leave out personal data.'],
         ['Plural rules', 'The sample asks the platform for plural categories.', js(`
const en = new Intl.PluralRules("en"), ar = new Intl.PluralRules("ar");
console.log([0, 1, 2, 5].map((n) => en.select(n)).join(","));
console.log([0, 1, 2, 3, 11, 100].map((n) => ar.select(n)).join(","));
`)]],
        ['Run the sample for the language of your choice and list the categories that it uses.', 'You name at least the categories one and other, and any more that appear.'],
        [['How many plural categories does Arabic use in the sample output (zero, one, two, few, many, other)?', 6, 0, '6', 'The output contains all six categories.'],
         ['Why not build plurals by adding an s?', 'Many languages have other rules', 'The letter s is reserved', 'Plurals are not needed', 'Plural rules differ by language.'],
         ['What should an error report not contain?', 'Personal data of the user', 'The page address', 'The app version', 'Reports must respect privacy.']],
        { tools: T, skills: ['Internationalization', 'Error monitoring'], example: 'A shop shows "1 items" in English and wrong forms in Arabic. Using plural rules and translation files fixes both and prepares more languages.', resources: { 'mdn-reference': 'Look up the Intl API' } }),
    ], [
      proj('component-library', 'A small component library with tokens, tests and documentation', 'Build five accessible components, such as button, input, dialog, tabs and card, with tokens, tests and documented states, ready to use in another project.', 'Design systems engineers are asked to show exactly this kind of work.', ['Design tokens', 'Component APIs', 'Accessibility', 'Testing'], ['nodejs', 'vscode'],
        ['Define tokens: Colours, spacing and type with a dark theme.', 'Build components: Five components with typed props and variants.', 'Make them accessible: Keyboard patterns, focus and contrast checks for each state.', 'Test: Unit and role-based tests for each component.', 'Document: A page with every variant and state and a usage note.', 'Publish: Package the library and use it in a sample app.'],
        ['The library', 'The tests', 'The documentation page'], 'The sample app uses all components, and the documentation shows each state with a passing contrast check.',
        [['Tokens drive the design', 20, 'No raw colour or spacing values in components.'], ['Components are accessible', 30, 'Keyboard, focus and contrast verified.'], ['Tests cover behaviour', 25, 'Role-based tests for each component.'], ['Documentation is clear', 25, 'All variants and states are shown.']],
        ['Documenting only the default state', 'Hard-coding colours in components'], ['Add a theming guide'], 'Publish the library, the tests and the documentation page.', 'Explain your component API and how tokens support a new theme.', 'Node.js, a package manager and a browser.'),
    ]),
  ],
};
