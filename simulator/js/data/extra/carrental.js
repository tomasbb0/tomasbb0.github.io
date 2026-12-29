/* Driftwood Car Rental: per-role extras. What each person says when the player shadows them, what is on their
   screen, what the position earns in Portugal and how many hours a week current AI could take off them.
   Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['carrental'] = {
    roles: {
      ceo: {
        salary: [150000, 240000],
        about: 'I run Driftwood together with my Co-CEO. My side is strategy, the brand, our franchise partners and the airport concessions.',
        day: [
          'I start with the weekly numbers: utilization, revenue per rental day and what the fleet is costing us.',
          'Mid-morning the two of us sit down with the CFO, the COO and the CBO for the executive committee.',
          'Afternoons belong to the outside world: the airport, a franchise partner, a bank that finances the cars.',
          'I end the day reading the concession bid or the board pack that has to carry my signature.'
        ],
        pain: 'Every decision about growth needs the same three numbers, and each department sends them to me in its own format and a week apart.',
        tools: ['Board portal', 'Weekly performance dashboard', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'Briefings before each meeting and a first draft of the board summary' }
      },
      ceo2: {
        salary: [150000, 240000],
        about: 'I share the top job with my Co-CEO. My side is technology, our people and the service hub, so I answer for how the customer experiences us.',
        day: [
          'I open the service dashboard first: wait times, what the AI agent resolved and what it handed to a person.',
          'I spend an hour a week listening to live calls in the Customer Service Hub.',
          'Then product and tech reviews: the app check-in, the booking funnel, what ships this sprint.',
          'Late in the day I look at hiring: engineers, data scientists and the next Management Trainee intake.'
        ],
        pain: 'I hear about a broken customer journey from an angry email, because no report joins the app, the counter and the hub into one story.',
        tools: ['Customer service dashboard', 'Product roadmap board', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Summaries of customer contacts by cause, joined across the app, the counter and the hub' }
      },
      cfo: {
        salary: [120000, 190000],
        about: 'I look after the money: the financing of the fleet, what each car is worth today and every number the banks and the owners see.',
        day: [
          'I check cash, the payment run and how much room is left on the fleet financing line.',
          'Then depreciation: used-car prices move every week and they decide whether we made money on a car.',
          'Midday goes to the banks, the auditors and the airport fee statement.',
          'Near month end almost everything I do is the close and the covenant figures in the lender pack.'
        ],
        pain: 'The value of the fleet sits in three systems that never agree, so I sign covenant figures only after days of reconciling.',
        tools: ['Finance and fleet ledger', 'Pigment', 'Excel', 'Board portal'],
        ai: { hours: 6, first: 'Variance commentary and the fleet value reconciliation ready before the review' }
      },
      coo: {
        salary: [115000, 180000],
        about: 'I run the branches, the lots and the workshop. If a renter waits for a car that is not ready, that is mine.',
        day: [
          'I walk the return lane and the ready line before the first flight bank lands.',
          'Then the operations call with the Area Manager, the Head of Branch Operations and the Regional Fleet Manager.',
          'Afternoons go on overtime, staffing for the weekend and cars that have been off rent too long.',
          'I finish with counter wait times and the damage that was missed at return.'
        ],
        pain: 'I find out a branch ran short of cars after the queue has formed, because ready cars are still counted by radio and by eye.',
        tools: ['Rental system operations view', 'Geotab fleet map', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'A live count of cars ready against reservations due, with an early shortage warning' }
      },
      cbo: {
        salary: [120000, 190000],
        about: 'I own everything commercial: what we buy, what we charge, how we sell it and what we spend to win a booking.',
        day: [
          'I read the weekly revenue report first: revenue per rental day, utilization and booking pace.',
          'Then pricing and marketing together, because the ad budget and the price have to pull the same way.',
          'After lunch I negotiate: a manufacturer on buyback terms, a travel agency on commission, a company on rates.',
          'I close the day signing purchase orders and discount approvals.'
        ],
        pain: 'Pricing, marketing and fleet each optimize their own number, and I am the only place where the three meet, usually a week late.',
        tools: ['Weekly revenue report', 'RateGain Rev-AI', 'Paid media performance summary', 'Outlook'],
        ai: { hours: 7, first: 'One weekly view that joins price, ad spend and fleet availability by market' }
      },
      lot_head: {
        salary: [65000, 95000],
        about: 'I am responsible for every car between the return lane and the ready line: how fast it turns around and what damage we catch.',
        day: [
          'I compare the cars that are ready with the reservations due before noon.',
          'I walk the lot with the Fleet Service Supervisors and look at the wash queue.',
          'Midday I plan staffing for the weekend peaks and the seasonal hiring with Talent Acquisition.',
          'I end with the missed damage review: what we found only after the renter had left.'
        ],
        pain: 'Turnaround times reach me as a weekly average, so I cannot see which hour of which day the lot actually breaks down.',
        tools: ['Rental system', 'Turnaround dashboard', 'Excel', 'Two-way radio'],
        ai: { hours: 6, first: 'Hour by hour turnaround reporting and staffing plans built from the reservation list' }
      },
      lot_sup: {
        salary: [26000, 34000],
        about: 'I run a shift in the lot. I decide who checks in returns, who washes and which car gets ready first.',
        day: [
          'I take the handover from the last shift and count keys against the ready line.',
          'When a flight bank lands I put my check-in agents on the return lane and call the wash bay.',
          'I sign off damage reports and settle arguments about a scratch on the spot.',
          'Before I leave I confirm the transfer cars that arrived and brief the next supervisor.'
        ],
        pain: 'I spend the shift on the radio asking where cars are, because the system only knows a car is ready after someone types it in.',
        tools: ['Handheld with the rental system', 'Two-way radio', 'Shift rota', 'Ready line board'],
        ai: { hours: 6, first: 'Car status and the next job pushed to every handheld without radio calls' }
      },
      lot_planner: {
        salary: [21000, 29000],
        about: 'I match cars to reservations for my branch. I decide the order of the wash queue and when to ask for cars from another branch.',
        day: [
          'I start with the reservations of the next 24 hours against the cars due back.',
          'All morning I re-sequence the queue as returns come in early, late or damaged.',
          'I tell the counter what will be ready when, and I book transfer drivers for what is missing.',
          'I close by sending the Capacity Planner a shortage alert if tomorrow does not fit.'
        ],
        pain: 'My plan is out of date the minute a car comes back late, and I rebuild it by hand a dozen times a day.',
        tools: ['Rental system', 'Geotab or Zubie fleet map', 'Reservation list in Excel', 'Two-way radio'],
        ai: { hours: 10, first: 'Ranking returned cars against waiting reservations and sending out the jobs' }
      },
      lot_checkin: {
        salary: [14000, 18500],
        about: 'I check every returned car: mileage, fuel and any new damage, with the renter standing next to me whenever I can.',
        day: [
          'I meet each car in the return lane and scan its key tag.',
          'I walk around it, compare it with the checkout photos and photograph anything new.',
          'I ask the renter to sign the damage report on my handheld before they run for their flight.',
          'Between cars I check trunks and gloveboxes for lost property.'
        ],
        pain: 'At night or in the rain I can miss a small scratch, and once the renter has left nobody can prove when it happened.',
        tools: ['Handheld with the rental system', 'UVeye or ProovStation scan results', 'Checkout photo viewer'],
        ai: { hours: 12, first: 'Scanning each car and comparing it with the exit scan before I walk around it' }
      },
      lot_service: {
        salary: [13000, 16500],
        about: 'I move the cars through the lot: fuel pump, charger, wash bay, ready line. I make sure each one leaves with what was booked.',
        day: [
          'I take the next job from the Fleet Planner and fetch the car from the return lane.',
          'I refuel it or plug it in, then drive it to the wash bay.',
          'When it is clean I park it on the ready line, fit a child seat if one is booked and hang the keys.',
          'On busy days I am borrowed for the shuttle bus or a transfer.'
        ],
        pain: 'I walk back to the office to ask which car is next, and half the time the answer has changed by the time I reach it.',
        tools: ['Handheld job list', 'Fuel card terminal', 'Key wall'],
        ai: { hours: 5, first: 'The next car and task sent straight to my handheld' }
      },
      lot_prep: {
        salary: [13000, 16000],
        about: 'I clean the cars inside and out, and I am the last person to check one before a renter sits in it.',
        day: [
          'I start on the cars the Fleet Planner marked as due out first.',
          'Each one gets the wash tunnel, a hand dry, a vacuum and a wipe of every surface a hand touches.',
          'If I find smoke smell, stains or pet hair I photograph it for a special cleaning fee report.',
          'I release the car to the ready line only when it passes my own check.'
        ],
        pain: 'Writing up a special cleaning fee takes longer than the cleaning, so on a busy day I often let it go.',
        tools: ['Wash bay tablet', 'Handheld camera app'],
        ai: { hours: 2, first: 'Cleaning fee reports filled in from the photos I take' }
      },
      lot_driver: {
        salary: [13500, 17500],
        about: 'I drive the shuttle between the terminal and the branch, and I move cars between branches when one runs short.',
        day: [
          'I run the shuttle loop around the morning flight banks and radio ahead how many renters are coming.',
          'Late morning I take a transfer job: a car downtown, then the ride back.',
          'Some afternoons I deliver a van to a business customer and do the handover there.',
          'I refuel the bus and log my trips before the evening flights.'
        ],
        pain: 'My transfer jobs reach me on paper, and I often drive back empty when a car was waiting to come the other way.',
        tools: ['Transfer job sheet', 'Two-way radio', 'Navigation app'],
        ai: { hours: 3, first: 'Transfer jobs paired so that no leg is driven empty' }
      },
      counter_head: {
        salary: [55000, 80000],
        about: 'I lead the Branch Managers of my area. I answer for sales at the counter, for wait times and for how renters are treated.',
        day: [
          'I look at the extras sold per rental and the wait times of yesterday for each branch.',
          'I visit one branch most days and stand at the counter through a flight bank.',
          'I agree the upgrade policy for sold-out car groups with Revenue Management.',
          'I finish with complaints, and with the Branch Managers who need coaching on them.'
        ],
        pain: 'I compare branches from spreadsheets each manager fills in differently, so my first hour is cleaning numbers.',
        tools: ['Branch performance dashboard', 'Rental system', 'Excel', 'Teams'],
        ai: { hours: 7, first: 'One comparable daily scorecard per branch, written up with the outliers' }
      },
      counter_bm: {
        salary: [32000, 48000],
        about: 'I run my branch like my own business: the team, the sales, the service and the decisions nobody else at the counter may take.',
        day: [
          'I brief the shift on the sales targets and the car groups that are short today.',
          'During the rush I open extra counter positions and approve upgrades and deposit overrides.',
          'After lunch I coach my agents and my Management Trainee on real cases from the morning.',
          'Before I go I read the overdue files, because only I sign what goes to the police.'
        ],
        pain: 'Each overdue car means reading the whole file for an extension someone agreed and never keyed, and I cannot afford to miss one.',
        tools: ['Rental system', 'Overdue rental list', 'Shift rota', 'Teams'],
        ai: { hours: 8, first: 'Overdue case files assembled with every contact, payment and the car location' }
      },
      counter_sr: {
        salary: [20000, 27000],
        about: 'I take the renters that need experience: corporate accounts, declined cards, expired licenses and anyone who is upset.',
        day: [
          'I open my counter and check which corporate and long rentals are due today.',
          'Through the day I handle what colleagues pass to me: debit cards, missing documents, sold-out groups.',
          'Each morning I phone the renters on the overdue list and offer them an extension.',
          'I close the shift by reconciling card receipts with the open agreements.'
        ],
        pain: 'Chasing overdue renters by phone eats my quiet hours, and most of them only forgot to extend.',
        tools: ['Rental system', 'Card terminal', 'Overdue rental list', 'Outlook'],
        ai: { hours: 9, first: 'Contacting overdue renters and taking the extension in the same conversation' }
      },
      counter_agent: {
        salary: [14500, 19500],
        about: 'I check renters in, explain cover and extras, sign the rental agreement and hand over the keys.',
        day: [
          'A flight lands and the queue forms, so I pull up one reservation after another.',
          'For each renter I check license and card, type the details and block the deposit.',
          'I explain the damage waiver, the fuel options and what an upgrade would cost today.',
          'I print the agreement, point to the parking space and take the next person.'
        ],
        pain: 'I type the same license and address details for every renter while the queue behind them grows.',
        tools: ['Rental system', 'Card terminal', 'License scanner', 'Counter tablet for signatures'],
        ai: { hours: 14, first: 'License checks and data entry done on the phone of the renter before arrival' }
      },
      counter_gate: {
        salary: [13000, 16500],
        about: 'I am the last check before a car leaves: the right driver, the right car and the agreement that matches both.',
        day: [
          'I stop each car at the booth and match the plate to the rental agreement.',
          'I look at the license of whoever is behind the wheel.',
          'If the renter points out a chip or a scratch I add it to the checkout record.',
          'A car on the wrong agreement goes back to the counter, however long the line is.'
        ],
        pain: 'I read plates and agreement numbers by eye all day, and one transposed digit sends the wrong car out.',
        tools: ['Gate handheld', 'Plate camera screen'],
        ai: { hours: 4, first: 'Plate and agreement matched by the camera, with only mismatches shown to me' }
      },
      counter_loyalty: {
        salary: [15500, 21000],
        about: 'I look after our frequent renters, corporate travelers and subscribers, so that they skip the queue and still feel known.',
        day: [
          'I prepare keys and agreements for the loyalty members arriving today.',
          'I hand over subscription cars and explain how the monthly swap works.',
          'I check corporate bookings against the travel policy of each company.',
          'I answer travel managers who need invoices with the right cost center.'
        ],
        pain: 'Preparing each member arrival means opening the booking, the profile and the corporate terms in three different screens.',
        tools: ['Rental system', 'Loyalty member profiles', 'Outlook'],
        ai: { hours: 8, first: 'Arrival packs prepared from the booking, the member profile and the corporate terms' }
      },
      counter_trainee: {
        salary: [16000, 21000],
        about: 'I am learning to run a branch. This year I work the counter as a Rental Sales Agent and shadow my Branch Manager on everything else.',
        day: [
          'I work the morning rush at the counter like any other agent.',
          'Midday I sit with the Fleet Planner to see how the cars for the weekend are planned.',
          'Afternoons I join my Branch Manager for the weekly results review and the staffing plan.',
          'I end the day writing up one idea to shorten the wait at the counter.'
        ],
        pain: 'Most of what I am asked to analyze starts with copying numbers out of the rental system by hand.',
        tools: ['Rental system', 'Excel', 'Training portal'],
        ai: { hours: 10, first: 'Pulling and charting branch numbers, so that my time goes on what they mean' }
      },
      shop_head: {
        salary: [55000, 80000],
        about: 'I am responsible for the condition of every car in my region: repairs, recalls, damage and how long a car stays off rent.',
        day: [
          'I read the out-of-service list: which cars, how many days and what they are waiting for.',
          'I review repair cost per car with my Repair Managers and damage recovery with the Damage Manager.',
          'I negotiate labor rates and turnaround times with the body shops.',
          'I check that no car with an open recall can be rented.'
        ],
        pain: 'A car waiting on a part or an estimate looks the same in my report as a car nobody is chasing, so I ask about each one.',
        tools: ['Fleetio', 'Out-of-service report', 'Rental system', 'Excel'],
        ai: { hours: 6, first: 'An out-of-service list that says why each car is waiting and who has to act' }
      },
      shop_repair: {
        salary: [32000, 46000],
        about: 'I decide how each car gets repaired, in our bays or at a body shop, and I sign that it is safe before it goes back on rent.',
        day: [
          'I allocate bays and technicians for the morning.',
          'I decide which faults we fix ourselves and which go outside.',
          'I inspect finished repairs and sign the release notes for the lot.',
          'I report days out of service to the Regional Fleet Manager and audit one body shop a week.'
        ],
        pain: 'I approve repairs from estimates I have no time to compare, so I rely on my memory of what a job cost last time.',
        tools: ['Fleetio', 'Workshop bay plan', 'Rental system', 'Phone'],
        ai: { hours: 7, first: 'Each estimate compared with similar past repairs before it reaches me' }
      },
      shop_jr_repair: {
        salary: [22000, 30000],
        about: 'I keep the repair work moving: I open work orders, block cars, get estimates from body shops and chase them until the car is back.',
        day: [
          'I check which cars reached a service interval, showed a fault at return or got a recall.',
          'I find a gap between reservations, block the car and write the work order.',
          'I send damage photos to body shops and compare the estimates that come back.',
          'I end the day chasing cars that have been away too long and filing warranty claims.'
        ],
        pain: 'Estimates sit in my inbox for days while the car earns nothing, and I compare every line by hand.',
        tools: ['Fleetio', 'Rental system', 'Geotab fault codes', 'Outlook'],
        ai: { hours: 14, first: 'Work orders drafted from fault codes, and routine estimates checked and approved' }
      },
      shop_tech: {
        salary: [15500, 23000],
        about: 'I service and repair the cars: brakes, tires, oil, batteries and the faults the lot reports.',
        day: [
          'I pick up my first work order and bring the car onto the lift.',
          'I read the fault codes, do the job and write down what I measured.',
          'After lunch it is usually tires and brakes, one car after another.',
          'I road test what needs it and hand the completed work order to the Repair Manager.'
        ],
        pain: 'I write measurements and parts on the work order by hand, and then someone types them in again.',
        tools: ['Diagnostic tablet', 'Fleetio work orders', 'Parts catalog'],
        ai: { hours: 3, first: 'Work order notes and parts lists filled in from the diagnostic tablet' }
      },
      shop_dmg_mgr: {
        salary: [36000, 52000],
        about: 'I own the damage process from the return report to the closed file. I decide what we charge, what we recover and what we write off.',
        day: [
          'I look at the files that have been open longer than 60 days.',
          'I approve write-offs and the charges my agents are unsure about.',
          'I review which scanner flags the assessors rejected and update the price matrix.',
          'I spend the late afternoon with insurers and with the complaints that reached a consumer body.'
        ],
        pain: 'Files stall waiting for one photo or one estimate, and I only see it when the file is already too old to charge.',
        tools: ['Renthub RhAI', 'Damage file queue', 'Tractable estimates', 'Outlook'],
        ai: { hours: 8, first: 'Stalled files flagged with the missing piece and the person who holds it' }
      },
      shop_assessor: {
        salary: [24000, 34000],
        about: 'I decide whether a mark is new damage or fair wear and tear, and I put a price on the repair.',
        day: [
          'I open the damage files that came in overnight with their scans and photos.',
          'For each one I compare checkout and return, and I go to the car when the photos are not enough.',
          'I price the repair from the matrix or from the body shop estimate.',
          'I send the assessment back to the Damage Claims Agent and a repair order to the repair team.'
        ],
        pain: 'I compare two sets of photos panel by panel for every file, and most flags turn out to be dirt or old marks.',
        tools: ['UVeye or ProovStation scan viewer', 'Tractable', 'Damage price matrix', 'Renthub RhAI'],
        ai: { hours: 11, first: 'Before and after photos compared and a repair price proposed for each panel' }
      },
      shop_dmg_agent: {
        salary: [15500, 21000],
        about: 'I build the damage file, work out what the renter owes under their cover and send the charge with the proof.',
        day: [
          'I open a file for each return damage report and collect the photos and the agreement.',
          'I check the cover the renter bought and how high the excess is.',
          'Once the assessor has confirmed the damage I charge the card and email the evidence.',
          'When another driver was at fault I send a recovery demand to their insurer.'
        ],
        pain: 'I gather the same photos, agreement and estimate from four places for every file before I can charge anything.',
        tools: ['Renthub RhAI', 'Rental system', 'Checkout photo viewer', 'Outlook'],
        ai: { hours: 13, first: 'Damage files assembled and charge notices drafted with the evidence attached' }
      },
      svc_head: {
        salary: [70000, 100000],
        about: 'I lead the hub: telesales, customer service, roadside help, billing disputes and fines. I decide what the AI agent may do alone.',
        day: [
          'I check how many contacts were answered in 30 seconds and how many the AI agent resolved.',
          'I read transcripts where the agent handed over, to see what it could not do.',
          'I agree refund limits with Finance and seats for the peak with my team leaders.',
          'On Fridays I write the service level report for the Co-CEO.'
        ],
        pain: 'I learn why customers call from a sample of ten calls a week, because nobody can read all of them.',
        tools: ['Decagon agent console', 'Contact center wallboard', 'Salesforce Agentforce', 'Excel'],
        ai: { hours: 7, first: 'Every contact tagged by reason, and the weekly report drafted from all of them' }
      },
      svc_tl: {
        salary: [26000, 36000],
        about: 'I lead a team of agents: I move people between phones and chat, coach them and approve what is above their limit.',
        day: [
          'I set the day on the wallboard and move agents to where the queue is.',
          'I listen to two recorded calls with the agents who took them.',
          'I approve refunds above agent authority and take the callers who want a supervisor.',
          'I end by checking which fine notices hit their deadline this week.'
        ],
        pain: 'I can listen to a handful of calls a week, so most coaching rests on luck about which ones I happened to hear.',
        tools: ['Contact center wallboard', 'Call recording player', 'Rental system', 'Teams'],
        ai: { hours: 8, first: 'All calls scored against the quality checklist, with the ones worth coaching picked out' }
      },
      svc_sales: {
        salary: [14000, 19000],
        about: 'I take bookings and changes by phone and chat, and I fix the broker bookings that arrive incomplete.',
        day: [
          'The phones open and the first calls are date changes and questions about prices.',
          'For each booking I search availability, quote, take the driver details and confirm by email.',
          'Between calls I repair broker vouchers that failed to load.',
          'When a group is sold out I ask pricing whether it can be opened for a long rental.'
        ],
        pain: 'Most of my calls are simple date changes and questions that wait in the same queue as the hard ones.',
        tools: ['Reservation system', 'Softphone and chat console', 'Broker extranet', 'Outlook'],
        ai: { hours: 14, first: 'Simple bookings, date changes and price questions handled by a voice and chat agent' }
      },
      svc_care: {
        salary: [14000, 19500],
        about: 'I help renters after the rental: invoices, charges they do not understand, complaints and things left in the car.',
        day: [
          'I start on the emails and chats that arrived overnight.',
          'Most are about a charge, so I find the agreement and the invoice and explain it.',
          'If the charge is disputed I build the case file and pass it to a Billing Disputes Specialist.',
          'In between I log complaints and trace lost property with the branches.'
        ],
        pain: 'To explain one fuel charge I open the agreement, the invoice and the return record in three systems.',
        tools: ['Customer service console', 'Rental system', 'Invoice archive', 'Outlook'],
        ai: { hours: 12, first: 'Answers to charge questions drafted with the agreement and the invoice already found' }
      },
      svc_roadside: {
        salary: [20000, 26000],
        about: 'I am the voice a renter hears after a breakdown or an accident. I get them towed, moving again and calm.',
        day: [
          'I take the breakdown calls and find out where the car is and whether anyone is hurt.',
          'I phone tow partners until one can go, and I track the truck.',
          'I ask the nearest branch to hold a replacement car and move the agreement.',
          'After each case I write the incident report and tell the workshop what is coming.'
        ],
        pain: 'While the renter waits at the roadside I am on hold with tow companies, one after another.',
        tools: ['Softphone', 'Geotab vehicle location', 'Tow partner list', 'Rental system'],
        ai: { hours: 7, first: 'Tow dispatch and the incident report, so that I can stay on the line with the renter' }
      },
      svc_billing: {
        salary: [20000, 27000],
        about: 'I decide disputed charges. I look at the evidence and say whether the charge stands, is reduced or is refunded.',
        day: [
          'I open the dispute files my colleagues prepared and the card chargebacks that arrived.',
          'For each I pull the agreement, the photos and the fuel and mileage readings.',
          'I ask the damage team for their evidence pack when the dispute is about damage.',
          'I write the decision letter and send refunds above my limit to my team leader.'
        ],
        pain: 'The evidence sits in four systems, so my time goes on collecting it and not on judging the case.',
        tools: ['Dispute case queue', 'Rental system', 'Checkout photo viewer', 'Card chargeback portal'],
        ai: { hours: 11, first: 'One case file with all the evidence and a proposed decision for me to review' }
      },
      svc_fines: {
        salary: [14000, 18000],
        about: 'I handle the fines and tolls that arrive for our cars: I find who was driving, tell the authority and charge the fee.',
        day: [
          'I open the mail and the portals and sort the notices by reply deadline.',
          'For each one I search for the agreement that was open at that minute.',
          'I name the driver to the authority and email the renter a copy with the admin fee.',
          'Once a month I reconcile the toll statement against rentals, plate by plate.'
        ],
        pain: 'Every notice comes in a different format and language, and I retype plate, date and time for each one.',
        tools: ['Renthub RhAI', 'Rental system', 'Authority web portals', 'Verra Mobility toll reports'],
        ai: { hours: 18, first: 'Reading each notice and matching it to the rental that was open at that minute' }
      },
      fleet_head: {
        salary: [75000, 110000],
        about: 'I decide how many cars of each group we hold, what we buy and when we sell. The fleet is our largest cost and it is mine.',
        day: [
          'I compare the fleet plan with bookings and see where we will be short or long.',
          'I talk to manufacturers about volumes, delivery slots and buyback terms.',
          'I review holding cost per car with Finance and resale results with the Remarketing Manager.',
          'I bring the plan and the buying budget to the Chief Business Officer for signature.'
        ],
        pain: 'The plan is rebuilt by hand once a month, so it is already wrong when demand or used-car prices move in week two.',
        tools: ['Pigment fleet plan', 'INDICATA Market Tracker', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'A fleet plan that refreshes every week and explains what changed' }
      },
      fleet_analyst: {
        salary: [32000, 46000],
        about: 'I build the fleet plan: cars in and out per month for every car group, and what each scenario costs.',
        day: [
          'I pull bookings, last year and the sold-out days by branch and car group.',
          'I update the plan with the demand forecast from the Revenue Manager and holding costs from the Controller.',
          'I model what a stronger summer or a drop in used-car prices would do.',
          'I write up the scenarios for the Head of Fleet Planning and Remarketing.'
        ],
        pain: 'Most of my month is collecting numbers from three teams and pasting them into one spreadsheet.',
        tools: ['Pigment fleet plan', 'Excel', 'INDICATA Market Tracker', 'RateGain Rev-AI forecast'],
        ai: { hours: 9, first: 'Collecting the inputs and rebuilding the plan and its scenarios each week' }
      },
      fleet_buyer: {
        salary: [38000, 55000],
        about: 'I buy the cars. I negotiate price, delivery months and buyback terms with the manufacturers and I raise the purchase orders.',
        day: [
          'I turn the buy list into requests to the manufacturers.',
          'I compare buyback offers with what the same model fetches at auction.',
          'I chase deliveries that have slipped and tell Fleet Planning what it means.',
          'I check with Finance that the financing line covers the next order.'
        ],
        pain: 'I track build and delivery dates for hundreds of cars in a spreadsheet fed by emails from five manufacturers.',
        tools: ['Manufacturer order portals', 'Order tracking spreadsheet', 'INDICATA used-car values', 'Outlook'],
        ai: { hours: 7, first: 'Order status pulled from the manufacturer portals, with late cars flagged' }
      },
      fleet_admin: {
        salary: [15500, 21000],
        about: 'I turn a delivered car into a rentable one: registration, plates, insurance, telematics and its record in the rental system.',
        day: [
          'I check the transporter delivery against the purchase order, car by car.',
          'I register each car and order its plates.',
          'I create it in the rental system with car group, color and equipment.',
          'I book the telematics and toll tag fitting and file the papers and the spare key.'
        ],
        pain: 'I retype the same chassis number into the registration form, the insurance schedule and the rental system.',
        tools: ['Rental system fleet module', 'Vehicle registration portal', 'Excel', 'Document scanner'],
        ai: { hours: 11, first: 'Delivery and registration papers read and keyed as car records' }
      },
      fleet_mgr: {
        salary: [42000, 60000],
        about: 'I decide how each retired car is sold, through buyback, auction or a dealer, and I answer for the price we get.',
        day: [
          'I go through the cars leaving the fleet this week and choose the channel for each.',
          'I set reserve prices with my specialists before the Thursday sale.',
          'I review the cars that took more than 30 days to sell.',
          'I talk to auction partners and dealer groups about volumes and fees.'
        ],
        pain: 'I choose a sales channel from guide prices that are weeks old, while the market moves every day.',
        tools: ['Autorola Fleet Monitor', 'INDICATA market data', 'Auction partner portals', 'Excel'],
        ai: { hours: 6, first: 'Channel and reserve price proposed for each car from live market listings' }
      },
      fleet_remarketing: {
        salary: [26000, 38000],
        about: 'I sell the cars that leave the fleet: I list them, set the reserve, take the bids and prepare the buyback returns.',
        day: [
          'I take the cars of this week from the defleet list and close them for booking.',
          'I check the condition reports and set a reserve price for each car.',
          'I list them on the dealer auction and answer questions about service history.',
          'I accept or reject bids and send the sold cars to Finance for invoicing.'
        ],
        pain: 'Each car waits days for photos and a condition report before I can list it, and every day it loses value.',
        tools: ['Autorola Fleet Monitor', 'OPENLANE auction portal', 'INDICATA used-car prices', 'Outlook'],
        ai: { hours: 10, first: 'Condition reports written from photos and a reserve price proposed' }
      },
      fleet_prep: {
        salary: [16000, 22000],
        about: 'I get retired cars ready for sale: I collect them from the branches, strip the rental equipment and have small damage fixed.',
        day: [
          'I collect the cars on the defleet list of this week from the branches.',
          'I remove stickers, the telematics unit and the toll tag.',
          'I order smart repairs for scuffed wheels and small dents.',
          'I photograph each car from every side and book the transporter to the auction.'
        ],
        pain: 'I photograph every car the same way from twelve angles and then type up the damage I just photographed.',
        tools: ['Defleet list', 'Guided photo app', 'Transport booking portal'],
        ai: { hours: 5, first: 'Damage marked on the photos and the condition report filled in from them' }
      },
      rev_head: {
        salary: [80000, 115000],
        about: 'I decide what a rental day costs and where the cars stand. My number is revenue per car, which is price times utilization.',
        day: [
          'I start with revenue per rental day and utilization against plan for each branch.',
          'I review what the pricing system changed overnight without a person.',
          'I set the strategy for the peaks: price floors, overbooking and where we accept selling out.',
          'I send the weekly revenue report to the Chief Business Officer.'
        ],
        pain: 'I explain every week why a group sold out or stood idle, and the answer is spread over pricing, fleet and marketing data.',
        tools: ['RateGain Rev-AI', 'Revenue and utilization dashboard', 'Excel', 'Teams'],
        ai: { hours: 6, first: 'A weekly explanation of sold-out and idle car groups drafted from all three data sets' }
      },
      rev_mgr: {
        salary: [45000, 65000],
        about: 'I manage price and demand for my markets. I set the rules the pricing system follows and I decide the exceptions.',
        day: [
          'I run the morning rate and pace check with my Pricing Analysts.',
          'I decide the rate changes that fall outside the guardrails.',
          'I forecast the coming peaks and send the demand forecast to Fleet Planning.',
          'I agree with Performance Marketing where bids should drop because cars are short.'
        ],
        pain: 'I approve rate changes one by one without seeing what each did to bookings the last time we tried it.',
        tools: ['RateGain Rev-AI', 'Booking pace dashboard', 'Excel', 'Teams'],
        ai: { hours: 8, first: 'Each rate proposal shown with the effect of similar past changes' }
      },
      rev_analyst: {
        salary: [22000, 32000],
        about: 'I watch competitor rates and our booking pace, and I change prices and open or close car groups.',
        day: [
          'I collect competitor rates for my branches and compare them with our booking pace.',
          'I propose which rates to raise or cut and load the changes.',
          'I check the comparison sites to see that the rates loaded last night show correctly.',
          'I answer Telesales and Marketing about sold-out dates and the prices an ad may promise.'
        ],
        pain: 'By the time I have shopped the competitor rates and loaded ours, the market has moved again.',
        tools: ['RateGain Rev-AI', 'RateHighway rate shopping', 'Broker extranets', 'Excel'],
        ai: { hours: 11, first: 'Rate shopping, comparison and loading of changes inside the guardrails' }
      },
      rev_ds: {
        salary: [40000, 60000],
        about: 'I build the models behind our prices: the demand forecast, price elasticity and the margin signal that marketing bids on.',
        day: [
          'I check how the forecast of yesterday compared with the bookings that came in.',
          'I work on the model of the month, right now price elasticity by car group and lead time.',
          'I publish the availability and margin signal that Performance Marketing reads.',
          'I review experiment designs with the Revenue Manager and the AI and automation manager in Marketing.'
        ],
        pain: 'Half my week is cleaning booking and fleet data from different systems before any model can run.',
        tools: ['Python notebooks', 'Google BigQuery', 'RateGain Rev-AI', 'Claude Code'],
        ai: { hours: 10, first: 'Data cleaning, feature pipelines and the first version of each analysis' }
      },
      rev_capacity: {
        salary: [26000, 38000],
        about: 'I keep the right cars in the right place. I decide which cars move between branches and I block cars for service or sale.',
        day: [
          'I count the rentable cars per branch and car group for the next three days.',
          'I compare them with the reservations and order transfers where a branch is short.',
          'I answer the counter about extensions and overdue cars.',
          'I open new cars for booking and close the ones on the defleet list.'
        ],
        pain: 'My count is wrong as soon as the next car is returned, so I plan transfers on numbers that are already old.',
        tools: ['Rental system fleet view', 'Geotab or Zubie live map', 'Excel', 'Phone'],
        ai: { hours: 7, first: 'A live count of rentable cars and a proposed transfer plan each morning' }
      },
      rev_sales: {
        salary: [34000, 50000],
        about: 'I sell to companies and partners: corporate rate agreements, travel agencies and comparison sites.',
        day: [
          'I check how my accounts and brokers booked last week.',
          'I work on a rate proposal: the travel policy, the rental history, the prices per car group.',
          'I call brokers about commission, wrong listings and no-show rates.',
          'I take discounts to the Chief Business Officer and load what is agreed.'
        ],
        pain: 'Each proposal starts from an old spreadsheet, and pulling the rental history of one account takes me half a day.',
        tools: ['Salesforce Agentforce', 'Rental history reports', 'Excel', 'PowerPoint'],
        ai: { hours: 6, first: 'Account history summaries and the first draft of each proposal' }
      },
      rev_intern: {
        salary: [13000, 16000],
        about: 'I am learning revenue management. I collect competitor rates, check that our prices show correctly and build charts for the weekly review.',
        day: [
          'I collect competitor rates for the dates my analyst gives me.',
          'I check three comparison sites to see that our new rates loaded.',
          'I build the booking pace chart for the weekly review.',
          'I sit in on the rate and pace check and ask why each decision was taken.'
        ],
        pain: 'Copying rates from websites into a sheet is most of my day, and it teaches me very little.',
        tools: ['Rate shop spreadsheet', 'Comparison sites', 'Excel'],
        ai: { hours: 15, first: 'Collecting competitor rates and checking that loaded prices show correctly' }
      },
      mkt_head: {
        salary: [80000, 110000],
        about: 'I own direct bookings: the brand, the website and the app, and the marketing budget that feeds them.',
        day: [
          'I look at direct bookings and cost per booking by channel against the monthly target.',
          'I review the weekly marketing report with the Head of Performance Marketing.',
          'I approve brand campaigns and decide which funnel changes we ask Tech for.',
          'I report to the Chief Business Officer what we spent and what it brought.'
        ],
        pain: 'I get three different booking numbers from the ad platforms, the analytics tool and the reservation system, and I have to pick one.',
        tools: ['Weekly marketing report', 'Google Analytics', 'Looker Studio dashboards', 'Outlook'],
        ai: { hours: 6, first: 'One reconciled view of spend and bookings, with the differences explained' }
      },
      mkt_perf_head: {
        salary: [58000, 80000],
        about: 'I lead paid search, paid social and affiliates. I split the budget and I decide what the automation may change on its own.',
        day: [
          'I check pacing: spend against budget for each market and channel.',
          'I go through return on ad spend with my channel managers.',
          'I meet Revenue Management to agree where bids drop because the fleet is nearly sold out.',
          'I approve tests and budget moves and write the weekly report for my director.'
        ],
        pain: 'I decide budget moves from a report that is a week old, and overspend shows up after it has happened.',
        tools: ['Google Ads and Search Ads 360', 'Looker Studio pacing dashboard', 'Meta Ads Manager', 'Excel'],
        ai: { hours: 8, first: 'Daily pacing checks and budget proposals that arrive with the numbers' }
      },
      mkt_ai_automation: {
        salary: [45000, 65000],
        about: 'I build AI and automation into our paid search, paid social and affiliate campaigns: the data pipelines, the bidding signals and the agents that watch spend.',
        day: [
          'I start with what my monitoring agent flagged overnight: an overspend, a broken price on a partner listing, a tracking gap.',
          'Mid-morning I am in code: Python on the ad platform APIs and the warehouse, written with Claude Code and reviewed by me.',
          'After lunch I work with the channel managers, pricing and the Revenue Management Data Scientist on the next bidding test.',
          'I end the day reading experiment results and tightening guardrails before anything new may move budget alone.'
        ],
        pain: 'Each platform counts conversions its own way, so I spend days matching them to real bookings before I can trust any automation built on them.',
        tools: ['Claude Code', 'Google BigQuery', 'Google Ads and Search Ads 360', 'Looker Studio dashboards'],
        ai: { hours: 10, first: 'Writing and testing the pipeline and reporting code that I still review line by line' }
      },
      mkt_perf: {
        salary: [28000, 42000],
        about: 'I run the campaigns day to day: keywords, bids, budgets and ads for my markets in search, social and affiliates.',
        day: [
          'I check spend and bookings for my markets and fix what broke overnight.',
          'I read the search terms report and add keywords and negatives.',
          'I brief new ad variants and upload the ones the brand team approved.',
          'I prepare my part of the weekly report and propose budget moves.'
        ],
        pain: 'I export the same numbers from every platform each Monday and paste them into one spreadsheet before I can think.',
        tools: ['Google Ads', 'Meta Ads Manager', 'Affiliate network dashboard', 'Excel'],
        ai: { hours: 13, first: 'Weekly reporting, search term review and the resizing and upload of ad variants' }
      },
      mkt_crm: {
        salary: [36000, 52000],
        about: 'I look after the customers we already have: the emails, push messages and member offers that bring a renter back.',
        day: [
          'I check how the sends of yesterday performed: opens, bookings and unsubscribes.',
          'I build or adjust a journey, this month the one that follows a first rental.',
          'I segment audiences and send exclusion lists to the paid social team.',
          'I read the contact reason digest from the service hub and fix what our emails failed to explain.'
        ],
        pain: 'Building one segment means asking for a data pull and waiting days, so most campaigns go to broader lists than they should.',
        tools: ['CRM campaign tool', 'Customer data platform', 'Email template editor', 'Google BigQuery'],
        ai: { hours: 10, first: 'Audience segments built from a plain request and message variants drafted' }
      },
      mkt_martech: {
        salary: [40000, 58000],
        about: 'I own the marketing plumbing: tags, consent, conversion tracking and the data that flows between our site, the ad platforms and the CRM.',
        day: [
          'I check that conversions arrived overnight and match the bookings in the warehouse.',
          'I work on one integration at a time, this week server-side conversions with booking value.',
          'I answer questions about consent and what we may send to which platform.',
          'I write change requests for Tech when the site or the app must send something new.'
        ],
        pain: 'A release on the website can silently break a tag, and I find out days later from a gap in the numbers.',
        tools: ['Google Tag Manager', 'Customer data platform', 'Google BigQuery', 'Ad platform event managers'],
        ai: { hours: 8, first: 'Automatic checks that every conversion event still fires after each release' }
      },
      mkt_brand: {
        salary: [36000, 52000],
        about: 'I guard how Driftwood looks and sounds. Nothing goes live, made by a person or by a tool, until it passes my check.',
        day: [
          'I review the ad variants that came in for the brand check.',
          'I reject what is off-brand or promises something we cannot deliver, and I say why.',
          'I brief the agency on the big pieces: the airport billboard, the summer film.',
          'I keep the tone of voice guide current, because the creative tools read it.'
        ],
        pain: 'I check dozens of near-identical variants one by one, and the real mistakes hide among them.',
        tools: ['Adobe GenStudio for Performance Marketing', 'Brand guidelines library', 'Figma', 'Outlook'],
        ai: { hours: 9, first: 'Variants checked against the brand rules first, so that I see only the doubtful ones' }
      },
      tfp_head: {
        salary: [85000, 125000],
        about: 'I lead the teams the rest of the company leans on: engineering, finance operations and hiring. I decide what gets built and in which order.',
        day: [
          'I look at open incidents and at what shipped yesterday.',
          'I rank the change requests from marketing, pricing and the branches with the Engineering Manager.',
          'I review the close with the Financial Controller and hiring with Talent Acquisition.',
          'I report to the CFO on cost: cloud, software and people.'
        ],
        pain: 'Every department thinks its request is the urgent one, and I rank them from one-line tickets that hide the real size.',
        tools: ['Engineering roadmap board', 'Cloud cost dashboard', 'FloQast close checklist', 'Teams'],
        ai: { hours: 5, first: 'Change requests sized and summarized before the weekly ranking' }
      },
      tfp_eng_mgr: {
        salary: [65000, 90000],
        about: 'I lead the engineers who build the booking platform and the rental systems. I decide how we work, including where coding agents are allowed.',
        day: [
          'I run the stand-up and unblock whoever is stuck.',
          'I turn requests from marketing and pricing into tickets with acceptance criteria.',
          'I review designs and the risky pull requests myself.',
          'I end the day on hiring, incidents or explaining to a director why something slipped.'
        ],
        pain: 'Requests reach me as a sentence in a chat, and I spend meetings finding out what is really needed.',
        tools: ['Ticket board', 'GitHub', 'Claude Code', 'Incident dashboard'],
        ai: { hours: 6, first: 'Requests turned into draft tickets with the open questions listed' }
      },
      tfp_engineer: {
        salary: [42000, 68000],
        about: 'I build and fix the booking funnel, the app and the links between the rental system and everyone who sells our cars.',
        day: [
          'I pick up a ticket and read the code it touches.',
          'I write the change and its tests, more and more with a coding agent that I check line by line.',
          'I review a pull request from a colleague and answer questions on mine.',
          'I test the booking funnel before the release and watch it afterwards.'
        ],
        pain: 'Small changes wait behind big ones, and I lose hours finding out how an old part of the system works.',
        tools: ['Cursor', 'Claude Code', 'GitHub', 'Ticket board'],
        ai: { hours: 9, first: 'First drafts of changes and tests, and explanations of unfamiliar code' }
      },
      tfp_platform: {
        salary: [45000, 70000],
        about: 'I run what everything else runs on: the release pipeline, the cloud, the data warehouse loads and who has access to what.',
        day: [
          'I check the overnight loads and anything that paged during the night.',
          'I release what is ready and watch payments and bookings for the first hour.',
          'I handle access: a new table for the marketing pipeline, accounts for seasonal starters.',
          'I work on one piece of automation, so that the same request never reaches me twice.'
        ],
        pain: 'Access requests and account setups arrive one at a time by message, and each one interrupts whatever I was building.',
        tools: ['Cloud console', 'GitHub Actions', 'Google BigQuery', 'Monitoring dashboards'],
        ai: { hours: 7, first: 'Routine access requests and account setups handled from a form' }
      },
      tfp_controller: {
        salary: [40000, 55000],
        about: 'I make sure the books are right: what each car is worth, what we owe and are owed, and what goes to the banks.',
        day: [
          'I approve the payment run and look at anything unusual in it.',
          'I review broker balances and the items my accountants want to write off.',
          'I update depreciation and the holding cost per car for Fleet Planning.',
          'At month end I close the books and prepare the fleet value schedule for the lender pack.'
        ],
        pain: 'Thousands of small differences on broker statements land on my desk as one net number that I cannot explain.',
        tools: ['Finance ledger', 'BlackLine', 'FloQast close checklist', 'Excel'],
        ai: { hours: 9, first: 'Reconciliation breaks sorted by cause before they reach me' }
      },
      tfp_accountant: {
        salary: [18000, 28000],
        about: 'I match what we were paid and what we were billed to what really happened: broker statements, repair invoices, refunds and charges.',
        day: [
          'I open the broker statement of the month and start matching vouchers to rental agreements.',
          'I match repair invoices to the approved estimates and query the ones that are higher.',
          'I post refunds, damage charges and the toll and fee file of the week.',
          'I prepare the payment run and the dispute list for the broker.'
        ],
        pain: 'I match thousands of statement lines by eye, so small shortfalls on every statement are never claimed.',
        tools: ['BlackLine transaction matching', 'Finance ledger', 'Rental system', 'Excel'],
        ai: { hours: 12, first: 'Matching voucher and invoice lines and listing the differences by cause' }
      },
      tfp_people: {
        salary: [28000, 42000],
        about: 'I hire the people who run the branches, most of them for the summer, and I get them ready for their first day.',
        day: [
          'I check new applications and answer the questions candidates sent overnight.',
          'I phone candidates about license, shifts and languages.',
          'I book interviews with the Fleet Service Supervisors and the Branch Managers.',
          'I prepare contracts, uniforms and the starter notice, so that accounts are ready on day one.'
        ],
        pain: 'Good candidates take another job while I am still looking for an interview slot that suits a supervisor on shifts.',
        tools: ['Workday Recruiting', 'Paradox chat assistant', 'Outlook calendar', 'Phone'],
        ai: { hours: 9, first: 'Screening questions and interview booking handled by a chat assistant' }
      },
      exec_cos: {
        salary: [70000, 100000],
        about: 'I make the executive team work: the agenda, the follow-up and the monthly pack that goes to the board and the banks.',
        day: [
          'I check which actions from the last executive committee are still open.',
          'I prepare the Co-CEOs for the meetings of the week.',
          'I align the fleet, price and hiring plans when they contradict each other.',
          'In pack week I edit the monthly pack until it tells one story.'
        ],
        pain: 'I spend a week each month chasing departments for numbers and commentary that arrive late and disagree.',
        tools: ['Board portal', 'PowerPoint', 'Pigment', 'Outlook'],
        ai: { hours: 9, first: 'Assembling the monthly pack and drafting its commentary from source numbers' }
      },
      exec_strategy: {
        salary: [36000, 52000],
        about: 'I turn questions from the executives into numbers: the weekly dashboard, the monthly pack and the model behind each big decision.',
        day: [
          'I update the weekly dashboard: utilization, revenue per day and damage cost.',
          'I work on the question of the month, right now a branch at the central train station.',
          'I collect department reports and build the tables for the monthly pack.',
          'I check the covenant figures with the CFO before anything goes to the banks.'
        ],
        pain: 'Half of every analysis is finding and reconciling numbers that three systems report differently.',
        tools: ['Pigment', 'Excel', 'Microsoft 365 Copilot', 'PowerPoint'],
        ai: { hours: 12, first: 'Pulling and reconciling figures and drafting the variance commentary' }
      },
      exec_concessions: {
        salary: [42000, 60000],
        about: 'I look after our places: the airport concession, the leases of the city branches and every parking space we rent.',
        day: [
          'I read the notices from the airport, and the tender documents when a concession is up.',
          'I check the monthly concession fee statement before it goes to the airport.',
          'I negotiate spaces, counters and lease renewals.',
          'During a bid I run the requirement list and chase every owner for their part.'
        ],
        pain: 'A tender is several hundred pages, and one missed form or requirement disqualifies the whole bid.',
        tools: ['Loopio', 'Tender document library', 'Excel bid model', 'Outlook'],
        ai: { hours: 9, first: 'Reading the tender and listing every requirement, form and deadline' }
      },
      exec_legal: {
        salary: [50000, 75000],
        about: 'I keep us inside the law: rental terms, consumer complaints, data protection and what our AI tools are allowed to decide.',
        day: [
          'I answer the questions that came in from the hub, the damage team and marketing.',
          'I review a contract, this week the commission clauses of a broker agreement.',
          'I work on the rental terms for the new damage inspection process.',
          'I draft replies to consumer authorities and review the concession bid when there is one.'
        ],
        pain: 'I read every contract clause by clause against our standard terms to find the three that differ.',
        tools: ['Contract repository', 'Word', 'Legal research database', 'Outlook'],
        ai: { hours: 10, first: 'Contracts compared with our standard terms and the differences marked' }
      },
      exec_ea: {
        salary: [20000, 28000],
        about: 'I run the calendars, travel and meetings of the executives, so that their time goes where it matters.',
        day: [
          'I rebuild the calendars around whatever moved overnight.',
          'I book travel and prepare the folders for the meetings of the day.',
          'I collect the department reports for the monthly pack.',
          'I set up the boardroom, welcome visitors and take the minutes.'
        ],
        pain: 'Finding one slot for two Co-CEOs and three other executives takes a day of messages back and forth.',
        tools: ['Outlook calendar', 'Travel booking portal', 'Teams', 'Word'],
        ai: { hours: 11, first: 'Scheduling across five calendars and first drafts of the minutes' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
