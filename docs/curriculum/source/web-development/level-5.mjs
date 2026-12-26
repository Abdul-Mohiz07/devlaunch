export default {
  goal: 'Launch, maintain and hand over complete sites for paying clients, with clear agreements and without unpleasant surprises.',
  modules: [
    {
      key: 'launch',
      title: 'Move a site to its domain without losing visitors',
      why: 'A relaunch can destroy in one evening the search results and links that a business has collected over ten years.',
      hours: 9,
      after: ['performance', 'cms'],
      objectives: ['Explain how a search engine finds, stores and orders pages', 'Lead every old address to its new place', 'Change DNS records without interrupting mail', 'Configure a web server with encryption and a way back'],
      topics: ['Crawling and indexing', 'Canonical addresses', 'Redirects', 'DNS records and TTL', 'Certificates', 'Server configuration', 'Launch plan'],
      terms: {
        'Crawler': 'A program of a search engine that follows links and fetches pages.',
        'Index': 'The store of pages from which a search engine takes its results.',
        'Sitemap': 'A file that lists the addresses of a site that should be found.',
        'Canonical': 'A note in the head that names the main address among several with the same content.',
        'Redirect': 'An answer of the server that sends the browser to another address.',
        'TTL': 'The number of seconds for which other computers may keep a DNS answer.',
        'Staging': 'A private copy of the site on which changes are tried before the launch.',
      },
      lesson: [
        ['How a search engine sees you', [
          'First a crawler finds an address through links or a sitemap. Then the page may enter the index. Only then can it be ordered for a search. So ask in this sequence: can the page be fetched, may it be stored, and does it answer the question of the searcher? Nobody can promise the first place, and you should refuse to.',
          'Two settings are often confused. robots.txt asks crawlers not to fetch a path. noindex says that a fetched page must not appear in results. If you block a page in robots.txt, the crawler never sees the noindex. Staging sites need a password, because neither of the two protects anything.',
        ]],
        ['Every old address gets a new home', [
          'Before the launch, collect all old addresses: from the sitemap, the server log and the search console of the old site. Give each one the most fitting new page with a permanent redirect, status 301. Do not send everything to the start page. The visitor who looked for sandals wants sandals.',
          'The program checks such a list. One address leads in two steps instead of one, which costs time. Another leads to a page that does not exist. Run such a check against the real server on the evening of the launch.',
        ], { lang: 'javascript', code: `
const pages = new Set(['/', '/sandals/', '/about/']);
const redirects = {
  '/products.php?id=7': '/sandals/',
  '/about.html': '/company/',
  '/company/': '/about/',
  '/sale.html': '/offers/',
};
for (const old of Object.keys(redirects)) {
  let target = old;
  let steps = 0;
  while (redirects[target] && steps < 5) {
    target = redirects[target];
    steps += 1;
  }
  const verdict = !pages.has(target) ? 'MISSING' : steps > 1 ? 'CHAIN' : 'ok';
  console.log(verdict, old, '->', target);
}
` }],
        ['Turn the signpost, not the mailbox', [
          'The A record names the number of the web server. MX records name the mail servers, and a TXT record says who may send mail for the domain. If you change only the web server, change only the A record, and the AAAA record if there is one. If you move the whole zone to another provider, copy every line first. Forgotten MX records are the classic disaster: the site is beautiful, and no mail arrives.',
          'Others may keep the old answer for the TTL. With 86,400 seconds this means a day. So lower it to 300 at least one day before the move. Then a mistake can be undone in about five minutes.',
        ], { lang: 'text', code: `
example.com.      300  IN  A      203.0.113.10
www.example.com.  300  IN  CNAME  example.com.
example.com.     3600  IN  MX     10 mail.provider.example.
example.com.     3600  IN  TXT    "v=spf1 include:spf.provider.example -all"
` }],
        ['A server in front of your program', [
          'nginx receives the visitors, handles the encryption, sends static files itself and passes the rest to your Node program. That program listens only on the inside. The first block sends unencrypted visitors to https. Certificates are free from providers such as Let\'s Encrypt, but they are valid only for a short time. So the renewal must run by itself, and you should test it.',
          'Put each version into a folder of its own and let a link named current point to the active one. Going back then means changing one link, and it takes seconds. For database changes, have a separate way back.',
        ], { lang: 'nginx', code: `
server {
  listen 80;
  server_name example.com www.example.com;
  return 301 https://example.com$request_uri;
}
server {
  listen 443 ssl;
  server_name example.com;
  ssl_certificate     /etc/letsencrypt/live/example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
  root /srv/site/current/public;
  location / { try_files $uri $uri/index.html @app; }
  location @app {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
` }],
        ['The evening of the launch', [
          'Choose a quiet hour in the middle of the week, never a Friday. Write a list with times, names and the condition for going back. After the switch, send the form, receive the mail, check ten old addresses, and make sure that the noindex of the staging site is gone. This last point has cost many shops weeks of visitors.',
          'Then submit the sitemap and look at the 404 lines in the log every day for two weeks. Each frequent one deserves a redirect.',
        ]],
      ],
      example: 'After a relaunch, a shoe shop lost most of its visitors from search engines. The new system had copied "noindex" from staging, and 340 old product addresses answered with 404.',
      resources: {
        'nginx-docs': 'Read the beginner\'s guide and the parts on serving files and on proxying.',
        'mdn-reference': 'Look up the status codes 301, 302 and 308 and the header Strict-Transport-Security.',
        'webdev': 'Look for the articles on how search engines discover pages.',
      },
      exercises: [
        ['Write the redirect list for a real site that you know, with at least 25 old addresses and invented new ones. Extend the program by a test for loops.', 'The program reports no chain, no missing page and no loop. A loop that you add for a test is found.'],
        ['Look at the DNS records of three domains with nslookup or dig, and explain each A, MX and TXT line.', 'You can say where the site is hosted and where the mail goes, and whether these are two companies.', 'nslookup -type=mx example.com also works on Windows.'],
        ['Install nginx in a virtual machine or a container. Serve your shop site, and pass one path to your Node server.', 'Stopping Node leaves the static pages alive, and the dynamic path shows an error page that you designed.'],
      ],
      tools: ['docker-desktop', 'virtualbox', 'nodejs', 'git'],
      otherTools: ['nginx', 'Search console of a search engine'],
      skills: ['Deployment', 'DNS', 'Search engine basics'],
      quiz: [
        { q: 'A client moves the domain to a new DNS provider. The site works, but mail stops. What was forgotten?', a: ['Copying the MX records of the old zone to the new provider', 'The renewal of the certificate', 'The sitemap of the new site'], why: 'The new provider knows only the records that somebody has entered. Mail follows the MX records and has nothing to do with the certificate of the website.' },
        { q: 'The TTL of a record is 86,400 seconds. How many hours before the move must you lower it at the latest?', n: 24, tol: 0, unit: 'h', calc: '86400 / 3600', why: '86,400 / 3,600 = 24. Until then, others may still hold the old answer together with its long lifetime.' },
        { q: 'A staging site should not appear in search results. What protects it best?', a: ['A login in front of the whole staging site', 'A line in robots.txt that forbids its paths', 'An address that is long and difficult to guess'], why: 'robots.txt is only a request, and everybody can read it. Addresses leak through links and logs. Behind a login, a crawler sees nothing.' },
        { q: 'An old product no longer exists, but there is a page with similar products. What should the old address do?', a: ['Redirect with 301 to the similar products', 'Redirect to the start page, where all visitors find their way', 'Answer with 200 and an empty page, so that no error is counted'], why: 'The visitor finds something close to the wish. The start page forces a new search, and an empty page helps nobody.' },
        { q: 'Why does the link "current" point to a folder for each version?', a: ['You can go back within seconds by changing the link', 'nginx can read files only through links', 'All versions are then visible to the visitors at once'], why: 'The old version still lies complete beside the new one. Copying files over each other would mix both and make the way back slow.' },
      ],
      projects: ['client-site'],
      completion: ['You have written a launch plan with a condition for going back', 'Your redirect check runs against a server and reports no problems', 'You scored at least 70% in the assessment'],
      bridge: 'The site is online, and from this day on it ages: software, certificates, content and backups all need somebody.',
      replaces: [],
    },
    {
      key: 'maintenance',
      title: 'Keep a site alive for years',
      why: 'Care contracts bring steady income, but only if you restore a broken site in an hour and not in a week.',
      hours: 8,
      after: ['launch'],
      objectives: ['Plan backups and prove that they can be restored', 'Update software in small, safe steps', 'Notice failures before the client does', 'Act in the right order after an attack or a crash'],
      topics: ['Care plan', 'Backups', 'Restoring', 'Version numbers', 'Monitoring', 'Availability', 'Incidents'],
      terms: {
        'Backup': 'A copy of files and data that is kept apart from the original.',
        'Restore': 'Building the working site again from a backup.',
        'Semantic versioning': 'A scheme such as 4.2.1 in which the first number announces changes that can break your code.',
        'Monitoring': 'Regular automatic checks that raise an alarm when something is wrong.',
        'Availability': 'The share of time in which a site can be used.',
        'Incident': 'An event that disturbs the site or endangers its data.',
      },
      lesson: [
        ['A calendar instead of good intentions', [
          'Without care, a site breaks slowly: a plugin gets a hole, a certificate runs out, the prices are from last year. Turn the work into a calendar. Daily: backup and automatic checks. Monthly: updates, a test order, a look at the log. Quarterly: a restore as an exercise. Yearly: domain, contact data, contents and the list of people with access.',
          'Report to the client each month in five lines. Otherwise they pay for something they never see, and they will ask why.',
        ]],
        ['A backup is a promise until you restore it', [
          'Save files and database, because one without the other is useless. Keep at least three copies, with one at a different company, and let the web server write there without the right to delete. Otherwise an attacker who takes the server also deletes the backups.',
          'The script plays the whole cycle in small: it packs a site, loses it, unpacks the copy and compares. "Identical" is the word you want to see. For PostgreSQL use pg_dump, and load the file into an empty database as a test. Note how long it took. This is the honest answer to "how long are we offline?"',
        ], { lang: 'bash', code: `
mkdir site && echo "<h1>Cake shop</h1>" > site/index.html
echo "order 41: lemon cake" > site/orders.txt
cp -r site original
tar -czf backup.tar.gz site
rm -r site
ls site 2> /dev/null || echo "site is gone"
tar -xzf backup.tar.gz
diff -r original site && echo "restored: identical"
` }],
        ['Update in small steps', [
          'Version 4.2.1 has three numbers. By agreement, the last one rises for repairs, the middle one for additions, and the first one when old code may break. In package.json, "^4.2.1" accepts 4.9.0 but not 5.0.0. It is an agreement between people, so test even a small step.',
          'The order is always the same: backup, update on staging, run the tests, look at five pages, then the live site. Install security repairs within days. Collect the others once per month. A site that skipped two years of updates needs a project and not an evening.',
        ]],
        ['Hear the alarm first', [
          'A check that only asks for status 200 is happy with an empty page. Let it look for a word that must be there, such as a price. Send a test enquiry every night, and check that it arrives. Watch the end dates of certificate and domain, and the free space on the disk.',
          'How much failure is acceptable? The program shows what common promises mean in a month of 30 days. 99.9% allows about 43 minutes. One person who also sleeps cannot promise 99.99%, so do not write it into a contract.',
        ], { lang: 'javascript', code: `
const minutes = 30 * 24 * 60;
for (const promise of [99, 99.9, 99.99]) {
  const allowed = minutes * (1 - promise / 100);
  console.log(\`\${promise}% allows \${allowed.toFixed(1)} minutes per month\`);
}
` }],
        ['When it burns', [
          'The site shows foreign advertising. Keep the order: limit, save, clean, open, explain. Take the site offline or show a static page. Copy the infected state and the logs, because you need them to find the entrance. Then restore a clean backup from before the attack, install all updates and change every password and key.',
          'If you only delete the strange files, the attacker returns through the same hole. If personal data may have been read, the client may have to inform authorities and customers within a short time. Say this at once and send them to a lawyer. Afterwards write one page without blame: what happened, how it was noticed, and what will be different.',
        ]],
      ],
      example: 'A hotel had paid for daily backups for three years. When the disk failed, all files had a size of 0 bytes, because the password of the database had been changed in the first month.',
      resources: {
        'github-docs': 'Look for the parts on automatic dependency updates and security alerts.',
        'owasp-top10': 'Read the entries on outdated components and on logging, and compare them with your care plan.',
        'nginx-docs': 'Look for the parts on access and error logs.',
      },
      exercises: [
        ['Write a backup script for your inbox with files and database, and restore it on another computer or in a container.', 'The restored inbox has the same number of enquiries, and you know the time in minutes that a stranger needs with your notes.'],
        ['Update an old project of yours over one major version of one package. Follow the five steps.', 'The notes of the package told you what would break, and your tests found it as well.', 'Search in the release notes for "breaking".'],
        ['Write a check that runs every five minutes, looks for a word on the page and reports only after two failures in a row.', 'Stopping the server for one check gives no alarm, stopping it for ten minutes gives exactly one.'],
        ['Practise an incident: a friend changes something in a copy of your site without telling you. Find out what it was.', 'You found the change with the help of Git, dates or logs, and wrote a report of one page.'],
      ],
      tools: ['git', 'nodejs', 'postgresql', 'docker-desktop'],
      otherTools: ['A task scheduler such as cron'],
      skills: ['Backup and restore', 'Monitoring', 'Incident handling'],
      quiz: [
        { q: 'A backup runs every night on the same server as the site. What is the largest weakness?', a: ['A failure or an attack on the server destroys the original and the copy', 'A backup at night misses the visitors who come during the day', 'The copies are in a format that only this server can read'], why: 'The copy must survive what hits the original. Orders since the last night can be lost too, but this is a smaller damage.' },
        { q: 'A contract promises 99.5% availability. How many hours of failure are allowed in a month of 30 days?', n: 3.6, tol: 0.01, unit: 'h', calc: '30 * 24 * 0.005', why: '720 hours x 0.005 = 3.6 hours. Say in the contract whether planned maintenance counts.' },
        { q: 'package.json contains "^2.3.0". Which version will npm never install for this entry?', a: ['3.0.0', '2.9.4', '2.3.1'], why: 'The sign ^ allows everything below the next first number. 3.0.0 may break your code, so you must allow it yourself.' },
        { q: 'You find foreign files on the site of a client. What do you do before you delete them?', a: ['Take the site offline and copy files and logs', 'Install all updates, so that the hole is closed first', 'Inform the visitors with a banner on the start page'], why: 'Without the copy, you cannot find the entrance any more. Updates change files and dates, and they come after the restore.' },
        { q: 'Your check asks every minute whether the server answers with 200. The shop still sold nothing for a day. How can that be?', a: ['The page loads, but the order form behind it fails for every customer', 'A server that answers with 200 cannot have an error', 'The check was so frequent that it blocked the customers'], why: 'Status 200 says only that a page was delivered. Check the way that earns the money, for example with a nightly test order.' },
      ],
      projects: ['client-site'],
      completion: ['You have restored one of your sites from a backup and noted the time', 'A check has woken you at least once with a real or a staged failure', 'You scored at least 70% in the assessment'],
      bridge: 'You can build and keep a site; now you need somebody who pays for it, and an agreement that both sides understand.',
      replaces: [],
    },
    {
      key: 'clients',
      title: 'Work with clients: price, contract, handover',
      why: 'Most failed web projects fail because of unclear agreements and late texts, and seldom because of code.',
      hours: 9,
      after: ['maintenance'],
      objectives: ['Find out the goal behind the wish for a website', 'Calculate an hourly rate and an estimate with its uncertainty', 'Write an offer that says what is not included', 'Hand over a site so that the client does not depend on you'],
      topics: ['First talk', 'Hourly rate', 'Estimates', 'Scope and changes', 'Contracts', 'Ownership and licences', 'Handover'],
      terms: {
        'Scope': 'The exact list of what will be delivered.',
        'Deposit': 'A part of the price that is paid before the work begins.',
        'Change request': 'A wish outside the agreed scope, with its own price and date.',
        'Acceptance': 'The moment when the client confirms that the agreed work is done.',
        'Licence': 'The permission to use the work of somebody else under certain conditions.',
        'Billable hour': 'An hour of work that a client pays for.',
      },
      lesson: [
        ['What should be different in six months?', [
          'A client says: "We need a modern website." Do not talk about technology yet. Ask what should be different in six months. Perhaps the reception wants half as many calls, or the owner wants orders from other cities. Now you have a goal that can be counted, and a reason to leave things out.',
          'Then ask who decides, who writes the texts, what exists already, when it must be ready and why. Ask openly for the range of the budget. If the goal needs a phone line and not a website, say so. A client you advised honestly comes back.',
        ]],
        ['The price of an hour', [
          'Nobody works eight paid hours a day. Offers, mails, learning, holidays and illness are not paid. Start from what you need in a year, add the costs of the business, set tax aside, and divide by the hours that you can really sell.',
          'The numbers are invented for one person. With 44 weeks and 20 paid hours per week, the rate is 1,591 rupees. If you divide by 2,080 hours, as an employee would, you get 673 and work at a loss. Replace each number with your own, and ask a tax adviser for the rules at your place.',
        ], { lang: 'javascript', code: `
const living = 90_000 * 12;
const business = 180_000; // computer, software, internet, insurance
const taxShare = 0.10;    // an assumption, not advice
const needed = (living + business) / (1 - taxShare);
const billable = 44 * 20;
console.log('needed per year:', needed);
console.log('billable hours: ', billable);
console.log('rate:', Math.round(needed / billable));
console.log('naive rate:', Math.round(needed / 2080));
` }],
        ['Estimate with a range', [
          'Split the work into pieces of at most two days. Give three numbers for each: if all goes well, normally, and if it goes badly. A usual formula weighs the normal case four times. The total here is 68 hours, while the sum of the bad cases is 119.',
          'Tell the client the range and what it depends on. "Between 60 and 85 hours, most of the uncertainty lies in the old product data" is more useful than "70 hours". After the project, compare each piece with the truth. Your own list of past errors becomes your best tool for the next offer.',
        ], { lang: 'javascript', code: `
const tasks = [
  ['Content and design', 12, 18, 35],
  ['Pages and theme', 14, 20, 32],
  ['Import of old products', 5, 12, 34],
  ['Tests and launch', 8, 12, 18],
];
let expected = 0;
let worst = 0;
for (const [name, good, normal, bad] of tasks) {
  const hours = (good + 4 * normal + bad) / 6;
  expected += hours;
  worst += bad;
  console.log(name.padEnd(24), hours.toFixed(1));
}
console.log('expected', Math.round(expected), 'worst', worst);
` }],
        ['The agreement on paper', [
          'Write down what you deliver, in numbers: five page types, two languages, two rounds of corrections. Write what is not included, such as texts, photos, mail setup and care. Add dates for both sides, because the project stops when the texts do not come. Split the payment, for example into deposit, design approval and acceptance.',
          'New wishes will arrive. Answer kindly: "Yes, this is possible. It costs 6 hours and moves the launch by three days. Shall I write it down?" State who receives which rights and when, and how either side can end the contract. Laws differ from country to country, so let a lawyer check your standard text once.',
        ]],
        ['Everything belongs to the client', [
          'Register domain, hosting and statistics accounts in the name of the client, and get your own access that they can remove. Developers who keep the domain "for simplicity" cause bitter disputes, and a business can lose its name. Fonts, photos and themes have licences. Keep a list with source, licence and proof for each.',
          'At the handover, the client receives the repository, a list of accounts, the guide for editors, the backup plan and an hour of training. Passwords travel through a password manager and never by mail. Then offer a care contract with clear limits. Ask for a reference while the client is happy.',
        ]],
      ],
      example: 'A caterer asked for "just a small shop as well" two weeks before the launch. The offer listed what was not included, so the shop became a second order after the launch and not an unpaid month.',
      resources: {
        'odin': 'Look for the part on getting hired, and use its advice for your portfolio.',
        'a11y-project': 'Take arguments from it for explaining accessibility to clients.',
        'github-docs': 'Read about transferring a repository and about licences.',
      },
      exercises: [
        ['Hold a first talk with a real or played client for 30 minutes. Ask questions for at least 20 of them.', 'You can write the goal in one sentence with a number and a date, and the other person agrees with it.'],
        ['Calculate your own rate with your own numbers. Then calculate it again with 10 and with 30 paid hours per week.', 'You have three rates and one sentence on which you would use in the first year, and why.', 'Your list of costs should include a new computer every few years.'],
        ['Write an offer of two pages for the talk from the first exercise, with scope, exclusions, dates, payments and the rule for changes.', 'A friend reads it and answers correctly: what is delivered, what is not, what happens with late texts?'],
        ['Answer three difficult mails: "It is only a small change", "My nephew does it for half", and "We pay when it brings customers".', 'Each answer is friendly, has at most six sentences, and contains a concrete offer or a clear no.'],
      ],
      tools: ['git', 'vscode'],
      otherTools: ['A password manager', 'A simple time tracker'],
      skills: ['Client communication', 'Estimating', 'Project handover'],
      quiz: [
        { q: 'You need 1,200,000 per year in total and can sell 800 hours. What hourly rate do you need?', n: 1500, tol: 0, unit: 'Rs', calc: '1200000 / 800', why: '1,200,000 / 800 = 1,500. If you sell only 600 hours, you would need 2,000. The number of paid hours matters as much as the costs.' },
        { q: 'A task takes 4 hours if all goes well, normally 7, and 22 if it goes badly. What does the weighted formula (good + 4 x normal + bad) / 6 give?', n: 9, tol: 0.01, unit: 'h', calc: '(4 + 4*7 + 22) / 6', why: '(4 + 28 + 22) / 6 = 9 hours. The result lies above the normal case, because bad surprises are larger than good ones.' },
        { q: 'In whose name should the domain of a client be registered?', a: ['In the name of the client, with access for you', 'In your name, so that you can renew it in time', 'In the name of the hosting company, because it runs the server'], why: 'The domain is a part of the business. If you fall ill or argue, the client must still be able to act. You can renew it with your own access as well.' },
        { q: 'During the work the client asks for a booking calendar that is not in the offer. What do you do?', a: ['Name the price and the new date, and start after a written yes', 'Build it quickly without a word, to keep the client happy', 'Refuse it, because the scope of a contract can never change'], why: 'Changes are normal, and they need a decision with known costs. Silent gifts lead to the next one, and to a late launch.' },
        { q: 'The texts of the client are three weeks late. What would have helped most?', a: ['A date for the texts in the contract, and what happens if it passes', 'A larger team of developers who can write faster', 'A design without any text, so that nothing is missing'], why: 'Content is a delivery by the client and needs a date like any other. Placeholder design hides the problem until the last week.' },
      ],
      projects: ['client-site'],
      completion: ['You have written an offer that a stranger understands', 'You know your hourly rate and can defend it', 'You scored at least 70% in the assessment'],
      bridge: 'Nothing is missing now except the real thing: one client, one site, from the first talk to the handover.',
      replaces: [],
    },
  ],
  projects: [
    {
      key: 'client-site',
      title: 'A complete site for a real client, from first talk to handover',
      hours: 60,
      problem: 'Find a small business, club or public body that needs a new site or a relaunch. Lead the whole project: goal, offer, design, building, data, tests, launch, training and four weeks of care.',
      useCase: 'This is the daily work of a freelancer or a small agency, and the strongest proof that you can carry responsibility.',
      skills: ['Client communication', 'Project planning', 'Full site development', 'Deployment', 'Backup and restore'],
      tools: ['figma', 'nodejs', 'postgresql', 'git', 'docker-desktop', 'vscode'],
      otherTools: ['A CMS where the client needs one', 'nginx or a managed host', 'Playwright', 'A password manager'],
      materials: 'One real client with written consent, or a friend who plays a strict client. A domain and hosting that the client pays and owns; for a played project use a free static or trial host. At least one function with a server and a database, such as enquiries or bookings.',
      requires: ['launch', 'maintenance', 'clients', 'testing', 'security'],
      steps: [
        ['Understand and offer', 'Hold the first talk and visit the place of work. Write the goal with a number, and an offer with scope, exclusions, range of hours and dates. Plan about 6 hours.'],
        ['Collect the inheritance', 'List old addresses, texts, photos, accounts, DNS records and contracts. Note who owns each of them, and what is missing.'],
        ['Design with real content', 'Sketch the three most important page types for phones, using real texts. Test them with three customers of the client before you write code.'],
        ['Decide on the technology', 'Write one page: static, CMS or own server, with reasons, cost over three years and the way out. Let the client sign the decision.'],
        ['Build in weekly steps', 'Show a working version on a protected staging site every week. Write down each new wish as a change with hours, also when you do it for free.'],
        ['Prove the quality', 'Automatic tests for the main way, keyboard and screen reader test, security headers, a budget for weight, and all languages checked by a reader.'],
        ['Launch', 'Rehearse on staging. Then follow your plan with redirects, DNS, certificate, form test and a condition for going back.'],
        ['Train and hand over', 'Let the client change three things without your help. Hand over accounts, guide, licences and the backup plan, and get the acceptance in writing.'],
        ['Care for four weeks', 'Run checks and backups, restore once as an exercise, read the 404 list and send a short report each week. At the end, compare the result with the goal.'],
      ],
      deliverables: ['The public site at its own domain or a public test address', 'Offer, decision paper and signed acceptance', 'The repository with tests and a passing workflow', 'The handover folder with accounts, guide, licences and backup plan', 'A case study of 2 to 3 pages with planned and real hours'],
      expected: 'The site reaches the agreed goal or shows honestly why not yet. The client edits it alone, no old address of importance leads to a 404, and a restore from the backup has been carried out.',
      rubric: [
        ['Goal and agreement', 20, 'A goal with a number and a date, clear exclusions, all changes recorded'],
        ['Quality of the site', 25, 'Main way tested in a browser, keyboard and screen reader pass, LCP below 2.5 seconds on the agreed profile'],
        ['Safe operation', 20, 'Redirects checked, headers set, backup restored, alarm tested'],
        ['Handover', 20, 'The client does three changes alone and owns every account'],
        ['Case study', 15, 'Planned and real hours for each part, two mistakes, and what you would do differently'],
      ],
      mistakes: ['The project waits for texts until the last week. Ask for the texts of one page in the first week, and see how long it takes.', 'Every wish is accepted silently. Look at your list of changes: if it is empty, you have not written them down.', 'After the launch, only you have the passwords. Let the client log in while you watch.', 'The first real use of the backup is the emergency. Restore it in week two.'],
      extensions: ['Offer a care contract with response times, and calculate its price', 'Repeat the measurement of the goal after six months, and add it to the case study'],
      documentation: 'A handover folder that another developer could take over: architecture on one page, setup, launch plan, care calendar, known limits.',
      portfolio: 'Publish the case study with the consent of the client: goal, three decisions, one problem, the result in numbers.',
      interview: 'Tell the story of one conflict, about scope, time or taste, and how it ended for both sides.',
      safety: 'Get written permission before you touch an existing site or its data. Take a backup before every change, and leave legal texts and tax questions to professionals.',
    },
  ],
};
