/* Northquay Bank: per-role extras. What each person says when the player shadows them, what is on their
   screen, what the position earns in Portugal and how many hours a week current AI could take off them.
   Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['bank'] = {
    roles: {
      ceo: {
        salary: [170000, 250000],
        about: 'I answer to the board and the regulator for Northquay: how much risk we take, what we pay savers and whether our capital holds.',
        day: [
          'I start with the risk appetite dashboard and the net interest margin forecast, looking for anything amber.',
          'Mid-morning is the executive committee or a one-on-one, most often with the CFO on the capital plan.',
          'After lunch I edit the draft board pack the Company Secretary sent me, or prepare for the regulator.',
          'I close the day signing: a response letter to the regulator, a savings rate decision, tomorrow\'s papers.'
        ],
        pain: 'Every paper reaches me long and late, so I read sixty pages at night to find the two numbers that changed.',
        tools: ['Board portal', 'Risk appetite dashboard', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'A two-page brief before each board and regulator meeting, built from the pack and past letters' }
      },
      cbo: {
        salary: [115000, 175000],
        about: 'I run the customer side of the bank, the branches and the lending teams, and I decide what we charge for loans and mortgages.',
        day: [
          'I open the commercial loan pipeline and the deposit growth by branch against the plan.',
          'Then pricing: the Head of Lending and I set mortgage rates, and I rule on pricing exception requests.',
          'Most afternoons I am out, at a branch watching an account being opened or with a business customer.',
          'Back at my desk I call the owners whose working capital facilities come up for renewal.'
        ],
        pain: 'A pricing exception request reaches me as a bare margin, and I ask three people for the customer\'s history before I can say yes.',
        tools: ['nCino loan pipeline', 'Branch deposit dashboard', 'Outlook', 'Excel'],
        ai: { hours: 5, first: 'Pricing exception requests that arrive with the customer\'s whole relationship and its profitability' }
      },
      cfo: {
        salary: [120000, 180000],
        about: 'I am accountable for the bank\'s capital, liquidity and results, and I sign every return that goes to the regulator.',
        day: [
          'My day begins on the morning liquidity call, where the Treasurer walks me through the coverage ratio.',
          'Then the Financial Controller brings the management accounts and we go through the variances.',
          'Once a month I chair the asset and liability committee and decide on the hedging proposal.',
          'At quarter end I read the return sign-off pack line by line before I sign and we submit.'
        ],
        pain: 'My team spends the quarter rebuilding the returns and the last day explaining them, so I sign movements I had an hour to question.',
        tools: ['Regnology Reporting Hub', 'Workday Adaptive Planning', 'Excel', 'Board portal'],
        ai: { hours: 6, first: 'Movement commentary on the returns and management accounts, ready days before I sign' }
      },
      cro: {
        salary: [110000, 170000],
        about: 'I am the bank\'s second opinion: I approve the largest credits, set the limits and tell the board where we could lose money.',
        day: [
          'I read the credit committee papers first, because a borrower is waiting on each one.',
          'Then the watchlist report: which loans slipped, which covenants broke and what the plan is.',
          'Afternoons belong to financial crime with the MLRO: monitoring rules, customer exits, the alert backlog.',
          'I finish on the risk appetite report for the board or a draft response to the regulator.'
        ],
        pain: 'A credit paper runs forty pages, and I hunt through all of them for the policy exceptions that are the reason it came to me.',
        tools: ['nCino credit approvals', 'Risk appetite dashboard', 'Board portal', 'Outlook'],
        ai: { hours: 7, first: 'Credit papers and watchlist reports with every policy exception and limit breach on page one' }
      },
      coo: {
        salary: [100000, 155000],
        about: 'I keep the bank running day to day: payments leave on time, calls get answered and mistakes are caught before customers see them.',
        day: [
          'First thing I check the payments dashboard: how many items sit in repair and how near the cut-off is.',
          'Then contact center wait times with the Head of Customer Contact, especially after a card outage.',
          'Around midday the Head of Operations and I go through the operational loss log.',
          'Afternoons go to suppliers such as the card processor, and to the complaints root cause report.'
        ],
        pain: 'I learn why something broke from a monthly report, weeks after the calls and the losses, and every team counts it differently.',
        tools: ['Payments operations dashboard', 'Contact center wallboard', 'Operational loss log in Excel', 'Teams'],
        ai: { hours: 5, first: 'A daily exceptions digest joining repair queues, wait times, complaints and operational losses' }
      },
      cio: {
        salary: [105000, 160000],
        about: 'I own the bank\'s systems and their security, and I decide what goes live, when, and which AI agents may act without a person.',
        day: [
          'I read last night\'s incident reports before anything else, the payment gateway first.',
          'Then the change tickets waiting for my approval: risk, test evidence, rollback plan.',
          'Midday is the core banking upgrade plan with the Head of Engineering and the engineering managers.',
          'I end on governance: the cyber risk report for the board, and requests to give an AI agent more rights.'
        ],
        pain: 'I approve changes from tickets written in a rush, so I chase engineers for test evidence the ticket should already contain.',
        tools: ['ServiceNow change and incident queue', 'Availability dashboard', 'Outlook', 'Teams'],
        ai: { hours: 6, first: 'Change tickets checked for complete test evidence and a rollback plan before they reach me' }
      },
      branch_head: {
        salary: [75000, 110000],
        about: 'I run the branch network: I set its targets and opening hours, and I approve what is above a branch manager\'s authority.',
        day: [
          'I look at deposit balances per branch against the plan and at yesterday\'s account opening times.',
          'Then a call with the branch managers about queues, staffing and mystery shopper scores.',
          'I clear the approvals waiting for me, mostly fee refunds above branch authority.',
          'Once a month I read each account opening quality report and choose the branches I will visit.'
        ],
        pain: 'Each branch sends its quality report as its own spreadsheet, so comparing four branches costs me an afternoon of copying.',
        tools: ['Branch performance dashboard', 'Temenos core banking', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'One network view of opening times, file errors and deposits built from the branch reports' }
      },
      branch_mgr: {
        salary: [38000, 55000],
        about: 'I run one branch: I open the vault, approve what is above my team\'s limits and check that every new account file is complete.',
        day: [
          'We open with the morning huddle: yesterday\'s queue times, today\'s appointments, referrals.',
          'Then a teller and I count the vault together and I sign it off under dual control.',
          'Through the day I approve large cash withdrawals and sit down with customers who are upset.',
          'Before closing I go through the day\'s account opening files as the second pair of eyes.'
        ],
        pain: 'I check every new account file page by page for a missing identity document, and nearly all of them are fine.',
        tools: ['Temenos core banking', 'Account opening files', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'A pre-check of each account opening file that shows me only the ones with a gap' }
      },
      branch_biz: {
        salary: [28000, 42000],
        about: 'I bring companies into the bank: I work out who really owns them, build the due diligence file and set up who may sign.',
        day: [
          'I check which documents came in overnight for my open business account applications.',
          'Then I draw ownership charts from registry extracts and shareholder registers, to find who holds over 25%.',
          'After lunch I write missing document requests and call directors for a recent proof of address.',
          'When Compliance approves a file I set up the signatory mandate and the payment limits.'
        ],
        pain: 'I chase the same company four or five times for documents, and good customers give up before their first payment.',
        tools: ['Fenergo CLM', 'Company registry portal', 'Temenos core banking', 'Outlook'],
        ai: { hours: 11, first: 'Registry data fetched, the ownership chart drawn and missing documents requested for me' }
      },
      branch_sr_banker: {
        salary: [25000, 36000],
        about: 'I sit with customers at the big moments, mostly a first mortgage, and I decide when a file is ready to go to Lending.',
        day: [
          'My mornings are appointments: first-time buyers who want fixed and variable rates explained.',
          'Between them I go through pay stubs and bank statements to see what each customer can afford.',
          'In the afternoon I put the mortgage files together and send them to the mortgage processor.',
          'I keep the last half hour for our trainee and the account opening checklist.'
        ],
        pain: 'I add up income from pay stubs and statements by hand, and a week later the processor does the same sums again.',
        tools: ['ICE Encompass', 'Temenos core banking', 'Affordability calculator', 'Outlook'],
        ai: { hours: 7, first: 'Income and outgoings read from pay stubs and statements straight into the application' }
      },
      branch_banker: {
        salary: [18500, 26000],
        about: 'I open accounts for new customers: I check who they are, ask where their money comes from and get them a card and the app.',
        day: [
          'From opening time I take walk-ins and appointments, most of them for a new current account.',
          'For each one I scan the passport and a utility bill, then type the details into the core system.',
          'I ask the source of funds questions and refer anything higher risk to a KYC analyst.',
          'At the end of the day I order the cards and hand my account opening files to the branch manager.'
        ],
        pain: 'I retype what is printed on the passport while the customer sits across the desk for forty minutes.',
        tools: ['Temenos core banking', 'Onboarding system', 'Sanctions and PEP screening', 'Document scanner'],
        ai: { hours: 9, first: 'Reading the identity document, filling in the application and screening the name' }
      },
      branch_teller: {
        salary: [15500, 20500],
        about: 'I handle the cash at the counter: deposits, withdrawals and payments, and I answer for my drawer down to the cent.',
        day: [
          'I count my float into the drawer before the doors open.',
          'All morning it is deposits and withdrawals, and I check each signature against the mandate.',
          'A few times a day I key an international payment for a customer standing at my counter.',
          'At closing I balance my drawer and report any cash deposit that looked unusual.'
        ],
        pain: 'For an international payment I copy a long account number from a handwritten form while the line behind the customer grows.',
        tools: ['Temenos teller screen', 'Cash counting machine', 'Signature mandate viewer'],
        ai: { hours: 3, first: 'Handwritten payment forms read into the system and signatures compared with the mandate' }
      },
      branch_trainee: {
        salary: [13500, 16000],
        about: 'I am in my first months at the branch: I greet customers, check forms for the bankers and learn how an account is opened.',
        day: [
          'In the morning I stand by the entrance and send each customer to the right counter.',
          'Then I sit beside a personal banker during an account opening and follow the checklist.',
          'After lunch I go through the day\'s application forms looking for missing signatures.',
          'When the branch is quiet I study the customer due diligence policy for my certification exam.'
        ],
        pain: 'I turn the pages of thirty application forms a day to find the one box somebody forgot to sign.',
        tools: ['Account opening checklist', 'Queue tablet', 'Temenos core banking'],
        ai: { hours: 10, first: 'Checking application forms for missing signatures and empty fields' }
      },
      contact_head: {
        salary: [62000, 90000],
        about: 'I answer for every call, chat and complaint: how long customers wait, how we treat them and what the AI agent may resolve alone.',
        day: [
          'Yesterday\'s service level comes first: how many callers waited over two minutes, and why.',
          'Then redress approvals from the complaints handlers, anything above their limit.',
          'Midday I plan staffing with the workforce analyst for the next peak, such as the tax deadline.',
          'Toward month end I write the complaints root cause report and take it to the COO.'
        ],
        pain: 'I build the root cause report by reading case notes one at a time, because every handler words the cause differently.',
        tools: ['Salesforce Financial Services Cloud', 'Glia reporting', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Complaint causes classified the same way on every case and rolled into the monthly report' }
      },
      contact_tl: {
        salary: [26000, 36000],
        about: 'I lead a team of advisors on the floor: I move people to where the queue is, coach them and take the calls that ask for a manager.',
        day: [
          'I run the shift handover briefing: what broke overnight and what customers will call about.',
          'All day I watch the queue and move advisors between chat and phones as it builds.',
          'In the calmer hours I listen to recorded calls for the weekly quality score and coach on the bad ones.',
          'Before I leave I check that every complaint logged today got its acknowledgment.'
        ],
        pain: 'I can listen to five calls per advisor a week out of hundreds, so my coaching depends on which five I happened to pick.',
        tools: ['Glia supervisor console', 'Call recordings', 'Quality scorecard in Excel', 'Teams'],
        ai: { hours: 9, first: 'Every call and chat scored against the checklist, with the ones worth coaching flagged' }
      },
      contact_sr: {
        salary: [20000, 27000],
        about: 'I take the contacts other advisors cannot finish: bereavements, frozen accounts, missing salaries and powers of attorney.',
        day: [
          'I pick up the escalated contacts left for me and read each advisor\'s notes on what was tried.',
          'Mornings are long calls, such as a family closing the accounts of someone who died.',
          'I ask Payment Investigations where a missing salary is and call the customer back with the answer.',
          'Later I review transcripts where the AI agent handed over to a person, and I coach the trainee.'
        ],
        pain: 'Before I can help anyone I piece their story together from four screens and three people\'s notes.',
        tools: ['Salesforce Financial Services Cloud', 'Glia Banker', 'Temenos core banking', 'Outlook'],
        ai: { hours: 6, first: 'A summary of the customer\'s history and what was already tried, ready when I pick up' }
      },
      contact_advisor: {
        salary: [14000, 19000],
        about: 'I answer the phones and chats about cards, payments and logins: I fix what I can on the spot and pass on what I cannot.',
        day: [
          'I log in to the queue at the start of my shift and the calls come one after another.',
          'Each one starts with security questions, then I look the customer up across three or four screens.',
          'I block lost cards, reset online banking access and log card disputes for the back office.',
          'After every call I type the notes and pick the contact reason before the next one rings.'
        ],
        pain: 'Most of my calls are the same few requests, and I still verify, look up and write notes by hand for each one.',
        tools: ['Glia Banker', 'Temenos core banking', 'Card management system', 'Salesforce Financial Services Cloud'],
        ai: { hours: 14, first: 'Balance, card block, PIN and payment status requests, and the notes after every call' }
      },
      contact_complaints: {
        salary: [22000, 31000],
        about: 'I investigate complaints and decide them: whether the bank got it wrong, what we owe the customer and how we say it.',
        day: [
          'I open the new complaint cases and check each one\'s deadline for the acknowledgment.',
          'Most of the morning I build timelines from call recordings, letters and the account history.',
          'Where a branch was involved I send an evidence request to the branch manager and wait.',
          'After lunch I decide, calculate any refund with interest and write the final response letter.'
        ],
        pain: 'For one timeline I pull recordings, letters and transactions out of separate systems before I can judge anything.',
        tools: ['Salesforce Financial Services Cloud', 'Call recordings', 'Temenos core banking', 'Word'],
        ai: { hours: 8, first: 'The evidence timeline for each complaint and a first draft of the final response letter' }
      },
      contact_quality: {
        salary: [20000, 29000],
        about: 'I work out how many advisors we need in every half hour, build the rota and measure how good our answers are.',
        day: [
          'I compare yesterday\'s call volume with my forecast and correct the rest of the week.',
          'Then the rota: shifts, breaks and vacation days for every advisor, redone whenever someone is out sick.',
          'In the afternoon I score a sample of chats against the quality checklist.',
          'At month end I count contact reasons for the top ten report to the Head of Customer Contact.'
        ],
        pain: 'My forecast and rota live in two huge spreadsheets, and one advisor calling in sick means rebuilding the day by hand.',
        tools: ['Forecast and rota workbook in Excel', 'Glia reporting', 'Quality checklist', 'Teams'],
        ai: { hours: 15, first: 'Half-hour volume forecasts and a rota that rebuilds itself when someone is out' }
      },
      contact_trainee: {
        salary: [13000, 15000],
        about: 'I am training to be an advisor: I answer the simple chats and listen to how the seniors handle the hard calls.',
        day: [
          'I start with a second headset next to a senior advisor, listening in on live calls.',
          'Then I practice caller verification in the training system until I stop missing steps.',
          'After lunch I take simple chats on my own: balances, card questions, where to find a statement.',
          'Between chats I read the vulnerable customer policy and ask my senior about the parts I did not get.'
        ],
        pain: 'I answer the same balance and card questions all afternoon, pasting the reply from the knowledge base each time.',
        tools: ['Glia chat console', 'Training system', 'Knowledge base'],
        ai: { hours: 11, first: 'Simple balance and card questions in chat, answered without an advisor' }
      },
      lending_head: {
        salary: [82000, 120000],
        about: 'I am responsible for everything Northquay lends: which deals we chase, how we price them and how fast a mortgage gets its offer.',
        day: [
          'I open with the mortgage turnaround stand-up and the count of files past our 10-day target.',
          'Then the loan pipeline review with the relationship managers, deal by deal.',
          'When the Treasurer changes the internal funding rate I rework our loan pricing the same day.',
          'On committee days I present the large property loans and defend our real estate concentration.'
        ],
        pain: 'The pipeline forecast Treasury needs from me is typed up from each relationship manager\'s own list and is stale on arrival.',
        tools: ['nCino loan pipeline', 'Mortgage turnaround report', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'The lending pipeline forecast and concentration report compiled from live deal data' }
      },
      lending_credit_mgr: {
        salary: [48000, 70000],
        about: 'I approve loans inside my authority, send the larger ones to committee and keep the watchlist of borrowers that worry us.',
        day: [
          'I read the credit memos that arrived overnight and send back the ones with a weak cash flow case.',
          'Then I check a batch of mortgage decisions for exceptions to policy.',
          'Once a week I chair the watchlist review and write the watchlist report for the CRO.',
          'At quarter end I send credit risk data to regulatory reporting and provision inputs to Finance.'
        ],
        pain: 'I read every memo end to end to find the two assumptions that matter, and a healthy annual review takes me as long as a bad one.',
        tools: ['nCino credit approvals', 'Moody\'s Lending Suite', 'Watchlist tracker in Excel', 'Outlook'],
        ai: { hours: 9, first: 'Memos and annual reviews pre-read against credit policy, with exceptions and weak assumptions marked' }
      },
      lending_rm: {
        salary: [36000, 56000],
        about: 'I look after business customers and bring in their loans: I know the owners, shape the deal and negotiate margin and covenants.',
        day: [
          'I am usually out in the morning, walking a customer\'s factory before a loan request.',
          'Back at my desk I collect three years of financial statements and write the credit request.',
          'Then come the questions from Compliance: what explains these payments, who owns this company now.',
          'I end with calls: an account overdrawn for days, a facility offer letter to present to the owners.'
        ],
        pain: 'Credit, KYC and Loan Operations each ask me for the same documents, so I spend my week forwarding files instead of seeing customers.',
        tools: ['nCino customer and deal record', 'Outlook', 'Temenos core banking', 'Excel'],
        ai: { hours: 8, first: 'One shared document request per customer and first drafts of deal summaries and letters' }
      },
      lending_analyst: {
        salary: [24000, 36000],
        about: 'I work out whether a business can repay: I spread its accounts, test the downside and write the credit memo with my recommendation.',
        day: [
          'I start by spreading a borrower\'s three years of statements into the rating model, line by line.',
          'Then ratios, debt service cover and a downside case for the loan the relationship manager proposes.',
          'After lunch I write the credit memo: industry, owners, collateral, risk rating and covenants.',
          'The rest of the day is annual reviews, testing each covenant against the facility agreement.'
        ],
        pain: 'I spend more hours typing balance sheets and assembling the memo than thinking about whether the deal is any good.',
        tools: ['nCino spreading and credit memo', 'Moody\'s Lending Suite', 'Excel', 'Word'],
        ai: { hours: 18, first: 'Spreading the financial statements and drafting the credit memo and annual review for me to test' }
      },
      lending_mtg_uw: {
        salary: [30000, 43000],
        about: 'I decide whether we lend on a home: I judge affordability, the valuation and anything in the file that does not add up.',
        day: [
          'I take the oldest files first and read income, outgoings and the credit report against policy.',
          'Self-employed applicants take longest, because I rebuild their income from tax returns.',
          'When a valuation report arrives I set it against the purchase price and the loan to value.',
          'I approve, decline or write the underwriting conditions list for the processor to clear.'
        ],
        pain: 'I rebuild a self-employed income from two years of tax returns and bank statements, page after page, before I can judge it.',
        tools: ['ICE Encompass', 'Credit bureau reports', 'Valuation reports', 'Mortgage lending policy'],
        ai: { hours: 10, first: 'Income calculated from the documents and routine conditions listed before I open the file' }
      },
      lending_processor: {
        salary: [18500, 25500],
        about: 'I carry each mortgage from application to offer: I check the documents, order the valuation and clear the conditions.',
        day: [
          'I open the mortgage files that came in from the branches and check every document is there.',
          'I retype income and outgoings from pay stubs and bank statements, then order the valuation.',
          'Much of the afternoon is chasing customers for a missing tax return or a newer statement.',
          'Once the conditions list is cleared I send the mortgage offer and book the signing.'
        ],
        pain: 'One missing page restarts the wait, and I only find it after checking forty documents line by line.',
        tools: ['ICE Encompass', 'Appraiser panel portal', 'Outlook', 'Document checklist in Excel'],
        ai: { hours: 13, first: 'Sorting and reading documents as they arrive and asking the customer for what is missing' }
      },
      lending_grad: {
        salary: [18000, 23000],
        about: 'I am a graduate on the credit team: I key company accounts into the spreading template and build the tables for the memos.',
        day: [
          'I key a borrower\'s balance sheet and income statement into the spreading template.',
          'Then I build the peer comparison table for whichever credit memo my analyst is writing.',
          'After quarter end I update the covenant tracker for every borrower.',
          'On committee days I sit at the back of the credit committee and take the notes.'
        ],
        pain: 'A set of accounts is two hundred lines typed from a scanned PDF, and one slipped digit throws off every ratio.',
        tools: ['Spreading template in Excel', 'nCino', 'Covenant tracker', 'Company accounts database'],
        ai: { hours: 17, first: 'Keying balance sheets into the spreading template, with each figure traced to its page' }
      },
      ops_head: {
        salary: [65000, 95000],
        about: 'I run the back office: payments, investigations, card disputes and loan booking. Every error here costs real money.',
        day: [
          'I lead the daily operations stand-up: queues, staffing and anything close to a deadline.',
          'Then I look at the straight-through rate for outgoing payments and what fell into repair.',
          'I approve goodwill refunds on delayed payments and check no chargeback deadline was missed.',
          'Each week I review the operational loss log with the COO and send change requests to Technology.'
        ],
        pain: 'I find out a deadline is at risk by asking each team at the stand-up, because nothing shows all the queues in one place.',
        tools: ['Operations queue dashboard', 'Temenos core banking', 'Operational loss log in Excel', 'Outlook'],
        ai: { hours: 7, first: 'One live view of every queue, with the items about to miss a cut-off or network deadline' }
      },
      ops_pay_mgr: {
        salary: [38000, 54000],
        about: 'I manage the payments team and I am the second approver on large payments, so nothing big leaves without my release.',
        day: [
          'I size the repair queue first and spread it across the officers on shift.',
          'Through the day I release large payments as second approver, each one checked against its instruction.',
          'Before the cut-off I phone the correspondent bank if an urgent payment needs a later deadline.',
          'I end on the aged open items in the suspense account and on coaching.'
        ],
        pain: 'To release a payment I reopen the original instruction and compare it field by field, dozens of times a day.',
        tools: ['Payment system release queue', 'Swift messaging', 'Suspense account report', 'Teams'],
        ai: { hours: 6, first: 'Each large payment compared with its instruction field by field before I approve it' }
      },
      ops_invest: {
        salary: [26000, 37000],
        about: 'I find payments that went missing, arrived late or reached the wrong account, and I get the money back where I can.',
        day: [
          'I read the payment queries that came in overnight from other banks and from the contact center.',
          'For each case I pull the payment and its messages from the payment system and the Swift archive.',
          'I write to the next bank in the chain and chase the ones that have gone quiet for days.',
          'Late in the day I send recall requests and tell the contact center where each payment is.'
        ],
        pain: 'Every query arrives as free text, so I read it, find the payment and type the reply, then wait days for the next bank.',
        tools: ['Pega Smart Investigate', 'Swift messaging and archive', 'Payment system', 'Outlook'],
        ai: { hours: 12, first: 'Reading each query, assembling the payment trail and drafting the reply to the other bank' }
      },
      ops_pay: {
        salary: [18000, 25000],
        about: 'I make sure payments leave and arrive correctly: I repair the ones that fail, key the paper ones and release the batches.',
        day: [
          'I begin in the repair queue, fixing payments with an invalid IBAN or a missing detail.',
          'I key paper payment instructions and set up standing orders from signed mandates.',
          'I check payments the sanctions filter stopped and return money sent to closed accounts.',
          'The whole day builds to the cut-off, when the afternoon batch has to be released on time.'
        ],
        pain: 'Most repairs are the same few mistakes, and I fix each one by looking up the right detail and retyping it.',
        tools: ['Payment system repair queue', 'Sanctions screening filter', 'Temenos core banking', 'Swift messaging'],
        ai: { hours: 11, first: 'Repairs of common payment errors, and paper instructions and mandates read into the system' }
      },
      ops_disputes: {
        salary: [19000, 26500],
        about: 'I handle disputed card payments: I decide on the temporary credit, pick the reason code and file the chargeback in time.',
        day: [
          'First I sort my cases by network deadline, because a missed date means the bank absorbs the loss.',
          'For each new dispute I check the transaction data and whether the customer has claimed before.',
          'I find the reason code in the network rulebook and file the chargeback in the portal.',
          'In the afternoon I read merchants\' representments and write the decision letters.'
        ],
        pain: 'I look things up in the same thick rulebook for every case, then retype the claim into the network portal.',
        tools: ['Visa Resolve Online and Mastercom', 'Dispute case tracker', 'Card management system', 'Network rulebooks'],
        ai: { hours: 13, first: 'Choosing the reason code, filing the chargeback with its evidence and tracking the deadlines' }
      },
      ops_loan: {
        salary: [21000, 30000],
        about: 'I turn an approved loan into money in the borrower\'s account, but only once every condition and signature is in place.',
        day: [
          'I open each new loan closing file and check the signed agreement against the credit approval.',
          'I work down the conditions precedent checklist and tell the relationship manager what is missing.',
          'Then I key the loan into the core system: rate, fees and the full repayment schedule.',
          'After a colleague checks my booking I send the disbursement instruction and the funding notice.'
        ],
        pain: 'I compare a sixty-page agreement with the approval clause by clause, and one mistyped rate becomes a loss.',
        tools: ['Temenos core banking', 'nCino loan closing file', 'Land registry portal', 'Outlook'],
        ai: { hours: 10, first: 'The signed agreement compared with the credit approval and the booking prepared from it' }
      },
      ops_recon: {
        salary: [19500, 27000],
        about: 'I prove that what our ledger says matches what other banks say we hold, and I chase every line that does not.',
        day: [
          'Each morning I match the nostro statements to the ledger, starting with the dollar account.',
          'Then I work the unmatched items, oldest first, asking Payments or Treasury what each one is.',
          'I clear duplicates from the suspense account once I have proof of what happened.',
          'By late afternoon the daily list of reconciliation breaks goes to my manager.'
        ],
        pain: 'Thousands of lines match and a handful do not, and I find the cause of each break by searching three systems by hand.',
        tools: ['SmartStream reconciliations', 'Nostro statements', 'General ledger', 'Excel'],
        ai: { hours: 14, first: 'Each break investigated, with its likely cause and the correcting entry proposed' }
      },
      treasury_head: {
        salary: [85000, 125000],
        about: 'I fund the bank: I decide how we hold our liquidity, how much rate risk we hedge and what lending must pay for its money.',
        day: [
          'I read the liquidity coverage ratio before the morning liquidity call and set the day\'s funding.',
          'After the dealing desk briefing I approve any large placement with another bank.',
          'When markets move I reset the internal funding rate and send the update to the Head of Lending.',
          'Before each committee I write the hedging and funding proposals that go to the CFO in the pack.'
        ],
        pain: 'The committee pack reaches me the day before the meeting, so I write proposals on numbers I have had no time to test.',
        tools: ['Murex MX.3', 'Liquidity dashboard', 'Market data terminal', 'Excel'],
        ai: { hours: 5, first: 'The movement explanations in the committee pack, drafted early enough for me to challenge' }
      },
      treasury_alm: {
        salary: [55000, 80000],
        about: 'I model the balance sheet: what a rate move or a run on deposits would do to us, and which hedge would protect the margin.',
        day: [
          'I rerun the rate and liquidity models on last night\'s balances and look at what moved.',
          'Then stress cases for the Treasurer, such as a deposit outflow or a one point rate rise.',
          'I review the behavior assumptions for savings balances with the liquidity analysts.',
          'Near committee I draft the hedging proposal for the fixed-rate mortgage book.'
        ],
        pain: 'Every model run ends as numbers pasted between spreadsheets, and explaining why a ratio moved takes longer than the run.',
        tools: ['FIS Balance Sheet Manager', 'Murex MX.3', 'Excel models', 'PowerPoint'],
        ai: { hours: 8, first: 'Plain-language explanations of what drove each change in the ratios and in net interest income' }
      },
      treasury_dealer: {
        salary: [42000, 68000],
        about: 'I trade for the bank and its customers: currencies, overnight money and swaps, inside the limits the Treasurer sets.',
        day: [
          'I am at the desk before the market briefing, checking our positions and the overnight news.',
          'Customers call for prices all morning, say a forward rate for an import payment.',
          'I check the counterparty limit, deal, and book it so Treasury Operations gets the deal ticket.',
          'Before the cut-off I cover the dollar position and place surplus cash overnight.'
        ],
        pain: 'After every trade I take my eyes off the market to key the deal, and a typo comes back as a mismatch query.',
        tools: ['Murex MX.3', 'Market data terminal', 'Dealer chat and phone', 'Counterparty limit monitor'],
        ai: { hours: 4, first: 'Deals booked from the chat or call, with the counterparty limit already checked' }
      },
      treasury_analyst: {
        salary: [26000, 38000],
        about: 'I tell the Treasurer every morning how much cash the bank has and needs, and I calculate the liquidity coverage ratio.',
        day: [
          'I build today\'s cash position from account balances, funding notices and expected flows.',
          'I calculate the liquidity coverage ratio and check the liquid asset buffer against our limit.',
          'Then next week\'s forecast: loan drawdowns from the pipeline, deposits that mature.',
          'In committee weeks I update the charts and the liquidity and rate risk report for the pack.'
        ],
        pain: 'I rebuild the cash position every morning by exporting from four systems into one spreadsheet before the liquidity call.',
        tools: ['Cash position workbook in Excel', 'Murex MX.3', 'Temenos core banking', 'Regnology Risk Hub'],
        ai: { hours: 12, first: 'The daily cash position and coverage ratio assembled from source systems before I arrive' }
      },
      treasury_ops: {
        salary: [21500, 30500],
        about: 'I make sure every trade the dealers do is confirmed, matched and settled to the right account on the right day.',
        day: [
          'I start with last night\'s nostro statements and check that yesterday\'s trades settled.',
          'As deal tickets arrive I send our confirmation and compare it with the counterparty\'s version.',
          'Customers send theirs as PDFs and emails, so I read them and key the terms.',
          'Before the cut-off I chase whatever is unmatched and send settlement instructions to Payments.'
        ],
        pain: 'Three or four breaks eat most of my day, and for each I read both confirmations line by line to spot the difference.',
        tools: ['Murex MX.3', 'Swift messaging', 'Nostro statements', 'Outlook'],
        ai: { hours: 9, first: 'Reading emailed and PDF confirmations and finding the likely cause of each break' }
      },
      treasury_grad: {
        salary: [18500, 23500],
        about: 'I am the graduate on the desk: I prepare the numbers for the morning briefing and check yesterday\'s deals against the blotter.',
        day: [
          'I am in early to update the yield curve sheet before the dealing desk market briefing.',
          'Then I reconcile yesterday\'s deals in the treasury system against the dealer blotter.',
          'For the committee I compare our deposit rates with what each competitor is offering.',
          'In the afternoon a liquidity analyst shows me how the coverage ratio is calculated.'
        ],
        pain: 'I copy rates from screens and websites into the same spreadsheet cells every morning, in the same order.',
        tools: ['Yield curve sheet in Excel', 'Market data terminal', 'Murex MX.3', 'Competitor rate table'],
        ai: { hours: 13, first: 'The yield curve sheet and the competitor deposit rate table filled in for me' }
      },
      risk_head: {
        salary: [80000, 115000],
        about: 'I am the money laundering reporting officer: I decide what we report as suspicious and which customers we will not keep.',
        day: [
          'I read the investigation case files waiting for my decision, nearest filing deadline first.',
          'I sign the suspicious activity reports and file them with the Financial Intelligence Unit.',
          'Midday is the financial crime case conference, then high risk customers who need my approval.',
          'The rest goes to the regulator: evidence packs, the alert backlog, the annual risk report.'
        ],
        pain: 'I rebuild each case in my head from a long file before I can decide, and the filing deadline is running while I read.',
        tools: ['NICE Actimize X-Sight cases', 'FIU filing portal', 'Fenergo CLM', 'Outlook'],
        ai: { hours: 7, first: 'Case files that open with a sourced summary and the flow of funds already charted' }
      },
      risk_fc_mgr: {
        salary: [45000, 66000],
        about: 'I run the alert, KYC and fraud teams: I spread the backlog, check the quality of closed alerts and tune the monitoring rules.',
        day: [
          'I open with the alert backlog review: what is aged, who is overloaded, what I reassign.',
          'Then I read a sample of yesterday\'s closed alerts and send back the weak rationales.',
          'After lunch I look for monitoring rules whose alerts are rarely useful and propose changes.',
          'I finish by approving the closure of complex investigations.'
        ],
        pain: 'I can sample a few closed alerts out of hundreds, so a weak rationale usually surfaces when the examiners find it.',
        tools: ['NICE Actimize X-Sight', 'Alert backlog dashboard', 'Quality sampling log in Excel', 'Teams'],
        ai: { hours: 9, first: 'A quality check on every closed alert and a ranking of rules by how useful their alerts are' }
      },
      risk_sr_aml: {
        salary: [32000, 46000],
        about: 'I investigate the cases analysts could not explain: I follow the money, decide what I believe and write it up for the MLRO.',
        day: [
          'I take the escalated cases and read what the analyst gathered before I dig further.',
          'I trace the funds through linked accounts, building the flow in a spreadsheet as I go.',
          'I ask the relationship manager about the customer\'s business, careful not to tip the customer off.',
          'Then I write the report narrative and hand the investigation case file to the MLRO.'
        ],
        pain: 'I rebuild the flow of funds by hand in a spreadsheet, then type the same story into the filing portal field by field.',
        tools: ['NICE Actimize X-Sight cases', 'Flow of funds workbook in Excel', 'FIU filing portal', 'Temenos core banking'],
        ai: { hours: 11, first: 'The flow of funds reconstructed and the report narrative drafted, each fact linked to its source' }
      },
      risk_aml: {
        salary: [21000, 30000],
        about: 'I review the alerts the monitoring system raises and decide whether the activity is explained or needs an investigator.',
        day: [
          'I open my alert queue and pull the customer file and twelve months of transactions for the first one.',
          'I compare what the customer does with what they told us at onboarding and search the counterparties.',
          'Most alerts I close as explained with a written rationale, and a few I escalate for investigation.',
          'In between I clear sanctions hits on common names and send questions to relationship managers.'
        ],
        pain: 'Most of my alerts turn out to be nothing, and each one still costs me the same lookups and the same written rationale.',
        tools: ['NICE Actimize X-Sight', 'Temenos core banking', 'Adverse media search', 'Sanctions screening filter'],
        ai: { hours: 16, first: 'The evidence gathered on each alert and a drafted rationale for me to confirm or overrule' }
      },
      risk_kyc: {
        salary: [20500, 29000],
        about: 'I keep what we know about each customer current: who owns them, where their wealth comes from and how risky they are.',
        day: [
          'I start with the referrals from the branches: new customers flagged as higher risk.',
          'Then periodic reviews: I pull the file, list what is out of date and fetch new registry extracts.',
          'I screen owners and directors again and read every adverse media hit.',
          'I write the review, set the risk rating and send high risk customers to the MLRO for approval.'
        ],
        pain: 'Most of a five-hour review goes on fetching extracts and redrawing ownership charts, and the backlog grows every year.',
        tools: ['Fenergo CLM', 'Company registry portal', 'Sanctions and PEP screening', 'Outlook'],
        ai: { hours: 13, first: 'Registry data, screening and ownership refreshed, and the review drafted with its gaps listed' }
      },
      risk_fraud: {
        salary: [19500, 27500],
        about: 'I stop fraud while it is happening: I hold suspicious payments, call the customer and try to freeze money already sent.',
        day: [
          'I work the payments the fraud system is holding, calling each customer to confirm.',
          'When a login looks like an account takeover I block online banking first and ask questions after.',
          'I review scam claims from the contact center, checking device and login history on each transfer.',
          'If the money has left I ask the receiving bank to freeze it, and minutes matter.'
        ],
        pain: 'While I read device logs and login history on one claim, the stolen money is already moving through the next bank.',
        tools: ['Feedzai fraud alerts', 'Online banking admin console', 'Temenos core banking', 'Softphone'],
        ai: { hours: 8, first: 'A timeline of devices, logins and payments for each claim, with the freeze request drafted' }
      },
      risk_officer: {
        salary: [27000, 39000],
        about: 'I turn regulation into what the bank does: I read new rules, test whether we follow our own policies and look after the examiners.',
        day: [
          'I read what the regulator published this week and list which of our policies it changes.',
          'Then testing: I take a batch of mortgage files and check each against the conduct rules.',
          'When the examiners are in I pull the due diligence files they ask to see.',
          'I end on the compliance report for the risk committee or the review of a new savings product.'
        ],
        pain: 'Mapping one new regulation to our policies means reading both side by side, paragraph by paragraph, for days.',
        tools: ['Policy library', 'Regulatory change tracker in Excel', 'Fenergo CLM', 'Word'],
        ai: { hours: 12, first: 'A map from each new rule to the policy paragraphs it changes, with the edits drafted' }
      },
      finance_head: {
        salary: [72000, 105000],
        about: 'I own the bank\'s books: I lock each month, sign off the reconciliations and stand behind every number the CFO presents.',
        day: [
          'In close week I start with the close calendar: which reconciliations are still open, and why.',
          'I approve the journals above my senior accountants\' limit and review the provision.',
          'Then I read the draft results and note every variance the CFO will ask me about.',
          'Outside the close it is the auditors, the capital ratio forecast and the board\'s performance report.'
        ],
        pain: 'I sign off reconciliations I can only spot check, and I write the variance explanations late on the last night.',
        tools: ['BlackLine', 'General ledger', 'Workday Adaptive Planning', 'Excel'],
        ai: { hours: 8, first: 'Variance commentary drafted from the ledger, and only the risky reconciliations sent to me' }
      },
      finance_reg_mgr: {
        salary: [48000, 68000],
        about: 'I am responsible for the capital and liquidity returns: that they are right, on time and that I can explain every movement.',
        day: [
          'I check where each return stands: data loaded, validation errors open, reconciliations done.',
          'I review my analysts\' manual adjustments and the errors left on the liquidity return.',
          'Then movements: why risk-weighted assets changed since last quarter, in words the CFO can sign.',
          'In quieter weeks I read the regulator\'s new reporting templates and plan what we must change.'
        ],
        pain: 'To explain why one figure moved I trace it through spreadsheets back to thousands of loans, days before the deadline.',
        tools: ['Regnology Reporting Hub', 'Regulator reporting portal', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Quarter-on-quarter movements explained from the underlying data drivers' }
      },
      finance_sr_acct: {
        salary: [32000, 45000],
        about: 'I run the close day to day: accruals, the credit loss provision and the reconciliation breaks my team cannot clear.',
        day: [
          'I go through the reconciliation break list from the accountants and take the hard items myself.',
          'I review the interest accrual on the loan book and post the correcting journals.',
          'At quarter end I ask Credit for the provision data and calculate the expected credit loss.',
          'The last days of the close I write the variance commentary for the management accounts.'
        ],
        pain: 'I write the same variance commentary every month by comparing two ledgers and asking five people what changed.',
        tools: ['BlackLine', 'General ledger', 'Provision model in Excel', 'Outlook'],
        ai: { hours: 7, first: 'First-draft variance commentary and recurring accrual journals with their support attached' }
      },
      finance_reg: {
        salary: [25000, 36000],
        about: 'I build the returns the regulator requires every quarter: I map the data, fix what fails validation and tie it to the ledger.',
        day: [
          'I load the data submissions from Treasury and Credit and compare them with last quarter.',
          'I run the validation rules and work through the errors one at a time.',
          'Then I reconcile the capital return to the general ledger and document each manual adjustment.',
          'After submission I answer the regulator\'s data queries about figures that moved.'
        ],
        pain: 'The same validation errors come back each quarter, and I trace every one to its source row by hand under a hard deadline.',
        tools: ['Regnology Reporting Hub', 'General ledger', 'Mapping tables in Excel', 'Regulator reporting portal'],
        ai: { hours: 5, first: 'Validation errors grouped by root cause, with the likely fix for each group' }
      },
      finance_acct: {
        salary: [22000, 31000],
        about: 'I keep the ledger clean: I reconcile the accounts, post the month-end accruals and explain what does not match.',
        day: [
          'I reconcile the card settlement account to the processor report and list what did not match.',
          'In close week I post the accrual journals and match balances with the leasing subsidiary.',
          'I chase Treasury for the bond portfolio valuation and send them the balance sheet extract.',
          'Before I go I update the reconciliation break list for the senior accountant.'
        ],
        pain: 'I match thousands of card settlement lines to find the twenty that differ, and only then does the real work start.',
        tools: ['BlackLine', 'General ledger', 'Card processor settlement report', 'Excel'],
        ai: { hours: 9, first: 'The settlement and intercompany accounts matched so that I only see the breaks' }
      },
      finance_ap: {
        salary: [16500, 22000],
        about: 'I pay the bank\'s suppliers: I match each invoice to its order, key it and prepare the weekly payment run.',
        day: [
          'I open the invoice mailbox and key the new supplier invoices, such as the appraisers\' bills.',
          'I match each invoice to its purchase order and query the ones that have none.',
          'When a supplier changes bank details I phone them on a number we already hold before I touch anything.',
          'Toward the end of the week I prepare the supplier payment run for approval.'
        ],
        pain: 'I type the same supplier, amount and tax number from a PDF into the ledger for every single invoice.',
        tools: ['Accounts payable ledger', 'Invoice mailbox in Outlook', 'Purchase order list', 'Excel'],
        ai: { hours: 14, first: 'Invoices read and matched to purchase orders, and the payment run proposed' }
      },
      finance_trainee: {
        salary: [13500, 16500],
        about: 'I am learning the close from the bottom: I tick bank statements against the ledger and file the support behind each journal.',
        day: [
          'I tick bank statement lines against the ledger and mark the ones I cannot find.',
          'I file the support for each month-end journal in the right folder under the right name.',
          'Once a month I count the petty cash and prepare its reconciliation.',
          'Most afternoons the senior accountant gives me an hour to study for my accounting exams.'
        ],
        pain: 'Ticking statement lines is hours of looking from one screen to the other, and I lose my place whenever someone speaks to me.',
        tools: ['Bank statements', 'General ledger', 'Excel', 'Shared drive for journal support'],
        ai: { hours: 15, first: 'Bank statement lines ticked against the ledger and journal support filed' }
      },
      tech_head: {
        salary: [88000, 128000],
        about: 'I lead the engineers who build and run core banking, payments and the app, and I decide what we rebuild and what we retire.',
        day: [
          'I read the availability report for the payment gateway and the results of last night\'s batch.',
          'Then roadmap work with the engineering managers, mostly the mobile banking app.',
          'I decide which legacy batch jobs we retire this year and where coding agents are rolled out next.',
          'Some afternoons belong to audit: agreeing what evidence the change process has to produce.'
        ],
        pain: 'Nobody can tell me what a legacy batch job really does without reading its code, so each retirement decision waits for weeks.',
        tools: ['Roadmap in Jira', 'Availability dashboard', 'ServiceNow', 'GitHub'],
        ai: { hours: 5, first: 'Plain descriptions of what each legacy batch job does and what depends on it' }
      },
      tech_mgr: {
        salary: [65000, 95000],
        about: 'I manage a team of engineers and get their work into production: I plan the sprints and present every change for approval.',
        day: [
          'After the daily stand-up I unblock whatever is stuck, often a release waiting for a security review.',
          'I read change requests from the business and technical designs from my senior engineers.',
          'Before the change advisory board I complete each change ticket: risk, impact, evidence, rollback.',
          'After a bad night I run the incident review, and after a release I send Operations the release notice.'
        ],
        pain: 'For every change I collect test evidence and approvals into the ticket by hand, and that takes as long as the coding did.',
        tools: ['ServiceNow change tickets', 'Sprint board in Jira', 'GitHub', 'Teams'],
        ai: { hours: 9, first: 'Change tickets drafted with risk, impact, test evidence and rollback plan attached' }
      },
      tech_sr_eng: {
        salary: [52000, 78000],
        about: 'I design how our systems fit together, and I review what gets merged whether a person or a coding agent wrote it.',
        day: [
          'I begin with the pull requests waiting for me, including the ones a coding agent opened overnight.',
          'Mid-morning I work on a design, right now the interface between the loan system and the core ledger.',
          'I pair with an engineer on the hardest problem of the day, say a failing payment message test.',
          'Before a release I write the rollback plan and read the change ticket once more.'
        ],
        pain: 'Review is now my bottleneck: agents write code faster than I can read it, and I answer for every line that merges.',
        tools: ['GitHub pull requests', 'Claude Code', 'Code editor', 'ServiceNow change tickets'],
        ai: { hours: 6, first: 'A first review pass on every pull request that flags changes to money calculations' }
      },
      tech_eng: {
        salary: [33000, 52000],
        about: 'I write and test the code behind payments and the mobile app, and I fix the bugs that come in as tickets.',
        day: [
          'After stand-up I pick up my ticket, today a new field in the ISO 20022 payment message mapping.',
          'I write the code and the tests, then run the regression suite and wait for it to finish.',
          'I open the pull request for a senior engineer, and a security review request if it touches payments.',
          'Last thing, I add the test evidence to the change ticket and upgrade a library the scanner flagged.'
        ],
        pain: 'I spend as long collecting screenshots and logs for the change ticket as I spent writing the fix.',
        tools: ['Code editor with Claude Code', 'GitHub', 'Jira', 'ServiceNow change tickets'],
        ai: { hours: 7, first: 'Unit tests, library upgrades and the test evidence on each change ticket' }
      },
      tech_sre: {
        salary: [50000, 75000],
        about: 'I keep online banking, cards and the payment gateway up, and when something breaks at night I am the one who gets paged.',
        day: [
          'I check what woke the on-call engineer overnight and whether the batch finished.',
          'If a job failed I restart it and work out why before the branches open.',
          'During the day I chase slow spots, such as the online banking login, through logs and traces.',
          'After an outage I write the incident report, and I test failover to the second data center.'
        ],
        pain: 'Half of what wakes me is noise, and after a real outage I rebuild the timeline from five different logs by hand.',
        tools: ['Monitoring dashboards', 'Log search', 'ServiceNow incidents', 'Batch scheduler console'],
        ai: { hours: 8, first: 'Incident timelines and report drafts built from the logs, and noisy alerts filtered out' }
      },
      tech_sec: {
        salary: [38000, 58000],
        about: 'I decide who and what may touch our systems: staff, suppliers and now AI agents, and I investigate anything that looks like an attack.',
        day: [
          'I clear access approval requests from the service desk, checking each against segregation of duties.',
          'Then security reviews of changes that touch customer data or payments.',
          'I look into phishing emails the branches report and read suppliers\' security questionnaires.',
          'Every quarter I recertify access rights, and lately I review what each new AI agent may do.'
        ],
        pain: 'Recertification is thousands of access rights in a spreadsheet, and I email every manager to ask if each is still needed.',
        tools: ['Identity and access management console', 'ServiceNow', 'Security event monitoring', 'Excel'],
        ai: { hours: 10, first: 'Access recertification: unused and conflicting rights flagged, managers asked, answers logged' }
      },
      tech_desk: {
        salary: [17500, 24500],
        about: 'I am the first person staff call when they cannot log in, need access to a system or have a device that died.',
        day: [
          'Before the branches open I reset locked accounts so the tellers can start on time.',
          'Then access requests: I check the role, ask the manager to approve and create the accounts.',
          'I set up laptops for new joiners and go out to a branch when a card reader breaks.',
          'At the end of the day I remove all access for anyone who left and record it on the ticket.'
        ],
        pain: 'A new joiner waits days because I chase approvals by email and then create the same user in six systems by hand.',
        tools: ['ServiceNow', 'User directory admin console', 'Temenos user administration', 'Remote support tool'],
        ai: { hours: 12, first: 'Password resets, standard access requests and the chasing and recording of approvals' }
      },
      exec_cos: {
        salary: [70000, 100000],
        about: 'I make the executive team work as one: I set its agenda, chase what it decided and prepare the CEO for the regulator.',
        day: [
          'I begin with the open actions from the last board meeting and call the owners who are late.',
          'I draft the executive committee agenda with the CEO and cut it down to what needs a decision.',
          'Then I hold each department plan against the three-year strategy and flag where they pull apart.',
          'Before the annual meeting with the regulator I write the CEO\'s brief from a year of letters.'
        ],
        pain: 'I track actions in a spreadsheet and learn their status by asking, so my list is out of date the day after each meeting.',
        tools: ['Action tracker in Excel', 'Board portal', 'PowerPoint', 'Outlook'],
        ai: { hours: 9, first: 'Actions tracked from the minutes and briefing notes assembled from past papers and letters' }
      },
      exec_cosec: {
        salary: [42000, 62000],
        about: 'I am the board\'s memory and the regulator\'s mailbox: I assemble the board pack, write the minutes and log every request.',
        day: [
          'I check which board papers have arrived and whether their figures agree with each other.',
          'I write the minutes of the last meeting and update the register of board decisions.',
          'When a supervisory request arrives I log its deadline, split it into questions and ask the owners.',
          'In pack weeks I merge everything into one draft for the CEO and fix the formatting until late.'
        ],
        pain: 'The same ratio shows up in three papers with three values, and I find out by reading them all the night before the pack goes.',
        tools: ['Board portal', 'Word', 'Supervisory request log in Excel', 'Outlook'],
        ai: { hours: 12, first: 'The board pack assembled, figures that disagree flagged and the minutes drafted' }
      },
      exec_audit: {
        salary: [32000, 50000],
        about: 'I check that the bank\'s controls work as written: I test files, interview managers and report what I find to the audit committee.',
        day: [
          'I pull a sample of loan files and test each one against the credit approval rules.',
          'Then interviews, this week the Head of Operations about payment controls.',
          'I write up findings, such as access rights that were never removed, with the evidence for each.',
          'I close the week chasing overdue audit actions and tracking the remediation action plan.'
        ],
        pain: 'I can test thirty loan files out of thousands, so I never know what sits in the ones I did not open.',
        tools: ['Audit workpapers', 'Audit action tracker', 'Excel', 'Word'],
        ai: { hours: 10, first: 'Every loan file tested against the approval rules instead of a sample of thirty' }
      },
      exec_strategy: {
        salary: [28000, 42000],
        about: 'I answer the executives\' what-if questions: how we compare with peer banks and what a decision would do to the margin.',
        day: [
          'I update the monthly key performance dashboard from the Finance and Treasury numbers.',
          'Then peer work: I pull five banks\' annual reports and rebuild their cost to income ratios.',
          'After lunch I model a question, such as what a fall in deposit rates does to our margin.',
          'I write it up as a short note, this month on entering the equipment leasing market.'
        ],
        pain: 'I retype peer banks\' numbers from PDF annual reports into my model before I can compare anything.',
        tools: ['Excel models', 'Performance dashboard in Power BI', 'PowerPoint', 'Peer bank annual reports'],
        ai: { hours: 13, first: 'Peer figures extracted from annual reports and a first draft of each analysis note' }
      },
      exec_ea: {
        salary: [22000, 32000],
        about: 'I run the CEO\'s day and the board calendar: meetings, rooms and papers, and I make sure nothing arrives late.',
        day: [
          'I put the CEO\'s briefing folder in order before the first meeting of the day.',
          'I rebuild the calendar around whatever moved overnight and find a date for the board meeting.',
          'I send the board paper requests and chase the department heads whose papers are late.',
          'I book rooms for visitors, such as the examiners when they are on site.'
        ],
        pain: 'I send the same reminder about late board papers a dozen times, then reformat what arrives so it fits the folder.',
        tools: ['Outlook calendar', 'Board portal', 'Room booking system', 'Word'],
        ai: { hours: 11, first: 'Scheduling across calendars, reminders for late papers and the daily briefing folder' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
