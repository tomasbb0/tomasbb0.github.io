/* The workflows of Tidewell Logistics (logistics) in depth: what happens in each step, one invented case from start
   to finish, what goes wrong, the words, and documented cases of real organizations.
   js/ui/workflows.js loads this file when the first workflow of the company is opened.
   Format and rules: handoff/cases/WRITING.md. Sources of the real cases: handoff/cases/SOURCES-logistics.md.
   Check: node tools/test-cases.js logistics */
(function (root) {
  root.ORGSIM_CASES = root.ORGSIM_CASES || {};
  root.ORGSIM_CASES['logistics'] = {
    dock_appointment: {
      about: [
        'A carrier with freight for Tidewell may not just turn up. It asks for a time, and the shipping and receiving clerk answers with a date, a window, a door and a reference number. Behind that one line stand three questions: is a door free, are the goods expected or picked, and will anybody be there to unload?',
        'A booking is a promise about minutes. A palletized truck leaves the door in well under an hour; the same goods stacked loose on the floor can hold it all morning. When the slot is wrong, every driver behind waits, and waiting time ends up on an invoice.'
      ],
      hand: [
        'Many requests carry the carrier\'s own load number and no purchase order. The clerk then searches by shipper, date and pallet count, and two loads from one shipper on one day look alike.',
        'A free square in the calendar is not yet a slot. It has to be long enough, at a door that fits the trailer, and close to the lane where these goods go next.',
        'An outbound load has to be picked before the truck arrives, and an inbound one needs people to unload it. The shift plan lives with the supervisor, the shipper\'s notice in a mailbox.',
        'It is only a proposal until the carrier says yes. An unanswered email blocks it for everybody else.',
        'One truck two hours late means phoning the trucks behind it. Most of the day\'s rebooking happens after 14:00, when the desk also has tomorrow to plan.'
      ],
      ai: [
        'Portal bookings arrive with the fields filled in. Emails and calls do not, so the agent matches them itself and asks back when two loads fit.',
        'It offers only slots where the door, the people on shift and the stock all fit. A shift plan that nobody updated gives a wrong offer.',
        'Live positions show the delay before the driver rings. The agent may shift a booking inside free capacity; it may not push another carrier\'s truck off a door to make room.',
        'Someone has to choose who waits when two trucks want one door. The supervisor knows which customer\'s line stops tomorrow and which driver is nearly out of legal driving hours.'
      ],
      example: {
        title: 'Twenty-four pallets that were not pallets',
        start: 'On Tuesday, November 10, Arvenco Transport asks to bring a load for the shipper Aldwin on Thursday at 07:00: 24 pallets, says the email. That is 45 minutes on a door. Aldwin\'s own notice, sent that morning as a PDF, says something else: 1,140 loose cartons, stacked on the trailer floor.',
        hand: [
          { at: 'Tue Nov 10, 09:10', who: 'sh_carrier', text: 'Emails the request: 24 pallets, Thursday at 07:00.', doc: 'Dock appointment request' },
          { at: '09:40', who: 'dock_clerk', spent: 2, text: 'Reads the email and finds the load under Aldwin in the system.' },
          { at: '09:42', who: 'dock_clerk', spent: 2, text: 'Finds door 3 free from 07:00 to 07:45.' },
          { at: '09:44', who: 'dock_clerk', spent: 2, text: 'Checks the order: 24 pallets expected. The notice in the mailbox is still unread.' },
          { at: '09:46', who: 'dock_clerk', spent: 2, text: 'Confirms Thursday 07:00, door 3, with a reference number.', doc: 'Dock appointment confirmation' },
          { at: 'Wed Nov 11, 15:20', who: 'dock_clerk', spent: 4, text: 'Keys in the notice, sees loose cartons, phones Arvenco and moves the truck to 10:00, door 5.', doc: 'Dock appointment confirmation' }
        ],
        ai: [
          { at: 'Tue Nov 10, 09:10', who: 'sh_carrier', text: 'Emails the request: 24 pallets, Thursday at 07:00.', doc: 'Dock appointment request' },
          { at: '09:11', who: 'ai', text: 'Matches it to Aldwin\'s notice: 1,140 loose cartons, about three hours of work for two people.' },
          { at: '09:12', who: 'ai', text: 'Offers 10:00 on door 5, because only one unloader is spare at 07:00.' },
          { at: '09:30', who: 'sh_carrier', text: 'Declines: the driver has a second run at 08:30.' },
          { at: '09:45', who: 'dock_supervisor', spent: 3, text: 'Offers a swap instead: drop the full trailer at 07:00, leave with last week\'s empty one. Arvenco accepts.' }
        ],
        decision: 'The full trailer is parked at 07:00 and goes onto door 5 at 10:00, when two people are free. The driver keeps the second run, and no waiting time starts because nobody is waiting. The agent could only offer free slots; swapping trailers is a deal between two companies, and the supervisor made it.',
        result: [
          ['Real unloading time known', 'the next afternoon', 'after one minute'],
          ['What Arvenco hears', 'a late change', 'a way out at once']
        ]
      },
      wrong: [
        { what: 'The carrier books the portal\'s standard 45 minutes for a floor-loaded container.', seen: 'At 09:00 the door is still full and two drivers stand at the gatehouse.', then: 'The supervisor reshuffles the morning, and load type becomes a required field for that shipper.' },
        { what: 'Carriers book early slots just in case and do not come.', seen: 'Doors stand empty at 07:00 while the daily dock schedule shows them as full.', then: 'No-shows are counted by carrier. One that keeps missing loses the right to book itself.' },
        { what: 'The agent moves a late truck into a slot that suits the calendar and not the goods.', seen: 'The cross-dock cartons on it miss the evening departure.', then: 'Loads with a connecting truck are marked, and only the supervisor may move them.' }
      ],
      words: [
        ['Dock door', 'One of the openings in the warehouse wall where a trailer backs up.'],
        ['Floor-loaded', 'Cartons stacked directly on the trailer floor, unloaded by hand one at a time.'],
        ['Drop trailer', 'The driver leaves the trailer behind and drives off without waiting for unloading.'],
        ['No-show', 'A booked truck that never arrives and does not cancel.']
      ],
      real: [
        {
          who: 'C.H. Robinson',
          year: '2024',
          went: 'well',
          did: 'This American freight broker lets software with AI book pickup and delivery appointments by itself, choosing the time from transit data, facility data such as peak waiting times, and the hours that carriers prefer.',
          result: 'An appointment is done in less than two minutes, the company says, and at that date the service ran for 2,545 customers at more than 25,000 facilities.',
          by: 'C.H. Robinson, reported by Logistics Management in February 2024',
          kind: 'company',
          url: 'https://www.logisticsmgmt.com/article/c.h_robinson_introduces_new_touchless_appointments_technology_offering/Logistics'
        }
      ]
    },

    gate_yard: {
      about: [
        'Every truck stops at the gatehouse, booked or not. The gatehouse clerk has to know who is driving, what the trailer holds and whether its seal is the one the paperwork names. Then the truck gets a door or a parking slot, and the time starts to count.',
        'The gate is where freight changes hands without anybody seeing it. A wrong seal let through can turn into a shortage that Tidewell cannot push back to anyone. And a trailer that nobody remembers keeps collecting waiting charges in slot 14.'
      ],
      hand: [
        'Three checks at a cab window, often with a queue behind. A seal number is six or seven digits on a small plastic tag at the back of the trailer, so somebody walks there.',
        'The log is a sheet or a spreadsheet. A trailer number copied wrong and the trailer cannot be found again.',
        'The marshal may be out in the yard with engine noise around. Until the answer comes, the truck stands in the gate lane and blocks the next one.',
        'The walk takes most of an hour and is stale when it ends. Empty trailers and full ones look the same from outside.',
        'Free time at Tidewell is two hours from the booked time, then €45 for every started hour. The first to notice is often the carrier, on an invoice.',
        'Times written from memory lose against a driver\'s stamped note. The ten minutes per visit include a share of the yard walks and the chasing.'
      ],
      ai: [
        'Cameras read the plate, the trailer number and the seal while the truck is still rolling up. Mud, frost or a tag turned backwards leaves a blank, and then the clerk walks.',
        'The driver gets the door by text and drives straight there. A driver without the carrier\'s number on file, or without signal, still comes to the window.',
        'Moves are ordered by dwell time and by which load leaves next. The alert comes before the free time runs out, while something can still be done.',
        'A seal that does not match says nothing about why. The clerk asks, looks at the papers and calls the supervisor, because letting the trailer in settles who answers for the contents.',
        'Nothing on the screen can see a driver behind a trailer or a wheel without a chock. The marshal gives no start signal before looking.'
      ],
      example: {
        title: 'Seal 0051977, paper says 0048213',
        start: 'On Wednesday, November 18, at 13:40, Jorit Aalders of Arvenco Transport pulls up with 30 pallets of kettles and irons for Aldwin, booked for 14:00. The bill of lading names seal 0048213. The tag on the trailer reads 0051977. Somewhere on the road, that trailer was opened.',
        hand: [
          { at: 'Wed Nov 18, 13:40', who: 'sh_driver', text: 'Hands the papers through the window.', doc: 'Inbound bill of lading' },
          { at: '13:41', who: 'dock_gate', spent: 3, text: 'Checks ID and booking, walks round to the seal and finds another number.' },
          { at: '13:45', who: 'dock_gate', spent: 1, text: 'Writes the times into the gate log. Jorit says customs officers stopped the truck.' },
          { at: '13:48', who: 'dock_gate', spent: 2, text: 'Radios the marshal and sends the truck to parking slot 14.', doc: 'Gate pass' },
          { at: '14:35', who: 'dock_supervisor', spent: 2, text: 'Back from the yard, asks for proof. Jorit digs out the inspection slip: new seal 0051977.' },
          { at: '16:10', who: 'dock_gate', spent: 2, text: 'Logs departure and waiting time: ten minutes past the free two hours.' }
        ],
        ai: [
          { at: 'Wed Nov 18, 13:40', who: 'ai', text: 'Reads plate, trailer and seal, finds the mismatch and alerts the gatehouse and the supervisor, with a photo.' },
          { at: '13:41', who: 'dock_gate', spent: 2, text: 'Looks at the tag, asks Jorit why and photographs the inspection slip from the cab.' },
          { at: '13:46', who: 'dock_supervisor', spent: 1, text: 'Compares slip and tag, releases door 4 and orders a full count before anyone signs.' },
          { at: '13:47', who: 'ai', text: 'Texts Jorit the door and records the time in.', doc: 'Gate pass' },
          { at: '15:20', who: 'ai', text: 'Reads the plate at the exit and closes the visit inside the free time.' }
        ],
        decision: 'The load is taken in. The slip carries the number on the tag, the officers\' stamp and the time of the stop. That explains the seal but not the contents, so the pallets are counted before the receipt is signed, and Aldwin is told. Without the slip, the doors would have stayed shut.',
        result: [
          ['Driver leaves', '16:10', '15:20'],
          ['Waiting charge', '€45', 'none']
        ]
      },
      wrong: [
        { what: 'A trailer is parked and forgotten over a weekend.', seen: 'On Monday the yard check report shows 60 hours, or the carrier\'s invoice does.', then: 'The head of the dock checks the gate times and accepts or refuses the charge. The trailer is emptied first.' },
        { what: 'The camera reads an O as a zero and matches the truck to nothing.', seen: 'A booked driver is treated as a walk-in and waits at the window.', then: 'The clerk corrects the number by hand, and the plate is added to that carrier\'s record.' },
        { what: 'A trailer is pulled off a door while somebody is still working in it.', seen: 'A shout, a forklift with its wheels over the gap, sometimes an injury.', then: 'The marshal keeps the driver\'s keys until the dock worker has given the door back.' }
      ],
      words: [
        ['Seal', 'A numbered tag that locks the trailer doors and breaks when they are opened.'],
        ['Detention', 'The fee a carrier charges when a truck or trailer is held past its free time.'],
        ['Dwell time', 'How long a truck or trailer stays on the site, from gate in to gate out.'],
        ['Walk-in', 'A truck that arrives without a booking.']
      ],
      real: [
        {
          who: 'Packer Avenue Marine Terminal',
          year: 'undated',
          went: 'well',
          did: 'This container terminal in the Port of Philadelphia replaced paper checks at its gate with cameras that read trucks and containers and compare them with the work orders. Staff handle the exceptions from a control room.',
          result: 'Transaction times fell from 10 minutes to as little as two minutes and 30 seconds, says the general manager of the company that operates it.',
          by: 'ABB, the supplier of the gate system, quoting the operator',
          kind: 'vendor',
          url: 'https://new.abb.com/news/detail/130845/transforming-terminal-operations-by-embracing-technology'
        },
        {
          who: 'Osprey Foods',
          year: '2023 to 2025',
          went: 'badly',
          did: 'At this British food wholesaler, the traffic light that told drivers when they may leave the loading dock had been broken for weeks. It stayed green, and a truck drove off with a worker still loading it.',
          result: 'The worker fell into the gap and lost a leg. The company pleaded guilty and was fined £66,000 in June 2025.',
          by: 'Fleet News, on the prosecution by the British Health and Safety Executive',
          kind: 'press',
          url: 'https://www.fleetnews.co.uk/news/worker-has-leg-amputated-after-being-injured-loading-a-lorry'
        }
      ]
    },

    receiving: {
      about: [
        'A booked truck backs onto a receiving door with another company\'s goods. A dock worker unloads, the shipping and receiving clerk books the receipt, and a forklift operator takes each pallet to a rack. In between, somebody has to say what arrived, how much of it and in what state.',
        'The signature at the door counts for more than it seems. A receipt signed clean says that Tidewell got everything in good order. Whatever turns up missing later is hard to send back to the shipper or the carrier, and easy to charge to the warehouse.'
      ],
      hand: [
        'The bill of lading usually counts pallets, not cases. Twenty-six on paper and twenty-six on the floor looks finished.',
        'The labels often face inward, so the worker walks round each pallet with the printed notice. Lot and best-before date are the small print that gets skipped when the driver is waiting.',
        'A shortage written down before the driver leaves is evidence. The same shortage found tomorrow is an argument, and photos without a time help little.',
        'The clerk types what the worker ticked, often after the truck has left. A wrong digit in a lot number stays hidden until a recall asks where that lot is.',
        'The operator picks a free slot near where similar goods stand. One scan of the wrong rack label, and the pallet exists in the system and nowhere else.'
      ],
      ai: [
        'The notice arrives as an email, a PDF or a spreadsheet. The agent turns it into lines and asks the shipper about gaps; it cannot know what was really loaded.',
        'The camera reads what a label says and sees what faces it. A pallet with a full label and a gap inside passes.',
        'The system proposes a slot from how fast the item moves, its size and its expiry date. It posts only what matches; a mismatch is held for a person.',
        'With the reading done by cameras, the worker has time to look: crushed corners, wet cardboard, a leaning stack. Refusing or quarantining a pallet is a person\'s call, since someone must defend it to the driver.',
        'The scan at the rack stays. It is the only proof that the pallet went where the system sent it.'
      ],
      example: {
        title: 'A full label on a hollow pallet',
        start: 'On Monday, November 23, at 07:00, a sealed trailer backs onto door 2 with 26 pallets of coffee for the shipper Roquelle. Each label says 80 cases. On pallet 17, eight cases are missing from the middle of the stack, where no label and no camera can see.',
        hand: [
          { at: 'Mon Nov 23, 07:00', who: 'dock_worker', spent: 0.75, text: 'Breaks the intact seal and unloads 26 pallets. The count matches the bill of lading.' },
          { at: '07:50', who: 'dock_worker', spent: 0.5, text: 'Checks every label against the printed notice. All 26 say what they should.' },
          { at: '08:25', who: 'dock_worker', spent: 0.25, text: 'Photographs one torn wrap. Nothing else to report.' },
          { at: '08:45', who: 'dock_clerk', spent: 0.5, text: 'Signs clean, keys in 2,080 cases and prints labels.', doc: 'Signed delivery receipt' },
          { at: '09:20', who: 'wh_forklift', spent: 0.5, text: 'Takes all 26 pallets to the rack and scans them in.' },
          { at: 'Wed Dec 9, 11:00', who: 'wh_forklift', text: 'Brings pallet 17 down to a pick face. The wrap comes off round a hole of eight cases.' }
        ],
        ai: [
          { at: 'Sun Nov 22, 18:00', who: 'ai', text: 'Turns Roquelle\'s spreadsheet into a shipping notice: 26 pallets, 80 cases each.', doc: 'Advance shipping notice' },
          { at: 'Mon Nov 23, 07:00', who: 'dock_worker', spent: 0.75, text: 'Unloads while the door camera reads and ticks off each label, pallet 17 included.' },
          { at: '07:50', who: 'dock_worker', spent: 0.25, text: 'Sees the top cases of pallet 17 dip in the middle, opens the wrap and counts 72.', doc: 'Receiving discrepancy report' },
          { at: '08:05', who: 'dock_clerk', spent: 0.1, text: 'Notes eight cases short on the receipt, has the driver sign it and tells Roquelle.', doc: 'Signed delivery receipt' },
          { at: '08:10', who: 'wh_forklift', spent: 0.5, text: 'Drives the pallets to the chosen slots and scans each one.' }
        ],
        decision: 'The worker opens a sound-looking pallet because of a sagging top layer, and the clerk receives 2,072 cases, not 2,080. The seal was intact, so the cases were never loaded and the carrier owes nothing. The eight cases, €576, are a matter between Roquelle and its own packing line.',
        result: [
          ['Shortage found', '16 days later', 'at the door'],
          ['Who bears the €576', 'Tidewell', 'Roquelle']
        ]
      },
      wrong: [
        { what: 'Two lots arrive mixed on one pallet and are booked as one.', seen: 'A recall names a lot that the system says Tidewell never received.', then: 'The inventory controller has the whole item checked by hand, and the shipper is billed or bills.' },
        { what: 'A supplier changes the layout of its email and the agent reads the quantity column wrong.', seen: 'At the door every pallet shows as a mismatch.', then: 'The clerk receives against the original document, and that shipper\'s notices are checked by hand for a while.' },
        { what: 'Workers wave through whatever the camera ticks.', seen: 'Damage surfaces at the packing bench instead of at the door.', then: 'The dock supervisor has a few pallets per shift opened, whatever the screen says.' }
      ],
      words: [
        ['Advance shipping notice', 'What the shipper says is coming, sent before the truck gets there.'],
        ['Putaway', 'Taking a received pallet to the rack location where it will stay.'],
        ['Best-before date', 'The day up to which the maker promises the quality of the goods.'],
        ['Quarantine', 'Goods set apart and blocked until somebody decides what happens to them.']
      ],
      real: [
        {
          who: 'The Department of Health & Social Care',
          year: '2022',
          went: 'badly',
          did: 'This British health ministry bought protective equipment in haste during the pandemic. Auditors found no single system following stock from order to shelf.',
          result: 'In 21 of 36 contracts, ordered and received quantities differed by over 1%: 14 showed 107 million items fewer, seven showed 13 million more. Double counting and stock still with suppliers explain part of it.',
          by: 'National Audit Office, investigation published in March 2022',
          kind: 'audit',
          url: 'https://www.nao.org.uk/press-releases/investigation-into-the-management-of-ppe-contracts'
        }
      ]
    },

    picking: {
      about: [
        'Orders from the shippers\' stores and customers drop into the warehouse system all day, and every carrier has its cut-off, the latest time for freight to be on the truck. The warehouse shift supervisor decides what is picked when, and order pickers bring it to the packing benches, line by line.',
        'Most of the time goes into walking, so the order of the work matters as much as the speed. An empty location or a badly filled wave shows up late, when the truck is at the door and part of the order is still on the shelf.'
      ],
      hand: [
        'A wave is a batch of orders picked together. Once it is on paper, an urgent order either waits for the next one or someone runs for it.',
        'The lists are printed in walking order. Now the supervisor has to walk the aisles to see how far anyone has got.',
        'At a manual pace of about 50 lines an hour, most minutes go into walking between shelves and very few into taking items.',
        'The picker stands and waits, or skips the line and means to come back. The full pallet is up in the rack and needs a forklift operator.',
        'A short pick keyed at the end of the round reaches the order desk when the customer can no longer be asked anything.'
      ],
      ai: [
        'The system reorders the work whenever an order, a cut-off or the staff changes. It plans from the data it has; a phone call from a customer is not in it.',
        'Pickers stay in one zone and the cart comes to them. A blocked aisle or a flat battery stops the flow there, and somebody has to clear it.',
        'The system sees a pick face running low from the orders still open and calls a forklift first. It trusts the stock record, so a wrong record sends a robot to an empty shelf.',
        'The picker is the only one who sees that the box is crushed or that the label on the shelf does not match the article.',
        'When not everything will go, somebody has to say who is disappointed. A score can count late orders, but not what one late order does to a customer.'
      ],
      example: {
        title: 'Eight orders on time, or the one that opens a shop',
        start: 'On Wednesday, October 7, the shipper Jorvelle has 100 order lines for the 16:00 truck: eight weekly refills with 62 lines, and 38 lines for a shop that opens on Friday. At 13:00 a picker goes home sick. Only about 69 lines will now make it.',
        hand: [
          { at: 'Wed Oct 7, 08:00', who: 'wh_supervisor', spent: 0.25, text: 'Groups the orders into two waves. The shop order, the biggest, goes into the second.' },
          { at: '08:15', who: 'wh_supervisor', spent: 0.1, text: 'Prints the pick lists and hands them out.', doc: 'Pick list' },
          { at: '08:20', who: 'wh_picker', spent: 0.9, text: 'Walks the lists of the first wave, then starts on the shop order.' },
          { at: '13:00', who: 'wh_picker', text: 'One picker goes home sick. The waves on paper stay as they are.' },
          { at: '14:30', who: 'wh_picker', spent: 0.2, text: 'Finds a lamp location empty and goes to look for the supervisor.' },
          { at: '15:45', who: 'wh_picker', spent: 0.25, text: 'Ticks off what is there: all the refills, but only 7 of the 38 shop lines.', doc: 'Picked tote' },
          { at: 'Thu Oct 8, 07:00', who: 'wh_picker', spent: 0.3, text: 'Picks the other 31 lines. A van at €280 takes them after the truck.' }
        ],
        ai: [
          { at: 'Wed Oct 7, 13:02', who: 'ai', text: 'Recalculates. Holding back the shop order would let all eight refills leave on time, and it says so.' },
          { at: '13:05', who: 'wh_supervisor', spent: 0.15, text: 'Puts the shop order first. The three refills with a Thursday truck anyway, 31 lines, wait.' },
          { at: '13:06', who: 'ai', text: 'Re-sequences the robots and calls a forklift to the lamp location before it runs empty.', doc: 'Replenishment task' },
          { at: '13:10', who: 'wh_picker', spent: 0.6, text: 'Picks 69 lines in zones: the whole shop order and five refills.', doc: 'Picked tote' },
          { at: 'Thu Oct 8, 07:00', who: 'wh_picker', spent: 0.25, text: 'Picks the 31 lines of the three refills for the day\'s truck.' }
        ],
        decision: 'The supervisor overrules the best score. Three shops get their refill a day late from a shelf that still has stock; the new shop would have opened with gaps on Friday. The system counted orders and knew nothing about the opening, which stood in an email from Jorvelle.',
        result: [
          ['Shop order on the Wednesday truck', '7 of 38 lines', 'all 38 lines'],
          ['Refills a day late', 'none', 'three'],
          ['Extra van', '€280', 'none']
        ]
      },
      wrong: [
        { what: 'The system shows 36 pieces and the location is empty.', seen: 'A picker or a robot arrives and finds cardboard.', then: 'The picker files a short pick report, another location is tried and the inventory controller counts that slot.' },
        { what: 'Everything is released by cut-off and the heavy items come last.', seen: 'At the packing bench a crate of tools lands on a box of glasses.', then: 'The pick sequence gets a weight rule, and the packer rebuilds the carton.' },
        { what: 'One zone gets most of the orders after a promotion.', seen: 'Robots queue in one aisle while pickers elsewhere wait.', then: 'The supervisor moves a picker across and asks for the fast items to be spread out.' }
      ],
      words: [
        ['Order line', 'One article on an order, whatever the quantity.'],
        ['Cut-off', 'The latest time for an order to be ready so that it leaves today.'],
        ['Pick face', 'The shelf or floor slot from which pickers take single items.'],
        ['Wave', 'Orders grouped so that they are picked in the same round of work.'],
        ['Short pick', 'A line that could not be picked in full because the stock was not there.']
      ],
      real: [
        {
          who: 'Amazon',
          year: '2024',
          went: 'badly',
          did: 'According to California\'s Labor Commissioner, two of this online retailer\'s warehouses did not tell workers in writing what pace was expected of them, as state law requires.',
          result: 'The office cited Amazon for $5,901,700, counting 59,017 violations. Amazon said that it has no fixed quotas, and at the time it had appealed.',
          by: 'California Department of Industrial Relations, June 2024. Amazon\'s answer: KQED',
          kind: 'regulator',
          url: ['https://dir.ca.gov/DIRNews/2024/2024-46.html', 'https://www.kqed.org/news/11990881']
        }
      ]
    },

    pack_dispatch: {
      about: [
        'A tote of picked items reaches the bench. The packer checks them, chooses a carton, fills the gaps, weighs it and labels it for a carrier and a service. Pallets are wrapped, and the shipping clerk hands the load to a driver with a bill of lading that both of them sign.',
        'This is the last moment at which anybody at Tidewell touches the goods. A wrong article, a half empty carton or a parcel on the wrong service leaves the building and costs money on the road, where nobody can correct it cheaply.'
      ],
      hand: [
        'The check is by article number against the order. The carton is picked by eye from six or seven sizes, and packers in a hurry reach for the bigger one.',
        'Air shipped inside a carton is paid for, because carriers bill light bulky parcels by size. The weight on the label has to match the scale, or a surcharge follows.',
        'Each shipper\'s rules fill many pages. Under time pressure a promise of next day is read as whatever flies, and the small print on exceptions is left unread.',
        'The count goes on a sheet by the staging lane. One pallet wrapped and not written down is a pallet left on the floor when the truck goes.',
        'The clerk types the pallet count and weight from that sheet. The driver waits on the door while it is typed and walked over.'
      ],
      ai: [
        'It works from the measurements in the product record. A record with the wrong height gives a carton that will not close.',
        'It chooses the cheapest service that keeps the promised date, and prints label and packing list. It knows that goods are dangerous only if the record says so.',
        'Cameras count the pallets through the door and match each to the bill of lading. They do not see what is inside a wrapped pallet.',
        'The packer handles the article itself and sees marks, damage and loose parts that no record holds. Kits and hazardous orders are done entirely by hand.',
        'Two signatures move the responsibility for the load to the carrier. The driver may write a reservation, and the clerk has to agree to it or argue at the door.'
      ],
      example: {
        title: 'The parcel that was not allowed to fly',
        start: 'On Wednesday, October 14, a garden shop 600 kilometers away orders a hedge trimmer set for tomorrow from the shipper Jorvelle. The set includes two spare lithium batteries. The product record does not say so, and the cut-off is 15:00.',
        hand: [
          { at: 'Wed Oct 14, 14:00', who: 'wh_packer', spent: 1, text: 'Checks the article number against the order. It matches.' },
          { at: '14:01', who: 'wh_packer', spent: 2, text: 'Puts the set as it is into a large carton, adds filling and the packing list, weighs it.', doc: 'Packing list' },
          { at: '14:03', who: 'wh_packer', spent: 2, text: 'Reads "next day" in the routing guide, prints an air express label.' },
          { at: '14:05', who: 'wh_packer', spent: 1, text: 'Sets it in the express cage and notes it on the staging sheet.' },
          { at: '14:40', who: 'dock_clerk', spent: 1, text: 'Types the paperwork and hands the cage to the driver.', doc: 'Bill of lading' },
          { at: 'Thu Oct 15, 11:00', who: 'sh_carrier', text: 'Reports that screening found undeclared batteries. The parcel comes back by road.' }
        ],
        ai: [
          { at: 'Wed Oct 14, 13:30', who: 'ai', text: 'Chooses a close-fitting carton and air express, the only service that arrives tomorrow.' },
          { at: '14:00', who: 'wh_packer', spent: 2, text: 'Turns the box to make it fit, sees the battery mark on its side and stops.' },
          { at: '14:02', who: 'wh_supervisor', spent: 1, text: 'Switches it to road as dangerous goods, arriving Friday, and has the product record flagged.' },
          { at: '14:40', who: 'dock_clerk', spent: 1, text: 'Signs with the driver and tells the garden shop that delivery is Friday.', doc: 'Delivery notification' }
        ],
        decision: 'The parcel goes by road, one day later than promised. Spare lithium batteries offered to an air carrier without declaration are a fire risk and a breach of the rules, whatever the promise date says. The software had done its sums correctly from a record that was missing one tick.',
        result: [
          ['Set reaches the shop', 'Tue Oct 20', 'Fri Oct 16'],
          ['Battery on an aircraft route', 'until screening', 'never']
        ]
      },
      wrong: [
        { what: 'The measurements of an article are wrong in the product record.', seen: 'The chosen carton will not close, again and again, for the same article.', then: 'The packer takes the next size and reports it, and the inventory controller measures the article again.' },
        { what: 'Two orders for one address are packed in the wrong cartons.', seen: 'Both receivers complain on the same morning.', then: 'The order desk arranges collection, and the bench is changed so that only one tote is open at a time.' },
        { what: 'The pallet count on the bill of lading is higher than what was loaded.', seen: 'The consignee signs for 11 of 12.', then: 'The shipping clerk checks the door camera and the staging lane before anyone admits a loss.' }
      ],
      words: [
        ['Cartonization', 'Software working out which carton to use and how to arrange the items.'],
        ['Void fill', 'Paper or air cushions that stop items moving inside a carton.'],
        ['Dangerous goods', 'Articles such as batteries or sprays that need special packing, marks and papers.'],
        ['Routing guide', 'The shipper\'s rules on which carrier and service to use for which order.'],
        ['Bill of lading', 'The signed paper that proves the carrier took over the load.']
      ],
      real: [
        {
          who: 'Betterware',
          year: '2026',
          went: 'well',
          did: 'This home goods seller in Mexico, which ships straight to its customers, had software from Paccurate choose the carton and the arrangement for each order, so that workers no longer decide which box to use.',
          result: 'It reached its target for items per box early in the rollout, and its logistics director says that the project paid back from the start. The article gives no percentage.',
          by: 'Modern Materials Handling, June 2026, quoting the company',
          kind: 'press',
          url: 'https://www.mmh.com/article/productivity_solutions_betterware_cuts_shipping_costs_with_smarter_packing'
        },
        {
          who: 'Mobile Sentrix',
          year: '2025',
          went: 'badly',
          did: 'According to the US Federal Aviation Administration, this Virginia company handed FedEx four shipments of phone batteries for air transport without declaring or packing them as dangerous goods.',
          result: 'One package was smoking, and three of its batteries had melted together. The agency proposed a penalty of $170,000. The company asked to meet with it to discuss the case.',
          by: 'Federal Aviation Administration, news release of September 2025',
          kind: 'regulator',
          url: 'https://www.faa.gov/newsroom/faa-proposes-170000-civil-penalty-against-mobile-sentrix-alleged-hazmat-violations'
        }
      ]
    },

    cycle_count: {
      about: [
        'The stock in the racks belongs to Tidewell\'s customers, and the system has to say where each pallet is. The inventory controller sends a forklift operator with a list, or somebody reports an empty location. What is found gets compared with the record, and a difference is either explained or booked.',
        'A record that is wrong by one pallet does no harm until somebody needs that pallet. Then a picker stands at an empty slot, a truck leaves short, and the shipper asks where its goods are. Written-off stock is paid for.'
      ],
      hand: [
        'The list mixes fast movers, valuable goods and places where something went wrong lately. A slot not on the list may stay unchecked until next year.',
        'Most of the 14 hours is driving and lifting. The operator checks item and quantity; a ten digit pallet number twelve meters up is easily taken as read.',
        'A second person goes to the same slot, so that nobody books their own miscount. That means another lift truck in the aisle.',
        'A missing pallet is usually one slot to the left, one level up or in the same position in the next aisle. If not, the search has no end.',
        'Above the agreed tolerance, the account manager needs a likely cause for the shipper. "Not found" is not one.'
      ],
      ai: [
        'The drone flies when the aisles are empty and reads the labels it can see. Torn wrap, glare or a label on the back gives no reading, and that slot joins the exceptions.',
        'Only differences come to the desk. The comparison is of labels and places; a scan that reads well does not prove what is inside the pallet.',
        'It proposes where a pallet may have gone, from labels seen out of place. It works from what is printed, and a wrong label misleads it completely.',
        'The controller stands in front of the pallet, finds the cause and only then changes the record. An adjustment moves money, so a person signs it.',
        'Writing off a customer\'s goods is a matter between two companies. The account manager explains the cause and agrees who pays.'
      ],
      example: {
        title: 'One pallet number, two slots',
        start: 'Tidewell counts 1,000 pallet locations of Aldwin\'s appliances from Monday, November 30. Weeks earlier, a jammed printer at receiving produced one label twice. Both copies went on pallets of the same kettle, from two different production lots. The second pallet, 48 kettles, €2,880, has no label of its own.',
        hand: [
          { at: 'Mon Nov 30, 07:00', who: 'wh_inventory', text: 'Releases the list of 1,000 locations.', doc: 'Cycle count list' },
          { at: '07:15', who: 'wh_forklift', spent: 9, text: 'Counts over two days. Both kettle slots show the right item and 48 pieces.', doc: 'Count sheet' },
          { at: 'Tue Dec 1, 10:00', who: 'wh_inventory', spent: 2, text: 'Recounts the other differences with a second person.' },
          { at: '13:00', who: 'wh_forklift', spent: 2, text: 'Searches neighboring slots for missing pallets.' },
          { at: '15:30', who: 'wh_inventory', spent: 1, text: 'Books the adjustments. The two kettle slots count as correct.', doc: 'Stock adjustment request' },
          { at: 'Thu Dec 17, 14:00', who: 'wh_forklift', text: 'Scans the second kettle pallet for loading. The system says it shipped last week, and it stays behind.' }
        ],
        ai: [
          { at: 'Mon Nov 30, 22:00', who: 'ai', text: 'A drone reads all 1,000 locations overnight.' },
          { at: 'Tue Dec 1, 05:00', who: 'ai', text: 'Lists the mismatches, among them one pallet number seen in two slots and one number seen nowhere.' },
          { at: '07:00', who: 'wh_inventory', spent: 2.5, text: 'Walks the exceptions. At the kettle slots, two lot codes sit under one number. Prints the right label.' },
          { at: '11:00', who: 'wh_inventory', text: 'Sends the remaining differences to the account manager.', doc: 'Inventory variance report' },
          { at: '14:00', who: 'cs_acct', spent: 0.5, text: 'Agrees those write-offs with Aldwin. The kettles are not among them.', doc: 'Stock reconciliation statement' }
        ],
        decision: 'The controller changes a label and a location and books nothing off. The system proposed to search for the unseen number; the lot code on the cartons showed that the pallet was there all along under the wrong one. Had the number been written off, €2,880 of kettles would still have stood in the rack.',
        result: [
          ['Duplicate label found', '17 days later, at loading', 'the next morning'],
          ['Lot record for 48 kettles', 'wrong until then', 'right after one walk']
        ]
      },
      wrong: [
        { what: 'A difference is booked away without a cause.', seen: 'Weeks later the pallet turns up and is booked in again, and the shipper sees both entries.', then: 'The head of the warehouse stops adjustments without a recount for that customer and has the movements traced.' },
        { what: 'Picking goes on while the count runs.', seen: 'The count is short by exactly what is riding on a robot or a truck.', then: 'The slot is counted again with its open picks on the screen.' },
        { what: 'The back row is never read.', seen: 'A double-deep rack shows full, and the pallet behind is another article.', then: 'Those lanes are emptied in front and counted by hand on a schedule.' }
      ],
      words: [
        ['Cycle count', 'Counting a small part of the stock every day instead of all of it once.'],
        ['Tolerance', 'The difference that may be booked without asking the customer.'],
        ['Adjustment', 'A change to the stock record so that it matches what is in the rack.'],
        ['Lot code', 'The mark that tells which production batch goods come from.']
      ],
      real: [
        {
          who: 'Asics America',
          year: '2026',
          went: 'well',
          did: 'This arm of the Japanese sportswear maker has drones from Corvus Robotics count two storage areas of its Mississippi distribution center every month instead of twice a year. An employee reviews the pictures in the morning.',
          result: 'In one three-month period they found 26 misplaced cases with more than 200 pairs of shoes. A director estimates that misplaced stock is recovered roughly 60% faster.',
          by: 'Digital Commerce 360, November 2026, on an announcement by the drone supplier',
          kind: 'press',
          url: 'https://www.digitalcommerce360.com/2026/11/13/asics-uses-ai-powered-drones-to-recover-misplaced-inventory-60-faster/'
        },
        {
          who: 'The Defense Logistics Agency',
          year: '2006',
          went: 'badly',
          did: 'This agency runs the distribution centers of the US military. Auditors checked how stock in its depots was counted and recorded.',
          result: 'Staff did not properly perform the sample counts, the system held wrong information for individual storage locations, and differences were not researched in time. The agency agreed and described a new training program.',
          by: 'Inspector General of the Department of Defense, audit report of 2006',
          kind: 'audit',
          url: 'https://media.defense.gov/2006/Nov/01/2001713036/-1/-1/1/07-009.pdf'
        }
      ]
    },

    load_tender: {
      about: [
        'At the afternoon cut-off, the orders for tomorrow land with the planner. They have to become truckloads: which drops ride together, in what vehicle, with which carrier, at what price. The contract carrier for the lane is asked first. If that carrier says no, another truck has to be bought on the spot market before evening.',
        'Every hour of waiting makes the spot truck dearer and the choice smaller. A load still uncovered at six in the evening may miss its pickup, and the customer\'s delivery slot goes with it. A price agreed in a hurry comes straight out of Tidewell\'s margin on that customer.'
      ],
      hand: [
        'Orders come out of the system as rows. The planner sorts them by postcode and delivery date on a spreadsheet and builds routes from memory of which drops fit together.',
        'Pallet spaces run out before weight does when the goods are light and cannot be stacked. A forgotten tail lift or a closed gate at noon shows only when the driver is already there.',
        'A busy carrier office may leave the offer unread for an hour. Asking a second carrier meanwhile risks two trucks at one door, and one of them would have to be paid for nothing.',
        'Now it is late afternoon. The buyer rings four or five carriers, each names a price, and the first offer is often gone by the time the last one answers.',
        'Nothing may roll before the carrier has signed the price and any extra charges. The same figures are then typed again into the transport system.'
      ],
      ai: [
        'The optimizer treats every date, window and vehicle limit in the order as fixed. It cannot tell a date the customer asked for from one the order system filled in.',
        'The contract carrier still comes first. A decline goes to spot bidding within a minute instead of waiting for somebody to see the email.',
        'The agent may accept up to the price ceiling the planner set that morning. An offer one euro above it lands on the planner\'s desk with all the bids attached.',
        'Rate confirmation and system entry come from the same record, so they cannot differ. A carrier that does not sign by the set time loses the load.',
        'The planner sees only the loads that did not fit. Paying above the ceiling, moving a date or calling a customer stays with a person, because each one changes a promise or a margin.'
      ],
      example: {
        title: 'A delivery date that nobody had asked for',
        start: 'On Tuesday, March 17, the 15:00 cut-off releases 24 pallets of kettles and toasters for Ellerwick\'s warehouse, due Wednesday. The contract rate with Zettelmann Freight is €520, and today\'s ceiling for a spot truck on this lane is €650.',
        hand: [
          { at: 'Tue Mar 17, 15:00', who: 'ctl_planner', spent: 5, text: 'Builds the load on the spreadsheet with the delivery date as exported: Wednesday.', doc: 'Load plan' },
          { at: '15:10', who: 'ctl_planner', spent: 5, text: 'Checks 24 pallet spaces, 7 tonnes and a standard trailer.' },
          { at: '15:20', who: 'ctl_buyer', spent: 6, text: 'Offers the load to Zettelmann and waits.', doc: 'Load tender' },
          { at: '16:40', who: 'sh_carrier', text: 'Zettelmann declines: no truck free on Wednesday.', doc: 'Tender response' },
          { at: '16:45', who: 'ctl_buyer', spent: 11, text: 'Rings five carriers. The best is €760, and the planner agrees to pay it.' },
          { at: '17:40', who: 'ctl_buyer', spent: 3, text: 'Sends it for signature and keys in carrier and cost.', doc: 'Rate confirmation' }
        ],
        ai: [
          { at: 'Tue Mar 17, 15:02', who: 'ai', text: 'Builds the load with Wednesday delivery and offers it to Zettelmann.' },
          { at: '15:35', who: 'sh_carrier', text: 'Zettelmann declines: no truck free on Wednesday.', doc: 'Tender response' },
          { at: '15:50', who: 'ai', text: 'Takes three spot bids and negotiates the best one down to €690. That is above the ceiling, so it stops.' },
          { at: '15:55', who: 'ctl_planner', spent: 2, text: 'Reads the exception: €40 over, unless something else can move.' },
          { at: '16:00', who: 'ctl_planner', spent: 4, text: 'Opens Ellerwick\'s own order file. It says "by Friday". Wednesday was the system\'s next-day default.' },
          { at: '16:08', who: 'ctl_planner', spent: 3, text: 'Changes the date to Thursday and releases the load again.' },
          { at: '16:20', who: 'ai', text: 'Zettelmann accepts Thursday at €520. Issues the confirmation and books the pickup slot.', doc: 'Rate confirmation' }
        ],
        decision: 'The load goes on Thursday with Zettelmann for €520. The agent had behaved as set: €690 was a fair price for a Wednesday truck, and it was not allowed to pay it. It could not ask whether Wednesday was wanted. The planner could, and saved €240 against the €760 that the hand version paid.',
        result: [
          ['Cost of the truck', '€760', '€520'],
          ['Load covered', '17:40', '16:20']
        ]
      },
      wrong: [
        { what: 'A carrier accepts in the evening and hands the job back at seven the next morning.', seen: 'No truck at the door at pickup time, and a phone that rings unanswered.', then: 'The planner buys a truck at the morning price. The buyer records the fallback, and after repeats the carrier drops down the routing guide.' },
        { what: 'The price ceiling is still last week\'s while the market has moved.', seen: 'Load after load stops above the limit, and the planner approves them all one by one.', then: 'Ceilings are reset from recent bids, lane by lane, and somebody owns that job every morning.' }
      ],
      words: [
        ['Tender', 'The offer of one load to a carrier, who may accept or decline it.'],
        ['Routing guide', 'The list of carriers for each lane, first choice first.'],
        ['Spot truck', 'A truck bought for one trip at today\'s price, without a contract.'],
        ['Price ceiling', 'The most that may be agreed without asking the planner.']
      ],
      real: [
        {
          who: 'Pfeifer Group',
          year: 'undated',
          went: 'well',
          did: 'This European timber producer\'s planners assign most loads to fixed carriers. The excess goes to an automated spot tool, held to price ceilings that are set weekly and sometimes daily.',
          result: 'The vendor reports an automation rate of 84%: a person steps in for only 16% of cases. Its page gives no period and no cost figure.',
          by: 'Transporeon, which sells the tool, in its case study',
          kind: 'vendor',
          url: 'https://www.transporeon.com/en/community/case-studies/pfeifer-group'
        }
      ]
    },

    track_trace: {
      about: [
        'Once a truck has left, somebody has to know where it is and whether it will make its slot. Positions arrive from trackers, carrier websites, emails and phone calls, each in its own shape and some not at all. The coordinator decides which loads are really late, who must be told and what can still be saved.',
        'Silence is the expensive part. A customer who hears of a delay at the unloading door has already booked staff and a ramp around a truck that is not coming. And a coordinator who rings every driver to hear "all fine" has no time left for the one who is stuck.'
      ],
      hand: [
        'Every carrier has its own portal and login. The sheet is only as fresh as the last round, and a green dot usually means the tractor\'s box sent a position, nothing more.',
        'Small carriers often have no tracking at all. The driver may not answer at the wheel, so the dispatcher is asked, who then rings the driver and calls back.',
        'Distance left, traffic and the legal driving hours. A driver who must take a long break 40 minutes before the site is not 40 minutes late but many hours.',
        'Big receiving sites give slots through a booking desk. A missed slot may mean tomorrow, even if the truck rolls in only an hour after its time.',
        'The reason goes into the scorecard and into invoices for waiting time. "Traffic" gets picked because it is first in the list.'
      ],
      ai: [
        'Positions come in day and night, from the tractor and, where the trailer has its own tracker, from the trailer too. Where only a phone reports, the picture stays thin.',
        'The voice agent can ask a driver where they are and when they expect to arrive. It gets the driver\'s answer, which is not proof of what hangs behind the cab.',
        'A flag carries a new arrival time and the signals it rests on. When two of them disagree, the agent says so and does not guess which one is wrong.',
        'The customer hears of the delay while they can still move their own people. A new slot is requested, and nothing is promised until the site answers.',
        'A second truck or a relay costs money and sometimes a carrier relationship. The coordinator puts the options together, and the manager signs the extra cost.'
      ],
      example: {
        title: 'The truck was on time and the pallets were not',
        start: 'On Monday, April 27, a trailer with 30 pallets of garden chairs for Ellerwick waits at Ezzerholt Trucking\'s depot overnight. The slot is Tuesday at 07:00, two and a half hours\' drive away, and the chairs are in a sale that starts Wednesday.',
        hand: [
          { at: 'Mon Apr 27, 17:00', who: 'ctl_tracker', spent: 4, text: 'Sees the load picked up and resting at the depot. All green.' },
          { at: 'Tue Apr 28, 04:45', who: 'ctl_tracker', spent: 3, text: 'Rings the driver, who says they are on the road and will be there at seven.' },
          { at: '07:15', who: 'sh_consignee', text: 'Ellerwick opens the doors: the trailer holds another firm\'s empty crates.' },
          { at: '07:20', who: 'ctl_tracker', spent: 6, text: 'Rings Ezzerholt until the dispatcher finds Tidewell\'s trailer still in the depot yard.' },
          { at: '07:45', who: 'ctl_tracker', spent: 4, text: 'Works out a new arrival: 13:30, when a tractor comes free.' },
          { at: '08:00', who: 'ctl_tracker', spent: 6, text: 'Apologizes to Ellerwick and asks for an afternoon slot.', doc: 'Delivery appointment request' },
          { at: '16:00', who: 'ctl_tracker', spent: 2, text: 'Records the reason: wrong trailer coupled by the carrier.' }
        ],
        ai: [
          { at: 'Tue Apr 28, 04:25', who: 'ai', text: 'The tractor leaves the depot and the trailer\'s own tracker stays behind. The load is flagged.' },
          { at: '04:28', who: 'ai', text: 'Calls the driver, who says they are loaded and on time. The flag stays up.' },
          { at: '05:00', who: 'ctl_tracker', spent: 3, text: 'Rings Ezzerholt\'s night dispatcher, who finds the trailer in the yard. The driver coupled its neighbor.' },
          { at: '05:05', who: 'ctl_tracker', spent: 2, text: 'Proposes a second tractor from the depot, €340, charged back to Ezzerholt.', doc: 'Recovery plan' },
          { at: '05:15', who: 'ctl_mgr', spent: 1, text: 'Approves the extra €340 for the tractor.', doc: 'Recovery cost approval' },
          { at: '05:20', who: 'ctl_tracker', spent: 1, text: 'Releases the message to Ellerwick: arrival 09:00 instead of 07:00.', doc: 'Delivery appointment request' }
        ],
        decision: 'A second tractor takes the right trailer at 06:30. The agent could not know whether the trailer had been left behind by mistake or handed to another driver on purpose, and it may not order a truck. It only refused to believe one signal over the other. The dispatcher knew, once a person asked.',
        result: [
          ['Chairs at Ellerwick', '13:30', '09:00'],
          ['Ellerwick hears of it', 'at its own door', 'before 07:00']
        ]
      },
      wrong: [
        { what: 'The new arrival time counts kilometers and forgets the driver\'s legal rest break.', seen: 'The promised hour passes while the truck stands in a parking area.', then: 'Driving hours are fed in where the carrier shares them, and otherwise the coordinator asks for them on every long run.' },
        { what: 'A dead tracker raises alerts on a truck that is exactly where it should be.', seen: 'The same carrier\'s loads turn red every night, and the drivers are tired of the calls.', then: 'The carrier is chased for the device, and until then the load is marked as untracked, not as late.' }
      ],
      words: [
        ['Milestone', 'A fixed point a load has to report, such as loaded, departed or delivered.'],
        ['Tractor', 'The powered front unit of a truck, which can pull one trailer or another.'],
        ['Delivery slot', 'The time a receiving site has reserved a door for one truck.'],
        ['Carrier scorecard', 'The running record of how punctual and reliable each carrier has been.']
      ],
      real: [
        {
          who: 'Airlite Plastics',
          year: '2026',
          went: 'well',
          did: 'This shipper found that its carriers often failed to report even a delivery. It put an AI agent from Shipwell on chasing the missing updates.',
          result: 'A senior director at Airlite says that with 200 to 300 loads under way, contacting carriers took four to five hours a day and now takes about one.',
          by: 'Shipwell, which sells the tool, in its customer story of August 2026',
          kind: 'vendor',
          url: 'https://www.shipwell.com/blog/how-airlite-plastics-saves-hours-daily-with-shipwell-ai'
        },
        {
          who: 'US Postal Service',
          year: 'undated',
          went: 'badly',
          did: 'This American mail service showed customers tracking messages that partly came from software predicting the next step, not from where the parcel really was. Missing scans added to it.',
          result: 'Auditors checked 500 parcels and found 318, or 64%, with a wrong place, time or date. For 163 the message said "Out for Delivery" while they were still at the post office.',
          by: 'The Postal Service\'s Inspector General, in an audit summary reprinted by Postal Times',
          kind: 'audit',
          url: 'https://postaltimes.com/postalnews/usps-oig-package-tracking-messaging'
        }
      ]
    },

    carrier_onboarding: {
      about: [
        'A carrier nobody at Tidewell knows has won a load on the spot market. Before a pallet is handed over, Tidewell first has to find out whether the company exists, may haul goods, is insured, and is really the one on the other end of the email. The answer is yes, yes with limits, or no.',
        'The driver who turns up gets the freight and signs for it. If the carrier was an impostor, the goods are gone and the insurer asks what was checked. If an honest small firm is turned away, Tidewell pays more for the same trip and may never get its offer again.'
      ],
      hand: [
        'The pack holds the agreement, payment terms and the papers wanted back. Small carriers answer between trips, so the signed copy may come the next morning.',
        'The license number is typed into the public register. It shows that a company may carry goods, not that the person writing under its name belongs to it.',
        'Limit, expiry date, excluded goods. The certificate is a picture of one day, and a policy canceled since then looks exactly the same on paper.',
        'The number must come from a source the carrier did not supply, such as the register or the insurer. Numbers in the email signature prove nothing.',
        'Lanes, vehicles, day and night contacts and the bank account are typed in, and a planner looks over the record before the first load is offered.'
      ],
      ai: [
        'The agent sends the pack, answers questions about payment terms and asks again for what is missing. It does not sign anything for either side.',
        'Register, insurer data and contact history are read at the source, not from the attachments. A small carrier with few records gives the software little to compare.',
        'New phone, new email and a new bank account in a few weeks score high. The same pattern fits a stolen identity and a firm that has just moved.',
        'The specialist decides what a flag means, with a phone call if needed, and may approve with conditions such as a low cargo value for the first trips.',
        'Before any money leaves, Finance rings the carrier on the confirmed number and reads the account back. A changed account on an email is never enough.'
      ],
      example: {
        title: 'Three warnings and a family that had moved',
        start: 'On Thursday, September 17, Zirbeck Transporte wins a spot load at €710: garden furniture worth €14,000, pickup at 18:00. The next best offer is €950. Zirbeck has seven trucks, has never hauled for Tidewell, and three weeks ago changed its phone, email and bank account.',
        hand: [
          { at: 'Thu Sep 17, 14:10', who: 'ctl_buyer', spent: 8, text: 'Sends the setup pack and gets the signed agreement back.', doc: 'Carrier setup pack' },
          { at: '14:30', who: 'ctl_buyer', spent: 10, text: 'Finds the license in the register, held for eight years, at an old address.' },
          { at: '14:45', who: 'ctl_buyer', spent: 8, text: 'Reads the certificate: cover in date, limit high enough for this load.', doc: 'Insurance certificate' },
          { at: 'Fri Sep 18, 09:30', who: 'ctl_buyer', spent: 12, text: 'The register\'s number was dead on Thursday, so the load went to the €950 carrier. Now the insurer confirms the new number.' },
          { at: '11:00', who: 'ctl_trainee', spent: 7, text: 'Keys Zirbeck into the system for next time.', doc: 'Carrier contact sheet' }
        ],
        ai: [
          { at: 'Thu Sep 17, 14:02', who: 'ai', text: 'Sends the pack and reads the register and the insurer\'s data as answers come in.' },
          { at: '14:40', who: 'ai', text: 'Flags high risk: phone, email and bank account all changed within 21 days.' },
          { at: '14:50', who: 'ctl_buyer', spent: 2, text: 'Reads the flags and sees that license and policy are older than the changes.' },
          { at: '14:55', who: 'ctl_buyer', spent: 5, text: 'Rings the insurer on its own published number, then Lotte Zirbeck. The firm moved yards in August.' },
          { at: '15:10', who: 'ctl_buyer', spent: 2, text: 'Approves for loads up to €20,000 of goods and passes the file up for sign-off.', doc: 'Carrier approval request' },
          { at: 'Tue Sep 22, 10:00', who: 'fin_ap', spent: 3, text: 'Reads the new account back to Zirbeck by phone before the first payment.', doc: 'Carrier bank details form' }
        ],
        decision: 'Zirbeck takes the load, with a cap of €20,000 on the goods for its first three trips. A score cannot tell a move from a takeover, because both change the same three things. The call to the insurer could, since the insurer had heard of the move from its own customer. The cap limits what a mistake would cost.',
        result: [
          ['This load', 'another carrier, €950', 'Zirbeck, €710'],
          ['Zirbeck cleared to haul', 'Friday', 'Thursday']
        ]
      },
      wrong: [
        { what: 'A thief takes over a real carrier\'s name, so license and insurance check out perfectly.', seen: 'The goods never arrive, and the true carrier says it never took the job.', then: 'Police and insurer are told at once. After that the driver\'s name and plate are checked at the gate against what the carrier confirmed by phone.' },
        { what: 'The policy lapses a month after the carrier was approved.', seen: 'Only when a claim is filed, or when somebody happens to ask for a fresh certificate.', then: 'Offers to that carrier stop. Expiry and cancellation are watched for every approved carrier, not just new ones.' }
      ],
      words: [
        ['Setup pack', 'The papers a new carrier gets and returns before its first load.'],
        ['Operating license', 'The public permit a company needs to carry goods for others.'],
        ['Cargo cover', 'The carrier\'s insurance for the goods on board, up to a set limit.'],
        ['Double brokering', 'A carrier secretly passing a load on to another firm that nobody checked.']
      ],
      real: [
        {
          who: 'C.H. Robinson, before the US Supreme Court',
          year: '2026',
          went: 'mixed',
          did: 'C.H. Robinson, which arranges trucking for shippers, gave a load of plastic pots to a trucking company. A person badly injured in a crash with that truck sued, saying the carrier\'s safety rating should have warned the broker.',
          result: 'On May 14 the court held unanimously that such a claim against a broker may go ahead. It did not decide whether the broker was actually careless.',
          by: 'The Supreme Court of the United States, Montgomery v. Caribe Transport II',
          kind: 'court',
          url: 'https://www.supremecourt.gov/opinions/25pdf/24-1238_1b7d.pdf'
        }
      ]
    },

    ocean_booking: {
      about: [
        'A shipper writes that goods will be ready on a certain day and must go overseas. The coordinator reserves space and an empty container on a sailing, the documentation specialist tells the shipping line exactly what to print on the bill of lading, and both watch the carrier\'s cut-off times for the box and the papers.',
        'The bill of lading is what the buyer, the bank and customs at the other end go by. A wrong weight or count there means amendment fees, a held container or a quarrel about goods that never left. A missed cut-off means the next sailing, often a week later.'
      ],
      hand: [
        'Contract rate and allocated space differ by carrier. The cheapest line may have no slot left this week, which shows only in its portal or in an email from its desk.',
        'The portal wants ports as codes and the cargo by commodity. The same details then go into the forwarding system, where one swapped digit in a weight goes unnoticed.',
        'Confirmations come by email hours or days later. Each carries two deadlines, one for the papers and one for the full container, and the trucker needs both.',
        'Shipper, consignee, description, marks, packages and weight are typed over from invoice and packing list. These say what was ordered and packed on paper.',
        'Draft and instructions lie side by side. Every change after the deadline costs a fee, and after sailing it can take days to get a corrected original.'
      ],
      ai: [
        'What the shipper wrote is set against agreed prices and ship timetables. Where the container type or the Incoterm is missing, a question goes back instead of a guess.',
        'The booking is filed with the carrier and the two cut-off times land on the job. Space the carrier has not confirmed is shown as not confirmed.',
        'Instructions are drafted from invoice and packing list with the source line beside every field. Whatever those two documents get wrong is copied faithfully.',
        'The comparison runs field by field and catches a changed digit or a dropped line. It compares paper with paper and has never seen the inside of the container.',
        'When space is tight the coordinator chooses between a later sailing and a dearer line. The final bill of lading is approved by a person who can ring the factory.'
      ],
      example: {
        title: 'No differences found, and two pallets short',
        start: 'On Monday, April 6, Eldermoor Tiles asks Tidewell to ship 22 pallets of floor tiles to its buyer in Montreal, ready April 14. Each pallet weighs 780 kilos, 17,160 kilos in all, and the empty 40 foot container weighs 3,800.',
        hand: [
          { at: 'Mon Apr 6, 09:20', who: 'fwd_ocean', spent: 0.3, text: 'Checks contract rates and space with three lines.', doc: 'Booking request' },
          { at: '10:00', who: 'fwd_ocean', spent: 0.3, text: 'Keys the booking into the portal and the forwarding system.', doc: 'Carrier booking' },
          { at: 'Tue Apr 7, 11:00', who: 'fwd_ocean', spent: 0.2, text: 'Gets the confirmation and passes the cut-offs to Eldermoor and the trucker.', doc: 'Booking confirmation' },
          { at: 'Tue Apr 14, 17:00', who: 'fwd_docs', spent: 0.3, text: 'Types 22 pallets and 17,160 kilos from the packing list.', doc: 'Shipping instructions' },
          { at: 'Thu Apr 16, 10:00', who: 'fwd_docs', spent: 0.4, text: 'Checks the draft line by line. Everything matches, so it is approved.', doc: 'Draft bill of lading' },
          { at: 'Fri May 1', who: 'sh_shipper', text: 'Eldermoor reports that its buyer counted 20 pallets and is holding back €4,400.' }
        ],
        ai: [
          { at: 'Mon Apr 6, 09:05', who: 'ai', text: 'Reads the request, matches the contract rate and finds the first sailing full.' },
          { at: '09:30', who: 'fwd_ocean', spent: 0.1, text: 'Picks the Saturday, April 18 sailing with the same line, and the booking goes out.', doc: 'Carrier booking' },
          { at: 'Thu Apr 16, 09:40', who: 'ai', text: 'Compares the draft bill with the instructions: no differences.' },
          { at: '10:00', who: 'fwd_docs', spent: 0.1, text: 'Before approving, looks up the verified gross mass: 19,400 kilos, where 20,960 should be.', doc: 'Draft bill of lading' },
          { at: '10:10', who: 'fwd_docs', spent: 0.1, text: 'Rings Eldermoor. Two pallets are still standing on the loading floor.' },
          { at: '10:40', who: 'fwd_docs', spent: 0.1, text: 'Corrects to 20 pallets and 15,600 kilos before the deadline.', doc: 'Shipping instructions' },
          { at: '14:00', who: 'fwd_docs', spent: 0.1, text: 'Approves the new draft and tells Eldermoor which two go a week later.', doc: 'House bill of lading' }
        ],
        decision: 'The bill of lading says 20 pallets, and the other two follow on the next sailing. The gap of 1,560 kilos is exactly two pallets, which was too neat to be a weighing error. The software compared the draft with the instructions, and both came from a packing list written before the truck was loaded.',
        result: [
          ['Bill of lading', '22 pallets, 20 on board', '20 pallets, 20 on board'],
          ['Buyer hears of the shortfall', 'on counting, May 1', 'before sailing']
        ]
      },
      wrong: [
        { what: 'The weighed container weight arrives after the carrier\'s deadline.', seen: 'The box is at the terminal and not on the loading list.', then: 'It waits for the next sailing and may run up storage. The deadline goes to the factory and the trucker in writing, with the hour.' },
        { what: 'The goods description on the bill is so vague that customs at the far end asks what it means.', seen: 'A hold on arrival and a request for documents.', then: 'The line issues a corrected bill for a fee, and the shipper\'s wording is fixed for the next order.' }
      ],
      words: [
        ['Bill of lading', 'The carrier\'s receipt and contract for the goods, which also controls who may collect them.'],
        ['Shipping instructions', 'What the shipper wants printed on the bill of lading.'],
        ['Cut-off', 'The last hour at which the carrier accepts a document or a container.'],
        ['Verified gross mass', 'The weighed or calculated total weight of a packed container, declared before loading.']
      ],
      real: [
        {
          who: 'Britain\'s Marine Accident Investigation Branch, on the MSC Napoli',
          year: '2008',
          went: 'badly',
          did: 'Investigators weighed the containers taken off the deck of a ship whose hull failed in the English Channel. Ship and terminal had worked with the weights that shippers and packers declared.',
          result: 'Of about 660 dry containers, 137, or 20%, differed from their declared weight by more than 3 tonnes. Together they were 312 tonnes heavier. That alone would not have broken the hull, the report says, but it ate into the safety margin.',
          by: 'Marine Accident Investigation Branch, accident report on the MSC Napoli',
          kind: 'audit',
          url: 'https://assets.publishing.service.gov.uk/media/547c703ced915d4c0d000087/NapoliReport.pdf'
        }
      ]
    },

    arrival_release: {
      about: [
        'A few days before a ship docks, the line sends an arrival notice. The coordinator has to get each container out of the terminal and the empty one back: pay the local charges, obtain the line\'s release, see customs clear the goods and send a truck with a pickup slot. Each of these can hold the box on its own.',
        'Terminals and lines give a few free days, then charge for every day after. The bill reaches Tidewell weeks later, and a customer who was never warned will not pay it. A box that sits also means empty shelves and an unloading crew with nothing to unload.'
      ],
      hand: [
        'Notices arrive as documents laid out differently by each line. Container numbers have eleven characters, and one wrong one sends the status check after somebody else\'s box.',
        'Carrier and terminal have separate websites and use different words for the same state. Between two visits a hold can appear and nobody knows.',
        'The line releases only when its charges are paid and its bill of lading conditions are met. Payment can be quick while the release still hangs on something else.',
        'Customs release is not the line\'s release. A trucker sent on one without the other is turned away at the gate and still charges for the run.',
        'The last free day sits in a spreadsheet column. After pickup a second clock runs until the empty box is back where the line wants it.'
      ],
      ai: [
        'Vessel, container numbers, charges and the last free day go into the job, with anything unclear marked. A missing invoice is asked for the same day.',
        'Feeds show holds by name, but only as often as the line and terminal update them. A hold says what is missing, not why.',
        'Each box gets its own clock, the day money starts to run and a collection slot ahead of it. Knowing that day makes nobody pay and releases nothing.',
        'Charges are approved and the truck is booked by a person. A hold that lies with the customer or with customs needs a phone call, and somebody who may say what it costs.'
      ],
      example: {
        title: 'Cleared by customs and still not theirs',
        start: 'On Thursday, May 7, the line announces a container of patio heaters for Lumbrick Outdoor, docking Monday. Local charges are €640, the last free day is Friday, May 15, and every day after it costs €95.',
        hand: [
          { at: 'Thu May 7, 10:00', who: 'fwd_ocean', spent: 10, text: 'Types in the arrival notice and asks Lumbrick for the packing list.', doc: 'Arrival notice' },
          { at: 'Mon May 11', who: 'fwd_ocean', spent: 15, text: 'Checks both websites over the day: discharged, no customs hold.' },
          { at: 'Tue May 12', who: 'fwd_ocean', spent: 15, text: 'Pays the €640 and asks the line for the release.' },
          { at: 'Wed May 13', who: 'fwd_ocean', spent: 12, text: 'Sees customs cleared and books a trucker for Friday.', doc: 'Delivery order' },
          { at: 'Fri May 15', who: 'sh_carrier', text: 'The gate turns the trucker away: the line has not released the box. The original bill of lading was never handed in.' },
          { at: 'Wed May 20', who: 'sh_ocean', text: 'Lumbrick has paid its supplier, and the line releases at last.', doc: 'Carrier release' },
          { at: 'Fri May 22', who: 'fwd_ocean', spent: 8, text: 'Adds six days at €95 to the sheet and chases the empty box.' }
        ],
        ai: [
          { at: 'Thu May 7, 08:00', who: 'ai', text: 'Reads the notice and finds one hold in the line\'s feed: original bill of lading not surrendered.' },
          { at: '09:00', who: 'fwd_ocean', spent: 5, text: 'Approves the €640 local charges.' },
          { at: '09:10', who: 'fwd_ocean', spent: 9, text: 'Rings Lumbrick: it is holding back €23,500 from its supplier over dented heaters in an earlier delivery.' },
          { at: 'Mon May 11', who: 'sh_shipper', text: 'Lumbrick pays €21,000 and settles the rest with the supplier, who has the line release without the original.' },
          { at: 'Wed May 13', who: 'fwd_ocean', spent: 5, text: 'Gets the release and books the trucker for Thursday.', doc: 'Carrier release' },
          { at: 'Wed May 13', who: 'fwd_ocean', spent: 3, text: 'Sends the order to collect.', doc: 'Delivery order' }
        ],
        decision: 'Lumbrick pays most of the balance now and argues about €2,500 later. That was Lumbrick\'s choice to make. The coordinator could only say what waiting would cost and from which day, and say it eight days before the free time ran out. Charges paid and customs cleared had both looked like progress, but the supplier still held the box on paper.',
        result: [
          ['Charges after the free days', '€570', 'none'],
          ['Container collected', 'Thu May 21', 'Thu May 14']
        ]
      },
      wrong: [
        { what: 'The line\'s depot takes no empty boxes, and the second clock keeps running.', seen: 'Weeks later, a detention invoice for days on which nobody could return it.', then: 'Screenshots of the full booking calendar and the refused request are filed at once, and the coordinator disputes the charge with them.' },
        { what: 'Customs picks the box for inspection on the last free day.', seen: 'A hold appears in the feed and the booked truck has to be canceled.', then: 'The customer hears the same day what is being charged and why, and the inspection appointment is chased.' }
      ],
      words: [
        ['Demurrage', 'The charge for a full container left in the terminal beyond the free days.'],
        ['Detention', 'The charge for keeping the line\'s container outside the terminal too long.'],
        ['Free days', 'The days a container may stay before charges begin, set by line and port.'],
        ['Telex release', 'The shipper gives up the original bill, so the line can release the box without paper.']
      ],
      real: [
        {
          who: 'Hapag-Lloyd',
          year: '2022',
          went: 'badly',
          did: 'This shipping line would not waive detention, the fee for keeping its containers too long. A US administrative law judge found that unlawful and ordered it to stop such charges when there are too few appointments to return the boxes.',
          result: 'In June the Federal Maritime Commission approved a settlement under which the line paid a civil penalty of $2 million.',
          by: 'The US Federal Maritime Commission\'s case, reported by AJOT and FreightWaves',
          kind: 'regulator',
          url: ['https://www.ajot.com/news/fmc-approves-2-million-settlement-agreement-with-hapag-lloyd', 'https://www.freightwaves.com/news/hapag-lloyd-will-pay-2m-to-settle-detention-and-demurrage-case']
        }
      ]
    },

    spot_quote: {
      about: [
        'A customer emails for a price on moving a shipment from their door to somebody else\'s. The pricing analyst turns loose facts about crates and dates into a chargeable weight, a mode and a chain of legs, buys a price for each leg, adds the margin and sends one figure with an expiry date.',
        'Speed matters, because other forwarders got the same email. So does reading it properly. A wrong volume or a forgotten leg turns a won job into a loss, and a price that answers the wrong need loses the customer even when every line of it adds up.'
      ],
      hand: [
        'Emails give crate sizes in mixed units, or only a total weight. Air charges by whichever is larger, weight or space taken, and the delivery term decides which legs Tidewell pays for.',
        'Last month\'s sheet looks just like this month\'s. For anything outside it, carrier desks, the air colleague and the trucking buyer answer when they can, and the slowest one sets the pace.',
        'Pickup, export papers, freight, import, delivery. One forgotten line, often the terminal fee at the far end, comes out of the margin or back to the customer as a surprise.',
        'The quote is typed into a template with a validity date. A won job goes to the manager with routing and rate, so that nobody has to price it twice.'
      ],
      ai: [
        'Cargo, weight, volume, addresses and ready date are pulled into fields. A sentence that fits no field, such as why the goods are needed, stays in the email.',
        'Each leg is priced from the contract or a live rate with its expiry time. Where no rate exists, the gap is shown and nothing is filled in from memory.',
        'Margin rules are applied and routine quotes on known lanes go out by themselves. A new lane or a price above €5,000 waits for the analyst.',
        'Behind a queued draft stands an email. The analyst goes back to it, asks the customer what is unclear and bargains with carriers. Whether a cheaper price meets the need is the analyst\'s call.'
      ],
      example: {
        title: 'The cheap price that would have missed the show',
        start: 'On Monday, June 1, Zofia Lendvai of Ellimar Instruments asks for a price to move six crates, 1,450 kilos, to Montreal. It is a lane new to Ellimar. The last line reads: we set up our stand on Monday, June 29.',
        hand: [
          { at: 'Mon Jun 1, 09:30', who: 'fwd_pricing', spent: 6, text: 'Reads the mail to the end, rings Ellimar and learns that only two crates are for the stand.', doc: 'Rate request' },
          { at: '09:45', who: 'fwd_pricing', spent: 12, text: 'Asks for ocean and trucking rates. Sea would arrive around July 6.', doc: 'Spot rate inquiry' },
          { at: '11:00', who: 'fwd_air', spent: 6, text: 'Prices all six crates by air at €7,900, and the two stand crates alone at €3,180.', doc: 'Air freight option' },
          { at: 'Tue Jun 2, 14:00', who: 'fwd_pricing', spent: 10, text: 'The last ocean rate is in. Adds charges and margin for two by air, four by sea.' },
          { at: '15:30', who: 'fwd_pricing', spent: 6, text: 'Types and sends the quote at €4,820.', doc: 'Freight quotation' }
        ],
        ai: [
          { at: 'Mon Jun 1, 09:04', who: 'ai', text: 'Drafts an all-sea quote at €2,180 and queues it, because the lane is new.' },
          { at: '09:40', who: 'fwd_pricing', spent: 2, text: 'Opens the original mail and notices the last line. Sea lands a week after set-up.' },
          { at: '09:45', who: 'fwd_pricing', spent: 3, text: 'Asks Ellimar what the stand needs. Two crates of demonstration units; the other four are distributor stock.' },
          { at: '10:00', who: 'fwd_air', spent: 3, text: 'Prices the two crates, 520 kilos, by air at €3,180.', doc: 'Air freight option' },
          { at: '10:30', who: 'fwd_pricing', spent: 4, text: 'Puts both legs on one quote: €4,820. Sends it.', doc: 'Freight quotation' }
        ],
        decision: 'Two crates fly and four go by sea, at €4,820. The all-sea price was the lowest and arithmetically right, and it would have delivered the stand\'s instruments after the show opened. All by air at €7,900 would have paid €3,080 to hurry stock that is not needed before July.',
        result: [
          ['Quote reaches Ellimar', 'Tuesday, 15:30', 'Monday, 10:30']
        ]
      },
      wrong: [
        { what: 'The crates measure more than the email said.', seen: 'The airline or terminal measures them, and its invoice is well above the quote.', then: 'The quote states that it rests on the given sizes. The difference is shown to the customer with the measurement, before it is billed.' },
        { what: 'The customer accepts after the carrier\'s rate has run out.', seen: 'The booking desk asks for the space and is given a higher price.', then: 'The analyst quotes again and says why. Validity on the quote is now set no longer than the shortest rate inside it.' }
      ],
      words: [
        ['Chargeable weight', 'The weight billed: the real one or one calculated from volume, whichever is higher.'],
        ['Spot rate', 'A price for one shipment, valid for days, outside any contract.'],
        ['Incoterms', 'Standard trade terms that say who pays and bears the risk for each leg.'],
        ['Validity', 'The date until which the quoted price holds.']
      ],
      real: [
        {
          who: 'Sunset Transportation',
          year: 'undated',
          went: 'well',
          did: 'This freight broker in Missouri had staff copy quote emails into a separate rating screen. A tool from Vooma now reads each request and has rates ready when the email is opened.',
          result: 'The vendor\'s page reports quote replies 66% faster, a 6% rise in the win rate on spot shipments and 120 quotes per rep tracked automatically each day. It gives no period.',
          by: 'Vooma, which sells the tool, in its case study',
          kind: 'vendor',
          url: 'https://www.vooma.com/case-studies/sunset-transportation'
        }
      ]
    },

    hs_classification: {
      about: [
        'A shipper sends new products that have no tariff code yet. A specialist decides what each thing is in the eyes of customs and gives it one national code. The code sets the duty rate, and whether a license or a trade measure applies. It then goes on every declaration for that product.',
        'The name on the supplier\'s invoice does not decide. Legal notes do, and some of them go against what anybody would see. A wrong code repeats on every shipment until somebody notices, and then the back duty covers all of them at once.'
      ],
      hand: [
        'Photos show the outside. For shoes, bags and clothing the question is often what lies underneath, so the specialist asks for a material breakdown or a sample. The answer can take days.',
        'Past rulings are the best guide and the hardest to search, because they describe goods in other words than the shipper does. The notes at the head of a chapter overrule an obvious reading.',
        'The rules are applied in order: the headings and notes first, then the more specific description, then whatever gives the article its character. One digit too early and everything after it is wrong.',
        'The same code brings the duty rate, any extra duty on certain countries of origin and any license. A shoe can double its rate on the material of its upper.',
        'The reasoning goes into the file so that the next person, or a customs officer years later, can see why. Often this is skipped and only the number is saved.'
      ],
      ai: [
        'It reads descriptions and spec sheets and asks the shipper for what is missing. A photo of a surface does not tell it what is sewn underneath.',
        'Each proposal comes with a score and the second and third choice. The score says how sure the model is, not how right it is, and a supplier\'s wrong wording can push it up.',
        'Rate, measures and license needs are attached, so a specialist sees what a mistake would cost before approving.',
        'Every code needs an approval. Footwear, clothing and anything scored low get a full review, whatever the score says about the rest.',
        'If customs disagrees, the specialist argues the case. If a wrong code has already been declared, the head of customs signs the disclosure, because it admits a debt.'
      ],
      example: {
        title: 'The sneaker that looked like leather',
        start: 'On Monday, October 5, Pellucar Footwear sends product data for new shoes. One is described as a leather sneaker with tariff heading 6403, at 8% duty. The first delivery is 3,000 pairs at €22 each, €66,000 in all.',
        hand: [
          { at: 'Mon Oct 5, 11:00', who: 'sh_shipper', text: 'Sends photos and a spec sheet. It lists the upper as 38% leather and 62% mesh.', doc: 'Product master data' },
          { at: 'Thu Oct 8, 09:00', who: 'cus_classifier', spent: 4, text: 'The photos show brown leather almost everywhere. Asks where the mesh is and requests a sample.', doc: 'Classification query' },
          { at: 'Mon Oct 12, 09:30', who: 'cus_classifier', spent: 5, text: 'Cuts the sample open. The mesh runs whole from toe to heel, under the leather.' },
          { at: '09:35', who: 'cus_classifier', spent: 4, text: 'Reads the chapter note: pieces that only reinforce do not count as the upper.' },
          { at: '09:39', who: 'cus_classifier', spent: 3, text: 'Sets the code under heading 6404, shoes with textile uppers.' },
          { at: '09:42', who: 'cus_classifier', spent: 2, text: 'Checks the rate, 16.9%, and that no license is needed.' },
          { at: '09:44', who: 'cus_classifier', spent: 2, text: 'Writes the reasoning and sends code and rate to the declarant.', doc: 'Classification decision' }
        ],
        ai: [
          { at: 'Mon Oct 5, 11:02', who: 'ai', text: 'Proposes heading 6403, leather uppers, with a score of 91 out of 100. The photos and the supplier\'s own code agree.' },
          { at: '11:03', who: 'ai', text: 'Attaches 8% duty. Shoes are on the list for full review, so the score changes nothing.' },
          { at: 'Wed Oct 7, 14:00', who: 'cus_classifier', spent: 2, text: 'Sees 62% mesh on a shoe that looks all leather, and requests a sample.', doc: 'Classification query' },
          { at: 'Fri Oct 9, 09:00', who: 'cus_classifier', spent: 2, text: 'Cuts it open and finds the mesh under every leather panel.' },
          { at: '09:05', who: 'cus_classifier', spent: 1, text: 'Overrules the proposal and approves heading 6404 at 16.9%.', doc: 'Classification decision' }
        ],
        decision: 'The shoe goes under heading 6404. The leather panels are reinforcements sewn onto a complete mesh shoe, so the upper is textile. On 3,000 pairs the duty is €11,154 and not €5,280. Because more styles are built this way, the specialist also applies for a binding ruling.',
        result: [
          ['Code on file after the data arrived', '7 days', '4 days'],
          ['First code proposed', '6404, after cutting', '6403, wrong']
        ]
      },
      wrong: [
        { what: 'The supplier\'s code is copied into the product master.', seen: 'At an audit, or when customs takes a sample from a container.', then: 'Back duty is worked out for every past shipment of the product, and the head of customs decides whether to disclose before being asked.' },
        { what: 'A shipper changes a material and keeps the article number.', seen: 'The new spec sheet does not match the old reasoning, if anybody compares them.', then: 'The product is classified again, and the code on file is closed with an end date.' }
      ],
      words: [
        ['Tariff heading', 'The first four digits of a tariff code, which name the family of goods.'],
        ['Upper', 'The part of a shoe above the sole.'],
        ['Chapter note', 'A legal definition at the head of a tariff chapter, binding for every code in it.'],
        ['Binding ruling', 'A written decision from customs that fixes the code of one product in advance.']
      ],
      real: [
        {
          who: 'Allstar Marketing, seller of the Snuggie',
          year: '2017',
          went: 'well',
          did: 'This American seller of a fleece blanket with sleeves contested the decision of US Customs to treat it as a garment.',
          result: 'The Court of International Trade ruled that it is a blanket. The duty rate for blankets was 8.5%, against 14.9% for the garment heading Customs had used.',
          by: 'US Court of International Trade, opinion of February 2017',
          kind: 'court',
          url: 'https://www.cit.uscourts.gov/sites/cit/files/17-15.pdf'
        },
        {
          who: 'Ford',
          year: '2024',
          went: 'badly',
          did: 'According to the US Justice Department, the carmaker imported vans from Turkey with sham rear seats so that they passed as passenger vehicles, at 2.5% duty instead of 25% for cargo vans.',
          result: 'Ford agreed to pay $365 million over about 162,833 vans. It did not admit liability.',
          by: 'Torres Trade Law, a law firm, summarizing the settlement in March 2024',
          kind: 'press',
          url: 'https://www.torrestradelaw.com/posts/Disguise-or-Artifice-Ford-Motor-Company-to-Pay-365-Million-Customs-Penalty/345'
        }
      ]
    },

    customs_declaration: {
      about: [
        'A container is on its way and its papers reach the customs desk: invoice, packing list, bill of lading, certificates. A declarant turns them into one declaration with a code, value and origin for every line, pays or books the duty and gets the goods released. Until then the box stays in the port.',
        'The declarant answers for what is lodged. A missing certificate costs storage for every day of waiting. A value that is too low costs nothing that day, and can be claimed years later with a penalty on top.'
      ],
      hand: [
        'The papers come in several emails, often in two versions. The declarant has to know which invoice is the final one, and a certificate still missing holds up the whole entry.',
        'Invoice lines rarely match the customs format. Units are converted, weights are split across lines, and one shifted row puts the wrong origin on everything below it.',
        'The customs value is more than the invoice price. Under most delivery terms, freight and insurance up to the border are added, and so are some payments billed separately.',
        'The system rejects a declaration whose lines do not add up to the header. It cannot reject one that adds up and leaves something out.',
        'A release can turn into a document check or a physical inspection. The declarant books the examination, and the trucker is told the container stays.'
      ],
      ai: [
        'Each line is read from the documents and carries the place it was read from, so the declarant can check it with one click.',
        'The request goes out as soon as a gap shows, often before the ship arrives. The assistant can only ask for what it can tell is missing.',
        'Totals, code, duty rate and preference papers are tested against rules. Passing them shows that the entry agrees with the documents, not that the documents are complete.',
        'Flagged lines and loose ends get read. Lodging makes the declarant responsible, so the button is not given to the machine.',
        'An officer asks why a value or an origin was declared. The answer comes from a person who can look at the goods, the contract and the shipper.'
      ],
      example: {
        title: 'Every total matched',
        start: 'On Monday, October 19, the papers arrive for a container of kitchen storage boxes from Ulmeris Home, 38 invoice lines worth €41,600. The ship docks on Thursday. A footnote on the packing list reads: "tooling invoiced separately, M-118".',
        hand: [
          { at: 'Mon Oct 19, 09:00', who: 'cus_trainee', spent: 5, text: 'Collects invoice, packing list and bill of lading from three emails.', doc: 'Entry document pack' },
          { at: '14:00', who: 'cus_declarant', spent: 22, text: 'Types the 38 lines with code, value, origin and weight.' },
          { at: '14:25', who: 'cus_declarant', spent: 8, text: 'Adds €3,200 freight and insurance. Stops at the footnote and asks Ulmeris what M-118 is.', doc: 'Missing document request' },
          { at: 'Tue Oct 20, 11:00', who: 'sh_shipper', text: 'Sends M-118: €9,000 paid to the factory for the molds of these boxes.' },
          { at: '11:30', who: 'cus_declarant', spent: 5, text: 'Raises the value to €53,800, checks the totals and lodges.', doc: 'Customs declaration' },
          { at: 'Thu Oct 22, 09:30', who: 'sh_customs', text: 'Releases the goods without an inspection.', doc: 'Customs release note' },
          { at: '09:40', who: 'cus_declarant', spent: 5, text: 'Passes the release to the ocean desk and the duty to Billing.', doc: 'Customs release confirmation' }
        ],
        ai: [
          { at: 'Mon Oct 19, 09:02', who: 'ai', text: 'Prefills all 38 lines. They add up to the invoice total to the cent, and every rule passes.' },
          { at: '09:03', who: 'ai', text: 'Notes one loose end: M-118 is named on the packing list and is not among the documents.' },
          { at: '11:00', who: 'cus_declarant', spent: 4, text: 'Reviews the flagged lines and the footnote, and asks Ulmeris for M-118.', doc: 'Missing document request' },
          { at: 'Tue Oct 20, 11:00', who: 'sh_shipper', text: 'Sends it: €9,000 for the molds.' },
          { at: '11:30', who: 'cus_declarant', spent: 5, text: 'Adds the €9,000 to the value and lodges the entry.', doc: 'Customs declaration' },
          { at: 'Thu Oct 22, 09:30', who: 'sh_customs', text: 'Releases the goods without an inspection.', doc: 'Customs release note' },
          { at: '09:35', who: 'cus_declarant', spent: 3, text: 'Sends the release on to the ocean desk.', doc: 'Customs release confirmation' }
        ],
        decision: 'The €9,000 is added. Ulmeris paid it to the factory to get these boxes made, so it is part of their value, wherever the bill went. Ulmeris chooses to put all of it on this first delivery. At 6.5%, duty is €3,497 instead of €2,912. The software spotted a missing paper. What the money had bought was a question only Ulmeris could answer.',
        result: [
          ['Lines typed by a person', '38', 'none'],
          ['Value declared', '€53,800', '€53,800']
        ]
      },
      wrong: [
        { what: 'Only what is on the invoice gets declared.', seen: 'When customs audits the shipper\'s books and finds payments to the factory that appear on no entry.', then: 'All entries of the period are reopened. Duty, interest and often a penalty are due, and the shipper asks who was told what.' },
        { what: 'A preference certificate does not cover the goods on the invoice.', seen: 'At a document check, or when customs verifies it with the issuing country.', then: 'The reduced rate is refused and the full duty is paid. The declarant asks the shipper for a corrected proof.' }
      ],
      words: [
        ['Lodge', 'To file the declaration with customs, which makes it binding.'],
        ['Customs value', 'The amount that duty is calculated on, often higher than the invoice price.'],
        ['Preference', 'A lower duty rate for goods that provably come from a partner country.'],
        ['Release', 'The word from customs that the goods may leave their control.']
      ],
      real: [
        {
          who: 'Wackler Spedition & Logistik',
          year: 'undated',
          went: 'well',
          did: 'This German freight company automated its transit and export declarations, which staff had typed item by item. These are not import entries.',
          result: 'The weekly work fell from 39 to 14 hours, and 16,000 declarations were automated in three months.',
          by: 'Digicust, the software vendor, in a customer story',
          kind: 'vendor',
          url: 'https://digicust.com/testimonials/wackler-logistics'
        },
        {
          who: 'Alexis',
          year: '2024',
          went: 'badly',
          did: 'According to a whistleblower and the US government, this American womenswear importer understated what its garments were worth, partly by leaving out fabric and trim it supplied to the makers.',
          result: 'It paid just under $7.7 million to settle. The company acknowledged errors and omissions on imports from 2015 through 2022.',
          by: 'FashionUnited, and the whistleblower\'s own law firm, in August 2024',
          kind: 'press',
          url: ['https://fashionunited.uk/news/business/us-brand-alexis-ordered-to-pay-7-7-million-dollars-for-avoiding-customs-duties/2024081577119', 'https://whistleblower.law/our-successes/7-6m-settlement-with-importer-alexis-llc-to-resolve-customs-fraud-allegations/']
        }
      ]
    },

    party_screening: {
      about: [
        'Every new customer, consignee and export shipment is checked against lists of people and companies that nobody may deal with, and against rules on goods with a military use. Most hits are two names that happen to look alike. An analyst clears each one with evidence, or stops the shipment.',
        'Clearing too fast is the expensive mistake. Authorities can fine a forwarder for carrying or paying for a banned party even when nobody meant to. Holding too much is costly too: cargo misses its ship and an honest customer is treated as a suspect.'
      ],
      hand: [
        'Names are searched one by one, in every spelling: a list may carry five versions of one surname. A short or common company name brings dozens of hits.',
        'Country, address, birth date and business decide most hits. A company can also be banned without being listed, when listed owners hold half of it or more, counted together.',
        'The product description is compared with the control lists. "Pump parts" is not enough: material and performance decide whether a license is needed.',
        'The log holds what was searched, on which list, on which day and why the hit was dismissed. An auditor treats a bare "false match" as no check at all.',
        'When doubt remains, the booking stops. Sales wants to know why, and until the head of customs has decided the analyst can say very little.'
      ],
      ai: [
        'Parties are screened again whenever a list changes, so a customer who was clean in March can raise an alert in June. It screens the names it is given.',
        'Obvious namesakes are closed with the reasons written out. For a new consignee, or where the evidence is thin, it only ranks and leaves the hit to the analyst.',
        'Descriptions are matched against dual-use and embargo rules. A vague description is returned as a question, not as a clearance.',
        'The analyst reads the evidence and may look behind the names on the shipment, at owners and directors. Stopping cargo is decided by the head of customs.',
        'A license application or a report to an authority is a legal statement by the company, and a named person makes it.'
      ],
      example: {
        title: 'Cleared on the name, stopped on the owners',
        start: 'On Wednesday, October 28, a new consignee, Cadravel Pumping, is entered for an export of six water pumps worth €18,400. Screening finds its name close to that of a listed shipping agent. The container is due to be booked that afternoon.',
        hand: [
          { at: 'Wed Oct 28, 10:00', who: 'cus_declarant', text: 'Screens the draft export entry and passes the hit on.', doc: 'Screening alert' },
          { at: '10:02', who: 'cus_compliance', spent: 3, text: 'Opens the list entry: a shipping agent with a similar name.' },
          { at: '10:05', who: 'cus_compliance', spent: 4, text: 'Another country, another trade: not the same firm. Then opens the registry extract: two owners, 30% and 25%.' },
          { at: '10:09', who: 'cus_compliance', spent: 3, text: 'Searches both owners. Both are on the list. Together they hold 55%.' },
          { at: '10:12', who: 'cus_compliance', spent: 1, text: 'Finds that these pumps are on no control list.' },
          { at: '10:13', who: 'cus_compliance', spent: 2, text: 'Records searches, extract and dates in the screening log.' },
          { at: '10:15', who: 'cus_compliance', spent: 2, text: 'Stops the booking and escalates with the evidence.', doc: 'Shipment hold notice' },
          { at: '14:00', who: 'cus_head', text: 'Decides that the pumps will not ship.', doc: 'Possible match escalation' }
        ],
        ai: [
          { at: 'Wed Oct 28, 10:00', who: 'ai', text: 'Ranks the name hit as probably false: different country and trade. Finds no control on the pumps.' },
          { at: '10:05', who: 'cus_compliance', spent: 2, text: 'Agrees on the name. The consignee is new, so also opens the registry extract.' },
          { at: '10:07', who: 'cus_compliance', spent: 2, text: 'Screens the two owners. Both are listed: 30% plus 25%.' },
          { at: '10:09', who: 'cus_compliance', spent: 2, text: 'Stops the booking and sends the evidence to the head of customs.', doc: 'Shipment hold notice' },
          { at: '14:00', who: 'cus_head', text: 'Decides that the pumps stay and has a report prepared.', doc: 'Possible match escalation' }
        ],
        decision: 'The pumps do not ship. Cadravel Pumping is on no list, and the alert that pointed at it was wrong. But two listed persons own 55% of it, so it counts as listed itself. That the pumps need no license does not matter: nothing may go to this buyer. The company reports the order to the authority.',
        result: [
          ['Booking stopped, after the alert', '15 min', '9 min'],
          ['Name hit on its own', 'false', 'false']
        ]
      },
      wrong: [
        { what: 'Analysts close alerts by habit.', seen: 'A review of the log finds the same sentence under hundreds of hits, or a bank freezes a payment.', then: 'The closed alerts of those months are worked again, and counsel decides whether the company has to report itself.' },
        { what: 'A list changes after the cargo has left.', seen: 'The nightly rescreening raises an alert on a shipment already at sea.', then: 'The ocean desk asks the line to hold the container at the next port, and no money moves until counsel has answered.' }
      ],
      words: [
        ['Denied party', 'A person or company that a government forbids others to do business with.'],
        ['Dual-use', 'Goods made for civil work that can also serve a military purpose.'],
        ['Screening log', 'The record of every search, and why each hit was closed or held.'],
        ['Registry extract', 'An official record of who owns and runs a company.']
      ],
      real: [
        {
          who: 'Toll Holdings',
          year: '2022',
          went: 'badly',
          did: 'This Australian freight forwarder grew by buying smaller firms, and its sanctions controls did not keep up. It paid and was paid for shipments linked to North Korea, Iran, Syria and listed companies.',
          result: 'It agreed to pay $6,131,855 to settle 2,958 apparent violations, which it had reported itself.',
          by: 'US Treasury, Office of Foreign Assets Control, release of April 2022',
          kind: 'regulator',
          url: 'https://ofac.treasury.gov/media/922441/download'
        }
      ]
    },

    order_entry: {
      about: [
        'Shippers who do not send orders system to system email them: a PDF, a spreadsheet, three lines of text. The order desk turns each into an order the warehouse can pick and a planner can put on a truck, and sends back a confirmation that names a ship date.',
        'The confirmation is a promise. A wrong article number sends the wrong goods, and a missed sentence about the delivery site sends the right goods to a gate they cannot pass. Either way somebody pays for a second trip.'
      ],
      hand: [
        'The sender\'s address usually gives the account. A forwarded mail or a shipper with several warehouses does not, and a sample order must not be booked like a sale.',
        'Fourteen lines take a few minutes. Cartons and pieces get mixed up, and a mistyped digit in an article number often points to another real article.',
        'Stock on the screen may already be promised to somebody else. A new delivery site has no record yet, so nothing warns about opening hours or vehicle size.',
        'The confirmation goes out with the date. Questions come back as replies to replies, and the answer can sit in one person\'s inbox.',
        'Mistakes surface late: a picker finds an empty location or a driver stands at a closed gate. Then the order is reopened under time pressure.'
      ],
      ai: [
        'It reads mail and attachment whatever the layout, including what is written below the signature, and builds the order in the right account.',
        'Codes, quantities and stock are checked against records. A new site has no record to check against, so the check can only say that it knows nothing.',
        'It confirms what is complete and asks about what is missing. It may not change a price or a promised day.',
        'Unsure orders, first deliveries to a consignee and changed promises go to a coordinator, who decides what Tidewell commits to.'
      ],
      example: {
        title: 'The last line under the signature',
        start: 'On Tuesday, November 3, Penvarra Garden emails an order: 14 lines of planters and soil, six pallets, to reach a new store, Cobbleholm, on Thursday. A postscript under the signature says the yard takes nothing over 7.5 tonnes, and only from 7 to 9.',
        hand: [
          { at: 'Tue Nov 3, 09:10', who: 'sh_shipper', text: 'Emails the order with a spreadsheet attached.', doc: 'Shipping order' },
          { at: '09:40', who: 'cs_order', spent: 1, text: 'Opens the attachment and picks the Penvarra account.' },
          { at: '09:41', who: 'cs_order', spent: 3, text: 'Types the new address, the date and 14 lines from the spreadsheet.' },
          { at: '09:44', who: 'cs_order', spent: 1, text: 'Checks stock. All 14 lines are there.' },
          { at: '09:45', who: 'cs_order', spent: 1, text: 'Confirms delivery for Thursday.', doc: 'Order confirmation' },
          { at: 'Thu Nov 5, 07:50', who: 'sh_driver', text: 'Arrives with a 40 tonne truck and is turned away at the store.' },
          { at: '08:15', who: 'cs_order', spent: 2, text: 'Rereads the email, finds the postscript and rebooks two small trucks for Friday.', doc: 'Transport order' }
        ],
        ai: [
          { at: 'Tue Nov 3, 09:10', who: 'ai', text: 'Creates the order and finds codes, quantities and stock all correct.' },
          { at: '09:11', who: 'ai', text: 'Cobbleholm is new. Copies the postscript into the delivery notes and holds the confirmation.' },
          { at: '09:30', who: 'cs_order', spent: 1, text: 'Reads the note and asks the planning trainee to check the site.' },
          { at: '10:00', who: 'ctl_trainee', text: 'Phones the store: nothing over 7.5 tonnes, a narrow yard, booking by phone.', doc: 'Delivery site check' },
          { at: '10:20', who: 'cs_order', spent: 1.5, text: 'Orders two small trucks, tells Penvarra the extra €180 and then confirms Thursday.', doc: 'Order confirmation' }
        ],
        decision: 'Thursday stands, on two small trucks, for €180 more than one large one. The desk tells Penvarra the price before confirming, because the shipper pays it and might have preferred another day. Nothing in the order itself was wrong. The limit sat in one sentence that had no field to go into.',
        result: [
          ['Delivered', 'Friday', 'Thursday'],
          ['Extra transport cost', '€500', '€180'],
          ['Wasted trip to the store', 'one', 'none']
        ]
      },
      wrong: [
        { what: 'The order is booked twice.', seen: 'A shipper resends a mail with "see attached, corrected" and both versions are keyed.', then: 'The warehouse or the consignee notices the double pallets. One order is canceled, or a truck brings the goods back.' },
        { what: 'A unit is read wrong: 12 cartons become 12 pieces.', seen: 'The pick list looks small, or the store counts the delivery.', then: 'The missing goods follow on the next truck at Tidewell\'s cost, and the article gets its unit written into the master data.' }
      ],
      words: [
        ['Consignee', 'The one who receives the goods, here the store.'],
        ['Master data', 'The stored records of articles, customers and sites that new orders are checked against.'],
        ['Delivery window', 'The hours in which the receiving site accepts a truck.'],
        ['Order confirmation', 'The written yes to the shipper, with the planned ship date.']
      ],
      real: [
        {
          who: 'STG Logistics',
          year: 'undated',
          went: 'well',
          did: 'This American intermodal and trucking company had AI read the orders that arrive by email, as PDFs, spreadsheets or plain text, and send them into its transport system. Before, staff typed them in, at 5 minutes each.',
          result: 'Of the orders the software processed, 95% needed no person, and the rest went to an operator. The vendor reports 80% lower order entry costs.',
          by: 'Pallet, the software vendor, in a customer story',
          kind: 'vendor',
          url: 'https://www.pallet.com/customers/stg-logistics'
        }
      ]
    },

    status_inquiry: {
      about: [
        'A consignee or shipper wants to know where their goods are. They quote an order number, a purchase order of their own, or only "the hinges from last week". A representative finds the load, reads three systems and answers with a status and a time.',
        'Most answers are routine, which is the danger. A time read off a screen sounds like a promise, and a factory or a store plans people around it. When it is wrong, the second call is a complaint, and somebody has already sent a shift home or kept one waiting.'
      ],
      hand: [
        'The caller\'s reference is often their own, not Tidewell\'s. Searching by name and date returns a week of similar deliveries to the same address.',
        'Each screen answers another question: when it left, when it was meant to arrive, where something was last scanned. Where the goods are right now is on none of them.',
        'When they disagree, the control tower is asked to trace the load. It phones the carrier, who phones the driver, and the customer waits.',
        'The reply names a time and says how firm it is. "On its way" without a time brings another call within the hour.',
        'The contact is logged under the order. If a promised time was missed, a complaint is opened so that somebody looks for the cause.'
      ],
      ai: [
        'It matches the message to an order and reads the live position. The position belongs to whatever carries the tracking device, which is not always the goods.',
        'It answers in seconds, at night too. It can pass on an estimate but cannot make one firm.',
        'When the customer disputes the answer, mentions damage or names a consequence, the history is summed up for a person.',
        'The representative finds out what really happened and offers what costs money or goodwill, within what the team leader has approved.'
      ],
      example: {
        title: 'The map showed an empty tractor',
        start: 'On Thursday, November 12, at 10:30, Umberline Assembly asks about four pallets of hinges due by noon. Its line stops at 14:00 without them. The carrier has unhooked the trailer at its yard 40 km away and sent the tractor, with the tracking unit, to another job beyond the town.',
        hand: [
          { at: 'Thu Nov 12, 10:30', who: 'sh_consignee', text: 'Calls: where are the hinges?', doc: 'Status inquiry' },
          { at: '10:31', who: 'cs_rep', spent: 2, text: 'Finds the order from the company name and the delivery date.' },
          { at: '10:33', who: 'cs_rep', spent: 2, text: 'Sees "dispatched" in one system, "arriving 11:40" in another and "at depot" on the carrier site.' },
          { at: '10:35', who: 'cs_rep', spent: 2, text: 'Does not guess. Asks the control tower to find the trailer.', doc: 'Trace request' },
          { at: '11:05', who: 'ctl_tracker', text: 'The trailer stands in the carrier\'s yard. A second tractor can bring it by 13:15, for €240.', doc: 'Trace result' },
          { at: '11:07', who: 'cs_rep', spent: 2, text: 'Gets the €240 approved and tells Umberline 13:15.', doc: 'Status reply' },
          { at: '11:10', who: 'cs_rep', spent: 1, text: 'Logs the call and opens a complaint for the missed noon.', doc: 'Service complaint' }
        ],
        ai: [
          { at: 'Thu Nov 12, 10:30', who: 'ai', text: 'Matches the order and reads the map: arriving 11:40.', doc: 'Status inquiry' },
          { at: '10:31', who: 'ai', text: 'Sends that time to Umberline.', doc: 'Status reply' },
          { at: '10:40', who: 'ai', text: 'Umberline writes that no truck is on the road from that side and its line stops at 14:00. Passes it on.' },
          { at: '10:42', who: 'cs_rep', spent: 1, text: 'Sees "at depot" on the carrier site and asks for a trace.', doc: 'Trace request' },
          { at: '10:52', who: 'ctl_tracker', text: 'The trailer is in the carrier\'s yard. A second tractor can do 13:15, for €240.', doc: 'Trace result' },
          { at: '10:55', who: 'cs_rep', spent: 1.5, text: 'Gets the €240 approved, calls Umberline and takes back the 11:40.', doc: 'Status reply' },
          { at: '10:58', who: 'cs_rep', spent: 1, text: 'Logs it, with the wrong time the assistant gave, and opens a complaint.', doc: 'Service complaint' }
        ],
        decision: 'The team leader approves €240 for a second tractor, because a stopped line at Umberline would cost the account far more. The representative withdraws the 11:40 by phone and says why. The machine reported the position correctly. It was the position of an empty tractor.',
        result: [
          ['First time given to Umberline', '11:07, 13:15', '10:31, 11:40'],
          ['Correct time given', '11:07', '10:55']
        ]
      },
      wrong: [
        { what: 'A shipment shows as delivered and is not there.', seen: 'The consignee calls with the signed status in front of them and an empty dock.', then: 'The signature, the time and the place of the scan are pulled. Often it went to a neighbor or was scanned at the depot.' },
        { what: 'An estimate is repeated after it has died.', seen: 'The same customer asks three times and hears the same hour, which has passed.', then: 'The team leader puts one person on the order until it arrives, and the key account manager calls the customer.' }
      ],
      words: [
        ['Proof of delivery', 'The signed note or scan showing that the receiver took the goods.'],
        ['Tractor', 'The powered front part of a truck, which can swap trailers.'],
        ['Trace', 'A search by phone and data for a load that the systems have lost.'],
        ['Estimated arrival', 'A time calculated from position and speed, not a promise.']
      ],
      real: [
        {
          who: 'DispatchTrack',
          year: '2026',
          went: 'well',
          did: 'This American maker of delivery software lets an AI agent handle the replies that customers send to delivery messages, from "where is my order" to rescheduling.',
          result: 'By its internal data, 90% of these replies are resolved without a person, and one in ten is passed to a human.',
          by: 'DispatchTrack, press release of July 2026',
          kind: 'vendor',
          url: 'https://www.dispatchtrack.com/blog/dispatchtracks-dt-agent-resolves-90-of-customer-delivery-questions-without-human-intervention/'
        },
        {
          who: 'US Postal Service',
          year: '2016',
          went: 'badly',
          did: 'Customers follow parcels by the carriers\' scans. Auditors checked 25.5 million delivery scans made between 7 p.m. and the next morning\'s departure, from July to December 2016.',
          result: 'About 1.9 million, or 7%, were improper scans made at the delivery unit and not at the address. For another 8.3 million there was no location to check.',
          by: 'US Postal Service Office of Inspector General, audit of October 2017',
          kind: 'audit',
          url: 'https://www.oversight.gov/sites/default/files/oig-reports/DR-AR-18-001.pdf'
        }
      ]
    },

    cargo_claim: {
      about: [
        'A delivery is signed as damaged or short, or a shipper sends a claim. A coordinator collects the evidence, works out where on the way it happened and who owes how much, then claims from the carrier or insurer and answers the customer.',
        'Short deadlines run from the moment of delivery, and a carrier who was not told in writing in time gets an easy defense. The amounts also differ: what the customer lost and what a carrier must pay by law can be far apart, and somebody carries the gap.'
      ],
      hand: [
        'The pieces sit with different people: the signed note with the driver\'s company, photos on a consignee\'s phone, the invoice with the shipper. Each request costs a day.',
        'Visible damage must be written down at delivery. On international road haulage, hidden damage must be reported in writing within seven days, Sundays and holidays not counted.',
        'Every handover is checked: dock scan, seal number, load photo, signature. The damage happened between the last clean record and the first bad one.',
        'By law a road carrier across borders usually owes at most 8.33 units of account, called SDR, per kilo. Own contracts may promise the shipper more.',
        'The claim goes out with all papers, and answers take weeks. A reminder forgotten can let a time limit run out.',
        'The letter says what is paid, what is not and on which ground. Finance books a credit only from an approved request.'
      ],
      ai: [
        'It pulls signed note, photos, invoice and scans into one file and lists what is still missing.',
        'Dates and limits are calculated from the contract and the convention. That a photo exists is easy to check, what it shows much less.',
        'Drafts are written from what the file says. If the file is read wrongly, the draft is wrong and reads just as well.',
        'The coordinator looks at the pictures, decides who is liable and approves money. The assistant cannot pay or concede anything.',
        'A large or repeated loss is a matter of trust. The account manager explains it in person before the letter arrives.'
      ],
      example: {
        title: 'Crushed before it left our dock',
        start: 'On Tuesday, November 17, Cuppervale claims €6,480 for 12 espresso machines, 144 kilos, signed as crushed at delivery abroad the day before. Tidewell stored and loaded them, a road carrier drove them. The carrier\'s legal limit would be about €1,440.',
        hand: [
          { at: 'Tue Nov 17, 09:00', who: 'sh_shipper', text: 'Files the claim with invoice and the consignee\'s photos.', doc: 'Cargo claim' },
          { at: 'Wed Nov 18, 09:00', who: 'cs_claims', spent: 0.5, text: 'Gathers the signed delivery note, scans and seal number from three inboxes.' },
          { at: '09:30', who: 'cs_claims', spent: 0.25, text: 'Finds the damage noted at delivery, so the carrier cannot plead a late notice.' },
          { at: '10:00', who: 'cs_claims', spent: 0.25, text: 'Holds the carrier liable in writing, to be safe.', doc: 'Carrier claim notice' },
          { at: '10:15', who: 'cs_claims', spent: 0.25, text: 'Asks the dock for its load photos.', doc: 'Custody record request' },
          { at: 'Thu Nov 19, 14:00', who: 'cs_claims', spent: 0.5, text: 'Enlarges the dock photo: the bottom cartons are already dented under the stretch film.' },
          { at: '14:30', who: 'cs_claims', spent: 0.25, text: 'Decides the fault is Tidewell\'s: full invoice value under the contract.' },
          { at: '14:45', who: 'cs_claims', spent: 0.25, text: 'Withdraws the notice to the carrier.' },
          { at: '15:00', who: 'cs_claims', spent: 0.25, text: 'Writes to Cuppervale and has €6,480 credited.', doc: 'Credit note request' }
        ],
        ai: [
          { at: 'Tue Nov 17, 09:02', who: 'ai', text: 'Builds the file with 20 photos, among them the dock photo taken at loading.' },
          { at: '09:03', who: 'ai', text: 'Counts that photo as proof the pallet left complete. Drafts a claim on the carrier and a €1,440 offer to Cuppervale.' },
          { at: '10:00', who: 'cs_claims', spent: 0.5, text: 'Opens the pictures before the drafts and sees dented cartons in the dock photo.' },
          { at: '10:30', who: 'cs_claims', spent: 0.25, text: 'Drops both drafts: the damage was there before the truck was loaded.' },
          { at: '10:45', who: 'cs_claims', spent: 0.25, text: 'Approves €6,480 and sends Finance the request.', doc: 'Credit note request' }
        ],
        decision: 'Cuppervale gets €6,480 and Tidewell pays it itself. The carrier answers for what happens on the road, and this happened in Tidewell\'s warehouse, where the contract promises the invoice value. Passing on the carrier\'s limit of €1,440 would have left the shipper €5,040 short for a fault that was not the carrier\'s.',
        result: [
          ['Cuppervale has an answer', 'after two days', 'the same morning'],
          ['Credited to Cuppervale', '€6,480', '€6,480'],
          ['First figure on the table', 'none', '€1,440, too low']
        ]
      },
      wrong: [
        { what: 'The delivery note is signed clean and the damage turns up on unpacking.', seen: 'A call a few days later with photos of broken goods in opened cartons.', then: 'The coordinator sends the written notice at once, inside the seven days, and then argues from packaging and load photos.' },
        { what: 'A claim on the carrier is left unanswered until it is too old.', seen: 'At month end, as an open amount that nobody has chased.', then: 'The customer has been paid and the money cannot be recovered. It is booked as a loss, and the reminder dates go into a shared list.' }
      ],
      words: [
        ['Notice of damage', 'The written message to the carrier that keeps the right to claim.'],
        ['SDR', 'Special Drawing Right, a unit of account of the International Monetary Fund.'],
        ['Liability limit', 'The most a carrier or warehouse must pay, however much the goods were worth.'],
        ['Credit note', 'A document that reduces what the customer owes.']
      ],
      real: [
        {
          who: 'Knapfield v C.A.R.S Holdings',
          year: '2022',
          went: 'badly',
          did: 'A poorly strapped 1948 Talbot rolled into a Mercedes on a car transporter. The owner argued willful misconduct, which would have removed the weight limit on the carrier\'s liability.',
          result: 'The English court found negligence only, so the limit of 8.33 SDR a kilo held, for a Mercedes said to be worth about 9.5 million euros.',
          by: 'DAC Beachcroft, the law firm that acted for the winning defendants',
          kind: 'court',
          url: 'https://www.dacbeachcroft.com/en/what-we-think/commercial-court-upholds-cmr-convention-limits-knapfield-v-cars-holdings-ltd-ors-2022'
        }
      ]
    },

    tender_response: {
      about: [
        'A shipper that wants a new warehouse and transport partner sends out a tender: a thick pack of questions, volume files and contract terms, with a closing date. Tidewell has to say how it would run the operation, how many people and trucks that takes, and what each pallet, order line and load would cost.',
        'The price stands for years. It rests on the shipper\'s own data, which describes last year. If the business is about to change and the bid misses it, Tidewell either loses the tender or wins a contract that loses money every week.'
      ],
      hand: [
        'Questions hide in annexes and in the draft contract, not only in the questionnaire. A missed mandatory answer can end the bid before anybody reads the price.',
        'Order files arrive with returns mixed in, two product codes for one item and no carton sizes. Days go by before the first pick hour can be calculated.',
        'Every rate follows from an assumed speed: lines picked an hour, pallets moved an hour. The CFO approves the margin and sees the total, rarely the assumption underneath.',
        'Text comes from old bids, sometimes with the name of the wrong customer in it. The answers about people, safety and systems must still be true this year.',
        'The portal closes at a set hour. Any doubt found now can only be written down as an assumption, because the period for questions has passed.'
      ],
      ai: [
        'It lists every requirement with its page and date. It cannot tell which demand the shipper would drop, so it marks mandatory ones and leaves that judgment to the bid team.',
        'It counts lines, cartons, delivery addresses and seasons, and reports where the data and the tender text do not describe the same business. It does not guess which one is right.',
        'Drafts come from past bids and current policies, each with its source. A certificate or a headcount that has lapsed still reads well, so somebody checks every such claim.',
        'The engineer chooses the layout, shifts and equipment, and sets the picking speeds from sites that Tidewell really runs. These few numbers drive most of the price.',
        'The Chief Commercial Officer sets the margin with the CFO and decides what Tidewell promises and what it will not. A promise in a tender becomes a clause in the contract.'
      ],
      example: {
        title: 'Priced for pallets, ordered in cartons',
        start: 'Wyncrest Garden, a maker of pots and garden tools, asks on Monday, March 2, for bids on a five-year contract from 2027. Its 2025 data shows 84,000 order lines to 38 addresses, mostly whole pallets. Bids close on March 27. Questions close on March 13.',
        hand: [
          { at: 'Mon Mar 2, 09:00', who: 'cs_bdm', spent: 6, text: 'Reads the tender pack and lists 112 questions and requirements.', doc: 'Request for proposal' },
          { at: 'Mar 3 to 13', who: 'sol_design', spent: 24, text: 'Cleans the order file and models space, labor and trucks on the 38 addresses.' },
          { at: 'Mar 16 to 18', who: 'sol_design', spent: 8, text: 'Builds the cost model on whole pallets.', doc: 'Cost model' },
          { at: 'Thu Mar 19, 10:00', who: 'cfo', spent: 2, text: 'Approves the margin on the total.', doc: 'Cost model' },
          { at: 'Mar 20 to 24', who: 'cs_bdm', spent: 14, text: 'Copies answers from old bids. On page 4, sees that Wyncrest will drop its wholesaler and supply about 600 garden centers itself.' },
          { at: 'Fri Mar 27, 09:00', who: 'cs_bdm', spent: 6, text: 'Adds one line of assumptions about order size and submits the proposal.', doc: 'Proposal' }
        ],
        ai: [
          { at: 'Mon Mar 2, 09:00', who: 'ai', text: 'Turns the pack into 112 requirements with their dates.', doc: 'Request for proposal' },
          { at: '11:00', who: 'ai', text: 'Flags that the order file has 38 delivery addresses, while page 4 speaks of about 600 garden centers from 2027.' },
          { at: '14:00', who: 'sol_design', spent: 2, text: 'Reads both and has the business development manager ask Wyncrest what a 2027 order looks like.' },
          { at: 'Wed Mar 11, 16:00', who: 'sh_shipper', text: 'Answers: about 310,000 lines a year, most of them single cartons.' },
          { at: 'Mar 12 to 20', who: 'sol_design', spent: 20, text: 'Designs carton picking, more dock doors for small loads and a spring shift.', doc: 'Solution design' },
          { at: 'Mon Mar 23, 09:00', who: 'sol_design', spent: 2, text: 'Prices per carton line, with bands for volume.', doc: 'Cost model' },
          { at: 'Tue Mar 24, 10:00', who: 'cco', spent: 4, text: 'Agrees the margin with the CFO, sets the bands and refuses a fixed price per pallet.', doc: 'Bid approval' },
          { at: 'Thu Mar 26, 15:00', who: 'cs_bdm', spent: 2, text: 'Checks the drafted answers and submits a day early.', doc: 'Proposal' }
        ],
        decision: 'The bid is priced on cartons, with a rate per line that changes if volume leaves the band. The data was clean and correct, and it described a business that would no longer exist. Picking single cartons needs about 6,200 hours a year, not the 3,400 for whole pallets. At €26 an hour the extra 2,800 hours cost €72,800 a year, or €364,000 over the contract.',
        result: [
          ['Pick hours a year in the price', 'about 3,400', 'about 6,200'],
          ['Question about 2027 orders', 'never asked', 'answered on March 11']
        ]
      },
      wrong: [
        { what: 'The assumed picking speed comes from a site with small, light goods.', seen: 'In the first months of the contract, when every shift ends with orders left over.', then: 'Operations times the real work, and the Head of Solutions and Improvement reopens the rate under the assumptions written into the bid.' },
        { what: 'A drafted answer promises something Tidewell does not do, such as weekend dispatch.', seen: 'When the shipper pastes the answer into the contract and asks for the first Saturday.', then: 'The business development manager either withdraws it before signature or the cost of doing it is added to the price.' }
      ],
      words: [
        ['Tender', 'A formal invitation to several suppliers to bid for the same work.'],
        ['Rate card', 'The list of agreed prices: per pallet stored, per line picked, per load.'],
        ['Order line', 'One product on one order, whatever the quantity.'],
        ['Clarification question', 'A question a bidder may ask before a set date; the answer usually goes to all bidders.']
      ]
    },

    edi_onboarding: {
      about: [
        'A new customer signs, and from the first day its computer has to send orders that the warehouse system can act on, and receive stock and shipping messages back. These messages are called EDI. Every company fills them in its own way, so each field has to be matched and tested before goods move.',
        'A message can be perfectly formed and still mean something else to the other side. Then nothing turns red. The wrong quantity is picked, loaded and driven to a customer of the customer, who is the first to notice.'
      ],
      hand: [
        'The guide is often the customer\'s generic one, years old. What the files really contain shows only in samples, and those are usually picked because they look tidy.',
        'Field by field into a table: order number, item, quantity, unit, date, address. An empty optional field looks harmless, since the guide allows it.',
        'Each test file that fails gives one error at a time. A fix travels to the customer\'s developer and back, often with a day in between.',
        'A wrong carton size or weight here upsets every later pick, pallet and freight bill. Opening stock is counted against the old warehouse\'s list, which rarely agrees.',
        'Test orders are typed for the test and behave well. Sign-off means that the listed cases passed, not that last Tuesday\'s real orders would have.'
      ],
      ai: [
        'It reads the EDI guide beside the samples and proposes a match for every field, with a confidence. Where the guide and the files disagree, it shows both and leaves the choice open.',
        'It writes the code and the test cases and runs them in minutes. A passed test proves that a file is well formed, not that the two sides mean the same by it.',
        'Missing units, double item codes and impossible weights come out as a list. Which of two codes is the live one, only the customer knows.',
        'The developer decides every rule that the guide does not settle, such as what an empty field means. A default is a business decision, even when it takes one line of code.',
        'Real orders from a past week are run through to the pick list, and the customer\'s own order desk reads the result. The project manager signs only after that.'
      ],
      example: {
        title: 'Ten of what?',
        start: 'Nibbridge Pet Supplies, a cat litter maker, moves to Tidewell, with go-live on Monday, June 1. It sells to shops in cartons and to wholesalers in pallets of 48 cartons. Its order message has a quantity field and an optional unit field.',
        hand: [
          { at: 'Mon Apr 27, 09:00', who: 'sol_integration', spent: 6, text: 'Collects the guide and twelve sample orders, all from shops.', doc: 'Integration specification' },
          { at: 'Apr 28 to May 6', who: 'sol_integration', spent: 16, text: 'Maps every field. An empty unit is read as cartons, the basic unit in the item list.', doc: 'Field mapping document' },
          { at: 'May 7 to 20', who: 'sol_integration', spent: 22, text: 'Codes the mappings and fixes test files until all of them are accepted.', doc: 'Test results report' },
          { at: 'May 21 to 22', who: 'sol_impl', spent: 8, text: 'Loads items, addresses and stock and checks them.', doc: 'Item master file' },
          { at: 'May 26 to 28', who: 'sol_impl', spent: 8, text: 'Runs the joint tests with typed orders and signs off.', doc: 'Go-live checklist' },
          { at: 'Tue Jun 2, 11:40', who: 'sh_consignee', text: 'A wholesaler calls: it ordered 10 pallets and received 10 cartons.' }
        ],
        ai: [
          { at: 'Mon Apr 27, 09:00', who: 'ai', text: 'Reads the guide, the twelve samples and three months of past orders, and proposes the field mapping.', doc: 'Integration specification' },
          { at: '09:20', who: 'ai', text: 'All test files pass. It flags that 140 of 2,000 past order lines carry no unit, and suggests reading them as cartons.' },
          { at: 'Tue Apr 28, 10:00', who: 'sol_integration', spent: 12, text: 'Reviews the mapping and asks Wim Nauta, on the Nibbridge order desk, about the 140 lines.', doc: 'Field mapping document' },
          { at: 'Thu Apr 30, 15:00', who: 'sh_shipper', text: 'Wim Nauta answers: empty means our usual unit, which is pallets for wholesalers and cartons for shops.' },
          { at: 'Mon May 4, 09:00', who: 'sol_integration', text: 'Sets the rule: a line without a unit goes back to Nibbridge. No default.' },
          { at: 'May 18 to 22', who: 'sol_impl', spent: 12, text: 'Runs a real week of orders to the pick lists, checks them with Nibbridge and signs off.', doc: 'Go-live checklist' }
        ],
        decision: 'No default. The suggestion fitted the item list and would have been right for most lines, but not for the wholesalers, whose 10 means 480 cartons. A list of customer types inside Tidewell\'s code would go stale without anyone noticing. So the order desk that knows has to say the unit on every line.',
        result: [
          ['Wholesale order for 10 pallets', '10 cartons sent', '10 pallets sent'],
          ['Unit question raised', 'after go-live', 'five weeks before it']
        ]
      },
      wrong: [
        { what: 'The customer changes its message after go-live, for example a new item code or a second delivery date.', seen: 'Orders drop into an error queue, or worse, load with a field ignored.', then: 'The integration developer holds the affected orders, updates the mapping and replays them once the customer confirms.' },
        { what: 'An order is received twice because the customer resends a file after a timeout.', seen: 'When the same delivery is staged on two dock doors, or the consignee refuses the second truck.', then: 'The second copy is canceled, and the check on order numbers is changed to reject repeats.' }
      ],
      words: [
        ['EDI', 'Electronic data interchange: business messages passed from one computer system to another.'],
        ['Field mapping', 'The table that says which field on one side feeds which on the other.'],
        ['Item master', 'The list of all products with their sizes, weights, units and handling rules.'],
        ['Go-live', 'The day from which real orders run through the new connection.']
      ],
      real: [
        {
          who: 'KFC',
          year: '2018',
          went: 'badly',
          did: 'This fried chicken chain moved its deliveries to a new logistics provider, DHL. In the first week, operational problems left many of its roughly 900 British restaurants without chicken.',
          result: 'By February 19, 562 restaurants were closed and 338 were open. DHL said a number of deliveries had been incomplete or delayed. The report does not name a data fault.',
          by: 'Fortune, February 2018',
          kind: 'press',
          url: 'https://fortune.com/2018/02/19/kfc-closed-chicken-shortage/'
        },
        {
          who: 'Heartland Logistics Group',
          year: '2024',
          went: 'well',
          did: 'This American transport provider for farm businesses moved its customer connections to Orderful, a cloud EDI service, because every client\'s messages differed.',
          result: 'According to the vendor, bringing a new customer on fell from six months to five days, and no extra staff were needed to manage EDI.',
          by: 'Orderful, the software vendor, case study of January 2024',
          kind: 'vendor',
          url: 'https://orderful.com/resources/heartland'
        }
      ]
    },

    slotting: {
      about: [
        'Every item in the warehouse has a home, the pick face, where pickers take from it. The best places are few: close to the packing tables and between knee and shoulder. A review looks at what has been ordered lately and decides which items deserve those places and which move back.',
        'Orders change with seasons, promotions and new ranges, and the layout does not change with them. Pickers walk past slow goods to reach fast ones, and heavy cases end up where someone has to lift them from the floor or above the head.'
      ],
      hand: [
        'Three months of order lines, minus returns and test orders. Items without a length or weight are measured on the floor with a tape and a scale, one by one.',
        'Picks and cube per item in one sheet. A small item picked often and a bulky one picked rarely look alike unless both columns are read together.',
        'Heavy goods stay at waist height, liquids never above food or paper, and some customers want their goods apart. These rules live partly in heads.',
        'A move needs an empty target, a lift truck and a quiet hour. One move often waits for another, so the order on the list matters.',
        'A move done but not booked sends the next picker to an empty shelf. New minimum quantities decide when the truck brings more.'
      ],
      ai: [
        'It takes in new orders, sizes and the forecast every night, so a rising item shows within days. A wrong size in the item list still produces a confident, wrong proposal.',
        'Each move is weighed: walking saved against the minutes it takes to carry out. It counts meters well, and sees a queue in an aisle only if the layout data holds the widths.',
        'Only approved moves become tasks, timed for hours with few pickers, and the refill levels change with them. A blocked or damaged rack still needs a person on the floor.',
        'The engineer reads the list against weight, safety and customer rules and walks the busiest aisle. A shorter route that nobody can drive is no saving.'
      ],
      example: {
        title: 'Thirty fast movers in one aisle',
        start: 'For Noorbeck Household, a maker of cleaning products, spring orders have shifted by Monday, April 6. The system proposes 96 moves that would cut pickers\' walking by 14 kilometers a day. Thirty of the busiest items would all go into aisle 3, next to packing.',
        hand: [
          { at: 'Mon Apr 6, 08:00', who: 'sol_analyst', spent: 6, text: 'Exports three months of order lines and removes returns.', doc: 'Cleaned order history' },
          { at: 'Tue Apr 7, 09:00', who: 'sol_grad', spent: 4, text: 'Measures 60 items that have no size.', doc: 'Carton measurement sheet' },
          { at: 'Wed Apr 8, 09:00', who: 'sol_ci', spent: 3, text: 'Ranks items by picks and cube.' },
          { at: 'Mon Apr 13, 09:00', who: 'sol_ci', spent: 4, text: 'Picks 40 moves and spreads the fast items over two aisles from experience.', doc: 'Slotting proposal' },
          { at: 'Tue Apr 14, 09:00', who: 'sol_ci', spent: 2, text: 'Fits the moves around the shifts.', doc: 'Slotting move list' },
          { at: 'Mon Apr 27, 16:00', who: 'wh_inventory', spent: 1, text: 'Books the new locations and refill levels after the last move.', doc: 'Replenishment settings' }
        ],
        ai: [
          { at: 'Mon Apr 6, 05:00', who: 'ai', text: 'Ranks all items and proposes 96 moves, 30 of them into aisle 3.', doc: 'Slotting proposal' },
          { at: '08:00', who: 'sol_ci', spent: 2, text: 'Checks the moves against weight and customer rules.' },
          { at: '10:00', who: 'sol_ci', spent: 1, text: 'Walks aisle 3: two order picking trucks cannot pass, and six pickers work the afternoon wave.' },
          { at: '11:00', who: 'sol_ci', spent: 2, text: 'Splits the 30 items between aisles 3 and 5 and approves the changed batch.', doc: 'Slotting move list' },
          { at: 'Apr 7 to 9', who: 'ai', text: 'Issues the moves as tasks in quiet hours and resets refill levels.', doc: 'Replenishment settings' }
        ],
        decision: 'The engineer approves the moves but splits the 30 items over two aisles, which saves 11 kilometers a day instead of 14. In one narrow aisle they would have drawn nearly every picker to the same spot. The three kilometers given up cost less than pickers standing in line at its entrance.',
        result: [
          ['Last move done', 'April 27', 'April 9'],
          ['Daily walking saved', 'not worked out', '11 km']
        ]
      },
      wrong: [
        { what: 'The master data says a case is small and light, and it is neither.', seen: 'A picker finds that the move does not fit the shelf, or a 20 kilo case arrives at shoulder height.', then: 'The item is measured again, the record corrected and the move reversed.' },
        { what: 'A promotion lifts an item for two weeks and the system moves it forward just as demand drops.', seen: 'In the improvement results, when pick hours do not fall as promised.', then: 'The engineer marks promotion weeks so that they do not count, and the item stays put.' }
      ],
      words: [
        ['Pick face', 'The shelf or floor spot from which pickers take single cartons or pieces.'],
        ['Slotting', 'Deciding which item sits in which location.'],
        ['Replenishment', 'Refilling a pick face from the reserve stock stored higher up or further back.'],
        ['Wave', 'Orders handed to the pickers together, to be worked as one group.']
      ],
      real: [
        {
          who: 'GEODIS',
          year: 'undated',
          went: 'well',
          did: 'This logistics company describes a client site where picking robots crowded around the busiest items. It took 26 products that made up half the volume and placed them in four locations in different aisles.',
          result: 'The company reports 50% less congestion than in the previous peak season and a 30% improvement in units per hour. It changed how waves are built at the same time and does not name the client.',
          by: 'GEODIS, on its own website',
          kind: 'company',
          url: 'https://geodis.com/us-en/blog/real-world-warehouse-optimization-results-impact'
        }
      ]
    },

    freight_audit: {
      about: [
        'After every load the carrier sends a bill: the price of the run, a fuel surcharge and sometimes extras for waiting, a second delivery attempt or goods taken back. Before paying, Tidewell checks that the delivery happened, that each charge was agreed and that the same work has not been billed before.',
        'Each bill is small and there are thousands, so a wrong extra is easy to pay and hard to claw back. Loads that were delivered but not yet billed matter too: left out of the month end, they make freight margin look better than it is.'
      ],
      hand: [
        'The signed delivery receipt may come by email, as a phone photo or not at all. Without it the invoice waits, and the carrier calls about its money.',
        'The load number links the invoice to the rate confirmation, the sheet on which the price was agreed. A carrier that types its own reference breaks the link.',
        'Fuel has a percentage that changes, waiting has free hours, extras need somebody\'s approval. Each invoice is checked against its own load, not against other carriers\' loads.',
        'Signature, date, pallet count and anything scribbled at the bottom. A note of damage changes what may be paid and starts a claim.',
        'The dispute names the charge, the agreed rate and the evidence. Then it sits until the carrier sends a corrected invoice, sometimes past the month end.',
        'Approved invoices go into the next payment run. Loads with no bill yet are priced from the rate confirmation and booked as cost anyway.'
      ],
      ai: [
        'The agent writes to the carrier until the receipt arrives and files it against the load. It does not accept a photo in which the signature cannot be seen.',
        'It reads the charges, and on the receipt the date, signature and handwritten notes. A faint or doubtful note is marked as unread, not guessed.',
        'Each line is compared with the agreed price, the contract and tracked events, and with other loads at the same address that day. A match proves a price, not that work was done.',
        'A clean invoice goes to payment. For an overcharge it drafts the dispute, but it may not decide what a carrier is owed for a wasted trip.',
        'The analyst hears both sides, rules on the extra and approves large payments. The carrier can answer the ruling, and a wrong one costs more than the charge.'
      ],
      example: {
        title: 'One set of empties, two return charges',
        start: 'Two carriers each bill €240 for taking empty roll cages back from the same store on Tuesday, May 12. Imbrook Haulage collected 22 cages that morning. Wexmarsh Freight had been booked by the afternoon shift for the same job. Each charge was agreed in writing.',
        hand: [
          { at: 'Mon May 18, 09:00', who: 'fin_audit', spent: 3, text: 'Chases Wexmarsh for the signed delivery receipt.', doc: 'Proof of delivery' },
          { at: 'Tue May 19, 10:00', who: 'fin_audit', spent: 2, text: 'Matches the Wexmarsh invoice to its load and rate confirmation.', doc: 'Freight invoice' },
          { at: '10:02', who: 'fin_audit', spent: 3, text: 'Checks each line. The return was booked at €240.' },
          { at: '10:05', who: 'fin_audit', spent: 2, text: 'Reads the receipt: signed, on time, no damage.' },
          { at: '10:07', who: 'fin_audit', spent: 4, text: 'Approves and posts it. Imbrook\'s bill for the same store passed on Friday.', doc: 'Payment approval' }
        ],
        ai: [
          { at: 'Tue May 12, 17:00', who: 'ai', text: 'Asks Wexmarsh for the receipt and files it when it arrives.', doc: 'Proof of delivery' },
          { at: 'Mon May 18, 08:00', who: 'ai', text: 'Matches both return charges to one store and one day. Only the Imbrook receipt shows cages loaded, at 09:10.' },
          { at: '09:00', who: 'fin_audit', spent: 1, text: 'Asks the dispatcher whether there were two sets of cages.', doc: 'Accessorial query' },
          { at: '09:20', who: 'ctl_dispatcher', spent: 0.5, text: 'Confirms one set. Both shifts booked it.' },
          { at: '09:30', who: 'fin_audit', spent: 2, text: 'Rules that Wexmarsh is owed the €90 call-out, not €240, and sends the dispute.', doc: 'Invoice dispute' }
        ],
        decision: 'Imbrook gets €240. Wexmarsh gets €90, the contract\'s charge for arriving and finding nothing, because its driver did go there on a written booking. Refusing everything would have made the carrier pay for two Tidewell shifts not talking. The double booking goes back to the Control Tower.',
        result: [
          ['Paid for one set of cages', '€480', '€330'],
          ['Double booking', 'not noticed', 'found on May 18']
        ]
      },
      wrong: [
        { what: 'A carrier sends the same invoice again with a new number.', seen: 'The load already has an approved bill, if anyone looks by load and not by invoice number.', then: 'The second is rejected. If it was paid, the sum comes off the next remittance with a note to the carrier.' },
        { what: 'Waiting time is billed although the truck arrived late for its slot.', seen: 'The gate log shows a later arrival than the invoice claims.', then: 'The analyst sends the carrier the gate time and pays only what the contract allows from the booked slot.' }
      ],
      words: [
        ['Rate confirmation', 'The written price for one load, agreed with the carrier before it moves.'],
        ['Fuel surcharge', 'An extra percentage on the freight price that follows the price of diesel.'],
        ['Accessorial', 'Any charge beyond the run itself, such as waiting or a second attempt.'],
        ['Accrual', 'A cost booked for work already done whose invoice has not arrived.']
      ],
      real: [
        {
          who: 'The US Department of Defense',
          year: '2009',
          went: 'badly',
          did: 'The American defense ministry paid carriers electronically for freight. Its inspector general examined whether duplicate and wrong payments were being caught and recovered before the government\'s after-the-fact auditors got to them.',
          result: 'Of $2.3 billion paid in fiscal 2007, the auditors estimated that $33.9 million to $68 million in duplicate and improper payments should have been identified.',
          by: 'Inspector General of the Department of Defense, report D-2009-072',
          kind: 'audit',
          url: 'https://media.defense.gov/2009/Apr/09/2001713251/-1/-1/1/09-072.pdf'
        }
      ]
    },

    customer_billing: {
      about: [
        'When a month closes, every customer gets one invoice for what Tidewell did with its goods: pallets in and out, days in storage, order lines picked, freight, and extra work such as relabeling or overtime. Each customer has its own prices, price steps and monthly minimum.',
        'Much of the extra work is noted on paper or agreed by email, so some is never billed. And a customer who cannot trace a charge holds back payment on the whole invoice, not only on the line in doubt.'
      ],
      hand: [
        'Four exports with different cut-off times. A pallet that left at midnight on the last day can be counted in two months or in none.',
        'Sheets from shift supervisors say what was done and for how many hours, seldom why or who asked. Some arrive after the invoice has gone.',
        'Tiers and minimums sit in contracts and later side letters. A spreadsheet copied from last month keeps last month\'s price until someone notices.',
        'A total that jumps is checked line by line. The backup is assembled by hand, so it often shows less than the customer will ask for.',
        'Queries come line by line, weeks later. The specialist has to ask the floor what happened on a day nobody remembers.'
      ],
      ai: [
        'Scans give time, place and item for each pallet and line. Work done without a scan is still invisible, and the record does not know who caused it.',
        'Contracts and side letters become billing rules that a person checks once against the signed text. Two clauses that contradict each other go to the Billing Manager.',
        'It compares hours booked on tasks with what is on the invoice and lists the gap. A gap means work was done, not that the customer owes for it.',
        'The draft carries its evidence line by line. A rise against last month is flagged with its source, such as a promotion, new stock or a changed price.',
        'The specialist decides what is fair to charge and takes the customer\'s objections. The machine may not bill Tidewell\'s own mistake just because it took hours.'
      ],
      example: {
        title: 'Forty-six hours of relabeling',
        start: 'On Wednesday, April 1, the March invoice for Ivelmere Cosmetics is due. Task records show 46 hours of relabeling at €34 an hour, €1,564. Nothing says who asked for it.',
        hand: [
          { at: 'Wed Apr 1, 09:00', who: 'fin_billing', spent: 0.75, text: 'Exports pallet days, lines and shipments for March.', doc: 'Activity report' },
          { at: '10:00', who: 'fin_billing', spent: 0.75, text: 'Collects the supervisor\'s sheet: relabeling, 46 hours.', doc: 'Extra work sheet' },
          { at: '11:00', who: 'fin_billing', spent: 0.5, text: 'Applies the rate card to all of it.' },
          { at: '11:30', who: 'fin_billing', spent: 0.5, text: 'Builds the invoice and compares it with February.', doc: 'Draft invoice' },
          { at: 'Tue Apr 14, 10:00', who: 'sh_shipper', text: 'Disputes the relabeling: it ordered only new price stickers.', doc: 'Invoice query' },
          { at: '14:00', who: 'fin_billing', spent: 0.5, text: 'Asks the floor, learns of a Tidewell labeling error and has the charge reduced.' },
          { at: 'Wed Apr 15, 09:00', who: 'fin_billing_lead', text: 'Issues a credit note for €1,054.', doc: 'Credit note' }
        ],
        ai: [
          { at: 'Wed Apr 1, 06:00', who: 'ai', text: 'Rates the scans and finds 46 relabeling hours on tasks but not on the invoice.', doc: 'Draft invoice' },
          { at: '06:05', who: 'ai', text: 'Shows that 31 of the hours follow a receiving correction on March 10, when lot labels were reprinted.' },
          { at: '09:00', who: 'fin_billing', spent: 0.75, text: 'Reads the records and the customer\'s email: 15 hours were ordered, 31 repaired Tidewell\'s own error.' },
          { at: '10:00', who: 'fin_billing_lead', spent: 0.25, text: 'Agrees to bill 15 hours and to tell the warehouse about the rest.' },
          { at: '10:30', who: 'fin_billing', text: 'Sends the invoice with the email attached to the line.', doc: 'Storage and handling invoice' }
        ],
        decision: 'Ivelmere is billed 15 hours, €510. The other 31 hours, €1,054, repaired labels that Tidewell had printed with the wrong lot number. The records were right that the work was done, and the list of unbilled work was right to show it. Who should pay for it is not in any scan.',
        result: [
          ['Relabeling on the invoice', '€1,564, then corrected', '€510'],
          ['Credit note', '€1,054', 'none']
        ]
      },
      wrong: [
        { what: 'An old price stays in the billing rules after the yearly increase.', seen: 'Margin on the account is lower than planned, often only months later.', then: 'The rule is corrected. The Billing Manager and the account manager decide whether to bill the difference or let it go.' },
        { what: 'A monthly minimum is forgotten for a customer in a quiet season.', seen: 'At the quarter review, when a nearly empty area turns out to have earned almost nothing.', then: 'A supplementary invoice goes out with the clause, and the minimum becomes a rule that runs by itself.' }
      ],
      words: [
        ['Pallet day', 'One pallet stored for one day, the usual unit for storage charges.'],
        ['Minimum charge', 'The least a customer pays in a month, however little moves.'],
        ['Credit note', 'A document that takes back all or part of an invoice already sent.'],
        ['Lot number', 'A code for one production batch, so that goods can be traced.']
      ],
      real: [
        {
          who: 'MSC Mediterranean Shipping Company',
          year: '2021',
          went: 'badly',
          did: 'This shipping line charges late fees when its containers are held too long. For one kind of refrigerated container used without cooling, its billing system charged customers too much.',
          result: 'The US regulator found overcharges in about 23% of such bills in 2021, called it an unreasonable practice rather than a mistake, and set a penalty of $13,145,000 for it.',
          by: 'Federal Maritime Commission, news article of January 2026',
          kind: 'regulator',
          url: 'https://www.fmc.gov/articles/msc-assessed-civil-penalties-totaling-22-67-million/'
        }
      ]
    },

    monthly_pack: {
      about: [
        'After each month the board and the bank get one pack: volumes, service, safety, revenue and margin by customer, and some comment on what moved and why. The numbers sit in the warehouse, transport and finance systems, each with its own cut-off and its own idea of a customer.',
        'People act on these pages. A number that moved for a bookkeeping reason looks exactly like one that moved because the work changed, and a board may reward it, cut staff on it or repeat it to the bank.'
      ],
      hand: [
        'Each department has its own sheet and its own day of sending. The analyst reminds, and the last figures often arrive after the commentary was started.',
        'Margin by customer depends on how shared space and labor are split. The finance report is exact to the cent and built on those splitting rules.',
        'Transport counts a shipment when it leaves, finance when it is billed. Most gaps are timing, and the one that is not hides among them.',
        'Every variance gets a sentence. Under time pressure the sentence restates the chart: costs fell because productivity rose.',
        'Comments return from several executives in separate files and contradict each other. The final version is often assembled the night before it is due.'
      ],
      ai: [
        'Every figure carries its system, query and date. A figure that a department types by hand arrives just as neatly, and only its label says so.',
        'It puts figures that should move together side by side, such as hours worked and labor cost. It reports the break and cannot know whether it is an error or a decision.',
        'The draft explains a change only with what is in the data. A reorganization that nobody recorded as such looks to it like a real saving.',
        'The analyst traces each flag to a person who knows. Executives choose what the board is told and put their names to it, which a draft cannot do.'
      ],
      example: {
        title: 'The pallet that got cheaper on paper',
        start: 'On Monday, May 4, the April pack is started. Warehouse cost per pallet was €8.40 in March: €352,800 for 42,000 pallets. April shows €7.10: €291,100 for 41,000. The board would welcome a fall of 15%.',
        hand: [
          { at: 'Mon May 4, 09:00', who: 'exec_analyst', spent: 4, text: 'Sends the data requests.', doc: 'KPI data request' },
          { at: 'Wed May 6, 09:00', who: 'exec_analyst', spent: 3, text: 'Pulls margin by account.', doc: 'Margin by account report' },
          { at: 'May 7 to 8', who: 'exec_analyst', spent: 9, text: 'Reconciles shipment and revenue counts. Cost per pallet agrees with finance, so it passes.' },
          { at: 'May 11 to 12', who: 'exec_analyst', spent: 10, text: 'Writes that the warehouse became 15% more efficient.', doc: 'Draft performance pack' },
          { at: 'Wed May 13, 09:00', who: 'exec_analyst', spent: 4, text: 'Merges comments and issues the pack to the board and the bank.', doc: 'Monthly performance pack' },
          { at: 'Mon Jun 8, 14:00', who: 'fin_fpa', text: 'Finds the night receiving team, €52,000, booked to Transport since April 1.' }
        ],
        ai: [
          { at: 'Mon May 4, 06:00', who: 'ai', text: 'Pulls the figures. Warehouse labor cost fell, but hours clocked at the warehouse doors did not.' },
          { at: '06:05', who: 'ai', text: 'Flags the gap and drafts commentary that names no cause.' },
          { at: '09:00', who: 'exec_analyst', spent: 3, text: 'Asks Finance which cost center the night receiving team is now booked to.' },
          { at: '14:00', who: 'fin_fpa', spent: 1, text: 'Answers: Transport, since the team began reporting to the yard on April 1. It costs €52,000.', doc: 'Margin variance commentary' },
          { at: 'Tue May 5, 09:00', who: 'exec_analyst', spent: 4, text: 'Restates April at €8.37 and marks the move.', doc: 'Draft performance pack' },
          { at: 'Wed May 6, 10:00', who: 'coo', spent: 2, text: 'Rewrites the message: cost per pallet is flat.' },
          { at: 'Thu May 7, 09:00', who: 'ceo', spent: 1, text: 'Approves the pack for board and bank.', doc: 'Monthly performance pack' }
        ],
        decision: 'April is shown at €8.37, with the night team put back into the warehouse for comparison. The €7.10 was correctly booked and did not mean what it seemed: the same people unloaded the same trucks on another cost line. The bank, which reads the trend, must not see a saving that nobody made.',
        result: [
          ['Cost per pallet reported', '€7.10, corrected in June', '€8.37'],
          ['Pack issued', 'May 13', 'May 7']
        ]
      },
      wrong: [
        { what: 'Safety figures arrive as a total with no hours behind it.', seen: 'Peak month shows more incidents and reads as a worse record, although far more hours were worked.', then: 'The Health, Safety and Quality Manager reports incidents per hours worked and restates earlier months the same way.' },
        { what: 'One late carrier invoice batch is missing from the month.', seen: 'Freight margin looks unusually good and falls back the month after.', then: 'Finance adds the loads to the accrual, and the pack notes the change to the earlier month.' }
      ],
      words: [
        ['Cost center', 'The account line to which a team\'s costs are booked.'],
        ['Variance', 'The difference between a figure and the budget or an earlier period.'],
        ['Restate', 'To show an earlier or current figure again on a changed basis, and say so.'],
        ['Accrual', 'A cost counted in the month the work was done, before the bill comes.']
      ],
      real: [
        {
          who: 'Roadrunner Transportation Systems',
          year: '2013 to 2017',
          went: 'badly',
          did: 'This American trucking and logistics company hit its earnings targets partly by pushing known expenses into later quarters and not writing off assets that had lost their value.',
          result: 'According to the US securities regulator, its restatement showed net income overstated by more than $66 million from 2011 to the third quarter of 2016. The company settled without admitting the findings.',
          by: 'Securities and Exchange Commission, order of February 2023',
          kind: 'regulator',
          url: 'https://sec.gov/litigation/admin/2023/33-11156.pdf'
        }
      ]
    },

    peak_hiring: {
      about: [
        'Before the autumn peak the warehouse needs extra pickers, packers and forklift operators for a few weeks. Tidewell hires some itself and takes others through staffing agencies. Each person has to match a shift, show a right to work and, for a forklift, hold a license that is still valid.',
        'Good applicants take the first job that answers. And a plan that looks full on paper can be short on the floor: a name counted twice is one person, and nobody can be trained to drive a forklift in the week the trucks arrive.'
      ],
      hand: [
        'Agencies get the same brief on the same day and search the same small town. They send names at their own pace, each calling the list its own.',
        'Calls go unanswered during working hours. A license is often just "yes" on a form until somebody asks to see the card and its date.',
        'The supervisor is free only between waves, the candidate only after their current job. A missed visit costs another week.',
        'Contract, right-to-work papers and bank details come back in pieces. A start date means nothing until the documents have been checked.',
        'Induction places are limited each day. A starter without one waits at the gate, paid or sent home.'
      ],
      ai: [
        'The forecast turns expected order lines into people per shift. It knows last year\'s curve and this year\'s orders, not that a customer is planning a surprise sale.',
        'The chat asks about shifts, license and travel within minutes. It can match two records as one person, but not say who has the right to present them.',
        'Visits are booked into slots the supervisor has released, with a reminder the day before. A candidate who writes instead of booking gets a person.',
        'The supervisor meets each one and decides. The machine does not rank people out: a gap in a work history often has a plain reason.',
        'The HR business partner makes the offer and looks at the original documents. A phone picture of a card proves neither who holds it nor that it is valid.'
      ],
      example: {
        title: 'Forty-five names, thirty-three people',
        start: 'On Thursday, September 24, the warehouse needs 40 starters by October 26. Nimbrel Staffing has sent 24 names and Wendlecroft Personnel 21. That looks like five to spare. One forklift driver, Nils Wirtanen, is on both lists.',
        hand: [
          { at: 'Thu Sep 24, 09:00', who: 'exec_people', spent: 0.5, text: 'Briefs both agencies and counts Nils as two of 45 names.', doc: 'Peak labor requisition' },
          { at: 'Mon Sep 28, 09:00', who: 'exec_people', spent: 1.5, text: 'Phones Nils from the first list, then reads the second application.' },
          { at: 'Thu Oct 1, 14:00', who: 'wh_supervisor', spent: 1.5, text: 'Shows Nils the site and hires.', doc: 'Candidate shortlist' },
          { at: 'Mon Oct 5, 09:00', who: 'exec_people', spent: 1, text: 'Sends the offer and checks documents.' },
          { at: '11:00', who: 'exec_people', spent: 0.5, text: 'Books the induction day.', doc: 'Induction training plan' },
          { at: 'Mon Oct 26, 06:00', who: 'exec_cos', text: 'Finds 33 people against 40 in the tracker, a week of overtime ahead.', doc: 'Peak hiring tracker' }
        ],
        ai: [
          { at: 'Thu Sep 24, 09:00', who: 'ai', text: 'Matches the lists by phone and license number: 12 of the 45 names appear twice.' },
          { at: '09:05', who: 'ai', text: 'Puts the gap at 7 and asks each of the 12 which agency they agreed to.' },
          { at: 'Fri Sep 25, 10:00', who: 'exec_people', text: 'Orders 7 more people from both agencies and tells them how duplicates are decided.' },
          { at: 'Tue Sep 29, 14:00', who: 'wh_supervisor', spent: 1.2, text: 'Meets Nils and hires.', doc: 'Candidate shortlist' },
          { at: 'Wed Sep 30, 09:00', who: 'exec_people', spent: 1.2, text: 'Sees that Nils agreed only to Wendlecroft, checks the license card and makes the offer.' }
        ],
        decision: 'Nils starts through Wendlecroft, the only agency Nils had agreed to. Nimbrel had passed on an old application without asking and gets no fee. The HR business partner does not let the two argue it out while Nils waits. Nobody may be put forward by an agency they never chose.',
        result: [
          ['Gap of 7 found', 'October 26', 'September 24'],
          ['Calls Nils got about one job', 'two agencies', 'one']
        ]
      },
      wrong: [
        { what: 'A forklift license on the form has lapsed or covers another type of truck.', seen: 'At equipment training, when the instructor asks for the card.', then: 'The starter moves to picking if they agree, and a licensed driver is requested from the agency at once.' },
        { what: 'Starters are booked onto a shift that no bus reaches.', seen: 'No-shows in the first week, mostly on the early shift.', then: 'The HR business partner asks about travel before the offer and offers another shift.' }
      ],
      words: [
        ['Right to work', 'The legal permission to take a job in the country, proven by documents.'],
        ['Induction', 'The safety and site briefing a starter gets before working on the floor.'],
        ['Staffing agency', 'A firm that supplies temporary workers and charges a fee for them.'],
        ['Peak', 'The weeks before the holidays when order volume is far above normal.']
      ],
      real: [
        {
          who: 'H & M Distribution',
          year: '2017',
          went: 'badly',
          did: 'This British distribution company put an agency worker on delivery rounds on the first day, after a brief induction, without checking experience with the pallet truck and tail lift.',
          result: 'The worker fell from the raised tail lift and suffered a serious brain injury. The company pleaded guilty and was fined £60,000 plus £7,203.14 costs.',
          by: 'Health and Safety Executive case, reported by HSMSearch in February 2019',
          kind: 'press',
          url: 'https://www.hsmsearch.com/Agency-worker-sustains-life-changing-injuries'
        }
      ]
    },

    account_review: {
      about: [
        'A key account is a customer large enough to have its own manager and a review every quarter. Before the review somebody has to know how the service was, what went wrong, what is unpaid and what the account actually earned. Near the end of a contract the same facts decide the price and terms of the next one.',
        'These facts sit with different teams. An account can look loyal and lose money, or look unprofitable for a reason Tidewell could fix. A rate letter written from the total alone punishes the wrong thing and invites a tender.'
      ],
      hand: [
        'Late loads, complaints, claims and disputed invoices each use their own customer number. The list is complete only if the account manager knows where else to ask.',
        'Revenue is easy to get. Labor and space are shared between customers, so the Financial Analyst splits them, and the result is one margin for the whole year.',
        'The slides show service and the briefing note shows money. The executive reads it in the car and needs the one thing the customer will raise.',
        'Visitors, gatehouse, meeting room and hub tour. One changed flight starts the chain of emails again.',
        'The customer asks for a lower rate and Tidewell for a higher one. What is said across the table is binding in practice long before the letter.',
        'Actions have owners in four departments. Without somebody chasing them, the same complaint opens the next review.'
      ],
      ai: [
        'Service, claims, billing and hours are joined to the account every week. Where two systems name a customer differently, a person has to confirm the match once.',
        'Each figure in the draft links to its source, and margin is shown by storage, handling and freight. It shows where money is lost, not what the customer would accept.',
        'Dates and tour times come from free calendar slots. It cannot know that the hub is being repainted or that a visitor will not climb stairs.',
        'The Chief Commercial Officer weighs margin against the risk of losing the account, and decides what to ask for. A price is a commitment that software may not make.',
        'The account manager and an executive hear the customer out. A promise made in the room, with a date and a name, is theirs to keep.'
      ],
      example: {
        title: 'Six percent for an afternoon problem',
        start: 'On Monday, June 1, Ilverhome\'s review is due. The home goods seller\'s contract ends on September 30, with three months\' notice for new rates. Revenue is €1,200,000 a year and margin 4% against a target of 9%. A letter raising all rates by 6% is proposed.',
        hand: [
          { at: 'Mon Jun 1, 09:00', who: 'cs_acct', spent: 4, text: 'Pulls service, claims and disputed invoices from four systems.', doc: 'Account service summary' },
          { at: 'Tue Jun 2, 09:00', who: 'fin_fpa', spent: 3, text: 'Works out the margin for the year: 4%.', doc: 'Customer profitability report' },
          { at: 'Wed Jun 3, 09:00', who: 'exec_cos', spent: 3, text: 'Builds the slides and the briefing note.', doc: 'Renewal briefing note' },
          { at: 'Thu Jun 4, 09:00', who: 'exec_ea', spent: 1, text: 'Settles date and tour.', doc: 'Site visit itinerary' },
          { at: 'Tue Jun 16, 10:00', who: 'ceo', spent: 2, text: 'Holds the review and offers renewal at 6% more on everything. Ilverhome says it will put the work out to tender.' },
          { at: 'Wed Jun 17, 09:00', who: 'cs_acct', spent: 1, text: 'Sends minutes and action list.' }
        ],
        ai: [
          { at: 'Mon Jun 1, 06:00', who: 'ai', text: 'Shows storage and freight at target and handling at a loss. Orders after the 15:00 cut-off rose from 10% to 45% since March.', doc: 'Account service summary' },
          { at: '09:00', who: 'cs_acct', spent: 1, text: 'Checks it with the shift leads: the late orders cause the overtime, about €5,000 a month.' },
          { at: 'Tue Jun 2, 10:00', who: 'cco', spent: 1.5, text: 'Decides against a general increase: late orders ship next day, or cost extra.', doc: 'Rate increase letter' },
          { at: 'Tue Jun 16, 10:00', who: 'cs_acct', spent: 1.75, text: 'Holds the review. Inge Waldron of Ilverhome explains the new noon web shop offers.' },
          { at: '10:00', who: 'ceo', spent: 1.75, text: 'Agrees a three month trial of an earlier order upload, then signature.' }
        ],
        decision: 'No 6% on everything. The margin figure was right, but it was an average: storage and freight already earned their target, and the whole gap of €60,000 a year was overtime for orders arriving after the cut-off. Charging for those, or getting them earlier, mends that without pricing the rest above the market.',
        result: [
          ['Customer\'s answer at the review', 'will tender', 'agrees a trial'],
          ['Cause of the low margin known', 'not found', 'June 1']
        ]
      },
      wrong: [
        { what: 'The review deck shows a service level that the customer measures differently.', seen: 'In the meeting, when the visitors bring their own figure and it is lower.', then: 'Both definitions are written into the minutes, and one is agreed for the renewal.' },
        { what: 'An action promised in the meeting has no owner afterwards.', seen: 'The customer raises it again at the next quarterly review.', then: 'The account manager names a person and a date in the minutes and reports on it monthly.' }
      ],
      words: [
        ['Margin', 'What is left of the revenue after the costs of serving the account, in percent.'],
        ['Notice period', 'The time before a contract ends by which changes must be announced.'],
        ['Cut-off', 'The hour until which orders are accepted for shipping the same day.'],
        ['Tender', 'Asking several providers to bid for the work.']
      ],
      real: [
        {
          who: 'UPS',
          year: '2025 to 2026',
          went: 'mixed',
          did: 'This American parcel carrier looked at what its volume earned. It decided to handle far fewer parcels for Amazon and to remove other lower-yielding online shop shipments from its network.',
          result: 'It removed about 1 million Amazon pieces a day in 2025 and plans another 1 million in 2026, with up to 30,000 fewer positions. US operating margin in the fourth quarter was 10.2%, a tenth of a point higher than a year before.',
          by: 'MarketBeat report on the UPS earnings call of January 2026',
          kind: 'press',
          url: 'https://finance.yahoo.com/news/united-parcel-q4-earnings-call-204237664.html'
        }
      ]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
