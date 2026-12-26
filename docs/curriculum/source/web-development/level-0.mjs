export default {
  goal: 'Explain what happens between typing an address and seeing a page, and publish a first page that anybody can open.',
  modules: [
    {
      key: 'how-web-works',
      title: 'What happens when you open a page',
      why: 'When a client calls and says "the site is down", you must know which of five or six parts can be broken.',
      hours: 4,
      after: [],
      objectives: ['Name the parts of a web address and say what each one does', 'Describe a request and its answer, including the status code', 'Use the Network panel of the browser to see every file that a page loads'],
      topics: ['Web addresses', 'DNS', 'Requests and responses', 'Status codes', 'HTML, CSS and JavaScript', 'Browser tools'],
      terms: {
        'URL': 'The full address of one thing on the web, such as a page or a picture.',
        'Server': 'A computer that waits for requests and sends back answers.',
        'Domain': 'The name of a site, such as example.com, which somebody rents by the year.',
        'DNS': 'The directory of the internet that turns a domain into the number of a server.',
        'HTTP': 'The set of rules for how a browser asks and how a server answers.',
        'Status code': 'A number with three digits in every answer that says how the request went.',
      },
      lesson: [
        ['An address has parts', [
          'You type an address, and one second later a bus timetable appears. In between, your browser reads the address piece by piece. Each piece answers a different question: how to talk, to whom, and about what.',
          'The program below takes an address apart. "https:" is the protocol, so the talk is encrypted. "bus.example.com" is the host, the computer that should answer. "/routes/lahore" is the path to the page. The part after the question mark carries extra wishes, here the day. You do not need to understand the code yet. Look at the four results.',
        ], { lang: 'javascript', code: `
const address = new URL('https://bus.example.com/routes/lahore?day=friday');
console.log(address.protocol);
console.log(address.host);
console.log(address.pathname);
console.log(address.searchParams.get('day'));
` }],
        ['From the name to the server', [
          'Computers on the internet find each other by numbers, not by names. So the browser first asks DNS: which number belongs to bus.example.com? The answer is kept for a while, because asking again for every picture would be slow.',
          'Now the browser opens a connection to that number and sends a request. It is plain text, and so is the start of the answer. Read the example from top to bottom. The browser asks with GET for one path. The server replies with 200, which means that all went well. It also says what kind of content follows, and then sends the page.',
        ], { lang: 'http', code: `
GET /routes/lahore HTTP/1.1
Host: bus.example.com

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<h1>Buses to Lahore</h1>
` }],
        ['Three languages share the work', [
          'The answer usually contains HTML. It describes what the content is: a heading, a paragraph, a button. While reading it, the browser finds references to more files and requests them too. CSS files describe how things look. JavaScript files contain instructions that run in the browser, for example to filter the timetable while you type.',
          'In the example, line 1 loads the style, line 2 is content and line 3 loads the behaviour. If the CSS file is missing, the page looks plain but can still be read. If the HTML is missing, there is nothing to show. That is why professionals start with HTML.',
        ], { lang: 'html', code: `
<link rel="stylesheet" href="style.css">
<h1>Buses to Lahore</h1>
<script src="filter.js" defer></script>
` }],
        ['Watch it happen', [
          'Every desktop browser has tools for developers. Press F12, choose the Network panel and reload the page. Each line is one request, with its status code, its size and the time it took. A large news site can easily show more than a hundred lines.',
          'The first digit of the code tells you who has to act. Codes from 200 mean success. Codes from 300 send the browser to another address. With codes from 400, the request was wrong, such as 404 for a path that does not exist. Codes from 500 mean that the server itself failed. A client who reports "an error" helps you little. A client who reports "a 500 after I press Send" has already told you where to look.',
        ]],
        ['Size becomes waiting time', [
          'Connections are measured in bits, files in bytes, and one byte has eight bits. Suppose the timetable page contains a photo of 1.8 megabytes, and a phone receives 4 megabits per second. The photo needs 1.8 x 8 / 4 = 3.6 seconds. The text of the page, about 10 kilobytes, arrives in a small part of a second.',
          'You will meet this calculation again and again. Many of your visitors use old phones and pay for every megabyte, so a page that is light is also a page that is fair.',
        ]],
      ],
      example: 'A dentist says that her website has disappeared. The developer opens the Network panel, sees no answer from DNS at all, and finds out that nobody had paid the yearly fee for the domain.',
      resources: {
        'mdn-learn': 'Look for the part on how the web works, and read it once now and once more after this level.',
        'ms-web': 'Do the introduction to the tools of the trade, and compare its list with what is installed on your computer.',
      },
      exercises: [
        ['Open a news site and the site of a small shop with the Network panel visible. Note for both the number of requests, the total size and the slowest file.', 'You have six numbers, and you can say which type of file makes up most of the weight.', 'The total stands at the lower edge of the panel. Tick "Disable cache" before you reload.'],
        ['Take three long addresses from your browser history and split each into protocol, host, path and extra wishes.', 'Put the parts together again. The result must be the same address, character for character.'],
        ['Provoke a 404 on a site of your choice by adding nonsense to the path. Judge the page that appears: does it help a lost visitor?', 'The Network panel shows 404 for the first line, and you have written down two things that the page does well or badly.'],
      ],
      tools: ['vscode'],
      otherTools: ['Firefox or Chrome with developer tools'],
      skills: ['HTTP basics', 'Browser developer tools', 'Finding the broken part'],
      quiz: [
        { q: 'A visitor sees the text of a page, but no colours and no layout. What is the most likely cause?', a: ['The CSS file did not load', 'The domain has expired and nobody paid for it', 'The HTML file is missing on the server'], why: 'The text comes from the HTML, so the server and the domain work. Only the file for the looks is missing. The Network panel would show it in red.' },
        { q: 'A form answers with status 500. Where do you search first?', a: ['In the program on the server', 'In the address that the visitor typed', 'In the internet connection of the visitor'], why: 'Codes from 500 say that the server received the request but failed while working on it. A wrong address would give a code from 400.' },
        { q: 'What does DNS do when you open bus.example.com?', a: ['It looks up the number of the server that belongs to this name', 'It sends the page to your browser in small packets', 'It checks that the website contains no dangerous files'], why: 'DNS is only the directory. The page itself comes from the server whose number DNS has returned.' },
        { q: 'A video preview has 3 megabytes. How many seconds does it need on a connection with 6 megabits per second?', n: 4, tol: 0.05, unit: 's', calc: '3 * 8 / 6', why: 'One byte has 8 bits: 3 x 8 = 24 megabits, and 24 / 6 = 4 seconds. Whoever forgets the 8 gets half a second and wonders why the page is slow.' },
        { q: 'What does this program print?', lang: 'javascript', code: `console.log(new URL('https://shop.example.com/shoes?size=42').pathname);`, prints: true, a: ['/shoes', '/shoes?size=42', 'shop.example.com/shoes'], why: 'The path ends before the question mark and starts after the host. The size belongs to the extra wishes, which are called the query.' },
      ],
      projects: [],
      completion: ['You can draw the way from the address to the finished page with at least five stations, without looking', 'You scored at least 70% in the assessment'],
      bridge: 'You can now watch other people\'s pages arrive, but you have not yet made one that others can open.',
      replaces: [],
    },
    {
      key: 'first-page-online',
      title: 'Put your first page online',
      why: 'A page on your own computer helps nobody, and publishing early removes the fear of the last step.',
      hours: 5,
      after: ['how-web-works'],
      objectives: ['Set up a tidy project folder and an editor', 'Write a complete, valid HTML page of about 20 lines', 'Publish the page at a public address and check it from another device'],
      topics: ['The job of a web developer', 'Folders and file names', 'Relative paths', 'The skeleton of a page', 'Static hosting'],
      terms: {
        'Hosting': 'Renting or borrowing a server that keeps your files and sends them to visitors.',
        'Static site': 'A site whose files are sent exactly as they lie on the server.',
        'Element': 'A piece of a page, written between an opening tag and a closing tag.',
        'Attribute': 'Extra information inside an opening tag, such as the address of a link.',
        'Relative path': 'A way to a file that starts from the current file and not from the full web address.',
      },
      lesson: [
        ['What people will ask you for', [
          'A web developer who works for small clients is a generalist. On Monday a school wants a page for its sports day. On Tuesday the form of a clinic no longer sends mail. On Wednesday a shop asks why nobody finds it in search results. You will plan pages, write them, connect them to data, put them online and keep them running.',
          'So this path teaches complete sites. Other disciplines go deeper into single parts, such as large interfaces or large server systems. Here you learn enough of every part to be responsible for the whole.',
        ]],
        ['One folder, clean names', [
          'Make one folder per site and open the folder, not a single file, in your editor. Call the first page index.html, because servers send this file when somebody asks for a folder. Put pictures into a folder named images.',
          'Now a trap that catches almost every beginner. Windows treats Photo.JPG and photo.jpg as the same file, but most servers run Linux and do not. The picture shows on your computer and is missing online. Use only small letters, digits and hyphens in names, and never spaces.',
        ], { lang: 'text', code: `
sports-day/
  index.html
  style.css
  images/
    track-map.png
` }],
        ['The skeleton of every page', [
          'Type this page yourself instead of copying it. The first line tells the browser to follow the modern rules. The attribute lang names the language, so that a screen reader chooses the right voice. The head holds information about the page. The body holds what people see.',
          'Two lines in the head are often forgotten. Without charset, Urdu or Hindi letters may turn into strange signs. Without the viewport line, a phone shrinks the page as if it were a desktop screen, and the text becomes tiny. The picture has a relative path: starting from index.html, go into images and take track-map.png. The alt text replaces the picture for people who cannot see it.',
        ], { lang: 'html', code: `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sports day 2026, Green Valley School</title>
</head>
<body>
  <h1>Sports day at Green Valley School</h1>
  <p>Friday, 6 November, 8:30 to 13:00, main ground.</p>
  <img src="images/track-map.png" width="600" height="400"
       alt="Map: enter by Gate 2, parking is behind the library">
  <p><a href="tel:+920000000000">Call the school office</a></p>
</body>
</html>
` }],
        ['Give the files to a server', [
          'Your page is static: the server only has to send the files. Several companies host such sites at no cost. One of them is GitHub, with a service called GitHub Pages. Create an account, make a public repository, and upload the files on the website. Then open the settings of the repository, find Pages, and choose the branch that should be published.',
          'After a minute or two, the page answers at an address that contains your user name. A public repository can be read by everybody. So never upload lists of pupils, private phone numbers or passwords, not even for a moment.',
        ]],
        ['Check it like a stranger', [
          'It works on your screen, but you are the person who knows what it should look like. Open the public address on a phone with mobile data instead of your own network. Tap the phone link. Turn the phone sideways. Then ask one person to tell you when the event starts, and count the seconds.',
          'Look at the Network panel as well. A red 404 almost always means a wrong path or a capital letter in a file name. Repair the file, upload it again and reload. Browsers keep old copies, so use Ctrl + F5 if nothing seems to change.',
        ]],
      ],
      example: 'A school sends its sports day plan as a photo in a chat group every year, and parents call the office to ask about the time. A page with one address can be corrected at seven in the morning, and everybody sees the new version.',
      resources: {
        'github-docs': 'Search for the quickstart of GitHub Pages, and follow it with your own folder.',
        'mdn-learn': 'Look for the part on installing basic software and on dealing with files.',
        'odin': 'Read the introduction to web development for a second view of the job.',
      },
      exercises: [
        ['Write a page of 15 to 25 lines about a real place that you know well, with a heading, two paragraphs, one picture and one link.', 'The page opens by a double click, and the picture appears. Rename the picture for a test: the alt text must appear in its place.'],
        ['Publish the page. Then change one sentence and publish it again.', 'A friend in another house opens the address and reads the new sentence to you.', 'If the old text stays, wait two minutes and reload with Ctrl + F5.'],
        ['Break your page on purpose in three ways: remove the viewport line, write one path with a capital letter, and delete a closing tag. Look at each result on the public address.', 'You have a list with three lines: what you broke, what a visitor sees, and how you would notice it.'],
        ['Look for the smallest business near you with a poor website or none. Write down the five questions that its customers ask most.', 'Every question can be answered in one sentence, and none of them starts with "Welcome to".'],
      ],
      tools: ['vscode', 'git'],
      otherTools: ['A free GitHub account', 'A phone for testing'],
      skills: ['Project setup', 'Basic HTML', 'Static hosting'],
      quiz: [
        { q: 'A picture shows on your Windows computer but gives 404 on the server. The page asks for images/Menu.jpg. What do you check first?', a: ['Whether the file is called menu.jpg', 'Whether the picture is too large for the server', 'Whether the visitor has an old browser version'], why: 'Most servers distinguish capital and small letters, and Windows does not. A picture that is too large would load slowly, but it would not be "not found".' },
        { q: 'On a phone, the whole page appears tiny, as if seen from far away. Which line is missing?', a: ['The meta line with the viewport', 'The meta line with the charset', 'The title element inside the head'], why: 'Without the viewport line, the phone pretends to have a wide screen and shrinks everything. The charset has to do with letters, not with size.' },
        { q: 'Why is the first page called index.html?', a: ['Servers send it when a visitor asks only for the folder', 'Browsers refuse to open pages with other names', 'Search engines read only files that have this name'], why: 'It is a convention of servers. Other pages can have any name, but then the name must stand in the address.' },
        { q: 'Which file must not go into a public repository?', a: ['A list with the names and phone numbers of the players', 'The logo of the school in three different sizes', 'The CSS file with the colours of the school'], why: 'Everybody can read a public repository, and old versions stay visible after you delete a file. Personal data does not belong there. A logo and a style file are visible to visitors anyway.' },
        { q: 'You are in contact/index.html and want to show the picture images/map.png, which lies in the main folder of the site. Which path is right?', a: ['../images/map.png', 'images/map.png', 'contact/images/map.png'], why: 'Two dots go one folder up, from contact to the main folder. From there the path leads into images. Without the dots, the browser looks for contact/images.' },
      ],
      projects: ['notice-page'],
      completion: ['Your page opens on a phone that is not in your network', 'You can explain every line of the skeleton to somebody else', 'You scored at least 70% in the assessment'],
      bridge: 'One short page needs little order, but a real site has menus, lists, tables and pictures, and these need a clear structure.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'notice-page',
      title: 'One page that replaces a forwarded poster',
      hours: 5,
      problem: 'An event near you is announced with a photo of a poster that people forward in chat groups. The photo cannot be corrected, searched or read aloud. Make one page that answers every question a visitor of the event has.',
      useCase: 'Schools, sports clubs, mosques, temples, churches and neighbourhood groups announce events every week and change the details at the last minute.',
      skills: ['Basic HTML', 'Writing for visitors', 'Static hosting', 'Testing on a phone'],
      tools: ['vscode', 'git'],
      otherTools: ['A free GitHub account', 'A phone with mobile data'],
      materials: 'A real or invented event with date, place, program and contact. One map or photo that you made yourself, at most 200 kilobytes. An editor and a browser. Everything is free.',
      requires: ['how-web-works', 'first-page-online'],
      steps: [
        ['Collect the questions', 'Ask three people what they would want to know about this event. Write down 6 to 10 questions, and sort them by how often they came up.'],
        ['Write the answers first', 'Answer each question in one or two sentences in a plain text file. Date, time and place belong into the first three lines. Leave out greetings.'],
        ['Build the page', 'Create index.html with the skeleton from the lesson. Use one h1, an h2 for each group of answers, and paragraphs. Do not add any CSS yet, apart from a maximum width for the text if you like.'],
        ['Add one picture and two links', 'Add your map with a useful alt text and with width and height. Add a link that starts a phone call and a link that opens the place in a map service.'],
        ['Publish', 'Put the folder online with GitHub Pages or a similar static host. Write the address on paper and type it into a phone, to see whether it is short enough.'],
        ['Test with two people', 'Give the address to two people and ask each for the start time, the entrance and the contact. Measure the time until the third answer, and note where they hesitate.'],
        ['Change it under pressure', 'Pretend that the event moves by one hour. Correct the page, publish it and check it on the phone. Write down how many minutes this took.'],
      ],
      deliverables: ['The public address of the page', 'The folder with index.html and the picture', 'A note of half a page with the questions, the results of the two tests and the time for the change'],
      expected: 'A plain but complete page that loads in about one second on mobile data. Both test persons find the start time within ten seconds, and the changed time appears for everybody within a few minutes.',
      rubric: [
        ['Content', 35, 'All collected questions are answered, and the three most frequent answers are visible on a phone without scrolling'],
        ['Correct HTML', 25, 'Doctype, language, charset, viewport and title are there, exactly one h1, and no 404 in the Network panel'],
        ['Accessibility', 15, 'The alt text contains the information of the picture, and the links say where they lead'],
        ['Publishing', 15, 'The page opens at a public address on a foreign device, and the whole page weighs less than 300 kilobytes'],
        ['Test report', 10, 'Two tests with times and at least one improvement that came from them'],
      ],
      mistakes: ['The page shows the poster as one large picture. Notice it by selecting the text with the mouse: if you cannot, it is a picture.', 'The most important facts stand below a long welcome text. Cover everything except the top of the screen and ask what is known.', 'Private phone numbers are published without asking. Use the number of the office, or ask for permission.'],
      extensions: ['Add a second page with the results after the event, and link both pages', 'Print a small QR code with the address and test it from two metres away'],
      documentation: 'A short README with the purpose, the address, the date of the last change and the name of the person who may change the content.',
      portfolio: 'Show the photo of the old poster next to the page on a phone, and give the times from your two tests.',
      interview: 'Tell how you decided what comes first on the page, and what a test person did that surprised you.',
    },
  ],
};
