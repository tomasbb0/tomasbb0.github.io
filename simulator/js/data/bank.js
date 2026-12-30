(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['bank'] = {
    id: 'bank',
    label: 'Bank',
    company: 'Northquay Bank',
    sector: 'Retail and commercial bank',
    summary: 'Takes deposits and lends them out as mortgages and business loans, earning the gap between interest received and interest paid, plus fees. Most work is checking people, documents and payments before money moves.',
    valueChain: ['Open the account', 'Know the customer', 'Take deposits', 'Assess and lend', 'Move payments', 'Collect interest'],

    stakeholders: [
      { id: 'sh_customer', name: 'Personal Customer', kind: 'customer', site: 'home',
        about: 'Keeps a salary, savings and a card with the bank and borrows for a home. Their deposits fund the lending.',
        onsite: { dept: 'branch', place: 'counter', count: [1, 3, 6], doing: [
          'Depositing {amt} in cash at the teller counter',
          'Handing over a passport and a utility bill to open an account',
          'Asking why a card payment of {amt} was declined abroad',
          'Signing a mortgage application with a personal banker',
          'Ordering a replacement card after losing a wallet'
        ] } },
      { id: 'sh_business', name: 'Business Customer', kind: 'customer', site: 'shop',
        about: 'An owner or finance director who runs company accounts and payments through the bank and borrows to grow.',
        onsite: { dept: 'lending', place: 'meeting', count: [0, 1, 3], doing: [
          'Walking a relationship manager through a {bigamt} expansion plan',
          'Handing over three years of financial statements',
          'Asking how soon the equipment loan can be drawn',
          'Negotiating the margin and the covenants on a term loan',
          'Signing a facility agreement and a personal guarantee'
        ] } },
      { id: 'sh_appraiser', name: 'Property Appraiser', kind: 'supplier', site: 'office',
        about: 'Independent firm that values the home or building offered as security before the bank lends against it.' },
      { id: 'sh_correspondent', name: 'Correspondent Bank', kind: 'partner', site: 'bank',
        about: 'Larger bank that holds accounts for Northquay in other currencies, routes its cross-border payments and trades with its dealers.' },
      { id: 'sh_card_network', name: 'Card Network', kind: 'partner', site: 'datacenter',
        about: 'Runs the card scheme: routes card payments between banks and sets the rules and deadlines for chargebacks.' },
      { id: 'sh_fiu', name: 'Financial Intelligence Unit', kind: 'authority',
        about: 'Government body that receives suspicious activity reports from banks and passes leads to law enforcement.' },
      { id: 'sh_regulator', name: 'Banking Regulator', kind: 'authority',
        about: 'Licenses and supervises the bank, receives capital and liquidity returns and sends examiners on site.',
        onsite: { dept: 'risk', place: 'meeting', count: [0, 1, 2], doing: [
          'Sampling {count} customer due diligence files during an on-site inspection',
          'Interviewing the MLRO about the transaction monitoring backlog',
          'Reading the minutes of the last four risk committee meetings',
          'Asking for evidence that last year\'s findings were closed'
        ] } }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing the net interest margin forecast before the board meeting',
        'Meeting the banking regulator about the annual supervisory review',
        'Deciding whether to raise the savings rate after a competitor move',
        'Reading the risk appetite dashboard: {count} indicators are amber',
        'Approving the three-year capital plan with the CFO'
      ] },
      { id: 'cbo', title: 'Chief Banking Officer', short: 'CBO', sizes: [0, 1, 1], tasks: [
        'Reviewing the commercial loan pipeline: {count} deals worth {bigamt}',
        'Setting this quarter\'s mortgage pricing with the Head of Lending',
        'Visiting a branch to review account opening times',
        'Calling {co} about renewing its working capital facility',
        'Checking deposit growth by branch against the plan'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Signing the quarterly capital and liquidity return before submission',
        'Reviewing the liquidity coverage ratio with the Treasurer',
        'Approving an expected credit loss provision of {bigamt} for the quarter',
        'Presenting the cost to income ratio to the board',
        'Chairing the asset and liability committee'
      ] },
      { id: 'cro', title: 'Chief Risk Officer', short: 'CRO', sizes: [1, 1, 1], tasks: [
        'Approving a {bigamt} credit above the credit committee limit',
        'Reviewing the watchlist of {count} loans showing early stress',
        'Challenging the stress test assumptions on house prices',
        'Briefing the board risk committee on financial crime controls',
        'Signing off a change to the transaction monitoring rules'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Checking the payments dashboard: {count} items waiting in repair',
        'Reviewing contact center wait times after a card outage',
        'Approving the cut-off time change for same-day payments',
        'Reviewing the operational loss log for the month',
        'Negotiating service levels with the card processor {co}'
      ] },
      { id: 'cio', title: 'Chief Information Officer', short: 'CIO', sizes: [1, 1, 1], tasks: [
        'Reviewing the core banking upgrade plan with the engineering managers',
        'Approving release CH-{n} outside the change window',
        'Presenting the cyber risk report to the board risk committee',
        'Deciding which AI agents may act without human approval',
        'Reviewing last night\'s payment gateway incident report'
      ] }
    ],

    departments: [
      {
        id: 'branch',
        name: 'Retail Branch',
        purpose: 'Serves customers face to face: opens accounts, handles cash and starts mortgage and business banking conversations.',
        exec: 'cbo',
        kind: 'branch',
        meetings: ['Morning huddle', 'Cash and vault count', 'Weekly sales and service review', 'Account opening quality check'],
        roles: [
          { id: 'branch_head', title: 'Head of Retail Banking', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing account opening times across the branch network',
            'Approving a fee refund of {amt} above branch manager authority',
            'Planning opening hours for the two smallest branches',
            'Checking deposit balances per branch against the plan',
            'Reviewing mystery shopper scores with the branch managers'
          ] },
          { id: 'branch_mgr', title: 'Branch Manager', level: 'manager', sizes: [0, 1, 4], reportsTo: 'branch_head', tasks: [
            'Running the morning huddle on queue times and referrals',
            'Signing off the vault count with a teller under dual control',
            'Approving a cash withdrawal of {amt} above the teller limit',
            'Handling a customer upset about a blocked account',
            'Checking {count} new account files for missing identity documents'
          ] },
          { id: 'branch_biz', title: 'Business Banking Officer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'branch_mgr', tasks: [
            'Collecting the company registry extract and shareholder list from {co}',
            'Drawing the ownership chart to find who owns more than 25%',
            'Setting up the signatory mandate and payment limits for a new business account',
            'Asking a director for proof of address that is under three months old',
            'Referring a {bigamt} loan request to a relationship manager'
          ] },
          { id: 'branch_sr_banker', title: 'Senior Personal Banker', level: 'senior', sizes: [0, 1, 5], reportsTo: 'branch_mgr', tasks: [
            'Taking a mortgage application from a first-time buyer',
            'Explaining fixed and variable rates to {name}',
            'Reviewing a customer\'s pay stubs and bank statements for affordability',
            'Opening a savings account for the estate of a customer who died',
            'Coaching a trainee on the account opening checklist'
          ] },
          { id: 'branch_banker', title: 'Personal Banker', level: 'staff', sizes: [1, 2, 9], reportsTo: 'branch_mgr', tasks: [
            'Opening a current account for {name}',
            'Scanning a passport and a utility bill into the onboarding system',
            'Asking the source of funds questions on the account application',
            'Ordering a debit card and setting up mobile banking',
            'Updating a customer\'s address after a move',
            'Booking a mortgage appointment for {time}'
          ] },
          { id: 'branch_teller', title: 'Teller', level: 'staff', sizes: [0, 3, 10], station: 'counter', reportsTo: 'branch_mgr', tasks: [
            'Counting a cash deposit of {amt} from a shop owner',
            'Checking a signature against the mandate before a withdrawal',
            'Balancing the cash drawer at the end of the shift',
            'Sending an international payment of {amt} for a customer at the counter',
            'Reporting an unusually large cash deposit to the branch manager'
          ] },
          { id: 'branch_trainee', title: 'Branch Trainee', level: 'intern', sizes: [0, 0, 3], station: 'floor', reportsTo: 'branch_sr_banker', tasks: [
            'Shadowing a personal banker during an account opening',
            'Greeting customers and directing them to the right counter',
            'Checking {count} application forms for missing signatures',
            'Studying the customer due diligence policy for the certification exam'
          ] }
        ],
        workflows: [
          {
            id: 'account_opening',
            name: 'Personal account opening',
            trigger: 'A new customer asks for a current account in the branch or in the app.',
            manual: {
              steps: [
                'Collect the identity document and proof of address and copy them',
                'Type name, address, tax residency and occupation into the core banking system',
                'Check the document by eye and screen the name against sanctions and PEP lists',
                'Ask the source of funds questions and score the customer risk on a form',
                'Send higher risk applications to Compliance and wait for the answer',
                'Check the forms for gaps, open the account, order the card and file the paperwork'
              ],
              time: { value: 40, unit: 'min', per: 'account' },
              pain: 'Rekeying and visual document checks keep the customer waiting and still let forged documents through.'
            },
            ai: {
              summary: 'Identity verification AI checks the document and the face, fills the application and screens the name. Bankers handle exceptions.',
              tools: ['Sumsub ID Verification and Liveness', 'Feedzai Secure Onboarding', 'Temenos core banking', 'Claude Sonnet 5.6 for document reading'],
              steps: [
                { by: 'ai', text: 'Passport or ID card is read, checked for tampering and matched to a live selfie' },
                { by: 'ai', text: 'Application fields are filled from the documents, with no rekeying' },
                { by: 'ai', text: 'Name is screened against sanctions, PEP and adverse media lists and the risk is scored' },
                { by: 'human', text: 'Personal banker confirms the details, explains the terms and handles failed checks' },
                { by: 'human', text: 'KYC analyst decides on high risk customers and possible list matches' }
              ],
              time: { value: 12, unit: 'min', per: 'account' }
            },
            saving: { pct: 70, perWeek: 'about 9 hours per personal banker' },
            basis: 'Estimate. Based on the share of steps automated. One Sumsub customer reports verification falling from about 10 minutes to about 30 seconds per applicant (vendor-published testimonial). Advice and exceptions stay manual.',
            flows: [
              { doc: 'Account application', from: 'sh_customer', to: 'branch_banker', what: 'Identity document, proof of address, tax residency and what the account will be used for.' },
              { doc: 'High risk customer referral', from: 'branch_banker', to: 'risk_kyc', what: 'An application flagged as higher risk or a possible sanctions or PEP match, for a decision.' },
              { doc: 'Due diligence decision', from: 'risk_kyc', to: 'branch_banker', what: 'Approve, approve with extra monitoring or decline, with the reason on file.' },
              { doc: 'Application form check', from: 'branch_trainee', to: 'branch_sr_banker', what: 'Forms of the day with a missing signature or an empty box, found by the trainee, for a senior banker to have corrected.' },
              { doc: 'Account opening file', from: 'branch_banker', to: 'branch_mgr', what: 'The completed application and checks, for a second pair of eyes before the account goes live.' },
              { doc: 'Account opening quality report', from: 'branch_mgr', to: 'branch_head', what: 'Monthly sample of new account files: errors found and minutes taken to open.' },
              { doc: 'Welcome letter and account terms', from: 'branch_banker', to: 'sh_customer', what: 'Account number, terms and conditions and the deposit protection notice.' }
            ]
          },
          {
            id: 'business_onboarding',
            name: 'Business account onboarding',
            trigger: 'A company applies for a business account and payment services.',
            manual: {
              steps: [
                'Ask for the registry extract, articles, shareholder register and director IDs by email',
                'Chase missing or expired documents, often several times',
                'Draw the ownership structure by hand to find the beneficial owners',
                'Screen every director and owner and note the expected account activity',
                'Write the customer risk assessment and send the file to Compliance',
                'Set up signatories, payment limits and online banking users'
              ],
              time: { value: 6, unit: 'h', per: 'business customer' },
              pain: 'Weeks of document chasing before the first payment, so good customers give up and go elsewhere.'
            },
            ai: {
              summary: 'KYC agents pull registry data, read the documents, map ownership and assemble the file. People judge the risk.',
              tools: ['Fenergo CLM with KYRA AI Agents', 'WorkFusion Kayla and Evan', 'Backbase onboarding', 'Claude Opus 5.6 for document reading'],
              steps: [
                { by: 'ai', text: 'Company registry data is fetched and compared with the documents supplied' },
                { by: 'ai', text: 'Ownership chain is mapped and beneficial owners above the threshold are listed' },
                { by: 'ai', text: 'Directors and owners are screened and adverse media is summarized with sources' },
                { by: 'ai', text: 'Missing documents are requested and the risk assessment is drafted' },
                { by: 'human', text: 'KYC analyst reviews complex structures, PEPs and high risk countries and decides' }
              ],
              time: { value: 2.5, unit: 'h', per: 'business customer' }
            },
            saving: { pct: 58, perWeek: 'about 10 hours per business banking officer' },
            basis: 'Estimate. Vendors cite up to 60% shorter KYC and AML review times with agentic onboarding (Backbase, quoting sponsored content). Fenergo says corporate onboarding often takes more than six weeks elapsed. Risk decisions stay human.',
            flows: [
              { doc: 'Business account application', from: 'sh_business', to: 'branch_biz', what: 'Registry extract, articles, shareholder register, director IDs and expected account activity.' },
              { doc: 'Missing document request', from: 'branch_biz', to: 'sh_business', what: 'Lists what is missing or out of date before the file can go to Compliance.' },
              { doc: 'Customer due diligence file', from: 'branch_biz', to: 'risk_kyc', what: 'Ownership chart, screening results and the draft risk assessment for a new business customer.' },
              { doc: 'Onboarding approval', from: 'risk_kyc', to: 'branch_biz', what: 'Confirms the risk rating and any conditions, such as a lower payment limit.' },
              { doc: 'Signatory mandate', from: 'branch_biz', to: 'ops_pay', what: 'Who may approve payments for the company and up to what amount.' }
            ]
          }
        ]
      },

      {
        id: 'contact',
        name: 'Customer Contact Center',
        purpose: 'Answers calls, chats and secure messages about accounts, cards and payments and resolves complaints.',
        exec: 'coo',
        kind: 'callcenter',
        meetings: ['Shift handover briefing', 'Queue and service level review', 'Call calibration session', 'Complaints root cause review'],
        roles: [
          { id: 'contact_head', title: 'Head of Customer Contact', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the service level: {pct}% of calls waited over two minutes',
            'Approving compensation of {amt} on an upheld complaint',
            'Planning staffing for the tax deadline call peak',
            'Reviewing which contact reasons the AI agent may resolve alone',
            'Presenting complaint root causes to the COO'
          ] },
          { id: 'contact_tl', title: 'Contact Center Team Leader', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'contact_head', tasks: [
            'Listening to {count} recorded calls for the weekly quality score',
            'Moving advisors from chat to phones as the queue builds',
            'Coaching an advisor on a call that ended badly',
            'Taking over a call from a customer who asked for a manager',
            'Checking that every complaint was acknowledged on time'
          ] },
          { id: 'contact_sr', title: 'Senior Customer Service Advisor', level: 'senior', sizes: [0, 1, 5], reportsTo: 'contact_tl', tasks: [
            'Helping the family of a customer who died close the accounts',
            'Tracing a salary payment that has not arrived for {name}',
            'Taking an escalated call about a frozen account',
            'Reviewing {count} transcripts where the AI agent handed over to a person',
            'Guiding a new advisor through a power of attorney request'
          ] },
          { id: 'contact_advisor', title: 'Customer Service Advisor', level: 'staff', sizes: [2, 4, 18], reportsTo: 'contact_tl', tasks: [
            'Verifying a caller with security questions',
            'Blocking a lost debit card and ordering a replacement',
            'Explaining a pending card payment of {amt} to {name}',
            'Resetting online banking access after a failed login',
            'Logging a card dispute for a payment the customer does not recognize',
            'Writing the call notes and the contact reason'
          ] },
          { id: 'contact_complaints', title: 'Complaints Handler', level: 'senior', sizes: [0, 1, 3], reportsTo: 'contact_tl', tasks: [
            'Building the timeline of complaint CP-{n} from calls and letters',
            'Deciding whether an overdraft fee complaint is upheld',
            'Calculating a refund of {amt} with interest',
            'Writing the final response letter with ombudsman rights',
            'Recording the root cause of a complaint about a delayed payment'
          ] },
          { id: 'contact_quality', title: 'Quality and Workforce Analyst', level: 'staff', sizes: [0, 0, 2], reportsTo: 'contact_head', tasks: [
            'Forecasting call volume for next week in half-hour slots',
            'Building the shift rota for {count} advisors',
            'Scoring a sample of chats against the quality checklist',
            'Reporting the top ten contact reasons for the month'
          ] },
          { id: 'contact_trainee', title: 'Trainee Advisor', level: 'intern', sizes: [0, 0, 2], reportsTo: 'contact_sr', tasks: [
            'Listening in on live calls with a senior advisor',
            'Practicing caller verification in the training system',
            'Answering {count} simple balance and card questions in chat',
            'Studying the vulnerable customer policy'
          ] }
        ],
        workflows: [
          {
            id: 'service_contacts',
            name: 'Routine service calls and chats',
            trigger: 'A customer calls or messages about a balance, a card, a payment or a login problem.',
            manual: {
              steps: [
                'Answer the call and verify the caller with security questions',
                'Look up the account, card or payment across three or four screens',
                'Carry out the request: block a card, resend a PIN, trace a payment, update details',
                'Explain the outcome and log the contact reason and notes by hand',
                'Pass anything unresolved to the back office by email'
              ],
              time: { value: 7, unit: 'min', per: 'contact' },
              pain: 'Most contacts are simple and repetitive, yet each one waits in the same queue as the hard ones.'
            },
            ai: {
              summary: 'A voice and chat agent verifies the customer and resolves routine requests. Advisors take the rest with a summary in hand.',
              tools: ['Glia Voice and Glia Banker', 'Kore.ai AI for Banking', 'Sierra', 'Salesforce Agentforce'],
              steps: [
                { by: 'ai', text: 'Voice or chat agent verifies the customer and understands the request, at any hour' },
                { by: 'ai', text: 'Balance, card block, PIN and payment status requests are completed in the core system' },
                { by: 'ai', text: 'Contacts it cannot finish are handed over with a summary and the customer history' },
                { by: 'human', text: 'Advisor handles complaints, bereavement, fraud claims and vulnerable customers' },
                { by: 'human', text: 'Team leader samples automated conversations every week for errors and tone' }
              ],
              time: { value: 4, unit: 'min', per: 'contact' }
            },
            saving: { pct: 43, perWeek: 'about 14 hours per customer service advisor' },
            basis: 'Estimate. Averaged over all contacts. Vendor case studies: 37% of calls fully handled by voice AI at one credit union (Glia); 42% voice and 86% digital containment at a regional bank (Kore.ai). Independent reviews find lower real-world rates.',
            flows: [
              { doc: 'Service request', from: 'sh_customer', to: 'contact_advisor', what: 'A call or chat about a balance, a card, a payment or access to online banking.' },
              { doc: 'Escalated contact', from: 'contact_advisor', to: 'contact_sr', what: 'A request the advisor cannot resolve, with notes on what was tried.' },
              { doc: 'Trainee chat transcripts', from: 'contact_trainee', to: 'contact_sr', what: 'Balance and card questions the trainee answered in chat today, for a senior to check the facts and the tone.' },
              { doc: 'Payment trace request', from: 'contact_advisor', to: 'ops_invest', what: 'Asks where a missing payment is, with date, amount and beneficiary.' },
              { doc: 'Fraud claim referral', from: 'contact_advisor', to: 'risk_fraud', what: 'A customer says they did not make a payment or were tricked into sending money.' },
              { doc: 'Contact quality sample', from: 'contact_sr', to: 'contact_tl', what: 'Scored recordings and transcripts used for coaching and control checks.' },
              { doc: 'Weekly shift rota', from: 'contact_quality', to: 'contact_tl', what: 'Shifts, breaks and vacation days for every advisor next week, built from the half-hour volume forecast.' }
            ]
          },
          {
            id: 'complaints',
            name: 'Complaint handling',
            trigger: 'A customer says they are unhappy with a fee, a decision or the service they received.',
            manual: {
              steps: [
                'Log the complaint and send the acknowledgment letter within the deadline',
                'Pull the account history, call recordings and letters from several systems',
                'Work out what happened and whether the bank made an error',
                'Decide on an apology, a correction and any refund or compensation',
                'Write the final response letter and record the root cause'
              ],
              time: { value: 90, unit: 'min', per: 'complaint' },
              pain: 'Evidence is scattered across systems, so deadlines slip and similar complaints get different answers.'
            },
            ai: {
              summary: 'AI gathers the evidence, builds the timeline and drafts the response. The handler decides the outcome and any redress.',
              tools: ['Salesforce Agentforce in Financial Services Cloud', 'Glia CoPilot', 'Claude Sonnet 5.6 for response drafting'],
              steps: [
                { by: 'ai', text: 'Complaint is classified, logged and acknowledged on the day it arrives' },
                { by: 'ai', text: 'Calls, letters and transactions are pulled into one timeline with the key facts' },
                { by: 'ai', text: 'Draft final response cites the evidence and similar past decisions' },
                { by: 'human', text: 'Complaints handler decides whether to uphold it and what redress is fair' },
                { by: 'human', text: 'Head of Customer Contact reviews complaints likely to reach the ombudsman' }
              ],
              time: { value: 50, unit: 'min', per: 'complaint' }
            },
            saving: { pct: 44, perWeek: 'about 8 hours per complaints handler' },
            basis: 'Estimate. Based on the share of steps automated: evidence gathering and drafting are about half of the hands-on time. The decision, the redress and the call to the customer stay with the handler. No vendor figure was used.',
            flows: [
              { doc: 'Complaint', from: 'sh_customer', to: 'contact_advisor', what: 'What went wrong in the customer\'s own words, by phone, letter or secure message.' },
              { doc: 'Complaint case', from: 'contact_advisor', to: 'contact_complaints', what: 'The logged complaint with the contact notes and the date the clock started.' },
              { doc: 'Evidence request', from: 'contact_complaints', to: 'branch_mgr', what: 'Asks the branch for its account of what was said and done.' },
              { doc: 'Redress approval', from: 'contact_complaints', to: 'contact_head', what: 'Proposed refund or compensation above the handler limit.' },
              { doc: 'Contact reasons report', from: 'contact_quality', to: 'contact_head', what: 'The ten most common reasons customers got in touch this month and how many of them turned into complaints.' },
              { doc: 'Complaints root cause report', from: 'contact_head', to: 'coo', what: 'Monthly complaint volumes, causes and the fixes owed by each department.' },
              { doc: 'Final response letter', from: 'contact_complaints', to: 'sh_customer', what: 'The decision, the reasons, any redress and the right to go to the ombudsman.' }
            ]
          }
        ]
      },

      {
        id: 'lending',
        name: 'Lending and Credit',
        purpose: 'Finds borrowers, analyzes whether they can repay, structures loans and mortgages and reviews them every year.',
        exec: 'cbo',
        kind: 'office',
        meetings: ['Credit committee', 'Loan pipeline review', 'Watchlist review', 'Mortgage turnaround stand-up'],
        roles: [
          { id: 'lending_head', title: 'Head of Lending', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the pipeline of {count} commercial loan requests',
            'Agreeing loan pricing with the Treasurer after a funding cost change',
            'Presenting a {bigamt} property loan to the credit committee',
            'Checking mortgage turnaround times against the 10-day target',
            'Reviewing concentration in commercial real estate lending'
          ] },
          { id: 'lending_credit_mgr', title: 'Credit Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'lending_head', tasks: [
            'Approving a {bigamt} term loan inside delegated authority',
            'Sending a credit memo back with questions on cash flow',
            'Chairing the weekly watchlist review',
            'Checking {count} mortgage decisions for policy exceptions',
            'Approving a covenant waiver with a fee'
          ] },
          { id: 'lending_rm', title: 'Commercial Relationship Manager', level: 'senior', sizes: [1, 2, 6], reportsTo: 'lending_head', tasks: [
            'Visiting the factory of {co} before its loan request',
            'Negotiating the margin and covenants on a working capital line',
            'Collecting three years of financial statements from a borrower',
            'Writing the deal summary for a {bigamt} equipment loan',
            'Calling a customer whose account has been overdrawn for {count} days',
            'Presenting a facility offer letter to the owners'
          ] },
          { id: 'lending_analyst', title: 'Credit Analyst', level: 'staff', sizes: [1, 2, 7], reportsTo: 'lending_credit_mgr', tasks: [
            'Spreading the financial statements of {co} into the rating model',
            'Calculating debt service cover on a proposed {bigamt} loan',
            'Writing the risk section of credit memo CM-{n}',
            'Testing leverage and interest cover covenants for an annual review',
            'Researching the outlook for the borrower\'s industry',
            'Checking a property appraisal against recent sales'
          ] },
          { id: 'lending_mtg_uw', title: 'Mortgage Underwriter', level: 'senior', sizes: [0, 1, 4], reportsTo: 'lending_credit_mgr', tasks: [
            'Assessing affordability for a self-employed applicant',
            'Reviewing a valuation that came in {pct}% below the purchase price',
            'Approving mortgage MG-{n} subject to three conditions',
            'Declining an application with unexplained deposits',
            'Checking a credit report for undisclosed loans'
          ] },
          { id: 'lending_processor', title: 'Mortgage Processor', level: 'staff', sizes: [0, 1, 7], reportsTo: 'lending_credit_mgr', tasks: [
            'Checking pay stubs and bank statements on mortgage file MG-{n}',
            'Ordering a valuation from the appraiser panel',
            'Chasing {name} for a missing tax return',
            'Clearing underwriting conditions before the offer is issued',
            'Sending the mortgage offer and booking the signing'
          ] },
          { id: 'lending_grad', title: 'Graduate Credit Analyst', level: 'intern', sizes: [0, 0, 3], reportsTo: 'lending_analyst', tasks: [
            'Keying the balance sheet of {co} into the spreading template',
            'Preparing the peer comparison table for a credit memo',
            'Updating the covenant tracker after quarter end',
            'Sitting in on the credit committee to take notes'
          ] }
        ],
        workflows: [
          {
            id: 'credit_memo',
            name: 'Business loan application and credit memo',
            trigger: 'A business customer asks for a term loan or a credit line.',
            manual: {
              steps: [
                'Collect three years of financial statements, tax returns and management accounts',
                'Key every balance sheet and income line into the spreading template',
                'Calculate ratios, debt service cover and a downside scenario',
                'Research the industry, the owners and the collateral value',
                'Write the credit memo with risk rating, structure and covenants',
                'Present to the credit manager or the credit committee'
              ],
              time: { value: 20, unit: 'h', per: 'credit memo' },
              pain: 'Analysts spend more time assembling the memo than analyzing the deal, and the customer waits for weeks.'
            },
            ai: {
              summary: 'AI spreads the financials and drafts the memo against the credit policy with sources. The analyst tests it and owns the recommendation.',
              tools: ['nCino Automated Spreading and Banking Advisor', 'Moody\'s Credit Memo', 'S&P Global Credit Memo Builder', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Financial statements are read and spread, with each figure traceable to its page' },
                { by: 'ai', text: 'Ratios, debt service cover and a downside case are calculated' },
                { by: 'ai', text: 'Draft memo is written to the bank template with policy exceptions flagged' },
                { by: 'human', text: 'Credit analyst checks the spread, meets the borrower and writes the recommendation' },
                { by: 'human', text: 'Credit manager or committee approves, declines or changes the terms' }
              ],
              time: { value: 8, unit: 'h', per: 'credit memo' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per credit analyst' },
            basis: 'Estimate. Moody\'s reports one bank cutting a credit report from 20 hours to 4 with its memo tool (vendor-reported). nCino says customers report 60% to 70% faster relationship reviews. Discounted because analysis and judgment stay human.',
            flows: [
              { doc: 'Loan application', from: 'sh_business', to: 'lending_rm', what: 'Amount, purpose, financial statements and the security offered.' },
              { doc: 'Credit request', from: 'lending_rm', to: 'lending_analyst', what: 'The deal as the relationship manager proposes it, with the customer documents.' },
              { doc: 'Credit memo', from: 'lending_analyst', to: 'lending_credit_mgr', what: 'Financial analysis, risk rating, proposed structure and covenants, with a recommendation.' },
              { doc: 'Credit committee paper', from: 'lending_credit_mgr', to: 'cro', what: 'A credit above the manager limit, sent for committee approval.' },
              { doc: 'Credit approval', from: 'cro', to: 'lending_rm', what: 'The decision with the approved amount, price, security and conditions.' },
              { doc: 'Pricing exception request', from: 'lending_rm', to: 'cbo', what: 'Asks to lend below the standard margin to win or keep a good customer.' },
              { doc: 'Facility offer letter', from: 'lending_rm', to: 'sh_business', what: 'The terms the bank offers: amount, rate, repayment, covenants and security.' }
            ]
          },
          {
            id: 'mortgage',
            name: 'Mortgage application processing',
            trigger: 'A customer applies for a home loan on a property they have agreed to buy.',
            manual: {
              steps: [
                'Collect pay stubs, bank statements, tax returns and the purchase agreement',
                'Check every document for completeness and retype income and outgoings',
                'Calculate affordability and loan to value and pull the credit report',
                'Order the valuation and wait for the appraiser report',
                'Underwrite against policy and list the conditions still open',
                'Issue the mortgage offer and chase the remaining documents'
              ],
              time: { value: 18, unit: 'h', per: 'mortgage' },
              pain: 'Dozens of documents are checked line by line, and one missing page restarts the wait.'
            },
            ai: {
              summary: 'Document AI classifies and reads the file, calculates income and clears routine conditions. The underwriter decides.',
              tools: ['ICE Encompass with Mortgage Analyzers', 'Blend Autopilot Pre-underwriting', 'Ocrolus', 'nCino Mortgage Advisor'],
              steps: [
                { by: 'ai', text: 'Documents are classified, read and compared with the application as they arrive' },
                { by: 'ai', text: 'Income is calculated for employed and self-employed borrowers and tampering is flagged' },
                { by: 'ai', text: 'Routine underwriting conditions are created and cleared; missing items are requested' },
                { by: 'human', text: 'Underwriter decides on affordability, exceptions and anything the checks flag' },
                { by: 'human', text: 'Processor talks the customer through the offer and the open conditions' }
              ],
              time: { value: 9, unit: 'h', per: 'mortgage' }
            },
            saving: { pct: 50, perWeek: 'about 13 hours per mortgage processor' },
            basis: 'Estimate. Blend claims its automation saves 16 or more hours per loan and Ocrolus claims over 99% extraction accuracy (both vendor-reported). Halved here because the lending decision, advice and exceptions stay with people.',
            flows: [
              { doc: 'Mortgage application', from: 'sh_customer', to: 'branch_sr_banker', what: 'Income, outgoings, deposit and the property the customer wants to buy.' },
              { doc: 'Mortgage file', from: 'branch_sr_banker', to: 'lending_processor', what: 'The application with pay stubs, bank statements and the purchase agreement.' },
              { doc: 'Valuation instruction', from: 'lending_processor', to: 'sh_appraiser', what: 'Asks for an independent value of the property offered as security.' },
              { doc: 'Property valuation report', from: 'sh_appraiser', to: 'lending_mtg_uw', what: 'Market value, condition and anything that affects the property as security.' },
              { doc: 'Underwriting conditions list', from: 'lending_mtg_uw', to: 'lending_processor', what: 'What must still be supplied or explained before the loan can be approved.' },
              { doc: 'Mortgage offer', from: 'lending_processor', to: 'sh_customer', what: 'Binding offer with the amount, rate, term and conditions.' }
            ]
          },
          {
            id: 'annual_review',
            name: 'Annual credit review and covenant check',
            trigger: 'A business loan reaches its annual review date or new financial statements arrive.',
            manual: {
              steps: [
                'Ask the borrower for the latest annual and interim financial statements',
                'Spread the new figures and compare them with last year',
                'Test each covenant in the facility agreement by hand',
                'Check account conduct, arrears and collateral values',
                'Write the review memo and confirm or change the risk rating'
              ],
              time: { value: 8, unit: 'h', per: 'review' },
              pain: 'Hundreds of healthy loans get the same full review, while early warning signs sit in unread statements.'
            },
            ai: {
              summary: 'AI spreads the new statements, tests covenants and drafts the review. People look hardest at the loans that are slipping.',
              tools: ['nCino Analyst Digital Partner', 'nCino Continuous Credit Monitoring', 'Moody\'s Lending Suite', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'New financial statements are spread and compared with the prior year' },
                { by: 'ai', text: 'Covenants are tested against the facility agreement and breaches are flagged' },
                { by: 'ai', text: 'Account conduct is monitored all year and the review memo is drafted' },
                { by: 'human', text: 'Credit analyst reviews flagged loans in depth and proposes the risk rating' },
                { by: 'human', text: 'Credit manager approves rating changes, waivers and watchlist entries' }
              ],
              time: { value: 3, unit: 'h', per: 'review' }
            },
            saving: { pct: 63, perWeek: 'about 10 hours per credit analyst' },
            basis: 'Estimate. nCino states that customers report 60% to 70% faster relationship reviews with its Analyst Digital Partner (customer-reported, published by the vendor). Applied to an 8-hour manual review of a mid-sized borrower.',
            flows: [
              { doc: 'Annual financial statements', from: 'sh_business', to: 'lending_rm', what: 'Audited accounts and the latest management figures for the review.' },
              { doc: 'Review request', from: 'lending_rm', to: 'lending_analyst', what: 'Starts the annual review with the new statements and notes from the customer visit.' },
              { doc: 'Covenant compliance certificate', from: 'sh_business', to: 'lending_analyst', what: 'The borrower confirms its ratios against the limits in the facility agreement.' },
              { doc: 'Financial spreading sheet', from: 'lending_grad', to: 'lending_analyst', what: 'The new balance sheet and income statement keyed next to last year, for the analyst to check before the ratios are used.' },
              { doc: 'Annual review memo', from: 'lending_analyst', to: 'lending_credit_mgr', what: 'Updated analysis, covenant tests and a proposed risk rating.' },
              { doc: 'Watchlist report', from: 'lending_credit_mgr', to: 'cro', what: 'Loans whose rating fell or that breached a covenant, with the action plan.' },
              { doc: 'Covenant waiver letter', from: 'lending_rm', to: 'sh_business', what: 'Tells the borrower a breach is waived, on what conditions and at what fee.' }
            ]
          }
        ]
      },

      {
        id: 'ops',
        name: 'Payments and Operations',
        purpose: 'Processes payments, investigates the ones that go wrong, handles card disputes and books and pays out approved loans.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Daily operations stand-up', 'Payment cut-off check', 'Open investigations review', 'Chargeback deadline review'],
        roles: [
          { id: 'ops_head', title: 'Head of Operations', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the straight-through rate for outgoing payments',
            'Approving a goodwill refund of {amt} on a delayed payment',
            'Checking that no chargeback deadline was missed this week',
            'Planning cover for the year-end payment peak',
            'Reviewing the operational loss log with the COO'
          ] },
          { id: 'ops_pay_mgr', title: 'Payments Operations Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'ops_head', tasks: [
            'Releasing a {bigamt} payment as the second approver',
            'Rebalancing the repair queue: {count} payments waiting',
            'Agreeing a later cut-off with the correspondent bank for an urgent payment',
            'Reviewing aged open items on the suspense account',
            'Coaching an officer on a returned payment'
          ] },
          { id: 'ops_invest', title: 'Payment Investigations Specialist', level: 'senior', sizes: [0, 1, 4], reportsTo: 'ops_pay_mgr', tasks: [
            'Tracing payment PY-{n} through the correspondent bank chain',
            'Answering a beneficiary bank query about missing remittance details',
            'Requesting the recall of a payment sent to the wrong account',
            'Chasing a correspondent bank that has not replied in {count} days',
            'Calculating interest compensation on a payment that arrived late'
          ] },
          { id: 'ops_pay', title: 'Payments Officer', level: 'staff', sizes: [1, 2, 8], reportsTo: 'ops_pay_mgr', tasks: [
            'Repairing a payment with an invalid IBAN',
            'Releasing the afternoon batch before the {time} cut-off',
            'Checking a payment stopped by the sanctions screening filter',
            'Returning an incoming payment because the account is closed',
            'Setting up a standing order from a signed mandate',
            'Keying a paper payment instruction for {amt}'
          ] },
          { id: 'ops_disputes', title: 'Card Disputes Analyst', level: 'staff', sizes: [0, 1, 5], reportsTo: 'ops_pay_mgr', tasks: [
            'Reviewing dispute DS-{n}: the customer says the goods never arrived',
            'Choosing the chargeback reason code under the card network rules',
            'Crediting {amt} to a customer while the dispute is open',
            'Reading a merchant\'s representment and its proof of delivery',
            'Checking {count} disputes that are close to the network deadline'
          ] },
          { id: 'ops_loan', title: 'Loan Operations Officer', level: 'staff', sizes: [0, 1, 5], reportsTo: 'ops_head', tasks: [
            'Checking conditions precedent on loan LN-{n} before the first drawdown',
            'Booking a new term loan and its repayment schedule in the core system',
            'Registering a mortgage charge at the land registry',
            'Releasing a drawdown of {bigamt} to the borrower\'s account',
            'Chasing an original signed guarantee that has not arrived'
          ] },
          { id: 'ops_recon', title: 'Reconciliations Analyst', level: 'staff', sizes: [0, 0, 3], reportsTo: 'ops_pay_mgr', tasks: [
            'Matching the nostro statement to the ledger for the dollar account',
            'Investigating {count} unmatched items older than five days',
            'Clearing a duplicate entry from the suspense account',
            'Preparing the daily list of reconciliation breaks'
          ] }
        ],
        workflows: [
          {
            id: 'payment_investigation',
            name: 'Payment investigations and exceptions',
            trigger: 'A customer or another bank asks about a payment that is missing, late, wrong or needs recalling.',
            manual: {
              steps: [
                'Find the payment and its messages in the payment system and the Swift archive',
                'Read free-text queries and work out what is being asked',
                'Write to the correspondent or beneficiary bank and wait for a reply',
                'Chase replies, sometimes through three banks in the chain',
                'Correct, return or recall the payment and tell the customer'
              ],
              time: { value: 45, unit: 'min', per: 'case' },
              pain: 'Each case means days of messages between banks, and every query has to be read and retyped by hand.'
            },
            ai: {
              summary: 'AI reads the query, pulls the payment history, opens the case and drafts the reply. Specialists handle recalls and compensation.',
              tools: ['Pega Smart Investigate Agentic Automation', 'Swift Case Management', 'Claude Sonnet 5.6 for message drafting'],
              steps: [
                { by: 'ai', text: 'Incoming MT and ISO 20022 queries are read and classified by intent' },
                { by: 'ai', text: 'Payment trail is assembled from the tracker, the ledger and earlier messages' },
                { by: 'ai', text: 'Case is opened with a summary and a suggested reply or correction' },
                { by: 'human', text: 'Specialist approves replies, recalls and corrections that move money' },
                { by: 'human', text: 'Specialist negotiates with other banks on disputed cases and compensation' }
              ],
              time: { value: 15, unit: 'min', per: 'case' }
            },
            saving: { pct: 67, perWeek: 'about 12 hours per investigations specialist' },
            basis: 'Estimate. Swift says Case Management can cut resolution time by up to 80% from today\'s 5 to 10 working days (vendor-reported, elapsed time). Pega publishes no figure. The hands-on saving rests on the share of steps automated.',
            flows: [
              { doc: 'Payment query', from: 'sh_correspondent', to: 'ops_invest', what: 'Another bank asks for missing details or says a payment cannot be applied.' },
              { doc: 'Payment check request', from: 'ops_invest', to: 'ops_pay', what: 'Asks the officer to check the original instruction and how it was booked.' },
              { doc: 'Investigation request', from: 'ops_invest', to: 'sh_correspondent', what: 'Asks the next bank in the chain where the money is and why it stopped.' },
              { doc: 'Investigation response', from: 'sh_correspondent', to: 'ops_invest', what: 'Says where the payment is, what was wrong and what was done about it.' },
              { doc: 'Recall request', from: 'ops_invest', to: 'sh_correspondent', what: 'Asks for a payment sent in error to be returned.' },
              { doc: 'Payment status update', from: 'ops_invest', to: 'contact_sr', what: 'What happened to the payment and when the customer will see the money.' },
              { doc: 'Daily breaks list', from: 'ops_recon', to: 'ops_pay_mgr', what: 'Unmatched items on the nostro and suspense accounts, oldest first, with the likely cause of each.' }
            ]
          },
          {
            id: 'card_disputes',
            name: 'Card dispute and chargeback processing',
            trigger: 'A cardholder disputes a card payment as fraud, as a billing error or as goods not received.',
            manual: {
              steps: [
                'Take the claim and collect receipts, emails and the customer statement',
                'Check the transaction data, earlier claims and whether the card was present',
                'Decide on a temporary credit and pick the reason code from the network rulebook',
                'File the chargeback in the card network portal before the deadline',
                'Read the merchant response and decide whether to continue or close',
                'Write to the customer with the outcome'
              ],
              time: { value: 35, unit: 'min', per: 'dispute' },
              pain: 'Thick rulebooks and hard deadlines: a missed date means the bank absorbs the loss.'
            },
            ai: {
              summary: 'Dispute software collects the claim, applies the network rules and files the chargeback. Analysts decide the unclear cases.',
              tools: ['Quavo QFD with Aria', 'Pega Smart Dispute Agentic Automation', 'Visa Resolve Online and Mastercom', 'Feedzai for fraud scoring'],
              steps: [
                { by: 'ai', text: 'Claim is taken in the app or by the advisor with guided questions' },
                { by: 'ai', text: 'Transaction data is checked and a temporary credit is applied where the rules allow' },
                { by: 'ai', text: 'Reason code is chosen and the chargeback is filed with the evidence attached' },
                { by: 'ai', text: 'Deadlines are tracked and customer letters are generated' },
                { by: 'human', text: 'Analyst decides unclear claims and suspected first-party fraud, and a manager approves write-offs' }
              ],
              time: { value: 10, unit: 'min', per: 'dispute' }
            },
            saving: { pct: 71, perWeek: 'about 13 hours per card disputes analyst' },
            basis: 'Estimate. Quavo reports 90% task automation at one bank and Pega cites a lender cutting resolution from 15 days to 2 (both vendor-reported). Discounted because unclear and high-value claims still need an analyst.',
            flows: [
              { doc: 'Card dispute claim', from: 'sh_customer', to: 'contact_advisor', what: 'The customer says a card payment was not theirs, was wrong or the goods never came.' },
              { doc: 'Dispute case', from: 'contact_advisor', to: 'ops_disputes', what: 'The claim with the transaction, the customer statement and any receipts.' },
              { doc: 'Fraud check request', from: 'ops_disputes', to: 'risk_fraud', what: 'Asks whether the card or account shows signs of takeover or first-party fraud.' },
              { doc: 'Chargeback', from: 'ops_disputes', to: 'sh_card_network', what: 'Claims the money back from the merchant\'s bank under a network reason code.' },
              { doc: 'Representment', from: 'sh_card_network', to: 'ops_disputes', what: 'The merchant\'s bank contests the chargeback with proof of delivery or consent.' },
              { doc: 'Write-off approval request', from: 'ops_disputes', to: 'ops_pay_mgr', what: 'A disputed amount the bank cannot win back from the merchant, for approval to absorb the loss.' },
              { doc: 'Dispute decision letter', from: 'ops_disputes', to: 'sh_customer', what: 'Tells the customer whether the credit is permanent and why.' }
            ]
          },
          {
            id: 'loan_disbursement',
            name: 'Loan booking and disbursement',
            trigger: 'A signed facility agreement arrives and the borrower asks for the first drawdown.',
            manual: {
              steps: [
                'Check each condition precedent against the credit approval and the agreement',
                'Verify signatures, guarantees and security documents and register the charge',
                'Key the loan, rate, fees and repayment schedule into the core banking system',
                'Have a second officer check the booking against the documents',
                'Release the funds and send the drawdown confirmation'
              ],
              time: { value: 5, unit: 'h', per: 'loan' },
              pain: 'One mistyped rate or missed condition becomes a loss or a security the bank cannot enforce.'
            },
            ai: {
              summary: 'AI compares the signed documents with the approval, flags gaps and prepares the booking. Officers verify and release the money.',
              tools: ['nCino Processor Digital Partner', 'Fiserv agentOS loan onboarding agent (pilot)', 'Luminance', 'Claude Opus 5.6 for document checking'],
              steps: [
                { by: 'ai', text: 'Signed agreement is compared clause by clause with the credit approval' },
                { by: 'ai', text: 'Conditions precedent checklist is filled in and missing items are listed' },
                { by: 'ai', text: 'Booking is prepared with rate, fees and schedule taken from the agreement' },
                { by: 'human', text: 'Loan operations officer verifies originals, signatures and security registration' },
                { by: 'human', text: 'A second officer approves the booking and releases the funds' }
              ],
              time: { value: 2.5, unit: 'h', per: 'loan' }
            },
            saving: { pct: 50, perWeek: 'about 10 hours per loan operations officer' },
            basis: 'Estimate. Based on the share of steps automated: document comparison and data entry are about half of the work. Fiserv put a commercial loan onboarding agent into pilot with a bank in 2026; no results were found. Release of funds stays under dual control.',
            flows: [
              { doc: 'Signed facility agreement', from: 'sh_business', to: 'lending_rm', what: 'The executed agreement with the guarantees and security documents.' },
              { doc: 'Loan closing file', from: 'lending_rm', to: 'ops_loan', what: 'Credit approval, signed agreement and security documents, ready for booking.' },
              { doc: 'Conditions precedent checklist', from: 'ops_loan', to: 'lending_rm', what: 'Lists what is satisfied and what the borrower must still deliver.' },
              { doc: 'Drawdown request', from: 'sh_business', to: 'ops_loan', what: 'The borrower asks for the money: amount, date and account to credit.' },
              { doc: 'Disbursement instruction', from: 'ops_loan', to: 'ops_pay', what: 'Approved instruction to pay the loan proceeds to the borrower.' },
              { doc: 'Funding notice', from: 'ops_loan', to: 'treasury_analyst', what: 'Tells Treasury a large drawdown is leaving so liquidity can be planned.' },
              { doc: 'Drawdown confirmation', from: 'ops_loan', to: 'sh_business', what: 'Confirms the amount paid out, the interest rate and the first repayment date.' }
            ]
          }
        ]
      },

      {
        id: 'treasury',
        name: 'Treasury and Markets',
        purpose: 'Funds the bank, manages its liquidity and interest rate risk and trades currencies and money market deals.',
        exec: 'cfo',
        kind: 'trading',
        meetings: ['Morning liquidity call', 'Asset and liability committee', 'Dealing desk market briefing', 'Unmatched trades review'],
        roles: [
          { id: 'treasury_head', title: 'Treasurer', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the liquidity coverage ratio before the morning call',
            'Deciding how much of the bond portfolio to hedge with swaps',
            'Setting the internal funding rate that loan pricing must cover',
            'Presenting the funding plan to the asset and liability committee',
            'Approving a {bigamt} placement with another bank'
          ] },
          { id: 'treasury_alm', title: 'Asset and Liability Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'treasury_head', tasks: [
            'Modeling the effect of a {pct}% deposit outflow on liquidity',
            'Calculating how a one point rate rise changes net interest income',
            'Reviewing the behavior assumptions for savings balances',
            'Drafting the hedging proposal for the fixed-rate mortgage book'
          ] },
          { id: 'treasury_dealer', title: 'FX and Money Market Dealer', level: 'senior', sizes: [0, 1, 4], reportsTo: 'treasury_head', tasks: [
            'Quoting a forward rate to {co} for a {bigamt} import payment',
            'Placing surplus cash overnight with another bank',
            'Covering the bank\'s dollar position before the {time} cut-off',
            'Booking an interest rate swap in the treasury system',
            'Checking a counterparty limit before dealing'
          ] },
          { id: 'treasury_analyst', title: 'Liquidity Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'treasury_alm', tasks: [
            'Building today\'s cash position from account balances and expected flows',
            'Forecasting next week\'s loan drawdowns and deposit maturities',
            'Calculating the daily liquidity coverage ratio',
            'Updating the charts for the committee pack',
            'Checking the liquid asset buffer of {bigamt} against the internal limit'
          ] },
          { id: 'treasury_ops', title: 'Treasury Operations Officer', level: 'staff', sizes: [0, 1, 4], reportsTo: 'treasury_head', tasks: [
            'Matching the confirmation for FX trade TR-{n} against the deal ticket',
            'Chasing a counterparty for a confirmation that is {count} hours late',
            'Checking settlement instructions before the payment is released',
            'Investigating a break between the treasury system and the nostro statement',
            'Sending a corrected confirmation after an amendment'
          ] },
          { id: 'treasury_grad', title: 'Graduate Treasury Analyst', level: 'intern', sizes: [0, 0, 2], reportsTo: 'treasury_analyst', tasks: [
            'Updating the yield curve sheet for the morning briefing',
            'Reconciling yesterday\'s deals against the dealer blotter',
            'Preparing the deposit rate comparison across {count} competitors',
            'Learning how the liquidity coverage ratio is calculated'
          ] }
        ],
        workflows: [
          {
            id: 'trade_confirmation',
            name: 'Trade confirmation and reconciliation',
            trigger: 'A dealer books an FX, money market or swap trade with a customer or another bank.',
            manual: {
              steps: [
                'Send the confirmation and wait for the counterparty version',
                'Compare amounts, rates, dates and settlement instructions line by line',
                'Read emailed and PDF confirmations from customers and key the terms',
                'Chase unmatched trades by phone and email before the cut-off',
                'Reconcile settled trades against the nostro statement the next morning',
                'Investigate every break and document how it was closed'
              ],
              time: { value: 3, unit: 'h', per: 'trading day' },
              pain: 'A handful of breaks takes most of the day, and an unmatched trade can settle wrong and cost real money.'
            },
            ai: {
              summary: 'Matching stays rule-based. AI reads unstructured confirmations and works the breaks first, escalating what needs a decision.',
              tools: ['Duco agentic workspace', 'Xceptor Confirmations', 'SmartStream Smart Reconciliations Premium', 'Murex MX.3'],
              steps: [
                { by: 'ai', text: 'Emailed and PDF confirmations are read and turned into structured trade terms' },
                { by: 'ai', text: 'Deterministic engine matches trades, payments and statement lines' },
                { by: 'ai', text: 'Agent investigates each break, finds the likely cause and proposes the fix' },
                { by: 'human', text: 'Operations officer approves amendments and calls the counterparty on real disputes' },
                { by: 'human', text: 'Dealer confirms any change to the economic terms of a trade' }
              ],
              time: { value: 1.2, unit: 'h', per: 'trading day' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per treasury operations officer' },
            basis: 'Estimate. Duco reports an average 76% cut in manual reconciliation work across 12 institutions in production trials and 73% for break investigation (vendor-reported, October 2026). Discounted for a small desk with many customer trades.',
            flows: [
              { doc: 'Deal ticket', from: 'treasury_dealer', to: 'treasury_ops', what: 'Trade date, amounts, rate, value date and counterparty for a new deal.' },
              { doc: 'Trade confirmation', from: 'treasury_ops', to: 'sh_correspondent', what: 'The bank\'s record of the trade, sent for the counterparty to match.' },
              { doc: 'Counterparty confirmation', from: 'sh_correspondent', to: 'treasury_ops', what: 'The other side\'s record of the same trade.' },
              { doc: 'Confirmation mismatch query', from: 'treasury_ops', to: 'treasury_dealer', what: 'Asks which rate or date is right when the two confirmations differ.' },
              { doc: 'Settlement instruction', from: 'treasury_ops', to: 'ops_pay', what: 'Tells Payments what to pay, to whom and on which value date.' },
              { doc: 'Payment release request', from: 'ops_pay', to: 'ops_pay_mgr', what: 'A settlement above the officer limit, keyed and checked, for the second approval before the cut-off.' },
              { doc: 'Nostro statement', from: 'sh_correspondent', to: 'treasury_ops', what: 'Yesterday\'s movements and closing balance on the bank\'s account abroad.' }
            ]
          },
          {
            id: 'alco_pack',
            name: 'Asset and liability committee pack',
            trigger: 'The monthly asset and liability committee meets in ten days.',
            manual: {
              steps: [
                'Export balances, maturities and rates from the core system and the treasury system',
                'Run the interest rate and liquidity models and paste results into spreadsheets',
                'Explain every movement in the liquidity ratios and net interest income',
                'Build the charts and write the commentary and the hedging proposal',
                'Check the numbers against Finance and circulate the pack'
              ],
              time: { value: 30, unit: 'h', per: 'monthly pack' },
              pain: 'Most of the effort is moving numbers between spreadsheets, so the analysis is thin when the meeting starts.'
            },
            ai: {
              summary: 'AI pulls the model output, explains the movements and drafts the commentary. Treasury owns the assumptions and the proposals.',
              tools: ['Regnology Risk Hub with Ask RGI', 'FIS Balance Sheet Manager', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Model output and balances are loaded with their sources and checked against the ledger' },
                { by: 'ai', text: 'Drivers of each ratio movement are explained in plain language' },
                { by: 'ai', text: 'Charts and a first draft of the commentary are produced' },
                { by: 'human', text: 'Asset and liability manager sets the assumptions and tests the explanations' },
                { by: 'human', text: 'Treasurer decides which hedging and funding proposals to put to the committee' }
              ],
              time: { value: 18, unit: 'h', per: 'monthly pack' }
            },
            saving: { pct: 40, perWeek: 'about 3 hours a week across the Treasury team, averaged over the month' },
            basis: 'Estimate. Based on the share of steps automated: data gathering, checks and first-draft commentary are about 40% of the work. Ask RGI is live for explaining data drivers, but Regnology publishes no time saving. Assumptions and proposals stay human.',
            flows: [
              { doc: 'Balance sheet extract', from: 'finance_acct', to: 'treasury_analyst', what: 'Month-end balances by product, rate and maturity from the general ledger.' },
              { doc: 'Lending pipeline forecast', from: 'lending_head', to: 'treasury_analyst', what: 'Expected loan drawdowns and repayments for the next three months.' },
              { doc: 'Competitor deposit rate table', from: 'treasury_grad', to: 'treasury_analyst', what: 'What rival banks pay on savings and term deposits this month, for the discussion on funding cost.' },
              { doc: 'Liquidity and rate risk report', from: 'treasury_analyst', to: 'treasury_head', what: 'Liquidity ratios, funding gaps and interest rate sensitivity for the month.' },
              { doc: 'Hedging proposal', from: 'treasury_alm', to: 'treasury_head', what: 'What a one point rate rise would cost the fixed-rate mortgage book and which swaps would protect the margin.' },
              { doc: 'Committee pack', from: 'treasury_head', to: 'cfo', what: 'The full pack with commentary and the hedging and funding proposals.' },
              { doc: 'Funds transfer pricing update', from: 'treasury_head', to: 'lending_head', what: 'The new internal cost of funds that loan pricing must cover.' }
            ]
          }
        ]
      },

      {
        id: 'risk',
        name: 'Risk and Compliance',
        purpose: 'Second line of defense: knows who the customers are, watches transactions for crime and fraud and keeps the bank inside the rules.',
        exec: 'cro',
        kind: 'legal',
        meetings: ['Financial crime case conference', 'Alert backlog review', 'Risk committee preparation', 'Regulatory change review'],
        roles: [
          { id: 'risk_head', title: 'Head of Compliance and MLRO', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Deciding whether case AM-{n} is reported as suspicious',
            'Signing a suspicious activity report before it is filed',
            'Briefing the examiners on the alert backlog',
            'Approving the exit of a customer who will not explain their funds',
            'Presenting the annual money laundering risk report to the board'
          ] },
          { id: 'risk_fc_mgr', title: 'Financial Crime Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'risk_head', tasks: [
            'Reassigning {count} aged alerts across the team',
            'Reviewing a sample of closed alerts for quality',
            'Tuning a monitoring rule after only {pct}% of its alerts proved useful',
            'Approving the closure of a complex investigation',
            'Agreeing which alert types the AI agent may recommend closing'
          ] },
          { id: 'risk_sr_aml', title: 'Senior AML Investigator', level: 'senior', sizes: [0, 1, 5], reportsTo: 'risk_fc_mgr', tasks: [
            'Tracing funds through {count} linked accounts in case AM-{n}',
            'Writing the narrative for suspicious activity report SAR-{n}',
            'Asking a relationship manager about a customer\'s cash deposits',
            'Reviewing a company whose payments do not match its stated business',
            'Answering a follow-up request from the Financial Intelligence Unit'
          ] },
          { id: 'risk_aml', title: 'AML Analyst', level: 'staff', sizes: [1, 2, 8], reportsTo: 'risk_fc_mgr', tasks: [
            'Reviewing a transaction monitoring alert on {bigamt} of rapid transfers',
            'Comparing a customer\'s payments with the expected activity on file',
            'Closing an alert as explained and writing the rationale',
            'Clearing a sanctions screening hit on a common name',
            'Escalating alert AL-{n} for investigation',
            'Searching for adverse media on a payment beneficiary'
          ] },
          { id: 'risk_kyc', title: 'KYC Analyst', level: 'staff', sizes: [1, 2, 7], reportsTo: 'risk_fc_mgr', tasks: [
            'Refreshing the due diligence file for {co}',
            'Checking a new beneficial owner against sanctions and PEP lists',
            'Verifying the source of wealth of a high risk customer',
            'Updating a customer risk rating from medium to high',
            'Asking the relationship manager for an updated ownership chart'
          ] },
          { id: 'risk_fraud', title: 'Fraud Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'risk_fc_mgr', tasks: [
            'Calling {name} to confirm a payment held by the fraud system',
            'Blocking online banking after a suspected account takeover',
            'Reviewing a scam claim: the customer moved {amt} to a so-called safe account',
            'Checking device and login history on a disputed transfer',
            'Asking the receiving bank to freeze stolen funds'
          ] },
          { id: 'risk_officer', title: 'Compliance Officer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'risk_head', tasks: [
            'Reading a new regulation and listing which policies it changes',
            'Testing {count} mortgage files against the conduct rules',
            'Reviewing a new savings product before launch',
            'Pulling the customer files the examiners asked to see',
            'Preparing the compliance report for the risk committee'
          ] }
        ],
        workflows: [
          {
            id: 'aml_alert',
            name: 'Transaction monitoring alert review',
            trigger: 'The monitoring system flags account activity that does not fit the customer profile.',
            manual: {
              steps: [
                'Open the alert and pull the customer file, accounts and twelve months of transactions',
                'Compare the activity with the expected behavior recorded at onboarding',
                'Search counterparties, adverse media and earlier alerts and cases',
                'Decide whether the activity is explained or needs investigation',
                'Write the rationale and close or escalate the alert',
                'Reread a sample of the closed alerts and send back the weak rationales'
              ],
              time: { value: 45, unit: 'min', per: 'alert' },
              pain: 'Most alerts turn out to be nothing, yet each one needs the same lookups and a written rationale.'
            },
            ai: {
              summary: 'An investigation agent gathers the evidence, compares it with what is normal for the customer and recommends a decision. Analysts decide.',
              tools: ['FIS AML Investigations Agent (Claude models)', 'Nasdaq Verafin Agentic AML Analysts', 'WorkFusion Isaac', 'NICE Actimize X-Sight'],
              steps: [
                { by: 'ai', text: 'Evidence is assembled from accounts, the customer file, earlier cases and public sources' },
                { by: 'ai', text: 'Activity is compared with the customer\'s own history and expected behavior' },
                { by: 'ai', text: 'Summary and recommended decision are written, each statement linked to its source' },
                { by: 'human', text: 'AML analyst confirms or overrides every recommendation before an alert closes' },
                { by: 'human', text: 'Senior investigator takes escalated cases and the manager samples closures' }
              ],
              time: { value: 15, unit: 'min', per: 'alert' }
            },
            saving: { pct: 67, perWeek: 'about 15 hours per AML analyst' },
            basis: 'Estimate. SymphonyAI cites up to 60% less investigation time at pilot institutions. FIS projects over 90% less level 1 review time at a design partner (a projection, not a measured result). Verafin customers report about 50% on sanctions alerts.',
            flows: [
              { doc: 'Unusual activity referral', from: 'branch_teller', to: 'risk_aml', what: 'A teller reports cash deposits that do not fit what the customer says they do.' },
              { doc: 'Transaction monitoring alert', from: 'ops_pay', to: 'risk_aml', what: 'Raised by the monitoring system on payments that do not fit the customer profile.' },
              { doc: 'Request for information', from: 'risk_aml', to: 'lending_rm', what: 'Asks the relationship manager what business reason explains the payments.' },
              { doc: 'Customer activity explanation', from: 'lending_rm', to: 'risk_aml', what: 'What the relationship manager knows, given without alerting the customer to the review.' },
              { doc: 'Case escalation', from: 'risk_aml', to: 'risk_sr_aml', what: 'An alert that could not be explained, with the evidence gathered so far.' },
              { doc: 'Alert quality feedback', from: 'risk_fc_mgr', to: 'risk_aml', what: 'Closed alerts from the weekly sample whose written reason would not satisfy an examiner, sent back to redo.' },
              { doc: 'Monitoring rule change proposal', from: 'risk_fc_mgr', to: 'risk_head', what: 'A rule whose alerts are rarely useful, the new threshold and what the change could miss, for approval.' }
            ]
          },
          {
            id: 'sar_filing',
            name: 'Suspicious activity report filing',
            trigger: 'An investigator concludes that activity cannot be explained and may involve crime.',
            manual: {
              steps: [
                'Rebuild the flow of funds across accounts and counterparties in a spreadsheet',
                'Collect statements, onboarding documents and earlier alerts as evidence',
                'Write the narrative: who, what, when, where and why it is suspicious',
                'Fill in the report form field by field in the filing portal',
                'Get the MLRO decision and file before the legal deadline',
                'Decide whether to restrict or exit the customer'
              ],
              time: { value: 4, unit: 'h', per: 'report' },
              pain: 'Skilled investigators spend hours on formatting and narrative while the filing deadline runs.'
            },
            ai: {
              summary: 'AI rebuilds the flow of funds, drafts the narrative from the case evidence and fills in the form. The MLRO decides and signs.',
              tools: ['Hummingbird AI', 'FIS AML Investigations Agent (Claude models)', 'Nasdaq Verafin', 'Claude Opus 5.6 for narrative drafting'],
              steps: [
                { by: 'ai', text: 'Flow of funds is reconstructed and charted from the transaction data' },
                { by: 'ai', text: 'Narrative is drafted from the case evidence, each fact linked to its source' },
                { by: 'ai', text: 'Report form is filled in and validated against the filing rules' },
                { by: 'human', text: 'Senior investigator checks every fact and rewrites where the draft is wrong or thin' },
                { by: 'human', text: 'MLRO decides whether to report, signs and files' }
              ],
              time: { value: 1.5, unit: 'h', per: 'report' }
            },
            saving: { pct: 63, perWeek: 'about 5 hours per senior AML investigator' },
            basis: 'Estimate. FIS projects over 80% less narrative preparation time at a design partner (a projection, not a measured result). A 2025 research paper cites FinCEN estimates of 25 to 315 minutes for the final stages of a report. Discounted for review.',
            flows: [
              { doc: 'Investigation case file', from: 'risk_sr_aml', to: 'risk_head', what: 'Evidence, flow of funds and a recommendation to report or not.' },
              { doc: 'Reporting decision', from: 'risk_head', to: 'risk_sr_aml', what: 'The MLRO decides whether the activity is reported and records why.' },
              { doc: 'Suspicious activity report', from: 'risk_head', to: 'sh_fiu', what: 'Who, what, when and why the bank suspects crime, with the supporting transactions.' },
              { doc: 'Follow-up information request', from: 'sh_fiu', to: 'risk_head', what: 'Asks for more statements or documents on a reported customer.' },
              { doc: 'Account restriction instruction', from: 'risk_head', to: 'ops_pay', what: 'Tells Operations to block or closely watch payments on the reported accounts.' },
              { doc: 'Customer exit recommendation', from: 'risk_head', to: 'cro', what: 'Proposes ending the relationship when the risk can no longer be managed.' }
            ]
          },
          {
            id: 'kyc_review',
            name: 'KYC periodic review and due diligence',
            trigger: 'A customer reaches the review date or a trigger such as a new owner or negative news.',
            manual: {
              steps: [
                'Pull the customer file and list which documents and data are out of date',
                'Fetch new registry extracts and redraw the ownership structure',
                'Screen owners and directors again and read the adverse media hits',
                'Compare actual account activity with what was expected',
                'Ask the relationship manager or the customer for missing information',
                'Write the review, confirm the risk rating and get approval for high risk'
              ],
              time: { value: 5, unit: 'h', per: 'review' },
              pain: 'Review backlogs grow every year, and most of the hours go on gathering data, not on judging risk.'
            },
            ai: {
              summary: 'Agents refresh registry data, screening and activity analysis and draft the review. Analysts decide the rating and the hard cases.',
              tools: ['Fenergo CLM with KYRA AI Agents', 'Nasdaq Verafin Agentic EDD Analyst', 'WorkFusion Edward and Evan', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Registry data and ownership are refreshed and changes since the last review are listed' },
                { by: 'ai', text: 'Screening and adverse media are rerun and summarized with sources' },
                { by: 'ai', text: 'Actual account activity is compared with the expected profile' },
                { by: 'ai', text: 'Draft review with a proposed risk rating and a list of gaps is prepared' },
                { by: 'human', text: 'KYC analyst resolves gaps, judges source of wealth and confirms the rating' }
              ],
              time: { value: 2, unit: 'h', per: 'review' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per KYC analyst' },
            basis: 'Estimate. Nasdaq Verafin cites a bank cutting due diligence on complex profiles from about 2 hours to 30 minutes and claims 50% less review work (vendor-reported, anonymized customers). Discounted because outreach and judgment stay with analysts.',
            flows: [
              { doc: 'KYC refresh request', from: 'risk_kyc', to: 'lending_rm', what: 'Lists the documents and answers needed from the customer for the review.' },
              { doc: 'Information request letter', from: 'lending_rm', to: 'sh_business', what: 'Asks the company for current ownership, directors and financial information.' },
              { doc: 'Updated ownership documents', from: 'sh_business', to: 'risk_kyc', what: 'New registry extract, shareholder register and identity documents for new owners.' },
              { doc: 'High risk approval request', from: 'risk_kyc', to: 'risk_head', what: 'A PEP or other high risk customer that needs senior sign-off to keep.' },
              { doc: 'Risk rating change notice', from: 'risk_kyc', to: 'risk_aml', what: 'Tells monitoring that the customer is now high risk and needs tighter thresholds.' },
              { doc: 'Due diligence file sample', from: 'risk_officer', to: 'sh_regulator', what: 'Customer files the examiners picked to test during their inspection.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance',
        purpose: 'Keeps the books, closes each month, reports capital and liquidity to the regulator and pays suppliers.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Close calendar review', 'Regulatory return sign-off', 'Provisioning committee', 'Open reconciliations review'],
        roles: [
          { id: 'finance_head', title: 'Financial Controller', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the month-end results before they go to the CFO',
            'Signing off the general ledger reconciliations',
            'Explaining a {pct}% rise in operating costs to the CFO',
            'Agreeing the year-end timetable with the external auditors',
            'Reviewing the capital ratio forecast'
          ] },
          { id: 'finance_reg_mgr', title: 'Regulatory Reporting Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'finance_head', tasks: [
            'Reviewing the capital adequacy return before sign-off',
            'Reading the regulator\'s new reporting templates for next year',
            'Explaining a movement in risk-weighted assets to the CFO',
            'Checking {count} validation errors on the liquidity return'
          ] },
          { id: 'finance_sr_acct', title: 'Senior Accountant', level: 'senior', sizes: [0, 1, 3], reportsTo: 'finance_head', tasks: [
            'Reviewing the interest accrual on the loan book',
            'Calculating the expected credit loss provision for the quarter',
            'Clearing {count} open items on the suspense account reconciliation',
            'Preparing the variance commentary for the management accounts',
            'Posting a correcting journal of {amt}'
          ] },
          { id: 'finance_reg', title: 'Regulatory Reporting Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'finance_reg_mgr', tasks: [
            'Mapping a new loan product to the regulatory reporting categories',
            'Reconciling the capital return to the general ledger',
            'Investigating why large exposures moved by {bigamt} since last quarter',
            'Fixing {count} validation errors before the submission deadline',
            'Documenting a manual adjustment for the audit trail'
          ] },
          { id: 'finance_acct', title: 'Financial Accountant', level: 'staff', sizes: [1, 1, 4], reportsTo: 'finance_sr_acct', tasks: [
            'Posting {count} month-end accrual journals',
            'Reconciling the card settlement account to the processor report',
            'Matching balances with the leasing subsidiary',
            'Preparing the fixed asset register for the audit',
            'Chasing Treasury for the month-end valuation of the bond portfolio'
          ] },
          { id: 'finance_ap', title: 'Accounts Payable Clerk', level: 'staff', sizes: [0, 1, 2], reportsTo: 'finance_sr_acct', tasks: [
            'Matching an invoice from {co} to its purchase order',
            'Keying a supplier invoice for {amt}',
            'Preparing the weekly supplier payment run',
            'Checking a change of supplier bank details by phone'
          ] },
          { id: 'finance_trainee', title: 'Finance Trainee', level: 'intern', sizes: [0, 0, 1], reportsTo: 'finance_sr_acct', tasks: [
            'Ticking {count} bank statement lines against the ledger',
            'Filing the support for month-end journals',
            'Preparing the petty cash reconciliation',
            'Studying for the accounting qualification exams'
          ] }
        ],
        workflows: [
          {
            id: 'reg_reporting',
            name: 'Regulatory capital and liquidity reporting',
            trigger: 'Quarter end: the capital, liquidity and financial returns are due at the regulator.',
            manual: {
              steps: [
                'Extract loans, deposits and exposures from the core, treasury and finance systems',
                'Map and adjust the data in spreadsheets to fit the regulatory templates',
                'Run the validation rules and fix the errors one by one',
                'Reconcile every return to the general ledger and explain movements since last quarter',
                'Write the management commentary and get CFO sign-off',
                'Submit through the regulator portal and answer follow-up questions'
              ],
              time: { value: 80, unit: 'h', per: 'quarterly return cycle' },
              pain: 'A small team rebuilds the same returns every quarter under a hard deadline, with errors found late.'
            },
            ai: {
              summary: 'The reporting platform stays deterministic. AI explains movements, triages validation errors and drafts commentary for checkers.',
              tools: ['Regnology Reporting Hub with Ask RGI', 'Regnology RGI Orchestrate (pilot)', 'Microsoft 365 Copilot', 'Claude Opus 5.6 for commentary'],
              steps: [
                { by: 'ai', text: 'Validation errors are grouped by root cause with the likely fix' },
                { by: 'ai', text: 'Movements since last quarter are explained from the underlying data drivers' },
                { by: 'ai', text: 'Reconciliation breaks to the ledger are traced and commentary is drafted' },
                { by: 'human', text: 'Reporting analyst corrects the data, approves adjustments and documents them' },
                { by: 'human', text: 'Regulatory reporting manager and CFO review and sign every return' }
              ],
              time: { value: 58, unit: 'h', per: 'quarterly return cycle' }
            },
            saving: { pct: 28, perWeek: 'about 2 hours per reporting analyst, averaged over the quarter' },
            basis: 'Estimate. Oliver Wyman work for Regnology puts 15% to 25% of reporting spend within reach of agentic workflows (directional). Regnology found only 16% of firms had AI embedded in reporting in 2026. Reporting agents are still in pilot.',
            flows: [
              { doc: 'Liquidity data submission', from: 'treasury_analyst', to: 'finance_reg', what: 'Liquid assets, expected outflows and funding by maturity for the liquidity return.' },
              { doc: 'Credit risk data submission', from: 'lending_credit_mgr', to: 'finance_reg', what: 'Exposures, ratings, collateral and arrears used to calculate risk-weighted assets.' },
              { doc: 'Draft regulatory return', from: 'finance_reg', to: 'finance_head', what: 'The completed templates with validation results and the reconciliation to the ledger.' },
              { doc: 'Movement commentary', from: 'finance_reg_mgr', to: 'finance_head', what: 'Why risk-weighted assets and the liquidity ratio moved since last quarter, in words the CFO can sign.' },
              { doc: 'Return sign-off pack', from: 'finance_head', to: 'cfo', what: 'The returns with movement commentary, for the accountable executive to sign.' },
              { doc: 'Capital and liquidity return', from: 'cfo', to: 'sh_regulator', what: 'Capital, risk exposure and liquidity figures the regulator requires every quarter.' },
              { doc: 'Regulator data query', from: 'sh_regulator', to: 'finance_reg', what: 'Asks why a reported figure moved or failed a plausibility check.' }
            ]
          },
          {
            id: 'month_end_close',
            name: 'Month-end close and reconciliations',
            trigger: 'The last business day of the month ends and the books must be closed.',
            manual: {
              steps: [
                'Reconcile nostro, suspense, card settlement and internal accounts to the ledger',
                'Calculate and post accruals for interest, fees and expenses',
                'Investigate unmatched items and post correcting journals',
                'Update the expected credit loss provision with Credit',
                'Review variances against last month and budget and write commentary',
                'Have the controller review and lock the period'
              ],
              time: { value: 6, unit: 'days', per: 'month-end close' },
              pain: 'Thousands of matched lines hide the few that matter, and the team works late for a week every month.'
            },
            ai: {
              summary: 'Close software matches transactions, proposes journals and drafts variance notes. Accountants review exceptions and judgments.',
              tools: ['BlackLine', 'FloQast', 'Microsoft 365 Copilot', 'Claude Sonnet 5.6 for variance commentary'],
              steps: [
                { by: 'ai', text: 'Account reconciliations are matched automatically and only the breaks are shown' },
                { by: 'ai', text: 'Recurring accrual journals are prepared with their support attached' },
                { by: 'ai', text: 'Variances are flagged and first-draft commentary is written' },
                { by: 'human', text: 'Accountants clear the breaks and approve every journal before posting' },
                { by: 'human', text: 'Controller decides on provisions and other judgments and locks the period' }
              ],
              time: { value: 4, unit: 'days', per: 'month-end close' }
            },
            saving: { pct: 33, perWeek: 'about 4 hours per accountant, averaged over the month' },
            basis: 'Estimate. Based on the share of steps automated: matching, recurring journals and first-draft commentary are about a third of close effort. Close vendors report larger gains on high-volume matching. Provisions and sign-off stay with people.',
            flows: [
              { doc: 'Supplier invoice', from: 'sh_appraiser', to: 'finance_ap', what: 'The appraiser bills for the valuations of the month; unpaid invoices are accrued at close.' },
              { doc: 'Provision data request', from: 'finance_sr_acct', to: 'lending_credit_mgr', what: 'Asks for updated ratings, arrears and collateral values for the loss provision.' },
              { doc: 'Credit loss provision input', from: 'lending_credit_mgr', to: 'finance_sr_acct', what: 'Loans whose risk changed and the expected loss on each.' },
              { doc: 'Reconciliation break list', from: 'finance_acct', to: 'finance_sr_acct', what: 'Unmatched items on the nostro, suspense and settlement accounts with their age.' },
              { doc: 'Journal support file', from: 'finance_trainee', to: 'finance_sr_acct', what: 'The invoice, contract or calculation behind each month-end journal, collected by the trainee for the senior to check.' },
              { doc: 'Journal entry approval', from: 'finance_sr_acct', to: 'finance_head', what: 'Correcting and accrual journals above the senior accountant limit.' },
              { doc: 'Monthly management accounts', from: 'finance_head', to: 'cfo', what: 'Income, costs, balance sheet and variance commentary for the month.' }
            ]
          }
        ]
      },

      {
        id: 'tech',
        name: 'Technology',
        purpose: 'Builds and runs the core banking, payment and digital channels and keeps them secure and available.',
        exec: 'cio',
        kind: 'engineering',
        meetings: ['Daily stand-up', 'Change advisory board', 'Incident review', 'Sprint planning'],
        roles: [
          { id: 'tech_head', title: 'Head of Engineering', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing the roadmap for the mobile banking app',
            'Deciding which of {count} legacy batch jobs to retire this year',
            'Approving the rollout of coding agents to the payments team',
            'Reviewing the availability report for the payment gateway',
            'Agreeing the audit evidence plan for the change process'
          ] },
          { id: 'tech_mgr', title: 'Engineering Manager', level: 'manager', sizes: [0, 1, 2], reportsTo: 'tech_head', tasks: [
            'Presenting {count} changes at the change advisory board',
            'Planning the sprint for the instant payments upgrade',
            'Reviewing a pull request that touches the interest calculation',
            'Unblocking a release that is waiting for a security review',
            'Running the review of last night\'s batch failure'
          ] },
          { id: 'tech_sr_eng', title: 'Senior Software Engineer', level: 'senior', sizes: [1, 1, 5], reportsTo: 'tech_mgr', tasks: [
            'Designing the interface between the loan system and the core ledger',
            'Reviewing code written by a coding agent before it merges',
            'Fixing a rounding error in the mortgage interest calculation',
            'Writing the rollback plan for change CH-{n}',
            'Pairing with an engineer on a failing payment message test'
          ] },
          { id: 'tech_eng', title: 'Software Engineer', level: 'staff', sizes: [2, 2, 7], reportsTo: 'tech_mgr', tasks: [
            'Adding a new field to the ISO 20022 payment message mapping',
            'Writing tests for the card limit change in the mobile app',
            'Fixing a bug in the statement download for ticket IT-{n}',
            'Updating the change ticket with test evidence',
            'Upgrading a library flagged by the vulnerability scanner'
          ] },
          { id: 'tech_sre', title: 'Site Reliability Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'tech_mgr', tasks: [
            'Investigating slow response times on the online banking login',
            'Restarting the overnight batch after a job failed at {time}',
            'Testing failover of the payment gateway to the second data center',
            'Writing the incident report for a {count}-minute card outage',
            'Tuning alerts that woke the on-call engineer for nothing'
          ] },
          { id: 'tech_sec', title: 'Information Security Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'tech_head', tasks: [
            'Reviewing {count} access rights for the quarterly recertification',
            'Investigating a phishing email reported by a branch',
            'Checking a new supplier\'s security questionnaire',
            'Reviewing the permissions requested for a new AI agent',
            'Triaging findings from the latest penetration test'
          ] },
          { id: 'tech_desk', title: 'IT Service Desk Analyst', level: 'staff', sizes: [0, 1, 3], station: 'counter', reportsTo: 'tech_mgr', tasks: [
            'Resetting a locked account for a teller before the branch opens',
            'Setting up laptops and system access for {count} new joiners',
            'Granting core banking access on ticket IT-{n} after the manager approved',
            'Replacing a broken card reader at a branch counter',
            'Removing all access for an employee who left today'
          ] }
        ],
        workflows: [
          {
            id: 'service_desk',
            name: 'IT service desk and access requests',
            trigger: 'An employee cannot log in, needs access to a system or reports a broken device.',
            manual: {
              steps: [
                'Read the ticket or take the call and work out what is needed',
                'Check who the user is and what access their role allows',
                'Ask the line manager and the system owner to approve by email',
                'Create or change the account in each system by hand',
                'Confirm with the user and record the approval for audit'
              ],
              time: { value: 20, unit: 'min', per: 'ticket' },
              pain: 'New joiners wait days for access, and auditors find approvals that were never recorded.'
            },
            ai: {
              summary: 'An AI agent resolves password, how-to and standard access requests and collects approvals. Analysts handle the rest.',
              tools: ['ServiceNow Now Assist AI agents', 'Atlassian Rovo in Jira Service Management', 'Freshworks Freddy AI Agent'],
              steps: [
                { by: 'ai', text: 'Request is understood in chat and matched to the service catalog' },
                { by: 'ai', text: 'Passwords are reset and standard access is granted after the user is verified' },
                { by: 'ai', text: 'Approvals are requested, chased and stored with the ticket' },
                { by: 'human', text: 'System owner approves privileged and core banking access' },
                { by: 'human', text: 'Service desk analyst handles hardware faults and anything unusual' }
              ],
              time: { value: 8, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per service desk analyst' },
            basis: 'Estimate. Freshworks reports about 66% ticket deflection with its AI agent (vendor-reported). Set lower here because a bank requires a recorded human approval for privileged access and many tickets are hardware faults.',
            flows: [
              { doc: 'Access request', from: 'branch_mgr', to: 'tech_desk', what: 'Asks for core banking access for a new teller, with the role needed.' },
              { doc: 'Access approval request', from: 'tech_desk', to: 'tech_sec', what: 'A privileged or unusual access request that needs a security check.' },
              { doc: 'Access approval', from: 'tech_sec', to: 'tech_desk', what: 'Confirms the access fits the role and breaks no segregation of duties rule.' },
              { doc: 'Incident ticket', from: 'contact_tl', to: 'tech_desk', what: 'Reports that advisors cannot open the card system, with the time it started.' },
              { doc: 'Major incident escalation', from: 'tech_desk', to: 'tech_sre', what: 'A fault that affects many users or a customer service, passed to the engineer on call.' },
              { doc: 'Incident review', from: 'tech_mgr', to: 'tech_head', what: 'Timeline, cause and fix of an outage of the payment gateway, with the number of customers affected.' },
              { doc: 'Availability report', from: 'tech_head', to: 'cio', what: 'Monthly uptime of the app, the payment gateway and core banking against target, with the outages explained.' }
            ]
          },
          {
            id: 'software_change',
            name: 'Software change and release approval',
            trigger: 'A business team asks for a change to a banking system or a defect has to be fixed.',
            manual: {
              steps: [
                'Write the requirement and the technical design for the change',
                'Write the code and the unit tests',
                'Run regression tests and collect screenshots and logs as evidence',
                'Fill in the change ticket with risk, impact, test results and rollback plan',
                'Get peer review, security review and change board approval',
                'Deploy in the change window and confirm it works in production'
              ],
              time: { value: 16, unit: 'h', per: 'change' },
              pain: 'Evidence and approvals take as long as the coding, and legacy code makes every change risky.'
            },
            ai: {
              summary: 'Coding agents write code and tests and assemble the change evidence. Engineers review every line and people approve the release.',
              tools: ['Claude Code', 'GitHub Copilot coding agent', 'Cursor', 'ServiceNow Now Assist for change tickets'],
              steps: [
                { by: 'ai', text: 'Coding agent reads the codebase, proposes the design and writes the code and tests' },
                { by: 'ai', text: 'Regression tests are run and the results are attached to the change ticket' },
                { by: 'ai', text: 'Risk, impact and rollback sections of the ticket are drafted' },
                { by: 'human', text: 'Senior engineer reviews the code and owns what is merged' },
                { by: 'human', text: 'Change advisory board approves the release into production' }
              ],
              time: { value: 10, unit: 'h', per: 'change' }
            },
            saving: { pct: 38, perWeek: 'about 6 hours per software engineer' },
            basis: 'Estimate. Evidence on coding tools is mixed: field experiments at Microsoft and Accenture found 26% more completed tasks, while a 2025 METR trial found experienced developers slower. Reviews, test evidence and approvals speed up far less.',
            flows: [
              { doc: 'Change request', from: 'ops_head', to: 'tech_mgr', what: 'Asks for a system change, with the business reason and the date it is needed.' },
              { doc: 'Technical design', from: 'tech_sr_eng', to: 'tech_mgr', what: 'How the change will be built, what it touches and how it will be tested.' },
              { doc: 'Pull request', from: 'tech_eng', to: 'tech_sr_eng', what: 'The code and tests for the change, for peer review before it merges.' },
              { doc: 'Security review request', from: 'tech_eng', to: 'tech_sec', what: 'Asks for a check of a change that touches customer data or payments.' },
              { doc: 'Change ticket', from: 'tech_mgr', to: 'cio', what: 'Risk, impact, test evidence and rollback plan, for approval to release.' },
              { doc: 'Release notice', from: 'tech_mgr', to: 'ops_head', what: 'Tells Operations what goes live, when, and what staff will see change.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets strategy and risk appetite, answers to the board and the regulator and checks that controls work.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Executive committee', 'Board and risk committee preparation', 'Regulator liaison meeting', 'Audit committee preparation'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the executive committee',
            'Tracking {count} open actions from the last board meeting',
            'Preparing the CEO for the annual meeting with the regulator',
            'Aligning department plans with the three-year strategy'
          ] },
          { id: 'exec_cosec', title: 'Company Secretary', level: 'senior', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Collecting the papers for the board risk committee',
            'Writing the minutes of the last board meeting',
            'Logging supervisory request SR-{n} and its deadline',
            'Checking that a new director passed the fit and proper assessment',
            'Updating the register of board decisions'
          ] },
          { id: 'exec_audit', title: 'Internal Auditor', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Testing {count} loan files for the credit approval audit',
            'Writing a finding on access rights that were never removed',
            'Interviewing the Head of Operations about payment controls',
            'Following up overdue audit actions with their owners',
            'Presenting the audit plan to the audit committee chair'
          ] },
          { id: 'exec_strategy', title: 'Strategy Analyst', level: 'staff', sizes: [0, 0, 1], reportsTo: 'exec_cos', tasks: [
            'Comparing the cost to income ratio with five peer banks',
            'Modeling the effect of a {pct}% fall in deposit rates on the margin',
            'Writing a note on entering the equipment leasing market',
            'Updating the monthly key performance dashboard'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Scheduling the board meeting for {time}',
            'Chasing department heads for late board papers',
            'Booking a meeting room for the examiners\' visit',
            'Preparing the CEO\'s briefing folder for the day'
          ] }
        ],
        workflows: [
          {
            id: 'board_pack',
            name: 'Board and risk committee pack',
            trigger: 'The quarterly board and risk committee meetings are three weeks away.',
            manual: {
              steps: [
                'Ask every department for its figures, risk indicators and commentary',
                'Chase late papers and fix figures that disagree between departments',
                'Check each risk indicator against the risk appetite limits set by the board',
                'Copy tables and charts into one pack and reformat them',
                'Write the executive summary and circulate drafts for comment',
                'Merge the comments and issue the final pack'
              ],
              time: { value: 50, unit: 'h', per: 'board pack' },
              pain: 'Weeks go on chasing and formatting, leaving little time to think about what the numbers mean.'
            },
            ai: {
              summary: 'AI pulls figures from source systems, checks them against limits and drafts the commentary. Executives edit the message.',
              tools: ['Microsoft 365 Copilot', 'Claude Opus 5.6', 'Pigment', 'Workday Adaptive Planning'],
              steps: [
                { by: 'ai', text: 'Figures and risk indicators are pulled from finance, risk and treasury with sources noted' },
                { by: 'ai', text: 'Limit breaches and numbers that disagree between papers are flagged' },
                { by: 'ai', text: 'Commentary and a first executive summary are drafted' },
                { by: 'human', text: 'Executives rewrite the message and decide what the board must be told' },
                { by: 'human', text: 'Company Secretary checks completeness and issues the pack' }
              ],
              time: { value: 20, unit: 'h', per: 'board pack' }
            },
            saving: { pct: 60, perWeek: 'about 2 hours a week across the executive office, averaged over the quarter' },
            basis: 'Estimate. Based on the share of steps automated: collecting, checking and first drafts are about 60% of the hours on a 50-hour pack. Workday reports planning and reporting cycles cut from weeks to days (vendor-reported). The message stays human.',
            flows: [
              { doc: 'Board paper request', from: 'exec_ea', to: 'finance_head', what: 'Asks for the quarterly figures and commentary by the paper deadline.' },
              { doc: 'Financial performance report', from: 'finance_head', to: 'exec_cosec', what: 'Results, capital and liquidity ratios and the outlook for the quarter.' },
              { doc: 'Risk appetite report', from: 'cro', to: 'exec_cosec', what: 'Each risk indicator against its board limit, with breaches explained.' },
              { doc: 'Internal audit report', from: 'exec_audit', to: 'exec_cosec', what: 'Audit findings and overdue actions for the audit committee section.' },
              { doc: 'Peer bank comparison', from: 'exec_strategy', to: 'exec_cos', what: 'Cost to income ratio, margin and loan growth next to five peer banks, for the executive summary.' },
              { doc: 'Board action tracker', from: 'exec_cos', to: 'exec_cosec', what: 'Open actions from the last board meeting with the owner and status of each, for the front of the pack.' },
              { doc: 'Draft board pack', from: 'exec_cosec', to: 'ceo', what: 'The assembled pack with the executive summary, for the CEO to edit and approve.' }
            ]
          },
          {
            id: 'supervisory_request',
            name: 'Supervisory information requests',
            trigger: 'The regulator sends a written request for information or findings after an inspection.',
            manual: {
              steps: [
                'Log the request, split it into questions and assign each to a department',
                'Search policies, committee minutes and reports for the evidence asked for',
                'Chase the owners and check that answers agree with earlier submissions',
                'Draft the response letter and the evidence index',
                'Get legal, risk and executive review and sign-off',
                'Submit before the deadline and track the commitments made'
              ],
              time: { value: 24, unit: 'h', per: 'request' },
              pain: 'Evidence sits in shared drives and inboxes, and an answer that contradicts an old one causes new findings.'
            },
            ai: {
              summary: 'An LLM agent finds the evidence across policies and minutes, checks consistency and drafts the response. Executives own every statement.',
              tools: ['Claude Opus 5.6', 'Microsoft 365 Copilot', 'Harvey'],
              steps: [
                { by: 'ai', text: 'Request is split into questions and matched to owners and earlier answers' },
                { by: 'ai', text: 'Policies, minutes and reports are searched and the evidence is cited by page' },
                { by: 'ai', text: 'Draft response is written and contradictions with past submissions are flagged' },
                { by: 'human', text: 'Department heads confirm that each answer is true and complete' },
                { by: 'human', text: 'CRO and CEO approve and sign what goes to the regulator' }
              ],
              time: { value: 12, unit: 'h', per: 'request' }
            },
            saving: { pct: 50, perWeek: 'about 3 hours per week across the company secretary and the answer owners' },
            basis: 'Estimate. Based on the share of steps automated: searching for evidence, consistency checks and first drafts are about half of the hours. No vendor figure was used. Every statement sent to a regulator is still verified and signed by people.',
            flows: [
              { doc: 'Supervisory information request', from: 'sh_regulator', to: 'exec_cosec', what: 'Questions and evidence the regulator wants answered by a set date.' },
              { doc: 'Regulatory evidence request', from: 'exec_cosec', to: 'risk_head', what: 'Asks the owner for the policy, data or minutes that answer a question.' },
              { doc: 'Evidence pack', from: 'risk_head', to: 'exec_cosec', what: 'The documents and figures that support the answer, with an index.' },
              { doc: 'Draft regulator response', from: 'exec_cosec', to: 'cro', what: 'The proposed letter with each answer linked to its evidence.' },
              { doc: 'Regulator meeting brief', from: 'exec_cos', to: 'ceo', what: 'What the regulator will ask, what the bank promised in earlier letters and where each promise stands.' },
              { doc: 'Regulator response letter', from: 'ceo', to: 'sh_regulator', what: 'The signed answers, the evidence index and the commitments the bank makes.' },
              { doc: 'Remediation action plan', from: 'cro', to: 'exec_audit', what: 'What will be fixed, by whom and by when, for audit to track.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'loan_journey',
        title: 'Follow a business loan from application to disbursement',
        intro: 'A manufacturer wants to borrow for new machinery. Trace the request through analysis, approval and booking until the money is paid out.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_business', text: 'Find the Business Customer in a meeting room on the Lending floor.', learn: 'A loan starts outside the bank, with a customer who needs money for a purpose.' },
          { type: 'role', role: 'lending_rm', text: 'Find a Commercial Relationship Manager and click them.', learn: 'The relationship manager owns the customer and proposes the deal but does not approve it.' },
          { type: 'doc', doc: 'Loan application', text: 'Turn on satellite view and catch a Loan application coming in.', learn: 'Financial statements and the security offered are the raw material of every credit decision.' },
          { type: 'role', role: 'lending_analyst', text: 'Find the Credit Analyst who receives the credit request.', learn: 'The analyst tests whether the cash flow can repay the loan, even in a bad year.' },
          { type: 'workflow', workflow: 'credit_memo', text: 'Open the Business loan application and credit memo workflow and compare manual with AI.', learn: 'AI spreads the numbers and drafts the memo. The recommendation and the approval stay with people.' },
          { type: 'doc', doc: 'Credit approval', text: 'Catch a Credit approval on its way back from the Chief Risk Officer.', learn: 'The people who sell a loan never approve it alone. Large credits go to the risk side.' },
          { type: 'dept', dept: 'ops', text: 'Go to the Payments and Operations floor, where the loan is booked.', learn: 'Operations checks every condition in the agreement before any money leaves the bank.' },
          { type: 'doc', doc: 'Disbursement instruction', text: 'Catch a Disbursement instruction: the moment the loan is paid out.', learn: 'Paying out takes two people: one prepares the payment and another releases it.' }
        ]
      },
      {
        id: 'sar_journey',
        title: 'Follow a suspicious payment from alert to regulator report',
        intro: 'A series of payments does not fit the customer. Trace the alert through review and investigation until a report reaches the authorities.',
        xp: 160,
        steps: [
          { type: 'dept', dept: 'ops', text: 'Go to the Payments and Operations floor, where the payments were processed.', learn: 'Every payment is screened and monitored. Almost all of them pass in seconds.' },
          { type: 'doc', doc: 'Transaction monitoring alert', text: 'Turn on satellite view and catch a Transaction monitoring alert.', learn: 'An alert is a question, not an accusation. Most are closed as explained.' },
          { type: 'role', role: 'risk_aml', text: 'Go to Risk and Compliance and find an AML Analyst.', learn: 'The analyst compares the activity with what the bank knows about the customer.' },
          { type: 'workflow', workflow: 'aml_alert', text: 'Open the Transaction monitoring alert review workflow and compare manual with AI.', learn: 'The agent gathers the evidence and recommends. A person confirms every closure.' },
          { type: 'doc', doc: 'Case escalation', text: 'Catch a Case escalation going to a Senior AML Investigator.', learn: 'Only alerts that cannot be explained become investigations.' },
          { type: 'role', role: 'risk_head', text: 'Find the Head of Compliance and MLRO.', learn: 'The MLRO decides whether the bank reports. The customer must never be told.' },
          { type: 'workflow', workflow: 'sar_filing', text: 'Open the Suspicious activity report filing workflow and compare manual with AI.', learn: 'AI drafts the narrative. The decision and the signature are personal legal duties.' },
          { type: 'stakeholder', stakeholder: 'sh_fiu', text: 'Find the Financial Intelligence Unit gate, where the report leaves the bank.', learn: 'The bank reports suspicion, not proof. The authorities decide what happens next.' }
        ]
      },
      {
        id: 'dispute_journey',
        title: 'Follow a card dispute from first call to chargeback',
        intro: 'A customer sees a card payment they do not recognize. Trace the claim from the first call to the card network and back.',
        xp: 110,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_customer', text: 'Find a Personal Customer at the branch counter.', learn: 'Customers reach the bank through the branch, the app and the contact center.' },
          { type: 'dept', dept: 'contact', text: 'Go to the Customer Contact Center floor.', learn: 'Most disputes start with a call or a tap in the app, not a branch visit.' },
          { type: 'role', role: 'contact_advisor', text: 'Find a Customer Service Advisor and click them.', learn: 'The advisor takes the claim and blocks the card when it may be fraud.' },
          { type: 'doc', doc: 'Dispute case', text: 'Catch a Dispute case on its way to Payments and Operations.', learn: 'The claim becomes a case with a deadline set by the card network rules.' },
          { type: 'role', role: 'ops_disputes', text: 'Find the Card Disputes Analyst who works the case.', learn: 'The reason code the analyst picks decides whether the bank wins the money back.' },
          { type: 'workflow', workflow: 'card_disputes', text: 'Open the Card dispute and chargeback processing workflow and compare manual with AI.', learn: 'Rules and deadlines are automated first. Unclear claims stay with an analyst.' },
          { type: 'stakeholder', stakeholder: 'sh_card_network', text: 'Find the Card Network gate, where the chargeback leaves the bank.', learn: 'The card network is the referee between the cardholder bank and the merchant bank.' }
        ]
      }
    ],

    quiz: [
      { q: 'Where does most of the income of a retail and commercial bank come from?', options: ['Account opening fees', 'The gap between loan and deposit interest', 'Trading currencies for its own account', 'Selling customer data'], answer: 1, why: 'Net interest income, the spread between what borrowers pay and what depositors receive, is the main earner.' },
      { q: 'Who decides whether a suspicious activity report is filed?', options: ['The relationship manager', 'The analyst who first saw the alert', 'The money laundering reporting officer', 'The customer'], answer: 2, why: 'The MLRO holds the legal duty to decide and report, and the customer must not be tipped off.' },
      { q: 'What is a credit memo for?', options: ['Telling the customer the loan is approved', 'Giving the approver the analysis and a recommendation', 'Recording a refund on an account', 'Reporting the loan to the regulator'], answer: 1, why: 'It sets out the borrower, the risks and the proposed terms so that someone independent can approve or decline.' },
      { q: 'Why does a bank hold a buffer of liquid assets?', options: ['To pay staff bonuses', 'To meet withdrawals and payments under stress', 'To avoid paying tax', 'To lend more mortgages'], answer: 1, why: 'Deposits can leave faster than loans are repaid, so the bank must be able to cover a month of stressed outflows.' },
      { q: 'What does a correspondent bank do for a smaller bank?', options: ['Audits its accounts', 'Insures its deposits', 'Holds its foreign currency accounts and routes payments', 'Sets its interest rates'], answer: 2, why: 'Cross-border payments move through accounts that banks hold with each other, known as nostro accounts.' },
      { q: 'Why may the people who sell a loan not approve it alone?', options: ['They are too busy', 'Sales targets conflict with judging risk', 'The law bans bankers from deciding', 'Customers prefer committees'], answer: 1, why: 'Separating origination from approval stops volume targets from overriding a sober view of repayment.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
