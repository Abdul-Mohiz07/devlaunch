export default {
  goal: 'Build a small site by hand that reads well on every screen, keep its history in Git, and write first programs in JavaScript.',
  modules: [
    {
      key: 'html-structure',
      title: 'Give a page a clear structure',
      why: 'Screen readers, search engines and your own style sheets all rely on elements that say what the content is.',
      hours: 7,
      after: ['first-page-online'],
      objectives: ['Outline a page with headings and landmarks', 'Choose the right element for links, buttons, lists and tables', 'Write text alternatives that carry the information of a picture'],
      topics: ['Headings', 'Landmarks', 'Links and buttons', 'Lists and tables', 'Text alternatives', 'Page title and description'],
      terms: {
        'Semantic HTML': 'HTML in which each element says what its content is, not how it looks.',
        'Landmark': 'A region of the page, such as navigation or main content, that software can jump to.',
        'Screen reader': 'A program that reads the page aloud or sends it to a braille display.',
        'Alt text': 'The words that stand in for a picture when somebody cannot see it.',
        'Validator': 'A program that compares your HTML with the rules and lists the mistakes.',
      },
      lesson: [
        ['Headings are a table of contents', [
          'Imagine the site of a tailor with 14 services on one page. A sighted visitor scans the large words and jumps to "Wedding clothes". A blind visitor does the same with a key of the screen reader that moves from heading to heading. This works only if the large words are real headings.',
          'Use one h1 for the subject of the page. Use h2 for its parts, and h3 for parts of a part. Do not jump from h2 to h4 because the smaller size looks nicer. Size is the task of CSS. To test your outline, read only the headings aloud. If a stranger understands what the page offers, the outline is good.',
        ]],
        ['Name the regions', [
          'Most pages have the same regions: a top with the name, a menu, the content and a foot with the address. HTML has an element for each. A row of div elements could look the same, but div means nothing.',
          'In the example, the first link jumps to the main content, so that keyboard users do not have to walk through the menu on every page. aria-current marks the open page in the menu, for the eye through CSS and for the ear through the screen reader. There is exactly one visible main element per page.',
        ], { lang: 'html', code: `
<body>
  <a href="#content" class="skip">Skip to content</a>
  <header>
    <p>Noor Tailors</p>
    <nav aria-label="Main">
      <ul>
        <li><a href="/" aria-current="page">Home</a></li>
        <li><a href="/prices/">Prices</a></li>
      </ul>
    </nav>
  </header>
  <main id="content">
    <h1>Clothes made to measure in Multan</h1>
  </main>
  <footer><address>Shop 12, Main Bazaar</address></footer>
</body>
` }],
        ['The right element does half of the work', [
          'A link goes somewhere. A button does something on this page. If you build a button from a div, you must add keyboard support, focus and a role by hand, and most people forget one of them. The real button has all three from the start.',
          'Use a table when both the row and the column matter, as in a price list. The caption says what the table shows. With scope, a screen reader can announce "Shalwar kameez, 5 days" instead of a lonely "5 days". Never use a table to place things side by side. That is a task for the layout module.',
        ], { lang: 'html', code: `
<table>
  <caption>Prices for sewing, cloth not included</caption>
  <tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Ready in</th></tr>
  <tr><th scope="row">Shalwar kameez</th><td>Rs 1,800</td><td>5 days</td></tr>
  <tr><th scope="row">Waistcoat</th><td>Rs 2,500</td><td>8 days</td></tr>
</table>
` }],
        ['What should the alt text say?', [
          'Ask what is lost when the picture is missing. A photo of a finished waistcoat on the price page needs a description such as "Navy waistcoat with five covered buttons". A picture that is a link needs the goal of the link: "Call the shop", not "Phone icon". A line of flowers between two paragraphs carries no information, so write alt="" and the screen reader skips it. If you leave alt out completely, some screen readers read the file name instead.',
          'The title in the head deserves the same care. It appears in the browser tab, in bookmarks and usually as the headline in search results. "Prices for sewing, Noor Tailors Multan" beats "Home". A meta description of one or two sentences can appear below it.',
        ]],
        ['Let a machine check the rules', [
          'Browsers forgive mistakes silently. An unclosed list or a paragraph inside a wrong element is repaired by guessing, and the guess may surprise you. So paste each page into the free HTML validator of the W3C and repair the first error first. One missing end tag often causes ten messages further down.',
          'A valid page can still be nonsense, because no program knows whether "Prices" is a good heading. Read the page once without CSS, from top to bottom.',
        ]],
      ],
      example: 'A developer takes over the site of a law office where every heading is a bold paragraph. After two hours of changing them into real headings, the page looks the same, and a blind client can find the section on tenancy for the first time.',
      resources: {
        'wai-tutorials': 'Read the parts on page structure, images and tables, and use the decision tree for alt texts.',
        'mdn-learn': 'Work through the part on structuring content with HTML.',
        'freecodecamp': 'Do the first exercises on semantic HTML in the browser for quick practice.',
      },
      exercises: [
        ['Take a news article and write down its outline as nested headings, using only h1 to h3. Then compare your outline with the real headings in the Elements panel.', 'You can name every place where the site skips a level or uses a heading only for the looks.'],
        ['Write alt texts for five pictures: a logo that links to the start page, a photo of a dish on a menu, a decorative pattern, a map and a chart of visitors per month.', 'Cover the pictures and read the page aloud to somebody. The person can answer one question about each picture, except for the pattern.', 'The chart needs its main message in the alt text and the numbers in a table nearby.'],
        ['Build the page of a tailor, a tutor or a bakery with header, nav, main and footer, one table and one list, without any CSS.', 'The W3C validator shows no error, and you can use every link with the Tab and Enter keys only.'],
      ],
      tools: ['vscode'],
      otherTools: ['W3C Markup Validation Service'],
      skills: ['Semantic HTML', 'Text alternatives', 'HTML validation'],
      quiz: [
        { q: 'A designer wants the text "Opening hours" to look small, but it starts a new part below the h2 "Visit us". What do you write?', a: ['An h3, made smaller with CSS', 'An h5, because it is small by default', 'A bold paragraph with a small font size'], why: 'The level follows from the outline, and h3 comes below h2. The size is changed with CSS. A bold paragraph would disappear from the list of headings in a screen reader.' },
        { q: 'A small arrow picture opens the next photo without leaving the page. Which element holds it?', a: ['A button with a text alternative', 'A link with an empty address and an icon', 'A div with a click handler and a pointer cursor'], why: 'It does something on this page, so it is a button. The button also reacts to the keyboard, which the div does not do by itself.' },
        { q: 'Which alt text fits a magnifying glass picture that is the only content of the search button?', a: ['Search', 'Magnifying glass with a black handle', 'An empty alt, because the picture is only decoration'], why: 'The picture is the only label of the button, so its text must say what the button does. An empty alt would leave a button without a name.' },
        { q: 'You need three boxes next to each other: photo, text and map. Why not use a table?', a: ['The three boxes have no meaning as rows and columns', 'Tables are no longer supported by new browsers', 'Tables cannot contain photos or maps in their cells'], why: 'Tables work in every browser and may contain pictures. But a screen reader announces rows and columns, and here this would be noise.' },
        { q: 'The validator reports 14 errors after you forgot one closing tag. What is the best next step?', a: ['Repair the first error and check again', 'Start with the last error, because it is the newest', 'Ignore the list, since the browser shows the page correctly'], why: 'Later messages are often consequences of the first one. That the browser shows the page only means that it guessed, and another browser version may guess differently.' },
      ],
      projects: ['shop-site'],
      completion: ['Your tailor or bakery page passes the validator without errors', 'You can say for every element of your page why you chose it', 'You scored at least 70% in the assessment'],
      bridge: 'The page now has a meaning but no face, and plain black text does not invite customers.',
      replaces: ['web-m1'],
    },
    {
      key: 'css-basics',
      title: 'Style text, colour and space',
      why: 'Most complaints of clients about a page concern text that is hard to read, colours that do not fit, or space that is wrong.',
      hours: 8,
      after: ['html-structure'],
      objectives: ['Predict which of two CSS rules wins', 'Calculate how wide a box becomes', 'Choose sizes, line lengths and colours that people can read'],
      topics: ['Selectors', 'The cascade', 'Specificity', 'Box model', 'Units', 'Contrast', 'Custom properties'],
      terms: {
        'Selector': 'The part of a CSS rule that says which elements the rule is for.',
        'Cascade': 'The order in which the browser decides between rules that contradict each other.',
        'Specificity': 'The weight of a selector: an id weighs more than a class, a class more than an element.',
        'Padding': 'The space between the content of a box and its border.',
        'Margin': 'The space outside the border, between this box and its neighbours.',
        'rem': 'A length that is measured in the basic font size of the page.',
        'Contrast ratio': 'A number from 1 to 21 that says how strongly text stands out from its background.',
      },
      lesson: [
        ['A rule has three parts', [
          'A CSS rule names elements, a property and a value. The rules below stand in a file of their own, style.css, and every page loads it. If the tailor wants another green next year, you change one line.',
          'The names that start with two hyphens are custom properties. You define them once at the top and use them with var(). Good names describe the job, such as --accent, and not the look, such as --green. Otherwise --green will be blue one day.',
        ], { lang: 'css', code: `
:root {
  --text: #22302b;
  --accent: #0b6b4f;
}
body {
  font: 1.0625rem/1.6 system-ui, sans-serif;
  color: var(--text);
}
.price { font-weight: 600; }
nav a[aria-current="page"] { color: var(--accent); }
` }],
        ['Why does my rule do nothing?', [
          'Sooner or later you write a rule and nothing changes. Usually another rule wins. For normal rules in one style sheet, the browser first compares the weight of the selectors. Count the ids, then the classes and attributes, then the elements. Compare these counts from left to right. Only when they are equal does the later rule win.',
          'Here the paragraph is dark red. The first selector counts 0 ids, 1 class, 1 element. The second counts 0, 0, 1 and loses, although it stands later. The lesson for daily work: style with single classes, keep ids out of your CSS, and do not reach for !important. It ends one argument and starts the next.',
        ], { lang: 'css', code: `
main .notice { color: darkred; }  /* 0,1,1 */
p { color: black; }               /* 0,0,1 */
` }],
        ['Every element is a box', [
          'A card has a width of 300 pixels, a padding of 20 on each side and a border of 1. How much room does it take? By default, the width counts only the content. So the box measures 300 + 2 x 20 + 2 x 1 = 342 pixels, and two of them do not fit into 660.',
          'Nearly every professional style sheet therefore starts with the rule below. Now the width includes padding and border, and the card is 300 pixels wide with 258 left for the content. The margin still comes on top. Between two paragraphs, vertical margins do not add up: the larger one is used.',
        ], { lang: 'css', code: `
*, *::before, *::after { box-sizing: border-box; }
.card {
  width: 300px;
  padding: 20px;
  border: 1px solid #c9d3ce;
}
` }],
        ['Text that people can read', [
          'Set font sizes in rem and not in pixels. One rem is the basic size that the visitor has chosen in the browser, normally 16 pixels. A person with weak eyes may have set 24, and with rem your whole page follows.',
          'Long lines tire the eye. max-width: 65ch keeps a line at roughly 65 characters. A line height of about 1.5 gives Latin letters enough air. Then check the contrast. The accessibility guidelines ask for at least 4.5 to 1 for normal text and 3 to 1 for large text. Light grey letters on white look elegant on a designer screen and disappear on a cheap phone in the sun.',
        ]],
        ['Ask the browser, do not guess', [
          'Right-click an element and choose Inspect. The Styles list shows every rule that matches, with the winner on top. Losers are crossed out. If your rule is not in the list at all, the selector does not match or the file did not load. If it is crossed out, you have a question of weight. If it carries a warning sign, you misspelled the property or the value.',
          'You can change values there and see the result at once. Copy the good ones into your file, because a reload throws them away.',
        ]],
      ],
      example: 'The owner of a restaurant wants "more elegant" grey prices on the menu page. The developer measures a contrast of 2.6 to 1, shows the page on a phone outside in the sun, and the owner chooses a darker grey himself.',
      resources: {
        'mdn-learn': 'Work through the part on CSS styling basics, especially the cascade and the box model.',
        'freecodecamp': 'Practise the small CSS exercises on boxes, colours and type.',
        'a11y-project': 'Use its checklist for colour contrast and text size.',
      },
      exercises: [
        ['Style your page from the last module with one accent colour, one font size scale of four steps in rem, and a line length of at most 70 characters.', 'Set the basic font size of your browser to 24 pixels. All text grows, and nothing overlaps.'],
        ['Write five pairs of selectors that match the same paragraph. Predict the winner of each pair before you try it.', 'You were right in at least four cases, and the Styles list explains the fifth.', 'Include one pair with equal weight, so that the order decides.'],
        ['Measure the contrast of the text, the links and the button on three sites that you use every day.', 'You have nine numbers. For each one below 4.5 you can suggest a darker or lighter colour that passes.', 'The colour field in the developer tools shows the ratio when you click the small square of the text colour.'],
      ],
      tools: ['vscode'],
      otherTools: ['Browser developer tools'],
      skills: ['CSS fundamentals', 'Readable typography', 'Debugging styles'],
      quiz: [
        { q: 'A box has width: 240px, padding: 16px on all sides and a border of 2px, with the default box-sizing. How wide is it with its border?', n: 276, tol: 0, unit: 'px', calc: '240 + 2*16 + 2*2', why: 'By default, the width is only the content: 240 + 32 + 4 = 276. With border-box it would stay 240.' },
        { q: 'The rule ".menu a" says blue, a later rule "a" says black. Which colour has a link in the menu?', a: ['Blue, because a class in the selector weighs more than an element', 'Black, because the later rule always wins in CSS', 'A mix of both, because the two rules are added together'], why: 'The order decides only between selectors of equal weight. Here 0,1,1 beats 0,0,1.' },
        { q: 'The visitor has set a basic font size of 20 pixels. How many pixels are 1.5rem?', n: 30, tol: 0, unit: 'px', calc: '1.5 * 20', why: 'One rem is the basic size of the visitor, so 1.5 x 20 = 30. With a fixed 24px, the wish of the visitor would be ignored.' },
        { q: 'Your rule does not appear in the Styles list of the element at all. What is the likely reason?', a: ['The selector does not match the element', 'Another rule with more weight has won against it', 'The value is correct but the browser is still loading it'], why: 'A rule that lost would be shown crossed out. A rule that is missing never matched, or its file was not loaded.' },
        { q: 'A client insists on light grey text with a contrast of 2.8 to 1 for the opening hours. What is the most useful answer?', a: ['Show it on a phone in sunlight and offer a darker grey', 'Do it, since the client pays and tastes are different', 'Make the text bold, because bold text needs no contrast'], why: 'Seeing the problem convinces better than quoting a rule. Bold text needs contrast as well; only large text may go down to 3 to 1.' },
      ],
      projects: ['shop-site'],
      completion: ['Your style sheet uses custom properties for colours and rem for text sizes', 'All text on your page has a contrast of at least 4.5 to 1', 'You scored at least 70% in the assessment'],
      bridge: 'Boxes still stand below each other, so a wide screen stays half empty.',
      replaces: ['web-m1'],
    },
    {
      key: 'css-layout',
      title: 'Lay out a page that fits every screen',
      why: 'The same address is opened on a phone of 360 pixels and on a monitor of 2,560, and the client expects both to work.',
      hours: 9,
      after: ['css-basics'],
      objectives: ['Choose between normal flow, flexbox and grid', 'Build a layout for small screens first and widen it', 'Find and repair the element that makes a page scroll sideways'],
      topics: ['Normal flow', 'Flexbox', 'Grid', 'Media queries', 'Responsive images', 'Overflow'],
      terms: {
        'Flexbox': 'A layout mode that arranges boxes in one direction, in a row or in a column.',
        'Grid': 'A layout mode that arranges boxes in rows and columns at the same time.',
        'Gap': 'The space between the boxes inside a flex or grid container.',
        'Media query': 'A condition in CSS, for example that the window has at least a certain width.',
        'Breakpoint': 'The width at which the layout changes.',
        'Viewport': 'The part of the browser window in which the page is shown.',
      },
      lesson: [
        ['Start with nothing', [
          'Without any layout rule, blocks stand below each other and take the full width, and text wraps. This normal flow already fits a phone. So the first question is never "how do I make it responsive", because it is responsive until you break it with fixed widths.',
          'Add layout only where boxes should stand side by side. Flexbox is for one direction, such as a menu or a row with a logo and a phone number. With flex-wrap the items move to the next line when there is no room. margin-inline-start: auto pushes the phone number to the far end.',
        ], { lang: 'css', code: `
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.5rem;
}
.top .phone { margin-inline-start: auto; }
` }],
        ['Cards that count their own columns', [
          'For product cards you want as many columns as fit. One line of grid does this. It says: make columns of at least 16rem, repeat them as often as possible, and share the rest. min(100%, 16rem) prevents trouble on screens that are narrower than one card.',
          'How many columns will there be? Every column needs its width plus one gap, only the last one has no gap. The program calculates it for a minimum of 256 pixels and a gap of 16. A phone with 328 pixels of room gets 1 column, a tablet with 736 gets 2, and a laptop with 1,200 gets 4. There is no media query at all.',
        ], { lang: 'javascript', code: `
// .cards { display: grid; gap: 1rem;
//   grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }
for (const room of [328, 736, 1200]) {
  console.log(room, Math.floor((room + 16) / (256 + 16)));
}
` }],
        ['Small screen first', [
          'Sometimes the arrangement itself must change. Write the rules for the phone without any condition. Then add what a wide window needs inside a media query with min-width. A phone never has to undo desktop rules, and your CSS stays shorter.',
          'Do not choose breakpoints from a list of phone models, because next year there will be others. Open the page in a narrow window and widen it slowly. Where it starts to look empty or stretched, set a breakpoint. The unit em makes the breakpoint follow the font size of the visitor.',
        ], { lang: 'css', code: `
.page { display: grid; gap: 1.5rem; }

@media (min-width: 48em) {
  .page { grid-template-columns: 2fr 1fr; }
}
` }],
        ['Pictures of the right size', [
          'A picture that is 2,000 pixels wide breaks out of a phone. The rule img { max-width: 100%; height: auto; } keeps it inside and keeps its shape. But the phone still downloads all 2,000 pixels.',
          'With srcset you offer several files, and with sizes you say how wide the picture will be shown. In the example, a phone that is 360 pixels wide and has 2 screen points per pixel needs 720 points. The browser normally takes the file with 800. Always write width and height, so that the browser reserves the room before the picture arrives.',
        ], { lang: 'html', code: `
<img src="shop-800.jpg"
     srcset="shop-400.jpg 400w, shop-800.jpg 800w, shop-1600.jpg 1600w"
     sizes="(min-width: 48em) 50vw, 100vw"
     width="800" height="533" alt="Shop front with a green sign">
` }],
        ['Who makes the page scroll sideways?', [
          'The classic complaint: "On my phone, the page moves left and right." One element is wider than the window. Typical culprits are a fixed width, a table, a long web address without a break, or an image without the rule above. Narrow the window to 320 pixels and delete elements in the Elements panel, one after the other, until the scrolling stops. The last one was guilty.',
          'Long words get overflow-wrap: anywhere. A table gets a wrapper with overflow-x: auto, so only the table scrolls. Do not write overflow-x: hidden on the body. It hides the symptom, and it also hides content.',
        ]],
      ],
      example: 'A travel agency orders a "mobile version" of its site. The developer removes eleven fixed widths and one table layout instead, and the same pages fit every phone without a second site.',
      resources: {
        'mdn-learn': 'Work through the part on CSS layout with its small tests at the end.',
        'webdev': 'Look for the course on responsive design.',
        'mdn-reference': 'Look up grid-template-columns and the img element whenever a value is unclear.',
      },
      exercises: [
        ['Rebuild the header of a shop that you use, with a name, a menu and a phone number, using flexbox only.', 'At 320, 600 and 1,200 pixels nothing overlaps, and nothing is cut off.'],
        ['Build a list of nine cards with the grid line from the lesson. Change the minimum from 16rem to 20rem, and predict the number of columns at 1,200 pixels.', 'Your prediction agrees with the page. With 20rem there are 3 columns.', 'Count with (1200 + 16) / (320 + 16), and round down.'],
        ['Take a page that scrolls sideways at 320 pixels, or break your own one with a table of eight columns. Find the culprit and repair it.', 'The page itself does not scroll sideways at 320 pixels, and all eight columns can still be reached.'],
      ],
      tools: ['vscode'],
      otherTools: ['Device toolbar of the browser', 'Squoosh or another image tool'],
      skills: ['Responsive layout', 'Flexbox and grid', 'Responsive images'],
      quiz: [
        { q: 'A grid has columns of at least 200 pixels and a gap of 20. How many columns fit into 900 pixels?', n: 4, tol: 0, calc: 'floor((900 + 20) / (200 + 20))', why: '(900 + 20) / 220 = 4.18, so 4 columns fit. The gap is added once to the room, because the last column needs none.' },
        { q: 'Which layout mode fits a menu whose entries stand in one row and may wrap?', a: ['Flexbox', 'Grid with a fixed number of columns', 'A table with one row and one cell per entry'], why: 'There is only one direction, and the entries have different widths. A fixed grid would force them into equal columns.' },
        { q: 'You write the phone rules without a condition and the wide rules inside min-width. What is the benefit?', a: ['Phones do not have to undo rules that were made for wide windows', 'The browser on a phone does not download the wide rules', 'Search engines can then see that there is a mobile version'], why: 'The CSS file is downloaded completely in both cases. The gain is fewer rules that contradict each other.' },
        { q: 'A page scrolls sideways on phones. A colleague adds overflow-x: hidden to the body. What is wrong with that?', a: ['The part that sticks out can no longer be reached', 'The rule works only in the browser of the colleague', 'Phones ignore the property, so nothing at all changes'], why: 'The scrolling stops, but the end of a table or a button may now be cut off. Find the element that is too wide.' },
        { q: 'A phone is 390 pixels wide, has 3 screen points per pixel, and shows a picture at full width. How many points can it use?', n: 1170, tol: 0, calc: '390 * 3', why: '390 x 3 = 1,170. In practice, a file with about 800 points still looks good on such a dense screen and saves data.' },
      ],
      projects: ['shop-site'],
      completion: ['Your page has no sideways scrolling at 320 pixels and no stretched text at 1,600', 'You can explain where the number of columns comes from', 'You scored at least 70% in the assessment'],
      bridge: 'Your folder now changes every day, and one wrong evening can destroy a week of work.',
      replaces: ['web-m1'],
    },
    {
      key: 'git-basics',
      title: 'Keep every version of a site with Git',
      why: 'When a client asks on Monday for the page as it was last Thursday, you need an answer that takes one minute.',
      hours: 6,
      after: ['first-page-online'],
      objectives: ['Record changes as small commits with useful messages', 'Compare versions and bring an old one back', 'Work on a change in a branch and share it through GitHub'],
      topics: ['Commits', 'Differences', 'Branches', 'Merging', 'Remote repositories', 'Undoing', 'Ignored files'],
      terms: {
        'Repository': 'A project folder together with its whole history.',
        'Commit': 'A saved state of the project with a message, an author and a time.',
        'Staging': 'Choosing which changes go into the next commit.',
        'Branch': 'A separate line of work that can be joined with the main line later.',
        'Merge': 'Joining the changes of one branch into another.',
        'Remote': 'A copy of the repository on another computer, for example on GitHub.',
      },
      lesson: [
        ['The folder called final-2-new', [
          'Without help, people copy folders: site, site-old, site-final, site-final-2. After a month, nobody knows which one is online. Git keeps one folder and remembers every state that you tell it to remember. Such a state is a commit.',
          'Git runs on your own computer, without internet. GitHub is a website that stores a copy and helps people to work together. You can use the first without the second.',
        ]],
        ['Your first two commits', [
          'The script creates a repository, writes a file and commits it. Then it changes the price and commits again. "git add" chooses what belongs to the next commit, and "git commit" saves it with a message. The last command lists the messages, newest first.',
          'Write a message that completes the sentence "This commit will ...". "Raise waistcoat price to 2,700" helps you in a year. "Update" and "changes" do not. Commit after each step that makes sense alone, and not once per day with everything in it.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
echo "Waistcoat: Rs 2500" > prices.txt
git add prices.txt
git commit -q -m "Add price list"
echo "Waistcoat: Rs 2700" > prices.txt
git commit -q -a -m "Raise waistcoat price to 2700"
git log --format=%s
` }],
        ['What exactly did I change?', [
          'Before every commit, look at the difference. Lines with a minus were removed, lines with a plus were added. In the example, somebody changed the price but also deleted the opening hours by accident. "git diff" shows both, and "git restore" brings the last saved state back.',
          'This habit takes ten seconds and catches forgotten test texts, half-finished sentences and passwords. A password that was committed stays in the history, even when a later commit removes it. Then only one thing helps: change the password.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
printf 'Waistcoat: 2700\\nOpen: 10 to 20\\n' > info.txt
git add . && git commit -q -m "Add shop information"
echo "Waistcoat: 2900" > info.txt
git diff | tail -n 3
git restore info.txt
echo "after restore:" && cat info.txt
` }],
        ['A branch for work that takes longer', [
          'A new gallery takes three days, but a wrong phone number must be corrected today. Make a branch for the gallery. The main branch stays as it is online, and you can switch back at any time.',
          'The script builds the gallery in a branch, repairs the number on main and then merges. The history shows both lines and the commit that joins them. If both branches change the same line, Git stops and marks the place in the file. This is a conflict, not a disaster. Choose the right text, remove the markers and commit.',
        ], { lang: 'bash', code: `
git init -q -b main shop && cd shop
git config user.name "Sana" && git config user.email "sana@example.com"
echo "Phone: 111" > contact.txt && git add . && git commit -q -m "Add contact"
git switch -q -c gallery
echo "photos" > gallery.txt && git add . && git commit -q -m "Add gallery"
git switch -q main
echo "Phone: 222" > contact.txt && git commit -q -a -m "Correct phone number"
git merge -q -m "Merge gallery" gallery
git log --graph --format=%s
` }],
        ['Share it, and leave some files out', [
          '"git push" sends your commits to the remote, "git pull" fetches the commits of others. On GitHub, a pull request shows the difference of a branch and lets somebody comment before the merge. Use it even when you work alone, because reading your own change a second time finds mistakes.',
          'Not everything belongs into the repository. List such files in a file named .gitignore: installed packages, generated folders and files with secrets. To undo a commit that others already have, use "git revert". It adds a new commit with the opposite change, so nobody loses history.',
        ]],
      ],
      example: 'A bakery wants the festival offer removed on the day after the festival. The offer was one commit, so the developer reverts it, pushes, and the old page is back before breakfast.',
      resources: {
        'pro-git': 'Read the parts on getting started, recording changes, undoing things and basic branching.',
        'github-docs': 'Look for the introduction to pull requests, and open one in your own repository.',
      },
      exercises: [
        ['Put your site under Git and make at least eight commits while you improve it. No commit may contain two unrelated changes.', 'Read only the list of messages to a friend. The friend can tell what happened to the site.'],
        ['Create a conflict on purpose: change the same line in two branches, merge, and solve it.', 'The file contains no line with <<<<<<<, and the page still works.'],
        ['Delete an important file, and bring it back with Git. Then commit a mistake, and undo it with git revert.', 'The file is there again, and the log shows the mistake as well as the commit that undoes it.'],
        ['Push the repository to GitHub and publish the site from it.', 'A push alone changes the public page, without any upload by hand.'],
      ],
      tools: ['git', 'vscode'],
      otherTools: ['A free GitHub account'],
      skills: ['Version control', 'Branches and merging', 'Reviewing changes'],
      quiz: [
        { q: 'What is the difference between Git and GitHub?', a: ['Git keeps the history, GitHub stores a copy online', 'Git is the free version of GitHub, which costs money', 'Git is for text files, GitHub is for pictures and videos'], why: 'Git works on your computer without internet. GitHub is one of several services that hold a remote copy and add discussions and reviews.' },
        { q: 'You committed a mail password yesterday and pushed it. What do you do first?', a: ['Change the password at the mail provider', 'Delete the file and commit the deletion', 'Add the file to .gitignore and push again'], why: 'The old commit still contains the password, and somebody may have read it. Only a new password makes the old one worthless. The other steps come afterwards.' },
        { q: 'Which message will help most in one year?', a: ['Correct closing time on Fridays', 'Final changes to the page, now everything works', 'Update index.html, style.css and two other files'], why: 'It says what changed for the visitors. Which files were touched is something that Git shows by itself.' },
        { q: 'Git stops a merge and writes <<<<<<< into your file. What has happened?', a: ['Both branches changed the same lines, and you have to decide', 'The repository is damaged and must be cloned again', 'The other branch was deleted before the merge finished'], why: 'Git cannot know which version you want. Edit the place, remove the markers and commit. Nothing is damaged.' },
        { q: 'A faulty commit is already on GitHub, and two colleagues have pulled it. How do you undo it?', a: ['With git revert, and then push', 'By deleting the repository and creating it again', 'By removing the commit from the history with a forced push'], why: 'Revert adds a commit that everybody can pull. Rewriting shared history gives the colleagues a repository that no longer fits together.' },
      ],
      projects: ['shop-site'],
      completion: ['Your site has at least eight commits with messages that a stranger understands', 'You have solved one conflict yourself', 'You scored at least 70% in the assessment'],
      bridge: 'With a safety net under your files, you can start to experiment with programs that may fail.',
      replaces: ['web-m1'],
    },
    {
      key: 'js-first',
      title: 'First programs in JavaScript',
      why: 'JavaScript is the only programming language that every browser understands, and later it will run your server too.',
      hours: 10,
      after: ['css-layout', 'git-basics'],
      objectives: ['Store values and calculate with them', 'Let a program decide with conditions', 'Write functions and repeat work over a list', 'Read an error message and find the line'],
      topics: ['Values and variables', 'Text and numbers', 'Conditions', 'Functions', 'Arrays and objects', 'Loops', 'Error messages'],
      terms: {
        'Variable': 'A name for a value, so that you can use the value again.',
        'String': 'A value that consists of text.',
        'Boolean': 'A value that is either true or false.',
        'Function': 'A named piece of a program that takes values and can give one back.',
        'Array': 'A list of values in a fixed order.',
        'Object': 'A group of values in which each value has a name.',
        'Loop': 'A part of a program that is repeated, for example once per entry of a list.',
      },
      lesson: [
        ['Where to type', [
          'Press F12 in the browser, open the Console and type 2 + 3. You have run JavaScript. For longer programs, install Node.js, write a file named order.js, and run "node order.js" in the terminal. Both print what you pass to console.log.',
          'The program calculates an order in the tailor shop. const gives a value a name that will not be assigned again. Use let only if the value must change. The text between the backticks may contain values inside ${ }, and the last line prints 6100.',
        ], { lang: 'javascript', code: `
const price = 1800;
const pieces = 3;
let total = price * pieces;
total = total + 700; // buttons and thread
console.log(\`Total: Rs \${total}\`);
` }],
        ['Text that looks like a number', [
          'Everything that people type into a page arrives as text. With text, the plus sign means "join". So "1800" + 700 gives 1800700, and a customer receives a frightening bill. Convert with Number() first. If the text is no number, the result is NaN, which stands for "not a number". Test for it with Number.isNaN.',
          'The third line shows a second surprise. Fractions are stored in binary, and 0.1 + 0.2 is not exactly 0.3. For money, calculate in whole rupees, or in whole paisa, and divide only for the display.',
        ], { lang: 'javascript', code: `
console.log('1800' + 700);
console.log(Number('1800') + 700);
console.log(0.1 + 0.2);
console.log(Number.isNaN(Number('two')));
` }],
        ['Decide with a function', [
          'Delivery costs 250. It is free from 5,000 rupees on, and orders below 500 are not delivered. A function gives this rule a name. It takes the amount, and return hands the result back to the place that called it.',
          'The conditions are read from top to bottom, and the first true one wins. Compare with three equal signs, because two equal signs convert values in strange ways. Test the borders, since most mistakes live there: 499, 500, 4999 and 5000. The output shows null, 250, 250 and 0. Here null says "not possible", which is different from "free".',
        ], { lang: 'javascript', code: `
function deliveryFee(amount) {
  if (amount < 500) return null;
  if (amount >= 5000) return 0;
  return 250;
}
for (const amount of [499, 500, 4999, 5000]) {
  console.log(amount, deliveryFee(amount));
}
` }],
        ['Lists of things with names', [
          'An order has several lines. Each line is an object with named values, and all lines together form an array. The loop takes one line after the other and adds its cost to the sum. The first entry has the position 0, so order[0].item is "kurta".',
          'The result is 2 x 1800 + 1 x 2500 = 6100. Do you see why sum needs let? It changes in every round.',
        ], { lang: 'javascript', code: `
const order = [
  { item: 'kurta', price: 1800, count: 2 },
  { item: 'waistcoat', price: 2500, count: 1 },
];
let sum = 0;
for (const line of order) {
  sum += line.price * line.count;
}
console.log(order[0].item, sum);
` }],
        ['Read the red text', [
          'Error messages look rude, but they are the best help you have. "TypeError: Cannot read properties of undefined" means that something on the left of a dot does not exist. Perhaps order[2] is asked for, but there are only two entries. "ReferenceError: totl is not defined" is almost always a typing mistake.',
          'Below the message stands the file with the number of the line. Go there, print the values just before the line, and compare them with what you expected. Change one thing at a time.',
        ]],
      ],
      example: 'A tuition centre calculated fees with "2500" + 500 and showed parents a sum of 2500500. One call to Number() repaired it, and a test with real input would have found it before the parents did.',
      resources: {
        'javascript-info': 'Read the first part on JavaScript fundamentals, up to functions, and solve the tasks below each page.',
        'freecodecamp': 'Do the JavaScript exercises on variables, conditions, functions and arrays.',
        'odin': 'Use the part on JavaScript basics in the foundations course for further exercises.',
      },
      exercises: [
        ['Write a function that takes a weight in kilograms and returns the price of a parcel: 200 up to 1 kg, 350 up to 5 kg, and null above. Test it with 1, 1.01, 5 and 5.1.', 'The four results are 200, 350, 350 and null.'],
        ['Write a function that takes the marks of a class as an array and returns the best, the worst and the average mark as an object.', 'For [55, 80, 90] it returns 90, 55 and 75. You have also decided what happens with an empty list.', 'Start with the first mark as the best and the worst one, and compare the others with it.'],
        ['Copy the order program and add five mistakes, one after the other: a missing bracket, a misspelled name, text instead of a number, a wrong position and = instead of ===.', 'You have a table with five lines: the mistake, the message or the wrong result, and how you would recognize it again.'],
        ['Write a program that prints the seats of a small cinema as text, for example A1 to C5, with a loop inside a loop.', 'It prints 15 seats, and changing two numbers gives a larger room.'],
      ],
      tools: ['nodejs', 'vscode'],
      skills: ['JavaScript basics', 'Breaking down a problem', 'Reading error messages'],
      quiz: [
        { q: 'A visitor types 3 into a field. What does this program print?', lang: 'javascript', code: `const typed = '3';\nconsole.log(typed + 2);`, prints: true, a: ['32', '5', '3 + 2'], why: 'The value from the field is text, so plus joins it with the 2. Number(typed) + 2 would give 5.' },
        { q: 'What does this program print?', lang: 'javascript', code: `const marks = [40, 70, 90];\nconsole.log(marks[1]);`, prints: true, a: ['70', '40', 'undefined'], why: 'Positions start at 0, so position 1 is the second entry.' },
        { q: 'A function returns null for "we do not deliver" and 0 for "free". Why not 0 in both cases?', a: ['The caller could not tell the two cases apart any more', 'A function may return each value only one time', 'The number 0 needs more memory than the value null'], why: 'A shop that shows "delivery: 0" to people it cannot reach makes a promise it cannot keep. Different meanings need different values.' },
        { q: 'You read "TypeError: Cannot read properties of undefined (reading \'price\')" for order[2].price. What is wrong?', a: ['There is no entry at position 2', 'The price of the third entry is zero', 'The word price is reserved in JavaScript'], why: 'order[2] is undefined, so it has no properties. A price of zero would be read without any error.' },
        { q: 'An order costs 3 x 450 plus 250 for delivery. What does total + fee give if both are numbers?', n: 1600, tol: 0, unit: 'Rs', calc: '3 * 450 + 250', why: '1,350 + 250 = 1,600. If one of the two were text, you would see 1350250.' },
      ],
      projects: [],
      completion: ['You have written at least five functions and tested each with values at the border', 'You can explain why input from a page must be converted', 'You scored at least 70% in the assessment'],
      bridge: 'Your programs handle two or three entries, while a real shop has hundreds and stores them in files.',
      replaces: ['web-m2'],
    },
  ],
  projects: [
    {
      key: 'shop-site',
      title: 'A five-page site for a shop in your street',
      hours: 16,
      problem: 'A small business has only a social media page or a site that breaks on phones. Build a fast site by hand with five pages: start, offers with prices, about, frequent questions, and contact with a map link. No framework and no template.',
      useCase: 'Tailors, bakeries, repair shops and tutors lose customers who cannot find prices and opening hours in the evening.',
      skills: ['Semantic HTML', 'Responsive layout', 'Readable typography', 'Version control'],
      tools: ['vscode', 'git', 'figma'],
      otherTools: ['W3C Markup Validation Service', 'An image tool such as Squoosh'],
      materials: 'Facts from a real shop with the consent of the owner, or an invented shop with realistic data. 6 to 10 photos that you took yourself. Free software only. The finished site must weigh less than 500 kilobytes per page.',
      requires: ['html-structure', 'css-basics', 'css-layout', 'git-basics'],
      steps: [
        ['Interview the owner', 'Ask for 20 minutes. Find out which questions customers ask on the phone, what brings the most profit, and what changes often. Write down the exact opening hours and prices.'],
        ['Sketch the phone view', 'Draw all five pages at the width of a phone, on paper or in Figma. Mark on each page the one thing that a visitor should do there.'],
        ['Write the HTML of all pages', 'Build the five pages without CSS. Use the same header, menu and footer everywhere, and a price table with caption and scope. Validate every page before you go on.'],
        ['Design tokens first', 'Define 4 to 6 colours, 4 text sizes and 4 distances as custom properties. Check every pair of text and background for a contrast of 4.5 to 1.'],
        ['Lay out from narrow to wide', 'Start at 320 pixels and go up to 1,600. Use flexbox for the header, a grid with auto-fit for the offers, and at most two media queries.'],
        ['Prepare the pictures', 'Save each photo in three widths, for example 400, 800 and 1,600 pixels. Offer them with srcset. No single file may be larger than 200 kilobytes.'],
        ['Work with commits and a branch', 'Make at least 15 commits. Build the page with frequent questions in a branch, open a pull request, read your own changes and merge.'],
        ['Publish and test', 'Put the site online. Test it on two phones, with the keyboard only, and at 200% zoom. Let the owner find three facts, and correct what fails.'],
      ],
      deliverables: ['The public address with five pages', 'The repository with at least 15 commits and one merged pull request', 'The sketches and a test report of one page', 'A list of all photos with the person who took them'],
      expected: 'Five pages that look like one family, work at every width from 320 to 1,600 pixels, and load in less than two seconds on a normal mobile connection. The owner finds the price of a service without help.',
      rubric: [
        ['Structure and accessibility', 25, 'No validator errors, one h1 per page, useful alt texts, everything can be reached with the keyboard'],
        ['Layout', 25, 'No sideways scrolling and no overlapping from 320 to 1,600 pixels, and lines of at most about 70 characters'],
        ['Content', 20, 'The facts come from the interview, and the five most frequent questions of customers are answered'],
        ['Weight and pictures', 15, 'Every page below 500 kilobytes, with srcset, width and height on all photos'],
        ['Git history', 15, 'At least 15 clear commits and a pull request with a short description'],
      ],
      mistakes: ['Header and menu differ slightly from page to page. Open all pages in tabs and switch quickly: nothing may jump.', 'Texts such as "Welcome to our website" push the prices down. Delete the first paragraph and check whether anything is missing.', 'Photos from an image search are used without permission. Take your own pictures, or use only those with a licence that allows it.', 'The layout is tested only in the device toolbar. A real phone shows small buttons and slow loading much better.'],
      extensions: ['Add a print style, so that the price list fits on one page of paper', 'Add a dark colour scheme with prefers-color-scheme, and check all contrasts again'],
      documentation: 'A README with the purpose, the folder structure, how to change a price, and where the photos come from.',
      portfolio: 'Show the phone view of the old and the new appearance side by side, and quote one sentence of the owner with permission.',
      interview: 'Explain one decision against a wish of the owner, how you argued, and which test supported you.',
    },
  ],
};
