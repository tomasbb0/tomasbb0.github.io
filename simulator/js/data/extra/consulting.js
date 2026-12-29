/* Per-role extras for Brightwater Advisory (consulting firm): what each person says when the player shadows
   them, what is on their screen, gross base pay in Portugal (2026 to 2027) and the weekly hours current AI
   could take over. Format and rules: docs/DATA_EXTRA.md. Check with: node tools/validate-extra.js consulting */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['consulting'] = {
    roles: {
      mp: {
        salary: [180000, 300000],
        about: 'I lead Brightwater Advisory for its partners. I pick who leads the big pursuits, approve high-risk work and settle disputes.',
        day: [
          'I read the weekly pipeline report and firm utilization before anyone else is in.',
          'Mid-morning I call a client chief executive, this week about a transformation program.',
          'Later I settle what only I can: which partner leads a large pursuit, or which practice gets a disputed consultant.',
          'I finish with client feedback on a finished engagement or an interview with a candidate for principal.'
        ],
        pain: 'By the time the partner pack reaches me the numbers are two weeks old, so the meeting goes on whose figure is right.',
        tools: ['Power BI firm dashboard', 'Partner meeting pack', 'Salesforce', 'Outlook'],
        ai: { hours: 4, first: 'A current one-page brief before each client call and partners meeting' }
      },
      coo: {
        salary: [120000, 190000],
        about: 'I run everything behind the client work: capacity, engagement risk, research, IT and the offices. I approve what we take on.',
        day: [
          'Monday starts with the utilization forecast: who is on the bench and who is overbooked for the next eight weeks.',
          'Engagement risk memos come next, and for each I approve, set conditions such as a separate team, or decline.',
          'Afternoons go to the functions I own, such as the AI tool rollout with the Head of IT and Workplace.',
          'Before I leave I sign what needs my name, today a client security attestation.'
        ],
        pain: 'The bench forecast is only right by Wednesday, so I decide on hiring and subcontractors with numbers three days old.',
        tools: ['Kantata utilization forecast', 'Engagement risk memos', 'Draft partner pack', 'Teams'],
        ai: { hours: 6, first: 'Risk memos and bench forecasts condensed to the decision I have to make' }
      },
      cfo: {
        salary: [115000, 175000],
        about: 'I look after the money of the firm: the rate card, margins, cash and what the partners can take out each quarter.',
        day: [
          'I open with cash and days sales outstanding against our target of 45 days.',
          'In the unbilled and overdue review I ask why work older than 30 days has not been invoiced.',
          'After that I decide write-offs on fixed-fee projects that overran and any liability exception request.',
          'The quiet end of the day goes on the rate card for next year and the forecast of partner distributions.'
        ],
        pain: 'To learn why an engagement is unbilled I ask the partner, the manager and Billing in turn, and wait for three answers.',
        tools: ['NetSuite', 'Pigment', 'Excel', 'Outlook'],
        ai: { hours: 5, first: 'Each aged unbilled item and overdue invoice explained before the review' }
      },
      cpo: {
        salary: [105000, 155000],
        about: 'I am responsible for the people of the firm: how many we hire, who is promoted and why second-year consultants leave.',
        day: [
          'I begin with hiring numbers: offers out, acceptances and how the autumn analyst intake is filling.',
          'Late morning is promotion calibration with the practice leads, one case at a time.',
          'After lunch I read the exit interviews of the quarter and look for what the leavers have in common.',
          'I close with the Director of Talent and Staffing on the curriculum for new engagement managers.'
        ],
        pain: 'Promotion cases and exit interviews arrive as long free text, and I read all of it to find four or five themes.',
        tools: ['Workday HCM', 'Promotion case files', 'Excel', 'Teams'],
        ai: { hours: 4, first: 'Themes from exit interviews and one-page summaries of each promotion case' }
      },
      cgo: {
        salary: [125000, 195000],
        about: 'I own growth: which accounts we invest in, how we pitch, and what we learn each time we win or lose a large proposal.',
        day: [
          'I start in the CRM with the pipeline and our win rate on the large proposals.',
          'With the Director of Business Development I plan who covers each of our top 20 clients.',
          'Most afternoons I coach a principal before a pitch or debrief a lost bid with the client\'s procurement lead.',
          'I sign off the thought leadership calendar for the quarter before I go home.'
        ],
        pain: 'What a client said to a partner last month lives in that partner\'s head, so my account plans start from guesswork.',
        tools: ['Salesforce', 'Top 20 account plans', 'PowerPoint', 'Outlook'],
        ai: { hours: 5, first: 'Account briefs built from call notes and emails, plus patterns across lost bids' }
      },
      bd_head: {
        salary: [75000, 110000],
        about: 'I decide which requests for proposal we answer and in what order, and I keep the pipeline honest for the partners.',
        day: [
          'The Monday pipeline call opens my week, and I push every owner for a real next step.',
          'In the go or no-go review I weigh our chances against the 40 hours a bid costs.',
          'The proposal calendar takes the afternoon: I move writers and designers between the live pursuits.',
          'Win rates by practice close my day, and I take them to the Chief Growth Officer with the key account plans.'
        ],
        pain: 'To learn why we lost three public sector bids I reread every debrief note and scoring sheet myself.',
        tools: ['Salesforce', 'Proposal calendar', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Win and loss analysis by practice from the CRM, scoring sheets and debrief notes' }
      },
      bd_pursuit_mgr: {
        salary: [45000, 65000],
        about: 'I run each bid from the request for proposal to the submitted offer, and nothing goes out until I have checked every claim.',
        day: [
          'A request for proposal lands, so I list every requirement in a compliance matrix and book the go or no-go call.',
          'After the kickoff I send Research a credentials request and chase the partner for the approach section.',
          'I check the fee table against the rate card line by line, then send the fee estimate to Finance.',
          'Submission day ends on the client procurement portal, usually an hour before the deadline.'
        ],
        pain: 'I read 60 pages to list requirements by hand, then lose days chasing partners for the sections only they can write.',
        tools: ['Loopio proposal library', 'Compliance matrix in Excel', 'Client procurement portals', 'Outlook'],
        ai: { hours: 11, first: 'The compliance matrix and a first draft of each section from past proposals' }
      },
      bd_marketing_mgr: {
        salary: [42000, 60000],
        about: 'I make the firm visible to the executives who buy from us: articles, roundtables, the annual outlook and partner talks.',
        day: [
          'I check who downloaded our latest report and decide which leads deserve a call from a partner.',
          'Most mornings I edit a thought leadership article until a busy executive would finish it.',
          'The next client roundtable for chief financial officers needs a guest list, a topic and a host partner.',
          'Late in the day I brief the designer on the annual industry outlook or fix the conference speaking schedule.'
        ],
        pain: 'Qualifying leads means looking up every name and company by hand, so the good ones wait days for a call.',
        tools: ['HubSpot', 'Word', 'Salesforce', 'LinkedIn'],
        ai: { hours: 9, first: 'Website leads researched and scored, and a first edit of each partner article' }
      },
      bd_writer: {
        salary: [32000, 46000],
        about: 'I write our proposals: I turn what a partner means into an approach, a work plan and a team the client can believe in.',
        day: [
          'I play the partner\'s voice note twice, then write the approach section from it.',
          'Next I tailor three case summaries from Research to this client and bring the CVs into the proposal format.',
          'The proposal draft goes to the principal, and I rewrite the executive summary around the edits.',
          'Last comes the layout brief for the designer, or a statement of work to proofread for Contracts.'
        ],
        pain: 'I rebuild the same case studies and CVs for every bid, because the last tailored version is buried in an old proposal.',
        tools: ['Word', 'Loopio proposal library', 'Case summaries from Research', 'Outlook'],
        ai: { hours: 14, first: 'Section drafts in the firm voice, with case studies and CVs tailored to the client' }
      },
      bd_designer: {
        salary: [22000, 32000],
        about: 'I make our pages look like one firm made them: proposals, final reports and the frameworks consultants sketch by hand.',
        day: [
          'I sort the design polish requests that consultants sent overnight by deadline.',
          'The morning is real design: a hand-sketched framework redrawn as a clean slide, or an infographic for a market study.',
          'From the writer\'s layout brief I set a whole proposal in the firm template.',
          'The last hours are rescue work on a deck that is due tonight: fonts, alignment, colors.'
        ],
        pain: 'Most requests are not design at all, just fonts, colors and alignment on slides that ignored the template.',
        tools: ['PowerPoint with the firm template', 'think-cell', 'Adobe Illustrator', 'Teams'],
        ai: { hours: 12, first: 'Template, font and alignment fixes on every deck before it reaches me' }
      },
      bd_crm: {
        salary: [24000, 34000],
        about: 'I keep the CRM true: every opportunity with its stage, value and next step, and I build the weekly pipeline report.',
        day: [
          'Monday at eight I build the weekly pipeline report for the pipeline call, weighted by practice and stage.',
          'After the call I update stages, values and close dates by hand from what the partners said.',
          'In the afternoon I read client meeting notes and email threads to catch what nobody told me.',
          'Before I leave I send Staffing the pipeline demand forecast and merge duplicate contacts.'
        ],
        pain: 'Partners sell but rarely type, so each week I chase the same people for numbers they already said on a client call.',
        tools: ['Salesforce', 'Weighted pipeline workbook in Excel', 'Outlook', 'PowerPoint'],
        ai: { hours: 12, first: 'Stage, value and next step proposed for each opportunity from calls and emails' }
      },
      bd_coord: {
        salary: [19000, 26000],
        about: 'I handle the logistics of every bid: review meetings, tender forms, CVs in the right layout and the printed copies.',
        day: [
          'I book the review meetings for the live proposals around the partners\' travel.',
          'For a public tender I collect the signed forms and certificates, one department at a time.',
          'Consultant CVs have to go into the bid layout, sometimes a dozen for one proposal.',
          'Before a pitch I print and bind the copies, and afterward I file the submitted proposal in the library.'
        ],
        pain: 'Every tender wants the same certificates on a new form, and I chase signatures for days to fill each one.',
        tools: ['Loopio proposal library', 'CV template in Word', 'Outlook calendar', 'Tender forms checklist'],
        ai: { hours: 11, first: 'Consultant CVs reformatted for each bid and tender forms filled from past submissions' }
      },
      strat_head: {
        salary: [140000, 200000],
        about: 'I lead the Strategy Practice: I sell the work, decide the recommendation and stand in front of the client board with it.',
        day: [
          'I read storylines on the way in and mark the pages where the proof is missing.',
          'The partner storyline review fills the morning, and I challenge each page until the argument holds.',
          'After lunch I am with clients: presenting a final report, or calling a sponsor about a delayed decision.',
          'Evenings go on selling, which means pricing a fixed-fee proposal or reading a contract risk summary.'
        ],
        pain: 'I price fixed-fee work from memory of similar jobs, because nobody can quickly pull what the last five really cost.',
        tools: ['PowerPoint', 'Fee model in Excel', 'Salesforce', 'Outlook'],
        ai: { hours: 5, first: 'Actual hours and margin of similar past engagements at hand when I price a proposal' }
      },
      strat_principal: {
        salary: [88000, 130000],
        about: 'I turn a client conversation into a signed engagement: I scope it, shape the team and stay with it until it delivers.',
        day: [
          'I start by correcting the proposal draft the writer sent, mostly the approach and the fees.',
          'Mid-morning I lead a problem-solving session with an engagement team, this week on a market entry case.',
          'After a client meeting I write the scope and staffing outline, the staffing request and the new engagement form.',
          'Some evenings I interview a consultant candidate with a profitability case.'
        ],
        pain: 'Winning one engagement means retyping the same scope, team and fees into four forms for four departments.',
        tools: ['Word', 'Salesforce', 'Kantata staffing requests', 'PowerPoint'],
        ai: { hours: 8, first: 'Scope outline, staffing request and engagement form drafted from one set of call notes' }
      },
      strat_em: {
        salary: [62000, 90000],
        about: 'I run the engagement day to day: I own the storyline of the deck, the work plan and how my team grows on the job.',
        day: [
          'The team check-in comes first: what each person found yesterday and whether it changes the answer.',
          'I write the storyline as one action title per page and send it to the partner.',
          'In the afternoon I test the market model a consultant built and give feedback on draft pages.',
          'On Friday I approve time sheets and expenses line by line so Finance can bill.'
        ],
        pain: 'I check every number on a 30-page deck against the model myself, because one wrong figure in front of the client sinks us.',
        tools: ['PowerPoint', 'Market model in Excel', 'Kantata approvals', 'Teams'],
        ai: { hours: 9, first: 'Every figure on the deck traced to the model, with mismatches between pages flagged' }
      },
      strat_sr: {
        salary: [44000, 60000],
        about: 'I own a workstream end to end: I structure the question, pull the evidence together and present it to the client team.',
        day: [
          'I lay out the competitor analysis workstream as an issue tree and split the work with the analyst.',
          'Late morning I present a pricing finding to the client working team and take their objections.',
          'The afternoon goes on 20 sets of interview notes, tagging quotes by theme in a spreadsheet.',
          'Out of that comes the interview synthesis, and then the recommendation pages for the final report.'
        ],
        pain: 'Tagging quotes across 20 interviews takes me two days, and the best line is always in a notebook I cannot find.',
        tools: ['Quote tracker in Excel', 'PowerPoint', 'Interview notes folder', 'Teams'],
        ai: { hours: 11, first: 'Quotes from every interview tagged by hypothesis and linked to the transcript' }
      },
      strat_consultant: {
        salary: [31000, 45000],
        about: 'I do the analysis behind the answer: I build the market model, interview the experts and turn both into client pages.',
        day: [
          'I take the input data pack from Research and build the market model bottom-up, segment by segment.',
          'At eleven I run an expert call with a former industry executive, working from my interview guide.',
          'The afternoon is pages: think-cell charts from the model, then the draft deck to my engagement manager.',
          'Before I close the laptop I check every number against the model, and on Fridays I fill in my time sheet.'
        ],
        pain: 'I build each model from a blank sheet, then spend the night before the review hunting hard-coded cells.',
        tools: ['Excel', 'PowerPoint with think-cell', 'AlphaSense', 'Kantata time sheet'],
        ai: { hours: 12, first: 'Model structure and formula audit, then draft pages built from the storyline' }
      },
      strat_analyst: {
        salary: [23000, 32000],
        about: 'I am the fact finder of the team: I pull the numbers, take the notes on expert calls and build the charts.',
        day: [
          'I pull five years of financials for eight competitors into one spreadsheet.',
          'On an expert call I type notes while the consultant asks, then clean them up and file them the same day.',
          'After that I build benchmark charts in think-cell or clean a customer survey export.',
          'Late in the day I format the appendix of the final report, page by page.'
        ],
        pain: 'I sit on every call only to type, then spend the evening turning my shorthand into notes someone else can read.',
        tools: ['Excel', 'think-cell', 'PowerPoint', 'Company financials database'],
        ai: { hours: 15, first: 'Expert calls transcribed into clean notes, so nobody types through an interview' }
      },
      strat_intern: {
        salary: [18000, 23000],
        about: 'I joined straight from university and I am learning the craft: I summarize reports, check sources and sit in on interviews.',
        day: [
          'I read three industry reports and write the team a short summary of each.',
          'If I am lucky I shadow a senior consultant on a client interview and compare my notes with theirs.',
          'In the afternoon I verify every source and footnote on the draft deck against the original document.',
          'Before we leave, the senior consultant sometimes gives me a practice case.'
        ],
        pain: 'Checking footnotes means reopening every source to find one number, dozens of times for a single deck.',
        tools: ['PowerPoint', 'AlphaSense', 'Excel', 'Teams'],
        ai: { hours: 12, first: 'Each footnote checked against its source, with the page it came from' }
      },
      ops_head: {
        salary: [130000, 190000],
        about: 'I lead the Operations Practice and answer to client sponsors for savings that show up in their accounts, not only on slides.',
        day: [
          'I prepare for a steering committee with the weekly status report and the savings tracker.',
          'I chair the committee with the client sponsor and press for the decisions the program is waiting on.',
          'Afternoons are commercial: negotiating a success fee, or deciding whether to extend a team by one month.',
          'I finish with approvals: draft invoices with proposed write-offs, and a proposal to sign off.'
        ],
        pain: 'Before I defend a savings figure someone has to check by hand that no workstream counted the same saving twice.',
        tools: ['Savings tracker in Excel', 'Weekly status reports', 'PowerPoint', 'Outlook'],
        ai: { hours: 6, first: 'Savings claims reconciled across workstreams before each steering committee' }
      },
      ops_principal: {
        salary: [85000, 125000],
        about: 'I design large transformation programs and keep them governable: who decides what, and what counts as done.',
        day: [
          'I begin with the governance of a two-year program: committees, decision rights and the reporting rhythm.',
          'A client call comes in: two workstream leads disagree over who owns what, and I settle it.',
          'Once that is calm I take apart a business case for automating order processing, assumption by assumption.',
          'Before a hard steering committee I sit with the sponsor and rehearse the difficult questions.'
        ],
        pain: 'Testing a business case means rebuilding the client\'s spreadsheet to find the assumptions nobody wrote down.',
        tools: ['Excel', 'PowerPoint', 'Program governance charter', 'Teams'],
        ai: { hours: 7, first: 'Client business cases unpacked into their assumptions, with the weak ones flagged' }
      },
      ops_em: {
        salary: [60000, 86000],
        about: 'I run the program on the ground: the weekly review, the rating on each workstream and what the sponsor reads on Friday.',
        day: [
          'I read the risk and issue log and the budget burn report before the weekly program review.',
          'In the review I go workstream by workstream with the client leads and set red, amber or green.',
          'Afterward I plan the next four weeks of site visits and escalate what is stuck to the sponsor.',
          'On Friday I edit the weekly status report and send Finance the milestone completion notice.'
        ],
        pain: 'I spend Friday morning rewriting updates I already heard in meetings, just to fit them on one page.',
        tools: ['Program plan and milestone tracker', 'Risk and issue log', 'PowerPoint', 'Teams'],
        ai: { hours: 8, first: 'A status draft that flags workstreams still green without any progress' }
      },
      ops_sr: {
        salary: [42000, 58000],
        about: 'I find where a client process loses money, size what fixing it is worth and design the process that replaces it.',
        day: [
          'I lead a process mapping workshop with the client staff who do the work, sticky notes on the wall.',
          'Back at my desk I validate the baseline costs with the client finance team, line by line.',
          'Each pain point gets a size, and the ranked opportunity list goes to the engagement manager.',
          'My last hours go to the target process for order to cash, which becomes the process design document.'
        ],
        pain: 'Our map shows what people told us, not what the system did, and I wait weeks for the data that would prove it.',
        tools: ['Savings model in Excel', 'Visio', 'Miro', 'PowerPoint'],
        ai: { hours: 9, first: 'Real paths, volumes and waiting times read from client event logs' }
      },
      ops_change: {
        salary: [40000, 56000],
        about: 'I get people ready for a new way of working: who is affected, what they hear, from whom, and how they are trained.',
        day: [
          'I map which client teams the new process touches and how much, team by team.',
          'Writing takes the middle of the day: the announcement, talking points for managers and a questions and answers page.',
          'Training guides come next, with screenshots of the new system, adapted for each site and language.',
          'I close by reading the readiness survey comments or coaching the sponsor before a town hall.'
        ],
        pain: 'One process change becomes dozens of versions of the same guide, one per site, role and language, all typed by me.',
        tools: ['Word', 'PowerPoint', 'Impact assessment in Excel', 'Readiness survey tool'],
        ai: { hours: 10, first: 'Training guides with screenshots generated from one recording of the new process' }
      },
      ops_consultant: {
        salary: [30000, 43000],
        about: 'I work at the client site: I watch how the process really runs, map it and look for the bottlenecks in the data.',
        day: [
          'I start on the warehouse floor with a stopwatch, timing each step of the returns process.',
          'Before lunch I interview a team leader about the workarounds nobody wrote down.',
          'In the afternoon I redraw the day\'s notes as a swimlane map in Visio and dig into the order data.',
          'I update the initiative tracker before the weekly review and submit my travel expenses.'
        ],
        pain: 'Redrawing sticky notes as a swimlane diagram takes me longer than the interviews that produced them.',
        tools: ['Visio', 'Excel', 'Initiative tracker', 'Kantata expenses'],
        ai: { hours: 11, first: 'Workshop recordings and wall photos turned into a draft swimlane map' }
      },
      ops_pmo: {
        salary: [21000, 30000],
        about: 'I keep the program paperwork true: the plan, the milestone tracker, the risk and issue log and the action list.',
        day: [
          'On Thursday I ask every workstream lead for progress, risks and next steps, then chase the late ones.',
          'I rewrite what comes back into one format and compare the milestone dates with the plan.',
          'After the program review I update the risk and issue log and send it to my engagement manager.',
          'I finish with the steering committee agenda and the open actions from the last workshop.'
        ],
        pain: 'I chase every lead for updates they already gave out loud in a meeting, then retype all of it into one format.',
        tools: ['Jira program tracker', 'Risk and issue log in Excel', 'PowerPoint', 'Teams'],
        ai: { hours: 15, first: 'The Friday status draft assembled from meeting recaps, the tracker and chat threads' }
      },
      data_head: {
        salary: [135000, 195000],
        about: 'I lead the Data and AI Practice: I decide which prototypes become production builds and answer for every model we release.',
        day: [
          'I open with a client chief data officer, agreeing what data we may touch and on what terms.',
          'In model review I ask what the test set does not cover before anything goes to a client.',
          'Some afternoons I present an AI opportunity scan to a client executive team.',
          'On demo day I decide which prototype is ready for a production build, then price the program.'
        ],
        pain: 'Agreeing data access takes weeks of calls with client IT and legal, and my team waits idle for the first extract.',
        tools: ['Evaluation reports', 'Power BI', 'PowerPoint', 'Teams'],
        ai: { hours: 5, first: 'Evaluation reports condensed to the risks I must weigh before a release' }
      },
      data_em: {
        salary: [62000, 88000],
        about: 'I translate between the business and the data team: questions become an analysis plan, and results become plain words.',
        day: [
          'Sprint planning first: I turn the ten business questions of an analysis request into tasks with owners.',
          'On a call with client IT I pin down when each data extract will really arrive.',
          'I write a use case brief for the AI engineers or review their evaluation report.',
          'My last meeting is with the client sponsor, explaining in plain words how accurate the model is and where it fails.'
        ],
        pain: 'I translate every business question into an analysis plan by hand, and each new one from a partner reshuffles the sprint.',
        tools: ['Jira sprint board', 'Hex', 'Power BI', 'Teams'],
        ai: { hours: 7, first: 'Analysis plans and use case briefs drafted from the client\'s own questions' }
      },
      data_sr_ds: {
        salary: [48000, 70000],
        about: 'I am the last check before a number leaves the practice: I sign off datasets, review notebooks and build the hard models.',
        day: [
          'After the data quality stand-up I read the reconciliation memo and decide if the dataset is fit to use.',
          'Mornings I build, this month a demand forecast that has to beat the client\'s own baseline.',
          'No chart goes on a slide until I have audited the joins in the analyst\'s notebook.',
          'Late afternoon I design the test set for an AI prototype or coach an analyst on segmentation.'
        ],
        pain: 'When a result looks surprising I retrace every join and filter by hand to learn if it is real or a data error.',
        tools: ['Hex', 'Databricks', 'GitHub', 'Teams'],
        ai: { hours: 11, first: 'Join and filter audits on every notebook, with odd results traced back to rows' }
      },
      data_ai_eng: {
        salary: [38000, 58000],
        about: 'I build the AI prototypes clients ask for: I choose the architecture, review every change and prove it on a test set.',
        day: [
          'I read the use case brief and the sample documents, then settle the architecture.',
          'Most of the morning I review what the coding agent wrote before I merge any of it.',
          'I run the test set and read the failed cases one by one until I see the pattern.',
          'I close with the evaluation report: accuracy by failure type, cost and speed per run.'
        ],
        pain: 'I read failed test cases one at a time to find a pattern, and building the test set by hand takes longer than the code.',
        tools: ['Claude Code', 'Cursor', 'Evaluation run dashboard', 'GitHub'],
        ai: { hours: 16, first: 'Failed test cases grouped by cause, with a fix proposed for each group' }
      },
      data_eng: {
        salary: [34000, 52000],
        about: 'I get client data into a shape we can trust: I load every extract, profile it, fix it and rebuild it every night.',
        day: [
          'New extracts arrive in the secure transfer folder, and I load them into the project workspace.',
          'I open each file to work out what the columns mean, then profile gaps, duplicates and odd values.',
          'The fixes follow: date formats that changed halfway through the history, codes that were renamed.',
          'Before I log off I update the data quality log and check that the nightly pipeline ran.'
        ],
        pain: 'Fourteen files in four formats arrive with no documentation, and I guess what each column means one at a time.',
        tools: ['Databricks', 'Hex', 'Data quality log', 'Secure transfer folder'],
        ai: { hours: 13, first: 'Every incoming file profiled and cleaning code written with each rule logged' }
      },
      data_analyst: {
        salary: [25000, 38000],
        about: 'I answer the team\'s questions with client data: I reconcile it to their finance reports, cut it and chart it.',
        day: [
          'I check what the client sent against my data request list and ask what an odd status code means.',
          'Mornings I reconcile cleaned sales totals to the client finance report and write the reconciliation memo.',
          'Today\'s questions need new queries, such as margin by product and region.',
          'By evening the chart pack goes to the strategy team and the notebook to the senior data scientist.'
        ],
        pain: 'When the question changes at five, I rewrite the query, rerun every cut and paste every chart into the slides again.',
        tools: ['Hex', 'Power BI', 'Excel', 'PowerPoint'],
        ai: { hours: 17, first: 'Plain-language questions turned into queries and charts on the clean dataset' }
      },
      data_intern: {
        salary: [14000, 17500],
        about: 'I am an intern learning how data work is done for clients: I label documents, write tests and check charts.',
        day: [
          'I label sample documents for an evaluation set, marking the right answer on each one.',
          'After that I compare every chart in a chart pack with its source table before it goes out.',
          'I write unit tests for a data cleaning script and show them to the senior data scientist.',
          'When it is quiet I study the client data model from the data dictionary.'
        ],
        pain: 'Labeling hundreds of documents by hand takes me a week, and by the last hundred I am no longer consistent.',
        tools: ['Document labeling sheet', 'Hex', 'GitHub', 'Client data dictionary'],
        ai: { hours: 14, first: 'First-pass labels on sample documents, leaving me the unclear ones' }
      },
      res_head: {
        salary: [66000, 95000],
        about: 'I decide what the firm knows and may reuse: which data we license, which sources we trust and what enters the library.',
        day: [
          'I look at which research requests took longest last month and why.',
          'The source and license review follows: what each database costs and who really uses it.',
          'With the Risk and Quality Manager I set the rules for expert calls and for what the knowledge assistant may read.',
          'The COO gets my numbers at the end of the day: research usage by practice.'
        ],
        pain: 'I renew expensive data licenses without knowing which teams used them, because usage sits in each vendor\'s portal.',
        tools: ['Research request log', 'AlphaSense admin console', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'License usage and request turnaround by practice, compiled from vendor portals' }
      },
      res_mgr: {
        salary: [40000, 56000],
        about: 'I run the research desk: I assign every request, check what goes out and approve what may be reused.',
        day: [
          'At the request triage stand-up I spread the open research requests across the team.',
          'Before lunch I read a research brief that is going to a partner and send it back if a source is weak.',
          'Afternoons I approve sanitized decks for the knowledge library, looking for anything that names the client.',
          'Once a month I check the expert network invoice against the calls we really held.'
        ],
        pain: 'I approve reuse by paging through whole decks for one leftover client name, logo or telltale number.',
        tools: ['Research request queue', 'Knowledge library', 'AlphaSense', 'Outlook'],
        ai: { hours: 8, first: 'A scan of each sanitized deck for leftover client identity before I approve it' }
      },
      res_sr: {
        salary: [32000, 45000],
        about: 'I am the one who says how far a number can be trusted, and I screen the experts before a team may call them.',
        day: [
          'I take an analyst\'s draft research brief and check each key number against a second source.',
          'An expert request comes in, so I screen the proposed profiles for conflicts and send screening questions.',
          'Later I trace a widely quoted market figure back to where it was first published.',
          'The checked research brief goes to the consultant with a confidence note on each key number.'
        ],
        pain: 'Tracing one quoted figure to its origin can take a morning of opening reports that all cite each other.',
        tools: ['AlphaSense', 'Company filings database', 'Source log in Excel', 'Outlook'],
        ai: { hours: 10, first: 'Key figures traced to their original source, with conflicting numbers side by side' }
      },
      res_analyst: {
        salary: [22000, 31000],
        about: 'I build the fact base teams start from: market size, growth, competitors and what the firm has done before.',
        day: [
          'I pick up a research request and clarify the question, the geography and what the team already knows.',
          'For hours I search databases, broker reports and filings one source at a time and copy figures into a spreadsheet.',
          'By mid-afternoon I write the draft research brief and send it to the senior specialist for checking.',
          'Late in the day I answer benchmark questions and remove client names from a deck before filing it.'
        ],
        pain: 'I copy figures from one source at a time into a spreadsheet and note where each came from, hundreds of times a week.',
        tools: ['AlphaSense', 'Market data portal', 'Fact base in Excel', 'Knowledge library'],
        ai: { hours: 19, first: 'Source search and a cited first draft of every research brief' }
      },
      res_expert: {
        salary: [20500, 28500],
        about: 'I connect teams with industry experts: I brief the network, book the calls and make sure each one is allowed.',
        day: [
          'I brief the expert network on a new search, today for former plant managers.',
          'Late morning I match experts and consultants across calendars and book each one-hour call.',
          'Before any call I confirm the expert has not worked for a competitor of the client this year.',
          'Every evening I log the call credits each engagement used and send the compliance rules to new teams.'
        ],
        pain: 'Booking 20 calls in three weeks is a chain of emails between the network, the expert and a consultant who travels.',
        tools: ['Expert network portal', 'Outlook calendar', 'Call credit tracker in Excel', 'Teams'],
        ai: { hours: 13, first: 'Call scheduling across three calendars and the credit log for each engagement' }
      },
      res_km: {
        salary: [23000, 33000],
        about: 'I look after the memory of the firm: finished work is cleaned, tagged and filed so the next team can find it.',
        day: [
          'I chase engagement managers for the close-out packs of projects that ended this month.',
          'A final deck takes me hours: page by page I take out client names, logos and identifying numbers.',
          'Tagging follows: each deliverable by industry, topic and method, then the upload.',
          'What is left of the day goes on search results that surface an outdated benchmark and on archiving.'
        ],
        pain: 'Masking one client across a long final report takes most of a day, so the backlog of finished work keeps growing.',
        tools: ['Knowledge library', 'PowerPoint', 'Tagging sheet in Excel', 'Outlook'],
        ai: { hours: 16, first: 'Client names, logos and telltale numbers masked on every page, then tagged and filed' }
      },
      res_intern: {
        salary: [13500, 16500],
        about: 'I support the research desk while I learn it: I collect reports, check sources and keep our growth tables current.',
        day: [
          'I download the annual reports for a competitor review and file them by company and year.',
          'Next I click through every link and source in a research brief to confirm it still says what we quote.',
          'I update our spreadsheet of industry growth rates with the newest releases.',
          'The senior specialist shows me how to search the expert transcript library for a pricing question.'
        ],
        pain: 'I download annual reports from one company website at a time and rename each file so the team can find it.',
        tools: ['Company websites and filings', 'Growth rate table in Excel', 'AlphaSense transcript library'],
        ai: { hours: 13, first: 'Annual reports collected and filed, and every link in a brief verified' }
      },
      tal_head: {
        salary: [70000, 100000],
        about: 'I decide who works on what when partners cannot agree, sign every offer letter and plan the promotion round.',
        day: [
          'The Monday staffing meeting sets my week: who gets the one free engagement manager next month.',
          'Before the hiring committee I read the hiring recommendations and decide on offers above the salary band.',
          'The COO wants utilization by grade explained, and what it means for hiring.',
          'The day closes with the practice leads, planning the promotion round.'
        ],
        pain: 'To see who has been away from home too long, I count weeks per consultant by hand from old bookings.',
        tools: ['Kantata staffing view', 'Workday HCM', 'Excel', 'Teams'],
        ai: { hours: 7, first: 'Travel load, utilization and review history per consultant in one view' }
      },
      tal_staffing_mgr: {
        salary: [45000, 64000],
        about: 'I match people to engagements: what the client needs, what the firm earns and what each person should learn next.',
        day: [
          'Monday morning I rebuild the eight-week utilization forecast from bookings, time sheets and the pipeline.',
          'A staffing request arrives, so I check who rolls off when and search CVs for the right industry and language.',
          'Afternoons are calls: a consultant about six months abroad, two partners who want the same person.',
          'I close by sending the staffing proposal and booking an independent specialist where we are short.'
        ],
        pain: 'Availability sits in a spreadsheet and skills sit in my memory, so the same few people end up overbooked.',
        tools: ['Kantata', 'Staffing spreadsheet in Excel', 'Workday HCM', 'Teams'],
        ai: { hours: 12, first: 'A ranked shortlist for each open role by skills, availability and roll-off date' }
      },
      tal_recruit_mgr: {
        salary: [43000, 61000],
        about: 'I plan how we hire: the campus rounds, the interviewers and a hiring plan by grade that the practices sign up to.',
        day: [
          'I work on the autumn campus round: which universities, which dates and which consultants present.',
          'Late morning I train new interviewers to score a case interview the same way.',
          'With a practice lead I agree the hiring plan by grade.',
          'The funnel is my last look of the day: applications, interviews, offers and how our acceptance rate compares.'
        ],
        pain: 'My interviewers are billable consultants, so I rebuild the interview schedule each time a client moves a meeting.',
        tools: ['Workday Recruiting', 'Campus round plan in Excel', 'Outlook calendar', 'LinkedIn'],
        ai: { hours: 6, first: 'Interview schedules that rebuild themselves around client travel' }
      },
      tal_people_partner: {
        salary: [36000, 52000],
        about: 'I look after consultants through reviews, leave and hard conversations, and I tell leadership why people leave.',
        day: [
          'I chase engagement managers for the feedback that the mid-year reviews depend on.',
          'With a manager I prepare the review discussion for a consultant who is struggling.',
          'Around three I advise a principal on a return plan after parental leave.',
          'I keep the exit interviews for last, to work out why second-year consultants left.'
        ],
        pain: 'Feedback for one review sits in five managers\' inboxes, and I chase forms for weeks before I can read any.',
        tools: ['Workday HCM', 'Engagement feedback forms', 'Outlook', 'Teams'],
        ai: { hours: 9, first: 'Engagement feedback collected and summarized per consultant before each review' }
      },
      tal_ld: {
        salary: [31000, 44000],
        about: 'I train our people, from the first week of a new analyst to the program for new engagement managers.',
        day: [
          'In intake season I run the training week for new analysts and I am in the room all day.',
          'Other mornings I build courses, right now one on using AI tools with client data safely.',
          'After lunch I book facilitators and rooms for the engagement manager program.',
          'On Fridays I check who has not finished the mandatory confidentiality training.'
        ],
        pain: 'I track mandatory training in a spreadsheet and send the same reminder to the same people every week.',
        tools: ['Workday HCM learning records', 'PowerPoint', 'Training tracker in Excel', 'Outlook'],
        ai: { hours: 8, first: 'Completion tracking and reminders, plus first drafts of course slides and quizzes' }
      },
      tal_recruiter: {
        salary: [23500, 33500],
        about: 'I take candidates from application to offer: I screen, schedule the case interviews and prepare the hiring recommendation.',
        day: [
          'I screen applications for the analyst intake against grades, degree and experience.',
          'Scheduling is next: first-round case interviews around the client travel of the interviewers.',
          'I chase late scorecards and build the hiring recommendation for the committee.',
          'The best part of the day is the last call, telling a candidate they have an offer.'
        ],
        pain: 'With 900 applications for 12 positions I read CVs for days, and scorecards reach me late and written from memory.',
        tools: ['Workday Recruiting', 'Outlook calendar', 'LinkedIn Recruiter', 'Teams'],
        ai: { hours: 10, first: 'Applications ranked against our criteria with reasons I can audit' }
      },
      tal_coord: {
        salary: [19500, 26500],
        about: 'I keep the staffing system matching reality: every booking, every roll-off date and the Friday availability list.',
        day: [
          'I enter the team bookings for newly confirmed engagements, name by name.',
          'When a project is extended I update each roll-off date and tell the people it affects.',
          'I check vacation requests against client commitments before they are approved.',
          'On Friday I build the availability list from the bookings and send it to all partners.'
        ],
        pain: 'A project extension reaches me by email, and I retype the new dates for every person on the team.',
        tools: ['Kantata', 'Staffing spreadsheet in Excel', 'Workday HCM absence calendar', 'Outlook'],
        ai: { hours: 14, first: 'Bookings and roll-off dates updated straight from confirmations and extensions' }
      },
      fin_head: {
        salary: [65000, 92000],
        about: 'I am responsible for the books: the month-end close, revenue recognition on fixed-fee work and the cash forecast.',
        day: [
          'In close week I review revenue recognition on every fixed-fee engagement against its milestones.',
          'When a margin comes in well under budget I dig through hours, rates and write-offs until I know why.',
          'I chair the unbilled and overdue review and go through the large overdue invoices one by one.',
          'The cash forecast for the CFO or the auditors\' questions on work in progress fill what is left.'
        ],
        pain: 'To recognize revenue on fixed-fee work I ask each engagement manager how complete the job really is, then wait.',
        tools: ['NetSuite', 'Kantata project financials', 'Excel', 'Outlook'],
        ai: { hours: 8, first: 'Margin variance explained per engagement and a first draft of the cash forecast' }
      },
      fin_billing_mgr: {
        salary: [42000, 58000],
        about: 'I make sure work turns into invoices and invoices into cash: I own the billing run and settle disputes with clients.',
        day: [
          'I open the work in progress report and list what is unbilled, by partner and by age.',
          'In the billing run review I check each invoice against its contract summary sheet.',
          'Most days bring a call with a client procurement team about a disputed invoice, or a credit note to approve.',
          'Before month end I confirm that every active engagement has a purchase order.'
        ],
        pain: 'Every client has its own invoicing rules and portal, and an invoice bounces over one missing reference number.',
        tools: ['NetSuite', 'Kantata', 'Contract summary sheets', 'Outlook'],
        ai: { hours: 8, first: 'Each invoice checked against contract terms and purchase order before the run' }
      },
      fin_contracts_mgr: {
        salary: [48000, 68000],
        about: 'I review every contract the firm signs and decide which terms we accept, push back on or take to the CFO.',
        day: [
          'A client master services agreement arrives, and I read it clause by clause against our standard positions.',
          'I mark up liability, intellectual property and payment terms, then write the contract risk summary for the partner.',
          'In the afternoon I negotiate with the client\'s legal team, today payment terms from 90 days down to 45.',
          'I finish by comparing a draft statement of work with its master agreement.'
        ],
        pain: 'No team can start until I sign off, and the first read of one agreement alone takes me half a day.',
        tools: ['Ironclad', 'Word with tracked changes', 'Contract playbook', 'Outlook'],
        ai: { hours: 12, first: 'A first read against the playbook: deviations ranked by risk, redlines proposed' }
      },
      fin_proj_acct: {
        salary: [30000, 42000],
        about: 'I watch the money on each engagement: the budget, the fees used so far and what it will cost to finish.',
        day: [
          'A project team booking arrives, so I open the engagement code and time codes and load the budget.',
          'Mornings I compare fees used with budget and forecast cost to complete on the fixed-fee projects.',
          'The budget burn reports go out, with a warning to each engagement manager who is over plan.',
          'I close by matching subcontractor time sheets and invoices to their work orders.'
        ],
        pain: 'I rebuild the budget burn report for every engagement each week, from two systems that never agree.',
        tools: ['Kantata project financials', 'NetSuite', 'Excel', 'Outlook'],
        ai: { hours: 13, first: 'Weekly budget burn and cost-to-complete reports built from bookings and time sheets' }
      },
      fin_billing: {
        salary: [20000, 28000],
        about: 'I build client invoices from approved hours and accepted milestones and get them into each client\'s payment portal.',
        day: [
          'I read the statement of work to see what can be billed now, then pull the approved time and expenses.',
          'I build each invoice with its purchase order number and the backup the client wants.',
          'Once the partner approves the draft invoice I upload it to the client payment portal.',
          'Afternoons I chase overdue payments, and on Friday I send the reminder for missing time sheets.'
        ],
        pain: 'I reread the statement of work for every invoice, because each client has its own billing rules, caps and portal.',
        tools: ['NetSuite', 'Kantata approved time', 'Client payment portals', 'Outlook'],
        ai: { hours: 11, first: 'Draft invoices assembled from approved time and milestones under the contract terms' }
      },
      fin_te: {
        salary: [18500, 25000],
        about: 'I check every time sheet and expense report before it can be billed: right code, right receipt, within client policy.',
        day: [
          'I start with the list of consultants whose time sheets are still missing.',
          'Most of the morning I audit expense reports one by one against the travel policy of the client they are billed to.',
          'After lunch I match corporate card transactions to receipts and reject what is over the limit.',
          'Last, I move hours that were booked to the wrong engagement code.'
        ],
        pain: 'I open every receipt to compare one amount with one policy limit, hundreds of times a week.',
        tools: ['Kantata time and expenses', 'Corporate card statement', 'Client travel policies', 'Excel'],
        ai: { hours: 18, first: 'Receipts matched to card transactions and checked against firm and client policy' }
      },
      fin_contracts_spec: {
        salary: [23000, 32000],
        about: 'I prepare the routine paperwork and keep the contract system complete: every signed document, every expiry date.',
        day: [
          'I prepare nondisclosure agreements from the firm template for the requests that came in overnight.',
          'Signed statements of work get filed in the contract system, with their dates and fee caps keyed in.',
          'I draft a subcontractor agreement for an independent specialist from the work order.',
          'Each week I go through the contracts that expire in the next 90 days and tell their partners.'
        ],
        pain: 'I key the dates, caps and payment terms of each signed contract into the system by hand, reading it start to finish.',
        tools: ['Ironclad', 'Word templates', 'Contract expiry tracker', 'Outlook'],
        ai: { hours: 14, first: 'Key terms read from each signed contract into the system, with expiry alerts' }
      },
      it_head: {
        salary: [72000, 104000],
        about: 'I run the laptops, the secure client workspaces, the AI tools and the offices, and I decide which tools may see client data.',
        day: [
          'I check overnight incidents first, such as a laptop lost on a train, and confirm it was wiped.',
          'At the AI tool approval board I decide which tools are cleared for client data.',
          'Afternoons bring a software license renewal to negotiate or security audit results to take to the COO.',
          'The office is my last topic: desk bookings for a week when every team wants to be in.'
        ],
        pain: 'For each AI tool request I read the vendor\'s data terms and security papers myself before the board can decide.',
        tools: ['ServiceNow', 'Microsoft Entra admin center', 'License and vendor tracker', 'Teams'],
        ai: { hours: 5, first: 'Vendor security and data terms compared with our rules before the approval board' }
      },
      it_sec: {
        salary: [40000, 58000],
        about: 'I prove to clients and auditors that their data is safe with us, and I never claim a control we do not have.',
        day: [
          'A client security questionnaire arrives with 250 questions, and I split them by topic owner.',
          'I search past questionnaires and policies for answers that still hold, then write the new ones.',
          'I send an evidence request for encryption and patching reports and review how an AI prototype handles data.',
          'When an engagement closes I verify its workspace was deleted on time and issue the data deletion certificate.'
        ],
        pain: 'The same 200 questions arrive in a new format every time, and I copy our answers across one cell at a time.',
        tools: ['Vanta', 'Past questionnaire library', 'Client vendor portals', 'Microsoft Purview'],
        ai: { hours: 11, first: 'Questionnaire answers drafted from approved past answers, with evidence attached' }
      },
      it_sysadmin: {
        salary: [34000, 48000],
        about: 'I build the secure workspace for every engagement and control who can open what, from the first file to the deletion date.',
        day: [
          'A workspace request comes in, and I create the project site, channels and folders from the checklist.',
          'I add each team member and client guest by hand and apply the data rules from the contract.',
          'Roll-off notices come in all day, and for each I remove the access of a consultant who left an engagement.',
          'Late in the week I patch laptops before Monday and pull reports for the security analyst.'
        ],
        pain: 'I often learn that someone left a project days later, and until then they can still open every client file.',
        tools: ['Microsoft Entra admin center', 'ServiceNow', 'Microsoft Purview', 'Teams admin center'],
        ai: { hours: 10, first: 'Workspace access that follows the staffing system, added on joining and removed on roll-off' }
      },
      it_ai: {
        salary: [48000, 70000],
        about: 'I get AI tools into the hands of consultants and prove they help: rollouts, prompt clinics and our own evaluation set.',
        day: [
          'I check how many consultants used each AI tool this week and where usage dropped.',
          'Mornings are technical: connecting the knowledge assistant to the proposal library with the right permissions.',
          'After lunch I run a prompt clinic, today on interview synthesis for a strategy team.',
          'When a new model comes out I test it against the firm evaluation set before anyone switches.'
        ],
        pain: 'Every new model means rerunning our evaluation set and comparing hundreds of answers with the old ones by eye.',
        tools: ['Firm evaluation set and results', 'Microsoft 365 Copilot admin center', 'Glean', 'Claude Code'],
        ai: { hours: 7, first: 'Automatic scoring of each new model against the firm evaluation set' }
      },
      it_support: {
        salary: [18000, 25000],
        about: 'I am the person at the IT counter: I keep laptops, logins and meeting rooms working for people about to travel.',
        day: [
          'The counter opens with a queue: a locked account, a dead charger, a laptop that will not start.',
          'Before a client meeting I test the video system in the room and fix it if it fails.',
          'On joiner days I set up laptops and phones for the new starters, one after another.',
          'The urgent one always comes late: a replacement laptop for a consultant who flies tonight.'
        ],
        pain: 'Password resets and the same five how-to questions fill my queue while the real repairs wait.',
        tools: ['ServiceNow ticket queue', 'Microsoft Entra admin center', 'Device management console', 'Teams'],
        ai: { hours: 6, first: 'Password resets and routine how-to tickets answered before they reach the counter' }
      },
      it_workplace: {
        salary: [16000, 21500],
        about: 'I run the front desk and the rooms: visitors, workshops, catering and whatever has to leave the building by courier.',
        day: [
          'I print the visitor badges for the day and greet the first client team at the door.',
          'Room requests come next: a workshop for 20 people needs the right room, layout and screens.',
          'Before noon I order catering for a full-day steering committee and confirm the numbers.',
          'In the afternoon I arrange a courier for printed final reports and welcome interview candidates.'
        ],
        pain: 'When a meeting moves I rebook the room, the catering and the visitor badges in three different places.',
        tools: ['Room booking system', 'Visitor management tablet', 'Outlook calendar', 'Catering order portal'],
        ai: { hours: 5, first: 'Room, catering and visitor bookings updated together when a meeting moves' }
      },
      exec_cos: {
        salary: [74000, 108000],
        about: 'I make the partnership run: the agenda of the partners meeting, the follow-up and whatever the Managing Partner needs next.',
        day: [
          'I open with the action list from the last leadership offsite and chase what is still open.',
          'With the Managing Partner I draft the agenda for the partners meeting.',
          'I compare each practice plan with the three-year firm strategy and note where they pull apart.',
          'My evening task is a briefing for the Managing Partner\'s dinner with a client chief executive.'
        ],
        pain: 'Actions agreed in a partners meeting live in my notes, and I chase each owner by email until the next meeting.',
        tools: ['Partner meeting pack', 'Action tracker in Excel', 'PowerPoint', 'Outlook'],
        ai: { hours: 9, first: 'Meeting actions captured and chased, and briefings drafted before client dinners' }
      },
      exec_risk: {
        salary: [50000, 72000],
        about: 'I check every new engagement before we bid: conflicts, sanctions, reputation and whether we can deliver and get paid.',
        day: [
          'A new engagement form arrives, and I search the CRM and old contracts for conflicts and exclusivity clauses.',
          'I screen the client, its owners and its executives against sanctions lists and the news.',
          'By the afternoon I have written the engagement risk memo, with a recommended decision for the COO.',
          'Slower days go on reviewing a finished engagement for quality lessons or confirming our indemnity cover.'
        ],
        pain: 'A conflict check depends on who remembers which client, so I search three systems and still ask around by email.',
        tools: ['Salesforce', 'Ironclad', 'Sanctions screening portal', 'Word'],
        ai: { hours: 10, first: 'Conflict and sanctions searches across past work and public records, with a draft memo' }
      },
      exec_perf: {
        salary: [35000, 50000],
        about: 'I build the numbers the partners steer by: revenue, margin, utilization and realization, in one monthly pack.',
        day: [
          'Before the Monday leadership call I update the firm dashboard.',
          'Utilization has to be reconciled between the staffing and finance systems, which never agree the first time.',
          'I build the revenue and margin pages and write commentary on each engagement that is over budget.',
          'The draft partner pack goes to the COO and CFO, and I merge their changes into the final one.'
        ],
        pain: 'Finance, Staffing and Business Development each send a different figure for the same month, and I reconcile them by hand.',
        tools: ['Excel', 'Power BI firm dashboard', 'PowerPoint', 'Kantata reports'],
        ai: { hours: 13, first: 'Figures pulled from finance, staffing and CRM systems with mismatches flagged' }
      },
      exec_ea: {
        salary: [23000, 34000],
        about: 'I look after the partners\' time: calendars, travel, the boardroom and the expenses they never file themselves.',
        day: [
          'I rebuild the partners\' calendars around whatever moved overnight, today the partners meeting.',
          'I book the flights and hotels for next week\'s client visits before the fares go up.',
          'Before the partners meeting I collect agenda items from the practice leads for the Chief of Staff.',
          'I set up the boardroom for a client steering committee and file the month\'s partner expenses.'
        ],
        pain: 'Moving one partners meeting means checking a dozen calendars and emailing every assistant and client in turn.',
        tools: ['Outlook calendar', 'Travel booking portal', 'Kantata expenses', 'Teams'],
        ai: { hours: 11, first: 'Free slots found across partner calendars and expenses filed from receipts' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
