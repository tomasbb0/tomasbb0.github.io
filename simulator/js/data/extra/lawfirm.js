/* Per-role extras for the law firm (Ashby Corrin LLP): what each person says when the player shadows them,
   what is on their screen, what the position earns in Portugal (gross base a year, Lisbon and Porto market,
   2026 to 2027) and how many hours a week current AI could take off them. Format: docs/DATA_EXTRA.md.
   Lawyer pay follows the Hays 2026 guide for large Lisbon firms as reported by ECO (February 2026) and the
   anchors in the doc. Partner figures are annual drawings, so they sit above the usual band for their level. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['lawfirm'] = {
    roles: {
      mp: {
        salary: [240000, 380000],
        about: 'I lead the partnership: I chair the management committee, set the strategy and answer to my partners for the profit we share.',
        day: [
          'I read the monthly realization report by practice group and check profit per partner against the budget.',
          'Mid-morning I call a client\'s general counsel about next year\'s rates, a call nobody can make for me.',
          'The afternoon is the management committee: this month we vote on a lateral partner hire.',
          'I often end the day between two partners who disagree over origination credit.'
        ],
        pain: 'The committee pack reaches me with numbers a week old, so we spend the meeting asking what they mean instead of deciding.',
        tools: ['Management committee pack', 'Aderant Expert Sierra dashboards', 'Outlook', 'Teams'],
        ai: { hours: 3, first: 'A one-page brief before each meeting with the variances already explained' }
      },
      coo: {
        salary: [120000, 180000],
        about: 'I run everything that is not practicing law: intake, litigation support, IT and the offices, and I decide what we spend on them.',
        day: [
          'I open the intake dashboard to see how many new matters are waiting on conflict clearance.',
          'Late morning I negotiate the eDiscovery platform renewal with the vendor.',
          'Before the partners meeting I check associate utilization by practice and write my operations report.',
          'The directors bring me budgets to approve: this week, a firm-wide legal AI rollout.'
        ],
        pain: 'Intake times, utilization and project status sit in three systems, and stitching them into my operations report takes me days.',
        tools: ['Operations dashboard', 'Intapp Intake', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'The operations report built straight from intake, utilization and project data' }
      },
      cfo: {
        salary: [115000, 175000],
        about: 'I look after the firm\'s money: what we bill, what we collect, what we write off and what the partners take home each quarter.',
        day: [
          'I begin with unbilled time older than 90 days, partner by partner: cash we have not even asked for.',
          'Then the Director of Finance and I go through collections and the year-end cash forecast.',
          'For the rate and pricing committee I model what a rate increase would do to next year.',
          'Before I leave I approve write-offs on disputed invoices and size the quarterly partner distribution.'
        ],
        pain: 'My cash forecast is a spreadsheet fed by exports from billing, and it is out of date the day after I present it.',
        tools: ['Aderant Expert Sierra', 'Workday Adaptive Planning', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Cash and collection forecasts refreshed daily from the billing system' }
      },
      gc: {
        salary: [130000, 200000],
        about: 'I am the firm\'s own lawyer: I decide when a conflict needs written waivers or a wall and which client terms we can accept.',
        day: [
          'Waiver requests come first, because a partner cannot open the matter until I answer.',
          'Next I read the guideline exception memos: client terms on indemnities, audit rights or AI use.',
          'Partners call me with questions, lately on confidentiality and which AI tools may touch client files.',
          'Anything for the insurer, such as a malpractice claim notice, I review before it leaves the building.'
        ],
        pain: 'Client guidelines run 40 to 80 pages, and the three clauses that need my decision are buried somewhere inside.',
        tools: ['Intapp Conflicts', 'Intapp Terms', 'Word', 'Outlook'],
        ai: { hours: 4, first: 'Client guidelines reduced to the clauses that depart from firm policy' }
      },
      cko: {
        salary: [110000, 165000],
        about: 'I decide which legal AI tools the firm buys, how we test them and what our lawyers may rely on them for.',
        day: [
          'I look at usage first: Harvey against Legora, practice group by practice group.',
          'With the Legal Engineer I review how a research tool scored on our sample questions.',
          'I sit down with a practice head to agree on which precedents become model forms.',
          'I spend what is left on the legal AI roadmap for the management committee or a research database renewal.'
        ],
        pain: 'Usage and accuracy numbers live in separate vendor consoles, so every comparison I ask for takes someone a week in a spreadsheet.',
        tools: ['Harvey admin console', 'Legora usage analytics', 'Excel', 'PowerPoint'],
        ai: { hours: 7, first: 'Usage and accuracy scorecards for every AI tool, by practice group' }
      },
      intake_head: {
        salary: [72000, 105000],
        about: 'I answer for how fast we open a matter and how often we win a pitch, and I decide how we respond to each RFP.',
        day: [
          'I check the average time to open a matter this month and ask what is stuck in conflicts.',
          'At the new business intake committee I take any disputed conflict up to the General Counsel.',
          'I read the draft proposal from my team before a single partner sees it.',
          'Late in the day I meet practice group heads to agree on which key clients we go after.'
        ],
        pain: 'To learn why a matter took days to open, someone has to rebuild the timeline from emails, so I only see the delays afterward.',
        tools: ['Intapp Intake', 'Intapp DealCloud', 'PowerPoint', 'Outlook'],
        ai: { hours: 6, first: 'Intake time and pitch win-rate reports with the cause of each delay' }
      },
      intake_conflicts_mgr: {
        salary: [42000, 60000],
        about: 'I run the conflicts team: no conflict report reaches a partner until I have read it, and I draft the waiver letters.',
        day: [
          'I rebalance the intake queue first, more so when a lateral partner group is about to join.',
          'Most of the morning I review my analysts\' conflict reports before they go to the partner.',
          'After the weekly conflicts review I draft a waiver letter for two clients on opposite sides of a deal.',
          'I keep an hour to audit cleared matters for related parties we may have missed.'
        ],
        pain: 'I can only audit a handful of cleared matters by hand, so a missed related party may sit unnoticed for months.',
        tools: ['Intapp Conflicts', 'Intapp Intake', 'Word', 'Outlook'],
        ai: { hours: 9, first: 'Every cleared matter rechecked for missed related parties, not a sample' }
      },
      intake_bd_mgr: {
        salary: [45000, 65000],
        about: 'I shape how we pitch: the win themes, the team we field and the price, and I coach the partners who present.',
        day: [
          'I update the open proposals in the CRM before the pitch pipeline meeting.',
          'I write the pitch strategy brief for a panel review and hand it to a Proposal Specialist.',
          'The Senior Pricing Analyst and I go through fee options for the bid.',
          'I end by rehearsing a partner for tomorrow\'s pitch or preparing a client feedback interview.'
        ],
        pain: 'To learn what we have done for a client I email five partners and wait, so the win themes get written last.',
        tools: ['Intapp DealCloud', 'Litera Foundation', 'PowerPoint', 'Outlook'],
        ai: { hours: 7, first: 'Client and matter history briefs before each pitch and feedback interview' }
      },
      intake_conflicts_analyst: {
        salary: [30000, 42000],
        about: 'I find out whether we already act for or against anyone in a new matter, and I recommend to clear, waive or decline.',
        day: [
          'I pick up the conflict search requests that came from the Intake Specialists.',
          'For a new private equity client I map the corporate family tree before I search a single name.',
          'The search returns hundreds of hits, and I rule out the companies that only sound alike.',
          'I write the conflict report and ask a partner whether an old client matter is truly closed.'
        ],
        pain: 'I read hundreds of name hits to find the two that are real, while a partner waits to start work.',
        tools: ['Intapp Conflicts', 'Company registry and ownership search', 'Word', 'Outlook'],
        ai: { hours: 13, first: 'Name hits triaged and a draft conflict report explaining each real one' }
      },
      intake_specialist: {
        salary: [19000, 27000],
        about: 'I turn a partner\'s email into an open matter: the intake form, the checks, the engagement letter and the matter number.',
        day: [
          'I key the new matter requests partners emailed overnight into the intake form.',
          'I chase partners for the adverse party names they left out, then send everything for conflict searches.',
          'Next I run sanctions and identity checks and prepare the engagement letter from the standard template.',
          'Once a matter is approved I open it in the billing system and log the client\'s billing rules.'
        ],
        pain: 'I retype the same client details into the intake form, the billing system and the document system for every matter.',
        tools: ['Intapp Intake', 'Aderant Expert Sierra', 'Sanctions screening portal', 'Outlook'],
        ai: { hours: 17, first: 'Intake forms filled from the partner email and matters opened without rekeying' }
      },
      intake_proposal: {
        salary: [22000, 32000],
        about: 'I build the proposal itself: I find our matching experience, draft the answers and make it read as if one person wrote it.',
        day: [
          'When an RFP lands I list every question, form and deadline.',
          'I search past proposals and ask partners which deals match and whether the clients may be named.',
          'I fill the staffing and rate tables from the fee proposal and bring the partner biographies up to date.',
          'My last stretch is formatting to the client template and circulating the draft to partners for comment.'
        ],
        pain: 'I spend days hunting for past matters in three systems and fixing layouts, and an hour on why this client should pick us.',
        tools: ['Litera Foundation', 'Word', 'Intapp DealCloud', 'Outlook'],
        ai: { hours: 12, first: 'First draft RFP answers with matching matters and biographies pulled in' }
      },
      intake_reception: {
        salary: [14500, 19000],
        about: 'I am the first person a client meets here: I welcome visitors, book the rooms and get calls and papers to the right people.',
        day: [
          'I print the day\'s visitor badges and check which conference rooms are booked.',
          'When a deposition starts I sign in the court reporter and opposing counsel and show them to the room.',
          'Prospective clients phone all day, and I route each call to the intake team.',
          'If someone serves papers at my desk, I get them to the mailroom within the hour.'
        ],
        pain: 'Room bookings change by email all morning, and I find out two meetings share a room when both groups are standing at my desk.',
        tools: ['Visitor sign-in system', 'Outlook room calendar', 'Phone switchboard'],
        ai: { hours: 3, first: 'Double-booked rooms caught early and visitor badges prepared from the calendar' }
      },
      lit_head: {
        salary: [180000, 290000],
        about: 'I lead the litigation group and still try cases: I decide who staffs each case and, with the client, whether we settle or go to trial.',
        day: [
          'I read the docket alerts first, in case a deadline three days out has no lawyer\'s name on it.',
          'New cases need a team: this week I gave an antitrust matter to one partner and two associates.',
          'Around midday I am usually with a client, deciding whether to settle or go to trial.',
          'Next month\'s jury trial owns my evenings: I write and rehearse the opening statement myself.'
        ],
        pain: 'Workloads across our active cases sit in no single place, so to find out who is overloaded I ask each partner in turn.',
        tools: ['Weekly docket report', 'Aderant Expert Sierra', 'Word', 'Outlook'],
        ai: { hours: 3, first: 'Workload and budget-against-fees summaries across active cases' }
      },
      lit_partner: {
        salary: [130000, 210000],
        about: 'I run my cases and my clients: I choose the arguments, sign the filings and tell the client what the case is really worth.',
        day: [
          'I mark up the motion to dismiss an associate drafted: reorder the arguments, cut the weak ones.',
          'Before lunch I call the client\'s general counsel with a case update and a settlement range.',
          'Afternoons I prepare a client executive for a deposition or rehearse oral argument for a hearing.',
          'Last thing, I go through pre-bills and jot my own time on paper for my secretary to enter.'
        ],
        pain: 'Pre-bills pile up on my desk because checking every time entry against each client\'s billing rules takes hours I would rather bill.',
        tools: ['Word', 'Outlook', 'Aderant Expert Sierra pre-bills', 'Westlaw'],
        ai: { hours: 4, first: 'Pre-bills checked against client guidelines before they reach my desk' }
      },
      lit_counsel: {
        salary: [72000, 105000],
        about: 'I take the appeals and the hard evidence questions: trial teams bring me what they cannot afford to get wrong.',
        day: [
          'My mornings are for writing, at the moment an appeal brief on a contract interpretation issue.',
          'I rule on the privilege calls the review team escalated, one email chain at a time.',
          'A trial team wants to know whether an expert report will be admitted, so I read it against the case law.',
          'I keep an hour for two associates who take their first depositions soon.'
        ],
        pain: 'Escalated privilege calls arrive as bare document numbers, and I open each chain to work out who the lawyers on it were.',
        tools: ['Westlaw', 'Relativity', 'Word', 'Outlook'],
        ai: { hours: 6, first: 'Escalated privilege calls with the people, dates and reasoning laid out' }
      },
      lit_sr_assoc: {
        salary: [46000, 72000],
        about: 'I run a case day to day: I write the review protocol, take depositions and turn the evidence into a theory the partner can argue.',
        day: [
          'I search the review platform for everything a witness wrote or received.',
          'From the paralegals\' witness kit I build the deposition outline, topic by topic and exhibit by exhibit.',
          'I negotiate search terms with opposing counsel and check privilege calls before a production goes out.',
          'My nights go to the summary judgment brief and to comments on the associates\' drafts.'
        ],
        pain: 'One witness costs me two or three days of reading, and the best document still tends to surface the night before.',
        tools: ['Relativity', 'LexisNexis CaseMap+', 'Word', 'Outlook'],
        ai: { hours: 9, first: 'Witness kits and draft deposition outlines with exhibits already linked' }
      },
      lit_assoc: {
        salary: [27000, 44000],
        about: 'I write the first draft of nearly everything: research memos, motions, the case chronology and the transcript summaries.',
        day: [
          'I start with research, today the statute of limitations for a fraud claim, and read the key cases in full.',
          'I add the new hot documents to the chronology: each fact with its date, its source and the quote.',
          'A 300-page deposition transcript arrived, so I summarize it by page and line.',
          'Before I go home I check every citation in tomorrow\'s brief and record my time across three matters.'
        ],
        pain: 'I spend days on a first draft the partner rewrites, and I still check every citation by hand because one wrong cite means sanctions.',
        tools: ['Westlaw', 'Word', 'Relativity', 'Intapp Time'],
        ai: { hours: 14, first: 'First drafts of motions and memos, and a chronology that updates with each production' }
      },
      lit_secretary: {
        salary: [17000, 24000],
        about: 'I get a partner\'s work out the door: I format the briefs, file them with the court and keep the calendar and the timesheets straight.',
        day: [
          'I type up the partner\'s handwritten time notes from last week before billing asks for them.',
          'When the final brief arrives I format it to the local court rules and build the table of authorities.',
          'I file it through the court\'s electronic filing system and watch for the acceptance notice.',
          'In between I book the court reporter for a deposition and prepare the exhibit binder for a hearing.'
        ],
        pain: 'Every late edit to a brief breaks the table of authorities, and I rebuild it by hand with the filing deadline an hour away.',
        tools: ['Word', 'Court electronic filing system', 'Intapp Time', 'Outlook calendar'],
        ai: { hours: 11, first: 'Court-rule formatting and tables of authorities rebuilt after every edit' }
      },
      lit_summer: {
        salary: [13500, 16500],
        about: 'I am a law student here for the summer: I research narrow questions, write short memos and check quotations for the case teams.',
        day: [
          'A senior associate gives me a question, today whether a case was filed in the right venue.',
          'I search the case law and write a short memo, which an associate then checks line by line.',
          'Some afternoons I watch a deposition from the back of the conference room and take notes.',
          'I finish by checking the quotations in a brief against the record, one page reference at a time.'
        ],
        pain: 'I can spend a full day on one narrow question and still not know whether I found the leading case.',
        tools: ['Westlaw', 'Lexis+', 'Word'],
        ai: { hours: 12, first: 'Research plans and first memos on narrow questions, with sources linked' }
      },
      corp_head: {
        salary: [200000, 320000],
        about: 'I lead the corporate group and its largest deals: I decide who staffs what and what we charge, and I sign the firm\'s legal opinions.',
        day: [
          'At the deal pipeline meeting I go through staffing on every live transaction.',
          'Late morning I am on the phone with opposing counsel over the indemnity cap on our biggest deal.',
          'I pitch to a family that is selling its manufacturing company and agree on a capped fee for the diligence.',
          'Before I leave I read and sign the legal opinion for tomorrow\'s closing.'
        ],
        pain: 'I quote capped fees for due diligence half blind, because nobody can size a data room before the associates start reading.',
        tools: ['Deal pipeline and staffing sheet', 'Word', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'Data rooms sized and classified on day one, so fee quotes rest on facts' }
      },
      corp_partner: {
        salary: [140000, 230000],
        about: 'I own the deal for the client: I negotiate who carries which risk, decide what counts as a red flag and release the signatures.',
        day: [
          'I read the issues list from last night\'s seller markup and settle our position on each point.',
          'My call with opposing counsel on representations and warranties always runs longer than planned.',
          'I walk the client\'s board through the red flags in the due diligence report.',
          'Near signing I review the disclosure schedules and, for the next deal, approve the engagement letter.'
        ],
        pain: 'Every turn of the purchase agreement returns as a 90-page redline, and I dig through it for the five changes that matter.',
        tools: ['Word', 'Litera Compare', 'iManage Work', 'Outlook'],
        ai: { hours: 5, first: 'Each markup from the other side reduced to a short issues list' }
      },
      corp_mng_assoc: {
        salary: [65000, 92000],
        about: 'I manage the deal team so the partner can negotiate: I split the work, run the checklist call and keep the specialists in step.',
        day: [
          'I allocate the due diligence workstreams and see which associates are behind.',
          'I run the daily checklist call and go through every open closing item with both sides.',
          'Once the call is over I review the draft disclosure schedules against what is actually in the data room.',
          'Late in the day I collect the tax, employment and real estate sections and settle open escrow points.'
        ],
        pain: 'I compare the disclosure schedules with the data room line by line, because one contract left off is a breach of warranty.',
        tools: ['Litera Transact', 'Virtual data room', 'Excel', 'Outlook'],
        ai: { hours: 8, first: 'Disclosure schedules cross-checked against the data room' }
      },
      corp_sr_assoc: {
        salary: [48000, 75000],
        about: 'I draft the purchase agreement and write the red flag report, so most of what the partner negotiates started on my screen.',
        day: [
          'The seller\'s markup came in overnight, so I start on the issues list for the partner.',
          'I check the change of control clauses the associates flagged and write the red flag section.',
          'Then I turn the draft: new indemnities, then defined terms and cross-references across 90 pages.',
          'Close to signing I prepare the closing checklist and brief the paralegal on signature packets.'
        ],
        pain: 'Every precedent carries the last deal hidden inside it, so my first drafts begin with a night of stripping and comparing.',
        tools: ['Word with Litera Check', 'Litera Compare', 'iManage Work', 'Outlook'],
        ai: { hours: 10, first: 'First draft of the purchase agreement populated from the letter of intent' }
      },
      corp_assoc: {
        salary: [28000, 45000],
        about: 'I do the reading on a deal: every contract in my share of the data room goes through me and into one row of the diligence table.',
        day: [
          'I download my share of the data room and start on supplier contracts, looking for assignment restrictions.',
          'I turn each contract into one row: change of control, exclusivity, termination, with the clause cited.',
          'When I need a break from reading I draft board resolutions or a nondisclosure agreement.',
          'Before the checklist call I update the closing conditions tracker, then record my time.'
        ],
        pain: 'I read routine contracts for days against a deadline, and late at night it is easy to miss the one clause that matters.',
        tools: ['Virtual data room', 'Diligence table in Excel', 'Word', 'Litera Compare'],
        ai: { hours: 15, first: 'Key clauses pulled from every data room contract into a cited table' }
      },
      corp_paralegal: {
        salary: [20000, 29000],
        about: 'I make sure a deal can actually close: certificates ordered, signature pages matched and the closing binder complete.',
        day: [
          'I order good standing certificates from the Secretary of State for every subsidiary on the checklist.',
          'Then I assemble signature packets: only the pages each officer signs, with instructions.',
          'As signed pages come back I match each one to the final version of its document.',
          'Once funds are released I compile the closing binder and update the minute book and stock ledger.'
        ],
        pain: 'I chase signature pages from dozens of signers by email, and one page signed on an old version can hold up the closing.',
        tools: ['Litera Transact', 'iManage Work', 'Secretary of State filing portal', 'Outlook'],
        ai: { hours: 11, first: 'Signature packets built per signer and returned pages matched to final versions' }
      },
      corp_summer: {
        salary: [13500, 16500],
        about: 'I spend this summer on the corporate floor as a law student: I summarize agreements, check drafts and watch how a deal is run.',
        day: [
          'My morning is a long shareholders agreement that a senior associate wants summarized in plain words.',
          'I check the defined terms in a draft purchase agreement, making sure each is used the same way throughout.',
          'I sit in on a negotiation call with opposing counsel and say nothing, which is the assignment.',
          'Later I research appraisal rights under Delaware law for a deal memo.'
        ],
        pain: 'Checking defined terms means searching the same 90-page draft over and over, and I still worry I missed one.',
        tools: ['Word', 'iManage Work', 'Westlaw'],
        ai: { hours: 14, first: 'Agreement summaries and defined-term checks on draft contracts' }
      },
      re_head: {
        salary: [170000, 270000],
        about: 'I lead the real estate and finance group: I advise our largest owners and lenders and decide which closings get which lawyers.',
        day: [
          'My week opens with the closing calendar review: every closing this month and who is on it.',
          'Most mornings I negotiate, lately a ground lease for a logistics developer.',
          'I advise a lender on a construction loan and approve a title objection letter before it goes out.',
          'When Knowledge sends a draft client alert for my practice, I read it before it reaches clients.'
        ],
        pain: 'The closing calendar is a spreadsheet each team updates when it remembers, so I confirm the dates that matter by phone.',
        tools: ['Closing calendar in Excel', 'Word', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'A closing calendar kept current from each deal checklist' }
      },
      re_partner: {
        salary: [125000, 200000],
        about: 'I advise owners and lenders on their properties: which title defects they can accept, what a lease is worth and when a loan may fund.',
        day: [
          'I mark up the purchase and sale agreement for an office building.',
          'The lease discrepancy list for a portfolio comes next, and I call the client about the money at stake.',
          'Most days I also negotiate something, such as tenant improvement terms in an anchor lease.',
          'I end by signing the title objection letter and clearing the loan documents for Friday\'s closing.'
        ],
        pain: 'Before I rely on a portfolio\'s abstracts I spot-check them against 100-page leases, since one missed option changes the value.',
        tools: ['Word', 'Lease abstract schedule in Excel', 'iManage Work', 'Outlook'],
        ai: { hours: 5, first: 'Lease abstracts that arrive with page citations and rent roll mismatches flagged' }
      },
      re_counsel: {
        salary: [76000, 110000],
        about: 'I handle the lending side: I draft the hard parts of a loan and prepare the enforceability opinion the firm signs.',
        day: [
          'I work on intercreditor terms for a mezzanine loan, where two lenders want the same collateral.',
          'I review the borrower\'s organizational documents and who has authority to sign.',
          'On the lender call I negotiate covenants with counsel for the borrower.',
          'Before I go back to the opinion, I check the lien searches against the collateral schedule.'
        ],
        pain: 'I check lien searches against the collateral schedule entry by entry, since one mismatch can cloud the lender\'s lien.',
        tools: ['Word with Litera Check', 'Lien search reports', 'iManage Work', 'Outlook'],
        ai: { hours: 8, first: 'Borrower documents and lien searches summarized with the gaps listed' }
      },
      re_sr_assoc: {
        salary: [45000, 70000],
        about: 'I do the title and loan work on a deal: I read what is recorded against the property and draft the documents that close it.',
        day: [
          'I open the title commitment and list every exception in Schedule B.',
          'Behind each exception is a recorded easement, covenant or lien, which I read and plot against the survey.',
          'I draft the loan agreement from the lender\'s term sheet and check it against the note and the mortgage.',
          'I run the closing call with the title company and the lender, then draft the objection letter.'
        ],
        pain: 'Each property comes with decades of recorded documents, and I read them while the objection deadline is already running.',
        tools: ['iManage Work', 'Word with Litera Check', 'Title company portal', 'Outlook'],
        ai: { hours: 11, first: 'Title exceptions summarized and loan documents filled from the term sheet' }
      },
      re_assoc: {
        salary: [26000, 42000],
        about: 'I read leases for a living: each one, with all its amendments, becomes a two-page abstract the client can rely on.',
        day: [
          'I gather a retail lease with its amendments and side letters and put them in date order.',
          'Then I read 60 to 100 pages for the 40 terms that matter: rent steps, renewal options, co-tenancy.',
          'I check tenant estoppel certificates against the rent roll and write down every mismatch.',
          'My last hour is a lease amendment, or the deed and transfer tax forms for a closing.'
        ],
        pain: 'An old amendment quietly changes the lease I just abstracted, and I only learn it when my dates do not match the rent roll.',
        tools: ['Kira', 'Lease abstract form in Word', 'Rent roll in Excel', 'iManage Work'],
        ai: { hours: 16, first: 'Lease abstracts filled with page citations and checked against the rent roll' }
      },
      re_paralegal: {
        salary: [19500, 28000],
        about: 'I keep a closing on track: I order title and surveys, track every deliverable and get the deed and mortgage recorded.',
        day: [
          'I order the title commitment and the survey for each new purchase.',
          'When the commitment arrives I pull the recorded documents behind every exception for the senior associate.',
          'I prepare the settlement statement with the title company and update the checklist.',
          'After closing I send the deed and mortgage for recording and pass the fees to accounts payable.'
        ],
        pain: 'I update the closing checklist by hand from my inbox, so I am never fully sure it shows what has really arrived.',
        tools: ['Closing checklist in Excel', 'Title company portal', 'County records site', 'Outlook'],
        ai: { hours: 10, first: 'Closing checklists that update as documents arrive' }
      },
      re_clerk: {
        salary: [14500, 18500],
        about: 'I finished law school and am not yet admitted: I pull recorded documents, proofread deeds and check dates for the associates.',
        day: [
          'I download recorded easements from the county records site, one document number at a time.',
          'I proofread the legal description in a deed against the survey, line by line.',
          'An associate gives me a rent roll, and I check the lease dates against it.',
          'If a closing raises a recording tax question, I research it and write up the answer.'
        ],
        pain: 'The county site gives me one recorded document per search, so the easements for a single property can take a morning.',
        tools: ['County records site', 'Word', 'Rent roll in Excel'],
        ai: { hours: 13, first: 'Recorded documents fetched in bulk and legal descriptions proofread' }
      },
      disc_head: {
        salary: [70000, 100000],
        about: 'I head the center that handles evidence and deadlines: I decide how each review is staffed and what support a trial team gets.',
        day: [
          'Before anything else I check the docket report for deadlines in the next 14 days.',
          'At the review stand-up I compare speed and cost per document across our active matters.',
          'I present AI review validation results to the litigation partners, who ask whether a court will accept them.',
          'My afternoon is staffing a review team for an antitrust second request and negotiating hosting rates.'
        ],
        pain: 'To compare cost per document I export each matter into a spreadsheet, so the numbers I manage by are always last week\'s.',
        tools: ['Relativity', 'Aderant Milana', 'Excel', 'Teams'],
        ai: { hours: 6, first: 'Review speed and cost per document compared across matters every morning' }
      },
      disc_pm: {
        salary: [42000, 60000],
        about: 'I manage each review as a project: the collection plan, the budget, the batches and the proof that our method is defensible.',
        day: [
          'With the client I plan the collection: which custodians, which mailboxes, which dates.',
          'I estimate what reviewing 180,000 documents will cost and release batches to the review attorneys.',
          'Then I check recall and precision on the validation sample and write the validation report.',
          'I send a production volume to opposing counsel only after the quality control check.'
        ],
        pain: 'Every time the search terms change I rebuild the review cost estimate from fresh hit counts, and they change every week.',
        tools: ['Relativity', 'Review cost model in Excel', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Review cost estimates and validation reports drafted from platform data' }
      },
      disc_paralegal_mgr: {
        salary: [38000, 54000],
        about: 'I manage the litigation paralegals: I decide who joins which trial team, approve their overtime and train them on new tools.',
        day: [
          'I look at who is free and assign paralegals to the trial that starts in three weeks.',
          'At the trial logistics meeting each team tells me what it needs: binders, exhibits, people.',
          'This month I am also training the group on the new exhibit management tool.',
          'I approve overtime ahead of a filing deadline and, this week, interview a candidate.'
        ],
        pain: 'I staff trials from memory and a whiteboard, and I hear that someone is double-booked when two partners call me at once.',
        tools: ['Paralegal staffing board', 'Opus 2', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Staffing proposals built from trial dates, workloads and overtime' }
      },
      disc_analyst: {
        salary: [32000, 46000],
        about: 'I do the technical work of a review: I load the data, run the searches and make sure what we produce is numbered and redacted right.',
        day: [
          'I set a 40 GB mailbox export processing and remove the duplicates once it is in.',
          'I run the search terms and report hit counts by custodian to the project manager.',
          'After the first validation round I tune the AI review prompt and run the sample again.',
          'Before a production leaves I apply redactions and Bates numbers and fix any load file errors.'
        ],
        pain: 'Each change to the search terms means I rerun the lot and rebuild the hit report by custodian from scratch.',
        tools: ['Relativity', 'Processing and load file tools', 'Hit reports in Excel', 'Teams'],
        ai: { hours: 12, first: 'Search term hit reports, load file fixes and proposed redactions' }
      },
      disc_paralegal: {
        salary: [19000, 27500],
        about: 'I build what the lawyers carry into the room: witness kits, the exhibit list and the tabbed binders for trial.',
        day: [
          'My morning is a witness kit: key documents, prior testimony and background, tabbed in order.',
          'I number the exhibits and type the exhibit list with dates, descriptions and Bates ranges.',
          'Three transcripts are waiting, and I mark the deposition designations by page and line.',
          'Before a hearing I print, tab and index binders for the witness, the judge and counsel.'
        ],
        pain: 'One late change to a single exhibit sends me back through the list, every binder and the outlines, days before trial.',
        tools: ['Opus 2', 'Exhibit list in Excel', 'Relativity', 'Adobe Acrobat'],
        ai: { hours: 13, first: 'Exhibit lists and binders rebuilt and relinked whenever an exhibit changes' }
      },
      disc_reviewer: {
        salary: [22000, 32000],
        about: 'I am a lawyer who reads the evidence: I code each document as responsive, privileged or hot and write the privilege log.',
        day: [
          'After the stand-up I open my batch and code each document against the review protocol.',
          'When an email chain includes in-house counsel, I flag it as privileged and note why.',
          'I check the AI\'s relevance calls on a sample of 500 documents.',
          'I finish with privilege log descriptions and send any hot document straight to the case associate.'
        ],
        pain: 'I read hundreds of near-identical emails a day and code them one by one, and that is exactly when a hot document slips past.',
        tools: ['Relativity', 'Review protocol', 'Privilege log in Excel'],
        ai: { hours: 28, first: 'First-pass coding for responsiveness and draft privilege log descriptions' }
      },
      disc_docket: {
        salary: [19000, 27000],
        about: 'I keep the firm from missing a court deadline: I read every order, count the days and enter each date in the docket.',
        day: [
          'On Monday each litigation partner gets my deadline report for their cases.',
          'I open the court email notices, download each filing and read the order for dates.',
          'I look up the federal, state and local rules, count the days and enter each deadline in the docket.',
          'A colleague checks my dates, and I confirm our own filings were accepted by the court.'
        ],
        pain: 'I count every deadline by hand from the rules and someone counts it again, because one wrong date is a malpractice claim.',
        tools: ['Aderant Milana', 'Court electronic filing system', 'Court rules', 'Outlook'],
        ai: { hours: 12, first: 'Dates read from court orders and deadlines calculated for my check' }
      },
      know_head: {
        salary: [75000, 110000],
        about: 'I am responsible for what the firm knows and can find: the research desk, the model forms and the testing of each new AI tool.',
        day: [
          'Research desk triage opens my day: the open requests and how long each has waited.',
          'I agree on this quarter\'s model form priorities with the practice group heads.',
          'I compare renewal quotes for two research platforms against how much we really use them.',
          'Before the legal AI steering group I approve the test plan for a new drafting assistant.'
        ],
        pain: 'I hear a model form is out of date only after an associate has copied the old one into a live deal.',
        tools: ['Research request tracker', 'Model form library', 'Excel', 'PowerPoint'],
        ai: { hours: 7, first: 'Turnaround reports and a ranked list of model forms that need updating' }
      },
      know_research_mgr: {
        salary: [40000, 56000],
        about: 'I run the research desk: I hand out the requests, check answers before a partner sees them and watch what research costs us.',
        day: [
          'I sort the morning\'s requests from the litigation floor and give each to a librarian.',
          'Before an AI research answer goes to a partner, I open the cited cases and check them myself.',
          'When the summer associates arrive, I train them on how to verify a citation properly.',
          'At month end I track research charges so they are recovered from the right client matters.'
        ],
        pain: 'I match database charges to client matters line by line from a usage export, and whatever I cannot match the firm absorbs.',
        tools: ['Research request tracker', 'Westlaw', 'Lexis+', 'Excel'],
        ai: { hours: 8, first: 'Request triage and research charges matched to client matters' }
      },
      know_km_attorney: {
        salary: [46000, 68000],
        about: 'I no longer bill clients: I keep the model forms and the clause bank current and decide what becomes the firm standard.',
        day: [
          'I read the decisions the librarians flagged and decide whether any of them needs a client alert.',
          'I go through a closed deal file for clauses worth adding to the clause bank.',
          'Then I update the model purchase agreement and write the drafting note that explains the change.',
          'Associates stop by all day with questions, such as what our standard indemnity cap is.'
        ],
        pain: 'I strip client names and deal terms out of signed agreements by hand before I can compare a single clause.',
        tools: ['iManage Work', 'Model form library', 'Word with Litera Compare', 'Lexis+'],
        ai: { hours: 11, first: 'Closed deals anonymized and compared clause by clause with the model form' }
      },
      know_engineer: {
        salary: [40000, 60000],
        about: 'I turn legal tasks into AI workflows lawyers can trust: I build them, test them on real documents and teach people to use them.',
        day: [
          'I read the results of last night\'s lease abstraction test on the sample leases, miss by miss.',
          'Most of my day is building: right now, a due diligence review workflow in the firm AI platform.',
          'I score two research tools on our citation test set, answer by answer.',
          'Late afternoon I add to the corporate prompt library or train the real estate group on AI drafting.'
        ],
        pain: 'To grade a test run I compare every extracted field with the source lease myself, so each prompt change costs me a day.',
        tools: ['Harvey workflow builder', 'Legora Tabular Review', 'Test sets in Excel', 'Teams'],
        ai: { hours: 9, first: 'Automatic grading of prompt test runs against answer keys' }
      },
      know_librarian: {
        salary: [22000, 32000],
        about: 'I find the law and the facts that lawyers ask for, and I confirm that each source says what it is claimed to say.',
        day: [
          'An associate asks for appellate decisions on a non-compete question, and I plan the search.',
          'I search case law and secondary sources and check that each case is still good law.',
          'I send back a source pack, then pull the legislative history of a statute for another team.',
          'Later I verify every citation in an AI research report and set up a docket alert.'
        ],
        pain: 'I run the same question through several databases and read dozens of cases to hand over the five that count.',
        tools: ['Westlaw', 'Lexis+', 'Research request tracker', 'Outlook'],
        ai: { hours: 13, first: 'Research plans run across databases, with each authority checked for negative treatment' }
      },
      know_analyst: {
        salary: [21000, 30000],
        about: 'I keep the firm\'s memory in order: I tag closed-matter documents, clean precedents and update the experience database.',
        day: [
          'I tag yesterday\'s closed-matter documents by deal type and industry.',
          'The knowledge attorney picks a precedent, and I remove the client names before it is published.',
          'Deals that closed last month go into the experience database, and I enter them one at a time.',
          'If there is time left, I fix broken links in the model form library.'
        ],
        pain: 'I open every closed document just to work out what it is, whether it is the final version and how to tag it.',
        tools: ['iManage Work', 'Litera Foundation', 'Model form library', 'Excel'],
        ai: { hours: 18, first: 'Closed-matter documents classified, tagged and stripped of client names' }
      },
      know_intern: {
        salary: [13000, 15500],
        about: 'I help the research librarians: I log requests, check citation lists, scan chapters and keep the shelves up to date.',
        day: [
          'I log the research requests that came in by email into the tracking system.',
          'I work down a list of citations for the research team and mark the ones that do not check out.',
          'A partner wants a treatise chapter, so I find the volume and scan it.',
          'When new court rules supplements arrive, I shelve them and pull the old ones.'
        ],
        pain: 'I check a citation list by typing each cite into the database and reading what comes back, one entry at a time.',
        tools: ['Research request tracker', 'Westlaw', 'Book scanner'],
        ai: { hours: 10, first: 'Citation lists checked in bulk and requests logged from email' }
      },
      fin_head: {
        salary: [78000, 115000],
        about: 'I keep finance running day to day: I approve the billing run, reconcile the trust account and produce the monthly numbers.',
        day: [
          'I go through unbilled time older than 60 days with one practice head at a time.',
          'At month end I approve the billing run and any write-off above a partner\'s limit.',
          'I prepare the monthly realization and collection report for the committee pack.',
          'I reconcile the client trust account with the bank statement and update the cash forecast.'
        ],
        pain: 'Before each unbilled time review I read through every old matter to learn why it was never billed.',
        tools: ['Aderant Expert Sierra', 'Workday Adaptive Planning', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Unbilled time reports with the likely reason each matter has not been billed' }
      },
      fin_billing_mgr: {
        salary: [40000, 56000],
        about: 'I get the invoices out each month: I spread the pre-bills across my team, confirm client billing rules and clear the rejections.',
        day: [
          'I send the missing time report to the practice heads, then assign month-end pre-bills to my team.',
          'When a billing rules sheet arrives from intake, I check the rules are set up correctly.',
          'I review write-downs above the limit and resolve an invoice a client\'s e-billing portal rejected.',
          'The rest of the day I chase partners who have not returned their pre-bills.'
        ],
        pain: 'Partners sit on their pre-bills for weeks, and I walk the halls asking for them while the month\'s cash waits.',
        tools: ['Aderant Expert Sierra', 'Aderant BillBlast', 'Aderant Onyx', 'Outlook'],
        ai: { hours: 9, first: 'Pre-bill reminders and a ranked list of invoices likely to be rejected' }
      },
      fin_pricing: {
        salary: [36000, 52000],
        about: 'I work out what a matter should cost before we quote it, and I tell partners whether a fixed or capped fee will make money.',
        day: [
          'I pull hours from similar past matters to model a fixed fee for a portfolio of employment cases.',
          'With the partner who will run it, I build a matter budget by phase and task code.',
          'I prepare rate options for a panel bid and send the fee proposal to the Proposal Specialist.',
          'For the pricing committee I compare budget with actual fees on the matters I priced.'
        ],
        pain: 'To find comparable past matters I read time narratives one by one, because task codes were never used consistently.',
        tools: ['Pricing models in Excel', 'Aderant Expert Sierra', 'Power BI', 'Outlook'],
        ai: { hours: 10, first: 'Comparable past matters found and a first budget by phase proposed' }
      },
      fin_trust: {
        salary: [30000, 43000],
        about: 'I look after money that belongs to clients, not to the firm, and nothing leaves the trust account without written partner approval.',
        day: [
          'I record the retainers that arrived overnight in the trust ledger, client by client.',
          'I check that no client ledger has gone negative, which must never happen.',
          'When an escrow release is requested, I find the partner\'s written approval before I send a cent.',
          'At month end I reconcile the bank statement, the trust ledger and the client ledgers against each other.'
        ],
        pain: 'For the three-way reconciliation I match lines by eye across the bank statement, the trust ledger and each client ledger.',
        tools: ['Aderant Expert Sierra trust ledger', 'Bank portal', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Three-way trust reconciliation with unmatched items explained' }
      },
      fin_billing: {
        salary: [19000, 27000],
        about: 'I turn recorded time into an invoice the client\'s system will accept: pre-bills, edits, task codes and the e-billing upload.',
        day: [
          'I generate pre-bills for my matters and send each one to its billing partner.',
          'While I wait I fix task codes and split block-billed entries the client\'s guidelines do not allow.',
          'When a partner\'s markup comes back I key the write-downs and build the invoice.',
          'I submit the LEDES file to the client\'s e-billing portal and rework whatever it rejects.'
        ],
        pain: 'Each client has its own rulebook, and I check every time entry against it because one missed rule bounces the whole invoice.',
        tools: ['Aderant Expert Sierra', 'Aderant BillBlast', 'Client e-billing portals', 'Excel'],
        ai: { hours: 14, first: 'Time entries tested against client guidelines and narratives fixed before billing' }
      },
      fin_collections: {
        salary: [18500, 26000],
        about: 'I get the firm paid: I follow up overdue invoices, apply the payments that arrive and agree on payment plans with late payers.',
        day: [
          'I apply yesterday\'s wires and checks to the right invoices, using the remittance notices.',
          'Then I phone accounts payable teams at clients, starting with invoices 75 days overdue.',
          'Once a week I send each partner the aged receivables list for their clients.',
          'When a client stops answering me, I ask the partner to make the call.'
        ],
        pain: 'A wire arrives with no remittance notice, and I lose an hour working out which three invoices it was meant to pay.',
        tools: ['Aderant Expert Sierra', 'Bank portal', 'Outlook', 'Excel'],
        ai: { hours: 9, first: 'Payments matched to invoices and overdue reminders drafted per client' }
      },
      fin_ap: {
        salary: [18000, 25500],
        about: 'I pay the firm\'s vendors and make sure every cost lands on the right client matter, so it reaches the next bill.',
        day: [
          'I open the invoices that came by email and mail and key each into the accounting system.',
          'For each one I work out the client matter, and if the invoice does not say, I ask the lawyer.',
          'I check the charge against the client\'s expense rules and route it to the partner for approval.',
          'On payment days I pay the vendors and post the costs so they appear on the next pre-bill.'
        ],
        pain: 'Half the invoices I get do not say which matter they belong to, and a cost coded to the wrong one is never billed.',
        tools: ['Aderant Expert Sierra', 'Accounts payable inbox', 'Bank portal', 'Excel'],
        ai: { hours: 11, first: 'Vendor invoices read, coded to the client matter and routed for approval' }
      },
      it_head: {
        salary: [80000, 118000],
        about: 'I answer for every system the lawyers work in and for the safety of client data, and I approve who gets which AI tool.',
        day: [
          'I check service desk response times and how many tickets are open.',
          'At the change advisory board I decide what goes live, such as the document management upgrade.',
          'A client audited our security, and I go through the findings with the Information Security Analyst.',
          'I approve a completed security questionnaire and prepare the AI platform costs for the COO.'
        ],
        pain: 'AI platform costs arrive as separate vendor invoices by seat and by usage, and I add them up by practice group myself.',
        tools: ['ServiceNow', 'iManage Work admin console', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'AI platform cost and usage reports by practice group' }
      },
      it_service_mgr: {
        salary: [45000, 62000],
        about: 'I keep the service desk working: I decide who covers what, keep the knowledge base current and answer for every slow ticket.',
        day: [
          'At the service desk stand-up we go through tickets that breached the four-hour response target.',
          'I schedule laptop replacements around the lawyers\' hearings and closings.',
          'I update a knowledge base article, this week the one on document recovery.',
          'On Fridays I plan support cover for any trial team working the weekend.'
        ],
        pain: 'I go through breached tickets one by one looking for a pattern, when it is nearly always the same ten problems.',
        tools: ['ServiceNow', 'Device inventory', 'Outlook', 'Teams'],
        ai: { hours: 7, first: 'Breach analysis and knowledge base articles drafted from solved tickets' }
      },
      it_office_mgr: {
        salary: [34000, 48000],
        about: 'I manage the mailroom, the records and the rooms: I decide what goes to offsite storage and what may be destroyed.',
        day: [
          'I start with yesterday\'s mailroom scanning volumes and go over them with the records team.',
          'Then come the boxes past their retention date, and I plan which ones can be destroyed.',
          'This week I am also setting up conference rooms for a three-day arbitration hearing.',
          'With the offsite storage vendor I am agreeing on the contract for closed matter files.'
        ],
        pain: 'Before a box is destroyed I look up its matter against the retention rules and any legal hold, box after box.',
        tools: ['Records management system', 'Offsite storage vendor portal', 'Excel', 'Outlook'],
        ai: { hours: 5, first: 'Destruction lists checked against retention rules and legal holds' }
      },
      it_security: {
        salary: [38000, 56000],
        about: 'I protect client data: I set up the ethical walls, vet AI vendors and answer the security questionnaires clients send us.',
        day: [
          'I open a bank client\'s questionnaire, 200 to 400 questions, and look up our past answer to each.',
          'For what nobody has written down, I ask IT, records and the General Counsel, then attach the evidence.',
          'I set up an ethical wall around a new matter and review an AI vendor\'s data handling terms.',
          'If a partner reports a phishing email, I drop everything else and investigate.'
        ],
        pain: 'Each client asks the same security questions in a different spreadsheet, and I type out every answer again.',
        tools: ['Conveyor', 'Policy library', 'Ethical wall settings in iManage Work', 'Outlook'],
        ai: { hours: 9, first: 'Questionnaire answers drafted from approved policies with evidence attached' }
      },
      it_engineer: {
        salary: [42000, 62000],
        about: 'I connect the systems lawyers live in: the document system, time entry, billing and now the AI tools on top of them.',
        day: [
          'I check the overnight sync between time entry and billing and fix whatever failed.',
          'Most of the morning I work on connecting the document management system to the AI assistant.',
          'The service desk sends me what it cannot fix, such as restoring a deleted matter workspace.',
          'I leave rollouts for the end of the day: this week, the Word drafting add-in for the real estate group.'
        ],
        pain: 'When a sync fails I read raw logs from two vendors to find the one time entry that broke the batch.',
        tools: ['iManage Work admin console', 'Aderant Expert Sierra', 'Integration logs', 'ServiceNow'],
        ai: { hours: 8, first: 'Failed syncs diagnosed from the logs and integration scripts drafted' }
      },
      it_helpdesk: {
        salary: [18500, 26000],
        about: 'I am who a lawyer calls when something will not open: I fix what I can on the spot and escalate what I cannot.',
        day: [
          'My phone starts early with password resets and documents checked out by someone on vacation.',
          'I log each ticket, ask what happened and search the knowledge base for the fix.',
          'If a lawyer needs a restricted matter, I ask the matter partner to approve before I grant access.',
          'Between calls I set up laptops for new associates and fix the video link in the deposition room.'
        ],
        pain: 'I solve the same ten problems over and over while a lawyer who bills by the hour waits on hold.',
        tools: ['ServiceNow', 'Remote support tool', 'iManage Work', 'Teams'],
        ai: { hours: 13, first: 'Password resets, document unlocks and version restores handled in chat' }
      },
      it_records: {
        salary: [14000, 17500],
        about: 'I handle everything on paper: I open and scan the mail, file it to the right matter and look after the originals in the vault.',
        day: [
          'I open and date-stamp the morning mail and work out which client matter each item belongs to.',
          'I scan each item, name the file, save it to the matter workspace and email the lawyer.',
          'Court notices I walk to the docketing team myself, and checks go to collections.',
          'Later I box the files of a matter that just closed and log original signed deeds into the vault.'
        ],
        pain: 'I work out each matter from a caption or a name, which is slow, and a court notice filed wrong can become a missed deadline.',
        tools: ['Mailroom scanner', 'iManage Work', 'Records management system', 'Handheld barcode scanner'],
        ai: { hours: 8, first: 'Scanned mail matched to its matter, filed and flagged when it carries a deadline' }
      },
      exec_cos: {
        salary: [80000, 118000],
        about: 'I am the Managing Partner\'s right hand: I set the committee agenda, edit the monthly pack and see that agreed actions get done.',
        day: [
          'I check which actions from the last partners meeting are still open and nudge their owners.',
          'I draft the management committee agenda with the Managing Partner.',
          'I edit the draft committee pack from the Senior Strategy Analyst until the message is clear.',
          'Lately I also coordinate the due diligence on a lateral partner group that wants to join.'
        ],
        pain: 'I wait all week for practice heads to send their commentary, so the pack\'s numbers are stale by the time it is formatted.',
        tools: ['Management committee pack in PowerPoint', 'Action tracker in Excel', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'First draft of the committee pack summary and reminders on open actions' }
      },
      exec_risk: {
        salary: [72000, 105000],
        about: 'I advise our own lawyers on the ethics rules: when a waiver is enough, what we must disclose and what goes to the insurer.',
        day: [
          'A partner calls to ask whether a waiver letter is enough, and I check the rule before I answer.',
          'I review the wording that discloses AI use in our engagement letters.',
          'For a lateral candidate I check bar standing and discipline history and write the ethics clearance note.',
          'Before the risk and ethics review I log any potential malpractice claim for the insurer.'
        ],
        pain: 'To check one lateral candidate I search bar records and court filings one at a time, in between partner calls.',
        tools: ['Bar and court records search', 'Firm policy library', 'Word', 'Outlook'],
        ai: { hours: 6, first: 'Bar, discipline and court record checks on lateral candidates' }
      },
      exec_talent: {
        salary: [42000, 60000],
        about: 'I oversee who joins the firm, from summer associates to lateral partners, and I write the recommendation partners vote on.',
        day: [
          'A lateral partner questionnaire came back, so I check it and ask again for the answers still missing.',
          'Scheduling partner interviews for the candidate takes me more calls than it should.',
          'Ahead of the compensation round I read the associate evaluations.',
          'I end on the summer associate program, or on a placement fee I am negotiating with a recruiter.'
        ],
        pain: 'The lateral questionnaire comes back half complete, and I go back for each gap by email before conflict searches can start.',
        tools: ['Applicant tracking system', 'Lateral partner questionnaire', 'Outlook', 'Word'],
        ai: { hours: 7, first: 'Questionnaire gaps flagged and a first draft of the recommendation memo' }
      },
      exec_analyst: {
        salary: [38000, 55000],
        about: 'I turn the firm\'s numbers into something partners can decide on: the committee pack, the dashboards and the lateral hire models.',
        day: [
          'I pull the monthly financial report, the operations report and each practice group report into one file.',
          'From those I rebuild the practice and partner tables and write what changed and why.',
          'For a lateral candidate I model the book of business from three years of billing figures.',
          'Once the pack is out I go back to benchmarking our billing rates against peer firms.'
        ],
        pain: 'Every month I rebuild the same practice and partner tables from billing exports, and the numbers are a week old when they go out.',
        tools: ['Excel', 'Aderant Expert Sierra reports', 'Power BI', 'PowerPoint'],
        ai: { hours: 12, first: 'Committee pack figures pulled from billing with draft variance commentary' }
      },
      exec_ea: {
        salary: [22000, 32000],
        about: 'I look after the Managing Partner\'s calendar and the committee\'s logistics: meetings, travel, the boardroom and the reports.',
        day: [
          'I rework the Managing Partner\'s calendar around whatever clients moved overnight.',
          'I send the practice report requests and remind the practice heads who have not answered.',
          'Travel for a client visit needs booking, and I am still hunting for a date for the quarterly partners meeting.',
          'Before the management committee I prepare the boardroom and put a pack at every seat.'
        ],
        pain: 'It takes me weeks of emails to find one date for the partners meeting, because a court or a closing rules every calendar.',
        tools: ['Outlook calendar', 'Travel booking portal', 'Teams', 'Word'],
        ai: { hours: 10, first: 'Meeting scheduling across partner calendars and report reminders' }
      },
      exec_recruit: {
        salary: [19500, 27000],
        about: 'I handle the logistics of hiring lawyers: campus interviews, offer letters, conflict forms and the summer associates\' first week.',
        day: [
          'I book campus interview slots with the law schools and match them to partners\' calendars.',
          'Offer letters go out to the students we chose, and I track who has accepted.',
          'When a lateral associate joins, I collect the conflict forms and pass them to the conflicts team.',
          'In spring I organize the summer associate welcome week, from badges to the first training session.'
        ],
        pain: 'For every interview slot I run a chain of emails between a law school, a student and a partner whose hearing just moved.',
        tools: ['Applicant tracking system', 'Outlook calendar', 'Offer letter templates in Word', 'Excel'],
        ai: { hours: 11, first: 'Interview scheduling and offer letters generated from the candidate record' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
