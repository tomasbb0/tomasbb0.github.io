(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['logistics'] = {
    id: 'logistics',
    label: 'Supply chain company',
    company: 'Tidewell Logistics',
    sector: 'Third-party logistics and freight forwarding',
    summary: 'Stores, moves and clears goods for manufacturers and retailers. Money comes from storage and handling fees and from the margin between what customers pay for freight and what carriers charge.',
    valueChain: ['Quote and win account', 'Receive and store', 'Pick, pack, dispatch', 'Book and move freight', 'Clear customs', 'Bill and pay carriers'],

    stakeholders: [
      { id: 'sh_shipper', name: 'Shipper', kind: 'customer', site: 'factory',
        about: 'The manufacturer or retailer that owns the goods, sends Tidewell its orders and pays for storage, handling and freight.',
        onsite: { dept: 'warehouse', place: 'browsing', count: [1, 1, 2], doing: [
          'Auditing {count} pallet locations against the stock report',
          'Walking the pick aisles to see how the goods are stored',
          'Checking how returned goods are graded before they go back to stock',
          'Asking why order SO-{n} shipped two cartons short',
          'Inspecting a quarantined lot before agreeing to release it'
        ] } },
      { id: 'sh_consignee', name: 'Consignee', kind: 'customer', site: 'shop',
        about: 'The store, factory or end customer that receives the delivery and signs the proof of delivery.' },
      { id: 'sh_driver', name: 'Truck Driver', kind: 'partner',
        about: 'Works for an outside carrier, brings inbound loads to the dock and takes outbound loads away.',
        onsite: { dept: 'dock', place: 'vehicle', count: [1, 3, 6], doing: [
          'Waiting beside the trailer while {count} pallets are unloaded',
          'Handing over the bill of lading for load LD-{n}',
          'Signing the bill of lading before pulling off the door',
          'Checking the load is strapped before the doors are sealed',
          'Asking which door to back onto'
        ] } },
      { id: 'sh_carrier', name: 'Road Carrier', kind: 'partner',
        about: 'Trucking company that accepts load tenders, hauls the freight and invoices Tidewell after delivery.' },
      { id: 'sh_ocean', name: 'Ocean Carrier', kind: 'partner',
        about: 'Shipping line that sells container space and issues the bill of lading. Airlines play the same role by air.' },
      { id: 'sh_customs', name: 'Customs Authority', kind: 'authority',
        about: 'Receives every import and export declaration and decides whether goods are released, inspected or held.',
        onsite: { dept: 'customs', place: 'meeting', count: [0, 0, 1], doing: [
          'Auditing a sample of {count} import declarations filed last year',
          'Asking for the classification file behind a tariff code',
          'Checking how duty was calculated on declaration CD-{n}',
          'Reviewing the stock records of the customs warehouse'
        ] } },
      { id: 'sh_insurer', name: 'Cargo Insurer', kind: 'payer', site: 'office',
        about: 'Covers loss or damage to goods in transit and in storage and settles claims above the deductible.' }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing on-time, in-full delivery for the ten largest accounts before the board call',
        'Negotiating a three-year warehousing contract renewal with {co}',
        'Signing off the peak season capacity plan',
        'Meeting the landlord about a {bigamt} extension of the hub',
        'Reading the weekly safety report: {count} near misses logged'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [1, 1, 1], tasks: [
        'Checking the wallboard: {count} trailers in the yard and two doors blocked',
        'Approving weekend overtime to clear the inbound backlog',
        'Walking the pick aisles before the afternoon carrier cut-off',
        'Reviewing carrier on-time performance for the week',
        'Deciding whether to expedite a late container for {co} at a cost of {amt}'
      ] },
      { id: 'cco', title: 'Chief Commercial Officer', short: 'CCO', sizes: [0, 1, 1], tasks: [
        'Reviewing the tender pipeline: {count} open bids worth {bigamt}',
        'Presenting a quarterly business review to {co}',
        'Approving the margin on a new contract logistics proposal',
        'Agreeing a rate increase letter for accounts below target margin',
        'Listening to recorded service calls with the customer service team leads'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing margin by customer account after the month-end close',
        'Approving the weekly carrier payment run of {bigamt}',
        'Checking unbilled storage and handling revenue before invoices go out',
        'Renewing the cargo liability insurance program with the insurer',
        'Chasing {count} accounts that are more than 60 days overdue'
      ] },
      { id: 'cio', title: 'Chief Information Officer', short: 'CIO', sizes: [0, 0, 1], tasks: [
        'Reviewing the upgrade plan for the warehouse management system',
        'Approving a pilot of AI voice agents for carrier check calls',
        'Checking why EDI messages from {co} failed over the weekend',
        'Presenting the cybersecurity audit findings to the executive committee',
        'Agreeing the integration roadmap with the Head of Solutions and Improvement'
      ] }
    ],

    departments: [
      {
        id: 'dock',
        name: 'Cross-Dock and Yard',
        purpose: 'Books trucks onto dock doors, checks them through the gate, unloads and loads freight and sorts cross-dock cartons.',
        exec: 'coo',
        kind: 'dock',
        meetings: ['Shift handover briefing', 'Daily dock plan review', 'Yard and detention review', 'Safety toolbox talk'],
        roles: [
          { id: 'dock_head', title: 'Head of Dock and Yard Operations', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing average truck turnaround time against the 45-minute target',
            'Approving a detention charge of {amt} claimed by {co}',
            'Planning door allocation for the peak inbound weeks',
            'Investigating a seal discrepancy on trailer TR-{n}',
            'Agreeing weekend cover with the dock supervisors'
          ] },
          { id: 'dock_supervisor', title: 'Dock Supervisor', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'dock_head', tasks: [
            'Assigning dock workers to doors for the next {count} inbound trucks',
            'Radioing the yard marshal to pull trailer TR-{n} onto door 12',
            'Signing off a damaged pallet report before the driver leaves',
            'Rearranging the afternoon dock plan after a truck arrived three hours late',
            'Running the start-of-shift safety briefing on forklift and pedestrian lanes',
            'Checking that staged pallets match the load sheet before loading starts'
          ] },
          { id: 'dock_gate', title: 'Gatehouse Clerk', level: 'staff', sizes: [0, 1, 3], station: 'counter', reportsTo: 'dock_supervisor', tasks: [
            'Checking the appointment number and ID of a driver from {co}',
            'Logging trailer TR-{n} and its seal number on arrival',
            'Issuing a gate pass with the door number to a waiting driver',
            'Turning away a truck that arrived a day early without a booking',
            'Recording the departure time and outbound seal for load LD-{n}'
          ] },
          { id: 'dock_clerk', title: 'Shipping and Receiving Clerk', level: 'staff', sizes: [1, 1, 4], station: 'counter', reportsTo: 'dock_supervisor', tasks: [
            'Booking a delivery slot for {co} at {time} tomorrow',
            'Matching a delivery note to advance shipping notice AS-{n}',
            'Printing the bill of lading and packing list for load LD-{n}',
            'Keying a receipt of {count} pallets into the warehouse management system',
            'Getting the driver to sign for the outbound load before the doors are sealed',
            'Emailing the shipper about two pallets missing from an inbound delivery'
          ] },
          { id: 'dock_marshal', title: 'Yard Marshal', level: 'staff', sizes: [0, 1, 4], station: 'floor', reportsTo: 'dock_supervisor', tasks: [
            'Guiding a reversing truck onto door {count}',
            'Moving an empty trailer from door 7 to the parking lanes with the yard tractor',
            'Walking the yard to record which trailers are still sealed',
            'Checking trailer TR-{n} for damage before it goes onto a door',
            'Updating the yard board: {count} trailers on site',
            'Chocking the wheels of a trailer on the door and setting the dock lock'
          ] },
          { id: 'dock_worker', title: 'Dock Worker', level: 'staff', sizes: [1, 3, 13], station: 'floor', reportsTo: 'dock_supervisor', tasks: [
            'Unloading {count} pallets from an inbound trailer with a pallet jack',
            'Counting cartons on a mixed pallet against the delivery note',
            'Photographing a crushed pallet corner before signing for it',
            'Scanning pallet labels onto the outbound trailer for load LD-{n}',
            'Wrapping and labeling a rebuilt pallet in the staging lane',
            'Strapping the last row of pallets before the trailer doors close'
          ] },
          { id: 'dock_sorter', title: 'Sorter Operator', level: 'staff', sizes: [0, 1, 6], station: 'machine', reportsTo: 'dock_supervisor', tasks: [
            'Feeding cartons onto the induction belt of the cross-dock sorter',
            'Clearing a jam at chute {count} and restarting the line',
            'Rescanning cartons whose labels the sorter could not read',
            'Building a store pallet from the cartons at an outbound chute',
            'Checking the sort plan for the evening wave of {count} store routes'
          ] }
        ],
        workflows: [
          {
            id: 'dock_appointment',
            name: 'Dock appointment scheduling',
            trigger: 'A carrier asks for a delivery or pickup slot by email, phone or portal.',
            manual: {
              steps: [
                'Read the email or take the call and find the purchase order or load number',
                'Check the dock calendar and the door plan for a free door and a slot long enough to unload',
                'Check that the stock is expected or the order is picked and that labor is on shift',
                'Reply with the slot and reference number, then wait for the carrier to confirm',
                'Rebook by hand when the truck runs late or the load changes'
              ],
              time: { value: 12, unit: 'min', per: 'appointment' },
              pain: 'Slots are agreed over dozens of emails and calls, and one late truck undoes the whole plan for the day.'
            },
            ai: {
              summary: 'Carriers book themselves in a portal and an agent handles emailed and phoned requests, moving slots as live arrival times change.',
              tools: ['Opendock', 'FourKites Alan (appointment scheduling agent)', 'project44 Dynamic Slot Booking Agent', 'Oracle OTM Dock Scheduling Assistant'],
              steps: [
                { by: 'ai', text: 'Carrier requests from the portal, email and phone are read and matched to the order' },
                { by: 'ai', text: 'Best slots are offered after checking door type, labor on shift and stock readiness' },
                { by: 'ai', text: 'Slots are moved automatically when tracking shows a truck will be early or late' },
                { by: 'human', text: 'Dock supervisor approves priority loads, overbooked days and special handling' }
              ],
              time: { value: 3, unit: 'min', per: 'appointment' }
            },
            saving: { pct: 75, perWeek: 'about 12 hours per shipping and receiving clerk' },
            basis: 'Estimate. Based on Qued, which reports an average of 22 hours saved per person per week on freight appointment scheduling (vendor-reported), and on FourKites and Oracle agents that book and reslot from live shipment status.',
            flows: [
              { doc: 'Eight-week inbound forecast', from: 'sol_analyst', to: 'dock_head', what: 'Pallets and containers expected per week for each customer, to plan doors and weekend shifts before the peak.' },
              { doc: 'Door allocation plan', from: 'dock_head', to: 'dock_clerk', what: 'Which doors and hours each customer gets in the coming weeks, so slots are booked against it.' },
              { doc: 'Dock appointment request', from: 'sh_carrier', to: 'dock_clerk', what: 'The carrier asks for a slot and gives the load number, pallet count and preferred time.' },
              { doc: 'Dock appointment confirmation', from: 'dock_clerk', to: 'sh_carrier', what: 'Date, time window, door and the reference number the driver must quote at the gate.' },
              { doc: 'Daily dock schedule', from: 'dock_clerk', to: 'dock_supervisor', what: 'Every booked arrival and departure by door and hour for the next shift.' },
              { doc: 'Expected arrivals list', from: 'dock_clerk', to: 'dock_gate', what: 'Carriers, trailers and appointment numbers the gatehouse should let in today.' },
              { doc: 'Inbound volume forecast', from: 'dock_supervisor', to: 'wh_supervisor', what: 'Pallets expected per hour, so the warehouse can staff putaway.' }
            ]
          },
          {
            id: 'gate_yard',
            name: 'Gate check-in and yard management',
            trigger: 'A truck pulls up at the gatehouse, with or without an appointment.',
            manual: {
              steps: [
                'Stop the truck and check the driver ID, appointment and seal number against the paperwork',
                'Write the trailer number, carrier and arrival time in the gate log',
                'Radio the yard marshal to find a free door or parking slot',
                'Walk the yard twice a shift to record where every trailer is',
                'Chase trailers that have waited too long before detention charges start',
                'Log departure time and outbound seal, then work out turnaround and disputed waiting time'
              ],
              time: { value: 10, unit: 'min', per: 'truck visit' },
              pain: 'Nobody knows exactly what is in the yard, so drivers queue at the gate and detention bills arrive weeks later.'
            },
            ai: {
              summary: 'Cameras identify the truck, trailer and seal at the gate, direct the driver to a door and keep a live map of the yard.',
              tools: ['Terminal Industries Yard Operating System', 'Trimble Transporeon Dock and Yard Management', 'project44 Dynamic Slot Booking Agent'],
              steps: [
                { by: 'ai', text: 'Gate cameras read the license plate, trailer number and seal and match the appointment' },
                { by: 'ai', text: 'Driver is sent to a door or parking slot by text message and the yard map updates itself' },
                { by: 'ai', text: 'Trailer moves are queued by priority and dwell alerts fire before detention starts' },
                { by: 'human', text: 'Gatehouse clerk handles drivers without a booking, seal mismatches and damaged trailers' },
                { by: 'human', text: 'Yard marshal still moves the trailers and makes the safety calls' }
              ],
              time: { value: 3, unit: 'min', per: 'truck visit' }
            },
            saving: { pct: 70, perWeek: 'about 9 hours per gatehouse clerk' },
            basis: 'Estimate. Based on Terminal Industries, which reports 85% faster gate processing and up to 50% more yard throughput with computer vision (vendor-reported), discounted because trailer moves and exception drivers stay manual.',
            flows: [
              { doc: 'Inbound bill of lading', from: 'sh_driver', to: 'dock_gate', what: 'The transport document for the load: shipper, consignee, pallet count, weight and seal number.' },
              { doc: 'Gate pass', from: 'dock_gate', to: 'sh_driver', what: 'Tells the driver which door or parking slot to go to and records the time in.' },
              { doc: 'Yard move request', from: 'dock_supervisor', to: 'dock_marshal', what: 'Asks for a trailer to be pulled from parking onto a named door, or an empty one taken away.' },
              { doc: 'Yard check report', from: 'dock_marshal', to: 'dock_supervisor', what: 'Every trailer on site with its slot, status, seal number and hours waited.' },
              { doc: 'Detention notice', from: 'dock_supervisor', to: 'ctl_dispatcher', what: 'A trailer has waited past its free time and the carrier will start charging by the hour.' },
              { doc: 'Detention charge decision', from: 'dock_head', to: 'fin_audit', what: 'Whether a waiting charge claimed by a carrier is accepted or refused, with the gate and door times as evidence.' },
              { doc: 'Truck turnaround report', from: 'dock_supervisor', to: 'dock_head', what: 'Time from gate in to gate out for every visit against the 45-minute target, with the longest waits explained.' }
            ]
          },
          {
            id: 'receiving',
            name: 'Inbound receiving and putaway',
            trigger: 'A booked inbound truck backs onto a receiving door.',
            manual: {
              steps: [
                'Break the seal, unload the pallets and count them against the bill of lading',
                'Check item, quantity, lot and expiry date on each pallet against the printed shipping notice',
                'Write damage and shortages on the bill of lading and photograph them',
                'Key the receipt into the warehouse management system and print pallet labels',
                'Choose a storage location, drive each pallet to the rack and scan it in'
              ],
              time: { value: 2.5, unit: 'h', per: 'inbound truck' },
              pain: 'Counting and keying hold the truck on the door, and one mislabeled pallet becomes lost stock months later.'
            },
            ai: {
              summary: 'Cameras read every pallet label during unloading and the system posts the receipt and picks the storage location. Lifting stays human.',
              tools: ['Manhattan Active Warehouse Management', 'Gather AI (forklift-mounted vision)', 'FourKites Sam (supplier document agent)', 'Boston Dynamics Stretch'],
              steps: [
                { by: 'ai', text: 'Supplier emails and PDFs become an advance shipping notice before the truck arrives' },
                { by: 'ai', text: 'Cameras check each pallet label against the notice; a robot arm can unload loose cartons' },
                { by: 'ai', text: 'Receipt is posted and a storage location is chosen by velocity, size and expiry date' },
                { by: 'human', text: 'Dock worker unloads pallets, inspects for damage and decides what to refuse or quarantine' },
                { by: 'human', text: 'Forklift operator drives each pallet to the rack and scans the location' }
              ],
              time: { value: 1.6, unit: 'h', per: 'inbound truck' }
            },
            saving: { pct: 36, perWeek: 'about 7 hours per dock worker' },
            basis: 'Estimate. Based on the share of steps automated: counting, label checks and keying go away, unloading and driving do not. Gather AI reports 99.9% inventory accuracy from vision capture at one 3PL (vendor-reported).',
            flows: [
              { doc: 'Advance shipping notice', from: 'sh_shipper', to: 'dock_clerk', what: 'What the shipper expects on the truck: purchase order, items, quantities, lots and pallet count.' },
              { doc: 'Receiving discrepancy report', from: 'dock_worker', to: 'dock_clerk', what: 'Pallets that are short, over, damaged or not on the shipping notice, with photos.' },
              { doc: 'Signed delivery receipt', from: 'dock_clerk', to: 'sh_driver', what: 'The bill of lading signed with the pallet count received and any damage or shortage noted.' },
              { doc: 'Putaway task', from: 'dock_clerk', to: 'wh_forklift', what: 'A labeled pallet in the receiving lane and the rack location it must go to.' },
              { doc: 'Goods receipt confirmation', from: 'dock_clerk', to: 'sh_shipper', what: 'What arrived, in what condition, and that the stock is now available to order.' }
            ]
          }
        ]
      },

      {
        id: 'warehouse',
        name: 'Warehouse Operations',
        purpose: 'Stores customer goods, keeps the stock record accurate and picks, packs and stages every order for dispatch.',
        exec: 'coo',
        kind: 'warehouse',
        meetings: ['Start-of-shift briefing', 'Order cut-off review', 'Inventory accuracy review', 'Peak labor planning'],
        roles: [
          { id: 'wh_head', title: 'Director of Warehouse Operations', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing lines picked per labor hour against the customer contract',
            'Approving a stock write-off of {amt} after the quarterly count',
            'Planning agency labor for the peak weeks with the HR Business Partner',
            'Walking the site with a quality auditor from {co}',
            'Checking how many empty pallet locations are left in the high bay: {count}'
          ] },
          { id: 'wh_supervisor', title: 'Warehouse Shift Supervisor', level: 'manager', sizes: [0, 1, 4], station: 'floor', reportsTo: 'wh_head', tasks: [
            'Releasing the next pick wave to make the {time} carrier cut-off',
            'Moving two pickers to packing to clear a backlog at the benches',
            'Investigating a mispick reported on order SO-{n}',
            'Coaching a new picker on scanning every location before picking',
            'Checking that forklift pre-use inspections were completed this shift',
            'Recording overtime and extra work on the sheet that goes to billing'
          ] },
          { id: 'wh_inventory', title: 'Inventory Controller', level: 'senior', sizes: [0, 1, 3], reportsTo: 'wh_head', tasks: [
            'Recounting location A-14-03 after a picker reported it empty',
            'Investigating a stock difference of {count} cartons for {co}',
            'Releasing a quarantined lot after the quality hold was lifted',
            'Checking expiry dates so the oldest lot ships first',
            'Posting a stock adjustment and attaching the count sheet',
            'Preparing the monthly stock reconciliation for a customer'
          ] },
          { id: 'wh_forklift', title: 'Forklift Operator', level: 'staff', sizes: [1, 2, 7], station: 'floor', reportsTo: 'wh_supervisor', tasks: [
            'Putting away pallet PL-{n} to a high-bay location with the reach truck',
            'Bringing a full pallet down from reserve to refill a pick face',
            'Scanning the rack location label to confirm a putaway',
            'Moving {count} pallets from the receiving lane into bulk storage',
            'Completing the pre-use inspection checklist on the reach truck'
          ] },
          { id: 'wh_picker', title: 'Order Picker', level: 'staff', sizes: [3, 4, 13], station: 'floor', reportsTo: 'wh_supervisor', tasks: [
            'Picking {count} lines for order SO-{n} with a handheld scanner',
            'Walking to the next pick location in aisle 14',
            'Reporting an empty pick face on the handheld scanner',
            'Dropping a full tote on the conveyor to the packing benches',
            'Picking a full pallet for a store order with a pallet truck',
            'Checking the lot number on a carton before scanning it'
          ] },
          { id: 'wh_packer', title: 'Packer', level: 'staff', sizes: [1, 2, 8], station: 'bench', reportsTo: 'wh_supervisor', tasks: [
            'Scanning each item of order SO-{n} into a carton',
            'Choosing a carton size and adding void fill for a fragile order',
            'Printing and applying the shipping label for a parcel',
            'Building a mixed pallet of {count} cartons and stretch-wrapping it',
            'Inserting the packing list and sealing the carton',
            'Weighing a carton and recording its dimensions'
          ] },
          { id: 'wh_returns', title: 'Returns Processor', level: 'staff', sizes: [0, 1, 4], station: 'bench', reportsTo: 'wh_supervisor', tasks: [
            'Opening a returned parcel and checking the items against return RA-{n}',
            'Grading a returned item as fit for resale, refurbishment or scrap',
            'Relabeling {count} returned units and sending them back to stock',
            'Photographing a damaged return for the customer portal',
            'Keying the reason code for a refused delivery'
          ] }
        ],
        workflows: [
          {
            id: 'picking',
            name: 'Order picking and wave planning',
            trigger: 'Customer orders drop into the warehouse system ahead of the carrier cut-off.',
            manual: {
              steps: [
                'Sort the orders by carrier cut-off and group them into waves on a spreadsheet',
                'Print the pick lists and hand them out at the supervisor desk',
                'Walk the aisles in list order, find each location and count out the items',
                'Stop at an empty pick face and look for the supervisor to get a replenishment',
                'Tick off each line, take the tote to packing and key the short picks'
              ],
              time: { value: 2, unit: 'h', per: '100 order lines' },
              pain: 'Pickers spend more than half the shift walking, and a badly built wave misses the truck.'
            },
            ai: {
              summary: 'The system releases work continuously in the best sequence and robots carry the totes, so pickers stay in their zone.',
              tools: ['Locus Robotics (Origin and Vector cobots)', 'Manhattan Active WM Wave Coordinator Agent', 'Lucas Systems Jennifer (voice picking)', 'Blue Yonder Warehouse Ops Agent'],
              steps: [
                { by: 'ai', text: 'Orders are released continuously in the best sequence for cut-offs, travel and labor' },
                { by: 'ai', text: 'Robots carry totes between zones; voice or screen prompts direct each pick' },
                { by: 'ai', text: 'Shortages trigger a replenishment or another location before the picker arrives' },
                { by: 'human', text: 'Picker takes the item from the shelf and judges damaged or mislabeled stock' },
                { by: 'human', text: 'Supervisor decides which orders to protect when the shift is running behind' }
              ],
              time: { value: 1, unit: 'h', per: '100 order lines' }
            },
            saving: { pct: 50, perWeek: 'about 15 hours per order picker at the same volume' },
            basis: 'Estimate. Based on Locus Robotics, which reports 2 to 3 times picking productivity with collaborative robots (vendor-reported), taken at the low end against a manual rate of about 50 lines per hour.',
            flows: [
              { doc: 'Pick list', from: 'wh_supervisor', to: 'wh_picker', what: 'Locations, items and quantities to collect for one order or batch, in walking sequence.' },
              { doc: 'Replenishment task', from: 'wh_supervisor', to: 'wh_forklift', what: 'Bring a full pallet down from reserve to refill a pick face that is running empty.' },
              { doc: 'Short pick report', from: 'wh_picker', to: 'wh_inventory', what: 'A location that was empty or short although the system showed stock.' },
              { doc: 'Picked tote', from: 'wh_picker', to: 'wh_packer', what: 'The picked items for one order, ready to be checked and packed.' },
              { doc: 'Backorder notice', from: 'wh_inventory', to: 'cs_order', what: 'An order line that cannot ship today and the date the stock is due.' }
            ]
          },
          {
            id: 'pack_dispatch',
            name: 'Packing and dispatch',
            trigger: 'A picked order reaches the packing bench.',
            manual: {
              steps: [
                'Check each item against the order and choose a carton by eye',
                'Pack the items, add void fill and the packing list, then weigh the carton',
                'Look up the carrier service in the routing guide and print the shipping label',
                'Build and wrap pallets and write the pallet count on the staging sheet',
                'Type the bill of lading and walk it to the shipping office with the load'
              ],
              time: { value: 7, unit: 'min', per: 'order' },
              pain: 'Oversized cartons ship air, wrong services cost margin and typed paperwork holds trucks on the door.'
            },
            ai: {
              summary: 'Software picks the carton, carrier and service and prints every document. The packer packs and checks.',
              tools: ['Paccurate (cartonization)', 'nShift (carrier selection and labels)', 'Manhattan Active Warehouse Management', 'Terminal Industries (load verification)'],
              steps: [
                { by: 'ai', text: 'Carton size and packing pattern are chosen for each order before it reaches the bench' },
                { by: 'ai', text: 'Carrier and service are selected by cost and promise date; label and packing list print' },
                { by: 'ai', text: 'Bill of lading is built from scanned pallets and cameras confirm each pallet at the door' },
                { by: 'human', text: 'Packer packs and checks quality; fragile, kitted and hazardous orders stay manual' },
                { by: 'human', text: 'Shipping clerk and driver sign the bill of lading at handover' }
              ],
              time: { value: 4, unit: 'min', per: 'order' }
            },
            saving: { pct: 43, perWeek: 'about 12 hours per packer' },
            basis: 'Estimate. Based on the share of steps automated: carton choice, carrier selection, labels and paperwork are done by software while hand packing is unchanged. No audited time study was found.',
            flows: [
              { doc: 'Packing list', from: 'wh_packer', to: 'dock_clerk', what: 'Contents of each carton and pallet in the shipment, by order, item and lot.' },
              { doc: 'Shipment ready notice', from: 'wh_supervisor', to: 'ctl_dispatcher', what: 'Pallet count, weight and dimensions of the orders staged for collection.' },
              { doc: 'Load sheet', from: 'dock_clerk', to: 'dock_worker', what: 'Which staged pallets go on which trailer and in what order.' },
              { doc: 'Bill of lading', from: 'dock_clerk', to: 'sh_driver', what: 'Receipt for the goods and contract of carriage: shipper, consignee, pallets, weight and seal. The driver signs it.' },
              { doc: 'Dispatch confirmation', from: 'dock_clerk', to: 'sh_shipper', what: 'Tells the shipper the order has left, with carrier, tracking number and contents.' },
              { doc: 'Delivery notification', from: 'dock_clerk', to: 'sh_consignee', what: 'Advance notice of what is on its way, the carrier and the expected delivery day.' }
            ]
          },
          {
            id: 'cycle_count',
            name: 'Cycle counting and stock reconciliation',
            trigger: 'The daily count list is released, or a picker reports an empty location.',
            manual: {
              steps: [
                'Print the list of locations to count today',
                'Drive a lift truck to each location, raise the platform and scan or count the pallet',
                'Write down every difference and recount it with a second person',
                'Search nearby locations for pallets that are missing or in the wrong slot',
                'Key the adjustment and explain it to the customer above the agreed tolerance'
              ],
              time: { value: 14, unit: 'h', per: '1,000 pallet locations' },
              pain: 'Counting ties up lift trucks and aisles, so most locations are only checked once or twice a year.'
            },
            ai: {
              summary: 'Drones or a scanning robot read every rack location overnight. People only walk to the exceptions.',
              tools: ['Gather AI (drones and forklift cameras)', 'Dexory DexoryView (scanning robots)', 'Manhattan Active Warehouse Management'],
              steps: [
                { by: 'ai', text: 'Drones or a scanning robot read every pallet label in the racks overnight' },
                { by: 'ai', text: 'Scan is compared with the system record and only mismatches and empty slots are listed' },
                { by: 'ai', text: 'Likely position of a misplaced pallet is suggested from the scan images' },
                { by: 'human', text: 'Inventory controller checks the exceptions on the floor and approves each adjustment' },
                { by: 'human', text: 'Account manager agrees write-offs above tolerance with the shipper' }
              ],
              time: { value: 3, unit: 'h', per: '1,000 pallet locations' }
            },
            saving: { pct: 79, perWeek: 'about 11 hours per inventory controller' },
            basis: 'Estimate. Based on Gather AI, which reports manual counting at one global 3PL cut from 4,400 to 800 hours a year (82%, vendor-reported), and on Dexory robots scanning up to 15,000 locations an hour.',
            flows: [
              { doc: 'Cycle count list', from: 'wh_inventory', to: 'wh_forklift', what: 'Locations to count today, chosen by value, velocity and recent errors.' },
              { doc: 'Count sheet', from: 'wh_forklift', to: 'wh_inventory', what: 'What was actually found in each location: item, lot, quantity and pallet label.' },
              { doc: 'Returns restock report', from: 'wh_returns', to: 'wh_inventory', what: 'Returned units graded fit for resale and the locations they went back to.' },
              { doc: 'Stock adjustment request', from: 'wh_inventory', to: 'wh_head', what: 'Asks to write stock up or down after a recount, with the value and the likely cause.' },
              { doc: 'Inventory variance report', from: 'wh_inventory', to: 'cs_acct', what: 'Differences found in the stock of one customer, for the account manager to agree.' },
              { doc: 'Stock reconciliation statement', from: 'cs_acct', to: 'sh_shipper', what: 'Counted stock against the records of the shipper, with the adjustments to approve.' }
            ]
          }
        ]
      },

      {
        id: 'control',
        name: 'Transport Control Tower',
        purpose: 'Plans loads, buys truck capacity from carriers and watches every shipment until the proof of delivery comes back.',
        exec: 'coo',
        kind: 'control',
        meetings: ['Morning load board review', 'Late delivery stand-up', 'Carrier performance review', 'Weekly lane rate review'],
        roles: [
          { id: 'ctl_head', title: 'Head of Transport', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing cost per pallet delivered by lane for the month',
            'Negotiating annual contract rates with {co}',
            'Checking tender acceptance: {pct}% of loads were declined by the first carrier',
            'Approving a spot rate {pct}% above the lane budget for an urgent load',
            'Reviewing the carrier scorecards before the quarterly carrier meeting'
          ] },
          { id: 'ctl_mgr', title: 'Control Tower Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'ctl_head', tasks: [
            'Rebalancing the open load board across the planning desks',
            'Reviewing the late delivery list with the track and trace team',
            'Approving a second truck to recover a split load',
            'Checking that every load for tomorrow has a confirmed carrier by {time}',
            'Escalating a missed pickup to the owner of {co}'
          ] },
          { id: 'ctl_planner', title: 'Transport Planner', level: 'senior', sizes: [1, 2, 5], reportsTo: 'ctl_mgr', tasks: [
            'Building loads for tomorrow from {count} released orders',
            'Combining three part loads into one multi-stop route',
            'Checking that load LD-{n} stays under the weight limit of a standard trailer',
            'Choosing the carrier for a lane from the routing guide',
            'Replanning a route after a consignee moved its delivery window',
            'Comparing the cost per pallet of a full truck with a part load'
          ] },
          { id: 'ctl_buyer', title: 'Carrier Procurement Specialist', level: 'senior', sizes: [0, 1, 4], reportsTo: 'ctl_head', tasks: [
            'Tendering load LD-{n} to the contract carrier on the lane',
            'Phoning three carriers for a spot rate on an urgent load',
            'Negotiating a rate of {amt} for a full truck leaving tonight',
            'Sending the rate confirmation to {co} for signature',
            'Checking the insurance certificate of a carrier new to the network',
            'Comparing spot quotes with the contract rate on a lane'
          ] },
          { id: 'ctl_dispatcher', title: 'Dispatcher', level: 'staff', sizes: [1, 2, 6], reportsTo: 'ctl_mgr', tasks: [
            'Sending the pickup details for load LD-{n} to the driver',
            'Calling {name} at the carrier about a truck that has not arrived',
            'Confirming a collection slot with the shipping office',
            'Updating the delivery time on the live map after a traffic delay',
            'Directing a driver who cannot find the delivery entrance',
            'Logging {count} minutes of waiting time at a consignee'
          ] },
          { id: 'ctl_tracker', title: 'Track and Trace Coordinator', level: 'staff', sizes: [0, 1, 5], reportsTo: 'ctl_mgr', tasks: [
            'Scanning the live map for loads running behind schedule',
            'Making a check call to the driver of load LD-{n}',
            'Emailing {co} that its delivery will arrive two hours late',
            'Rebooking a delivery appointment at a consignee for {time}',
            'Chasing a carrier for a missing proof of delivery',
            'Logging the delay reason against the carrier scorecard'
          ] },
          { id: 'ctl_trainee', title: 'Transport Planning Trainee', level: 'intern', sizes: [0, 0, 2], reportsTo: 'ctl_planner', tasks: [
            'Shadowing a planner while the loads for tomorrow are built',
            'Updating carrier contact details in the transport system',
            'Checking delivery addresses and opening hours for new consignees',
            'Learning how pallet count and weight decide the vehicle type'
          ] }
        ],
        workflows: [
          {
            id: 'load_tender',
            name: 'Transport planning and carrier tendering',
            trigger: 'The orders for tomorrow are released for planning at the afternoon cut-off.',
            manual: {
              steps: [
                'Export the orders and group them into loads and routes on a spreadsheet',
                'Check weight, pallet count, delivery window and vehicle type for every load',
                'Email or call the contract carrier on each lane and wait for an answer',
                'Phone around for a spot truck when the first carrier declines, and haggle the rate',
                'Send the rate confirmation and key the carrier and cost into the transport system'
              ],
              time: { value: 30, unit: 'min', per: 'load' },
              pain: 'Planners spend the afternoon on the phone, and loads covered late cost more and risk a missed pickup.'
            },
            ai: {
              summary: 'An optimizer builds the loads and agents tender, negotiate and confirm with carriers inside limits the planner sets.',
              tools: ['Trimble Transporeon Autonomous Procurement', 'project44 AI Freight Procurement Agent', 'HappyRobot (carrier voice agents)', 'Oracle Transportation Management'],
              steps: [
                { by: 'ai', text: 'Optimizer builds loads and routes from orders, delivery windows and vehicle limits' },
                { by: 'ai', text: 'Loads are tendered down the routing guide; declined loads go straight to spot bidding' },
                { by: 'ai', text: 'Voice and email agents negotiate with carriers under a price ceiling' },
                { by: 'ai', text: 'Rate confirmation is issued and carrier, cost and pickup slot are written to the system' },
                { by: 'human', text: 'Planner approves the plan, decides loads above the ceiling and owns carrier relationships' }
              ],
              time: { value: 9, unit: 'min', per: 'load' }
            },
            saving: { pct: 70, perWeek: 'about 13 hours per transport planner' },
            basis: 'Estimate. Based on project44 (70% less manual coordination, up to 75% faster sourcing) and a Vooma customer case (staff-handled carrier calls down from 2,900 to 1,150 a week), both vendor-reported, against a 30-minute manual load.',
            flows: [
              { doc: 'Load plan', from: 'ctl_planner', to: 'ctl_buyer', what: 'Orders grouped into loads with stops, vehicle type and a target cost for each.' },
              { doc: 'Load tender', from: 'ctl_buyer', to: 'sh_carrier', what: 'Offers a load to a carrier: lane, pickup and delivery times, equipment and rate.' },
              { doc: 'Tender response', from: 'sh_carrier', to: 'ctl_buyer', what: 'The carrier accepts, declines or comes back with its own rate.' },
              { doc: 'Rate confirmation', from: 'ctl_buyer', to: 'sh_carrier', what: 'The agreed rate, extra charges and pickup details, signed by the carrier before it hauls the load.' },
              { doc: 'Pickup schedule', from: 'ctl_dispatcher', to: 'dock_clerk', what: 'Which carrier collects which load and when, so a door and the freight are ready.' },
              { doc: 'Route sort plan', from: 'ctl_planner', to: 'dock_sorter', what: 'Which sorter chute and outbound door each delivery route is assigned to tonight.' },
              { doc: 'Dispatch instruction', from: 'ctl_dispatcher', to: 'sh_driver', what: 'Pickup number, door, delivery address, site contact and unloading rules for the driver.' }
            ]
          },
          {
            id: 'track_trace',
            name: 'Track and trace exception handling',
            trigger: 'A load misses a milestone or stops sending position updates.',
            manual: {
              steps: [
                'Open carrier portals and tracking pages one by one and copy statuses to a sheet',
                'Phone the carrier or the driver for an update on loads without tracking',
                'Work out the new arrival time and whether the delivery slot will be missed',
                'Email the customer and the consignee and rebook the delivery appointment',
                'Record the delay reason in the transport system for the carrier scorecard'
              ],
              time: { value: 25, unit: 'min', per: 'late load' },
              pain: 'Coordinators find out about delays after the customer does, and most calls only confirm nothing is wrong.'
            },
            ai: {
              summary: 'Agents watch every load, make the check calls and rebook appointments. People decide how to recover the late ones.',
              tools: ['project44 Exception Management Agent', 'FourKites Tracy (carrier follow-up agent)', 'Descartes MacroPoint OpsForce', 'HappyRobot (check call voice agents)'],
              steps: [
                { by: 'ai', text: 'Positions and carrier updates are pulled from telematics, portals and email day and night' },
                { by: 'ai', text: 'Voice and chat agents make the check calls and chase drivers who have gone quiet' },
                { by: 'ai', text: 'Late loads are flagged with a new arrival time, a reason code and a proposed fix' },
                { by: 'ai', text: 'Customer and consignee are told and a new delivery appointment is requested' },
                { by: 'human', text: 'Coordinator proposes a recovery: expedite, swap or split. The manager approves the extra cost' }
              ],
              time: { value: 7, unit: 'min', per: 'late load' }
            },
            saving: { pct: 72, perWeek: 'about 14 hours per track and trace coordinator' },
            basis: 'Estimate. Based on Descartes MacroPoint OpsForce (3.49 million automated calls and about 33,600 labor hours saved in about a year) and FourKites Tracy (carrier updates at one shipper cut from 90 minutes to seconds), both vendor-reported.',
            flows: [
              { doc: 'Shipment status update', from: 'sh_carrier', to: 'ctl_tracker', what: 'Position, milestone and expected arrival of a load, by data feed, portal, email or phone.' },
              { doc: 'Late delivery list', from: 'ctl_tracker', to: 'ctl_mgr', what: 'Every load behind schedule with its new arrival time, for the stand-up that picks a recovery for each one.' },
              { doc: 'Delay alert', from: 'ctl_tracker', to: 'cs_rep', what: 'A load will miss its window: new arrival time, the reason and what is being done.' },
              { doc: 'Delivery appointment request', from: 'ctl_tracker', to: 'sh_consignee', what: 'Asks the receiving site for a new unloading slot after a delay.' },
              { doc: 'Recovery plan', from: 'ctl_tracker', to: 'ctl_planner', what: 'Options to save a late delivery, such as a relay or a second truck, with the extra cost.' },
              { doc: 'Recovery cost approval', from: 'ctl_mgr', to: 'ctl_planner', what: 'Authorizes a second truck or a relay for a late load and says who pays the extra cost.' },
              { doc: 'Carrier scorecard', from: 'ctl_tracker', to: 'ctl_head', what: 'On-time pickup and delivery, tracking compliance and tender acceptance for each carrier.' }
            ]
          },
          {
            id: 'carrier_onboarding',
            name: 'Carrier onboarding and vetting',
            trigger: 'A carrier that has never hauled for Tidewell wins a spot load.',
            manual: {
              steps: [
                'Email the carrier a setup pack and chase the signed agreement',
                'Check the operating license and safety record in public registers',
                'Read the insurance certificate for cover limits and expiry date',
                'Call back on a number from an independent source to confirm who you are dealing with',
                'Key the carrier, its lanes, contacts and bank details into the transport system'
              ],
              time: { value: 45, unit: 'min', per: 'new carrier' },
              pain: 'Checks are rushed when a truck is needed tonight, which is exactly when cargo thieves pose as carriers.'
            },
            ai: {
              summary: 'Identity, license and insurance are verified against live data and an agent chases the paperwork. A person approves the carrier.',
              tools: ['Highway (carrier identity)', 'project44 Carrier Onboarding Agent', 'Augment Augie (onboarding and compliance)'],
              steps: [
                { by: 'ai', text: 'Agent sends the setup pack, answers questions and chases what is missing' },
                { by: 'ai', text: 'License, safety record, insurance and contact details are checked against live sources' },
                { by: 'ai', text: 'Signs of identity theft or double brokering are scored and flagged' },
                { by: 'human', text: 'Procurement specialist approves the carrier and decides on any flagged risk' },
                { by: 'human', text: 'Finance confirms bank details by phone before the first payment' }
              ],
              time: { value: 12, unit: 'min', per: 'new carrier' }
            },
            saving: { pct: 73, perWeek: 'about 4 hours per carrier procurement specialist' },
            basis: 'Estimate. Based on Highway, whose customers report 90% of manual carrier checks eliminated and 92% less freight fraud (vendor-reported), discounted for the approval and bank call-back that stay with people.',
            flows: [
              { doc: 'Carrier setup pack', from: 'ctl_buyer', to: 'sh_carrier', what: 'Carrier agreement, payment terms and the list of documents Tidewell needs before a first load.' },
              { doc: 'Insurance certificate', from: 'sh_carrier', to: 'ctl_buyer', what: 'Proof of cargo and liability cover with limits and expiry date.' },
              { doc: 'Carrier approval request', from: 'ctl_buyer', to: 'ctl_head', what: 'Vetting results and any risk flags for a new carrier, for sign-off.' },
              { doc: 'Carrier contact sheet', from: 'ctl_buyer', to: 'ctl_trainee', what: 'Lanes, equipment and day and night contacts of an approved carrier, to key into the transport system.' },
              { doc: 'New carrier record', from: 'ctl_trainee', to: 'ctl_planner', what: 'The carrier as keyed in the system, for a planner to check before it is offered a first load.' },
              { doc: 'Carrier bank details form', from: 'ctl_buyer', to: 'fin_ap', what: 'Verified company and bank details so the first invoice can be paid.' }
            ]
          }
        ]
      },

      {
        id: 'forwarding',
        name: 'Freight Forwarding',
        purpose: 'Books ocean and air freight with carriers, prepares the shipping documents and brings containers from port to hub.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Vessel cut-off review', 'Carrier rate and space call', 'Demurrage and detention review', 'Overseas agent call'],
        roles: [
          { id: 'fwd_head', title: 'Head of Freight Forwarding', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Negotiating annual ocean contract rates and space allocation',
            'Reviewing gross profit per container for the month',
            'Deciding how to reroute {count} containers after a blank sailing',
            'Calling the overseas agent about delays at the origin port',
            'Approving a port storage bill of {amt} disputed by a customer'
          ] },
          { id: 'fwd_mgr', title: 'Forwarding Operations Manager', level: 'manager', sizes: [0, 0, 2], reportsTo: 'fwd_head', tasks: [
            'Checking that every booking for the week has a confirmed sailing',
            'Reviewing containers within two days of their last free day',
            'Escalating a rolled booking to the carrier sales representative',
            'Auditing {count} shipment files for missing documents',
            'Coaching a coordinator on a bill of lading amendment'
          ] },
          { id: 'fwd_pricing', title: 'Freight Pricing Analyst', level: 'senior', sizes: [0, 1, 3], reportsTo: 'fwd_head', tasks: [
            'Building a door-to-door ocean quote for {co}',
            'Asking three carriers for a spot rate on a lane outside the contract',
            'Updating the rate sheet after a carrier announced a new surcharge',
            'Comparing air and ocean cost for a shipment that is running late',
            'Adding trucking and customs charges to a quote worth {amt}'
          ] },
          { id: 'fwd_ocean', title: 'Ocean Freight Coordinator', level: 'staff', sizes: [1, 2, 6], reportsTo: 'fwd_mgr', tasks: [
            'Booking a 40-foot container with the carrier for {co}',
            'Sending the booking confirmation and cut-off dates to the shipper',
            'Checking the arrival notice for shipment FW-{n}',
            'Arranging a trucker to collect a container from the terminal',
            'Submitting the verified gross mass before the cut-off at {time}',
            'Chasing the carrier about a container that missed its vessel'
          ] },
          { id: 'fwd_air', title: 'Air Freight Coordinator', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fwd_mgr', tasks: [
            'Booking {count} cartons on a flight leaving tonight',
            'Calculating chargeable weight from the carton dimensions',
            'Preparing the air waybill for shipment FW-{n}',
            'Arranging security screening for an urgent export',
            'Tracing a shipment that missed its connecting flight'
          ] },
          { id: 'fwd_docs', title: 'Shipping Documentation Specialist', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fwd_mgr', tasks: [
            'Typing shipping instructions from the commercial invoice and packing list',
            'Checking a draft bill of lading against the shipping instructions line by line',
            'Issuing house bill of lading HB-{n}',
            'Requesting a correction to the consignee address on a bill of lading',
            'Sending the pre-alert with all documents to the customs team',
            'Filing the certificate of origin with the shipment'
          ] },
          { id: 'fwd_trainee', title: 'Freight Forwarding Apprentice', level: 'intern', sizes: [0, 0, 2], reportsTo: 'fwd_mgr', tasks: [
            'Tracking {count} containers on the carrier websites',
            'Filing shipment documents to the right job in the forwarding system',
            'Learning the Incoterms and who pays which charge',
            'Preparing a simple export booking for a coordinator to review'
          ] }
        ],
        workflows: [
          {
            id: 'ocean_booking',
            name: 'Ocean booking and shipping instructions',
            trigger: 'A shipper sends a booking request with the date the cargo will be ready.',
            manual: {
              steps: [
                'Read the request and check contract rates and space allocation with each carrier',
                'Key the booking into the carrier portal and again into the forwarding system',
                'Chase the confirmation, then send vessel and cut-off dates to shipper and trucker',
                'Retype the commercial invoice and packing list into the shipping instructions',
                'Check the draft bill of lading line by line and request corrections'
              ],
              time: { value: 1.5, unit: 'h', per: 'shipment' },
              pain: 'The same data is typed four or five times, and one wrong digit on a bill of lading can hold a container at the port.'
            },
            ai: {
              summary: 'AI reads the booking request and trade documents, places the booking, drafts the instructions and checks the bill of lading.',
              tools: ['Raft (quotes and bookings automation)', 'CargoWise Document Management Portal', 'Claude Opus 5.6 or GPT-6.3 for document reading'],
              steps: [
                { by: 'ai', text: 'Booking request is read and matched to contract rates and sailing schedules' },
                { by: 'ai', text: 'Booking is placed with the carrier and the confirmation and cut-offs are filed to the job' },
                { by: 'ai', text: 'Shipping instructions are drafted from the commercial invoice and packing list' },
                { by: 'ai', text: 'Draft bill of lading is compared field by field and differences are highlighted' },
                { by: 'human', text: 'Coordinator picks the routing when space is tight and approves the final bill of lading' }
              ],
              time: { value: 0.5, unit: 'h', per: 'shipment' }
            },
            saving: { pct: 67, perWeek: 'about 12 hours per ocean freight coordinator' },
            basis: 'Estimate. Based on Raft (93% of forwarding documents automated, 5 times faster shipment execution, vendor-reported) and the CargoWise target of up to about 50% labor saving, discounted for carrier chasing that stays manual.',
            flows: [
              { doc: 'Booking request', from: 'sh_shipper', to: 'fwd_ocean', what: 'Cargo, container type, origin, destination, Incoterms and the date the goods are ready.' },
              { doc: 'Carrier booking', from: 'fwd_ocean', to: 'sh_ocean', what: 'Requests space and an empty container on a named sailing under the contract rate.' },
              { doc: 'Booking confirmation', from: 'sh_ocean', to: 'fwd_ocean', what: 'Vessel, voyage, container release reference and the cargo and document cut-offs.' },
              { doc: 'Shipping instructions', from: 'fwd_docs', to: 'sh_ocean', what: 'The exact shipper, consignee, cargo description, weights and marks to print on the bill of lading.' },
              { doc: 'Draft bill of lading', from: 'sh_ocean', to: 'fwd_docs', what: 'The draft of the title document from the carrier, sent for checking before the vessel sails.' },
              { doc: 'House bill of lading', from: 'fwd_docs', to: 'sh_shipper', what: 'The bill of lading Tidewell issues to its customer as receipt and contract of carriage.' },
              { doc: 'Pre-alert', from: 'fwd_docs', to: 'cus_declarant', what: 'Bill of lading, commercial invoice and packing list sent ahead so the customs entry can start.' }
            ]
          },
          {
            id: 'arrival_release',
            name: 'Import arrival and container release',
            trigger: 'The ocean carrier sends an arrival notice a few days before the vessel docks.',
            manual: {
              steps: [
                'Retype vessel, containers and local charges from the arrival notice and chase missing documents',
                'Check container status on carrier and terminal websites several times a day',
                'Approve the local charges and obtain the release from the carrier',
                'Confirm customs release, then book a trucker and a terminal pickup slot',
                'Track free days in a spreadsheet and chase the return of the empty container'
              ],
              time: { value: 60, unit: 'min', per: 'container' },
              pain: 'A missed status change means storage charges at the port, which customers then refuse to pay.'
            },
            ai: {
              summary: 'Arrival notices are read automatically and agents watch each container, the holds on it and the free days left.',
              tools: ['project44 Exception Management Agent', 'Raft (document reading and ETA tracking)', 'CargoWise'],
              steps: [
                { by: 'ai', text: 'Arrival notice is read and the job, charges and estimated arrival are updated' },
                { by: 'ai', text: 'Container milestones and holds are pulled from carrier and terminal feeds every hour' },
                { by: 'ai', text: 'Free days are counted for each container and a pickup is proposed before charges start' },
                { by: 'human', text: 'Coordinator approves local charges, books the trucker and handles holds and rolled cargo' }
              ],
              time: { value: 22, unit: 'min', per: 'container' }
            },
            saving: { pct: 63, perWeek: 'about 8 hours per ocean freight coordinator' },
            basis: 'Estimate. Based on the share of steps automated: rekeying, status checks and free-day tracking go away, charge approval and trucker booking stay. project44 reports up to 90% faster issue resolution with agents (vendor-reported).',
            flows: [
              { doc: 'Arrival notice', from: 'sh_ocean', to: 'fwd_ocean', what: 'Vessel arrival date, container numbers, local charges due and the last free day.' },
              { doc: 'Missing documents list', from: 'fwd_trainee', to: 'fwd_mgr', what: 'Import files that still lack a bill of lading, invoice or packing list, found while filing the morning mail.' },
              { doc: 'Container tracking list', from: 'fwd_trainee', to: 'fwd_ocean', what: 'Vessel, terminal status and expected arrival of every open container, looked up on the carrier websites.' },
              { doc: 'Carrier release', from: 'sh_ocean', to: 'fwd_ocean', what: 'The release reference that lets a trucker collect the container once charges are settled.' },
              { doc: 'Delivery order', from: 'fwd_ocean', to: 'sh_carrier', what: 'Instructs the trucker to collect a named container at the terminal and deliver it to the hub.' },
              { doc: 'Container arrival plan', from: 'fwd_ocean', to: 'dock_clerk', what: 'Which containers reach the hub on which day, so doors and unloading labor can be booked.' },
              { doc: 'Demurrage and detention report', from: 'fwd_ocean', to: 'fwd_head', what: 'Containers close to or past their free days, with the daily charge at risk.' }
            ]
          },
          {
            id: 'spot_quote',
            name: 'Spot freight quotation',
            trigger: 'A customer emails asking for a price to move a shipment door to door.',
            manual: {
              steps: [
                'Read the request and work out mode, volume, chargeable weight and Incoterms',
                'Look up contract rates in spreadsheets and ask carriers and agents for spot rates',
                'Add origin, destination, customs and trucking charges and the margin',
                'Type the quote, send it, chase the customer and hand a won job to the booking desk'
              ],
              time: { value: 40, unit: 'min', per: 'quote' },
              pain: 'The first forwarder to answer usually wins, and a manual quote takes hours to come back.'
            },
            ai: {
              summary: 'An agent reads the request, prices it from contract and market rates and drafts the quote within minutes.',
              tools: ['Raft (quotes and bookings automation)', 'Trimble Transporeon Autonomous Quotation', 'Vooma Quote'],
              steps: [
                { by: 'ai', text: 'Request email is read and the shipment details are structured' },
                { by: 'ai', text: 'Contract rates, live spot rates and local charges are pulled for each leg' },
                { by: 'ai', text: 'Quote is drafted with margin rules applied and sent or queued for approval' },
                { by: 'human', text: 'Pricing analyst approves large or unusual quotes and negotiates with carriers' }
              ],
              time: { value: 12, unit: 'min', per: 'quote' }
            },
            saving: { pct: 70, perWeek: 'about 12 hours per freight pricing analyst' },
            basis: 'Estimate. Based on Transporeon (70% efficiency increase in quoting with AI) and a Vooma customer case (66% faster quote response, 6% higher spot win rate), both vendor-reported, applied to a 40-minute manual quote.',
            flows: [
              { doc: 'Rate request', from: 'sh_shipper', to: 'fwd_pricing', what: 'Asks for a door-to-door price: cargo, weight and volume, origin, destination and ready date.' },
              { doc: 'Spot rate inquiry', from: 'fwd_pricing', to: 'sh_ocean', what: 'Asks the carrier for a rate and space on a lane outside the contract.' },
              { doc: 'Carrier rate offer', from: 'sh_ocean', to: 'fwd_pricing', what: 'Freight rate, surcharges, transit time and how long the offer is valid.' },
              { doc: 'Air freight option', from: 'fwd_air', to: 'fwd_pricing', what: 'Chargeable weight, flight options and cost for when ocean freight would arrive too late.' },
              { doc: 'Trucking rate check', from: 'fwd_pricing', to: 'ctl_buyer', what: 'Asks the control tower what the trucking leg from port to door will cost.' },
              { doc: 'Freight quotation', from: 'fwd_pricing', to: 'sh_shipper', what: 'All-in price by charge line with transit time, validity and terms.' },
              { doc: 'Accepted quote handover', from: 'fwd_pricing', to: 'fwd_mgr', what: 'A won quote with its routing, carrier rate and ready date, so the manager can assign a coordinator to book it.' }
            ]
          }
        ]
      },

      {
        id: 'customs',
        name: 'Customs and Trade Compliance',
        purpose: 'Classifies goods, files import and export declarations and keeps Tidewell and its customers inside trade rules.',
        exec: 'coo',
        kind: 'legal',
        meetings: ['Clearance queue review', 'Classification review board', 'Customs audit preparation', 'Tariff change briefing'],
        roles: [
          { id: 'cus_head', title: 'Head of Customs and Trade Compliance', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Preparing for a customs audit of the declarations filed last year',
            'Reviewing the duty deferment account balance against the guarantee',
            'Briefing the account managers on a tariff change taking effect next month',
            'Approving a voluntary disclosure after a classification error',
            'Renewing the authorized economic operator certification'
          ] },
          { id: 'cus_mgr', title: 'Customs Brokerage Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'cus_head', tasks: [
            'Checking the clearance queue: {count} declarations waiting',
            'Reviewing a declaration selected for physical inspection',
            'Approving a duty payment of {amt} on behalf of a customer',
            'Auditing {count} filed declarations for valuation errors',
            'Answering a customs query about the origin of a shipment'
          ] },
          { id: 'cus_classifier', title: 'Tariff Classification Specialist', level: 'senior', sizes: [0, 1, 3], reportsTo: 'cus_head', tasks: [
            'Classifying {count} new products for {co}',
            'Reading the explanatory notes for a heading on plastic parts',
            'Asking a shipper what material a product is made of',
            'Writing the reasoning for a tariff code in the classification file',
            'Checking whether an anti-dumping duty applies to a code',
            'Drafting a binding ruling application for a disputed product'
          ] },
          { id: 'cus_compliance', title: 'Trade Compliance Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'cus_head', tasks: [
            'Screening a new consignee against the sanctions lists',
            'Clearing a false match on a company name similar to a listed party',
            'Checking whether a machine part needs an export license',
            'Placing a hold on shipment FW-{n} pending a compliance review',
            'Updating the screening log for the annual audit'
          ] },
          { id: 'cus_declarant', title: 'Customs Declarant', level: 'staff', sizes: [1, 2, 7], reportsTo: 'cus_mgr', tasks: [
            'Keying {count} invoice lines into import declaration CD-{n}',
            'Checking the commercial invoice value against the packing list',
            'Submitting a declaration and waiting for the release message',
            'Requesting a missing certificate of origin from the shipper',
            'Calculating duty and import tax of {amt} on a consignment',
            'Sending the release note to the forwarding desk'
          ] },
          { id: 'cus_trainee', title: 'Customs Trainee', level: 'intern', sizes: [0, 0, 2], reportsTo: 'cus_mgr', tasks: [
            'Collecting invoices and packing lists for the clearance queue',
            'Studying the general rules for interpreting the tariff',
            'Preparing a simple export declaration for review',
            'Filing declaration packs in the audit archive'
          ] }
        ],
        workflows: [
          {
            id: 'hs_classification',
            name: 'Tariff classification of new products',
            trigger: 'A shipper adds products that have no tariff code on file.',
            manual: {
              steps: [
                'Read the description, spec sheet and photos and ask what the product is made of',
                'Search the tariff schedule, the explanatory notes and past rulings',
                'Apply the interpretation rules and pick the full national code',
                'Check the duty rate, trade measures, licenses and origin rules for that code',
                'Write the reasoning in the classification file and update the product master'
              ],
              time: { value: 20, unit: 'min', per: 'product' },
              pain: 'A range of hundreds of new items waits weeks for codes, and a wrong code means back duty and penalties.'
            },
            ai: {
              summary: 'AI proposes a code for every product with its reasoning and a confidence score. A specialist approves each one.',
              tools: ['Zonos Classify', 'Thomson Reuters ONESOURCE Global Classification', 'CargoWise Classification Assistant', 'Digicust AI Tariff Classification'],
              steps: [
                { by: 'ai', text: 'Product text, photos and spec sheets are read and missing facts are requested' },
                { by: 'ai', text: 'A code is proposed with a confidence score, ranked alternatives and cited reasoning' },
                { by: 'ai', text: 'Duty rate, trade measures and license needs for the code are attached' },
                { by: 'human', text: 'Specialist approves each code and fully reviews low-confidence and high-duty goods' },
                { by: 'human', text: 'Rulings and disputes stay with the specialist; the head of customs signs any disclosure' }
              ],
              time: { value: 5, unit: 'min', per: 'product' }
            },
            saving: { pct: 75, perWeek: 'about 10 hours per classification specialist' },
            basis: 'Estimate. Based on Zonos Classify (most classifications in under 100 milliseconds, under 1% of declarations reclassified, vendor-reported), with a specialist still reviewing every proposed code.',
            flows: [
              { doc: 'Product master data', from: 'sh_shipper', to: 'cus_classifier', what: 'Descriptions, materials, intended use and photos of the new products to classify.' },
              { doc: 'Classification query', from: 'cus_classifier', to: 'sh_shipper', what: 'Asks what a product is made of and how it works when the description is too thin.' },
              { doc: 'Classification decision', from: 'cus_classifier', to: 'cus_declarant', what: 'The tariff code, duty rate and written reasoning to use on every declaration for the product.' },
              { doc: 'Binding ruling application', from: 'cus_classifier', to: 'sh_customs', what: 'Asks the authority to fix the tariff code of a product in advance, with the reasoning.' },
              { doc: 'Voluntary disclosure', from: 'cus_head', to: 'sh_customs', what: 'Declares a wrong tariff code found after clearance, the entries it affects and the duty still owed.' },
              { doc: 'Landed cost estimate', from: 'cus_classifier', to: 'cs_acct', what: 'The duty and tax per product the shipper should expect under the new codes.' },
              { doc: 'Tariff change briefing', from: 'cus_head', to: 'cs_acct', what: 'Which codes and duty rates change next month, and which customers and products are affected.' }
            ]
          },
          {
            id: 'customs_declaration',
            name: 'Import declaration and customs release',
            trigger: 'The shipping documents for an arriving consignment reach the customs desk.',
            manual: {
              steps: [
                'Collect the commercial invoice, packing list, bill of lading and certificates from emails',
                'Retype every invoice line into the declaration: code, value, origin, weight, quantity',
                'Calculate customs value, duty and tax and check preference and license documents',
                'Check totals against the invoice and submit the declaration to the customs system',
                'Answer customs queries, present documents for inspection and pass on the release'
              ],
              time: { value: 45, unit: 'min', per: 'declaration' },
              pain: 'Declarants retype hundreds of invoice lines a day while containers run up storage charges at the port.'
            },
            ai: {
              summary: 'AI agents read the documents, prefill and check the declaration and request missing data. The declarant reviews and lodges it.',
              tools: ['Digicust AI Customs Declarations', 'Raft (customs automation)', 'CargoWise Smart Auto Request Agent'],
              steps: [
                { by: 'ai', text: 'Invoice, packing list and bill of lading are read and every declaration line is prefilled' },
                { by: 'ai', text: 'Missing data is requested from the shipper before the goods arrive' },
                { by: 'ai', text: 'Value, duty, origin preference and totals are checked against the tariff and a rule set' },
                { by: 'human', text: 'Declarant reviews flagged lines, takes responsibility for the entry and lodges it' },
                { by: 'human', text: 'Inspections, queries and penalties are handled by the declarant with the authority' }
              ],
              time: { value: 12, unit: 'min', per: 'declaration' }
            },
            saving: { pct: 73, perWeek: 'about 16 hours per customs declarant' },
            basis: 'Estimate. Based on Digicust (70 to 90% automation; one customer went from 3 to 4 hours to 10 to 15 minutes per declaration) and Raft (10 times faster clearance), both vendor-reported, applied to a typical 45-minute entry.',
            flows: [
              { doc: 'Commercial invoice', from: 'sh_shipper', to: 'cus_declarant', what: 'Seller, buyer, goods, quantities, prices and Incoterms: the basis for the customs value.' },
              { doc: 'Entry document pack', from: 'cus_trainee', to: 'cus_declarant', what: 'Invoice, packing list, bill of lading and certificates for one entry, collected from the shared inbox.' },
              { doc: 'Missing document request', from: 'cus_declarant', to: 'sh_shipper', what: 'Asks for a certificate of origin or license number needed before the entry can be lodged.' },
              { doc: 'Customs declaration', from: 'cus_declarant', to: 'sh_customs', what: 'Declares the goods, tariff codes, value and origin and the duty and tax owed.' },
              { doc: 'Customs release note', from: 'sh_customs', to: 'cus_declarant', what: 'The authority releases the goods or selects them for a document or physical inspection.' },
              { doc: 'Customs release confirmation', from: 'cus_declarant', to: 'fwd_ocean', what: 'Customs has released the goods, so the container can be collected from the terminal.' },
              { doc: 'Duty and tax statement', from: 'cus_declarant', to: 'fin_billing', what: 'Duty and import tax paid on behalf of the customer, to be rebilled with the brokerage fee.' }
            ]
          },
          {
            id: 'party_screening',
            name: 'Restricted party and export control screening',
            trigger: 'A new customer, consignee or export shipment is entered in the system.',
            manual: {
              steps: [
                'Search each company and person name against sanctions and denied party lists',
                'Compare addresses and owners to decide whether a hit is the listed party',
                'Check whether the goods are dual-use and need an export license',
                'Record the result and the evidence in the screening log',
                'Hold the shipment and escalate when a match cannot be ruled out'
              ],
              time: { value: 15, unit: 'min', per: 'screening alert' },
              pain: 'Nearly every hit is a false match on a similar name, but each one must be cleared and documented.'
            },
            ai: {
              summary: 'AI resolves obvious false matches with the evidence attached and ranks the rest for an analyst.',
              tools: ['Descartes AI Assist for Trade Compliance', 'CargoWise ComplianceWise', 'Digicust AI Export Control'],
              steps: [
                { by: 'ai', text: 'Every party on every shipment is screened continuously as the lists change' },
                { by: 'ai', text: 'Likely false matches are cleared with the reasoning and evidence recorded' },
                { by: 'ai', text: 'Goods descriptions are checked against dual-use and embargo rules' },
                { by: 'human', text: 'Analyst reviews every possible true match; the head of customs decides on a stopped shipment' },
                { by: 'human', text: 'License applications and reports to the authorities stay with the compliance team' }
              ],
              time: { value: 6, unit: 'min', per: 'screening alert' }
            },
            saving: { pct: 60, perWeek: 'about 6 hours per trade compliance analyst' },
            basis: 'Estimate. Based on Descartes, which reports 60% fewer screening false positives with AI Assist for Trade Compliance (vendor-reported), applied to the alerts an analyst would otherwise clear by hand.',
            flows: [
              { doc: 'Draft export declaration', from: 'cus_trainee', to: 'cus_declarant', what: 'A simple export entry with the parties, goods and codes filled in, to review and screen before it is lodged.' },
              { doc: 'Screening alert', from: 'cus_declarant', to: 'cus_compliance', what: 'A party or product on a shipment that matched a sanctions or control list.' },
              { doc: 'End-use statement request', from: 'cus_compliance', to: 'sh_shipper', what: 'Asks who will finally use the goods and for what purpose.' },
              { doc: 'Shipment hold notice', from: 'cus_compliance', to: 'fwd_ocean', what: 'Stops a booking until a possible sanctions or export control match is resolved.' },
              { doc: 'Possible match escalation', from: 'cus_compliance', to: 'cus_head', what: 'A match that could not be ruled out, with the evidence, to decide whether the shipment is stopped and reported.' },
              { doc: 'Compliance clearance', from: 'cus_compliance', to: 'cus_mgr', what: 'The recorded decision that a shipment may proceed, with the evidence reviewed.' }
            ]
          }
        ]
      },

      {
        id: 'service',
        name: 'Customer Service and Accounts',
        purpose: 'Takes customer orders, answers where shipments are, handles claims and looks after key accounts and new business.',
        exec: 'cco',
        kind: 'callcenter',
        meetings: ['Daily service level huddle', 'Claims and complaints review', 'Quarterly business review prep', 'New business pipeline review'],
        roles: [
          { id: 'cs_head', title: 'Head of Customer Service', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing first-response time and open cases by account',
            'Preparing the quarterly business review for {co}',
            'Reading the complaint log: {count} complaints still open this week',
            'Agreeing a service recovery plan after a missed launch delivery',
            'Listening to call recordings with the team leads'
          ] },
          { id: 'cs_lead', title: 'Customer Service Team Lead', level: 'manager', sizes: [0, 1, 2], reportsTo: 'cs_head', tasks: [
            'Rebalancing the shared inbox: {count} emails waiting',
            'Taking over a call from an angry consignee',
            'Checking that every late order from yesterday has an update',
            'Coaching a representative on explaining a customs delay',
            'Approving a goodwill credit of {amt}'
          ] },
          { id: 'cs_acct', title: 'Key Account Manager', level: 'senior', sizes: [0, 1, 4], reportsTo: 'cs_head', tasks: [
            'Presenting the monthly service figures to {co}',
            'Agreeing a stock write-off with a customer after the cycle count',
            'Explaining a storage invoice line by line to a customer',
            'Planning a product launch that will double inbound volume for two weeks',
            'Negotiating a rate increase of {pct}% at contract renewal'
          ] },
          { id: 'cs_bdm', title: 'Business Development Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'cs_head', tasks: [
            'Qualifying a warehousing tender from {co}',
            'Walking a prospect around the hub before a bid',
            'Writing the executive summary of a proposal',
            'Chasing a decision on a quote worth {bigamt} a year',
            'Briefing the solutions engineers on what a prospect really wants'
          ] },
          { id: 'cs_rep', title: 'Customer Service Representative', level: 'staff', sizes: [1, 2, 9], reportsTo: 'cs_lead', tasks: [
            'Answering {name}, who is asking where order SO-{n} is',
            'Looking up a delivery in the transport system and on the carrier tracking page',
            'Emailing a proof of delivery to a customer',
            'Logging a complaint about a late delivery',
            'Calling the control tower about a shipment with no status',
            'Explaining to a consignee why a delivery was rescheduled'
          ] },
          { id: 'cs_order', title: 'Order Desk Coordinator', level: 'staff', sizes: [0, 1, 4], reportsTo: 'cs_lead', tasks: [
            'Keying an emailed order of {count} lines into the warehouse system',
            'Checking stock for an urgent order before promising a ship date',
            'Correcting the delivery address on order SO-{n}',
            'Sending an order confirmation to {co}',
            'Splitting an order because one item is out of stock'
          ] },
          { id: 'cs_claims', title: 'Cargo Claims Coordinator', level: 'staff', sizes: [0, 1, 2], reportsTo: 'cs_lead', tasks: [
            'Collecting the proof of delivery and photos for claim CC-{n}',
            'Checking whether damage was noted when the consignee signed',
            'Calculating the liability limit on a claim of {amt}',
            'Sending a claim notice to the carrier within the deadline',
            'Writing to a shipper to explain a claim decision',
            'Chasing the cargo insurer for a settlement'
          ] }
        ],
        workflows: [
          {
            id: 'order_entry',
            name: 'Order entry from email and spreadsheets',
            trigger: 'A shipper emails an order as a PDF, spreadsheet or free text instead of sending it by EDI.',
            manual: {
              steps: [
                'Open the email and attachment and identify the customer account and order type',
                'Retype consignee, address, items, quantities and delivery date into the system',
                'Check stock, the delivery window and any new delivery site, and flag what cannot ship',
                'Email an order confirmation and answer the follow-up questions',
                'Correct keying errors when the warehouse or the carrier finds them'
              ],
              time: { value: 8, unit: 'min', per: 'order' },
              pain: 'Orders arrive in a hundred formats, and every typo becomes a wrong delivery or a short shipment.'
            },
            ai: {
              summary: 'An agent reads the email and attachment, creates the order, validates it and confirms it. People review the uncertain ones.',
              tools: ['Vooma Build', 'Augment Augie', 'Trimble Arc Agent', 'Claude Opus 5.6 or GPT-6.3 for document reading'],
              steps: [
                { by: 'ai', text: 'Email and attachment are read and the order is created in the right customer account' },
                { by: 'ai', text: 'Addresses, item codes and quantities are validated against master data and stock' },
                { by: 'ai', text: 'Confirmation is sent, with questions back to the shipper when something is missing' },
                { by: 'human', text: 'Order desk reviews low-confidence orders, new consignees and changed delivery promises' }
              ],
              time: { value: 2.5, unit: 'min', per: 'order' }
            },
            saving: { pct: 69, perWeek: 'about 11 hours per order desk coordinator' },
            basis: 'Estimate. Based on the share of steps automated: reading and keying go away, review stays for uncertain orders. No audited figure was found; one vendor (GoFreight) claims 30 to 60% less repetitive data entry.',
            flows: [
              { doc: 'Purchase order', from: 'sh_consignee', to: 'cs_order', what: 'A retailer orders goods from the shipper. Tidewell receives the order on behalf of the shipper and ships it.' },
              { doc: 'Shipping order', from: 'sh_shipper', to: 'cs_order', what: 'The instruction to ship: consignee, items, quantities and required delivery date.' },
              { doc: 'Stock availability query', from: 'cs_order', to: 'wh_inventory', what: 'Asks whether an item is really in stock and unreserved before a date is promised.' },
              { doc: 'Order confirmation', from: 'cs_order', to: 'sh_shipper', what: 'Confirms the order was accepted, the stock is allocated and the planned ship date.' },
              { doc: 'Outbound order', from: 'cs_order', to: 'wh_supervisor', what: 'The keyed order released to the warehouse for picking, with its carrier cut-off.' },
              { doc: 'Transport order', from: 'cs_order', to: 'ctl_planner', what: 'What has to move: origin, destination, pallets, weight and delivery window.' },
              { doc: 'Delivery site check', from: 'ctl_trainee', to: 'ctl_planner', what: 'Address, opening hours, vehicle limits and booking contact of a new consignee, confirmed by phone.' }
            ]
          },
          {
            id: 'status_inquiry',
            name: 'Shipment status inquiries',
            trigger: 'A customer or consignee calls, emails or chats to ask where a shipment is.',
            manual: {
              steps: [
                'Find the order from a name, a reference or a half-remembered date',
                'Look up the status in the warehouse system, the transport system and the carrier site',
                'Call the control tower or the carrier when the systems disagree',
                'Reply or call back with the status and a new delivery estimate',
                'Log the contact and open a complaint if a promise was missed'
              ],
              time: { value: 9, unit: 'min', per: 'inquiry' },
              pain: 'Most contacts ask the same question, and each answer means searching three systems.'
            },
            ai: {
              summary: 'An AI agent answers status questions from live tracking data in any channel and hands complaints to a person with the facts.',
              tools: ['FourKites Cassie (customer service agent)', 'Intercom Fin', 'Salesforce Agentforce', 'Sierra'],
              steps: [
                { by: 'ai', text: 'Agent identifies the shipment from the message and pulls live status and arrival time' },
                { by: 'ai', text: 'Status, new estimate or proof of delivery is sent back at any hour, in any language' },
                { by: 'ai', text: 'Contacts about late or damaged freight are summarized and routed with the history' },
                { by: 'human', text: 'Representative takes over complaints, compensation and upset key accounts' }
              ],
              time: { value: 3.5, unit: 'min', per: 'inquiry' }
            },
            saving: { pct: 61, perWeek: 'about 11 hours per customer service representative' },
            basis: 'Estimate. Based on vendor-reported resolution rates of 50 to 76% for service agents such as Intercom Fin and Sierra, taken at about 50% because independent reviews put real-world rates lower, plus faster handling of the rest.',
            flows: [
              { doc: 'Status inquiry', from: 'sh_consignee', to: 'cs_rep', what: 'Asks where a delivery is and when it will arrive, quoting an order or reference number.' },
              { doc: 'Trace request', from: 'cs_rep', to: 'ctl_tracker', what: 'Asks the control tower to find a shipment the systems show as late or silent.' },
              { doc: 'Trace result', from: 'ctl_tracker', to: 'cs_rep', what: 'Where the load is, why it is late and the new delivery estimate.' },
              { doc: 'Status reply', from: 'cs_rep', to: 'sh_consignee', what: 'Current status and expected delivery time, or the signed proof of delivery once delivered.' },
              { doc: 'Service complaint', from: 'cs_rep', to: 'cs_lead', what: 'A missed promise the customer wants explained, with the order history attached.' },
              { doc: 'Complaint log', from: 'cs_lead', to: 'cs_head', what: 'Open complaints by account with cause and age, to pick the cases that need a recovery plan and not just a reply.' },
              { doc: 'Weekly service report', from: 'cs_acct', to: 'sh_shipper', what: 'On-time dispatch and delivery, order accuracy and open issues for the account.' }
            ]
          },
          {
            id: 'cargo_claim',
            name: 'Cargo damage and loss claims',
            trigger: 'A consignee signs for a delivery as damaged or short, or a shipper files a claim.',
            manual: {
              steps: [
                'Collect the claim form, proof of delivery, photos and invoice from several inboxes',
                'Check the damage note on the proof of delivery and the notification deadline',
                'Trace who had the goods at each handover from scans, seals and load photos',
                'Work out liability and the limit under the contract or transport convention',
                'File the claim on the carrier or insurer and chase replies for weeks',
                'Write the settlement or rejection letter and pass the credit to finance'
              ],
              time: { value: 2.5, unit: 'h', per: 'claim' },
              pain: 'Evidence sits in five systems, deadlines are short and the customer waits months for an answer.'
            },
            ai: {
              summary: 'AI assembles the claim file, checks deadlines and liability limits and drafts the letters. A coordinator decides.',
              tools: ['Loadsure (AI-driven cargo claims)', 'FourKites Polly (document collection agent)', 'Claude Opus 5.6 or GPT-6.3 as claim file agent'],
              steps: [
                { by: 'ai', text: 'Proof of delivery, photos, invoice and handover scans are gathered into one claim file' },
                { by: 'ai', text: 'Deadlines, custody at each handover and the liability limit are checked against the contract' },
                { by: 'ai', text: 'Claim on the carrier or insurer and the letter to the customer are drafted' },
                { by: 'human', text: 'Claims coordinator decides liability, negotiates the amount and approves payment' },
                { by: 'human', text: 'Account manager handles the relationship on large or repeated losses' }
              ],
              time: { value: 1, unit: 'h', per: 'claim' }
            },
            saving: { pct: 60, perWeek: 'about 9 hours per cargo claims coordinator' },
            basis: 'Estimate. Based on the share of steps automated: document gathering, deadline and limit checks and drafting. Liability decisions stay human. Loadsure reports under 3 days from claim to payout (vendor-reported, elapsed time).',
            flows: [
              { doc: 'Damage report', from: 'sh_consignee', to: 'cs_rep', what: 'Photos and a note of cartons crushed or missing, as written on the proof of delivery.' },
              { doc: 'Cargo claim', from: 'sh_shipper', to: 'cs_claims', what: 'Formal demand for the value of lost or damaged goods, with the invoice and evidence.' },
              { doc: 'Custody record request', from: 'cs_claims', to: 'dock_supervisor', what: 'Asks for load photos, seal numbers and handover scans to show where the damage happened.' },
              { doc: 'Carrier claim notice', from: 'cs_claims', to: 'sh_carrier', what: 'Holds the carrier liable for the loss within the notice period and asks for its position.' },
              { doc: 'Insurance claim file', from: 'cs_claims', to: 'sh_insurer', what: 'Claim form, survey report and supporting documents sent to the insurer for settlement.' },
              { doc: 'Claim settlement offer', from: 'sh_insurer', to: 'cs_claims', what: 'The amount the insurer agrees to pay after the deductible, or its reasons for declining.' },
              { doc: 'Credit note request', from: 'cs_claims', to: 'fin_billing', what: 'Asks finance to credit the shipper for an accepted claim.' }
            ]
          }
        ]
      },

      {
        id: 'solutions',
        name: 'Solutions and Improvement',
        purpose: 'Designs and prices new customer operations, connects customer systems and keeps improving layout and labor use.',
        exec: 'cio',
        kind: 'engineering',
        meetings: ['Bid review board', 'Go-live readiness review', 'Improvement project stand-up', 'Integration backlog review'],
        roles: [
          { id: 'sol_head', title: 'Head of Solutions and Improvement', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing the cost model for a bid before it goes to the CFO',
            'Prioritizing {count} improvement projects for the quarter',
            'Signing off the go-live plan for a new customer',
            'Presenting the business case for goods-to-person picking robots',
            'Checking integration delivery dates against customer start dates'
          ] },
          { id: 'sol_design', title: 'Logistics Solutions Engineer', level: 'senior', sizes: [0, 1, 4], reportsTo: 'sol_head', tasks: [
            'Modeling pallet positions and pick faces for a tender from {co}',
            'Cleaning a year of order data sent by a prospect',
            'Calculating headcount per shift from lines picked per hour',
            'Drawing a warehouse layout with racking, pick aisles and packing benches',
            'Building a rate card: price per pallet stored and per line picked',
            'Estimating truck loads per week from the delivery profile'
          ] },
          { id: 'sol_impl', title: 'Implementation Project Manager', level: 'senior', sizes: [0, 1, 2], reportsTo: 'sol_head', tasks: [
            'Running the weekly go-live call with {co}',
            'Updating the onboarding plan: {count} tasks still open',
            'Booking system training for the shift supervisors',
            'Agreeing the date of the opening stock count with the customer',
            'Testing the first inbound order end to end'
          ] },
          { id: 'sol_ci', title: 'Continuous Improvement Engineer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'sol_head', tasks: [
            'Timing the packing process with a stopwatch study',
            'Analyzing pick travel distance by aisle',
            'Proposing {count} location moves to bring fast items nearer to packing',
            'Running a workshop on dock congestion with the shift supervisors',
            'Measuring the effect of a new pick path on lines per hour'
          ] },
          { id: 'sol_integration', title: 'Integration Developer', level: 'staff', sizes: [0, 1, 4], reportsTo: 'sol_impl', tasks: [
            'Mapping customer order messages to the fields of the warehouse system',
            'Fixing an EDI ship confirmation rejected by {co}',
            'Writing a test file with {count} sample orders',
            'Building an interface that sends tracking events to a customer portal',
            'Monitoring the message queue for failed transmissions'
          ] },
          { id: 'sol_analyst', title: 'Logistics Data Analyst', level: 'staff', sizes: [0, 0, 3], reportsTo: 'sol_ci', tasks: [
            'Building a dashboard of orders shipped by hour',
            'Checking why reported pick rates differ between two systems',
            'Forecasting inbound pallets for the next {count} weeks',
            'Preparing customer volume data for a bid',
            'Cleaning carrier delivery data for the on-time report'
          ] },
          { id: 'sol_grad', title: 'Graduate Engineer', level: 'intern', sizes: [0, 0, 1], reportsTo: 'sol_design', tasks: [
            'Measuring carton dimensions for the item master',
            'Recording walking distances for a time study',
            'Updating process maps after a layout change',
            'Shadowing a solutions engineer on a site survey'
          ] }
        ],
        workflows: [
          {
            id: 'tender_response',
            name: 'Tender response and solution design',
            trigger: 'A shipper issues a request for proposal for warehousing and transport.',
            manual: {
              steps: [
                'Read the tender pack and list every question, requirement and deadline',
                'Clean the order and shipment data and model space, labor and trucks in spreadsheets',
                'Build the cost model and the rate card and get the margin approved',
                'Write the answers by copying and adapting text from old bids',
                'Assemble the proposal, check it against every requirement and submit it'
              ],
              time: { value: 60, unit: 'h', per: 'tender' },
              pain: 'Weeks go into cleaning data and rewriting old answers, leaving days for the design that wins or loses the deal.'
            },
            ai: {
              summary: 'AI reads the tender, profiles the data and drafts the answers. Engineers spend their time on the design and the price.',
              tools: ['Loopio', 'Trimble Arc Agent (freight RFQ preparation)', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Tender pack is read into a requirements list with deadlines and mandatory conditions' },
                { by: 'ai', text: 'Shipper data is cleaned and profiled: order lines, cube, seasonality and lanes' },
                { by: 'ai', text: 'First-draft answers are written from the library of past bids and policies' },
                { by: 'human', text: 'Solutions engineer designs the operation and owns the productivity assumptions' },
                { by: 'human', text: 'Commercial lead sets price and margin and approves every commitment' }
              ],
              time: { value: 30, unit: 'h', per: 'tender' }
            },
            saving: { pct: 50, perWeek: 'about 8 hours per solutions engineer during a bid' },
            basis: 'Estimate. Based on Loopio customer cases (50% faster tender turnaround, vendor-reported) and the share of steps automated: reading, data cleaning and first drafts shrink, design and pricing judgment do not.',
            flows: [
              { doc: 'Request for proposal', from: 'sh_shipper', to: 'cs_bdm', what: 'Scope, volumes, service levels and questions sent to the logistics providers invited to bid.' },
              { doc: 'Bid brief', from: 'cs_bdm', to: 'sol_design', what: 'What the customer wants, the deadline, the win themes and the data files received.' },
              { doc: 'Solution design', from: 'sol_design', to: 'wh_head', what: 'Layout, equipment, headcount and shift model for operations to challenge before pricing.' },
              { doc: 'Cost model', from: 'sol_design', to: 'cfo', what: 'Cost per pallet, per order line and per load with the proposed margin, for approval.' },
              { doc: 'Rate card', from: 'sol_design', to: 'cs_bdm', what: 'Approved prices per pallet stored, per line picked and per load, ready for the proposal.' },
              { doc: 'Bid approval', from: 'cco', to: 'cs_bdm', what: 'Price, margin and service commitments cleared for submission, with the limits for the negotiation.' },
              { doc: 'Proposal', from: 'cs_bdm', to: 'sh_shipper', what: 'The written answer to the tender: solution, prices, implementation plan and terms.' }
            ]
          },
          {
            id: 'edi_onboarding',
            name: 'Customer onboarding and EDI integration',
            trigger: 'A new customer signs and its systems must exchange orders and stock data with Tidewell.',
            manual: {
              steps: [
                'Collect the message specifications and sample files from the customer',
                'Map every field of each message to the warehouse and transport systems by hand',
                'Code the mappings, then send test files back and forth and fix errors one by one',
                'Load the item master, addresses and opening stock and check them',
                'Run end-to-end tests with the customer and sign off the go-live'
              ],
              time: { value: 60, unit: 'h', per: 'customer integration' },
              pain: 'Every customer formats the same order differently, so each go-live waits weeks on mapping and testing.'
            },
            ai: {
              summary: 'AI proposes the field mappings, writes the code and tests and checks the master data. People handle the odd rules and sign off.',
              tools: ['Orderful Mosaic (AI-powered EDI)', 'Claude Code', 'Cursor'],
              steps: [
                { by: 'ai', text: 'Message guides and sample files are read and a field mapping is proposed' },
                { by: 'ai', text: 'Mapping code and test cases are generated and test files are validated automatically' },
                { by: 'ai', text: 'Item master and address files are checked for duplicates, missing units and bad codes' },
                { by: 'human', text: 'Integration developer reviews the mapping, handles odd business rules and releases it' },
                { by: 'human', text: 'Project manager runs the joint tests with the customer and signs off the go-live' }
              ],
              time: { value: 24, unit: 'h', per: 'customer integration' }
            },
            saving: { pct: 60, perWeek: 'about 12 hours per integration developer' },
            basis: 'Estimate. Based on Orderful (new trading partners onboarded in under 5 days; 90% less onboarding time at one large 3PL, vendor-reported), discounted because data loading and joint testing with the customer stay manual.',
            flows: [
              { doc: 'Integration specification', from: 'sh_shipper', to: 'sol_integration', what: 'Message formats, sample files and connection details for orders, receipts and stock.' },
              { doc: 'Field mapping document', from: 'sol_integration', to: 'sol_impl', what: 'How each field in the customer messages maps to the warehouse and transport systems.' },
              { doc: 'Item master file', from: 'sol_impl', to: 'wh_inventory', what: 'Every product with its dimensions, weight, units of measure, lot rules and storage needs.' },
              { doc: 'Test results report', from: 'sol_integration', to: 'sh_shipper', what: 'Which test orders, receipts and stock messages passed and which need a fix on either side.' },
              { doc: 'Standard operating procedure', from: 'sol_impl', to: 'wh_supervisor', what: 'Step-by-step work instructions for receiving, picking and packing the goods of the new customer.' },
              { doc: 'Go-live checklist', from: 'sol_impl', to: 'cs_acct', what: 'Systems, stock, labor and training items that must be green before the first live order.' },
              { doc: 'Integration roadmap', from: 'sol_head', to: 'cio', what: 'Customer integrations in order of start date, the developers each one needs and those running late.' }
            ]
          },
          {
            id: 'slotting',
            name: 'Slotting and pick face review',
            trigger: 'Order patterns shift with the season, or a customer adds a new product range.',
            manual: {
              steps: [
                'Export and clean three months of order lines and measure items with missing dimensions',
                'Rank items by picks and cube in a spreadsheet',
                'Decide which items move to the fast pick zone and at what shelf height',
                'Write the list of moves and schedule them around the shifts',
                'Update locations and replenishment levels in the system'
              ],
              time: { value: 20, unit: 'h', per: 'slotting review' },
              pain: 'The review is so slow it happens once a quarter, so fast-moving items sit in the wrong place most of the year.'
            },
            ai: {
              summary: 'The system re-ranks every item nightly and proposes only the moves worth their labor. An engineer approves the batch.',
              tools: ['Lucas Systems Jennifer (AI-based slotting)', 'Manhattan Active Warehouse Management (slotting)', 'Dexory DexoryView (live rack occupancy data)'],
              steps: [
                { by: 'ai', text: 'Order history, item dimensions and forecasts are analyzed every night' },
                { by: 'ai', text: 'Moves are ranked by travel saved against the labor needed to make them' },
                { by: 'ai', text: 'Approved moves are issued as tasks in quiet hours and replenishment levels are reset' },
                { by: 'human', text: 'Engineer checks proposals against safety, weight and customer rules and approves them' }
              ],
              time: { value: 5, unit: 'h', per: 'slotting review' }
            },
            saving: { pct: 75, perWeek: 'about 4 hours per improvement engineer, averaged over a quarter' },
            basis: 'Estimate. Based on the share of steps automated: analysis and the move list come from the system and the engineer reviews them. Lucas Systems and Manhattan sell this as dynamic slotting; no audited time figure was found.',
            flows: [
              { doc: 'Velocity report', from: 'wh_inventory', to: 'sol_ci', what: 'Picks per item and per location for the last 13 weeks, with empty and overfull pick faces.' },
              { doc: 'Cleaned order history', from: 'sol_analyst', to: 'sol_ci', what: 'Order lines by item, week and season with duplicates and test orders removed, to rank items by picks.' },
              { doc: 'Carton measurement sheet', from: 'sol_grad', to: 'sol_ci', what: 'Size and weight of items with missing or doubtful dimensions, measured by hand on the floor.' },
              { doc: 'Slotting proposal', from: 'sol_ci', to: 'wh_head', what: 'Which items should move to which pick faces, the travel saved and the labor needed.' },
              { doc: 'Slotting move list', from: 'sol_ci', to: 'wh_supervisor', what: 'Approved location changes to carry out in quiet hours, in sequence.' },
              { doc: 'Replenishment settings', from: 'sol_ci', to: 'wh_inventory', what: 'New minimum and maximum quantities for each pick face after the moves.' },
              { doc: 'Improvement results summary', from: 'sol_ci', to: 'sol_head', what: 'Walking distance and pick hours saved since the moves, against what the slotting proposal promised.' }
            ]
          }
        ]
      },

      {
        id: 'finance',
        name: 'Finance and Billing',
        purpose: 'Bills customers for storage, handling and freight, audits and pays carrier invoices and reports margin by account.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end billing cut-off', 'Weekly carrier payment run', 'Accrual and margin review', 'Aged debt review'],
        roles: [
          { id: 'fin_head', title: 'Financial Controller', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing the month-end accrual for carrier costs not yet invoiced',
            'Signing off revenue per customer before the invoices go out',
            'Preparing the cash flow forecast for the bank',
            'Checking gross margin on the forwarding files for the month',
            'Answering the auditor about duty paid on behalf of customers'
          ] },
          { id: 'fin_billing_lead', title: 'Billing Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'fin_head', tasks: [
            'Reviewing draft invoices for the largest accounts before month end',
            'Updating billing rules after a contract renewal with {co}',
            'Approving a credit note of {amt} after a disputed charge',
            'Checking that extra work logged on the floor was billed',
            'Chasing the warehouse for missing overtime sheets'
          ] },
          { id: 'fin_fpa', title: 'Financial Analyst', level: 'senior', sizes: [0, 0, 2], reportsTo: 'fin_head', tasks: [
            'Calculating profit per customer after labor and space',
            'Explaining why freight margin fell {pct}% on one lane',
            'Building the budget for agency labor in peak season',
            'Modeling the payback on {bigamt} of picking robots',
            'Preparing the margin slides for the monthly pack'
          ] },
          { id: 'fin_billing', title: 'Billing Specialist', level: 'staff', sizes: [1, 1, 5], reportsTo: 'fin_billing_lead', tasks: [
            'Calculating pallet storage days for {co} for the month',
            'Adding {count} hours of relabeling work to an invoice',
            'Applying the rate card minimum to a low-volume account',
            'Building the backup report behind invoice IN-{n}',
            'Answering a customer who questions a handling charge',
            'Rebilling duty and import tax paid on a customer shipment'
          ] },
          { id: 'fin_ar', title: 'Credit Controller', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_billing_lead', tasks: [
            'Calling {co} about an invoice that is 45 days overdue',
            'Matching a bank receipt to {count} open invoices',
            'Checking the credit limit before a new account ships',
            'Sending statements to all accounts at month end',
            'Placing an account on hold after a missed payment plan'
          ] },
          { id: 'fin_audit', title: 'Freight Audit Analyst', level: 'staff', sizes: [0, 1, 4], reportsTo: 'fin_head', tasks: [
            'Matching carrier invoice CI-{n} to its rate confirmation',
            'Checking a fuel surcharge against the contract table',
            'Disputing a waiting time charge of {amt} with no approval on file',
            'Reading a proof of delivery for the signature and damage notes',
            'Approving {count} clean invoices for the payment run'
          ] },
          { id: 'fin_ap', title: 'Accounts Payable Clerk', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_head', tasks: [
            'Preparing the weekly carrier payment run',
            'Setting up bank details for a newly approved carrier',
            'Reconciling a carrier statement with {count} open invoices',
            'Posting ocean carrier local charges to the shipment file',
            'Answering a carrier asking when invoice CI-{n} will be paid'
          ] }
        ],
        workflows: [
          {
            id: 'freight_audit',
            name: 'Proof of delivery and freight invoice audit',
            trigger: 'A carrier sends its invoice after delivering a load.',
            manual: {
              steps: [
                'Chase the carrier for the signed proof of delivery',
                'Open the invoice and match it to the load and the rate confirmation',
                'Check linehaul, fuel surcharge, waiting time and other extras against the contract',
                'Read the proof of delivery for date, signature and damage notes',
                'Dispute overcharges by email and wait for a corrected invoice',
                'Approve the invoice for payment, post the cost and accrue loads not yet invoiced'
              ],
              time: { value: 14, unit: 'min', per: 'carrier invoice' },
              pain: 'Too many invoices to check line by line, so overcharges and duplicate bills get paid.'
            },
            ai: {
              summary: 'AI collects the proof of delivery, reads the invoice and checks every line. Clean invoices flow to payment and people take disputes.',
              tools: ['Loop (freight audit and payment)', 'Raft (accounts payable automation)', 'Intelligent Audit DeepDetectAI', 'project44 Document Management agent'],
              steps: [
                { by: 'ai', text: 'Agent chases carriers for missing proofs of delivery and files them against the load' },
                { by: 'ai', text: 'Invoice and proof of delivery are read: charges, date, signature and damage notes' },
                { by: 'ai', text: 'Every line is matched to the rate confirmation, the contract and tracked events' },
                { by: 'ai', text: 'Clean invoices are approved for payment and overcharges get a drafted dispute' },
                { by: 'human', text: 'Analyst rules on disputed extras and approves payments above the limit' }
              ],
              time: { value: 3.5, unit: 'min', per: 'carrier invoice' }
            },
            saving: { pct: 75, perWeek: 'about 15 hours per freight audit analyst' },
            basis: 'Estimate. Based on Loop (over 98% of freight audits automated), Raft (90 to 94% of invoices needing one touch or less) and the Uber Freight DocAI report (over 99% extraction accuracy, 50% fewer disputes), all vendor-reported.',
            flows: [
              { doc: 'Proof of delivery', from: 'sh_carrier', to: 'fin_audit', what: 'The delivery receipt signed by the consignee, with date, time and any damage noted.' },
              { doc: 'Freight invoice', from: 'sh_carrier', to: 'fin_audit', what: 'The carrier bill for a load: linehaul, fuel surcharge and extras such as waiting time.' },
              { doc: 'Accessorial query', from: 'fin_audit', to: 'ctl_dispatcher', what: 'Asks whether waiting time or a redelivery on the invoice really happened and was approved.' },
              { doc: 'Invoice dispute', from: 'fin_audit', to: 'sh_carrier', what: 'Rejects an overcharge with the agreed rate and evidence and asks for a corrected invoice.' },
              { doc: 'Payment approval', from: 'fin_audit', to: 'fin_ap', what: 'Audited invoices cleared for the next carrier payment run.' },
              { doc: 'Carrier accrual schedule', from: 'fin_audit', to: 'fin_head', what: 'Delivered loads with no carrier invoice yet, priced from the rate confirmation, to book as cost at month end.' },
              { doc: 'Remittance advice', from: 'fin_ap', to: 'sh_carrier', what: 'Tells the carrier which invoices were paid, the amounts and any deductions.' }
            ]
          },
          {
            id: 'customer_billing',
            name: 'Storage and handling billing',
            trigger: 'The billing period closes and every customer account must be invoiced.',
            manual: {
              steps: [
                'Export pallet days stored, receipts, order lines and shipments for each customer',
                'Collect extra work from paper sheets and emails: relabeling, rework, overtime',
                'Apply the rate card, tiers and minimum charges of each customer in a spreadsheet',
                'Build the invoice and the backup report and compare them with last month',
                'Send the invoice, then answer customer queries line by line'
              ],
              time: { value: 3, unit: 'h', per: 'customer invoice' },
              pain: 'Extra work done on the floor never reaches the invoice, and customers dispute what they cannot trace.'
            },
            ai: {
              summary: 'Chargeable events are captured from scans as they happen and rated against the contract. AI flags unbilled work and odd swings.',
              tools: ['Extensiv 3PL Warehouse Manager (Billing Manager)', 'NetSuite', 'Claude Opus 5.6 or GPT-6.3 for rate card reading'],
              steps: [
                { by: 'ai', text: 'Every chargeable event is captured from scans: pallets in, lines picked, days stored' },
                { by: 'ai', text: 'Contract rate cards are read into billing rules, including tiers and minimum charges' },
                { by: 'ai', text: 'Unbilled extra work is found by comparing labor and task records with the invoice' },
                { by: 'ai', text: 'Invoice and backup are drafted and unusual swings against last month are flagged' },
                { by: 'human', text: 'Billing specialist reviews flagged lines, approves the invoice and settles disputes' }
              ],
              time: { value: 1, unit: 'h', per: 'customer invoice' }
            },
            saving: { pct: 67, perWeek: 'about 9 hours per billing specialist' },
            basis: 'Estimate. Based on the share of steps automated: activity capture, rating and backup come from the system, review and disputes stay. Extensiv reports 55 hours a week saved at one customer across its platform (vendor-reported).',
            flows: [
              { doc: 'Activity report', from: 'wh_inventory', to: 'fin_billing', what: 'Pallet days stored, pallets received, lines picked and orders shipped for each customer.' },
              { doc: 'Extra work sheet', from: 'wh_supervisor', to: 'fin_billing', what: 'Work done outside the rate card: relabeling, rework, overtime and waiting time.' },
              { doc: 'Draft invoice', from: 'fin_billing', to: 'fin_billing_lead', what: 'Charges by service with the activity backup, for review before sending.' },
              { doc: 'Storage and handling invoice', from: 'fin_billing', to: 'sh_shipper', what: 'The monthly bill for storage, handling in and out, extra work and freight, with backup data.' },
              { doc: 'Invoice query', from: 'sh_shipper', to: 'fin_billing', what: 'The customer disputes a charge or asks for the detail behind it.' },
              { doc: 'Credit note', from: 'fin_billing_lead', to: 'sh_shipper', what: 'Corrects an invoice after an accepted dispute or cargo claim.' },
              { doc: 'Payment reminder', from: 'fin_ar', to: 'sh_shipper', what: 'Statement of overdue invoices with a request to pay or to say what is disputed.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, answers to the board and the bank and houses the people, safety and performance teams.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Executive committee', 'Board preparation', 'Monthly performance review', 'Safety committee'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the executive committee',
            'Tracking actions from the last board meeting',
            'Preparing the CEO for a contract renewal meeting with {co}',
            'Coordinating the response to a customer audit finding',
            'Aligning department plans with the three-year growth plan'
          ] },
          { id: 'exec_hse', title: 'Health, Safety and Quality Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Investigating a near miss between a forklift and a pedestrian',
            'Auditing the dock for blocked fire exits and damaged racking',
            'Running forklift refresher training for {count} operators',
            'Updating the risk assessment for loading and unloading',
            'Preparing for the annual quality certification audit'
          ] },
          { id: 'exec_people', title: 'HR Business Partner', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Screening {count} applications for seasonal picker jobs',
            'Booking interviews for forklift operator candidates',
            'Ordering agency workers for the peak weeks',
            'Preparing employment contracts for new starters',
            'Reviewing absence figures with the shift supervisors'
          ] },
          { id: 'exec_analyst', title: 'Business Performance Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Collecting on-time delivery and pick accuracy figures for the monthly pack',
            'Reconciling shipment counts between the warehouse and finance systems',
            'Writing the variance commentary on warehouse labor cost',
            'Comparing cost per order line across {count} customer accounts',
            'Updating the executive dashboard before the Monday meeting'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 0, 2], reportsTo: 'exec_cos', tasks: [
            'Scheduling the monthly board call for {time}',
            'Booking travel for a customer visit',
            'Collecting department slides for the board pack',
            'Arranging a site tour for visitors from {co}'
          ] }
        ],
        workflows: [
          {
            id: 'monthly_pack',
            name: 'Monthly performance pack',
            trigger: 'The month closes and the board and the bank expect the performance pack.',
            manual: {
              steps: [
                'Ask every department for its figures: volumes, on-time delivery, accuracy, safety',
                'Pull revenue and margin by customer from the finance system',
                'Fix figures that disagree between the warehouse, transport and finance systems',
                'Rebuild the charts in slides and write commentary on every variance',
                'Circulate drafts, merge the comments and issue the final pack'
              ],
              time: { value: 30, unit: 'h', per: 'monthly pack' },
              pain: 'Most of the effort goes into collecting and reconciling numbers, not into deciding what to do about them.'
            },
            ai: {
              summary: 'AI pulls the figures from source systems, flags mismatches and drafts the commentary. Executives edit the story.',
              tools: ['Pigment', 'Workday Adaptive Planning', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Figures are pulled from warehouse, transport and finance systems with the source noted' },
                { by: 'ai', text: 'Numbers that disagree between systems are flagged for a decision' },
                { by: 'ai', text: 'Variance commentary and a first executive summary are drafted' },
                { by: 'human', text: 'Analyst checks the figures and executives edit the message and approve the pack' }
              ],
              time: { value: 11, unit: 'h', per: 'monthly pack' }
            },
            saving: { pct: 63, perWeek: 'about 4 hours per performance analyst, averaged over the month' },
            basis: 'Estimate. Based on finance teams reporting forecast and reporting cycles cut from weeks to days with planning AI (vendor-reported by Workday), applied to a 30-hour manual pack.',
            flows: [
              { doc: 'KPI data request', from: 'exec_analyst', to: 'wh_head', what: 'Asks for the monthly volumes, productivity, accuracy and safety figures with commentary.' },
              { doc: 'Operations KPI report', from: 'wh_head', to: 'exec_analyst', what: 'Lines picked per hour, pick accuracy, dock-to-stock time and incidents for the month.' },
              { doc: 'Margin by account report', from: 'fin_billing_lead', to: 'exec_analyst', what: 'Revenue, cost and margin for each customer account.' },
              { doc: 'Month-end close summary', from: 'fin_head', to: 'cfo', what: 'Revenue, carrier accruals, gross margin and overdue debt for the month, signed off before the pack is built.' },
              { doc: 'Margin variance commentary', from: 'fin_fpa', to: 'exec_analyst', what: 'Why storage or freight margin moved against budget, by customer and by lane, ready to go into the pack.' },
              { doc: 'Draft performance pack', from: 'exec_analyst', to: 'coo', what: 'The assembled pack with draft commentary, for the executives to edit.' },
              { doc: 'Monthly performance pack', from: 'exec_analyst', to: 'ceo', what: 'The approved pack that goes to the board and the bank.' }
            ]
          },
          {
            id: 'peak_hiring',
            name: 'Seasonal warehouse hiring',
            trigger: 'The peak labor plan shows more pickers, packers and forklift operators are needed.',
            manual: {
              steps: [
                'Post the jobs and brief the staffing agencies',
                'Read every application and phone candidates to check shifts and licenses',
                'Book interviews and site tours around the shift pattern',
                'Prepare offers and contracts and collect right-to-work documents',
                'Book safety induction and equipment training for each starter'
              ],
              time: { value: 5, unit: 'h', per: 'hire' },
              pain: 'Good candidates take another job while they wait for a call back, and peak starts short-handed.'
            },
            ai: {
              summary: 'A recruiting agent screens applicants, answers their questions and books interviews by text within minutes of applying.',
              tools: ['Workday Recruiting agents (HiredScore and Paradox)', 'Workable', 'Workday Adaptive Planning (labor forecast)'],
              steps: [
                { by: 'ai', text: 'Labor need per shift is forecast from order volume so hiring starts early' },
                { by: 'ai', text: 'Applicants are screened on shifts, licenses and location in a chat on their phone' },
                { by: 'ai', text: 'Interviews and site tours are booked automatically and reminders are sent' },
                { by: 'human', text: 'Supervisor meets each candidate and makes the hiring decision' },
                { by: 'human', text: 'HR business partner makes the offer and checks right-to-work documents' }
              ],
              time: { value: 2.4, unit: 'h', per: 'hire' }
            },
            saving: { pct: 52, perWeek: 'about 8 hours per HR business partner before peak' },
            basis: 'Estimate. Based on Workday Recruiting agents (HiredScore and Paradox), vendor-reported at 57% less screening time and far faster interview scheduling, with interviews, offers and document checks left to people.',
            flows: [
              { doc: 'Peak labor requisition', from: 'wh_head', to: 'exec_people', what: 'How many pickers, packers and forklift operators are needed, for which shifts and weeks.' },
              { doc: 'Candidate shortlist', from: 'exec_people', to: 'wh_supervisor', what: 'Screened applicants with shift availability and forklift licenses checked.' },
              { doc: 'Induction training plan', from: 'exec_people', to: 'exec_hse', what: 'New starters by day, so safety induction and equipment training can be booked.' },
              { doc: 'Peak hiring tracker', from: 'exec_people', to: 'exec_cos', what: 'Starters booked against the peak labor plan by week and shift, with the gaps left for the agencies to fill.' },
              { doc: 'Labor cost report', from: 'exec_people', to: 'cfo', what: 'Starters, leavers, agency hours and overtime against the peak budget.' }
            ]
          },
          {
            id: 'account_review',
            name: 'Key account review and renewal',
            trigger: 'A key customer is due its quarterly business review, or its contract ends within six months.',
            manual: {
              steps: [
                'Pull service figures, complaints, claims and disputed invoices from four systems',
                'Work out what the account earned after labor, space and freight',
                'Build the review slides and write a briefing note for the executive who attends',
                'Settle the date, the travel and the hub tour in a chain of emails with the visitors',
                'Hold the review, agree the rate change or renewal terms and write the letter',
                'Send the minutes and chase every action owner until the next review'
              ],
              time: { value: 14, unit: 'h', per: 'account review' },
              pain: 'Complaints, late loads and invoice disputes sit in separate places, so an unhappy customer only surfaces in the meeting.'
            },
            ai: {
              summary: 'Service, claims, billing and margin data are joined per account and the review is drafted. People set the price and hold the meeting.',
              tools: ['Salesforce Agentforce', 'Copilot in Power BI', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'On-time delivery, complaints, claims and disputed invoices are joined per account every week' },
                { by: 'ai', text: 'Review slides and a briefing note are drafted, with the source behind every figure' },
                { by: 'ai', text: 'Dates, travel and tour times are proposed from the calendars and confirmed with the visitors' },
                { by: 'human', text: 'Commercial officer decides the rate change and the terms of the renewal' },
                { by: 'human', text: 'Account manager and executive hold the meeting and own every promise made in it' }
              ],
              time: { value: 6, unit: 'h', per: 'account review' }
            },
            saving: { pct: 57, perWeek: 'about 4 hours per key account manager in review season' },
            basis: 'Estimate. Collecting figures, building slides and arranging the visit are about two thirds of the manual hours; pricing and the meeting itself are not shortened. No vendor or study figure is used.',
            flows: [
              { doc: 'Account service summary', from: 'cs_acct', to: 'cs_head', what: 'On-time delivery, order accuracy, complaints and claims of one account for the quarter, with the causes.' },
              { doc: 'Customer profitability report', from: 'fin_fpa', to: 'cco', what: 'Profit of each account after labor, space and freight, with those below the target margin marked.' },
              { doc: 'Quarterly business review deck', from: 'cs_head', to: 'cco', what: 'Service results, open issues and proposed improvements, for the commercial officer to present to the customer.' },
              { doc: 'Renewal briefing note', from: 'exec_cos', to: 'ceo', what: 'Service history, margin, open disputes and what the customer is likely to ask at the renewal meeting.' },
              { doc: 'Site visit itinerary', from: 'exec_ea', to: 'sh_shipper', what: 'Date, agenda, travel details and hub tour times for the people the customer is sending.' },
              { doc: 'Visitor access list', from: 'exec_ea', to: 'dock_gate', what: 'Names, arrival time and safety gear for the visitors, so the gatehouse expects them.' },
              { doc: 'Rate increase letter', from: 'cco', to: 'sh_shipper', what: 'New storage, handling and freight rates for an account below target margin, the reason and the start date.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'pallet_journey',
        title: 'Follow a pallet from inbound truck to outbound delivery',
        intro: 'A truck has just pulled up with stock for a customer. Follow one pallet through the hub until it is delivered to a store.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_driver', text: 'Find a Truck Driver standing beside a truck at the dock.', learn: 'Goods arrive and leave on trucks run by outside carriers. The driver is a visitor, not staff.' },
          { type: 'doc', doc: 'Advance shipping notice', text: 'Turn on satellite view and catch an Advance shipping notice coming from the Shipper.', learn: 'The notice says what should be on the truck. Receiving means checking reality against it.' },
          { type: 'workflow', workflow: 'receiving', text: 'Open the Inbound receiving and putaway workflow and compare manual with AI.', learn: 'AI removes counting and keying. Lifting and driving stay human, so the saving is smaller.' },
          { type: 'role', role: 'wh_forklift', text: 'Go to Warehouse Operations and click a Forklift Operator.', learn: 'Where a pallet is put away decides how far every later pick has to travel.' },
          { type: 'doc', doc: 'Pick list', text: 'Catch a Pick list on its way to an Order Picker.', learn: 'An order becomes a walking route. Picking is the largest labor cost in a warehouse.' },
          { type: 'role', role: 'wh_packer', text: 'Find a Packer at a packing bench.', learn: 'Carton choice and carrier service are decided at packing, and both drive freight cost.' },
          { type: 'doc', doc: 'Bill of lading', text: 'Catch a Bill of lading being handed to the Truck Driver.', learn: 'The bill of lading is the receipt for the goods and the contract to carry them.' },
          { type: 'doc', doc: 'Proof of delivery', text: 'Catch the Proof of delivery coming back from the Road Carrier.', learn: 'The signature of the consignee proves delivery. Without it the carrier is not paid.' }
        ]
      },
      {
        id: 'container_journey',
        title: 'Follow a container from booking to customs release',
        intro: 'A customer is importing a container of goods. Trace it from the booking with the shipping line to the moment customs lets it go.',
        xp: 180,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_shipper', text: 'Find the Shipper, the customer whose goods Tidewell moves.', learn: 'The shipper owns the goods and pays the bill. Tidewell never owns what it moves.' },
          { type: 'dept', dept: 'forwarding', text: 'Go to the Freight Forwarding floor.', learn: 'A forwarder owns no ships. It buys space from carriers and sells the organized journey.' },
          { type: 'doc', doc: 'Carrier booking', text: 'Catch a Carrier booking going out to the Ocean Carrier.', learn: 'Space on a vessel is booked weeks ahead, and a booking can be rolled to a later sailing.' },
          { type: 'role', role: 'fwd_docs', text: 'Find a Shipping Documentation Specialist and click them.', learn: 'What is typed into the shipping instructions is what the bill of lading will say.' },
          { type: 'doc', doc: 'Arrival notice', text: 'Catch an Arrival notice coming in from the Ocean Carrier.', learn: 'The arrival notice says when the vessel docks and when the free days at the port run out.' },
          { type: 'workflow', workflow: 'customs_declaration', text: 'Open the Import declaration and customs release workflow and compare manual with AI.', learn: 'AI prefills and checks the declaration. An authorized person still signs and lodges it.' },
          { type: 'stakeholder', stakeholder: 'sh_customs', text: 'Find the Customs Authority, the outside party that releases the goods.', learn: 'Customs decides whether goods are released, inspected or held. No release, no pickup.' },
          { type: 'doc', doc: 'Delivery order', text: 'Catch a Delivery order sent to the Road Carrier.', learn: 'After release a trucker is told to collect the container before the free days run out.' }
        ]
      },
      {
        id: 'load_to_payment',
        title: 'Follow a load from tender to carrier payment',
        intro: 'Tidewell owns no trucks. See how a load is offered to a carrier, watched on the road and paid for after delivery.',
        xp: 130,
        steps: [
          { type: 'dept', dept: 'control', text: 'Go to the Transport Control Tower.', learn: 'Planners and dispatchers face a live map of every load on the road.' },
          { type: 'role', role: 'ctl_planner', text: 'Find a Transport Planner and click them.', learn: 'The planner turns orders into loads. Fuller trucks and fewer empty miles are the margin.' },
          { type: 'doc', doc: 'Load tender', text: 'Catch a Load tender going out to the Road Carrier.', learn: 'A tender offers a load at a rate. The carrier may accept, decline or counter.' },
          { type: 'stakeholder', stakeholder: 'sh_carrier', text: 'Find the Road Carrier that hauls the load.', learn: 'Tidewell buys capacity from carriers and keeps the margin over what customers pay.' },
          { type: 'workflow', workflow: 'track_trace', text: 'Open Track and trace exception handling and compare manual with AI.', learn: 'Agents make the check calls. People decide how to rescue a late delivery.' },
          { type: 'doc', doc: 'Freight invoice', text: 'Catch a Freight invoice arriving in Finance and Billing.', learn: 'The invoice must match the rate confirmation, and every extra charge needs proof.' },
          { type: 'workflow', workflow: 'freight_audit', text: 'Open Proof of delivery and freight invoice audit and compare manual with AI.', learn: 'Clean invoices can be paid without a touch. Disputes still need a person.' }
        ]
      }
    ],

    quiz: [
      { q: 'How does a third-party logistics provider like Tidewell mainly earn its money?', options: ['Buying goods and reselling them at a markup', 'Fees for storage, handling and the freight it arranges', 'Customs duty collected on imports', 'Interest on customer deposits'], answer: 1, why: 'Revenue is fees for storage and handling plus the margin between what customers pay for freight and what carriers charge.' },
      { q: 'Who owns the goods stored in the Tidewell warehouse?', options: ['Tidewell', 'The road carrier', 'The shipper', 'The cargo insurer'], answer: 2, why: 'The shipper keeps ownership throughout. Tidewell is paid to store and move the goods and is liable if it loses or damages them.' },
      { q: 'What is a bill of lading?', options: ['An invoice for freight charges', 'A receipt for the goods and the contract to carry them', 'A customs duty payment slip', 'A list of warehouse locations'], answer: 1, why: 'The carrier signs it when taking the goods. It records what was handed over, in what condition and on what terms.' },
      { q: 'A carrier invoice arrives. What should it be checked against before it is paid?', options: ['The rate confirmation and the proof of delivery', 'The pick list and the packing list', 'The customs declaration', 'The dock schedule'], answer: 0, why: 'The rate confirmation shows what was agreed and the proof of delivery shows the load arrived, when and in what condition.' },
      { q: 'What must happen before an imported container can leave the port terminal?', options: ['Customs and the carrier both release the container', 'The consignee signs the proof of delivery', 'The warehouse confirms a putaway location', 'The shipper pays the storage invoice'], answer: 0, why: 'Two releases are needed: customs clears the goods and the ocean carrier releases the container once its charges are settled.' },
      { q: 'What does the tariff code chosen for a product mainly determine?', options: ['The freight rate', 'The storage fee', 'The delivery date', 'The duty rate and the import rules that apply'], answer: 3, why: 'Classification drives duty, trade measures and license needs. A wrong code can mean back duty and penalties.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);

