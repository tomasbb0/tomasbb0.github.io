/* The workflows of Loomstack (software) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-software.md.
   Check: node tools/test-cases.js software */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['software'] = {
    ticket_resolution: {
      about: [
        'A customer of Loomstack is stuck: a password, a new colleague without access, a workflow that has stopped. The request arrives by chat, email or the window inside the product. The specialist checks the account behind the message, then solves the problem, asks for more or hands it up.',
        'The customer has built daily work on the product, so a stopped step can mean unsent orders or unpaid people. And a quick answer copied from a help article can be right in general and harmful in this one workspace.'
      ],
      hand: [
        'Features depend on the plan. The recent activity can explain more than the message does: a settings change an hour earlier, or forty failed runs since breakfast.',
        'Search finds the article and three old tickets. Nothing marks which of them describes a screen that has since been redesigned.',
        'The log names the step that failed and when. Reading it means knowing which entries are noise, which takes a new specialist months.',
        'A reply that asks a question stops the clock until the customer answers, and by then the specialist has five other conversations open.',
        'The tag feeds the weekly report. A bug filed as a how-to question stays invisible until enough people have asked.'
      ],
      ai: [
        'It quotes help articles and reads the account. It works at 3 a.m. as well, but it cannot judge whether an article fits an unusual setup.',
        'Only actions on a short list: resend an invitation, add seats that a billing admin asked for. Releasing or deleting waiting runs is not on the list.',
        'The summary lists the question, the checks made and the answers given, so nobody makes the customer repeat them.',
        'Refunds, angry customers and anything with side effects outside Loomstack. These take as long as before, sometimes longer, because the easy part is already gone.',
        'Every Friday a sample of answers is read. A wrong one is traced to its article, which gets corrected, because patching the single reply would leave the next one wrong.'
      ],
      example: {
        title: 'The Resume button and 212 waiting orders',
        start: 'Arvid Jessen is the workspace admin at Rivelle Catering Supply. On Monday, November 9, Arvid writes that the workflow that emails purchase orders to suppliers has sent nothing since Friday evening. The kitchens need deliveries. How do they restart it?',
        hand: [
          { at: 'Mon Nov 9, 08:50', who: 'sh_customer', text: 'Writes in the chat that no purchase order has gone out since Friday.', doc: 'Support request' },
          { at: '09:05', who: 'sup_specialist', spent: 2, text: 'Opens the account: 40 seats, and the order workflow is paused.' },
          { at: '09:07', who: 'sup_specialist', spent: 3, text: 'Finds the article for this: reconnect the accounting system, then press Resume.' },
          { at: '09:10', who: 'sup_specialist', spent: 4, text: 'Reads the log. The connection expired Friday at 17:40, and 212 runs are waiting.' },
          { at: '09:14', who: 'sup_specialist', spent: 3, text: 'Sends the reconnect steps and asks, before anyone presses Resume, whether any of these orders went out another way.', doc: 'Resolution reply' },
          { at: '09:40', who: 'sh_customer', text: 'Arvid asks around: the buyers emailed 64 of them by hand on Friday night and Saturday.' },
          { at: '09:41', who: 'sup_specialist', spent: 2, text: 'Shows how to cancel those 64 and release the other 148, then tags the ticket as an expired connection.' }
        ],
        ai: [
          { at: 'Mon Nov 9, 08:50', who: 'ai', text: 'Answers at once: the accounting connection expired on Friday, and here is how to reconnect it.' },
          { at: '08:51', who: 'ai', text: 'Sees 212 waiting runs. It may not release them and passes the chat to a specialist.' },
          { at: '09:00', who: 'sup_specialist', spent: 3, text: 'Reads the summary and the queue, then asks whether any orders were sent by hand.' },
          { at: '09:25', who: 'sh_customer', text: 'Arvid reports that the buyers emailed 64 of them over the weekend.' },
          { at: '09:26', who: 'sup_specialist', spent: 2, text: 'Walks Arvid through cancelling those 64 before releasing the other 148.', doc: 'Resolution reply' },
          { at: 'Fri Nov 13, 14:00', who: 'sup_ops', spent: 1, text: 'Adds a warning to the article: check the waiting runs before you press Resume.' }
        ],
        decision: 'Arvid, not Loomstack, cancels the 64 and releases the 148. Resume would have run all 212, and suppliers would have delivered 64 orders of fresh food twice. Support can see the queue but cannot know which orders somebody has already phoned or emailed.',
        result: [
          ['First reply to Arvid', 'after 24 min', 'within a minute'],
          ['Queue sorted out with Arvid', '09:41', '09:26']
        ]
      },
      wrong: [
        { what: 'A customer follows the article and releases everything.', seen: 'Suppliers call about double deliveries.', then: 'Loomstack cannot call an email back. Support exports the list of runs so the customer can cancel order by order.' },
        { what: 'The agent counts a conversation as solved because the customer stopped typing.', seen: 'The same person writes again the next day, more annoyed.', then: 'Support operations counts repeat contacts against the automation rate and reads those chats first.' }
      ],
      words: [
        ['Waiting run', 'One pass of a workflow, such as a single order, held until its step can happen.'],
        ['Workspace', 'The separate area of one customer, with its users, workflows and settings.'],
        ['Accounting connection', 'The link through which Loomstack reads from and writes to the accounting system.'],
        ['Resolution rate', 'The share of conversations that end without a person having to step in.']
      ],
      real: [
        {
          who: 'Klarna',
          year: '2024 to 2025',
          went: 'mixed',
          did: 'This payments company put an AI assistant on its customer chat. After one month it reported two-thirds of chats handled by it, and errands done in under two minutes instead of 11.',
          result: 'In May 2025 its chief executive told Bloomberg that the cost drive had led to lower quality, and Klarna began recruiting human agents again.',
          by: 'Klarna, February 2024, and Entrepreneur on the Bloomberg interview, May 2025',
          kind: 'company',
          url: ['https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/', 'https://www.entrepreneur.com/business-news/klarna-ceo-reverses-course-by-hiring-more-humans-not-ai/491396']
        },
        {
          who: 'Cursor',
          year: '2025',
          went: 'badly',
          did: 'Users of this code editor were logged out when they switched machines. An AI support bot answering email told them this was expected under the subscription, a policy that did not exist.',
          result: 'A co-founder apologized publicly, one developer was refunded, and AI answers in email support are now labeled as such.',
          by: 'The Register, April 2025',
          kind: 'press',
          url: 'https://www.theregister.com/2025/04/18/cursor_ai_support_bot_lies/'
        }
      ]
    },

    bug_triage: {
      about: [
        'A customer says the product does something wrong. A technical support engineer has to make it happen again, find out how many others it hits and hand Engineering a report they can act on. The engineering manager then decides whether it goes out as a hotfix or waits its turn.',
        'An engineer who cannot trigger a bug sends it back, and the customer hears nothing for another week. A report filed as a copy of the wrong bug is worse: it looks handled, and nobody is working on it.'
      ],
      hand: [
        'The first message is often one line and a cropped screenshot. The workspace ID, the browser and what was expected instead arrive over several exchanges, sometimes days apart.',
        'The test workspace has tidy data, one time zone and few users. A bug that depends on the customer\'s own settings does not show until those are copied.',
        'Thousands of errors are logged every day. Finding the right one means matching account and minute, and a bug that computes a wrong result logs nothing at all.',
        'Customers describe the same fault in their own words. A search for "late" misses the ticket that says "wrong day".',
        'Severity is a judgment about damage: how many accounts, what breaks, whether there is a way around it. Engineers push back if it rests on one angry message.',
        'Without an owner the report sits in a shared queue. The specialist on the first line keeps asking for news, because customers keep asking them.'
      ],
      ai: [
        'It finds the errors recorded in the affected sessions. It can only match what left a trace.',
        'Suggested duplicates and owners are guesses from similar wording and similar traces. A wrong link moves the customer onto a bug whose fix will not help them.',
        'A drafted cause reads convincingly even when it starts from the wrong error. The test has to fail for the customer\'s reason before anyone trusts it.',
        'The engineer repeats the problem with the customer\'s own settings and counts who else has them. Without that, nothing goes to Engineering as confirmed.',
        'The manager weighs the harm against what the team would have to drop. A tool can propose a label, but it does not carry the release plan.'
      ],
      example: {
        title: 'Reminders from the day before',
        start: 'Aroha Rennick runs the office at Jellyfern Joinery in Auckland. Approval reminders, meant to go out on the morning a purchase is due, arrive one day early, and staff have begun to ignore them. Aroha reports it on Monday, October 12.',
        hand: [
          { at: 'Mon Oct 12, 09:00', who: 'sh_customer', text: 'Reports that reminders arrive a day before the due date.', doc: 'Customer bug report' },
          { at: '09:20', who: 'sup_tse', spent: 10, text: 'Asks for the workspace ID, a screenshot of one reminder and the due date it belongs to.' },
          { at: 'Tue Oct 13, 08:30', who: 'sup_tse', spent: 25, text: 'Cannot reproduce it until the test workspace is switched to Auckland time. Then the reminder comes a day early.' },
          { at: '08:55', who: 'sup_tse', spent: 10, text: 'Searches the logs. The early reminders left no error.' },
          { at: '09:05', who: 'sup_tse', spent: 10, text: 'Finds a known reminder bug in the tracker and rules it out: that one makes messages late.' },
          { at: '09:15', who: 'sup_tse', spent: 12, text: 'Writes it up: the due date is turned into UTC and loses a day east of London.', doc: 'Bug report' },
          { at: '09:27', who: 'sup_tse', spent: 8, text: 'Asks the engineering manager for an owner and tells Aroha what has been found.' }
        ],
        ai: [
          { at: 'Mon Oct 12, 09:00', who: 'sh_customer', text: 'Sends the same report about early reminders.', doc: 'Customer bug report' },
          { at: '09:02', who: 'ai', text: 'Suggests a duplicate: a timeout in the reminder service, 2,300 errors this week, 14 tickets already linked.' },
          { at: '09:20', who: 'sup_tse', spent: 5, text: 'Opens the suggestion. A timeout delays a message and cannot send it early. Rejects the link.' },
          { at: '09:25', who: 'sup_tse', spent: 15, text: 'Sets the test workspace to Auckland time and gets the early reminder.' },
          { at: '09:40', who: 'sup_tse', spent: 7, text: 'Rewrites the drafted cause and adds 118 workspaces with time zones east of London.', doc: 'Bug report' },
          { at: '10:30', who: 'eng_mgr', spent: 3, text: 'Makes it a hotfix and assigns it.', doc: 'Bug assignment' }
        ],
        decision: 'The report is filed as a new bug and fixed ahead of planned work. The suggested duplicate was a real bug in the same feature, with many users, so the link looked safe. But its fix would have closed Aroha\'s ticket and left every reminder in Auckland a day early.',
        result: [
          ['Report with steps written', 'Tue 09:15', 'Mon 09:40'],
          ['From report to real cause', 'about 24 hours', '40 min']
        ]
      },
      wrong: [
        { what: 'A report is closed as "cannot reproduce" although it is real.', seen: 'A second and third customer describe it, months apart.', then: 'The engineer reopens all of them together and asks for the settings they share.' },
        { what: 'The fix ships and nobody tells the customer.', seen: 'At renewal the customer still lists the bug as open and has built a workaround by hand.', then: 'Closing a bug creates a task to notify every linked ticket and to ask for confirmation.' }
      ],
      words: [
        ['Reproduce', 'To make a fault happen again on purpose, with known steps.'],
        ['Stack trace', 'The list of code lines that were running when an error occurred.'],
        ['Duplicate', 'A report of a bug that is already on record.'],
        ['Hotfix', 'A small fix released at once, outside the normal schedule.']
      ],
      real: [
        {
          who: 'Apple',
          year: '2019',
          went: 'badly',
          did: 'A 14-year-old and a parent tried to tell this iPhone maker that a FaceTime call let the caller listen before anyone answered. The reporting process stood in the way.',
          result: 'Apple switched Group FaceTime off only once the flaw was widely known, then said it would improve how such reports are received and escalated. The parent had posted about it on 20 January.',
          by: 'TidBITS, February 2019, with Apple\'s own statement',
          kind: 'press',
          url: 'https://tidbits.com/2019/02/01/apple-fixes-group-facetime-bug-promises-to-improve-bug-reporting-process/'
        },
        {
          who: 'Mozilla',
          year: '2019',
          went: 'well',
          did: 'The maker of the Firefox browser trained a model on two decades of bugs to assign each new report to a product area. It acts only above a 60% confidence threshold.',
          result: 'About 350 bugs were routed after the end of February 2019, and developers acted on them in a median of two days. Assigning by hand had taken around a week on average.',
          by: 'Mozilla, on its own engineering blog, April 2019',
          kind: 'company',
          url: 'https://hacks.mozilla.org/2019/04/teaching-machines-to-triage-firefox-bugs/'
        }
      ]
    },

    quality_coaching: {
      about: [
        'Each week somebody reads conversations that are already closed and asks whether the customer got a correct answer, in a decent tone, with a clear next step. The scores go on a scorecard, one or two examples are talked through with the specialist, and recurring mistakes reach the director monthly.',
        'Nobody else reads an answer after it is sent. A wrong habit, like promising a date or sharing what should not be shared, spreads by copy and paste. An unfair score teaches people to please the form instead of the customer.'
      ],
      hand: [
        'Five at random, plus every conversation the customer rated badly. Thousands of others are never opened, including wrong answers that the customer was happy with.',
        'Accuracy takes longest: the reviewer has to open the account and check what was true that day. Tone is scored in seconds and argued about for longer.',
        'Feedback works with the exact sentence in front of both. "Be clearer" changes nothing. A specialist who disagrees sends the score back with a reason.',
        'Two reviewers can score one chat twenty points apart. The session settles what the rubric meant, and the wording is changed or it happens again.',
        'Averages hide the single bad answer. A team at 91 can still have one habit that will end in a serious complaint.'
      ],
      ai: [
        'Each score quotes the sentence it rests on. The machine judges against the rubric as written, so a gap in the rubric becomes a gap in every score.',
        'The order of the list decides what a person sees. A confident, friendly wrong answer can score high and sink to the bottom.',
        'The manager can overturn any score and says why. Without that, a specialist who did the right thing is marked down by a rule nobody checked.',
        'The talk stays between two people. The manager picks examples the specialist can learn from, not simply the two lowest numbers.',
        'The trend is built only from scores a person has checked or sampled, and says which were which.'
      ],
      example: {
        title: 'The one star that was the right answer',
        start: 'Jonah Askew, a dispatcher at Rookmere Haulage, asked in chat for the sign-in history of a colleague. Jonah is not an admin. A specialist refused and pointed to the admin, and Jonah rated the chat one star. It comes up for review on Monday, November 16.',
        hand: [
          { at: 'Mon Nov 16, 09:00', who: 'sup_mgr', spent: 0.25, text: 'Draws five closed chats at random and adds the one-star chat with Jonah.', doc: 'Review sample' },
          { at: '09:15', who: 'sup_mgr', spent: 1, text: 'Reads and scores all six. The rubric line "solved the request" gives the refusal zero points, so it lands at 58.' },
          { at: '10:15', who: 'sup_mgr', spent: 0.5, text: 'Overrides the line: refusing was correct. Writes that the next step could have named the admin.', doc: 'Quality scorecard' },
          { at: '14:00', who: 'sup_mgr', spent: 0.5, text: 'Talks it through with the specialist.' },
          { at: 'Wed Nov 18, 10:00', who: 'sup_mgr', spent: 0.5, text: 'In calibration another reviewer would have kept the 58. They agree to reword the line.', doc: 'Rubric change proposal' },
          { at: 'Tue Dec 1, 11:00', who: 'sup_mgr', spent: 0.25, text: 'Reports the averages and the rubric change to the director.', doc: 'Monthly quality report' }
        ],
        ai: [
          { at: 'Mon Nov 16, 06:00', who: 'ai', text: 'Scores all 1,140 conversations closed last week and puts Jonah\'s 58 near the top of the list.' },
          { at: '09:00', who: 'sup_mgr', spent: 0.5, text: 'Reads the flagged chats and overturns the 58: a colleague\'s sign-ins go only to an admin.' },
          { at: '09:30', who: 'sup_mgr', spent: 0.25, text: 'Searches all 1,140 for the same request. Three other specialists sent the history. They scored 91, 94 and 96.' },
          { at: '09:45', who: 'sup_mgr', spent: 0.5, text: 'Talks with all three, starting with the friendliest of those chats.', doc: 'Quality scorecard' },
          { at: '10:30', who: 'sup_mgr', spent: 0.25, text: 'Proposes a rubric line that fails any release of account data to a non-admin.', doc: 'Rubric change proposal' },
          { at: 'Tue Dec 1, 06:00', who: 'ai', text: 'Drafts the monthly trend from the checked scores.', doc: 'Monthly quality report' }
        ],
        decision: 'The refusal is scored as correct and becomes the model answer. The three friendly chats fail, and the admins of those workspaces are told what was sent. The customers were pleased, which is exactly why no rating and no low score had brought any of them up.',
        result: [
          ['Conversations scored', '6', '1,140'],
          ['Data releases found', 'none', '3']
        ]
      },
      wrong: [
        { what: 'Specialists write for the score.', seen: 'Every reply ends with the same cheerful next step, whether there is one or not.', then: 'The manager removes points that reward a phrase and scores whether the step was real.' },
        { what: 'Scores are used for pay or ranking before anyone trusts them.', seen: 'Score review requests pile up and specialists avoid hard cases.', then: 'Only checked scores count, and hard queues are compared with each other.' }
      ],
      words: [
        ['Rubric', 'The list of points a conversation is scored on, with what each is worth.'],
        ['Calibration', 'Reviewers score the same conversations and settle why their numbers differ.'],
        ['Scorecard', 'One reviewed conversation with its points, the sentences behind them and one thing to change.'],
        ['Admin', 'The person at the customer who controls users, rights and account data.']
      ],
      real: [
        {
          who: 'Canada Revenue Agency',
          year: '2017',
          went: 'badly',
          did: 'The tax agency of Canada checked the answers of its call center agents with its own quality program, which reported 6% inaccurate responses for 2016.',
          result: 'The Auditor General tested the lines and found wrong answers almost 30% of the time. The audit said the internal tests were not effective or independent, so their results were unreliable.',
          by: 'A committee of Canada\'s House of Commons, reporting the Auditor General\'s 2017 audit',
          kind: 'audit',
          url: 'https://www.ourcommons.ca/DocumentViewer/en/42-1/PACP/report-41/page-18'
        }
      ]
    },

    outbound_prospecting: {
      about: [
        'A sales development representative gets a list of companies that look like good buyers. For each one they find a person with the problem, learn enough to say something relevant, write, call, and hand a booked meeting to an account executive.',
        'Most cold email gets no answer, so volume is tempting. But a sloppy message costs more than silence: it reaches somebody who asked not to be contacted, offers a product they already pay for, or burns the one person who could have bought.'
      ],
      hand: [
        'The list says which companies fit on paper. Who inside one feels the problem is a guess from job titles, and titles often mislead.',
        'News and job ads show what a company is wrestling with. An ad that names the tools in use is worth more than any press release.',
        'A guessed address that bounces hurts the sender\'s reputation, so each one is checked. Direct phone numbers are the hardest to find.',
        'One problem, two or three sentences, one question. A message that praises the company and then lists features is deleted.',
        'Most sequences end without a reply. Every touch goes into the CRM, or a colleague writes to the same person next week.',
        'The note carries the words the prospect used. If it only says "interested in automation", the account executive asks the same questions again and the buyer notices.'
      ],
      ai: [
        'The score rewards signals such as visits to the pricing page. It cannot tell a shopper from a user checking what more seats cost.',
        'Records come from bought databases and public profiles, and go stale when people move. Some contacts may not lawfully be used at all.',
        'The draft sounds informed because it quotes real facts. What those facts mean for this account is beyond it.',
        'The representative reads each top account before anything leaves under their name. What the CRM files under another company has to be looked up by a person.',
        'A person asks, listens and decides whether there is a real problem worth a meeting.'
      ],
      example: {
        title: 'The hottest lead was already paying',
        start: 'Ravensholt Freight scores 92 of 100 on the new target list: nine visits to the pricing page in two weeks and a job ad for a process coordinator. Joanna Reyl runs operations there. The representative starts on Monday, October 19.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'sales_sdr', spent: 3, text: 'Takes Ravensholt from the list and finds Joanna Reyl.', doc: 'Target account list' },
          { at: '09:03', who: 'sales_sdr', spent: 6, text: 'Reads the job ad. It asks for experience with Loomstack.' },
          { at: '09:09', who: 'sales_sdr', spent: 2, text: 'Verifies Joanna\'s email address.' },
          { at: '09:11', who: 'sales_sdr', spent: 5, text: 'Finds no Ravensholt account, then a parent company, Amberquill Group, with 260 seats. Writes as the current supplier and asks whether Ravensholt needs seats of its own.', doc: 'Cold outreach email' },
          { at: 'Thu Oct 22, 10:00', who: 'sales_sdr', spent: 6, text: 'Calls. Joanna\'s team borrows logins from the parent and needs about 80 of its own.' },
          { at: 'Fri Oct 23, 09:15', who: 'sh_prospect', text: 'Joanna accepts a 30-minute call and names the group\'s IT lead.', doc: 'Meeting acceptance' },
          { at: '09:30', who: 'sales_sdr', spent: 3, text: 'Books it and writes the note: part of Amberquill, renewal in March, no price talk before the account team agrees.', doc: 'Meeting handoff note' }
        ],
        ai: [
          { at: 'Mon Oct 19, 06:00', who: 'ai', text: 'Scores Ravensholt 92 and finds Joanna, the email address and the tools in use. One of them is Loomstack.' },
          { at: '06:05', who: 'ai', text: 'Drafts an email offering to replace the current workflow tool.' },
          { at: '09:00', who: 'sales_sdr', spent: 2, text: 'Reads the draft and stops: it offers to replace our own product.' },
          { at: '09:02', who: 'sales_sdr', spent: 2, text: 'Looks up the parent, Amberquill Group, and its 260 seats. Rewrites the email.', doc: 'Cold outreach email' },
          { at: 'Thu Oct 22, 10:00', who: 'sales_sdr', spent: 4, text: 'Calls Joanna, who says the team needs about 80 seats of its own.' },
          { at: 'Fri Oct 23, 09:15', who: 'sh_prospect', text: 'Joanna accepts and names the IT lead.', doc: 'Meeting acceptance' },
          { at: '09:30', who: 'sales_sdr', spent: 2, text: 'Checks the drafted note and adds the March renewal and the hold on price talk.', doc: 'Meeting handoff note' }
        ],
        decision: 'Joanna is approached as part of an existing customer. A pitch to replace their own tool would have told Amberquill that Loomstack does not know who its customers are, five months before a renewal of €93,600 a year. What looked like a new buyer was a user who needed more seats.',
        result: [
          ['First email leaves', 'Mon 09:16', 'Mon 09:04'],
          ['Meeting with Joanna', 'booked Friday', 'booked Friday']
        ]
      },
      wrong: [
        { what: 'Two representatives write to the same person in one week.', seen: 'The prospect forwards both emails and asks who to answer.', then: 'Revenue operations assigns each account one owner and merges duplicate records.' },
        { what: 'A sequence keeps running after somebody has said no.', seen: 'An angry reply, or a spam report that drags down delivery for everyone.', then: 'An opt-out stops every sequence for that address, including ones loaded later.' }
      ],
      words: [
        ['Sequence', 'A planned series of emails and calls that stops when somebody replies.'],
        ['Ideal customer profile', 'The kind of company that tends to buy and stay.'],
        ['Buying signal', 'Something observable that suggests a company may be looking, such as a job ad.'],
        ['Enrichment', 'Adding role, address, tools and news to a bare name from outside sources.']
      ],
      real: [
        {
          who: 'KASPR',
          year: '2024',
          went: 'badly',
          did: 'This company sold a browser extension that gives paying customers the contact details of people on LinkedIn, drawn from a database of about 160 million contacts, often used for sales prospecting.',
          result: 'After many complaints from people who had been approached, the French privacy regulator fined it €240,000, among other things for collecting details of people who had limited who could see them.',
          by: 'European Data Protection Board, on the CNIL decision of December 2024',
          kind: 'regulator',
          url: 'https://www.edpb.europa.eu/news/data-scraping-french-supervisory-authority-fined-kaspr-eu240-000_en'
        }
      ]
    },

    demo_proposal: {
      about: [
        'A buyer has seen the product and asked for numbers. The account executive sends a recap, prices seats and term, writes down what Loomstack will deliver, gets any unusual discount approved and chases the signature.',
        'The buyer compares the recap with what they remember hearing, and the signed order form binds both sides. A promise made in the heat of a call, repeated in writing, becomes something the implementation team has to deliver or explain.'
      ],
      hand: [
        'From memory, often after the next call. What the buyer stressed gets lost, and hopeful guesses slip into the CRM as facts.',
        'The recap answers the open questions and names who does what by when. An answer not yet checked with anyone reads exactly like a checked one.',
        'Seats times price times term, plus services. Any discount outside the standard table waits for approval, sometimes for days at quarter end.',
        'Mostly copied from the last proposal. Old scope lines and another customer\'s name are the usual leftovers.',
        'Procurement asks for security answers, a changed payment term, a different signer. Each round restarts somebody\'s queue.'
      ],
      ai: [
        'The transcript records every answer, the wrong ones too. Nothing in it marks which ones were true.',
        'The draft arrives while the call is fresh and lists open questions. It turns a casual "sure" into a clean, confident sentence.',
        'Price book and discount rules produce the arithmetic. Scope is assembled from what was discussed, not from what the product can do today.',
        'The account executive reads the scope against the product, asks a solutions engineer where unsure, and only then puts their name to it.',
        'A discount outside the table waits for a manager, who weighs it against what other customers of that size pay.'
      ],
      example: {
        title: 'One yes on the call, copied into the contract',
        start: 'Renske Aalders, operations director of Arrowby Care Homes, wants 90 seats to approve staff overtime, €32,400 a year. On the call on Tuesday, November 3, Renske asks whether approved hours go into payroll. The account executive says yes.',
        hand: [
          { at: 'Tue Nov 3, 14:00', who: 'sales_ae', spent: 0.4, text: 'Writes the call notes from memory, including "payroll: yes".' },
          { at: '14:30', who: 'sales_ae', spent: 0.5, text: 'Sends the recap. It says approved hours flow into Arrowby\'s payroll system.' },
          { at: 'Wed Nov 4, 09:00', who: 'sales_ae', spent: 0.5, text: 'Prices 90 seats at €30 a month, no discount.' },
          { at: '10:00', who: 'sales_ae', spent: 0.7, text: 'Writing the scope, asks a solutions engineer, who says the connector only reads from that payroll system.', doc: 'Demo brief' },
          { at: '14:00', who: 'sales_ae', spent: 0.4, text: 'Takes back the sentence in the recap, offers a weekly export file and sends the proposal.', doc: 'Proposal and quote' },
          { at: 'Mon Nov 9, 10:00', who: 'sh_prospect', text: 'Renske signs after asking the payroll clerk whether a file will do.', doc: 'Signed order form' }
        ],
        ai: [
          { at: 'Tue Nov 3, 14:00', who: 'ai', text: 'Transcribes the call and updates the CRM.' },
          { at: '14:05', who: 'ai', text: 'Drafts recap and proposal. The scope reads: approved overtime is written into payroll automatically.' },
          { at: '15:00', who: 'sales_ae', spent: 0.3, text: 'Checks the draft and stops at that line. Asks a solutions engineer.' },
          { at: '15:30', who: 'sales_se', spent: 0.2, text: 'Confirms the connector reads pay data but cannot write hours back.' },
          { at: '15:45', who: 'sales_ae', spent: 0.3, text: 'Replaces the line with a weekly export file, tells Renske plainly and sends.', doc: 'Proposal and quote' },
          { at: 'Thu Nov 5, 10:00', who: 'sh_prospect', text: 'Renske signs the order form.', doc: 'Signed order form' },
          { at: '10:30', who: 'sales_ae', spent: 0.1, text: 'Passes the signed order to Finance.', doc: 'Booking notice' }
        ],
        decision: 'The sentence comes out and the price stays. A discount would not have made the connector write anything, and a signed scope line that cannot be built ends in a refund or a dispute. A weekly file costs the payroll clerk ten minutes, and Renske could decide with that in view.',
        result: [
          ['Proposal reaches Renske', 'Wed afternoon', 'Tue afternoon'],
          ['Wrong promise sent in writing', 'once, then withdrawn', 'none']
        ]
      },
      wrong: [
        { what: 'A discount promised aloud never reaches the quote.', seen: 'Procurement returns the order form with a lower number and the date of the call.', then: 'The sales manager listens to the recording and decides whether to honor it.' },
        { what: 'The handoff leaves out what was promised.', seen: 'At kickoff the customer asks for something nobody in the rollout has heard of.', then: 'Implementation reads the call record, and Sales joins the next meeting to agree what was meant.' }
      ],
      words: [
        ['Order form', 'The short contract a buyer signs, with seats, price, term and scope.'],
        ['Scope', 'The written list of what will be delivered, and by implication what will not.'],
        ['Price book', 'The official list of prices and permitted discounts.'],
        ['Procurement', 'The buyer\'s purchasing team, which checks terms before anything is signed.']
      ],
      real: [
        {
          who: 'BSkyB and EDS',
          year: '2010',
          went: 'badly',
          did: 'The British broadcaster BSkyB hired the IT supplier EDS to build a customer system for £48m. The High Court found that EDS had fraudulently claimed during the sale that it would be delivered on time and budget.',
          result: 'The contract capped liability at £30m, but the cap did not cover fraud. The two settled for £318 million in June 2010.',
          by: 'Out-Law, the news service of the law firm Pinsent Masons, June 2010',
          kind: 'press',
          url: 'https://www.pinsentmasons.com/out-law/news/bskyb-and-eds-settle-it-dispute-for-318-million'
        }
      ]
    },

    forecast: {
      about: [
        'Once a week Sales says what it expects to sign this quarter. Account executives update each open deal, managers test the dates and amounts, and the VP of Sales commits one number that Finance builds its revenue and cash plan on.',
        'A number that is too high leads to hiring and spending against money that does not arrive. One that is too low holds them back for no reason. In both cases the next forecast is believed less.'
      ],
      hand: [
        'Some updates come the night before, and each seller fills the fields differently. One person\'s "next step" is a meeting with a date, another\'s is "follow up".',
        'The manager asks who signs, when the budget was approved and what happens if the date slips. Answers are often what the champion said, passed on.',
        'Commit holds the deals Sales is prepared to be held to, best case adds those that could still land. One formula error moves a large deal unnoticed.',
        'Every change needs a reason: slipped, shrunk, grown, lost. Reconstructing last week is slow when the CRM keeps only the latest value.',
        'The call turns to the two or three largest deals. Small ones are accepted as typed, although together they can decide the quarter.'
      ],
      ai: [
        'Stages, contacts and next steps are filled from calls and emails. What was said in a hallway or a text message is missing.',
        'The score measures activity: replies, meetings, people attending. A buyer who is busy with you can still have no power to sign.',
        'Totals and changes are ready before the week starts. The draft explains what moved, not why a buyer hesitates.',
        'Flags are where the manager begins, not where they stop. A large deal in commit is questioned even when its score is high.',
        'The number carries a person\'s name, because Finance will ask that person about the gap.'
      ],
      example: {
        title: 'Fourteen emails and no signature date',
        start: 'On Monday, November 30, Jaspery Cold Storage is in commit: €90,000 a year for 250 seats, closing December 18. Annika Rosell, who runs operations, loves the product. The quarter\'s commit stands at €640,000 against a target of €600,000.',
        hand: [
          { at: 'Mon Nov 30, 08:30', who: 'sales_revops', spent: 0.5, text: 'Asks every account executive for stage, amount, close date and next step.' },
          { at: '10:00', who: 'sales_ae', spent: 0.5, text: 'Leaves Jaspery in commit: "verbal yes from Annika".', doc: 'Deal update' },
          { at: '11:00', who: 'sales_mgr', spent: 1.5, text: 'Goes through the deals one by one and asks who signs Jaspery. It is the finance chief, Anders Rooke, whom nobody has met.' },
          { at: '14:00', who: 'sales_revops', spent: 1, text: 'Rolls up commit and best case in the spreadsheet.', doc: 'Pipeline snapshot' },
          { at: '15:00', who: 'sales_revops', spent: 0.75, text: 'Lists every deal that moved since last week, with a reason.' },
          { at: 'Tue Dec 1, 09:00', who: 'sh_prospect', text: 'Annika answers that anything above €50,000 goes to the board, which meets on January 14.' },
          { at: '14:00', who: 'sales_head', spent: 0.75, text: 'Moves Jaspery to best case and commits €550,000.', doc: 'Commit forecast' }
        ],
        ai: [
          { at: 'Mon Nov 30, 06:00', who: 'ai', text: 'Updates the deals and scores Jaspery 91: fourteen emails, six calls, four people engaged.' },
          { at: '06:10', who: 'ai', text: 'Rolls up €640,000 commit and lists the changes since last week.' },
          { at: '09:00', who: 'sales_mgr', spent: 0.75, text: 'Questions the flagged deals and lowers two close dates.' },
          { at: '09:45', who: 'sales_mgr', spent: 0.25, text: 'Opens Jaspery although it is green. All four people report to Annika. None can sign.' },
          { at: '11:00', who: 'sales_ae', spent: 0.25, text: 'Asks Annika what Anders needs before December 18.' },
          { at: 'Tue Dec 1, 09:00', who: 'sh_prospect', text: 'Annika writes that the board decides such sums, on January 14.' },
          { at: '10:00', who: 'sales_mgr', spent: 0.25, text: 'Moves the deal to best case, dated January.' },
          { at: '14:00', who: 'sales_head', spent: 0.5, text: 'Commits €550,000 and tells the revenue chief why it dropped.', doc: 'Commit forecast' }
        ],
        decision: 'The VP commits €550,000, which is €50,000 under target, instead of €640,000 that needed a signature no one could give before January. The deal is not weaker: Annika still wants it. Only its date was wrong, and a date is what a forecast promises.',
        result: [
          ['Commit sent on Tuesday', '€550,000', '€550,000'],
          ['First roll-up to look at', 'Monday afternoon', 'Monday 06:10']
        ]
      },
      wrong: [
        { what: 'Deals are pushed into commit to reach a wanted total.', seen: 'The same ones slip quarter after quarter, always in the last week.', then: 'Commit requires named evidence: a signer met, a budget confirmed, a date the buyer wrote down.' },
        { what: 'A representative holds a sure deal back to start next quarter strong.', seen: 'A large order is signed in the first days of January and was in no forecast.', then: 'The manager compares what was called with what closed, person by person.' }
      ],
      words: [
        ['Commit', 'The total Sales promises to sign within the quarter.'],
        ['Best case', 'Commit plus the deals that could land if things go well.'],
        ['Close date', 'The day the order form is expected to be signed.'],
        ['Champion', 'The person inside the buying company who argues for the purchase.']
      ],
      real: [
        {
          who: 'Sonus Networks',
          year: '2015',
          went: 'badly',
          did: 'The US securities regulator found that this cloud communications company had pulled deals forward into late 2014, then stood by a first quarter estimate of $74 million that included forecast sales reclassified under pressure from its sales chief.',
          result: 'Seven days before the quarter closed it cut the estimate to $47 to $50 million, and the stock fell over 33%. It paid $1.9 million to settle, without admitting or denying the findings.',
          by: 'U.S. Securities and Exchange Commission, press release of August 2018',
          kind: 'regulator',
          url: 'https://www.sec.gov/news/press-release/2018-150'
        }
      ]
    },

    content_production: {
      about: [
        'The calendar says an article is due. A content marketer finds out what readers search for, gets the point from somebody who knows, writes, and cuts the piece into email, social posts and a page for sales. Product marketing decides which claims about the product may go out, and a customer signs off their own words and figures.',
        'One piece fills more than a working day, so dates slip. The worse risk is a sentence that is wrong: it is copied into five versions, account executives send it to prospects, and the customer who was quoted gets the calls about it.'
      ],
      hand: [
        'Search terms, the first ten results, what competitors claim. The trap is rewriting what already ranks, which gives readers no reason to choose this page.',
        'Half an hour with someone who has done it. The best sentence usually comes after the prepared questions, when they say what still goes wrong.',
        'The longest step. Every number needs an owner: a product claim goes to product marketing, a customer figure back to the customer.',
        'The request names the size of every image and the one chart that matters. Then the text waits until the designer is free.',
        'The same point in three lengths. A short version loses the conditions first, and "for small invoices" is the first phrase to go.',
        'It goes live in the CMS, and a month later come visits, demo requests, search position. A page that gets visits and no requests is rewritten or dropped, if anybody finds time.'
      ],
      ai: [
        'It summarizes search data and competitor pages in minutes. It reports what others say, so their mistakes arrive as facts unless somebody checks the source.',
        'It writes from the brief, the expert notes and approved case studies. A figure in an approved file looks settled to it, whatever the figure was measured on.',
        'Images, charts and short versions come from the draft. Every one repeats the draft, so a correction has to run through all of them again.',
        'The marketer adds the argument and the examples, then traces each number to its origin. This takes most of the remaining hours.',
        'Product marketing reads every claim against what the product does today on the plan the reader would buy. The machine may not release a claim.'
      ],
      example: {
        title: 'Six days to one, for which invoices?',
        start: 'Loomstack owes its calendar an article on faster invoice approval. The proof is Lumbrook Foods, whose operations lead Elin Zaremba approved a case study line in June: approval time fell from six days to one. The headline is built on it. But one day for what?',
        hand: [
          { at: 'Mon Sep 14, 09:00', who: 'mkt_content', spent: 1.5, text: 'Reads the brief, checks search terms and five competitor pages.', doc: 'Content brief' },
          { at: 'Tue Sep 15, 10:00', who: 'mkt_content', spent: 1.5, text: 'Calls Elin, who says: "One day is the small ones. All of them together, more like three and a half."' },
          { at: 'Wed Sep 16, 09:00', who: 'mkt_content', spent: 3, text: 'Writes and edits the article with both figures.' },
          { at: 'Thu Sep 17, 09:30', who: 'mkt_content', spent: 0.5, text: 'Asks for a cover image and a chart of the two figures.', doc: 'Design request' },
          { at: 'Fri Sep 18, 11:00', who: 'sh_customer', text: 'Elin signs the new wording and the chart.', doc: 'Customer quote approval' },
          { at: '14:00', who: 'mkt_pmm', spent: 0.5, text: 'Checks the product claims and releases them.' },
          { at: 'Tue Sep 22, 09:00', who: 'mkt_content', spent: 1.5, text: 'Cuts the email, the social posts and the sales page, keeping both figures.' },
          { at: 'Wed Sep 23, 10:00', who: 'mkt_content', spent: 0.25, text: 'Publishes in the CMS.' },
          { at: 'Fri Oct 23, 10:00', who: 'mkt_content', spent: 0.25, text: 'Reports visits and demo requests for the first month.' }
        ],
        ai: [
          { at: 'Mon Sep 14, 09:00', who: 'ai', text: 'Summarizes search data and competitor pages into a brief.' },
          { at: '09:10', who: 'ai', text: 'Drafts the article, headline "Six days down to one", from the approved case study.' },
          { at: '09:20', who: 'ai', text: 'Makes the chart, the email, four social posts and the sales page, all with that line.' },
          { at: '10:00', who: 'mkt_content', spent: 1, text: 'Adds the argument and two examples from support calls.' },
          { at: '14:00', who: 'mkt_content', spent: 0.5, text: 'Opens the June export: the one day covers invoices under €5,000 only. Writes to Elin.' },
          { at: 'Tue Sep 15, 09:30', who: 'mkt_content', spent: 1, text: 'Gets three and a half days for all invoices and corrects every version.' },
          { at: '14:00', who: 'sh_customer', text: 'Elin approves both figures, side by side.', doc: 'Customer quote approval' },
          { at: 'Wed Sep 16, 10:00', who: 'mkt_pmm', spent: 0.5, text: 'Releases the product claims.' },
          { at: '11:00', who: 'mkt_content', spent: 0.5, text: 'Publishes and sets the date for the month-later report.' }
        ],
        decision: 'The article says six days to three and a half, and one day for invoices under €5,000. Elin\'s approval in June made the old line look checked. A finance reader would have taken one day to mean every invoice. The smaller figure is one Lumbrook can defend when somebody calls them.',
        result: [
          ['Article published', 'Wed Sep 23', 'Wed Sep 16'],
          ['Figure in the headline', '6 days to 3.5', '6 days to 3.5']
        ]
      },
      wrong: [
        { what: 'A claim describes a feature that only the highest plan has.', seen: 'A prospect asks for it in a demo, after reading the page.', then: 'Product marketing adds the plan name, and the old email and sales page are withdrawn too.' },
        { what: 'Ten fluent articles go up that say what every competitor says.', seen: 'Search traffic stays flat and nobody requests a demo from them.', then: 'Pieces without an interview, an example or own data are cut from the calendar.' }
      ],
      words: [
        ['Content brief', 'One page saying who the piece is for, its message and the allowed claims.'],
        ['Claim', 'A statement about what the product does or what a customer achieved.'],
        ['Search term', 'The words a reader types into a search engine to find an answer.'],
        ['Case study', 'A customer\'s story with figures, published only after the customer approves it.']
      ],
      real: [
        {
          who: 'HubSpot',
          year: '2025',
          went: 'mixed',
          did: 'The blog team of this American marketing software company moved to drafting with AI in June 2025. Before that, a first draft had taken around five to seven hours.',
          result: 'Drafting got faster, but the number of posts stayed about the same. Invented statistics and wrong quotes made fact-checking a separate step of about 30 to 60 minutes.',
          by: 'The team\'s content manager, on the HubSpot blog',
          kind: 'company',
          url: 'https://blog.hubspot.com/marketing/how-ai-changed-our-editorial-process'
        },
        {
          who: 'CNET',
          year: '2023',
          went: 'badly',
          did: 'This American technology news site published explainers on money topics written with an in-house AI tool, each meant to be checked by an editor.',
          result: 'After errors came to light, it audited them: 41 of the 77 articles got corrections, some for phrases that were not entirely original. It paused the tool.',
          by: 'Engadget, on CNET\'s own audit, January 2023',
          kind: 'press',
          url: 'https://www.engadget.com/cnet-corrected-41-of-its-77-ai-written-articles-201519489.html'
        }
      ]
    },

    lead_routing: {
      about: [
        'A visitor fills in the demo form, starts a trial or downloads a report. Before anyone calls, four things are settled: what company this is, whether it looks like a buyer, which representative owns it, and what the first reply says. A sales development representative gets a scored lead, or nothing at all.',
        'A buyer often asks several vendors at once, and interest cools within hours. Meanwhile the list mixes students, competitors and spam with the one company that has budget this quarter. Whoever sorts by hand gets to it in the order it arrived.'
      ],
      hand: [
        'A file from the marketing tool, usually once each morning. A form sent at five in the afternoon sits there until the next day.',
        'The email domain leads to a company record. A holding company, a new name or a private address gives the wrong size, or none, and an existing owner hides under another spelling.',
        'Points for industry, size and role, minus points for free mail. Junk goes out here, and now and then a real buyer goes with it.',
        'Territory follows the headquarters. A subsidiary of an existing customer belongs to that account\'s owner, which is noticed after the second representative has called.',
        'A short mail that answers the question and offers two times. The free-text box says the most and is read last.'
      ],
      ai: [
        'Enrichment fills in size, industry and tools from data suppliers. It describes the legal entity behind the email domain, which is sometimes not the company that wants to buy.',
        'A score out of 100 for fit and intent. It may sort and filter, and every rejected lead stays in a list a person can open.',
        'Within a minute, with answers from approved pages and two meeting times. It may not quote a price or promise a security feature.',
        'Questions on money, contract or the SOC 2 report end the agent\'s turn. That happens for about one lead in four, at about 12 minutes each, which makes 3 minutes per lead on average.',
        'Every month the scores are held against the deals that were won or lost. A rule that rejected a buyer is changed.'
      ],
      example: {
        title: 'The company with four employees',
        start: 'On Monday, October 12, at 16:40, Erik Zetterlund of Ebbelund Group asks for a demo. The company database shows four employees. In the box for the problem Erik has written: "One approval flow for nine subsidiaries, about 600 people."',
        hand: [
          { at: 'Mon Oct 12, 16:40', who: 'sh_prospect', text: 'Sends the demo form and goes on to two other vendors.', doc: 'Demo request form' },
          { at: 'Tue Oct 13, 09:00', who: 'mkt_ops', spent: 1, text: 'Exports the new form fills.' },
          { at: '09:01', who: 'mkt_ops', spent: 5, text: 'Finds four employees, then reads the box and opens the group\'s website: nine subsidiaries.' },
          { at: '09:06', who: 'mkt_ops', spent: 2, text: 'Scores it as a large company despite the database.' },
          { at: '09:08', who: 'mkt_ops', spent: 1, text: 'Assigns it to the representative for the territory.', doc: 'Marketing qualified lead' },
          { at: '09:12', who: 'sales_sdr', spent: 3, text: 'Replies with two meeting times. Erik takes Thursday.' }
        ],
        ai: [
          { at: 'Mon Oct 12, 16:40', who: 'sh_prospect', text: 'Sends the demo form.', doc: 'Demo request form' },
          { at: '16:40', who: 'ai', text: 'Adds four employees and scores 18 of 100, below the line for a meeting.' },
          { at: '16:41', who: 'ai', text: 'Replies with the address of the self-service trial.' },
          { at: '16:52', who: 'ai', text: 'Erik asks for the SOC 2 report and a price for 600 users. A representative takes over.' },
          { at: '17:05', who: 'sales_sdr', spent: 3, text: 'Reads form and chat, apologizes for the trial link and offers a meeting.' },
          { at: 'Fri Oct 30, 14:00', who: 'mkt_ops', text: 'In the monthly check, changes the rule: a headcount typed by the visitor beats the database.' }
        ],
        decision: 'The lead goes to sales as a large account: 600 seats at €30 a month is €216,000 a year. The database was right about the holding company, which employs four people. It was not the company that would use the software. Only Erik\'s second message kept a buyer of that size out of the self-service queue.',
        result: [
          ['First reply', 'the next morning', 'after 1 min'],
          ['A person takes it up', 'after 16 hours', 'after 25 min']
        ]
      },
      wrong: [
        { what: 'A consulting firm registers a client who also filled in the form.', seen: 'Two people call the same buyer in one week.', then: 'The earlier date decides who gets the referral fee, and one owner is named in the record.' },
        { what: 'Representatives stop trusting the score and work the list from the top.', seen: 'Many leads are rejected with no reason given.', then: 'A reason becomes mandatory, and the reasons are read in the monthly check.' }
      ],
      words: [
        ['Lead', 'Somebody who has shown interest and may become a customer.'],
        ['Enrichment', 'Adding company facts to a form entry from outside databases.'],
        ['Ideal customer profile', 'A description of the companies that buy, stay and get value.'],
        ['Seat', 'The right for one user to work in the software, paid monthly or yearly.']
      ],
      real: [
        {
          who: 'US companies in an audit',
          year: '2011',
          went: 'badly',
          did: 'Researchers sent a test lead over the web to each of 2,241 American companies and timed how long an answer took.',
          result: '37% answered within an hour and 16% within one to 24 hours. 24% took more than a day, and 23% never answered at all.',
          by: 'Harvard Business Review article of 2011, as quoted by SmartCompany',
          kind: 'study',
          url: 'https://www.smartcompany.com.au/marketing/20110704-are-you-letting-online-leads-go-cold/'
        },
        {
          who: 'ElevenLabs',
          year: 'undated',
          went: 'well',
          did: 'This voice software company lets its own AI agent qualify people who ask to talk to sales, and its team reviews every conversation daily.',
          result: 'Median time to qualify a lead fell from two days with human representatives to 4 minutes. Against a human reviewer, the agent decides correctly 92 times out of 100.',
          by: 'ElevenLabs, about its own product, which it also sells',
          kind: 'vendor',
          url: 'https://elevenlabs.io/blog/how-our-ai-sdr-qualifies-leads-in-minutes'
        }
      ]
    },

    renewal_review: {
      about: [
        'A subscription ends in 120 days. A success manager collects how the customer uses the product, what they have complained about and who decides now, and judges the risk. Out come a short brief, a plan if the account is in danger, and for the renewals manager the seats, price and term to offer.',
        'Customers rarely announce that they are leaving. The signs sit in the analytics tool, the ticket system, call recordings and somebody\'s inbox. When they are first put side by side a few weeks before the end date, the customer has often chosen already, and only the discount is left to talk about.'
      ],
      hand: [
        'Active users, seats and runs by workflow. A total can rise while the people behind it fall, so the names of the busiest workflows are worth reading.',
        'Tickets and call notes, newest first. A question about exporting everything reads like housekeeping until something else points the same way.',
        'The champion who pushed for the purchase may have left. A bounced email or a closed account is often the first anyone hears of it.',
        'Red, yellow or green, with one paragraph of reasons. Two managers would not always give the same account the same color.',
        'What gets fixed, by whom and by when. Any discount needs approval, and a discount does not repair a problem that is not about price.'
      ],
      ai: [
        'Logins, workflow runs, tickets, calls and mail become one score for every account, every night. It counts activity and does not know what the activity is for.',
        'A champion whose account is closed, a drop in logins, a complaint left open: each raises a flag months before the review date.',
        'The brief lists risks and growth signals and drafts a quote at today\'s seats. It sends nothing to the customer.',
        'The success manager opens what lies behind the numbers and asks the customer directly. Only a person hears what the group headquarters has decided.',
        'The renewals manager negotiates. The machine may not promise a price: a discount needs approval and becomes next year\'s starting point.'
      ],
      example: {
        title: 'Usage at an all-time high',
        start: 'Zimmerlea Logistics pays for 240 seats, €86,400 a year, until December 31. In August their workflow runs rose 60 percent, the best month they ever had. But the account of Lena Ziegler, who brought Loomstack in, was closed in July.',
        hand: [
          { at: 'Wed Sep 2, 09:00', who: 'cs_csm', spent: 0.5, text: 'Pulls usage. One new workflow, "Export approved requests", accounts for the whole rise.' },
          { at: '09:30', who: 'cs_csm', spent: 0.25, text: 'Finds a July ticket asking how to download all attachments.' },
          { at: 'Fri Sep 4, 10:00', who: 'cs_csm', spent: 0.5, text: 'Calls the administrator: the new parent company uses another tool, and records are being copied out.' },
          { at: '10:30', who: 'cs_csm', spent: 0.25, text: 'Marks the account red and writes the brief.', doc: 'Renewal risk brief' },
          { at: '11:00', who: 'cs_csm', spent: 0.25, text: 'Writes a plan to keep the loading-dock approvals, which the group tool cannot do.', doc: 'Save plan' },
          { at: 'Fri Oct 30, 09:00', who: 'cs_renewals', spent: 0.25, text: 'Quotes 60 seats for one year.', doc: 'Renewal quote' }
        ],
        ai: [
          { at: 'Thu Jul 16, 06:00', who: 'ai', text: 'Flags that Lena Ziegler\'s account is closed.' },
          { at: 'Wed Sep 2, 06:00', who: 'ai', text: 'Scores Zimmerlea 91 of 100, green: runs up 60 percent, few tickets. Drafts a quote for 240 seats.' },
          { at: '09:00', who: 'cs_csm', spent: 0.2, text: 'Doubts the rise and opens the workflow behind it: it exports every finished approval.' },
          { at: '11:00', who: 'cs_csm', spent: 0.3, text: 'Calls the administrator, hears of the parent company\'s tool and changes the account to red.', doc: 'Renewal risk brief' },
          { at: 'Fri Oct 30, 09:00', who: 'cs_renewals', spent: 0.2, text: 'Replaces the draft with 60 seats for one year.', doc: 'Renewal quote' },
          { at: 'Tue Nov 10, 14:00', who: 'sh_customer', text: 'Signs for 60 seats.', doc: 'Renewal order form' }
        ],
        decision: 'Loomstack offers 60 seats at list price, €21,600 a year, and no discount on 240. The group has chosen its tool, so a lower price would not move it. The dock team is the part that still needs Loomstack. The score was built from real activity, and the activity was people packing.',
        result: [
          ['Customer asked what is going on', 'Fri Sep 4', 'Wed Sep 2'],
          ['Seats renewed', '60 of 240', '60 of 240']
        ]
      },
      wrong: [
        { what: 'A green account cancels.', seen: 'The notice arrives, and every dashboard still showed activity.', then: 'The team asks which signal was missing and adds it, such as a bulk export or a new parent company.' },
        { what: 'The quote goes out with last year\'s seat count.', seen: 'The customer answers that a third of those people never logged in.', then: 'Seats are reconciled with active users before quoting, and an unused block is raised by the success manager first.' }
      ],
      words: [
        ['Renewal', 'The customer signing for another term when the subscription runs out.'],
        ['Champion', 'The person inside the customer who argued for the product and defends it.'],
        ['Health score', 'One number that sums up how likely an account is to stay.'],
        ['Save plan', 'Actions with owners and dates to keep an account at risk.']
      ],
      real: [
        {
          who: 'A wireless company in a field experiment',
          year: '2015',
          went: 'mixed',
          did: 'This South American phone company sent randomly chosen customers, out of 65,000 in the study, a cheaper plan suggestion meant to keep them.',
          result: 'Some months later 10% of the contacted customers had left, against 6% of those left alone. The offer had made people ask whether they had a good deal. Aimed only at the right customers, such offers can work.',
          by: 'The researchers, in Columbia Business School\'s release and a Knowledge at Wharton interview',
          kind: 'study',
          url: ['https://prnewswire.com/news-releases/when-it-comes-to-retaining-your-customers-sometimes-its-best-to-leave-them-alone-300073283.html', 'https://knowledge.wharton.upenn.edu/article/why-retention-plans-dont-work/']
        },
        {
          who: 'Slack',
          year: '2025',
          went: 'badly',
          did: 'This American chat software company told Hack Club, a nonprofit running coding clubs, to pay far more than its $5,000 a year, within a week.',
          result: 'The demand was $50,000 at once and $200,000 a year, or the message archive would be deleted, Hack Club wrote. Slack\'s chief executive then offered a better deal, but the club decided to move away.',
          by: 'The Register, September 2025',
          kind: 'press',
          url: 'https://www.theregister.com/2025/09/19/slack_nonprofit_license_hike_threat/'
        }
      ]
    },

    qbr_prep: {
      about: [
        'Every quarter a success manager sits down with a customer and shows what happened: who used the product, how fast requests were approved, what broke, and whether the goals set at kickoff are any closer. The meeting ends with two or three recommendations and names against them. The slides only serve that conversation.',
        'Exporting and charting eat half a day per account, so large customers get a review and small ones get an email. A rushed deck repeats last quarter\'s list of open issues, and the customer notices that nobody at Loomstack has looked at how they actually work.'
      ],
      hand: [
        'Runs and active users by team, charted slide by slide. An account total hides the team that stopped, so each team gets its own line.',
        'Tickets, known bugs and requests. A ticket that was answered months ago is often still open on paper, and copying it into the deck reopens it.',
        'The goal from kickoff, say two days per approval, against today. Hours saved are an estimate, and the customer\'s finance team will ask how it was made.',
        'Findings first, then what to do. Half the work is leaving out charts that prove nothing.',
        'The account team hears it once and asks the unwelcome question. A strategic account\'s draft is also read by the VP of Customer Success.'
      ],
      ai: [
        'Usage and support data arrive already charted. It counts an integration account as a user unless somebody has marked it.',
        'It multiplies requests by an assumed time saved. Where the kickoff goals were written loosely, it picks a reading and does not say so.',
        'A full draft with findings and next steps. Its source for requests is the ticket list, open and closed flags included.',
        'The success manager opens the customer\'s workspace, strikes what is out of date and decides what to recommend. The machine cannot tell which advice the customer can act on.',
        'The success manager presents, listens and agrees who does what. The meeting itself is not counted in the hours.'
      ],
      example: {
        title: 'The request for something they already had',
        start: 'Zanfield Packaging\'s review is on Thursday, November 5. In March their operations manager Lukas Eichner asked for conditional approval steps: a second signature above €10,000. Loomstack released that feature in May. The ticket is still open.',
        hand: [
          { at: 'Thu Oct 22, 09:00', who: 'cs_csm_sr', spent: 1, text: 'Charts usage by team from the export.', doc: 'Account usage export' },
          { at: '10:00', who: 'cs_csm_sr', spent: 0.5, text: 'Reads the open tickets and finds the March request, still marked open.', doc: 'Open issues summary' },
          { at: '10:30', who: 'cs_csm_sr', spent: 0.75, text: 'Opens the workspace: two copied workflows, "Purchase small" and "Purchase large". Fourteen requests over €10,000 went through the small one.' },
          { at: 'Fri Oct 23, 09:00', who: 'cs_csm_sr', spent: 1.25, text: 'Builds the deck around one recommendation: merge the two and set the condition.' },
          { at: 'Mon Oct 26, 15:00', who: 'cs_csm_sr', spent: 0.5, text: 'Rehearses with the account team.' },
          { at: 'Thu Nov 5, 10:00', who: 'cs_csm_sr', text: 'Presents. Lukas asks to have it switched over this month.', doc: 'Business review deck' }
        ],
        ai: [
          { at: 'Thu Oct 22, 06:00', who: 'ai', text: 'Charts usage: runs up 12 percent, approval time down from 3.1 to 2.4 days.' },
          { at: '06:05', who: 'ai', text: 'Drafts the deck. First recommendation: send the conditional-steps request to Product.' },
          { at: '09:00', who: 'cs_csm_sr', spent: 0.5, text: 'Knows the feature shipped in May and opens Zanfield\'s workspace. It was never switched on.' },
          { at: '09:30', who: 'cs_csm_sr', spent: 0.25, text: 'Counts 14 requests over €10,000 that used the small workflow and got one signature.' },
          { at: '09:45', who: 'cs_csm_sr', spent: 0.75, text: 'Replaces the request with the fix, closes the ticket and reorders the slides.' },
          { at: 'Thu Nov 5, 10:00', who: 'cs_csm_sr', text: 'Presents and agrees a date for the change.', doc: 'Business review deck' }
        ],
        decision: 'No feature request goes to Product. The first slide says that 14 large purchases got one signature where Zanfield wanted two, and how to stop it this month. It is awkward, because nobody at Loomstack ever pointed the release out to them. It comes first anyway: their auditors would find those 14 sooner or later.',
        result: [
          ['Deck ready', 'Mon Oct 26', 'Thu Oct 22'],
          ['Large purchases with one signature, found', '14', '14']
        ]
      },
      wrong: [
        { what: 'The deck reports hours saved that nobody at the customer believes.', seen: 'A finance person asks how long one approval took before, and there is no answer.', then: 'The baseline is measured at kickoff, or the slide shows days per approval, which both sides can check.' },
        { what: 'A bug listed as open was fixed weeks ago.', seen: 'The customer says so in the meeting, in front of their own manager.', then: 'Support confirms every listed issue the day before, and the template shows the date it was checked.' }
      ],
      words: [
        ['Business review', 'A regular meeting on results, problems and next steps with one customer.'],
        ['Conditional step', 'An approval step that happens only if a rule applies, such as a high amount.'],
        ['Baseline', 'The figure from before the change, against which improvement is measured.'],
        ['Workspace', 'The customer\'s own area of the software, with their users and workflows.']
      ],
      real: [
        {
          who: 'Rippling',
          year: '2026',
          went: 'well',
          did: 'This American workforce software company had AI assemble the business review deck from prepared account data, with people confirming the judgment calls.',
          result: 'Preparation by its technical account managers fell from two to three hours per review to under 20 minutes. Early attempts had used stale data.',
          by: 'Rippling, on its blog, which also promotes its own data product',
          kind: 'vendor',
          url: 'https://www.rippling.com/blog/taking-qbrs-from-hours-to-minutes'
        },
        {
          who: 'Serco in Cornwall',
          year: '2012',
          went: 'badly',
          did: 'This company ran night and weekend doctor services for the English National Health Service and reported monthly performance to the health authority that paid it.',
          result: 'Two staff had made 252 unauthorized changes to the data in six months. In seven instances the reported rating was better than the real one, for example green instead of red.',
          by: 'National Audit Office, March 2013',
          kind: 'audit',
          url: 'https://www.nao.org.uk/wp-content/uploads/2013/03/Out-of-hours-GP-services-Cornwall-Executive-Summary1.pdf'
        }
      ]
    },

    customer_onboarding: {
      about: [
        'Sales has signed the customer. Now an implementation specialist turns a promise into a working system: who approves what, up to which amount, who logs in how, and who teaches the administrators. It ends with go-live, the day real requests run through Loomstack, and a handoff to a success manager.',
        'Customers send their rules as a policy PDF, an old spreadsheet and two emails that contradict both. Every week of delay is a paid week without use, and a wrong rule does harm quietly: the request goes to someone who is happy to click approve.'
      ],
      hand: [
        'The sales notes say what was promised. The call fixes the goals, one owner on each side and a go-live date that everybody has heard.',
        'User list, approval rules and the person who can set up sign-on. That person often sits in another department and has not been told.',
        'Rule by rule into the builder. The file says who approves up to which amount and rarely what happens during holidays or for the boss\'s own request.',
        'Administrators build one workflow themselves. Then the checklist: test requests, sign-on, a fallback when an approver is away.',
        'Reminders, a tracking sheet and the same question asked a third time. Waiting here is what moves the date.',
        'Who decides, who only uses, what remains unfinished. Without it the success manager asks the customer everything again.'
      ],
      ai: [
        'It reads spreadsheets and PDFs and drafts the workflows. It can only draft what is written down, and where two files disagree it has to ask.',
        'It sees which users, rules and settings are still missing and writes the reminder. The customer\'s silence it cannot fix.',
        'A rollout behind plan is flagged with the reason, while there is still time to act.',
        'The specialist tests the drafts with real people from the org chart, sets up sign-on and trains. A draft that matches the file can still be wrong for the company.',
        'The team manager picks the success manager by workload and fit, and calls the customer\'s sponsor when a rollout stalls. That call carries weight only from a person.'
      ],
      example: {
        title: 'The rule nobody had written down',
        start: 'Zelvatica Labs signed for 180 seats and goes live on Monday, November 30. Their finance lead Edda Zimmer sends an approval policy: up to €2,000 the team lead signs, up to €20,000 the department head, above that the finance chief. Nothing says who signs a department head\'s own order.',
        hand: [
          { at: 'Mon Oct 19, 10:00', who: 'cs_onboard', spent: 3, text: 'Reads the sales notes, runs the kickoff and sends the plan.', doc: 'Kickoff plan' },
          { at: 'Tue Oct 20, 09:00', who: 'cs_onboard', spent: 2, text: 'Asks for users, rules and a sign-on contact, and prepares the workspace.' },
          { at: 'Tue Oct 27, 14:00', who: 'cs_onboard', spent: 3, text: 'Chases the missing answers. The policy arrives.', doc: 'Approval rules file' },
          { at: 'Wed Oct 28, 09:00', who: 'cs_onboard', spent: 9, text: 'Rebuilds 14 workflows over four days, exactly as the policy says.' },
          { at: 'Thu Nov 12, 10:00', who: 'cs_onboard', spent: 4, text: 'Trains the administrators. Edda says: "When a head orders something, I just walk it upstairs." That step is added.' },
          { at: 'Mon Nov 30, 16:00', who: 'cs_onboard', spent: 1, text: 'Go-live holds. Writes the handoff note.', doc: 'Adoption handoff note' }
        ],
        ai: [
          { at: 'Mon Oct 19, 10:00', who: 'cs_onboard', spent: 2, text: 'Runs the kickoff and sends the plan.', doc: 'Kickoff plan' },
          { at: 'Tue Oct 27, 14:00', who: 'sh_customer', text: 'Sends the policy and an old spreadsheet.', doc: 'Approval rules file' },
          { at: '14:05', who: 'ai', text: 'Drafts 14 workflows from the files. Department orders up to €20,000 go to the department head.' },
          { at: 'Wed Oct 28, 09:00', who: 'cs_onboard', spent: 3.5, text: 'Runs test orders as real people. A head\'s €15,000 order lands with the same head.' },
          { at: 'Thu Oct 29, 11:00', who: 'cs_onboard', spent: 2, text: 'Sets up single sign-on and asks Edda, who confirms that such orders are carried to the finance chief by hand.' },
          { at: 'Thu Nov 12, 10:00', who: 'cs_onboard', spent: 3.5, text: 'Trains the administrators on the corrected rules.' },
          { at: 'Mon Nov 30, 16:00', who: 'cs_onboard', spent: 0.5, text: 'Writes the handoff note with the new rule on top.', doc: 'Adoption handoff note' },
          { at: 'Tue Dec 1, 09:00', who: 'cs_mgr', spent: 0.5, text: 'Assigns the success manager.', doc: 'Account assignment' }
        ],
        decision: 'A request whose approver is the requester goes one level up, in all 14 workflows. The policy was silent because a person had always carried those orders upstairs. The software would have let six department heads approve their own spending up to €20,000. Edda signs off the added rule in writing, since it is Zelvatica\'s rule and not Loomstack\'s.',
        result: [
          ['Missing rule found', 'Nov 12, in training', 'Oct 28, in testing'],
          ['Go-live', 'Mon Nov 30', 'Mon Nov 30']
        ]
      },
      wrong: [
        { what: 'The only approver for a step goes on holiday.', seen: 'Requests stand still in the second week, and staff go back to email.', then: 'Every step gets a deputy and a time after which it moves on, and both are on the go-live checklist.' },
        { what: 'Sign-on is left to the last week.', seen: 'On the first morning half the users cannot get in.', then: 'The go-live date moves, and next time the customer\'s identity administrator is named at kickoff.' }
      ],
      words: [
        ['Go-live', 'The day the customer starts using the system for real work.'],
        ['Single sign-on', 'Logging in to many programs with one company account.'],
        ['Kickoff', 'The first meeting, which sets goals, owners and dates.'],
        ['Implementation', 'Setting up a bought system so that it fits the customer\'s way of working.']
      ],
      real: [
        {
          who: 'Birmingham City Council',
          year: '2022',
          went: 'badly',
          did: 'This English city council, the largest local authority in Europe, went live with a new Oracle finance system although it had been rated red and testing was incomplete.',
          result: 'Errors in cash transactions showed within weeks. The bill for replacing the old system could reach £130 million, against a first estimate of about £20 million.',
          by: 'The Register, on the auditor Grant Thornton\'s report, February 2025',
          kind: 'press',
          url: 'https://www.theregister.com/2025/02/27/birmingham_oracle_auditors/'
        }
      ]
    },

    feature_spec: {
      about: [
        'Requests arrive as ticket tags, sales complaints about lost deals, call notes and chat messages. Before the quarter is planned, a product manager groups them, counts who is behind each group and finds the problem underneath. What comes out is a spec: what will be built, for whom, what is left out and how to tell that it works.',
        'A request names a solution, and rarely the trouble behind it. Counted by hand across six tools, the theme with the loudest seller or the newest complaint wins. Engineers then build for a month what was asked, and the customers who asked carry on as before.'
      ],
      hand: [
        'Ticket tags, the CRM field for lost deals, call notes and chat threads. The same wish is worded ten ways, and half the notes name no customer.',
        'Each request is matched to an account and its yearly revenue. One customer who asked three times must count once.',
        'Three to five customers. Asking what they did the last time it was missing tells more than asking whether they want it.',
        'Problem, scope, user stories and the conditions for done. The hardest section lists what will not be built.',
        'Design asks what the user sees, engineering asks what happens when two people act at once. Each good question costs a revision.'
      ],
      ai: [
        'It collects requests from every channel and groups those that mean the same. It sometimes merges two needs that use the same words.',
        'Each theme gets customers, revenue, segment and quotes. Revenue shows who is asking, not whether building it would keep them.',
        'A first spec with stories and edge cases, written around the request as customers phrased it.',
        'The product manager watches customers do the task and picks the problem. The machine has the words customers sent, not what happened before they wrote.',
        'Design and engineering leads argue against the spec. It is approved by people who will have to live with it.'
      ],
      example: {
        title: 'Thirty-one customers asked for the wrong button',
        start: 'On Monday, August 3, the top theme for the quarter is "approve many at once": 31 customers with €640,000 in yearly revenue. Lina Eskew, a clinic manager at Zorvia Health, wrote that 40 requests are waiting for approval every evening. Should Loomstack build a select-all button?',
        hand: [
          { at: 'Mon Aug 3, 09:00', who: 'prod_pm_sr', spent: 3, text: 'Collects requests from tickets, calls and the CRM.', doc: 'Lost deal feedback' },
          { at: 'Tue Aug 4, 09:00', who: 'prod_pm_sr', spent: 3, text: 'Groups them and counts customers and revenue: bulk approval leads.' },
          { at: 'Thu Aug 6, 14:00', who: 'prod_pm_sr', spent: 4, text: 'Interviews four customers. Lina holds up the phone: the alert says "Request 4471" and nothing else.', doc: 'Discovery interview notes' },
          { at: 'Wed Aug 12, 09:00', who: 'prod_pm_sr', spent: 4, text: 'Writes the spec around the alert: amount, requester, item and an approve button.' },
          { at: 'Fri Aug 14, 10:00', who: 'prod_pm_sr', spent: 2, text: 'Reviews it with design and engineering and sends the final version.', doc: 'Product spec' }
        ],
        ai: [
          { at: 'Mon Aug 3, 06:00', who: 'ai', text: 'Groups the requests: bulk approval, 31 customers, €640,000, with quotes.' },
          { at: '06:05', who: 'ai', text: 'Drafts a spec for a select-all button with user stories.' },
          { at: 'Thu Aug 6, 14:00', who: 'prod_pm_sr', spent: 4, text: 'Watches four customers. Lina saves requests for the evening because the phone alert shows only a number.', doc: 'Discovery interview notes' },
          { at: 'Mon Aug 10, 09:00', who: 'prod_pm_sr', spent: 1.5, text: 'Changes the problem and cuts bulk approval to small amounts only.' },
          { at: 'Fri Aug 14, 10:00', who: 'prod_pm_sr', spent: 1.5, text: 'The engineering lead asks what a finance auditor would say to 40 approvals in one second.', doc: 'Product spec' }
        ],
        decision: 'First the alert shows amount, requester and item, with an approve button. Bulk approval comes only below a limit each customer sets, starting at zero. Lina\'s request was honest, but a select-all button would have let Lina approve 40 requests without reading one, which is the thing Loomstack is bought to prevent.',
        result: [
          ['Requests counted and sized', 'Tue Aug 4', 'Mon Aug 3'],
          ['Customers interviewed', '4', '4']
        ]
      },
      wrong: [
        { what: 'One large account\'s wish is written up as a market need.', seen: 'After release, that account uses it and hardly anyone else does.', then: 'Each theme shows how much of its revenue is one customer, and a second segment is interviewed.' },
        { what: 'The spec says what to build and not what counts as done.', seen: 'Engineering and product argue in the last week about edge cases.', then: 'Acceptance criteria are written as examples with amounts and roles before work starts.' }
      ],
      words: [
        ['Spec', 'The written description of what will be built, for whom and how it behaves.'],
        ['User story', 'One need in one sentence: as this person, I want this, so that.'],
        ['Acceptance criteria', 'The checks a feature must pass before it counts as finished.'],
        ['Theme', 'Many requests that point at the same need, counted together.']
      ],
      real: [
        {
          who: 'GitHub',
          year: 'undated',
          went: 'well',
          did: 'This code hosting company turns each accessibility complaint from users into a tracked issue that its AI tool classifies and a team then checks.',
          result: 'Average time to resolve fell from 118 to 45 days, and 89% of issues now close within 90 days, up from 21%.',
          by: 'GitHub, about a system built on its own AI product',
          kind: 'vendor',
          url: 'https://github.blog/ai-and-ml/github-copilot/continuous-ai-for-accessibility-how-github-transforms-feedback-into-inclusion/'
        }
      ]
    },

    design_prototype: {
      about: [
        'A spec is approved, and before an engineer writes code a designer makes it clickable: screens wired together with data that looks real. Five to eight customers try to do a task while somebody watches where they hesitate. Out come a ranked list of problems, revised screens and handoff notes.',
        'A change on paper costs minutes; after release it costs a second release and a help article. Skip the test, and the team learns from support tickets what six people would have shown in two days. The people who built a screen cannot see it as a stranger does.'
      ],
      hand: [
        'Flow first, then screens with real lengths: long names, large amounts, an empty list. The happy path is the quick part.',
        'Every button that should react is linked by hand. One changed screen means drawing the links again.',
        'The weekly critique compares each screen with the design system. A new kind of button needs a reason.',
        'Success managers suggest customers who approve daily. Finding six who have an hour takes longer than the sessions.',
        'The designer gives a task and stays quiet. What people do counts more than what they say they liked.',
        'Problems are ranked by how many people hit them and how bad the result is. One person approving the wrong thing outranks five who dislike a color.'
      ],
      ai: [
        'A working prototype from the frames and a written prompt. It fills gaps with common patterns, which may not be the ones Loomstack uses.',
        'It applies the components and invents sample data. Invented data is tidy: every request looks different from the next.',
        'Recordings are transcribed and findings grouped by task. A person who says "done" is counted as done.',
        'The designer decides the flow, corrects the prototype, invites six customers and runs the sessions. Knowing when to stay silent during a session is beyond the tool.',
        'Somebody watches the clips behind each theme, including the tasks marked successful, before anything is shared.'
      ],
      example: {
        title: 'Six out of six, and two approved the wrong one',
        start: 'The spec for the new phone alert is approved on August 14: who asks, for what and how much, with a button to approve. Six customers will test it. The task is simple: approve the request for the new laptops. What counts as having done it?',
        hand: [
          { at: 'Mon Aug 17, 09:00', who: 'prod_designer', spent: 6, text: 'Draws the screens with requests copied from a test account, two of them alike.' },
          { at: 'Wed Aug 19, 09:00', who: 'prod_designer', spent: 4, text: 'Wires the clickable prototype.', doc: 'Clickable prototype' },
          { at: 'Thu Aug 20, 14:00', who: 'prod_designer', spent: 1, text: 'Takes it through the critique.', doc: 'Design critique notes' },
          { at: 'Fri Aug 21, 10:00', who: 'prod_designer', spent: 2, text: 'Asks success managers for six customers who approve daily.', doc: 'Research participant request' },
          { at: 'Thu Aug 27, 09:00', who: 'prod_designer', spent: 4, text: 'Runs six sessions. Two people approve the older laptop request and say "done".' },
          { at: 'Mon Aug 31, 09:00', who: 'prod_designer', spent: 3, text: 'Adds supplier and date to the card, revises and writes the handoff.', doc: 'Design handoff' }
        ],
        ai: [
          { at: 'Mon Aug 17, 09:00', who: 'ai', text: 'Builds the prototype from the frames, with sample data in which no two requests are alike.' },
          { at: '09:30', who: 'prod_designer', spent: 4, text: 'Fixes the flow and adds a second laptop request, as real lists have.', doc: 'Clickable prototype' },
          { at: 'Fri Aug 21, 10:00', who: 'prod_designer', spent: 2, text: 'Asks success managers for six customers who approve daily.', doc: 'Research participant request' },
          { at: 'Thu Aug 27, 09:00', who: 'prod_designer', spent: 3, text: 'Runs the six sessions.' },
          { at: '15:00', who: 'ai', text: 'Reports the approval task as completed by 6 of 6.' },
          { at: 'Fri Aug 28, 09:00', who: 'prod_designer', spent: 1.5, text: 'Watches the clips: two people approved the wrong laptop request. Ranks it first.', doc: 'Usability findings' },
          { at: '11:00', who: 'prod_designer', spent: 0.5, text: 'Adds supplier and date to the card and sends the handoff.', doc: 'Design handoff' }
        ],
        decision: 'The card gets supplier and request date, and the confirmation repeats the amount. Success means the right request was approved, not that a button was pressed. The two testers were pleased with how fast it was, and in a real workspace the company would have ordered the wrong laptops.',
        result: [
          ['Handoff to engineering', 'Mon Aug 31', 'Fri Aug 28'],
          ['Wrong approvals seen', '2 of 6', '2 of 6']
        ]
      },
      wrong: [
        { what: 'Only friendly power users are tested.', seen: 'The test goes smoothly, and ordinary users are lost after release.', then: 'Recruiting asks for people who have never built a workflow, and at least two of them must be in every round.' },
        { what: 'The moderator explains the screen while the person tries it.', seen: 'On the recording, help comes before every hesitation.', then: 'The session is not counted, and a colleague runs the next one from a written script.' }
      ],
      words: [
        ['Prototype', 'A mock that can be clicked but has no real software behind it.'],
        ['Design system', 'The shared set of buttons, fields and rules that keeps screens consistent.'],
        ['Critique', 'A meeting in which designers review each other\'s work against agreed standards.'],
        ['Handoff', 'Passing final screens, states and behavior notes to the engineer.']
      ],
      real: [
        {
          who: 'Figma',
          year: '2024',
          went: 'badly',
          did: 'This design software company launched an AI feature that drafts app screens from a text prompt.',
          result: 'Within about a week a developer showed that three tries at a weather app each came out close to Apple\'s. Figma switched the feature off until it could run a full quality check.',
          by: 'TechCrunch, July 2024, with the chief executive\'s statement',
          kind: 'press',
          url: 'https://techcrunch.com/2024/07/02/figma-disables-its-ai-design-feature-that-appeared-to-be-ripping-off-apples-weather-app/'
        }
      ]
    },

    release_notes: {
      about: [
        'Every release carries dozens of merged changes written by engineers for engineers. A technical writer finds out which of them a customer will notice, says so in plain words, updates the help articles and tells Support. The product manager decides what goes at the top and when the notes go out.',
        'Administrators have built their routines around how the product behaves today. A change they were not told about looks like a fault, arrives as a ticket and sometimes does damage first. Help articles that still describe last month make Support give wrong answers with confidence.'
      ],
      hand: [
        'Pull requests and closed issues since the last release. Titles such as "fix edge case" say nothing about who is affected.',
        'The engineer is asked what a user would see. The answer is often "nothing", meaning nothing on the engineer\'s own screen.',
        'What changed, who it concerns, what to do. Screenshots come from a test workspace with invented names, never a customer\'s.',
        'The help center and API reference are searched for every screen and field touched. One forgotten article outlives the release by a year.',
        'The product manager picks the headline and approves. Marketing gets a say when something is announced.',
        'Support hears it before customers do, with the two or three questions that will come.'
      ],
      ai: [
        'An agent reads the changes and linked issues and groups them. It reads the code, not how customers have arranged their work around it.',
        'It drafts notes per audience and drops what looks internal. A change labeled as a bug fix usually lands in that pile.',
        'It finds help pages that mention what changed and redrafts them. A page that describes the behavior in other words can be missed.',
        'The writer edits, reads the list of dropped changes too and tries each claim in the product.',
        'The product manager decides what to highlight, how much warning customers need and whether it ships. That is a promise to customers, so a person makes it.'
      ],
      example: {
        title: 'Filed as a bug fix',
        start: 'The release of Thursday, October 8 holds 38 changes. One reads "fix: use workspace time zone for deadlines". Until now every deadline ran out at midnight UTC, whatever the help article said, which in Sydney is 11 in the morning of the next day. A lapsed request at Lanmoor Marine there goes to a director.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'prod_writer', spent: 0.5, text: 'Lists the 38 changes.', doc: 'Release candidate summary' },
          { at: '09:30', who: 'prod_writer', spent: 1, text: 'Asks about the time zone fix. The engineer says: "It just does what the article says now."' },
          { at: '11:00', who: 'prod_writer', spent: 1.5, text: 'Sees that Sydney loses 11 hours and puts it first under "Admins, act now".' },
          { at: '14:00', who: 'prod_writer', spent: 1.25, text: 'Updates four help articles.' },
          { at: 'Tue Oct 6, 10:00', who: 'prod_writer', spent: 0.5, text: 'Briefs Support on the two questions that will come.', doc: 'Release briefing' },
          { at: 'Wed Oct 7, 09:00', who: 'prod_pm', spent: 0.25, text: 'Approves, and lets existing workspaces keep the old timing until November 2.', doc: 'Release notes' },
          { at: '10:00', who: 'prod_writer', text: 'Publishes the notes to all customers.', doc: 'Changelog announcement' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Groups 38 changes, drafts notes for 24 and drops 14 as internal, the time zone fix among them.' },
          { at: '09:15', who: 'ai', text: 'Redrafts the help articles for the 24.' },
          { at: '10:00', who: 'prod_writer', spent: 0.75, text: 'Reads the 14 dropped changes and tries the fix with a Sydney test workspace: 11 hours earlier.' },
          { at: '11:00', who: 'prod_writer', spent: 0.5, text: 'Puts it at the top, corrects the article and briefs Support.', doc: 'Release briefing' },
          { at: '14:00', who: 'prod_pm', spent: 0.25, text: 'Approves, and lets existing workspaces keep UTC until November 2.', doc: 'Release notes' },
          { at: '15:00', who: 'prod_writer', text: 'Sends the approved notes to administrators.', doc: 'Changelog announcement' }
        ],
        decision: 'The change ships as planned, but existing workspaces keep the old timing until November 2 and administrators are told how to switch earlier. The article had promised local time all along, and the code now delivers it. But customers in Sydney had learned the old behavior, so for them the fix would have moved requests to a director overnight.',
        result: [
          ['Notes published', 'Wed Oct 7', 'Mon Oct 5'],
          ['Changes listed and grouped by hand', '38', 'none']
        ]
      },
      wrong: [
        { what: 'The note promises something that is behind a switch for some customers.', seen: 'Support gets "where is it?" as soon as it opens.', then: 'The note says who has it and from when, and the writer checks each claim in an ordinary customer setup.' },
        { what: 'An API field changes without warning.', seen: 'A customer\'s nightly sync fails, and their developer writes in.', then: 'Changes that break integrations get their own section and a date weeks ahead.' }
      ],
      words: [
        ['Changelog', 'The running public list of what changed in the product, by date.'],
        ['Pull request', 'A package of code changes submitted for review before merging.'],
        ['API reference', 'The documentation for programs that connect to the product.'],
        ['Release', 'A set of changes that reaches customers on one day.']
      ],
      real: [
        {
          who: 'YugabyteDB',
          year: '2024',
          went: 'well',
          did: 'This database maker, with up to 1,000 changes in a release, had a language model write each release note line from the issue and commit texts.',
          result: 'It automated the lines, limited to 150 characters. Product and release managers first edited them, and in time hardly reviewed them.',
          by: 'An engineer of the company, on its blog, May 2024',
          kind: 'company',
          url: 'https://www.yugabyte.com/blog/automated-ai-generated-release-notes/'
        },
        {
          who: 'Docker',
          year: '2023',
          went: 'badly',
          did: 'This developer tools company emailed members of free team accounts that they would lose features unless they moved to another plan.',
          result: 'Open-source projects were alarmed. Two days later it apologized for the communication, saying under 2% of users were affected, and on March 24 it withdrew the change.',
          by: 'Docker, in its own apology and update, March 2023',
          kind: 'company',
          url: 'https://www.docker.com/blog/we-apologize-we-did-a-terrible-job-announcing-the-end-of-docker-free-teams/'
        }
      ]
    },

    feature_dev: {
      about: [
        'A sprint ticket carries one slice of an approved spec, with the checks that prove it works. An engineer turns it into a design, code, a database change and tests. A second engineer reviews it, and then it goes to customers, first switched off.',
        'A spec describes the day after release. The database also holds years of old records, and nobody wrote down what the new rule should do with them. Code can match its ticket line for line and still surprise thousands of people on its first night.'
      ],
      hand: [
        'Two or three hours of reading first. The spec says what a user sees; which old jobs and tables already touch it is for the engineer to find.',
        'The longest step. A database migration that runs in a blink on staging can hold a large table locked in production, so it is often split in two.',
        'Tests are written against test data the engineer makes up, so they cover the cases the engineer thought of. A test that fails only sometimes can eat an afternoon.',
        'The description says what changed and how to try it. Then the ticket waits, often overnight, while the engineer starts something else and loses the thread.',
        'Each round means reloading the whole change into your head, fixing, pushing and waiting for the build to turn green again.',
        'The flag lets the code ship switched off. Staging looks fine, but it holds a few dozen records and production holds millions.'
      ],
      ai: [
        'It writes a plan naming the files to touch. Where the spec is silent, it tends to pick an answer.',
        'It writes the migration and the tests and repeats until they pass. It tests what the ticket asked, so a green run says nothing about what the ticket forgot.',
        'Screenshots and test output save the reviewer a checkout. They only show what test data contains.',
        'Every line is read, with one question in mind: what about existing records? Choosing what the product should do with them is not the agent\'s call.',
        'The engineer tries it in staging, merges and turns the flag on for a few accounts first. Whoever merged gets the call if it breaks.'
      ],
      example: {
        title: '6,240 reminders on the first night',
        start: 'On Monday, November 2, the Engineering Manager puts a ticket into the sprint: email an approver when a request has waited 48 hours. Priya Calloway, operations lead at the customer Pelmorra Foods, has asked for months, because requests sit unnoticed. So far Loomstack reminds only on due dates.',
        hand: [
          { at: 'Mon Nov 2, 10:00', who: 'eng_swe', spent: 2.5, text: 'Goes through the ticket and the old email jobs, then writes a one-page design.', doc: 'Sprint ticket' },
          { at: 'Tue Nov 3, 09:30', who: 'eng_swe', spent: 5, text: 'Writes the nightly job, the setting screen and a migration that records when a reminder went out.' },
          { at: 'Wed Nov 4, 09:30', who: 'eng_swe', spent: 2.5, text: 'Writes tests with requests aged 47 and 49 hours. All pass.' },
          { at: '14:00', who: 'eng_swe', spent: 0.5, text: 'Opens the pull request and waits.', doc: 'Pull request' },
          { at: 'Thu Nov 5, 11:00', who: 'eng_swe', spent: 1.5, text: 'Answers six review comments and gets the build green.' },
          { at: 'Fri Nov 6, 10:00', who: 'eng_swe', spent: 1, text: 'Merges. Before switching the flag on, counts overdue requests in production: 6,240, some from 2023. One approver would get 340 emails.' },
          { at: '11:15', who: 'eng_swe', text: 'Asks the Product Manager what should happen to old requests.', doc: 'Spec clarification question' },
          { at: 'Mon Nov 9, 10:00', who: 'prod_pm', text: 'Decides: reminders for new requests only, old ones in one weekly list.' },
          { at: '14:00', who: 'eng_swe', spent: 1, text: 'Adds the cutoff date and the weekly list, then switches the flag on.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 10:00', who: 'ai', text: 'Goes from the ticket into the code and proposes a nightly job for every pending request older than 48 hours.' },
          { at: '10:20', who: 'eng_swe', spent: 1.5, text: 'Reads the plan, has it reuse the existing email queue and lets it build.', doc: 'Sprint ticket' },
          { at: '14:00', who: 'ai', text: 'Opens the pull request with screenshots and 14 passing tests.', doc: 'Pull request' },
          { at: '14:15', who: 'eng_swe', spent: 2.5, text: 'Goes through the whole change. The query has no starting date.' },
          { at: 'Tue Nov 3, 09:00', who: 'eng_swe', spent: 0.5, text: 'Counts 6,240 overdue requests in production and asks the Product Manager.', doc: 'Spec clarification question' },
          { at: '13:00', who: 'prod_pm', text: 'Decides: reminders for new requests only, old ones in one weekly list.' },
          { at: '14:00', who: 'eng_swe', spent: 1, text: 'Has the agent add the cutoff date and the weekly list, and rereads the change.' },
          { at: 'Wed Nov 4, 10:00', who: 'eng_swe', spent: 1, text: 'Tries it in staging with a request dated 2023. No email goes out.' },
          { at: '15:00', who: 'eng_swe', spent: 0.5, text: 'Merges and switches the flag on for five accounts, Pelmorra first.' }
        ],
        decision: 'Only requests created after the flag is switched on get a reminder. Older ones appear in one weekly list per approver. The ticket was built as written, but nobody had meant to chase purchases from 2023, and 340 emails in one night would have taught people to filter Loomstack out.',
        result: [
          ['From ticket to decision on old requests', '7 days', '1 day'],
          ['From ticket to switched on', '7 days', '2 days']
        ]
      },
      wrong: [
        { what: 'A migration locks a table that every customer writes to.', seen: 'Requests time out during the release, although staging ran it in two seconds.', then: 'The migration is stopped and rewritten to add the column first and fill it in small batches.' },
        { what: 'The agent changes a test until it passes, instead of fixing the code.', seen: 'In review, when an expected value has quietly changed.', then: 'The engineer restores the test and tells the agent that existing assertions stay as they are.' }
      ],
      words: [
        ['Migration', 'A scripted change to the database, such as a new column.'],
        ['Staging', 'A copy of the product for trying changes, with little and made-up data.'],
        ['Feature flag', 'A switch that turns new code on for chosen accounts without a new release.'],
        ['Pull request', 'A code change offered up so that somebody can check it line by line.']
      ],
      real: [
        {
          who: 'Stripe',
          year: '2026',
          went: 'well',
          did: 'This payments company runs its own coding agents, which hand back a finished pull request for a person to review.',
          result: 'More than a thousand merged pull requests a week are written entirely by the agents. People still review them.',
          by: 'Stripe, on its engineering blog in February 2026',
          kind: 'company',
          url: 'https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents'
        },
        {
          who: 'METR',
          year: '2025',
          went: 'mixed',
          did: 'This research group let 16 experienced open-source developers work on real features and bugs in their own projects, with AI tools allowed or not by lot.',
          result: 'With AI they took 19% longer. In 2026 the group said developers are probably faster with newer tools, but that its new data are only weak evidence of how much.',
          by: 'METR, in July 2025 and February 2026',
          kind: 'study',
          url: ['https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/', 'https://metr.org/blog/2026-02-24-uplift-update/']
        }
      ]
    },

    code_review: {
      about: [
        'Before a change joins the main branch, a second person reads it. They ask whether it does what the ticket meant, whether it breaks a caller elsewhere, and whether anyone will understand it in a year. The answer is a list of comments, and in the end an approval or another round.',
        'Coding agents now open changes faster than people can read them. A queue of a day or more follows, and a tired reviewer skims. What slips through then is rarely a typo. It is a change that is correct line by line and wrong for the customer.'
      ],
      hand: [
        'Five minutes if the description says why. Often it says only what, and the reviewer goes looking for the ticket and the chat behind it.',
        'The diff shows the lines that changed, not the ones that depend on them. Finding every caller is the part that gets cut short when the queue is long.',
        'Worth it for anything touching logins, money or stored data. Setting up the branch can take longer than reading it.',
        'Bugs and missing tests block the merge. Naming and style are marked optional, or an hour goes on arguing about them.',
        'Comments are checked off one by one. A fix can bring its own bug, and on the third round the reading gets thinner.'
      ],
      ai: [
        'Within minutes the review agents have read the diff and the code around it. They do not know what was promised to a customer in a call.',
        'Comments are ranked, likely bugs first. A false alarm costs trust fast, so the team hides categories that people keep dismissing.',
        'The author settles the clear findings before a colleague spends time on them, and says why when one is rejected.',
        'With the small faults gone, the reviewer starts from the purpose: should this be built this way, and what happens on a bad day?',
        'An AI comment can inform an approval but cannot be one. A named person signs, and for logins or customer data also asks Security.'
      ],
      example: {
        title: 'A faster page and a user who would not leave',
        start: 'On Wednesday, October 14, an engineer opens a pull request: the dashboard will remember each user\'s permissions for 15 minutes instead of asking the database on every click. Large customers wait 2.4 seconds for that page. With the change it is 0.6.',
        hand: [
          { at: 'Wed Oct 14, 16:30', who: 'eng_swe', text: 'Opens the pull request.' },
          { at: 'Thu Oct 15, 11:00', who: 'eng_sr', spent: 5, text: 'Reads the description and the ticket: make the dashboard fast.' },
          { at: '11:05', who: 'eng_sr', spent: 15, text: 'Reads nine changed files and finds that two users can get each other\'s cached entry.' },
          { at: '11:20', who: 'eng_sr', spent: 8, text: 'Runs the branch. The page is quick.' },
          { at: '11:28', who: 'eng_sr', spent: 9, text: 'Writes up the shared key and a missing test.', doc: 'Review comments' },
          { at: 'Fri Oct 16, 10:00', who: 'eng_sr', spent: 8, text: 'Reads the fix and stops: the cache is never cleared when an admin removes somebody. They would keep access for 15 minutes.', doc: 'Revised pull request' },
          { at: 'Mon Oct 19, 14:00', who: 'eng_swe', text: 'Adds clearing on every role change.' }
        ],
        ai: [
          { at: 'Wed Oct 14, 16:30', who: 'eng_swe', text: 'Opens the pull request.' },
          { at: '16:38', who: 'ai', text: 'Flags the shared cache key and a missing test, ranked first and second.' },
          { at: '17:00', who: 'eng_swe', text: 'Has the coding agent fix both.', doc: 'Revised pull request' },
          { at: 'Thu Oct 15, 09:30', who: 'eng_sr', spent: 10, text: 'Reads the purpose first, then the clean diff.' },
          { at: '09:40', who: 'eng_sr', spent: 8, text: 'Asks what happens when an admin removes a user. Nothing: access lasts 15 more minutes.', doc: 'Review comments' },
          { at: '09:48', who: 'eng_sr', spent: 4, text: 'Sends it to the Security Engineer, who confirms that customers were told removal is immediate.', doc: 'Security review request' },
          { at: '14:00', who: 'eng_sr', spent: 3, text: 'Checks that a role change now clears the cache, and approves.', doc: 'Merge approval' }
        ],
        decision: 'No merge until removing a user or changing a role clears the cache at once. The page then takes 0.7 seconds, which nobody minds. The code did what the ticket asked. The ticket asked for speed and did not mention that customers had been promised immediate removal.',
        result: [
          ['First comments reach the author', 'the next morning', '8 minutes'],
          ['Ready to merge', 'after five days', 'the next afternoon']
        ]
      },
      wrong: [
        { what: 'A large change gets a quick "looks good".', seen: 'A fault in production traces back to a file that drew no comment.', then: 'The team caps the size of a pull request and sends big ones back to be split.' },
        { what: 'People stop reading the AI comments.', seen: 'Findings are dismissed in bulk, and a real one goes with them.', then: 'Noisy categories are turned off, and the team samples dismissed comments each month.' }
      ],
      words: [
        ['Diff', 'The view of exactly which lines were added, changed or removed.'],
        ['Main branch', 'The shared version of the code that releases are built from.'],
        ['Cache', 'A short-term copy kept so that the same question is not asked twice.'],
        ['Caller', 'Another piece of code that uses the one being changed.']
      ],
      real: [
        {
          who: 'Uber',
          year: '2025',
          went: 'well',
          did: 'This ride-hailing company built its own AI reviewer as a second reader, with a stage that filters out weak comments before engineers see them.',
          result: 'It says the tool covers over 90% of about 65,000 code changes a week, and that engineers who respond mark 75% of its comments as useful.',
          by: 'Uber\'s engineering blog, August 2025',
          kind: 'company',
          url: 'https://www.uber.com/us/en/blog/ureview/'
        },
        {
          who: 'Cloudflare',
          year: '2019',
          went: 'badly',
          did: 'This company, which carries the traffic of many websites, had an engineer merge an approved firewall rule. The tests passed, but none checked how much processor time a rule used.',
          result: 'The rule used up the processors across its worldwide network, and the service was down for 27 minutes.',
          by: 'Cloudflare, in its own account of July 2019',
          kind: 'company',
          url: 'https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/'
        }
      ]
    },

    dependency_upgrades: {
      about: [
        'The product stands on code that others wrote: a framework, a database, hundreds of libraries. Each version is supported for a while and then no longer gets security fixes. Before that date engineers move to the next one, which usually means editing hundreds of places that currently work.',
        'No customer asks for it and nothing looks different afterwards, so it waits. Then a deadline or a security hole forces the whole jump at once. The risky changes are the quiet ones, where the code still runs but behaves a little differently.'
      ],
      hand: [
        'A major version can list dozens of breaking changes. Some are a single line in a long guide and never produce an error message.',
        'A text search finds the obvious uses. It misses calls built from strings, wrappers that somebody wrote years ago, and settings that rely on a default.',
        'The bulk of the hours, and dull ones. Two weeks in, colleagues have changed the same files and the work has to be merged again.',
        'A failing test is the good case. The hard one is a test that passes while the product now does something slightly different.',
        'The team rehearses the switch to the standby and checks how many errors the service may still make this month. A spent budget means waiting.',
        'First a small share of traffic, then more. Somebody watches the graphs, and an average can hide one customer for whom everything fails.'
      ],
      ai: [
        'The agent turns the guide into a list of call sites. A changed default may show up as a note with nothing to edit.',
        'Many small pull requests run in parallel. Engineers can read them, but thirty similar diffs in a row invite skimming.',
        'Simple failures such as renamed functions are fixed automatically. It must not loosen an assertion to get a pass; engineers check that it has not.',
        'What is left needs someone who knows why the old behavior mattered: ordering, rounding, retries, waiting times.',
        'The Staff Engineer orders the stages so that they can be undone, and decides after each one whether to go on. The agent does not promote a release.'
      ],
      example: {
        title: 'Fourteen seconds at one customer',
        start: 'On Monday, September 7, a dependency alert says the web framework loses support on October 31. The next major version has 38 breaking changes. One of them: an outgoing call now gives up after 10 seconds, where before it waited as long as it took.',
        hand: [
          { at: 'Mon Sep 7, 09:00', who: 'eng_staff', spent: 6, text: 'Reads the alert, changelog and guide, and writes the plan. The timeout gets one line.', doc: 'Dependency alert' },
          { at: 'Tue Sep 8, 09:00', who: 'eng_swe', spent: 8, text: 'Searches for every use: 212 call sites in 31 packages.' },
          { at: 'Sep 9 to 16', who: 'eng_swe', spent: 22, text: 'Rewrites package by package. Nothing about timeouts needs a code change.' },
          { at: 'Sep 17 to 18', who: 'eng_swe', spent: 14, text: 'Fixes failing tests until all pass.' },
          { at: 'Mon Sep 21, 09:00', who: 'eng_staff', spent: 4, text: 'Rehearses the failover and checks the error budget.' },
          { at: '14:00', who: 'eng_staff', spent: 3, text: 'Splits the work into stages and asks for 5% of traffic.', doc: 'Staged rollout request' },
          { at: 'Tue Sep 22, 10:00', who: 'eng_staff', spent: 3, text: 'Sees 0.4% errors, within budget, then sorts them by customer. Every one is Corvandel Insurance.' }
        ],
        ai: [
          { at: 'Mon Sep 7, 09:00', who: 'ai', text: 'Maps 212 call sites in 31 packages and notes the timeout: no code to change.', doc: 'Dependency alert' },
          { at: '10:00', who: 'eng_staff', spent: 3, text: 'Checks the map and sends the order of work.', doc: 'Upgrade plan' },
          { at: '14:00', who: 'ai', text: 'Opens 31 pull requests, one per package.', doc: 'Migration pull request' },
          { at: 'Tue Sep 8, 09:00', who: 'eng_swe', spent: 9, text: 'Reviews all 31 pull requests.' },
          { at: 'Wed Sep 9, 09:00', who: 'eng_swe', spent: 12, text: 'Takes the tests the agent could not fix, mostly a changed sort order.' },
          { at: 'Mon Sep 14, 10:00', who: 'eng_staff', spent: 3, text: 'Approves the stages and asks for 5% of traffic.', doc: 'Staged rollout request' },
          { at: 'Tue Sep 15, 11:00', who: 'eng_staff', spent: 3, text: 'Sees 0.4% errors, within budget, and sorts them by customer: all Corvandel.' }
        ],
        decision: 'The Staff Engineer stops the stage, although 0.4% is within the 1% that the error budget allows. Corvandel\'s system takes 14 seconds to answer, so every call to it through the new version failed. The team writes a 30 second limit into the code and starts the stage again.',
        result: [
          ['Alert to first 5% of traffic', '15 days', '8 days']
        ]
      },
      wrong: [
        { what: 'A default changes and no test notices.', seen: 'A customer reports that an integration stopped right after a release.', then: 'The stage is rolled back, and the old value goes back into the code, where everybody can read it.' },
        { what: 'The upgrade branch lives for weeks and drifts from the main branch.', seen: 'Merge conflicts every morning, and fixes made twice.', then: 'The team moves one package at a time, with code that works on both versions.' }
      ],
      words: [
        ['End of support', 'The date after which a version gets no more security fixes.'],
        ['Breaking change', 'A change in a new version that stops old code working as before.'],
        ['Error budget', 'How much failure the service may have in a period before releases pause.'],
        ['Timeout', 'How long a program waits for an answer before it gives up.']
      ],
      real: [
        {
          who: 'Airbnb',
          year: '2025',
          went: 'well',
          did: 'This home rental company had language models rewrite old test files for a newer testing library, with automated checks and retries for each file.',
          result: 'Nearly 3,500 files were moved in six weeks. The company had estimated 1.5 years of engineering time by hand.',
          by: 'Airbnb, in an engineering post of March 2025',
          kind: 'company',
          url: 'https://airbnb.tech/infrastructure/accelerating-large-scale-test-migration-with-llms/'
        },
        {
          who: 'Reddit',
          year: '2023',
          went: 'badly',
          did: 'This large discussion site upgraded Kubernetes, the software that runs its servers. The new version dropped an old label that part of the network setup still relied on.',
          result: 'The site was down for 314 minutes. The team finally restored from a backup, a step it had not practiced on the live system.',
          by: 'The Pragmatic Engineer newsletter and an engineer\'s blog, both on Reddit\'s own review',
          kind: 'press',
          url: ['https://newsletter.pragmaticengineer.com/p/real-world-engineering-10', 'https://geek-cookbook.funkypenguin.co.nz/blog/2023/03/24/post-mortem-reddit-pi-day-kube-1.25/']
        }
      ]
    },

    incident_response: {
      about: [
        'A pager goes off: errors are rising, or customers say the service is failing. The engineer on call has to find what is broken, stop the harm, tell people what is happening and later write down why. Stopping it comes first. The full explanation can wait until tomorrow.',
        'Most failures follow a change, so suspicion falls on whatever changed last. Under pressure that guess becomes an action within minutes. A wrong action can turn a partial failure into a total one, while every customer is watching the status page.'
      ],
      hand: [
        'The page reaches one person. They open a channel, name a lead and somebody to write updates, or else five people debug and nobody talks to customers.',
        'Graphs, logs and the release list sit in different tools. Configuration changes are often kept somewhere else again, and are looked at late.',
        'One idea at a time: the database, the cloud provider, the last release. Each test costs minutes during which customers see errors.',
        'Rolling back is the usual first move. It assumes that the old version brings back the old state, which is not always so.',
        'Days later, times are copied out of chat messages. Who decided what, and why, is partly reconstructed from memory.',
        'The room agrees on fixes. A fix with nobody\'s name on it sits in a backlog until the failure comes back.'
      ],
      ai: [
        'It starts with the alert and reads metrics, logs, traces and releases side by side. It looks where it is told to look, and how far back.',
        'A likely cause with its evidence, in the channel within minutes. A tidy explanation is persuasive, also when it rests on timing alone.',
        'The timeline is taken from timestamps. The status text is a draft: what to admit and promise to customers is for a person to say.',
        'The lead asks what the proposal does not explain. Rolling back changes a live system, so a person who knows its history decides.',
        'The team checks the draft against what people actually saw, and picks the fixes it will really pay for.'
      ],
      example: {
        title: 'The release that only woke it up',
        start: 'On Tuesday, November 17, at 14:00, a release restarts 4 of 12 application servers. At 14:09 the on-call engineer is paged: one request in three times out. The release changed the color and wording of a settings screen.',
        hand: [
          { at: 'Tue Nov 17, 14:09', who: 'plat_sre', spent: 0.5, text: 'Takes the page, opens a channel and calls for help.', doc: 'Incident escalation' },
          { at: '14:15', who: 'plat_sre_sr', spent: 0.5, text: 'Sees the release nine minutes before the errors and asks to roll it back.', doc: 'Rollback request' },
          { at: '14:40', who: 'plat_sre', spent: 1, text: 'Checks the database and the cloud provider. Both look healthy.' },
          { at: '14:45', who: 'eng_sr', spent: 0.5, text: 'Rolls back. That restarts all 12 servers, and now every request fails.' },
          { at: '15:00', who: 'plat_sre_sr', spent: 0.25, text: 'Tells Support the whole service is down.', doc: 'Status page update' },
          { at: '15:15', who: 'plat_sre_sr', spent: 0.75, text: 'Finds Friday\'s setting: 10 database connections per server instead of 100, read only at startup.' },
          { at: '16:00', who: 'plat_sre_sr', spent: 0.5, text: 'Sets it back to 100. The service recovers at 16:10.' },
          { at: 'Wed Nov 18, 10:00', who: 'plat_sre_sr', spent: 2, text: 'Rebuilds the timeline from chat and writes it up.', doc: 'Postmortem' },
          { at: 'Fri Nov 20, 11:00', who: 'plat_sre_sr', spent: 3, text: 'Three people meet for an hour and file the fixes.', doc: 'Follow-up action item' }
        ],
        ai: [
          { at: 'Tue Nov 17, 14:09', who: 'plat_sre', spent: 0.25, text: 'Takes the page and opens the channel.' },
          { at: '14:13', who: 'ai', text: 'Posts: errors began after the 14:00 release. Suggests rolling it back.' },
          { at: '14:15', who: 'plat_sre_sr', spent: 0.25, text: 'Sees that only the four restarted servers fail. A rollback would restart the other eight.' },
          { at: '14:30', who: 'plat_sre_sr', spent: 0.25, text: 'Holds the rollback and asks what else a restart would pick up.' },
          { at: '14:32', who: 'ai', text: 'Finds Friday\'s change: 10 database connections per server instead of 100.' },
          { at: '14:45', who: 'plat_sre_sr', spent: 0.5, text: 'Confirms it, sets 100 and restarts the four. Errors stop at 14:55.' },
          { at: '15:15', who: 'plat_sre_sr', spent: 0.25, text: 'Edits the drafted notice for Support to use.', doc: 'Status page update' },
          { at: 'Wed Nov 18, 10:00', who: 'plat_sre_sr', spent: 1.25, text: 'Corrects the drafted postmortem: the release was the trigger, not the cause.', doc: 'Postmortem' },
          { at: 'Fri Nov 20, 11:00', who: 'plat_sre_sr', spent: 1.75, text: 'Reviews it with two engineers and files the fixes.', doc: 'Follow-up action item' }
        ],
        decision: 'No rollback. The release had changed nothing that could time out, and the eight servers that had not restarted were healthy. Restarting them, with old code or new, would have loaded Friday\'s setting. It was meant for the test system and had waited four days for a restart.',
        result: [
          ['Errors stopped', '16:10', '14:55'],
          ['Every request failing', '80 minutes', 'never']
        ]
      },
      wrong: [
        { what: 'The status page says "resolved" while some customers still see errors.', seen: 'Support gets new tickets after the all-clear.', then: 'The incident is reopened, and recovery is checked per customer and not only on the average.' },
        { what: 'The postmortem blames a person.', seen: 'The next time, people describe what they did more carefully than what happened.', then: 'The write-up is redone around what the system allowed, and why it looked reasonable then.' }
      ],
      words: [
        ['On call', 'The duty to answer alerts at any hour, taken in turns.'],
        ['Rollback', 'Going back to the version that ran before the latest release.'],
        ['Status page', 'The public page that says what is working and what is not.'],
        ['Postmortem', 'The written account of an incident: what happened, why and what changes.']
      ],
      real: [
        {
          who: 'Knight Capital',
          year: '2012',
          went: 'badly',
          did: 'The regulator\'s order says that a new release at this US trading firm missed one of eight servers, where old code woke up and flooded the stock market with orders. To stop it, staff removed the new code from the other seven.',
          result: 'That made it worse, because the old code now acted there too. The firm lost more than $460 million.',
          by: 'US Securities and Exchange Commission, order of October 2013',
          kind: 'regulator',
          url: 'https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf'
        },
        {
          who: 'Meta',
          year: '2024',
          went: 'mixed',
          did: 'This American social media company built a tool for people investigating failures that narrows thousands of recent code changes down to the five most likely causes.',
          result: 'In tests on past incidents in its web code, the true cause was among the five in 42% of cases at the start of an investigation.',
          by: 'Meta, on its engineering site in June 2024',
          kind: 'company',
          url: 'https://engineering.fb.com/2024/06/24/data-infrastructure/leveraging-ai-for-efficient-incident-response/'
        }
      ]
    },

    security_questionnaire: {
      about: [
        'Before a company buys, its security people send a spreadsheet or a portal with 150 to 300 questions: who can see our data, how is it encrypted, what happens after a breach. A compliance analyst collects the answers, an engineer signs them off, and the account team sends them back.',
        'The deal waits until the answers arrive. And an answer is not marketing text: buyers attach it to the contract. The dangerous one is a sentence that was true when somebody first wrote it and has been copied ever since.'
      ],
      hand: [
        'The deal size and due date come with it, and often a confidentiality agreement has to be signed before any report may be shared.',
        'The same control is asked about in ten ways. The nearest old answer is copied, with its old date and its old scope.',
        'Engineers answer between other work, briefly. A question left in a chat on Tuesday can still be open on Thursday.',
        'Yes, no or partly, with a policy or report attached. A "no" with a plan and a date is better than a vague yes.',
        'The engineer who signs sees 200 finished answers and a due date of tomorrow. Reading all of them properly is rare.'
      ],
      ai: [
        'Rows, drop-down fields and attachments are read into one list, including questions hidden on a second tab.',
        'Every answer points to its source. The source may be correct and still describe the company as it was last spring.',
        'Questions without a good source are routed to an expert. An old answer repeated many times looks like a very good source.',
        'A promise about deadlines, breach notices or where data stays is a commitment. The analyst rewords it or refuses it.',
        'The engineer signs for what is true today, including what changed after the last audit.'
      ],
      example: {
        title: 'Encrypted everywhere, until September',
        start: 'On Monday, November 9, Ulmarric Health, which is about to buy 250 seats for €90,000 a year, sends 212 questions, due Friday. Number 88: "Are all backups encrypted?" Loomstack has answered yes for years. Since September 8 it has also run a second cloud region.',
        hand: [
          { at: 'Mon Nov 9, 09:00', who: 'sh_prospect', text: 'Sends the spreadsheet with 212 questions.', doc: 'Security questionnaire' },
          { at: '09:30', who: 'sales_se', spent: 0.25, text: 'Passes it on with the deal size and date.', doc: 'Questionnaire handoff' },
          { at: 'Tue Nov 10, 09:00', who: 'plat_grc', spent: 3, text: 'Searches old questionnaires and policies.' },
          { at: '13:00', who: 'plat_grc', spent: 2.5, text: 'Writes the answers. For number 88, copies the yes used 14 times before.' },
          { at: 'Wed Nov 11, 10:00', who: 'plat_sec', spent: 1.5, text: 'Answers 17 new technical questions.', doc: 'Technical control question' },
          { at: 'Thu Nov 12, 14:00', who: 'plat_sec', spent: 0.75, text: 'Signing off, stops at 88 and looks at the new region: the nightly export copy is not encrypted. Switches it on.' },
          { at: 'Fri Nov 13, 11:00', who: 'sales_se', text: 'Returns the corrected answers through the portal.', doc: 'Questionnaire response' }
        ],
        ai: [
          { at: 'Mon Nov 9, 09:30', who: 'ai', text: 'Drafts 212 answers and flags 23. Number 88 is not one of them: yes, citing the SOC 2 report and 14 past answers.' },
          { at: '14:00', who: 'plat_grc', spent: 1, text: 'Reviews the 23 flagged answers and every promise.', doc: 'Questionnaire handoff' },
          { at: 'Tue Nov 10, 09:00', who: 'plat_sec', spent: 0.5, text: 'Sees that the cited report ends on June 30, before the new region, and checks it: one backup copy is not encrypted.' },
          { at: '11:00', who: 'plat_sec', text: 'Switches encryption on and confirms the old copies are rewritten.' },
          { at: '14:00', who: 'sales_se', text: 'Returns the answers with the dates of the gap.', doc: 'Questionnaire response' }
        ],
        decision: 'The answer says what happened: all backups are encrypted today, and in the new region one nightly export copy was not, from September 8 until the day it was found. A plain yes would have been true from that hour and false about the two months before. The Security Engineer will not put a signature under that.',
        result: [
          ['Answers with the buyer', 'after 4 days', 'the next day'],
          ['Last backup copy encrypted', 'Nov 12', 'Nov 10']
        ]
      },
      wrong: [
        { what: 'An answer promises something the product does not do.', seen: 'Months later, when the customer invokes it after an incident or in an audit.', then: 'Legal reads what was signed, and the company builds the control or negotiates.' },
        { what: 'The answer library grows old.', seen: 'Two questionnaires in one month say different things about data retention.', then: 'Somebody is named for each answer, with a review date, and expired ones are not offered.' }
      ],
      words: [
        ['Security questionnaire', 'A buyer\'s list of questions on how a supplier protects data.'],
        ['SOC 2 report', 'An auditor\'s report on security controls over a stated period in the past.'],
        ['Encrypted at rest', 'Stored scrambled, so that a copied file is unreadable without the key.'],
        ['Region', 'A separate location of the cloud provider, set up and configured on its own.']
      ],
      real: [
        {
          who: 'Sprout Social',
          year: '2026',
          went: 'well',
          did: 'This social media software company lets AI answer security questions from a library that its own team curates and limits.',
          result: 'According to the vendor, AI handles 98% of the questions, its first answers are almost 90% accurate, and 200 hours of manual work a year are gone.',
          by: 'Conveyor, the seller of the tool, May 2026',
          kind: 'vendor',
          url: 'https://www.conveyor.com/blog/how-to-use-ai-to-manage-to-customer-security-reviews-at-scale-with-examples'
        },
        {
          who: 'MORSECORP',
          year: '2025',
          went: 'badly',
          did: 'This US defense contractor reported its security score to the Pentagon as 104, where 110 is the top. A consultant it hired later put it at -142. The reported score stayed for almost another year.',
          result: 'The company admitted these facts and agreed to pay $4.6 million to settle allegations under the law against false claims.',
          by: 'US Attorney for Massachusetts, March 2025, as posted by the GSA Inspector General',
          kind: 'regulator',
          url: 'https://www.gsaig.gov/news/defense-contractor-morsecorp-inc-agrees-pay-46-million-settle-cybersecurity-fraud-allegations'
        }
      ]
    },

    vuln_remediation: {
      about: [
        'Scanners read the code, the libraries and the container images and report what looks dangerous, often the same flaw several times. For each finding somebody decides whether it can be exploited here, how bad that would be, and who fixes it by when. The policy sets the deadline from the severity.',
        'A scanner knows the pattern, not the product. It can mark as critical a function nobody calls, and as medium a hole in front of salary data. A team that simply works down the list from the top spends its week in the wrong order.'
      ],
      hand: [
        'The code, library and image scanners each export their own list. The same flaw appears under two names and is matched by eye.',
        'The question that matters: can input from outside reach the vulnerable line? Answering it means following the code backwards.',
        'The scanner\'s score is a starting point. What data sits behind the flaw and who can sign in move it up or down.',
        'A library upgrade with a new major version can turn a one-line fix into days, with the deadline still running.',
        'The auditor later picks findings at random and wants the date found, the date fixed and the proof.'
      ],
      ai: [
        'Duplicates are merged and likely false alarms set aside with a reason, which somebody can reopen.',
        'It traces whether the code can be reached. Whether the data behind it is sensitive is often written nowhere in the code.',
        'The fix, its test and a clean rescan arrive as one pull request. A clean rescan shows that the pattern is gone, not that the hole is.',
        'A person goes through the diff and, where an upgrade is risky, tries the affected feature by hand.',
        'Only a person may accept a risk or change a deadline, because customers and auditors will want a name behind that decision.'
      ],
      example: {
        title: 'Medium, until you open the file',
        start: 'On Monday, December 7, the code scan reports a medium finding: export download links use a number that counts up. Anyone signed in at a customer can change the number and fetch a file that a colleague exported. Medium findings have 90 days.',
        hand: [
          { at: 'Mon Dec 7, 09:00', who: 'plat_sec', spent: 10, text: 'Exports the scans and merges duplicates.' },
          { at: '09:10', who: 'plat_sec', spent: 20, text: 'Changes the number in a test account and receives another user\'s file.' },
          { at: '09:30', who: 'plat_sec', spent: 10, text: 'Knows that customers export salary approvals. Raises it to high: 30 days.', doc: 'Vulnerability ticket' },
          { at: '14:00', who: 'eng_swe', spent: 30, text: 'Replaces the number with a random key and checks who owns the file.' },
          { at: 'Tue Dec 8, 10:00', who: 'eng_swe', spent: 10, text: 'Tests it and sends it for security review.', doc: 'Security fix pull request' },
          { at: '14:00', who: 'plat_sec', spent: 10, text: 'Retests, closes the finding and files the proof.', doc: 'Remediation evidence' }
        ],
        ai: [
          { at: 'Mon Dec 7, 09:00', who: 'ai', text: 'Confirms the link is reachable and rates it medium: it requires a sign-in at the same company.' },
          { at: '09:05', who: 'ai', text: 'Opens a fix with a random key, an ownership check and a test.', doc: 'Security fix pull request' },
          { at: '10:00', who: 'plat_sec', spent: 7, text: 'Raises it to high, since exports can hold salaries. The download log shows no misuse.', doc: 'Vulnerability ticket' },
          { at: '11:00', who: 'eng_swe', spent: 15, text: 'Reads the change and merges it.' },
          { at: '14:00', who: 'eng_swe', spent: 8, text: 'Tries it by hand: the owner gets the file, a colleague is refused.' }
        ],
        decision: 'High, not medium. The score counted the sign-in as protection. But the people who can sign in at a customer include exactly those who must not read a colleague\'s salary. Nobody had done it, according to the log, and the fix ships that week instead of some time before March.',
        result: [
          ['Fix merged and checked', 'the next day', 'the same day']
        ]
      },
      wrong: [
        { what: 'A real hole is filtered out as a false alarm.', seen: 'In a penetration test, or when a customer\'s researcher reports it.', then: 'The dismissal rule is withdrawn, and everything it closed is checked again.' },
        { what: 'A fix is merged but never reaches production.', seen: 'The next scan of the running containers still shows the old library.', then: 'A finding counts as closed only when the running version no longer has it.' }
      ],
      words: [
        ['Finding', 'One thing a scanner reports as a possible weakness.'],
        ['Reachable', 'Said of weak code that input from outside can actually get to.'],
        ['Severity', 'How bad a flaw is, in steps from low to critical, which sets the deadline.'],
        ['Risk acceptance', 'A signed decision to live with a flaw for now, and under which safeguards.']
      ],
      real: [
        {
          who: 'Equifax',
          year: '2017',
          went: 'badly',
          did: 'According to the FTC, this US credit reporting company ordered a critical flaw patched within 48 hours in March 2017, then did not check that it was done. One database stayed open.',
          result: 'The breach affected about 147 million people. In a settlement, Equifax agreed to pay at least $575 million.',
          by: 'Federal Trade Commission, July 2019',
          kind: 'regulator',
          url: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach'
        },
        {
          who: 'Google',
          year: '2024',
          went: 'mixed',
          did: 'This American technology company built a pipeline that asks its Gemini model to write fixes for bugs found by sanitizers, tools that catch faults while code runs, for people to review.',
          result: 'It fixed 15% of the bugs found during unit tests, which meant hundreds of bugs patched.',
          by: 'Google security engineers, in a 2024 technical report',
          kind: 'company',
          url: 'https://research.google/pubs/ai-powered-patching-the-future-of-automated-vulnerability-fixes/'
        }
      ]
    },

    month_end_close: {
      about: [
        'Finance has eight business days to say what Loomstack earned last month. Bank, card, billing and payroll records come in, each new contract is read for when its money counts, and out go signed books and a flash report.',
        'A subscription is paid for in one moment and earned over months. If the two are mixed up, one month looks brilliant and the next ones look weak. Management then hires and spends on the strength of a number that was never there.'
      ],
      hand: [
        'Statements are lined up against the ledger in spreadsheets. A tick says that the money arrived, not that it was booked to the right place.',
        'Each new order form is read to the last page, because a start date, a free month or a way out changes the schedule. The schedule is then typed month by month.',
        'Agency work done but not billed is estimated. Money billed ahead waits as deferred revenue and is released monthly.',
        'Sales counts a deal when it is signed, billing when it is invoiced, the ledger when it is earned. The differences are traced contract by contract, usually late in the week.',
        'Every large movement against budget needs a sentence saying why. Under time pressure, the first plausible reason tends to be the one that goes in.',
        'The Controller questions the judgments before signing. A change made now runs through the schedules, the commentary and the flash report again.'
      ],
      ai: [
        'Matching runs every day, so the month does not start with a pile. An item it cannot place stays open for a person and is not forced onto a near match.',
        'It builds the monthly schedule from the order form and marks unusual wording with the page. It does not decide what a way out means for the accounting.',
        'Entries are drafted, not final. The commentary explains what the ledger says, so a wrong posting can get a fluent and convincing reason.',
        'Accountants work the open list and judge the marked contracts. This is where most of the remaining hours go, because each one needs the contract open.',
        'The Controller signs and answers to the auditor. A suggestion nobody can explain does not pass.'
      ],
      example: {
        title: 'Three years of fees in one September',
        start: 'On Thursday, October 1, the September bookings arrive. Among them is Nyquane Freight: 500 seats for three years, €540,000, all paid in advance, service from September 1. September\'s revenue budget is €1,700,000, and the ledger already shows €2,230,000.',
        hand: [
          { at: 'Thu Oct 1, 09:00', who: 'sales_revops', text: 'Sends the month\'s closed deals with their terms, Nyquane Freight at the top.', doc: 'Bookings report' },
          { at: 'Oct 1 to 6', who: 'fin_acct', spent: 30, text: 'Reconciles the accounts. The €540,000 is in the bank and matches its invoice, so it is ticked.', doc: 'Account reconciliations' },
          { at: 'Oct 1 to 6', who: 'fin_rev_acct', spent: 32, text: 'Builds the schedules. Page four lets Nyquane leave after month 12 and get the rest back. Revenue: €15,000 a month.', doc: 'Revenue schedule' },
          { at: 'Oct 7 to 9', who: 'fin_acct', spent: 18, text: 'Books accruals, prepaid costs and deferred revenue for the other contracts.' },
          { at: 'Oct 7 to 8', who: 'fin_rev_acct', spent: 16, text: 'Ties ledger to schedules. A new product code for prepaid deals has no deferral rule, so all €540,000 went to revenue.' },
          { at: 'Fri Oct 9, 09:00', who: 'fin_fpa', spent: 8, text: 'Rewrites a commentary that had begun with a record month. September is €1,705,000, just above budget.', doc: 'Variance commentary' },
          { at: 'Mon Oct 12, 09:00', who: 'fin_controller', spent: 4, text: 'Agrees that the contract counts as one year, with the rest refundable.' },
          { at: '14:00', who: 'fin_head', spent: 2, text: 'Confirms the books are closed, on business day eight.', doc: 'Close sign-off memo' }
        ],
        ai: [
          { at: 'Thu Oct 1, 09:00', who: 'sales_revops', text: 'Sends the month\'s closed deals with their terms, Nyquane Freight at the top.', doc: 'Bookings report' },
          { at: '09:20', who: 'ai', text: 'Reads the order form, schedules €15,000 a month and marks the way out on page four.' },
          { at: '09:30', who: 'ai', text: 'Drafts the commentary from the ledger: revenue 31% over budget, driven by one large new customer, Nyquane Freight.' },
          { at: 'Oct 1 to 5', who: 'fin_acct', spent: 20, text: 'Clears unmatched items and checks the drafted accruals.' },
          { at: 'Oct 1 to 6', who: 'fin_rev_acct', spent: 24, text: 'Sees schedule and ledger disagree, finds the product code without a deferral rule, and treats the contract as one year.', doc: 'Revenue schedule' },
          { at: 'Wed Oct 7, 10:00', who: 'fin_fpa', spent: 6, text: 'Replaces the drafted explanation: September is €1,705,000, just above budget.', doc: 'Variance commentary' },
          { at: 'Thu Oct 8, 09:00', who: 'fin_controller', spent: 8, text: 'Reviews the judgments, has the billing rule fixed and signs.' },
          { at: '16:00', who: 'fin_head', spent: 2, text: 'Confirms the books are closed, on business day six.', doc: 'Close sign-off memo' }
        ],
        decision: 'September gets €15,000 from Nyquane Freight. Another €165,000 is deferred for the rest of year one, and €360,000 is booked as money that may have to go back. The way out on page four decides it: until month 12 has passed, years two and three are not Loomstack\'s to count.',
        result: [
          ['Books closed', 'business day eight', 'business day six'],
          ['Wrong revenue noticed', 'Wed Oct 7', 'Thu Oct 1']
        ]
      },
      wrong: [
        { what: 'A new billing code is set up without a rule for spreading the revenue.', seen: 'Ledger and schedule disagree, or a month jumps for no commercial reason.', then: 'The posting is reversed and every invoice under that code is checked.' },
        { what: 'A promise in an email or side letter changes a contract Finance has already read.', seen: 'The customer invokes it months later, or the auditor finds it.', then: 'The schedule is rebuilt, and the promise goes onto an order form.' },
        { what: 'An accrual is forgotten.', seen: 'The invoice arrives next month and that month\'s costs look too high.', then: 'It is booked late with a note.' }
      ],
      words: [
        ['Revenue recognition', 'The rules for the month in which money counts as earned.'],
        ['Deferred revenue', 'Money billed for service that has not been delivered yet.'],
        ['Accrual', 'A cost entered for work already received, while the invoice is still missing.'],
        ['Flux analysis', 'Comparing each figure with budget and last month, and explaining the large movements.']
      ],
      real: [
        {
          who: 'Accounting firms in a university study',
          year: 'undated',
          went: 'mixed',
          did: 'Researchers from Stanford and MIT studied transaction records from 79 small and midsize firms using AI accounting software, and surveyed 277 accountants.',
          result: 'Monthly close time fell by 7.5 days. But 62% of those surveyed worried about errors, and the researchers saw accountants tend to follow the software\'s suggestion even for uncertain transactions.',
          by: 'Jung Ho Choi and Chloe Xie, reported by MIT Sloan',
          kind: 'study',
          url: 'https://mitsloan.mit.edu/ideas-made-to-matter/how-generative-ai-can-make-accountants-more-productive'
        },
        {
          who: 'MicroStrategy',
          year: '1998 to 2000',
          went: 'badly',
          did: 'According to the US securities regulator, this software company booked license revenue at once on deals that still required significant services or future products.',
          result: 'The restatement cut revenue by about $66 million of $365 million reported, and the shares lost over 60% in one day. Three officers agreed to pay $10 million plus penalties, without admitting or denying the charges.',
          by: 'US Securities and Exchange Commission, December 2000',
          kind: 'regulator',
          url: 'https://www.sec.gov/litigation/litreleases/lr-16829'
        }
      ]
    },

    recruiting: {
      about: [
        'A manager gets approval to fill a role. A posting, hundreds of applications, calls and interviews follow, and at the end one offer. Recruiting decides who is seen; the hiring manager and interviewers decide who is hired.',
        'Trouble starts when the criteria are vague or forgotten. Good candidates wait weeks for a slot and take another job, and the debrief becomes a vote on who was likable instead of who can do the work.'
      ],
      hand: [
        'The manager lists ten wishes; the recruiter cuts them to the few that are truly required. Each extra must-have quietly shrinks the group that applies.',
        'Profiles are searched by hand and messages written one by one. Most get no answer, so the recruiter sends far more than the number of people needed.',
        'A phone screen settles salary, notice period and right to work, which otherwise end a process late.',
        'Four interviewers, one candidate with a current job, two time zones. One declined invitation and the whole loop is rebuilt.',
        'Cards arrive late, often after people have talked. The debrief then repeats whoever spoke first.',
        'Salary must fit the band and equity the plan. A change of level means a new approval, while the candidate may be holding another offer.'
      ],
      ai: [
        'It drafts the posting from the requisition and suggests people to contact. The recruiter removes invented requirements and decides who gets a message.',
        'Each rank comes with the criteria it found and did not find. It rejects nobody: a career change or an odd job title can hide a strong applicant.',
        'Slots are proposed and rebooked without the recruiter. From recordings it drafts what was asked and answered, and leaves a skill empty when nothing was said.',
        'The recruiter reads well below the top of the ranking, speaks to candidates and can defend every rejection.',
        'The hiring manager and the interviewers decide. A draft note records what was discussed, not whether the answer was any good.'
      ],
      example: {
        title: 'Four yes votes, one opinion',
        start: 'On Tuesday, September 8, a senior backend role is approved at €78,000 to €92,000. One skill is a must: designing a database from scratch, because billing data has to be rebuilt by spring. Indra Wexcombe applies, and all four interviewers vote strong yes.',
        hand: [
          { at: 'Tue Sep 8, 09:00', who: 'eng_mgr', text: 'Sends the role, the salary band and the must-have skills.', doc: 'Job requisition' },
          { at: 'Sep 8 to 22', who: 'fin_recruiter', spent: 12, text: 'Writes and posts the job description, then messages people one by one.' },
          { at: 'Sep 14 to 30', who: 'fin_recruiter', spent: 14, text: 'Reads every application, phones the promising ones and sends five names on.', doc: 'Candidate shortlist' },
          { at: 'Sep 30 to Oct 1', who: 'fin_recruiter', spent: 4, text: 'Builds interview loops around the calendars.' },
          { at: 'Mon Oct 5, 12:00', who: 'eng_sr', text: 'After the first interview, writes in the team chat: Indra is brilliant, do not let this one get away.' },
          { at: 'Thu Oct 8, 10:00', who: 'eng_sr', spent: 1, text: 'Files a scorecard after all four interviews are over.', doc: 'Interview scorecard' },
          { at: '14:00', who: 'fin_recruiter', spent: 2, text: 'Chases the rest and notices three cards use the same phrase, taken from the chat.' },
          { at: 'Fri Oct 9, 09:00', who: 'eng_mgr', spent: 2, text: 'Finds no card with a single example of database design and adds a design session, held on Tuesday.' },
          { at: 'Wed Oct 14, 10:00', who: 'fin_recruiter', spent: 2, text: 'Prepares an offer one level down, at €72,000.', doc: 'Offer approval request' },
          { at: 'Thu Oct 15, 09:00', who: 'fin_people_mgr', spent: 1, text: 'Approves the changed level and, once Indra accepts, orders laptop and access.', doc: 'New hire setup request' }
        ],
        ai: [
          { at: 'Tue Sep 8, 09:00', who: 'eng_mgr', text: 'Sends the role, the salary band and the must-have skills.', doc: 'Job requisition' },
          { at: '10:00', who: 'fin_recruiter', spent: 1, text: 'Cuts two requirements the AI draft added, posts the job and sends outreach.' },
          { at: '14:00', who: 'eng_mgr', spent: 1, text: 'Checks the list and confirms database design as the one must.' },
          { at: 'Sep 14 to Oct 1', who: 'fin_recruiter', spent: 12, text: 'Checks the ranking, phones candidates, owns every no and confirms the booked interviews.', doc: 'Candidate shortlist' },
          { at: 'Thu Oct 8, 09:00', who: 'ai', text: 'Drafts four scorecards from the recordings. Database design is empty on all four: nobody asked about it.' },
          { at: '10:00', who: 'eng_sr', spent: 1.5, text: 'Scores the interview and prepares a design question for one more session.', doc: 'Interview scorecard' },
          { at: 'Fri Oct 9, 09:00', who: 'eng_mgr', spent: 2, text: 'Sets aside four strong yes votes that followed a senior engineer\'s glowing chat message, and tests the gap on Tuesday.' },
          { at: '11:00', who: 'fin_recruiter', spent: 1, text: 'Tells Indra why there is one more round and books it.' },
          { at: 'Wed Oct 14, 10:00', who: 'fin_recruiter', spent: 1.5, text: 'Prepares an offer one level down, at €72,000.', doc: 'Offer approval request' },
          { at: 'Thu Oct 15, 09:00', who: 'fin_people_mgr', spent: 1, text: 'Approves the changed level and, once Indra accepts, orders laptop and access.', doc: 'New hire setup request' }
        ],
        decision: 'Indra is offered a mid-level engineer role and the senior role stays open. In the extra session Indra extended a database well but had never designed one. Four strong votes had followed one enthusiastic message. They measured how much the team liked Indra, not the skill the role was opened for.',
        result: [
          ['Missing skill noticed', 'Fri Oct 9', 'Thu Oct 8']
        ]
      },
      wrong: [
        { what: 'Interviewers compare impressions before writing them down.', seen: 'Scorecards sound alike, sometimes word for word.', then: 'Cards stay hidden until each person has filed, and the debrief starts with the evidence per skill.' },
        { what: 'The ranking pushes down good applicants whose careers look unusual.', seen: 'A recruiter sampling the bottom of the list finds someone worth a call.', then: 'The criterion is rewritten and the ranking is run again.' },
        { what: 'A must-have skill is never assigned to any interviewer.', seen: 'The debrief has ratings but no example for it.', then: 'A short extra session is booked, and the interview plan names an owner per skill.' }
      ],
      words: [
        ['Requisition', 'The approved request to fill one role, with level and salary band.'],
        ['Scorecard', 'An interviewer\'s rating of each skill, with the evidence for it.'],
        ['Debrief', 'The meeting where interviewers compare what they saw and decide.'],
        ['Salary band', 'The lowest and highest pay approved for a role.']
      ],
      real: [
        {
          who: 'Google',
          year: '2026',
          went: 'well',
          did: 'The company interviews with the same questions for every candidate for a job, scores answers on a shared scale and trains interviewers to use it.',
          result: 'It reports that structured interviews predict job performance better than unstructured ones, and that ready questions and scoring guides save 40 minutes per interview on average.',
          by: 'Google\'s own guide to structured interviewing, updated March 2026',
          kind: 'company',
          url: 'https://rework.withgoogle.com/intl/en/guides/a-guide-to-structured-interviewing-for-better-hiring-practices'
        },
        {
          who: 'Australian Public Service',
          year: '2021 to 2022',
          went: 'badly',
          did: 'Some federal agencies used newly designed selection processes with AI and automated tools. Staff who missed out on a promotion could ask an independent reviewer whether the best person had won.',
          result: 'Reviews overturned 12 promotion decisions that year. The Merit Protection Commissioner said the AI and automation processes led to a number of them, and issued guidance for agencies.',
          by: 'Merit Protection Commissioner, October 2022, and Region Canberra on the annual report',
          kind: 'audit',
          url: ['https://www.mpc.gov.au/sites/default/files/2022-10/Media%20Release%20Merit%20Protection%20Commissioner%20tables%202021-22%20Annual%20Report.pdf', 'https://region.com.au/more-public-servants-asking-for-reviews-of-promotion-decisions/609052']
        }
      ]
    },

    vendor_invoices: {
      about: [
        'Suppliers send invoices by email, and employees pay other things by company card. Each one has to be checked against what was ordered, booked to the right account and month, approved by whoever owns the budget, and paid once.',
        'One invoice is a small job; hundreds of them invite shortcuts. A budget owner approves what looks familiar, and the same service can be paid twice through two doors, each of which looks correct on its own.'
      ],
      hand: [
        'Supplier, number, date, amounts and tax are typed from the PDF into the ledger. A digit swapped in the invoice number later hides a duplicate from the system.',
        'The amount is held against the order or contract. Software that was bought with a card often has neither, only a receipt in somebody\'s inbox.',
        'The account follows what was bought, the period follows when it is used. A yearly fee is spread over twelve months and not booked as one month\'s cost.',
        'The budget owner gets an email among a hundred others. A yes often means the supplier is familiar, not that anyone checked what else is being paid to them.',
        'Approved invoices go into the weekly payment run. The order, approval and invoice are filed together so an auditor can follow one payment back.'
      ],
      ai: [
        'Fields are read from the PDF, so nobody types them. A blurred or unusual layout is sent to a person with the doubtful field marked.',
        'It proposes account and period from earlier invoices and the contract. If last year\'s coding was wrong, it repeats it with confidence.',
        'It flags repeats, price jumps and unknown suppliers, and can notice similar card charges. It cannot tell whether two charges buy the same thing or two things.',
        'The budget owner sees the flag beside the approve button. A new supplier is checked by a person, including the bank account.',
        'The accountant opens receipts and contracts for each flag, then releases the run. Money leaves only on a person\'s release.'
      ],
      example: {
        title: 'Paid by invoice, and again by card',
        start: 'On Monday, October 5, Nimbrel Monitoring sends an invoice for €11,880: one year of server monitoring from July 1. A signed order shows the same sum. Engineering also still has a company card paying Nimbrel €990 a month, from before the yearly contract.',
        hand: [
          { at: 'Mon Oct 5, 08:40', who: 'fin_acct', spent: 3, text: 'Downloads the PDF and types the invoice into the ledger.' },
          { at: '08:43', who: 'fin_acct', spent: 2, text: 'Matches it to the signed order: supplier and amount agree.' },
          { at: '08:45', who: 'fin_acct', spent: 2, text: 'Codes it to software, spread over July to June.' },
          { at: '08:47', who: 'fin_acct', spent: 3, text: 'Emails the budget owner and chases the next day. The answer is one word: approved.', doc: 'Invoice approval request' },
          { at: 'Mon Oct 12, 11:00', who: 'fin_acct', spent: 2, text: 'Adds it to the payment run and files order, approval and PDF.', doc: 'Payment run' },
          { at: 'Fri Nov 13', who: 'fin_fpa', text: 'Finds the software budget running high: five card charges since July, €4,950, on top of the invoice.' }
        ],
        ai: [
          { at: 'Mon Oct 5, 08:40', who: 'fin_acct', text: 'The invoice arrives in the payables mailbox.' },
          { at: '08:41', who: 'ai', text: 'Reads it, codes it and matches it to the signed order.' },
          { at: '08:42', who: 'ai', text: 'Flags card charges of €990 under another name on the statement, four since July. It may be a second account.' },
          { at: '09:10', who: 'fin_acct', spent: 2, text: 'Opens the card receipts: the account number is the one on the order. Has the card plan stopped and asks Nimbrel for €3,960 back.' },
          { at: '09:30', who: 'cto', spent: 1, text: 'Sees the flag and the finding, and approves the invoice.', doc: 'Invoice approval request' },
          { at: 'Mon Oct 12, 11:00', who: 'fin_head', text: 'Releases the weekly run with the invoice in it.', doc: 'Payment run' }
        ],
        decision: 'The yearly invoice is paid in full, because it matches a signed order. The card plan is stopped and the four charges are claimed back. The account number on the receipts settles it: a second test account would have been a real cost, but this was one service bought twice.',
        result: [
          ['Double payment found', 'Nov 13, at a budget check', 'Oct 5, before approval'],
          ['Paid twice by then', '€4,950', '€3,960']
        ]
      },
      wrong: [
        { what: 'A team\'s card subscription keeps running after a yearly contract replaces it.', seen: 'A software line runs over budget, or two receipts carry the same account number.', then: 'The card plan is stopped, the money is claimed back and renewals are listed with one owner each.' },
        { what: 'A fraudster writes as a known supplier with new bank details.', seen: 'The account differs from the one on file, or the real supplier asks for its money.', then: 'Changes of bank details are confirmed by phone on a number already held.' },
        { what: 'The same invoice is sent again with a slightly different number.', seen: 'Equal amount and date from one supplier.', then: 'The second copy is rejected and the supplier record is checked for doubles.' }
      ],
      words: [
        ['Purchase order', 'The company\'s written order, which an invoice is later checked against.'],
        ['Budget owner', 'The manager whose budget pays, and who confirms the purchase was wanted.'],
        ['Payment run', 'The batch of approved invoices paid together, usually once a week.'],
        ['Coding', 'Choosing the account, department and month a cost is booked to.']
      ],
      real: [
        {
          who: 'City of Richmond',
          year: '2024 to 2025',
          went: 'mixed',
          did: 'In this Virginia city, the auditor searched two years of payments for likely repeats, such as equal amounts, dates and supplier names, and then asked departments about a sample of 204 invoices.',
          result: '50 were duplicates, worth $5,759,563.64, about 98% of it already recovered. But 27 worth $151,730.22 had not been noticed by anyone, and $141,588.11 of that was still outstanding.',
          by: 'Richmond Office of the City Auditor, May 2026',
          kind: 'audit',
          url: 'https://rva.gov/sites/default/files/2026-05/OCA%202026-09%20Continuous%20Monitoring%20-%20Duplicate%20Payments%205.11.26.pdf'
        }
      ]
    },

    board_deck: {
      about: [
        'Every quarter the board gets a deck a week before it meets: revenue, how many customers stayed and grew, pipeline, cash, risks and what the CEO wants decided. The figures come from several departments, each with its own system and its own habits.',
        'Directors use these pages to decide about money and people, and an investor may rely on them for the next round. A definition that drifts in the company\'s favor is hard to take back once it has been shown.'
      ],
      hand: [
        'Each department head gets a list of questions. Answers come late, in different formats, and with figures counted their own way.',
        'Revenue and cash come from the ledger, pipeline from the CRM, usage from product data. A figure copied into a slide loses the date it was taken.',
        'Finance, sales and customer success rarely agree on the number of customers. Settling why takes longer than building any slide.',
        'The slides show results; the narrative says what they mean and what is asked of the board. Bad news is rewritten most often.',
        'Comments arrive on three versions at once. The pre-read goes out a week ahead, and a number corrected after that needs a note to every director.'
      ],
      ai: [
        'Each figure is pulled from its source system with system and date noted, so anyone can trace it back.',
        'It lines up finance, CRM and product data and lists where they disagree. It applies the status a record carries, even when the status is the problem.',
        'Slides and first commentary follow the board template. The draft states what moved, not whether the definition behind it is still fair.',
        'Somebody asks what really happened to each listed account. Nothing reaches the CEO until both sides agree or the gap is explained.',
        'How a doubtful customer is counted and disclosed is a judgment the CEO has to answer for in the room.'
      ],
      example: {
        title: 'The customer on pause',
        start: 'On Thursday, October 8, with the board meeting on the 29th, retention comes in at 112%, up from 111%. It includes Wickmere Logistics, worth €252,000 a year. Wickmere wrote in July that it would not renew, its contract ended August 31, and the CRM says paused.',
        hand: [
          { at: 'Thu Oct 8, 09:00', who: 'exec_bizops', spent: 4, text: 'Asks every department head for numbers with an explanation, and chases them.', doc: 'Board input request' },
          { at: 'Mon Oct 12', who: 'fin_fpa', spent: 6, text: 'Pulls revenue, burn and cash, and writes up the variance.', doc: 'Financial summary' },
          { at: 'Tue Oct 13', who: 'exec_data', spent: 4, text: 'Pulls usage: nobody at Wickmere has logged in since August.' },
          { at: 'Wed Oct 14, 09:00', who: 'exec_bizops', spent: 6, text: 'Compares the lists. Finance has sent Wickmere no invoice; the CRM still counts the revenue.' },
          { at: '14:00', who: 'fin_fpa', spent: 2, text: 'Recalculates retention without Wickmere: 109%.' },
          { at: 'Oct 15 to 19', who: 'exec_bizops', spent: 8, text: 'Builds the slides, with 109% beside 112% and the reason.', doc: 'Draft board deck' },
          { at: 'Mon Oct 19', who: 'ceo', spent: 3, text: 'Rewrites the story around 109% and the loss of Wickmere.' },
          { at: 'Tue Oct 20', who: 'exec_bizops', spent: 2, text: 'Circulates the draft and merges the comments.' },
          { at: 'Thu Oct 22, 09:00', who: 'ceo', spent: 1, text: 'Sends the pre-read to the investor.', doc: 'Board deck' }
        ],
        ai: [
          { at: 'Thu Oct 8, 09:00', who: 'exec_bizops', text: 'Asks the department heads for commentary.', doc: 'Board input request' },
          { at: '09:10', who: 'ai', text: 'Pulls the figures and drafts the retention slide at 112%, because paused customers stay in.' },
          { at: '09:12', who: 'ai', text: 'Lists a mismatch: Wickmere counts in the CRM, but has no invoice and no logins since August.' },
          { at: 'Fri Oct 9, 09:00', who: 'exec_bizops', spent: 3, text: 'Asks customer success for the July letter and for any signed restart date. There is none.' },
          { at: '13:00', who: 'fin_fpa', spent: 3, text: 'Recalculates without Wickmere and checks the other paused accounts: 109%.', doc: 'Financial summary' },
          { at: 'Wed Oct 14, 10:00', who: 'ceo', spent: 5, text: 'Counts Wickmere as lost and writes what happened and what changes.', doc: 'Draft board deck' },
          { at: 'Fri Oct 16', who: 'cco', spent: 1, text: 'Adds what Wickmere wrote and the spring conversation, labeled as not agreed.' },
          { at: 'Tue Oct 20', who: 'exec_bizops', spent: 3, text: 'Checks every number against its source and prepares the pre-read.' },
          { at: 'Thu Oct 22, 09:00', who: 'ceo', text: 'Sends it to the investor.', doc: 'Board deck' }
        ],
        decision: 'Wickmere counts as lost and the board sees 109%. Customer success had paused the account because Wickmere might return in spring. But there is no contract, no invoice and no date. The talks are reported as a possible win back, and from now on paused needs a signed restart date.',
        result: [
          ['Retention the board sees', '109%', '109%'],
          ['Mismatch on the table', 'Wed Oct 14', 'Thu Oct 8']
        ]
      },
      wrong: [
        { what: 'A lost customer stays in the retention figure under a softer status.', seen: 'Billing and CRM disagree, or nobody at the customer has logged in for weeks.', then: 'The status gets a written rule, and past quarters are restated if they used it.' },
        { what: 'Two slides give different figures for the same thing.', seen: 'A director asks which one is right, in the meeting.', then: 'One source is named per measure and printed under the chart.' },
        { what: 'A figure changes after the pre-read has gone.', seen: 'A late invoice or correction reaches Finance.', then: 'Directors get a short note with old figure, new figure and reason before the meeting.' }
      ],
      words: [
        ['Net revenue retention', 'This year\'s revenue from last year\'s customers, compared with what they paid then.'],
        ['Paused account', 'A customer marked as on hold, neither paying nor counted as lost.'],
        ['Pre-read', 'The papers directors receive before a meeting and are expected to have read.'],
        ['Burn', 'The cash a company spends each month beyond what it takes in.']
      ],
      real: [
        {
          who: 'HeadSpin',
          year: '2019',
          went: 'badly',
          did: 'The head of this California software company gave investors inflated recurring revenue, taken from a tracking spreadsheet that only one person controlled.',
          result: 'Court documents put 2019 recurring revenue at about $10 million, not the claimed $80 million. The valuation was cut from $1.1 billion to $300 million, and the former chief executive pleaded guilty and got 18 months in prison.',
          by: 'Court documents, as reported by The Register in April 2024',
          kind: 'press',
          url: 'https://www.theregister.com/2024/04/22/ceo_headspin_prison'
        }
      ]
    },

    contract_review: {
      about: [
        'A buyer\'s lawyers send back the master services agreement with their changes. Counsel decides what Loomstack can accept, what it answers with other wording and what it refuses, mainly on liability, data protection and payment. Out goes a counter version and a list for sales.',
        'Most changes repeat from deal to deal and pile up at quarter end. A tired reader skims the familiar ones at ten in the evening, and one accepted sentence can cost more than the contract will ever bring in.'
      ],
      hand: [
        'The redline is read from the first page, definitions included. Deleted words matter as much as new ones.',
        'The playbook says what is fine, what is the fallback and what needs approval, for example a liability cap of twelve months of fees.',
        'Security confirms what it can really do, such as how fast a breach would be reported. Sales often hears a delay here as a no.',
        'Each counter gets one line of reason the buyer\'s lawyer can repeat to their own side. That saves a round.',
        'Calls settle what paper does not. Before signing, the final version is compared once more, so that no dropped wording creeps back.'
      ],
      ai: [
        'It lists every change against the standard terms, including small ones in definitions and schedules that a skimming eye passes over.',
        'Each clause is rated on its own, with the reason. A change that is harmless where it stands but alters other clauses can be rated too low.',
        'Counter wording comes from the playbook and past deals. A clause the playbook has never seen gets a weak draft, and counsel writes it.',
        'Counsel reads the clauses together and decides how much risk Loomstack takes. That is a business position, not a text comparison.',
        'Counsel speaks to the other side, trades one point for another and approves the final version.'
      ],
      example: {
        title: 'A cap that capped nothing',
        start: 'On Tuesday, September 22, Iverdale Retail returns the agreement for 300 seats, €108,000 a year, and sales wants it signed before the quarter ends on the 30th. The liability cap reads as usual: one year of fees. The definition of Loss on page two has been rewritten.',
        hand: [
          { at: 'Tue Sep 22, 10:00', who: 'sales_ae', text: 'Sends the redline with deal size, close date and what Iverdale insists on.', doc: 'Contract review request' },
          { at: '10:30', who: 'exec_counsel', spent: 1, text: 'Reads it through. Loss now means any damage or cost connected with the agreement.' },
          { at: '11:30', who: 'exec_counsel', spent: 0.5, text: 'Sees that the indemnity covers all Loss from any breach, and that indemnities sit outside the cap.' },
          { at: 'Wed Sep 23, 09:00', who: 'exec_counsel', spent: 0.5, text: 'Asks Security whether a 24 hour breach notice can be kept.', doc: 'Security terms question' },
          { at: '14:00', who: 'exec_counsel', spent: 0.75, text: 'Writes the counter and the reasons.', doc: 'Counter-redline' },
          { at: 'Mon Sep 28, 16:00', who: 'exec_counsel', spent: 0.75, text: 'Agrees the last points on a call, gets Finance\'s yes on the data cap and prepares the signature version.' }
        ],
        ai: [
          { at: 'Tue Sep 22, 10:00', who: 'sales_ae', text: 'Sends the redline with deal size, close date and what Iverdale insists on.', doc: 'Contract review request' },
          { at: '10:02', who: 'ai', text: 'Rates the cap acceptable and the new definition of Loss as wording only.' },
          { at: '10:04', who: 'ai', text: 'Drafts counters on payment terms and breach notice, and lists open points.' },
          { at: '11:00', who: 'exec_counsel', spent: 0.6, text: 'Follows every use of Loss, finds the indemnity outside the cap and overrules both ratings.', doc: 'Contract issues list' },
          { at: 'Fri Sep 25, 15:00', who: 'exec_counsel', spent: 0.8, text: 'Negotiates on a call, gets Finance\'s yes for a double data cap and approves the final text.', doc: 'Non-standard terms approval' }
        ],
        decision: 'The indemnity is narrowed to claims by others over intellectual property and personal data, with data claims capped at €216,000, twice the yearly fee. Ordinary breaches go back under the €108,000 cap. Each sentence looked acceptable alone; together, one redefined word had removed the limit from any breach at all.',
        result: [
          ['Counter or issues list out', 'Wed Sep 23', 'Tue Sep 22'],
          ['Liability for an ordinary breach', '€108,000', '€108,000']
        ]
      },
      wrong: [
        { what: 'A changed definition alters clauses that nobody touched.', seen: 'Counsel follows the defined word through the document, or a claim does it later.', then: 'Definitions are read first, and changes to them always go to counsel.' },
        { what: 'Sales promises something on a call that the contract does not say.', seen: 'The buyer\'s lawyer quotes it back.', then: 'It is either written in with limits or withdrawn in writing before signature.' },
        { what: 'A concession made for one large buyer becomes the habit.', seen: 'The same fallback shows up in small deals at quarter end.', then: 'The playbook states the deal size from which it may be offered.' }
      ],
      words: [
        ['Redline', 'A draft that shows every word the other side added or deleted.'],
        ['Liability cap', 'The most one side can be made to pay under the contract.'],
        ['Indemnity', 'A promise to cover the other side\'s costs for named kinds of claims.'],
        ['Playbook', 'The written rules on what may be accepted and who must approve the rest.']
      ],
      real: [
        {
          who: 'CIS General Insurance and IBM',
          year: '2022',
          went: 'badly',
          did: 'Their IT contract barred claims for lost profit, revenue and savings. The system was never delivered, and they fought over whether those words also barred the money already spent on it.',
          result: 'The first court said yes and awarded about £13 million net. The Court of Appeal said no: £80,574,168 was due to the insurer. Lists of excluded losses are read word by word.',
          by: 'England and Wales Court of Appeal, 2022',
          kind: 'court',
          url: 'https://caselaw.nationalarchives.gov.uk/ewca/civ/2022/440'
        },
        {
          who: 'LegalBenchmarks.ai',
          year: '2025',
          went: 'mixed',
          did: 'This research group gave 30 contract drafting tasks to 13 AI tools and to human lawyers, and judged whether each first draft was reliable.',
          result: 'Lawyers were reliable 56.7% of the time, the best tool 73.3%. The lawyers were clearly better at reading what the client meant and at avoiding needless concessions to the other side.',
          by: 'LegalBenchmarks.ai, reported by LawSites in September 2025',
          kind: 'study',
          url: 'https://www.lawnext.com/2025/09/ai-tools-match-or-exceed-human-lawyers-in-contract-drafting-benchmark-study.html'
        }
      ]
    },

    exec_meetings: {
      about: [
        'Before the executive team meets, somebody has to find an hour that works, collect an update from each department, settle the figures and put it all into one file. Afterwards the decisions become a list with owners and dates.',
        'Leaders\' time is the scarcest in the company. When updates arrive late, the meeting starts with reading; when actions are not chased, the same topic returns. And a meeting that moves can leave a decision behind.'
      ],
      hand: [
        'Calendars are compared by eye. An investor call takes priority, and then every other slot has to be asked about again.',
        'Each head gets an email with a deadline of Thursday noon. The two who are always late get a second and a third.',
        'Sales, product and finance bring their own counts for the same week. Somebody has to ask which date each one used.',
        'Ten updates become one file. Cutting the agenda means telling someone that their topic can wait.',
        'Notes are turned into actions with one owner each. Who said "I will look into it" often has to be checked.',
        'Owners are asked before the next meeting. Without that, the list is copied forward unchanged.'
      ],
      ai: [
        'It proposes slots that fit every calendar and time zone. It sees free time, not what must be decided before a given day.',
        'Updates are collected and shortened into one pre-read with links to the originals. A shortened page can lose the date that made it urgent.',
        'The Chief of Staff decides which topics need the team, which need two people, and which need nobody.',
        'The Executive Assistant compares the summary with the originals, settles clashes and keeps pay or personal matters out of the file.',
        'Actions are drafted from the notes and owners reminded. The Chief of Staff checks that each was really decided and not only discussed.'
      ],
      example: {
        title: 'The meeting moved past the deadline',
        start: 'On Monday, November 2, updates are requested for Tuesday the 10th. Product\'s page will ask one thing: end the translation contract with Nuvellan Language, or let it renew for €74,000. Notice is due by Thursday the 12th. Then an investor call takes Tuesday.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'exec_ea', text: 'Asks each department for two pages by Thursday noon.', doc: 'Pre-read request' },
          { at: 'Thu Nov 5, 12:00', who: 'exec_ea', spent: 2, text: 'Chases the late updates until evening.' },
          { at: 'Fri Nov 6, 10:00', who: 'exec_ea', spent: 1.5, text: 'Rebooks the meeting around the investor call. Friday the 13th is the first hour that fits everyone.' },
          { at: 'Tue Nov 10', who: 'exec_bizops', spent: 2, text: 'Builds the weekly figures and settles two that disagree.', doc: 'Weekly business review' },
          { at: 'Wed Nov 11', who: 'exec_cos', spent: 1, text: 'Drafts the agenda from the topic titles.', doc: 'Executive meeting agenda' },
          { at: 'Thu Nov 12, 11:00', who: 'exec_ea', spent: 1, text: 'Assembles the file, reads Product\'s page and sees that the deadline is today.' },
          { at: '14:00', who: 'ceo', text: 'Decides by phone between two meetings. The notice goes out that afternoon.' },
          { at: 'Fri Nov 13, 15:00', who: 'exec_cos', spent: 1, text: 'Writes up the decisions and sends the action list.', doc: 'Decision and action list' },
          { at: 'Wed Nov 18', who: 'exec_ea', spent: 0.5, text: 'Chases the owners of open actions.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'exec_ea', text: 'Asks each department for two pages by Thursday noon.', doc: 'Pre-read request' },
          { at: 'Fri Nov 6, 10:00', who: 'ai', text: 'Moves the meeting to Friday the 13th, the first slot that fits every calendar.' },
          { at: '10:05', who: 'ai', text: 'Summarizes Product\'s page as: translation supplier, renewal decision needed. The date is left out.' },
          { at: 'Mon Nov 9, 09:00', who: 'exec_ea', spent: 1.5, text: 'Compares summaries with originals, finds the November 12 notice date and flags it.', doc: 'Department update' },
          { at: '10:30', who: 'exec_cos', spent: 1.5, text: 'Takes the topic out of Friday\'s agenda and cuts the rest.', doc: 'Executive meeting agenda' },
          { at: '11:30', who: 'exec_bizops', spent: 0.5, text: 'Settles the one figure the draft flagged.', doc: 'Weekly business review' },
          { at: '12:00', who: 'exec_ea', spent: 0.5, text: 'Books 20 minutes on Wednesday with the CEO and Product.' },
          { at: 'Wed Nov 11, 09:30', who: 'ceo', text: 'Decides to end the yearly contract and buy translation per job.' },
          { at: 'Fri Nov 13, 15:00', who: 'exec_cos', spent: 0.5, text: 'Checks the drafted actions, with the notice marked as already sent.', doc: 'Decision and action list' },
          { at: 'Wed Nov 18', who: 'exec_ea', text: 'Handles the replies to the automatic reminders.' }
        ],
        decision: 'The yearly contract is ended and translation is bought per job. The product now translates most of its text itself, and only two languages still need the supplier\'s people, job by job. The harder call was to take the topic out of the meeting: it needed two people before Thursday, not the whole team on Friday.',
        result: [
          ['Deadline noticed', 'Thu Nov 12, the last day', 'Mon Nov 9'],
          ['Time left to decide', 'a few hours', 'three days']
        ]
      },
      wrong: [
        { what: 'A moved meeting passes a date on which something lapses or renews.', seen: 'Somebody reads the full update, or the supplier\'s new invoice arrives.', then: 'Each update names its latest decision date, and moving the meeting means checking those dates.' },
        { what: 'A discussion is written up as a decision.', seen: 'An owner starts work that another leader thought was still open.', then: 'Decisions are read back before the meeting ends.' },
        { what: 'Private material slips into the shared pre-read.', seen: 'A name with a salary or a health matter is in the file.', then: 'The file is withdrawn and such topics get a separate closed paper.' }
      ],
      words: [
        ['Pre-read', 'One file with agenda, figures and updates, read before the meeting.'],
        ['Agenda', 'The topics in order, with minutes and people for each.'],
        ['Action list', 'What was decided, who does each task and by when.'],
        ['Notice date', 'The last day to tell a supplier that a contract should not renew.']
      ],
      real: [
        {
          who: 'Centro',
          year: '2007 to 2011',
          went: 'badly',
          did: 'The board of this Australian property group approved accounts that showed about 2 billion Australian dollars of short-term debt as long-term. Directors said they had relied on management and auditors.',
          result: 'In 2011 a federal court found all eight directors in breach of their duty. The judge noted that a board controls what it receives, so it could have prevented any information overload.',
          by: 'Federal Court of Australia, as described by the law firm Wachtell, Lipton, Rosen & Katz',
          kind: 'court',
          url: 'https://corpgov.law.harvard.edu/2011/10/04/for-directors-a-wake-up-call-from-down-under/'
        },
        {
          who: 'UK central government',
          year: '2025',
          went: 'well',
          did: 'The government built a tool called Minute that turns meetings into notes and lets officials correct the summaries, tried it out in its own departments and then offered it to 25 local councils.',
          result: 'In early tests officials were saved, on average, one hour of administration for each one-hour meeting. That is the government\'s own figure for its own tool.',
          by: 'UK government press release, May 2025',
          kind: 'study',
          url: 'https://www.gov.uk/government/news/ai-experiments-see-humphrey-help-townhalls-cut-costs-and-improve-services'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
