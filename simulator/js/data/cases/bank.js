/* The workflows of Northquay Bank (bank) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-bank.md.
   Check: node tools/test-cases.js bank */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['bank'] = {
    account_opening: {
      about: [
        'Somebody wants a current account and brings a passport and proof of where they live. The bank decides whether they are who they say, whether they are on a sanctions or PEP list, what the account is for and how risky that is.',
        'A current account is the door to the payment system. Criminals need no forged passport if a real person will open the account and hand it over. And honest people who wait too long simply bank elsewhere.'
      ],
      hand: [
        'The proof of address is the usual snag: it may be no older than three months, and a new arrival often has only a lease or a letter. Back they go.',
        'Name, address and birth date go from the copies into the core system, field by field. One swapped digit and the screening looks for somebody who does not exist.',
        'The banker checks the card under the ultraviolet lamp, then searches the sanctions and PEP lists. A common surname brings up list entries to rule out one by one.',
        'Where does the money come from, how much a month, from whom? The answers go on a form. The score comes from the form, so it is only as good as the answers.',
        'Compliance has two working days. The customer goes home without an account, and the banker has to remember to call.',
        'A missing signature surfaces in the trainee\'s check of the day\'s forms. Then the card is ordered and the paper is filed.'
      ],
      ai: [
        'Chip and print are compared, and the face must move for the selfie. The check sees one face, not who else is in the room.',
        'Name, address and document number arrive as printed. A letter from a landlord is read too, but the software cannot call the landlord.',
        'Name, birth date and country are matched against the lists. A clean result and a low score say only that nothing is known against this person.',
        'The banker asks what the account is for, listens to who answers and explains the terms. A failed selfie or a glare on the passport also lands here.',
        'The analyst reads the banker\'s note and may approve, approve with watching, or decline. The reason goes on file, because an examiner can ask for it years later.'
      ],
      example: {
        title: 'Every check passes, and the answers are borrowed',
        start: 'On Tuesday, November 3, at 16:10, Gael Moreau, 19, walks into the branch for a first account, needed by Friday for a deposit refund. A friend, Mateus, comes along and says, "I have done this before."',
        hand: [
          { at: 'Tue Nov 3, 16:10', who: 'sh_customer', text: 'Gael hands over passport and letter. Mateus takes the second chair.', doc: 'Account application' },
          { at: '16:12', who: 'branch_banker', spent: 4, text: 'Copies the passport and the letter.' },
          { at: '16:16', who: 'branch_banker', spent: 10, text: 'Types name, address, tax residency and "student" into the core system.' },
          { at: '16:26', who: 'branch_banker', spent: 5, text: 'Checks the passport under the lamp and screens the name. Nothing.' },
          { at: '16:31', who: 'branch_banker', spent: 8, text: 'Asks where money will come from. Mateus answers: "Family, about €3,000 a month." The banker asks Mateus to wait by the door.' },
          { at: '16:40', who: 'branch_banker', spent: 6, text: 'Alone, Gael says Mateus offered €200 a month to use the card and the app. Refers the application.', doc: 'High risk customer referral' },
          { at: 'Thu Nov 5, 10:00', who: 'risk_kyc', spent: 3, text: 'Approves with extra monitoring, on condition that Gael comes alone and uses their own phone.', doc: 'Due diligence decision' },
          { at: '17:00', who: 'branch_banker', spent: 4, text: 'Gael comes alone. Opens the account, orders the card and files the forms.', doc: 'Welcome letter and account terms' }
        ],
        ai: [
          { at: 'Tue Nov 3, 16:10', who: 'sh_customer', text: 'Gael hands over passport and letter. Mateus takes the second chair.', doc: 'Account application' },
          { at: '16:11', who: 'ai', text: 'Reads the passport, matches the selfie and fills in the application.' },
          { at: '16:12', who: 'ai', text: 'Screens the name, finds nothing and scores the risk as low.' },
          { at: '16:13', who: 'branch_banker', spent: 5, text: 'Asks what the account is for. Mateus answers. The banker asks Mateus to wait, and Gael tells about the €200.' },
          { at: '16:18', who: 'branch_banker', spent: 2, text: 'Overrides the low score and refers the application with a note.', doc: 'High risk customer referral' },
          { at: 'Thu Nov 5, 10:00', who: 'risk_kyc', spent: 3, text: 'Approves with extra monitoring and the same two conditions.', doc: 'Due diligence decision' },
          { at: '17:00', who: 'branch_banker', spent: 2, text: 'Gael comes alone. Confirms the details and releases the account and card.', doc: 'Welcome letter and account terms' }
        ],
        decision: 'Gael gets the account, with incoming payments watched for six months: nothing had been handed over yet, and Gael said it openly. The note about Mateus goes to the Fraud Analyst.',
        result: [
          ['Account open', 'Thursday', 'Thursday'],
          ['At the desk on Tuesday', 'about 33 min', 'about 7 min']
        ]
      },
      wrong: [
        { what: 'A real customer opens a real account and rents it to somebody else.', seen: 'Weeks later, when strangers\' money arrives and leaves within the hour.', then: 'The account is frozen and the money traced. A report to the authorities may follow.' },
        { what: 'The selfie check rejects the right person, often with an old photo or a cracked camera.', seen: 'The same applicant tries three times in the app and gives up.', then: 'A banker checks the document in the branch, and the rejections are reviewed for a pattern.' },
        { what: 'Somebody on a list is waved through because one letter of the name differs.', seen: 'At the next rescreening of all customers, or by an examiner.', then: 'Payments are stopped, the case is reported and the matching rule is loosened.' }
      ],
      words: [
        ['PEP', 'Short for politically exposed person: such as a minister, whose money gets a closer look.'],
        ['Proof of address', 'A recent bill, lease or letter showing where somebody lives.'],
        ['Money mule', 'Somebody who lets criminals move money through their own account, often for a fee.'],
        ['Liveness check', 'A test that the selfie comes from a living person, not a photo or a video.']
      ],
      real: [
        {
          who: 'Monzo',
          year: '2018 to 2022',
          went: 'badly',
          did: 'This British app bank opened accounts on limited and sometimes plainly implausible information, such as well known London landmarks as a home address. After being told to stop taking high risk customers, it kept signing them up.',
          result: 'It signed up over 34,000 high risk customers while barred from doing so. The regulator fined it £21,091,300.',
          by: 'Financial Conduct Authority, July 2025',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/fca-fines-monzo-21m-failings-financial-crime-controls'
        },
        {
          who: 'AIB',
          year: '2016',
          went: 'well',
          did: 'This Irish bank stopped requiring a branch visit and lets new customers be identified by video in its app, with software matching the face and a specialist watching for fraud.',
          result: 'Onboarding fell from 45 minutes in the branch to 15 minutes remotely, and the time to open an account from six days to two to three days.',
          by: 'IDnow, the supplier, in its customer story',
          kind: 'vendor',
          url: 'https://www.idnow.io/use-cases/aib'
        }
      ]
    },

    business_onboarding: {
      about: [
        'A company wants a business account, cards and payments. It sends a registry extract, articles, a shareholder register and its directors\' identity cards. The bank has to find the people who really own or control the firm, screen them, rate the risk and set who may move how much money.',
        'A company can be a front, and the person in charge may stand two or three firms above it. But an honest boat yard that waits a month for a first payment pays its staff from the old bank, and may never come back.'
      ],
      hand: [
        'A single email asks for everything. Registry extracts must be recent, and the shareholder register is often kept by the company itself, sometimes as a spreadsheet nobody has dated.',
        'A director\'s passport has expired, the articles are the version before the last change. Each gap costs another email and another few days.',
        'Boxes and arrows on paper. Anybody with more than 25% counts, directly or through other firms, so shares have to be multiplied down every chain and then added up.',
        'Each director and owner is looked up on both watch lists, sanctions and PEP. The officer also notes what the account should see: the monthly sums expected, from which countries. A person missing from the chart is never searched.',
        'A few pages on the business, its owners and its money. The KYC analyst sends the file back if the chart and the register disagree.',
        'Who may approve payments alone, who only with a second person, and up to what amount. A wrong limit is noticed when the first large invoice bounces.'
      ],
      ai: [
        'Names, numbers and addresses from the registry are set beside what the company sent. A registry shows what was filed, not what was agreed since.',
        'It multiplies shares down every chain and adds up each person\'s routes. It sees only holdings that somebody wrote down.',
        'Each name is searched in the lists and the news, with the source attached. Whether a namesake in an article is this person, it often cannot say.',
        'It asks the company for exactly what is missing and drafts the assessment. The proposed rating is a proposal.',
        'The analyst judges exposed owners, high risk countries and tangled structures and may set a lower limit. Taking on a PEP also needs the Head of Compliance.'
      ],
      example: {
        title: 'No line above 25%, one owner with 35%',
        start: 'On Monday, September 7, Gannet Ridge Marine, a boat repair yard with 34 staff, asks for a business account and payments. Its register shows Mooring Holdings with 60%, Goran Tolvaj with 25% and Teodora Gusmao with 15%.',
        hand: [
          { at: 'Mon Sep 7', who: 'branch_biz', spent: 0.5, text: 'Takes the application and emails the document list.', doc: 'Business account application' },
          { at: 'Sep 8 to Sep 23', who: 'branch_biz', spent: 1, text: 'Chases an expired identity card and the register of Mooring Holdings three times.', doc: 'Missing document request' },
          { at: 'Thu Sep 24', who: 'branch_biz', spent: 1, text: 'Draws the chart, sees no person above 25% and lists the managing director instead.' },
          { at: 'Thu Sep 24, 14:00', who: 'branch_biz', spent: 0.5, text: 'Screens the director and Goran. Nothing found.' },
          { at: 'Fri Sep 25', who: 'branch_biz', spent: 1, text: 'Writes the assessment and sends the file to Compliance.', doc: 'Customer due diligence file' },
          { at: 'Wed Sep 30', who: 'risk_kyc', spent: 0.5, text: 'Returns it: Teodora holds a third of Mooring Holdings. A third of 60% is 20%, plus 15% direct.' },
          { at: 'Thu Oct 1', who: 'branch_biz', spent: 1, text: 'Redraws the chart, screens Teodora and finds a seat on the port authority board.', doc: 'Customer due diligence file' },
          { at: 'Tue Oct 6', who: 'risk_kyc', text: 'Approves as high risk after the Head of Compliance signs, with a €50,000 daily limit.', doc: 'Onboarding approval' },
          { at: 'Wed Oct 7', who: 'branch_biz', spent: 0.5, text: 'Sets up signatories, limits and online users.', doc: 'Signatory mandate' }
        ],
        ai: [
          { at: 'Mon Sep 7', who: 'sh_business', text: 'The yard uploads its documents.', doc: 'Business account application' },
          { at: 'Mon Sep 7, 09:20', who: 'ai', text: 'Compares them with the registry, adds 20% and 15% and names Teodora as the owner with 35%.' },
          { at: 'Mon Sep 7, 09:25', who: 'ai', text: 'Finds a Teodora Gusmao on the port authority board, but cannot tell if it is the same one.' },
          { at: 'Mon Sep 7, 09:30', who: 'ai', text: 'Requests the expired identity card and drafts the assessment.', doc: 'Missing document request' },
          { at: 'Tue Sep 8', who: 'branch_biz', spent: 0.5, text: 'Phones Teodora, who confirms the board seat and sends the card.' },
          { at: 'Wed Sep 9', who: 'risk_kyc', spent: 1, text: 'Reads the structure and checks what the port authority decides about the yard\'s moorings.' },
          { at: 'Fri Sep 11', who: 'risk_kyc', spent: 0.5, text: 'Gets the Head of Compliance\'s signature and approves: high risk, the limit, review in a year.', doc: 'Onboarding approval' },
          { at: 'Mon Sep 14', who: 'branch_biz', spent: 0.5, text: 'Sets up signatories, limits and online users.', doc: 'Signatory mandate' }
        ],
        decision: 'The account opens. Sitting on a public board is no reason to refuse, but the port authority rents out moorings, and Teodora\'s yard is a tenant. So the rating is high, payments are capped at €50,000 a day and the file comes back after one year instead of three.',
        result: [
          ['Account ready', 'October 7', 'September 14'],
          ['35% owner found', 'at the second attempt', 'on the first day']
        ]
      },
      wrong: [
        { what: 'An owner hides behind a relative or a nominee who holds the shares on paper.', seen: 'Money goes to a person who appears in no document.', then: 'The transaction monitoring alert leads back to the file, and the relationship is reviewed or ended.' },
        { what: 'A director changes and nobody tells the bank.', seen: 'Somebody who has left still approves payments.', then: 'The mandate is corrected, and registry changes are watched from then on.' }
      ],
      words: [
        ['Beneficial owner', 'A real person who owns or controls a company, however many firms stand between.'],
        ['Registry extract', 'The official printout of what a company has filed: name, directors, address.'],
        ['PEP', 'A politically exposed person, somebody in office or close to it.'],
        ['Signatory mandate', 'The list of who may approve payments for a company and up to what amount.']
      ],
      real: [
        {
          who: 'Barclays',
          year: '2025',
          went: 'badly',
          did: 'This British bank opened an account for client money for the firm WealthTek without looking at the public register, which showed that the firm was not permitted to hold client money.',
          result: 'Clients paid £34 million into the account. The regulator fined Barclays for this and for a second case, £42 million together, and the bank agreed to pay £6.3 million to clients who were short.',
          by: 'Financial Conduct Authority, July 2025',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/fca-fines-barclays-42-million-poor-handling-financial-crime-risks'
        }
      ]
    },

    service_contacts: {
      about: [
        'Customers call or write about a balance, a lost card, a payment that has not arrived, a forgotten password. An advisor proves who they are, finds the account across several screens, does what was asked and notes why they got in touch.',
        'Most of it takes minutes and repeats all day. The trouble is the rare call that only sounds routine, from somebody who is being talked into emptying their own account. In a full queue, "please raise my limit" looks like any other errand.'
      ],
      hand: [
        'Date of birth, last payments, a code word. A caller who fails gets no balance, not even a yes or no on whether an account exists.',
        'Balances, cards and payments sit in different systems. A payment to another bank can show as sent here and still be nowhere at the other end.',
        'A card block works at once. A new PIN goes by post. A daily transfer limit above €5,000 starts only 24 hours after it is set.',
        'The advisor says what happens next and picks a contact reason from a list. With calls waiting, "other" gets picked a lot.',
        'An email to the back office with the account number and a few lines. "We will call you," says the advisor, and somebody has to remember it.'
      ],
      ai: [
        'The voice on the line is checked against security answers or the app. A rehearsed caller passes as easily as anyone.',
        'Balances, card blocks, PIN orders and payment status are done directly. Raising a transfer limit is locked for it.',
        'The advisor gets the request, the balance, recent payments and what was already said, and does not ask for the birthday again.',
        'These are the calls where the advisor listens for what is not said: a pause, a second voice, a story that sounds read out.',
        'Recordings are replayed each week, above all the ones where the customer hung up or called again.'
      ],
      example: {
        title: 'A car that nobody can name',
        start: 'On Thursday, November 12, at 17:40, Gisela Tavares calls. They want the balance, and the daily transfer limit raised from €2,000 to €15,000 "for a car". The account holds €18,400, most of what Gisela has saved.',
        hand: [
          { at: 'Thu Nov 12, 17:40', who: 'sh_customer', text: 'Gisela asks for the balance and the higher limit.', doc: 'Service request' },
          { at: 'Thu Nov 12, 17:41', who: 'contact_advisor', spent: 1.5, text: 'Verifies the caller with three questions.' },
          { at: 'Thu Nov 12, 17:43', who: 'contact_advisor', spent: 1.5, text: 'Reads the balance and sees no transfer above €900 in two years.' },
          { at: 'Thu Nov 12, 17:45', who: 'contact_advisor', spent: 2, text: 'Asks which car. A long pause, then a whisper in the background. Gisela says a "bank security officer" is on the other phone.' },
          { at: 'Thu Nov 12, 17:47', who: 'contact_advisor', spent: 1, text: 'Leaves the limit, freezes online banking and sends the referral.', doc: 'Fraud claim referral' },
          { at: 'Thu Nov 12, 17:48', who: 'contact_advisor', spent: 1, text: 'Logs the call and the number the "officer" used.' }
        ],
        ai: [
          { at: 'Thu Nov 12, 17:40', who: 'ai', text: 'Verifies Gisela and reads out the balance of €18,400.' },
          { at: 'Thu Nov 12, 17:41', who: 'ai', text: 'Hears "raise my limit", which it may not do, and hands the call over with a summary.', doc: 'Service request' },
          { at: 'Thu Nov 12, 17:42', who: 'contact_advisor', spent: 2, text: 'Asks which car, hears the whisper and tells Gisela to hang up the other phone.' },
          { at: 'Thu Nov 12, 17:44', who: 'contact_advisor', spent: 1, text: 'Freezes online banking and sends the referral with the number.', doc: 'Fraud claim referral' },
          { at: 'Mon Nov 16, 10:00', who: 'contact_tl', spent: 1, text: 'Samples the call and adds a warning question to every limit request.' }
        ],
        decision: 'The limit stays at €2,000 and online banking is frozen until Gisela comes to a branch. The bank never asks anyone to move money to a "safe account". Nothing had left, and the 24 hour wait would have given one more day, but not a certain rescue.',
        result: [
          ['Money lost', 'none', 'none'],
          ['Request reaches a person', 'after the queue', 'after one minute']
        ]
      },
      wrong: [
        { what: 'The caller is the thief, with the right answers bought or phished.', seen: 'The real customer finds a new phone number on the account.', then: 'The card and logins are blocked, the change is undone and Fraud traces the payments.' },
        { what: 'The voice agent keeps a person in a loop instead of passing them on.', seen: 'The same number calls again within the hour, or a complaint arrives.', then: 'The team leader replays the call, and asking for a person twice goes straight to an advisor.' },
        { what: 'A blocked card turns out to be the wrong card.', seen: 'The customer\'s payment is refused at the till while the lost card still works.', then: 'Both are blocked and a replacement is ordered.' }
      ],
      words: [
        ['PIN', 'The secret number that goes with a card.'],
        ['Transfer limit', 'The most that can leave an account online in one day.'],
        ['Safe account', 'A story criminals tell: move your money to protect it. It goes to them.'],
        ['Referral', 'A note that hands a suspicious case to the fraud team.']
      ],
      real: [
        {
          who: 'Cobalt Credit Union',
          year: '2026',
          went: 'well',
          did: 'This Nebraska credit union put an AI voice agent on routine questions around the clock, after starting with chat, so that staff take the harder ones.',
          result: 'It reports an 83% session containment rate: that share of sessions ends without being passed to a person.',
          by: 'Eltropy, the supplier, January 2026',
          kind: 'vendor',
          url: 'https://eltropy.com/press/cobalt-credit-union-deploys-eltropy-ai-voice-achieving-83-session-containment-rate/'
        },
        {
          who: 'Commonwealth Bank of Australia',
          year: '2025',
          went: 'badly',
          did: 'This Australian bank deployed a voice bot to sort incoming calls and then put 45 customer service roles under review as no longer needed.',
          result: 'Within weeks it kept the 45 roles, apologized and said its first assessment had not considered all relevant business matters.',
          by: 'iTnews, August 2025, quoting the bank',
          kind: 'press',
          url: 'https://www.itnews.com.au/news/cba-to-keep-roles-it-had-reviewed-after-installing-ai-bot-619751'
        }
      ]
    },

    complaints: {
      about: [
        'A customer says the bank got something wrong: a fee, a refusal, a promise not kept. The handler logs it, collects what was said and done, decides whether the bank made an error and how to repair the harm, and answers in writing, naming the ombudsman as the next stop.',
        'The evidence sits in call recordings, account history, branch notes and somebody\'s memory. A handler in a hurry checks the terms, finds the fee correct and says no. That answers a different question from the one the customer asked.'
      ],
      hand: [
        'The clock starts on the day the customer says it, not when it is typed in. The acknowledgment has to leave within five working days.',
        'Account history comes in minutes, a recording has to be requested, and the branch answers by email when somebody has time. Most of the handling time goes here.',
        'Two questions: did the bank follow its terms, and did it do what it told this customer? The second is the one that is often missed.',
        'The handler may refund up to €150. Anything above goes to the Head of Customer Contact.',
        'The reply states decision, reasons and money, and says how to reach the ombudsman. A root cause code feeds the monthly report.'
      ],
      ai: [
        'The text is sorted by topic and acknowledged the same day. A complaint hidden in an ordinary chat can still be missed.',
        'Calls, letters and transactions land in one timeline. Anything that was only on paper or only said at a desk is not in it.',
        'The draft cites the terms and similar cases. A well written refusal looks finished even if nobody has listened to a single call.',
        'The handler listens to the calls that matter, asks what is missing and decides. Fairness is not in the terms.',
        'Cases that may reach the ombudsman are read by the Head of Customer Contact before the letter leaves.'
      ],
      example: {
        title: 'The fee was right, the bank was not',
        start: 'On Monday, November 2, Matilde Garrido complains about two €35 overdraft fees. Their salary now arrives on the 1st, the rent still leaves on the 28th, and Matilde says they asked at the branch in September to move it.',
        hand: [
          { at: 'Mon Nov 2', who: 'sh_customer', text: 'Writes by secure message: "I told you in September."', doc: 'Complaint' },
          { at: 'Mon Nov 2, 14:00', who: 'contact_complaints', spent: 10, text: 'Logs the case and sends the acknowledgment.', doc: 'Complaint case' },
          { at: 'Wed Nov 4', who: 'contact_complaints', spent: 35, text: 'Collects statements and notes and asks the branch what was said.', doc: 'Evidence request' },
          { at: 'Wed Nov 11', who: 'branch_mgr', text: 'Finds the signed change form of September 10, never entered.' },
          { at: 'Thu Nov 12', who: 'contact_complaints', spent: 20, text: 'Sees that both fees follow the terms and both follow from the form nobody entered.' },
          { at: 'Thu Nov 12, 15:00', who: 'contact_complaints', spent: 5, text: 'Proposes €70 fees, €40 for the landlord\'s late charge and €50 for the trouble: €160.', doc: 'Redress approval' },
          { at: 'Fri Nov 13', who: 'contact_head', spent: 5, text: 'Approves the €160 in full.' },
          { at: 'Mon Nov 16', who: 'contact_complaints', spent: 15, text: 'Writes the reply and records the cause: form not entered.', doc: 'Final response letter' }
        ],
        ai: [
          { at: 'Mon Nov 2', who: 'sh_customer', text: 'Writes by secure message: "I told you in September."', doc: 'Complaint' },
          { at: 'Mon Nov 2, 09:05', who: 'ai', text: 'Logs and acknowledges it, and pulls statements and app records.', doc: 'Complaint case' },
          { at: 'Mon Nov 2, 09:06', who: 'ai', text: 'Drafts a refusal: the fees match the terms and no instruction is on file.' },
          { at: 'Mon Nov 2, 11:00', who: 'contact_complaints', spent: 15, text: 'Reads the draft, then Matilde\'s own words. "Told you" means somewhere a system does not record.' },
          { at: 'Mon Nov 2, 11:30', who: 'contact_complaints', spent: 5, text: 'Phones the branch and asks for the paper tray of September 10.', doc: 'Evidence request' },
          { at: 'Tue Nov 3', who: 'contact_complaints', spent: 10, text: 'Gets a scan of the signed form and upholds the complaint at €160.', doc: 'Redress approval' },
          { at: 'Tue Nov 3, 16:00', who: 'contact_head', spent: 3, text: 'Approves the amount as proposed.' },
          { at: 'Wed Nov 4', who: 'contact_complaints', spent: 5, text: 'Calls Matilde and confirms the new rent date.' },
          { at: 'Thu Nov 5', who: 'contact_complaints', spent: 12, text: 'Rewrites the draft from refusal to apology and sends it.', doc: 'Final response letter' }
        ],
        decision: 'Upheld. The terms allowed both fees, but Matilde had done what the bank asked and the branch never entered the form. So the bank returns €70, pays the landlord\'s €40 charge, adds €50 and enters the new date itself.',
        result: [
          ['Final answer', 'November 16', 'November 5'],
          ['Matilde receives', '€160', '€160']
        ]
      },
      wrong: [
        { what: 'A grumble in a chat is never logged as a complaint.', seen: 'The same customer comes back angrier, or goes straight to the ombudsman.', then: 'The clock is counted from the first message, and advisors are shown the chat.' },
        { what: 'Two handlers give two answers to the same fault.', seen: 'In the quality sample, or when neighbors compare letters.', then: 'Both cases are reopened and a written line is agreed for that fault.' },
        { what: 'The redress is paid and the cause stays.', seen: 'The same reason tops the monthly report again.', then: 'The root cause report names the department that owes the fix, with a date.' }
      ],
      words: [
        ['Redress', 'What the bank gives to put things right: money, a correction, an apology.'],
        ['Upheld', 'The bank agrees that the customer is right, wholly or in part.'],
        ['Ombudsman', 'An independent body that decides disputes a customer and a bank cannot settle.'],
        ['Root cause', 'The fault behind the fault, such as a form that nobody enters.']
      ],
      real: [
        {
          who: 'Clydesdale Bank',
          year: '2011 to 2013',
          went: 'badly',
          did: 'This British bank told its handlers of payment protection insurance complaints not to search for documents on loans repaid more than seven years earlier, although some records still existed.',
          result: 'Of 126,600 complaints decided, up to 42,200 may have been rejected unfairly. The regulator fined the bank £20,678,300.',
          by: 'Financial Conduct Authority, April 2015',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/clydesdale-bank-fined-%C2%A320678300-serious-failings-ppi-complaint-handling'
        }
      ]
    },

    credit_memo: {
      about: [
        'A company asks to borrow: a machine, a building, a credit line for slow months. The relationship manager brings the request, an analyst turns years of accounts into ratios and a written view, and a manager or committee says yes, no or yes on other terms.',
        'The question is not whether last year was good but whether the loan can still be repaid in a bad one. Accounts show sales and profit. They seldom show that half of both comes from one customer who is about to stop ordering.'
      ],
      hand: [
        'Accounts, tax returns and this year\'s monthly figures arrive in pieces. Management accounts are not audited and often do not agree with the last tax return.',
        'Every line is typed into the spreading template. The slow part is deciding where it belongs: an owner\'s salary or a one-off gain changes every ratio after it.',
        'Debt service cover is the cash available divided by the year\'s interest and repayments. Policy asks for at least 1.25. Then the analyst asks what happens in a bad year.',
        'Industry reports, the owners\' record, the value of the security. A visit to the premises often says more than all of them.',
        'Twenty pages with a rating, an amount, a repayment plan and covenants. Much of it describes, and little of it judges.',
        'The manager decides up to €750,000 of total exposure. A bigger loan waits for the committee, which sits on Wednesdays, so one late paper costs a week.'
      ],
      ai: [
        'Each figure keeps a link to the page it came from, so a doubtful line can be checked in seconds. A scanned note can still be misread.',
        'Ratios and a standard downside case, such as sales down by a tenth. Which danger this particular firm faces is not in a formula.',
        'The memo follows the bank\'s template and marks every policy exception. It repeats the borrower\'s own story unless somebody tests it.',
        'The analyst checks the lines that move the ratios, goes to see the business and writes the recommendation under their own name.',
        'The manager weighs what no model holds: how much the bank wants to lose if the analyst is wrong.'
      ],
      example: {
        title: 'One customer behind the growth',
        start: 'On Monday, September 14, Thistlecombe Joinery, a maker of shop and hotel interiors with 41 staff, asks for €900,000: €500,000 for a cutting machine and €400,000 for a new hall. Profit has risen three years running.',
        hand: [
          { at: 'Mon Sep 14', who: 'sh_business', text: 'Sends the request and three years of accounts.', doc: 'Loan application' },
          { at: 'Tue Sep 15', who: 'lending_analyst', spent: 2, text: 'Gets the deal from the relationship manager and collects the missing figures.', doc: 'Credit request' },
          { at: 'Sep 17 to Sep 23', who: 'lending_analyst', spent: 6, text: 'Types three years of accounts into the template.' },
          { at: 'Thu Sep 24', who: 'lending_analyst', spent: 3, text: 'Finds cover of 1.43 with the new loan, comfortably above 1.25.' },
          { at: 'Tue Sep 29', who: 'lending_analyst', spent: 4, text: 'On site, sees that most crates carry one hotel chain\'s name. Its refit program ends next summer.' },
          { at: 'Fri Oct 2', who: 'lending_analyst', spent: 4, text: 'Writes the memo: without the chain, cover falls to 0.92.', doc: 'Credit memo' },
          { at: 'Fri Oct 9', who: 'lending_analyst', spent: 1, text: 'Presents €500,000 to the credit manager, who agrees.' },
          { at: 'Mon Oct 12', who: 'lending_rm', text: 'Sends the offer for the machine alone.', doc: 'Facility offer letter' }
        ],
        ai: [
          { at: 'Mon Sep 14', who: 'sh_business', text: 'Sends the request and three years of accounts.', doc: 'Loan application' },
          { at: 'Tue Sep 15', who: 'ai', text: 'Spreads the accounts, finds cover of 1.43 and drafts a memo for approval.' },
          { at: 'Wed Sep 16', who: 'lending_analyst', spent: 2, text: 'Checks the spread. The monthly debtor list shows 58% owed by one hotel chain.' },
          { at: 'Fri Sep 18', who: 'lending_analyst', spent: 2.5, text: 'Visits and asks. The owner says the chain\'s refit program ends next summer.' },
          { at: 'Mon Sep 21', who: 'lending_analyst', spent: 2.5, text: 'Reruns the case without the chain, gets 0.92 and recommends €500,000.', doc: 'Credit memo' },
          { at: 'Wed Sep 23', who: 'lending_credit_mgr', spent: 1, text: 'Approves €500,000 and names what would reopen the hall.' },
          { at: 'Thu Sep 24', who: 'lending_rm', text: 'Sends the offer for the machine alone.', doc: 'Facility offer letter' }
        ],
        decision: 'The bank lends €500,000 for the machine. At that size, cover is 2.0 today and still 1.28 without the chain. The hall can come back when other customers replace those sales. Nothing in the accounts was false: the profit was real and about to shrink.',
        result: [
          ['Offer in the owner\'s hands', 'October 12', 'September 24'],
          ['Amount offered', '€500,000', '€500,000']
        ]
      },
      wrong: [
        { what: 'A line is spread in the wrong place and flatters the ratios.', seen: 'At the annual review, when the figures no longer match.', then: 'The spread is redone, the rating corrected and the covenants looked at again.' },
        { what: 'The memo argues for the answer the relationship manager hopes for.', seen: 'The committee asks a question that the pages never raise.', then: 'The paper goes back, and the analyst writes the case against the loan first.' },
        { what: 'The security is worth less than assumed.', seen: 'Only when the borrower fails and the machine is sold.', then: 'The loss is booked, and the discount on such security is raised in policy.' }
      ],
      words: [
        ['Spreading', 'Copying a company\'s accounts into one standard layout so years and firms compare.'],
        ['Debt service cover', 'Cash available in a year divided by the interest and repayments due.'],
        ['Covenant', 'An undertaking by the borrower, often a ratio that must be kept.'],
        ['Exposure', 'Everything the bank could lose on one borrower, all loans together.']
      ],
      real: [
        {
          who: 'Taishin International Bank',
          year: '2026',
          went: 'well',
          did: 'This Taiwanese bank moved spreading and the writing of credit proposals for companies onto one Moody\'s platform.',
          result: 'It reports up to 50% time savings in certain parts of credit analysis, and 4,334 credit proposals produced in a year.',
          by: 'Moody\'s, the supplier, May 2026',
          kind: 'vendor',
          url: 'https://www.moodys.com/web/en/us/insights/lending/Taishin-International-Bank-modernizes-credit-assessment-workflow-with-Moodys-Credit-Memo.html'
        },
        {
          who: 'FIN-FSA and the lenders it supervises',
          year: '2025',
          went: 'badly',
          did: 'This Finnish supervisor examined how the lenders it oversees grant business loans, including whether they test what a borrower can repay when conditions turn.',
          result: 'It found gaps in those sensitivity analyses and in how complete and current the information on borrowers was, and required the banks to fix them.',
          by: 'The Finnish Financial Supervisory Authority, November 2025',
          kind: 'regulator',
          url: 'https://www.finanssivalvonta.fi/en/publications-and-press-releases/supervision-releases/2025/deficiencies-in-banks-loan-origination-and-monitoring-practices/'
        }
      ]
    },

    mortgage: {
      about: [
        'Somebody has agreed to buy a home and needs a loan. They send payslips, bank statements and the purchase agreement. The bank checks what comes in and what goes out, has the property valued and decides how much it will lend, on what conditions.',
        'A mortgage runs for decades, so a payment missed in the figures today becomes arrears later. Meanwhile the seller is waiting. One missing page restarts the queue, and a buyer who misses the date in the purchase agreement can lose the home.'
      ],
      hand: [
        'Payslips for three months, statements for every account, tax returns, the signed purchase agreement. They rarely arrive together.',
        'Page numbers first: page 3 of 4 is the one that goes missing. Then salary, loans and rent are typed again from the statements.',
        'Loan to value may be at most 80%, and all debt payments at most 40% of net income. The credit report shows bank loans, not money owed to family.',
        'The appraiser visits and reports, about eight working days. A value below the price means the buyer needs more deposit.',
        'The underwriter reads the file against policy and writes down every open point, from a gift letter to an unexplained transfer.',
        'The offer states amount, rate, term and conditions. Then come reminders, because the last document is always the slowest.'
      ],
      ai: [
        'Each page is sorted, read and compared with the application as it lands, so a missing page is asked for the same evening.',
        'Salary and self-employed income are worked out and altered fonts or totals flagged. A transfer to a relative is just a transfer.',
        'Routine conditions are opened and ticked off when the document arrives. Anything that needs judgment stays open.',
        'The underwriter decides affordability and exceptions, and may ask the question no rule asks: what is this payment for?',
        'The processor explains the offer and the open conditions by phone. People sign for decades and ask about things that no letter covers.'
      ],
      example: {
        title: 'The gift with 80 installments',
        start: 'On Monday, October 12, Mirela Tarnok applies for €240,000 to buy a flat for €300,000. Net pay is €4,000 a month, a car loan takes €250, and €40,000 of the deposit is a gift from an aunt, says the letter.',
        hand: [
          { at: 'Mon Oct 12', who: 'sh_customer', text: 'Applies, with the aunt\'s gift letter: "no repayment".', doc: 'Mortgage application' },
          { at: 'Tue Oct 13', who: 'lending_processor', spent: 2, text: 'Collects payslips, statements and the purchase agreement.', doc: 'Mortgage file' },
          { at: 'Thu Oct 15', who: 'lending_processor', spent: 6, text: 'Checks every page and retypes income and outgoings.' },
          { at: 'Fri Oct 16', who: 'lending_processor', spent: 2, text: 'Calculates payments of €1,396, or 35% of net pay, and 80% loan to value.' },
          { at: 'Mon Oct 19', who: 'lending_processor', spent: 1, text: 'Orders the valuation from an independent appraiser.', doc: 'Valuation instruction' },
          { at: 'Thu Oct 29', who: 'sh_appraiser', text: 'Values the flat at €305,000.', doc: 'Property valuation report' },
          { at: 'Wed Nov 4', who: 'lending_mtg_uw', spent: 5, text: 'Finds €500 sent to the aunt on October 1, reference "1 of 80". Recalculates: 47%.', doc: 'Underwriting conditions list' },
          { at: 'Fri Nov 13', who: 'lending_processor', spent: 2, text: 'After new letters from the aunt, issues the offer.', doc: 'Mortgage offer' }
        ],
        ai: [
          { at: 'Mon Oct 12', who: 'sh_customer', text: 'Uploads the application and documents, with the gift letter.', doc: 'Mortgage application' },
          { at: 'Mon Oct 12, 17:00', who: 'ai', text: 'Reads the file, finds no tampering and calculates 35% of net pay.' },
          { at: 'Tue Oct 13', who: 'lending_processor', spent: 1.5, text: 'Checks what was read and orders the valuation.', doc: 'Valuation instruction' },
          { at: 'Fri Oct 23', who: 'sh_appraiser', text: 'Values the flat at €305,000.', doc: 'Property valuation report' },
          { at: 'Mon Oct 26', who: 'lending_mtg_uw', spent: 2, text: 'Asks about a €500 transfer to the aunt in the newest statement, marked "1 of 80".', doc: 'Underwriting conditions list' },
          { at: 'Tue Oct 27', who: 'lending_processor', spent: 1, text: 'Calls Mirela, who says the aunt wants the money back after all.' },
          { at: 'Wed Oct 28', who: 'lending_mtg_uw', spent: 2.5, text: 'Accepts a signed gift of €25,000 and a loan of €15,000 at €200 a month.' },
          { at: 'Fri Oct 30', who: 'lending_processor', spent: 2, text: 'Issues the offer and explains both conditions.', doc: 'Mortgage offer' }
        ],
        decision: '€40,000 at €500 a month would have lifted debt payments to €1,896, or 47%, above the 40% limit. With €25,000 truly given and €15,000 lent at €200, they are €1,596, just under 40%. The bank lends the €240,000.',
        result: [
          ['Mortgage offer', 'November 13', 'October 30'],
          ['Payment to the aunt questioned', 'November 4', 'October 26']
        ]
      },
      wrong: [
        { what: 'A payslip has been edited to show a higher salary.', seen: 'The amount does not match what reaches the account.', then: 'The application is declined, and Fraud gets the file.' },
        { what: 'The valuation comes in under the agreed price.', seen: 'Loan to value jumps above 80%.', then: 'The buyer adds deposit, renegotiates the price or borrows less.' },
        { what: 'A debt to family or a new car loan is not declared.', seen: 'In a fresh statement just before payout, or only when payments are missed.', then: 'Affordability is calculated again, and the offer may be changed or withdrawn.' }
      ],
      words: [
        ['Loan to value', 'The loan as a share of what the property is worth.'],
        ['Affordability', 'Whether income covers all debt payments with enough left to live on.'],
        ['Gift letter', 'A signed statement that money toward the deposit need not be paid back.'],
        ['Valuation', 'An independent estimate of what the property would sell for.']
      ],
      real: [
        {
          who: 'Halifax',
          year: '2021',
          went: 'badly',
          did: 'An adviser at this British lender let a couple give the total revenue of a self-employed business as income. Their mortgage promise showed up to £278,000, and they sold their home.',
          result: 'At application the bank offered only £181,190. The ombudsman upheld the complaint and awarded £625 for disappointment and delays.',
          by: 'Financial Ombudsman Service, decision DRN-3651535',
          kind: 'regulator',
          url: 'https://www.financial-ombudsman.org.uk/decision/DRN-3651535.pdf'
        }
      ]
    },

    annual_review: {
      about: [
        'Once a year the bank looks at every business loan again. New accounts come in, the analyst sets them beside last year, tests each promise in the loan contract and checks how the current account has behaved. Then the risk rating is confirmed or changed.',
        'Most borrowers are fine, and their reviews take the same hours as the others. The one that is slipping often hides in a footnote. Found in April, it can be discussed. Found at the first missed repayment, there is much less to offer.'
      ],
      hand: [
        'Audited accounts often arrive months after year end. The relationship manager reminds, and meanwhile last year\'s rating stands.',
        'The new figures are keyed next to last year\'s. A large jump gets a question; a small line with a big effect may not.',
        'The definition in the facility agreement decides, not the textbook ratio. It says which items count as cash available and which are left out.',
        'Overdraft days, returned payments, late taxes, the value of the trucks or buildings held as security.',
        'The memo proposes a rating. A breach goes to the credit manager even when everybody expects it to be waived.'
      ],
      ai: [
        'The statements are spread the day they arrive, with the biggest changes against last year listed at the top.',
        'Each covenant is computed from the agreement\'s own wording. Whether a gain happens once or every year is not always clear from the accounts.',
        'Balances and late payments are watched all year, not once. The draft says what moved and leaves open why.',
        'For a flagged line, the analyst goes through the notes, asks the borrower and proposes the rating.',
        'A waiver gives up a right the bank has. Only a person with the authority can do that, with conditions and a fee.'
      ],
      example: {
        title: 'A burnt truck that improved the ratios',
        start: 'On Tuesday, April 14, Marlstone Haulage sends its accounts and a certificate: debt service cover 1.31, above the 1.25 its €1.2 million loan requires. Nothing has been paid late.',
        hand: [
          { at: 'Tue Mar 31', who: 'lending_rm', text: 'Asks for the accounts and the certificate.', doc: 'Review request' },
          { at: 'Tue Mar 31, 11:00', who: 'lending_analyst', spent: 0.5, text: 'Lists what is needed and what was agreed last year.' },
          { at: 'Tue Apr 14', who: 'sh_business', text: 'Sends accounts and certificate, stating 1.31.', doc: 'Covenant compliance certificate' },
          { at: 'Thu Apr 16', who: 'lending_grad', spent: 3, text: 'Keys the figures. Other operating income goes in as one line.', doc: 'Financial spreading sheet' },
          { at: 'Fri Apr 17', who: 'lending_analyst', spent: 1, text: 'Tests the covenant: €393,000 over €300,000 is 1.31.' },
          { at: 'Mon Apr 20', who: 'lending_analyst', spent: 1, text: 'Checks the account and the security. All in order.' },
          { at: 'Wed Apr 22', who: 'lending_analyst', spent: 2, text: 'Writing the memo, reads note 7: €60,000 insurance for a burnt truck. Without it, cover is 1.11.', doc: 'Annual review memo' },
          { at: 'Fri Apr 24', who: 'lending_credit_mgr', spent: 0.5, text: 'Waives the breach with a fee and quarterly figures, and lowers the rating.' }
        ],
        ai: [
          { at: 'Tue Apr 14', who: 'sh_business', text: 'Sends accounts and certificate, stating 1.31.', doc: 'Covenant compliance certificate' },
          { at: 'Tue Apr 14, 15:00', who: 'ai', text: 'Spreads them, flags the €60,000 insurance payment and shows cover of 1.31 with it, 1.11 without.' },
          { at: 'Wed Apr 15', who: 'lending_analyst', spent: 1.5, text: 'Reads the agreement: one-off items do not count. Learns the truck was replaced and first-quarter cover is 1.34.', doc: 'Annual review memo' },
          { at: 'Thu Apr 16', who: 'lending_credit_mgr', spent: 1, text: 'Waives the breach with a fee and quarterly figures, and lowers the rating.', doc: 'Watchlist report' },
          { at: 'Fri Apr 17', who: 'lending_rm', spent: 0.5, text: 'Explains it to the owner and sends the letter.', doc: 'Covenant waiver letter' }
        ],
        decision: 'The covenant is broken: the insurance money is a one-off, so cover is €333,000 over €300,000, or 1.11. The manager waives it, because the truck is back on the road and the first quarter shows 1.34. The price is €1,500, figures every quarter and a rating one step lower.',
        result: [
          ['Breach decided', 'April 24', 'April 16'],
          ['Cover used', '1.11', '1.11']
        ]
      },
      wrong: [
        { what: 'The borrower\'s certificate is taken at its word.', seen: 'A later recalculation shows the covenant was broken a year ago.', then: 'The bank writes to reserve its rights and tests the other loans with the same definition.' },
        { what: 'A review is rolled over because nothing is overdue.', seen: 'The first missed payment arrives with no warning on file.', then: 'The loan moves to the watchlist, and late reviews are counted and reported.' },
        { what: 'A waiver is promised on the phone.', seen: 'The owner quotes it when the bank later objects.', then: 'Only the signed letter counts, and it names the period and the conditions.' }
      ],
      words: [
        ['Covenant waiver', 'The bank agrees not to act on a breach, usually on conditions.'],
        ['Facility agreement', 'The loan contract, with the definitions that decide how ratios are counted.'],
        ['Watchlist', 'Loans that get closer attention because something has weakened.'],
        ['Risk rating', 'A grade for how likely the borrower is to fail to repay.']
      ],
      real: [
        {
          who: 'Banks under FIN-FSA',
          year: '2025',
          went: 'badly',
          did: 'This Finnish supervisor, FIN-FSA, examined how banks keep watching loans after granting them, against the European rules for that work.',
          result: 'It found that banks had not set up the regular credit review process those rules describe, and that reviews of weakening borrowers were not frequent enough.',
          by: 'FIN-FSA, supervision release of November 2025',
          kind: 'regulator',
          url: 'https://www.finanssivalvonta.fi/en/publications-and-press-releases/supervision-releases/2025/deficiencies-in-banks-loan-origination-and-monitoring-practices/'
        }
      ]
    },

    payment_investigation: {
      about: [
        'A payment left the account and did not turn up, or turned up short, late or twice. The question comes from the customer or from another bank. A specialist follows the money bank by bank, finds where it stopped or who has it, and then corrects, returns or recalls it and says what happens next.',
        'Money that nobody can place stops real business: a shipment waits, a salary is missing. The quick fix is often the dangerous one. A second payment sent while the first is still on its way means the customer has paid twice, and getting one back needs somebody else to agree.'
      ],
      hand: [
        'The payment system shows the money leaving. The Swift archive shows what was said about it, and a message filed under the other bank\'s reference does not come up under ours.',
        'A query is often one line of capitals and abbreviations. "Please clarify beneficiary" can mean a name, an address or an account, and guessing costs another day.',
        'The request goes to the next bank in the chain, which may only pass it on. Time zones decide whether the answer comes today or tomorrow.',
        'A chaser every morning, then a phone call. With three banks in the chain, each one knows only its neighbors.',
        'A wrong detail is corrected while the money waits. Money already credited to the wrong account comes back only if its holder or their bank agrees, so the customer hears "requested", not "refunded".'
      ],
      ai: [
        'It reads free text as well as structured messages and labels each one: missing money, wrong detail, recall. A message it cannot place goes to a person unlabeled.',
        'It links messages by the end-to-end reference, amount and date, so a query filed under another bank\'s number is found. Banks that report nothing to the tracker leave gaps.',
        'The summary says where the money was last seen and since when. The suggested reply is a draft, and nothing leaves the bank on it.',
        'Releasing, returning or recalling moves money, so a specialist signs each one. Above all, the specialist checks that no second copy of the payment is already under way.',
        'Who bears fees, lost interest or a bad exchange rate is bargained between people. The machine does not know which bank Northquay will need a favor from next month.'
      ],
      example: {
        title: 'The €48,600 that was not lost',
        start: 'Delia Roscoe runs a flooring business and paid a supplier abroad €48,600 on Thursday, April 9. On Tuesday the supplier still has nothing and will not release a container of oak after Thursday. Delia wants the payment recalled and sent again, today.',
        hand: [
          { at: 'Tue Apr 14, 09:10', who: 'sh_business', text: 'Writes that the money is lost and asks for a recall and a new payment.' },
          { at: '09:20', who: 'ops_invest', spent: 8, text: 'Finds the payment: it left on April 9 through the correspondent bank.' },
          { at: '09:28', who: 'ops_invest', spent: 5, text: 'Searches the archive and finds a free-text query from Friday that nobody matched to it.', doc: 'Payment query' },
          { at: '09:35', who: 'ops_invest', spent: 10, text: 'Asks the correspondent whether the money is still held, and gives the supplier\'s street address.', doc: 'Investigation request' },
          { at: '15:30', who: 'ops_invest', spent: 14, text: 'Chases twice by message and once by phone, through two banks.' },
          { at: 'Wed Apr 15, 10:05', who: 'sh_correspondent', text: 'Answers that the address was accepted and the supplier credited this morning.', doc: 'Investigation response' },
          { at: '10:15', who: 'ops_invest', spent: 8, text: 'Closes the case and tells customer service what to say to Delia.', doc: 'Payment status update' }
        ],
        ai: [
          { at: 'Tue Apr 14, 09:10', who: 'sh_business', text: 'Writes that the money is lost and asks for a recall and a new payment.' },
          { at: '09:11', who: 'ai', text: 'Links Friday\'s query to the payment: the third bank is holding it until it gets the supplier\'s street address.', doc: 'Payment query' },
          { at: '09:12', who: 'ai', text: 'Opens the case and drafts the address reply. It flags that a new payment would pay the supplier twice.' },
          { at: '09:20', who: 'ops_invest', spent: 5, text: 'Checks the address against the invoice, refuses the resend and releases the reply.', doc: 'Investigation request' },
          { at: '14:00', who: 'ops_invest', spent: 6, text: 'Calls the correspondent so that the reply is read today.' },
          { at: 'Wed Apr 15, 10:15', who: 'ops_invest', spent: 4, text: 'Sees the supplier credited and confirms it to customer service.', doc: 'Payment status update' }
        ],
        decision: 'No recall and no second payment. The first €48,600 was sitting at the third bank, unharmed, for want of a street address. A recall could have taken days to confirm, and a new payment sent in the meantime would have put €97,200 of Delia\'s money abroad.',
        result: [
          ['Cause found', 'after 18 minutes of searching', 'within 2 minutes'],
          ['Supplier paid', 'Wednesday morning', 'Wednesday morning']
        ]
      },
      wrong: [
        { what: 'A payment is sent again while the first is still on its way.', seen: 'The beneficiary receives the amount twice, or the customer\'s account goes overdrawn.', then: 'A recall goes out for one of the two, and the bank waits for the beneficiary to agree.' },
        { what: 'A query sits in a shared mailbox under a reference nobody recognizes.', seen: 'The customer calls days later about money that another bank has been asking about all along.', then: 'The reply is sent at once, and the customer may get lost interest and fees back.' },
        { what: 'The AI joins the wrong message to the payment.', seen: 'Two transfers of the same amount on the same day, and the summary mixes their histories.', then: 'The specialist compares the references before approving, and splits the case.' }
      ],
      words: [
        ['Correspondent bank', 'A larger bank that moves money for a smaller one in places it cannot reach itself.'],
        ['Recall', 'A request to get a payment back. The receiving side may refuse it.'],
        ['End-to-end reference', 'One number that stays with a payment through every bank in the chain.'],
        ['Beneficiary', 'Whoever is meant to receive the money.']
      ],
      real: [
        {
          who: 'Citibank',
          year: '2020 to 2022',
          went: 'mixed',
          did: 'Acting as agent on a loan to Revlon, this American bank wired lenders about $900 million by mistake in August 2020. Funds holding about $500 million of the loan refused to send their share back.',
          result: 'A district court let them keep it. Two years after the error an appeals court overturned that ruling: the warning signs were such that the lenders should have checked.',
          by: 'US Court of Appeals for the Second Circuit, reported by the Financial Times in The Irish Times',
          kind: 'court',
          url: 'https://www.irishtimes.com/business/2022/09/09/citigroup-wins-us-appeal-over-500m-it-sent-by-mistake/'
        }
      ]
    },

    card_disputes: {
      about: [
        'A cardholder says a payment was not theirs, was wrong, or bought something that never came. The bank collects the story and the proof, may lend the money back for the time being, and claims it from the merchant\'s bank through the card network. An analyst decides whether that credit stays.',
        'The card network\'s rulebook sets a reason code, the evidence and a last day for every kind of complaint. A claim filed late or under the wrong code is usually lost, however honest the cardholder is, and then the bank pays.'
      ],
      hand: [
        'The advisor notes what was bought, when it was promised and what the merchant said. A customer who never asked the merchant is often sent to do that first.',
        'A chip or a phone payment speaks against "not me". Three earlier disputes in a year are noted, though they prove nothing.',
        'Picking the code decides what must be proven. For goods that never came, the days count from the promised delivery, not from the purchase.',
        'Receipts and messages are uploaded one by one. Northquay wants each claim filed the day it is complete, because a portal that rejects a file costs another day.',
        'The merchant may send a delivery note, a login record or signed terms. The analyst has to see whether it answers this claim or a different one.',
        'The letter says whether the credit stays. If not, it shows what the merchant sent.'
      ],
      ai: [
        'Guided questions ask for the promised date and the merchant\'s reply at once, so nobody is called back for them. It does not judge whether the story is true.',
        'Up to €1,000 the software may give the temporary credit by itself. Above that, or with signs of account takeover, an analyst presses the button.',
        'It picks the code and works out the last day. A claim that fits two codes, such as not received and not as described, goes to a person.',
        'Every open claim shows its next date. A letter is drawn up from the record, so a fact entered wrongly is repeated wrongly.',
        'Taking back a credit or accusing somebody of lying is for the analyst, who reads the proof itself. Write-offs need a manager.'
      ],
      example: {
        title: 'One signature, two deliveries',
        start: 'On Monday, March 2, Rhea Ocampo paid Orlaine Oakworks €2,800 by card: €2,180 for a dining table and €620 for four chairs, delivery promised by June 30. On Friday, August 7, Rhea reports that the table never came. That is 158 days after the payment.',
        hand: [
          { at: 'Fri Aug 7, 11:00', who: 'sh_customer', text: 'Brings the order, the emails and the bank statement to the service team.', doc: 'Card dispute claim' },
          { at: '11:05', who: 'contact_advisor', spent: 6, text: 'Fears it is past the 120 days, but takes the claim and passes it on.', doc: 'Dispute case' },
          { at: '14:00', who: 'ops_disputes', spent: 7, text: 'Checks the card record and counts from June 30: only 38 days have passed.' },
          { at: '14:07', who: 'ops_disputes', spent: 8, text: 'Credits €2,180 for the time being and picks "goods not received".' },
          { at: '14:15', who: 'ops_disputes', spent: 5, text: 'Files it with the order confirmation and the emails.', doc: 'Chargeback' },
          { at: 'Mon Sep 7, 09:30', who: 'ops_disputes', spent: 6, text: 'Gets a delivery note signed by Rhea, then sees its weight: 38 kilos, four chairs and no table.', doc: 'Representment' },
          { at: 'Tue Sep 22, 10:00', who: 'ops_disputes', spent: 3, text: 'After the merchant\'s bank gives in, writes that the €2,180 stays.', doc: 'Dispute decision letter' }
        ],
        ai: [
          { at: 'Fri Aug 7, 11:00', who: 'ai', text: 'Takes the claim in the app and counts the 120 days from June 30, so it is in time.', doc: 'Card dispute claim' },
          { at: '11:02', who: 'ai', text: 'Finds the payment sound but the amount above €1,000, and asks an analyst.' },
          { at: '14:00', who: 'ops_disputes', spent: 3, text: 'Reads the order and releases the temporary credit of €2,180.' },
          { at: '14:05', who: 'ai', text: 'Files the chargeback with the order and the emails attached.', doc: 'Chargeback' },
          { at: 'Mon Sep 7, 09:00', who: 'ai', text: 'Reads the merchant\'s answer, matches the signature and suggests taking the credit back.', doc: 'Representment' },
          { at: '09:30', who: 'ops_disputes', spent: 5, text: 'Asks Rhea what arrived on June 29, and reads the weight on the note: 38 kilos.' },
          { at: 'Tue Sep 8, 10:00', who: 'ops_disputes', spent: 2, text: 'Rejects the suggestion and answers that the signed parcel held only the chairs.' },
          { at: 'Mon Sep 21, 16:00', who: 'ai', text: 'Records that the merchant\'s bank gave in and sends the letter.', doc: 'Dispute decision letter' }
        ],
        decision: 'Rhea keeps the €2,180. The signature was genuine, which is why the software believed the merchant. It proved that something arrived, not what. A solid oak table does not travel in a parcel of 38 kilos, and Rhea had never claimed the €620 for the chairs.',
        result: [
          ['Temporary credit', 'the same afternoon', 'the same afternoon'],
          ['Final letter', '46 days after the claim', '45 days after the claim']
        ]
      },
      wrong: [
        { what: 'The last day passes while the claim waits for a receipt.', seen: 'The network portal refuses the filing.', then: 'The bank absorbs the amount, a manager approves the write-off, and the queue is sorted by deadline instead of arrival.' },
        { what: 'A customer disputes purchases that they made and received.', seen: 'The same address and phone appear on the delivery proof, claim after claim.', then: 'A fraud analyst checks the pattern before anybody says so to the customer.' },
        { what: 'A real theft is brushed off because the chip was used.', seen: 'The customer complains that the card never left a wallet that was stolen.', then: 'An analyst looks again for a stolen code or a taken-over phone.' }
      ],
      words: [
        ['Chargeback', 'A claim, through the card network, to get a card payment back from the merchant\'s bank.'],
        ['Reason code', 'The number that names the kind of complaint and decides what must be proven.'],
        ['Representment', 'The answer of the merchant\'s bank, contesting the claim with its own proof.'],
        ['First-party fraud', 'A customer denying a purchase that they did make.']
      ],
      real: [
        {
          who: 'Chartway Credit Union',
          year: '2026',
          went: 'well',
          did: 'This US credit union put software in place that takes in fraud disputes, tracks them and guides staff, and a research institute tested it in live use.',
          result: 'Giving the temporary credit fell from 20 minutes to near instant, the cost per claim by about 90% and write-offs by 72%.',
          by: 'Filene Research Institute, in a news release of April 2026',
          kind: 'study',
          url: 'https://www.cuinsight.com/press-release/new-research-finds-credit-unions-can-cut-per-claim-dispute-processing-costs-by-90-and-save-over-800k-in-one-year/'
        },
        {
          who: 'Bank of America',
          year: '2020 to 2022',
          went: 'badly',
          did: 'On prepaid cards that paid out unemployment benefits in 12 states, this American bank failed to properly investigate reports of unauthorized transactions, and wrongly froze or blocked accounts.',
          result: 'The banking supervisor fined it $125 million and ordered it to compensate the cardholders. The consumer protection agency fined it another $100 million.',
          by: 'US Office of the Comptroller of the Currency',
          kind: 'regulator',
          url: 'https://www.occ.gov/news-issuances/news-releases/2022/nr-occ-2022-84.html'
        }
      ]
    },

    loan_disbursement: {
      about: [
        'A business has signed for a loan and wants the money. Before any of it moves, loan operations checks that every condition of the approval is met and that the security is real, enters the loan into the core banking system and has a second officer release the funds.',
        'This is the last moment when the bank can still say no. Afterwards a missing signature or a charge on the wrong owner is discovered only when the borrower stops paying, and a mistyped rate bills the customer wrongly month after month.'
      ],
      hand: [
        'The approval lists what must be true first: insurance in force, accounts delivered, a guarantee signed. A condition waived on the phone does not count until it is written into the file.',
        'Signatures are compared with the list of who may sign for the company. A charge that is not registered in time may be worth nothing against other creditors.',
        'Amount, margin, reference rate, fees and every repayment date are typed from the signed agreement. A first payment date off by a month shifts the whole schedule.',
        'The second officer reads the screen against the paper, not against the first officer\'s notes. Late on a Friday this is where the queue forms.',
        'Money released cannot simply be called back. After the release the borrower gets the amount, the rate and the first due date in writing.'
      ],
      ai: [
        'It puts approval and agreement side by side and marks every difference, also small ones such as a changed notice period. It cannot tell whether both repeat the same mistake.',
        'Each condition is ticked only with the document that proves it. What has not arrived goes on a list for the relationship manager.',
        'Rate, fees and schedule are read from the signed text, not typed. The booking stays a draft that releases nothing.',
        'Originals, signatures and the property register are checked by the officer. A scan can look perfect and be signed by somebody who left the company.',
        'A different person approves and releases. No confidence score replaces the second pair of eyes on money going out.'
      ],
      example: {
        title: 'The bakery that did not own its bakery',
        start: 'Orrell Crumb, a bread maker, has signed a loan of €850,000 secured on its bakery building. On Monday, October 12, it asks for a first drawdown of €600,000 on Friday, because an oven supplier cancels the order if unpaid by Monday, October 19.',
        hand: [
          { at: 'Mon Oct 12, 09:00', who: 'sh_business', text: 'Asks for €600,000 on Friday, to the company account.', doc: 'Drawdown request' },
          { at: 'Tue Oct 13, 10:00', who: 'ops_loan', spent: 1.5, text: 'Takes the closing file and ticks the conditions against the approval.', doc: 'Loan closing file' },
          { at: 'Thu Oct 15, 14:00', who: 'ops_loan', spent: 1.5, text: 'Checks signatures and the property register: the building belongs to Rossiter Holdings, not to the bakery.', doc: 'Conditions precedent checklist' },
          { at: 'Mon Oct 19, 11:00', who: 'lending_rm', text: 'Brings the signed charge and board resolution of Rossiter Holdings.' },
          { at: '13:00', who: 'ops_loan', spent: 1, text: 'Files the charge and keys the loan.' },
          { at: '15:00', who: 'ops_loan', spent: 0.75, text: 'A second officer compares the booking with the signed documents.' },
          { at: 'Tue Oct 20, 09:30', who: 'ops_loan', spent: 0.25, text: 'The second officer releases €600,000 and confirms rate and first repayment.', doc: 'Drawdown confirmation' }
        ],
        ai: [
          { at: 'Mon Oct 12, 09:00', who: 'sh_business', text: 'Asks for €600,000 on Friday, to the company account.', doc: 'Drawdown request' },
          { at: '10:00', who: 'ai', text: 'Finds approval and agreement in line: both name a charge over the bakery building. Prepares the booking.' },
          { at: '14:00', who: 'ops_loan', spent: 1.25, text: 'Checks originals and the property register, and finds Rossiter Holdings as owner.' },
          { at: '15:30', who: 'ops_loan', spent: 0.5, text: 'Stops the release and asks for a charge signed by the owner.', doc: 'Conditions precedent checklist' },
          { at: 'Thu Oct 15, 16:00', who: 'lending_rm', text: 'Brings the signed charge and resolution; the lawyers file it.' },
          { at: 'Fri Oct 16, 11:00', who: 'ops_loan', spent: 0.75, text: 'A second officer approves the booking and releases the money.', doc: 'Disbursement instruction' },
          { at: '11:45', who: 'ai', text: 'Sends the confirmation and tells Treasury that €600,000 has left.', doc: 'Funding notice' }
        ],
        decision: 'No release until the owner of the building has pledged it. The Rossiter family runs both companies and meant no harm, but the bakery cannot pledge what it does not own. The approval and the agreement matched word for word, and both were wrong about the owner.',
        result: [
          ['Problem found', 'Thursday afternoon', 'Monday afternoon'],
          ['Money at the bakery', 'Tue Oct 20, past the deadline', 'Fri Oct 16, as asked']
        ]
      },
      wrong: [
        { what: 'A rate or margin is entered wrongly.', seen: 'The borrower checks an interest bill, or the annual review finds less income than the approval promised.', then: 'The booking is corrected, overcharged interest is repaid, and other loans keyed that week are checked.' },
        { what: 'Money goes out on a promise that the missing paper will follow.', seen: 'Weeks later the file still lacks it.', then: 'The relationship manager is chased, and until it arrives the loan is reported as an exception.' },
        { what: 'The software reads an amended clause from the old draft.', seen: 'The booked schedule does not match the signed copy at the second check.', then: 'The booking is rejected and the right version is put in the file.' }
      ],
      words: [
        ['Drawdown', 'Taking out all or part of a loan that has been agreed.'],
        ['Condition precedent', 'Something that must be in place before the bank has to pay out.'],
        ['Charge', 'The bank\'s registered right over property if the loan is not repaid.'],
        ['Core banking system', 'The system that holds every account and loan and calculates what is due.']
      ],
      real: [
        {
          who: 'JPMorgan Chase',
          year: '2017',
          went: 'well',
          did: 'This American bank put software to work on reading commercial loan agreements, a job that had taken lawyers and loan officers 360,000 hours a year.',
          result: 'It reviews documents in seconds. The bank says it has helped cut servicing mistakes, often caused by people misreading some of 12,000 new contracts a year.',
          by: 'Bloomberg News, reported by the ABA Journal in March 2017',
          kind: 'press',
          url: 'https://www.abajournal.com/news/article/jpmorgan_chase_uses_tech_to_save_360000_hours_of_annual_work_by_lawyers_and'
        },
        {
          who: 'Westpac',
          year: '2017 to 2019',
          went: 'badly',
          did: 'This Australian bank relied on manual processes to move home loans from interest-only payments to full repayments when the interest-only period ended. For many loans the switch did not happen.',
          result: 'About 40,000 customers were affected, and those not ahead of repayments paid excess interest. The bank had to repay them and has since automated the switch.',
          by: 'Westpac, reported by iTnews in July 2019',
          kind: 'press',
          url: 'https://www.itnews.com.au/news/westpac-automates-out-mortgage-bungle-that-fleeced-40k-customers-527902'
        }
      ]
    },

    trade_confirmation: {
      about: [
        'A dealer agrees a currency or money market deal by phone or screen. Treasury operations then has to show that both sides wrote down the same thing, pay on the right day to the right account, and check the next morning that the money moved as booked.',
        'The deal is agreed in seconds and can be worth millions. A wrong date means interest and fees, a wrong account may mean the money is gone, and a difference that somebody explains away can hide a deal that never existed.'
      ],
      hand: [
        'Bank counterparties send their version over the network within the hour. A small business customer may take until the afternoon to return a signed copy.',
        'The eye jumps over digits: 3.15 and 3.51 look alike at five o\'clock. The account to be paid is compared with the one on file.',
        'Every customer lays out a confirmation differently, and some bury the value date in a sentence. Keying it is where the second typing error enters.',
        'Each currency has its cut-off. A trade still unmatched then is either paid on trust or paid late.',
        'The nostro statement shows yesterday as the other bank saw it. Charges taken out on the way make a correct payment look short.',
        'A break is closed with a reason and a document. "Timing" without a date to check again is how one stays open for weeks.'
      ],
      ai: [
        'It turns a scanned or emailed confirmation into fields and shows the line each one came from. A figure it cannot read stays empty.',
        'Fixed rules, not a language model, decide what matches. A rate that differs in the last digit is a break, however likely a typing error seems.',
        'It looks through the deal ticket, earlier trades and messages, and proposes a cause. The proposal can sound routine when the matter is not.',
        'Changing anything in a booked trade or a payment account needs the officer, and a real dispute is settled by voice on a number already on file.',
        'A new rate, date or amount is the dealer\'s deal, so only the dealer can agree to it. The officer may not split the difference.'
      ],
      example: {
        title: 'Every figure matched',
        start: 'On Thursday, September 17, Orsolo Foods buys $1.2 million from Northquay, to be paid on Monday, September 21. A signed confirmation comes back by email. Date, rate and amount are exactly right. The account to receive the dollars is one Northquay has never paid.',
        hand: [
          { at: 'Thu Sep 17, 10:00', who: 'treasury_dealer', text: 'Books the Orsolo trade among the day\'s deals.', doc: 'Deal ticket' },
          { at: '10:30', who: 'treasury_ops', spent: 0.5, text: 'Sends the day\'s confirmations.', doc: 'Trade confirmation' },
          { at: '13:00', who: 'treasury_ops', spent: 0.75, text: 'Keys the emailed confirmations, Orsolo\'s among them, and compares them line by line.' },
          { at: '14:00', who: 'treasury_ops', spent: 0.5, text: 'Sees the new account and calls the finance director on the number in the file, who changed nothing.' },
          { at: '14:45', who: 'treasury_ops', spent: 0.5, text: 'Chases a deposit where the rates read 3.15 and 3.51.', doc: 'Confirmation mismatch query' },
          { at: '15:30', who: 'treasury_dealer', spent: 0.25, text: 'Plays back the call: 3.15 is right.' },
          { at: 'Fri Sep 18, 09:00', who: 'treasury_ops', spent: 0.5, text: 'Checks the nostro statement, closes both breaks and reports the false confirmation to the fraud team.', doc: 'Nostro statement' }
        ],
        ai: [
          { at: 'Thu Sep 17, 10:00', who: 'treasury_dealer', text: 'Books the Orsolo trade among the day\'s deals.', doc: 'Deal ticket' },
          { at: '13:00', who: 'ai', text: 'Reads Orsolo\'s emailed confirmation. The engine matches date, rate and amount and stops at the account.' },
          { at: '13:01', who: 'ai', text: 'Suggests updating the account on file: the letterhead and signature match earlier ones, so Orsolo probably changed banks.' },
          { at: '14:00', who: 'treasury_ops', spent: 0.5, text: 'Rejects that and calls the number on file. Orsolo\'s finance director changed nothing.' },
          { at: '14:45', who: 'treasury_ops', spent: 0.5, text: 'Asks the dealer about the deposit rate that reads 3.51.', doc: 'Confirmation mismatch query' },
          { at: '15:00', who: 'treasury_dealer', spent: 0.2, text: 'Confirms from the recorded call that 3.15 was agreed.' }
        ],
        decision: 'The dollars go on Monday to the account already on file, and the email is treated as an attempted fraud. A matching rate proves that the sender knew the trade, not who the sender is. Somebody had read Orsolo\'s mail. An account is changed only after a call that the bank makes itself.',
        result: [
          ['New account noticed', 'in the afternoon', 'at once, as a routine change'],
          ['Deposit rate settled', '15:30', '15:00']
        ]
      },
      wrong: [
        { what: 'A trade is paid on the wrong value date.', seen: 'The counterparty reports missing funds, or the statement shows money a day early.', then: 'The bank pays interest for the days lost and corrects the booking with the dealer.' },
        { what: 'A break is closed on the word of the person who booked the trade.', seen: 'It comes back under another reference, or a counterparty knows nothing about the deal.', then: 'Operations asks the other side directly and reports a pattern above the desk.' },
        { what: 'The reader takes the old value date from an amended confirmation.', seen: 'The engine reports a break that the paper does not show.', then: 'The officer opens the original and corrects the field.' }
      ],
      words: [
        ['Value date', 'The day on which the money has to be paid.'],
        ['Nostro statement', 'The account statement from a bank abroad that holds Northquay\'s foreign currency.'],
        ['Break', 'Two records that should agree and do not.'],
        ['Cut-off', 'The time after which a payment no longer goes out the same day.']
      ],
      real: [
        {
          who: 'UBS',
          year: '2011 to 2012',
          went: 'badly',
          did: 'In the London branch of this Swiss bank, a trader hid unauthorized positions behind false trades. Daily reconciliations showed some of the breaks, and a junior in operations accepted the trader\'s explanation without challenge.',
          result: 'The loss was $2.3 billion. The regulator fined the bank £29.7 million and found that operations had helped to clear breaks rather than question them.',
          by: 'Financial Services Authority, final notice of November 2012',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/publication/final-notices/ubs-ag.pdf'
        }
      ]
    },

    alco_pack: {
      about: [
        'Once a month the committee that steers the balance sheet asks: can the bank pay out what may be asked of it, and what happens to earnings if rates move? Treasury gathers balances and model results, explains what changed and puts hedging and funding proposals on the table.',
        'The answers set what Northquay pays savers, what it charges borrowers and how much risk it hedges. A ratio that is correct by the formula can still mislead, and a committee that sees only the number will act on it.'
      ],
      hand: [
        'Core system and treasury system cut the month differently. Until the totals agree with the ledger, nothing downstream can be trusted.',
        'The models run on assumptions, above all on how fast customers would withdraw. Results are pasted into spreadsheets, where one shifted row is hard to see.',
        'The committee asks why, not what. Finding the reason means drilling from a ratio to products and then to single large accounts.',
        'Charts come first, so the commentary and the hedging proposal are written last, when the least time is left.',
        'Finance reports from the ledger. Any figure in the pack that differs from theirs has to be traced before the pack goes out, not in the meeting.'
      ],
      ai: [
        'Each figure keeps a note of where it came from, and a total that does not match the ledger stops the run. It does not repair the difference.',
        'It names what moved a ratio and by how much. Why customers moved their money is not in the data.',
        'The draft reads smoothly whether or not the cause is understood, so every sentence about a cause counts as a guess until confirmed.',
        'How sticky a deposit is, is a judgment. The manager sets it, tries a harsher one and can overrule the model with a written reason.',
        'A hedge costs money today against something that may not happen. The Treasurer chooses what to propose and defends it in the room.'
      ],
      example: {
        title: 'The deposit that was only passing through',
        start: 'At the end of June, Northquay\'s liquidity coverage ratio stands at 138%, up from 129% a month before. Business deposits are up €150 million. On Thursday, July 2, Treasury starts the pack for the committee on Tuesday, July 14. The autumn savings campaign may be dropped.',
        hand: [
          { at: 'Thu Jul 2', who: 'treasury_analyst', spent: 6, text: 'Exports balances and ties them to the ledger extract.', doc: 'Balance sheet extract' },
          { at: 'Fri Jul 3', who: 'treasury_analyst', spent: 6, text: 'Runs the models and pastes the results into the spreadsheets.' },
          { at: 'Mon Jul 6', who: 'treasury_analyst', spent: 8, text: 'Traces the rise to one account: €150 million from Ravensby Packaging.', doc: 'Liquidity and rate risk report' },
          { at: 'Tue Jul 7', who: 'treasury_alm', spent: 7, text: 'Learns from Lending that the owners sold the company and will pay the money out on August 14, then rewrites.', doc: 'Hedging proposal' },
          { at: 'Wed Jul 8', who: 'treasury_analyst', spent: 3, text: 'Checks the totals against Finance and circulates the draft.' },
          { at: 'Thu Jul 9', who: 'treasury_head', text: 'Sends the pack to the CFO with both ratios.', doc: 'Committee pack' }
        ],
        ai: [
          { at: 'Thu Jul 2', who: 'ai', text: 'Loads balances and model output, ties them to the ledger and names business deposits as the driver.' },
          { at: 'Thu Jul 2', who: 'ai', text: 'Drafts the commentary: liquidity is stronger, so the autumn campaign can wait.' },
          { at: 'Fri Jul 3', who: 'treasury_alm', spent: 5, text: 'Opens the driver and finds that the whole rise is one account.' },
          { at: 'Mon Jul 6', who: 'treasury_alm', spent: 7, text: 'Asks the Head of Lending, then treats all €150 million as leaving. The ratio becomes 124%.' },
          { at: 'Tue Jul 7', who: 'treasury_head', spent: 4, text: 'Keeps the savings campaign among the proposals and strikes the paragraph about stronger liquidity.' },
          { at: 'Wed Jul 8', who: 'treasury_head', spent: 2, text: 'Approves the pack with both ratios and sends it on.', doc: 'Committee pack' }
        ],
        decision: 'The savings campaign goes ahead. By the standard formula the ratio really is 138%, because it assumes only part of a business deposit leaves. Here the owners had already named the day. Counted in full it is 124%, below May: the bank had not become safer, it had a visitor.',
        result: [
          ['Pack ready for the committee', 'Thursday, July 9', 'Wednesday, July 8'],
          ['Cause of the rise confirmed', 'Tuesday, July 7', 'Monday, July 6']
        ]
      },
      wrong: [
        { what: 'An assumption is changed because a limit would otherwise be broken.', seen: 'The ratio improves although no balance moved.', then: 'Changes to assumptions are listed in the pack with their effect, and the Chief Risk Officer can reject them.' },
        { what: 'A pasted range misses the newest rows.', seen: 'Finance\'s total differs from Treasury\'s on the last evening.', then: 'The models are rerun and the commentary that rested on them is rewritten.' },
        { what: 'The commentary gives a cause that nobody confirmed.', seen: 'A committee member asks which customers, and there is no answer.', then: 'The line is withdrawn and the question comes back next month with names and amounts.' }
      ],
      words: [
        ['Liquidity coverage ratio', 'Cash and sellable assets divided by what could flow out in 30 stressed days.'],
        ['Net interest income', 'Interest the bank earns minus interest it pays.'],
        ['Hedge', 'A contract, often a swap, that offsets a loss from moving rates.'],
        ['Funds transfer pricing', 'The internal price at which Treasury charges lending for money.']
      ],
      real: [
        {
          who: 'Silicon Valley Bank',
          year: '2017 to 2023',
          went: 'badly',
          did: 'This American bank broke its own long-term interest rate risk limits on and off from 2017. In April 2022 it changed its assumption about how long deposits stay, instead of reducing the risk, and removed hedges.',
          result: 'Rates rose, depositors left and the bank, with about $212 billion in assets, failed in March 2023. The supervisor blames the board and management first.',
          by: 'Federal Reserve, review of April 2023',
          kind: 'regulator',
          url: 'https://www.federalreserve.gov/publications/2023-April-SVB-Executive-Summary.htm'
        }
      ]
    },

    aml_alert: {
      about: [
        'The monitoring system compares every account with what was expected of it and raises an alert when money moves differently. An analyst gathers the history, decides whether there is an ordinary explanation, and either closes the alert with written reasons or sends it to an investigator.',
        'Most alerts are harmless, and that is the danger. After the twentieth innocent one of the day, the next looks innocent too. A closure nobody can follow is worth little to an examiner, and a missed pattern lets criminal money, or a victim\'s savings, pass through the bank.'
      ],
      hand: [
        'Several screens: the file from onboarding, each account, twelve months of movements. The alert says which rule fired, not why it matters.',
        'A file that says "salary account" and nothing else gives no yardstick. Stale profiles cause alerts that are nobody\'s fault and hide changes that matter.',
        'Names are spelled differently across sources, and news about somebody else with the same name has to be ruled out one hit at a time.',
        'Northquay gives five working days. "Unusual but probably fine" is not a decision: the activity is explained by something on file, or it goes up.',
        'The reason has to make sense to a stranger two years later: what was seen, what explains it, which document shows that.',
        'Each week the Financial Crime Manager rereads a share of the closed alerts. Spread over all alerts this is about five minutes each.'
      ],
      ai: [
        'It collects accounts, file, earlier cases and public sources in one bundle. What a teller heard across the counter is there only if somebody wrote it down.',
        'It measures the change against the customer\'s own past, not just a fixed threshold, and says how large it is.',
        'Every sentence of the summary links to its source, so a claim without support shows at once. The recommendation is a proposal.',
        'No alert closes on the machine\'s word. The analyst opens the sources, because a tidy summary can rest on the wrong pattern.',
        'An investigator decides what an escalated case really is, and the manager samples closures, those that agreed with the machine too.'
      ],
      example: {
        title: 'The mule who was nobody\'s accomplice',
        start: 'Odile Reyes is retired, and the account normally receives a pension of €1,350 a month. In the first week of November, two strangers pay in €14,800 and Odile sends €14,500 abroad within a day. On Monday, November 9, the monitoring system raises an alert.',
        hand: [
          { at: 'Mon Nov 9, 09:00', who: 'risk_aml', spent: 10, text: 'Opens the alert and pulls a year of quiet pension payments.', doc: 'Transaction monitoring alert' },
          { at: '09:10', who: 'risk_aml', spent: 5, text: 'Compares: eleven months\' pension arrived in one week.' },
          { at: '09:15', who: 'risk_aml', spent: 12, text: 'Searches senders and news, without a hit. A teller\'s note from October waits in another queue.' },
          { at: '09:27', who: 'risk_aml', spent: 5, text: 'Decides it is probably a sale of belongings, a one-off.' },
          { at: '09:32', who: 'risk_aml', spent: 8, text: 'Writes three lines and closes the alert.' },
          { at: 'Fri Nov 13, 15:00', who: 'risk_fc_mgr', spent: 5, text: 'Rereads it in the weekly sample, finds no evidence for any sale and sends it back.', doc: 'Alert quality feedback' }
        ],
        ai: [
          { at: 'Mon Nov 9, 09:00', who: 'ai', text: 'Assembles the history, both senders and a teller\'s note from October.', doc: 'Unusual activity referral' },
          { at: '09:01', who: 'ai', text: 'Recommends escalation: money in from strangers, out the next day, the pattern of a money mule. Suggests ending the relationship.' },
          { at: '09:20', who: 'risk_aml', spent: 9, text: 'Reads the note: Odile wanted to send savings to a sweetheart, met online, who claimed to work on an oil platform.' },
          { at: '09:29', who: 'risk_aml', text: 'Escalates, and writes that Odile looks like the target of a romance scam.', doc: 'Case escalation' },
          { at: '11:00', who: 'risk_sr_aml', spent: 6, text: 'Agrees, and has the fraud team see Odile today, without a word about money laundering.' }
        ],
        decision: 'Escalated, but not as the machine put it. The movements are those of a money mule, and Odile did pass the money on. The teller\'s note shows why: somebody is using a lonely customer. Ending the relationship would have left the scammer to find Odile another bank.',
        result: [
          ['Alert reaches an investigator', 'Friday or later', 'the same morning'],
          ['Odile is warned', 'not before November 13', 'November 9']
        ]
      },
      wrong: [
        { what: 'Alerts are closed with a stock sentence.', seen: 'The same words appear under customers who have nothing in common.', then: 'The manager sends them back and checks what else that analyst closed that week.' },
        { what: 'The customer learns that a report may follow.', seen: 'Somebody at the counter says why a payment is being questioned.', then: 'It is reported to the Head of Compliance, because warning a suspect can be a crime.' },
        { what: 'A rule fires constantly on harmless activity.', seen: 'Hundreds of closures with the same innocent explanation.', then: 'A change to the threshold is proposed, with what it could miss, and approved before it takes effect.' }
      ],
      words: [
        ['Alert', 'A flag from the monitoring system that activity does not fit what was expected.'],
        ['Money mule', 'Somebody who receives money and passes it on for criminals, knowingly or not.'],
        ['Adverse media', 'News that links a person or company to crime or other trouble.'],
        ['Escalate', 'To hand a case to somebody with more experience or authority.']
      ],
      real: [
        {
          who: 'HSBC',
          year: '2021 to 2024',
          went: 'well',
          did: 'This British bank built with Google an AI system that checks transactions for financial crime, piloted it in 2021 and now screens about 980 million transactions a month.',
          result: 'The bank says it finds two to four times more financial crime than before, with 60% fewer false positive cases, so less time goes on false leads.',
          by: 'HSBC, its Group Head of Financial Crime, June 2024',
          kind: 'company',
          url: 'https://www.hsbc.com/news-and-views/views/hsbc-views/harnessing-the-power-of-ai-to-fight-financial-crime'
        },
        {
          who: 'NatWest',
          year: '2012 to 2021',
          went: 'badly',
          did: 'This British bank took in about £365 million from a jewelry business, about £264 million of it in cash. Staff reported warning signs such as musty banknotes, and no proper action followed.',
          result: 'The bank pleaded guilty to three offenses under money laundering rules and was fined about £264.8 million.',
          by: 'UK Financial Conduct Authority, December 2021',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/natwest-fined-264.8million-anti-money-laundering-failures'
        }
      ]
    },

    sar_filing: {
      about: [
        'An investigator has looked and found no lawful explanation. The bank now has to say so to the Financial Intelligence Unit: who is involved, which money moved where and when, and why it looks like crime. The Head of Compliance, who is the money laundering reporting officer, decides and signs.',
        'A report is a lead for police, not a verdict, and the customer is not told. A late or muddled one helps nobody, and a bank that keeps explaining away what it sees can end up answering for it.'
      ],
      hand: [
        'Transfers are copied into a spreadsheet and arrows drawn between accounts. Money that leaves and comes back is easy to count twice.',
        'Statements, onboarding papers and old alerts sit in different systems. Whatever the report asserts has to be in the file.',
        'Who, what, when, where, why: in plain sentences that a detective without banking knowledge can follow. "Unusual activity" alone says nothing.',
        'Names, birth dates, account numbers and dates go into fixed fields. One mismatch with the narrative and the portal or the reader stumbles.',
        'At Northquay the report is due 30 days after escalation. The officer may also decide not to report, and records why.',
        'Blocking the account at once can warn the customer. Watching it, restricting it or ending the relationship is a choice of its own.'
      ],
      ai: [
        'The chart is built from booked transactions, so nothing is mistyped. Accounts at other banks appear only as far as the payments reveal them.',
        'Each sentence points to a record. A link proves that the record exists, not that the sentence reads it correctly.',
        'Fields are filled from the same data as the text and checked against the filing rules. A valid form can still tell a wrong story.',
        'The investigator opens the records behind every amount and rewrites what overstates. A guess about motive is cut or called a guess.',
        'Only the officer may send it. Suspecting a person of a crime, and living with that judgment, is not a task for software.'
      ],
      example: {
        title: 'The €210,000 that was counted twice',
        start: 'Ostwick Import sells kitchen equipment and expected about €40,000 a month. From June to September, far more arrives from private people and leaves for companies abroad. The case is escalated on Monday, October 5. On Monday, October 26, the investigator concludes that it cannot be explained.',
        hand: [
          { at: 'Mon Oct 26', who: 'risk_sr_aml', spent: 1.25, text: 'Rebuilds the flows and finds €620,000 from private people alone.' },
          { at: 'Tue Oct 27', who: 'risk_sr_aml', spent: 0.75, text: 'Collects statements, onboarding papers and two older alerts.' },
          { at: 'Wed Oct 28', who: 'risk_sr_aml', spent: 1, text: 'Writes the narrative and a recommendation to report.', doc: 'Investigation case file' },
          { at: 'Fri Oct 30', who: 'risk_sr_aml', spent: 0.5, text: 'Fills in the report form field by field.' },
          { at: 'Mon Nov 2', who: 'risk_head', spent: 0.25, text: 'Decides to report and files, two days before the deadline.', doc: 'Suspicious activity report' },
          { at: 'Mon Nov 2', who: 'risk_head', spent: 0.25, text: 'Orders outgoing payments to be held for review.', doc: 'Account restriction instruction' }
        ],
        ai: [
          { at: 'Mon Oct 26, 09:00', who: 'ai', text: 'Charts the flows, drafts the narrative and fills in the form: €830,000 received from private people.' },
          { at: '10:00', who: 'risk_sr_aml', spent: 1, text: 'Opens the records: €210,000 went to the firm\'s own savings account and came back. The true figure is €620,000.' },
          { at: '11:00', who: 'risk_sr_aml', text: 'Corrects figure and narrative and recommends reporting.', doc: 'Investigation case file' },
          { at: 'Tue Oct 27, 10:00', who: 'risk_head', spent: 0.25, text: 'Reads the file, signs and files the report.', doc: 'Suspicious activity report' },
          { at: '10:15', who: 'risk_head', spent: 0.25, text: 'Orders outgoing payments to be held for review.', doc: 'Account restriction instruction' }
        ],
        decision: 'Report, with €620,000. Even corrected, that is almost four times the €160,000 expected over four months, paid by people with no reason to buy commercial ovens. The wrong €830,000 would have handed police a figure that falls apart at first reading, although every line in it linked to a real booking.',
        result: [
          ['Report filed', 'Monday, November 2', 'Tuesday, October 27'],
          ['Days left to the deadline', '2', '8']
        ]
      },
      wrong: [
        { what: 'The narrative lists transactions and never says what is suspicious.', seen: 'The intelligence unit sends a request asking what the bank actually saw.', then: 'The investigator writes a supplement that states the pattern and why the known business does not explain it.' },
        { what: 'The deadline passes while the case is being polished.', seen: 'The dates in the case system show it, often first to an examiner.', then: 'The report goes at once, the delay is recorded and the queue is reviewed.' },
        { what: 'Tipping off: staff act in a way that gives the report away.', seen: 'The customer asks why a payment is stuck and hints at having been told.', then: 'The officer scripts what may be said and checks who saw the file.' }
      ],
      words: [
        ['Suspicious activity report', 'The confidential notice to the authorities that money may come from crime.'],
        ['MLRO', 'Money laundering reporting officer, who decides what the bank reports and answers for it.'],
        ['Narrative', 'The written story in the report: who, what, when, where and why.'],
        ['Tipping off', 'Letting a suspect know about a report, which is often an offense.']
      ],
      real: [
        {
          who: 'Capital One',
          year: '2008 to 2014',
          went: 'badly',
          did: 'This American bank served a group of check cashing businesses it knew to be high risk, despite warnings by regulators and criminal charges against some of them, with a weak process for investigating suspicious transactions.',
          result: 'It admitted willfully failing to file thousands of suspicious activity reports and was assessed a civil penalty of $390 million.',
          by: 'US Financial Crimes Enforcement Network, January 2021',
          kind: 'regulator',
          url: 'https://fincen.gov/news/news-releases/fincen-announces-390000000-enforcement-action-against-capital-one-national'
        }
      ]
    },

    kyc_review: {
      about: [
        'A bank has to keep knowing its customers after the account is open. A KYC analyst collects what is new about owners, directors and money, then decides whether the customer is still low, medium or high risk.',
        'The rating decides how closely every payment is watched. A file that was true three years ago can hide a new owner. With a backlog, the bank monitors companies that no longer exist in that form.'
      ],
      hand: [
        'The file holds what was true last time: passports since expired, an old registry extract. Marking what must be collected again takes about half an hour.',
        'Companies are owned by companies, sometimes three layers deep. A registry can lag behind a share transfer by months, so an unchanged extract proves little.',
        'A common surname returns a dozen hits. Each is cleared with a written reason, because an examiner may ask why an article was ignored.',
        'Twelve months of statements are totaled in a spreadsheet and held against what the customer announced. Only big differences get a second look.',
        'The analyst may not write to the customer directly, the relationship manager does. Answers take days or weeks, and half of them bring the wrong document.',
        'The write-up says why the rating stands or moves. A PEP or other high-risk customer stays only with a signature from the Head of Compliance.'
      ],
      ai: [
        'It fetches the newest extract and lists only the differences from the last review. What has been signed but not yet registered it cannot see.',
        'Every hit comes with its source and a note on why it does or does not match the person. Whether it is only a namesake is for the analyst to confirm.',
        'Incoming and outgoing money is set against the expected profile, and new large payers are named. A difference is a question to ask, not a finding of crime.',
        'The draft proposes a rating and lists what is missing. It is not allowed to fill a gap with a guess or to close the review.',
        'Where the money of a new owner comes from is judged from contracts and sale deeds. The analyst signs the rating, and the Head of Compliance approves high risk.'
      ],
      example: {
        title: 'The hospital contract and the quiet shareholder',
        start: 'Pellandry Produce, a fruit and vegetable wholesaler run by Noor Haddad, is due for its three-year review on Monday, March 2. It is rated medium risk and expected about €60,000 of incoming payments a month. The account now receives about €190,000.',
        hand: [
          { at: 'Mon Mar 2, 09:00', who: 'risk_kyc', spent: 0.5, text: 'Pulls the file. One passport has expired.' },
          { at: '09:30', who: 'risk_kyc', spent: 0.75, text: 'Fetches a new extract. Noor Haddad still owns 100 percent.' },
          { at: '10:15', who: 'risk_kyc', spent: 0.75, text: 'Screens the company and Haddad and clears 14 hits, all on other people.' },
          { at: '11:00', who: 'risk_kyc', spent: 1, text: 'Totals a year of statements: turnover has tripled, and Nils Pettibone, unknown to the file, sent €150,000 in January.' },
          { at: 'Tue Mar 3, 09:00', who: 'risk_kyc', spent: 0.5, text: 'Asks the relationship manager to find out what happened.', doc: 'KYC refresh request' },
          { at: 'Wed Mar 4, 10:00', who: 'lending_rm', text: 'Writes to Haddad for current ownership, directors and the reason for the growth.', doc: 'Information request letter' },
          { at: 'Fri Mar 13', who: 'sh_business', text: 'Sends a hospital supply contract and a shareholder register: Pettibone bought 30 percent in January.', doc: 'Updated ownership documents' },
          { at: 'Mon Mar 16, 09:00', who: 'risk_kyc', spent: 0.75, text: 'Screens Pettibone: married to a member of parliament, so a PEP.' },
          { at: '11:00', who: 'risk_kyc', spent: 0.5, text: 'Writes the review, proposes high risk and asks for approval to keep the customer.', doc: 'High risk approval request' },
          { at: 'Wed Mar 18, 14:00', who: 'risk_kyc', spent: 0.25, text: 'Records the approval and tells monitoring about the new rating.', doc: 'Risk rating change notice' }
        ],
        ai: [
          { at: 'Mon Mar 2, 09:00', who: 'ai', text: 'Registry unchanged. Reruns screening and clears 14 namesakes with reasons.' },
          { at: '09:05', who: 'ai', text: 'Shows turnover up from €60,000 to €190,000 a month and one €150,000 payment from Nils Pettibone, who is not on file.' },
          { at: '09:10', who: 'ai', text: 'Drafts the review and leaves the rating open: two gaps, the growth and the payer.' },
          { at: '09:40', who: 'risk_kyc', spent: 0.25, text: 'Reads the draft and sends both questions to the relationship manager.', doc: 'KYC refresh request' },
          { at: 'Fri Mar 13', who: 'sh_business', text: 'Sends the hospital contract and the register with a 30 percent shareholder.', doc: 'Updated ownership documents' },
          { at: 'Mon Mar 16, 09:00', who: 'ai', text: 'Screens Pettibone and reports a likely marriage to a member of parliament, with two sources.' },
          { at: '09:15', who: 'risk_kyc', spent: 1, text: 'Confirms the identity and traces the €150,000 to the sale of a haulage firm that Pettibone owned.' },
          { at: '10:30', who: 'risk_kyc', spent: 0.5, text: 'Sets the rating to high and asks for approval.', doc: 'High risk approval request' },
          { at: 'Wed Mar 18, 14:00', who: 'risk_kyc', spent: 0.25, text: 'Tells monitoring to watch the account as high risk.', doc: 'Risk rating change notice' }
        ],
        decision: 'Pellandry Produce stays a customer, rated high risk and reviewed every year. The contract explains the turnover. What moves the rating is a 30 percent owner married into parliament, of whom the registry showed nothing.',
        result: [
          ['Registry, screening and account activity checked', 'by midday', 'by 09:10'],
          ['High risk approved', 'Mar 18', 'Mar 18']
        ]
      },
      wrong: [
        { what: 'The review is closed on an extract that is out of date.', seen: 'A monitoring alert or an examiner turns up an owner the file never had.', then: 'It is reopened and every payment since the transfer is read again.' },
        { what: 'The customer does not answer.', seen: 'The review passes its due date with the same two questions open.', then: 'The relationship manager calls, new products are frozen, and as a last step the bank closes the account.' }
      ],
      words: [
        ['Beneficial owner', 'The human being at the end of a chain of owners, with more than 25 percent of it.'],
        ['PEP', 'A politically exposed person: holds a high public office, or is close family of one.'],
        ['Adverse media', 'News that links a customer or an owner to crime or misconduct.'],
        ['Source of wealth', 'How a person came to have their money, shown with documents.'],
        ['Expected activity', 'What the customer said would go through the account.']
      ],
      real: [
        {
          who: 'Santander UK',
          year: '2012 to 2017',
          went: 'badly',
          did: 'This British bank did not properly check what business customers said about themselves, or compare the money they had announced with the money that arrived.',
          result: 'One new translations business, expected to take in £5,000 a month, was receiving millions within six months. The bank was fined £107.7 million.',
          by: 'Financial Conduct Authority, December 2022',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/fca-fines-santander-uk-repeated-anti-money-laundering-failures'
        }
      ]
    },

    reg_reporting: {
      about: [
        'Every quarter the bank tells the regulator how much capital it holds against its risks and whether its cash would last through a run. Loan, treasury and finance systems that were not built to agree feed fixed templates.',
        'The regulator steers by what is filed. A wrong return can show a safe bank where there is a thin one. Found later, it means a restatement, a harder look at every other figure and sometimes a fine.'
      ],
      hand: [
        'Loans, deposits and exposures are pulled system by system, each with its own cut-off time. Credit and Treasury deliver on their own dates, and the last one sets the pace.',
        'Each balance is assigned to a template line by a mapping table in a spreadsheet. A product opened this quarter may not be in the table, and then it lands wherever the default points.',
        'The portal rules test whether cells add up and agree with each other. They are fixed one by one. A figure in the wrong line can pass them all.',
        'Totals are tied to the general ledger, difference by difference. This proves that no money is missing. It does not prove that each euro sits in the right line.',
        'The manager explains why each ratio moved. Good news gets fewer questions than bad news, although it deserves as many.',
        'The CFO signs as the accountable person. Questions from the regulator can come weeks later, when the spreadsheets are closed.'
      ],
      ai: [
        'The reporting platform still calculates every figure by fixed rules. The AI only sorts the errors by likely cause and changes no cell.',
        'It traces each movement to the accounts and products behind it. Who a depositor really is may stand only in the customer file.',
        'Breaks to the ledger are followed to single bookings, and a first commentary is drafted. A fluent sentence is not yet an explanation.',
        'The analyst corrects the source data and books each adjustment with a reason and its evidence.',
        'The reporting manager and the CFO read the returns and sign them. A tool cannot be accountable to a regulator.'
      ],
      example: {
        title: 'The liquidity ratio that looked too good',
        start: 'The third quarter returns are due on Thursday, November 12. Last quarter the liquidity coverage ratio was 138 percent: €1,140 million of liquid assets against €826 million of expected outflows. The first draft now says 171 percent.',
        hand: [
          { at: 'Thu Oct 1, 09:00', who: 'finance_reg', spent: 16, text: 'Starts extracting loans, deposits and exposures, spread over several days.' },
          { at: 'Tue Oct 6', who: 'treasury_analyst', text: 'Sends liquid assets and expected outflows.', doc: 'Liquidity data submission' },
          { at: 'Oct 12 to 14', who: 'finance_reg', spent: 24, text: 'Maps everything into the templates. A new call account type is missing from the table and defaults to retail.' },
          { at: 'Oct 19 to 20', who: 'finance_reg', spent: 12, text: 'Clears 230 validation errors one by one. None concerns the new accounts.' },
          { at: 'Oct 27 to 28', who: 'finance_reg', spent: 14, text: 'Reconciles every return to the ledger. It ties to the euro.' },
          { at: 'Tue Nov 3', who: 'finance_reg_mgr', spent: 6, text: 'Writes why the ratio rose 33 points and finds no reason that carries it.', doc: 'Movement commentary' },
          { at: 'Wed Nov 4', who: 'finance_reg', spent: 6, text: 'Traces €120 million to one holder, the Parvane money market fund. Such money may all leave at once. Corrects the ratio to 146 percent.', doc: 'Draft regulatory return' },
          { at: 'Mon Nov 9', who: 'finance_head', spent: 1, text: 'Reviews the adjustment and passes the pack to the CFO.', doc: 'Return sign-off pack' },
          { at: 'Wed Nov 11', who: 'cfo', text: 'Signs and files the return.', doc: 'Capital and liquidity return' },
          { at: 'Thu Nov 19', who: 'finance_reg', spent: 1, text: 'Answers a query on why the ratio rose, using the adjustment note.', doc: 'Regulator data query' }
        ],
        ai: [
          { at: 'Thu Oct 1, 09:00', who: 'finance_reg', spent: 14, text: 'Loads the extracts into the reporting platform and checks that they are complete.' },
          { at: 'Tue Oct 6', who: 'treasury_analyst', text: 'Sends the figures on liquid assets and outflows.', doc: 'Liquidity data submission' },
          { at: 'Oct 12 to 14', who: 'finance_reg', spent: 18, text: 'Maps the new items. The call account type still defaults to retail.' },
          { at: 'Wed Oct 14, 08:00', who: 'ai', text: 'Sorts 230 errors into 11 causes. Reports that deposits rose by one account of €120 million while outflows barely moved.' },
          { at: '09:00', who: 'finance_reg', spent: 10, text: 'Fixes the 11 causes at their source.' },
          { at: 'Oct 15 to 16', who: 'finance_reg', spent: 9, text: 'Opens the customer file: the holder is a money market fund. Books the adjustment to 146 percent with its reason.', doc: 'Draft regulatory return' },
          { at: 'Tue Oct 20', who: 'finance_reg_mgr', spent: 5, text: 'Reviews the drafted explanation and rewrites the part on deposits.', doc: 'Movement commentary' },
          { at: 'Tue Oct 27', who: 'finance_head', spent: 1, text: 'Passes the pack to the CFO.', doc: 'Return sign-off pack' },
          { at: 'Wed Nov 4', who: 'cfo', text: 'Signs and files, eight days early.', doc: 'Capital and liquidity return' },
          { at: 'Thu Nov 12', who: 'finance_reg', spent: 1, text: 'Answers the regulator\'s question on deposits.', doc: 'Regulator data query' }
        ],
        decision: 'The return goes out with 146 percent, not 171. A fund\'s deposit counts as money that can leave entirely, while a retail deposit is assumed to stay almost whole. The ratio did improve, by eight points instead of 33. The new account type gets a line of its own in the mapping table.',
        result: [
          ['Wrong line found', 'Nov 4', 'Oct 15'],
          ['Validation errors', '230 one at a time', '11 causes']
        ]
      },
      wrong: [
        { what: 'A new product is reported in the wrong line.', seen: 'A ratio moves further than the business did, or a regulator asks about it.', then: 'The return is corrected and resubmitted, and new product codes are blocked until someone has mapped them.' },
        { what: 'A source figure arrives late or changes after reconciliation.', seen: 'The return no longer ties to the ledger days before the deadline.', then: 'The analyst books a documented adjustment and Finance fixes the source for the next quarter.' }
      ],
      words: [
        ['Liquidity coverage ratio', 'Liquid assets divided by the cash expected to leave in 30 days of stress.'],
        ['Outflow rate', 'The share of a deposit that the rules assume will be withdrawn in a crisis.'],
        ['Risk-weighted assets', 'Loans and other assets, counted larger the riskier they are.'],
        ['Mapping table', 'The list that says which account belongs in which template line.']
      ],
      real: [
        {
          who: 'Standard Chartered Bank',
          year: '2018 to 2019',
          went: 'badly',
          did: 'This British bank reported a dollar liquidity measure to its regulator with weak controls and checks. One potential error was reported only after four months of internal investigation.',
          result: 'Five reporting errors between March 2018 and May 2019 left the regulator without a reliable view. The fine was £46.55 million.',
          by: 'Prudential Regulation Authority, December 2021',
          kind: 'regulator',
          url: 'https://www.bankofengland.co.uk/news/2021/december/pra-final-notice-to-standard-chartered-bank-dated-20-december-2021'
        }
      ]
    },

    month_end_close: {
      about: [
        'When the month ends, Finance has to show that every account in the books matches something real: a statement from another bank, a card settlement file, a list of loans. Accountants clear what does not match, post what has been earned or owed but not paid, and the controller locks the period.',
        'Management steers by these numbers, and so does the next regulatory return. An unmatched item is money that belongs to somebody, and the longer it waits, the harder it is to find out to whom.'
      ],
      hand: [
        'Each account is held against its counterpart, often in spreadsheets. Suspense accounts, where money waits until somebody knows where it goes, are the worst.',
        'Interest is earned daily and fees are billed late, so both are estimated. A supplier who has not sent the invoice still has to be in the month.',
        'Each open item needs an owner, an age and an explanation. Many answers sit with Payments, who are busy with that day\'s money.',
        'Credit reports which loans got worse. The provision moves with them, and a late rating can change the result after it has been reported.',
        'Differences to last month and budget are explained line by line. "Timing" is the easiest word to write and the least useful.',
        'The controller reads journals and variances and locks the month. After that, a correction shows up in the next one.'
      ],
      ai: [
        'Lines are matched one by one, and what is left is listed with its age. Two open items are not allowed to cancel each other into one small balance.',
        'Recurring journals come with the contract or invoice attached. A new kind of cost has no template and still needs an accountant.',
        'The draft names the bookings behind a variance. It cannot know that a contract was signed late or a price renegotiated.',
        'The accountant asks Payments what an item is, and approves each journal. Nothing posts by itself.',
        'How much to set aside for doubtful loans is a judgment about the future. The controller takes it and answers for it.'
      ],
      example: {
        title: 'A balance of almost nothing',
        start: 'On Tuesday, December 1, the November close begins. The card settlement suspense account shows a balance of €1,150. Balances under €5,000 are normally written off to fees without a search, and the accountant has about forty other accounts to get through.',
        hand: [
          { at: 'Dec 1 to 2', who: 'finance_acct', spent: 2, text: 'Reconciles nostro, settlement and internal accounts. Lists the €1,150 as small.', doc: 'Reconciliation break list' },
          { at: 'Wed Dec 2', who: 'finance_sr_acct', spent: 1, text: 'Calculates accruals, including November valuations, and asks Credit for the loan figures.', doc: 'Provision data request' },
          { at: 'Thu Dec 3', who: 'finance_trainee', spent: 0.5, text: 'Looks for paper behind the write-off and says: "I cannot find anything that connects these two."', doc: 'Journal support file' },
          { at: 'Fri Dec 4', who: 'finance_acct', spent: 1, text: 'Opens the balance: €212,400 sent twice to the card network, less €211,250 owed to Hotel Pemberlow and never paid.' },
          { at: 'Mon Dec 7, 09:00', who: 'lending_credit_mgr', text: 'Reports the loans whose risk changed.', doc: 'Credit loss provision input' },
          { at: '11:00', who: 'finance_sr_acct', spent: 0.5, text: 'Updates the loss provision.' },
          { at: '15:00', who: 'finance_sr_acct', spent: 0.5, text: 'Sends the correcting and accrual journals up for approval.', doc: 'Journal entry approval' },
          { at: 'Tue Dec 8', who: 'finance_head', spent: 0.5, text: 'Reviews variances and locks November.', doc: 'Monthly management accounts' }
        ],
        ai: [
          { at: 'Tue Dec 1, 07:00', who: 'ai', text: 'Matches 41,300 lines and leaves 37 breaks. The suspense account shows two open items: €212,400 out and €211,250 in.' },
          { at: '07:05', who: 'ai', text: 'Prepares the recurring accruals with support and drafts variance notes. It proposes no journal for the two items: nothing links them.' },
          { at: '09:00', who: 'finance_acct', spent: 1.5, text: 'Asks Payments. One is a double payment to the card network, the other money owed to Hotel Pemberlow.', doc: 'Reconciliation break list' },
          { at: 'Wed Dec 2', who: 'finance_sr_acct', spent: 1, text: 'Checks and approves the journals, with the correction.', doc: 'Journal entry approval' },
          { at: 'Thu Dec 3, 10:00', who: 'lending_credit_mgr', text: 'Sends the changed loan risks.', doc: 'Credit loss provision input' },
          { at: '15:00', who: 'finance_sr_acct', spent: 0.5, text: 'Updates the provision calculation.' },
          { at: 'Fri Dec 4', who: 'finance_head', spent: 1, text: 'Judges the provision, reads the variances and locks November.', doc: 'Monthly management accounts' }
        ],
        decision: 'Nothing is written off. Payments claims the €212,400 back from the card network and pays the hotel its €211,250. The two had nothing to do with each other and only happened to nearly cancel. From this close on, the threshold of €5,000 applies to each open item, not to the balance of an account.',
        result: [
          ['Double payment claimed back', 'Dec 4', 'Dec 1'],
          ['Period locked', 'Dec 8', 'Dec 4']
        ]
      },
      wrong: [
        { what: 'A break is carried from month to month.', seen: 'Its age on the list passes 90 days and nobody remembers the payment.', then: 'The controller gives it a named owner and a date, and what cannot be traced is provided for as a loss.' },
        { what: 'A journal is posted twice or with the wrong sign.', seen: 'A variance twice the size of the expected amount.', then: 'It is reversed with a second journal that names the first, and both stay visible.' }
      ],
      words: [
        ['Nostro account', 'The account the bank holds at another bank, usually in foreign currency.'],
        ['Suspense account', 'A holding place for money that cannot yet be booked where it belongs.'],
        ['Accrual', 'A cost or income booked in the month it arises, before any payment.'],
        ['Break', 'An entry on one side of a reconciliation with no partner on the other.']
      ],
      real: [
        {
          who: 'IndusInd Bank',
          year: '2025',
          went: 'badly',
          did: 'After a whistleblower complaint, this Indian bank had internal audit go through the entries booked under "other assets" and "other liabilities".',
          result: 'Audit found 5.95 billion rupees (595 crore) in other assets without substantiation. They had been set off against other liabilities in January 2025.',
          by: 'IndusInd Bank\'s stock exchange filing, reported by Outlook Business in May 2025',
          kind: 'press',
          url: 'https://www.outlookbusiness.com/news/indusind-bank-says-internal-audit-finds-rs-595-crore-unsubstantiated-balance-in-other-assets'
        }
      ]
    },

    service_desk: {
      about: [
        'An employee who cannot log in cannot serve anybody. The service desk takes the call or ticket, finds out who is asking, and resets, repairs or grants access. For access to banking systems it also collects the approvals that an auditor will ask to see.',
        'Every account is a key to money or to customer data. Too slow, and a new teller watches others work for days. Too generous, and one person can both start a payment and approve it, or a caller with a good story gets in.'
      ],
      hand: [
        'Half the requests are one line, such as "same as my colleague". The analyst has to turn that into named systems and roles.',
        'The staff record says who the person is and which job they hold. The role list says what that job may do. A phone call alone proves neither.',
        'Approvals go by email and are chased by email. A manager on leave stops the ticket.',
        'Each system has its own screen and its own group names. Copying a colleague is quick and copies every exception that colleague ever collected.',
        'The analyst confirms that the login works and attaches the emails. An approval that stays in an inbox does not exist for audit.'
      ],
      ai: [
        'The chat request is matched to a catalog entry. A wish that fits no entry goes to a person.',
        'Passwords and standard rights are handled only after identity is verified. A convincing voice or a manager\'s name is not verification.',
        'Each request for a yes, and each reminder, lands on the ticket. The agent itself cannot say yes.',
        'The system owner decides on privileged and core banking access, and may refuse what the manager asked for.',
        'The analyst takes broken hardware and whatever looks odd, such as a request that asks for more than the job needs.'
      ],
      example: {
        title: '"Same access as the one who left"',
        start: 'On Monday, August 3, a new teller starts at the branch. The branch manager writes at 08:40: give them the same access as the teller who left. A copy takes one minute. The old account holds eleven rights.',
        hand: [
          { at: 'Mon Aug 3, 08:40', who: 'branch_mgr', text: 'Asks for core banking access, the same as the previous teller.', doc: 'Access request' },
          { at: '10:15', who: 'tech_desk', spent: 3, text: 'Reads the ticket and opens the old account as a model.' },
          { at: '10:18', who: 'tech_desk', spent: 4, text: 'Compares it with the teller role: three rights go beyond it, one of them approving cash over €5,000.' },
          { at: '10:22', who: 'tech_desk', spent: 3, text: 'Asks by email for a security check of the three extra rights.', doc: 'Access approval request' },
          { at: 'Tue Aug 4, 11:00', who: 'tech_sec', text: 'Approves two and refuses the cash approval: a teller must not approve their own cash.', doc: 'Access approval' },
          { at: '11:30', who: 'tech_desk', spent: 8, text: 'Creates the accounts in five systems by hand.' },
          { at: '11:45', who: 'tech_desk', spent: 2, text: 'Confirms the login and saves the emails to the ticket.' }
        ],
        ai: [
          { at: 'Mon Aug 3, 08:40', who: 'branch_mgr', text: 'Asks in chat for the same access as the previous teller.', doc: 'Access request' },
          { at: '08:41', who: 'ai', text: 'Matches the request to "new teller" and grants the eight standard rights after verifying the teller.' },
          { at: '08:42', who: 'ai', text: 'Holds back three rights of the old account and notes that this account is still active.' },
          { at: '09:00', who: 'tech_desk', spent: 5, text: 'Checks why a departed teller can still log in, and closes the account.' },
          { at: '09:10', who: 'tech_desk', spent: 2, text: 'Sends the three rights to security with the branch manager\'s reasons.', doc: 'Access approval request' },
          { at: '10:30', who: 'tech_sec', text: 'Allows the card printer and the safe register, refuses the cash approval.', doc: 'Access approval' },
          { at: '10:35', who: 'tech_desk', spent: 1, text: 'Confirms to the branch and closes the ticket.' }
        ],
        decision: 'The new teller gets ten rights, not eleven. The eleventh, approving cash over €5,000, came from the weeks when the predecessor stood in as deputy and was never removed. With it, one person could have entered a withdrawal and approved it. The manager asked in good faith and got less than asked.',
        result: [
          ['Teller can serve customers', 'Aug 4, around noon', '08:41 the same day'],
          ['Old account closed', 'nobody looked', '09:00']
        ]
      },
      wrong: [
        { what: 'A caller who is not the employee gets a new password.', seen: 'A login from an unusual place, or the real employee finds themselves locked out.', then: 'The account is frozen, its sessions are ended and security checks what was opened. Resets then need MFA or a call back.' },
        { what: 'Rights pile up as people change jobs.', seen: 'In the yearly access review, or when audit finds one person holding two sides of a control.', then: 'The extra rights are removed and the role list is corrected.' }
      ],
      words: [
        ['Service catalog', 'The list of things IT hands out, each with its approver.'],
        ['Segregation of duties', 'Whoever starts a transaction may not be the one who approves it.'],
        ['Privileged access', 'Rights that can change systems or override their controls.'],
        ['MFA', 'A second proof at login, such as a code on a phone.']
      ],
      real: [
        {
          who: 'Bank of America',
          year: '2025',
          went: 'well',
          did: 'Staff at this American bank ask an internal assistant for help, first used widely for tasks such as resetting mobile passwords and activating devices.',
          result: 'More than 90% of employees use it, and calls into the IT service desk fell by more than 50%.',
          by: 'Bank of America, news release of April 2025 as reprinted by Financial IT',
          kind: 'company',
          url: 'https://financialit.net/node/64577'
        },
        {
          who: 'Clorox',
          year: '2023',
          went: 'badly',
          did: 'According to the lawsuit of this American company, its outsourced service desk, run by Cognizant, reset a password and login codes for a caller who posed as an employee, without checking who it was.',
          result: 'The intruder got into the network. Clorox sued for $380 million in 2025. Cognizant answers that it was hired for a narrow help desk job and did it reasonably.',
          by: 'The Register on the complaint, July 2025',
          kind: 'press',
          url: 'https://www.theregister.com/2025/07/23/lawsuit_clorox_vs_cognizant/'
        }
      ]
    },

    software_change: {
      about: [
        'A business team wants a banking system to do something new, or something is broken. Engineers design and write the change, prove that nothing else broke, describe the risk and the way back, and get several people to agree before it goes live in a fixed night window.',
        'A bank\'s systems move money all day and all night, and old code holds rules that nobody remembers writing. One bad release can stop salaries for millions, or quietly switch off a check against fraud.'
      ],
      hand: [
        'The request says what the business wants, rarely what else depends on it. The engineer finds that in old code and by asking who was there.',
        'Writing the change is often the short part. Unit tests check what the author thought of, and nothing the author did not.',
        'Old and new behavior are run side by side, and screenshots and logs are saved by hand as proof for the board and the auditors.',
        'The ticket asks what could go wrong and how to undo it. "Roll back" is easy to type and hard to do once money has moved.',
        'A peer, security and then the change board look at it. A late objection sends the change back to the start of the queue.',
        'Releases go out on Thursday nights. Someone watches the first real payments and knows whom to wake.'
      ],
      ai: [
        'The agent reads the code it was given and writes code and tests. Code in another repository stays invisible to it.',
        'The tests run on every version and their results attach themselves. Green means the tests passed, not that the change is safe.',
        'Risk, impact and rollback are drafted from the changed files. The draft can only rate the risks it has seen.',
        'The senior engineer asks what else reads this code, and whose name goes on the merge.',
        'People on the board decide whether the release goes into production and on which night, knowing what the drafted ticket left out.'
      ],
      example: {
        title: 'Fourteen green tests',
        start: 'On Monday, September 7, Operations asks to raise the limit for one instant payment by a business customer from €15,000 to €100,000, live by October 1. The limit is one setting in the payment code. The change looks like a morning\'s work.',
        hand: [
          { at: 'Mon Sep 7, 09:00', who: 'ops_head', text: 'Asks for the higher limit and gives the date.', doc: 'Change request' },
          { at: 'Tue Sep 8', who: 'tech_sr_eng', spent: 3, text: 'Designs it: change one setting, test the new limit.', doc: 'Technical design' },
          { at: 'Wed Sep 9', who: 'tech_eng', spent: 4, text: 'Writes the change and the unit tests and opens it for peer review.', doc: 'Pull request' },
          { at: 'Thu Sep 10', who: 'tech_eng', spent: 4, text: 'Runs the regression tests and collects screenshots and logs.' },
          { at: 'Fri Sep 11', who: 'tech_eng', spent: 0.5, text: 'Sends the change to security, since it touches payments.', doc: 'Security review request' },
          { at: 'Mon Sep 14', who: 'tech_sec', spent: 1, text: 'Finds that the fraud system reads the same setting: it holds only payments above it for a second look.' },
          { at: 'Tue Sep 15', who: 'tech_eng', spent: 1, text: 'Gives fraud its own setting at €15,000 and tests again.' },
          { at: 'Wed Sep 16', who: 'tech_mgr', spent: 1.5, text: 'Writes risk, impact, evidence and rollback. The change board approves.', doc: 'Change ticket' },
          { at: 'Thu Sep 17, 22:00', who: 'tech_eng', spent: 1, text: 'Releases and checks the first payments. Operations gets the notice.' }
        ],
        ai: [
          { at: 'Mon Sep 7, 09:00', who: 'ops_head', text: 'Requests a limit of €100,000.', doc: 'Change request' },
          { at: '09:30', who: 'ai', text: 'Changes the one setting and writes 14 tests. All pass. The draft ticket calls the risk low.' },
          { at: '11:00', who: 'tech_eng', spent: 1, text: 'Reads the agent\'s work and passes it on for review.', doc: 'Pull request' },
          { at: 'Tue Sep 8', who: 'tech_sr_eng', spent: 4, text: 'Asks who else reads the setting, searches the fraud code, which the agent never had, and finds the hold rule.' },
          { at: 'Wed Sep 9, 09:00', who: 'tech_eng', spent: 1.5, text: 'Has the agent separate the two settings and checks the new tests.' },
          { at: '11:00', who: 'tech_eng', spent: 0.5, text: 'Requests the security check.', doc: 'Security review request' },
          { at: '14:00', who: 'tech_sec', spent: 1, text: 'Confirms that payments above €15,000 are still held.' },
          { at: 'Thu Sep 10', who: 'tech_mgr', spent: 1, text: 'Raises the risk to high in the drafted ticket and takes it to the board.', doc: 'Change ticket' },
          { at: 'Thu Sep 17, 22:00', who: 'tech_eng', spent: 1, text: 'Releases in the window and watches the first large payment get held.' }
        ],
        decision: 'The limit goes up on September 17, but fraud keeps holding payments above €15,000. With one shared setting, a stolen login could have sent €99,000 without anybody looking. All tests passed because they asked whether the new limit worked, which it did.',
        result: [
          ['Hidden dependency found', 'Sep 14', 'Sep 8'],
          ['Live', 'Sep 17', 'Sep 17']
        ]
      },
      wrong: [
        { what: 'A release breaks something that was not tested.', seen: 'Error counts jump in the night, or customers call in the morning.', then: 'The on-call engineer decides between rolling back and fixing forward, and checks first that the old version can still read the new data.' },
        { what: 'The evidence describes a different version than the one released.', seen: 'At audit, when dates on logs and code do not match.', then: 'The pipeline is set to release only the exact build that was tested.' }
      ],
      words: [
        ['Regression test', 'A test that what worked before still works after the change.'],
        ['Rollback', 'Putting the previous version back when a release goes wrong.'],
        ['Change advisory board', 'The group that agrees or refuses what goes into live systems.'],
        ['Repository', 'The store that holds the code of a system and its history.']
      ],
      real: [
        {
          who: 'Morgan Stanley',
          year: '2025',
          went: 'well',
          did: 'This American bank built a tool that turns old code into plain English descriptions, from which developers write the new version themselves.',
          result: 'In five months it worked through nine million lines and saved roughly 280,000 developer hours, by the bank\'s own count.',
          by: 'Morgan Stanley\'s technology head in The Wall Street Journal, reported by Entrepreneur in 2025',
          kind: 'press',
          url: 'https://www.entrepreneur.com/business-news/morgan-stanley-builds-ai-tool-that-fixes-major-coding-issue/492697'
        },
        {
          who: 'Royal Bank of Scotland',
          year: '2012',
          went: 'badly',
          did: 'This British bank upgraded the software that updated accounts overnight, then uninstalled the upgrade without testing what that would do. The two versions did not fit.',
          result: 'Over 6.5 million customers were affected for several weeks. The regulators fined the banks of the group £42 million and £14 million.',
          by: 'Financial Conduct Authority, November 2014',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/fca-fines-rbs-natwest-and-ulster-bank-ltd-42m-for-it-failures'
        }
      ]
    },

    board_pack: {
      about: [
        'Four times a year the board and its risk committee get one document: results, capital, risks against the limits they set, audit findings and the actions still open. The executive office collects the parts from every department, makes them agree and says what matters.',
        'Directors see the bank a few days each quarter and mostly through these pages. If a limit is broken and the pack does not say so clearly, the people who answer for the bank cannot act on it.'
      ],
      hand: [
        'A request goes to every department with a date. The figures are due when the departments are busiest closing the quarter.',
        'Papers arrive late and in different shapes. Two teams often use one name for two different numbers.',
        'Each indicator is set beside its limit. The definition behind a limit sits in old minutes, not in the table.',
        'Tables are pasted in and reformatted. A figure corrected at the source stays wrong in the copy.',
        'The summary is written and sent round. Each reader softens a sentence or adds a paragraph.',
        'Comments are merged by hand, versions multiply, and the final pack leaves close to the meeting.'
      ],
      ai: [
        'Results, ratios and indicators arrive straight from finance, risk and treasury, each with the system and time it was taken.',
        'Breaches and mismatches are marked. Which of two definitions the board meant when it set a limit, the software cannot decide.',
        'The first summary is written from the figures. It weighs what is in the data, not what a director asked about last time.',
        'The draft is raw material. Executives decide what the board must hear first, including what nobody likes to report.',
        'A promised paper that nobody uploaded leaves no figure to flag. The Company Secretary checks against the agenda before anything goes out.'
      ],
      example: {
        title: 'Two arrears figures, one limit',
        start: 'On Thursday, October 29, three weeks before the November 19 meeting, the request for the third quarter pack goes out. The board\'s limit for loans more than 90 days overdue is 2.5 percent of a €4,200 million loan book. Finance will report 1.9 percent. Risk will report 2.6.',
        hand: [
          { at: 'Thu Oct 29', who: 'exec_ea', spent: 2, text: 'Asks each department for figures and commentary by November 6.', doc: 'Board paper request' },
          { at: 'Oct 29 to Nov 6', who: 'exec_audit', spent: 6, text: 'Writes up audit findings and overdue actions.', doc: 'Internal audit report' },
          { at: 'Fri Nov 6', who: 'exec_strategy', spent: 6, text: 'Compares margin and loan growth with five banks.', doc: 'Peer bank comparison' },
          { at: 'Fri Nov 6, 15:00', who: 'exec_cos', spent: 3, text: 'Updates the open actions from the last meeting.', doc: 'Board action tracker' },
          { at: 'Mon Nov 9', who: 'exec_cosec', spent: 8, text: 'Chases two late papers. Finance says 1.9 percent in arrears, Risk says 2.6.' },
          { at: 'Tue Nov 10', who: 'exec_cosec', spent: 6, text: 'Finds in the minutes that the limit counts restructured loans: €29.4 million on top of €79.8 million.' },
          { at: 'Nov 11 to 12', who: 'exec_cosec', spent: 10, text: 'Copies every table into one pack and reformats it.' },
          { at: 'Fri Nov 13', who: 'exec_cos', spent: 5, text: 'Writes the summary. Finance argues for leading with 1.9.' },
          { at: 'Mon Nov 16', who: 'exec_cosec', spent: 1, text: 'Sends the CEO the assembled pack.', doc: 'Draft board pack' },
          { at: 'Tue Nov 17', who: 'exec_cosec', spent: 3, text: 'Merges the comments and issues the pack with the breach on page one.' }
        ],
        ai: [
          { at: 'Thu Oct 29', who: 'exec_ea', spent: 1, text: 'Asks departments for commentary only, since figures are now pulled.', doc: 'Board paper request' },
          { at: 'Fri Nov 6, 09:00', who: 'ai', text: 'Pulls the figures and flags 1.9 against 2.6 percent, one below the limit and one above. Drafts a summary showing both.' },
          { at: '10:00', who: 'exec_audit', spent: 3, text: 'Checks the drafted audit section.', doc: 'Internal audit report' },
          { at: '14:00', who: 'exec_strategy', spent: 2, text: 'Checks the peer figures.', doc: 'Peer bank comparison' },
          { at: '16:00', who: 'exec_cos', spent: 1, text: 'Confirms the open actions.', doc: 'Board action tracker' },
          { at: 'Mon Nov 9, 09:00', who: 'exec_cosec', spent: 3, text: 'Reads the old minutes: the limit includes restructured loans, so 2.6 is the figure that counts.' },
          { at: '13:00', who: 'exec_cos', spent: 5, text: 'Rewrites the summary and puts the breach first, with both figures and why they differ.' },
          { at: 'Tue Nov 10', who: 'exec_cosec', spent: 1, text: 'Sends the draft to the CEO.', doc: 'Draft board pack' },
          { at: 'Thu Nov 12', who: 'exec_cosec', spent: 4, text: 'Checks that every paper and action is in and issues the pack.' }
        ],
        decision: 'The board is told of a breach: 2.6 percent against a limit of 2.5. Finance\'s 1.9 is correct for its own purpose, but it leaves out restructured loans, and the board set its limit with them in. Both figures are shown, with the difference of €29.4 million, and a plan to get back under.',
        result: [
          ['Mismatch noticed', 'Nov 9', 'Nov 6'],
          ['Directors have the pack before the meeting', '2 days', '7 days']
        ]
      },
      wrong: [
        { what: 'A breach is buried in an appendix or described as a trend.', seen: 'A director finds it during the meeting, or an examiner reading the minutes does.', then: 'Every breach goes on the first page with who is fixing it and by when.' },
        { what: 'The pack grows every quarter and nobody removes anything.', seen: 'Hundreds of pages, and questions only about the first ten.', then: 'The committee chair and the Company Secretary cut papers that have led to no question or decision.' }
      ],
      words: [
        ['Risk appetite', 'The limits the board sets for how much risk the bank may take.'],
        ['Arrears', 'Payments on a loan that are overdue.'],
        ['Restructured loan', 'A loan whose terms were eased because the borrower could not pay as agreed.'],
        ['Company Secretary', 'The officer who runs the board\'s papers, minutes and formal duties.']
      ],
      real: [
        {
          who: 'Commonwealth Bank of Australia',
          year: '2018',
          went: 'badly',
          did: 'The board of this Australian bank got a risk report taken up largely by regulatory matters, with very limited detail on the risk profile, and no figures on customer complaints.',
          result: 'An inquiry found inadequate oversight by the board of non-financial risks. The regulator added 1 billion Australian dollars to the capital the bank must hold.',
          by: 'Australian Prudential Regulation Authority, inquiry report and news release of 2018',
          kind: 'regulator',
          url: ['https://www.apra.gov.au/news-and-publications/apra-releases-cba-prudential-inquiry-final-report-and-accepts-enforceable', 'https://www.apra.gov.au/sites/default/files/CBA-Prudential-Inquiry_Final-Report_30042018.pdf']
        }
      ]
    },

    supervisory_request: {
      about: [
        'After an inspection, or out of the blue, the banking regulator writes with a list of questions and a date. The Company Secretary splits it up, the departments find the policies, minutes and figures, and the CRO and CEO sign answers that the bank is then held to.',
        'The regulator keeps every earlier letter and reads the new one beside them. An answer that sounds good but clashes with what was promised last year, or with what the files show, turns one question into a finding about honesty.'
      ],
      hand: [
        'Each question gets an owner and an internal date well ahead of the real one. A question with two owners is answered by neither.',
        'Evidence sits in shared drives, committee minutes and inboxes. The last signed version of a policy is not always the one people send.',
        'Owners answer from their own area. Somebody has to lay the answers beside earlier letters, and that somebody needs to know the letters exist.',
        'Every statement points to a numbered document in the index. A sentence without one is an opinion.',
        'Legal, risk and executives read in turn. The temptation is to round a weak answer into a confident one.',
        'The letter goes out before the date, and every "we will" in it becomes a tracked commitment with an owner.'
      ],
      ai: [
        'The letter is cut into single questions, each matched to an owner and to what the bank answered before.',
        'Passages are cited by page. A citation shows what a document says, not whether people did it.',
        'A draft is written, and clashes with earlier letters are marked. It may not smooth a clash away.',
        'Each head opens the real records behind the draft and puts their own name to what is true.',
        'The CRO and the CEO decide what to admit and what to promise, and sign.'
      ],
      example: {
        title: 'The promise in last year\'s letter',
        start: 'On Monday, June 1, the regulator sends twelve questions, due Monday, June 22. Question 7 asks whether reviews of high-risk customers are up to date. In 2025 the bank wrote that no such review would again run more than 30 days late.',
        hand: [
          { at: 'Mon Jun 1', who: 'sh_regulator', text: 'Sends twelve questions with a date.', doc: 'Supervisory information request' },
          { at: 'Mon Jun 1, 10:00', who: 'exec_cosec', spent: 2, text: 'Logs the request, splits it and assigns owners.' },
          { at: 'Mon Jun 1, 14:00', who: 'exec_cosec', spent: 1, text: 'Requests proof for question 7 from Compliance.', doc: 'Regulatory evidence request' },
          { at: 'Mon Jun 8', who: 'risk_head', spent: 4, text: 'Sends the policy and a monthly report showing no overdue reviews.', doc: 'Evidence pack' },
          { at: 'Tue Jun 9', who: 'exec_cosec', spent: 6, text: 'Searches old files and finds the 2025 promise.' },
          { at: 'Thu Jun 11', who: 'exec_cosec', spent: 3, text: 'Asks how the report counts. A review counts as on time once it is opened. 43 of 610 are unfinished and past 30 days.' },
          { at: 'Fri Jun 12', who: 'exec_cosec', spent: 4, text: 'Drafts the letter with the 43 in it.', doc: 'Draft regulator response' },
          { at: 'Tue Jun 16', who: 'cro', spent: 2, text: 'Adds the plan: all 43 finished by August 31, and the report changed.', doc: 'Remediation action plan' },
          { at: 'Thu Jun 18', who: 'ceo', spent: 1, text: 'Signs under the last answer.', doc: 'Regulator response letter' },
          { at: 'Fri Jun 19', who: 'exec_cosec', spent: 1, text: 'Confirms receipt and logs the two commitments.' }
        ],
        ai: [
          { at: 'Mon Jun 1', who: 'sh_regulator', text: 'Sends the twelve questions.', doc: 'Supervisory information request' },
          { at: 'Mon Jun 1, 10:00', who: 'ai', text: 'Splits them, finds the evidence and drafts. It flags that the 2025 promise needs proof and that the report shows zero overdue.' },
          { at: 'Mon Jun 1, 11:00', who: 'exec_cosec', spent: 0.5, text: 'Asks Compliance to confirm from the files themselves.', doc: 'Regulatory evidence request' },
          { at: 'Wed Jun 3', who: 'risk_head', spent: 4, text: 'Tests the report against the case system: opened reviews count as done. 43 are more than 30 days late.', doc: 'Evidence pack' },
          { at: 'Thu Jun 4', who: 'exec_cosec', spent: 3.5, text: 'Rewrites question 7 and checks the other eleven.' },
          { at: 'Fri Jun 5', who: 'exec_cosec', spent: 0.5, text: 'Hands the checked letter to the CRO.', doc: 'Draft regulator response' },
          { at: 'Mon Jun 8', who: 'cro', spent: 2, text: 'Sets the plan and the date of August 31.', doc: 'Remediation action plan' },
          { at: 'Wed Jun 10', who: 'ceo', spent: 1, text: 'Reads question 7 twice and signs.', doc: 'Regulator response letter' },
          { at: 'Thu Jun 11', who: 'exec_cosec', spent: 0.5, text: 'Sends it and logs both commitments.' }
        ],
        decision: 'The letter says that 43 of 610 high-risk reviews are more than 30 days late, that the 2025 promise was not kept, and how this will be put right by August 31. "Reviews are up to date" would have matched the monthly report. It would not have matched the files, which examiners can open.',
        result: [
          ['True count known', 'Jun 11', 'Jun 3'],
          ['Letter signed', 'Jun 18', 'Jun 10']
        ]
      },
      wrong: [
        { what: 'An answer contradicts an earlier submission.', seen: 'The regulator quotes both letters side by side.', then: 'The bank corrects the record in writing, says which statement holds and why the other was made.' },
        { what: 'A commitment is made and forgotten.', seen: 'At the next inspection, when the examiners ask for the proof.', then: 'Every promise goes on a tracker, and Internal Audit tests whether it was kept.' }
      ],
      words: [
        ['Supervisor', 'The authority that licenses the bank and checks how it is run.'],
        ['Finding', 'A fault the regulator records, which the bank must fix.'],
        ['Evidence index', 'The numbered list of documents that back each answer.'],
        ['Commitment', 'Something the bank has promised the regulator, with a date.']
      ],
      real: [
        {
          who: 'Deutsche Bank',
          year: '2015',
          went: 'badly',
          did: 'During an investigation into benchmark rates, this German bank gave the British regulator a formal confirmation that controls were adequate, when there were none, and took over two years to produce recordings.',
          result: 'The fine was £227 million, made larger because the bank misled the regulator.',
          by: 'Financial Conduct Authority, April 2015',
          kind: 'regulator',
          url: 'https://www.fca.org.uk/news/press-releases/deutsche-bank-fined-%C2%A3227-million-financial-conduct-authority-libor-and-euribor'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
