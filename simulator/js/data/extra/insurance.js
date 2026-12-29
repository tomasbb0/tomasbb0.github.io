/* Harbourline Mutual: per-role extras. What each person says when the player shadows them, what is on their
   screen, what the position earns in Portugal and how many hours a week current AI could take off them.
   Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['insurance'] = {
    roles: {
      ceo: {
        salary: [160000, 250000],
        about: 'I answer to the board and to our members for Harbourline: how much risk we keep, how we grow and whether a bad storm season leaves us solvent.',
        day: [
          'I start with the combined ratio forecast and the monthly large-loss summary, the two pages that tell me how the year is going.',
          'Mid-morning is the executive committee or a one-to-one, and this month a call with our lead reinsurance broker about 1 January.',
          'After lunch I work through the final board pack from my Chief of Staff and the draft minutes from the Corporate Secretary.',
          'I finish on what needs my name: the catastrophe response plan, a letter to the regulator, my address to the members.'
        ],
        pain: 'Before the reinsurance renewal I ask four departments for the same exposure and loss figures and get four answers that do not agree.',
        tools: ['Board portal', 'Combined ratio dashboard', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'Briefings for the board, the regulator and the reinsurance renewal with every figure traced to its source' }
      },
      coo: {
        salary: [110000, 165000],
        about: 'I run everything that happens after the sale: Claims, Customer Service, the repair network and the staffing that carries us through a storm.',
        day: [
          'First thing, I open the claims backlog dashboard and count the files older than 30 days, team by team.',
          'Then I sit with the Director of Claims and the Head of Customer Service on complaint trends and call answer times.',
          'Afternoons go to suppliers, mostly repair network rates, and to the offer approvals HR needs before a candidate walks away.',
          'Before I leave I decide on overtime for the storm surge team, from the weather warnings and the open file count.'
        ],
        pain: 'The backlog dashboard tells me a claim is old but not why, so I learn the cause in a meeting a week after it mattered.',
        tools: ['Claims backlog dashboard', 'Guidewire ClaimCenter', 'NICE CXone wallboard', 'Outlook'],
        ai: { hours: 6, first: 'A daily note on why each aging claim is stuck and which team or supplier holds it' }
      },
      cuo: {
        salary: [115000, 175000],
        about: 'I decide which risks Harbourline wants, at what price, and how much authority each underwriter holds before a case has to come up to me.',
        day: [
          'I begin with the referrals above delegated authority, this week a large warehouse risk near the coast.',
          'Late morning I chair the pricing committee, where the Chief Actuary and I settle the commercial motor rate change.',
          'After lunch I go through loss ratios by broker with the Head of Underwriting and mark the accounts to reprice.',
          'I end on the guidelines, right now the rules for electric vehicle fleets and our appetite for coastal property.'
        ],
        pain: 'By the time loss ratios by broker reach me the quarter is over, so a broker can send us poor risks for months before I act.',
        tools: ['Guidewire PolicyCenter', 'Loss ratio by broker report', 'Outlook', 'Excel'],
        ai: { hours: 5, first: 'Loss ratios by broker and segment refreshed weekly, with the accounts behind each movement' }
      },
      cfo: {
        salary: [120000, 185000],
        about: 'I look after Harbourline\'s money: the reserves for unpaid claims, our solvency capital, the investments and every figure the regulator receives.',
        day: [
          'I check cash and investment income against plan, then the size of the claim payment run that needs approval.',
          'Mid-morning the Chief Actuary takes me through the reserve recommendation before it goes to the reserve committee.',
          'After lunch I read the management accounts pack from Financial Planning and question the combined ratio forecast.',
          'Late in the day I work on the solvency capital update for the board and the recoveries still due on the October storm.'
        ],
        pain: 'The quarterly solvency return is built by hand from spreadsheets, so I sign it at the last minute and still worry about one wrong cell.',
        tools: ['Workday Adaptive Planning', 'General ledger', 'Excel', 'Board portal'],
        ai: { hours: 6, first: 'Solvency templates filled from the ledger and validated, with every variance already explained' }
      },
      cio: {
        salary: [105000, 160000],
        about: 'I am responsible for the systems Harbourline runs on, policy, claims and billing, and I choose which technology and AI vendors we bet on.',
        day: [
          'I start with overnight operations: whether the renewal batch ran and whether any major incident is still open.',
          'Then the Head of IT and Data and I go through the move of the claims system to the cloud, its dates and its cost.',
          'Afternoons belong to vendors, this month the core system license renewal and the case for an AI claims intake pilot.',
          'I close by choosing which AI vendors enter security review and preparing my cyber drill briefing for the board risk committee.'
        ],
        pain: 'Every AI vendor sends its business case and security answers in its own format, and comparing five of them fairly costs me a week.',
        tools: ['IT portfolio dashboard', 'ServiceNow', 'Outlook', 'PowerPoint'],
        ai: { hours: 4, first: 'Vendor proposals and security answers compared side by side against our own criteria' }
      },
      cro: {
        salary: [110000, 165000],
        about: 'I am paid to ask what could sink us: I set the risk limits, challenge the reserves and the capital and report to the board risk committee.',
        day: [
          'I read the solvency ratio report first and check it against the risk appetite limit the board set.',
          'Mid-morning I challenge the reserve margin with the Chief Actuary or go through the risk committee report with my head of department.',
          'After lunch I edit the own risk and solvency assessment, which the board risk committee will pick apart line by line.',
          'I finish with sign-offs: the compliance monitoring plan and new entries in the register of AI models used in pricing and claims.'
        ],
        pain: 'The own risk and solvency assessment runs past a hundred pages, and I reread all of it every year to find what actually changed.',
        tools: ['Risk register', 'Solvency ratio report', 'Board portal', 'Outlook'],
        ai: { hours: 7, first: 'Each risk report compared with the last one, with the changes and the open challenges listed' }
      },
      cs_head: {
        salary: [60000, 88000],
        about: 'I am accountable for every call, chat and email Harbourline answers, for the complaints we resolve and for the staffing behind all of it.',
        day: [
          'I open the service report: the share of calls answered within 30 seconds, abandoned calls and the email backlog.',
          'Then the Quality and Workforce Analyst and I dig into repeat contacts, to learn why people called back within a week.',
          'After lunch I rule on redress approval requests from the complaints specialists and sign the vacation schedule.',
          'I end by preparing complaint volumes and root causes for the Chief Operating Officer and reviewing the AI agent pilot.'
        ],
        pain: 'To learn why customers call back I rely on a sample of a few dozen recorded calls, so the real reasons stay guesses for months.',
        tools: ['NICE CXone reporting', 'Complaints log', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Reasons for repeat calls and complaints read from every conversation instead of a sample' }
      },
      cs_lead: {
        salary: [27000, 38000],
        about: 'I lead a team of representatives on the floor: I keep the queue moving, coach on live calls and take the callers nobody else can calm down.',
        day: [
          'We open with the morning queue huddle, then I watch the wallboard and the number of calls waiting.',
          'Before the lunch peak I move two people from email to phones, and back again once it passes.',
          'In between I listen in on a new representative\'s calls and give feedback while the call is still fresh.',
          'Escalated call notes reach me all day: a canceled policy, or a goodwill payment I can approve within my limit.'
        ],
        pain: 'An escalation reaches me as two lines of notes, so the customer explains everything again while I search the policy record.',
        tools: ['NICE CXone wallboard', 'Guidewire PolicyCenter', 'Call recording player', 'Teams'],
        ai: { hours: 8, first: 'Escalations handed over with a full summary of the call and the policy history' }
      },
      cs_complaints: {
        salary: [23000, 32000],
        about: 'I investigate complaints from start to finish and decide, within my limit, whether we got it wrong and what we owe the customer.',
        day: [
          'I log the new complaint files and send each acknowledgment before its deadline runs out.',
          'Most of the morning I pull the policy, the claim file and the letters, then replay the recorded calls to build a timeline.',
          'I ask the Claims Team Manager for a claim file summary, and often I phone the customer to apologize and agree on a resolution.',
          'In the afternoon I write final response letters with the right to appeal and log each root cause for the regulator return.'
        ],
        pain: 'I spend hours finding and replaying calls to rebuild what happened before I can even start judging the complaint.',
        tools: ['Complaints log', 'NICE CXone call recordings', 'Guidewire ClaimCenter', 'Word'],
        ai: { hours: 10, first: 'The timeline of each complaint assembled from calls, letters and the claim file' }
      },
      cs_rep: {
        salary: [15500, 20500],
        about: 'I am the voice people reach when they call Harbourline: I answer questions on coverage and bills, take payments and send documents.',
        day: [
          'I log in before the lines open, and from then on a call comes in every few minutes.',
          'For each caller I check name, date of birth and policy number, then look up the policy and the payments.',
          'Typical calls: why a renewal premium went up, a card payment for an overdue installment, a proof of insurance certificate.',
          'Accident reports I transfer to Claims intake with the policy verified, and after every call I type my notes.'
        ],
        pain: 'I answer the same five questions all day and type notes after each one, while callers with real problems wait in the same queue.',
        tools: ['Guidewire PolicyCenter', 'NICE CXone softphone', 'Guidewire BillingCenter', 'Knowledge base'],
        ai: { hours: 13, first: 'Routine coverage, billing and document requests answered without a person, plus automatic call notes' }
      },
      cs_policy: {
        salary: [17500, 24000],
        about: 'I change policies during the year: a new driver, a new car, a move. I work out the premium difference and issue the endorsement.',
        day: [
          'I take the service requests that representatives passed on overnight, each with its call notes.',
          'For every change I rekey the details into PolicyCenter, check the underwriting rules and calculate the extra or return premium.',
          'Anything outside the rules, like a home that moved into a flood zone, goes to an underwriter as an endorsement referral.',
          'Then I issue the endorsement and the new schedule and send Accounts Receivable a premium adjustment notice.'
        ],
        pain: 'A change of car takes me as long as a hard case, because I retype every field and one slip produces a wrong premium.',
        tools: ['Guidewire PolicyCenter', 'Underwriting rules guide', 'Outlook', 'Guidewire BillingCenter'],
        ai: { hours: 12, first: 'Standard changes captured, priced and issued without rekeying, leaving me the flagged ones' }
      },
      cs_quality: {
        salary: [24000, 34000],
        about: 'I measure how well we answer and plan how many people we need: I score calls, forecast volumes and build the shift plan.',
        day: [
          'I start by scoring recorded calls against the quality checklist, a few per representative each week.',
          'Calls where the cancellation rights were not explained I flag for the Team Leaders before the calibration session.',
          'After lunch I update the forecast in 30-minute intervals, this week for the days after a hailstorm.',
          'From that I build next month\'s shift plan, and I fix the knowledge base articles that keep causing wrong answers.'
        ],
        pain: 'I can listen to about one call in fifty, so my scores rest on a sample too small to be fair to anyone.',
        tools: ['NICE CXone quality and workforce', 'Excel forecast model', 'Knowledge base editor', 'Teams'],
        ai: { hours: 14, first: 'Every call scored against the checklist automatically, with missed disclosures flagged' }
      },
      cs_trainee: {
        salary: [13000, 15500],
        about: 'I am in my first months here: I answer the simple emails, listen in on calls and study the products until I may take calls alone.',
        day: [
          'Mornings I practice identity checks on recorded training calls until the three questions come without thinking.',
          'Then I sit beside a representative with a second headset and follow the billing calls on their screen.',
          'After lunch I clear document requests from the email queue, mostly proof of insurance certificates.',
          'The last hour is for the home policy wording, because the product test decides whether I go on the phones.'
        ],
        pain: 'Each document request means finding the policy, making the certificate and writing nearly the same email, dozens of times a day.',
        tools: ['Email queue', 'Guidewire PolicyCenter', 'Training call library', 'Policy wording library'],
        ai: { hours: 10, first: 'Simple document requests in the email queue answered and sent without me' }
      },
      claims_head: {
        salary: [80000, 115000],
        about: 'I answer for every claim Harbourline pays: how fast we settle, whether the amount is right and what the losses of the year cost our members.',
        day: [
          'I open the weekly large-loss report and send the reinsurer a large-loss notice on anything likely to pass our retention.',
          'Before the payment run closes I approve the settlements above my managers\' authority and read the fraud investigation reports.',
          'Midday is the large-loss review or the reserve committee, then questions from Finance on why claims costs run above budget.',
          'I end with the team managers on leakage audit findings, average days to settle and our capacity plan for the storm season.'
        ],
        pain: 'Leakage audits cover a handful of closed files a month, so I hear about overpayments long after the money has gone.',
        tools: ['Guidewire ClaimCenter', 'Weekly large-loss report', 'Outlook', 'Teams'],
        ai: { hours: 7, first: 'Every closed file checked for overpayment and missed recovery, not five per manager' }
      },
      claims_mgr: {
        salary: [46000, 65000],
        about: 'I manage a team of adjusters: I spread the open files, approve reserves and settlements above their authority and coach them on the hard calls.',
        day: [
          'At the triage stand-up I rebalance open files, so that no adjuster carries twice the load of a neighbor.',
          'Then come approvals: reserve change requests from senior adjusters, settlements over authority, payment authorizations for Finance.',
          'Around lunch I coach an adjuster on a disputed liability decision or give a complaints specialist our account of a claim.',
          'Late in the day I audit five closed files for payment accuracy and read the litigation status notes from Legal Counsel.'
        ],
        pain: 'To approve one reserve increase I reopen the whole claim file, because the request carries a number and no reasoning.',
        tools: ['Guidewire ClaimCenter', 'Team workload spreadsheet', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Approval requests that arrive with the file summary, the policy limit and the reason for the change' }
      },
      claims_sr_adj: {
        salary: [32000, 46000],
        about: 'I take the claims that are large, disputed or involve injury, and I check the repair estimates that exceed what an adjuster may approve.',
        day: [
          'I start with overnight news on my injury and commercial fire files and ask for a reserve change where the outlook moved.',
          'Mornings are for reading: an engineer report on a burst pipe, medical records, a coverage opinion back from Legal Counsel.',
          'After lunch I negotiate a bodily injury settlement by phone and review repair estimates that came in over the guide price.',
          'I close by sending recovery demands to other insurers and updating the Reserving Actuary on my open large losses.'
        ],
        pain: 'One injury claim can bring hundreds of pages of medical records, and I read them all to find the few lines that set the value.',
        tools: ['Guidewire ClaimCenter', 'Medical and engineer report viewer', 'Outlook', 'Word'],
        ai: { hours: 11, first: 'Medical and engineer reports reduced to a chronology with page references' }
      },
      claims_adj: {
        salary: [21000, 30000],
        about: 'I work out what happened, whether the policy covers it and what the claim is worth, and then I make sure the customer gets paid.',
        day: [
          'I sort my queue first: files I can settle today, files waiting on a document, new first notice of loss forms.',
          'Then I read statements and photos, call the customer about how the accident happened and ask Underwriting to confirm coverage.',
          'After lunch I compare repair shop quotes, calculate the settlement after the deductible and write the settlement letter.',
          'The last hour is chasing and confirming: a missing police report, an invoice approval that Accounts Payable is waiting for.'
        ],
        pain: 'Most of my day goes on reading files, comparing two quotes line by line and chasing papers, and very little on the actual decision.',
        tools: ['Guidewire ClaimCenter', 'Repair estimate portal', 'Outlook', 'Excel settlement calculator'],
        ai: { hours: 13, first: 'A file summary, the quote comparison and a draft settlement letter ready when I open a claim' }
      },
      claims_intake: {
        salary: [16500, 22000],
        about: 'I take the first report after an accident, a storm or a burst pipe and open the claim so that an adjuster can start without calling back.',
        day: [
          'The phones start early, with callers who are still shaken and calls transferred from the service line.',
          'While the customer talks I type the loss details into ClaimCenter and check that the policy was in force on the loss date.',
          'After each call I send the claim acknowledgment and ask for photos and a repair quote by email.',
          'Between calls I work the app and email reports, then assign each new claim to an adjuster from the roster spreadsheet.'
        ],
        pain: 'I type while people are still telling me what happened, miss details, and then call them back for what I did not catch.',
        tools: ['Guidewire ClaimCenter', 'NICE CXone softphone', 'Guidewire PolicyCenter', 'Adjuster roster spreadsheet'],
        ai: { hours: 10, first: 'The loss captured from the call itself, with photos and documents attached to the new claim' }
      },
      claims_fraud: {
        salary: [30000, 44000],
        about: 'I investigate the claims that do not add up and recommend to the Director of Claims whether we pay or deny, with evidence that holds up.',
        day: [
          'I read the fraud referrals adjusters sent yesterday and choose which ones deserve a full case.',
          'Then I search the industry claims database for the people and vehicles involved and inspect photo metadata for editing.',
          'Some afternoons I interview a witness to a suspected staged collision or request receipts and records from the policyholder.',
          'I finish by writing the investigation report and sending any draft denial to Legal Counsel for review.'
        ],
        pain: 'To connect one claim to others I search several systems name by name and draw the links by hand, so only obvious cases get a full look.',
        tools: ['Verisk ClaimSearch', 'Guidewire ClaimCenter', 'Photo metadata viewer', 'Excel link chart'],
        ai: { hours: 15, first: 'Links between claimants, vehicles, addresses and repair shops mapped across all claims' }
      },
      claims_trainee: {
        salary: [13500, 16500],
        about: 'I am learning to handle claims: I index the incoming documents, listen in on a senior adjuster\'s calls and draft the simplest settlements.',
        day: [
          'I begin with the overnight mail: every police report, invoice and photo has to be indexed to the right open claim.',
          'Mid-morning I join the Senior Claims Adjuster on a property inspection call and write down what was asked and why.',
          'After lunch I draft windshield settlements, which my senior checks line by line before anything goes out.',
          'When the queue is empty I study the motor policy wording for the licensing exam.'
        ],
        pain: 'Indexing is the same six clicks for hundreds of documents, and one mistyped claim number sends a police report into the wrong file.',
        tools: ['ClaimCenter document inbox', 'Guidewire ClaimCenter', 'Motor policy wording', 'Outlook'],
        ai: { hours: 16, first: 'Incoming documents read, named and attached to the right claim file' }
      },
      uw_head: {
        salary: [80000, 115000],
        about: 'I own the underwriting result: what we write, how disciplined our pricing is and which underwriter may sign what.',
        day: [
          'I clear the referrals above manager authority before the referral committee meets.',
          'Then I check written premium against the annual plan and the hit ratio by broker with my managers.',
          'After lunch I read the rate change proposal from the Chief Actuary and the appetite feedback notes from the account executives.',
          'I end on policy: the appetite statement for cyber risks and the portfolio review I present to the Chief Underwriting Officer.'
        ],
        pain: 'The quarterly portfolio review costs my team a week of exports from PolicyCenter that never quite match the plan figures in Finance.',
        tools: ['Guidewire PolicyCenter', 'Written premium against plan report', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'The portfolio review assembled from PolicyCenter, with premium and hit ratio against plan' }
      },
      uw_mgr: {
        salary: [50000, 72000],
        about: 'I run a team of underwriters: I spread the submissions, rule on the referrals they send up and check that our prices follow the rating guide.',
        day: [
          'I open the submission queue and move work around, so the oldest broker emails are not stuck with the busiest underwriter.',
          'Next I answer each underwriting referral with a referral decision: approve, decline or change the terms.',
          'After lunch I coach on a declined risk or take a call from the Sales Manager about slow quote turnaround.',
          'Each week I audit a sample of bound policies for pricing discipline and sign off on user testing of new rating tables.'
        ],
        pain: 'I audit twenty bound policies a month out of several hundred, comparing each price with the rating guide by hand.',
        tools: ['Guidewire PolicyCenter', 'Shared submissions inbox', 'Excel audit sample', 'Teams'],
        ai: { hours: 8, first: 'Every bound policy checked against the rating guide, with the exceptions listed for review' }
      },
      uw_sr: {
        salary: [38000, 56000],
        about: 'I price the risks the rating guide cannot: multi-site manufacturers, loss-making fleets, a single site so large it needs its own reinsurance.',
        day: [
          'I start with the renewal terms colleagues sent me for a second opinion on accounts that lost money.',
          'Mornings I read loss runs and the survey report on sprinkler protection for a large new manufacturing risk.',
          'When the guide runs out I send Pricing a support request, and for the biggest sites I offer a share to a reinsurer.',
          'Afternoons are phone calls with brokers on terms, then referral notes for whatever sits outside my authority.'
        ],
        pain: 'A fleet\'s loss history arrives as scanned loss runs from three previous insurers, and I rebuild five years of claims by hand before I can price.',
        tools: ['Guidewire PolicyCenter', 'Excel rating model', 'Outlook', 'Survey report library'],
        ai: { hours: 10, first: 'Loss runs and survey reports read into one clean loss history for each risk' }
      },
      uw_underwriter: {
        salary: [26000, 37000],
        about: 'I read what brokers send in, decide whether Harbourline wants the risk, price it and send the quote. Renewals on my accounts are mine too.',
        day: [
          'I open the overnight submissions and rekey names, addresses, sums insured and loss history into PolicyCenter.',
          'For each one I check the appetite guide and the sanctions lists, look up flood and crime scores and rate it in a spreadsheet.',
          'Quotes go out to the broker, risks beyond my authority go to my manager, and I decline what we do not want with reasons.',
          'Late afternoon belongs to renewal packs, endorsement referrals from Policy Service and brokers who have not answered.'
        ],
        pain: 'I spend most of each submission retyping what the broker already wrote, so the good risks sit in the queue until the broker goes elsewhere.',
        tools: ['Guidewire PolicyCenter', 'Excel rating sheet', 'Outlook', 'Flood and crime score lookup'],
        ai: { hours: 16, first: 'Submissions read and keyed before I open them, with hazard and sanctions checks attached' }
      },
      uw_assistant: {
        salary: [17000, 23000],
        about: 'I keep the paperwork of underwriting moving: I register submissions, issue the policy documents after a bind order and confirm coverage for Claims.',
        day: [
          'I register the new broker submissions, check that no other broker already sent the same risk and pass on a summary.',
          'Bind orders come next: I copy the agreed terms into PolicyCenter and assemble the schedule, wording and endorsements.',
          'I compare that pack with the quote line by line, send it to the underwriter and raise the premium debit note for Finance.',
          'In between I answer coverage verification requests from adjusters and chase brokers for missing proposal forms.'
        ],
        pain: 'Issuing one policy means copying the same terms into three documents and comparing them by eye with the quote, so policies go out weeks late.',
        tools: ['Guidewire PolicyCenter', 'Policy document templates', 'Outlook', 'Shared submissions inbox'],
        ai: { hours: 18, first: 'Policy documents built from the bound quote and compared with it, differences listed' }
      },
      uw_survey: {
        salary: [34000, 50000],
        about: 'I visit the factories, warehouses and schools we insure, judge how badly they could burn or flood and say what must be fixed.',
        day: [
          'Most mornings I am on site in boots and a hard hat, testing a sprinkler system or photographing the condition of a roof.',
          'I walk the building with the site manager and check whether the improvements we required last year were really done.',
          'Back at my desk I estimate the maximum loss from a fire, for example at a food factory with a single production hall.',
          'Then I write the risk survey report with its improvement requirements and send it to the underwriter before renewal.'
        ],
        pain: 'A half-day site visit turns into a full day of writing, as I type up handwritten notes and sort two hundred photos into a report.',
        tools: ['Risk survey report in Word', 'Site photo library', 'Maximum loss estimate in Excel', 'Guidewire PolicyCenter'],
        ai: { hours: 6, first: 'The survey report drafted from my dictated notes and captioned site photos' }
      },
      uw_trainee: {
        salary: [13500, 16500],
        about: 'I am learning to underwrite: I summarize submissions for the Senior Underwriter, run the sanctions checks and work through the rating guide.',
        day: [
          'I pick up two or three broker submissions and write a one-page summary of each for the Senior Underwriter.',
          'Then I check each company and its directors against the sanctions lists and save the proof in the file.',
          'Around midday I sit in on a broker call and note how my senior argues about price and terms.',
          'The afternoon is the property rating guide: I rate old cases and compare my price with what was really charged.'
        ],
        pain: 'One sanctions check means pasting the name of each director into several lists and saving a screenshot of every empty result.',
        tools: ['Sanctions screening portal', 'Guidewire PolicyCenter', 'Property rating guide', 'Word'],
        ai: { hours: 14, first: 'Sanctions and company checks run and logged for every name on a submission' }
      },
      dist_head: {
        salary: [75000, 110000],
        about: 'I am responsible for where our premium comes from: which brokers we appoint, what commission we pay and how the direct sales team performs.',
        day: [
          'Monday starts with the sales pipeline call, where I compare new business premium by broker with the annual plan.',
          'Then I read the broker review packs from the account executives and decide on any commission change they propose.',
          'After lunch I approve new broker appointments, sign broker agreements from Legal Counsel or negotiate a profit commission.',
          'I keep the end of the day for the executive committee update and, this month, our booth at the regional broker conference.'
        ],
        pain: 'To decide whether a loss-making broker stays I wait for premium from one team and loss ratios from another, then reconcile them myself.',
        tools: ['Salesforce', 'New business against plan report', 'Outlook', 'PowerPoint'],
        ai: { hours: 5, first: 'One live view of each broker with premium, hit ratio and loss ratio already reconciled' }
      },
      dist_mgr: {
        salary: [45000, 64000],
        about: 'I manage the account executives and the direct sales agents: I set their targets, go along on visits and fix what stops them from selling.',
        day: [
          'I check the quote-to-bind ratio for my region and which quotes have waited longest for an answer from Underwriting.',
          'Twice a week I ride along on a broker visit with a new account executive and debrief in the car afterward.',
          'Back in the office I listen to recorded sales calls with a direct sales agent, and we choose one thing to change.',
          'I end by setting visit targets for the month and escalating slow quote turnaround to the Underwriting Manager.'
        ],
        pain: 'My view of the pipeline is whatever the executives remembered to log in the CRM, so I phone around for updates before every Monday call.',
        tools: ['Salesforce', 'Sales call recordings', 'Quote-to-bind report in Excel', 'Teams'],
        ai: { hours: 7, first: 'A pipeline that updates itself from calls and visits, with call summaries ready for coaching' }
      },
      dist_bdm: {
        salary: [34000, 50000],
        about: 'I look after a panel of brokers: I explain what Harbourline wants to insure, chase their open quotes and review how each relationship performs.',
        day: [
          'I start with the renewal at-risk list, so that a broker hears about a price rise from me before the terms arrive.',
          'Late morning I am on the road, walking a brokerage through our new commercial property appetite.',
          'Back at my desk I build the next broker review from the production report and the loss ratio report, in a spreadsheet.',
          'Before I stop I chase quotes that are about to expire and log my visit notes and next steps in the CRM.'
        ],
        pain: 'Each broker review costs me half a day of exports from three systems and spreadsheet tables, time I would rather spend with the broker.',
        tools: ['Salesforce', 'Broker review spreadsheet', 'Outlook', 'PowerPoint'],
        ai: { hours: 8, first: 'The broker scorecard and meeting brief built from live data, and visit notes written up for me' }
      },
      dist_agent: {
        salary: [16500, 23000],
        about: 'I sell home and motor insurance directly to people who call or leave a web inquiry: I quote, explain the coverage and close the sale.',
        day: [
          'I begin with the web lead list from Marketing and call back the people who abandoned a quote last night.',
          'On each call I ask the thirty rating questions, key the answers into the quote screen and read out the price.',
          'Then I explain the coverage levels, the deductible and the main exclusions, and record that I did.',
          'When someone buys I take the first payment, confirm the start date and send the policy documents.'
        ],
        pain: 'By the time I call a lead back it has gone cold, and on the calls I do get I am typing thirty answers instead of advising.',
        tools: ['Guidewire PolicyCenter quote screen', 'Salesforce lead list', 'NICE CXone softphone', 'Card payment terminal'],
        ai: { hours: 13, first: 'Leads answered at once and the rating questions collected before I join the call' }
      },
      dist_support: {
        salary: [18000, 25000],
        about: 'I get new brokers ready to trade with us and keep their records right: licenses, portal logins, commission rates and the questions that follow.',
        day: [
          'I open the onboarding files from the account executives and list what each broker still owes us.',
          'I check every license on the regulator register, collect the errors and omissions certificate and screen the owners.',
          'Complete files go to Compliance as a due diligence file, and I ask the service desk for the portal logins.',
          'Afternoons I update commission rates in the policy system and answer brokers about missing commission payments.'
        ],
        pain: 'A new broker waits weeks to quote while I chase certificates by email and retype the same details into the policy system and the portal.',
        tools: ['Guidewire PolicyCenter', 'Regulator license register', 'Broker onboarding tracker in Excel', 'Outlook'],
        ai: { hours: 9, first: 'Broker documents collected and read, licenses verified and the setup filled in from them' }
      },
      dist_marketing: {
        salary: [20000, 29000],
        about: 'I write and send what brokers and customers read from us: the broker newsletter, the email campaigns and the one-pagers for each product.',
        day: [
          'I draft the monthly broker newsletter from the appetite changes Underwriting agreed last week.',
          'Then I build the email campaign for the landlord product launch and send the price promotion wording to Compliance.',
          'While I wait for approval I update the product one-pagers to match the latest wording review.',
          'At the end of the day I pass the web lead list to the direct sales agents and report leads and cost per quote.'
        ],
        pain: 'Every wording change sends me back through a dozen one-pagers and emails by hand, and each version waits days for Compliance approval.',
        tools: ['HubSpot', 'Product one-pager templates', 'Web analytics dashboard', 'Outlook'],
        ai: { hours: 12, first: 'First drafts of newsletters and campaigns, checked against the approved wording before review' }
      },
      dist_ops: {
        salary: [28000, 40000],
        about: 'I keep the sales numbers honest: the broker ranking, the commission statements, the CRM data and the new business forecast.',
        day: [
          'I refresh the broker ranking by premium and loss ratio from exports of the policy system and the CRM.',
          'Before the commission run I check each broker statement against the agreed commission schedule, line by line.',
          'Some part of every day I merge duplicate broker records that crept into the CRM.',
          'Toward the end of the month I forecast new business premium for the quarter and explain the gap to plan.'
        ],
        pain: 'Before any analysis I spend a day stitching exports together, because the same broker has three spellings across our systems.',
        tools: ['Salesforce', 'Excel broker ranking', 'Guidewire PolicyCenter', 'Snowflake'],
        ai: { hours: 13, first: 'Duplicate broker records matched and merged, and commission statements checked against the schedule' }
      },
      act_head: {
        salary: [95000, 140000],
        about: 'I sign for the two numbers an insurer lives on: the price of each risk and the reserves we hold for claims not yet paid.',
        day: [
          'I read the reserve report from the Reserving Actuary and mark every judgment I want defended.',
          'Late morning I challenge the pricing team, today on the trend assumption inside the motor injury model.',
          'After lunch I take the reserve recommendation to the Chief Financial Officer and the rate plan to the Chief Underwriting Officer.',
          'Near year end my evenings go to the actuarial opinion and to explaining to the board why old claims developed worse than expected.'
        ],
        pain: 'The reports reach me days before committee, because my team spends two weeks building triangles and has two days left to question them.',
        tools: ['Reserve review workbook in Excel', 'Loss ratio dashboard by product', 'Board portal', 'Outlook'],
        ai: { hours: 4, first: 'Reserve and pricing reports that arrive with diagnostics run and unusual movements flagged' }
      },
      act_pricing_mgr: {
        salary: [58000, 82000],
        about: 'I lead the pricing team: I decide which models we rebuild next, check every rate change before committee and get it live with IT.',
        day: [
          'I open the weekly conversion and retention monitor to see how the last rate change is landing.',
          'Then I review the pricing memo for the home rate change, factor by factor, before the pricing committee sees it.',
          'I test whether any rating factor acts as a proxy for a protected characteristic, and I write down how I checked.',
          'Afternoons I rank the model rebuild backlog with the pricing actuaries and agree on release dates with IT.'
        ],
        pain: 'An approved rate change waits weeks in IT testing, so the experience my team priced on is already months old when the rates go live.',
        tools: ['WTW Radar', 'Conversion and retention monitor', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'Fairness and customer impact checks run on every candidate model before the memo is written' }
      },
      act_reserving: {
        salary: [44000, 66000],
        about: 'I estimate what Harbourline still owes on claims that are open or not yet reported, class by class, and I defend that estimate.',
        day: [
          'In close weeks I start from the development triangles the analyst built and check them against the ledger.',
          'I select development factors on the motor injury triangle and run several reserving methods side by side.',
          'Where actual claims differ from expected I call a Claims Team Manager, today about a jump in case reserves.',
          'Then I write the reserve report for the Chief Actuary and send Finance the reserve booking instruction.'
        ],
        pain: 'Most of my two weeks goes on building and reconciling triangles in spreadsheets, which leaves a day or two to question the result.',
        tools: ['Reserving model in Excel', 'Snowflake', 'Guidewire ClaimCenter', 'Word'],
        ai: { hours: 6, first: 'Standard reserving methods run on reconciled triangles, with odd development flagged by class' }
      },
      act_pricing: {
        salary: [42000, 62000],
        about: 'I build the models behind our prices and turn them into rate changes, so that each customer pays close to what their risk costs.',
        day: [
          'I fit a claim frequency model on five years of motor data, or test whether a roof-age factor improves the home model.',
          'Then I simulate the change: how much premium it moves and how many customers would see a steep rise.',
          'A Senior Underwriter usually needs a technical price for a large risk, so I stop and work that out.',
          'I end on the pricing memo for the committee and the rating table update that IT will load and test.'
        ],
        pain: 'Before I can model anything I spend weeks getting extracts, reconciling them to the ledger and cleaning them factor by factor.',
        tools: ['WTW Radar', 'Snowflake', 'Excel', 'Competitor price comparison sheet'],
        ai: { hours: 7, first: 'Data prepared and candidate models fitted, with a first draft of the pricing memo' }
      },
      act_analyst: {
        salary: [23000, 33000],
        about: 'I prepare the data the actuaries rely on: I request the extracts, build the loss triangles and keep the loss ratio dashboard current.',
        day: [
          'I check whether the data extract I requested from the Data Engineer arrived and whether its totals match the ledger.',
          'Then I clean it: this morning a few hundred claims with missing cause codes, which I fix one by one.',
          'After lunch I build the loss triangles for the Reserving Actuary and run the report of large losses.',
          'Before I leave I refresh the monthly loss ratio dashboard by product, then study for my next actuarial exam.'
        ],
        pain: 'I rebuild the same triangles every quarter by copying extracts into spreadsheets, and a single shifted column costs me a day to find.',
        tools: ['Excel triangle workbook', 'Snowflake', 'Loss ratio dashboard by product', 'Outlook'],
        ai: { hours: 13, first: 'Loss triangles built from the claims data and reconciled to the ledger automatically' }
      },
      act_cat: {
        salary: [36000, 52000],
        about: 'I model what a windstorm or a flood would cost us: where our insured values sit, how they pile up and how much reinsurance that calls for.',
        day: [
          'I add the new commercial addresses to the exposure file and geocode them, correcting the ones that land in the sea.',
          'Then I run the windstorm model on the full property portfolio, which takes most of the morning.',
          'While it runs I map the insured values concentrated in one coastal town for the catastrophe exposure review.',
          'Later I estimate the 1 in 200 year flood loss for the capital calculation and build the exposure data pack for the reinsurers.'
        ],
        pain: 'A third of my week goes on fixing addresses that will not geocode, because one misplaced warehouse changes the loss estimate.',
        tools: ['Catastrophe model', 'Exposure file in Excel', 'Mapping and geocoding tool', 'Snowflake'],
        ai: { hours: 8, first: 'Addresses cleaned and geocoded, and the exposure data pack assembled for the renewal' }
      },
      act_trainee: {
        salary: [16500, 21500],
        about: 'I am a mathematics graduate in my first actuarial job: I check the numbers, rerun the models and prepare the charts while I sit my exams.',
        day: [
          'I tick a triangle spreadsheet against the claims system totals, cell by cell, until both agree.',
          'Then I rerun the reserve model from last quarter with the new data and note every figure that moved.',
          'After lunch I prepare the charts for the reserve committee pack, in the format the Chief Actuary insists on.',
          'On quiet afternoons I document the steps of the pricing data pipeline, which so far lived in one colleague\'s head.'
        ],
        pain: 'Checking a triangle against the claims system is hours of comparing two screens, and nobody can say afterward how carefully I looked.',
        tools: ['Excel triangle workbook', 'Guidewire ClaimCenter reports', 'PowerPoint', 'Snowflake'],
        ai: { hours: 15, first: 'Spreadsheet totals checked against the claims system and committee charts produced' }
      },
      fin_controller: {
        salary: [72000, 105000],
        about: 'I keep Harbourline\'s books and put my name to them: the monthly accounts, the solvency return and the second signature on every payment run.',
        day: [
          'My day opens with the daily payment run sign-off: I read the payment run file from Accounts Payable and give the second approval.',
          'In close weeks I review the balance sheet reconciliations, starting with the claims subledger reconciliation from the Financial Accountant.',
          'Early afternoon I check the quarterly solvency return against the ledger and send the solvency ratio report to the risk team.',
          'Later the external auditors want the reserve booking process explained, or I chair the receivables aging review on overdue broker balances.'
        ],
        pain: 'To approve a reconciliation I reopen the spreadsheet behind it, because a signed total does not show me what was left unmatched.',
        tools: ['General ledger', 'Reconciliation workbooks in Excel', 'Banking portal', 'Outlook'],
        ai: { hours: 7, first: 'Reconciliations that arrive already matched, with only the unexplained items left for me to judge' }
      },
      fin_mgr: {
        salary: [40000, 57000],
        about: 'I run payables and receivables: money out to claimants and repair shops, premium in from brokers, and the controls that keep both honest.',
        day: [
          'I look at both queues first, invoices in payables and broker statements in receivables, and move people toward the longer one.',
          'A change of supplier bank details waits for me: I call the repair shop on a number we already hold, never the one in the email.',
          'Midday I go down the unallocated cash list, oldest items first, and agree on a payment plan with a broker that has fallen behind.',
          'Once a week I test the control against duplicate claim payments by searching a sample of payments for the same invoice twice.'
        ],
        pain: 'Each line on the unallocated cash list means digging through bank entries and broker emails, so the list grows faster than my team clears it.',
        tools: ['Guidewire BillingCenter', 'Unallocated cash list in Excel', 'Banking portal', 'Teams'],
        ai: { hours: 8, first: 'Unallocated cash traced to its policy and broker, with a proposed allocation for each item' }
      },
      fin_accountant: {
        salary: [30000, 43000],
        about: 'I close the books every month: I reconcile the claims and policy systems to the ledger, post the journals and fill out the solvency templates.',
        day: [
          'In close week I start with the month-end bank statement and tick it against the ledger, account by account.',
          'Next I reconcile the claims system to the ledger and write up every difference for the Financial Controller.',
          'In the afternoon I post journals: accruals, unearned premium and the reserve movements in the Reserving Actuary\'s booking instruction.',
          'At quarter end my last hours go to the solvency reporting templates, which I fill cell by cell from my own spreadsheets.'
        ],
        pain: 'For the first two weeks of every month I match the claims system to the ledger line by line and hunt for differences of a few euros.',
        tools: ['General ledger', 'Excel reconciliation workbook', 'Guidewire ClaimCenter reports', 'Solvency reporting templates'],
        ai: { hours: 9, first: 'Subledgers reconciled to the ledger daily and recurring journals drafted, with the breaks listed' }
      },
      fin_ap: {
        salary: [16500, 22500],
        about: 'I pay what Harbourline owes: claim settlements to customers and the invoices of repair shops and law firms, all in the daily payment run.',
        day: [
          'I download the payment authorizations the claims managers approved yesterday and open the invoices that arrived overnight.',
          'I match each repair shop invoice to its claim and the approved estimate, and wait for the adjuster\'s invoice approval before I pay.',
          'Before noon I check payee names against bank accounts, key the run into the banking portal and send the file for second approval.',
          'Afternoons I post the payments to the ledger, send remittance advices and reissue whatever bounced on a closed account.'
        ],
        pain: 'I compare every invoice with its estimate and every payee with a bank account by eye, hundreds of times a day, and a duplicate still slips through.',
        tools: ['Guidewire ClaimCenter payments', 'Banking portal', 'Invoice inbox in Outlook', 'General ledger'],
        ai: { hours: 14, first: 'Invoices matched to the claim and the approved estimate, with payee and duplicate checks on every payment' }
      },
      fin_ar: {
        salary: [17500, 24500],
        about: 'I make sure the premium we are owed arrives and lands on the right policy, whether it comes in a broker\'s monthly transfer or by direct debit.',
        day: [
          'I begin with the bank statement and allocate yesterday\'s direct debit receipts to customer policies in BillingCenter.',
          'Then a broker statement: one transfer covering a few hundred policies, which I match to the expected premium line by line.',
          'I check the commission the broker kept against the schedule and email an unmatched items query about the lines that do not fit.',
          'Late in the day I answer billing queries from the service line and send overdue premium notices to the underwriters.'
        ],
        pain: 'Every broker sends its statement in a different layout, so I reshuffle hundreds of lines in a spreadsheet before I can match one payment.',
        tools: ['Guidewire BillingCenter', 'Broker statements in Excel and PDF', 'Banking portal', 'Outlook'],
        ai: { hours: 12, first: 'Broker statements read in any layout and matched to policies, with the commission checked' }
      },
      fin_fpa: {
        salary: [32000, 47000],
        about: 'I turn the ledger into a forecast: I track the combined ratio, compare each department with its budget and write the monthly management accounts pack.',
        day: [
          'I update the combined ratio forecast with the latest claims, from the data extract I requested from the Data Engineer.',
          'Mid-morning I compare expenses with budget by department and send a budget variance query where the gap is large, often to Claims.',
          'When the Chief Financial Officer has a question I model it, such as what a rate rise does to premium next year.',
          'In the last week of the month I check investment income on the asset manager statement and write the commentary for the pack.'
        ],
        pain: 'I wait up to two weeks for a data extract, then explain each variance by emailing department heads and pasting their answers into the pack.',
        tools: ['Workday Adaptive Planning', 'Excel forecast model', 'PowerPoint', 'Asset manager statement'],
        ai: { hours: 11, first: 'Variance commentary drafted from the ledger with its sources, ready for me to challenge' }
      },
      fin_ri: {
        salary: [31000, 45000],
        about: 'I account for the insurance Harbourline buys for itself: I work out what our reinsurers owe us on large losses and make sure they pay.',
        day: [
          'I go through the large claims that passed our retention and calculate each recovery from the treaty terms.',
          'For a big fire claim I send a cash call through the reinsurance broker, with the paid claims listed as the treaty requires.',
          'When the reinsurance broker statement arrives I reconcile it to my treaty records and book the quarterly excess of loss premium.',
          'On Fridays I chase: one reinsurer still owes us its share of the October storm, and that recovery is now 90 days overdue.'
        ],
        pain: 'For each recovery I reread the treaty for retention and limits, then rebuild the list of paid claims by hand as proof for the reinsurer.',
        tools: ['Treaty records in Excel', 'General ledger', 'Reinsurance broker statements', 'Guidewire ClaimCenter'],
        ai: { hours: 10, first: 'Recoveries calculated from the treaty terms and paid claims, with the supporting schedule built' }
      },
      it_head: {
        salary: [82000, 120000],
        about: 'I run IT and Data day to day: what gets built first, what goes live and when, and whether the systems and the data behind them can be trusted.',
        day: [
          'I start with last night: failed batches, open incidents and whether anything calls for a major incident review.',
          'Mid-morning I rank the change backlog with Underwriting and Claims, who each believe their request comes first.',
          'At the change advisory board I give release approval for the week, and I sign off on the disaster recovery test plan.',
          'The rest of the day I compare cloud migration cost with budget, send vendor contracts to Legal Counsel and interview data engineers.'
        ],
        pain: 'To rank the backlog I read two hundred change requests written two hundred ways and guess the effort and value of each one.',
        tools: ['ServiceNow', 'Change backlog in Jira', 'Cloud cost report', 'PowerPoint'],
        ai: { hours: 5, first: 'Change requests summarized, sized and grouped, so backlog ranking starts from a comparable list' }
      },
      it_mgr: {
        salary: [52000, 75000],
        about: 'I get changes to the policy system delivered: I plan the sprints, take each release through the change advisory board and oversee the service desk.',
        day: [
          'I run the daily stand-up first: what each engineer finished, what is blocked and which test run failed overnight.',
          'If the renewal batch failed, I spend the next hour chasing the core system vendor for a cause and a fix.',
          'Before the change advisory board I write up each change: what it does, how it was tested and how we would roll it back.',
          'Later I review pull requests, including those a coding agent wrote, and build the monthly service desk report.'
        ],
        pain: 'For every change I retell the same facts in the ticket, the change board paper and the status report, then chase engineers for the test evidence.',
        tools: ['Jira sprint board', 'ServiceNow change requests', 'GitHub pull requests', 'Teams'],
        ai: { hours: 7, first: 'Change board papers and status reports drafted from the ticket, the pull request and the test results' }
      },
      it_dev: {
        salary: [32000, 52000],
        about: 'I build and change the policy, claims and billing systems: rating tables, rules, interfaces and the tests that prove a premium is still right.',
        day: [
          'After stand-up I take a change specification from the Business Analyst and configure the new rating factor in PolicyCenter.',
          'I write regression tests on sample quotes and rerun them until old and new premiums differ only where they should.',
          'An incident ticket usually interrupts: today an endorsement doubled the premium tax, and I traced it to a single rule.',
          'Before I stop I review code a coding agent wrote for the broker portal and add my results to the test evidence pack.'
        ],
        pain: 'To test a rate change I run hundreds of sample quotes and compare the premiums by hand, then repeat all of it after every fix.',
        tools: ['Guidewire Studio', 'GitHub', 'Jira sprint board', 'PolicyCenter test environment'],
        ai: { hours: 11, first: 'Rating configuration and regression tests written by a coding agent, with premium differences explained' }
      },
      it_data: {
        salary: [43000, 63000],
        about: 'I look after the data warehouse everyone else works from: the nightly loads, the definitions and every extract that no standard report covers.',
        day: [
          'My first look is at the nightly claims load: I fix the records it rejected, usually over a code the warehouse has never seen.',
          'After that I work the request queue: a triangle extract for Actuarial, premium by month for Finance, figures the regulator wants from Compliance.',
          'For each one I first email about which fields and dates are meant, then write the query and reconcile its totals to the ledger.',
          'I mask personal data before delivery, document how the file was built and report bad claims data to the Claims Team Manager.'
        ],
        pain: 'My queue is two weeks long, and half of every request is email about what the requester means by premium or by an open claim.',
        tools: ['Snowflake', 'SQL editor', 'Data request queue', 'Nightly load monitor'],
        ai: { hours: 14, first: 'Plain-language data requests answered by a query on agreed definitions, reconciled to control totals' }
      },
      it_ba: {
        salary: [36000, 53000],
        about: 'I translate between the business and the engineers: I turn a pricing memo or a complaint about a screen into a specification that can be built and tested.',
        day: [
          'My raw material is the rating table update from the Pricing Actuary, which I write up as a change specification with test cases.',
          'Late morning I run a workshop, this week with claims adjusters on the new intake screens, and note where they retype things.',
          'Once the engineers send their test evidence pack I compare old and new premiums with the pricing memo.',
          'The last step is user testing: I walk Underwriting through it and wait for the Underwriting Manager\'s acceptance sign-off.'
        ],
        pain: 'I copy rating tables from the pricing memo into a specification and again into acceptance tests, and one wrong cell becomes a wrong price.',
        tools: ['Change specifications in Word', 'Rating tables in Excel', 'Jira sprint board', 'Teams'],
        ai: { hours: 10, first: 'Specifications and acceptance tests drafted straight from the pricing memo and the rating tables' }
      },
      it_support: {
        salary: [17500, 25000],
        about: 'I am the first person colleagues turn to when something does not work: a locked account, a new laptop, access to a system, a frozen screen.',
        day: [
          'The counter opens to a line of locked accounts, mostly adjusters and call agents who cannot work until I reset them.',
          'For every ticket I look up the user, the device and the system in three admin consoles before I can change anything.',
          'Access to payments is never mine to give: I send the Financial Controller an access approval request and wait for the answer.',
          'After the rush I set up laptops and headsets for new hires and remove access for whoever leaves today, working from the HR notices.'
        ],
        pain: 'Half my tickets are password resets that take two minutes each, yet people sit idle for an hour waiting for their turn in the queue.',
        tools: ['ServiceNow', 'User and device admin consoles', 'Softphone', 'Teams chat'],
        ai: { hours: 12, first: 'Password resets and known faults resolved in chat, and access requests routed with role and reason filled in' }
      },
      it_sec: {
        salary: [40000, 58000],
        about: 'I protect Harbourline\'s systems and customer data: I watch for attacks, test our defenses and judge whether a new vendor is safe to connect.',
        day: [
          'I go through the overnight alerts first, today a burst of failed logins on the broker portal that needed a closer look.',
          'Then a security questionnaire from a new AI vendor: hosting, access, incident history and whether they train models on our data.',
          'Once a quarter I compare who holds payment approval rights in the claims system with the list Finance signed off.',
          'Some weeks end with a phishing simulation for Claims, others with restoring the policy database from backup to prove we can.'
        ],
        pain: 'A vendor questionnaire is two hundred answers and forty attachments, and I read all of it to find the three answers that should worry us.',
        tools: ['Security alert console', 'Vendor security questionnaires', 'Access rights report in Excel', 'ServiceNow'],
        ai: { hours: 9, first: 'Vendor security answers read against our requirements, with gaps and missing evidence flagged' }
      },
      rlc_head: {
        salary: [78000, 112000],
        about: 'I keep Harbourline inside the law and its own risk limits: I lead the lawyers, the compliance team and the risk analysts and deal with the regulator.',
        day: [
          'I read the regulatory change alerts from the Compliance Officer and decide which of them the board has to hear about.',
          'At the litigation review I go down the open lawsuits on claims with Legal Counsel: fight, settle or reserve more.',
          'Back at my desk I rule on deviation approval requests, such as a liability cap that an AI vendor refuses to raise.',
          'I finish on the risk committee report for the Chief Risk Officer, or on a reply to the regulator about claims delays.'
        ],
        pain: 'To answer one letter from the regulator I collect figures and evidence from five departments by email and check that they agree.',
        tools: ['Litigation list', 'Obligations register', 'Board portal', 'Outlook'],
        ai: { hours: 6, first: 'Regulator replies and risk committee reports drafted from the registers, with the evidence attached' }
      },
      rlc_counsel: {
        salary: [40000, 60000],
        about: 'I am Harbourline\'s in-house lawyer: I say whether a disputed claim is covered, mark up the contracts we sign and instruct the outside law firms.',
        day: [
          'I open with a coverage opinion request: a disputed water damage claim, the policy wording and every endorsement to read.',
          'An injury lawsuit brings hundreds of pages of medical records, and I build the chronology before I instruct the panel law firm.',
          'Contracts fill the afternoon: I redline a vendor agreement against our standard positions and explain each change to the business owner.',
          'Before I leave I check a fraud denial letter for the investigators and a law firm bill against the agreed rates.'
        ],
        pain: 'I read every contract and every medical record from first page to last, so routine agreements wait a week behind the hard cases.',
        tools: ['Word with tracked changes', 'Guidewire ClaimCenter', 'Legal research database', 'Contract repository'],
        ai: { hours: 15, first: 'A first markup of routine contracts against our playbook, and medical records sorted into a chronology' }
      },
      rlc_compliance: {
        salary: [33000, 48000],
        about: 'I read every new rule the regulator publishes, decide whether it applies to us and make sure the departments change what they do.',
        day: [
          'My week starts with the regulatory horizon scan: regulator websites, newsletters and law firm alerts, read one by one.',
          'When a bulletin applies I map it to our procedures and write the regulatory impact assessment, today for claims handling.',
          'On other days I test recorded sales calls for the required disclosures and approve the due diligence file on a new broker.',
          'I close with what is due: the quarterly complaints return, a marketing email awaiting approval, the register of AI models.'
        ],
        pain: 'New rules arrive by the hundred as long documents, and I read each one to the end only to learn that most do not apply to us.',
        tools: ['Obligations register', 'Regulator bulletins and websites', 'Sales call recordings', 'Register of AI models'],
        ai: { hours: 12, first: 'New rules collected daily, summarized and matched to the obligations and controls they touch' }
      },
      rlc_risk: {
        salary: [35000, 50000],
        about: 'I keep track of what could go wrong at Harbourline and how badly: I maintain the risk register, run the stress tests and draft the solvency assessment.',
        day: [
          'When the solvency ratio report arrives from the Financial Controller I test it against the risk appetite limit and note any drift.',
          'After the quarterly workshops I update the risk register: new risks, changed scores and near misses such as a claim paid twice.',
          'Some days I run a stress test, for instance two storms in one season, to see what is left of our capital.',
          'I spend the rest of the day on the own risk and solvency assessment report or on an outsourcing risk assessment for a new vendor.'
        ],
        pain: 'After every workshop I turn pages of meeting notes into register entries by hand, and each year I rewrite the solvency assessment section by section.',
        tools: ['Risk register', 'Capital stress test model in Excel', 'Solvency ratio report', 'Word'],
        ai: { hours: 10, first: 'Workshop notes turned into risk register updates, and a first draft of the solvency assessment' }
      },
      rlc_dpo: {
        salary: [41000, 60000],
        about: 'I answer for how Harbourline handles personal data: what we collect, how long we keep it, who may see it and what we do when it goes astray.',
        day: [
          'Access requests come first: a claimant wants all personal data we hold on a claim, and the legal deadline is already running.',
          'To answer I search the claims system, the mailboxes and the call recordings, then black out other people\'s details by hand.',
          'Once that is out I review a privacy impact assessment, this month on recording calls for AI analysis.',
          'My day ends with whatever arrived: claim details emailed to the wrong address, or the data terms in a cloud vendor contract.'
        ],
        pain: 'For one access request I search five systems for a single person and redact hundreds of pages by hand before the deadline.',
        tools: ['Data subject request log', 'Guidewire ClaimCenter', 'PDF redaction tool', 'Record of processing activities'],
        ai: { hours: 11, first: 'Personal data found across systems for an access request, with other people\'s details redacted' }
      },
      rlc_analyst: {
        salary: [20500, 29000],
        about: 'I do the checking that compliance rests on: I clear sanctions alerts, sample claim files and collect the evidence that we did what we said.',
        day: [
          'My morning is the sanctions queue: each alert is a new policyholder whose name resembles one on a list.',
          'For each I compare dates of birth and addresses, write down why it is not a match and close the alert.',
          'After lunch I sample claim files for fair and timely handling and log new rules in the obligations register.',
          'Before I go I chase department heads for overdue attestations and gather evidence for a regulator information request.'
        ],
        pain: 'Nearly every sanctions alert I clear is a false match on a common name, and each still needs the same lookups and a written reason.',
        tools: ['Sanctions screening portal', 'Obligations register', 'Guidewire ClaimCenter', 'Attestation tracker in Excel'],
        ai: { hours: 17, first: 'Sanctions alerts on common names cleared with a recorded reason, leaving the true matches to me' }
      },
      rlc_paralegal: {
        salary: [18500, 26000],
        about: 'I keep the legal team\'s paper in order: I file every signed contract with its key dates, track the court deadlines and build the binders for hearings.',
        day: [
          'I check the court deadline tracker before anything else, because a missed date on a litigated claim cannot be undone.',
          'Signed agreements from Legal Counsel come next: I file each one and type its renewal and notice dates into the repository.',
          'Before a hearing I build the exhibit binder: every document copied, numbered and indexed in the order counsel will use it.',
          'In between I request medical records with the claimant\'s consent form and chase the clinics that do not answer.'
        ],
        pain: 'I read a whole contract to find one renewal notice date and retype it into a tracker, and a date I miss renews a contract nobody wanted.',
        tools: ['Contract repository', 'Court deadline tracker in Excel', 'PDF editor for exhibit binders', 'Outlook'],
        ai: { hours: 14, first: 'Signed contracts filed with renewal and notice dates extracted, and exhibit binders indexed' }
      },
      exec_cos: {
        salary: [68000, 98000],
        about: 'I make the executive team work as one: I set the agenda, follow up on what was decided and edit the board pack until it tells one story.',
        day: [
          'I open the action tracker with every open action from the last board meeting and call the executives whose items have not moved.',
          'With the CEO I draft the executive committee agenda and decide which papers are ready and which wait a month.',
          'In board weeks I edit the draft board pack from the Strategy Analyst until the departments stop contradicting each other.',
          'Before a regulator briefing I prepare the CEO: the likely questions, our figures and what we promised last time.'
        ],
        pain: 'I learn that two departments report different numbers for the same thing only when I read both papers side by side, days before the board.',
        tools: ['Board portal', 'PowerPoint', 'Action tracker in Excel', 'Outlook'],
        ai: { hours: 8, first: 'Figures that disagree between department papers flagged, and open actions chased for me' }
      },
      exec_strategy: {
        salary: [37000, 54000],
        about: 'I answer the questions executives ask before a decision: how we compare with competitors, what a move does to the numbers, whether a market is worth entering.',
        day: [
          'I update the monthly performance dashboard first, so the executive committee argues from one set of numbers.',
          'I give most of the morning to the current question, this month a market entry note on pet insurance built from competitor reports.',
          'For the same executives I model what a rate rise would do to retention and benchmark our combined ratio against five competitors.',
          'Three weeks before a board meeting I assemble the draft board pack from papers such as the quarterly claims report.'
        ],
        pain: 'For three weeks each quarter I copy tables from department reports into the board pack and reformat them, instead of analyzing anything.',
        tools: ['Excel models', 'PowerPoint', 'Monthly performance dashboard', 'Competitor annual reports'],
        ai: { hours: 12, first: 'The board pack assembled from source figures, and first drafts of benchmarks and market notes' }
      },
      exec_cosec: {
        salary: [45000, 68000],
        about: 'I keep Harbourline\'s formal record: board and committee minutes, notices to members, registry filings and the proof that each decision was valid.',
        day: [
          'On a meeting day I sit in the board risk committee for three hours and take notes by hand, including who challenged what.',
          'I spend the next two days on the minutes: decisions, challenge and reasons, written so that the regulator can follow them.',
          'I circulate the draft to the chair and the attendees, merge their comments and update the committee action log.',
          'Around that I check quorum, file changes of director with the corporate registry and send members the notice of the annual general meeting.'
        ],
        pain: 'Three hours of meeting turn into two days of writing from my handwritten notes, and the next committee meets before I have finished.',
        tools: ['Minutes in Word', 'Board portal', 'Committee action log in Excel', 'Corporate registry portal'],
        ai: { hours: 9, first: 'A transcript and a first draft of the minutes in house style, with actions moved to the log' }
      },
      exec_hr: {
        salary: [33000, 47000],
        about: 'I look after the people side of Harbourline: I fill vacancies with the hiring managers, advise them on hard conversations and keep the regulatory fitness records.',
        day: [
          'I open the applications for the claims adjuster vacancy and read every one before I phone the promising candidates.',
          'Late morning I schedule interviews for the underwriting trainee intake, which means lining up four calendars by email.',
          'After lunch I sit with a manager who has to start a performance improvement plan and has been putting it off.',
          'Once the offer approval arrives I prepare the offer letter and send IT the new hire access request for day one.'
        ],
        pain: 'While I read two hundred applications and trade emails to find interview slots, the best candidates accept offers somewhere else.',
        tools: ['Workday Recruiting', 'LinkedIn Recruiter', 'Outlook calendar', 'Teams'],
        ai: { hours: 6, first: 'Applications ranked against the criteria with reasons shown, and interviews scheduled by chat' }
      },
      exec_ea: {
        salary: [21500, 30500],
        about: 'I manage the executives\' time and their meetings: calendars, travel, the papers that go out before each committee and the room on the day.',
        day: [
          'I rebuild the calendars around whatever moved overnight and look for a board meeting date that every director can make.',
          'Mid-morning I send the department report requests for the board pack and start reminding the people who are always late.',
          'A week before each meeting I assemble the committee papers, agenda first, and send them to the directors.',
          'On the day I set up the room for the executive committee, and in quiet hours I book travel for the broker conference.'
        ],
        pain: 'I send three rounds of reminders to collect the department reports for the board pack, and each late one pushes the committee papers back.',
        tools: ['Outlook calendar', 'Board portal', 'Travel booking portal', 'Teams'],
        ai: { hours: 11, first: 'Meeting dates found across calendars, and report requests sent and chased without me' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
