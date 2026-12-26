export default {
  goal: 'Build sites with moving parts: typed code, components, a small server, a database and an editor for the client.',
  modules: [
    {
      key: 'typescript',
      title: 'Catch mistakes with TypeScript and a build step',
      why: 'A misspelled field name should stop you at your desk, and not a customer on the booking page.',
      hours: 9,
      after: ['fetch-apis'],
      objectives: ['Set up a project with npm and a build tool', 'Describe data with types and unions', 'Handle missing values before they cause an error', 'Check data that comes from outside while the program runs'],
      topics: ['npm and package.json', 'Vite', 'Object types', 'Unions', 'Narrowing', 'unknown', 'ESLint'],
      terms: {
        'Package': 'A piece of code by other people that you install and use in your project.',
        'Lock file': 'A file with the exact version of every installed package.',
        'Build': 'Turning your source files into the files that the browser receives.',
        'Type': 'A description of which values are allowed in a place.',
        'Union': 'A type that allows one of several alternatives, such as a text or null.',
        'Narrowing': 'Checking a value so that only one of its possible types is left.',
      },
      lesson: [
        ['A project with tools', [
          'Until now you wrote files that the browser reads directly. TypeScript must be translated first, and small tools help with that. Vite starts a local server that shows changes at once, and later it builds compact files into the folder dist. Only dist goes online.',
          'package.json lists the packages you use and your scripts. The lock file records exact versions, so commit both. The folder node_modules can hold thousands of files and is created again by "npm ci", so it belongs into .gitignore. These commands need internet and are not run here.',
        ], { lang: 'bash', run: false, code: `
npm create vite@latest salon -- --template vanilla-ts
cd salon
npm install
npm run dev      # local server, reloads by itself
npx tsc --noEmit # only checks the types
npm run build    # writes the folder dist
` }],
        ['Say what a slot looks like', [
          'A hair salon has slots that are free, booked or blocked. As plain text, "boked" would be accepted, and the page would show a taken slot as free. The union type Status allows three words and nothing else. With "boked" in the comparison, the checker reports that the comparison makes no sense, because the two sides can never be equal.',
          'The question mark behind customer says that the value may be missing. Types are removed before the program runs. They cost the visitor nothing, and the output is the same as in JavaScript.',
        ], { lang: 'typescript', code: `
type Status = 'free' | 'booked' | 'blocked';
type Slot = { time: string; status: Status; customer?: string };

function label(slot: Slot): string {
  if (slot.status === 'free') return \`\${slot.time} free\`;
  return \`\${slot.time} \${slot.status}\`;
}
const day: Slot[] = [
  { time: '10:00', status: 'free' },
  { time: '10:30', status: 'booked', customer: 'Ayesha Malik' },
];
console.log(day.map(label).join(', '));
` }],
        ['Deal with "maybe"', [
          'slot.customer.split(" ") fails for a free slot, because there is no customer. In strict mode, TypeScript refuses this line and says that the value is possibly undefined. You answer with a check. After the if, the checker knows that only a string is left.',
          'You could silence the message with an exclamation mark or the type any. Both switch the help off exactly where you need it. Ask instead what the page should show when the value is missing. That is a decision about the shop and not about code.',
        ], { lang: 'typescript', code: `
type Slot = { time: string; customer?: string };
function greeting(slot: Slot): string {
  if (slot.customer === undefined) return \`\${slot.time}: nobody yet\`;
  return \`\${slot.time}: \${slot.customer.split(' ')[0]}\`;
}
console.log(greeting({ time: '10:00' }));
console.log(greeting({ time: '10:30', customer: 'Ayesha Malik' }));
` }],
        ['Types stop at the border', [
          'Data from a server is not checked by TypeScript. Writing "as Price" is only a claim. In the first case below, the price arrives as text, the program believes you, and 900 + 100 becomes 900100.',
          'So treat everything from outside as unknown and test it once, at the entrance. The function parsePrice either returns a real Price or throws a clear error. Behind this gate, the rest of the code can rely on the type. Libraries such as Zod do the same with less typing.',
        ], { lang: 'typescript', code: `
type Price = { item: string; amount: number };
const answer = '{"item":"Haircut","amount":"900"}';

const believed = JSON.parse(answer) as Price;
console.log(believed.amount + 100);

function parsePrice(data: unknown): Price {
  const d = data as Partial<Price> | null;
  if (typeof d?.item !== 'string') throw new Error('item is missing');
  if (typeof d.amount !== 'number') throw new Error('amount must be a number');
  return { item: d.item, amount: d.amount };
}
try {
  parsePrice(JSON.parse(answer));
} catch (error) {
  console.log((error as Error).message);
}
` }],
        ['Bring it into an old site', [
          'You rarely start with an empty folder. An existing site can move file by file. Begin with the file that calculates money, rename it from .js to .ts and repair what the checker finds. Add ESLint, which finds other mistakes, such as variables that are never used.',
          'For a site of five static pages, all this is too much. Use the build step when several scripts share data, and leave it out when a single file of 40 lines does the job.',
        ]],
      ],
      example: 'The provider of a delivery service renamed the field "fee" to "charge". The shop with a check at the entrance showed "delivery on request" and sent an alarm, while another shop charged NaN rupees all weekend.',
      resources: {
        'typescript-handbook': 'Read the parts on everyday types, narrowing and object types.',
        'eslint-docs': 'Follow the getting started page and switch on the recommended rules.',
      },
      exercises: [
        ['Move the calculations of your order form to TypeScript in strict mode, without using any or an exclamation mark.', '"npx tsc --noEmit" reports nothing, and all your old tests give the same results.'],
        ['Model an order that is either "draft", "sent" with a time, or "cancelled" with a reason, as a union of three object types.', 'The checker refuses a cancelled order without a reason, and a function that forgets one of the cases.', 'Give each object type the field state with a fixed word, and use switch on it.'],
        ['Write a check for the earthquake feed that returns only valid entries and counts the others. Feed it with three damaged entries.', 'The page shows the valid entries, and the console says that 3 were left out.'],
      ],
      tools: ['nodejs', 'vscode', 'git'],
      otherTools: ['Vite', 'ESLint'],
      skills: ['TypeScript', 'Build tools', 'Checking input at the border'],
      quiz: [
        { q: 'An API returns the price as text, but your type says number. When do you notice it?', a: ['Only while the program runs, unless you check the data yourself', 'While typing, because the editor knows the API', 'During the build, because Vite tests the API'], why: 'Types are removed before the program runs, and nobody compares them with the real answer. A check at the entrance does this.' },
        { q: 'Which files belong into the repository?', a: ['package.json and the lock file, but not node_modules', 'node_modules, so that everybody has the same packages, but not the lock file', 'Only package.json, since the rest can be created again'], why: 'The lock file guarantees equal versions on every computer. node_modules is created from it and would only make the repository huge.' },
        { q: 'What does this program print?', lang: 'typescript', code: `const n = '5' as unknown as number;\nconsole.log(n + 1);`, prints: true, a: ['51', '6', 'NaN'], why: '"as" changes only the opinion of the checker. The value is still text, so plus joins the two.' },
        { q: 'The checker says "slot.customer is possibly undefined". What is the best reaction?', a: ['Decide what the page shows without a customer, and write that case', 'Put an exclamation mark behind customer', 'Change the type of the slot to any'], why: 'The message points to a real situation. The other two hide it, and the error returns in front of a visitor.' },
        { q: 'A static site has one script of 30 lines that opens a menu. The client pays for simple upkeep. What do you choose?', a: ['Plain JavaScript', 'TypeScript with Vite, ESLint and a lock file', 'A component framework, because it can also open menus'], why: 'Each tool needs updates for years. For one short script without shared data, the cost is higher than the benefit.' },
      ],
      projects: ['salon-appointments'],
      completion: ['One of your earlier projects passes the strict type check', 'You can explain why a type is no protection against wrong data from a server', 'You scored at least 70% in the assessment'],
      bridge: 'The data is safe now, but your render function rebuilds the whole page for every key press and loses the cursor.',
      replaces: ['web-m2'],
    },
    {
      key: 'react',
      title: 'Build an interface from components with React',
      why: 'Many existing sites and job offers use React, and you must also be able to say when a client does not need it.',
      hours: 12,
      after: ['typescript'],
      objectives: ['Decide whether a page needs a framework', 'Split an interface into components with props', 'Keep the smallest possible state and change it correctly', 'Load data in an effect and clean up afterwards'],
      topics: ['When to use a framework', 'Components', 'Props', 'State', 'Keys', 'Controlled fields', 'Effects'],
      terms: {
        'Component': 'A function that receives data and returns a piece of the interface.',
        'Props': 'The values that a parent component hands to a child component.',
        'JSX': 'The way to write HTML-like elements inside JavaScript or TypeScript.',
        'Hook': 'A React function whose name starts with use, such as useState.',
        'Effect': 'Code that connects a component with something outside React, such as a server or a timer.',
        'Key': 'A stable name that lets React recognize an entry of a list again.',
      },
      lesson: [
        ['Does this page need it?', [
          'A bakery wants to show prices and opening hours. React would add a build step, updates and extra kilobytes for a page that hardly changes. HTML is the better answer. A salon wants customers to choose a service, a person, a day and a time, and each choice changes the others. Here a framework pays off.',
          'What does it do for you? You describe how the page should look for a given state. React compares this with the last description and changes only the differences in the DOM. So the cursor stays in the field while the list beside it is updated.',
        ]],
        ['Components and props', [
          'A component is a function whose name starts with a capital letter. It receives props and returns JSX. The SlotButton below knows nothing about the calendar. It shows one time and calls onPick when it is pressed. Data flows down as props, and events come back up through functions.',
          'In JSX, curly brackets hold JavaScript. class is written className, and for is written htmlFor. React shows texts as text, so a name with HTML in it is harmless. You still use real buttons and labels, because React does not make a div accessible.',
        ], { lang: 'tsx', code: `
type Slot = { time: string; free: boolean };

function SlotButton({ slot, picked, onPick }: {
  slot: Slot; picked: boolean; onPick: (time: string) => void;
}) {
  return (
    <button type="button" disabled={!slot.free} aria-pressed={picked}
            onClick={() => onPick(slot.time)}>
      {slot.time}
    </button>
  );
}
` }],
        ['State: as little as possible', [
          'useState gives a component a memory. The parent remembers which time was picked. It does not store "a time is picked" or "number of free slots", because both can be calculated from what it has. Stored twice, they would disagree one day.',
          'Each entry of a list needs a key that belongs to the entry, here the time. If you use the position instead and an entry is removed, React may give the typed text of one row to its neighbour. Slot and SlotButton come from the sample above.',
        ], { lang: 'tsx', code: `
import { useState } from 'react';

export function Day({ slots }: { slots: Slot[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const free = slots.filter((s) => s.free).length;
  return (
    <section>
      <h2>{free} free times</h2>
      {slots.map((s) => (
        <SlotButton key={s.time} slot={s} picked={s.time === picked}
                    onPick={setPicked} />
      ))}
      <p role="status">{picked ? \`You chose \${picked}\` : 'Choose a time'}</p>
    </section>
  );
}
` }],
        ['Replace, do not change', [
          'React decides with a quick look whether state is new: is it the same object as before? If you push into the old array, the answer is yes, and the page may stay as it was. Create a new array instead. You know this from the module on lists.',
          'The program shows both ways without React. After push, old and new are the same object. With the spread form and with map, a new one appears. The last line shows that the old cart keeps its 1, while the copy has 5.',
        ], { lang: 'javascript', code: `
const cart = [{ id: 1, count: 1 }];
const pushed = cart;
pushed.push({ id: 2, count: 1 });
console.log(Object.is(cart, pushed));

const added = [...cart, { id: 3, count: 1 }];
const changed = cart.map((i) => (i.id === 1 ? { ...i, count: 5 } : i));
console.log(Object.is(cart, added), Object.is(cart, changed));
console.log(cart[0].count, changed[0].count);
` }],
        ['Effects talk to the outside', [
          'Loading the slots of a day is a conversation with a server, so it belongs into an effect. The list at the end says when to repeat it: whenever day changes. The returned function runs before the next round and cancels the old request. So a late answer for Monday cannot overwrite Tuesday.',
          'Do not use effects for calculations or for reactions to a click. Calculate while rendering, and react in the event handler. In larger projects a library or the framework around React usually does the loading.',
        ], { lang: 'tsx', code: `
useEffect(() => {
  const controller = new AbortController();
  setState({ kind: 'loading' });
  getSlots(day, controller.signal)
    .then((slots) => setState({ kind: 'data', slots }))
    .catch(() => {
      if (!controller.signal.aborted) setState({ kind: 'error' });
    });
  return () => controller.abort();
}, [day]);
` }],
      ],
      example: 'A developer inherited a brochure site of six pages in React that nobody could build any more. She saved the finished HTML, removed the framework, and the owner now pays for one hour of care per year.',
      resources: {
        'react-docs': 'Do the quick start and the tic-tac-toe tutorial, then read the part on managing state.',
        'fullstackopen': 'Work through the early parts on React with their exercises.',
        'vue-docs': 'Read the introduction to see how another framework solves the same tasks.',
      },
      exercises: [
        ['Split a page of an online shop into components on paper. Write next to each which props it gets and which state it owns.', 'No value is owned by two components, and every value that can be calculated is missing from the list of states.'],
        ['Build the picker for one day with 12 slots, of which 5 are taken. Add a filter "morning or afternoon".', 'If the filter hides the chosen time, your page still says clearly what is chosen, or it removes the choice. You decided this on purpose.'],
        ['Build a list with a text field in each row and a button to delete the row. Use the position as key first, then the id.', 'With the position, the text jumps to the wrong row after deleting the first one. With the id it stays.', 'Use uncontrolled fields, so inputs without value, to see the effect.'],
        ['Take an earlier project and argue on half a page whether React would help.', 'Your answer names the number of states that depend on each other, the added weight and who will maintain it.'],
      ],
      tools: ['nodejs', 'vscode', 'git'],
      otherTools: ['React Developer Tools', 'Vite'],
      skills: ['React components', 'State design', 'Choosing technology'],
      quiz: [
        { q: 'A component has the state items and the state itemCount. What is wrong?', a: ['itemCount can be calculated from items and may disagree with it', 'A component may hold only one state', 'Numbers must be passed as props and never as state'], why: 'Two sources for one fact drift apart as soon as one update is forgotten. items.length is always right.' },
        { q: 'You write items.push(x); setItems(items). The page does not change. Why?', a: ['React sees the same array as before', 'push does not work on arrays inside a component', 'setItems expects the new entry and not the list'], why: 'push changed the old array, so the comparison finds the same object. Use setItems([...items, x]).' },
        { q: 'Which client needs a framework most?', a: ['A repair shop whose customers combine device, fault, part and date in one live estimate', 'A law office with six pages of text and a contact form', 'A restaurant that changes its menu once per season'], why: 'In the estimate many states depend on each other. The other two show content that rarely changes, so plain pages are faster and cheaper to keep.' },
        { q: 'Which key is right for a list of customers that can be sorted and deleted?', a: ['The id of the customer', 'The position in the list', 'A random number created while rendering'], why: 'The id stays with the customer. The position moves when the order changes, and a random number makes React rebuild every row each time.' },
        { q: 'An effect loads data for the prop day. What does the returned function that aborts the request prevent?', a: ['That a late answer for the old day replaces the data of the new day', 'That the server receives more than one request in total', 'That the component is rendered again after the data has arrived'], why: 'The function runs before the effect starts again and when the component disappears. The requests are still sent, but old ones no longer count.' },
      ],
      projects: ['salon-appointments'],
      completion: ['Your picker works with keyboard and screen reader', 'You can name a client for whom you would advise against React', 'You scored at least 70% in the assessment'],
      bridge: 'The picker shows slots, but nobody remembers a booking when the browser is closed.',
      replaces: ['web-m3'],
    },
    {
      key: 'server',
      title: 'Write a small server for forms and data',
      why: 'Mail, bookings, secret keys and shared data all need a program that runs where visitors cannot touch it.',
      hours: 10,
      after: ['typescript'],
      objectives: ['Answer requests with the right status code', 'Check input on the server', 'Keep settings and secrets outside the code', 'Make sure that no enquiry is lost when the mail service fails'],
      topics: ['Routes', 'Methods and status codes', 'Express', 'Environment variables', 'Error handling', 'Logging', 'Sending mail'],
      terms: {
        'Route': 'A combination of method and path to which a piece of server code belongs.',
        'Middleware': 'A function that every request passes through before it reaches its route.',
        'Environment variable': 'A setting that the operating system hands to a program when it starts.',
        'Request body': 'The data that a POST request carries with it.',
        'Log': 'A list of messages in which a program notes what it did and what failed.',
        'Honeypot': 'A hidden form field that people leave empty and simple spam programs fill in.',
      },
      lesson: [
        ['A program that waits', [
          'A static host only sends files. When someone submits the enquiry form of a clinic, a program must receive the data, check it, store it and inform the staff. Such a program runs all day and waits for requests.',
          'The example uses only what Node brings along. It answers POST /enquiries and nothing else. The last lines play three visitors: a good enquiry, an empty one and a wrong path. The status codes tell the page what happened. 201 means "created", 400 means "your data is not usable", 404 means "there is nothing here".',
        ], { lang: 'javascript', code: `
import http from 'node:http';
const saved = [];
const server = http.createServer(async (request, response) => {
  const reply = (status, data) => {
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(data));
  };
  if (request.method !== 'POST' || request.url !== '/enquiries')
    return reply(404, { error: 'Nothing here' });
  let text = '';
  for await (const part of request) text += part;
  const message = new URLSearchParams(text).get('message')?.trim();
  if (!message) return reply(400, { error: 'Please write a message' });
  saved.push(message);
  reply(201, { number: saved.length });
});
await new Promise((ready) => server.listen(0, ready));
const base = \`http://localhost:\${server.address().port}\`;
for (const [path, message] of [
  ['/enquiries', 'Is Friday free?'], ['/enquiries', '  '], ['/enquiry', 'Hi']]) {
  const body = new URLSearchParams({ message });
  const r = await fetch(base + path, { method: 'POST', body });
  console.log(r.status, await r.json());
}
server.close();
` }],
        ['The same with Express', [
          'With ten routes, the ifs become a mess. Express is a small library that sorts requests by method and path. Middleware does the repeated work, such as reading the body. Here the limit of 20 kilobytes stops somebody who sends a gigantic text to fill the memory.',
          'After success, the server sends the browser on to a thank-you page with 303. If the visitor then reloads, the browser asks for that page again and does not send the form a second time. The code needs the package express and is not run here.',
        ], { lang: 'javascript', run: false, code: `
import express from 'express';
const app = express();
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

app.post('/enquiries', async (request, response) => {
  const enquiry = checkEnquiry(request.body);
  if (!enquiry.ok) return response.status(400).send(formPage(enquiry));
  await store(enquiry.data);
  response.redirect(303, '/thanks');
});
app.listen(process.env.PORT ?? 3000);
` }],
        ['Settings do not belong in the code', [
          'On your computer the database is local, and online it is not. The mail password must never be in Git. So the program reads such values from environment variables. On your own computer, a file named .env can hold them, and .gitignore excludes it. Commit a file .env.example with the names and without values.',
          'Check the settings at the start. A server that refuses to start is noticed at once. One that starts without a mail password is noticed after a week of lost enquiries.',
        ], { lang: 'javascript', code: `
function readSettings(env) {
  const missing = ['DATABASE_URL', 'MAIL_PASSWORD'].filter((k) => !env[k]);
  if (missing.length) throw new Error('Missing: ' + missing.join(', '));
  return { database: env.DATABASE_URL, mail: env.MAIL_PASSWORD };
}
try {
  readSettings({ DATABASE_URL: 'postgres://localhost/clinic' });
} catch (error) {
  console.log(error.message);
}
` }],
        ['Store first, then send', [
          'Mail services fail, and mail lands in spam folders. If your program only sends a mail, a failure loses the customer. So store the enquiry first, thank the visitor, and send the mail afterwards. Mark it as sent when the service confirms it. A small job tries the unsent ones again every few minutes.',
          'Send from an address of your own domain and put the address of the visitor into Reply-To. If you use the address of the visitor as sender, many mail servers will reject the mail as forged.',
        ]],
        ['When something breaks at night', [
          'Show the visitor a calm sentence and a phone number, never the error text itself. It may contain paths, table names or worse. Write the details into the log, with time, route and a short number that also stands on the error page. The visitor can read this number to you.',
          'Do not log whole messages, passwords or phone numbers. Against spam, start with a honeypot field and a limit, for example five enquiries per address and hour. Test the limit, because a whole school may share one address.',
        ]],
      ],
      example: 'A furniture maker complains that "the internet brings no orders". The log shows 43 enquiries in two months, all stored, and a mail password that had expired on the third day.',
      resources: {
        'express-docs': 'Read the guides on routing, middleware and error handling.',
        'odin': 'Look at the Node part of the full stack course for guided projects.',
        'django-docs': 'Skim the first part of the tutorial to see the same ideas in Python.',
      },
      exercises: [
        ['Extend the first program by GET /enquiries/count, which returns the number, and by 405 for other methods on known paths.', 'Seven requests that you wrote down before give the seven expected codes.'],
        ['Rebuild the server with Express and connect the form from the Foundation level, first with JavaScript switched off.', 'Sending works without JavaScript, and reloading the thank-you page creates no second enquiry.'],
        ['Simulate a mail service that fails twice and then works. Store enquiries with a mark and write the job that tries again.', 'After the third round, every enquiry is marked as sent exactly once.', 'Let a function throw while a counter is below 3.'],
      ],
      tools: ['nodejs', 'vscode', 'postman'],
      otherTools: ['Express'],
      skills: ['Server programming', 'HTTP design', 'Configuration and logging'],
      quiz: [
        { q: 'After a successful form, the server answers with a redirect 303 to /thanks. Why not simply send the thank-you page?', a: ['A reload would otherwise send the form again', 'A page cannot be sent as the answer to a POST request', 'A redirect is faster than sending the page directly'], why: 'With 303 the browser loads /thanks with GET, and reloading repeats only this. Sending the page directly works too, but a reload then repeats the POST.' },
        { q: 'The mail service is down for one hour. Which design loses no enquiry?', a: ['Store the enquiry, then send, and try unsent ones again later', 'Send the mail and store the enquiry only after the service has confirmed it', 'Answer with 500, so that the visitors send their text again later'], why: 'Storage under your own control comes first. Few visitors will return and type everything again.' },
        { q: 'Which status fits when the visitor left out a required field?', a: ['400, because the request must be changed', '500, because the server could not store it', '200 with an error text, because the server works'], why: 'Codes from 400 say that the sender has to change something. With 200, your own script would treat the failure as a success.' },
        { q: 'Where does the password of the mail service belong?', a: ['In an environment variable on the server, with only its name in the repository', 'In a private repository, since only the team can read it', 'In the script of the page, in encoded form'], why: 'Repositories are copied and shared, and they keep old versions. Encoded text in the browser can be decoded by everybody.' },
        { q: 'A server may accept 5 enquiries per address and hour. How many could one address send in a day of 24 hours at most?', n: 120, tol: 0, calc: '5 * 24', why: '5 x 24 = 120. A second limit per day, for example 20, closes this gap without disturbing real customers.' },
      ],
      projects: ['enquiry-inbox'],
      completion: ['Your form works with and without JavaScript', 'The repository contains no secret, and a stranger can start the server with the help of .env.example', 'You scored at least 70% in the assessment'],
      bridge: 'The enquiries still live in the memory of the program and are gone after every restart.',
      replaces: ['web-m4'],
    },
    {
      key: 'database',
      title: 'Store bookings and customers in a database',
      why: 'Two people will press "Book" in the same second, and only a database with rules can make sure that one of them gets the slot.',
      hours: 11,
      after: ['server'],
      objectives: ['Design tables with keys and rules', 'Answer questions with joins and groups', 'Pass values safely into a query', 'Use a transaction when several changes belong together'],
      topics: ['Tables and keys', 'Constraints', 'Joins', 'Grouping', 'SQL injection', 'Transactions', 'Migrations', 'PostgreSQL'],
      terms: {
        'Primary key': 'The column whose value identifies each row.',
        'Foreign key': 'A column that points to a row in another table.',
        'Constraint': 'A rule that the database enforces, such as "unique" or "not empty".',
        'Join': 'A query that puts matching rows of two tables side by side.',
        'Transaction': 'A group of changes that happen all together or not at all.',
        'Migration': 'A numbered script that changes the structure of a database.',
      },
      lesson: [
        ['From a file to tables', [
          'A JSON file works for one writer. With two at the same time, the second overwrites the first. A database handles many writers, answers questions quickly and refuses nonsense.',
          'Split the salon into things: customers and bookings. Every customer stands in one row and has a number, the primary key. A booking stores only this number. If Ayesha changes her phone, you correct one place. The query joins both tables where the numbers match, and the result reads like a list for the reception.',
        ], { lang: 'sql', code: `
CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT);
CREATE TABLE booking (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer(id),
  day TEXT NOT NULL, time TEXT NOT NULL, price INTEGER NOT NULL
);
INSERT INTO customer VALUES (1, 'Ayesha', '111'), (2, 'Bilal', '222');
INSERT INTO booking VALUES
  (1, 1, '2026-11-06', '10:00', 900), (2, 2, '2026-11-06', '10:30', 1500),
  (3, 1, '2026-11-20', '10:00', 1200);
SELECT b.day, b.time, c.name FROM booking b
JOIN customer c ON c.id = b.customer_id ORDER BY b.day, b.time;
` }],
        ['Let the database guard the slot', [
          'Your program could first ask "is 10:00 free?" and then insert. Between the two steps, somebody else can book. The safe way is a rule inside the database: the pair of day and time must be unique. Now simply insert, and catch the error.',
          'The program uses the small SQLite module of Node, so that you can try it without a server. The second booking fails, and your page says "This time was taken a moment ago". For lengths that overlap, such as 10:00 to 11:00 and 10:30 to 11:30, a unique pair is not enough. PostgreSQL has exclusion constraints for that.',
        ], { lang: 'javascript', code: `
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE booking (day TEXT, time TEXT, name TEXT, UNIQUE (day, time))');
const add = db.prepare('INSERT INTO booking VALUES (?, ?, ?)');
for (const name of ['Ayesha', 'Bilal']) {
  try {
    add.run('2026-11-06', '10:00', name);
    console.log(name, 'has the slot');
  } catch (error) {
    console.log(name, 'too late:', error.message);
  }
}
` }],
        ['Never glue text into a query', [
          'If you build a query by joining strings, a visitor can write part of it. The input below closes the quotation mark and adds a condition that is always true. The first query then finds all three customers instead of none. This is SQL injection. In a login or a search it opens the whole table.',
          'With a placeholder, the value travels separately from the command. It is only compared and never executed. Use placeholders without exception, also for values from your own pages.',
        ], { lang: 'javascript', code: `
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE customer (name TEXT); " +
  "INSERT INTO customer VALUES ('Ayesha'), ('Bilal'), ('Chitra')");
const typed = "x' OR '1'='1";
const glued = \`SELECT count(*) AS n FROM customer WHERE name = '\${typed}'\`;
console.log('glued:', db.prepare(glued).get().n);
const safe = 'SELECT count(*) AS n FROM customer WHERE name = ?';
console.log('placeholder:', db.prepare(safe).get(typed).n);
` }],
        ['Ask for sums', [
          'The owner wants to know who brought how much this month. GROUP BY makes one row per customer. LEFT JOIN keeps customers without a booking, and COALESCE turns their missing sum into 0. With a normal JOIN, Chitra would vanish from the list, and nobody would invite her back.',
          'Store money as whole numbers in the smallest unit you need, and times with their zone. In PostgreSQL the type for this is timestamptz.',
        ], { lang: 'sql', code: `
CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE booking (customer_id INTEGER, price INTEGER);
INSERT INTO customer VALUES (1, 'Ayesha'), (2, 'Bilal'), (3, 'Chitra');
INSERT INTO booking VALUES (1, 900), (2, 1500), (1, 1200);
SELECT c.name, COUNT(b.price), COALESCE(SUM(b.price), 0)
FROM customer c LEFT JOIN booking b ON b.customer_id = c.id
GROUP BY c.id, c.name ORDER BY 3 DESC;
` }],
        ['PostgreSQL on the real server', [
          'For client sites, PostgreSQL is a solid choice. The package pg uses $1 and $2 as placeholders. A new customer and the first booking belong together, so they stand in a transaction. If the second step fails, ROLLBACK removes the first one too. This code needs a running server and is only shown.',
          'Change the structure only through migrations, numbered files in the repository. Then every copy of the database can be brought to the same state. And make a backup before each migration.',
        ], { lang: 'javascript', run: false, code: `
const client = await pool.connect();
try {
  await client.query('BEGIN');
  const { rows } = await client.query(
    'INSERT INTO customer (name, phone) VALUES ($1, $2) RETURNING id', [name, phone]);
  await client.query(
    'INSERT INTO booking (customer_id, starts_at) VALUES ($1, $2)', [rows[0].id, start]);
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
` }],
      ],
      example: 'A dentist had two patients in the chair time of 16:00 about once a month. One unique constraint ended it, and the page now offers the next free time instead of an apology on the phone.',
      resources: {
        'postgres-tutorial': 'Work through the parts on creating tables, querying and joins, and then the one on transactions.',
        'owasp-cheatsheets': 'Read the sheet on preventing SQL injection.',
        'fullstackopen': 'Look for the part on relational databases.',
      },
      exercises: [
        ['Design tables for a tuition centre with pupils, courses, enrolments and payments. Mark keys and rules.', 'A pupil can take three courses, no pupil can be enrolled twice in the same course, and a payment without a pupil is impossible.'],
        ['Write five questions that the owner would ask, and answer them with SQL on 20 invented rows.', 'You counted the answers by hand first, and the queries agree. At least one needs LEFT JOIN.'],
        ['Search all your code for queries that are built with + or with ${ }, and replace the values by placeholders.', 'The input x\' OR \'1\'=\'1 gives an empty result and no error.'],
        ['Install PostgreSQL, or start it with Docker, and move the salon into it with two migration files.', 'An empty database reaches the same structure when both files run in order.', 'DBeaver shows you the tables, their columns and their keys.'],
      ],
      tools: ['postgresql', 'dbeaver', 'nodejs', 'docker-desktop'],
      skills: ['SQL', 'Database design', 'Preventing SQL injection'],
      quiz: [
        { q: 'Two visitors book the last free slot in the same second. What prevents a double booking reliably?', a: ['A unique constraint in the database', 'A query that asks whether the slot is free just before the insert', 'A button that is disabled after the first click on the page'], why: 'Between asking and inserting, the other visitor can be faster. The button protects only against one impatient person. The database sees both inserts and refuses the second.' },
        { q: 'A report of sales per customer lacks everybody without a purchase. Which change helps?', a: ['LEFT JOIN from customer to sale', 'JOIN from sale to customer', 'GROUP BY on the name of the customer'], why: 'A left join keeps all rows of the first table, also those without a partner. The normal join keeps only pairs.' },
        { q: 'Why do placeholders stop SQL injection?', a: ['The value is sent as data and never becomes part of the command', 'They remove all quotation marks from the text', 'They encrypt the value on its way to the database'], why: 'The database already knows the command before the value arrives. A name such as O\'Neill can still be stored with its quotation mark.' },
        { q: 'The table has bookings of 900, 1,500 and 1,200 rupees. Ayesha has the first and the last. What does SUM(price) give in her group?', n: 2100, tol: 0, unit: 'Rs', calc: '900 + 1200', why: 'The group contains her two rows: 900 + 1,200 = 2,100. The 1,500 belongs to another group.' },
        { q: 'You move 500 rupees of credit from one customer to another. The program stops after the first UPDATE. What keeps the data right?', a: ['A transaction around both updates', 'An index on the column with the credit', 'A log entry before and after each update'], why: 'Without COMMIT, the first change is undone. A log could help you to repair it by hand, but the wrong state would exist until then.' },
      ],
      projects: ['enquiry-inbox'],
      completion: ['No query in your code is built from joined text', 'Two bookings for one slot are impossible, and you have tested it', 'You scored at least 70% in the assessment'],
      bridge: 'You can now build an editor for everything, yet for news, pages and photos good ones have existed for a long time.',
      replaces: ['web-m4'],
    },
    {
      key: 'cms',
      title: 'Give the client an editor with a CMS',
      why: 'A client who has to call you for every new opening hour will be unhappy, and you will spend your days on copying text.',
      hours: 9,
      after: ['database'],
      objectives: ['Choose between static files, a hosted builder, WordPress and a headless CMS', 'Turn content into fields instead of one large text box', 'Set up WordPress in a local lab with sensible roles', 'Create titles, descriptions and structured data from the fields'],
      topics: ['Who edits what', 'Content models', 'WordPress', 'Themes and plugins', 'Roles', 'Slugs', 'Structured data'],
      terms: {
        'CMS': 'A content management system: software in which people edit a site without code.',
        'Headless CMS': 'A CMS that only stores content and hands it out through an API.',
        'Theme': 'The part of a CMS site that decides how the content looks.',
        'Plugin': 'An extension that adds a function to a CMS.',
        'Slug': 'The readable last part of an address, such as science-fair-2026.',
        'Structured data': 'A machine-readable description of the content, for example of an event with date and place.',
      },
      lesson: [
        ['Who will change what, and how often?', [
          'Ask this before you name any product. A lawyer changes two sentences per year: static pages and a call to you are enough. A school publishes news every week, written by the secretary: a CMS such as WordPress fits. A company feeds a website, an app and screens in shops: a headless CMS can serve all three. An owner who wants to do everything alone, with a small budget, may be happier with a hosted builder.',
          'Compare the cost over three years and not on the first day. A CMS with a database needs updates every month. A builder needs none from you, but it charges a monthly fee and is hard to leave.',
        ]],
        ['Fields instead of one big box', [
          'If the secretary types an event into a single text box, the date is somewhere in the text. The site cannot sort by it or hide past events. So give an event its own fields. Editors fill in facts, and the theme decides how they look. After a new design, all old events look right without any work.',
          'Mark what is required, limit lengths, and write a hint for each field in the language of the editor. The example shows one event as such a set of fields.',
        ], { lang: 'json', code: `
{
  "type": "event",
  "title": "Science fair 2026",
  "slug": "science-fair-2026",
  "start": "2026-11-14T09:00:00+05:00",
  "place": "School hall, Multan",
  "summary": "Pupils of grades 6 to 10 show 40 experiments. Visitors are welcome.",
  "photo": { "file": "fair.jpg", "alt": "Two girls test a model bridge" }
}
` }],
        ['A lab for WordPress', [
          'Never learn on the live site. With Docker you get a private copy in a few minutes. Save the file as compose.yaml, run "docker compose up" and open localhost:8080. The volumes keep your data when the containers are replaced. The passwords here are for the lab only.',
          'WordPress separates core, themes and plugins. Never edit the core or a theme by another author, because the next update overwrites your work. Put your changes into a child theme or a small plugin of your own, and keep both in Git.',
        ], { lang: 'yaml', code: `
services:
  db:
    image: mariadb:11
    environment:
      MARIADB_DATABASE: school
      MARIADB_USER: school
      MARIADB_PASSWORD: lab-only
      MARIADB_RANDOM_ROOT_PASSWORD: "yes"
    volumes: ["db:/var/lib/mysql"]
  site:
    image: wordpress:6
    ports: ["127.0.0.1:8080:80"]
    environment:
      WORDPRESS_DB_HOST: db
      WORDPRESS_DB_NAME: school
      WORDPRESS_DB_USER: school
      WORDPRESS_DB_PASSWORD: lab-only
    volumes: ["site:/var/www/html"]
volumes: { db: {}, site: {} }
` }],
        ['Few plugins, small rights', [
          'Every plugin is foreign code with access to the whole site. Before you install one, check when it was last updated, how many sites use it and whether you could write the ten lines yourself. Remove what is switched off, because its files can still be attacked.',
          'Give each person an own account with the smallest role that works. In WordPress, an Editor can publish and change all posts, an Author only the own ones, and a Contributor writes drafts. The secretary needs no Administrator role. Fewer rights also mean fewer accidents.',
        ]],
        ['Fields feed the search engines', [
          'The same fields fill the parts that search engines read. The title goes into the title element, the summary into the description. An event can be described in the JSON-LD format with words from schema.org, and search engines may then show date and place. "May" is the right word, since nobody can promise it.',
          'The program builds these parts from one entry. The slug drops accents and signs. Fix it when the page is published. If it follows every later change of the title, all old links break.',
        ], { lang: 'javascript', code: `
const event = { title: "Science Fair 2026: Déjà Vu!",
  start: '2026-11-14T09:00:00+05:00', place: 'School hall, Multan' };
const slug = event.title.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
console.log(slug);
const data = {
  '@context': 'https://schema.org', '@type': 'Event', name: event.title,
  startDate: event.start, location: { '@type': 'Place', name: event.place },
};
console.log(JSON.stringify(data, null, 1));
` }],
      ],
      example: 'A museum had 300 exhibitions as free text. After the move to fields for start, end and room, the page "now on show" builds itself, and nobody forgets to remove an old poster.',
      resources: {
        'mdn-reference': 'Look up the title element, the description and the script type for data blocks.',
        'webdev': 'Look for the advice on images, because editors will upload photos straight from their phones.',
        'django-docs': 'Read about the admin site, an editor that is created from your own data models.',
      },
      exercises: [
        ['Interview somebody who maintains a site. List every kind of content, who changes it and how often, and recommend one of the four solutions.', 'Your recommendation names the cost over three years and one disadvantage.'],
        ['Design fields for a restaurant menu with prices, allergens, two languages and seasonal dishes.', 'You can answer "all dishes without nuts below 500" from the fields alone, without reading any text.'],
        ['Start the WordPress lab, create an account with the role Editor and publish three posts with it.', 'You have a list of three things that the Editor cannot do, and the site survives "docker compose down" and "up".', 'Without the option -v, the volumes with your data stay.'],
      ],
      tools: ['docker-desktop', 'vscode', 'git', 'nodejs'],
      otherTools: ['WordPress'],
      skills: ['Content modelling', 'WordPress administration', 'Advising clients'],
      quiz: [
        { q: 'A plumber changes his site about once a year. What do you recommend?', a: ['Static pages, with the yearly change done by you', 'WordPress with a page builder and a security plugin', 'A headless CMS, so that an app can be added at some time'], why: 'A CMS would need updates every month for one change per year. An app that nobody has asked for is no reason.' },
        { q: 'Why should the date of an event be a field of its own?', a: ['The site can then sort, filter and hide events by date', 'The database cannot store a date inside a text', 'Editors type a date faster than a sentence'], why: 'A date in the text is only readable for people. As a field it can be compared, formatted for each language and used in structured data.' },
        { q: 'You need a small change in a theme that you bought. Where do you make it?', a: ['In a child theme, because updates replace the files of the original', 'Directly in the theme, and you write down the line for the next update', 'In the core of WordPress, because it is loaded before every theme'], why: 'The next update overwrites the original files, and notes are forgotten. The child theme survives. Changes in the core are lost in the same way.' },
        { q: 'A student assistant should write articles that a teacher releases. Which role fits?', a: ['Contributor', 'Editor', 'Administrator'], why: 'A Contributor writes drafts and cannot publish. An Editor could publish and change the work of all others.' },
        { q: 'A builder costs 2,000 rupees per month. A self-hosted CMS costs 9,000 per year for hosting and 1,500 per month for care. What is the difference over three years?', n: 9000, tol: 0, unit: 'Rs', calc: '(9000 * 3 + 1500 * 36) - 2000 * 36', why: 'Self-hosted: 27,000 + 54,000 = 81,000. Builder: 72,000. The self-hosted way costs 9,000 more, but the content can be moved to another host.' },
      ],
      projects: ['school-news'],
      completion: ['You can recommend a solution to three different clients and give reasons', 'Your lab runs with an Editor account that you use for writing', 'You scored at least 70% in the assessment'],
      bridge: 'An editor needs a login, and a login is the first door that attackers try.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'salon-appointments',
      title: 'An appointment picker for a hair salon',
      hours: 20,
      problem: 'A salon with three hairdressers offers eight services of different length. Customers should choose service, person and time on one page and see only what is really possible.',
      useCase: 'Salons, clinics, driving schools and repair shops spend hours on the phone because their calendars are not visible to customers.',
      skills: ['React components', 'TypeScript', 'State design', 'Accessibility testing'],
      tools: ['nodejs', 'vscode', 'git', 'figma'],
      otherTools: ['Vite', 'React', 'React Developer Tools'],
      materials: 'Invented data as JSON: 3 persons with working hours, 8 services from 15 to 120 minutes, and 40 existing bookings over two weeks. No server yet: a file and an artificial delay play its part.',
      requires: ['typescript', 'react', 'accessibility'],
      steps: [
        ['Describe the rules', 'Write down with examples: opening hours, breaks, length of services, 10 minutes for cleaning, and no booking less than two hours ahead.'],
        ['Model the data', 'Create types for person, service, booking and free slot. Store times as minutes since midnight within a day, to keep the calculation simple.'],
        ['Write the slot finder', 'A pure function takes a day, a service, a person and the bookings, and returns possible start times in steps of 15 minutes. Write at least 15 tests before you build any page.'],
        ['Sketch the components', 'Draw the tree of components. Mark the one place that owns each value. Service, person, day and time are enough as state.'],
        ['Build the choice', 'Build the picker with native radio buttons, select fields and buttons. When a change makes the chosen time impossible, remove it and say so.'],
        ['Load with delay and errors', 'Load bookings through a function that waits 0.2 to 2 seconds and fails now and then. Show all four states and cancel old requests.'],
        ['Confirm', 'Show a summary with price, duration and end. Ask for name and phone with the check from your order form.'],
        ['Test and measure', 'Do a booking with keyboard and screen reader. Build the project and note the size of the JavaScript that visitors download.'],
      ],
      deliverables: ['The public page with invented data', 'The slot finder with at least 15 tests', 'The component sketch with the owner of each state', 'A note on the size of the download and on whether React was worth it'],
      expected: 'For every service, the page offers exactly the times that fit into the gaps, including the ones that end just at closing time. A change of the person never leaves an impossible time selected.',
      rubric: [
        ['Correct slots', 30, 'All 15 tests pass, among them gaps that fit exactly, breaks and closing time'],
        ['State', 20, 'No value is stored that can be calculated, and each has one owner'],
        ['Types', 15, 'Strict mode without any, and loaded data is checked'],
        ['Accessibility', 20, 'A complete booking with keyboard and with screen reader'],
        ['Loading and errors', 15, 'Four states, and no old answer after quick changes'],
      ],
      mistakes: ['A service of 45 minutes is offered in a gap of 30. Test gaps that are one minute too short.', 'Free slots are stored as state and are old after a change. Calculate them while rendering.', 'The calendar is built from div elements. Try to pick a day with the arrow or Tab keys.'],
      extensions: ['Add the choice "any person", which takes the first free one', 'Add a second language with right-to-left layout'],
      documentation: 'A README with the rules of the salon as examples, the component tree and the commands to start, test and build.',
      portfolio: 'Show a short recording of a booking on a phone, and next to it the list of test cases for the slot finder.',
      interview: 'Explain how the slot finder treats a gap that fits exactly, and why it knows nothing about React.',
    },
    {
      key: 'enquiry-inbox',
      title: 'An enquiry inbox with server and PostgreSQL',
      hours: 24,
      problem: 'The enquiries of a travel agency arrive by mail in three private accounts, and nobody knows which ones have been answered. Build a form, a server and an inbox where the staff sees, assigns and closes enquiries.',
      useCase: 'Nearly every service business loses customers between the first question and the answer.',
      skills: ['Server programming', 'SQL', 'HTTP design', 'Form design'],
      tools: ['nodejs', 'postgresql', 'dbeaver', 'docker-desktop', 'postman', 'git'],
      otherTools: ['Express', 'A local mail catcher for tests'],
      materials: 'A script that creates 300 invented enquiries from 120 people over 60 days. PostgreSQL on your computer or in Docker. Keep the inbox on your own computer until it has a login, which you add at the next level.',
      requires: ['server', 'database', 'forms'],
      steps: [
        ['Follow one enquiry', 'Draw the way of an enquiry from the form to the last answer. Name its states, for example new, assigned, answered and closed, and who may change them.'],
        ['Design the tables', 'Create tables for person, enquiry, staff and note. Set keys and rules, among them a list of allowed states. Write everything as migration files.'],
        ['Build the form route', 'POST /enquiries checks the input, stores it in a transaction and redirects with 303. A person who writes twice must not appear twice.'],
        ['Send the notice', 'Send a mail to the office after storing. Mark success, and repeat failures up to five times with growing pauses.'],
        ['Build the inbox', 'Show 25 enquiries per page, newest first, with a filter by state and a search by name. Use placeholders in every query.'],
        ['Allow the work', 'Staff can assign, add notes and close. Two people who change the same enquiry must notice it. A version number in the row solves this.'],
        ['Answer the owner', 'Write queries for the number per week, the median time to the first answer and the share without an answer after 48 hours.'],
        ['Attack it yourself', 'Send empty, huge, repeated and malicious input with Postman. Stop the database and look at what the visitor sees.'],
      ],
      deliverables: ['The repository with migrations, invented data and .env.example', 'A collection of at least 20 Postman requests with the expected codes', 'The three queries with their results', 'A diagram of the states and the tables'],
      expected: 'A new enquiry appears in the inbox within a second and can be followed to its end. With the mail service switched off, nothing is lost, and all mails leave after it returns.',
      rubric: [
        ['Data model', 25, 'Rules in the database refuse wrong states, double persons and orphaned notes'],
        ['Reliability', 25, 'No loss with a failed mail service, and a clear page with a failed database'],
        ['Safe input', 20, 'Placeholders everywhere, limits for size and number, correct status codes'],
        ['Use', 15, 'Filter, search and pages are quick to operate, and simultaneous changes are noticed'],
        ['Reproducible', 15, 'A stranger starts everything in 15 minutes with the README'],
      ],
      mistakes: ['The state is free text, and soon there are "closed", "Closed" and "done". Add a rule in the table.', 'The mail is sent inside the request, and visitors wait 20 seconds when the service is slow. Measure the answer time.', 'Search and filter are combined with joined strings. Look for + in every file with SQL.'],
      extensions: ['Export the enquiries of a month as a CSV file with correct Urdu letters', 'Add a daily summary by mail with enquiries that have waited too long'],
      documentation: 'A README with setup, tables, states, routes and a page on what to do when no mails arrive.',
      portfolio: 'Show the inbox with invented data and the chart of the median time to answer.',
      interview: 'Tell what happens step by step when the mail service fails while a visitor presses Send.',
      safety: 'Use invented people only. Do not put the inbox online before it has a login and encrypted connections.',
    },
    {
      key: 'school-news',
      title: 'A school site that the secretary can edit',
      hours: 20,
      problem: 'A school publishes news, events and documents, and the secretary has no knowledge of HTML. Build the site with a CMS, with fields that prevent mistakes, and train a person who has never seen it.',
      useCase: 'Schools, clubs and small public offices need sites that stay correct when the developer is gone.',
      skills: ['Content modelling', 'WordPress administration', 'Training users', 'Responsive layout'],
      tools: ['docker-desktop', 'git', 'vscode'],
      otherTools: ['WordPress or another CMS of your choice', 'An automatic checker such as axe or Lighthouse'],
      materials: 'A local CMS in Docker. Invented content: 20 news articles, 12 events, 8 documents and 30 photos that you may use. One test person who knows no code.',
      requires: ['cms', 'css-layout', 'accessibility'],
      steps: [
        ['List the content', 'Collect kinds of content, their fields, their editors and how often they change. Decide for each what happens when it is out of date.'],
        ['Choose and give reasons', 'Compare two systems on one page, with cost over three years, needed care and the way out. Then choose one.'],
        ['Set up the lab', 'Start the CMS with Docker, and put theme and configuration into Git. A second computer must reach the same state with your instructions.'],
        ['Build the fields', 'Create event, news and document with required fields, limits and hints. The alt text of a photo is a required field.'],
        ['Build the theme', 'Write or adapt a theme with your own layout. Load no scripts that the page does not use. Past events move to the archive by themselves.'],
        ['Set the roles', 'Create accounts for writer, editor and administrator. Test with each one what can be changed, and what cannot.'],
        ['Write a guide of two pages', 'Explain with screenshots how to publish an event, replace a photo and withdraw an article. Use the words that stand on the screen.'],
        ['Train and watch', 'Your test person publishes an event with only the guide. Note every pause of more than ten seconds, and improve fields or guide.'],
      ],
      deliverables: ['The site as a reproducible lab', 'The content model as a table', 'The guide of two pages', 'The notes of the training with improvements'],
      expected: 'The test person publishes an event with a photo in less than ten minutes. The site stays intact even with a very long title, a huge photo and an empty optional field.',
      rubric: [
        ['Content model', 25, 'Facts are fields, required fields and limits prevent the usual mistakes'],
        ['Editing', 25, 'The test person succeeds with the guide alone and without help'],
        ['Site', 25, 'Works from 320 to 1,600 pixels, passes the keyboard test, pages below one megabyte'],
        ['Roles and plugins', 10, 'Smallest rights, and every plugin has a written reason'],
        ['Reproducible', 15, 'The lab starts on another computer from the repository and the instructions'],
      ],
      mistakes: ['A page builder allows every colour and size, and after a month each page looks different. Offer few choices.', 'Photos of 8 megabytes from a phone are shown as they are. Upload one yourself and look at the Network panel.', 'The developer trains the person while sitting next to them. Leave the room, or stay silent.'],
      extensions: ['Offer events as a calendar file that parents can subscribe to', 'Add a second language, and define what appears when a translation is missing'],
      documentation: 'The comparison of the systems, the content model, the guide for editors and a page for the next developer.',
      portfolio: 'Show the form for an event beside the finished page, and the time that the test person needed.',
      interview: 'Explain a field that you added or removed after the training, and what the person had done.',
      safety: 'Use invented pupils. Real photos of children need the written consent of their parents.',
    },
  ],
};
