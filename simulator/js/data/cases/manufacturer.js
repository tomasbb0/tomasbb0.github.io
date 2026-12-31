/* The workflows of Vantor Pumps (manufacturer) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-manufacturer.md.
   Check: node tools/test-cases.js manufacturer */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['manufacturer'] = {
    goods_receipt: {
      about: [
        'A truck backs up to the dock with castings, seals or bearings. The receiving clerk has to answer four questions: is this what Vantor Pumps ordered, how many are really here, does the paper belong to the metal, and must Quality look at it first? Only then does the stock exist for planning, assembly and the accountant.',
        'Until the receipt is booked, the planner sees a shortage and the supplier invoice has nothing to match. A wrong booking is worse than a late one: a batch number typed from the paper follows the part into a finished pump.'
      ],
      hand: [
        'The order number is often missing or copied from last month. Then the clerk searches by supplier and part number while the driver waits for a signature.',
        'A closed box is counted as what its label says. Castings are counted one by one, and a short pallet found after the driver has left is hard to claim.',
        'Every casing for a pressure pump needs a material certificate for its heat. The number is typed from the certificate, because reading it on the flange means walking round each pallet.',
        'The rule depends on part and supplier: pressure castings and seals wait for Quality, standard bolts go straight to the shelf. A missing tag lets a doubtful batch into assembly.',
        'Each pallet gets a label and a location. If the rack in the system is already full, the forklift driver puts it where there is room and says so later, or not.',
        'Written after the next truck. A photo of the damage is on a phone, the quantity on the note, and the buyer asks for both again.'
      ],
      ai: [
        'It reads the note from a photo, even with a handwritten correction, and matches each line to an open order. A line it cannot match stays open for the clerk.',
        'The draft takes batch numbers from the delivery note and the certificate. That is what the paper says, not what stands on the part.',
        'It proposes a location by size, weight and how soon assembly needs it. The task reaches the forklift terminal only after the clerk has confirmed the count.',
        'The clerk counts, looks for cracked crates and reads the heat number cast into each casing. Nothing is booked until they confirm.',
        'A short or wrong delivery goes to the buyer with photos. Whether to take it, send it back or build with part of it is a matter of money and dates.'
      ],
      example: {
        title: 'The heat number on the flange',
        start: 'On Tuesday, March 10, a truck brings 24 duplex steel pump casings from Quillmar Castings, worth €31,200. The delivery note and the certificate both name heat 6B417. Assembly needs 16 of the casings on Wednesday for a water utility.',
        hand: [
          { at: 'Tue Mar 10, 07:40', who: 'sh_driver', text: 'Hands over the delivery note for 24 casings.', doc: 'Delivery note' },
          { at: '09:15', who: 'wh_receiver', spent: 3, text: 'Finds the purchase order in the ERP.' },
          { at: '09:20', who: 'wh_receiver', spent: 5, text: 'Counts 24 casings on three pallets. No damage.' },
          { at: '11:30', who: 'wh_receiver', spent: 6, text: 'Types 24 pieces under heat 6B417, as the certificate says.', doc: 'Goods receipt note' },
          { at: '11:40', who: 'wh_receiver', spent: 2, text: 'Ties on inspection tags and sees 6B398 cast into one flange, then into five more.', doc: 'Incoming inspection request' },
          { at: '11:45', who: 'wh_receiver', spent: 2, text: 'Splits the receipt, prints labels and sends six casings to the blocked area.', doc: 'Putaway task' },
          { at: '11:50', who: 'wh_receiver', spent: 2, text: 'Emails the buyer: six casings have no certificate.', doc: 'Quantity discrepancy report' }
        ],
        ai: [
          { at: 'Tue Mar 10, 07:40', who: 'sh_driver', text: 'Hands over the delivery note for 24 casings.', doc: 'Delivery note' },
          { at: '07:41', who: 'ai', text: 'Reads the photo, matches 24 pieces to the order and drafts the receipt under heat 6B417.' },
          { at: '07:50', who: 'wh_receiver', spent: 5, text: 'Counts 24 and reads each flange: 18 say 6B417, six say 6B398.' },
          { at: '07:56', who: 'wh_receiver', spent: 1, text: 'Corrects the draft to 18 received and six blocked, and confirms it.', doc: 'Goods receipt note' },
          { at: '07:57', who: 'ai', text: 'Proposes rack locations, requests inspection for the 18 and drafts the report to the buyer.', doc: 'Incoming inspection request' },
          { at: '08:30', who: 'sc_buyer', spent: 1, text: 'Asks Quillmar for the certificate of heat 6B398 and keeps the six blocked.' }
        ],
        decision: 'Eighteen casings go to incoming inspection, which is enough for the 16 on Wednesday. The other six stay blocked and are paid for only when their certificate arrives. They may well be good steel. But nobody can prove it to the water utility from a certificate for another heat.',
        result: [
          ['Receipt booked after the truck arrived', 'about 4 hours', 'under 20 min'],
          ['Casings booked under the wrong heat', 'none, noticed at tagging', 'none, noticed at counting']
        ]
      },
      wrong: [
        { what: 'The clerk confirms the draft without counting, because it already shows the right number.', seen: 'A picker finds an empty place weeks later.', then: 'The draft no longer pre-fills the counted quantity for castings and seals. It has to be typed.' },
        { what: 'The photo of a creased delivery note is read as 80 pieces instead of 30.', seen: 'At the count, or when the supplier invoice does not match.', then: 'The clerk corrects the line and the photo is kept with the receipt.' }
      ],
      words: [
        ['Heat number', 'The number of one melt of metal, cast or stamped into the part.'],
        ['Material certificate', 'The foundry\'s signed test results for one heat: what is in the metal and how strong it is.'],
        ['Putaway', 'Taking received goods to their place in the racks and recording it.'],
        ['Blocked stock', 'Parts that are in the building but may not be used yet.']
      ],
      real: [
        {
          who: 'TAP Air Portugal\'s maintenance company',
          year: '2023',
          went: 'well',
          did: 'Engineers of this maintenance arm of the Portuguese airline, repairing a jet engine, saw that a replacement part showed wear although its paperwork said it came straight from the production line. They did not take the certificate\'s word for it.',
          result: 'The engine maker found the paperwork forged. The director of the British parts dealer, AOG Technics, later pleaded guilty to fraudulent trading with falsified documents between 2019 and 2023.',
          by: 'Bloomberg, in Insurance Journal of December 2025',
          kind: 'press',
          url: 'https://www.insurancejournal.com/news/international/2025/12/02/849473.htm'
        }
      ]
    },

    outbound_ship: {
      about: [
        'A pump has passed its test and the sales order is due. Somebody has to collect it with its accessories, crate it, weigh it, write the packing list and invoice, declare it to customs and book a truck. A shipping coordinator releases the result, and after that the crate is out of reach.',
        'A pump that took ten weeks to build can stand at the dock for a missing certificate. Worse is what leaves and should not have: a drive is electronics, and some electronics may cross a border only with a license.'
      ],
      hand: [
        'The pick list is paper. A flange kit or a manual that nobody ticked off is missed until the customer unpacks, and then it travels alone by courier.',
        'Weight and size of each crate go on a slip. Carriers charge by them, and customs compares them with the invoice, so a guessed figure comes back as a surcharge or a held truck.',
        'Typed line by line from the sales order. A price or delivery term changed last week may still stand old in the printout on the desk.',
        'The tariff code sets duty and statistics. Whether the item is on the control list depends on technical data, such as how high the output frequency of a drive can go.',
        'Three emails, then waiting. The cheapest answer often comes after the slot that would have met the delivery date.',
        'Tracking goes to Inside Sales, the signed bill of lading into a folder. Finance can invoice only when somebody has told it that the truck left.'
      ],
      ai: [
        'All three papers are filled from the sales order, and the weights stay empty until the packer has measured them.',
        'It proposes a code and shows the rule. For the control list it reads the technical data stored under the article number, not what was promised in a note on the order.',
        'It ranks carriers by price, transit time and how often each was late on that lane. Booking waits for the release.',
        'Crating takes as long as before and is not counted in the times. The packer weighs and measures the closed crate and checks that it holds the certificate of this serial number.',
        'The coordinator answers for the declaration. They read the order for anything the article data cannot know, and only they release the shipment.'
      ],
      example: {
        title: 'The drive that could run at 800 hertz',
        start: 'On Monday, May 4, two pumps with their drives and one spare drive are due to Bromvik Rotor Laboratory, a customer outside the EU, €64,000 in all. The truck is wanted for Wednesday. The spare has the same article number as the other drives, which ship abroad every week.',
        hand: [
          { at: 'Mon May 4, 08:00', who: 'wh_picker', spent: 10, text: 'Collects two pumps, three drives and the accessories.', doc: 'Pick list' },
          { at: '10:00', who: 'wh_packer', spent: 8, text: 'Weighs and measures three crates.', doc: 'Packing list' },
          { at: '13:00', who: 'wh_shipping', spent: 14, text: 'Types the packing list and invoice and sees option HF800 on the spare drive.' },
          { at: '13:20', who: 'wh_shipping', spent: 10, text: 'Looks it up: HF800 raises the output to 800 Hz, and from 600 Hz the drive is on the control list.' },
          { at: 'Tue May 5, 09:00', who: 'wh_shipping', spent: 5, text: 'Takes the spare out, has the papers redone and asks for carrier quotes.' },
          { at: 'Wed May 6, 14:00', who: 'wh_shipping', spent: 3, text: 'Declares two crates, books the truck and tells Finance.', doc: 'Export declaration' }
        ],
        ai: [
          { at: 'Mon May 4, 08:00', who: 'ai', text: 'Drafts all papers. It finds the drive article not listed: standard output stops at 599 Hz.' },
          { at: '08:01', who: 'ai', text: 'Proposes tariff code 8504 40 for the drives and a truck for Wednesday.' },
          { at: '10:00', who: 'wh_packer', spent: 12, text: 'Weighs and measures the closed crates and checks the certificates against the serial numbers.', doc: 'Packing list' },
          { at: '11:00', who: 'wh_shipping', spent: 6, text: 'Reads the order lines before releasing and stops at option HF800. Releases two crates and holds the spare.', doc: 'Export declaration' }
        ],
        decision: 'The two pumps and their standard drives leave on Wednesday. The spare stays: with firmware HF800 it is a controlled item, whatever its article number says, and it needs an export license that takes weeks. Sales asks Bromvik whether 599 Hz would do. If it would, the drive ships without one.',
        result: [
          ['Pumps leave the dock', 'Wed May 6', 'Wed May 6'],
          ['Controlled drive exported without a license', 'none', 'none, the draft had cleared it']
        ]
      },
      wrong: [
        { what: 'The control check runs on article data that no longer describes what was built.', seen: 'At an export audit, or never.', then: 'Every option that changes a controlled value gets its own article number, and orders carrying one are blocked until the coordinator has looked.' },
        { what: 'A crate is declared with the weight of the drawing, not of the scale.', seen: 'At the border, when the truck is weighed.', then: 'The declaration is amended while the truck waits, and the packer weighs before anything is filed.' }
      ],
      words: [
        ['Dual-use item', 'Civil goods that can also serve weapons programs and therefore need an export license.'],
        ['Tariff code', 'The customs number for a kind of goods, which sets duty and paperwork.'],
        ['Bill of lading', 'The carrier\'s signed receipt and contract for the crates.'],
        ['Release', 'The point at which a named person lets a shipment leave.']
      ],
      real: [
        {
          who: 'Flowserve',
          year: '2011',
          went: 'badly',
          did: 'According to American authorities, this maker of pumps and valves and its affiliates abroad shipped goods without the licenses they needed, some of them by way of other countries to Iran and Syria. The company had reported violations itself.',
          result: 'To settle, it agreed to pay 2.5 million dollars to the Commerce Department over 288 charges, and 502,408 dollars to the Treasury over 58 apparent violations of sanctions.',
          by: 'US Treasury, Office of Foreign Assets Control, and FreightWaves on the Commerce Department',
          kind: 'regulator',
          url: ['https://ofac.treasury.gov/media/13881/download', 'https://www.freightwaves.com/news/texas-shipper-pays-2-5-million-for-export-violations']
        }
      ]
    },

    stock_count: {
      about: [
        'The system says how many bearings, seals and castings lie in each bin, and everybody plans with that figure. Cycle counting checks it a few bins at a time, so the plant never has to stop for a full stocktake. Each gap is recounted, explained if possible and then corrected, with approval.',
        'A wrong figure hides until a picker stands in front of an empty bin. But the gap is also a trace. It shows that something moved without being booked, and correcting the number throws that trace away.'
      ],
      hand: [
        'The list is printed at the start of the shift. Parts keep moving while it is carried round, so a kit picked at nine can look like a loss at ten.',
        'Seals are in bags, bearings in boxes that look alike. The part number with all its suffixes has to be read, and a tired counter reads only the first half.',
        'The bins to the left and right are searched, because most lost parts are one shelf away. This takes longer than the first count.',
        'Open receipts, kits not yet booked and scrap slips are looked up one at a time. Often the clock runs out and the cause field says "count difference".',
        'The head of warehouse sees a list of values. A small net amount passes easily, even when it is made of two large errors in opposite directions.'
      ],
      ai: [
        'Expensive, fast-moving and recently wrong bins come first. A bin that nobody suspects is picked less often, so a random handful is kept in every list.',
        'The camera reads the label of a pallet in the high rack. It does not see how many pieces are behind the front row or inside a box.',
        'It matches each gap with open receipts, kits and scrap, and proposes a likely cause. A cause that fits the numbers is still a guess.',
        'A person opens the boxes and reads the suffixes. The supervisor recounts every gap before anything is changed.',
        'Writing stock off changes the accounts, and it closes the question. The head of warehouse signs or sends it back.'
      ],
      example: {
        title: 'The surplus next door',
        start: 'The count of Monday, June 1, covers 100 bins. One bin of 6312 bearings with extra clearance, code C3, holds 34 where the system says 20. The bin beside it, standard 6312, holds 46 instead of 60. The difference in money is €42.',
        hand: [
          { at: 'Mon Jun 1, 06:00', who: 'wh_supervisor', spent: 0.5, text: 'Prints the list of 100 bins and hands it out.', doc: 'Cycle count list' },
          { at: '06:30', who: 'wh_picker', spent: 4, text: 'Counts. Writes 34 and 46 for the two bearing bins.', doc: 'Count sheet' },
          { at: '11:00', who: 'wh_supervisor', spent: 1.5, text: 'Recounts all gaps. Every box in both bins is in its right place.' },
          { at: '13:00', who: 'wh_supervisor', spent: 1.5, text: 'Traces the 14: kits for seven hot water pumps called for C3, so the pickers must have taken standard ones.', doc: 'Stock adjustment request' },
          { at: '15:00', who: 'wh_head', spent: 0.5, text: 'Holds five pumps still in the plant and asks Quality to open one.' }
        ],
        ai: [
          { at: 'Mon Jun 1, 06:00', who: 'ai', text: 'Picks 100 bins and reads the pallet labels in the high racks during the shift.' },
          { at: '06:30', who: 'wh_picker', spent: 3, text: 'Counts the small parts by hand.', doc: 'Count sheet' },
          { at: '09:40', who: 'ai', text: 'Matches the two gaps: plus 14, minus 14, mixed at putaway. Proposes a transfer of €42.' },
          { at: '10:00', who: 'wh_supervisor', spent: 1, text: 'Recounts and finds every box correctly shelved. Nothing was mixed.', doc: 'Stock adjustment request' },
          { at: '11:00', who: 'wh_head', spent: 0.5, text: 'Refuses the transfer, has the seven kits traced and holds five pumps.' }
        ],
        decision: 'No transfer is posted. The books were wrong because seven kits took standard bearings for pumps that run on hot water and need C3. One of the five held pumps is opened and confirms it. All five get new bearings, and Hartsmoor Dairy, which has the other two, is called the same day.',
        result: [
          ['Real cause known', 'Mon 13:00', 'Mon 11:00'],
          ['Count and check of 100 bins, start to decision', '9 hours', '5 hours']
        ]
      },
      wrong: [
        { what: 'Two gaps cancel each other and are booked away as a transfer.', seen: 'When a pump runs hot in service, months later.', then: 'Opposite gaps on similar part numbers are blocked from netting until somebody has checked what was built.' },
        { what: 'A full-looking pallet in the high rack is empty behind the front.', seen: 'When the forklift brings it down for an order.', then: 'Pallets that were not touched for a long time are brought down and counted on a rota.' }
      ],
      words: [
        ['Cycle count', 'Counting a few bins at a time, all year, in place of one annual stocktake.'],
        ['Recount', 'A second count of a gap, by somebody else, before anything is changed.'],
        ['Bearing clearance', 'The play inside a bearing. C3 means more of it, for bearings that get hot.'],
        ['Write-off', 'Removing missing stock from the books and taking the loss.']
      ],
      real: [
        {
          who: 'NFI',
          year: 'undated',
          went: 'well',
          did: 'This American logistics provider flies camera drones along its racks while picking goes on, and feeds the scans into its warehouse system.',
          result: 'According to the drone supplier, a cycle count takes 75% less time and covers three times more locations, and more than 15 pallets that the system did not know about turned up.',
          by: 'Gather AI, the supplier, in its customer story',
          kind: 'vendor',
          url: 'https://gather.ai/customer-stories/nfi'
        },
        {
          who: 'The Denver Logistics Center of the US Department of Veterans Affairs',
          year: '2023',
          went: 'badly',
          did: 'This warehouse for hearing aids, sleep apnea supplies and other items is meant to count in cycles and look into every difference. Auditors made an unannounced count of a sample of 80 products.',
          result: 'Records were wrong in both directions: an estimated 2.5 million items fewer than recorded in some places, and about 3.8 million more in others.',
          by: 'VA Office of Inspector General, audit report of December 2023',
          kind: 'audit',
          url: 'https://www.oversight.gov/sites/default/files/oig-reports/VA/vaoig-22-02739-210.pdf'
        }
      ]
    },

    prod_schedule: {
      about: [
        'Once a week the scheduler turns open orders into a sequence for the lathes, the machining centers and the assembly stations. Material, tools and people have to meet on the same day. When they cannot, somebody decides which order goes first and which customer hears a later date.',
        'The plan lives only until the first late casting or broken spindle. Then supervisors run what is in front of them, the small orders slide, and Inside Sales learns of it when the customer calls.'
      ],
      hand: [
        'Three exports pasted into one spreadsheet. Stock is as of this morning, and a receipt that is still on the dock does not count.',
        'Order by order, casting by casting, tool by tool. This finds the shortage, but only for the orders somebody gets to before lunch.',
        'Jobs in the same material run back to back to save setups. The sequence is moved around in the spreadsheet until the due dates roughly fit.',
        'Purchasing knows that a delivery slipped, Maintenance knows which machine stops on Tuesday. Neither is in the ERP until somebody types it.',
        'The plan goes out on paper and by email. After a breakdown the same work starts again, usually for one day at a time.'
      ],
      ai: [
        'Orders, routings and machine calendars stay current. What a planner knows from the phone is still missing.',
        'Thousands of sequences are tried against capacity and changeover time. It optimizes what it was told to count: due dates, penalties and setups.',
        'A missing part is shown days ahead, with a way around it, for example another order first.',
        'The scheduler puts two plans side by side and chooses who waits. The order with no penalty may be the one that hurts a customer most.',
        'The supervisor checks names against jobs: a plan can be right on paper and need a setter who is on leave.'
      ],
      example: {
        title: 'The order with no penalty',
        start: 'On Thursday, June 11, next week\'s plan is due. A casting delivery has slipped to Wednesday. Halvessa Paper expects six pumps on Friday, €210,000, with 0.5% per day late. Quendale Water expects one pump the same day, €8,400, no penalty. There is time for only one of them in full.',
        hand: [
          { at: 'Thu Jun 11, 08:00', who: 'prod_planner', spent: 0.5, text: 'Exports orders, routings and stock.' },
          { at: '08:30', who: 'prod_planner', spent: 1.5, text: 'Finds that the Halvessa castings arrive Wednesday.', doc: 'Material shortage list' },
          { at: '10:30', who: 'prod_planner', spent: 2.5, text: 'Sequences the week and pushes the single Quendale pump to the week after.' },
          { at: '14:00', who: 'prod_planner', spent: 0.5, text: 'Calls Purchasing and Maintenance. Inside Sales mentions that Quendale runs on one of two pumps.' },
          { at: 'Fri Jun 12, 09:00', who: 'prod_planner', spent: 0.5, text: 'Moves Quendale first and publishes: four Halvessa pumps Friday, two on Tuesday.', doc: 'Weekly production schedule' },
          { at: 'Mon Jun 15, 10:00', who: 'prod_planner', spent: 0.5, text: 'Reshuffles Monday after a lathe stops.' }
        ],
        ai: [
          { at: 'Thu Jun 11, 08:00', who: 'ai', text: 'Builds the week. All six Halvessa pumps Friday, Quendale on June 24, no penalty paid.' },
          { at: '08:05', who: 'ai', text: 'Flags the casting shortage and shows a second plan with Quendale first.' },
          { at: '09:00', who: 'prod_planner', spent: 1.5, text: 'Asks Inside Sales about Quendale and hears of the dead pump. Takes the second plan and tells Sales the new date for two pumps.', doc: 'Delivery date confirmation' },
          { at: '11:00', who: 'prod_supervisor', spent: 0.5, text: 'Checks the shifts and confirms that Friday can be done.' },
          { at: 'Mon Jun 15, 10:00', who: 'ai', text: 'A lathe stops. Moves its jobs and leaves both customer dates as they are.' }
        ],
        decision: 'The Quendale pump goes first and ships on Friday. Two Halvessa pumps follow on Tuesday, June 23, which costs up to €1,400 in penalty. The town has no spare left: if its one running pump stops, there is no water pressure. Nothing in the order record said so.',
        result: [
          ['Plan published', 'Fri 09:00', 'Thu 11:00'],
          ['Penalty risk taken knowingly', 'up to €1,400', 'up to €1,400']
        ]
      },
      wrong: [
        { what: 'The scheduler gets a feasible plan built on wrong routing times.', seen: 'On Wednesday, when one station is a day behind and the next one waits.', then: 'The times are measured again and corrected at the source, not patched in the plan.' },
        { what: 'The sequence changes so often that nobody on the floor believes it.', seen: 'Supervisors keep their own list beside the screen.', then: 'The next two days are frozen. Changes inside them need the supervisor\'s yes.' }
      ],
      words: [
        ['Routing', 'The list of operations and machines a part goes through, with times.'],
        ['Changeover', 'The time to set a machine up for the next job.'],
        ['Finite capacity', 'Planning that never gives a machine more hours than it has.'],
        ['Due date', 'The day the order has been promised to the customer.']
      ],
      real: [
        {
          who: 'Wenger Manufacturing',
          year: '2017',
          went: 'well',
          did: 'This American builder of extrusion machines, with up to 1,500 work orders on the floor at once, brought in software that keeps rescheduling the shop as orders and changes arrive.',
          result: 'On-time delivery rose from 40% to 95% by 2017, and work in progress fell by 15% within the first months.',
          by: 'Assembly magazine, 2019, in an article that names the software supplier',
          kind: 'press',
          url: 'https://assemblymag.com/articles/95144-staying-in-sync-benefits-pump-extrusion-system-makers'
        },
        {
          who: 'Revlon',
          year: '2018',
          went: 'badly',
          did: 'This American cosmetics maker started a new planning and business system at its factory in Oxford, North Carolina. The plant could then not make or ship all that customers had ordered.',
          result: 'The company estimated about 64 million dollars of lost sales and reported 53.6 million dollars of extra costs in 2018, mainly to win back service levels.',
          by: 'Revlon, annual report to the US Securities and Exchange Commission',
          kind: 'company',
          url: 'https://www.sec.gov/Archives/edgar/data/887921/000088792119000004/rev201810-k.htm'
        }
      ]
    },

    shift_handover: {
      about: [
        'At six, two and ten the people change and the pumps stay. Whoever leaves must pass on what was built, what stopped, which machine is acting up and which job is half done. Whoever arrives also needs the work instruction for the exact variant in front of them.',
        'What is not passed on is found again the hard way, by the next shift, on its own time. The worst case is a half finished job that looks finished: they build on top of it, and the mistake shows up only when the pump is under pressure.'
      ],
      hand: [
        'A binder at the station. The printed revision may be old, and the drawing number on it has to be compared with the order.',
        'The team lead has built this variant and remembers the shim. If the lead is on the other shift, the assembler guesses or waits.',
        'Written in the last ten minutes, on paper: counts, stops, who did not clock in. What was done an hour ago is already summed up as "OK".',
        'The two supervisors walk the line. A note that says "pump 3 waiting" gets explained only if somebody asks.',
        'Faults are typed into the maintenance system the next morning, so the technician starts a shift late.'
      ],
      ai: [
        'Scanning the order opens the instruction for that variant and revision, with torques and photos.',
        'It answers from manuals, drawings and past fixes, and shows the source. It cannot see the pump on the bench.',
        'Counts, stops and alarms come from the machines and the scans. A step once scanned as done stays done in the data, whatever happened to it afterwards.',
        'The supervisor adds what only people saw, takes out noise and briefs at the line.',
        'A better method from the floor becomes part of the instruction only when the manufacturing engineer has tried and approved it.'
      ],
      example: {
        title: 'The step that was already ticked',
        start: 'On Wednesday, July 8, pump order 4471 has its casing nuts torqued and scanned as done at 12:40. At 13:30 the assembler sees a pinched O-ring and opens the casing again. The new ring is in, the nuts are only hand tight, and the shift ends at 14:00.',
        hand: [
          { at: 'Wed Jul 8, 13:30', who: 'prod_assembler', spent: 5, text: 'Looks up the O-ring step in the binder.', doc: 'Work instruction' },
          { at: '13:35', who: 'prod_assembler', spent: 5, text: 'Asks the team lead which ring this variant takes.' },
          { at: '13:40', who: 'prod_lead', spent: 20, text: 'Writes the handover: order 4471, casing reopened, nuts not torqued. Chalks it on the casing.', doc: 'Shift handover report' },
          { at: '14:00', who: 'prod_lead', spent: 10, text: 'Walks the next supervisor to the pump and shows the chalk.' },
          { at: 'Thu Jul 9, 07:00', who: 'prod_supervisor', spent: 5, text: 'Types the lathe alarm from yesterday into the maintenance system.', doc: 'Maintenance request' }
        ],
        ai: [
          { at: 'Wed Jul 8, 13:35', who: 'ai', text: 'Answers which O-ring the variant takes, from the parts list.' },
          { at: '13:50', who: 'ai', text: 'Drafts the handover: order 4471 assembled, all steps done, ready for pressure test.' },
          { at: '13:52', who: 'prod_lead', spent: 5, text: 'Has heard about the ring from the assembler, rewrites the line and tags the pump.', doc: 'Shift handover report' },
          { at: '14:00', who: 'prod_supervisor', spent: 10, text: 'Briefs the next shift at the pump: torque again before it goes to test.' },
          { at: 'Thu Jul 9', who: 'prod_lead', text: 'Asks that reopening a casing reset the torque step in the system.', doc: 'Work instruction change request' }
        ],
        decision: 'The pump does not go to the test bench until the second shift has torqued the nuts again and scanned it. The draft was faithful to the data, and the data was two steps behind the pump. The manufacturing engineer approves the change: opening a sealed joint now reopens its steps.',
        result: [
          ['Pump to the test bench with loose nuts', 'no, chalked', 'no, draft rewritten'],
          ['Handover ready before the shift ends', '14:00, on paper', '13:52']
        ]
      },
      wrong: [
        { what: 'The supervisor sends the draft unread.', seen: 'When the next shift finds a job that is not as described.', then: 'The draft cannot be sent until the line on open and reworked jobs is filled in by hand.' },
        { what: 'The assistant answers from an instruction that a change has overtaken.', seen: 'When the part on the bench does not match the picture.', then: 'Old revisions are withdrawn the day the new one is approved, and the answer shows its revision.' }
      ],
      words: [
        ['Torque', 'How hard a bolt or nut is tightened, in newton meters.'],
        ['O-ring', 'A rubber ring that seals the joint between two parts.'],
        ['Revision', 'The version of an instruction or drawing that is valid now.'],
        ['Handover', 'What one shift passes on to the next about jobs, machines and safety.']
      ],
      real: [
        {
          who: 'Boeing',
          year: '2023 to 2025',
          went: 'badly',
          did: 'In the Renton factory of this American aircraft maker, a door plug of a 737 was opened to repair rivets and closed the next day, without the required record. No quality inspection of the closing followed, because on paper nothing had been opened.',
          result: 'Four bolts were missing. In January 2024 the plug blew out in flight. The investigators named inadequate training, guidance and oversight of the factory workers as the probable cause.',
          by: 'US National Transportation Safety Board, news release of June 2025',
          kind: 'regulator',
          url: 'https://www-s.ntsb.gov/news/press-releases/Pages/NR20250624.aspx'
        }
      ]
    },

    visual_inspection: {
      about: [
        'A batch of castings or machined parts waits at the inspection bench. A technician looks for pores, cracks and burrs, measures the dimensions that matter and decides whether the batch moves on. By hand only a sample is checked, under a lamp, against a catalog of photos showing what still passes.',
        'A pore that gets through shows up as a leak on the test bench, after machining and assembly have been paid for. A good part rejected is scrap money, and two inspectors can disagree about the same spot.'
      ],
      hand: [
        'The sampling plan says how many of the batch to take, for example 13 of 60. Which ones is up to the hand that reaches into the box, usually the top layer.',
        'Each part is turned under the lamp. Attention drops with the hours, and a pore on the inside of a vane slips past.',
        'The catalog shows the limit in photos taken on a smoother surface than today\'s. "Slightly worse than picture 4" is a judgment.',
        'Written on a sheet, typed later. The photo of the doubtful spot, if one was taken, stays on a phone.',
        'A red tag holds the batch until the quality engineer has time. Assembly asks about it before the engineer has seen it.'
      ],
      ai: [
        'Every part passes the cameras. What the lens does not see, the inside of a bore or a crack below the skin, stays unchecked.',
        'The model sorts into pass, fail and unsure. It compares with the parts it learned from, so a new kind of surface looks like a defect.',
        'Each part gets a record with its images, so a later leak can be traced back to the picture.',
        'The technician handles the flagged parts, feels the spot and decides. A dimple and a pore can look alike in a photo.',
        'Where the limit lies is an engineering decision. Each retrained model is tried on known good and bad parts before it is allowed on the line.'
      ],
      example: {
        title: 'The foundry\'s new shot',
        start: 'On Monday, August 3, 60 duplex impeller castings from Quillmar arrive, needed for assembly on Wednesday. The camera station flags 22 of them for porosity. A normal batch has two or three.',
        hand: [
          { at: 'Mon Aug 3, 08:00', who: 'prod_machinist', text: 'Hands over the batch with its route card.', doc: 'Inspection lot' },
          { at: '08:10', who: 'qa_inspector', spent: 4, text: 'Takes 13 of the 60 from the top layer.' },
          { at: '08:15', who: 'qa_inspector', spent: 20, text: 'Finds a rougher, dimpled surface on all 13.' },
          { at: '08:40', who: 'qa_inspector', spent: 8, text: 'Compares with the catalog: the dimples are shallow, within the limit.' },
          { at: '08:50', who: 'qa_inspector', spent: 6, text: 'Records 13 passed and releases the batch.', doc: 'Inspection record' },
          { at: '09:00', who: 'qa_inspector', spent: 2, text: 'Tells the quality engineer the surface has changed.' }
        ],
        ai: [
          { at: 'Mon Aug 3, 08:00', who: 'prod_machinist', text: 'Hands over the batch with its route card.', doc: 'Inspection lot' },
          { at: '08:20', who: 'ai', text: 'Images all 60 and flags 22 as porous.' },
          { at: '08:25', who: 'qa_inspector', spent: 12, text: 'Takes the 22 in hand: 20 have only dimples. Two have real pores among the dimples. Tags both.', doc: 'Hold tag' },
          { at: '09:00', who: 'qa_engineer', text: 'Calls Quillmar and learns that the foundry now blasts with coarser steel shot.' },
          { at: 'Fri Aug 7', who: 'qa_engineer', text: 'Tests a model retrained with the new surface on old reject parts, then approves it.', doc: 'Defect image set' }
        ],
        decision: 'Fifty-eight castings pass and two go back to the foundry. The quality engineer refuses the quick fix of raising the threshold until the 22 flags fall to two: that would also have hidden the two real pores, which sat among the dimples. The model learns the new surface from labeled pictures instead.',
        result: [
          ['Castings looked at', '13 of 60', '60 of 60'],
          ['Porous castings stopped', 'none, both left in the box', '2']
        ]
      },
      wrong: [
        { what: 'The model rejects good parts after a harmless change in surface, oil or light.', seen: 'The unsure pile fills the bench.', then: 'Every part is judged by hand until the model is retrained and approved, and the threshold is left alone.' },
        { what: 'The technician starts to confirm flags without picking the part up.', seen: 'When scrapped castings turn out good at a spot check.', then: 'Some known good parts are slipped into the flagged pile and the results compared.' }
      ],
      words: [
        ['Porosity', 'Small gas holes in cast metal, which can leak under pressure.'],
        ['Burr', 'A sharp edge of metal left over from casting or machining.'],
        ['Sampling plan', 'The rule for how many parts of a batch are checked.'],
        ['Shot blasting', 'Cleaning a casting by throwing small steel balls at it.']
      ],
      real: [
        {
          who: 'BMW Group',
          year: '2019',
          went: 'well',
          did: 'This German carmaker found that in its press shop in Dingolfing earlier camera checks sometimes took dust or oil on car body parts for fine cracks. An AI model was trained on about 100 real images each of good parts, dusty parts and oily parts.',
          result: 'According to the company, these false alarms no longer occur.',
          by: 'BMW Group, press release of July 2019',
          kind: 'company',
          url: 'https://www.press.bmwgroup.com/global/article/detail/T0298650EN/fast-efficient-reliable:-artificial-intelligence-in-bmw-group-production'
        },
        {
          who: 'Sandia National Laboratories',
          year: '2015',
          went: 'mixed',
          did: 'This US government laboratory tested how reliable human inspection is: 82 inspectors of nuclear weapons parts examined 140 parts for eight kinds of defect.',
          result: 'They correctly rejected 85% of the defective parts, which was not far above an industry average of 80%, and they also rejected 35% of the good ones.',
          by: 'Judi E. See, study for the National Nuclear Security Administration',
          kind: 'study',
          url: 'https://www.osti.gov/servlets/purl/1236203'
        }
      ]
    },

    ncr_capa: {
      about: [
        'A part, a pump or an audit has failed a requirement. A report is opened that says what failed and how many. A board of engineering, production and quality decides what happens to the blocked parts. Then somebody finds out why it happened, changes something and checks weeks later that it stayed fixed.',
        'Scrapping the bad parts is the easy half. If the cause stays, the same report is written again in spring under a new number, and an auditor who finds three of them asks what the first two were worth.'
      ],
      hand: [
        'The form asks for part, batch, quantity and requirement. Written days later, it says "bore out of tolerance" and leaves out on which machine and shift.',
        'Old reports sit in a folder tree and in mailboxes. A search for "bore" finds too much, one for the part number too little.',
        'Use as is, rework, scrap or return: each has a price and a risk. Assembly wants the parts today, so "use as is" is tempting.',
        'Five whys often stop at the person: the operator did not check. A real cause takes a visit to the machine.',
        'Actions get owners and dates in a form. Chasing them is mostly reminders that nobody answers.',
        'Weeks later somebody has to remember to count again. Under pressure the report is closed on the promise.'
      ],
      ai: [
        'The report is filled from inspection data, photos and batch history, including machine and shift.',
        'Similar cases are found by meaning, with what was done then. It repeats the old conclusions, right or wrong.',
        'It offers likely causes. The most frequent cause in old reports comes first, whether or not anybody ever proved it.',
        'The board decides about the parts and carries the risk. A pressure part used as is needs a reason an auditor will accept.',
        'The quality engineer goes to the machine, tests the proposed cause and returns weeks later to see whether it held.'
      ],
      example: {
        title: 'Retrained three times',
        start: 'On Tuesday, September 8, the bore of six in 40 impellers is 0.08 mm too large. The parts are worth €240 each. It is the fourth such report this year. The other three were closed with the same action: operator retrained.',
        hand: [
          { at: 'Tue Sep 8, 09:00', who: 'qa_inspector', text: 'Reports the six bores.', doc: 'Nonconformance report' },
          { at: '10:00', who: 'qa_engineer', spent: 0.5, text: 'Describes defect, batch and quantity.' },
          { at: '10:30', who: 'qa_engineer', spent: 1, text: 'Digs out two of the three old reports.' },
          { at: '13:00', who: 'qa_engineer', spent: 0.5, text: 'Holds the board: the six are scrapped.', doc: 'Material review board disposition' },
          { at: 'Wed Sep 9, 08:00', who: 'qa_engineer', spent: 2, text: 'At the lathe, learns that three different machinists made the four batches, all with one set of soft jaws.' },
          { at: '13:00', who: 'qa_engineer', spent: 1.5, text: 'Writes the report: worn jaws; bore them again at every setup and record it.', doc: 'Corrective action plan' },
          { at: 'Tue Oct 6, 10:00', who: 'qa_engineer', spent: 0.5, text: 'Checks 200 bores since the change. None out.' }
        ],
        ai: [
          { at: 'Tue Sep 8, 09:00', who: 'qa_inspector', text: 'Reports the six bores.', doc: 'Nonconformance report' },
          { at: '09:02', who: 'ai', text: 'Drafts the report, finds all three earlier ones and proposes: operator error, retrain.' },
          { at: '13:00', who: 'qa_engineer', spent: 0.5, text: 'Holds the board: the six are scrapped.', doc: 'Material review board disposition' },
          { at: 'Wed Sep 9, 08:00', who: 'qa_engineer', spent: 1.5, text: 'Rejects the proposal: three machinists, one set of jaws. Measures them and finds them worn.', doc: 'Corrective action plan' },
          { at: 'Tue Oct 6, 10:00', who: 'qa_engineer', spent: 0.5, text: 'Checks 200 bores since the change. None out.' }
        ],
        decision: 'The six impellers, €1,440, are scrapped and the action is written against the jaws, not the people. Three retrainings for one defect showed that the cause had never been found. The machine had ranked retraining first because the old reports said it, and they said it because nobody had measured the jaws.',
        result: [
          ['Report drafted and old cases found', 'Tue 10:30, two of three', 'Tue 09:02, all three'],
          ['Fix verified', 'Tue Oct 6', 'Tue Oct 6']
        ]
      },
      wrong: [
        { what: 'A cause proposed by the software is accepted because it reads well.', seen: 'The same defect returns after the report was closed.', then: 'The report is reopened, and no cause is accepted without a measurement or a trial that could have disproved it.' },
        { what: 'Actions are closed on paper and never done on the floor.', seen: 'At the next audit, or at the machine.', then: 'Closing needs evidence, a photo or a record, attached by somebody other than the owner.' }
      ],
      words: [
        ['Nonconformance', 'A part or process that does not meet a written requirement.'],
        ['Soft jaws', 'Lathe chuck jaws of mild metal, bored to fit one part.'],
        ['8D report', 'A fixed eight step format for containing a problem, finding its cause and preventing it.'],
        ['Corrective action', 'A change that removes the cause, so that the defect does not come back.']
      ],
      real: [
        {
          who: 'Fresenius Kabi',
          year: '2024',
          went: 'badly',
          did: 'The US Food and Drug Administration examined how this maker of infusion pumps checked a fix against fluid getting into the pump. The required leak test was not followed: assembler and inspector did not use magnification.',
          result: 'The agency called the check of the fix inadequate in a warning letter and noted that the matter had led to a recall of the most serious class, then still ongoing.',
          by: 'US Food and Drug Administration, warning letter of January 2024',
          kind: 'regulator',
          url: 'https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/fresenius-kabi-ag-671249-01042024'
        }
      ]
    },

    warranty_returns: {
      about: [
        'A part comes back from a customer who says it failed too early and wants it repaired free. Vantor Pumps has to find out why it failed: the part, the assembly, the installation or the way the pump was run. On that depends who pays, and whether other pumps need attention.',
        'The customer is often running without a spare and reads silence as refusal. And the easy verdict, misuse, is comfortable for the maker: if it is wrong, the next twenty pumps fail the same way.'
      ],
      hand: [
        'Serial number and operating data arrive in three emails, or not at all. Without them the part cannot be matched to its test record.',
        'Photographed before it is cleaned, because deposits and discoloration are evidence that a rag removes.',
        'Stripping takes an hour or two. Faces, shaft and bore are measured against the drawing and compared with what the test record showed when new.',
        'The writer knows the last few failures. An older case with the same pattern, in another folder, is rarely found.',
        'The letter must say what is covered and why. "Improper operation" without a measurement starts an argument.',
        'Finance needs a figure for every open case at month end: parts, labor and travel.'
      ],
      ai: [
        'The customer gets a return number with a list of what to send, and reminders until it is there.',
        'Serial number leads to test record, parts list and service visits. A wrong parts list in that file looks as trustworthy as a right one.',
        'Cases with the same damage are pulled up and a letter is drafted. The usual cause of such damage is not the cause of this one until somebody has measured.',
        'The technician opens and measures. The quality engineer says why it failed, and signs that.',
        'Paying, refusing or meeting halfway is a promise to a customer and a cost. The service manager decides it.'
      ],
      example: {
        title: 'A dry seal in a full tank',
        start: 'On Tuesday, October 6, a mechanical seal arrives from Brisholm Brewery with its flush pipe. It failed after five weeks. The faces show heat cracks, the classic sign of running dry, which the warranty excludes. The brewery says the tank never ran empty.',
        hand: [
          { at: 'Tue Oct 6, 09:00', who: 'sales_parts', spent: 0.5, text: 'Matches the parcel to its return number and asks for the drive log.', doc: 'Return authorization' },
          { at: '10:00', who: 'qa_trainee', spent: 0.5, text: 'Photographs and logs seal and pipe.', doc: 'Returned parts log' },
          { at: 'Wed Oct 7, 08:00', who: 'qa_metrology', spent: 2, text: 'Strips the seal and measures. The hole in the flush pipe fitting is 1.0 mm, the drawing says 3.0.', doc: 'Wear measurement report' },
          { at: '13:00', who: 'qa_engineer', spent: 2, text: 'Finds no dry run in the drive log and writes: seal starved of flush water.', doc: 'Warranty investigation report' },
          { at: 'Thu Oct 8, 09:00', who: 'sales_service_mgr', spent: 0.5, text: 'Accepts the claim and writes to the brewery.', doc: 'Warranty decision' },
          { at: '09:30', who: 'sales_service_mgr', spent: 0.5, text: 'Books €1,120 for seal and visit.', doc: 'Warranty cost estimate' }
        ],
        ai: [
          { at: 'Tue Oct 6, 09:00', who: 'ai', text: 'Gathers test record, parts list and drive log. Drafts a refusal: heat cracks, dry running.' },
          { at: 'Wed Oct 7, 08:00', who: 'qa_metrology', spent: 2, text: 'Strips and measures. The hole in the flush fitting is 1.0 mm, not 3.0.', doc: 'Wear measurement report' },
          { at: '11:00', who: 'qa_engineer', spent: 1, text: 'Drops the draft cause: the faces ran dry because too little flush water reached them.', doc: 'Warranty investigation report' },
          { at: '14:00', who: 'sales_service_mgr', spent: 0.5, text: 'Accepts the claim and has the other pumps of that week checked.', doc: 'Warranty decision' }
        ],
        decision: 'The claim is covered: a new seal at €640 and a visit at €480. The seal did run dry, but in a full tank, because Vantor had fitted the wrong fitting to its flush pipe. The eleven pumps assembled that week are checked, and the finding goes to a nonconformance report.',
        result: [
          ['Brewery has an answer', 'Thu Oct 8, 09:00', 'Wed Oct 7, 14:00'],
          ['Claim wrongly refused', 'no', 'no, though the first draft did']
        ]
      },
      wrong: [
        { what: 'The part is cleaned before anybody photographs it.', seen: 'When the deposits that would have explained the failure are gone.', then: 'Returns arrive with a tag that says do not clean, and the bench refuses to strip an unlogged part.' },
        { what: 'A customer is told "misuse" on the strength of a damage pattern alone.', seen: 'When the replacement fails the same way.', then: 'The claim is reopened, the first repair is credited and the cause is measured before any letter.' }
      ],
      words: [
        ['Mechanical seal', 'Two flat faces pressed together that keep liquid from leaking along the shaft.'],
        ['Flush pipe', 'A small pipe that leads liquid to the seal faces to cool and clean them.'],
        ['Dry running', 'Running with no liquid where there should be some, which overheats the seal.'],
        ['Provision', 'Money set aside in the accounts for a cost that is expected but not yet paid.']
      ],
      real: [
        {
          who: 'Kia',
          year: '2015 to 2020',
          went: 'badly',
          did: 'When its sister company Hyundai recalled engines for factory debris, the American arm of this Korean carmaker checked its own production line, saw very few warranty and field claims and decided that no action was needed. It recalled cars in 2017.',
          result: 'The US road safety agency asserted that the recall came too late. In a 2020 consent order Kia, which disagreed, agreed to a civil penalty of 70 million dollars, part of it deferred.',
          by: 'US National Highway Traffic Safety Administration, consent order',
          kind: 'regulator',
          url: 'https://www.nhtsa.gov/sites/nhtsa.dot.gov/files/documents/rq17-003_kia_consent_order_executed_11272020.pdf'
        }
      ]
    },

    pred_maint: {
      about: [
        'Spindles, pumps and cranes wear out from the inside. Once a week a technician goes round with a meter and a camera, and somebody decides from the readings which machine can keep running, which needs a repair and when Production can spare it.',
        'A bearing can go from a faint hum to a seizure between two rounds. When it does it on a machine that has no twin, the impellers wait, then the pumps, then a customer. Stopping too early costs as well: a sound spindle gets rebuilt.'
      ],
      hand: [
        'Thirty-odd points, always in the same order. The meter shows the machine as it is at that minute, so a spindle that is measured while it warms up looks healthy.',
        'The sheet comes back with oil thumbprints and a few gaps. Typing it in takes an hour, and the spreadsheet keeps one number per point, not the sound that went with it.',
        'A rise from 2.7 to 2.9 millimeters per second is within the scatter of where the probe was held. Only memory says what this machine usually does.',
        'The loud machine gets the work order. A fault that is quiet at walking speed can sit for weeks behind a column of acceptable numbers.',
        'Production gives up a machine readily once it screams. For a maybe, the answer is usually next week.'
      ],
      ai: [
        'Each sensor records with the spindle speed or motor load beside it, so a reading at full cut is compared with other full cuts, not with warm-up.',
        'It names a likely part and a time range from the frequencies it sees. A damaged bearing, a bent tool holder and a loose foot can look alike to a sensor on the housing.',
        'The draft lists the trace, the suspected part, its stock number and lead time. Nothing is sent: no part is ordered and no machine is stopped.',
        'The engineer listens, runs the machine at the speed that shook and changes one thing at a time. The priority is theirs, because a wrong one costs a rebuild or a breakdown.',
        'The planner weighs the risk against the order book. Only Production can say which impellers are due this week and whether the machine may run slower until then.'
      ],
      example: {
        title: 'The spindle that was not the problem',
        start: 'On Monday, October 5, the weekly route reaches the five-axis machining center, the only machine at Vantor that finishes bronze impellers. Something has begun to shake its spindle, but only above 8,000 rpm. The route passes at 07:30, during warm-up at 1,500.',
        hand: [
          { at: 'Mon Oct 5, 07:30', who: 'mnt_tech', spent: 3, text: 'Walks the route. The machining center reads 2.9 during warm-up, last week 2.7.' },
          { at: '13:00', who: 'mnt_tech', spent: 1, text: 'Types the sheet into the spreadsheet and mails it to the planner.', doc: 'Vibration route sheet' },
          { at: 'Tue Oct 6, 08:00', who: 'mnt_planner', spent: 0.5, text: 'Compares with the week before. Only a cooling water pump stands out.' },
          { at: '08:30', who: 'mnt_planner', spent: 0.25, text: 'Raises a work order for the cooling water pump.' },
          { at: '08:45', who: 'mnt_planner', spent: 0.25, text: 'Agrees a Saturday stop for that pump with Production.', doc: 'Downtime window request' },
          { at: 'Thu Oct 22, 14:10', who: 'mnt_reliability', text: 'The spindle seizes in a finishing cut. The impeller is scrap. The teardown blames a damaged tool holder.', doc: 'Failure analysis report' }
        ],
        ai: [
          { at: 'Mon Oct 5, 07:30', who: 'ai', text: 'Sees nothing unusual during warm-up.' },
          { at: '10:40', who: 'ai', text: 'At 9,000 rpm the vibration jumps to 7.8. It names the front spindle bearing, two to four weeks.' },
          { at: '10:45', who: 'ai', text: 'Drafts a spindle rebuild: €11,500 and nine working days.' },
          { at: '14:00', who: 'mnt_reliability', spent: 1, text: 'Runs the same speed with another tool holder. The reading falls to 2.1.' },
          { at: '15:10', who: 'mnt_reliability', text: 'Sends the alert with a new diagnosis: damaged holder taper, bearing to be watched.', doc: 'Machine health alert' },
          { at: '15:30', who: 'mnt_planner', spent: 0.5, text: 'Takes the holder out of use. Production keeps the machine, with no stop at all.' }
        ],
        decision: 'No rebuild. The shaking followed one tool holder, not the spindle: with a sound holder the same speed reads 2.1. The holder is scrapped for €420. The bearing stays under watch, and a rebuild is booked only if the reading climbs again with a good holder.',
        result: [
          ['Fault noticed', 'October 22, at the seizure', 'October 5, the same morning'],
          ['Cost of parts and repair', 'spindle rebuild, €11,500', 'one holder, €420'],
          ['Machine out of service', 'nine working days', 'none']
        ]
      },
      wrong: [
        { what: 'A sensor comes loose or its battery dies, and the silence looks like health.', seen: 'On the next round, or when a machine fails with no alert.', then: 'A missing signal raises its own ticket, and the technician keeps a hand meter for that machine.' },
        { what: 'The model reports faults every time a new casting material is cut.', seen: 'The engineer finds nothing three times in a row.', then: 'The material becomes one of its inputs. Until then the alerts are checked, not ignored.' }
      ],
      words: [
        ['Route', 'The fixed round of measuring points a technician walks each week.'],
        ['Spindle', 'The rotating shaft of a machine tool that holds the cutter.'],
        ['Tool holder', 'The tapered piece that clamps a cutter into the spindle.'],
        ['Vibration reading', 'How fast a surface shakes, here in millimeters per second.']
      ],
      real: [
        {
          who: 'BlueScope',
          year: '2022',
          went: 'well',
          did: 'This Australian steelmaker put Siemens software on its metal coating lines to spot machine faults early, first as a pilot at Port Kembla and then at further sites.',
          result: 'The page reports 1,950 hours of downtime and 53 process stops avoided. No cost figure and no independent check are given.',
          by: 'Siemens, which sells the software, in a customer story',
          kind: 'vendor',
          url: 'https://www.siemens.com/en-gb/company/insights/bluescope-predictive-maintenance'
        },
        {
          who: 'Norfolk Southern',
          year: '2023',
          went: 'badly',
          did: 'Trackside detectors of this American railroad read a wheel bearing at 38, then 103, then 253 degrees Fahrenheit above the outside air. Only the third reading made the crew stop.',
          result: 'The bearing failed and 38 cars derailed at East Palestine, Ohio. Investigators said measurement limits, company procedures and detector spacing left too little warning.',
          by: 'US National Transportation Safety Board, 2023 and 2024, temperatures as reported by NPR',
          kind: 'regulator',
          url: ['https://www.ntsb.gov/news/press-releases/Pages/nr20240625.aspx', 'https://www.npr.org/2023/02/23/1158972561/east-palestine-train-derailment-ntsb-preliminary-report-wheel-bearing']
        }
      ]
    },

    work_orders: {
      about: [
        'A machine stops, or a service date comes up. The planner turns a few words into a job: what is wrong, how urgent, which parts, who goes, when Production lets go of the machine, and how it must be locked off. Afterward the technician records what they found.',
        'The record is what the next job is planned from. When a work order closes with "fixed", the same fault is met again as if it were new, and the part is changed again while its cause stays where it is.'
      ],
      hand: [
        'The call comes from a noisy floor: "the booster pump is spraying water". Which of the test loop pumps, how much, and whether testing has stopped take a second call.',
        'History hangs on the asset number. A job booked on the test bay instead of the pump is invisible to anyone who searches for the pump.',
        'The stock figure says what should be in the crib. A kit taken on a slip that nobody has booked yet is still counted.',
        'The technician is easy, the window is not. Each hour the test loop stands is an hour in which finished pumps cannot pass their acceptance test.',
        'Notes arrive on paper, often the next day. Parts get typed in because the crib wants them; the cause field stays empty.'
      ],
      ai: [
        'It asks which pump and whether testing has stopped, then fills in the code, the priority and the isolation steps. A supervisor still issues the lockout permit before anyone touches it.',
        'It finds every earlier job on this pump and the manual page for the seal. It can only suggest causes that somebody once wrote down.',
        'The seal kit is reserved against the job. The reservation is a line in a database, not a hand on the box.',
        'The planner sees the history beside the schedule and decides how long to ask for. Whether testing can wait is settled with Production, not computed.',
        'Spoken findings become a cause code, parts and hours. The technician reads them before closing, because "no leak" and "slow leak" sound alike across a running test hall.'
      ],
      example: {
        title: 'The third seal since March',
        start: 'On Tuesday, November 10, at 06:40, the production shift supervisor reports water under the test loop booster pump. Three finished pumps wait for their acceptance test, and on Thursday a customer\'s inspector comes to witness one of them.',
        hand: [
          { at: 'Tue Nov 10, 06:40', who: 'prod_supervisor', text: 'Calls: the booster pump is leaking and testing has stopped.', doc: 'Breakdown notification' },
          { at: '06:45', who: 'mnt_planner', spent: 8, text: 'Writes the work order from three lines of description.' },
          { at: '06:53', who: 'mnt_planner', spent: 15, text: 'Finds one seal change from August. The one from March is filed under the test bay.' },
          { at: '07:08', who: 'mnt_planner', spent: 5, text: 'Finds one seal kit in the crib.' },
          { at: '07:13', who: 'mnt_planner', spent: 7, text: 'Assigns a technician and agrees two hours with Production.', doc: 'Work order' },
          { at: 'Wed Nov 11, 08:00', who: 'mnt_planner', spent: 5, text: 'Types the note "seal changed, OK" and two hours.', doc: 'Completed work order' },
          { at: '17:30', who: 'prod_supervisor', text: 'The new seal is dripping. The witnessed test moves to Monday.' }
        ],
        ai: [
          { at: 'Tue Nov 10, 06:40', who: 'ai', text: 'Takes the call details, finds seal changes in March and August and reserves the last kit.' },
          { at: '06:45', who: 'mnt_planner', spent: 6, text: 'Sees three seals in eight months and asks Production for one more hour to pull the suction strainer.' },
          { at: '06:55', who: 'mnt_planner', text: 'Releases the job with the strainer added.', doc: 'Work order' },
          { at: '10:30', who: 'mnt_tech', spent: 9, text: 'Dictates: strainer half blocked with casting sand, pump starved, seal faces burnt. Seal changed, strainer cleaned.', doc: 'Completed work order' },
          { at: 'Thu Nov 12, 14:00', who: 'ai', text: 'Schedules a strainer check after every fifth casing test.' }
        ],
        decision: 'Three hours instead of two. Three seals on one pump in eight months means the seal is not the fault, and another one two days before a witnessed test would be a gamble. The planner did not know the cause, only that somebody had to look upstream of it.',
        result: [
          ['Test loop back and staying back', 'Monday, after a second repair', 'Tuesday before noon'],
          ['Witnessed test', 'moved to November 16', 'held on November 12']
        ]
      },
      wrong: [
        { what: 'The system shows a part in stock and the bin is empty.', seen: 'The technician has the machine open when the storekeeping error shows.', then: 'For jobs that drain the test loop, somebody lays eyes on the part before the first valve is closed.' },
        { what: 'A job is dictated against the wrong asset.', seen: 'A pump collects repairs it never had, its neighbor none.', then: 'The technician scans the tag on the machine before speaking.' }
      ],
      words: [
        ['Mechanical seal', 'The pair of polished faces that keeps water in where the shaft leaves the pump.'],
        ['Suction strainer', 'A mesh basket in front of a pump that catches dirt before it enters.'],
        ['Parts crib', 'The locked store of spares on the shop floor.'],
        ['Failure code', 'A short fixed label for what broke, so repairs can be counted.']
      ],
      real: [
        {
          who: 'Massachusetts Bay Transportation Authority',
          year: '2025',
          went: 'badly',
          did: 'State auditors checked how this public transit operator in the Boston area recorded defects found in subway car inspections, comparing the paper reports with its maintenance system.',
          result: 'Of 390 deferred defects, 26 stood on paper but never reached the system, and 160 priority codes, or 41%, did not match between the two.',
          by: 'Office of the Massachusetts State Auditor, audit report of March 2025',
          kind: 'audit',
          url: 'https://www.mass.gov/info-details/massachusetts-bay-transportation-authority-finding-4'
        }
      ]
    },

    eco: {
      about: [
        'A released drawing is a promise to everyone who builds, buys or repairs from it. When it has to change, somebody lists what the part sits in, which orders and stock carry it, redraws it, and collects the yes of Quality, Production, Purchasing and Service.',
        'The drawing is the small part of the work. The trouble is what already exists: parts on shelves, orders half built and pumps that left years ago and will one day need a spare that still fits.'
      ],
      hand: [
        'The manufacturing engineer writes what hurts on the floor and suggests a fix. The form rarely says anything about pumps already in the field.',
        'PLM knows the assemblies, ERP knows the orders and the stock. Spare parts kits have parts lists of their own and are the ones most often missed.',
        'The model changes first, then the drawing, then every parts list that names it. A tolerance moved in one place has to be followed into its neighbors.',
        'Four functions answer by email, each about its own corner. A silent inbox can look like a yes until release day.',
        'Each team needs a different sentence: from which order, what to do with the old parts, what to tell the supplier.'
      ],
      ai: [
        'It follows the part number through both systems, kits included. It cannot find what was never recorded, such as a spare sold by phone.',
        'The draft lists what is affected and marks the holes: no decision on old stock, no date for the supplier.',
        'Quality sees the inspection plan, Purchasing the open orders, Service the installed pumps. Nobody reads forty pages to find three lines.',
        'Only the engineer can say whether an old part and a new one may replace each other. That is read from fits and clearances, not from a parts list.',
        'The board weighs scrap against risk and signs. It can also send the change back.'
      ],
      example: {
        title: 'Two millimeters on a shaft',
        start: 'On Monday, September 14, a manufacturing engineer asks to move a shoulder on the VX-80 pump shaft by 2 mm, so the bearing can be pressed home with a standard sleeve. The request says: same part number, it fits the same pump.',
        hand: [
          { at: 'Mon Sep 14, 09:00', who: 'eng_mfg', spent: 1, text: 'Describes the pressing problem and the 2 mm fix.', doc: 'Engineering change request' },
          { at: 'Wed Sep 16, 08:30', who: 'eng_design', spent: 2.5, text: 'Searches PLM and ERP: six assemblies, nine open orders, 22 shafts in stock.', doc: 'Change impact analysis' },
          { at: 'Mon Sep 21, 09:00', who: 'eng_design', spent: 3, text: 'Revises model and drawing under the same number.' },
          { at: 'Tue Sep 29, 16:00', who: 'eng_mgr', spent: 0.5, text: 'Collects the last of four sign-offs by email.' },
          { at: 'Fri Oct 2, 11:00', who: 'eng_doc', spent: 1, text: 'Releases the new revision and notifies Production.', doc: 'Engineering change notice' },
          { at: 'Mon Dec 7, 10:00', who: 'sh_customer', text: 'Reports a new spare shaft fitted to an older pump. The seal leaks.' }
        ],
        ai: [
          { at: 'Mon Sep 14, 09:00', who: 'eng_mfg', text: 'Enters the same request.', doc: 'Engineering change request' },
          { at: '09:10', who: 'ai', text: 'Lists six assemblies, nine orders, 22 shafts and the VX-80 service kit, with 340 pumps in the field.' },
          { at: 'Tue Sep 15, 09:00', who: 'eng_design', spent: 2.5, text: 'Changes the shaft and finds that an old pump with a new shaft seats its seal 2 mm off.' },
          { at: 'Wed Sep 16, 10:00', who: 'eng_mgr', spent: 0.5, text: 'Asks the board for a new part number.' },
          { at: '10:30', who: 'eng_head', spent: 0.5, text: 'Approves. The 22 old shafts are kept as spares for the 340 pumps.', doc: 'Change board decision' }
        ],
        decision: 'A new part number, not a new revision. The new shaft is right for a pump built to the new drawing, but in an old one it puts the seal 2 mm off, so the two may not share a number. The old shafts, €2,860 at €130 each, stay on the shelf for service instead of being scrapped.',
        result: [
          ['Change released', 'October 2', 'September 16'],
          ['Old pumps sent the wrong shaft', 'first one found in December', 'none, the numbers differ']
        ]
      },
      wrong: [
        { what: 'A change is released and the supplier keeps machining the old drawing.', seen: 'At goods receipt, when the first batch fails inspection.', then: 'Purchasing sends the marked drawing and gets a written confirmation against the open order.' },
        { what: 'The impact list is complete on paper and misses parts in a work cell.', seen: 'Old parts turn up in an assembly after the change date.', then: 'The team lead counts the bins at the line on the day of the change.' }
      ],
      words: [
        ['Shoulder', 'A step in a shaft that a bearing or sleeve rests against.'],
        ['Revision', 'A new version of a drawing that keeps the part number.'],
        ['Service kit', 'A bundle of spares sold together, with its own parts list.'],
        ['Change control board', 'The few people who approve a change and rule on old stock.']
      ],
      real: [
        {
          who: 'GM',
          year: '2006',
          went: 'badly',
          did: 'An engineer of this American carmaker approved a longer detent plunger inside an ignition switch without giving the switch a new part number. Old and new switches looked the same on paper.',
          result: 'Safety experts said a new number could have alerted dealers. By the company\'s own count in 2014, the faulty switch was blamed for 32 crashes and 13 deaths.',
          by: 'NBC News, April 2014, from documents released by House investigators',
          kind: 'press',
          url: 'https://www.nbcnews.com/news/amp/ncna78566'
        }
      ]
    },

    design_review: {
      about: [
        'Before a new or special pump may be bought or built, somebody other than its designer goes through the models, drawings and parts list. The review asks whether it can be made, whether it matches what was ordered and whether it will survive the job.',
        'A missed note costs a phone call. A missed material costs a casing, or a pump that comes back from site. Reviewers who spend their attention on the first kind have little left when they reach the second.'
      ],
      hand: [
        'Sheet by sheet: every bore, fit and surface symbol. Twenty sheets take about two hours, and concentration is at its best on sheet one.',
        'The drawing list and the ERP are compared line by line. Both were often copied from the same older pump, so they agree.',
        'Materials are checked against the design rules for this pump family. The customer\'s data sheet sits in another folder.',
        'Red circles on a PDF, mailed back. Whether each one was answered is checked from memory.',
        'The second round looks mainly at what was marked. What nobody marked the first time is rarely found now.'
      ],
      ai: [
        'It finds the missing tolerance on every sheet, including the last. It does not know which of its 30 findings matters.',
        'Differences between drawing and ERP are listed by line. Two lists that are wrong in the same way pass.',
        'Each finding sits on the drawing with a status, so none closes without an answer.',
        'The senior engineer reads the duty: what is pumped, how hot, for how many hours. A new impeller also goes on the test loop before release.',
        'A feature can be drawn correctly and still be out of reach of any tool in the shop. The manufacturing engineer says so before the pattern is ordered.'
      ],
      example: {
        title: 'Everything matched, impeller included',
        start: 'On Monday, October 12, a design engineer hands over four special condensate pumps for Cresdane Chemicals, a variant of a standard water pump. The customer wrote on the data sheet that the hot condensate is dosed with ammonia.',
        hand: [
          { at: 'Mon Oct 12, 09:00', who: 'eng_design', text: 'Hands over the models, drawings and parts list.', doc: 'Drawing package' },
          { at: 'Tue Oct 13, 08:00', who: 'eng_hydraulic', spent: 2, text: 'Checks dimensions and notes, and finds eleven slips.' },
          { at: '10:00', who: 'eng_hydraulic', spent: 1, text: 'Compares the parts list with the ERP. They agree.' },
          { at: '11:00', who: 'eng_hydraulic', spent: 1, text: 'Checks materials against the family rules and sends the markups.', doc: 'Review markup' },
          { at: 'Fri Oct 16, 15:00', who: 'eng_hydraulic', spent: 1, text: 'Sees the eleven points fixed and releases.' },
          { at: 'Tue Dec 29', who: 'sh_customer', text: 'Weeks after startup, reports falling pressure: the bronze impellers are corroding.' }
        ],
        ai: [
          { at: 'Mon Oct 12, 09:00', who: 'eng_design', text: 'Hands over the same package.', doc: 'Drawing package' },
          { at: '09:20', who: 'ai', text: 'Marks 14 findings and reports that drawing and ERP agree on every part.' },
          { at: 'Tue Oct 13, 10:00', who: 'eng_hydraulic', spent: 1.5, text: 'Reads the data sheet, then the impeller line: bronze, which ammonia attacks.', doc: 'Review markup' },
          { at: 'Wed Oct 14, 09:00', who: 'eng_mfg', spent: 0.5, text: 'Confirms machining and assembly, and asks for one chamfer.', doc: 'Manufacturability feedback' }
        ],
        decision: 'The impellers change from bronze to stainless steel, at €140 more per pump and €560 for the order. Every check against drawings, ERP and family rules had passed, because all three were copied from a water pump. Only the data sheet says what these pumps will carry.',
        result: [
          ['Wrong material caught', 'by the customer, in December', 'in review, October 13'],
          ['Extra material cost', 'new impellers and a site visit', '€560']
        ]
      },
      wrong: [
        { what: 'The tool flags so much that real findings drown.', seen: 'Designers start closing markups in batches without reading them.', then: 'The team turns off checks that have never changed a drawing, and revisits that choice each quarter.' },
        { what: 'A late change goes in after the review.', seen: 'The released drawing differs from the one that was signed.', then: 'Document control sends any changed sheet back through the checks.' }
      ],
      words: [
        ['Tolerance', 'How far a dimension may differ from the drawn value.'],
        ['Condensate', 'Water from cooled steam, often dosed with chemicals to protect the pipes.'],
        ['Data sheet', 'The customer\'s statement of liquid, temperature, flow and head.'],
        ['Chamfer', 'A small slanted edge that helps parts slide together.']
      ],
      real: [
        {
          who: 'Hyatt Regency walkways',
          year: '1981',
          went: 'badly',
          did: 'In a Kansas City hotel, the steel fabricator proposed hanging two walkways on two sets of rods instead of one. The structural engineer approved the change and the shop drawings without confirming it, and never reviewed those drawings.',
          result: 'The change doubled the load on a connection. The walkways collapsed, killing 113 people and injuring 186. A state commission revoked the engineers\' licenses.',
          by: 'STRUCTURE magazine on the licensing case, casualty figures from NIST',
          kind: 'press',
          url: ['https://www.structuremag.org/article/the-hyatt-regency-disaster-revisited/', 'https://www.nist.gov/el/walkway-collapse-kansas-city-missouri-1981']
        }
      ]
    },

    rfq_po: {
      about: [
        'The planning run says a part must be bought and no valid price exists, or a contract is running out. The buyer sends drawing and quantity to a few suppliers, turns their answers into one comparison, picks one and puts a binding order into the ERP.',
        'A unit price is only one line of an offer. Pattern cost, lead time, validity and drawing revision hide in footnotes and cover emails. When nobody has time to chase and compare, the old supplier gets the order at whatever it asks.'
      ],
      hand: [
        'The requisition gives a part number and a date. The buyer digs out the current drawing revision, the specification and a year\'s quantity.',
        'Three to five emails go out, then reminders. One supplier asks a question about a tolerance and waits for engineering, so the slowest quote sets the pace.',
        'Each quote has its own layout: per piece or per hundred, tooling included or not, ex works or delivered. It is retyped cell by cell.',
        'Cheapest is checked against late deliveries and rejects, from memory or a second report. Then comes the phone call for a better price.',
        'Above €10,000 the order waits for the director. A first order to a new supplier needs the manager\'s yes as well.'
      ],
      ai: [
        'The request takes the released drawing from the requisition. A buyer is needed if the drawing has an open change.',
        'Quotes come back as PDFs, spreadsheets or an email body and are laid out in one table, with the footnotes as columns.',
        'It haggles only on small buys, between the target and the walk-away price the buyer typed in. Larger ones it leaves alone.',
        'The table cannot say whether a foundry will keep its promise in a busy month. The buyer weighs that and signs their name to the choice.',
        'The director sees the comparison, the reason and the sum. A supplier never used before also needs the manager\'s approval, whatever the price.'
      ],
      example: {
        title: 'Cheaper by the piece',
        start: 'On Monday, October 5, a requisition asks for bronze wear rings: 600 a year on a two-year contract. Wendrale Foundry has cast them for years at €44.10. Calvessa Castings, never used before, might do it for less.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'sc_buyer', spent: 0.4, text: 'Collects drawing, specification and yearly quantity.', doc: 'Purchase requisition' },
          { at: '09:30', who: 'sc_buyer', spent: 0.3, text: 'Emails three foundries for a price.', doc: 'Request for quotation' },
          { at: 'Mon Oct 12, 14:00', who: 'sc_buyer', spent: 0.3, text: 'Chases the two that have not answered.' },
          { at: 'Fri Oct 16, 11:00', who: 'sc_buyer', spent: 0.7, text: 'Types the quotes into a spreadsheet. Calvessa: €38.40.', doc: 'Supplier quote' },
          { at: 'Mon Oct 19, 09:00', who: 'sc_buyer', spent: 1, text: 'Picks Calvessa, €3,420 a year cheaper, and phones about delivery.' },
          { at: 'Tue Oct 20, 10:00', who: 'sc_buyer', spent: 0.3, text: 'Keys the order and asks the director and the manager to approve.', doc: 'Purchase order approval' },
          { at: 'Mon Nov 2, 09:00', who: 'sh_supplier', text: 'Calvessa invoices €4,800 for patterns, as page two of its quote said.' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'ai', text: 'Builds the request from the requisition and sends it to three foundries.', doc: 'Request for quotation' },
          { at: 'Mon Oct 12, 14:00', who: 'ai', text: 'Chases the silent two, then lays out all quotes with patterns as a column.' },
          { at: 'Tue Oct 13, 09:00', who: 'sc_buyer', spent: 0.7, text: 'Phones Wendrale, gets €41.80 and picks it over Calvessa.' },
          { at: '11:00', who: 'sc_head', spent: 0.3, text: 'Approves the €25,080 order with the comparison attached.', doc: 'Purchase order approval' },
          { at: '11:30', who: 'sc_buyer', text: 'Releases the order to Wendrale.', doc: 'Purchase order' }
        ],
        decision: 'Stay with Wendrale at €41.80. Calvessa is €2,040 a year cheaper on the rings but needs €4,800 of new patterns. Over the two-year contract Calvessa would cost €50,880 and Wendrale €50,160. Wendrale already owns the patterns and has delivered these rings before.',
        result: [
          ['Cost over two years', '€50,880', '€50,160'],
          ['Order placed', 'October 20 or later', 'October 13']
        ]
      },
      wrong: [
        { what: 'A supplier quotes against an old drawing revision.', seen: 'The first parts fail goods receipt, weeks after the order.', then: 'The order states the revision, and the confirmation is checked for the same letter.' },
        { what: 'A quote expires while the approval waits.', seen: 'The supplier confirms the order at a higher price.', then: 'The buyer asks for an extension before the validity date, not after.' }
      ],
      words: [
        ['Requisition', 'An internal request to buy, before any supplier is chosen.'],
        ['Pattern', 'The model used to form the sand mold for a casting; tooling.'],
        ['Wear ring', 'A replaceable ring that takes the wear between impeller and casing.'],
        ['Validity', 'The date until which a quoted price holds.']
      ],
      real: [
        {
          who: 'US Department of Defense',
          year: '2021',
          went: 'badly',
          did: 'Its Inspector General reviewed spare parts bought in small quantities from one supplier group, TransDigm, with no competing source. Buyers mostly had to judge prices without the supplier\'s cost data.',
          result: 'Excess profit of at least $20.8 million on 105 parts, the auditors found. The company answered that it had followed all laws and that the report was flawed.',
          by: 'Department of Defense Office of Inspector General, 2021, the answer as reported by Janes',
          kind: 'audit',
          url: ['https://www.dodig.mil/reports.html/Article/2871623/audit-of-the-business-model-for-transdigm-group-inc-and-its-impact-on-departmen/', 'https://www.janes.com/defence-intelligence-insights/defence-news/air/auditor-says-transdigm-overcharged-us-dod-for-aircraft-parts']
        }
      ]
    },

    po_expedite: {
      about: [
        'A purchase order is only a wish until the supplier confirms a date and a quantity. A buyer with hundreds of open lines reads those answers, puts them into the ERP, chases the silent suppliers and warns Production when something will be late.',
        'Every planner downstream believes what the system says. If it is the old wish, a ship date typed as an arrival date, or a number buried in an attachment, the gap shows up as an empty pallet space on the morning of assembly.'
      ],
      hand: [
        'The subject line rarely carries the order number. The PDF has the supplier\'s own item codes, which have to be matched to Vantor\'s line by line.',
        'Three fields: date, quantity, price. A date given as a week number, or as "ready", is turned into a day by whoever is typing.',
        'The report lists lines with no confirmation or past their date. A line with a wrong date is on neither list.',
        'The phone gets further than email. The person who answers is in sales, and the answer often depends on the next melt, so there is a call back.',
        'The planner wants to know which pumps move. That means walking from the part to the production order to the customer date.'
      ],
      ai: [
        'It reads email and attachment and matches them to the line. Where two lines could fit, it asks instead of guessing.',
        'It writes the confirmed values and shows the difference from the order. It can add the transit days the order terms imply, and it shows that sum.',
        'Silent lines get a polite reminder on a fixed day. It does not threaten, cancel or promise anything.',
        'A later date or a higher price waits for the buyer. Accepting it changes what Vantor owes and what Production can do.',
        'The buyer calls, knowing which customer order hangs on the part, and asks for what is needed rather than for everything.'
      ],
      example: {
        title: 'Ready on the 12th is not here on the 12th',
        start: 'On Monday, October 19, Wendrale Foundry answers an order line for 24 pump casings: "confirmed, ready Thursday, November 12". Vantor collects at the foundry, two working days away. Assembly for a customer order starts on Friday, November 13.',
        hand: [
          { at: 'Mon Oct 19, 10:00', who: 'sc_buyer', spent: 3, text: 'Opens the PDF and finds the order line.', doc: 'Order confirmation' },
          { at: '10:03', who: 'sc_buyer', spent: 2, text: 'Types November 12 into the delivery date field.' },
          { at: 'Fri Oct 23, 09:00', who: 'sc_buyer', spent: 2, text: 'Runs the overdue list. The line is confirmed, so it is not on it.' },
          { at: 'Thu Nov 12, 14:00', who: 'sc_buyer', spent: 4, text: 'Phones: the casings are on the floor at the foundry, waiting for Vantor\'s truck.' },
          { at: '14:04', who: 'sc_buyer', spent: 1, text: 'Tells the scheduler they arrive Monday.', doc: 'Late delivery notice' }
        ],
        ai: [
          { at: 'Mon Oct 19, 10:00', who: 'ai', text: 'Reads "ready", adds two working days from the order terms and flags arrival on November 16.' },
          { at: '10:20', who: 'sc_buyer', spent: 1, text: 'Rejects the date and checks the schedule: Friday needs only eight casings.' },
          { at: '10:21', who: 'sc_buyer', spent: 2, text: 'Calls Wendrale and asks for eight on Tuesday, November 10, and gets a yes.' },
          { at: '11:00', who: 'ai', text: 'Books two dates: eight on November 12, sixteen on November 16.', doc: 'Updated delivery schedule' }
        ],
        decision: 'The split is accepted: eight casings leave the foundry on November 10 and arrive on November 12, the other sixteen follow on November 16. A small extra truck costs €260. Pulling all 24 forward was not possible, and Friday never needed them.',
        result: [
          ['Gap noticed', 'the day before assembly', 'the day of the confirmation'],
          ['Assembly on November 13', 'no casings', 'starts with eight']
        ]
      },
      wrong: [
        { what: 'The supplier changes a quantity inside the PDF and writes "confirmed" in the email.', seen: 'The delivery is short, and the order line still shows the full number.', then: 'Attachment and email are compared, and any difference waits for the buyer.' },
        { what: 'Reminders go to a mailbox nobody at the supplier reads.', seen: 'The same lines stay unconfirmed week after week.', then: 'After the second silence the line goes to the buyer, who calls and fixes the address.' }
      ],
      words: [
        ['Order confirmation', 'The supplier\'s written yes to quantity, price and date.'],
        ['Ex works', 'The buyer collects at the supplier and pays the transport.'],
        ['Open order line', 'One item of a purchase order not yet delivered.'],
        ['Split delivery', 'One order line that arrives in parts on different dates.']
      ],
      real: [
        {
          who: 'Lemvigh-Müller',
          year: '2026',
          went: 'well',
          did: 'This Danish wholesaler of building materials, technical goods and steel built software with SAP that reads orders, delivery notes and invoices arriving as PDFs and emails, and updates its system.',
          result: 'Its technology chief says ten documents of 20 pages take a few seconds. The first version took 200 hours over 10 weeks to build. No error rate is given.',
          by: 'SAP, which sells the software, in a feature of August 2026',
          kind: 'vendor',
          url: 'https://news.sap.com/2026/08/ai-automating-document-processing-lemvigh-muller/'
        }
      ]
    },

    demand_forecast: {
      about: [
        'Once a month Vantor decides how many pumps of each family it expects to sell, month by month. The demand planner builds a figure from past orders, adds what sales managers and distributors know, checks it against hours and suppliers, and the leaders agree one plan.',
        'Castings are ordered about ten weeks ahead. A plan that is too high fills the yard with iron nobody has ordered. One that is too low shows up as long delivery times, and customers buy elsewhere.'
      ],
      hand: [
        'The export lists order lines, not reasons. A project is found by its size or its name, and one booked as several ordinary orders looks like ordinary demand.',
        'Family by family, mostly last year plus a trend. A spike is copied forward unless somebody remembers it.',
        'Sales managers send hopes with percentages, distributors send what they would like to have in stock. One counts in euros, the other in pumps, and neither comes on time.',
        'The hours look fine as a yearly total. The squeeze is in one month, at one machining center or one foundry.',
        'Two days of charts. When the meeting questions a figure, nobody can say quickly where it came from.'
      ],
      ai: [
        'It forecasts each family from orders, quotes and season. It knows a contract only if the contract is in the data.',
        'It marks months that do not fit and families it has over- or under-forecast lately. A mark is a question, not a deletion.',
        'What if 60 more pumps land in March: it shows machining hours and casting orders within minutes.',
        'The planner reads the flags, asks the sales manager what sits behind them and records why each number moved.',
        'Sales, operations and finance trade off stock, delivery time and risk, and one person owns the result.'
      ],
      example: {
        title: 'The tender that would have come twice',
        start: 'On Monday, November 2, the planning month opens. Last March brought orders for 275 end-suction pumps, against about 95 in a usual month. Of those, 180 were one public tender of Norrowby Water, booked as six orders of 30.',
        hand: [
          { at: 'Mon Nov 2, 08:00', who: 'sc_demand', spent: 4, text: 'Exports the orders and strikes projects. Six orders of 30 look ordinary and stay.' },
          { at: 'Tue Nov 3, 09:00', who: 'sc_demand', spent: 4, text: 'Builds the families from last year. March 2027 comes out at 275.' },
          { at: 'Thu Nov 5, 13:00', who: 'sc_demand', spent: 3, text: 'Collects the sales forecasts and distributor figures.', doc: 'Sales forecast input' },
          { at: 'Mon Nov 9, 10:00', who: 'sc_demand', spent: 2, text: 'Checks hours and foundry lead time, and plans an extra shift.' },
          { at: 'Wed Nov 11, 09:00', who: 'sc_demand', spent: 3, text: 'Builds the slides. The meeting accepts 275.', doc: 'Consensus demand plan' }
        ],
        ai: [
          { at: 'Mon Nov 2, 08:00', who: 'ai', text: 'Forecasts the families, flags last March as an outlier and proposes 95 for March 2027.' },
          { at: 'Tue Nov 3, 09:00', who: 'sc_demand', spent: 4, text: 'Asks about the flag. The sales manager says the tender has an option for 60 more pumps.', doc: 'Sales forecast input' },
          { at: 'Wed Nov 11, 09:00', who: 'sc_demand', spent: 1, text: 'Presents 95 firm and 60 as a separate option line.' },
          { at: '09:20', who: 'sales_mgr', spent: 1, text: 'Says Norrowby decides by budget day and can be asked before Christmas.' },
          { at: '09:40', who: 'sc_head', spent: 1, text: 'Agrees: no castings for the 60 until Norrowby answers.', doc: 'S&OP decision pack' }
        ],
        decision: 'Plan 95 for March and show the 60 beside it, not inside it. The tender will not repeat, but its option is real. Sales asks Norrowby for a written answer by Friday, December 18, the last week in which castings for March can still be ordered on time.',
        result: [
          ['March 2027 in the plan', '275 pumps', '95, plus 60 as an option'],
          ['Castings ordered beyond the usual', '180 sets, €46,800', 'none until the answer']
        ]
      },
      wrong: [
        { what: 'The baseline learns from a month when Vantor could not deliver.', seen: 'Orders that month were low because quoted delivery times were long.', then: 'The planner marks the month, so that shortage is not read as lack of demand.' },
        { what: 'Every function quietly adds its own safety margin.', seen: 'The forecast runs high month after month.', then: 'Changes are logged with a name, and each month the plan is set against actual orders.' }
      ],
      words: [
        ['S&OP', 'Sales and operations planning, the monthly meeting that agrees one plan.'],
        ['Baseline', 'The forecast from data alone, before anybody adjusts it.'],
        ['Outlier', 'A value far outside the usual pattern.'],
        ['Tender', 'A public call for offers for a set quantity.']
      ],
      real: [
        {
          who: 'Cisco',
          year: '2001',
          went: 'badly',
          did: 'This American maker of network equipment had built up parts with long lead times and committed to buy more, based on forecasts of demand. Then demand fell suddenly.',
          result: 'It booked a charge of $2.25 billion for excess inventory in one quarter, later reduced by $187 million.',
          by: 'Cisco\'s annual report for fiscal 2001',
          kind: 'company',
          url: 'https://www.sec.gov/Archives/edgar/data/0000858877/000109581101505065/f75710ex13.txt'
        }
      ]
    },

    cpq_quote: {
      about: [
        'A plant engineer or a consultant sends a duty point: so many cubic meters an hour, against so many meters of head, of this liquid. An application engineer turns it into a pump, impeller, material, seal and motor, puts a price on it and writes down every point where the offer differs from what was asked.',
        'The quote is a promise about physics. A pump that cannot be built surfaces in Engineering after the order is signed, and one that is too large runs throttled for twenty years on the customer\'s power bill. And the competitor who answers first sets the terms.'
      ],
      hand: [
        'The duty point may stand on page 4 and the temperature that rules out the standard seal on page 31. Whatever is missed here is quoted wrong.',
        'Curve books give a family of lines per casing and impeller. The engineer looks for a pump that meets the point close to its best efficiency, without overloading the motor.',
        'Anything outside the range goes by email to a busy hydraulic design engineer. The quote waits, often for a day.',
        'Base price, material surcharge, seal, motor and discount sit on separate sheets. A price list that changed last month goes unnoticed.',
        'The deviation list is the part that protects both sides. What is not listed, the customer may read as accepted.',
        'An application engineer may give up to 8% discount. Above that the sales manager signs, and a quote above €100,000 goes on to the VP.'
      ],
      ai: [
        'It lists requirements and marks those the standard range cannot meet. It takes a stated duty point at its word, even one that somebody has padded.',
        'The product rules block combinations that cannot be built, such as a seal that will not stand the cleaning liquid. Valid does not mean suitable.',
        'Price and datasheet come from the current master data, so last month\'s list cannot slip in. The curve is drawn for exactly the quoted impeller.',
        'The engineer asks what the specification does not say: how the pump will really run, what is there today, what failed last time. Specials still go to Engineering.',
        'Discount and delivery terms bind the company, so a named manager signs them. Frame agreements with water utilities go up to the commercial officer.'
      ],
      example: {
        title: 'The safety margin that was added twice',
        start: 'On Monday, September 7, Vieland Dairy asks for a whey transfer pump: 240 cubic meters an hour at 52 meters, cleaned in place with hot caustic. The specification runs to 38 pages and the answer is due Friday. Plant engineer Liv Innes is the contact.',
        hand: [
          { at: 'Mon Sep 7, 08:30', who: 'sh_customer', text: 'Sends the inquiry and its 38 pages.', doc: 'Customer inquiry' },
          { at: '09:00', who: 'sales_inside', spent: 0.25, text: 'Logs it with the order history, due back Friday.', doc: 'Quote request' },
          { at: '10:00', who: 'sales_app', spent: 1.25, text: 'Reads the specification: 240 at 52, hygienic design, hot caustic on page 31.' },
          { at: '13:00', who: 'sales_app', spent: 0.75, text: 'Picks a pump with a 55 kW motor from the curve books.' },
          { at: 'Tue Sep 8, 09:00', who: 'sales_app', spent: 0.25, text: 'Asks whether the seal housing can take 85 degree caustic.', doc: 'Special design request' },
          { at: 'Wed Sep 9, 14:00', who: 'eng_hydraulic', spent: 0.25, text: 'Answers that it can, with a different elastomer.', doc: 'Special design request' },
          { at: 'Thu Sep 10, 09:00', who: 'sales_app', spent: 0.75, text: 'Builds the price in the spreadsheet: €31,400 list, 55 kW drive included.' },
          { at: '10:00', who: 'sales_app', spent: 0.25, text: 'Writes the quotation with curve and two deviations, at 10% discount.' },
          { at: '15:00', who: 'sales_mgr', spent: 0.25, text: 'Signs off the 10% discount.', doc: 'Discount approval request' },
          { at: 'Fri Sep 11, 10:00', who: 'sales_app', text: 'Sends the offer, at €28,260 after discount.', doc: 'Quotation' }
        ],
        ai: [
          { at: 'Mon Sep 7, 08:30', who: 'sh_customer', text: 'Sends the inquiry and its 38 pages.', doc: 'Customer inquiry' },
          { at: '08:34', who: 'ai', text: 'Lists 27 requirements and two deviations, and proposes the pump with the 55 kW motor.' },
          { at: '08:36', who: 'ai', text: 'Drafts price, datasheet, curve and quotation: €31,400 list.' },
          { at: '10:00', who: 'sales_app', spent: 0.25, text: 'Checks it. Page 4 adds a 15% reserve to the flow, and page 22 adds another.' },
          { at: '10:15', who: 'sales_app', spent: 0.25, text: 'Calls Liv Innes. The flow meter on the old pump has never shown more than 180.' },
          { at: '10:30', who: 'sales_app', spent: 0.25, text: 'Reruns 180 at 42 meters: a 37 kW pump, €24,900 list. Keeps the larger one as alternative.' },
          { at: 'Tue Sep 8, 09:00', who: 'eng_hydraulic', spent: 0.25, text: 'Confirms the seal housing for hot caustic.', doc: 'Special design request' },
          { at: '11:00', who: 'sales_mgr', spent: 0.15, text: 'Reads both curves and approves 10% on either.', doc: 'Discount approval request' },
          { at: '11:30', who: 'sales_app', spent: 0.1, text: 'Sends the smaller pump as the offer, at €22,410.', doc: 'Quotation' }
        ],
        decision: 'The 37 kW pump goes out first, with the change of duty point written at the top of the deviations, and the 55 kW pump beside it. The specification was the customer\'s own, so Vantor may not quietly replace it. But the smaller pump draws about 11 kW less, which over 6,000 hours a year at 15 cents a kilowatt hour is some €9,900.',
        result: [
          ['Quotation leaves', 'Friday, September 11', 'Tuesday, September 8'],
          ['Pump offered first', '55 kW, €28,260', '37 kW, €22,410']
        ]
      },
      wrong: [
        { what: 'Every party adds its own reserve, and the pump is far too large.', seen: 'On site, with the discharge valve half closed, noise, vibration and seals that wear early.', then: 'The impeller is trimmed or a drive is added, and somebody argues over who pays.' },
        { what: 'A requirement on a late page is missed.', seen: 'When the order reaches Engineering and the quoted seal turns out not to stand the liquid.', then: 'The customer is told of a surcharge after signing, or Vantor absorbs it.' }
      ],
      words: [
        ['Duty point', 'The flow and head a pump has to deliver at the same time.'],
        ['Head', 'The height, in meters, to which a pump could lift the liquid.'],
        ['Pump curve', 'A chart of head, efficiency and power across the range of flows.'],
        ['Deviation list', 'The points where the offer differs from what the customer specified.'],
        ['Cleaned in place', 'Flushed with hot cleaning liquids without being taken apart.']
      ],
      real: [
        {
          who: 'Meyn',
          year: 'undated',
          went: 'well',
          did: 'This maker of poultry processing equipment quoted with a configurator built for manufacturing, so sales often had to turn to product specialists. It moved to a tool made for quoting.',
          result: 'The supplier says a quotation that took between two days and a week now takes less than 15 minutes for a single machine, with 85% fewer questions needed.',
          by: 'Tacton, which sells the software, on an undated page about the customer',
          kind: 'vendor',
          url: 'https://global.tacton.com/our-customers/meyn/'
        }
      ]
    },

    order_entry: {
      about: [
        'A purchase order arrives, usually as a PDF, and an inside sales representative turns it into a sales order: customer, quote, article numbers, options, prices, delivery terms. What goes into the ERP is what the plant will build and buy, and what the acknowledgment promises back.',
        'Customers copy old orders. The number they type may be five years old, the price last year\'s and the delivery term borrowed from another supplier. Nobody notices a wrong digit in the office. It shows on the test bench, on the truck or in the customer\'s pump room.'
      ],
      hand: [
        'The order is in the attachment, but the changes are often in the email above it: a new delivery address, a partial shipment, a date.',
        'Customers quote their own reference more often than Vantor\'s quote number. The match is then by date, amount and memory.',
        'Twenty lines of article numbers are typed by hand. A transposed digit can still be a valid number, so the system takes it.',
        'Price, discount and Incoterms are compared line by line. The quote lapses after 30 days, and an order on day 34 needs a decision.',
        'The ship week comes from the production scheduler, not from the customer\'s wish. Only then does the acknowledgment go out and the start-up get a slot.'
      ],
      ai: [
        'It reads tables, scans and other languages. A handwritten note in a margin it may read wrongly, so it shows where each value came from.',
        'It matches numbers against the item master, including old ones that point to a successor. Which of two successors the customer needs, the master may not say.',
        'Only an order with no mismatch at all goes through. The acknowledgment is a draft until then, because sending it accepts the order.',
        'The representative calls with both versions in front of them. Accepting a lower price or another material is a change to a contract, not a correction.',
        'For configured pumps the engineer compares duty point, seal and drive with the quote, and asks about the liquid when the order says something else.'
      ],
      example: {
        title: 'The article number with two lives',
        start: 'On Tuesday, September 15, Iversen Foods emails an order for two mechanical seals and a gasket set, copied from its 2021 order, €1,180 in all. The line reads article 40-2210. The pumps they go into handle a hot vegetable oil.',
        hand: [
          { at: 'Tue Sep 15, 09:10', who: 'sh_customer', text: 'Emails the purchase order, with "same as last time" above it.', doc: 'Customer purchase order' },
          { at: '10:00', who: 'sales_inside', spent: 3, text: 'Opens the email and the PDF.' },
          { at: '10:03', who: 'sales_inside', spent: 4, text: 'Finds the 2021 order. Same number, same quantity.' },
          { at: '10:07', who: 'sales_inside', spent: 8, text: 'Types the three lines. The system accepts 40-2210 without a question.' },
          { at: '10:15', who: 'sales_inside', spent: 5, text: 'Checks prices against the price list and finds them current.' },
          { at: '10:20', who: 'sales_inside', spent: 5, text: 'Sends the acknowledgment with ship week 39.', doc: 'Order acknowledgment' },
          { at: 'Mon Sep 28, 11:00', who: 'sh_customer', text: 'Reports that the new seals are swelling and leaking.' }
        ],
        ai: [
          { at: 'Tue Sep 15, 09:10', who: 'sh_customer', text: 'Emails the purchase order, with "same as last time" above it.', doc: 'Customer purchase order' },
          { at: '09:11', who: 'ai', text: 'Reads it. Flags that 40-2210 was reissued in 2023: the number now means an EPDM seal.' },
          { at: '10:00', who: 'sales_inside', spent: 2, text: 'Opens the old order: the 2021 seal was FKM, today sold as 40-2287.' },
          { at: '10:05', who: 'sales_app', spent: 1, text: 'Confirms that EPDM swells in vegetable oil. FKM is the one.', doc: 'Technical order check' },
          { at: '10:20', who: 'sales_inside', spent: 2, text: 'Calls Iversen, agrees 40-2287 and the higher price in writing.' },
          { at: '10:30', who: 'sales_inside', spent: 1, text: 'Releases the order and the corrected acknowledgment.', doc: 'Order acknowledgment' }
        ],
        decision: 'The order is booked with 40-2287, €140 more, only after Iversen says yes in writing. The number on the purchase order is what the customer ordered, so neither the software nor Vantor may swap it silently, even when the other part is plainly the right one.',
        result: [
          ['Seal supplied', 'EPDM, wrong for oil', 'FKM, as in 2021'],
          ['Problem found', 'after 13 days, by a leak', 'before booking']
        ]
      },
      wrong: [
        { what: 'An old article number is valid again with a new meaning.', seen: 'On site, weeks later, when the part fails in the liquid it was never meant for.', then: 'A free replacement goes by express, and the item master gets a rule that retired numbers are never reused.' },
        { what: 'The acknowledgment confirms a price from the purchase order that is out of date.', seen: 'At invoicing, when the customer points to the confirmed figure.', then: 'Vantor usually bills the confirmed price and tightens the price check before release.' }
      ],
      words: [
        ['Purchase order', 'The customer\'s written, binding order with items, prices and terms.'],
        ['Order acknowledgment', 'The written answer that confirms what will be delivered, at what price and when.'],
        ['Item master', 'The company\'s list of all article numbers and what each one is.'],
        ['Incoterms', 'Short codes that say who pays freight and who bears the risk in transit.'],
        ['EPDM and FKM', 'Two rubbers for seals. EPDM stands hot water, FKM stands oils.']
      ],
      real: [
        {
          who: 'Genpak',
          year: '2019',
          went: 'well',
          did: 'This American maker of food packaging had its service representatives retype emailed orders into the ERP. It moved to software that reads them and enters them without a touch.',
          result: 'Before the change, 13 representatives spent about 75 hours a week keying orders, and more than a third of orders came by email. The page reports touchless entry.',
          by: 'Conexiom, the supplier of the software, on its blog',
          kind: 'vendor',
          url: 'https://conexiom.com/blog/how-genpak-customer-service-team-repurposed-75-hours-of-their-week-with-sales-order-automation/'
        }
      ]
    },

    service_parts: {
      about: [
        'A pump leaks, hums or trips, and somebody at the customer\'s plant calls with a serial number if the nameplate can still be read. The service coordinator has to find out what was built, what has been done to it since, which part is broken, whether it is on the shelf and who can drive there.',
        'Vantor pumps run for twenty years and more. In that time seals are swapped, impellers are trimmed and a local fitter improvises on a Sunday. The record shows what left the factory, and the technician finds out on site what is there now, sometimes with the wrong part in the van.'
      ],
      hand: [
        'The serial number decides everything, and on an old pump the plate is often painted over. The caller then sends a photo, or guesses the year from an old invoice.',
        'The as-built list for an old unit is a scanned drawing. Repairs since delivery sit in another system, as free text in old service reports.',
        'Two or three senior technicians know the old series by heart. The coordinator waits until one of them is out of the car.',
        'A quote with the wrong seal size costs a second trip. Parts for old series may have weeks of lead time, which the customer hears now or too late.',
        'The handwritten report arrives days later. What was fitted is typed as one line, and whatever differed from the drawing is often left out.'
      ],
      ai: [
        'It reads the serial number from a photo of the plate and pulls the parts list as built. A change made in the field and never written down is invisible to it.',
        'Suggestions come from manuals and past repairs, so a part that was fitted wrongly three times looks like the usual part. It shows where each suggestion comes from.',
        'Stock and price are checked and the visit is drafted. Nothing is reserved or promised until the coordinator releases it.',
        'Whether the failure is Vantor\'s to pay is judged from dates, operating hours and the cause. The coordinator says it to the customer and carries the answer.',
        'Only somebody at the pump can see a capped pipe or a bent bracket. The technician corrects the drafted report and signs for what was really fitted.'
      ],
      example: {
        title: 'Same seal as last time',
        start: 'On Monday, October 5, Lorvik Water reports a raw water pump, delivered in 2006, leaking at the shaft. Operator Lasse Iden wants "the same seal as last time". It would be the fifth of that type since 2019.',
        hand: [
          { at: 'Mon Oct 5, 07:40', who: 'sh_customer', text: 'Calls: the pump at the intake is leaking again.', doc: 'Service request' },
          { at: '07:40', who: 'sales_parts', spent: 8, text: 'Takes the serial number and symptoms.' },
          { at: '07:50', who: 'sales_parts', spent: 12, text: 'Finds the 2006 drawing and, elsewhere, four orders for a plain €520 seal.' },
          { at: '08:05', who: 'sales_fst', spent: 5, text: 'Says from the road: send what they had last time.' },
          { at: '08:10', who: 'sales_parts', spent: 10, text: 'Works out the parts: the plain seal and a gasket.' },
          { at: '08:25', who: 'sales_parts', spent: 10, text: 'Checks stock, quotes and books Thursday.', doc: 'Spare parts quote' },
          { at: 'Thu Oct 8, 09:00', who: 'sales_fst', text: 'Fits the fifth plain seal. The shaft stays tight.' },
          { at: 'Fri Oct 9, 14:00', who: 'sales_parts', spent: 5, text: 'Types the handwritten report: seal replaced.', doc: 'Field service report' }
        ],
        ai: [
          { at: 'Mon Oct 5, 07:40', who: 'sh_customer', text: 'Sends photos of the nameplate and the leak.', doc: 'Service request' },
          { at: '07:41', who: 'ai', text: 'Identifies the unit. The drawing shows a seal with a flush pipe. Four repairs used a plain one.' },
          { at: '07:42', who: 'ai', text: 'Proposes the plain seal from past repairs, €520, and notes that it differs from the drawing.' },
          { at: '08:00', who: 'sales_parts', spent: 6, text: 'Sees that the first seal lasted 13 years. Explains it to Lasse and offers the visit.', doc: 'Spare parts quote' },
          { at: '08:10', who: 'sales_parts', spent: 2, text: 'Orders both seals into the van.', doc: 'Spare parts order' },
          { at: 'Thu Oct 8, 09:00', who: 'sales_fst', spent: 10, text: 'Finds the flush pipe capped since 2019. Fits the drawing\'s seal and reopens it.' },
          { at: '14:00', who: 'sales_fst', spent: 2, text: 'Corrects and approves the drafted report.', doc: 'Field service report' }
        ],
        decision: 'The seal on the drawing goes in, at €1,460 instead of €520, and Lasse agrees once the capped pipe is shown. Raw water carries sand, and without clean water flushing the seal faces the plain seal wears out. The part that came out was the wrong one to copy.',
        result: [
          ['Seal fitted', 'plain, the fifth', 'as drawn, with flush'],
          ['Flush pipe', 'still capped', 'open again']
        ]
      },
      wrong: [
        { what: 'The part matches the factory drawing, but the pump was rebuilt years ago.', seen: 'On site, when the new seal or impeller does not fit what is in the casing.', then: 'The technician measures, a second visit is booked, and the unit record is corrected, if anybody types it in.' },
        { what: 'The repeat failure is treated as a new ticket each time.', seen: 'When somebody counts the orders for one serial number.', then: 'A technician looks for the cause, and the earlier visits become an argument about who should have paid.' }
      ],
      words: [
        ['As-built list', 'The parts that went into this one pump when it left the factory.'],
        ['Mechanical seal', 'Two polished faces that keep the liquid from leaking along the shaft.'],
        ['Flush pipe', 'A small pipe that washes the seal faces with clean water.'],
        ['First-time fix', 'A repair finished on the first visit, without coming back.']
      ],
      real: [
        {
          who: 'British Airways',
          year: '1990',
          went: 'badly',
          did: 'A maintenance manager at this British airline replaced a cockpit window without looking up the bolts in the parts catalogue. They matched a removed bolt by eye against stock. The removed ones were already not the specified type.',
          result: '84 of the 90 bolts fitted were too thin. The window blew out at about 17,300 feet, and the captain was pulled halfway out. The aircraft landed safely.',
          by: 'Air Accidents Investigation Branch, report 1/92, in a reprinted copy',
          kind: 'regulator',
          url: 'https://fss.aero/accident-reports/dvdfiles/GB/1990-06-10-UK.pdf'
        }
      ]
    },

    three_way_match: {
      about: [
        'Castings, motors, bearings and seals arrive with a bill. Before money leaves, accounts payable sets three papers side by side: what was ordered, what arrived at the dock and what the supplier charges. Where all three agree, the invoice is released. Where they differ, somebody must trace which one is wrong.',
        'The three are written by different people in different units. A buyer orders pieces, a supplier packs boxes, a receiving clerk in gloves counts what stands on the pallet. Skip the check and Vantor pays for parts it never got, and finds out when assembly reaches for them.'
      ],
      hand: [
        'Supplier, number, date and every line are keyed in. A scanned invoice with 40 lines takes several times as long as one with two.',
        'The order number is often missing or mistyped. Then the search runs by supplier and amount, and each price is held against the order.',
        'The receipt proves that something arrived. It shows a number without saying whether pieces, boxes or kilos were counted.',
        'The question goes to a buyer or the dock by email. A 2% discount for paying within ten days often dies while it waits.',
        'Freight and packing go to their own accounts. Once released, the invoice joins the next payment run, and money once paid comes back only as a credit note.'
      ],
      ai: [
        'It reads any layout, and it takes the unit as printed. "5 BX" and "500 PC" are two different things to it until somebody has said how they convert.',
        'Price and quantity are compared within set limits. A conversion stored in the item master is applied as it stands, even when the supplier has since changed the box.',
        'Only a clean match posts without a person. No tolerance is wide enough to let a missing box through.',
        'Accounts payable and the buyer decide which paper is wrong. That can take a phone call, or a clerk with a knife opening a box.',
        'The controller sees the run before the bank does. A new bank account on an invoice is confirmed by phone, on a number Vantor already had.'
      ],
      example: {
        title: 'Five hundred ordered, five received',
        start: 'On Wednesday, October 14, Vandrel Seals bills 500 shaft seals at €6.40, €3,200. The purchase order says 500 pieces. The goods receipt, booked on Monday, says 5. A 2% discount runs until October 24.',
        hand: [
          { at: 'Wed Oct 14, 10:00', who: 'fin_ap', spent: 3, text: 'Keys the invoice: 500 pieces, €3,200.', doc: 'Supplier invoice' },
          { at: '10:03', who: 'fin_ap', spent: 2, text: 'Finds the order. Price and quantity agree with the invoice.' },
          { at: '10:05', who: 'fin_ap', spent: 2, text: 'Finds the receipt: 5. Sees that somebody counted boxes.', doc: 'Goods receipt note' },
          { at: '10:07', who: 'fin_ap', spent: 3, text: 'Emails the dock. The answer: five boxes, all there.' },
          { at: '14:00', who: 'fin_ap', spent: 2, text: 'Takes a box as 100 pieces, as always, and releases €3,200.' },
          { at: 'Tue Nov 17, 09:00', who: 'wh_receiver', text: 'Assembly runs out of seals. The bin count is 100 short.' }
        ],
        ai: [
          { at: 'Wed Oct 14, 10:00', who: 'ai', text: 'Reads the invoice and holds it: 495 pieces short. Suggests boxes of 100, from the item master.' },
          { at: '10:30', who: 'fin_ap', spent: 0.5, text: 'Sees that the gap is a unit problem and asks the buyer.' },
          { at: '11:00', who: 'sc_buyer', spent: 0.5, text: 'Finds a September note from Vandrel about new packaging and asks for one box to be counted.' },
          { at: '11:20', who: 'wh_receiver', spent: 1, text: 'Weighs a box against one piece: 80 seals, not 100.', doc: 'Goods receipt note' },
          { at: '14:00', who: 'fin_ap', spent: 0.5, text: 'Books 400 received and releases €2,560. Asks Vandrel about the missing 100.' },
          { at: 'Fri Oct 16, 09:00', who: 'fin_head', spent: 0.5, text: 'Approves the payment run with €2,508.80, discount taken.', doc: 'Payment proposal' }
        ],
        decision: 'Vantor pays for 400 pieces now and nothing for the other 100 until they arrive. Booking 100 to a box would have turned the mismatch into a clean match, which is exactly why a count had to come first. The buyer also has the item master changed to 80.',
        result: [
          ['Paid on this invoice', '€3,200 for 400 seals', '€2,508.80 for 400'],
          ['Shortage found', 'November 17, at the line', 'October 14, at the dock']
        ]
      },
      wrong: [
        { what: 'A unit is converted wrongly and three papers agree on a false figure.', seen: 'At the next stock count, or when the bin is empty earlier than the system says.', then: 'Stock is corrected, and a credit note is asked of a supplier who by then may doubt the claim.' },
        { what: 'Goods are on the shelf, but nobody booked the receipt.', seen: 'The invoice sits unmatched past its due date and the supplier calls.', then: 'Somebody walks to the shelf, books it late and loses the discount.' }
      ],
      words: [
        ['Goods receipt', 'The booking that says what arrived at the dock, and how much.'],
        ['Unit of measure', 'What a quantity counts: pieces, boxes, kilos or meters.'],
        ['Tolerance', 'How far invoice and order may differ before a person must look.'],
        ['Cash discount', 'A few percent off for paying well before the due date.'],
        ['Credit note', 'The supplier\'s document that gives back money billed too much.']
      ],
      real: [
        {
          who: 'Amazon',
          year: '2020',
          went: 'badly',
          did: 'Four brothers held vendor accounts with this American online retailer. According to a federal complaint, they accepted small purchase orders and then shipped and billed something else in bulk: once, instead of a $94 case of disinfectant, 7,000 toothbrushes at $94 each.',
          result: 'That one order was billed at $658,000. The scheme as a whole was put at $19 million. These were allegations at the arrest, and the page reports no verdict.',
          by: 'NBC New York, on the federal complaint',
          kind: 'press',
          url: 'https://www.nbcnewyork.com/news/local/crime-and-courts/four-rockland-county-brothers-arrested-in-19m-fraud-scheme-targeting-amazon-source/2576060/'
        }
      ]
    },

    month_close: {
      about: [
        'When the month ends, Finance has five working days to say what was earned. Bank and ledgers are tied out, stock and half-built pumps are valued, wages and unbilled deliveries are booked. Then actual cost is set against standard cost, and the gap has to be explained, order by order.',
        'The books only know what was typed in. A casing that was scrapped but never booked still counts as stock, and the month looks better than it was. Prices and hiring are then decided on a margin that the next month quietly takes back.'
      ],
      hand: [
        'Lines are ticked off in spreadsheets until the balances agree. A customer payment without an invoice number can take longer than a hundred clean ones.',
        'Goods that arrived without a bill are accrued from receiving notes. Half-built pumps are valued by how far along they are, which somebody has to judge.',
        'Standard cost says what a part should cost. The difference is split into price, quantity, labor and scrap, mostly in one large workbook.',
        'A large gap means phone calls to supervisors who are busy closing their own month. The easy explanation tends to be accepted on day four.',
        'The text is written last, under deadline. It often says what moved and leaves out why.'
      ],
      ai: [
        'It matches what has a clear partner and lists the rest. It does not guess which invoice a round, unnamed payment belongs to.',
        'Every receipt without a bill becomes a proposed accrual at order price. Freight and services that never passed the dock are not in the list.',
        'Variances come broken down within minutes, with a sentence for each. The sentence explains the bookings, and a booking that is missing looks like a saving.',
        'The cost accountant takes the odd ones to the shop floor. Counting what lies in the scrap bin is still done by a person.',
        'How much of a slow part to write off, and whether the figures are true, are the Controller\'s call. The signature goes on the accounts.'
      ],
      example: {
        title: 'A margin four points too good',
        start: 'On Tuesday, December 1, the November close begins. The accounts are due on Monday, December 7. Casing pumps sold for €1,450,000, and their margin, usually about 31%, is heading for 35%.',
        hand: [
          { at: 'Tue Dec 1, 08:00', who: 'fin_ar', spent: 8, text: 'Reconciles the bank accounts line by line.', doc: 'Bank statement' },
          { at: '09:00', who: 'fin_payroll', spent: 4, text: 'Posts wages, night premiums and social charges.', doc: 'Payroll journal' },
          { at: 'Wed Dec 2', who: 'fin_ar', spent: 4, text: 'Clears the open customer accounts.' },
          { at: 'Dec 2 to 3', who: 'fin_cost', spent: 16, text: 'Values stock and half-built pumps, and accrues unbilled receipts.', doc: 'Inventory valuation report' },
          { at: 'Fri Dec 4', who: 'fin_cost', spent: 8, text: 'Calculates variances. Scrap on casings is unusually low.' },
          { at: 'Fri Dec 4', who: 'fin_ar', spent: 4, text: 'Ties out supplier accounts.' },
          { at: 'Mon Dec 7', who: 'fin_cost', spent: 8, text: 'Hears by phone that machining had a good month, and writes "better yield".' },
          { at: 'Mon Dec 7', who: 'fin_head', spent: 8, text: 'Reviews, sets provisions and signs off a 35% margin.', doc: 'Monthly management accounts' },
          { at: 'Mon Dec 14', who: 'fin_cost', text: 'A batch of 38 scrap tags from November arrives for booking.' }
        ],
        ai: [
          { at: 'Tue Dec 1, 07:00', who: 'ai', text: 'Matches bank and subledger lines and proposes accruals from receipts.' },
          { at: '08:00', who: 'fin_ar', spent: 4, text: 'Works through the open items it could not match.', doc: 'Bank statement' },
          { at: '09:00', who: 'fin_payroll', spent: 4, text: 'Posts the payroll journal.', doc: 'Payroll journal' },
          { at: 'Wed Dec 2', who: 'fin_cost', spent: 8, text: 'Checks the accruals and values the half-built pumps.', doc: 'Inventory valuation report' },
          { at: 'Thu Dec 3, 08:00', who: 'ai', text: 'Breaks down the variances and drafts: casing margin up four points on lower scrap.' },
          { at: '09:00', who: 'fin_cost', spent: 6, text: 'Walks to machining. Nothing booked since November 20; 38 scrap tags lie in a box.' },
          { at: 'Fri Dec 4, 08:00', who: 'fin_cost', spent: 8, text: 'Books €58,000 of scrap, reruns the figures and sends Production the report.', doc: 'Production variance report' },
          { at: 'Mon Dec 7, 09:00', who: 'fin_head', spent: 6, text: 'Decides the stock provisions and signs off 31%.', doc: 'Monthly management accounts' }
        ],
        decision: 'The €58,000 goes into November, and the casing margin is reported at 31%. The terminal in machining had failed on November 20 and operators wrote paper tags instead. The draft explanation fitted every booked figure. It was still wrong, because 38 casings in the books were lying in the scrap bin.',
        result: [
          ['Casing margin reported', '35%', '31%'],
          ['Scrap lands in', 'December', 'November']
        ]
      },
      wrong: [
        { what: 'Half-built stock carries more labor and overhead than the work done so far.', seen: 'At year end, when the auditor tests how far along the open orders really are.', then: 'The stock is written down, earlier months are restated, and the method gets a second reviewer.' },
        { what: 'A delivery is in stock but neither billed nor accrued.', seen: 'Margin is high this month and low the next, when the invoice lands.', then: 'Receipts without invoices are listed on day one of every close and cleared one by one.' }
      ],
      words: [
        ['Standard cost', 'What a part or pump should cost, fixed in advance for the year.'],
        ['Variance', 'The difference between what something should have cost and what it did.'],
        ['Accrual', 'A cost put into the month that caused it, before any bill arrives.'],
        ['Work in progress', 'Pumps and parts that are started and not yet finished.'],
        ['Provision', 'A write-down booked in advance for stock that may never sell.']
      ],
      real: [
        {
          who: 'IEC Electronics',
          year: '2012 to 2013',
          went: 'badly',
          did: 'A subsidiary of this American contract manufacturer put far too much labor and overhead into its work in progress: up to thirteen weeks of it, where about one and a half fitted. Monthly reviewers missed it.',
          result: 'Cost of goods was understated and profit overstated, and the company restated. At one quarter end alone, $104,000 of labor and $265,000 of overhead were added that should not have been.',
          by: 'US Securities and Exchange Commission, order of 2016, which the respondents neither admitted nor denied',
          kind: 'regulator',
          url: 'https://www.sec.gov/files/litigation/admin/2016/34-78017.pdf'
        }
      ]
    },

    hourly_hiring: {
      about: [
        'A shift supervisor is short of assemblers: somebody left, or an order book needs a second line. HR writes the advert, screens, fits interviews and a trial shift around the shift plan, and turns the choice into a contract, a payroll form and a safety training date.',
        'A good assembler has other offers within days. Until the post is filled, others work overtime or pumps wait half built on the floor. And a hire who leaves in the first week costs the whole round again, plus the training hours already spent.'
      ],
      hand: [
        'The advert is copied from the last round. It often names a shift and a wage grade and says nothing about how to reach the gate.',
        'Forty applications, many without a resume worth the name. Phone screening happens when candidates are at their current jobs and do not answer.',
        'Trial shifts need a supervisor on that shift with time to watch. Each change of date is three more emails.',
        'The supervisor\'s verdict arrives as a remark in the corridor. HR has to draw out what was actually seen at the bench.',
        'Pay grade, night premium and bank details go to payroll. Safety training must be booked before the first day, or the new starter may not touch a tool.'
      ],
      ai: [
        'Applicants answer by chat on the bus or at midnight. The questions are only the ones HR has approved, the same for everybody.',
        'It ranks against stated needs: shift, forklift license, experience with torque tools. It knows nothing about a need that nobody wrote down.',
        'Free slots come from the shift plan, so booking takes a few messages. A candidate with an unusual question is handed to HR.',
        'Whether somebody reads a drawing, keeps their bench in order and asks before guessing shows only at the bench. The supervisor decides.',
        'HR reads who was ranked low and why. A rule such as "has a car" would sort people by money, and no software may add it on its own.'
      ],
      example: {
        title: 'The last bus leaves at 21:40',
        start: 'On Monday, September 14, a shift supervisor asks for an assembler for the late shift, 14:00 to 22:00, from October 5. Imre Vasko applies. Of the last five late shift hires, three left in their first week.',
        hand: [
          { at: 'Mon Sep 14, 09:00', who: 'fin_hr', spent: 1.5, text: 'Writes and posts the advert.', doc: 'Hiring requisition' },
          { at: 'Mon Sep 21', who: 'fin_hr', spent: 3.5, text: 'Reads 40 applications and phones twelve people.' },
          { at: 'Tue Sep 22', who: 'fin_hr', spent: 1.5, text: 'Trades emails to fix interviews and trial shifts.', doc: 'Candidate shortlist' },
          { at: 'Mon Sep 28, 14:00', who: 'prod_supervisor', spent: 1.5, text: 'Interviews Imre and watches part of a trial shift. Is satisfied with both.' },
          { at: 'Tue Sep 29, 10:00', who: 'fin_hr', spent: 0.25, text: 'Collects the verdict: hire.' },
          { at: 'Wed Sep 30, 10:00', who: 'fin_hr', spent: 0.75, text: 'Sends offer, payroll form and safety plan.', doc: 'New starter payroll form' },
          { at: 'Mon Oct 5', who: 'fin_hr', text: 'Imre starts, and takes a taxi home.' },
          { at: 'Fri Oct 9', who: 'prod_supervisor', text: 'Imre hands in the badge: the taxi costs too much.' }
        ],
        ai: [
          { at: 'Mon Sep 14, 09:00', who: 'ai', text: 'Drafts the advert and starts answering applicants by chat.', doc: 'Hiring requisition' },
          { at: 'Thu Sep 17, 09:00', who: 'fin_hr', spent: 0.5, text: 'Checks the ranking. Imre is first: assembly experience, any shift.', doc: 'Candidate shortlist' },
          { at: '09:30', who: 'ai', text: 'Books a trial shift for Wednesday. Imre asks whether it may end at 21:30.' },
          { at: '10:00', who: 'fin_hr', spent: 0.5, text: 'Phones. Imre has no car, and the last bus leaves at 21:40.' },
          { at: 'Wed Sep 23, 14:00', who: 'prod_supervisor', spent: 1.5, text: 'Interviews and watches the trial. Wants Imre.' },
          { at: 'Thu Sep 24, 09:00', who: 'prod_supervisor', spent: 0.5, text: 'Agrees 13:30 to 21:30 for this post, with the handover moved.' },
          { at: 'Fri Sep 25, 09:00', who: 'fin_hr', spent: 1, text: 'Sends the offer for approval, then contract, payroll form and safety plan.', doc: 'Offer approval' }
        ],
        decision: 'Imre is hired for 13:30 to 21:30, ten minutes before the bus. The supervisor accepts that Imre leaves before the night crew arrives, and moves this handover to 21:15. HR will not screen for car owners: that would drop good assemblers for being short of money, and the fault lies in the timetable, not in them.',
        result: [
          ['Offer made', 'September 30', 'September 25'],
          ['After the first week', 'gone, post open again', 'still there']
        ]
      },
      wrong: [
        { what: 'New hires vanish in the first week, and the reason is never asked.', seen: 'The same post is advertised again a month later.', then: 'HR calls the leavers. Shift end, bus, boots that hurt: often something cheap to change.' },
        { what: 'A screening rule quietly shuts out one group.', seen: 'The people ranked low have something in common that the job does not require.', then: 'HR compares who passes with who applied and drops the rule unless the work really needs it.' }
      ],
      words: [
        ['Trial shift', 'A paid or agreed spell at the bench where the supervisor watches the candidate work.'],
        ['Handover', 'The minutes when one shift tells the next what is half done.'],
        ['Night premium', 'Extra pay for hours worked late in the evening or at night.'],
        ['Safety induction', 'The training a new starter must pass before working on the floor.']
      ],
      real: [
        {
          who: 'Dial Corporation',
          year: '2006',
          went: 'badly',
          did: 'This American company screened applicants for its sausage plant with a seven-minute strength test: carrying 35-pound weights and lifting them to set heights. It said the test would reduce injuries.',
          result: 'Over 95% of men passed and fewer than 40% of women. An appeals court found the test harder than the job and upheld an award of about $3.3 million to 52 rejected women.',
          by: 'US Equal Employment Opportunity Commission, press release of November 2006',
          kind: 'court',
          url: 'https://www.eeoc.gov/newsroom/appeals-court-upholds-eeoc-sex-discrimination-claim-against-dial'
        }
      ]
    },

    ops_review: {
      about: [
        'Once a month the leadership team sits down with one pack: what was built and shipped, what was late, what was scrapped, who got hurt, what the machines cost in downtime. Each department sends its own numbers. A business analyst has to make them agree, say what moved and put the decisions on the table.',
        'The meeting acts on what the pack shows. A figure that is defined in the convenient way gets no action, because nothing looks wrong. And when two departments bring two numbers for the same thing, the hour goes into arithmetic.'
      ],
      hand: [
        'The request goes out on day one. The answers come in five formats, the last one after two reminders.',
        'The same word can mean two things: scrap by piece in one sheet, by value in another. The analyst has to know which is which.',
        'Differences are chased by phone. Often both figures are right, one counted by ship date and one by booking date.',
        'Charts are rebuilt by hand every month. The commentary is written around what department heads are willing to say.',
        'Each leader comments on a different draft. Versions cross, and the final file is closed late on the evening before the meeting.'
      ],
      ai: [
        'Every figure carries its source and the time it was pulled. A field that is overwritten in the ERP shows only its latest value.',
        'It finds figures that disagree. Two that agree because they rest on the same wrong definition pass without a mark.',
        'The first draft says what moved since last month. The reasons it offers stay guesses until a department head who saw the month bears them out.',
        'The analyst asks the plant what happened, and looks for good news that does not fit the other pages.',
        'What gets a name, a date and money is decided in the room. So is how a measure is defined, which no software may change on its own.'
      ],
      example: {
        title: '96% on time, by the second promise',
        start: 'On Monday, November 2, the analyst starts the October pack for the meeting on Thursday, November 12. Deliveries look excellent: 204 of 212 order lines on time, or 96%. Customer complaints about late pumps have doubled.',
        hand: [
          { at: 'Mon Nov 2, 09:00', who: 'exec_strategy', spent: 1, text: 'Emails each department for figures and comments.', doc: 'Performance data request' },
          { at: 'Wed Nov 4', who: 'prod_head', spent: 3, text: 'Sends output, scrap, downtime and 96% on time.', doc: 'Plant performance report' },
          { at: 'Thu Nov 5', who: 'exec_ea', spent: 2, text: 'Chases the figures still missing.', doc: 'Missing figures reminder' },
          { at: 'Thu Nov 5', who: 'qa_head', spent: 2, text: 'Sends defects and complaints.', doc: 'Quality scorecard' },
          { at: 'Fri Nov 6', who: 'exec_strategy', spent: 6, text: 'Reconciles scrap and shipments between the sheets.' },
          { at: 'Mon Nov 9', who: 'exec_strategy', spent: 8, text: 'Builds charts and writes: delivery strong for the fourth month.', doc: 'Draft operations review pack' },
          { at: 'Wed Nov 11', who: 'exec_cos', spent: 2, text: 'Merges comments and sends the pack.', doc: 'Operations review pack' }
        ],
        ai: [
          { at: 'Mon Nov 2, 06:00', who: 'ai', text: 'Pulls all figures with their sources and flags two scrap totals that differ.' },
          { at: '06:05', who: 'ai', text: 'Drafts charts and commentary: on-time delivery 96%, fourth strong month.' },
          { at: 'Tue Nov 3, 09:00', who: 'exec_strategy', spent: 3.5, text: 'Sets 96% against the complaints. In the change log, 61 promise dates were moved.', doc: 'Draft operations review pack' },
          { at: 'Wed Nov 4, 10:00', who: 'prod_head', spent: 1, text: 'Confirms: when a casting is late, the order gets a new date. 151 lines met the first one.' },
          { at: '13:00', who: 'qa_head', spent: 0.5, text: 'Matches the complaints to re-promised orders.', doc: 'Quality scorecard' },
          { at: 'Mon Nov 9, 10:00', who: 'exec_cos', spent: 2, text: 'Puts 71% against the first promise on page one, 96% beside it.', doc: 'Operations review pack' },
          { at: 'Thu Nov 12, 09:00', who: 'ceo', spent: 2, text: 'Decides: the first date is kept in the ERP, and castings get a weekly review.' }
        ],
        decision: 'Page one shows 71% against the date first promised, with 96% beside it under its real name. Of 212 lines, 151 met the first date and 53 more met only a later one. The new date is useful for planning the dock. The customer had planned around the old one.',
        result: [
          ['On time, as reported', '96%', '71% and 96%'],
          ['Pack ready', 'Wednesday, November 11', 'Monday, November 9']
        ]
      },
      wrong: [
        { what: 'A measure improves because somebody changed what is counted.', seen: 'It disagrees with what customers or the shop floor say.', then: 'The definition is written under the chart, and a change to it needs the meeting\'s approval.' },
        { what: 'The pack reports last month and decides nothing.', seen: 'The same red line returns three meetings in a row.', then: 'Each red figure gets one owner and one date, shown on the first page next month.' }
      ],
      words: [
        ['On-time delivery', 'The share of order lines shipped by the promised date.'],
        ['Order line', 'One item on an order, with its own quantity and date.'],
        ['Scrap', 'Parts thrown away because they cannot be made good.'],
        ['Downtime', 'Hours in which a machine should have run and did not.']
      ],
      real: [
        {
          who: 'US veterans health system in Phoenix',
          year: '2014',
          went: 'badly',
          did: 'This public health system reported how long new patients waited for a first appointment. Inspectors found, among other tricks, that schedulers entered the next free slot as the date the patient had wanted.',
          result: 'For 226 sampled veterans the reported wait averaged 24 days. The inspectors found 115 days.',
          by: 'VA Office of Inspector General, interim report of May 2014',
          kind: 'audit',
          url: 'https://www.kff.org/wp-content/uploads/sites/2/2014/05/vaoig-14-02603-178.pdf'
        },
        {
          who: 'G&W Products',
          year: '2019',
          went: 'well',
          did: 'This American contract metalworking firm pulled data out of its production system into Excel to build reports, often too late to act on. It added an analytics tool that builds them from the live data.',
          result: 'The vendor reports 8 man-hours a week saved on report preparation.',
          by: 'Rockwell Automation, which sells the software, in its case study',
          kind: 'vendor',
          url: 'https://www.rockwellautomation.com/content/plex/global/en/case-studies/10100-g-w-products.html'
        }
      ]
    },

    capex: {
      about: [
        'A department wants a machine, a test loop or a new bay that costs more than it may spend. The request has to show the need, compare suppliers, work out what comes back and in how many years, and reach the investment committee before the best quote runs out.',
        'The money is spent once and the machine stays for fifteen years. Payback sheets are written by people who already want the machine, on assumptions nobody has stood next to. A weak case can pass while a sound one waits in a round of questions.'
      ],
      hand: [
        'The form asks for a need and a rough cost. "Machining is at capacity" is often the whole argument.',
        'Three suppliers quote three different things unless one specification holds them to the same work. Delivery times and what is excluded matter as much as price.',
        'The analyst multiplies hours saved by an hourly rate. Where the hours come from, booked jobs or the machine\'s own counter, decides the answer.',
        'Finance asks about volume, downtime and residual value, one email at a time. Each round takes days, and quotes often hold only 60 days.',
        'The committee gets one slot per case. It can say yes, no or come back, and the reasons should be written down for the review a year later.'
      ],
      ai: [
        'It puts the quotes side by side, with exclusions and running cost. A promise made on the phone is not in them.',
        'Payback comes from booked hours, scrap records and subcontractor bills. A booked hour says a job was on the machine, not that it was cutting.',
        'It drafts the case and marks assumptions with thin evidence. Marking one does not test it.',
        'Somebody stands at the machine with a stopwatch or reads its counter, and asks a site that already runs the new one what went wrong.',
        'CFO and CEO weigh cash, risk and what else the money could do. Their names go under the approval.'
      ],
      example: {
        title: 'The machine that was full, on paper',
        start: 'On Monday, October 5, the Director of Manufacturing asks for a second five-axis machining center at €640,000. The first one is booked 15 of 16 hours a day, so a subcontractor machines impellers for €210,000 a year. In the house the same work would cost about €80,000.',
        hand: [
          { at: 'Mon Oct 5, 09:00', who: 'prod_head', spent: 1, text: 'Fills in the form: machine at capacity.', doc: 'Capital expenditure request' },
          { at: 'Mon Oct 12', who: 'sc_buyer_sr', spent: 4, text: 'Writes the specification and compares three offers.', doc: 'Machine quote summary' },
          { at: 'Wed Oct 14', who: 'exec_strategy', spent: 3, text: 'Models payback: €640,000 over €130,000 a year saved, almost five years.' },
          { at: 'Mon Oct 19', who: 'exec_strategy', spent: 4, text: 'Writes the case and answers two rounds of questions from Finance.', doc: 'Investment business case' },
          { at: 'Wed Oct 21, 14:00', who: 'cfo', spent: 1, text: 'Reads it and accepts the booked hours as proof.', doc: 'Investment business case' },
          { at: 'Thu Oct 22, 10:00', who: 'ceo', spent: 1, text: 'The committee approves €640,000.', doc: 'Capital approval' }
        ],
        ai: [
          { at: 'Mon Oct 5, 09:00', who: 'prod_head', spent: 0.5, text: 'Describes the need and uploads the three offers.', doc: 'Capital expenditure request' },
          { at: '09:40', who: 'ai', text: 'Drafts the case: payback almost five years. Marks that capacity rests on booked hours.' },
          { at: 'Tue Oct 6, 09:00', who: 'exec_strategy', spent: 1, text: 'Reads the draft and takes up that mark first.' },
          { at: 'Wed Oct 7, 06:00', who: 'exec_strategy', spent: 1.5, text: 'Reads the spindle counter: eight hours of cutting a day, five of setting tools.' },
          { at: '06:00', who: 'prod_head', spent: 1.5, text: 'Watches the operator measure each tool inside the machine. A presetter would do it outside.' },
          { at: 'Wed Oct 21, 14:00', who: 'cfo', spent: 0.75, text: 'Compares €640,000 with €85,000 for a presetter and spare fixtures.', doc: 'Investment business case' },
          { at: 'Thu Oct 22, 10:00', who: 'ceo', spent: 0.75, text: 'The committee approves €85,000 and sets a review for April.', doc: 'Capital approval' }
        ],
        decision: 'The second machine is turned down for now. Setting tools outside should free about three hours a day, some 690 a year, and the subcontracted impellers need 600. A second machine would also cover a spindle failure, but that risk is nine working days and €11,500, which the subcontractor can bridge.',
        result: [
          ['Approved', '€640,000', '€85,000'],
          ['Payback on €130,000 saved a year', 'almost 5 years', 'about 8 months']
        ]
      },
      wrong: [
        { what: 'The volume or the running hours in the case never arrive.', seen: 'A year later the new machine stands idle on the second shift.', then: 'A review compares promise with fact, and the next case must show measured hours.' },
        { what: 'The approval comes after the quote has expired.', seen: 'The supplier sends a higher price and a later delivery slot.', then: 'The case goes round again. Some teams then ask for the money before the case is ready.' }
      ],
      words: [
        ['Payback', 'The years until the savings have repaid what was spent.'],
        ['Machining center', 'A computer-controlled machine that mills and drills a part, changing tools itself.'],
        ['Presetter', 'A bench device that measures a cutting tool before it goes into the machine.'],
        ['Fixture', 'The clamp that holds a part in exactly the right place while it is cut.']
      ],
      real: [
        {
          who: 'US Postal Service',
          year: '2010',
          went: 'badly',
          did: 'This public postal operator approved 100 large machines that sort flat mail into delivery order. It deployed them although tests showed major shortfalls, and kept reporting a projected gain of at least $872 million.',
          result: 'Its inspector general recalculated with actual machine performance: a value of $215 million, or minus $311 million without savings it thought questionable. Management disputed parts of this.',
          by: 'USPS Office of Inspector General, audit report DA-AR-10-007',
          kind: 'audit',
          url: 'https://www.uspsoig.gov/sites/default/files/reports/2023-01/DA-AR-10-007.pdf'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
