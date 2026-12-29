/* Per-role extras for the manufacturer (Vantor Pumps): what each person says when the player shadows them,
   what is on their screen, what the position earns in Portugal and how many hours a week current AI could
   take off them. Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['manufacturer'] = {
    roles: {
      ceo: {
        salary: [125000, 195000],
        about: 'I lead Vantor Pumps and answer to its owners for delivery, quality, safety and profit. I decide where we invest next.',
        day: [
          'I start with order intake and the backlog against the annual plan.',
          'Mid-morning I walk the shop floor with the plant leadership team and ask what is late and why.',
          'After lunch I call a customer about a late pump, then sit in the investment committee with the CFO.',
          'I end the day on the board case for a second assembly line.'
        ],
        pain: 'On-time delivery and scrap reach me once a month, in a pack that took a week to build, so I steer on old numbers.',
        tools: ['Operations review pack', 'Order intake and backlog report', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'A weekly brief on late orders, scrap and backlog taken straight from the source systems' }
      },
      coo: {
        salary: [100000, 150000],
        about: 'I run operations end to end: buying, machining, assembly, testing and shipping. I decide what we recover and what waits.',
        day: [
          'I open with equipment effectiveness by line; machining has been below target for weeks.',
          'Then I go through the late orders with the Director of Manufacturing and approve weekend overtime where it saves one.',
          'Late morning I review the top supplier delivery risks with the Director of Supply Chain.',
          'Once a month I chair the S&OP meeting, and most weeks I sign off a corrective action from Quality.'
        ],
        pain: 'I hear that a casting is late or a machine is down from the order it delays, days after someone in the plant already knew.',
        tools: ['Equipment effectiveness report', 'S&OP decision pack', 'SAP S/4HANA', 'Teams'],
        ai: { hours: 6, first: 'Early warnings on supplier delays and downtime, with the customer orders each puts at risk' }
      },
      cto: {
        salary: [90000, 135000],
        about: 'I decide what Vantor builds next: the pump hydraulics, the drive firmware and which design changes are worth the risk.',
        day: [
          'I begin with the hydraulic test results for the new high-efficiency impeller.',
          'Then I sit with the VP of Engineering on the engineering changes that touch open orders.',
          'Afternoons go to the firmware roadmap for the next drive generation, or to a foundry about duplex steel casings.',
          'I finish by checking our product range against the new motor efficiency rules.'
        ],
        pain: 'Before I approve a change I ask three people which open orders and stock it touches, then wait days for the list.',
        tools: ['PTC Windchill', 'Hydraulic test reports', 'Firmware roadmap', 'Teams'],
        ai: { hours: 3, first: 'Impact summaries for engineering changes and checks of the range against new rules' }
      },
      cco: {
        salary: [95000, 145000],
        about: 'I own the order book: which quotes we chase, the prices and discounts we accept, and our spare parts and service income.',
        day: [
          'I start in the quote pipeline, mostly what is open with the water utilities.',
          'Then I work on the bid strategy for a wastewater plant tender with the VP of Sales and Service.',
          'After lunch I approve discounts on frame agreements and set next year\'s spare parts prices.',
          'I close by checking which service contracts come up for renewal this quarter.'
        ],
        pain: 'Each quote lives in its own spreadsheet, so I cannot see win rates or real margin without asking someone for a report.',
        tools: ['Quote pipeline report', 'Spare parts price list in Excel', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Pipeline, margin and renewal summaries prepared before each pricing decision' }
      },
      cfo: {
        salary: [95000, 150000],
        about: 'I manage cash, inventory and margin, and I decide with the CEO whether an investment will pay back.',
        day: [
          'I check cash and release the weekly supplier payment run the Financial Controller prepared.',
          'Then I go through gross margin by product family against standard cost.',
          'Afternoons are the bank, about our working capital line, or a capital request I have to challenge.',
          'At month end I read the management accounts and the variance commentary before the executive committee.'
        ],
        pain: 'I see margin by product family only after the close, so a casting price rise eats a month of profit before I can react.',
        tools: ['SAP S/4HANA Finance', 'Pigment', 'Excel', 'Outlook'],
        ai: { hours: 7, first: 'Draft variance commentary and a first test of the assumptions in each investment case' }
      },

      wh_head: {
        salary: [46000, 68000],
        about: 'I am responsible for everything that arrives at the dock and everything that leaves in a crate, and for stock records we can trust.',
        day: [
          'I start at the dock schedule huddle: which trucks are due and where a large casting delivery will fit in the racks.',
          'Then I look at dock-to-stock time for last week\'s receipts and the cycle count differences.',
          'Around midday I agree tomorrow\'s shipping priorities with the Production Scheduler.',
          'Afternoons are for carriers: pallet rates, late pickups and the performance review.'
        ],
        pain: 'I build dock-to-stock and carrier performance reports by hand from exports, so I see a slow week only after it has cost us.',
        tools: ['SAP Extended Warehouse Management', 'Dock schedule', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Dock-to-stock, inventory accuracy and carrier scorecards built without manual exports' }
      },
      wh_supervisor: {
        salary: [26000, 36000],
        about: 'I run the warehouse floor: who unloads which truck, which kit goes first, and nothing gets loaded unless it is strapped and labeled.',
        day: [
          'First I sign off the daily forklift safety checks and put drivers on the trucks waiting at the dock.',
          'Through the morning I move rush kits to the front of the queue when assembly calls.',
          'After lunch I recount the bins where the system and the shelf disagree.',
          'Before the shipping cut-off I check that every crate is strapped and labeled.'
        ],
        pain: 'I hand out unloading and picking jobs from memory, and lose an hour a day recounting bins the system has wrong.',
        tools: ['Handheld scanner', 'SAP Extended Warehouse Management', 'Dock schedule'],
        ai: { hours: 4, first: 'Task assignment for drivers and pickers, and recount lists built from stock mismatches' }
      },
      wh_shipping: {
        salary: [21000, 29000],
        about: 'I get tested pumps out of the door with the right papers: I book the carrier, prepare the export documents and release the shipment.',
        day: [
          'I check which orders passed final test and send the pick lists to the floor.',
          'Then I type packing lists and commercial invoices from the sales orders and look up tariff codes.',
          'Late morning I email carriers for quotes and book the pickups before the shipping cut-off.',
          'Once the driver has signed the bill of lading, I send tracking to Inside Sales and the shipment confirmation to Finance.'
        ],
        pain: 'I retype every packing list and export declaration from the sales order, and one wrong tariff code holds a pump at the border.',
        tools: ['SAP S/4HANA deliveries', 'Customs declaration portal', 'Outlook', 'Carrier rate sheet in Excel'],
        ai: { hours: 8, first: 'Packing list, commercial invoice and export declaration drafted from the sales order' }
      },
      wh_receiver: {
        salary: [14500, 18500],
        about: 'I check every delivery against its purchase order and book it in, so the parts exist in the system and the supplier can be paid.',
        day: [
          'A truck arrives, the driver hands me the delivery note and I find the purchase order in SAP.',
          'I count pallets and boxes, compare part numbers line by line and note anything damaged.',
          'Then I type quantities, batch numbers and certificates into the goods receipt and print the bin labels.',
          'Castings and seals get tagged for incoming inspection, and shortages go to the buyer with photos.'
        ],
        pain: 'Typing a delivery note into the goods receipt takes longer than counting the parts, so pallets sit on the dock for hours.',
        tools: ['SAP S/4HANA goods receipt', 'Handheld scanner', 'Label printer', 'Outlook'],
        ai: { hours: 6, first: 'Reading the delivery note and matching it to the open purchase order lines' }
      },
      wh_forklift: {
        salary: [13500, 17000],
        about: 'I move everything heavy: castings off the trucks, motors into the high rack and crated pumps onto the trailers.',
        day: [
          'Before the shift I check my truck, forks, brakes and horn, and sign the safety sheet.',
          'Mornings are unloading, mostly pallets of pump casings, and putting motors away in the high rack in aisle C.',
          'When machining calls, I bring a pallet of castings to the cell.',
          'In the afternoon I load crated pumps onto the carrier\'s trailer and scan each pallet into its bin.'
        ],
        pain: 'I wait at the receiving bench to hear where a pallet goes, and one scanned into the wrong bin is lost for days.',
        tools: ['Forklift terminal', 'Handheld scanner'],
        ai: { hours: 1, first: 'Putaway tasks with the bin location sent straight to my terminal' }
      },
      wh_picker: {
        salary: [13000, 16500],
        about: 'I pick the seal, bearings and fasteners for each pump and stage the complete kit at the line before the assemblers need it.',
        day: [
          'I take the kitting requests for today\'s orders and walk the aisles with my cart and scanner.',
          'Each complete kit goes to its assembly line, and missing gaskets get written on the kit list.',
          'Urgent spare parts orders from Service jump the queue, often an impeller or a wear ring set.',
          'Late in the shift I count the bins on my cycle count list.'
        ],
        pain: 'I only learn a part is missing when I reach an empty bin, then I walk back and report the shortage on paper.',
        tools: ['Handheld scanner', 'Kitting and pick lists', 'SAP Extended Warehouse Management'],
        ai: { hours: 2, first: 'Shortages flagged before I start a kit, with the picks sorted into one walking route' }
      },
      wh_packer: {
        salary: [13500, 17500],
        about: 'I build a crate around each tested pump, protect it for the road and make sure its certificate and manual travel with it.',
        day: [
          'I measure the pump that came off the test bench and build its crate; a big one weighs 900 kilograms.',
          'I wrap the shaft end and the flanges against corrosion and bolt the pump to the base.',
          'The test certificate and the manual go inside before I close the crate, then I weigh and measure it.',
          'I write weight and dimensions on the packing list for the Shipping Coordinator and label the spare parts boxes.'
        ],
        pain: 'I write weights and dimensions on paper for someone else to retype, and stop work to hunt for a missing test certificate.',
        tools: ['Packing station terminal', 'Floor scale display', 'Label printer'],
        ai: { hours: 2, first: 'Packing list filled in from the scale and a check that every certificate is in the crate' }
      },

      prod_head: {
        salary: [72000, 115000],
        about: 'I am accountable for what the plant makes every day: output, scrap, cost and whether orders leave on time.',
        day: [
          'I read yesterday\'s output, scrap and downtime by work center before the daily production meeting.',
          'In the meeting I go through the late orders with the Production Scheduler, one by one.',
          'I decide which orders get the five-axis machine this week and whether Saturday overtime is worth it.',
          'Afternoons I am on the floor for the safety walk, or writing the plant performance report.'
        ],
        pain: 'I rebuild the plant performance report each month from shift reports and exports, and my scrap figure never matches Quality\'s.',
        tools: ['SAP Digital Manufacturing reports', 'Weekly production schedule', 'Excel', 'Teams'],
        ai: { hours: 7, first: 'The daily output, scrap and downtime summary and the monthly plant performance report' }
      },
      prod_supervisor: {
        salary: [30000, 43000],
        about: 'I run one shift: the people, the machines and what gets built first. If a machine is unsafe, I am the one who stops it.',
        day: [
          'I take the handover from the last shift at the line, then run the safety and quality briefing.',
          'I move assemblers to cover absences and check that each production order has its parts kitted.',
          'When a machine stops I call Maintenance and reshuffle the jobs, and I sign off first-piece approvals.',
          'The last half hour is my handover report: output, open problems and machine status.'
        ],
        pain: 'I write the handover by hand after a long shift, and the same faults get retyped into two other systems the next morning.',
        tools: ['SAP Digital Manufacturing terminal', 'Weekly production schedule', 'Shift handover report'],
        ai: { hours: 5, first: 'The shift handover drafted from output counts, stops, alarms and open issues' }
      },
      prod_planner: {
        salary: [27000, 38000],
        about: 'I decide when each order runs and on which machine, and I tell Sales the week a pump will really ship.',
        day: [
          'I start with what broke overnight and resequence the machining jobs around it.',
          'Then I check material for next week\'s assembly orders and send the shortage list to the materials planners.',
          'I release production orders to the floor and kitting requests to the warehouse.',
          'In the afternoon I confirm ship weeks to Inside Sales and add new orders to the capacity plan.'
        ],
        pain: 'Every breakdown or rush order means resequencing by hand and calling Purchasing and Maintenance, so my plan is stale in hours.',
        tools: ['Siemens Opcenter APS', 'SAP S/4HANA production orders', 'Excel', 'Teams'],
        ai: { hours: 9, first: 'A feasible machine sequence rebuilt after every breakdown, with shortages flagged' }
      },
      prod_lead: {
        salary: [20500, 28000],
        about: 'I lead the assemblers on my line: I balance the stations, teach the tricky builds and check torque records before a pump moves on.',
        day: [
          'I spread the day\'s pumps across the stations by who is trained on which variant.',
          'I build the first cartridge seal of the day side by side with our newest assembler.',
          'I check the torque records on the casing bolts and call the warehouse about a missing bearing kit.',
          'At the end I give the supervisor my notes for the handover: output, open problems, what to watch.'
        ],
        pain: 'Everyone asks me how the last variant was built because the paper instruction is out of date, so I repeat myself all shift.',
        tools: ['Assembly line terminal', 'Work instructions with photos', 'Torque records'],
        ai: { hours: 4, first: 'Build questions answered at the station from manuals, drawings and past fixes' }
      },
      prod_machinist: {
        salary: [16500, 25000],
        about: 'I machine castings and bar steel into casings, impellers and shafts, and I answer for every dimension on the drawing.',
        day: [
          'I read the production order, load the program and set up the lathe for a batch of stainless steel shafts.',
          'The first piece gets measured against the drawing before I run the rest.',
          'During the run I change worn inserts, update the tool offsets and check the bore on every few parts.',
          'Then I deburr, book good quantity and scrap on the terminal and send the batch to Quality with its route card.'
        ],
        pain: 'Before each setup I hunt for the right program, the current drawing revision and the notes from the last time we ran the part.',
        tools: ['CNC machine control', 'Shop floor terminal', 'Drawing viewer'],
        ai: { hours: 2, first: 'Program, current drawing and last-run notes opened when I scan the production order' }
      },
      prod_assembler: {
        salary: [14000, 19500],
        about: 'I build each pump to its order by hand: bearings, shaft, impeller, seal and casing, then the drive wired to the motor.',
        day: [
          'I collect the kit staged at my station and find the work instruction for this exact variant.',
          'I press the bearings onto the shaft, fit the impeller and set the wear ring clearance.',
          'I tighten the casing bolts to the torque in the instruction and wire the drive to the motor terminal box.',
          'Last, I scan the motor and seal serial numbers into the build record and move the pump to the test bench queue.'
        ],
        pain: 'Almost every pump is a different variant, and I lose time checking that the paper instruction in my hand is the current one.',
        tools: ['Assembly station terminal', 'Work instruction', 'Serial number scanner'],
        ai: { hours: 3, first: 'The current work instruction for the exact variant, opened by scanning the order' }
      },
      prod_apprentice: {
        salary: [13000, 14500],
        about: 'I am learning to be a machinist: tool setting, measuring and safe working, always with someone experienced beside me.',
        day: [
          'I start on the training lathe and practice tool setting until the offsets come out right.',
          'Then I measure sample shafts with a micrometer while a machinist checks my readings.',
          'After lunch I help kit parts for tomorrow\'s assembly orders.',
          'I finish with the lockout procedure for the machining cell, which I have to know by heart.'
        ],
        pain: 'When I am stuck I wait until someone is free to explain, because the manuals assume you already know the machine.',
        tools: ['Training lathe control', 'Tablet with work instructions', 'Lockout procedure sheet'],
        ai: { hours: 1, first: 'Plain answers to setup and safety questions, taken from the machine manuals' }
      },

      qa_head: {
        salary: [58000, 88000],
        about: 'I decide what is good enough to ship. I chair the material review board and answer to the auditor for our quality system.',
        day: [
          'I start at the daily quality stand-up: what is on hold and what the inspectors found yesterday.',
          'Late morning I chair the material review board, this week on a batch of porous casings.',
          'After lunch I approve corrective action plans and chase the overdue ones with the other department heads.',
          'Before an audit, evenings go on collecting evidence for the ISO 9001 surveillance visit.'
        ],
        pain: 'Before every audit I spend days pulling calibration records and closed actions out of folders to prove what we already did.',
        tools: ['Siemens Opcenter X Quality', 'Corrective action list', 'Excel', 'Outlook'],
        ai: { hours: 6, first: 'Audit evidence gathered per requirement and a weekly digest of overdue actions' }
      },
      qa_engineer: {
        salary: [30000, 43000],
        about: 'I own each nonconformance from the first report to the proof that the fix worked: root cause, corrective action, follow-up.',
        day: [
          'I read the nonconformance reports the inspectors raised and prepare the blocked batches for the material review board.',
          'I search old reports and emails for similar failures before I start on root cause.',
          'In the afternoon I run a five whys session with Production and write it up as an 8D report.',
          'I end by chasing action owners and checking that last month\'s fixes held.'
        ],
        pain: 'I write reports long after the event and dig through years of old files to learn whether we have seen a defect before.',
        tools: ['Siemens Opcenter X Quality', '8D report template in Word', 'Excel', 'Outlook'],
        ai: { hours: 10, first: 'The 8D report drafted from inspection data, with similar past failures attached' }
      },
      qa_supplier: {
        salary: [32000, 46000],
        about: 'I make sure foundries and parts makers send us good parts, and when they do not, I make them find the cause and prove the fix.',
        day: [
          'I open the 8D reports suppliers sent back and judge whether the root cause is real.',
          'I write corrective action requests for the latest rejected batches, with photos and measurements.',
          'Some days I am at a foundry, auditing pouring and heat treatment records.',
          'Each quarter I score every supplier on defects per million for the supplier quality review.'
        ],
        pain: 'Supplier 8D reports come as PDFs in every layout, and the quarterly scorecard is a week of copying defect counts into Excel.',
        tools: ['Siemens Opcenter X Quality', 'Supplier scorecard in Excel', 'Outlook', 'Drawing viewer'],
        ai: { hours: 7, first: 'Supplier scorecards built from inspection data and a first read of every 8D report' }
      },
      qa_test: {
        salary: [28000, 40000],
        about: 'I prove each pump does what we sold before it ships: flow, head, power, pressure and vibration, measured on the test loop.',
        day: [
          'I mount the first pump on the test loop and run it at five duty points.',
          'I compare measured head and efficiency with the guaranteed curve and decide pass or fail.',
          'Casings get a hydrostatic test at 1.5 times rated pressure, some days with the customer watching.',
          'Then I write the test certificate that travels with the pump in its crate.'
        ],
        pain: 'I copy readings from the test loop into a spreadsheet and again into the certificate, and a witness test doubles the paperwork.',
        tools: ['Test loop data acquisition screen', 'Pump curve spreadsheet', 'Test certificate template'],
        ai: { hours: 5, first: 'The test certificate and curve comparison generated straight from test loop data' }
      },
      qa_inspector: {
        salary: [15500, 21500],
        about: 'I am the last pair of eyes before a part goes into a pump: I inspect castings and machined parts and block what is not right.',
        day: [
          'I pull a sample from each batch on my bench, as the sampling plan says.',
          'Under the lamp I check each surface for porosity, cracks and burrs against the reject photo catalog.',
          'I write the results on the inspection sheet and key them into the quality system.',
          'Rejects get a hold tag and a nonconformance report, and I call the quality engineer for a decision.'
        ],
        pain: 'Late in a shift my eyes are tired and I miss things, and the colleague beside me would judge the same pore differently.',
        tools: ['Inspection bench terminal', 'Reject photo catalog', 'Siemens Opcenter X Quality'],
        ai: { hours: 9, first: 'Camera inspection of every part, so that I review only what the model flags' }
      },
      qa_metrology: {
        salary: [18000, 26000],
        about: 'I measure what the eye cannot judge, bores to within 10 microns on the measuring machine, and I keep our gauges calibrated.',
        day: [
          'I let the parts settle to room temperature, then measure an impeller on the coordinate measuring machine.',
          'Mid-morning I check bore diameters on casings from the machining cell.',
          'Afternoons are calibration: torque wrenches for the assembly line, pressure gauges for the test loop.',
          'For each part I write the measurement report from the machine printout.'
        ],
        pain: 'I retype measured values from the machine printout into a report, and I track calibration due dates in a spreadsheet.',
        tools: ['Coordinate measuring machine software', 'Calibration register in Excel', 'Drawing viewer'],
        ai: { hours: 3, first: 'Measurement reports written from the machine output, plus calibration reminders' }
      },
      qa_trainee: {
        salary: [13000, 16000],
        about: 'I am in my first year in Quality. I enter inspection results, sort returned parts and learn to read drawings properly.',
        day: [
          'I begin by entering yesterday\'s inspection sheets into the quality system.',
          'Then I sort returned parts for a warranty investigation and label each by how it failed.',
          'A quality engineer spends an hour teaching me geometric tolerances on a casing drawing.',
          'When a pump is on the test loop, I shadow the test bench engineer and watch how it is judged.'
        ],
        pain: 'Typing paper inspection sheets into the system fills my mornings, and one mistyped batch number hides a result for good.',
        tools: ['Siemens Opcenter X Quality', 'Inspection sheets', 'Drawing viewer'],
        ai: { hours: 8, first: 'Inspection results captured at the bench instead of typed in from paper' }
      },

      mnt_head: {
        salary: [50000, 75000],
        about: 'I keep the machine tools, test loops, cranes and utilities available, and I decide what we repair, rebuild or replace.',
        day: [
          'I start at the daily breakdown review: what stopped, for how long and what we learned.',
          'Then I check the preventive maintenance backlog and which overdue jobs worry me most.',
          'I approve repair quotes, such as a spindle rebuild, after reading the failure analysis behind them.',
          'Afternoons go on planning the summer shutdown with Production or the compressed air bill with Finance.'
        ],
        pain: 'I approve a spindle rebuild or plan the shutdown on gut feeling, because downtime and repair cost per machine take days to add up.',
        tools: ['IBM Maximo', 'Downtime report in Excel', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Downtime hours and repair cost per machine, ready for each repair or replace decision' }
      },
      mnt_supervisor: {
        salary: [31000, 44000],
        about: 'I send the right technician to each breakdown and issue the lockout permits. Nobody opens a machine until I say it is safe.',
        day: [
          'I take the overnight breakdowns and dispatch technicians, the hydraulic leak on press 3 first.',
          'Before any work inside the machining cell I issue the lockout permit and note who holds the lock.',
          'I walk the open jobs, including the contractor working on the overhead crane.',
          'Late in the day I review completed work orders and fill the weekend on-call rota.'
        ],
        pain: 'Half the completed work orders reach me with no failure code, and I chase technicians to remember what they found.',
        tools: ['IBM Maximo on a tablet', 'Lockout permit log', 'On-call rota in Excel'],
        ai: { hours: 6, first: 'Findings and failure codes captured by voice and checked before a work order closes' }
      },
      mnt_planner: {
        salary: [25000, 35000],
        about: 'I turn each breakdown call and each due service into a planned job: the parts, the tools, the technician and the stop window.',
        day: [
          'I write work orders from the breakdown calls, often from just a few words of description.',
          'For each job I look up the machine history and the manual, then check the spare parts crib.',
          'I agree stop windows with the Production Scheduler, today four hours on the five-axis machine.',
          'Last, I type the technicians\' handwritten notes, parts and hours into Maximo and close the orders.'
        ],
        pain: 'I spend more time finding machine history in binders and typing up handwritten notes than planning the work itself.',
        tools: ['IBM Maximo', 'Spare parts crib stock list', 'Weekly production schedule', 'Outlook'],
        ai: { hours: 8, first: 'Work orders prepared with machine history, manual pages and parts already reserved' }
      },
      mnt_reliability: {
        salary: [33000, 47000],
        about: 'I try to see a failure coming weeks before it stops the line, and when something does break, I find out why.',
        day: [
          'I look at the vibration and temperature trends first; the spindle on machine 7 has been rising.',
          'I go to the machine to check the diagnosis myself before I send a health alert to the planner.',
          'After lunch I write the failure analysis for a gearbox that seized.',
          'I finish by tuning alert thresholds and updating the criticality ranking of the machine tools.'
        ],
        pain: 'Only a few machines have sensors, so most readings come from a weekly round typed into a spreadsheet that I compare by eye.',
        tools: ['Augury Machine Health', 'Vibration route spreadsheet', 'IBM Maximo'],
        ai: { hours: 6, first: 'Round-the-clock trend watching that names the likely component and the urgency' }
      },
      mnt_tech: {
        salary: [17000, 25500],
        about: 'I fix the machines: bearings, hydraulics, coolant, alignment. When a lathe stops, I am the one with my hands inside it.',
        day: [
          'I pick up my work orders and collect the parts from the spare parts crib.',
          'The morning is one big job, like replacing a worn spindle bearing on a CNC lathe.',
          'After lunch I do the lubrication round and take vibration readings for the route sheet.',
          'Before I go home I write down what I found, and the parts and hours for each work order.'
        ],
        pain: 'I lose the first half hour of a repair looking for the manual and what was done last time, then write my notes on paper.',
        tools: ['IBM Maximo on a tablet', 'Handheld vibration meter', 'Machine manuals'],
        ai: { hours: 4, first: 'Machine history and the right manual page attached to each job, with notes taken by voice' }
      },
      mnt_electrician: {
        salary: [18000, 27000],
        about: 'I look after everything with a wire in it: control cabinets, servo drives, emergency stops and the main distribution board.',
        day: [
          'I collect my lockout permit from the supervisor before I open any cabinet.',
          'I read the alarm history on the machine controller and follow the wiring diagram to the fault.',
          'Planned jobs fill the gaps: emergency stop tests on the assembly line, thermal images of the main board.',
          'If a servo drive fails on the five-axis machine, everything else waits until it runs again.'
        ],
        pain: 'An intermittent fault means scrolling through weeks of alarm history and paper wiring diagrams, looking for a pattern.',
        tools: ['Machine controller diagnostics', 'Wiring diagrams', 'Thermal camera', 'IBM Maximo on a tablet'],
        ai: { hours: 3, first: 'Alarm history summarized into likely causes, with the matching wiring diagram page' }
      },
      mnt_apprentice: {
        salary: [13000, 15000],
        about: 'I am an apprentice. I work next to a technician, do the simple jobs and learn to read the diagrams.',
        day: [
          'I meet my technician in the workshop and we go through the day\'s work orders.',
          'I help change the filters on the compressed air system and grease the conveyor bearings.',
          'When a part is missing I fetch it from the spare parts crib, most days a seal kit.',
          'In quiet moments I study a hydraulic circuit diagram until I can follow where the oil goes.'
        ],
        pain: 'I walk to the spare parts crib and back many times a day, because nobody knows what is in stock until I look.',
        tools: ['Workshop tablet', 'Hydraulic circuit diagrams', 'Spare parts crib list'],
        ai: { hours: 1, first: 'Spare parts stock lookup and diagram explanations on the workshop tablet' }
      },

      eng_head: {
        salary: [75000, 115000],
        about: 'I lead Engineering and chair the change control board. No changed drawing reaches the floor without the board\'s decision.',
        day: [
          'I prepare for the change control board by reading every open change and what it touches.',
          'In the board we approve, reject or send back each change and rule on old stock and open orders.',
          'I go through the gate checklist for the new wastewater pump range with the Engineering Manager.',
          'I end with the hours we spent on customer specials and whether one needs a new impeller pattern.'
        ],
        pain: 'Changes reach the board with half the impact missing, so we send them back and lose another week.',
        tools: ['PTC Windchill', 'Change control board agenda', 'Excel', 'Teams'],
        ai: { hours: 5, first: 'A summary of each open change and its full impact before the change control board' }
      },
      eng_mgr: {
        salary: [52000, 75000],
        about: 'I manage the engineers day to day: who works on what, whether drawings release on time and which changes I approve.',
        day: [
          'I check drawing release dates against the production schedule to see who is about to be late.',
          'I hand out the rush engineering changes and read the impact analyses that came back.',
          'I review a design engineer\'s tolerance stack-up before it goes to design review.',
          'Sales wants engineering hours for a special quote, so I estimate them from similar past jobs.'
        ],
        pain: 'To approve one change I open the impact list, the drawings and the order book separately and check them against each other.',
        tools: ['PTC Windchill', 'Engineering workload plan in Excel', 'Outlook', 'Teams'],
        ai: { hours: 6, first: 'Change approvals with the impact already cross-checked, and hour estimates from past specials' }
      },
      eng_hydraulic: {
        salary: [42000, 60000],
        about: 'I design the wet end of our pumps, the impellers and casings, and I review other engineers\' drawing packages before release.',
        day: [
          'I set up a flow simulation on a trimmed impeller and let it run.',
          'While it runs I check a drawing package: dimensions, tolerances and notes, one drawing at a time.',
          'I answer special design requests from the application engineers, such as a boiler feed duty.',
          'Late in the day I compare test bench results with my predicted pump curve.'
        ],
        pain: 'My review time goes on missing tolerances and parts lists that do not match, not on whether the hydraulics are right.',
        tools: ['Flow simulation software', 'PTC Creo', 'PTC Windchill', 'Pump curve spreadsheet'],
        ai: { hours: 7, first: 'First-pass drawing checks for missing dimensions, tolerances and parts list mismatches' }
      },
      eng_mfg: {
        salary: [32000, 45000],
        about: 'I decide how each part is made and each pump is built: the fixtures, the routing and the work instructions on the line.',
        day: [
          'I walk line 2 first, to see why one variant takes longer than its routing says.',
          'Back at my desk I write the work instruction for a new seal arrangement, with photos and torques.',
          'I review a new drawing for machinability and assembly access and send feedback to the designer.',
          'I answer change requests from the team leads and update routings and cycle times.'
        ],
        pain: 'Writing and updating work instructions with photos for every variant never ends, and the floor still finds the old copy first.',
        tools: ['Work instruction editor', 'PTC Creo', 'SAP S/4HANA routings', 'PTC Windchill'],
        ai: { hours: 7, first: 'Work instructions drafted per variant from the drawing, the routing and line photos' }
      },
      eng_design: {
        salary: [25000, 37000],
        about: 'I model the mechanical parts, draw them and keep each pump\'s bill of materials right when something changes.',
        day: [
          'I open CAD and model the day\'s job, a modified bearing housing or a baseplate for a customer\'s foundation.',
          'I add tolerances and weld symbols to the drawings and update the bill of materials.',
          'For each change request I search PLM and SAP for every assembly, open order and stock item that uses the part.',
          'I fix the markups from design review and send the drawing package back.'
        ],
        pain: 'Finding everything one changed part touches takes days of searching, and a missed order gets built to the old drawing.',
        tools: ['PTC Creo', 'PTC Windchill', 'SAP S/4HANA bills of materials', 'Teams'],
        ai: { hours: 6, first: 'The list of assemblies, open orders and stock affected by a design change' }
      },
      eng_firmware: {
        salary: [32000, 48000],
        about: 'I write the firmware inside our variable speed drives: the control loops, the protection functions and the fieldbus stack.',
        day: [
          'I start with the fault logs field service sent in and try to reproduce the trip on a test drive.',
          'Most of the day is code, this week a pressure control loop that oscillates at low flow.',
          'I write unit tests for the dry-run protection and review a pull request on the fieldbus stack.',
          'Before I leave I flash the release candidate onto a test drive and let it run overnight.'
        ],
        pain: 'Reproducing a field fault from a raw drive log takes days, because I read thousands of lines by hand to find the trip.',
        tools: ['Code editor and debugger', 'Git pull requests', 'Drive test bench console', 'Sprint board'],
        ai: { hours: 10, first: 'Unit tests, pull request reviews and a first analysis of drive fault logs' }
      },
      eng_doc: {
        salary: [21000, 30000],
        about: 'I control which drawing and parts list is the valid one. Nothing is released, changed or withdrawn without passing my desk.',
        day: [
          'I check each engineering change order for missing approvals before I release anything.',
          'I release the new drawing revisions in PLM and pass the bills of materials to SAP.',
          'I send change notices to Production and Purchasing and withdraw old drawings from the shop floor terminals.',
          'What is left of the day goes on the item master, like a part number that exists twice.'
        ],
        pain: 'I chase missing sign-offs by email for days, then tell each team about the same change one message at a time.',
        tools: ['PTC Windchill', 'SAP S/4HANA item master', 'Outlook', 'Excel'],
        ai: { hours: 13, first: 'Approval routing, completeness checks and change notices for every release' }
      },

      sc_head: {
        salary: [65000, 100000],
        about: 'I make sure the plant has castings, motors, seals and bearings when it needs them, without tying up cash in the warehouse.',
        day: [
          'I start with supplier on-time delivery and the shortages that threaten this week\'s orders.',
          'I sign the largest purchase orders and weigh questions like dual-sourcing the large pump casings.',
          'Mid-month I turn the consensus demand plan into the S&OP decision pack for the COO.',
          'I check inventory turns against the working capital target, and escalate when a foundry runs out of capacity.'
        ],
        pain: 'The S&OP pack takes my team two weeks of spreadsheets, so the plan is already old on the day we agree it.',
        tools: ['Kinaxis Maestro', 'S&OP decision pack in PowerPoint', 'Excel', 'SAP S/4HANA'],
        ai: { hours: 6, first: 'The S&OP decision pack and a weekly summary of supplier delivery risks' }
      },
      sc_mgr: {
        salary: [46000, 68000],
        about: 'I lead the buyers and negotiate our biggest contracts. I approve every new supplier and each order above a buyer\'s limit.',
        day: [
          'I clear the purchase orders above the buyer limit, each with its quote comparison attached.',
          'I prepare the annual price talks with a bearing supplier and coach the buyer who will sit beside me.',
          'After lunch I read the terms of a new frame agreement line by line.',
          'I end with savings against the purchasing budget, ready for the sourcing board.'
        ],
        pain: 'Most small buys are never negotiated because my buyers are busy copying quotes, and I cannot prove the savings we do make.',
        tools: ['SAP Ariba', 'Savings tracker in Excel', 'Outlook', 'Teams'],
        ai: { hours: 7, first: 'Savings reporting and a first review of contract terms against our standard clauses' }
      },
      sc_buyer_sr: {
        salary: [34000, 48000],
        about: 'I choose and develop our key suppliers, the foundries and the seal and bearing makers, and I work out what a part should cost.',
        day: [
          'I go through the quote comparison for a new duplex steel casing and question the tooling costs.',
          'I build a should-cost model for a machined shaft, so I know what to ask for.',
          'I send released and revised drawings to suppliers and answer their questions.',
          'Some days I am at a foundry, qualifying a second source or reviewing capacity for next year\'s forecast.'
        ],
        pain: 'A sourcing event stalls for weeks while I chase foundries for their quotes, so I rarely have a third offer to negotiate with.',
        tools: ['SAP Ariba', 'Should-cost model in Excel', 'PTC Windchill drawing viewer', 'Outlook'],
        ai: { hours: 8, first: 'Quote requests sent and chased automatically, with the offers laid out side by side' }
      },
      sc_demand: {
        salary: [35000, 50000],
        about: 'I forecast what customers will order, by pump range and month, and bring Sales and Operations to one number.',
        day: [
          'I clean last month\'s order history, taking out the one-off project orders.',
          'I update the statistical forecast for the standard ranges and review accuracy by product family.',
          'I collect input from the sales managers and the distributors and reconcile it with my own numbers.',
          'In the week before S&OP I build the scenarios and check them against the scheduler\'s capacity figures.'
        ],
        pain: 'Reconciling sales managers\' input, distributor forecasts and my spreadsheet takes so long the plan is weeks old.',
        tools: ['Forecast workbook in Excel', 'Kinaxis Maestro', 'SAP S/4HANA order history', 'PowerPoint'],
        ai: { hours: 5, first: 'A baseline forecast by product family, with outliers and one-off projects flagged' }
      },
      sc_buyer: {
        salary: [23000, 34000],
        about: 'I turn requisitions into purchase orders, then chase suppliers until the parts are really on a truck.',
        day: [
          'I open the supplier emails and type confirmed dates, quantities and prices into SAP, line by line.',
          'I convert new requisitions into purchase orders and send requests for quotation where we have no valid price.',
          'I run the list of unconfirmed and overdue lines, send reminders and phone the suppliers who are late.',
          'I warn the scheduler about late parts and clear price queries from Accounts Payable.'
        ],
        pain: 'With hundreds of open order lines I copy dates out of emails all day, and still miss the one delivery that slipped.',
        tools: ['SAP S/4HANA purchasing', 'Outlook', 'Quote comparison in Excel', 'SAP Ariba'],
        ai: { hours: 14, first: 'Reading supplier confirmations into the purchase order and chasing the silent ones' }
      },
      sc_material: {
        salary: [21500, 30000],
        about: 'I make sure every production order has its parts on the day it starts. I decide what to requisition and how much stock to hold.',
        day: [
          'I go through the morning\'s material requirements run and raise the purchase requisitions.',
          'I take the shortage list for next week\'s assembly orders to the weekly shortage meeting.',
          'I check which sales orders a late casting really delays and tell the scheduler.',
          'I move motor call-offs to match the new plan and send the expected receipts list to the dock.'
        ],
        pain: 'I check hundreds of planning messages one by one, though most need no action, and the real shortage hides among them.',
        tools: ['SAP S/4HANA material planning', 'Shortage list in Excel', 'Kinaxis Maestro', 'Teams'],
        ai: { hours: 9, first: 'Planning messages sorted by real impact, with routine requisitions already drafted' }
      },
      sc_intern: {
        salary: [13000, 16500],
        about: 'I am the intern in Procurement. I keep supplier records clean and prepare the quote comparisons for the Strategic Buyer.',
        day: [
          'I update supplier contact details in the vendor master.',
          'I copy prices, tooling costs and lead times from supplier quotes into the comparison spreadsheet.',
          'I track which order confirmations are still missing and tell the buyer whom to chase.',
          'Signed supplier agreements get scanned, named and filed before I leave.'
        ],
        pain: 'I copy numbers from PDF quotes into a spreadsheet all day, and every supplier lays its quote out differently.',
        tools: ['Quote comparison in Excel', 'SAP S/4HANA vendor master', 'Outlook', 'Contract folder'],
        ai: { hours: 16, first: 'Quote data pulled into the comparison and open confirmations tracked automatically' }
      },

      sales_head: {
        salary: [78000, 120000],
        about: 'I am responsible for orders and service revenue. I set the final price on large tenders and agree targets with distributors.',
        day: [
          'I go through the quarter\'s forecast with the regional managers at the weekly pipeline review.',
          'I decide the quotes above the regional limit, weighing margin, risk and the delivery we promise.',
          'I read last month\'s win and loss reasons, then check service contract revenue against plan.',
          'Afternoons are customers and distributors, today next year\'s stock targets.'
        ],
        pain: 'Win and loss reasons are free text in a spreadsheet, so I cannot tell whether we lose on price, delivery or slow quotes.',
        tools: ['Tacton CPQ', 'Sales forecast in Excel', 'Outlook', 'Teams'],
        ai: { hours: 5, first: 'Win and loss analysis across all quotes and a briefing for each large quote approval' }
      },
      sales_mgr: {
        salary: [48000, 70000],
        about: 'I own a region: its customers, its quotes and its number. I approve discounts up to my limit and coach the application engineers.',
        day: [
          'I spend the morning with a customer, today a chemical plant planning a pump replacement program.',
          'Between visits I approve discount requests, each with its margin and reason.',
          'Back at my desk I update the chance of winning on my open opportunities.',
          'Once a month I send my large projects and tenders to the Demand Planning Lead for S&OP.'
        ],
        pain: 'I update win chances and forecast input from memory and visit notes, mostly in the evening after a day on the road.',
        tools: ['CRM opportunity pipeline', 'Tacton CPQ', 'Outlook', 'Teams'],
        ai: { hours: 6, first: 'Visit notes turned into pipeline updates and the monthly forecast input' }
      },
      sales_service_mgr: {
        salary: [42000, 60000],
        about: 'I run field service and spare parts: who goes to which site, what warranty covers and what a service contract should cost.',
        day: [
          'I run the service dispatch stand-up and assign technicians to next week\'s commissioning jobs.',
          'I decide the warranty cases, today whether a seal failure is ours or the customer\'s.',
          'I price a five-year service contract from the unit\'s history and our visit costs.',
          'I close with the month\'s first-time fix rate and the van stock of fast-moving parts.'
        ],
        pain: 'I plan technicians on a spreadsheet and judge warranty claims from handwritten service reports that arrive days late.',
        tools: ['PTC ServiceMax', 'Technician schedule in Excel', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Technician scheduling and a warranty summary built from each unit\'s service history' }
      },
      sales_app: {
        salary: [33000, 47000],
        about: 'I turn a customer\'s duty point and specification into a pump we can build: size, impeller, materials, seal, drive and price.',
        day: [
          'I read the new inquiries, including a specification that runs to dozens of pages.',
          'I select pump size, impeller, materials, seal and drive, say for 250 cubic meters per hour at 40 meters of head.',
          'For specials I ask Engineering if the impeller trim is possible, then I price the pump and write the quotation.',
          'Late in the day I check incoming orders for special pumps against what I quoted.'
        ],
        pain: 'I read every specification line by line to find the few clauses we cannot meet, so a single quote can take days.',
        tools: ['Tacton CPQ', 'Pump selection curves', 'Price calculation in Excel', 'Outlook'],
        ai: { hours: 11, first: 'Reading the specification and listing requirements and deviations before I select a pump' }
      },
      sales_inside: {
        salary: [18500, 26000],
        about: 'I turn customer purchase orders into sales orders the plant can build, and I am the voice customers hear until the pump ships.',
        day: [
          'I open the purchase orders that came by email overnight, most of them PDFs.',
          'For each one I find the quote in SAP and retype part numbers, options, prices and delivery terms.',
          'I ask the scheduler for a ship week and send the order acknowledgment.',
          'In between I answer distributors asking where an order is and pass new inquiries to the application engineers.'
        ],
        pain: 'I retype every purchase order and check it against the quote line by line, and one wrong option becomes the wrong pump.',
        tools: ['SAP S/4HANA sales orders', 'Shared inbox in Outlook', 'Quote and purchase order PDFs', 'Teams'],
        ai: { hours: 12, first: 'Reading the purchase order and matching it to the quote before the sales order is created' }
      },
      sales_fst: {
        salary: [19000, 28000],
        about: 'I work at the customer\'s site: I commission new pumps and drives and repair the ones that leak, vibrate or trip.',
        day: [
          'I load the van with the parts on the service ticket and drive to the site.',
          'At a water treatment plant I align pump and motor, start the drive and check vibration.',
          'If a drive keeps tripping, I download its fault history and send the log to Engineering.',
          'Afterwards I write the service report by hand in the van: what I found, parts used, hours worked.'
        ],
        pain: 'When the ticket names the wrong part I only find out on site, and the customer waits days for my second visit.',
        tools: ['PTC ServiceMax on a tablet', 'Drive service software', 'Laser alignment tool', 'Phone'],
        ai: { hours: 5, first: 'The as-built parts list on every ticket and a service report drafted from my notes' }
      },
      sales_parts: {
        salary: [19500, 27000],
        about: 'I am the first call when a pump leaks or a customer needs parts. I identify the unit, quote the parts and book the technician.',
        day: [
          'I take calls and emails and ask each customer for the serial number and the symptoms.',
          'I look up the as-built parts list and the service history to find the right impeller or seal.',
          'I check stock and lead time, write the spare parts quote and book the technician visit.',
          'After a visit I type the handwritten service report into the system so the job can be billed.'
        ],
        pain: 'Finding the right part for a twenty-year-old pump means digging through old drawings or asking the one colleague who remembers.',
        tools: ['PTC ServiceMax', 'As-built parts lists and drawings', 'SAP S/4HANA stock check', 'Outlook'],
        ai: { hours: 10, first: 'Identifying the unit and its parts from a serial number or a nameplate photo' }
      },

      fin_head: {
        salary: [58000, 85000],
        about: 'I am responsible for the books: the month-end close, the payment run and the numbers the CFO takes to the owners.',
        day: [
          'I approve the weekly payment proposal and send the payment file to the bank.',
          'I update the 13-week cash forecast and go through stock count differences with the warehouse.',
          'In close week I work down the checklist: reconciliations, accruals, stock and work in progress.',
          'I finish the management accounts and walk the CFO through the material price variance.'
        ],
        pain: 'The close is five days of ticking and tying numbers across spreadsheets, and the commentary gets written last, in a hurry.',
        tools: ['SAP S/4HANA Finance', 'Close checklist in Excel', 'Bank portal', 'Outlook'],
        ai: { hours: 8, first: 'Account reconciliations, proposed accruals and a first draft of the variance commentary' }
      },
      fin_hr_mgr: {
        salary: [42000, 62000],
        about: 'I look after the people side of the plant: hiring for the shifts, pay grades, absence and talks with employee representatives.',
        day: [
          'I review the open hiring rounds, at the moment assemblers for the second shift.',
          'I approve offers after checking the pay grade against people already on the line.',
          'I meet the employee representatives about the new shift model.',
          'I end with absence rates by department and the safety training matrix with the EHS manager.'
        ],
        pain: 'Absence, overtime and training records sit in three different files, so every headcount question takes a day to answer.',
        tools: ['Workday', 'Headcount plan in Excel', 'Safety training matrix', 'Outlook'],
        ai: { hours: 6, first: 'Headcount, absence and training reports assembled from the HR and time records' }
      },
      fin_cost: {
        salary: [30000, 42000],
        about: 'I know what each pump really costs to make. I set the standard costs and explain why the actual cost drifted away from them.',
        day: [
          'I update standard costs when a price moves, this week after a rise in casting prices.',
          'I calculate purchase price and production variances and pick the orders worth a closer look.',
          'I walk over to Production or Purchasing to ask what really happened on those orders.',
          'At month end I value stock and work in progress and send the variance report to the Director of Manufacturing.'
        ],
        pain: 'I break variances down order by order in spreadsheets, so I learn why margin moved a week after anyone could act on it.',
        tools: ['SAP S/4HANA product costing', 'Variance analysis in Excel', 'Outlook'],
        ai: { hours: 8, first: 'Variances broken down by order, part and cause, with a draft explanation' }
      },
      fin_ap: {
        salary: [18000, 25000],
        about: 'I pay our suppliers, and only for what was ordered, received and invoiced at the agreed price.',
        day: [
          'I open the invoices that came by email, portal and post and key them into SAP.',
          'For each one I find the purchase order and the goods receipt and compare price and quantity line by line.',
          'Differences go to the buyer or the warehouse by email, and then I wait for an answer.',
          'Midweek I prepare the payment proposal for Thursday\'s run and confirm any new bank details by callback.'
        ],
        pain: 'Most invoices are fine, yet each one gets the same typing and checking, so the disputed ones miss their payment terms.',
        tools: ['SAP S/4HANA accounts payable', 'Invoice inbox in Outlook', 'Excel', 'Bank portal'],
        ai: { hours: 15, first: 'Reading each invoice and matching it to the purchase order and the goods receipt' }
      },
      fin_ar: {
        salary: [19000, 27000],
        about: 'I invoice every pump that ships and make sure we get paid. I also say whether a customer may order on open terms.',
        day: [
          'I match yesterday\'s bank statement to open invoices, sometimes one payment against three.',
          'I invoice the orders that shipped, working from the shipment confirmations the warehouse sent.',
          'I answer credit check requests from Inside Sales before large orders are released.',
          'The afternoon is collections: emails and calls to customers who are overdue.'
        ],
        pain: 'When a customer pays without a reference I match the payment by hand, and I write every overdue reminder myself.',
        tools: ['SAP S/4HANA accounts receivable', 'Bank portal', 'Overdue list in Excel', 'Outlook'],
        ai: { hours: 10, first: 'Matching incoming payments to open invoices and drafting the overdue reminders' }
      },
      fin_hr: {
        salary: [21000, 30000],
        about: 'I hire the people who build our pumps, from the job advert to the first day, and I answer employees\' everyday questions.',
        day: [
          'I read the new applications for the pump assembler vacancy and phone the promising ones.',
          'I trade emails with supervisors and candidates to fit interviews and trial shifts around the shift plan.',
          'I prepare the contract for Monday\'s starter and send the safety induction plan to the EHS manager.',
          'In between, employees come by with questions about shift allowances.'
        ],
        pain: 'Good candidates take another job while I am still trading emails to find a trial shift slot the supervisor can make.',
        tools: ['Workday Recruiting', 'Outlook calendar', 'Job board postings', 'Contract templates in Word'],
        ai: { hours: 8, first: 'Screening applications against the must-haves and booking interviews and trial shifts' }
      },
      fin_payroll: {
        salary: [19500, 27500],
        about: 'I make sure everyone on the hourly payroll is paid correctly: clocked hours, overtime and night shift premiums.',
        day: [
          'I compare yesterday\'s clocked hours with the shift plan and list what does not fit.',
          'I correct missed clock-ins once the supervisor confirms what really happened.',
          'I calculate overtime and night shift premiums for the week.',
          'At month end I run the payroll for the hourly workforce and send the payroll journal to accounting.'
        ],
        pain: 'Every missed clock-in means an email to a supervisor and a manual correction, and there are dozens of them each week.',
        tools: ['Time and attendance system', 'Payroll software', 'Shift plan in Excel', 'Outlook'],
        ai: { hours: 9, first: 'Clocking exceptions checked against the shift plan, with corrections proposed' }
      },

      exec_cos: {
        salary: [60000, 90000],
        about: 'I keep the executives working on the same priorities: I run the operations review, track agreed actions and prepare the CEO.',
        day: [
          'I open the action list from the last board meeting and mark what has moved since last week.',
          'I chase the owners of the overdue strategic actions, department by department.',
          'I edit the analyst\'s draft of the operations review pack and cut what does not lead to a decision.',
          'I brief the CEO for tomorrow\'s meetings and draft the agenda for the next review.'
        ],
        pain: 'I chase action owners one email at a time, and the review pack reaches me with figures that contradict each other.',
        tools: ['Operations review pack in PowerPoint', 'Action tracker in Excel', 'Outlook', 'Teams'],
        ai: { hours: 9, first: 'Action tracking with automatic follow-ups and a first edit of the review pack' }
      },
      exec_ehs: {
        salary: [36000, 52000],
        about: 'I am responsible for everyone going home unhurt, and for the plant meeting its safety and environmental rules.',
        day: [
          'I start on the floor, today auditing lockout practice in the machining hall.',
          'I talk to the people involved in a near miss with a forklift at the dock and write it up.',
          'I check contractor permits before roof work starts and plan safety inductions for new starters.',
          'Desk time goes on the chemical register, the training matrix and safety statistics for the board.'
        ],
        pain: 'Near-miss reports reach me on paper days later, and I rebuild the safety statistics from them by hand.',
        tools: ['Incident and near-miss log', 'Chemical register', 'Safety training matrix', 'Outlook'],
        ai: { hours: 7, first: 'Near-miss reports captured on the floor and safety statistics compiled from them' }
      },
      exec_strategy: {
        salary: [32000, 46000],
        about: 'I build the monthly operations review pack and the business case behind each large investment, and I test the numbers in both.',
        day: [
          'I ask each department for last month\'s numbers and pull the rest from SAP and spreadsheets.',
          'I fix the figures that disagree, build the charts and write the commentary slide by slide.',
          'This month I am also building the business case for a five-axis machining center from three machine quotes.',
          'I send the draft pack to the Chief of Staff and the business case to the CFO.'
        ],
        pain: 'I lose a week of every month collecting and reformatting numbers, and the meeting still argues about whose figure is right.',
        tools: ['Excel', 'PowerPoint', 'SAP S/4HANA reports', 'Pigment'],
        ai: { hours: 11, first: 'Pulling the figures from source systems and drafting the charts and commentary' }
      },
      exec_ci: {
        salary: [36000, 52000],
        about: 'I help teams take waste out of how we work: changeovers, waiting, rework. I run the workshops and track the savings.',
        day: [
          'I am at the lathes with a stopwatch, timing a changeover step by step.',
          'Late morning I run an improvement workshop with the team on assembly line 2.',
          'I coach a team lead through a structured problem-solving sheet.',
          'Back at my desk I update the value stream map and the savings from our open projects.'
        ],
        pain: 'I collect times with a stopwatch and paper, then spend days typing them up before any analysis can start.',
        tools: ['Value stream map', 'Improvement project tracker in Excel', 'PowerPoint', 'Teams'],
        ai: { hours: 5, first: 'Timing data and workshop notes turned into analysis and savings tracking' }
      },
      exec_ea: {
        salary: [21000, 30000],
        about: 'I keep the executive floor running: five calendars, the travel, the visitors and every meeting room that has to be ready.',
        day: [
          'I go through the executives\' calendars and find a Friday slot for the operations review.',
          'I collect the department reports for the review pack and remind whoever is late.',
          'I book travel to a water industry trade fair and arrange a plant tour for visiting customers.',
          'Before the executive committee I set up the boardroom and print the papers.'
        ],
        pain: 'Every month I chase the same department heads for the same reports, and each one arrives late and in its own format.',
        tools: ['Outlook calendar', 'Travel booking portal', 'Teams', 'Word'],
        ai: { hours: 10, first: 'Collecting department reports for the review pack and scheduling across calendars' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
