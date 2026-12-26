export default {
  goal: 'Make pages that react, ask, speak more than one language and show live data, and that everybody can operate.',
  modules: [
    {
      key: 'js-data',
      title: 'Filter, sort and sum lists of data',
      why: 'Product lists, course plans and search results are all arrays of objects, and most of your code will reshape them.',
      hours: 8,
      after: ['js-first'],
      objectives: ['Replace loops with filter, map and reduce where they are clearer', 'Sort numbers, text and dates correctly', 'Avoid changing data that another part of the page still uses', 'Read and write JSON'],
      topics: ['filter and map', 'Sorting', 'Totals per group', 'Copies and references', 'JSON', 'Modules'],
      terms: {
        'Callback': 'A function that you hand to another function, which calls it later.',
        'Reference': 'A pointer to an object, so two names can mean the same object.',
        'JSON': 'A text format for data that nearly every programming language can read.',
        'Module': 'A file that exports some of its functions and values for other files.',
        'Pure function': 'A function whose result depends only on its input and that changes nothing outside.',
      },
      lesson: [
        ['Ask the list a question', [
          'A bookshop has a list of books. The page should show the titles of the physics books that are in stock. In plain words: keep some entries, then take one value from each. filter keeps the entries for which your function returns true. map builds a new list with one result per entry.',
          'The arrow b => b.stock > 0 is a short way to write a function that takes b and returns the comparison. Read the chain from top to bottom, like a sentence. The original list stays as it was, so another part of the page can still use it.',
        ], { lang: 'javascript', code: `
const books = [
  { title: 'Optics', subject: 'physics', price: 900, stock: 4 },
  { title: 'Algebra 1', subject: 'maths', price: 650, stock: 9 },
  { title: 'Mechanics', subject: 'physics', price: 1200, stock: 0 },
  { title: 'Waves', subject: 'physics', price: 80, stock: 2 },
];
const titles = books
  .filter((b) => b.subject === 'physics')
  .filter((b) => b.stock > 0)
  .map((b) => b.title);
console.log(titles);
` }],
        ['Sorting has a trap', [
          'Without instructions, sort compares values as text. Then 1200 comes before 80, because the character "1" comes before "8". Always hand over a function that returns a negative number when the first value should come first. For numbers, that is simply a - b.',
          'For names use localeCompare, which knows the alphabet of a language. There is a second trap. sort changes the list itself, and toSorted returns a sorted copy. On a page where the customer can switch the order back to "recommended", you need the copy.',
        ], { lang: 'javascript', code: `
const prices = [900, 1200, 80];
console.log(prices.toSorted());
console.log(prices.toSorted((a, b) => a - b));
console.log(prices);
const cities = ['Zürich', 'Århus', 'Lahore'];
console.log(cities.toSorted((a, b) => a.localeCompare(b, 'en')));
` }],
        ['One result from many entries', [
          'What is the stock worth? reduce walks through the list and carries a sum along. It starts with the 0 at the end of the call. For totals per subject, a plain loop with an object is easier to read. It takes the old total or 0, and adds the value of the book.',
          'The output shows 3,760 in total. That is 900 x 4 + 80 x 2 for physics, and nothing for maths, because its stock is 0. Check such sums once by hand. A wrong filter gives a wrong number and never an error message.',
        ], { lang: 'javascript', code: `
const books = [
  { subject: 'physics', price: 900, stock: 4 },
  { subject: 'maths', price: 650, stock: 0 },
  { subject: 'physics', price: 80, stock: 2 },
];
console.log(books.reduce((sum, b) => sum + b.price * b.stock, 0));
const perSubject = {};
for (const b of books) {
  perSubject[b.subject] = (perSubject[b.subject] ?? 0) + b.price * b.stock;
}
console.log(perSubject);
` }],
        ['Two names for one object', [
          'You want to show a discount and write const sale = book; sale.price = 700. Now the normal price is gone as well. The equal sign did not copy the book. It gave the same object a second name.',
          'Make a copy with changes by using the spread form: three dots take over all values, and the ones after them replace the old ones. The copy is shallow. An object inside the object is still shared, and structuredClone copies such nested data completely.',
        ], { lang: 'javascript', code: `
const book = { title: 'Optics', price: 900 };
const wrong = book;
wrong.price = 700;
console.log(book.price);
const right = { ...book, price: 500 };
console.log(book.price, right.price);
` }],
        ['Data in files', [
          'JSON writes such lists as text, so they can be stored or sent. JSON.stringify turns data into text, JSON.parse turns text into data. JSON knows text, numbers, true, false, null, lists and objects. A date becomes text and stays text after reading, and a value that is undefined disappears without a message.',
          'As your program grows, split it into modules. A file books.js can say "export function inStock(list)", and another file says "import { inStock } from \'./books.js\'". Keep calculations in pure functions, apart from the code that touches the page. They can then be tested without a browser.',
        ]],
      ],
      example: 'A pharmacy site listed prices as 100, 1000, 25, 250 for months. The developer who replaced sort() by a comparison with a - b also found that the same mistake had put invoice 10 before invoice 9.',
      resources: {
        'javascript-info': 'Read the pages on array methods, on object references and on JSON.',
        'mdn-reference': 'Look up the page of each array method when you use it for the first time, especially what it returns.',
      },
      exercises: [
        ['Create a list of 12 products with name, price, category and date of arrival. Write one function each for the three cheapest, the newest per category and the average price per category.', 'Calculate the results on paper for a list of 4 products first. The functions give the same results, and the original list is unchanged.', 'Print the list before and after, and compare.'],
        ['Write a function that takes a product list and a search text and returns matching products, no matter whether capital or small letters are used.', 'An empty search text returns all products, and a text without matches returns an empty list, not an error.'],
        ['Save your list as JSON text, read it back and compare. Include a date and a value that is undefined.', 'You can say what happened to both, and your code turns the text of the date back into a Date.'],
      ],
      tools: ['nodejs', 'vscode'],
      skills: ['Array methods', 'Data transformation', 'JSON'],
      quiz: [
        { q: 'What does this program print?', lang: 'javascript', code: `console.log([10, 9, 100].toSorted().join(' '));`, prints: true, a: ['10 100 9', '9 10 100', '100 10 9'], why: 'Without a function, the values are compared as text, character by character. "10" and "100" start with 1 and come before "9".' },
        { q: 'A page shows a sorted list. After that, the button "recommended order" no longer works. What is the likely cause?', a: ['sort changed the original list, and the old order is lost', 'The comparison function returned a negative number', 'The browser keeps only one order of a list in its memory'], why: 'sort works on the list itself. With toSorted or a copy made before sorting, the original order would still be there.' },
        { q: 'A cart has the lines 2 x 350 and 3 x 120. What does cart.reduce((s, l) => s + l.count * l.price, 0) return?', n: 1060, tol: 0, calc: '2*350 + 3*120', why: 'It starts at 0, adds 700 and then 360, which gives 1,060.' },
        { q: 'You need the names of all products that cost less than 500. Which chain is right?', a: ['filter by price, then map to the name', 'map to the name, then filter by price', 'reduce to the name, then sort by the price'], why: 'After map, only the names are left and the price is gone. So the filter must come first.' },
        { q: 'You write const b = a; and change b.city. What has happened to a.city?', a: ['It has changed too, because both names mean one object', 'Nothing, because const protects the object from changes', 'It has become undefined, because the value moved to b'], why: 'The equal sign copies the reference, not the object. const only forbids giving the name a new object.' },
      ],
      projects: ['quake-board'],
      completion: ['You can choose between filter, map, reduce and a loop and give a reason', 'You scored at least 70% in the assessment'],
      bridge: 'The results still appear only in the terminal, while visitors look at a page.',
      replaces: ['web-m2'],
    },
    {
      key: 'dom-events',
      title: 'Make a page react to people',
      why: 'Filters, menus and carts all follow the same cycle: something happens, the data changes, the page shows it.',
      hours: 9,
      after: ['js-data'],
      objectives: ['Find and change elements from JavaScript', 'React to clicks and typing with few listeners', 'Keep data and display apart so that they never disagree', 'Insert foreign text without opening a security hole'],
      topics: ['The DOM', 'Events', 'State and rendering', 'Event delegation', 'Safe text', 'Debouncing', 'Local storage'],
      terms: {
        'DOM': 'The tree of objects that the browser builds from your HTML and that JavaScript can change.',
        'Event': 'A message from the browser that something has happened, such as a click.',
        'Listener': 'A function that the browser calls when a certain event happens.',
        'State': 'The data that decides what the page shows at this moment.',
        'Render': 'To build the visible page from the state.',
        'Debounce': 'To wait until somebody pauses before doing the work.',
      },
      lesson: [
        ['The page is a tree of objects', [
          'The browser turns your HTML into objects. JavaScript can find them, read them and change them. document.querySelector takes a CSS selector and returns the first match, or null if there is none. That null causes the most common error of all: "Cannot read properties of null". Either the selector is wrong, or the script ran before the element existed. Load scripts with defer or type="module", and the second reason disappears.',
          'The code below runs in a browser, so no output is shown here. It counts how often a button was pressed.',
        ], { lang: 'javascript', run: false, code: `
const button = document.querySelector('#add');
const output = document.querySelector('#count');
let count = 0;
button.addEventListener('click', () => {
  count += 1;
  output.textContent = \`\${count} in the cart\`;
});
` }],
        ['First the data, then the page', [
          'Beginners change the page directly in ten places. Soon the counter says 3 while the list shows 2 items. Turn it around. Keep the truth in one object, the state. Write one function that produces the view from it. Every event changes the state and calls this function.',
          'The deciding part needs no browser at all. The function below receives the state and returns what should be seen. The third call shows a case that many pages forget: a search without results.',
        ], { lang: 'javascript', code: `
function view({ items, search }) {
  const found = items.filter((i) => i.toLowerCase().includes(search));
  if (items.length === 0) return 'Your list is empty.';
  if (found.length === 0) return \`Nothing found for "\${search}".\`;
  return \`\${found.length} of \${items.length}: \${found.join(', ')}\`;
}
const items = ['Milk', 'Mint tea', 'Rice'];
console.log(view({ items: [], search: '' }));
console.log(view({ items, search: 'mi' }));
console.log(view({ items, search: 'oil' }));
` }],
        ['One listener for a whole list', [
          'A list with 200 rows does not need 200 listeners. Events travel upwards from the clicked element to its parents. So one listener on the list hears every click inside it. closest finds the button that was hit, even when the click landed on an icon inside the button.',
          'The data attribute tells you which row is meant. Rows that are added later work without any further line, because the listener sits on the list and not on the rows.',
        ], { lang: 'javascript', run: false, code: `
list.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-remove]');
  if (!button) return;
  state.items = state.items.filter((i) => i.id !== button.dataset.remove);
  render();
});
` }],
        ['Never trust text from others', [
          'Suppose a visitor writes a comment that contains HTML with a script part. If you insert it with innerHTML, the browser treats it as part of your page, and foreign code runs with the rights of the reader. This attack is called cross-site scripting. Use textContent for everything that is text. Then the browser shows the signs < and > and runs nothing.',
          'If you must build larger pieces, create them with document.createElement, or fill a template element. Use innerHTML only for text that you wrote yourself.',
        ]],
        ['Wait a moment, and remember', [
          'A search field sends an event for every letter. A debounce waits until the visitor pauses. In the test, three letters arrive at once, and the search runs a single time with the last text. About 200 to 300 milliseconds feel natural for typing.',
          'To keep a list after a reload, use localStorage. It stores only text, so combine it with JSON. It can be full or switched off, so put the call into try and catch. It also stays on the device, and everybody who uses this browser can read it. It is no place for secrets.',
        ], { lang: 'javascript', code: `
function debounce(fn, wait) {
  let timer;
  return (...values) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...values), wait);
  };
}
const search = debounce((text) => console.log('search for', text), 50);
for (const text of ['r', 'ri', 'ric']) search(text);
` }],
      ],
      example: 'An online shop showed "2 items" in the header and three in the cart. The team removed all direct changes and rendered both from one state object, and this kind of bug report stopped.',
      resources: {
        'javascript-info': 'Read the second part of the tutorial on documents, events and interfaces.',
        'odin': 'Do the projects on DOM manipulation in the foundations course.',
        'mdn-learn': 'Look for the part on scripting the page with JavaScript.',
      },
      exercises: [
        ['Build a packing list for a journey: add, tick off and remove things, with a counter. Use one state object and one render function.', 'Search your code: only the render function changes the page. The counter always agrees with the list.'],
        ['Add a filter "open, done, all" and keep the list after a reload.', 'After a reload, the list and the filter are the same as before. With storage switched off, the page still works.', 'Private windows and browser settings can block the storage, so wrap both reading and writing.'],
        ['Enter <img src=x onerror=alert(1)> as the name of a thing, on your own page only. Test once with innerHTML and once with textContent.', 'The first version shows a message box, the second shows harmless text. Your final code uses the second one.'],
      ],
      tools: ['vscode', 'nodejs'],
      otherTools: ['Browser console and debugger'],
      skills: ['DOM programming', 'State management', 'Safe output'],
      quiz: [
        { q: 'document.querySelector(\'#menu\') returns null, although the element is in the HTML. What is the likely reason?', a: ['The script ran before the browser had read the element', 'querySelector finds only classes and never an id', 'The element is hidden with display: none in the CSS'], why: 'A script in the head without defer runs too early. Hidden elements are part of the tree and are found, and # is the selector for an id.' },
        { q: 'Rows are added to a table later, and their delete buttons do nothing. What is the best repair?', a: ['One listener on the table that looks for the clicked button', 'A timer that adds listeners to all the buttons every second', 'A reload of the whole page after each new row has been added'], why: 'Events travel up to the table, so it hears clicks on rows that did not exist at the start. A timer adds the same listener many times.' },
        { q: 'You show a customer review on the page. Which line is safe?', a: ['box.textContent = review', 'box.innerHTML = review', 'box.innerHTML = "<p>" + review + "</p>"'], why: 'textContent treats everything as plain text. The paragraph around the review does not stop the code inside it from running.' },
        { q: 'A visitor types 8 letters without a pause into a field with a debounce of 250 ms. How often does the search run?', n: 1, tol: 0, calc: '1', why: 'Each letter cancels the timer of the letter before. Only the last timer runs to its end.' },
        { q: 'Why should only one function write to the page?', a: ['Then the display cannot disagree with the data behind it', 'Because browsers allow only one function to do it', 'Because the page then needs no HTML file any more'], why: 'When everything is built from the state, a forgotten update is impossible. The browser itself would allow changes from anywhere.' },
      ],
      projects: ['order-message'],
      completion: ['Your packing list has one state object and one render function', 'You have seen the difference between innerHTML and textContent yourself', 'You scored at least 70% in the assessment'],
      bridge: 'Clicking is easy, but the moment when a visitor must type a name, a number and a date decides whether an order arrives.',
      replaces: ['web-m2'],
    },
    {
      key: 'forms',
      title: 'Build forms that people can finish',
      why: 'For most small businesses the form is the place where a visitor becomes a customer, and every confusing field loses some of them.',
      hours: 7,
      after: ['dom-events'],
      objectives: ['Reduce a form to the fields that are really used', 'Choose types and hints that bring up the right keyboard', 'Accept different ways to write the same phone number', 'Show errors that tell people what to do'],
      topics: ['Labels', 'Input types', 'Autocomplete', 'Validation', 'Error messages', 'GET and POST', 'Double submission'],
      terms: {
        'Label': 'The text that is connected with a field and says what belongs into it.',
        'Validation': 'Checking whether an input can be used, before it is processed.',
        'Constraint': 'A rule in the HTML, such as required, that the browser checks by itself.',
        'Normalize': 'To bring different spellings of the same thing into one form.',
        'POST': 'The kind of request that sends data to be stored or processed.',
      },
      lesson: [
        ['Every field has a price', [
          'A tuition centre asks for 14 details before it answers a question about fees. For each field, ask: what do we do with this value tomorrow? If nobody knows, delete the field. For a first question, a name, one way to reply and the message are enough.',
          'Each field needs a visible label that is connected through for and id. Then a tap on the label puts the cursor into the field, and a screen reader says its name. A placeholder is no replacement. It disappears with the first letter, just when somebody has forgotten the question.',
        ]],
        ['Let the browser help', [
          'The type decides which keyboard a phone shows, and what the browser checks. autocomplete lets it fill in the name and number that it already knows, which saves people with weak eyes or shaking hands a lot of work. For codes and amounts, inputmode="numeric" brings digits without the arrows of type="number".',
          'The hint about the number stands outside the field and is connected with aria-describedby, so it is also read aloud. Mark optional fields with the word "optional" instead of putting a star on all the others.',
        ], { lang: 'html', code: `
<form action="/enquiry" method="post">
  <label for="name">Your name</label>
  <input id="name" name="name" autocomplete="name" required>

  <label for="phone">Mobile number</label>
  <input id="phone" name="phone" type="tel" autocomplete="tel"
         aria-describedby="phone-hint" required>
  <p id="phone-hint">For example 0300 1234567</p>

  <label for="text">Your question</label>
  <textarea id="text" name="text" rows="4" required></textarea>
  <button>Send question</button>
</form>
` }],
        ['Accept what people write', [
          'One person writes 0300 1234567, another +92 300-1234567, a third 0092 300 1234567. All three are the same number. A form that demands "11 digits without spaces" makes the visitor do the work of the computer. Clean the input first, then check it.',
          'The function removes everything except digits and the plus sign. Then it turns both short forms into the international one. The last two inputs are refused, one because the leading zero is missing and one because a digit is missing. Store the international form, because phone links and message services need it.',
        ], { lang: 'javascript', code: `
function toInternational(input) {
  let n = input.replace(/[^\\d+]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  else if (n.startsWith('0')) n = '+92' + n.slice(1);
  return /^\\+923\\d{9}$/.test(n) ? n : null;
}
const inputs = ['0300 1234567', '+92 300-1234567', '0092 300 1234567',
  '300 1234567', '0300 123456'];
for (const text of inputs) console.log(text, '->', toInternational(text));
` }],
        ['An error message is an instruction', [
          '"Invalid input" accuses. "Enter 11 digits, for example 0300 1234567" helps. Put the message next to the field, connect it with aria-describedby, and set aria-invalid="true". Do not rely on red alone, since some people cannot see the difference. After Send, move the focus to the first field with a mistake.',
          'Check a field when the visitor leaves it, not while the first letter is being typed. And never empty the form after a mistake. Someone who has written ten lines on a phone will not write them twice.',
        ]],
        ['What happens after Send', [
          'The form above also works without JavaScript, because action and method tell the browser where to send the data. Use POST for everything that stores or sends something. With GET, the values end up in the address, in the history and in the logs of the server.',
          'Disable the button while the request is running, or two impatient taps create two orders. Then say clearly what comes next: "Thank you, Ahmed. We will call you today before 18:00." Checks in the browser are a service for honest people. Anybody can send data past your page, so the server has to check everything again.',
        ]],
      ],
      example: 'A clinic received 30 appointment requests per week without a usable phone number. The new form accepts all common spellings and shows the cleaned number for a last look, and since then the reception hardly ever has to guess.',
      resources: {
        'wai-tutorials': 'Read the part on forms, especially labels, instructions and notifications.',
        'mdn-learn': 'Look for the part on web forms and on checking input in the browser.',
        'webdev': 'Look for the course on forms, and compare its advice on autocomplete with your own form.',
      },
      exercises: [
        ['Find a form with more than ten fields, and write for each field what the owner probably does with the value. Design a shorter version.', 'Your version has at most half of the fields, and you can defend each one in a sentence.'],
        ['Build the enquiry form from the lesson and add your own error messages with aria-describedby and aria-invalid.', 'Fill it in with the keyboard only. After sending with two mistakes, the cursor stands in the first wrong field, and all other texts are still there.', 'Put novalidate on the form element, otherwise the messages of the browser appear first.'],
        ['Extend the phone function so that it also accepts the numbers of a second country. Write eight test inputs with the results that you expect.', 'All eight tests give the expected result, among them two inputs that must be refused.'],
      ],
      tools: ['vscode', 'nodejs'],
      otherTools: ['A phone with a touch keyboard'],
      skills: ['Form design', 'Input validation', 'Accessible error messages'],
      quiz: [
        { q: 'A form uses only placeholders and no labels. Who has the first problem?', a: ['Everybody who has started to type and forgets the question', 'Only people who use a very old browser without placeholders', 'Nobody, because a placeholder is read aloud like a label'], why: 'The placeholder disappears with the first letter. Support in screen readers varies as well, so a visible label is the safe way.' },
        { q: 'The browser already checks the phone number. Why must the server check it again?', a: ['Requests can be sent to the server without ever opening your page', 'The browser sends the number in a different alphabet', 'The check in the browser is lost when the page is translated'], why: 'A program can call the address of the form directly. The check in the browser only saves honest visitors a round trip.' },
        { q: 'A shop receives many orders twice within one second. What do you change first in the page?', a: ['Disable the Send button while the request is running', 'Ask the customers in red letters to press only once', 'Switch the form from the method POST to the method GET'], why: 'The second tap comes because nothing seems to happen. GET would make it worse, because the order would then stand in the address and run again after a reload.' },
        { q: 'Which message helps a visitor who typed 12/25/2026 into a field for day, month and year?', a: ['Enter the day first, for example 25/12/2026', 'Error in field 3: the date could not be read', 'Please check your input and try it once more'], why: 'It says what to do and shows an example. The others report a failure and leave the search for it to the visitor.' },
        { q: 'A contact form uses method="get". What is the consequence?', a: ['The message ends up in the address and in server logs', 'The message is encrypted twice and arrives more slowly', 'The browser refuses to send texts with more than one line'], why: 'GET puts the values into the address, which is stored in many places. Private messages belong into the body of a POST request.' },
      ],
      projects: ['order-message', 'clinic-bilingual'],
      completion: ['Your form can be completed with the keyboard and by a person who sees it for the first time', 'All spellings of a phone number from the lesson are accepted', 'You scored at least 70% in the assessment'],
      bridge: 'You have already cared for keyboard users in one form; now the whole site has to pass the same test.',
      replaces: ['web-m2'],
    },
    {
      key: 'accessibility',
      title: 'Test a site without mouse and without eyes',
      why: 'Many people use keyboards, magnifiers or screen readers, and public clients increasingly ask for a proof that they can use the site.',
      hours: 8,
      after: ['forms'],
      objectives: ['Test a page with the keyboard and with a screen reader', 'Calculate a contrast ratio and choose a colour that passes', 'Build an opening section and a dialog that announce their state', 'Write a finding that a colleague can repair'],
      topics: ['Keyboard operation', 'Visible focus', 'Contrast', 'ARIA', 'Dialogs', 'Screen reader tests', 'WCAG'],
      terms: {
        'WCAG': 'The international guidelines for accessible web content, with the levels A, AA and AAA.',
        'Focus': 'The mark that shows which element will receive the next key press.',
        'ARIA': 'Attributes that tell assistive software about roles and states that HTML does not express.',
        'Role': 'What an element is for assistive software, such as button or dialog.',
        'Accessible name': 'The text with which a screen reader announces an element.',
      },
      lesson: [
        ['Put the mouse away', [
          'The cheapest test in web development costs nothing and takes five minutes. Unplug the mouse. Press Tab to go forward and Shift + Tab to go back. Links open with Enter. Buttons work with Enter and Space. Open menus and dialogs should close with Escape.',
          'Note four things: can you reach everything, can you always see where you are, is the order sensible, and can you leave every part again? A calendar that traps the focus stops a blind customer as surely as a locked door.',
        ]],
        ['Show where the focus is', [
          'Many style sheets contain outline: none, because somebody disliked the frame around a clicked button. For keyboard users this is like hiding the mouse pointer. The selector :focus-visible solves the conflict. It normally matches when the keyboard is used, and not after a click on a button.',
          'Give it a strong frame with some distance. Check it on every background of the site. And make targets for fingers large enough: the guidelines at level AA ask for at least 24 by 24 pixels, with exceptions, and 44 are more comfortable.',
        ], { lang: 'css', code: `
:focus-visible {
  outline: 3px solid #0b6b4f;
  outline-offset: 3px;
}
.menu-button { min-width: 44px; min-height: 44px; }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
` }],
        ['Calculate the contrast', [
          'The ratio compares how light two colours are. The formula gives green the largest weight, because our eyes see it best. The program tests greys and one green on white. #777777 reaches 4.48 and fails the limit of 4.5 for normal text by a hair. #767676 passes.',
          'Do not round up to rescue a brand colour. Offer the client the closest shade that passes, and use the original colour for large shapes without text.',
        ], { lang: 'javascript', code: `
function lightness(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [dark, light] = [lightness(a), lightness(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}
for (const color of ['#aaaaaa', '#777777', '#767676', '#0b6b4f']) {
  console.log(color, contrast(color, '#ffffff').toFixed(2));
}
` }],
        ['Little ARIA, and only when it is true', [
          'HTML already brings most of what you need. The details element opens and closes a section, and dialog with showModal() holds the focus inside and closes with Escape. ARIA fills the gaps. In the example, aria-expanded tells a blind visitor whether the menu is open. Your script must switch it together with the hidden attribute.',
          'ARIA changes only what is announced. A div with role="button" is announced as a button, but it does not react to any key. A wrong attribute is worse than none, because it lies to somebody who cannot check.',
        ], { lang: 'html', code: `
<button aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>
  <li><a href="/courses/">Courses</a></li>
  <li><a href="/fees/">Fees</a></li>
</ul>
<script type="module">
  const button = document.querySelector('[aria-controls="menu"]');
  const menu = document.querySelector('#menu');
  button.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    button.setAttribute('aria-expanded', String(!menu.hidden));
  });
</script>
` }],
        ['Listen to your page', [
          'Automatic checkers find missing labels and weak contrast. They cannot judge whether an alt text is true. So test with a real screen reader. NVDA is free for Windows, and phones have TalkBack or VoiceOver built in. Close your eyes and try the main task, for example booking a lesson.',
          'Write each finding so that somebody can act on it: where, what happens, who is affected, how to repair it, and which guideline it breaks. "Fees page: the download link is announced as \'link, image\'. Add alt text." beats "bad accessibility".',
        ]],
      ],
      example: 'A university orders a check of its admission form. The developer finishes it with the keyboard in four minutes, until the date picker swallows the focus, and a simple text field with an example replaces the picker.',
      resources: {
        'aria-apg': 'Read the patterns for disclosure, dialog and tabs, and note which keys they expect.',
        'a11y-project': 'Go through its checklist with one of your own pages.',
        'wai-tutorials': 'Use the part on menus as a model for your navigation.',
      },
      exercises: [
        ['Test three sites that you use with the keyboard only: search something, open a result and go back. Fill in the four questions from the lesson for each.', 'You have twelve answers, and for each "no" a sentence that says where it happened.'],
        ['Add an opening menu to your shop site that works with mouse, keyboard and screen reader.', 'NVDA or TalkBack announces "Menu, button, collapsed" and then "expanded" or similar words in your language.'],
        ['Take a brand colour with a contrast below 4.5 on white, and write a program that darkens it step by step until it passes.', 'The new colour has a ratio between 4.5 and 5, and it is still recognizable next to the old one.', 'Multiply all three parts by 0.97 in each round, and round them to whole numbers.'],
      ],
      tools: ['vscode', 'nodejs'],
      otherTools: ['NVDA, TalkBack or VoiceOver', 'An automatic checker such as axe or Lighthouse'],
      skills: ['Accessibility testing', 'ARIA basics', 'Writing findings'],
      quiz: [
        { q: 'A div with role="button" and a click listener is announced as a button. What does it still lack?', a: ['It reacts neither to the Tab key nor to Enter and Space', 'It lacks an alt text, which every button on a page must have', 'Nothing, because the role gives it the behaviour of a button'], why: 'A role changes only the announcement. Focus and keys must be programmed, or you use the button element, which brings everything.' },
        { q: 'Two colours have the light values 0.35 and 0.05. What is the contrast ratio (light + 0.05) / (dark + 0.05)?', n: 4, tol: 0.01, calc: '(0.35 + 0.05) / (0.05 + 0.05)', why: '0.40 / 0.10 = 4. That is enough for large text (3) but not for normal text (4.5).' },
        { q: 'An automatic checker reports 100 points and no errors. What do you know?', a: ['That no mistakes were found which a program can recognize', 'That the site fulfils every point of the guidelines', 'That blind visitors have tested the site successfully'], why: 'A program sees whether an alt text exists, not whether it is right. Keyboard and screen reader tests are still needed.' },
        { q: 'A dialog opens, but the focus stays on the page behind it. What does a keyboard user experience?', a: ['The Tab key walks through links that are covered by the dialog', 'The dialog closes at once, because it has not received the focus', 'Nothing special, since the browser reads the dialog aloud anyway'], why: 'The person operates things that cannot be seen. The dialog element with showModal() moves the focus and keeps it inside.' },
        { q: 'A designer asks you to remove the frame around focused links. What do you suggest?', a: ['A frame in the colours of the brand with :focus-visible', 'Removing it, and describing the keyboard on a help page', 'Removing it only on phones, because phones have no keyboard'], why: 'The frame is needed, but its look is free. With :focus-visible it normally stays away after mouse clicks on buttons, which was probably what disturbed the designer.' },
      ],
      projects: ['clinic-bilingual'],
      completion: ['You have completed a real task on your own site with closed eyes and a screen reader', 'You have written three findings with place, effect and repair', 'You scored at least 70% in the assessment'],
      bridge: 'A page can work for every hand and eye and still be closed to people who read another language.',
      replaces: ['web-m1'],
    },
    {
      key: 'languages-rtl',
      title: 'Build pages in Urdu, Arabic and English',
      why: 'Clients in Pakistan, India and the Gulf need pages in two or three languages, and many developers cannot build them properly.',
      hours: 8,
      after: ['accessibility'],
      objectives: ['Set language and direction for a page and for parts of it', 'Write one style sheet that works in both directions', 'Format numbers, dates and plurals for a region', 'Make a search find Urdu words that were typed on different keyboards'],
      topics: ['lang and dir', 'Mixed direction', 'Logical properties', 'Nastaliq fonts', 'Intl', 'Plural forms', 'Unicode', 'Addresses per language'],
      terms: {
        'RTL': 'Right to left, the direction in which Urdu, Arabic and Persian are written.',
        'Localization': 'Fitting a site to a language and region, including dates, prices and pictures.',
        'Locale': 'A short code for language and region, such as ur-PK or en-IN.',
        'Logical property': 'A CSS property that speaks of start and end and not of left and right.',
        'Unicode': 'The table that gives every letter of every script a number.',
        'Nastaliq': 'The slanting style of writing that Urdu readers are used to.',
      },
      lesson: [
        ['Two attributes turn the page around', [
          'With lang="ur" and dir="rtl" on the html element, text starts at the right, lists get their dots at the right, and flexbox and grid run from right to left. You write no CSS for this. lang chooses the voice of the screen reader and helps the browser to pick a font.',
          'Mixed text needs care. Inside a right-to-left line, a phone number with spaces can appear with its groups in the wrong order. Put it into an element with dir="ltr". For names that come from data, use bdi: it isolates the text and finds the direction by itself.',
        ], { lang: 'html', code: `
<html lang="ur" dir="rtl">
<body>
  <h1>کلینک کے اوقات</h1>
  <p>فون: <a href="tel:+923001234567" dir="ltr">0300 1234567</a></p>
  <ul>
    <li><bdi>Dr. Sara Khan</bdi>: 9:00</li>
  </ul>
</body>
</html>
` }],
        ['Say start and end, not left and right', [
          'margin-left: 1rem pushes the text away from an icon in English. In Urdu the icon stands on the other side, and the margin is wrong. Logical properties follow the direction of the text. One rule then serves both versions, and a second style sheet is not needed.',
          'Not everything should be mirrored. An arrow for "next" must turn around, because next is on the left in Urdu. A clock, a logo, a check mark and the play sign of a video stay as they are.',
        ], { lang: 'css', code: `
.icon { margin-inline-end: 0.5rem; }
.quote { border-inline-start: 4px solid #0b6b4f; padding-inline-start: 1rem; }
.price { text-align: end; }
[dir="rtl"] .arrow-next { transform: scaleX(-1); }

:lang(ur) {
  font-family: "Noto Nastaliq Urdu", serif;
  line-height: 2.2;
}
` }],
        ['Letters need room', [
          'Nastaliq words climb and fall within one line, so a line height of 1.5 cuts dots off or lets lines collide. Start with about 2.2 and look closely. Give Urdu text a slightly larger size too. Never use letter-spacing on Urdu or Arabic, because the letters of a word are joined. Capitals and italics do not exist there, so an emphasis made only with them is lost.',
          'A Nastaliq font file can weigh several hundred kilobytes. Load it only on Urdu pages, host it yourself, and set font-display: swap, so that the text can be read while the font is still loading.',
        ]],
        ['Numbers, dates and plurals', [
          'The browser knows the customs of each region. Do not build formats by hand. The first three lines show the same amount: grouped by thousands in Pakistan, by lakh in India, and with other digits in Egypt.',
          'Plural forms differ too. English has two, and Arabic has six. Intl.PluralRules tells you which one a number needs, so the translator writes one sentence per form. Code such as "add an s if there is more than one" cannot be translated.',
        ], { lang: 'javascript', code: `
const amount = 1234567;
for (const locale of ['en-PK', 'en-IN', 'ar-EG']) {
  console.log(locale, new Intl.NumberFormat(locale).format(amount));
}
const day = new Date('2026-03-05T10:00:00Z');
console.log(new Intl.DateTimeFormat('en-PK', { dateStyle: 'long' }).format(day));
const rules = new Intl.PluralRules('ar');
console.log([0, 1, 2, 3, 11, 100].map((n) => rules.select(n)).join(' '));
` }],
        ['The same word, but not the same letters', [
          'A visitor searches for Karachi in Urdu and finds nothing, although the word is on the page. The reason: Arabic and Urdu keyboards produce different characters for the last letter, 064A and 06CC. They look the same at the end of the word. Bring both texts into one form before you compare them, and do the same for the letter kaf.',
          'Give every language its own address, such as /en/fees/ and /ur/fees/. Link the versions with hreflang in the head, and let visitors switch on the same page. Write the switch as "اردو" and "English", not as flags, because a flag stands for a country and not for a language.',
        ], { lang: 'javascript', code: `
const typed = 'کراچ\\u064a'; // Arabic keyboard
const stored = 'کراچ\\u06cc'; // Urdu keyboard
const unify = (text) => text.normalize('NFKC')
  .replaceAll('\\u064a', '\\u06cc')  // ye
  .replaceAll('\\u0643', '\\u06a9'); // kaf
console.log(typed === stored);
console.log(unify(typed) === unify(stored));
` }],
      ],
      example: 'A travel agency for pilgrims had its Urdu prices as pictures, because "the text looked wrong". With direction, font and line height set, the prices became text again, and the staff can now change them without a designer.',
      resources: {
        'mdn-reference': 'Look up the dir attribute, CSS logical properties and the Intl object.',
        'webdev': 'Look for the parts on internationalization and logical properties in its courses.',
      },
      exercises: [
        ['Translate one page of your shop site into Urdu, Arabic or Persian, with the help of a person who reads the language. Set lang and dir, and replace all left and right in the CSS.', 'Search the style sheet: the words left and right do not appear any more. Both versions use the same file.'],
        ['Write a sentence that contains Urdu, an English product name and a phone number with spaces. Repair the order of its parts.', 'A person who reads Urdu reads the sentence aloud and says the digits in the right order.', 'Compare the result with and without bdi or dir="ltr".'],
        ['Write a function that turns Urdu digits (06F0 to 06F9) and Arabic digits (0660 to 0669) into 0 to 9, and use it before checking a phone number.', 'The number ۰۳۰۰۱۲۳۴۵۶۷ becomes 03001234567 and passes the check from the module on forms.', 'charCodeAt gives the number of a character, and subtracting 0x06F0 gives the digit.'],
      ],
      tools: ['vscode', 'nodejs'],
      otherTools: ['An open Nastaliq font such as Noto Nastaliq Urdu'],
      skills: ['Right-to-left layout', 'Localization', 'Unicode handling'],
      quiz: [
        { q: 'You set margin-left on icons. What happens in the Urdu version?', a: ['The space appears on the wrong side, between icon and edge', 'The browser turns the rule around because of dir="rtl"', 'The icon disappears, because left does not exist in Urdu'], why: 'left always means left. Only logical properties such as margin-inline-end follow the direction of the text.' },
        { q: 'Which element should be mirrored in a right-to-left version?', a: ['The arrow of the "next page" button', 'The clock beside the opening hours', 'The logo with the name of the company'], why: 'The arrow shows a direction of reading. A clock runs the same way everywhere, and a mirrored logo would be a different logo.' },
        { q: 'What does this program print?', lang: 'javascript', code: `console.log(new Intl.NumberFormat('en-IN').format(2500000));`, prints: true, a: ['25,00,000', '2,500,000', '2.500.000'], why: 'In India, numbers are grouped by lakh and crore: two digits after the first group of three. The function knows this custom.' },
        { q: 'The Urdu search finds a name on some computers and not on others. What is the most likely reason?', a: ['Keyboards produce different characters that look the same', 'The computers use different fonts, so the search sees other shapes', 'A search in Urdu works only with the newest browser version'], why: 'The search compares the numbers of the characters, not their shapes. The font has no influence. Bring both sides into one form first.' },
        { q: 'A page exists in English and Urdu. Which structure is best for visitors and search engines?', a: ['Two addresses, linked with each other and with hreflang', 'One address that changes its language with the country of the visitor', 'One address with both languages, one of them hidden by JavaScript'], why: 'Each version can then be found, shared and bookmarked. A guess by country is wrong for many people, such as Urdu readers in London.' },
      ],
      projects: ['clinic-bilingual'],
      completion: ['One style sheet serves a left-to-right and a right-to-left page', 'A reader of the language has checked your text', 'You scored at least 70% in the assessment'],
      bridge: 'All your content still stands in files that you wrote, while weather, prices and earthquakes change every minute.',
      replaces: ['web-m1'],
    },
    {
      key: 'fetch-apis',
      title: 'Show live data from an API',
      why: 'Payment, maps, delivery and weather all come from other companies, and your page must stay calm when they fail.',
      hours: 8,
      after: ['languages-rtl'],
      objectives: ['Request data with fetch and await', 'Tell a failed connection from a failed request', 'Design the four states of loading, data, empty and error', 'Handle slow answers and answers in the wrong order'],
      topics: ['APIs and endpoints', 'Promises and await', 'Status checks', 'Loading states', 'Timeouts', 'Race conditions', 'CORS', 'Keys and limits'],
      terms: {
        'API': 'An agreed way for one program to ask another program for data or actions.',
        'Endpoint': 'One address of an API that does one job.',
        'Promise': 'An object that stands for a result that will arrive later.',
        'CORS': 'The rules by which a server allows pages of other sites to read its answers.',
        'Rate limit': 'The number of requests that a service accepts from you in a certain time.',
        'Race condition': 'A mistake that depends on which of two things finishes first.',
      },
      lesson: [
        ['Ask, wait, use', [
          'The geological service of the United States publishes recent earthquakes as JSON, free and without a key. Your page asks for one address and receives a list. The answer takes time, so fetch returns a promise. The word await pauses this function until the answer is there, and the rest of the page stays alive.',
          'To try it without internet, the first lines of the program play the server. Then the client asks for a list that exists and for one that does not.',
        ], { lang: 'javascript', code: `
import http from 'node:http';
const server = http.createServer((request, response) => {
  const ok = request.url === '/quakes';
  response.writeHead(ok ? 200 : 404, { 'content-type': 'application/json' });
  response.end(ok ? '[{"place":"Quetta","mag":4.6}]' : '{"error":"no such list"}');
});
await new Promise((ready) => server.listen(0, ready));
const base = \`http://localhost:\${server.address().port}\`;

const good = await fetch(base + '/quakes');
console.log(good.ok, good.status, await good.json());
const bad = await fetch(base + '/quaks');
console.log(bad.ok, bad.status);
server.close();
` }],
        ['fetch does not complain about 404', [
          'Look at the second line of the output. The address was wrong, but no error was thrown. fetch throws only when no answer arrives at all, for example without a connection. A 404 or a 500 is an answer. So check response.ok every time, or your page will try to display an error text as if it were data.',
          'Put this check into one small function and use it everywhere. It is run here only in thought, because it needs a real address.',
        ], { lang: 'javascript', run: false, code: `
export async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(\`The server answered \${response.status}\`);
  return response.json();
}
` }],
        ['A list has four faces', [
          'A designer draws the page with perfect data. In reality it has four states. While loading, show that something is happening. With data, show the list. With an empty result, say so and suggest a next step. After an error, say what the visitor can do, and offer a button to try again.',
          'Announce the change with role="status", so that a screen reader reports it too. Test each state on purpose. In the Network panel you can choose a slow connection or none. If you have never seen your error state, it is probably broken.',
        ]],
        ['The slow answer that comes too late', [
          'Somebody types "la" and then "lahore". Two requests are on their way. If the first one needs longer, its answer arrives last and replaces the right result. The simulation shows this: without protection, "la" is on the screen at the end.',
          'The repair is a counter. Each search remembers its number, and an answer is ignored when a newer search has started. AbortController is the other common way. It cancels the old request and saves data as well.',
        ], { lang: 'javascript', code: `
async function demo(protect) {
  let latest = 0;
  let screen = '';
  async function search(text, delay) {
    const mine = ++latest;
    await new Promise((done) => setTimeout(done, delay)); // the network
    if (protect && mine !== latest) return;
    screen = text;
  }
  await Promise.all([search('la', 80), search('lahore', 20)]);
  return screen;
}
console.log('without protection:', await demo(false));
console.log('with protection:', await demo(true));
` }],
        ['The rules of the other side', [
          'Browsers let a page read answers from another site only if that site allows it. The message "blocked by CORS policy" does not mean that your code is wrong. The other server has to send a permission, or your own server has to ask in place of the browser.',
          'The same detour protects keys. Everything in the browser can be read by every visitor, including an API key. A key that costs money or opens private data belongs on a server. Read the terms of a service as well: how many requests are allowed, may you store the answers, and must you name the source?',
        ]],
      ],
      example: 'A currency site showed yesterday\'s rate all day because the provider answered with 429, too many requests. Nobody had checked the status. Now the page shows the time of the last good answer and asks only every ten minutes.',
      resources: {
        'javascript-info': 'Read the pages on promises, async and await, and on fetch.',
        'mdn-learn': 'Look for the part on asynchronous JavaScript and on network requests.',
        'mdn-reference': 'Look up CORS once completely, because you will meet it in every job.',
      },
      exercises: [
        ['Write getJson with a timeout and call three addresses: a right one, a wrong path and a host that does not exist. Print a helpful sentence for each case.', 'The three sentences differ, and none of them shows a raw error text to the visitor.'],
        ['Take a list from any open API and build all four states. Force each one with the Network panel.', 'You have four screenshots. In the error state, the button "Try again" works after you switch the connection on.'],
        ['Repair a search field so that old answers cannot win. Prove it with an artificial delay of two seconds for the first letter only.', 'After fast typing, the last text always decides the list, in ten of ten attempts.', 'Delay the answer for texts with a length of 1 inside your own fetch function.'],
      ],
      tools: ['vscode', 'nodejs', 'postman'],
      otherTools: ['Network panel with a slow connection profile'],
      skills: ['Using APIs', 'Asynchronous JavaScript', 'Error handling'],
      quiz: [
        { q: 'A server answers with 500. What does await fetch(url) do?', a: ['It returns a response whose ok is false', 'It throws an error that catch can handle', 'It repeats the request until the server returns 200'], why: 'An answer has arrived, so fetch is satisfied. It throws only when no answer comes. You have to check ok yourself.' },
        { q: 'You put the key of a paid map service into the JavaScript of the page. Who can read it?', a: ['Every visitor who opens the developer tools', 'Only visitors who are logged in as administrator', 'Nobody, because the connection uses https'], why: 'https protects the way to the visitor, but the visitor receives the file. If a key must stay secret, your own server has to make the request.' },
        { q: 'The console says "blocked by CORS policy". Your code runs at shop.example, the data lies at data.example. Who can solve it?', a: ['data.example by sending a permission, or your own server as a go-between', 'The visitor, by choosing another browser or by reinstalling the old one', 'You, by adding the permission to the request that your page sends'], why: 'The permission must come with the answer of the other server. A server of your own is not bound by this rule and can pass the data on.' },
        { q: 'An API allows 600 requests per hour. 45 screens in shops ask regularly. How many seconds must each screen wait between two requests at the least?', n: 270, tol: 0.5, unit: 's', calc: '3600 / (600 / 45)', why: '600 / 45 = 13.33 requests per screen and hour, and 3,600 / 13.33 = 270 seconds. It would be better if one server asked and passed the answer to all screens.' },
        { q: 'A search shows results for an older text now and then. What is the most likely cause?', a: ['An earlier request finished after a later one and replaced it', 'The browser mixed up the letters of the input', 'The API sorts its answers in a random order'], why: 'Requests can overtake each other. Ignore answers that do not belong to the latest search, or cancel the old request.' },
      ],
      projects: ['quake-board'],
      completion: ['You have seen all four states of your own list', 'You check the status of every response', 'You scored at least 70% in the assessment'],
      bridge: 'Your scripts have several files and many assumptions about data by now, and a typing mistake shows up only when a visitor meets it.',
      replaces: ['web-m2'],
    },
  ],
  projects: [
    {
      key: 'order-message',
      title: 'An order form that writes the chat message',
      hours: 12,
      problem: 'A small shop takes orders by chat and receives messages such as "want the blue one, how much". Build a page where customers choose items, see the total and send one complete, readable message to the shop.',
      useCase: 'Home bakeries, tailors and book sellers often work without any shop system. A clear message saves them ten questions per order.',
      skills: ['DOM programming', 'Form design', 'State management', 'Input validation'],
      tools: ['vscode', 'nodejs', 'git'],
      otherTools: ['A messenger that opens prepared texts from a link'],
      materials: 'A list of 10 to 15 products as a JSON file, with name, price, unit and stock. Your own phone number for tests. No library and no server.',
      requires: ['js-data', 'dom-events', 'forms'],
      steps: [
        ['Read real orders', 'Ask a shop for ten anonymous order messages, or write ten yourself. Mark what was missing in each: size, number, address or time.'],
        ['Describe the state', 'Write down one object that holds the products, the chosen numbers, the name, the phone number and the delivery wish. Everything that can be calculated, such as the total, does not belong there.'],
        ['Write and test the calculations', 'Put total, delivery fee and message text into pure functions in a module of their own. Test them in Node with at least 12 cases, among them an empty cart and the border of free delivery.'],
        ['Build the page', 'Show the products as a list with buttons for more and less. Use one listener for the list and one render function. The total is announced with role="status".'],
        ['Build the form', 'Ask for at most four details. Accept all usual spellings of the phone number, and show errors next to the field.'],
        ['Compose the message', 'Create a text with one line per item, the total, the name and the address. Encode it with encodeURIComponent before it goes into the link. Test with an ampersand, a line break and Urdu letters.'],
        ['Survive a reload', 'Keep the cart in localStorage, and remove products that are no longer in the list. The page must work when the storage is blocked.'],
        ['Let three people order', 'Give each a task, such as "two boxes for Saturday". Watch without helping, and repair the two worst problems.'],
      ],
      deliverables: ['The public page', 'The module with calculations and its test file', 'Three messages that test persons created', 'A short list of problems found and repaired'],
      expected: 'A customer finishes an order in less than two minutes on a phone. The message arrives complete, with the right total, and an ampersand in a product name does not cut it off.',
      rubric: [
        ['Correct totals', 25, 'All 12 test cases pass, and borders such as free delivery are among them'],
        ['Structure of the code', 25, 'One state, one render function, calculations without access to the page'],
        ['Form and accessibility', 25, 'Completed with the keyboard only, errors next to the fields, totals announced'],
        ['Message', 15, 'Readable for the shop, all special characters arrive correctly'],
        ['Tests with people', 10, 'Three observed orders and two improvements'],
      ],
      mistakes: ['The total is stored in the state and forgotten once. Calculate it each time instead.', 'The message is cut off after "&". You notice it with a product named "Tea & milk". Encode the text.', 'Prices are read from the text on the page. Take them from the data, because the text can be changed or translated.'],
      extensions: ['Add a second language with its own message text', 'Let the shop owner change the JSON file through the website of the repository'],
      documentation: 'A README that explains the state, the rules for delivery with their borders, and how the shop changes a price.',
      portfolio: 'Show a confusing order before and the message after, and name the time that an order takes.',
      interview: 'Explain why the total is not stored, and how you found the mistake with special characters.',
    },
    {
      key: 'clinic-bilingual',
      title: 'A clinic site in English and Urdu that passes a keyboard test',
      hours: 16,
      problem: 'A small clinic wants pages for doctors, hours, directions and frequent questions, in English and in a right-to-left language. Elderly patients and people with poor sight must be able to use them.',
      useCase: 'Clinics, schools and public offices serve people who read different languages, and wrong opening hours cost their visitors a journey.',
      skills: ['Right-to-left layout', 'Accessibility testing', 'Localization'],
      tools: ['vscode', 'nodejs', 'git'],
      otherTools: ['NVDA or TalkBack', 'An open Nastaliq or Naskh font'],
      materials: 'Invented data of a clinic: 6 doctors, hours for 7 days, 12 frequent questions. A person who reads the second language and checks the texts. No real patient data.',
      requires: ['accessibility', 'languages-rtl', 'forms'],
      steps: [
        ['Plan the addresses', 'Create /en/ and /ur/ with the same four pages each. Write a table with both addresses, title and description for every page.'],
        ['Write one source for the facts', 'Keep doctors and hours in one JSON file with the texts in both languages. A small Node script writes the eight HTML pages from it, so that the hours cannot differ.'],
        ['Build the English version', 'Structure, landmarks, table of hours and questions as opening sections. Use only logical properties from the first line of CSS on.'],
        ['Add the second language', 'Set lang and dir, load the font only there, adjust line height and size, and isolate names and phone numbers.'],
        ['Format by region', 'Create times and dates with Intl. Decide with your reader which digits and which calendar the patients expect.'],
        ['Test by keyboard and by ear', 'Find the hours of one doctor for Thursday in both languages, first with the keyboard, then with a screen reader. Note every point where you had to think.'],
        ['Write the report', 'List at least eight findings with place, effect, repair and guideline. Repair all that stop somebody from reaching the goal.'],
        ['Check with a reader', 'The person reads all pages of the second language aloud. Correct wrong words, wrong order of digits and lines that touch each other.'],
      ],
      deliverables: ['Eight published pages in two languages', 'The data file and the script that creates the pages', 'The report with findings and repairs', 'The confirmation of the reader with the list of corrections'],
      expected: 'Both versions look like siblings, mirrored where it makes sense. A change of the hours in one file appears in both languages, and every task can be done without a mouse.',
      rubric: [
        ['Second language', 30, 'Right direction, no colliding lines, digits and names in the right order, checked by a reader'],
        ['Keyboard and screen reader', 30, 'All tasks can be finished, the focus is always visible, headings and landmarks are complete'],
        ['One source', 15, 'Hours and doctors are written once, and the script creates all pages from them'],
        ['Style sheet', 10, 'One file for both directions, without left and right'],
        ['Report', 15, 'Eight or more findings that a stranger could reproduce and repair'],
      ],
      mistakes: ['A translation program writes the medical words, and nobody checks them. Ask a person, because a wrong word can send a patient to the wrong doctor.', 'The switch for the language always leads to the start page. It must open the same page in the other language.', 'The font is loaded on the English pages too. The Network panel shows it.'],
      extensions: ['Add a third language, and note what you had to change apart from the texts', 'Add a print version of the hours for the notice board in the waiting room'],
      documentation: 'A guide of one page for the staff: how to change hours, how to add a doctor and who checks the translation.',
      portfolio: 'Show the two versions side by side, and one finding with its repair as a short before and after.',
      interview: 'Tell what had to be mirrored and what had not, and how you know that the page works for a blind visitor.',
      safety: 'Give no medical advice on the site, use invented doctors, and collect no health data.',
    },
    {
      key: 'quake-board',
      title: 'An earthquake board from a public data feed',
      hours: 14,
      problem: 'After a tremor, people want to know quickly where it was and how strong. Build a board that reads a public earthquake feed and shows the events near a chosen city, also when the feed is slow or unreachable.',
      useCase: 'Local news sites and disaster teams need such boards, and visitors come in masses exactly when the network is under stress.',
      skills: ['Using APIs', 'Data transformation', 'Error handling', 'Asynchronous JavaScript'],
      tools: ['vscode', 'nodejs', 'git', 'postman'],
      otherTools: ['The GeoJSON feeds of the USGS earthquake program'],
      materials: 'The free feed with all events of magnitude 2.5 and more of the past week, usually several hundred entries, without a key. One saved copy of it for tests. Coordinates of 8 cities.',
      requires: ['js-data', 'dom-events', 'fetch-apis'],
      steps: [
        ['Study the feed', 'Open the feed in Postman and save one answer. Write down the names, units and meaning of place, magnitude, time, depth and coordinates. The time is given in milliseconds, and longitude comes before latitude.'],
        ['Write the data functions', 'Turn a feature of the feed into a simple object. Write functions for the distance to a city, the filter by magnitude and the sorting. Test them with the saved copy.'],
        ['Check the distance', 'Calculate the distance with the haversine formula. Compare the result for two cities with a map service. A deviation of more than 1% means a mistake.'],
        ['Build the list', 'Show place, magnitude, distance, depth and the time in the zone of the visitor. A real table with a caption is a good choice. Do not use colour as the only sign for strength.'],
        ['Add the wishes', 'Let visitors choose the city, the distance and the smallest magnitude. Keep these values in the address, so that a link can be shared.'],
        ['Handle trouble', 'Build all four states and a timeout of 8 seconds. When the feed fails, show the last good answer with its age.'],
        ['Refresh with care', 'Ask at most every five minutes, and only while the page is visible. Name the source and link to it.'],
        ['Test under bad conditions', 'Use the slow profile, no connection, a wrong address and an answer with an empty list. Write down what the visitor sees in each case.'],
      ],
      deliverables: ['The public board', 'The data functions with at least 10 tests on the saved copy', 'A table of the test conditions with screenshots'],
      expected: 'The board shows events within the chosen distance, newest first, with the right local time. A shared link opens the same view, and without a connection the last data appears with a clear note about its age.',
      rubric: [
        ['Correct data', 30, 'Distances within 1% of a map service, local times right, filters proven by tests'],
        ['Behaviour in trouble', 25, 'Four states, timeout, last good answer with its age'],
        ['Use', 20, 'Link with the chosen values, keyboard operation, strength not shown by colour alone'],
        ['Code', 15, 'Requests, calculations and display in separate modules'],
        ['Respect for the source', 10, 'At most one request every five minutes, source named'],
      ],
      mistakes: ['Longitude and latitude are swapped, and Quetta lies in the sea. Test with a city that you know.', 'The time is shown in UTC without saying so. Compare it with the page of the source.', 'The page asks for new data every second and is blocked. Look at the number of lines in the Network panel.'],
      extensions: ['Draw the events on a simple SVG map of your country', 'Let visitors store three cities and compare them'],
      documentation: 'A README with the fields of the feed, the formula, the limits of the data and the behaviour without a connection.',
      portfolio: 'Show a short recording in which the connection is cut and the board stays useful.',
      interview: 'Explain what fetch does with a 500, and why you ask the feed only every five minutes.',
      safety: 'Write clearly on the page that it is no warning system, and link to the official office of your country.',
    },
  ],
};
