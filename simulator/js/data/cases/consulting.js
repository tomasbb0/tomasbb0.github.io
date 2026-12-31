/* The workflows of Brightwater Advisory (consulting) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-consulting.md.
   Check: node tools/test-cases.js consulting */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['consulting'] = {
    rfp_proposal: {
      about: [
        'A client writes down what it wants to buy, how it will score the answers and when they are due. The pursuit manager has two weeks to make an approach, a team, a price and proof that Brightwater has done this before.',
        'A missed form can put a good offer out before anybody scores it. A wrong claim does worse: the client remembers it at the next bid. Hours spent hunting old CVs are hours not spent on this client.'
      ],
      hand: [
        'Requirements hide in the annexes as well as in the questions: a page limit, a signed declaration, a price sheet with its own columns. Then the go or no-go call: can we win, and who is free?',
        'The best example sits in an old folder under a client code. CVs come in five layouts, and their owners are away at clients.',
        'The team section depends on names that staffing has not confirmed. The writer starts from the last similar bid.',
        'Days per grade times day rate, plus expenses. The total must match the client\'s price sheet to the euro.',
        'Partner comments tend to arrive after the layout is done and push text onto new pages.',
        'Each requirement is ticked against a page number. The portal wants files under a size limit with set names, and an upload started at five to noon may not finish.'
      ],
      ai: [
        'It lists each requirement with page, weight and date. An implied one can slip through, so the pursuit manager reads the request as well.',
        'It picks cases by sector and problem and trims CVs to what matters here. Whether a client allows its name to be used it knows only if the file says so.',
        'Each paragraph carries a link to the proposal or report it came from. A linked sentence can still be wrong: an old proposal states what was hoped, not what happened.',
        'Approach, team and price are bets with the firm\'s money and people, and the partner answers for them.',
        'Every figure, reference and name is opened at its source. Proposed consultants are asked whether they are free in the weeks the plan needs them.'
      ],
      example: {
        title: 'The saving that was only a plan',
        start: 'On Monday, September 7, Eskmere Water asks for proposals to cut the cost of its repair crews. Experience counts for 30% of the score, the fee will be near €380,000, and offers are due on September 21. Brightwater\'s best example says a water utility saved €4.2 million a year.',
        hand: [
          { at: 'Mon Sep 7, 10:00', who: 'sh_procurement', text: 'Publishes a 38 page request with 64 requirements.', doc: 'Request for proposal' },
          { at: '14:00', who: 'bd_pursuit_mgr', spent: 5, text: 'Lists the requirements and holds the go or no-go call with the partner.', doc: 'Go or no-go recommendation' },
          { at: 'Tue Sep 8, 09:30', who: 'bd_pursuit_mgr', spent: 1, text: 'Asks Research for water utility cases.', doc: 'Credentials request' },
          { at: 'Sep 9 to 10', who: 'bd_writer', spent: 8, text: 'Hunts through old proposals and chases six CVs. Copies the €4.2 million from a bid of last spring.' },
          { at: 'Sep 11 to 16', who: 'bd_writer', spent: 14, text: 'Writes approach, work plan and team sections.', doc: 'Proposal draft' },
          { at: 'Thu Sep 17, 10:00', who: 'bd_pursuit_mgr', spent: 3, text: 'Builds the fee table from days and day rates.' },
          { at: '14:00', who: 'bd_designer', spent: 5, text: 'Sets text and CVs in the firm template.', doc: 'Proposal layout brief' },
          { at: 'Fri Sep 18, 13:00', who: 'bd_pursuit_mgr', spent: 4, text: 'Ticks off the requirements, works in the partner\'s edits and uploads. Nobody has opened the project behind the €4.2 million.', doc: 'Final proposal' }
        ],
        ai: [
          { at: 'Mon Sep 7, 10:00', who: 'sh_procurement', text: 'Publishes the request on its portal.', doc: 'Request for proposal' },
          { at: '10:20', who: 'ai', text: 'Builds the matrix of 64 requirements, finds three water cases and drafts the sections with a source behind each claim.' },
          { at: '14:00', who: 'bd_pursuit_mgr', spent: 2.5, text: 'Checks the matrix against the request and takes the go decision with the partner.', doc: 'Go or no-go recommendation' },
          { at: 'Tue Sep 8, 09:00', who: 'strat_principal', spent: 4, text: 'Replaces the drafted approach: start in two depots, not all nine.' },
          { at: '17:00', who: 'strat_head', spent: 1.5, text: 'Sets the price at €372,000 and names the team.' },
          { at: 'Wed Sep 9', who: 'bd_writer', spent: 4.5, text: 'Rewrites the draft around the two depots.', doc: 'Proposal draft' },
          { at: 'Mon Sep 14, 09:00', who: 'bd_pursuit_mgr', spent: 3, text: 'Opens the source of the €4.2 million. It is an old proposal, quoting the target of the project.' },
          { at: '11:00', who: 'res_analyst', spent: 0.5, text: 'Finds the review one year later: €2.6 million a year was achieved.' },
          { at: 'Thu Sep 17, 15:00', who: 'bd_pursuit_mgr', spent: 2, text: 'Puts in the corrected case, checks the files and uploads.', doc: 'Final proposal' }
        ],
        decision: 'The case goes in as "€2.6 million a year after twelve months, against a plan of €4.2 million". The partner would have liked the larger figure. The pursuit manager holds that Eskmere may ring that utility, and the number must survive the call.',
        result: [
          ['On the portal', 'Fri Sep 18', 'Thu Sep 17'],
          ['Saving claimed for the best case', '€4.2 million, the plan', '€2.6 million, achieved']
        ]
      },
      wrong: [
        { what: 'A mandatory item buried in an annex is missed.', seen: 'When procurement writes that the offer will not be scored.', then: 'Nothing can be repaired after the deadline. The next matrix is checked against the annexes by a second reader.' },
        { what: 'The team in the proposal is not free when the work starts.', seen: 'The client signs and asks for the named principal, who is booked elsewhere.', then: 'The partner offers a substitute and may have to lower the fee. Names are now cleared with staffing first.' },
        { what: 'Another client\'s name is left in the text.', seen: 'By the evaluator, on page twelve.', then: 'Old text is now searched for client names.' }
      ],
      words: [
        ['Request for proposal', 'A client\'s written invitation to bid, with requirements, scoring and a deadline.'],
        ['Compliance matrix', 'A table of every requirement, with the page that answers it.'],
        ['Go or no-go', 'The decision whether a bid is worth the work it takes.'],
        ['Credential', 'An earlier project shown as proof that the firm can do this one.']
      ],
      real: [
        {
          who: 'World Wide Technology',
          year: 'undated',
          went: 'well',
          did: 'This American technology company answers about 900 requests for proposals a year. It built an AI assistant that reads the client\'s documents and drafts from past winning proposals, while people keep strategy and pricing.',
          result: 'By its account a first draft used to take more than 45 hours of team work and now takes less than a day.',
          by: 'World Wide Technology, in a case study about itself',
          kind: 'company',
          url: 'https://www.wwt.com/case-study/rfp-assistant-reinventing-proposal-response-at-wwt'
        },
        {
          who: 'Knowledge Capital Associates',
          year: '2016',
          went: 'badly',
          did: 'Bidding for logistics support for the United States Marine Corps, this firm wrote that it had signed offer letters in place for certain proposed people. It had never given them those letters. A competitor protested.',
          result: 'The Government Accountability Office, which hears such protests, sustained it and recommended ending the award and excluding the firm from the competition.',
          by: 'US Government Accountability Office, decision of May 2016',
          kind: 'audit',
          url: 'https://www.gao.gov/products/b-412738,b-412738.2'
        }
      ]
    },

    sow_draft: {
      about: [
        'A client says yes to a proposal and asks for the paper. The statement of work says what Brightwater will deliver, by which dates, with which people, for what fee, and what is not included. It sits under the master services agreement, which already settles most of the legal terms.',
        'Whatever it leaves open gets argued about later, usually when the money is nearly spent. On a fixed fee, every extra site or workshop that the client can read into one sentence comes out of the firm\'s own margin.'
      ],
      hand: [
        'The nearest old statement of work saves an hour and brings its own traps: another client\'s name in a footer, a milestone that made sense there and not here.',
        'The proposal was written to win, with words such as "support" and "all". The paper needs things that can be counted: four workshops, two reports, named sites. Call notes often exist only as three lines.',
        'Days by grade from the staffing plan, times the rate card, plus travel. Finance wants to see the margin, and a junior swapped for a senior changes it at once.',
        'Liability, payment days, who owns the work, how either side may stop. A clause the client once struck out of the master agreement must not come back through the annex.',
        'Partner, Finance and Contracts each mark up their own copy. Somebody has to merge them and notice that two comments contradict each other.',
        'Client buyers change wording, and a changed line in the scope can move the price without moving the number.'
      ],
      ai: [
        'It takes scope and dates from the proposal and the meeting notes. It repeats a broad phrase as faithfully as a precise one, so a broad promise stays broad.',
        'It applies the rate card to the staffing plan and shows the margin. Whether the plan has enough days for the work is not something it can read from the plan.',
        'It compares each term with the master agreement and firm policy. A sentence that conflicts with neither passes, however much work it may promise.',
        'The principal turns phrases into counts and names, writes down what the client must supply and what is out of scope. This needs somebody who has been in the meetings.',
        'Liability and payment terms go to the contracts manager, the final price to the partner. Both bind the firm for money, so a named person signs off.'
      ],
      example: {
        title: 'All production sites',
        start: 'On Monday, October 19, Aldervik Foods awards Brightwater the plant efficiency work offered in September: €240,000, fixed. The proposal promises a review of "all production sites". When it was written there were four. On October 6, Aldervik bought a fifth.',
        hand: [
          { at: 'Mon Oct 19, 11:00', who: 'sh_sponsor', text: 'Edda Ahlberg confirms the award and asks for the statement of work.', doc: 'Award notice' },
          { at: 'Tue Oct 20, 09:00', who: 'bd_pursuit_mgr', spent: 1, text: 'Copies a statement of work from another food client and strips out names.' },
          { at: '10:00', who: 'bd_pursuit_mgr', spent: 2, text: 'Rewrites scope and milestones from the proposal. "All production sites" goes in unchanged.' },
          { at: '13:00', who: 'bd_pursuit_mgr', spent: 1, text: 'Builds the fee on 160 days for four plants.', doc: 'Fee estimate' },
          { at: 'Wed Oct 21, 10:00', who: 'fin_contracts_mgr', spent: 1, text: 'Checks liability and payment terms against the master agreement. All in order.', doc: 'Draft statement of work' },
          { at: 'Thu Oct 22, 16:00', who: 'strat_head', spent: 0.5, text: 'Returns small edits after two emails with Finance.' },
          { at: 'Fri Oct 23, 12:00', who: 'strat_head', spent: 0.5, text: 'Sends it to Aldervik, which signs it without changes.', doc: 'Statement of work' }
        ],
        ai: [
          { at: 'Mon Oct 19, 11:00', who: 'sh_sponsor', text: 'Edda Ahlberg confirms the award.', doc: 'Award notice' },
          { at: '11:20', who: 'ai', text: 'Drafts scope, three milestones and the fee from the proposal, and finds no clash with the master agreement.' },
          { at: '15:00', who: 'bd_pursuit_mgr', spent: 0.5, text: 'Checks days and margin and passes the draft on.', doc: 'Fee estimate' },
          { at: 'Tue Oct 20, 08:30', who: 'strat_principal', spent: 1, text: 'Remembers the purchase, names the four plants by town and adds the fifth as an option at €46,000.' },
          { at: '14:00', who: 'fin_contracts_mgr', spent: 0.75, text: 'Approves the terms and asks that the option need a written order.', doc: 'Draft statement of work' },
          { at: '17:00', who: 'strat_head', spent: 0.25, text: 'Approves €240,000 plus the option and sends it.', doc: 'Statement of work' }
        ],
        decision: 'The four plants are named, and the fifth becomes an option at €46,000 that starts only with a written order. The principal would not leave it to goodwill: the client could fairly read "all" as five, and the 160 days paid for four.',
        result: [
          ['Sent for signature', 'Fri Oct 23', 'Tue Oct 20'],
          ['Sites covered by the €240,000', '"all", so arguably five', 'four, named']
        ]
      },
      wrong: [
        { what: 'The client and the team read one deliverable differently.', seen: 'At the second milestone, when the client refuses to accept a "roadmap" of one page.', then: 'The partner and the sponsor agree what it must contain, often at the firm\'s cost.' },
        { what: 'The client\'s own data or people arrive late, and nothing in the paper says they were promised.', seen: 'When the team waits and the fixed fee keeps running.', then: 'A change request is argued without a clause behind it.' },
        { what: 'Work starts before anybody has signed.', seen: 'When invoicing asks for the order number and there is none.', then: 'Invoices wait, and the partner chases procurement for a backdated order.' }
      ],
      words: [
        ['Statement of work', 'The paper for one engagement: what is delivered, when, by whom and for how much.'],
        ['Master services agreement', 'The standing contract with general terms that each statement of work sits under.'],
        ['Fixed fee', 'One agreed price, however many days the work takes.'],
        ['Milestone', 'An agreed point of delivery, often tied to part of the fee.']
      ],
      real: [
        {
          who: 'Hertz and Accenture',
          year: '2019',
          went: 'badly',
          did: 'The American car rental company hired the consultancy to rebuild its website. It sued, saying that the contract asked for a design that adapts to every screen size, and that Accenture built only desktop and mobile versions.',
          result: 'According to the lawsuit, Accenture asked hundreds of thousands of dollars more for the middle size. Hertz claimed back the $32 million in fees. Accenture called the suit without merit.',
          by: 'Hertz\'s complaint, reported by The Register in April 2019',
          kind: 'press',
          url: 'https://www.theregister.com/2019/04/23/hertz_accenture_lawsuit'
        }
      ]
    },

    pipeline_update: {
      about: [
        'Every Monday the Managing Partner sees what Brightwater may sell: each open opportunity with its stage, value, expected close and chance of winning. Value times chance, added up, is the weighted pipeline. The CRM analyst collects it from partners and principals who were busy with clients all week.',
        'Staffing reads the same list to decide whether to hire or to book freelancers. A deal left at 60% after the client has gone quiet, or counted twice, turns into people with nothing to do a few months later.'
      ],
      hand: [
        'The email goes to every owner on Thursday. Answers range from a full paragraph to "no change", which often means nobody looked.',
        'The truth sits in meeting notes and mail threads. "Let us pick this up after the budget round" is a delay of months, and the CRM still says next week.',
        'Four fields per opportunity, typed one by one. A close date that has passed gets pushed to the end of the next month, because the field cannot stay empty.',
        'The partners with the largest deals are the hardest to reach. On Friday afternoon the analyst sends a second mail and catches some of them in the corridor on Monday.',
        'The sums run by practice and by stage. One large deal can move the total more than twenty small ones, and the slide does not show how firm it is.'
      ],
      ai: [
        'It files each call and mail under an opportunity by client and contact. A client with two projects and several contacts is where the filing goes wrong.',
        'It proposes new values with the sentence they rest on. It changes nothing by itself: the owner accepts or corrects.',
        'No next step, no contact in three weeks, a date in the past: each gets a flag. Silence can also mean that procurement forbids contact during a tender.',
        'The chance of winning comes from the partner or principal who owns the client and has read the client\'s face. The machine has only what was said or written.',
        'Every large jump since last week gets a question. When the Managing Partner asks why the total moved, a slide cannot answer and the analyst must.'
      ],
      example: {
        title: 'One budget, two opportunities',
        start: 'For the pipeline call of Monday, November 9, two opportunities at the Pravell Group are open: a growth strategy worth €420,000 and a cost program worth €380,000, each at 60%. A strategy principal talks to the finance chief, a transformation principal to the operations chief.',
        hand: [
          { at: 'Thu Nov 5, 09:00', who: 'bd_crm', spent: 0.5, text: 'Emails all owners for changes.', doc: 'Opportunity update request' },
          { at: '15:00', who: 'bd_crm', spent: 1.5, text: 'Reads the notes that came in. Two meetings at Pravell, two different people.', doc: 'Client meeting notes' },
          { at: 'Fri Nov 6, 10:00', who: 'bd_crm', spent: 1.5, text: 'Types stages, values and dates into the CRM. Both Pravell lines stay at 60%.' },
          { at: '16:00', who: 'bd_crm', spent: 0.5, text: 'Chases the owners who have not answered.' },
          { at: 'Mon Nov 9, 07:30', who: 'bd_crm', spent: 1, text: 'Builds the slide. Pravell adds €480,000 to the weighted total.', doc: 'Weekly pipeline report' }
        ],
        ai: [
          { at: 'Fri Nov 6, 08:00', who: 'ai', text: 'Summarizes the week\'s calls and mails and proposes to keep both Pravell lines at 60%, each with a recent meeting behind it.' },
          { at: '11:00', who: 'strat_principal', spent: 0.25, text: 'Confirms the growth strategy at 60%.' },
          { at: '11:30', who: 'ops_principal', spent: 0.25, text: 'Confirms the cost program at 60%.' },
          { at: '14:00', who: 'bd_crm', spent: 0.5, text: 'Sees in both summaries the same board meeting of December 9, and asks the two principals whether it is one budget.' },
          { at: 'Mon Nov 9, 09:00', who: 'bd_crm', spent: 0.5, text: 'Presents one Pravell line with €252,000 weighted, and names the question behind it.', doc: 'Weekly pipeline report' }
        ],
        decision: 'The principals find that the board has about €450,000 and will fund one of the two. Pravell is carried once, as €420,000 at 60%, or €252,000 weighted instead of €480,000. Each meeting was real. Only side by side did they show one purse.',
        result: [
          ['Pravell in the weighted pipeline', '€480,000', '€252,000'],
          ['The two principals learn of each other\'s offer', 'not before the call', 'Friday']
        ]
      },
      wrong: [
        { what: 'A dead deal stays alive because nobody wants to close it.', seen: 'The close date has moved four times.', then: 'The head of business development takes it off the priority list and asks the owner to prove otherwise.' },
        { what: 'A partner keeps a deal out of the CRM until it is nearly signed.', seen: 'Staffing hears about six consultants needed next week.', then: 'Freelancers are hired at short notice, and the rule about early entry is repeated.' },
        { what: 'A call summary is filed under the wrong client.', seen: 'The owner reads a budget figure they never heard.', then: 'It is moved, and contacts with two employers are checked by hand.' }
      ],
      words: [
        ['CRM', 'The system that holds clients, contacts and open opportunities.'],
        ['Stage', 'How far a sale has come, from first talk to signature.'],
        ['Weighted pipeline', 'Each opportunity\'s value times its chance of winning, added up.'],
        ['Close date', 'The day on which the owner expects the client to decide.']
      ],
      real: [
        {
          who: 'WYG',
          year: '2019',
          went: 'badly',
          did: 'This British consultancy had added people in 2018. Then clients, unsettled by Brexit and the economy, put off decisions and deferred projects it had counted on. The report does not say whether its pipeline figures were wrong.',
          result: 'In February 2019 it warned that profits would be materially below expectations, and its shares lost 60% of their value.',
          by: 'Consultancy.uk, February 2019',
          kind: 'press',
          url: 'https://www.consultancy.uk/news/20351/wyg-issues-profit-warning-amid-political-uncertainty'
        }
      ]
    },

    interview_synthesis: {
      about: [
        'A project starts with guesses: prices will fall, clinics will switch supplier. In three weeks the team speaks with 15 to 25 former insiders and customers to test each one. Every call is paid by the hour, and what was said is sorted by guess, not by speaker.',
        'The result tells the client what "the market thinks". If the same view is counted several times, or a doubtful speaker weighs as much as a good one, the team sounds sure about something it has only heard repeated.'
      ],
      hand: [
        'The expert network sends short profiles. Someone checks dates and employers: who left a competitor last month may not talk, and a glowing profile may hide a job far from the question.',
        'The guide has about ten questions, tied to the guesses. Finding an hour that suits expert and team takes several emails.',
        'One asks, one types. The typist catches the gist and loses the exact words, and nobody can follow up on a remark while writing it down.',
        'Notes are cleaned up the same evening, from memory. After the third call of a day, two experts blur into one.',
        'Each quote goes into a row with a theme. Themes change in week two, and early interviews are rarely tagged again.',
        'One page per project says where they agree and differ, and each interview adds a voice to it. Counting heads is quick. Asking how each head knows it is the part that gets skipped.'
      ],
      ai: [
        'It asks the approved questions of customers about facts: what they buy, how often, at what price. It stops at anything confidential and does not chase an odd answer the way a person would.',
        'The consultant listens instead of typing and can ask "how do you know that". Recording needs the consent of the other side.',
        'Each quote is filed under a guess, with a link to the minute. It counts quotes faithfully and does not know which speakers learned it from the same place.',
        'The consultant takes the calls that could change the answer and decides what a speaker saw, heard or merely assumes.',
        'Nine agreeing voices are a finding or an echo. The manager decides which, once for the whole project, and what the client can safely do with it.'
      ],
      example: {
        title: 'Nine voices, one former employer',
        start: 'Emberlyn Dental, a chain of clinics, has been offered three years of clear aligners at a fixed price. Eleven interviews in, most say prices will fall by about a fifth. On Monday, October 19, the consultant books a twelfth, meant to be the last, with Aurora Pires.',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'strat_consultant', spent: 0.25, text: 'Asks for one more former sales manager.', doc: 'Expert request' },
          { at: 'Tue Oct 20, 11:00', who: 'strat_consultant', spent: 0.25, text: 'Adjusts the guide and fixes the hour.', doc: 'Expert call confirmation' },
          { at: 'Thu Oct 22, 10:00', who: 'strat_consultant', spent: 1, text: 'Asks the questions. Pires expects prices to fall by a fifth.', doc: 'Expert call' },
          { at: '10:00', who: 'strat_analyst', spent: 1, text: 'Sits in and types the notes.' },
          { at: '18:00', who: 'strat_analyst', spent: 0.5, text: 'Cleans them up and files them.', doc: 'Interview notes' },
          { at: 'Fri Oct 23, 09:00', who: 'strat_consultant', spent: 0.25, text: 'Tags the quotes in the spreadsheet: nine of twelve now expect a fall.' },
          { at: '14:00', who: 'strat_sr', spent: 0.25, text: 'Adds the twelfth voice to the synthesis: "experts broadly agree".', doc: 'Interview synthesis' }
        ],
        ai: [
          { at: 'Thu Oct 22, 10:00', who: 'strat_consultant', spent: 1, text: 'Leads the call alone, recorded with consent, and asks how Pires knows. Answer: from the plans at a former employer.', doc: 'Expert call' },
          { at: '11:05', who: 'ai', text: 'Transcribes, tags and reports that nine of twelve expect prices to fall.' },
          { at: '14:00', who: 'strat_consultant', spent: 0.25, text: 'Lines up the nine by career. Seven left the same aligner maker, all in 2025.' },
          { at: 'Fri Oct 23, 09:00', who: 'strat_em', spent: 0.25, text: 'Counts the seven as one source and orders four calls with people who buy today.' }
        ],
        decision: 'The page no longer says "nine of twelve". It says one former team, plus two others, expect a fall, and three expect none. Emberlyn is advised to sign for one year with an exit, not three, until buyers have been heard.',
        result: [
          ['Independent views behind "prices will fall"', 'counted as nine', 'three'],
          ['Advice to the client', 'prices will fall', 'sign one year only']
        ]
      },
      wrong: [
        { what: 'An expert tells what belongs to a present or former employer.', seen: 'A sentence starts with "our plan for next year is".', then: 'The consultant stops the call, the passage is deleted and the compliance officer of the firm is told.' },
        { what: 'An AI interviewer accepts an answer that makes no sense.', seen: 'Prices per case appear where prices per tray were meant.', then: 'A consultant calls back, and the question is rewritten with the unit in it.' },
        { what: 'A quote is traced back to its speaker.', seen: 'The client recognizes a former colleague on the page.', then: 'Quotes are reworded or cut, and names and dates of employment stay out of the deck.' }
      ],
      words: [
        ['Expert network', 'A company that finds former insiders and sells an hour of their time.'],
        ['Interview guide', 'The list of questions each call follows.'],
        ['Hypothesis', 'A guess written down early, so that the interviews can prove it wrong.'],
        ['Synthesis', 'The page that says what all the interviews together show.']
      ],
      real: [
        {
          who: 'Primary Global Research',
          year: '2011',
          went: 'badly',
          did: 'This Californian expert network paid employees of technology companies to talk with its clients. According to the American securities regulator, some passed on secret results and forecasts, and clients traded on them.',
          result: 'The regulator charged six experts and employees with insider trading that produced nearly $6 million in illegal gains.',
          by: 'US Securities and Exchange Commission, announcing its charges in February 2011',
          kind: 'regulator',
          url: 'https://www.sec.gov/news/press/2011/2011-38.htm'
        },
        {
          who: 'Anthropic',
          year: '2025',
          went: 'mixed',
          did: 'This American AI company let its AI interview 1,250 professionals about their work, each for about 10 to 15 minutes. Human researchers then worked through the transcripts with the tool.',
          result: 'It ran at a size no team would type by hand. The company itself warns that people recruited on crowdwork sites may differ from workers at large.',
          by: 'Anthropic, research post on its own tool, December 2025',
          kind: 'company',
          url: 'https://www.anthropic.com/research/anthropic-interviewer'
        }
      ]
    },

    client_deck: {
      about: [
        'The steering committee, the client executives who decide on the project, will see about 30 pages. Each has a title that states one point, and read in order the titles make the argument. The manager owns that line, the consultants build the pages, the partner decides what is recommended.',
        'The committee acts on it: budgets, sites, jobs. One number that differs between page 4 and page 19 turns the meeting into a hunt for errors, and a correct number that means something else than the title says is worse.'
      ],
      hand: [
        'One sentence per page, on a single sheet. If the titles read in a row do not convince, more charts will not help. The partner often changes the order late.',
        'Each chart is linked by hand to a range in the analysis file. When the file gets a new version, some links follow and some quietly keep the old figure.',
        'Alignment, fonts and the client\'s spelling of its own units, page by page. It is dull and it gets done at night.',
        'Each figure is traced to a cell and given a footnote. The same total rounded in two ways looks like two totals.',
        'Comments arrive in handwriting on a printout. A new title on page 3 means new charts on pages 8 and 9.',
        'The designer redraws the two or three pages that carry the message. A proofreader finds "million" where "thousand" was meant.'
      ],
      ai: [
        'It builds pages in the firm template from the storyline and the workbook. A page with nothing to show is left marked as open, not filled.',
        'Charts stay editable and tied to their source cells. Which comparison a chart makes is chosen by the person who asked for it.',
        'Every figure is followed to its cell, and differences between pages are listed. It confirms that a number matches, not that it is the right number to show.',
        'The manager knows who sits in the room and what they already believe, and writes each title to meet that.',
        'How hard to push, and what to leave unsaid, affects the client\'s people and the firm\'s name. The partner answers for it.'
      ],
      example: {
        title: 'Six million, of what?',
        start: 'Ardovan Logistics wants a lower cost base. The storyline, agreed on Monday, November 16, says on page 2: "€6 million a year can be saved". The committee meets on Thursday. The sum matches the workbook, and its baseline is what Ardovan spent in 2025.',
        hand: [
          { at: 'Mon Nov 16, 09:00', who: 'strat_em', spent: 4, text: 'Writes 30 titles and agrees them with the partner.', doc: 'Storyline' },
          { at: '14:00', who: 'strat_consultant', spent: 14, text: 'Sketches pages and builds charts from the workbook, into Tuesday.' },
          { at: 'Tue Nov 17, 16:00', who: 'strat_consultant', spent: 7, text: 'Lines up boxes and fonts on every page.', doc: 'Draft deck' },
          { at: 'Wed Nov 18, 08:00', who: 'strat_intern', spent: 5, text: 'Traces each figure to the workbook. Six million matches.', doc: 'Source and footnote check' },
          { at: '12:00', who: 'strat_head', spent: 1, text: 'Marks up a printout.', doc: 'Partner comments' },
          { at: '14:00', who: 'strat_consultant', spent: 7, text: 'Redoes eleven pages, the last after midnight.' },
          { at: '17:00', who: 'bd_designer', spent: 2, text: 'Redraws the network map.', doc: 'Design polish request' }
        ],
        ai: [
          { at: 'Mon Nov 16, 09:00', who: 'strat_em', spent: 3, text: 'Writes the storyline and agrees it with the partner.', doc: 'Storyline' },
          { at: '13:00', who: 'ai', text: 'Builds 30 draft pages with editable charts and finds two totals that differ between pages.' },
          { at: '15:00', who: 'strat_consultant', spent: 8, text: 'Settles the two totals and reworks the weak pages.', doc: 'Draft deck' },
          { at: 'Tue Nov 17, 09:00', who: 'strat_intern', spent: 2, text: 'Checks the figures the tool could not trace.', doc: 'Source and footnote check' },
          { at: '13:00', who: 'strat_em', spent: 4, text: 'Rewrites the titles and asks what Ardovan has already budgeted. The budget for 2026 includes closing the Arles depot, worth €1.8 million.' },
          { at: 'Wed Nov 18, 09:00', who: 'strat_head', spent: 2, text: 'Puts €4.2 million of new savings in the title, with the €1.8 million shown beside it.', doc: 'Partner comments' },
          { at: '11:00', who: 'strat_consultant', spent: 2, text: 'Changes page 2 and the pages that add up to it.' },
          { at: '15:00', who: 'bd_designer', spent: 1, text: 'Redraws the network map.', doc: 'Design polish request' }
        ],
        decision: 'The title reads "€4.2 million a year beyond what you have already planned". The smaller number is chosen because Ardovan\'s finance chief wrote that budget and would have said on page 2 that almost a third of the six was not news.',
        result: [
          ['Savings in the headline', '€6 million', '€4.2 million new'],
          ['Draft ready for checking', 'Tuesday night', 'Monday night']
        ]
      },
      wrong: [
        { what: 'Two pages give different totals.', seen: 'A committee member holds them side by side in the meeting.', then: 'The partner promises a corrected deck by evening, and the rest of the hour is lost to doubt.' },
        { what: 'Another client\'s chart or name is left in a reused page.', seen: 'Often only by the client.', then: 'The partner calls both clients, and reused pages are cleaned before they enter the library.' },
        { what: 'A warning sits in small print at the bottom of a full page.', seen: 'Months later, when the risk has happened and the client says nobody told them.', then: 'The page is pulled out, and risks now get a title of their own.' }
      ],
      words: [
        ['Steering committee', 'The client executives who meet to decide on the project.'],
        ['Storyline', 'The page titles in order, which together make the argument.'],
        ['Action title', 'A page title that states the point, not the topic.'],
        ['Baseline', 'The starting figure that a saving is measured against.']
      ],
      real: [
        {
          who: 'NASA and Boeing',
          year: '2003',
          went: 'badly',
          did: 'While the space shuttle Columbia was in orbit, engineers briefed managers on a debris strike with Boeing slides. A key point stood only at the bottom of one: the debris was 640 times larger than the test data behind the damage model, later put at 400.',
          result: 'The accident board concluded that a senior manager might well not realize from that slide that lives were at risk.',
          by: 'Columbia Accident Investigation Board, report of August 2003',
          kind: 'audit',
          url: 'https://www.nasa.gov/wp-content/uploads/static/history/columbia/reports/CAIBreportv1.pdf'
        },
        {
          who: 'Boston Consulting Group',
          year: '2023',
          went: 'mixed',
          did: 'This consulting firm let 758 of its consultants do set tasks with or without an AI model, in an experiment designed with university researchers.',
          result: 'On creative product tasks, those with AI were about 25% faster. On a harder business problem, mixing figures and interviews, they were 19 percentage points less likely to get the right answer.',
          by: 'Harvard Business School, Working Knowledge, November 2023',
          kind: 'study',
          url: 'https://www.library.hbs.edu/working-knowledge/humans-vs-machines-untangling-the-tasks-ai-can-and-cant-handle'
        }
      ]
    },

    market_model: {
      about: [
        'A client asks two things before spending money: how big is this market, and how much of it could we get? A consultant answers with a spreadsheet: units, prices and shares by segment, built from the bottom up and checked against published totals. The engagement manager has to be able to defend each assumption aloud.',
        'Behind the question sits a decision to hire, to build or to buy. A model can be free of errors and still size the wrong thing, and the client only finds out after the money is spent.'
      ],
      hand: [
        'What counts as the market: all that is bought, or only what this client could sell to? An hour settles it, and it is often left at one line in an email.',
        'Figures come from reports with different years, borders and currencies. Two good sources differ, and somebody has to say why before picking one.',
        'Units times price, segment by segment. If that total and the published one are far apart, one of the two counts something else.',
        'Each case means changing cells and copying results into a table. Forgetting to change one back is the classic mistake.',
        'A number typed over a formula looks like any other number. It is found by clicking through cells, late, the night before the review.',
        'Every assumption gets its source and date. The weak ones are named as estimates, which nobody enjoys writing.'
      ],
      ai: [
        'From a written brief it sets up inputs, calculations and outputs on separate tabs. It builds the market the brief describes, and a vague brief gives a vague market.',
        'Each input arrives with a source and a date. A cited number can still count something else, for example elevators installed rather than in service.',
        'Typed-in numbers, broken links and mixed units are flagged. A sound formula on the wrong base passes every one of these tests.',
        'The definition decides the answer more than any formula. The consultant chooses it and has to say why to a client who may prefer the larger number.',
        'Former insiders say how the trade works in practice. When they describe something the model ignores, the manager stops the model from going out.'
      ],
      example: {
        title: 'Elevators nobody else can open',
        start: 'Paxvale Elevator services elevators and thinks of hiring 60 mechanics. On Monday, November 23, it asks how big maintenance in its home market is and what it could win. There are 120,000 elevators at about €4,000 a year each, and Paxvale hopes for 10%.',
        hand: [
          { at: 'Mon Nov 23, 10:00', who: 'strat_consultant', spent: 1, text: 'Agrees with the manager to size "elevator maintenance".' },
          { at: '14:00', who: 'res_analyst', spent: 2, text: 'Pulls a licensed report: about €480 million a year.', doc: 'Input data pack' },
          { at: 'Tue Nov 24, 09:00', who: 'strat_consultant', spent: 2, text: 'Collects unit counts and prices in a spreadsheet.' },
          { at: '11:00', who: 'strat_consultant', spent: 3, text: 'Builds it by building type. 120,000 units times €4,000 matches the report.' },
          { at: '15:00', who: 'strat_consultant', spent: 2, text: 'Runs three price and share cases.' },
          { at: '17:00', who: 'strat_consultant', spent: 2, text: 'Hunts typed-in numbers and finds two.' },
          { at: 'Wed Nov 25, 09:00', who: 'strat_consultant', spent: 1, text: 'Writes the assumptions page: €48 million within reach.', doc: 'Market model' },
          { at: '11:00', who: 'strat_em', spent: 1, text: 'Sees two independent totals agree and passes it.', doc: 'Model review notes' }
        ],
        ai: [
          { at: 'Mon Nov 23, 10:00', who: 'strat_consultant', spent: 1, text: 'Writes the brief: maintenance of all elevators in service.' },
          { at: '11:10', who: 'ai', text: 'Builds the model, fills sourced inputs, gets €480 million and finds no formula errors.' },
          { at: '14:00', who: 'strat_consultant', spent: 1.5, text: 'Checks the inputs against their sources.' },
          { at: 'Tue Nov 24, 09:00', who: 'strat_em', spent: 1.5, text: 'Reads the expert notes: Anders Ekdahl says many controllers accept only the maker\'s own service tool.', doc: 'Model review notes' },
          { at: '11:00', who: 'strat_consultant', spent: 2, text: 'Has Research count them: 72,000 units. Redefines the market as the 48,000 an independent firm can service.' },
          { at: '16:00', who: 'strat_consultant', spent: 1, text: 'Shows both figures, with what would change if the locks were opened.', doc: 'Market model' }
        ],
        decision: 'The answer is €192 million open to Paxvale, not €480 million, and 10% of it is €19 million, not €48 million. €480 million is what owners spend on upkeep. Paxvale can only win what it is technically able to service, so it should hire in stages.',
        result: [
          ['Market said to be open to Paxvale', '€480 million', '€192 million'],
          ['Revenue at a 10% share', '€48 million', '€19 million']
        ]
      },
      wrong: [
        { what: 'A number typed into a formula cell survives a change of scenario.', seen: 'The client\'s analyst changes the price and the total does not move.', then: 'The consultant rebuilds the block, and every earlier figure from it is checked again.' },
        { what: 'Two inputs use different years or include tax in one and not in the other.', seen: 'Bottom up and top down differ by a quarter.', then: 'All inputs are restated on one basis, written at the head of the input tab.' },
        { what: 'The client quotes the best scenario as the forecast.', seen: 'It turns up in a plan presented to their board.', then: 'The partner writes to the sponsor and puts the base case first in the deck.' }
      ],
      words: [
        ['Market sizing', 'An estimate of how much is bought in a market each year.'],
        ['Bottom-up', 'Built from units, prices and shares, segment by segment.'],
        ['Top-down', 'Starting from a published total and narrowing it.'],
        ['Scenario', 'One set of assumptions, run to see what the answer would be.']
      ],
      real: [
        {
          who: 'AECOM and the Clem7 tunnel',
          year: '2012 to 2016',
          went: 'badly',
          did: 'This engineering consultancy forecast traffic for a new toll tunnel in Brisbane, Australia: about 100,000 vehicles a day 18 months after opening. Investors bought into the tunnel company on that basis.',
          result: 'In the first six months about 24,000 vehicles a day came. Investors sued, and in 2016 were set to share a $121 million settlement from AECOM and the tunnel company, with no admission of liability.',
          by: 'The Construction Index on the lawsuit, Local Transport Today on the settlement',
          kind: 'press',
          url: ['https://www.theconstructionindex.co.uk/news/view/aecom-sued', 'https://www.transportxtra.com/publications/local-transport-today/news/49182/aecom-offers-settlement-to-investors-in-oz-toll-road-flop']
        }
      ]
    },

    status_report: {
      about: [
        'A client is changing how it works, in several strands at once. Every Friday its sponsor, who pays for the program, gets one page: is it on course, what slipped, and what must the sponsor decide? Behind that page are workstream leads who each see their own strand, a plan, a tracker and a log of risks.',
        'The sponsor acts on the colors. A green that should be amber costs the weeks in which something could still have been done. And the collisions between two strands show in neither update, because each lead reports only on their own.'
      ],
      hand: [
        'Five leads, five emails on Friday morning. "All fine" counts as an answer, and it usually means that nobody has looked at next week.',
        'One lead writes three paragraphs, the next sends bullet points on a train. The analyst turns everything into the same five headings, and a risk mentioned in passing is easy to lose on the way.',
        'A date that moved in a meeting has to be moved in the plan, the milestone tracker and the log. Miss one, and the sponsor sees two dates for the same thing.',
        'Green means the next milestone holds with nothing extra. The temptation is amber that stays "green, watching", because amber brings questions.',
        'The engagement manager rewrites the summary late on Friday. The sponsor reads the first five lines, so the decision that is needed has to stand there.'
      ],
      ai: [
        'It reads only what the team may see: recaps, tracker history and project channels. A concern raised on the phone or over lunch never reaches it.',
        'Behind every line stands a meeting minute or a tracker change that the analyst can open. A date without a source is left out and listed as a question.',
        'It compares each workstream with its own plan: green with no task closed for two weeks, or a date in chat that differs from the tracker. Two strands that are each on plan pass, even if the plans cannot both happen.',
        'The analyst calls each lead with the draft open and asks what next week depends on. What comes back is often news to every document.',
        'The tool can propose a color from dates. It cannot tell that this sponsor takes green as leave to stop reading, or what an amber sets off upstairs.'
      ],
      example: {
        title: 'The weekend with no scanners',
        start: 'Friday, November 6: the warehouse program at Marbrook Distribution has five workstreams, and every lead reports green. The sponsor, Sabine Dorrance, gets the page before the weekend. On the weekend of November 14, one strand counts all stock and another moves the scanners to new software.',
        hand: [
          { at: 'Fri Nov 6, 09:00', who: 'ops_pmo', spent: 0.4, text: 'Emails the five leads for progress, risks and next steps.' },
          { at: '11:30', who: 'ops_pmo', spent: 1.6, text: 'Chases two late leads and rewrites all five updates into one format.', doc: 'Workstream update' },
          { at: '14:00', who: 'ops_pmo', spent: 0.8, text: 'Moves dates in the plan and tracker and updates the log.', doc: 'Action log update' },
          { at: '15:00', who: 'ops_pmo', spent: 0.3, text: 'Copies five green ratings from the updates into the draft.' },
          { at: '16:20', who: 'ops_em', spent: 0.7, text: 'Editing the summary, sees "count, November 14" and, two sections down, "scanner cutover, November 14". The count is done with scanners.' },
          { at: '17:10', who: 'ops_em', spent: 0.2, text: 'Rates the program amber and sends the page with one decision to take.', doc: 'Weekly status report' }
        ],
        ai: [
          { at: 'Fri Nov 6, 09:00', who: 'ai', text: 'Builds the draft from recaps, tracker and chat: five green, no flags. Both November 14 entries match their own plans.' },
          { at: '10:00', who: 'ops_pmo', spent: 0.7, text: 'Calls the five leads. Asks the warehouse lead how the count is taken: "with the handhelds, as always".' },
          { at: '10:45', who: 'ops_pmo', spent: 0.1, text: 'Enters the clash in the log: scanners are off from Saturday 06:00 to Sunday 18:00.', doc: 'Risk and issue log' },
          { at: '11:30', who: 'ops_em', spent: 0.4, text: 'Rates the program amber, writes the decision into the first lines and sends it.', doc: 'Weekly status report' }
        ],
        decision: 'The program is amber although each of its five parts is green. The count stays on November 14, because the auditors who must watch it are booked for that day. The sponsor is asked to move the software to November 21, at a rebooking fee of €2,400 from the vendor.',
        result: [
          ['Report reaches the sponsor', '17:10', '11:30'],
          ['Working days left to move a date', '5', '5']
        ]
      },
      wrong: [
        { what: 'A workstream stays green for weeks and turns red in one step.', seen: 'A milestone is missed that no earlier page had questioned.', then: 'The engagement manager reads back the old reports and afterwards asks each lead what would turn the color.' },
        { what: 'The draft states a date that somebody only proposed in chat.', seen: 'The client team plans around it and the lead has never agreed.', then: 'A correction goes out that day, and only tracker dates are printed as fixed.' }
      ],
      words: [
        ['Workstream', 'One strand of a program, with its own lead, plan and milestones.'],
        ['Milestone', 'A dated result that shows whether the work is on time.'],
        ['Sponsor', 'The client executive who pays for the program and decides what it cannot.'],
        ['Cutover', 'The moment when the old system stops and the new one takes over.']
      ],
      real: [
        {
          who: 'UK Department for Work and Pensions',
          year: '2012 to 2013',
          went: 'badly',
          did: 'This British ministry was building Universal Credit, one benefit to replace several. Reviews in mid-2012 found a "good news" reporting culture in the program team, and the auditors later found no adequate measures of progress.',
          result: 'In early 2013 the department had to stop work on its plans for national rollout. By the audit it had spent £425 million and written off £34 million of new IT systems.',
          by: 'National Audit Office, report of September 2013',
          kind: 'audit',
          url: ['https://www.nao.org.uk/reports/universal-credit-early-progress/', 'https://www.nao.org.uk/wp-content/uploads/2013/09/10132-001-Universal-credit.pdf']
        }
      ]
    },

    process_mapping: {
      about: [
        'A client knows that something takes too long, costs too much or goes wrong, but nobody there can draw how the work runs from start to end. Each person knows their own piece. The team turns those pieces into one map with roles, systems, volumes and waiting times, and marks where money can be saved.',
        'The map decides what gets fixed. If it shows how the work is meant to run, or blames the wrong step, the client hires people or buys software for a place where nothing was stuck.'
      ],
      hand: [
        'People describe the normal case. The workaround comes up late in the hour, after "well, officially". Twenty interviews are twenty versions that do not quite join.',
        'The wall fills with notes while the loudest department talks. Night shift and temporary staff are rarely in the room.',
        'Photos of brown paper become boxes and lanes. A sticky note that says "check" has to be turned back into who checks what, which often means a second phone call.',
        'Exports come with codes nobody explains. A timestamp shows when something was entered, which is not always when it happened.',
        'Each pain point gets hours, volume and a cost per hour. Without a volume it stays a complaint and ranks last.',
        'The team that does the work reads the map line by line. Corrections are welcome here; after the steering committee they are embarrassing.'
      ],
      ai: [
        'It gets the recordings, which people agreed to. It lists what was said, step by step, and marks where two speakers disagree. It does not choose between them.',
        'The lanes come out in minutes and look finished, which is the risk. Every box without a named source is drawn dashed.',
        'It needs a case number, a step and a time on every line. It can measure how long a case sat between two entries. It cannot see where the case was.',
        'The consultant follows real items from door to shelf and asks people to show the step, not describe it.',
        'A long wait is only worth money if something depends on it. The senior consultant decides which delays cost the client and what a fix would take.'
      ],
      example: {
        title: 'The four days in a wire tray',
        start: 'Sandrell Pumps says that bought parts take six days from the dock to the shelf, and production waits for them. The client sponsor wants to hire a second quality inspector for €48,000 per year. The team has 3,200 deliveries of the past six months to look at.',
        hand: [
          { at: 'Mon Sep 7', who: 'ops_consultant', spent: 2, text: 'Asks for timestamps of receipt, inspection and putaway.', doc: 'System data request' },
          { at: 'Sep 8 to Sep 11', who: 'ops_consultant', spent: 10, text: 'Interviews 14 people. Inspectors say a check takes about 25 minutes.' },
          { at: 'Mon Sep 14', who: 'ops_consultant', spent: 3, text: 'Runs the workshop. Everybody places the delay at inspection.' },
          { at: 'Sep 15 to Sep 17', who: 'ops_consultant', spent: 5, text: 'Draws the swimlanes and finds 4.1 days between receipt and "inspection closed".' },
          { at: 'Fri Sep 18', who: 'ops_sr', spent: 3, text: 'Sizes the pain points from the export.' },
          { at: 'Mon Sep 21', who: 'ops_consultant', spent: 1, text: 'Walks the team through the map. A clerk mentions that release slips are typed on Tuesdays and Fridays.', doc: 'Current-state process map' }
        ],
        ai: [
          { at: 'Mon Sep 7', who: 'ops_consultant', spent: 2, text: 'Asks for the event log of all 3,200 deliveries.', doc: 'System data request' },
          { at: 'Wed Sep 9', who: 'ai', text: 'Draws the map from the recordings and the log: 4.1 days sit between receipt and "inspection closed". It names inspection as the bottleneck.' },
          { at: 'Thu Sep 10', who: 'ops_consultant', spent: 6, text: 'Follows one crate. It is checked in 25 minutes, and its signed slip goes into a wire tray that a clerk types in twice a week.', doc: 'Process walkthrough notes' },
          { at: 'Fri Sep 11', who: 'ops_sr', spent: 4, text: 'Sizes a tablet at the inspection bench at €3,500 and drops the second inspector.', doc: 'Opportunity list' }
        ],
        decision: 'No second inspector. The parts were not waiting to be inspected, they had been inspected and were waiting to be typed. The inspector now releases each delivery on a tablet at the bench, and the clerk keeps the exceptions.',
        result: [
          ['Map with the right bottleneck', 'Mon Sep 21', 'Thu Sep 10']
        ]
      },
      wrong: [
        { what: 'The map shows the official process.', seen: 'The new procedure goes live and staff keep their private spreadsheet.', then: 'The consultant goes back, sits beside two of them for a shift and adds the workaround with the reason for it.' },
        { what: 'Event logs from two systems are joined on the wrong number.', seen: 'Some orders appear to be shipped before they were placed.', then: 'The data engineer asks the client which number follows an order, and the paths are built again.' }
      ],
      words: [
        ['Swimlane diagram', 'A process drawing with one horizontal lane for each role or system.'],
        ['Event log', 'A list of which case passed which step at what time.'],
        ['Process mining', 'Software that rebuilds the real paths of a process from event logs.'],
        ['Bottleneck', 'The step that limits how fast everything behind it can move.']
      ],
      real: [
        {
          who: 'A Canadian government department',
          year: '2024',
          went: 'well',
          did: 'This department ran process mining on the security screening that every new hire passes. The logs showed that booking a short briefing with a hiring manager held cases up, and the department replaced the briefing with an online video.',
          result: 'The briefing stage fell from around 7 days to 46 hours, and the whole screening from around 31 days to 26.',
          by: 'Researchers from the government and the University of Ottawa, preprint of August 2024',
          kind: 'study',
          url: 'https://arxiv.org/pdf/2409.05869'
        }
      ]
    },

    change_comms: {
      about: [
        'A new process or system goes live in six weeks, and hundreds of people at the client will work differently on that Monday. The team decides who is affected and how much, then writes what each group needs: an announcement, notes for managers, answers to hard questions and short instructions with screenshots.',
        'People who learn of a change from a rumor expect the worst, and people who were never shown the new screen keep the old spreadsheet. Then the client has paid for a system that nobody uses.'
      ],
      hand: [
        'One row per team: how many people, which tasks change, on which shift. The organization chart is months old and leaves out agency staff.',
        'The question everybody will ask is about jobs. It gets the most careful sentence and often the vaguest one, because nobody wants to write it down.',
        'Every screenshot is taken by hand from a test system that still changes. One renamed button, and three guides are out of date.',
        'A driver reads on a phone, a planner at a desk, a warehouse lead on a notice board. One text becomes a dozen, and they drift apart.',
        'Comments arrive in tracked changes from six managers who disagree with each other. In the end the change lead picks whose wording stands.'
      ],
      ai: [
        'From the process design and the chart it lists which roles gain, lose or change tasks. What a team will feel about that is in neither file.',
        'It drafts in the client\'s tone from the design document. It answers only what that document holds, and reads silence in it as a no.',
        'One recording of the new process becomes guides and a short video. Test data with real customer names has to be replaced before recording.',
        'Timing is a choice: staff representatives before staff, managers a day before their teams. The change lead also picks who says it, since people believe their own manager.',
        'Nothing goes out without a named approver. A promise about jobs binds the client, so only the client can make it.'
      ],
      example: {
        title: 'Question one on the answers page',
        start: 'On Monday, October 26, Mossgarth Freight replaces its planning whiteboard with a new system, and 400 employees need to know what changes. The team starts six weeks before. The client sponsor, Mathis Sorel, has told the steering committee that two planning seats will end in 2027.',
        hand: [
          { at: 'Mon Sep 14', who: 'ops_sr', text: 'Hands over the new process design.', doc: 'Process design document' },
          { at: 'Sep 15 to Sep 17', who: 'ops_change', spent: 6, text: 'Maps 400 people in 11 teams.', doc: 'Change impact assessment' },
          { at: 'Sep 18 to Sep 23', who: 'ops_change', spent: 9, text: 'Writes the announcement and answers. At "Will anyone lose a job?", stops and calls the sponsor.' },
          { at: 'Thu Sep 24', who: 'ops_change', spent: 1, text: 'Agrees with Sorel what is certain: two of eight seats end by June 2027.' },
          { at: 'Sep 25 to Oct 2', who: 'ops_change', spent: 8, text: 'Writes guides with screenshots.', doc: 'Training guide' },
          { at: 'Oct 5 to Oct 7', who: 'ops_change', spent: 4, text: 'Makes versions for drivers, planners and warehouse.' },
          { at: 'Fri Oct 9', who: 'ops_change', spent: 2, text: 'Takes in what six managers want changed, then sends the plan.', doc: 'Communications plan' }
        ],
        ai: [
          { at: 'Mon Sep 14', who: 'ops_sr', text: 'Hands over the new process design.', doc: 'Process design document' },
          { at: 'Tue Sep 15', who: 'ai', text: 'Drafts impact, announcement and answers. Question one: "Will anyone lose a job? No. The new process removes no role."' },
          { at: 'Wed Sep 16', who: 'ops_change', spent: 6, text: 'Strikes that answer. The role of planner stays; the number of seats does not.', doc: 'Change impact assessment' },
          { at: 'Thu Sep 17', who: 'ops_change', spent: 2, text: 'Puts it to Sorel, who agrees to say two of eight seats end by June 2027, after telling the staff representatives.' },
          { at: 'Fri Sep 18', who: 'ai', text: 'Makes guides and videos from one recording of the test system.' },
          { at: 'Mon Sep 21', who: 'ops_change', spent: 3, text: 'Checks every guide against the screens.', doc: 'Training guide' },
          { at: 'Tue Sep 22', who: 'ops_change', spent: 2, text: 'Sends the plan: representatives, then managers, then staff.', doc: 'Communications plan' }
        ],
        decision: 'The page says that two of the eight planning seats will end by June 2027, that the other six stay, and when the two people concerned will be spoken to. "No role is removed" was true of the design and would have been read as "nobody goes". The first departure would have discredited every other answer.',
        result: [
          ['Plan with the sponsor', 'Fri Oct 9', 'Tue Sep 22'],
          ['Jobs answer on the page', 'two of eight seats', 'two of eight seats']
        ]
      },
      wrong: [
        { what: 'The training comes weeks before go-live.', seen: 'On the first Monday, people ask where to click.', then: 'The change lead puts a colleague who knows the screens on each shift and resends a one-page guide per role.' },
        { what: 'A guide shows a screen that was changed after the recording.', seen: 'Calls to the help desk about a button that is not there.', then: 'The team records that step again and withdraws the old file, so that only one version can be opened.' },
        { what: 'Night shift and agency staff are on no mailing list.', seen: 'Their shift still works from the whiteboard.', then: 'Shift leads brief them in person, with the guide printed.' }
      ],
      words: [
        ['Change impact', 'How much one team\'s daily work differs after the change.'],
        ['Go-live', 'The day people start working in the new system for real.'],
        ['Staff representatives', 'People elected to be consulted before changes that affect jobs.'],
        ['Talking points', 'A short list of what a manager should say, and what not.']
      ],
      real: [
        {
          who: 'Canada\'s federal government',
          year: '2017',
          went: 'badly',
          did: 'This national government moved its staff to a new pay system called Phoenix. In a survey by the Auditor General, the pay advisors who entered and corrected pay said they had not received enough training. The report does not say how much of the trouble came from that.',
          result: 'By June 2017 more than 150,000 employees in departments using the central pay center had a request outstanding, and errors totaled over half a billion Canadian dollars.',
          by: 'A House of Commons committee reporting on the Auditor General\'s audit of 2017',
          kind: 'audit',
          url: 'https://www.ourcommons.ca/documentviewer/en/42-1/PACP/report-42/page-21'
        }
      ]
    },

    data_cleaning: {
      about: [
        'At the start of an engagement the client sends what its systems can export: order lines, customer lists, cost centers, in several formats and with little explanation. The team turns them into tables that can be analyzed, and records every change, so that any number can be traced to the export it came from.',
        'Every later chart stands on this work. A code read the wrong way or a month swapped with a day raises no error message at all. It shows up later, as confident advice that somebody at the client acts on.'
      ],
      hand: [
        'The list names table, fields, period and format. Exports arrive one by one, often a summary where lines were asked for, and every reminder costs days.',
        'A column called STAT2 means something to one person at the client. The analyst guesses, notes the guess and waits for a free half hour with that person.',
        'The same customer is spelled four ways and product codes were renumbered. A fix made directly in a spreadsheet leaves no trace.',
        'The joined total never matches the finance report at first. Credit notes, internal sales and the date on which revenue counts explain most of the gap, and the rest is hunted line by line.',
        'Written last, from memory, when the analysis is already waiting. What was assumed and never confirmed tends to disappear here.'
      ],
      ai: [
        'It reads every row, not a sample, and reports ranges, blanks and likely keys. A meaning it proposes is labeled a guess until a person at the client agrees.',
        'Each rule is a line of code with the number of rows it touched, and the raw files are never changed. A rule can be switched off and the run repeated.',
        'It compares cleaned totals with the control figures it was given. If the only control figure is a yearly total, errors that move money between months pass.',
        'The analyst takes the odd cases to the client: orders with no price, dates before the company existed. Which are errors and which are business, the client has to say.',
        'Fit for which question? A dataset good enough to rank products may be useless for planning weeks, and the signature says which.'
      ],
      example: {
        title: 'Dates that passed every test',
        start: 'Soltamar Home, a furniture retailer, wants to know in which months to build up stock, and sends 14 files. The finance report for 2025 shows sales of €18.6 million. One warehouse file, with 48,000 order lines, was put together by hand in a spreadsheet.',
        hand: [
          { at: 'Mon Oct 5', who: 'data_analyst', spent: 4, text: 'Sends the request list.', doc: 'Data request list' },
          { at: 'Mon Oct 12', who: 'data_eng', text: 'Receives the last of 14 files.', doc: 'Raw data extract' },
          { at: 'Oct 13 to Oct 15', who: 'data_analyst', spent: 10, text: 'Opens them all. In the warehouse file, some dates sit left, as text, and some right.' },
          { at: 'Oct 16 to Oct 20', who: 'data_analyst', spent: 8, text: 'Finds that every right-hand date has a day of 12 or less: month and day were swapped on entry. Turns them back.' },
          { at: 'Wed Oct 21', who: 'data_analyst', spent: 5, text: 'Joins the tables and ties the year and each month to finance.', doc: 'Reconciliation memo' },
          { at: 'Thu Oct 22', who: 'data_analyst', spent: 3, text: 'Writes down what was changed.' }
        ],
        ai: [
          { at: 'Mon Oct 12', who: 'data_eng', text: 'Loads the 14 files.', doc: 'Raw data extract' },
          { at: 'Mon Oct 12, 14:00', who: 'ai', text: 'Profiles and cleans them, reading both kinds of date without one error. The 2025 total is within 0.1% of €18.6 million, and it reports success.' },
          { at: 'Tue Oct 13', who: 'data_sr_ds', spent: 2, text: 'Will not sign on a yearly total for a question about months. Asks for twelve.', doc: 'Reconciliation memo' },
          { at: 'Wed Oct 14', who: 'data_analyst', spent: 5, text: 'Gets monthly figures from the client: March is €210,000 too high here, December too low.' },
          { at: 'Thu Oct 15', who: 'data_analyst', spent: 3, text: 'Traces it to swapped dates, confirms with the warehouse, reruns with one added rule and ties all months.', doc: 'Data quality log' },
          { at: 'Fri Oct 16', who: 'data_sr_ds', spent: 2, text: 'Signs, noting that daily figures from that file stay unchecked.', doc: 'Clean dataset' }
        ],
        decision: 'The dataset is released for monthly planning only, after all twelve months match. December 3 stored as March 12 is a perfectly valid date, so no test of single rows could catch it. Nor could the yearly total, because every line was still counted once.',
        result: [
          ['Clean dataset ready', 'Thu Oct 22', 'Fri Oct 16'],
          ['Months matching finance', '12 of 12', '12 of 12']
        ]
      },
      wrong: [
        { what: 'Rows that look like duplicates are removed, and some were split deliveries.', seen: 'Totals fall short of finance for a few large customers.', then: 'The rule is switched off, and the client is asked what separates two deliveries.' },
        { what: 'A code changed its meaning some years ago.', seen: 'A product group appears from nowhere in one year.', then: 'The client says when it changed, the mapping gets a start date and the log records it.' }
      ],
      words: [
        ['Reconciliation', 'Proving that two sources give the same total, or explaining the difference.'],
        ['Control figure', 'A trusted number from outside the data that the result must match.'],
        ['Data dictionary', 'A list of every column with its meaning, unit and source.'],
        ['Duplicate', 'The same event recorded in the data twice.']
      ],
      real: [
        {
          who: 'Public Health England',
          year: '2020',
          went: 'badly',
          did: 'This English health agency loaded positive COVID-19 lab results automatically into its reporting dashboards and on to contact tracing. A technical fault in that data load left cases behind, and it was spotted overnight on October 2.',
          result: '15,841 cases from September 25 to October 2 were missing from the daily figures. People got their test results, but the cases reached contact tracers late.',
          by: 'Public Health England, statement of October 2020',
          kind: 'company',
          url: 'https://gov.uk/government/news/phe-statement-on-delayed-reporting-of-covid-19-cases'
        }
      ]
    },

    analysis_dashboard: {
      about: [
        'The data is clean, and the partner wants answers: where is money lost, which customers cost more than they bring, what changed since last year. An analyst turns each into queries and charts, and builds pages that the client will go on opening after the team has left.',
        'A bar chart looks just as convincing whether its join is right or wrong. A client who drops a product or closes a depot because of one rarely finds out later that the figure meant something else.'
      ],
      hand: [
        '"Which products lose money" already needs choices: which costs count, which period, list price or price paid. They are often settled by whoever types the query.',
        'Each change of question means a new cut of the data. Totals must agree with the reconciliation memo, and a row count that grows after a join is the classic warning.',
        'Every chart is copied into a slide with its title and footnote. When the numbers change, the slide does not.',
        'A page for the client needs filters that cannot be combined into nonsense, names the client uses, and access limited by role.',
        'Written after the deadline. Without it, the next analyst gets another figure and cannot tell which is right.'
      ],
      ai: [
        'The agent writes and shows the query. Where a term such as "margin" has no agreed definition, it takes one, and the reader has to notice which.',
        'Charts arrive with a first reading in confident sentences. The sentences describe the table. They do not know why it looks that way.',
        'Only cuts that a person has approved become pages, so that the client does not keep a draft for years.',
        'The data scientist reads single order lines behind a surprising number. What kind of thing is this row, really?',
        'A finding is chosen for what the client can do with it, and for what it does to people in the room. Someone owns the product line in question.'
      ],
      example: {
        title: 'Spare parts that only seemed to lose money',
        start: 'Dellquist Tools sells 2,600 spare parts. Its operations director, the client sponsor, asks which of them lose money, because the plan is to drop those. Ten questions are due on Friday, October 16.',
        hand: [
          { at: 'Tue Oct 13', who: 'strat_em', text: 'Sends the ten questions.', doc: 'Analysis request' },
          { at: 'Wed Oct 14', who: 'data_analyst', spent: 3, text: 'Writes the queries and finds 214 parts with cost above revenue.', doc: 'Analysis notebook' },
          { at: 'Thu Oct 15', who: 'data_sr_ds', text: 'Asks why some order lines carry a price of zero.' },
          { at: 'Thu Oct 15, 16:00', who: 'data_analyst', spent: 1.2, text: 'Learns they are free replacements, reruns without them: 61 parts. Redoes the charts.', doc: 'Chart pack' },
          { at: 'Fri Oct 16', who: 'data_analyst', spent: 1.8, text: 'Builds the client page and writes down the logic.' },
          { at: 'Fri Oct 16, 17:00', who: 'data_em', text: 'Releases it to the client.', doc: 'Client dashboard' }
        ],
        ai: [
          { at: 'Tue Oct 13', who: 'strat_em', text: 'Sends the ten questions.', doc: 'Analysis request' },
          { at: 'Wed Oct 14', who: 'ai', text: 'Runs the queries: 214 parts lose money. It drafts the chart and the sentence "drop these 214".' },
          { at: 'Wed Oct 14, 11:00', who: 'data_sr_ds', spent: 1.5, text: 'Opens single lines: parts shipped free under warranty are booked as sales at €0. Without them, 61 parts lose money.', doc: 'Analysis notebook' },
          { at: 'Wed Oct 14, 15:00', who: 'strat_em', spent: 0.7, text: 'Splits the finding: 61 priced too low, and €380,000 of free replacements a year.' },
          { at: 'Thu Oct 15', who: 'data_em', spent: 0.3, text: 'Releases the approved page with both lists.', doc: 'Client dashboard' }
        ],
        decision: 'The client is told to reprice or drop 61 parts, and to treat the replacements as a quality problem of their own. The other 153 sell at a profit and lose it only because broken ones are sent again. Dropping them would have removed good sellers and left the failures to whatever replaced them.',
        result: [
          ['Finding ready', 'Thu Oct 15, 16:00', 'Wed Oct 14, 15:00'],
          ['Parts proposed for dropping or repricing', '61', '61']
        ]
      },
      wrong: [
        { what: 'A join repeats rows, and revenue is counted twice.', seen: 'A total on screen is higher than the finance report.', then: 'Row counts are compared before and after each join, and every chart is tied to its source table.' },
        { what: 'The client dashboard keeps running on a definition that has since changed.', seen: 'A manager quotes a margin that Finance does not recognize.', then: 'The definition is printed on the page, with a named owner at the client who keeps it current.' }
      ],
      words: [
        ['Join', 'Combining two tables by a field they share, such as the order number.'],
        ['Query', 'A question to a database, written in SQL or similar.'],
        ['Cut of the data', 'One way of slicing the data, for example by region or month.'],
        ['Warranty replacement', 'A part sent again free of charge because the first one failed.']
      ],
      real: [
        {
          who: 'Reinhart and Rogoff\'s study of public debt',
          year: '2010 to 2013',
          went: 'badly',
          did: 'These two Harvard economists reported that rich countries grew at minus 0.1% on average once public debt passed 90% of GDP. Researchers who reworked their data found left-out figures, a spreadsheet coding error and an odd way of averaging.',
          result: 'The recalculated average was 2.2%, not minus 0.1%. The two authors corrected the coding error but maintain that growth is still lower above 90%.',
          by: 'Robert Pollin, one of the critics, on a London School of Economics blog, 2014',
          kind: 'study',
          url: 'https://blogs.lse.ac.uk/politicsandpolicy/public-debt-gdp-growth-and-austerity-why-reinhart-and-rogoff-are-wrong'
        }
      ]
    },

    ai_prototype: {
      about: [
        'A client has picked one task for AI, say reading a kind of document or answering a kind of question, and wants to see it work before paying for a real system. The team builds a small version on real examples and measures how often it is right, how often it is wrong and what one run costs.',
        'The measurement is the product. A demo of five good examples persuades a board, and the sixth document arrives in production. Without a pass mark agreed before the first run, almost any score can be called promising.'
      ],
      hand: [
        'The success measure is the hard line to write. "Helps the staff" cannot be tested; "reads nine in ten certificates with every value right" can.',
        'Examples have to be real and labeled by somebody who knows the right answer. The client sends the tidy ones first, and the crumpled scans only when asked.',
        'Most days go on plumbing: getting text out of scans, calling the model, showing the result. None of it says whether the idea works.',
        'Every wrong answer is opened. Was the page unreadable, the instruction unclear or the model simply wrong? The three need different repairs.',
        'It says what the prototype does not do: no login, no monitoring, one format. Clients often hear "almost finished".'
      ],
      ai: [
        'The coding agent gets the brief and an empty, closed workspace. Client documents stay there, and which model may see them is settled with IT security first.',
        'The machine writes extra documents and scores every run within minutes. Its own documents are cleaner than real life, because it knows what belongs in each field.',
        'Failures are sorted into groups with a proposed fix. A fix that only learns the test documents raises the score and nothing else, so some real ones are held back.',
        'The AI engineer reads every change the agent proposes. Code that sends a file to an outside service is rejected, however well it scores.',
        'Good enough depends on what a wrong answer does. The client knows that, and the partner knows what the firm can stand behind.'
      ],
      example: {
        title: 'A pass mark met on homemade paper',
        start: 'Sennover Foods wants software to read suppliers\' lab certificates and flag values outside the limits before an ingredient is used. The brief sets the pass mark at 90% of certificates read fully right. The client sponsor, Delia Marchant, hands over 120 real ones and expects a demo in four weeks.',
        hand: [
          { at: 'Sep 28 to Sep 29', who: 'data_em', spent: 2, text: 'Writes the brief with the 90% pass mark.', doc: 'Use case brief' },
          { at: 'Wed Sep 30', who: 'data_ai_eng', text: 'Receives 120 certificates with the right values marked.', doc: 'Sample documents' },
          { at: 'Sep 30 to Oct 6', who: 'data_intern', spent: 5, text: 'Labels and checks the test set.', doc: 'Labeled evaluation set' },
          { at: 'Oct 7 to Oct 16', who: 'data_ai_eng', spent: 8, text: 'Codes the reading pipeline and a simple screen.' },
          { at: 'Oct 19 to Oct 21', who: 'data_ai_eng', spent: 3, text: 'Scores 100 of 120 right, or 83%, mostly missing on handwritten scans.', doc: 'Evaluation report' },
          { at: 'Oct 22 to Oct 23', who: 'data_ai_eng', spent: 2, text: 'Writes the handover with limits and costs.' }
        ],
        ai: [
          { at: 'Mon Sep 28', who: 'data_em', spent: 1, text: 'Writes the brief with the 90% pass mark.', doc: 'Use case brief' },
          { at: 'Sep 29 to Oct 2', who: 'data_ai_eng', spent: 4, text: 'Sets the design and reviews the code the agent writes. The 120 real certificates arrive.', doc: 'Sample documents' },
          { at: 'Mon Oct 5', who: 'data_intern', spent: 1, text: 'Spot-checks the labels of real and invented certificates.', doc: 'Labeled evaluation set' },
          { at: 'Mon Oct 5, 16:00', who: 'ai', text: 'Scores 470 of 500 right: 94%. It marks the pass mark as met.' },
          { at: 'Oct 6 to Oct 7', who: 'data_ai_eng', spent: 2, text: 'Splits the score: 370 of 380 invented, 100 of 120 real. Typed real ones: 67 of 70. Scans with handwriting: 33 of 50.', doc: 'Evaluation report' },
          { at: 'Thu Oct 8', who: 'data_em', spent: 1, text: 'Puts the real figures before the sponsor and the partner.', doc: 'Prototype handover' }
        ],
        decision: 'On real documents the score is 83%, below the pass mark, and the 94% is not shown as a result. Typed certificates reach 96%, so a production build is proposed for those only, and every handwritten scan still goes to a quality clerk. A missed value there means an ingredient in the mixer that should have been held.',
        result: [
          ['Working days to the handover', '20', '9'],
          ['Score on real certificates', '83%', '83%']
        ]
      },
      wrong: [
        { what: 'The test documents have also been used to tune the instructions.', seen: 'The score is high and drops on the client\'s first new batch.', then: 'The engineer asks for a fresh batch that nobody has seen and reports only that figure.' },
        { what: 'A value is read with its decimal point shifted.', seen: 'A certificate passes that a clerk would have stopped.', then: 'A range check holds any value far from the supplier\'s usual figures, and a person reads the page.' },
        { what: 'The demo goes into daily use as it is.', seen: 'Staff upload real files to a tool without login or log.', then: 'The engagement manager takes it offline and points to the handover, which lists what production still needs.' }
      ],
      words: [
        ['Prototype', 'A small working version, built to learn whether the idea holds.'],
        ['Test set', 'Examples with known right answers, used to measure the tool.'],
        ['Synthetic case', 'An invented example made by software to widen the test.'],
        ['Pipeline', 'The chain of steps from the incoming file to the answer.']
      ],
      real: [
        {
          who: 'GOV.UK Chat',
          year: '2024',
          went: 'mixed',
          did: 'The British government\'s digital service built a trial chatbot that answers from its own web pages, invited 1,000 users and had experts check a sample of answers.',
          result: 'Nearly 70% of surveyed users found the responses useful, yet accuracy fell short of what the site demands. The team kept improving it and tested again instead of launching.',
          by: 'Government Digital Service, blog posts of January and November 2024',
          kind: 'company',
          url: ['https://insidegovuk.blog.gov.uk/2024/01/18/the-findings-of-our-first-generative-ai-experiment-gov-uk-chat/', 'https://insidegovuk.blog.gov.uk/2024/11/05/were-running-a-private-beta-of-gov-uk-chat/']
        },
        {
          who: 'MD Anderson Cancer Center',
          year: '2016',
          went: 'badly',
          did: 'This Texas hospital set out to have IBM Watson advise on cancer treatment. A University of Texas audit criticized how the project was bought and paid for, without judging the science.',
          result: 'About 62 million US dollars went to the two main suppliers, and the system was never put into clinical use before the project ended in 2016.',
          by: 'The Register, reporting the university\'s audit in February 2017',
          kind: 'press',
          url: 'https://www.theregister.com/2017/02/20/watson_cancerbusting_trial_on_hold_after_damning_audit_report/'
        }
      ]
    },

    market_research: {
      about: [
        'A consulting team is about to tell a client how big a market is, who sells in it and where it is heading. A research analyst builds that fact base from paid reports, company accounts, news and calls with people who worked in the industry. The team gets a short brief with a source behind every number.',
        'The client may spend millions on the strength of one figure. Two honest reports can give very different sizes for what sounds like the same market, and a figure copied without its definition looks exactly like a checked one.'
      ],
      hand: [
        'First comes the decision behind the question. "Laundry in Spain" can mean what laundries earn or everything that gets washed. This question is often skipped because the deadline is two days away.',
        'The licensed database, broker reports, company accounts and the trade press, and every one needs a separate login. A report outside the license costs extra and needs approval before anyone may open it.',
        'Each figure goes into the sheet with source, year and page. Currency, year and tax basis differ, and the column for "what this includes" often stays empty.',
        'Calls with former executives run 30 to 60 pages of transcript. The useful sentence is often a remark in passing, and no keyword finds it.',
        'Market size, growth, the eight competitors and what nobody knows. One headline figure is wanted, so the page tends to show one.',
        'A senior specialist traces key figures back to their origin. Two websites agreeing proves little when both copied the same press release.'
      ],
      ai: [
        'The agent reads far more pages than a person could. It searches only public sources and those the firm has licensed, and it may not buy a report.',
        'Where two sources disagree it shows both with their definitions. It cannot know which one answers the question behind the client decision.',
        'It returns passages for and against each claim. An expert who left the industry five years ago is quoted as fluently as one who left last month, so the dates get checked.',
        'A specialist opens the pages behind the figures that carry the argument. A real footnote can lead to a page that says something else.',
        'High, medium or low, written beside each number, with what would change it. That is a judgment the firm answers for, so a person signs it.'
      ],
      example: {
        title: 'What laundries earn, or all that gets washed',
        start: 'Kestrane Holdings, a private buyer, is weighing an offer for a company that washes and rents linen to Spanish hotels and hospitals. On Monday, November 2, a strategy consultant asks for the market and its top eight players by Wednesday. The first report says €1.15 billion.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'res_analyst', spent: 0.5, text: 'Takes the request: market size, growth and eight competitors.', doc: 'Research request' },
          { at: '09:30', who: 'res_analyst', spent: 4, text: 'Searches database, filings and news. A licensed report says €1.15 billion.', doc: 'Industry report' },
          { at: '14:00', who: 'res_analyst', spent: 2, text: 'Builds the spreadsheet. A trade association figure of €640 million looks like an outlier.' },
          { at: 'Tue Nov 3, 09:00', who: 'res_analyst', spent: 2, text: 'Reads expert transcripts. One says half the public hospitals still wash their own sheets.' },
          { at: '11:30', who: 'res_analyst', spent: 1.5, text: 'Writes the brief with €1.15 billion on top and sends it for checking.', doc: 'Draft research brief' },
          { at: 'Wed Nov 4, 09:00', who: 'res_sr', spent: 2, text: 'Finds the footnote: the large figure includes in-house washing. Rewrites page one.', doc: 'Research brief' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'ai', text: 'Plans the search and reads the licensed and public sources.' },
          { at: '09:40', who: 'ai', text: 'Drafts the brief with €1.15 billion and €640 million side by side, each with its definition.' },
          { at: '09:45', who: 'ai', text: 'Pulls the transcript remark that many public hospitals wash their own linen.' },
          { at: '10:30', who: 'res_sr', spent: 2.5, text: 'Opens both reports and checks that the €510 million gap is in-house washing.' },
          { at: '14:00', who: 'res_sr', spent: 0.5, text: 'Asks the consultant what the buyer could win: only contracts that exist, or hospitals too.' },
          { at: '15:00', who: 'res_sr', spent: 1, text: 'Writes the confidence note and releases the brief.', doc: 'Research brief' }
        ],
        decision: 'The brief leads with €640 million, the money paid to outside laundries today. The other €510 million appears separately as washing done in-house, open only if hospitals decide to outsource. The buyer is pricing a company that exists now, so work nobody has put out to tender cannot sit in the headline.',
        result: [
          ['Brief reaches the team', 'Wednesday morning', 'Monday afternoon'],
          ['What page one first showed', 'one figure, €1.15 billion', 'both, with definitions']
        ]
      },
      wrong: [
        { what: 'A cited source is invented, or does not back the sentence.', seen: 'When the client or a journalist opens the link.', then: 'The brief is withdrawn, every citation is opened by hand and the team tells the client which numbers moved.' },
        { what: 'A licensed figure is quoted in a client document without permission.', seen: 'The data provider finds it in a published deck and writes to the firm.', then: 'The senior specialist asks the provider for permission before release, not after.' }
      ],
      words: [
        ['Market size', 'What all buyers spend in one year on a defined product in a defined place.'],
        ['Expert transcript', 'The written record of a paid interview with somebody who knows the industry.'],
        ['In-house', 'Done by the organization itself instead of being bought from a supplier.'],
        ['Licensed source', 'A database or report the firm pays for, with rules on how it may be quoted.']
      ],
      real: [
        {
          who: 'EY Canada',
          year: '2026',
          went: 'badly',
          did: 'This Canadian arm of a large consulting firm withdrew a report on fraud in loyalty programs after researchers at GPTZero checked its sources. The report had used one 200 billion US dollar figure for two different things.',
          result: 'Of its 27 citations, more than 70% were made up or wrong, according to GPTZero. EY said it was reviewing how the article came to be published.',
          by: 'Information Age, May 2026, on the analysis by GPTZero',
          kind: 'press',
          url: 'https://ia.acs.org.au/article/2026/ey-retracts-cyber-report-littered-with-ai-errors.html'
        }
      ]
    },

    knowledge_search: {
      about: [
        'A consultant in front of a new problem wants to know whether somebody in the firm has solved it before: which pages can be reused, who to call, and what a normal value looks like. The answer is a short list of past work, names and a benchmark with its year and its source.',
        'Without it the team rebuilds what already exists, or quotes a number whose origin nobody remembers. A benchmark looks like a fact, but everything depends on which companies stand behind it, and in which year.'
      ],
      hand: [
        'The library finds words, not ideas. A search for "invoice cost" misses the deck that calls it "payables productivity", and many files still carry a draft name.',
        'A mail to the knowledge team and a few partners. The person who did the work is often on a client site and answers two days later, if at all.',
        'A benchmark is a median from a handful of companies in one year. The analyst looks for both, and for whether software costs were counted, usually in an annex.',
        'Client names, logos and site names come off every page that will travel. One footer is enough to give the client away.',
        'A shortlist with decks and authors. The consultant still has to reach them before a page goes into a client deck.'
      ],
      ai: [
        'It searches only what this consultant is allowed to open. Restricted engagements do not show up, not even as a title.',
        'Each document comes with its authors and date. It cannot tell that an author has since left, or that the team never trusted its own result.',
        'The figure arrives with year, number of companies and page. Who those companies were stands in codes, and the assistant may not open the list that decodes them.',
        'A research specialist checks that the figure still holds, that the client may see it and that the client is not inside its own comparison.',
        'Ten minutes with the author often changes how a page is used: what was estimated, what the client disputed, what failed later.'
      ],
      example: {
        title: 'The peer group that held the client',
        start: 'On Tuesday, October 13, an operations consultant asks what a supplier invoice should cost to process. The client, Kelvermont Logistics, spends €5.10 on each of 180,000 invoices a year. The library offers a median of €4.20 from nine companies, measured in 2023.',
        hand: [
          { at: 'Tue Oct 13, 10:00', who: 'res_analyst', spent: 35, text: 'Takes the request and searches the library by keyword.', doc: 'Knowledge request' },
          { at: '11:00', who: 'res_analyst', spent: 10, text: 'Writes to two partners and the knowledge team.' },
          { at: 'Thu Oct 15, 09:30', who: 'res_analyst', spent: 20, text: 'Finds the 2023 benchmark: €4.20, nine companies.' },
          { at: '10:00', who: 'res_analyst', spent: 10, text: 'Strips client names from the reusable pages.' },
          { at: '10:15', who: 'res_analyst', spent: 5, text: 'Sends decks, authors and the figure.', doc: 'Past-work shortlist' },
          { at: '14:00', who: 'ops_consultant', spent: 10, text: 'Calls one author about the method. Nobody asks who the nine were.' }
        ],
        ai: [
          { at: 'Tue Oct 13, 10:00', who: 'ai', text: 'Searches all the past work this consultant may open.' },
          { at: '10:01', who: 'ai', text: 'Names three decks and their authors.' },
          { at: '10:02', who: 'ai', text: 'Quotes €4.20 per invoice: nine companies, 2023, page 17.' },
          { at: '10:20', who: 'res_sr', spent: 15, text: 'Checks the code list. Company seven is Tarnbeck Freight, which renamed itself Kelvermont in 2024.' },
          { at: '10:45', who: 'ops_consultant', spent: 10, text: 'Calls the author, who confirms the other eight are comparable.' }
        ],
        decision: 'The client is taken out of its own comparison. The median of the other eight is €3.90, so the gap is €1.20 an invoice instead of €0.90: about €216,000 a year instead of €162,000. The specialist releases the figure without the company list, which stays restricted.',
        result: [
          ['Shortlist reaches the consultant', 'two days later', 'the same morning'],
          ['Benchmark used', '€4.20, client included', '€3.90, client removed']
        ]
      },
      wrong: [
        { what: 'The assistant shows a consultant a file they should never see.', seen: 'Somebody quotes a figure from an engagement they were not on.', then: 'IT closes the access, finds who saw what, and the partner decides what the client has to hear.' },
        { what: 'An outdated benchmark keeps turning up first.', seen: 'A client asks why the figure ignores what the software now does for free.', then: 'The research specialist flags it and the knowledge specialist retires it from the search results.' }
      ],
      words: [
        ['Benchmark', 'A figure from comparable organizations, used to judge whether one value is high or low.'],
        ['Median', 'The middle value: half of the companies are above it and half below.'],
        ['Code list', 'The restricted table that says which real company hides behind each code.'],
        ['Past-work shortlist', 'The few documents and people worth looking at for one question.']
      ],
      real: [
        {
          who: 'McKinsey',
          year: '2023',
          went: 'well',
          did: 'This consulting firm built Lilli, a chat tool that searches more than 100,000 of its documents and interview transcripts and names internal experts, with sources under each answer.',
          result: 'With about 7,000 users in the trial, it had answered 50,000 questions in two weeks. A senior partner said research that took weeks now took hours.',
          by: 'VentureBeat, August 2023, quoting the McKinsey partner who led the work',
          kind: 'press',
          url: 'https://venturebeat.com/ai/consulting-giant-mckinsey-unveils-its-own-generative-ai-tool-for-employees-lilli/'
        },
        {
          who: 'Microsoft',
          year: '2026',
          went: 'badly',
          did: 'This American software company\'s workplace assistant, Microsoft 365 Copilot, is meant to leave alone mail labeled confidential where a company has set that rule. A code error let it summarize such mail from the Sent Items and Drafts folders.',
          result: 'The fault was detected on January 21 and a fix began rolling out in early February. Microsoft did not say how many organizations were affected.',
          by: 'Computing and TechCrunch, February 2026, on Microsoft\'s service notice',
          kind: 'press',
          url: ['https://www.computing.co.uk/news/2026/security/microsoft-copilot-bug-led-to-confidential-emails-being-summarised', 'https://techcrunch.com/2026/02/18/microsoft-says-office-bug-exposed-customers-confidential-emails-to-copilot-ai/']
        }
      ]
    },

    sanitize_case: {
      about: [
        'When an engagement ends, its best pages should help the next team. Before they reach the library, everything that shows whose pages they were has to go: names, logos, people, sites and telling numbers. Then somebody writes one page on the situation, the approach, the result and whom to call.',
        'The client was promised confidence, often in writing. A deck with its logo removed can still be recognized by a store count, a map or a file behind a chart. And work that is never filed gets done again, at full price.'
      ],
      hand: [
        'The engagement manager is already on the next project. The final version sits on a laptop, and the folder holds three files called "final".',
        'Every page, footnote and speaker note, one by one. Logos are easy. Harder are numbers only one company could have, and the data stored behind charts.',
        'Situation, approach, result, contact. The analyst was not on the project, so the result is often copied from the proposal, where it was still a hope.',
        'Industry, topic, method. Whoever tags it chooses the words under which it will ever be found.',
        'The contract may allow the method and forbid the results, or allow both after a year. The partner reads the clause or asks the client.'
      ],
      ai: [
        'Names are found in text, logos in pictures, also in their short forms. Data stored inside a chart or an attached file may stay untouched.',
        'The draft takes what was planned from the proposal and what happened from the final and status reports. It cannot tell which result the client accepts as true.',
        'Tags follow the firm list and the file waits in a holding folder. Nothing is published before a person has released it.',
        'The knowledge specialist opens charts, notes and file properties and asks one question: could somebody in this industry guess the client?',
        'A contract clause is read for what it permits, and only a partner may take that risk for the firm or ask the client for more.'
      ],
      example: {
        title: 'The chart that kept the names',
        start: 'A pricing study for Fosswick Foods, a grocery chain, closed on Friday, September 4. Its 68 pages are due in the library by September 18. The contract lets the firm reuse its methods, but not the results without written consent. On Monday, September 7, the masking starts.',
        hand: [
          { at: 'Mon Sep 7, 09:00', who: 'res_analyst', spent: 0.5, text: 'Asks the engagement manager for the final files and a summary.' },
          { at: 'Thu Sep 10, 09:00', who: 'res_analyst', spent: 2.5, text: 'Removes names, logos and store towns from 68 pages.', doc: 'Sanitized deliverable' },
          { at: '14:00', who: 'res_sr', spent: 0.5, text: 'Reads the pages on screen as a second check and clears them.' },
          { at: 'Fri Sep 11, 09:00', who: 'res_analyst', spent: 1.5, text: 'Writes the one-page case summary.' },
          { at: '11:00', who: 'res_analyst', spent: 0.5, text: 'Tags deck and summary and uploads them.' },
          { at: 'Tue Sep 15, 17:00', who: 'strat_head', spent: 0.5, text: 'Reads the clause, has the results cut and releases the method only.' }
        ],
        ai: [
          { at: 'Mon Sep 7, 09:00', who: 'ai', text: 'Masks 214 mentions of the client, its people and its towns.' },
          { at: '09:10', who: 'ai', text: 'Drafts the case summary from proposal, final report and status reports.', doc: 'Case summary' },
          { at: '09:12', who: 'ai', text: 'Tags the files and parks them in a holding folder.' },
          { at: 'Tue Sep 8, 10:00', who: 'res_km', spent: 1.25, text: 'Double-clicks the chart on page 31. A spreadsheet opens with all 38 stores by name.' },
          { at: '15:00', who: 'strat_head', spent: 0.25, text: 'Confirms: method yes, results no. The margin figures come out, and the files are released.' }
        ],
        decision: 'Every chart is replaced by a flat picture with invented round values, and the margin results are cut from deck and summary. The library gets the method: how the price zones were drawn and tested. Asking permission to use the results can wait. Taking out 38 named stores could not.',
        result: [
          ['Filed in the library', 'September 15', 'September 8'],
          ['Store names still inside the file', '38, unnoticed', 'none']
        ]
      },
      wrong: [
        { what: 'A masked deck still gives the client away.', seen: 'A consultant, or worse a competitor of the client, recognizes a chart in a later proposal.', then: 'The file is pulled, the firm checks who opened it and the partner calls the client.' },
        { what: 'Masking removes what made the work useful.', seen: 'Nobody opens the case, because "a company in a sector" with blank charts teaches nothing.', then: 'The knowledge specialist keeps method, structure and rough size, and names the person to call.' }
      ],
      words: [
        ['Sanitize', 'Remove everything that shows which client a piece of work was for.'],
        ['Embedded data', 'The spreadsheet that travels inside a slide behind a chart.'],
        ['Speaker notes', 'Text under a slide that the audience does not see but the file keeps.'],
        ['Case summary', 'One page on a past engagement: situation, approach, result, whom to call.']
      ],
      real: [
        {
          who: 'European Commission',
          year: '2021',
          went: 'badly',
          did: 'The executive body of the European Union published a vaccine supply contract with AstraZeneca, a drug maker, with parts blacked out. Nobody had cleaned the bookmarks of the PDF file.',
          result: 'The bookmarks tab of an ordinary reader showed hidden passages, among them that a third of €336 million in upfront cost was due within 30 days of signing.',
          by: 'The Register, January 2021',
          kind: 'press',
          url: 'https://www.theregister.com/2021/01/29/eu_commission_vaccine_contract_redaction_fail/'
        }
      ]
    },

    staffing_request: {
      about: [
        'A signed engagement needs people: a manager, consultants, an analyst, on a given date and often in a given city. The staffing manager turns that request into names, each one confirmed with the person, and hands Finance the planned days so that time can be booked.',
        'Each choice moves somebody else. The same few well-known people get asked first, while others wait on the bench without the project that would let them grow. A team that looks right in a spreadsheet can fall apart at the first phone call.'
      ],
      hand: [
        'A request often lists eight skills. A phone call brings it down to the two that decide, and sometimes the partner has a name in mind already.',
        'The spreadsheet says who rolls off when. It is right only if every manager has entered every extension, and several have not.',
        'CVs are written to impress clients. "Supply chain experience" can mean one year in a warehouse or one slide, so the staffing manager asks around.',
        'Targets, promotion needs, travel limits and partner wishes pull in different directions. None of this is weighed by a formula.',
        'The slowest part: two partners want the same person, and each consultant should hear the role before it appears in a calendar.',
        'Grades and planned days go to Finance, which cannot open a budget or time codes without them.'
      ],
      ai: [
        'Dates, grades and budget come straight from the statement of work. What the partner promised over lunch is not in it.',
        'The score rests on recorded skills, dates, cost and goals. It does not know why somebody cannot travel unless somebody wrote it down, and much of that should never be written down.',
        'It shows which other request loses a person if this one gets them. It does not decide which client matters more.',
        'The manager talks to the people first. A score of 92 is a reason to ask, not an assignment.',
        'When two partners need one consultant, they settle it between them. No ranking tells them what a promise to a client is worth.'
      ],
      example: {
        title: 'Ranked first, and staying home',
        start: 'On Friday, October 9, a principal asks for a manager, two consultants and an analyst for a 14-week cost program at Trelvane Packaging, two flights away, starting Monday, October 19. The system ranks one consultant 92 of 100. That consultant has asked, in confidence, to be home on weeknights until January.',
        hand: [
          { at: 'Fri Oct 9, 10:00', who: 'tal_staffing_mgr', spent: 0.5, text: 'Reads the request and calls the principal about the skills that count.', doc: 'Staffing request' },
          { at: '14:00', who: 'tal_staffing_mgr', spent: 0.5, text: 'Checks in the spreadsheet and calendars who is free on October 19.' },
          { at: 'Mon Oct 12, 09:00', who: 'tal_staffing_mgr', spent: 0.5, text: 'Searches CVs and asks two colleagues about plant experience.' },
          { at: '10:00', who: 'tal_staffing_mgr', spent: 0.25, text: 'Weighs targets and travel. The strongest candidate cannot travel.' },
          { at: 'Tue Oct 13, 16:00', who: 'tal_staffing_mgr', spent: 1, text: 'Proposes names, argues with a second partner and confirms with each person.', doc: 'Staffing proposal' },
          { at: 'Fri Oct 16, 11:00', who: 'tal_staffing_mgr', spent: 0.25, text: 'Books the team and sends Finance the days.', doc: 'Project team booking' }
        ],
        ai: [
          { at: 'Fri Oct 9, 10:00', who: 'ai', text: 'Reads four roles, the dates and the budget from the statement of work.' },
          { at: '10:01', who: 'ai', text: 'Ranks one consultant at 92 and a second at 81, who has never worked in a plant.' },
          { at: '10:02', who: 'ai', text: 'Shows that another request had counted on the second consultant.' },
          { at: '11:00', who: 'tal_staffing_mgr', spent: 0.6, text: 'Skips the first name and talks to the second, who needs plant work for promotion.' },
          { at: 'Mon Oct 12, 09:00', who: 'strat_principal', spent: 0.3, text: 'Takes the clash to the two partners, who settle that this program comes first.', doc: 'Staffing proposal' },
          { at: '10:00', who: 'tal_staffing_mgr', spent: 0.3, text: 'Books the team, adds a freelancer for two weeks and tells Finance.', doc: 'Project team booking' }
        ],
        decision: 'The second consultant goes, with an independent plant specialist beside them for the first ten days at €900 a day, €9,000 in all. The top-ranked consultant stays near home, and the reason stays with the staffing manager. A promise made in confidence outranks a score, and the gap in plant experience can be bought for two weeks.',
        result: [
          ['Team confirmed', 'October 16', 'October 12'],
          ['Clash with the other request', 'found in an argument', 'shown in advance']
        ]
      },
      wrong: [
        { what: 'The same favorites get every good project.', seen: 'In the yearly review, when some consultants have no engagement to show for promotion.', then: 'The staffing manager adds development goals to each proposal and the director reviews who was passed over.' },
        { what: 'The skills data is years out of date.', seen: 'A consultant is proposed for German-language work they last did at university.', then: 'Every consultant updates their profile at roll-off and confirms what it says.' }
      ],
      words: [
        ['Roll-off', 'The day a consultant leaves an engagement and becomes free.'],
        ['Bench', 'Consultants who are employed but not booked on client work.'],
        ['Statement of work', 'The signed description of what the firm will do, with whom, when and for how much.'],
        ['Utilization', 'The share of working hours that is spent on paid client work.']
      ],
      real: [
        {
          who: 'US Army',
          year: '2020',
          went: 'well',
          did: 'The US Army replaced central assignment of officers with a marketplace: officers rank open jobs, units rank officers, and software lines the two up.',
          result: 'In the first cycle, 95% of more than 14,000 officers entered preferences and more than 55% got their first choice. The Army said some matches could still change for its own needs.',
          by: 'Army News Service, January 2020',
          kind: 'press',
          url: 'https://www.army.mil/article/232041'
        }
      ]
    },

    utilization_forecast: {
      about: [
        'Consultants are the stock of a consulting firm, and an unsold week cannot be sold later. Every week the staffing manager puts bookings, time sheets and likely new work together and shows leadership who is free and who is overbooked in the next eight weeks.',
        'From that picture the firm decides to hire, to buy independent consultants or to move people between practices. It is only as true as the dates in it, and many changes are first spoken aloud, in a corridor or on a client call, long before anybody types them.'
      ],
      hand: [
        'Two systems, two logics. Bookings say what was planned, time sheets what happened, and both arrive with names and project codes that do not quite match.',
        'Each gap needs a manager to say which side is right. Those managers are with clients, so answers trickle in until Tuesday.',
        'A proposal with even odds cannot book half a person. Somebody picks a probability and a start date, and both are guesses.',
        'Booked billable days divided by available days, by grade and practice. Leave and training come out of the available days first, or the bench looks bigger than it is.',
        'By Wednesday the list is ready. A person shown at 200% may be two real bookings or one that nobody canceled.'
      ],
      ai: [
        'It runs overnight on whatever the systems hold. A start date that moved yesterday by telephone is still the old one in the morning.',
        'Flags come eight weeks ahead, which leaves time to act. An overbooking flag says two entries collide, not that both are true.',
        'Win this proposal and lose that one: each case shows who is needed. The odds themselves come from the pursuit team.',
        'The staffing manager calls the managers behind each red line and adds verbal promises, leave plans and the person who is close to burning out.',
        'Buying outside help costs money the firm may not earn back, and moving people touches careers. The COO answers for both.'
      ],
      example: {
        title: 'Full time twice from the same Monday',
        start: 'On Monday, October 26, the forecast shows three operations consultants booked at 200% from November 9: an extended cost program and a new pricing project for Fennimark, a retailer. Six others are on the bench. Three independent consultants for 30 days at €950 each would cost €85,500.',
        hand: [
          { at: 'Mon Oct 26, 08:30', who: 'tal_staffing_mgr', spent: 1, text: 'Exports bookings and time sheet hours.' },
          { at: '10:00', who: 'tal_staffing_mgr', spent: 2, text: 'Chases managers about mismatches and enters their answers.', doc: 'Booked versus actual hours' },
          { at: 'Tue Oct 27, 09:00', who: 'tal_staffing_mgr', spent: 1, text: 'Adds likely new work from the pipeline, Fennimark included.' },
          { at: '11:00', who: 'tal_staffing_mgr', spent: 1, text: 'Calculates utilization by grade and practice.' },
          { at: 'Wed Oct 28, 09:00', who: 'tal_staffing_mgr', spent: 1, text: 'Lists three double booked and six free, and asks for quotes on three independents.', doc: 'Utilization forecast' }
        ],
        ai: [
          { at: 'Mon Oct 26, 06:00', who: 'ai', text: 'Combines bookings, hours and pipeline.' },
          { at: '06:01', who: 'ai', text: 'Flags three consultants at 200% from November 9 and six on the bench.' },
          { at: '06:02', who: 'ai', text: 'Shows the cost of covering the second project with three independents.' },
          { at: '09:00', who: 'tal_staffing_mgr', spent: 1, text: 'Calls both managers. Fennimark told a principal on Friday that it starts January 11.' },
          { at: '11:00', who: 'coo', spent: 0.25, text: 'Buys no outside help and moves the booking.' },
          { at: '11:30', who: 'tal_staffing_mgr', spent: 0.25, text: 'Sends two of the six to proposals.', doc: 'Bench list' }
        ],
        decision: 'No independents are hired. The three stay on the cost program until it ends on December 18, and the pricing project is moved to January 11. The overbooking existed only in the system: the client had already moved its start, and the principal had not yet typed it in.',
        result: [
          ['Forecast reaches leadership', 'Wednesday', 'Monday, 11:00'],
          ['Outside consultants', 'quotes requested', 'none, €85,500 not spent']
        ]
      },
      wrong: [
        { what: 'A hoped-for proposal is booked as if it were won.', seen: 'People are held for work that never starts while another team buys outside help.', then: 'Holds get an end date, and without a signature they drop out of the booking.' },
        { what: 'Time sheets and bookings drift apart.', seen: 'A consultant shown as free has been working for a client for two weeks.', then: 'The project accountant sends the differences and the engagement manager corrects the booking.' }
      ],
      words: [
        ['Utilization', 'Billable days as a share of the days a person could have worked.'],
        ['Bench', 'People who are paid but have no client work right now.'],
        ['Booking', 'An entry that holds a person for a project on certain dates.'],
        ['Pipeline', 'The proposals and leads that may turn into work, each with its odds.']
      ],
      real: [
        {
          who: 'FDM Group',
          year: '2024',
          went: 'mixed',
          did: 'This British company trains IT consultants and hires them out to clients. When demand fell, it cut recruitment and the number of people in training to bring supply in line.',
          result: 'In the first half of 2024, utilization was 91.5% after 93.4% a year earlier. Consultants assigned to clients at week 26 numbered 3,469, down from 4,602.',
          by: 'FDM Group, interim report for the first half of 2024',
          kind: 'company',
          url: 'https://fdmgroup.com/wp-content/uploads/2024/07/FDM-Group-Interim-Report-2024.pdf'
        }
      ]
    },

    case_interviews: {
      about: [
        'Twelve positions are open and 900 people apply. A recruiter picks whom to invite, consultants run case interviews in which a candidate solves a business problem aloud, and each interviewer scores what they heard. A hiring committee then decides who gets an offer and at which grade.',
        'For the candidate it is one hour that settles a first job. For the firm every interview hour is taken from client work, so notes are written late and from memory, and a strong person can be lost to a weak record.'
      ],
      hand: [
        'Ten minutes an application, 150 hours for 900. Spread over 120 people interviewed, that is one and a quarter hours each.',
        'Interviewers travel Monday to Thursday, so slots fall on Fridays and move often. Each move means new messages to the candidate.',
        'The interviewer plays the client, reveals facts when asked and writes while listening. Two interviewers per candidate, each with their own habits.',
        'Often days later, from half a page of notes. "Weak on numbers" survives, while the calculation that led there is gone.',
        'The committee sees scores and votes. It rarely sees how a score came about, and a rejection is final for a year.'
      ],
      ai: [
        'Each rank comes with reasons a recruiter can read and overrule. It may sort applications, and it may not reject one.',
        'Candidates move their own slot when a train is late. An interviewer pulled onto client work still needs a person to find a substitute.',
        'With the candidate agreeing, the words are captured and a draft scorecard quotes them. It does not judge how somebody recovered from a mistake.',
        'Consultants run the case and score it. They can see whether an unusual answer is wrong or just different from the guide.',
        'The committee decides and can ask to see the quote behind a score. A candidate is never turned away on a number a model produced.'
      ],
      example: {
        title: 'The candidate was right, the answer sheet was not',
        start: 'Kiran Falkner applies on Monday, October 12, for an analyst post. In the case, 40 bakery shops add a coffee counter. The shops open six days a week. Kiran calculates a yearly gain of about €868,000. The scoring guide says €1,075,200.',
        hand: [
          { at: 'Mon Oct 12, 10:00', who: 'tal_recruiter', spent: 1.25, text: 'Screens 900 applications. Per person interviewed, that comes to this much.', doc: 'Job application' },
          { at: 'Fri Oct 30', who: 'tal_recruiter', spent: 1, text: 'Books two interviewers and rebooks once after a client trip.' },
          { at: 'Tue Nov 10, 09:00', who: 'strat_em', spent: 1.5, text: 'Prepares and runs the case. Marks numbers 2 of 5.', doc: 'Interviewer scoring guide' },
          { at: '11:00', who: 'strat_principal', spent: 1.5, text: 'Runs the second case and the fit interview.' },
          { at: 'Fri Nov 13, 17:00', who: 'strat_em', spent: 1.25, text: 'Writes both cards from notes: structure good, numbers weak.', doc: 'Case interview scorecard' },
          { at: 'Thu Nov 19', who: 'tal_head', spent: 1, text: 'Chairs the meeting. Kiran is rejected on the numbers score.' }
        ],
        ai: [
          { at: 'Mon Oct 12, 10:00', who: 'tal_recruiter', spent: 0.25, text: 'Checks the reasons behind the ranking and invites Kiran.', doc: 'Job application' },
          { at: '10:30', who: 'ai', text: 'Books both interviews around the interviewers, and Kiran confirms.' },
          { at: 'Tue Nov 10, 09:00', who: 'strat_em', spent: 1.5, text: 'Prepares and runs the case.', doc: 'Interviewer scoring guide' },
          { at: '11:00', who: 'strat_principal', spent: 1.5, text: 'Runs the second case and the fit interview.' },
          { at: '12:00', who: 'ai', text: 'Drafts the scorecard and quotes Kiran: "Six days a week, so 312."' },
          { at: '16:00', who: 'strat_em', spent: 0.5, text: 'Rechecks the case sheet: the guide counted 360 days. Scores the numbers 4.', doc: 'Case interview scorecard' },
          { at: 'Wed Nov 11', who: 'tal_recruiter', spent: 0.25, text: 'Gets the guide corrected and lists who else had this case.' },
          { at: 'Thu Nov 19', who: 'tal_head', spent: 1, text: 'Chairs the meeting on the corrected scores.', doc: 'Hiring recommendation' }
        ],
        decision: 'Kiran gets an offer. At 312 opening days the gain is €867,840, so the answer marked as weak was the correct one, and the sheet had used 360. The seven candidates who already had this case are scored again. The interviewer decides this: a transcript shows what was said, not whether the guide deserves to be believed.',
        result: [
          ['Scorecard ready', 'three days later', 'the same afternoon'],
          ['Kiran', 'rejected', 'offered a post']
        ]
      },
      wrong: [
        { what: 'The ranking favors people who resemble earlier hires.', seen: 'A recruiter notices that invitations cluster at a few universities.', then: 'Invitations and rejections are compared by group, and the criteria are changed where the difference has no reason.' },
        { what: 'Scorecards are written days late.', seen: 'Both interviewers remember the same candidate differently in the meeting.', then: 'The meeting waits, or the recruiting manager asks for a further interview, which costs another billable hour.' }
      ],
      words: [
        ['Case interview', 'An interview in which the candidate works through a business problem aloud.'],
        ['Fit interview', 'The part about motivation, teamwork and how somebody behaves.'],
        ['Scorecard', 'The form with an interviewer\'s marks and vote for one candidate.'],
        ['Scoring guide', 'The case with its scale and example answers, so that interviewers mark alike.']
      ],
      real: [
        {
          who: 'Health Education England',
          year: '2021',
          went: 'badly',
          did: 'This public body recruited trainee doctors for anesthesia and merged regional score spreadsheets by hand. For Wales, a column with the rank was copied in as the interview score.',
          result: 'All candidates from Wales looked unappointable. After recalculation, 10 candidates received offers they had not had, and 10 had offers withdrawn. A candidate who questioned their score exposed the error.',
          by: 'Health Education England, its own incident review of December 2021; The Register, October 2023',
          kind: 'company',
          url: ['https://anro.wm.hee.nhs.uk/Portals/3/Anaesthetics%20Recruitment%20-%20Significant%20Incident%20Report%20-%20Dec%2021.pdf', 'https://www.theregister.com/2023/10/20/royal_college_excel_blunder/']
        }
      ]
    },

    time_expenses: {
      about: [
        'On Friday afternoon every consultant says where the week went: hours by engagement code with a line on the work, and receipts for trains, hotels and meals. An engagement manager decides what the client pays. Finance then turns the approved lines into an invoice and pays the consultant back.',
        'The time sheet is the only record of what the firm sells. An hour that is forgotten is never billed. An hour on the wrong code charges one client for work done for somebody else, and the client has no way to see it.'
      ],
      hand: [
        'Calendar, sent mail, a train ticket, memory. Meetings are easy to find. The hour of rework after a call leaves no trace and is often dropped or guessed.',
        'Each day needs a code and a description that a client will read on the invoice. "Analysis" comes back with a question, so people copy last week and change a word.',
        'Every receipt is photographed and typed in. The client\'s travel limit applies, not only the firm\'s: a hotel can be fine for Brightwater and too dear to pass on.',
        'The manager sees hours and a few words, not the work behind them. What is plausible gets approved. Deciding that an hour is not billable means an awkward talk, so it is rare.',
        'Reminders go out on Monday to whoever has not submitted. One missing sheet can hold the invoice for a whole engagement.'
      ],
      ai: [
        'It sees which file was open and which meeting ran, and matches names to engagement codes. It cannot know why a file was open.',
        'Descriptions come from document titles and meeting subjects. Gaps stay marked as gaps instead of being filled to reach 40 hours.',
        'Card payment and receipt are paired, and what breaks a limit is flagged with the rule. A cash taxi has no card line and still has to be added by hand.',
        'The consultant moves, splits or deletes entries. Whoever submits signs for them, however they were drafted.',
        'The manager sees each entry with what it was built from. What the client should not pay for is moved out here, whatever the capture suggested.'
      ],
      example: {
        title: 'Four hours in an old client file',
        start: 'On Friday, October 23, a strategy consultant owes the week: client work for Ostrevane Dairies at €200 an hour, one hotel night at €189, and Monday evening, when the consultant drafted a proposal for another food company with an old Ostrevane route model open as a pattern.',
        hand: [
          { at: 'Fri Oct 23, 17:00', who: 'strat_consultant', spent: 20, text: 'Rebuilds the week: 31 hours for Ostrevane, Monday evening on business development. A 60 minute call on Thursday is forgotten.' },
          { at: '17:20', who: 'strat_consultant', spent: 15, text: 'Types in five days of hours and descriptions.', doc: 'Time sheet' },
          { at: '17:35', who: 'strat_consultant', spent: 12, text: 'Photographs the hotel bill and two train tickets and keys in the amounts.' },
          { at: 'Mon Oct 26, 09:10', who: 'strat_em', spent: 7, text: 'Approves the 31 hours line by line.', doc: 'Approved time and expenses' },
          { at: '11:00', who: 'fin_te', spent: 6, text: 'Finds the hotel €29 over the Ostrevane limit of €160 and moves the difference to firm cost.' }
        ],
        ai: [
          { at: 'Fri Oct 23, 16:00', who: 'ai', text: 'Drafts 36 hours for Ostrevane, including the Thursday call and four hours on Monday evening, taken from the open route model.' },
          { at: '16:01', who: 'ai', text: 'Matches card and receipts and flags the hotel: €189 against a client limit of €160.' },
          { at: '17:10', who: 'strat_consultant', spent: 9, text: 'Moves Monday evening to business development: the file was open, the work was not for Ostrevane. Submits 32 hours.', doc: 'Time sheet' },
          { at: 'Mon Oct 26, 09:10', who: 'strat_em', spent: 6, text: 'Sees what the four hours were built from, approves 32 and asks why a client model fed a proposal.' },
          { at: '11:00', who: 'fin_te', spent: 3, text: 'Accepts the split of the hotel: €160 billed, €29 paid by the firm.' }
        ],
        decision: 'Ostrevane is billed 32 hours, or €6,400, not 36. The four hours go to business development, and the engagement manager has the proposal rebuilt on a blank model, because a client file may not be a pattern for anyone else. The capture got the code wrong, and it was also what showed the file.',
        result: [
          ['Billed to Ostrevane for the week', '€6,200', '€6,400'],
          ['Client model behind the proposal', 'nobody sees it', 'seen on Monday']
        ]
      },
      wrong: [
        { what: 'Hours land on the engagement that still has budget.', seen: 'A client asks what a named person did on a day when they were elsewhere.', then: 'The entries are reversed, the invoice is credited, and the partner looks at the manager\'s other engagements too.' },
        { what: 'A drafted week is submitted without being read.', seen: 'Lunch and a private appointment appear as client work.', then: 'The capture rules are narrowed, and drafts that were never opened are blocked from submission.' }
      ],
      words: [
        ['Engagement code', 'The number under which every hour and cost of one client project is collected.'],
        ['Billable', 'Time or cost that the contract lets the firm charge to the client.'],
        ['Business development', 'Unpaid work to win the next engagement, such as writing proposals.'],
        ['Time capture', 'Software that notes which meetings and files filled the day and suggests entries.']
      ],
      real: [
        {
          who: 'Booz Allen Hamilton',
          year: '2023',
          went: 'badly',
          did: 'This American consulting firm was accused of charging costs that belonged to its commercial and international work to its contracts with the United States government. The case began with a former employee, and the firm said it had acted lawfully.',
          result: 'It agreed to pay $377,453,150 to settle the allegations.',
          by: 'US Defense Department Inspector General, July 2023. The firm\'s answer: The Washington Post',
          kind: 'audit',
          url: ['https://www.dodig.mil/Criminal-Investigations/Article/3472790/booz-allen-agrees-to-pay-37745-million-to-settle-false-claims-act-allegations', 'https://www.adn.com/nation-world/2023/07/22/booz-allen-hamilton-to-pay-377-million-for-false-charges-to-us-government/']
        }
      ]
    },

    milestone_invoice: {
      about: [
        'Consulting is billed in slices: so much when a deliverable is accepted, or the approved days at the end of a month. A billing analyst turns the statement of work, the approved time and expenses and the state of the milestones into one invoice. The partner decides what, if anything, is written off.',
        'Every client has its own purchase order, portal and backup rules, and accounts payable sends back an invoice with one wrong line. Meanwhile salaries are paid every month. Work that is done but not billed is money the firm has lent to the client.'
      ],
      hand: [
        'The payment schedule says what can be billed. When it can be billed may stand elsewhere, in the general terms or the master agreement, which are not always opened.',
        'The question is how much of the agreed fee is still open. Days worked beyond it on a fixed fee cannot be billed, however real they were.',
        'The manager is asked by message. "They liked it" and "they signed it" sound alike in a corridor, and only one of them may open the milestone.',
        'The purchase order number goes on the face of the invoice. If the order is used up or expired, the portal refuses the upload and somebody at the client has to raise a new one.',
        'A write-off is the partner\'s money, so it waits until the partner has a quiet half hour. The portal then wants its own fields typed again.',
        'Reminders start when the due date has passed. The first answer is often that the invoice was never received, or that a box was left empty.'
      ],
      ai: [
        'It reads the schedule and the general terms together, including what counts as acceptance. A scanned side letter that nobody filed is beyond its reach.',
        'Fees come from milestone status, expenses from approved claims. A status set to "complete" in the project system is the team\'s opinion, and the draft says so.',
        'It lists days over the cap and unbilled items older than 30 days. Writing them off or asking the client for more is not for it to choose.',
        'The manager checks what no system holds: a doubt raised on a call, a sponsor who was away, a version the client has not seen.',
        'The partner weighs what the contract allows against what the relationship can carry. The analyst files the invoice in the portal and answers disputes.'
      ],
      example: {
        title: 'No signature, and ten days of silence',
        start: 'Gorsemoor Logistics owes €40,000 for the second of three milestones, a new operating model, plus €2,140 of travel. The team sent it on Monday, October 12. On Thursday, October 29, the sponsor, Ottoline Garwick, has still signed nothing.',
        hand: [
          { at: 'Thu Oct 29, 09:00', who: 'fin_billing', spent: 20, text: 'Reads the statement of work: €40,000 is due "on acceptance". The general terms stay closed.' },
          { at: '09:20', who: 'fin_billing', spent: 15, text: 'Pulls approved time and the €2,140 of travel and checks them against the fee cap.' },
          { at: '09:35', who: 'ops_em', spent: 5, text: 'Answers that nothing is signed. The invoice is held for next month.' },
          { at: 'Fri Nov 27, 10:00', who: 'fin_billing', spent: 20, text: 'With the signature in at last, builds the invoice with the purchase order number.' },
          { at: '14:00', who: 'ops_head', spent: 10, text: 'Approves €42,140 with no write-off, and it goes into the client portal.', doc: 'Draft invoice' },
          { at: 'Mon Dec 28, 09:00', who: 'fin_billing', spent: 5, text: 'Sees it unpaid past 30 days and sends a reminder.' }
        ],
        ai: [
          { at: 'Thu Oct 29, 09:00', who: 'ai', text: 'Drafts €42,140 and points to clause 7.3: a deliverable counts as accepted after ten working days without written objection. The tenth was Monday.' },
          { at: '11:00', who: 'ops_em', spent: 10, text: 'Finds no objection in writing, but knows that Ottoline Garwick was on leave for six of those days.' },
          { at: '14:00', who: 'ops_head', spent: 8, text: 'Holds the upload for a day and writes to the sponsor: the invoice goes tomorrow under clause 7.3 unless something is wrong.' },
          { at: 'Fri Oct 30, 10:00', who: 'sh_sponsor', text: 'Signs, and asks for one correction on page 12.', doc: 'Deliverable acceptance' },
          { at: '11:00', who: 'fin_billing', spent: 7, text: 'Attaches the signature and uploads the invoice to the portal.', doc: 'Client invoice' }
        ],
        decision: 'The firm had the right to bill on Thursday without asking anybody. The partner waits one day all the same: a sponsor who was on leave and finds a €40,000 invoice may dispute it and remember it at the third milestone. The note costs a day and keeps the clause as the fallback.',
        result: [
          ['Invoice for €42,140 sent', 'Fri Nov 27', 'Fri Oct 30'],
          ['Due date, at 30 days', 'Sun Dec 27', 'Sun Nov 29']
        ]
      },
      wrong: [
        { what: 'The work goes on after the purchase order is used up.', seen: 'The portal rejects the invoice, sometimes weeks after the days were worked.', then: 'The engagement manager asks the sponsor for a new order, and billing watches the remaining value from then on.' },
        { what: 'A milestone is billed that the client does not consider met.', seen: 'A dispute email, and the other open invoices stop being paid too.', then: 'The invoice is credited, the partner calls the sponsor, and what is still missing is agreed in writing.' }
      ],
      words: [
        ['Milestone', 'An agreed point in the project at which part of the fee becomes due.'],
        ['Deemed acceptance', 'A clause under which silence for a set time counts as a yes.'],
        ['Purchase order', 'The client\'s own numbered authorization to spend, up to a stated amount.'],
        ['Cap on fees', 'The most the client will pay, however many days the work takes.'],
        ['Write-off', 'Time or cost that the firm decides never to bill.']
      ],
      real: [
        {
          who: 'Triple Point Technology',
          year: '2014 to 2021',
          went: 'badly',
          did: 'This American software company was to be paid 6.92 million US dollars in nine milestones by PTT, a Thai company. The work fell behind, a dispute arose over payments, it stopped work and went to court over unpaid invoices.',
          result: 'Only the first two milestones had been achieved when PTT ended the contract. The first court dismissed the claim and awarded PTT damages, and the appeals that followed were about those damages.',
          by: 'Supreme Court of the United Kingdom, case summary and press summary of July 2021',
          kind: 'court',
          url: ['https://supremecourt.uk/cases/uksc-2019-0074.html', 'https://supremecourt.uk/uploads/uksc_2019_0074_press_summary_f760c304b7.pdf']
        }
      ]
    },

    contract_review: {
      about: [
        'A new client sends its own master services agreement, often thirty pages written for suppliers of goods as much as of advice, and wants it signed within days. The contracts manager compares it with what the firm normally accepts, marks changes and negotiates. Anything unusual goes up to a partner and the CFO.',
        'These terms outlive the project. An unlimited liability can cost more than the engagement earns, and a promise not to serve competitors can lock the firm out of an industry it lives from. Until signature, the team that was promised for Monday waits.'
      ],
      hand: [
        'Clause by clause against the list of standard positions. The difficulty is in the definitions at the front, which quietly change what a later sentence means.',
        'Liability, ownership of the work, data and payment days get the red ink. A client template often claims all methods used, including those the firm brought along.',
        'These clauses hide under other headings, such as confidentiality or staff. Searching for "exclusivity" finds nothing when the word is never used.',
        'The partner wants to start and asks what can go wrong. Fallbacks are agreed aloud: what to ask first, what to settle for, when to walk away.',
        'Versions cross by email. The client\'s lawyer changes something without marking it, so each round starts with a comparison of the two files.'
      ],
      ai: [
        'Deviations are listed by risk, each with the clause and the standard position beside it. It reads what is on the page, not what the client intends.',
        'Redlines appear in the client\'s own file, with a second choice where the firm has one. Sending them is not left to it.',
        'It compares the new promises with signed agreements and running work. Which companies the client really fears is not written anywhere it can read.',
        'The manager drops redlines that would cost goodwill for little protection, and picks up the phone where a clause needs a reason rather than a markup.',
        'Above the usual limits, two signatures are needed. The partner answers for the client, the CFO for the money at risk.'
      ],
      example: {
        title: 'Clause 9.4, filed under confidentiality',
        start: 'On Monday, November 2, Orrin Creameries, a new client, sends its agreement for a €180,000 engagement, to be signed by Friday. Clause 9.4 bars the firm from serving any dairy business for 24 months. Brightwater is working for Ostrevane Dairies now.',
        hand: [
          { at: 'Mon Nov 2, 10:00', who: 'sh_procurement', text: 'Sends the agreement and asks for signature by Friday.', doc: 'Client master services agreement' },
          { at: '14:00', who: 'fin_contracts_mgr', spent: 1.5, text: 'Reads all of it against the standard positions.' },
          { at: 'Tue Nov 3, 09:00', who: 'fin_contracts_mgr', spent: 1.5, text: 'Marks up unlimited data liability, ownership of methods and 90 day payment.' },
          { at: 'Wed Nov 4, 11:00', who: 'fin_contracts_mgr', spent: 0.5, text: 'Finds clause 9.4 under confidentiality and sees that Ostrevane falls under it.' },
          { at: '16:00', who: 'fin_contracts_mgr', spent: 0.5, text: 'Explains to the partner why Friday will not hold and agrees fallbacks.', doc: 'Contract risk summary' },
          { at: 'Tue Nov 10, 15:00', who: 'fin_contracts_mgr', spent: 1, text: 'After two rounds of versions, settles the wording on a call. Signature follows on Thursday, November 12.', doc: 'Redlined agreement' }
        ],
        ai: [
          { at: 'Mon Nov 2, 10:00', who: 'sh_procurement', text: 'Sends the agreement and asks for signature by Friday.', doc: 'Client master services agreement' },
          { at: '10:20', who: 'ai', text: 'Lists 14 deviations. First: clause 9.4 would be broken on the day of signature by the running Ostrevane work.' },
          { at: '14:00', who: 'fin_contracts_mgr', spent: 0.5, text: 'Keeps nine redlines, drops five and sends the partner the risk summary.', doc: 'Contract risk summary' },
          { at: 'Tue Nov 3, 11:00', who: 'cfo', spent: 0.25, text: 'With the partner, approves two fallbacks: data liability up to €500,000 for "unlimited", and payment in 60 days instead of 90.', doc: 'Liability exception request' },
          { at: 'Wed Nov 4, 15:00', who: 'fin_contracts_mgr', spent: 1, text: 'Asks Orrin which companies it means. It names four. Ostrevane is not one of them.', doc: 'Redlined agreement' },
          { at: 'Fri Nov 6, 10:00', who: 'fin_contracts_mgr', spent: 0.25, text: 'Passes the signed terms to billing: payment in 60 days.', doc: 'Contract summary sheet' }
        ],
        decision: 'The ban stays, but narrowed: four named companies, 12 months, and only for people who worked for Orrin. The client wanted its plans kept from four rivals, not from a whole industry. Liability for data is capped at €500,000, above the fee and therefore signed by the CFO and the partner.',
        result: [
          ['Agreement signed', 'Thu Nov 12', 'Fri Nov 6'],
          ['Ostrevane clash found', 'Wednesday', 'Monday']
        ]
      },
      wrong: [
        { what: 'Work starts on an email promise while the terms are still open.', seen: 'A dispute arises and the two sides hold different drafts.', then: 'The partner stops further work or signs a short interim letter that at least sets liability and payment.' },
        { what: 'A signed restriction never reaches the people who sell.', seen: 'Months later a proposal goes to a company on the banned list.', then: 'The proposal is withdrawn, the client is told, and the restriction is entered in the CRM with its end date.' }
      ],
      words: [
        ['Master services agreement', 'The general terms under which all later engagements with one client run.'],
        ['Liability cap', 'The ceiling on what one side owes in damages if something goes wrong.'],
        ['Redline', 'A proposed change shown inside the other side\'s document.'],
        ['Playbook', 'The firm\'s written positions on each clause, with acceptable second choices.']
      ],
      real: [
        {
          who: 'Turner & Townsend',
          year: '2012',
          went: 'badly',
          did: 'The terms of this British project management consultancy limited its liability to the fee for the job, £111,321. A separate clause in the same terms promised £10 million of professional indemnity insurance. The client, a charitable trust running a school, sued over the management of a building project.',
          result: 'The court held the limit unreasonable and unenforceable, and the trust was awarded £220,000.',
          by: 'High Court of England and Wales, 2012, as summarized by the law firm Mills & Reeve',
          kind: 'court',
          url: ['https://www.mills-reeve.com/publications/cap-attack/', 'https://www.designingbuildings.co.uk/wiki/Professional_indemnity_insurance_clause_in_conditions_of_engagement']
        }
      ]
    },

    security_questionnaire: {
      about: [
        'Before a bank or an insurer hands over data, its buyers send a few hundred questions: where files are stored, who can open them, how a lost laptop is handled, which AI tools see anything. One security analyst collects the answers and the proof, and the COO signs that they are true.',
        'The team cannot start until the client is satisfied, so there is pressure to tick "yes". But the answers usually become part of the contract. A control that was claimed and does not exist turns a later incident into a breach of promise.'
      ],
      hand: [
        'Questions come in the client\'s spreadsheet, in its order and words. Sorting them by owner takes a while, because one row often asks three things.',
        'Last year\'s files hold most answers, in slightly different wording. The analyst has to know which were approved and which were a hurried draft.',
        'Certificates, the penetration test summary and device reports come from different people. A report older than the client allows has to be run again.',
        'New questions go to whoever knows the system, and that person is busy. Where the honest answer is no, it takes a decision, not a sentence.',
        'The client portal accepts one answer at a time and times out. The COO signs a statement about hundreds of lines and reads mainly the exceptions.'
      ],
      ai: [
        'It takes only approved answers and current policies as material. A policy says what should happen, and the draft cannot tell whether it did.',
        'Every answer links to its source and date. Two past answers that disagree are shown side by side instead of one being picked.',
        'Reports are attached from the systems that produce them, with their run date. A missing report is listed as missing, not replaced by an older one.',
        'The analyst opens the evidence behind each yes that matters. A missing control is written as missing, with the plan, owner and date if one has been decided.',
        'The COO reads the gaps and signs or sends it back. Nothing is submitted in the firm\'s name before that.'
      ],
      example: {
        title: 'Row 141: reviewed every quarter?',
        start: 'On Monday, October 5, Yellandry Bank sends 250 questions, due Friday, October 16, before a €260,000 engagement may receive data. Row 141 asks whether access to client files is reviewed every quarter. The firm\'s policy says yes.',
        hand: [
          { at: 'Mon Oct 5, 11:00', who: 'sh_procurement', text: 'Sends the spreadsheet with 250 questions.', doc: 'Client security questionnaire' },
          { at: '14:00', who: 'it_sec', spent: 2, text: 'Splits the rows by topic owner.' },
          { at: 'Tue Oct 6, 09:00', who: 'it_sec', spent: 5, text: 'Copies answers from earlier questionnaires, including last year\'s "yes" on row 141.' },
          { at: 'Wed Oct 7, 10:00', who: 'it_sysadmin', spent: 2, text: 'Pulls the reports. The newest access review is dated March.', doc: 'Evidence request' },
          { at: 'Fri Oct 9, 09:00', who: 'it_sec', spent: 4, text: 'Writes 45 new answers and, seeing the March date, changes row 141.' },
          { at: 'Tue Oct 13, 16:00', who: 'it_head', spent: 0.5, text: 'Orders a review by November 20 and each quarter after.', doc: 'Control gap escalation' },
          { at: 'Thu Oct 15, 10:00', who: 'it_sec', spent: 2, text: 'Fills the portal and sends the COO the statement.', doc: 'Security attestation' },
          { at: 'Fri Oct 16, 15:00', who: 'coo', spent: 0.5, text: 'Signs, and the answers go to the bank.' }
        ],
        ai: [
          { at: 'Mon Oct 5, 11:00', who: 'sh_procurement', text: 'Sends the spreadsheet with 250 questions.', doc: 'Client security questionnaire' },
          { at: '11:20', who: 'ai', text: 'Answers 205 with sources and attaches reports. Row 141 reads "yes", citing the policy. The attached review report is from March.' },
          { at: '14:00', who: 'it_sec', spent: 2.75, text: 'Writes the 45 open rows, opens the evidence and rewrites row 141 as "no, not since March".' },
          { at: 'Tue Oct 6, 10:00', who: 'it_head', spent: 0.5, text: 'Decides: a full review by November 20, then every quarter, owned by the systems administrator.', doc: 'Control gap escalation' },
          { at: 'Wed Oct 7, 09:00', who: 'coo', spent: 0.75, text: 'Reads the exceptions and signs.', doc: 'Security attestation' },
          { at: '10:00', who: 'it_sec', text: 'The portal sends the signed set to the bank.', doc: 'Completed security questionnaire' }
        ],
        decision: 'Row 141 goes out as "no": the policy requires a review every quarter, the last one was in March, the next is due by November 20 with a named owner. A yes would have been signed by the COO and disproved by the first audit. The bank accepts, on condition that it receives the review report.',
        result: [
          ['Questionnaire returned', 'Fri Oct 16', 'Wed Oct 7'],
          ['Row 141 corrected', 'Friday, October 9', 'Monday, October 5']
        ]
      },
      wrong: [
        { what: 'An old answer is copied after the system behind it changed.', seen: 'At a client audit, or after an incident, when someone asks for proof.', then: 'The client is told in writing, the library entry is withdrawn and other questionnaires that used it are searched.' },
        { what: 'The questionnaire sits because nobody owns the odd questions.', seen: 'The team is staffed and the client still will not send a file.', then: 'Staffing moves the start, or the partner asks the client which open rows it can accept later.' }
      ],
      words: [
        ['Attestation', 'A signed statement that the answers given are true.'],
        ['Access review', 'A check of who can open what, and whether each person still should.'],
        ['Control', 'A safeguard that is really in place, such as a lock, a rule or a check.'],
        ['Penetration test', 'A hired attempt to break into systems, to find weak points first.']
      ],
      real: [
        {
          who: 'Guidehouse and Nan McKay',
          year: '2024',
          went: 'badly',
          did: 'These two American consulting firms broke no questionnaire promise, but were accused over a security duty in a contract. They ran New York\'s online applications for pandemic rent aid. According to the US Justice Department, required security testing was not completed, and applicants\' data turned up in search engines shortly after launch.',
          result: 'They agreed to pay a total of 11.3 million dollars to resolve the allegations, Guidehouse 7.6 million of it.',
          by: 'US Justice Department settlements, reported by The Register in June 2024',
          kind: 'press',
          url: 'https://www.theregister.com/2024/06/17/guidehouse_nma_fined/'
        }
      ]
    },

    workspace_setup: {
      about: [
        'When a statement of work is signed, the team needs one place for client files before the first one arrives: a site, channels and folders, the right people inside and everybody else outside. The systems administrator builds it, keeps access current while the team changes, and clears it out at the end.',
        'Client files are the most dangerous thing a consulting firm holds: salaries, prices, plans to close a site. Access is easy to give and nobody misses the moment to take it away. One open folder can end a client relationship.'
      ],
      hand: [
        'A checklist, clicked through by hand. The template\'s default for who may look around is one setting among thirty, and nothing complains when it stays as it was.',
        'Each person and client guest is added one by one, from an email that was right last week. Late joiners ask a colleague to forward files meanwhile.',
        'Storage region, retention and allowed AI tools stand in the contract. Somebody has to read it, and often the team\'s memory of the last client is used instead.',
        'The client\'s IT desk wants a form per person and takes days. Who got which account is noted in a spreadsheet, if at all.',
        'The project ends, the team scatters to the next one, and close-out has no deadline that anybody feels. Old guests and files stay.'
      ],
      ai: [
        'The template, labels and retention date come from the signed statement of work. It knows what the contract says, not what the client is about to upload.',
        'Whoever is staffed gets in, whoever rolls off loses access that day. Somebody who helps informally and is not in the staffing system stays out.',
        'Removal, archive and deletion date run without reminders. A copy saved to a personal drive or sent by email is outside its view.',
        'Guests and exceptions wait for the administrator, who sees who is asking and from which department, and may ask why before letting anyone in.',
        'The contract may demand return, destruction or both, with exceptions for the firm\'s own working papers. The manager decides which file is which.'
      ],
      example: {
        title: 'A guest from HR, before any file',
        start: 'Brightwater starts a cost program at Gillstead Water on Monday, September 7. The team request lists nine consultants and two client guests. One guest is the director of human resources. The standard project space lets all 412 people at Brightwater read it.',
        hand: [
          { at: 'Mon Sep 7, 09:00', who: 'strat_em', spent: 0.25, text: 'Sends the engagement code, the names and the data rules.', doc: 'Workspace request' },
          { at: '10:00', who: 'it_sysadmin', spent: 1, text: 'Builds the site from the checklist. Reading stays open to all staff.' },
          { at: '11:00', who: 'it_sysadmin', spent: 1, text: 'Adds nine consultants and two guests by hand.', doc: 'Access confirmation' },
          { at: '14:00', who: 'it_sysadmin', spent: 0.75, text: 'Sets retention and asks the client for system accounts.', doc: 'Client system access request' },
          { at: 'Tue Sep 8', who: 'sh_client_team', text: 'Uploads the salaries of all 640 employees, with names.' },
          { at: 'Fri Sep 18, 11:00', who: 'it_sysadmin', spent: 0.5, text: 'A consultant from another team reports finding the list in search. Closes the site.' },
          { at: 'Fri Nov 20, 14:00', who: 'it_sysadmin', spent: 1, text: 'Removes access, archives the deliverables and deletes client data.' },
          { at: '16:00', who: 'strat_em', spent: 0.5, text: 'Confirms what the contract says must be destroyed.' }
        ],
        ai: [
          { at: 'Mon Sep 7, 09:00', who: 'ai', text: 'Creates the workspace from the statement of work, standard template, and holds the two guest requests.' },
          { at: '09:20', who: 'it_sysadmin', spent: 0.25, text: 'Sees a guest from HR and asks the engagement manager what that guest will send.' },
          { at: '09:40', who: 'strat_em', spent: 0.25, text: 'Answers: tomorrow the salary list, 640 names.' },
          { at: '10:00', who: 'it_sysadmin', spent: 0.25, text: 'Closes the space to other staff and adds a folder that only three people can open.', doc: 'Access confirmation' },
          { at: 'Tue Sep 8', who: 'sh_client_team', text: 'Uploads the salary list into the restricted folder.' },
          { at: 'Fri Nov 20, 14:00', who: 'ai', text: 'Removes access, archives the deliverables and lists the client files for deletion.' },
          { at: '16:00', who: 'strat_em', spent: 0.5, text: 'Marks what must be destroyed and what the firm may keep.' },
          { at: '16:30', who: 'it_sysadmin', spent: 0.25, text: 'Runs the deletion and checks the guest list is empty.' }
        ],
        decision: 'Only the engagement manager and two analysts see names. The other seven consultants work from a copy with names and dates of birth removed. The statement of work said "staff data" and no more. What tipped it was the job title of one guest, seen before anything was uploaded.',
        result: [
          ['Who could open the salary list', 'all 412 staff, 10 days', 'three people'],
          ['Problem noticed', 'Sep 18, by chance', 'Sep 7, before upload']
        ]
      },
      wrong: [
        { what: 'A consultant who left the engagement still has access.', seen: 'At the access review, or when a file is opened by someone now working for another client.', then: 'Access is removed, the download log is read, and the partner decides whether the client must be told.' },
        { what: 'Deletion removes files the firm was required to keep.', seen: 'A question a year later that nobody can answer from what is left.', then: 'IT restores from backup if the retention period allows, and the retention labels are corrected.' }
      ],
      words: [
        ['Workspace', 'The shared site, channels and folders of one engagement.'],
        ['Guest', 'A person outside the firm who is let into one of its sites.'],
        ['Roll-off', 'The day a consultant leaves an engagement for the next one.'],
        ['Retention label', 'A tag on a file that says how long it is kept and then what happens.']
      ],
      real: [
        {
          who: 'Accenture',
          year: '2017',
          went: 'badly',
          did: 'This global consulting firm had four cloud storage folders, serving one of its platforms rather than a client project, set so that anyone who found the address could read them. They held access keys, emails and passwords. A security company found them in September and reported them.',
          result: 'One of them alone held 137GB, including nearly 40,000 passwords in plain text. Accenture said that no client was put at risk.',
          by: 'UpGuard\'s findings and Accenture\'s answer, reported by The Register in October 2017',
          kind: 'press',
          url: 'https://www.theregister.com/2017/10/10/accenture_amazon_aws_s3/'
        }
      ]
    },

    partner_pack: {
      about: [
        'On the second Tuesday the partners look at last month: fees, margin, how much of the consultants\' time was billable, what is unbilled or unpaid, and what is likely to be sold next. The numbers come from Finance, Staffing and Business Development, each counting in its own way. A performance analyst makes one account of them.',
        'These pages decide hiring, pay and which engagements get a hard question. If two figures disagree in the room, the hour goes to arguing about them. If they agree and are wrong, the partners act on it with confidence.'
      ],
      hand: [
        'Three emails, three files, each cut at a different date. Staffing counts weeks, Finance counts the calendar month, and the pipeline changes while it is being exported.',
        'Totals that differ are traced line by line. A difference of one percent is often hours booked after the close. It is the slowest part and the one nobody sees.',
        'The same six pages every month, pasted from spreadsheets. A change in how a figure is calculated travels along unnoticed, because the chart looks as it always did.',
        'Each engagement over budget gets a sentence, written from what its manager had time to say. "Timing" covers a great deal.',
        'The COO and CFO send changes in two copies. Whoever merges them finds out late that they corrected the same page differently.'
      ],
      ai: [
        'Each figure carries its system and the time it was pulled. It takes the systems as they are, including a wrong entry in them.',
        'The draft compares with last month and budget and names the engagements behind a gap. Its "because" is a guess from the data.',
        'It puts figures side by side and flags those that cannot both be true. Which definition is right is a choice the firm has to make.',
        'The analyst asks the manager what really happened, and whether a number moved because the work did or because the counting did.',
        'Hiring, staffing and pressing a client to pay are decided in the room. The pack can show a gap; it has no say in closing it.'
      ],
      example: {
        title: 'The month utilization jumped to 72 percent',
        start: 'The October pack is due for Tuesday, November 10. Staffing reports utilization of 72% in Operations, exactly on target, after 68.5% in September. On the strength of it, the practice wants to hire four consultants.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'exec_perf', spent: 1, text: 'Emails Finance, Staffing and Business Development for October.' },
          { at: 'Wed Nov 4, 09:00', who: 'exec_perf', spent: 8, text: 'Reconciles revenue and pipeline. Utilization arrives as one finished figure and is taken as it is.', doc: 'Utilization report' },
          { at: 'Thu Nov 5, 09:00', who: 'exec_perf', spent: 7, text: 'Builds the pages. The chart shows 68.5 rising to 72.' },
          { at: 'Fri Nov 6, 09:00', who: 'exec_perf', spent: 5, text: 'Writes commentary: demand has recovered.' },
          { at: 'Mon Nov 9, 10:00', who: 'exec_perf', spent: 3, text: 'Merges the COO\'s and CFO\'s changes and sends the pack.', doc: 'Partner meeting pack' },
          { at: 'Tue Nov 10, 16:00', who: 'mp', text: 'With the partners, approves four hires for Operations.' }
        ],
        ai: [
          { at: 'Mon Nov 2, 09:00', who: 'ai', text: 'Pulls all figures and flags one pair: Finance pays 40 Operations consultants, Staffing divides by the hours of 38.' },
          { at: 'Tue Nov 3, 10:00', who: 'exec_perf', spent: 1.5, text: 'Calls the staffing manager: two people on long leave came out of the base in October.', doc: 'Utilization report' },
          { at: 'Wed Nov 4, 09:00', who: 'exec_perf', spent: 5, text: 'Restates October like September, with both in the base: 68.4 after 68.5. Only without them is it 72. Checks the other variances.' },
          { at: 'Fri Nov 6, 14:00', who: 'coo', spent: 1.5, text: 'With the CFO, keeps the new definition and asks for both figures on page one.', doc: 'Draft partner pack' },
          { at: 'Tue Nov 10, 16:00', who: 'mp', spent: 1, text: 'Holds the four hires until the January figures.', doc: 'Partner meeting pack' }
        ],
        decision: 'No hires yet. Leaving people on long leave out of the base is defensible, and the firm keeps it from now on. But like for like, October was 68.4% against 68.5%: nothing had moved. The whole rise sat in the way of counting, and nobody is hired against that.',
        result: [
          ['Change of definition seen', 'not before the meeting', 'Nov 3'],
          ['Hires approved on Nov 10', 'four', 'none until January']
        ]
      },
      wrong: [
        { what: 'Unbilled work ages quietly while revenue looks healthy.', seen: 'At year end, when a partner writes off months of days at once.', then: 'Unbilled amounts by age get their own page, and the partner names a date for each invoice.' },
        { what: 'The AI commentary gives a confident reason for a gap that is wrong.', seen: 'An engagement manager in the meeting says it was something else.', then: 'Commentary goes in only after the manager has confirmed it, with their name beside it.' }
      ],
      words: [
        ['Utilization', 'Billable hours as a share of the hours people had available.'],
        ['Unbilled work', 'Days already worked that have not yet gone onto any invoice.'],
        ['Variance', 'The difference between a figure and what was planned or last reported.'],
        ['Pipeline', 'Work proposed or discussed but not yet won.']
      ],
      real: [
        {
          who: 'Huron Consulting Group',
          year: '2012',
          went: 'badly',
          did: 'This Chicago consulting firm published wrong accounts, a bigger matter than a wrong internal pack. It had not booked as pay certain money that sellers of firms it had bought passed on to staff who stayed, so profit looked higher than it was.',
          result: 'Pre-tax income for 2008 was overstated by 68.59 percent. The firm restated its accounts in 2009, and in 2012 paid a penalty of $1 million to settle the charges.',
          by: 'US Securities and Exchange Commission, July 2012',
          kind: 'regulator',
          url: 'https://www.sec.gov/news/press/2012/2012-142.htm'
        }
      ]
    },

    engagement_acceptance: {
      about: [
        'Before a partner bids for a new client, somebody has to ask whether the firm may and should take the work: does it clash with a client it already serves, has it promised anybody not to, and who owns the company that is asking? A risk manager writes it up; the COO or the managing partner decides.',
        'A consulting firm learns a client\'s costs, prices and plans, and many of its clients compete with each other. One engagement taken carelessly can break a signed promise, put a rival\'s knowledge into the wrong team and lose the older client.'
      ],
      hand: [
        'Client, scope, fee and team on one form. The principal writes down the relationships they know, which are mostly their own.',
        'The CRM finds names, not families. A restriction agreed for one client sits in that contract, under that client, where nobody looking for the new name will look.',
        'Search results, a sanctions list, the company register. A purchase announced last month may not be in any database yet, and owners sit several layers up.',
        'The memo weighs what was found. With little time and nothing alarming, "no conflicts identified" is the sentence that gets written.',
        'The approver reads a page and a half and trusts the searches behind it. High-risk work goes one level higher.'
      ],
      ai: [
        'It searches work, contracts and proposals by meaning as well as by name. What was agreed over dinner and never written down is not there.',
        'Ownership is followed up the chain and the sources are dated. A rumored purchase and a completed one can look alike in the news.',
        'Each finding has its source and a suggested rating. The rating counts matches; it does not know how much one client would mind.',
        'The risk manager asks which people are affected, not only which companies, and whether a separate team would honestly be separate.',
        'Accepting, setting conditions or declining is a judgment about whom the firm wants to disappoint. It carries a name.'
      ],
      example: {
        title: 'The new owner on page two',
        start: 'On Monday, December 7, a principal wants to bid €210,000 of work for Gellingmere Dairy. In October it was bought by Ysmere Group, one of the four rivals Orrin Creameries named: for 12 months, nobody who works for Orrin may serve them.',
        hand: [
          { at: 'Mon Dec 7, 09:00', who: 'strat_principal', spent: 0.5, text: 'Fills in the form for Gellingmere, with two consultants who are on Orrin now.', doc: 'New engagement form' },
          { at: '11:00', who: 'exec_risk', spent: 0.75, text: 'Searches the CRM and old contracts for "Gellingmere". Nothing.', doc: 'Exclusivity check' },
          { at: '15:00', who: 'fin_contracts_mgr', spent: 0.25, text: 'Confirms that no contract mentions the company.' },
          { at: 'Tue Dec 8, 10:00', who: 'exec_risk', spent: 0.5, text: 'Screens news and sanctions lists for the company and its two directors.' },
          { at: '14:00', who: 'exec_risk', spent: 0.75, text: 'Writes the memo: low risk, competes with Ostrevane, separate team advised.', doc: 'Engagement risk memo' },
          { at: 'Wed Dec 9, 09:00', who: 'coo', spent: 0.25, text: 'Approves the bid with the team as proposed.', doc: 'Engagement acceptance decision' }
        ],
        ai: [
          { at: 'Mon Dec 7, 09:00', who: 'strat_principal', spent: 0.25, text: 'Sends the form for Gellingmere.', doc: 'New engagement form' },
          { at: '09:10', who: 'ai', text: 'Follows ownership to Ysmere Group, finds that name in the Orrin agreement and sees two Orrin consultants on the proposed team.' },
          { at: '14:00', who: 'exec_risk', spent: 0.5, text: 'Checks the purchase in the company register, then asks who else has seen Orrin\'s data.', doc: 'Engagement risk memo' },
          { at: 'Tue Dec 8, 09:00', who: 'coo', spent: 0.25, text: 'Accepts, with a team that has never worked for Orrin and no shared folders.', doc: 'Engagement acceptance decision' }
        ],
        decision: 'The bid goes ahead with two other consultants. The promise to Orrin binds people, not the whole firm, so declining would give away €210,000 for nothing. Keeping the proposed team would have broken it on the first day. Ostrevane is told nothing, since its contract restricts nothing.',
        result: [
          ['Link to the Orrin promise', 'missed', 'found on the first morning'],
          ['Proposed team', 'two Orrin people on it', 'both replaced']
        ]
      },
      wrong: [
        { what: 'A separate team exists on paper only.', seen: 'Somebody from one side is asked for "an hour of advice" by the other.', then: 'The risk manager checks who opened which folders, removes access and tells the partner, and sometimes the client.' },
        { what: 'The screening matches the wrong person with a similar name.', seen: 'A sound client is rated high risk and the bid is late.', then: 'Date of birth and company role are compared, and the false match is recorded so it does not return.' }
      ],
      words: [
        ['Conflict of interest', 'Serving one client would work against a duty owed to another.'],
        ['Exclusivity', 'A promise not to serve certain other companies for a time.'],
        ['Safeguard', 'A measure that makes a risk acceptable, such as a separate team.'],
        ['Sanctions list', 'An official list of people and firms one may not do business with.']
      ],
      real: [
        {
          who: 'McKinsey',
          year: '2022',
          went: 'badly',
          did: 'According to a committee of the US House of Representatives, this consulting firm had people working for the Food and Drug Administration and for makers of opioid painkillers, on related topics, and apparently did not tell the agency.',
          result: 'The committee counted at least 22 consultants who served both sides. McKinsey answered that its work for the agency was about operations, not about drugs.',
          by: 'US House Committee on Oversight, April 2022. The firm\'s answer: CBS News',
          kind: 'audit',
          url: ['https://oversightdemocrats.house.gov/news/press-releases/committee-releases-report-uncovering-significant-conflicts-of-interest-at', 'https://www.cbsnews.com/news/mckinsey-fda-opioid-purdue-pharma-jeff-smith/']
        }
      ]
    },

    review_round: {
      about: [
        'Twice a year every consultant gets a rating, feedback and an answer on promotion. Engagement managers fill in forms, a career counselor and a people partner turn them into one picture, practice leads argue for promotions, and the partners compare people across teams before deciding.',
        'The people are what the firm sells, and this is where they learn whether to stay. Managers grade by different habits and remember the last project best. Left uncorrected, a career depends on which manager somebody happened to get.'
      ],
      hand: [
        'Forms are chased by email for weeks. Managers who have moved on to the next client write theirs last, from memory, in two lines.',
        'Every form is read and boiled down to a page. The writer chooses which sentence survives, and a vivid complaint outlives three calm praises.',
        'A practice lead collects old emails and slides to show work at the next grade. Quiet work that left no document is hard to prove.',
        'Ratings are pasted into charts by grade and practice. Who gave each rating is in the forms, not in the chart, so a severe grader looks like a weak team.',
        'Each name gets a few minutes. Whoever has a partner speaking for them gains; a consultant whose manager is absent is discussed from the summary alone.',
        'Letters are written one by one, and the counselor is briefed on what may be said about pay and the reasons.'
      ],
      ai: [
        'A form is requested the week an engagement ends, while memory is fresh. A reminder can get it filled in, not filled in well.',
        'Any line of the draft can be opened at the form it came from. It does not know which remark was about a bad week of the client\'s making.',
        'Next to each rating stands how that reviewer rates everybody. A low average may mean a strict person or a hard set of projects, and the chart cannot say which.',
        'They read the comments behind the numbers, ask a reviewer where needed and agree what the consultant will actually hear.',
        'Promotion changes somebody\'s pay and life. Partners vote and answer for it, and no score from software enters the vote as a rating.'
      ],
      example: {
        title: 'A two and a half from a hard grader',
        start: 'A strategy consultant is up for senior consultant. The round opens on Monday, November 2. Three engagement forms give 4, 4 and 2.5 out of 5, an average of 3.5. Promotion candidates usually need about 3.7.',
        hand: [
          { at: 'Mon Nov 2', who: 'tal_people_partner', spent: 0.4, text: 'Asks three managers for forms and reminds them twice.' },
          { at: 'Mon Nov 23', who: 'tal_people_partner', spent: 1, text: 'Writes the summary. The 2.5 and its "rarely pushes back" set the tone.', doc: 'Draft review summary' },
          { at: 'Wed Nov 25', who: 'strat_head', spent: 0.6, text: 'Writes a short promotion case from two decks and memory.', doc: 'Promotion case' },
          { at: 'Mon Nov 30', who: 'tal_head', spent: 0.3, text: 'Charts the ratings: 3.5 sits below the line.', doc: 'Calibration pack' },
          { at: 'Tue Dec 1', who: 'strat_head', spent: 0.4, text: 'Calibration and vote: not yet, come back in six months.' },
          { at: 'Fri Dec 11', who: 'tal_people_partner', spent: 0.3, text: 'Sends the outcome letter.', doc: 'Review outcome letter' }
        ],
        ai: [
          { at: 'Mon Nov 2', who: 'ai', text: 'Has already collected two forms at the end of those engagements and chases the third.' },
          { at: 'Mon Nov 23', who: 'ai', text: 'Drafts the summary and notes that the 2.5 comes from a manager whose eleven ratings average 2.7, against 3.6 across the firm.' },
          { at: 'Wed Nov 25', who: 'strat_principal', spent: 0.5, text: 'Calls that manager, who says: "For me that is a normal mark. The pushing back is real, though."' },
          { at: 'Thu Nov 26, 11:00', who: 'tal_people_partner', spent: 0.25, text: 'Agrees with the counselor: ready, with pushing back as one of two things to work on.' },
          { at: 'Tue Dec 1', who: 'strat_head', spent: 0.25, text: 'Puts the case; the partners vote to promote.' },
          { at: 'Fri Dec 11', who: 'tal_people_partner', spent: 0.25, text: 'Corrects the drafted letter and sends it.', doc: 'Review outcome letter' }
        ],
        decision: 'The consultant is promoted. From this manager a 2.5 is close to ordinary, and the two other forms describe work already at the next grade. The comment is not thrown out with the number: not pushing back on the client is written into the letter as something to change.',
        result: [
          ['Outcome', 'held for six months', 'promoted in December'],
          ['Severe grading', 'unnoticed', 'shown beside the rating']
        ]
      },
      wrong: [
        { what: 'One strong voice in the room outweighs the written feedback.', seen: 'Ratings change in the meeting with nothing new on paper.', then: 'The chair asks for the example behind the claim, and a change without one is not recorded.' },
        { what: 'The drafted summary smooths a serious concern into a mild one.', seen: 'A reviewer no longer recognizes what they wrote when the consultant quotes it back.', then: 'The counselor reads the original forms for every contested case, and reviewers can see how they were summarized.' }
      ],
      words: [
        ['Calibration', 'A meeting that compares ratings across teams so that equal work gets an equal mark.'],
        ['Career counselor', 'A senior colleague who follows one consultant\'s development and delivers the result.'],
        ['Slate', 'The list of candidates put forward together for a vote.'],
        ['Grade', 'A level on the career ladder, each with its own expectations and pay band.']
      ],
      real: [
        {
          who: 'Price Waterhouse',
          year: '1982 to 1989',
          went: 'badly',
          did: 'This American accounting partnership asked its partners for written comments on Ann Hopkins, proposed for partner. Several remarks judged how womanly Hopkins was rather than the work. The firm put the candidacy on hold.',
          result: 'Of 88 persons proposed that year, Hopkins was the only woman. The Supreme Court held that once gender played a part, the firm had to prove it would have decided the same without it.',
          by: 'Supreme Court of the United States, 1989',
          kind: 'court',
          url: 'https://www.law.cornell.edu/supremecourt/text/490/228'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
