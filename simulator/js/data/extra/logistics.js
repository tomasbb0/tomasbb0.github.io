/* Per-role extras for Tidewell Logistics (org id: logistics): what each person says when the player shadows them,
   what is on their screen, what the position earns in Portugal and how many hours a week current AI could take
   off them. Format and rules: docs/DATA_EXTRA.md. */
(function (root) {
  root.ORGSIM_EXTRA = root.ORGSIM_EXTRA || {};
  root.ORGSIM_EXTRA['logistics'] = {
    roles: {
      ceo: {
        salary: [125000, 190000],
        about: 'I answer for Tidewell as a whole: which accounts we fight to keep, how much hub we build and what we promise the board and the bank.',
        day: [
          'I open with the weekly safety report and on-time, in-full delivery for our ten largest accounts.',
          'Mornings go to the executive committee or one-to-ones with the COO, the CCO and the CFO.',
          'After lunch I am with a customer on a three-year renewal, or with the landlord about extending the hub.',
          'I end the day on the peak season capacity plan and the papers for the next board call.'
        ],
        pain: 'I walk into renewal talks knowing less about the account than the customer does, because our facts sit in five departments.',
        tools: ['Monthly performance pack', 'Executive dashboard', 'Outlook', 'Teams'],
        ai: { hours: 4, first: 'One-page account briefs before each renewal: service, margin and open complaints' }
      },
      coo: {
        salary: [100000, 150000],
        about: 'I run everything that touches freight, from the dock and the warehouse to the control tower, forwarding and customs. I decide where overtime and expedite money goes.',
        day: [
          'The wallboard comes first: trailers in the yard, blocked doors and the inbound backlog.',
          'Then I meet the heads of warehouse, transport and forwarding about yesterday\'s misses and today\'s risks.',
          'I walk the pick aisles before the afternoon carrier cut-off to see the floor for myself.',
          'Late in the day I approve weekend overtime and decide whether a late container is worth expediting.'
        ],
        pain: 'I approve overtime and expedites with half the facts, because cost, customer impact and capacity sit in three different systems.',
        tools: ['Operations wallboard', 'Manhattan Active Warehouse Management', 'Oracle Transportation Management', 'Teams'],
        ai: { hours: 5, first: 'A morning exception brief: late loads, blocked doors and backlog with the cost of each fix' }
      },
      cco: {
        salary: [92000, 138000],
        about: 'I own revenue. I decide which tenders we bid for and at what margin, and I answer for how we treat the accounts we already have.',
        day: [
          'I open the tender pipeline and decide which open bids get the solutions engineers this week.',
          'Late morning I approve the margin on new proposals and sign rate increase letters for accounts below target.',
          'Afternoons belong to customers, often a quarterly business review that I present myself.',
          'Once a week I sit with the customer service team leads and listen to recorded calls.'
        ],
        pain: 'I find out an account is unhappy at the quarterly review, because complaints, late deliveries and invoice disputes are logged in separate places.',
        tools: ['Salesforce tender pipeline', 'Proposals and rate cards', 'PowerPoint', 'Outlook'],
        ai: { hours: 6, first: 'Account health summaries joining complaints, service figures and margin before each review' }
      },
      cfo: {
        salary: [98000, 145000],
        about: 'I look after the money: margin by account, what we owe carriers, what customers owe us and the price we put on every bid.',
        day: [
          'I begin with cash: accounts more than 60 days overdue and the carrier payment run waiting for my approval.',
          'Then I go through margin by customer account with the Financial Controller.',
          'When a solutions engineer brings me the cost model for a bid, I challenge the labor and space assumptions.',
          'Near month end I check unbilled storage and handling revenue before the invoices go out.'
        ],
        pain: 'Extra work on the warehouse floor reaches billing on paper sheets, so every month I suspect we did work we never invoiced.',
        tools: ['NetSuite', 'Workday Adaptive Planning', 'Excel', 'Online banking portal'],
        ai: { hours: 6, first: 'Unbilled work and margin swings by account flagged before invoices are sent' }
      },
      cio: {
        salary: [88000, 128000],
        about: 'I own the systems the hub runs on and the links to every customer, and I decide which automation we pilot next.',
        day: [
          'Overnight alerts come first, usually EDI messages from a customer that failed over the weekend.',
          'Mid-morning I review the upgrade plan for the warehouse management system.',
          'I meet the Head of Solutions and Improvement to agree which customer integrations come first.',
          'Afternoons go to pilots, right now AI voice agents for carrier check calls, and to the security audit findings.'
        ],
        pain: 'When EDI messages fail over a weekend I hear it from the customer first, and my team reads raw logs for hours to find the cause.',
        tools: ['EDI message monitor', 'IT service desk queue', 'Integration roadmap in Excel', 'Teams'],
        ai: { hours: 5, first: 'Failed EDI messages triaged overnight with the cause and a proposed fix' }
      },
      dock_head: {
        salary: [48000, 68000],
        about: 'I run the dock and the yard. I set how many doors we work, I answer for truck turnaround and I decide whether a detention claim gets paid.',
        day: [
          'I start with yesterday\'s truck turnaround against our 45-minute target, door by door.',
          'At the daily dock plan review I go through the booked arrivals with the supervisors and agree weekend cover.',
          'After lunch it is carriers: a detention charge to approve or refuse, a seal discrepancy to investigate.',
          'I finish on door allocation for the peak inbound weeks.'
        ],
        pain: 'When a detention bill arrives weeks later, I rebuild the visit from the paper gate log and usually cannot prove the carrier wrong.',
        tools: ['Dock calendar spreadsheet', 'Gate log and yard check reports', 'Manhattan Active Warehouse Management', 'Outlook'],
        ai: { hours: 5, first: 'Detention claims checked against gate times, door times and the appointment' }
      },
      dock_supervisor: {
        salary: [22000, 30000],
        about: 'I run a shift on the dock: who works which door, which trailer comes on next and whether a load is fit to leave.',
        day: [
          'I take the shift handover, then brief my team on forklift and pedestrian lanes.',
          'With the daily dock schedule in hand I put dock workers on doors and radio the yard marshal for trailers.',
          'Before loading starts I check the staged pallets against the load sheet, and I sign any damaged pallet report.',
          'When a truck turns up three hours late I rebuild the afternoon plan and warn the warehouse supervisor.'
        ],
        pain: 'One late truck undoes my door plan for the day, and I rebuild it by radio and on paper while drivers queue at the gate.',
        tools: ['Tablet with the daily dock schedule', 'Two-way radio', 'Manhattan Active Warehouse Management'],
        ai: { hours: 6, first: 'Doors and labor replanned automatically when a truck runs early or late' }
      },
      dock_gate: {
        salary: [13500, 17000],
        about: 'I am the first person a driver meets. I check the booking, the ID and the seal, and I decide who comes through the gate.',
        day: [
          'I pick up the expected arrivals list from the shipping office when my shift starts.',
          'For every truck I check the driver\'s ID and appointment number and compare the seal with the bill of lading.',
          'I write trailer, carrier and arrival time in the gate log, radio for a free door and issue the gate pass.',
          'On the way out I record the departure time and the outbound seal number.'
        ],
        pain: 'I copy every trailer and seal number by hand while the queue grows, and a truck with no booking blocks the lane until I reach a supervisor.',
        tools: ['Gatehouse terminal with the gate log', 'Expected arrivals list', 'Two-way radio'],
        ai: { hours: 8, first: 'Plate, trailer and seal numbers read by camera and matched to the appointment' }
      },
      dock_clerk: {
        salary: [15000, 19500],
        about: 'I run the shipping office: I book trucks onto doors, key in what arrives and print the paperwork every load leaves with.',
        day: [
          'My inbox opens with carriers asking for slots, and I fit each one into the dock calendar spreadsheet.',
          'I send the dock supervisor the daily dock schedule and the gatehouse its expected arrivals list.',
          'After a truck is unloaded I match the delivery note to the advance shipping notice and key the receipt.',
          'For outbound loads I print the bill of lading and packing list and get the driver to sign before the doors are sealed.'
        ],
        pain: 'I agree a single delivery slot over five emails and a phone call, then do it all again when the truck runs late.',
        tools: ['Manhattan Active Warehouse Management', 'Dock calendar spreadsheet', 'Outlook', 'Label and document printer queue'],
        ai: { hours: 13, first: 'Carrier slot requests read, booked, confirmed and moved without the email chain' }
      },
      dock_marshal: {
        salary: [14500, 18500],
        about: 'I move trailers between the parking lanes and the doors with the yard tractor, guide trucks as they reverse and stop any move that looks unsafe.',
        day: [
          'I walk the yard at the start of the shift and note every trailer, its slot and whether it is still sealed.',
          'The supervisor radios a yard move request and I pull that trailer onto its door or take an empty away.',
          'On the door I check the trailer for damage, chock the wheels and set the dock lock.',
          'Mid-shift I walk the yard again, update the yard board and hand in my yard check report.'
        ],
        pain: 'Twice a shift I walk the whole yard, trailer by trailer, just to know which one is where and how long it has waited.',
        tools: ['Two-way radio', 'Handheld with the yard check sheet', 'Yard board'],
        ai: { hours: 4, first: 'A live yard map from cameras in place of the twice-a-shift yard walk' }
      },
      dock_worker: {
        salary: [13000, 16500],
        about: 'I unload and load the trailers with a pallet jack, and I am the one who says whether a pallet arrived short or damaged.',
        day: [
          'After the safety toolbox talk I break the seal on the first inbound trailer and pull the pallets off.',
          'I count cartons against the delivery note, photograph any crushed corner and report it to the shipping office.',
          'In the afternoon I load outbound trailers from the load sheet, scanning each pallet label on.',
          'The last job is strapping the final row of pallets before the trailer doors close.'
        ],
        pain: 'Counting mixed pallets carton by carton against a printed note keeps the truck on the door and me away from the next one.',
        tools: ['Handheld scanner (Manhattan Active WM)', 'Printed delivery notes and load sheets', 'Shared phone for damage photos'],
        ai: { hours: 5, first: 'Pallet labels and counts checked by camera against the shipping notice during unloading' }
      },
      dock_sorter: {
        salary: [13500, 16500],
        about: 'I keep the cross-dock sorter fed and running, and I build the store pallets at the chutes for the evening routes.',
        day: [
          'I read the route sort plan from the control tower to see which chute feeds which store route tonight.',
          'Then I feed cartons onto the induction belt and keep one eye on the reject lane.',
          'When a chute jams I stop the line, clear it and restart, then rescan the labels the sorter could not read.',
          'As the wave ends I build and wrap the store pallets at the outbound chutes.'
        ],
        pain: 'Cartons with labels the sorter cannot read pile up in the reject lane, and I rescan and key each one by hand.',
        tools: ['Sorter control panel', 'Handheld scanner', 'Route sort plan'],
        ai: { hours: 2, first: 'Damaged labels read by vision so rejected cartons route themselves' }
      },
      wh_head: {
        salary: [65000, 92000],
        about: 'I am accountable for the warehouse: stock accuracy, productivity against each contract and enough people on every shift.',
        day: [
          'I start on lines picked per labor hour and compare each account with what its contract assumes.',
          'I approve stock adjustment requests and challenge solution designs before the engineers price them.',
          'Most days I walk the site, sometimes with a customer\'s quality auditor, and count empty high-bay locations.',
          'I close with labor: next week\'s agency numbers and the peak requisition for the HR Business Partner.'
        ],
        pain: 'I plan peak labor from last year\'s spreadsheet and a guess, and I learn it was wrong when we miss a carrier cut-off.',
        tools: ['Manhattan Active Warehouse Management', 'Labor plan in Excel', 'Operations KPI report', 'Teams'],
        ai: { hours: 6, first: 'Labor need per shift forecast from order volume, with the monthly KPI report drafted' }
      },
      wh_supervisor: {
        salary: [23000, 31000],
        about: 'I run the shift inside the warehouse. I build the pick waves, move people to where the backlog is and make sure we hit the carrier cut-off.',
        day: [
          'At the start-of-shift briefing I hand out pick lists and check that forklift pre-use inspections are done.',
          'I sort the orders by carrier cut-off and group them into waves on a spreadsheet.',
          'During the shift I move pickers to packing when the benches back up and send forklifts to refill pick faces.',
          'Before I leave I record overtime and extra work on the sheet for billing and tell dispatch what is staged.'
        ],
        pain: 'I build the waves by hand, and when one is wrong the pickers walk twice as far and the truck leaves without the order.',
        tools: ['Manhattan Active Warehouse Management', 'Wave planning spreadsheet', 'Two-way radio', 'Extra work sheet'],
        ai: { hours: 7, first: 'Pick waves built and released in the best order for cut-offs, travel and labor' }
      },
      wh_inventory: {
        salary: [20000, 27000],
        about: 'I keep the stock record true. I choose what gets counted, chase every difference and decide when a quarantined lot may ship.',
        day: [
          'I release the daily cycle count list and send a forklift operator to the locations on it.',
          'Short pick reports come in all morning, and I go and recount each location that a picker found empty.',
          'After lunch I compare count sheets with the system and ask the warehouse director to approve adjustments.',
          'At month end I prepare each customer\'s stock reconciliation and the activity report for billing.'
        ],
        pain: 'Counting ties up a lift truck and an aisle, so most locations are checked once or twice a year and errors show up as short picks.',
        tools: ['Manhattan Active Warehouse Management', 'Cycle count list and count sheets', 'Excel', 'Handheld scanner'],
        ai: { hours: 10, first: 'Rack locations scanned overnight by drone or robot, leaving only mismatches to check' }
      },
      wh_forklift: {
        salary: [14000, 18000],
        about: 'I drive the reach truck: I put pallets away in the high bay, bring stock down to the pick faces and count locations when asked.',
        day: [
          'My shift begins with the pre-use inspection checklist on the reach truck.',
          'Then I clear the receiving lane, taking each labeled pallet to its rack and scanning the location label.',
          'Replenishment tasks come from the supervisor whenever a pick face is running empty.',
          'On quieter afternoons I work through the cycle count list and fill in the count sheet.'
        ],
        pain: 'For a cycle count I raise the platform to every location on a printed list and write down what I find, pallet by pallet.',
        tools: ['Truck terminal (Manhattan Active WM)', 'Handheld scanner', 'Pre-use inspection checklist'],
        ai: { hours: 3, first: 'Rack counts taken by drone, and the putaway location chosen by the system' }
      },
      wh_picker: {
        salary: [13000, 16000],
        about: 'I pick customer orders off the shelves, line by line, and I am the last check that the right item and lot go in the tote.',
        day: [
          'I collect my first pick list at the supervisor desk after the start-of-shift briefing.',
          'Most of the shift is walking the aisles, scanning each location and counting items into the tote.',
          'Full totes go on the conveyor to the packing benches, and store orders I pick as whole pallets.',
          'The wave before the carrier cut-off is always the fastest hour of my day.'
        ],
        pain: 'More than half my shift is walking between locations, and at an empty pick face I have to go and find the supervisor.',
        tools: ['Handheld scanner (Manhattan Active WM)', 'Printed pick list'],
        ai: { hours: 5, first: 'Pick sequences that cut the walking, with pick faces refilled before they run empty' }
      },
      wh_packer: {
        salary: [13000, 15500],
        about: 'I turn picked totes into shipments. I check every item, choose the carton and make sure the right label goes on it.',
        day: [
          'Totes reach my bench on the conveyor a few minutes after the first wave is released.',
          'I scan each item into a carton, pick a box size by eye, add void fill and the packing list.',
          'I weigh the carton, look up the carrier service in the routing guide and print the shipping label.',
          'Toward cut-off I build mixed pallets, stretch-wrap them and write the pallet count on the staging sheet.'
        ],
        pain: 'I pick the carton by eye and look up the carrier service in the routing guide, so boxes ship half empty or on the wrong service.',
        tools: ['Bench terminal (Manhattan Active WM)', 'Scale and label printer', 'Carrier routing guide'],
        ai: { hours: 6, first: 'Carton size, carrier service and label decided before the tote reaches the bench' }
      },
      wh_returns: {
        salary: [13500, 16000],
        about: 'I open everything that comes back and decide what happens to it: back to stock, off to refurbishment or scrap.',
        day: [
          'By mid-morning the returns cage is full of parcels and refused deliveries.',
          'I open each one, check the items against the return authorization and grade their condition.',
          'Damaged goods I photograph for the customer portal, and every refusal gets a reason code.',
          'Before the shift ends I relabel the good units and send inventory the returns restock report.'
        ],
        pain: 'Many parcels come back with no readable return number, so I search by item and customer before I can even start.',
        tools: ['Returns terminal (Manhattan Active WM)', 'Customer returns portal', 'Label printer'],
        ai: { hours: 4, first: 'Returned parcels matched to their authorization, with reason code and grade prefilled' }
      },
      ctl_head: {
        salary: [62000, 88000],
        about: 'I own what we spend on trucks and how reliably they deliver, which means the carrier contracts, the routing guide and every exception to it.',
        day: [
          'At the morning load board review I see which of today\'s loads still have no carrier.',
          'I approve spot rates above the lane budget and sign off new carriers that procurement has vetted.',
          'Afternoons I work on rates: cost per pallet by lane, tender acceptance and the next contract round.',
          'Before the quarterly carrier meeting I read the scorecards the track and trace team keeps.'
        ],
        pain: 'I negotiate annual rates from scorecards assembled by hand, so the carrier often knows its own performance better than I do.',
        tools: ['Oracle Transportation Management', 'Lane rate workbook in Excel', 'Carrier scorecards', 'Outlook'],
        ai: { hours: 6, first: 'Carrier scorecards and cost per pallet by lane built straight from tracked events' }
      },
      ctl_mgr: {
        salary: [36000, 52000],
        about: 'I run the control tower floor. I spread the load board across the desks and decide how we rescue a delivery that is going wrong.',
        day: [
          'I open the load board and move work between the planning desks so nobody is buried.',
          'At the late delivery stand-up we go through each load behind schedule and choose a recovery.',
          'In the afternoon I approve second trucks for split loads and call carrier owners about missed pickups.',
          'I do not go home until every load for tomorrow shows a confirmed carrier.'
        ],
        pain: 'To know whether tomorrow is covered I ask each planner in turn, because the board only shows what someone remembered to key.',
        tools: ['Oracle Transportation Management', 'Open load board', 'Late delivery list', 'Teams'],
        ai: { hours: 8, first: 'A live list of uncovered and late loads with a recovery option and its cost' }
      },
      ctl_planner: {
        salary: [22000, 31000],
        about: 'I turn tomorrow\'s orders into truckloads: which pallets ride together, in what stop order and on what kind of vehicle.',
        day: [
          'Mornings are replanning: a consignee moved its delivery window, or a load came in over the weight limit.',
          'At the afternoon cut-off I export the released orders and group them into loads on a spreadsheet.',
          'I check weight, pallet count and delivery windows, then send the load plan to carrier procurement.',
          'Last I send the route sort plan to the cross-dock sorter for the evening wave.'
        ],
        pain: 'I build every load by hand in a spreadsheet after the cut-off, so loads are covered late and the late ones cost more.',
        tools: ['Oracle Transportation Management', 'Load building spreadsheet', 'Routing guide', 'Outlook'],
        ai: { hours: 13, first: 'Loads and routes built from released orders, delivery windows and vehicle limits' }
      },
      ctl_buyer: {
        salary: [26000, 37000],
        about: 'I buy the trucks. I tender each load to our contract carriers, haggle for spot capacity and vet any carrier that is new to us.',
        day: [
          'The load plan arrives after the afternoon cut-off, and I tender each load to the contract carrier on its lane.',
          'When a carrier declines I phone three others for a spot rate and negotiate.',
          'I send the rate confirmation for signature and key the carrier and cost into the transport system.',
          'For a carrier new to the network I check license and insurance, then ask the Head of Transport to approve it.'
        ],
        pain: 'I spend the afternoon waiting for carriers to answer, and the loads I cover last are the ones I overpay for.',
        tools: ['Oracle Transportation Management', 'Outlook', 'Softphone', 'Spot quote sheet in Excel'],
        ai: { hours: 11, first: 'Loads tendered down the routing guide, with carrier replies and setup documents chased' }
      },
      ctl_dispatcher: {
        salary: [17000, 23000],
        about: 'I am the voice drivers hear: I send their pickup details, get them to the right door and log what happens on the road.',
        day: [
          'I send the pickup schedule to the shipping office so a door and the freight are ready for each carrier.',
          'Every driver gets a dispatch instruction: pickup number, door, address, site contact and unloading rules.',
          'Midday is phone work: a truck that has not arrived, a driver who cannot find the delivery entrance.',
          'I log waiting time at consignees and answer freight audit when an invoice claims extras.'
        ],
        pain: 'I type the same pickup details into a message for every driver, then spend the afternoon on the phone finding the trucks that are late.',
        tools: ['Oracle Transportation Management', 'Live map of loads', 'Softphone', 'Outlook'],
        ai: { hours: 9, first: 'Dispatch instructions sent automatically and routine driver calls made by voice agent' }
      },
      ctl_tracker: {
        salary: [16000, 21500],
        about: 'I watch every load on the road and raise the alarm when one will miss its window, ideally before the customer notices.',
        day: [
          'I open the carrier portals and tracking pages one by one and copy the statuses into my sheet.',
          'Loads with no tracking get a check call to the driver or the carrier.',
          'For each late load I work out the new arrival time, alert customer service and rebook the consignee slot.',
          'I finish by logging delay reasons for the carrier scorecard and chasing missing proofs of delivery.'
        ],
        pain: 'I check a dozen carrier portals by hand and phone drivers all day, and most of those calls only confirm nothing is wrong.',
        tools: ['Oracle Transportation Management', 'Carrier portals and tracking pages', 'Status sheet in Excel', 'Softphone'],
        ai: { hours: 14, first: 'Statuses collected from portals and check calls made automatically on quiet loads' }
      },
      ctl_trainee: {
        salary: [13000, 15500],
        about: 'I am learning to plan transport. For now I keep carrier and consignee data clean and watch how a planner builds tomorrow\'s loads.',
        day: [
          'I start by updating carrier contact details in the transport system.',
          'Then I check delivery addresses and opening hours for new consignees, often by phoning the site.',
          'After the cut-off I sit beside a planner while the loads for tomorrow are built.',
          'I am learning how pallet count and weight decide which vehicle type a load needs.'
        ],
        pain: 'I verify addresses and opening hours one consignee at a time, by web search and phone, and they change again within months.',
        tools: ['Oracle Transportation Management', 'Consignee address list in Excel', 'Web maps', 'Outlook'],
        ai: { hours: 11, first: 'Consignee addresses, opening hours and carrier contacts checked against live sources' }
      },
      fwd_head: {
        salary: [66000, 95000],
        about: 'I run the forwarding business: the rates and space we hold with ocean carriers and airlines, and the profit on every container.',
        day: [
          'I read the demurrage and detention report first: containers near their last free day and the charge at risk.',
          'Mid-morning is the carrier rate and space call, where I push for allocation on the sailings we need.',
          'After a blank sailing I decide how each affected container is rerouted.',
          'Late in the day I call our overseas agents about origin delays and review gross profit per container.'
        ],
        pain: 'I see gross profit per container after month end, when the port storage bill we could have avoided has already arrived.',
        tools: ['CargoWise', 'Contract rate sheets in Excel', 'Demurrage and detention report', 'Outlook'],
        ai: { hours: 5, first: 'Daily profit and free-day risk per container, with reroute options after a blank sailing' }
      },
      fwd_mgr: {
        salary: [37000, 53000],
        about: 'I manage the forwarding desks so that every booking is confirmed, every file is complete and every container leaves the port within its free days.',
        day: [
          'At the vessel cut-off review I check that each booking for the week has a confirmed sailing.',
          'I go through the containers within two days of their last free day and push for pickups.',
          'When a booking is rolled I escalate to the carrier\'s sales representative.',
          'Afternoons I audit shipment files for missing documents and coach coordinators on amendments.'
        ],
        pain: 'I audit shipment files by opening them one at a time, so a missing document usually surfaces at the port and not on my desk.',
        tools: ['CargoWise', 'Free-day tracker in Excel', 'Outlook', 'Teams'],
        ai: { hours: 9, first: 'Every shipment file checked each morning for missing documents and unconfirmed sailings' }
      },
      fwd_pricing: {
        salary: [25000, 36000],
        about: 'I price freight. I build door-to-door quotes from contract rates, spot offers and local charges, and I set the margin within my limits.',
        day: [
          'Rate requests arrive by email, and for each I work out mode, volume, chargeable weight and Incoterms.',
          'I look up contract rates in our rate sheets and ask three carriers for spot rates on lanes outside them.',
          'I add trucking from the control tower, customs and local charges, then the margin, and send the quote.',
          'Whenever a carrier announces a new surcharge I update every rate sheet it touches.'
        ],
        pain: 'The first forwarder to answer usually wins, and my quote waits hours on carrier replies and spreadsheet lookups.',
        tools: ['Rate sheets in Excel', 'CargoWise', 'Outlook', 'Carrier rate portals'],
        ai: { hours: 12, first: 'Rate requests read and quotes drafted from contract rates, spot rates and local charges' }
      },
      fwd_ocean: {
        salary: [18500, 26000],
        about: 'I get containers onto ships and off the quay: I book the space, watch each box and arrange pickup before storage charges start.',
        day: [
          'I key each new booking into the carrier portal and then again into our forwarding system.',
          'I send shippers and truckers the vessel and cut-off dates and submit the verified gross mass in time.',
          'For imports I retype arrival notices, check container status on terminal websites and count free days.',
          'Once customs confirms release I send the trucker a delivery order and tell the dock what arrives when.'
        ],
        pain: 'I type the same booking into two systems and check terminal websites several times a day so no status change slips past me.',
        tools: ['CargoWise', 'Ocean carrier booking portals', 'Free-day tracker in Excel', 'Outlook'],
        ai: { hours: 16, first: 'Bookings keyed once, arrival notices read in and free days counted for every container' }
      },
      fwd_air: {
        salary: [18000, 25500],
        about: 'I move the urgent freight by air. I find the flight, work out the chargeable weight and get the cargo screened and on board.',
        day: [
          'Urgent requests reach me mid-morning, often an ocean shipment that is now running too late.',
          'I calculate chargeable weight from the carton dimensions and send pricing the flight options.',
          'When the customer agrees I book the space, prepare the air waybill and arrange security screening.',
          'In the evening I trace anything that missed a connecting flight and warn the customer.'
        ],
        pain: 'I retype dimensions and weights from the packing list into the air waybill and the airline booking, with a cut-off hours away.',
        tools: ['CargoWise', 'Airline booking portals', 'Outlook', 'Chargeable weight sheet in Excel'],
        ai: { hours: 11, first: 'Air waybill drafted and chargeable weight calculated from the packing list' }
      },
      fwd_docs: {
        salary: [17000, 23500],
        about: 'I produce the documents a container travels on, and nothing sails until the bill of lading says exactly what the invoice says.',
        day: [
          'I type shipping instructions from each commercial invoice and packing list before the document cut-off.',
          'Draft bills of lading come back from the carriers and I check them line by line against what I sent.',
          'I request corrections, such as a wrong consignee address, then issue our house bill of lading.',
          'Last I send the pre-alert to the customs team and file the certificate of origin with the shipment.'
        ],
        pain: 'I retype the same invoice and packing list four or five times, and one wrong digit can hold a container at the port.',
        tools: ['CargoWise', 'Carrier shipping instruction portals', 'PDF invoices and packing lists', 'Outlook'],
        ai: { hours: 18, first: 'Shipping instructions drafted from the invoice and draft bills of lading compared field by field' }
      },
      fwd_trainee: {
        salary: [13000, 15000],
        about: 'I am an apprentice forwarder: I track containers, file documents to the right job and prepare simple bookings for review.',
        day: [
          'First I look up each of my containers on the carrier websites and update the tracking list.',
          'Then I file the morning\'s emails and PDFs to the right job in the forwarding system.',
          'A coordinator hands me a simple export booking to prepare and checks it before it goes out.',
          'When it is quiet I study the Incoterms and who pays which charge.'
        ],
        pain: 'Tracking means pasting container numbers into carrier websites one by one, every morning, mostly to read that nothing changed.',
        tools: ['CargoWise', 'Carrier tracking websites', 'Container tracking list in Excel', 'Outlook'],
        ai: { hours: 13, first: 'Container tracking pulled from carrier feeds and incoming documents filed to the right job' }
      },
      cus_head: {
        salary: [60000, 86000],
        about: 'I answer to the customs authority for every declaration we file, and I decide when we disclose an error or stop a shipment.',
        day: [
          'I check the duty deferment account balance against our guarantee before the day\'s payments go out.',
          'At the clearance queue review I hear what customs is holding for inspection and why.',
          'Much of my week is audit preparation: last year\'s declarations and the reasoning behind each code.',
          'When a tariff change is coming I brief the account managers on what it means for their customers.'
        ],
        pain: 'Preparing for an audit means pulling a year of declaration packs from the archive and rereading them for errors we missed.',
        tools: ['CargoWise', 'Customs declaration system', 'Audit archive of declaration packs', 'Outlook'],
        ai: { hours: 7, first: 'A pre-audit review of every filed declaration for classification and valuation errors' }
      },
      cus_mgr: {
        salary: [38000, 55000],
        about: 'I run the brokerage desk. I spread the clearance queue across the declarants, approve duty payments and deal with inspections.',
        day: [
          'I open the clearance queue and give the urgent entries to whoever has room.',
          'When customs selects a declaration for physical inspection I review the entry and present the documents.',
          'I approve duty payments made on behalf of customers and answer customs queries about origin.',
          'Each week I audit a sample of filed declarations for valuation errors.'
        ],
        pain: 'I can audit only a small sample of entries by hand, so a valuation error repeats for months before anyone sees the pattern.',
        tools: ['Customs declaration system', 'CargoWise', 'Clearance queue', 'Outlook'],
        ai: { hours: 8, first: 'Every entry checked for value, origin and totals against a rule set before it is lodged' }
      },
      cus_classifier: {
        salary: [27000, 39000],
        about: 'I decide the tariff code of every new product and write down my reasoning, so it holds up when customs questions it.',
        day: [
          'A shipper sends product master data for a new range, often hundreds of items with thin descriptions.',
          'For each item I read the spec sheet, search the tariff schedule and explanatory notes and pick the code.',
          'When I cannot tell what a product is made of, I send the shipper a classification query and wait.',
          'I write the reasoning in the classification file, check anti-dumping duties and send the landed cost estimate.'
        ],
        pain: 'A new range of several hundred items waits weeks for codes, because I research each one from a one-line description.',
        tools: ['Tariff schedule and explanatory notes', 'Classification file', 'CargoWise product master', 'Outlook'],
        ai: { hours: 10, first: 'A proposed tariff code for each product with cited reasoning and a confidence score' }
      },
      cus_compliance: {
        salary: [29000, 42000],
        about: 'I keep us from shipping to the wrong people: I screen every party, check export controls and decide when a shipment is held.',
        day: [
          'Screening alerts are waiting when I log in, each one a name that resembles a listed party.',
          'I compare addresses and owners to decide whether a hit is real, and record the evidence in the screening log.',
          'For machine parts I check the dual-use rules and ask the shipper for an end-use statement.',
          'If I cannot rule a match out, I place a hold and tell forwarding the booking stops.'
        ],
        pain: 'Nearly every alert is a false match on a similar name, yet I have to clear and document each one by hand.',
        tools: ['Sanctions and denied party lists', 'Screening log in Excel', 'CargoWise', 'Outlook'],
        ai: { hours: 7, first: 'Obvious false matches cleared with the evidence written to the screening log' }
      },
      cus_declarant: {
        salary: [18500, 27000],
        about: 'I file the import and export declarations, and I answer for each one: the codes, the value, the origin and the duty owed.',
        day: [
          'I collect the invoice, packing list and bill of lading for each consignment from pre-alerts and emails.',
          'Then I key every invoice line into the declaration: code, value, origin, weight and quantity.',
          'I calculate duty and import tax, check the totals against the invoice and submit the entry.',
          'When the release comes back I tell the forwarding desk and send billing the duty and tax statement.'
        ],
        pain: 'I retype hundreds of invoice lines a day while the container they belong to runs up storage charges at the port.',
        tools: ['Customs declaration system', 'CargoWise', 'Invoices and packing lists (PDF)', 'Outlook'],
        ai: { hours: 17, first: 'Declaration lines prefilled from the invoice, packing list and bill of lading' }
      },
      cus_trainee: {
        salary: [13000, 16000],
        about: 'I am training as a declarant. I gather the documents for each entry, prepare simple export declarations and keep the audit archive.',
        day: [
          'I go through the shared inbox and collect invoices and packing lists for the entries in the queue.',
          'I prepare a simple export declaration, and a declarant reviews it before it is lodged.',
          'After lunch I file yesterday\'s declaration packs in the audit archive.',
          'I study the general rules for interpreting the tariff, one worked example at a time.'
        ],
        pain: 'I dig through email threads for the right version of each invoice, then rename and file the same documents again for the archive.',
        tools: ['Shared customs inbox in Outlook', 'CargoWise', 'Audit archive folders'],
        ai: { hours: 12, first: 'Documents collected for each entry and declaration packs filed to the audit archive' }
      },
      cs_head: {
        salary: [55000, 80000],
        about: 'I am responsible for how customers experience us, from response times and complaints to the key accounts and the pipeline of new ones.',
        day: [
          'At the daily service level huddle I look at first-response time and open cases by account.',
          'I read the complaint log and pick the cases that need a recovery plan and not just a reply.',
          'Afternoons I prepare quarterly business reviews with the key account managers.',
          'Once a week I listen to call recordings with the team leads.'
        ],
        pain: 'I hear a handful of recorded calls a week out of thousands of contacts, so I coach on anecdotes and not on patterns.',
        tools: ['Service case dashboard', 'Complaint log', 'PowerPoint', 'Outlook'],
        ai: { hours: 6, first: 'Every call and email summarized and tagged by cause, account and outcome' }
      },
      cs_lead: {
        salary: [26000, 35000],
        about: 'I lead the service desk: I keep the shared inbox moving, take over the calls that go wrong and approve goodwill credits.',
        day: [
          'I count what is waiting in the shared inbox and hand the emails out across the team.',
          'I check that every late order from yesterday has had an update sent to the customer.',
          'When a consignee gets angry on the phone, the representative passes the call to me.',
          'Between escalations I coach, lately on explaining a customs delay in plain words.'
        ],
        pain: 'I sort the shared inbox by hand every morning, opening each email to see what it is about and who should have it.',
        tools: ['Shared service inbox in Outlook', 'Telephony softphone', 'Complaint log', 'Oracle Transportation Management'],
        ai: { hours: 7, first: 'Each incoming email classified, matched to its order and routed to the right person' }
      },
      cs_acct: {
        salary: [32000, 48000],
        about: 'I own the relationship with a few large shippers, which covers their service figures, their invoices, their stock and their renewals.',
        day: [
          'On Mondays I build each account\'s weekly service report: on-time dispatch, order accuracy, open issues.',
          'I take a customer through a storage invoice line by line, or agree a stock write-off after a cycle count.',
          'I plan ahead with them, for example a product launch that doubles inbound volume for two weeks.',
          'Close to renewal I prepare the rate increase and the figures that justify it.'
        ],
        pain: 'I assemble every weekly service report by hand from the warehouse system, the transport system and the complaint log.',
        tools: ['Weekly service report in Excel', 'Salesforce', 'PowerPoint', 'Outlook'],
        ai: { hours: 8, first: 'Weekly service reports and line-by-line invoice explanations drafted from system data' }
      },
      cs_bdm: {
        salary: [34000, 50000],
        about: 'I bring in new accounts. I decide which tenders are worth a bid, brief the engineers and write the proposal that goes out.',
        day: [
          'I read each new request for proposal and qualify it: do we fit, can we win, is there margin.',
          'I write the bid brief for the solutions engineers, including what the prospect really wants.',
          'Some days I walk a prospect around the hub, which wins more deals than any slide.',
          'Near the deadline I write the executive summary, add the rate card and assemble the proposal.'
        ],
        pain: 'I answer a hundred tender questions by adapting text from old bids, then check the pack against every requirement by hand.',
        tools: ['Salesforce', 'Word proposal template', 'Shared drive of past bids', 'PowerPoint'],
        ai: { hours: 8, first: 'Tender packs read into a requirements list, with first-draft answers from past bids' }
      },
      cs_rep: {
        salary: [15500, 20000],
        about: 'I answer customers and consignees who want to know where their shipment is, and I stay with them when the news is bad.',
        day: [
          'The phones and the shared inbox open together, and most messages ask one thing: where is my order.',
          'For each I find the order, then check the warehouse system, the transport system and the carrier page.',
          'When the systems disagree I send a trace request to the control tower and call the customer back.',
          'I email proofs of delivery, log every contact and pass missed promises to my team lead as complaints.'
        ],
        pain: 'Each answer means searching three systems for one order, often starting from a name or a half-remembered date.',
        tools: ['Shared service inbox in Outlook', 'Oracle Transportation Management', 'Carrier tracking pages', 'Telephony softphone'],
        ai: { hours: 10, first: 'Routine status questions answered from live tracking data, in any channel' }
      },
      cs_order: {
        salary: [16000, 21000],
        about: 'I turn emailed orders into work for the warehouse and the control tower, and I decide what ship date we can honestly promise.',
        day: [
          'Orders arrive as PDFs, spreadsheets and plain emails, every customer in its own format.',
          'I retype consignee, address, items and quantities into the warehouse system and check the stock.',
          'I send the order confirmation and release the order to the warehouse ahead of the carrier cut-off.',
          'Afternoons I correct addresses, split orders with an item out of stock and pass on backorder notices.'
        ],
        pain: 'Orders come in a hundred formats and I retype every line, so one typo of mine becomes a wrong delivery.',
        tools: ['Manhattan Active Warehouse Management', 'Outlook', 'Excel', 'Oracle Transportation Management'],
        ai: { hours: 12, first: 'Emailed orders and attachments read and created in the right customer account' }
      },
      cs_claims: {
        salary: [18000, 25000],
        about: 'I handle claims for lost and damaged cargo: who had the goods, what we are liable for and what the customer is owed.',
        day: [
          'A new claim starts with a hunt for the proof of delivery, the photos and the invoice across several inboxes.',
          'I check what the consignee wrote when signing and whether the notice deadline can still be met.',
          'I ask the dock supervisor for seal numbers and load photos, then calculate the liability limit.',
          'I send the claim notice to the carrier or the file to the insurer, and chase the ones still open.'
        ],
        pain: 'The evidence for one claim sits in five systems and inboxes, and I chase carriers and the insurer for weeks while the customer waits.',
        tools: ['Claims register in Excel', 'Outlook', 'Oracle Transportation Management', 'Word'],
        ai: { hours: 9, first: 'Claim files assembled, deadlines and liability limits checked, and letters drafted' }
      },
      sol_head: {
        salary: [66000, 94000],
        about: 'I lead the engineers who design new operations, connect customer systems and improve the hub, and I decide what they work on.',
        day: [
          'At the bid review board I go through a cost model before it reaches the CFO.',
          'I check integration delivery dates against customer start dates and move developers when one is at risk.',
          'Afternoons go to business cases, at the moment goods-to-person picking robots.',
          'Before a go-live I sign off the plan with the implementation project manager.'
        ],
        pain: 'To see whether a go-live is at risk I compare integration dates and customer start dates across three separate trackers by hand.',
        tools: ['Bid cost models in Excel', 'Project portfolio board', 'PowerPoint', 'Teams'],
        ai: { hours: 5, first: 'Bid, go-live and integration status rolled up from each project tracker' }
      },
      sol_design: {
        salary: [32000, 46000],
        about: 'I design the operation behind a bid: the layout, the headcount per shift and the rate card. The productivity assumptions are mine.',
        day: [
          'A bid starts with the prospect\'s data, a year of order lines that I clean before I trust any of it.',
          'I model pallet positions, pick faces and headcount per shift from lines picked per hour.',
          'I draw the layout with racking, pick aisles and packing benches and let operations challenge it.',
          'Then I build the cost model for the CFO and the rate card for the proposal.'
        ],
        pain: 'Cleaning a year of a prospect\'s order data takes the first week of every bid, which leaves days for the design itself.',
        tools: ['Cost and capacity model in Excel', 'Warehouse layout drawing (CAD)', 'Prospect order data files', 'PowerPoint'],
        ai: { hours: 9, first: 'Prospect order data cleaned and profiled: lines, cube, seasonality and lanes' }
      },
      sol_impl: {
        salary: [36000, 52000],
        about: 'I take a signed customer to its first live order. The plan, the stock count, the training and the go-live decision all sit with me.',
        day: [
          'I update the onboarding plan and see which tasks are still open and who owns them.',
          'The weekly go-live call with the customer covers test results, the item master and the opening stock count.',
          'I book system training for the shift supervisors and send them the standard operating procedure.',
          'In the last week I test the first inbound order end to end before I sign off.'
        ],
        pain: 'I chase open tasks across the customer, IT and the warehouse by email, and the plan is out of date the day after I update it.',
        tools: ['Onboarding plan in Excel', 'Go-live checklist', 'Teams', 'Outlook'],
        ai: { hours: 6, first: 'Actions captured from go-live calls and the onboarding plan kept current' }
      },
      sol_ci: {
        salary: [30000, 43000],
        about: 'I find wasted time in the hub and remove it: where fast items sit, how far pickers walk, why trucks queue at the dock.',
        day: [
          'I spend the first hour on the floor with a stopwatch, this month at the packing benches.',
          'Back at my desk I rank items by picks and cube from the velocity report.',
          'I write up which items should move nearer to packing and send the slotting proposal to the warehouse director.',
          'Some afternoons I run a workshop with the shift supervisors, most recently on dock congestion.'
        ],
        pain: 'A slotting review is about 20 hours of spreadsheet work, so it happens once a quarter and fast items sit in the wrong place.',
        tools: ['Slotting workbook in Excel', 'Manhattan Active Warehouse Management', 'Time study sheets', 'PowerPoint'],
        ai: { hours: 7, first: 'Items re-ranked every night, with only the location moves worth their labor proposed' }
      },
      sol_integration: {
        salary: [29000, 43000],
        about: 'I connect customer systems to ours. I map their order and stock messages to our fields, write the code and test until it holds.',
        day: [
          'I check the message queue for transmissions that failed overnight and fix what was rejected.',
          'For a new customer I read the message specification and map every field to the warehouse system.',
          'I code the mapping, write a test file of sample orders and trade test runs with the customer\'s IT team.',
          'I write the field mapping document for the project manager and send the customer the test results.'
        ],
        pain: 'Every customer formats the same order differently, so I map hundreds of fields by hand and fix test errors one by one.',
        tools: ['EDI mapping tool', 'Code editor', 'Message queue monitor', 'Customer message specifications'],
        ai: { hours: 12, first: 'Field mappings proposed from message guides, with mapping code and test cases generated' }
      },
      sol_analyst: {
        salary: [22000, 31000],
        about: 'I turn the hub\'s data into answers: dashboards, forecasts of inbound pallets and the volume profiles behind every bid.',
        day: [
          'I refresh the dashboard of orders shipped by hour and check that last night\'s data loaded.',
          'Someone usually asks why two systems report different pick rates, and I trace the difference.',
          'I clean carrier delivery data for the on-time report, fixing dates and duplicate loads.',
          'Later I update the inbound pallet forecast or prepare customer volume data for a bid.'
        ],
        pain: 'Most of my week goes on cleaning exports and working out why two systems disagree, before any analysis starts.',
        tools: ['Power BI', 'SQL editor', 'Excel', 'Manhattan Active WM data exports'],
        ai: { hours: 13, first: 'Exports cleaned and reconciled, and the queries behind each report drafted' }
      },
      sol_grad: {
        salary: [18000, 23000],
        about: 'I am in my first year as an engineer. I measure, time and map how the hub works so the senior engineers can redesign it.',
        day: [
          'I measure cartons for a new customer\'s item master and type in the dimensions.',
          'On the floor I record walking distances for a time study, aisle by aisle.',
          'After a layout change I update the process maps so they match what people now do.',
          'When there is a site survey I go along with a solutions engineer and take the notes.'
        ],
        pain: 'I measure cartons with a tape and type each dimension into a spreadsheet, hundreds of items for every new customer.',
        tools: ['Item master spreadsheet', 'Process mapping tool', 'Tablet for time study notes'],
        ai: { hours: 9, first: 'Item dimensions captured by camera and process maps updated from the new layout' }
      },
      fin_head: {
        salary: [58000, 84000],
        about: 'I am responsible for the books: the month-end close, the carrier accrual, revenue per customer and the forecast the bank sees.',
        day: [
          'In close week I start with the accrual for carrier costs that are delivered but not yet invoiced.',
          'I sign off revenue per customer before the billing team sends a single invoice.',
          'Gross margin on the month\'s forwarding files is next, and I ask about the ones that lost money.',
          'Outside the close I update the cash flow forecast for the bank and answer the auditors.'
        ],
        pain: 'The carrier accrual is an estimate built load by load in a spreadsheet, and I spend the next month explaining why it was off.',
        tools: ['NetSuite', 'Accrual workbook in Excel', 'Workday Adaptive Planning', 'Outlook'],
        ai: { hours: 7, first: 'Carrier cost accruals calculated from delivered loads and their rate confirmations' }
      },
      fin_billing_lead: {
        salary: [32000, 45000],
        about: 'I make sure every customer is billed correctly for what we did. I own the billing rules, review the big invoices and approve credits.',
        day: [
          'Before the month-end billing cut-off I chase the warehouse for missing overtime and extra work sheets.',
          'I review the draft invoices for our largest accounts against last month and against the contract.',
          'After a contract renewal I rewrite the billing rules: new rates, tiers and minimum charges.',
          'I approve credit notes for the disputes we accept and send out the margin by account report.'
        ],
        pain: 'Extra work is written on paper sheets on the floor, and whatever never reaches my team is work we did for free.',
        tools: ['NetSuite', 'Rate cards and billing rules in Excel', 'Extra work sheets', 'Outlook'],
        ai: { hours: 9, first: 'Unbilled extra work found by comparing labor and task records with each invoice' }
      },
      fin_fpa: {
        salary: [28000, 40000],
        about: 'I explain where money is made and lost: profit per customer after labor and space, margin per lane, payback on investments.',
        day: [
          'I allocate labor hours and warehouse space to each customer to get a true profit per account.',
          'When freight margin falls on a lane I dig through loads and rates until I can say why.',
          'I build models, such as the agency labor budget for peak or the payback on picking robots.',
          'In close week I prepare the margin slides for the monthly pack.'
        ],
        pain: 'To get profit per customer I join labor hours, space and freight cost from three systems by hand, every single month.',
        tools: ['Excel', 'NetSuite', 'Workday Adaptive Planning', 'PowerPoint'],
        ai: { hours: 9, first: 'Profit per customer assembled from source systems with a first variance explanation' }
      },
      fin_billing: {
        salary: [17000, 23000],
        about: 'I build the monthly storage and handling invoices. I count what each customer used, apply their rate card and back up every line.',
        day: [
          'At month end I export pallet days, receipts, order lines and shipments for each of my accounts.',
          'I add the extra work from the floor sheets, such as relabeling hours, and the duty we paid for them.',
          'I apply each rate card with its tiers and minimums in a spreadsheet and build the backup report.',
          'The draft goes to the Billing Manager, and for weeks afterward I answer customers who question a line.'
        ],
        pain: 'One invoice takes me about three hours of exports and formulas, and customers still dispute the lines they cannot trace.',
        tools: ['NetSuite', 'Rate card workbook in Excel', 'Manhattan Active WM activity export', 'Outlook'],
        ai: { hours: 11, first: 'Chargeable activity rated against each contract, with the invoice backup drafted' }
      },
      fin_ar: {
        salary: [18000, 25000],
        about: 'I get us paid: I match what comes into the bank, chase what is overdue and decide when an account goes on hold.',
        day: [
          'I download the bank receipts and match each payment to the invoices it covers.',
          'Then I work the overdue list by phone, oldest first, and note what each customer says is disputed.',
          'New accounts come to me for a credit limit check before their first order ships.',
          'At month end I send statements to every account and take the worst cases to the aged debt review.'
        ],
        pain: 'One bank transfer often pays a dozen invoices with no reference, and I work out by hand which ones the customer meant.',
        tools: ['NetSuite', 'Online banking portal', 'Aged debt report in Excel', 'Outlook'],
        ai: { hours: 10, first: 'Bank receipts matched to open invoices and payment reminders drafted' }
      },
      fin_audit: {
        salary: [17500, 24000],
        about: 'I check every carrier invoice before we pay it, from the agreed rate and the fuel surcharge to the extras and the signed proof of delivery.',
        day: [
          'I open the day\'s carrier invoices and match each one to its load and rate confirmation.',
          'I check linehaul, fuel surcharge and waiting time against the contract tables.',
          'I read the proof of delivery for date, signature and damage notes, and chase carriers for missing ones.',
          'Overcharges get a dispute email, and the clean invoices I approve for the weekly payment run.'
        ],
        pain: 'There are too many invoices to check line by line, so I sample, knowing that overcharges and duplicates get paid.',
        tools: ['NetSuite', 'Oracle Transportation Management', 'Contract rate tables in Excel', 'Outlook'],
        ai: { hours: 15, first: 'Each invoice line matched to the rate confirmation, the contract and the proof of delivery' }
      },
      fin_ap: {
        salary: [16500, 22000],
        about: 'I pay the carriers. I prepare the weekly payment run, set up bank details for new carriers and keep their statements reconciled.',
        day: [
          'I collect the invoices that freight audit approved and build the weekly carrier payment run.',
          'For a new carrier I phone back on an independent number to confirm the bank details before I key them.',
          'I reconcile carrier statements with our open invoices and post ocean local charges to shipment files.',
          'After the run I send remittance advice and answer carriers asking when they will be paid.'
        ],
        pain: 'I reconcile carrier statements line by line against our ledger, then answer the same question all week: when will this invoice be paid.',
        tools: ['NetSuite', 'Online banking portal', 'Carrier statements in Excel', 'Outlook'],
        ai: { hours: 11, first: 'Carrier statements reconciled and payment status questions answered automatically' }
      },
      exec_cos: {
        salary: [60000, 88000],
        about: 'I make the executive team work as one: the agenda, the follow-up and the board papers. The people, safety and performance teams report to me.',
        day: [
          'I check which actions from the last board meeting are still open and nudge their owners.',
          'I draft the executive committee agenda and decide what is ready to be discussed.',
          'Before a contract renewal I prepare the CEO: service history, margin and what the customer will ask.',
          'The rest is coordination, such as our response to a customer audit finding.'
        ],
        pain: 'I chase action owners one by one for status, and each department sends its plan in a format I have to rework.',
        tools: ['Action tracker in Excel', 'PowerPoint', 'Outlook', 'Teams'],
        ai: { hours: 8, first: 'Open actions tracked from meeting notes and briefing notes drafted for the CEO' }
      },
      exec_hse: {
        salary: [34000, 49000],
        about: 'I keep people safe and our certifications valid. I investigate every near miss and decide when a practice has to stop.',
        day: [
          'I read the near-miss reports from the last shifts and go to see where each one happened.',
          'I audit the dock and the aisles for blocked fire exits and damaged racking.',
          'Some days I run forklift refresher training or the safety induction for new starters.',
          'At my desk I update risk assessments and collect evidence for the annual quality certification audit.'
        ],
        pain: 'Near misses reach me on handwritten forms days later, and I retype them into a spreadsheet before I can see a pattern.',
        tools: ['Near-miss and incident log in Excel', 'Risk assessment library', 'Tablet for site audits', 'Outlook'],
        ai: { hours: 5, first: 'Near-miss reports captured by voice or photo and grouped by cause and location' }
      },
      exec_people: {
        salary: [30000, 44000],
        about: 'I staff the hub: I hire pickers, packers and forklift operators, order agency workers for peak and handle contracts and absence.',
        day: [
          'When the peak labor requisition arrives I post the jobs and brief the staffing agencies.',
          'I read every application and phone candidates to check shifts and forklift licenses.',
          'I book interviews and site tours around the shift pattern and send supervisors the shortlist.',
          'Then come offers, contracts, right-to-work documents and the induction training plan.'
        ],
        pain: 'Good candidates take another job while they wait for my call back, so peak starts with shifts short-handed.',
        tools: ['Workday Recruiting', 'Staffing agency portals', 'Outlook calendar', 'Word contract templates'],
        ai: { hours: 9, first: 'Applicants screened on shifts and licenses by chat, with interviews booked for them' }
      },
      exec_analyst: {
        salary: [27000, 39000],
        about: 'I build the monthly performance pack for the board and the bank, and I settle which number is right when two systems disagree.',
        day: [
          'Monday starts with the executive dashboard, which I update before the leadership meeting.',
          'After month end I send each department a KPI data request and wait for the figures.',
          'I reconcile shipment counts between the warehouse and finance systems until they agree.',
          'Then I rebuild the charts, write the variance commentary and send the draft pack to the COO.'
        ],
        pain: 'About 30 hours of every pack go on collecting and reconciling figures, which leaves almost none for what they mean.',
        tools: ['Excel', 'PowerPoint', 'Power BI executive dashboard', 'NetSuite'],
        ai: { hours: 11, first: 'Figures pulled from source systems, mismatches flagged and commentary drafted' }
      },
      exec_ea: {
        salary: [20000, 28000],
        about: 'I manage the executives\' calendars, travel and visitors, so the board call starts on time and every site tour runs smoothly.',
        day: [
          'I check what moved overnight and rebuild the calendars around it.',
          'I schedule the monthly board call and send out the invitations and the dial-in.',
          'I book travel for customer visits and arrange site tours for visitors to the hub.',
          'Before each board meeting I collect the department slides and chase the late ones.'
        ],
        pain: 'Arranging one site tour takes a dozen emails between the visitors, the hub, the gatehouse and two executive calendars.',
        tools: ['Outlook calendar', 'Travel booking portal', 'PowerPoint', 'Teams'],
        ai: { hours: 10, first: 'Meetings scheduled across calendars and department slides chased and collated' }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
