(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['manufacturer'] = {
    id: 'manufacturer',
    label: 'Manufacturer',
    company: 'Vantor Pumps',
    sector: 'Industrial pumps and variable speed drives',
    summary: 'Designs, machines, assembles and tests pumps and drives for factories and water utilities. Money is made on configured orders, then for decades on spare parts and service.',
    valueChain: ['Quote the configuration', 'Take the order', 'Buy materials', 'Machine and assemble', 'Test and ship', 'Service and spares'],

    stakeholders: [
      { id: 'sh_customer', name: 'Industrial Customer', kind: 'customer',
        about: 'Runs pumps and drives in a factory or water utility and needs them working for decades.',
        onsite: { dept: 'sales_service', place: 'meeting', count: [0, 1, 2], doing: [
          'Reviewing pump curves for a cooling water duty with an application engineer',
          'Negotiating delivery weeks on a frame agreement worth {bigamt}',
          'Waiting to witness the performance test of pump order SO-{n}',
          'Asking why a replacement impeller takes {count} days to deliver'
        ] } },
      { id: 'sh_distributor', name: 'Distributor', kind: 'partner',
        about: 'Stocks standard pumps and spare parts in its region and resells them to smaller plants and installers.' },
      { id: 'sh_supplier', name: 'Casting and Parts Supplier', kind: 'supplier',
        about: 'Foundries and makers of motors, seals and bearings whose quality and lead times set the pace of the plant.' },
      { id: 'sh_driver', name: 'Truck Driver', kind: 'partner',
        about: 'Brings castings, motors and bearings to the dock and collects crated pumps for the carrier.',
        onsite: { dept: 'warehouse', place: 'vehicle', count: [1, 2, 3], doing: [
          'Handing over the delivery note for {count} pallets of castings',
          'Waiting at dock door 2 for a forklift to unload',
          'Signing the bill of lading for a crated pump going to {co}',
          'Strapping a crate to the trailer bed before leaving',
          'Checking the pickup time of {time} with the shipping coordinator'
        ] } },
      { id: 'sh_auditor', name: 'Certification Auditor', kind: 'authority',
        about: 'Audits the quality system against ISO 9001 and witnesses tests for pressure and explosion safety approvals.',
        onsite: { dept: 'quality', place: 'meeting', count: [0, 1, 1], doing: [
          'Sampling calibration records for torque wrenches and pressure gauges',
          'Interviewing a quality engineer about a closed corrective action',
          'Witnessing a hydrostatic pressure test on a pump casing',
          'Tracing one shipped pump back to its material certificates'
        ] } },
      { id: 'sh_bank', name: 'Bank', kind: 'payer',
        about: 'Holds the accounts, executes supplier payment runs and issues guarantees for large utility orders.' },
      { id: 'sh_customs', name: 'Customs Office', kind: 'authority',
        about: 'Clears pumps and drives shipped abroad and checks drives against dual-use control lists.' }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing order intake and backlog against the annual plan',
        'Calling the operations director of {co} about a late pump delivery',
        'Preparing the case for a second assembly line for the board',
        'Walking the shop floor with the plant leadership team',
        'Reading the monthly on-time delivery and scrap figures'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 1, 1], tasks: [
        'Checking equipment effectiveness by line: machining is {pct} points below target',
        'Chairing the monthly sales and operations planning meeting',
        'Approving weekend overtime to recover a late utility order',
        'Reviewing the top {count} supplier delivery risks with Supply Chain',
        'Signing off the corrective action for a leaking seal batch'
      ] },
      { id: 'cto', title: 'Chief Technology Officer', short: 'CTO', sizes: [1, 1, 1], tasks: [
        'Reviewing hydraulic test results for the new high-efficiency impeller',
        'Deciding the firmware roadmap for the next drive generation',
        'Approving an engineering change that affects {count} open orders',
        'Meeting {co} about switching a casing to duplex stainless steel',
        'Checking the product range against the new motor efficiency rules'
      ] },
      { id: 'cco', title: 'Chief Commercial Officer', short: 'CCO', sizes: [0, 1, 1], tasks: [
        'Reviewing the quote pipeline: {bigamt} open with water utilities',
        'Approving a {pct}% discount on a frame agreement with {co}',
        'Setting spare parts price increases for next year',
        'Preparing the bid strategy for a wastewater plant tender',
        'Checking service contract renewals due this quarter'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing inventory value and slow-moving stock of {bigamt}',
        'Approving a capital request for a five-axis machining center',
        'Checking gross margin by product family against standard cost',
        'Releasing the weekly supplier payment run of {bigamt}',
        'Negotiating the working capital credit line with the bank'
      ] }
    ],

    departments: [
      {
        id: 'warehouse',
        name: 'Warehouse and Logistics',
        purpose: 'Unloads and stores incoming parts, kits them for assembly, then crates finished pumps and loads the trucks.',
        exec: 'coo',
        kind: 'warehouse',
        meetings: ['Dock schedule huddle', 'Daily shipping cut-off check', 'Cycle count review', 'Carrier performance review'],
        roles: [
          { id: 'wh_head', title: 'Head of Warehouse and Logistics', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing dock-to-stock time for last week\'s receipts',
            'Negotiating pallet rates with a regional carrier',
            'Planning rack space for a {count}-pallet casting delivery',
            'Checking inventory accuracy after the monthly cycle count',
            'Agreeing tomorrow\'s shipping priorities with the scheduler'
          ] },
          { id: 'wh_supervisor', title: 'Warehouse Supervisor', level: 'manager', sizes: [0, 0, 2], station: 'floor', reportsTo: 'wh_head', tasks: [
            'Assigning forklift drivers to three trucks waiting at the dock',
            'Recounting a bin where the system shows {count} missing seals',
            'Checking that a crated pump is strapped and labeled before loading',
            'Running the daily forklift safety check sign-off',
            'Moving a rush kit for order SO-{n} to the front of the queue'
          ] },
          { id: 'wh_shipping', title: 'Shipping Coordinator', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'wh_head', tasks: [
            'Booking a truck for {count} crates going to a water utility',
            'Preparing the export declaration for a drive shipment',
            'Printing the bill of lading for the {time} pickup',
            'Comparing three carrier quotes for an oversize pump skid',
            'Chasing {co} about a shipment stuck at a border crossing',
            'Sending the tracking number for order SO-{n} to Inside Sales'
          ] },
          { id: 'wh_receiver', title: 'Goods Receiving Clerk', level: 'staff', sizes: [0, 1, 3], station: 'bench', reportsTo: 'wh_supervisor', tasks: [
            'Checking a delivery note against purchase order PU-{n}',
            'Counting {count} boxes of bearings and noting two damaged ones',
            'Booking the goods receipt in the ERP and printing bin labels',
            'Tagging a batch of impeller castings for incoming inspection',
            'Filing the material certificate that came with a shaft steel delivery'
          ] },
          { id: 'wh_forklift', title: 'Forklift Driver', level: 'staff', sizes: [1, 1, 6], station: 'floor', reportsTo: 'wh_supervisor', tasks: [
            'Unloading {count} pallets of pump casings from a supplier truck',
            'Putting away motors in the high rack, aisle C',
            'Bringing a pallet of castings to the machining cell',
            'Loading a crated pump onto the carrier\'s trailer',
            'Scanning a pallet into its new bin location'
          ] },
          { id: 'wh_picker', title: 'Kitting and Order Picker', level: 'staff', sizes: [0, 1, 4], station: 'floor', reportsTo: 'wh_supervisor', tasks: [
            'Picking the seal, bearings and fasteners for order SO-{n}',
            'Staging a complete assembly kit at line 2',
            'Reporting a shortage of {count} gaskets on a kit list',
            'Picking a spare impeller for an urgent service order',
            'Counting a bin of coupling guards for the cycle count'
          ] },
          { id: 'wh_packer', title: 'Packer and Crater', level: 'staff', sizes: [0, 1, 5], station: 'bench', reportsTo: 'wh_supervisor', tasks: [
            'Building a wooden crate for a pump weighing 900 kilograms',
            'Wrapping the shaft end and flanges against corrosion',
            'Attaching the test certificate and manual to order SO-{n}',
            'Weighing and measuring a finished crate for the packing list',
            'Labeling {count} spare parts boxes for a distributor order'
          ] }
        ],
        workflows: [
          {
            id: 'goods_receipt',
            name: 'Goods receipt and putaway',
            trigger: 'A supplier truck arrives at the dock with parts for open purchase orders.',
            manual: {
              steps: [
                'Take the paper delivery note and find the purchase order in the ERP',
                'Count the pallets and boxes and compare part numbers line by line',
                'Type quantities, batch numbers and certificates into the goods receipt',
                'Decide which parts need incoming inspection and tag them',
                'Print labels and tell a forklift driver where to put each pallet',
                'Email the buyer about shortages and damage'
              ],
              time: { value: 20, unit: 'min', per: 'delivery' },
              pain: 'Receipts are booked hours late, so parts sit on the dock while assembly waits and invoices cannot be matched.'
            },
            ai: {
              summary: 'The delivery note is read and matched to the order. The clerk counts, checks condition and confirms.',
              tools: ['Blue Yonder Warehouse Ops Agent', 'Manhattan Active Warehouse Management', 'SAP Extended Warehouse Management', 'Gemini 4 for delivery note reading'],
              steps: [
                { by: 'ai', text: 'Photo of the delivery note is read and matched to the open purchase order lines' },
                { by: 'ai', text: 'Receipt is drafted with batch numbers, and inspection rules are applied per part' },
                { by: 'ai', text: 'Bin locations are proposed and putaway tasks go to the forklift terminals' },
                { by: 'human', text: 'Clerk counts, checks for damage and confirms or corrects the receipt' },
                { by: 'human', text: 'Buyer decides what to do about shortages and wrong parts' }
              ],
              time: { value: 7, unit: 'min', per: 'delivery' }
            },
            saving: { pct: 65, perWeek: 'about 6 hours per receiving clerk' },
            basis: 'Estimate. Based on the share of steps automated (reading, matching, booking, labels). Blue Yonder and Manhattan sold warehouse agents in 2026 but published no receiving times; counting and damage checks stay manual.',
            flows: [
              { doc: 'Delivery note', from: 'sh_driver', to: 'wh_receiver', what: 'Lists what the supplier shipped: part numbers, quantities and the purchase order number.' },
              { doc: 'Unloading plan', from: 'wh_supervisor', to: 'wh_forklift', what: 'Which driver unloads which truck, in what order and where the pallets wait to be checked.' },
              { doc: 'Incoming inspection request', from: 'wh_receiver', to: 'qa_inspector', what: 'A batch of castings or seals that must be checked before it can be used.' },
              { doc: 'Putaway task', from: 'wh_receiver', to: 'wh_forklift', what: 'Which pallet goes to which rack location.' },
              { doc: 'Goods receipt note', from: 'wh_receiver', to: 'fin_ap', what: 'Confirms what was actually received, so the supplier invoice can be matched.' },
              { doc: 'Quantity discrepancy report', from: 'wh_receiver', to: 'sc_buyer', what: 'Short, damaged or wrong parts against the purchase order, with photos.' },
              { doc: 'Signed delivery receipt', from: 'wh_receiver', to: 'sh_driver', what: 'Proof for the carrier that the pallets were handed over, with any damage noted.' }
            ]
          },
          {
            id: 'outbound_ship',
            name: 'Outbound shipping and export documents',
            trigger: 'A pump passes its final test and the sales order is due to ship.',
            manual: {
              steps: [
                'Print the pick list and collect the pump, accessories and spare parts',
                'Crate the goods, then weigh and measure every package',
                'Type the packing list and commercial invoice from the sales order',
                'Look up tariff codes and fill in the export declaration',
                'Request carrier quotes by email and book the pickup',
                'Send tracking details to Inside Sales and file the signed papers'
              ],
              time: { value: 50, unit: 'min', per: 'shipment' },
              pain: 'One wrong weight, tariff code or missing certificate holds a finished pump at the dock or at the border.'
            },
            ai: {
              summary: 'Shipping papers are drafted from the order and the carrier is proposed. People pack, check and release.',
              tools: ['project44', 'FourKites Loft', 'Claude Sonnet 5.6 for shipping documents'],
              steps: [
                { by: 'ai', text: 'Packing list, commercial invoice and export declaration are drafted from the order' },
                { by: 'ai', text: 'Tariff codes and control list checks are proposed with the source rule shown' },
                { by: 'ai', text: 'Carrier and pickup slot are proposed from rates, transit times and past delays' },
                { by: 'human', text: 'Packer crates the pump and confirms weights, dimensions and certificates' },
                { by: 'human', text: 'Shipping coordinator checks the export papers and releases the shipment' }
              ],
              time: { value: 18, unit: 'min', per: 'shipment' }
            },
            saving: { pct: 64, perWeek: 'about 7 hours per shipping coordinator' },
            basis: 'Estimate. Based on the share of desk steps automated. project44 and FourKites launched freight agents for carrier selection and exceptions in 2026 (vendor-reported, no independent figures); crating time is excluded.',
            flows: [
              { doc: 'Pick list', from: 'wh_shipping', to: 'wh_picker', what: 'The finished pump, accessories and spare parts to collect for one shipment.' },
              { doc: 'Performance test certificate', from: 'qa_test', to: 'wh_packer', what: 'Measured flow, head and power of this pump, to travel with it in the crate.' },
              { doc: 'Packing list', from: 'wh_packer', to: 'wh_shipping', what: 'Contents, weight and dimensions of each crate.' },
              { doc: 'Export declaration', from: 'wh_shipping', to: 'sh_customs', what: 'Declares the goods, their value, tariff code and destination for clearance.' },
              { doc: 'Bill of lading', from: 'wh_shipping', to: 'sh_driver', what: 'The carrier\'s contract and receipt for the crates it takes over at the dock.' },
              { doc: 'Shipment confirmation', from: 'wh_shipping', to: 'fin_ar', what: 'Tells Finance the order has left, so the customer can be invoiced.' },
              { doc: 'Sales invoice', from: 'fin_ar', to: 'sh_customer', what: 'Bills the shipped pump at the agreed price and payment terms.' }
            ]
          },
          {
            id: 'stock_count',
            name: 'Cycle counting and stock accuracy',
            trigger: 'The monthly count falls due, or a picker finds an empty bin that the system shows as full.',
            manual: {
              steps: [
                'Print the list of bins to count and hand it out at the start of the shift',
                'Count the parts in each bin and write the quantity and batch on the sheet',
                'Recount every difference and search the bins next to it',
                'Key the counts and look for the open receipt, kit or scrap that explains the gap',
                'Get the adjustment approved and pass it to Finance before the month closes'
              ],
              time: { value: 8, unit: 'h', per: '100 bins counted' },
              pain: 'A wrong stock record only shows up when assembly waits for a part that the system says is there.'
            },
            ai: {
              summary: 'Bins are chosen by risk, cameras read pallet labels and every gap comes with a likely cause. People count and approve.',
              tools: ['SAP Extended Warehouse Management', 'Gather AI (drones and forklift cameras)', 'Blue Yonder Warehouse Ops Agent'],
              steps: [
                { by: 'ai', text: 'Bins are picked for counting by value, movement and recent differences' },
                { by: 'ai', text: 'Forklift cameras read pallet labels in the high racks while the drivers do other work' },
                { by: 'ai', text: 'Each gap is checked against open receipts, kits and scrap and a likely cause is proposed' },
                { by: 'human', text: 'Pickers count small parts by hand and supervisors recount the gaps' },
                { by: 'human', text: 'Head of warehouse approves every write-off before Finance posts it' }
              ],
              time: { value: 4.5, unit: 'h', per: '100 bins counted' }
            },
            saving: { pct: 44, perWeek: 'about 3 hours per warehouse supervisor' },
            basis: 'Estimate. Based on the steps automated: choosing bins, reading pallet labels, keying and tracing the cause. Small parts are still counted by hand and approval keeps its full time. No vendor or study figure is used.',
            flows: [
              { doc: 'Cycle count list', from: 'wh_supervisor', to: 'wh_picker', what: 'Bins to count this shift, chosen by value, movement and recent differences.' },
              { doc: 'Count sheet', from: 'wh_picker', to: 'wh_supervisor', what: 'What was really in each bin: part number, quantity and batch.' },
              { doc: 'Stock difference notice', from: 'wh_supervisor', to: 'sc_material', what: 'Parts the system shows but the shelf does not, so planners can protect the orders that need them.' },
              { doc: 'Stock adjustment request', from: 'wh_supervisor', to: 'wh_head', what: 'Gaps that remain after the recount, with the value and the likely cause, for approval.' },
              { doc: 'Approved stock adjustment', from: 'wh_head', to: 'fin_cost', what: 'Write-ups and write-offs to post, so the books match the shelves before the month closes.' },
              { doc: 'Stock accuracy report', from: 'wh_head', to: 'coo', what: 'Share of bins counted right, the value written off and the causes being fixed.' }
            ]
          }
        ]
      },

      {
        id: 'production',
        name: 'Production and Assembly',
        purpose: 'Machines casings, impellers and shafts, then assembles pumps and drives to each customer order.',
        exec: 'coo',
        kind: 'factory',
        meetings: ['Shift start-up meeting', 'Daily production meeting', 'Weekly schedule review', 'Safety walk'],
        roles: [
          { id: 'prod_head', title: 'Director of Manufacturing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing yesterday\'s output, scrap and downtime by work center',
            'Deciding which orders get the five-axis machine this week',
            'Approving overtime for the assembly line on Saturday',
            'Going through {count} late orders with the scheduler',
            'Preparing the plant performance report for the operations review'
          ] },
          { id: 'prod_supervisor', title: 'Production Shift Supervisor', level: 'manager', sizes: [0, 1, 3], station: 'floor', reportsTo: 'prod_head', tasks: [
            'Reassigning two assemblers to cover for {name} on line 2',
            'Writing the shift handover report before {time}',
            'Stopping work center 4 after a coolant leak and calling Maintenance',
            'Checking that production order MO-{n} has all parts kitted',
            'Running the start-of-shift safety and quality briefing',
            'Signing off first-piece approval on a new impeller job'
          ] },
          { id: 'prod_planner', title: 'Production Scheduler', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'prod_head', tasks: [
            'Resequencing the machining schedule after a spindle breakdown',
            'Releasing production order MO-{n} to the shop floor',
            'Checking material availability for next week\'s assembly orders',
            'Confirming a ship week for sales order SO-{n} to Inside Sales',
            'Grouping stainless steel jobs to cut changeovers on the lathes',
            'Updating the capacity plan with {count} new orders'
          ] },
          { id: 'prod_lead', title: 'Assembly Team Lead', level: 'senior', sizes: [0, 1, 4], station: 'machine', reportsTo: 'prod_supervisor', tasks: [
            'Showing {name}, a new assembler, how to set a cartridge seal',
            'Checking torque records on the casing bolts for order SO-{n}',
            'Reporting a missing bearing kit to the warehouse',
            'Updating the work instruction photos for a new coupling guard',
            'Balancing work across the assembly stations for the shift'
          ] },
          { id: 'prod_machinist', title: 'CNC Machinist', level: 'staff', sizes: [1, 2, 10], station: 'machine', reportsTo: 'prod_supervisor', tasks: [
            'Setting up the lathe for a batch of {count} stainless steel shafts',
            'Measuring the bore of a pump casing against the drawing tolerance',
            'Changing worn inserts and updating the tool offsets',
            'Loading the program for impeller part number IM-{n}',
            'Deburring machined impellers before inspection',
            'Booking finished quantity and scrap on the shop floor terminal'
          ] },
          { id: 'prod_assembler', title: 'Pump Assembler', level: 'staff', sizes: [2, 5, 17], station: 'machine', reportsTo: 'prod_supervisor', tasks: [
            'Pressing bearings onto the shaft for pump order SO-{n}',
            'Fitting the impeller and setting the wear ring clearance',
            'Tightening casing bolts to the torque in the work instruction',
            'Wiring a variable speed drive to the motor terminal box',
            'Scanning serial numbers of the motor and seal into the build record',
            'Moving a finished pump to the test bench queue'
          ] },
          { id: 'prod_apprentice', title: 'Machining Apprentice', level: 'intern', sizes: [0, 0, 3], station: 'machine', reportsTo: 'prod_lead', tasks: [
            'Practicing tool setting on the training lathe',
            'Measuring sample shafts with a micrometer under supervision',
            'Helping kit parts for tomorrow\'s assembly orders',
            'Studying the lockout procedure for the machining cell'
          ] }
        ],
        workflows: [
          {
            id: 'prod_schedule',
            name: 'Weekly production scheduling',
            trigger: 'New sales orders and material dates arrive and next week\'s shop floor plan must be fixed.',
            manual: {
              steps: [
                'Export open orders, routings and stock from the ERP into a spreadsheet',
                'Check material and tooling availability order by order',
                'Sequence jobs on each machine by due date and changeover by hand',
                'Call Purchasing and Maintenance about shortages and planned downtime',
                'Publish the schedule, agree shipping priorities and redo both after a breakdown or rush order'
              ],
              time: { value: 6, unit: 'h', per: 'weekly schedule' },
              pain: 'The plan is out of date within hours, so supervisors run the floor from memory and due dates slip.'
            },
            ai: {
              summary: 'A finite-capacity scheduler builds and reworks the sequence. The scheduler decides trade-offs and releases it.',
              tools: ['Siemens Opcenter APS', 'SAP Joule Production Planning and Operations Agent', 'Kinaxis Maestro'],
              steps: [
                { by: 'ai', text: 'Orders, routings, stock and machine calendars are read from the ERP continuously' },
                { by: 'ai', text: 'A feasible sequence is built that groups materials and cuts changeovers' },
                { by: 'ai', text: 'Shortages are flagged with a proposed workaround before the order is released' },
                { by: 'human', text: 'Scheduler compares what-if scenarios and chooses which customer waits' },
                { by: 'human', text: 'Supervisor confirms the plan is workable with the people on shift' }
              ],
              time: { value: 2, unit: 'h', per: 'weekly schedule' }
            },
            saving: { pct: 67, perWeek: 'about 4 hours per scheduler, plus fewer reschedules for supervisors' },
            basis: 'Estimate. Based on the share of steps automated. Siemens and SAP describe automated sequencing, shortage checks and order release in 2026 but publish no measured planner time, so the split is an assumption.',
            flows: [
              { doc: 'Changeover time study', from: 'exec_ci', to: 'prod_planner', what: 'Measured setup steps on the lathes and which ones can be done while the machine still runs.' },
              { doc: 'Material shortage list', from: 'prod_planner', to: 'sc_material', what: 'Parts that will be missing for next week\'s orders, with the date each is needed.' },
              { doc: 'Weekly production schedule', from: 'prod_planner', to: 'prod_supervisor', what: 'Job sequence per machine and assembly station for the coming week.' },
              { doc: 'Production order', from: 'prod_planner', to: 'prod_machinist', what: 'Part number, quantity, routing and due date for one job on the shop floor.' },
              { doc: 'Kitting request', from: 'prod_planner', to: 'wh_picker', what: 'List of components to pick and stage at the assembly line for an order.' },
              { doc: 'Delivery date confirmation', from: 'prod_planner', to: 'sales_inside', what: 'The week the order will be ready to ship, for the customer acknowledgment.' },
              { doc: 'Shipping priority list', from: 'prod_planner', to: 'wh_head', what: 'Finished pumps that must leave tomorrow, in order, and the ones that can wait a day.' }
            ]
          },
          {
            id: 'shift_handover',
            name: 'Work instructions and shift handover',
            trigger: 'A shift ends, or an operator starts a job they have not built before.',
            manual: {
              steps: [
                'Look for the paper work instruction and check it is the current revision',
                'Ask a team lead how the last variant of this pump was built',
                'Write the handover by hand: output, open problems, machine status, missed clock-ins',
                'Walk the next supervisor through the notes at the line',
                'Retype problems into the maintenance and quality systems the next morning'
              ],
              time: { value: 45, unit: 'min', per: 'shift' },
              pain: 'Know-how lives in a few heads and handover notes get lost, so each shift rediscovers the same problems.'
            },
            ai: {
              summary: 'Digital work instructions answer questions at the station and the handover is drafted from shop floor data.',
              tools: ['Augmentir Augie', 'Tulip Frontline Operations Platform', 'SAP Digital Manufacturing', 'Claude Sonnet 5.6'],
              steps: [
                { by: 'ai', text: 'Current work instruction for the exact variant opens when the order is scanned' },
                { by: 'ai', text: 'Assistant answers build questions from manuals, drawings and past fixes' },
                { by: 'ai', text: 'Handover is drafted from output counts, stops, alarms and open issues' },
                { by: 'human', text: 'Supervisor edits the handover and briefs the next shift in person' },
                { by: 'human', text: 'Manufacturing engineer approves every change to a work instruction' }
              ],
              time: { value: 15, unit: 'min', per: 'shift' }
            },
            saving: { pct: 67, perWeek: 'about 2.5 hours per shift supervisor' },
            basis: 'Estimate. Based on the share of steps automated. Augmentir and Tulip shipped AI authoring and assistant features in 2026, but we found no independent figures for handover time.',
            flows: [
              { doc: 'Work instruction', from: 'eng_mfg', to: 'prod_assembler', what: 'Step-by-step build sequence with torques, photos and checks for one pump variant.' },
              { doc: 'Shift handover report', from: 'prod_lead', to: 'prod_supervisor', what: 'Output, open problems, machine status and safety notes for the next shift.' },
              { doc: 'Clocking exception list', from: 'fin_payroll', to: 'prod_supervisor', what: 'Missed clock-ins and hours that do not match the shift plan, for the supervisor to confirm.' },
              { doc: 'Maintenance request', from: 'prod_supervisor', to: 'mnt_planner', what: 'A machine fault seen during the shift, with the symptoms and how urgent it is.' },
              { doc: 'Work instruction change request', from: 'prod_lead', to: 'eng_mfg', what: 'A step that is unclear or wrong on the line, with a photo of the better method.' },
              { doc: 'A3 problem-solving sheet', from: 'prod_lead', to: 'exec_ci', what: 'A problem that keeps coming back, worked through from facts to cause to trial fix, for the coach to challenge.' },
              { doc: 'Apprentice logbook', from: 'prod_apprentice', to: 'prod_lead', what: 'Setups practiced, parts measured and safety steps learned this week, for the team lead to sign.' }
            ]
          }
        ]
      },

      {
        id: 'quality',
        name: 'Quality',
        purpose: 'Inspects parts, tests every pump before it ships and makes sure a defect is fixed at its cause.',
        exec: 'coo',
        kind: 'lab',
        meetings: ['Material review board', 'Daily quality stand-up', 'Corrective action review', 'Supplier quality review'],
        roles: [
          { id: 'qa_head', title: 'Director of Quality', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the cost of scrap and rework for the month',
            'Preparing evidence for the ISO 9001 surveillance audit',
            'Chairing the material review board on a batch of porous casings',
            'Approving a concession for a shaft slightly out of tolerance',
            'Reviewing {count} overdue corrective actions with department heads'
          ] },
          { id: 'qa_engineer', title: 'Quality Engineer', level: 'senior', sizes: [0, 1, 4], station: 'desk', reportsTo: 'qa_head', tasks: [
            'Writing the 8D report for nonconformance NC-{n}',
            'Running a five whys session on a recurring seal leak',
            'Updating the control plan for impeller balancing',
            'Analyzing {count} warranty returns for a common failure mode',
            'Reviewing the first article inspection report for a new casing',
            'Setting accept limits for casting porosity with Engineering'
          ] },
          { id: 'qa_supplier', title: 'Supplier Quality Engineer', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'qa_head', tasks: [
            'Auditing a foundry\'s pouring and heat treatment records',
            'Reviewing the 8D report from {co} on porous castings',
            'Approving first samples of a new bearing housing',
            'Scoring suppliers on defects per million for the quarter',
            'Agreeing an inspection plan with a new seal supplier'
          ] },
          { id: 'qa_test', title: 'Test Bench Engineer', level: 'senior', sizes: [0, 1, 3], station: 'bench', reportsTo: 'qa_head', tasks: [
            'Running a performance test on pump order SO-{n} at five duty points',
            'Comparing measured head and efficiency with the guaranteed curve',
            'Running a hydrostatic pressure test at 1.5 times rated pressure',
            'Recording vibration and bearing temperature during a four-hour run',
            'Issuing the test certificate after a witness test for {co}',
            'Calibrating the flow meter on test loop 2'
          ] },
          { id: 'qa_inspector', title: 'Quality Inspection Technician', level: 'staff', sizes: [1, 2, 7], station: 'bench', reportsTo: 'qa_engineer', tasks: [
            'Inspecting a batch of {count} impellers for porosity and burrs',
            'Checking casting surfaces against the reject photo catalog',
            'Measuring shaft runout with a dial gauge',
            'Raising nonconformance NC-{n} on a cracked casing',
            'Tagging {count} boxes of seals as on hold',
            'Checking incoming bearings against the material certificate'
          ] },
          { id: 'qa_metrology', title: 'Metrology Technician', level: 'staff', sizes: [0, 0, 2], station: 'bench', reportsTo: 'qa_engineer', tasks: [
            'Measuring an impeller on the coordinate measuring machine',
            'Calibrating torque wrenches for the assembly line',
            'Checking a bore diameter to within 10 microns',
            'Writing the measurement report for part IM-{n}'
          ] },
          { id: 'qa_trainee', title: 'Quality Trainee', level: 'intern', sizes: [0, 0, 1], station: 'bench', reportsTo: 'qa_engineer', tasks: [
            'Learning to read geometric tolerances on a casing drawing',
            'Sorting returned parts for a warranty investigation',
            'Entering inspection results into the quality system',
            'Shadowing {name} during a pump performance test'
          ] }
        ],
        workflows: [
          {
            id: 'visual_inspection',
            name: 'Visual inspection of castings and parts',
            trigger: 'A batch of castings or machined parts arrives at the inspection bench.',
            manual: {
              steps: [
                'Pull a sample from the batch according to the sampling plan',
                'Inspect each surface under a lamp for porosity, cracks and burrs and measure key dimensions',
                'Compare doubtful spots with the photo catalog of accept and reject limits',
                'Write results on the inspection sheet and key them into the quality system',
                'Tag rejects and call the quality engineer for a decision'
              ],
              time: { value: 40, unit: 'min', per: 'batch' },
              pain: 'Tired eyes miss defects late in a shift, and two inspectors judge the same pore differently.'
            },
            ai: {
              summary: 'Cameras check every part against a trained model. The technician reviews only what the model flags.',
              tools: ['Cognex OneVision', 'Keyence AI vision systems', 'Siemens Industrial Edge', 'Roboflow'],
              steps: [
                { by: 'ai', text: 'Camera station images every part, not just a sample, as it passes' },
                { by: 'ai', text: 'Model marks porosity, cracks and burrs and sorts parts into pass, fail or unsure' },
                { by: 'ai', text: 'Results and images are written to the inspection record automatically' },
                { by: 'human', text: 'Technician reviews unsure and failed parts and makes the call' },
                { by: 'human', text: 'Quality engineer sets the accept limits and approves each retrained model' }
              ],
              time: { value: 12, unit: 'min', per: 'batch' }
            },
            saving: { pct: 70, perWeek: 'about 9 hours per inspection technician' },
            basis: 'Estimate. A January 2026 review in the journal Sensors reports defect detection accuracy frequently above 95%, highest in controlled settings. Cognex reports rollouts in days instead of months (vendor-reported). The time split is an assumption.',
            flows: [
              { doc: 'Shaft measurement sheet', from: 'prod_apprentice', to: 'prod_machinist', what: 'Micrometer readings of sample shafts taken by the apprentice, to compare with the machinist\'s own.' },
              { doc: 'Inspection lot', from: 'prod_machinist', to: 'qa_inspector', what: 'A batch of machined impellers with its route card, waiting for release.' },
              { doc: 'Dimensional measurement report', from: 'qa_metrology', to: 'qa_inspector', what: 'Bores and diameters of the sample parts from the measuring machine, against the drawing tolerances.' },
              { doc: 'Inspection record', from: 'qa_inspector', to: 'qa_engineer', what: 'Pass and fail counts per defect type, with images of the rejects.' },
              { doc: 'Typed inspection results', from: 'qa_trainee', to: 'qa_engineer', what: 'Yesterday\'s paper sheets entered in the quality system, with unreadable batch numbers marked for a check.' },
              { doc: 'Hold tag', from: 'qa_inspector', to: 'prod_supervisor', what: 'Blocks a batch from moving on until Quality decides what to do with it.' },
              { doc: 'Defect image set', from: 'qa_engineer', to: 'eng_mfg', what: 'Labeled photos of a recurring defect, to find which process step causes it.' }
            ]
          },
          {
            id: 'ncr_capa',
            name: 'Nonconformance and corrective action reports',
            trigger: 'A part, a finished pump or an audit fails a requirement and a nonconformance is raised.',
            manual: {
              steps: [
                'Describe the defect, quantity and batch on the nonconformance form',
                'Search old reports and emails for similar failures',
                'Hold a material review to decide: use as is, rework, scrap or return',
                'Run a root cause analysis with five whys or a fishbone diagram',
                'Write the 8D report and chase owners for each corrective action',
                'Check weeks later that the fix worked and close the report'
              ],
              time: { value: 6, unit: 'h', per: 'report' },
              pain: 'Reports are written long after the event, similar past failures stay buried and actions go overdue.'
            },
            ai: {
              summary: 'AI drafts the report, finds similar past cases and proposes causes. Engineers decide cause, disposition and fix.',
              tools: ['Siemens Opcenter X Quality', 'Siemens Teamcenter Quality with Copilot', 'Plex Quality Management (Rockwell)', 'Claude Opus 5.6 for 8D drafting'],
              steps: [
                { by: 'ai', text: 'Report is drafted from the inspection data, photos and batch history' },
                { by: 'ai', text: 'Similar past nonconformances and their fixes are retrieved and summarized' },
                { by: 'ai', text: 'Likely root causes and actions are proposed for the fishbone and five whys' },
                { by: 'human', text: 'Material review board decides to use as is, rework, scrap or return' },
                { by: 'human', text: 'Quality engineer confirms the root cause and verifies that the fix worked' }
              ],
              time: { value: 2.5, unit: 'h', per: 'report' }
            },
            saving: { pct: 58, perWeek: 'about 7 hours per quality engineer' },
            basis: 'Estimate. Siemens shipped AI root cause proposals in Teamcenter Quality and action recommendations in Opcenter X Quality in December 2026 with no published time savings. Based on the drafting and search steps automated.',
            flows: [
              { doc: 'Nonconformance report', from: 'qa_inspector', to: 'qa_engineer', what: 'What failed, how many, which batch and which requirement, with photos.' },
              { doc: 'Material review board disposition', from: 'qa_engineer', to: 'prod_supervisor', what: 'The decision on a blocked batch: use as is, rework, scrap or return.' },
              { doc: 'Supplier corrective action request', from: 'qa_supplier', to: 'sh_supplier', what: 'Asks the foundry to find the cause of porous castings and prove the fix.' },
              { doc: '8D report', from: 'sh_supplier', to: 'qa_supplier', what: 'The supplier\'s root cause, containment and permanent corrective actions.' },
              { doc: 'Engineering change request', from: 'qa_engineer', to: 'eng_design', what: 'Asks for a design or tolerance change so the defect cannot come back.' },
              { doc: 'Corrective action plan', from: 'qa_engineer', to: 'qa_head', what: 'Root cause, actions, owners and due dates, for approval.' },
              { doc: 'Audit finding', from: 'sh_auditor', to: 'qa_head', what: 'A gap against the standard found in an audit, to be closed with evidence by a deadline.' }
            ]
          },
          {
            id: 'warranty_returns',
            name: 'Warranty investigation of returned parts',
            trigger: 'A failed part comes back from a customer who claims the repair under warranty.',
            manual: {
              steps: [
                'Issue a return number and chase the customer for the serial number and operating data',
                'Unpack, photograph and tag the part and type it into the returns log',
                'Strip the part down and measure the wear against the drawing and the test record',
                'Search old reports for the same failure and write up the likely cause',
                'Decide what the warranty covers and write to the customer with the reasons',
                'Estimate the cost of open cases for Finance and charge suppliers for faulty parts'
              ],
              time: { value: 6, unit: 'h', per: 'returned part' },
              pain: 'Parts wait on a shelf for somebody to look at them, while the customer runs without a spare and wants an answer.'
            },
            ai: {
              summary: 'The case file is built from photos, service history and test records and the report is drafted. People strip the part and decide.',
              tools: ['PTC ServiceMax AI', 'Siemens Opcenter X Quality', 'Claude Opus 5.6 for case file drafting'],
              steps: [
                { by: 'ai', text: 'Return number and checklist are sent and missing operating data is chased' },
                { by: 'ai', text: 'Photos, serial number, test record and service history are gathered into one case file' },
                { by: 'ai', text: 'Similar failures are retrieved and the report and customer letter are drafted' },
                { by: 'human', text: 'Technicians strip and measure the part and the quality engineer confirms the cause' },
                { by: 'human', text: 'Service manager decides what the warranty covers and signs the letter' }
              ],
              time: { value: 3.5, unit: 'h', per: 'returned part' }
            },
            saving: { pct: 42, perWeek: 'about 3 hours per quality engineer' },
            basis: 'Estimate. Based on the logging, searching and drafting steps automated. Stripping and measuring the part stay manual and the decision keeps its full time. No vendor or study figure is used.',
            flows: [
              { doc: 'Return authorization', from: 'sales_parts', to: 'sh_customer', what: 'The return number, the address and what to send with the part: serial number, photos and operating data.' },
              { doc: 'Returned parts log', from: 'qa_trainee', to: 'qa_engineer', what: 'Every part that came back with its serial number, photos and a first sorting by how it failed.' },
              { doc: 'Wear measurement report', from: 'qa_metrology', to: 'qa_engineer', what: 'Wear on the shaft, bore and seal faces of the failed part against the drawing tolerances.' },
              { doc: 'Warranty investigation report', from: 'qa_engineer', to: 'sales_service_mgr', what: 'Why the part failed and whether the cause lies in the pump, the installation or the way it was run.' },
              { doc: 'Warranty decision', from: 'sales_service_mgr', to: 'sh_customer', what: 'Whether the repair is covered and why, with a free replacement, a credit or a quote for a paid repair.' },
              { doc: 'Supplier cost recovery claim', from: 'qa_supplier', to: 'sh_supplier', what: 'Asks the maker of a faulty bearing or casting to pay for the failure, with the investigation as evidence.' },
              { doc: 'Warranty cost estimate', from: 'sales_service_mgr', to: 'fin_cost', what: 'Open cases with their likely cost in parts, labor and travel, so the right provision is booked at month end.' }
            ]
          }
        ]
      },

      {
        id: 'maintenance',
        name: 'Maintenance',
        purpose: 'Keeps machine tools, test loops, cranes and utilities running and plans repairs around production.',
        exec: 'coo',
        kind: 'factory',
        meetings: ['Daily breakdown review', 'Weekly maintenance planning', 'Shutdown planning meeting', 'Spare parts stock review'],
        roles: [
          { id: 'mnt_head', title: 'Head of Maintenance and Facilities', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing unplanned downtime hours by machine for the month',
            'Planning the summer shutdown with Production',
            'Approving a spindle rebuild quoted at {amt}',
            'Checking the preventive maintenance backlog: {count} overdue jobs',
            'Reviewing the compressed air energy bill with Finance'
          ] },
          { id: 'mnt_supervisor', title: 'Maintenance Supervisor', level: 'manager', sizes: [0, 0, 1], station: 'floor', reportsTo: 'mnt_head', tasks: [
            'Dispatching {name} to a hydraulic leak on press 3',
            'Issuing a lockout permit for work inside the machining cell',
            'Reviewing completed work orders for missing failure codes',
            'Covering the on-call rota for the weekend shift',
            'Checking contractor work on the overhead crane'
          ] },
          { id: 'mnt_planner', title: 'Maintenance Planner', level: 'senior', sizes: [0, 1, 2], station: 'desk', reportsTo: 'mnt_head', tasks: [
            'Planning work order WO-{n} with parts, tools and a time window',
            'Agreeing a four-hour stop on the five-axis machine with the scheduler',
            'Ordering a replacement ball screw from {co}',
            'Scheduling next week\'s preventive maintenance rounds',
            'Kitting spare parts for Saturday\'s lathe overhaul',
            'Closing {count} completed work orders in the maintenance system'
          ] },
          { id: 'mnt_reliability', title: 'Reliability Engineer', level: 'senior', sizes: [0, 0, 2], station: 'desk', reportsTo: 'mnt_head', tasks: [
            'Reviewing a rising vibration trend on the spindle of machine 7',
            'Writing a failure analysis for a gearbox that seized',
            'Deciding which {count} machines get vibration sensors next',
            'Updating the criticality ranking of the machine tools',
            'Tuning alert thresholds after two false alarms'
          ] },
          { id: 'mnt_tech', title: 'Maintenance Technician', level: 'staff', sizes: [1, 2, 7], station: 'floor', reportsTo: 'mnt_supervisor', tasks: [
            'Replacing a worn spindle bearing on a CNC lathe',
            'Doing the weekly lubrication round in the machining hall',
            'Tracing a coolant leak on work center 4',
            'Recording parts and hours used on work order WO-{n}',
            'Aligning a motor and pump on the test bench with a laser tool',
            'Checking the overhead crane hooks and slings'
          ] },
          { id: 'mnt_electrician', title: 'Industrial Electrician', level: 'staff', sizes: [0, 1, 3], station: 'floor', reportsTo: 'mnt_supervisor', tasks: [
            'Finding an intermittent fault in a machine control cabinet',
            'Replacing a failed servo drive on the five-axis machine',
            'Testing emergency stops on the assembly line',
            'Reading alarm history from a machine controller',
            'Checking thermal images of the main distribution board'
          ] },
          { id: 'mnt_apprentice', title: 'Maintenance Apprentice', level: 'intern', sizes: [0, 0, 2], station: 'floor', reportsTo: 'mnt_tech', tasks: [
            'Helping change filters on the compressed air system',
            'Learning to read a hydraulic circuit diagram',
            'Greasing conveyor bearings under supervision',
            'Fetching a seal kit from the spare parts crib'
          ] }
        ],
        workflows: [
          {
            id: 'pred_maint',
            name: 'Condition monitoring and failure prediction',
            trigger: 'Critical machines need a health check before a hidden fault stops the line.',
            manual: {
              steps: [
                'Walk the route with a vibration meter and a thermal camera, greasing bearings on the way',
                'Write readings on a route sheet and type them into a spreadsheet',
                'Compare each reading with last month by eye to spot a trend',
                'Decide which machines look worrying and raise a work order',
                'Negotiate a stop with Production once the fault is obvious'
              ],
              time: { value: 5, unit: 'h', per: 'weekly route' },
              pain: 'Periodic snapshots miss fast-developing faults, so bearings and spindles still fail without warning.'
            },
            ai: {
              summary: 'Sensors watch critical machines around the clock and AI flags developing faults. Engineers judge and plan the fix.',
              tools: ['Augury Machine Health', 'Siemens Senseye Predictive Maintenance', 'IBM Maximo Condition Insight'],
              steps: [
                { by: 'ai', text: 'Wireless sensors stream vibration, temperature and current from each critical machine' },
                { by: 'ai', text: 'Models detect a developing fault and name the likely component and urgency' },
                { by: 'ai', text: 'A work order is drafted with the diagnosis, parts and a suggested time window' },
                { by: 'human', text: 'Reliability engineer checks the diagnosis at the machine and sets the priority' },
                { by: 'human', text: 'Planner agrees the stop with Production before anything is taken apart' }
              ],
              time: { value: 1.5, unit: 'h', per: 'weekly route' }
            },
            saving: { pct: 70, perWeek: 'about 3.5 hours of rounds, and fewer surprise breakdowns' },
            basis: 'Estimate. Siemens reports pilots saving on average 25% of reactive maintenance time, and Augury cites a Forrester study with 15% lower maintenance spend per asset (both vendor-reported). The route time split is an assumption.',
            flows: [
              { doc: 'Vibration route sheet', from: 'mnt_tech', to: 'mnt_planner', what: 'Readings from the weekly round, with the machines that look worse than last time.' },
              { doc: 'Lubrication checklist', from: 'mnt_apprentice', to: 'mnt_tech', what: 'Bearings greased and filters changed on the round, with anything hot, noisy or leaking noted.' },
              { doc: 'Machine health alert', from: 'mnt_reliability', to: 'mnt_planner', what: 'Rising vibration on a spindle bearing, with the likely fault and how long it may last.' },
              { doc: 'Downtime window request', from: 'mnt_planner', to: 'prod_planner', what: 'Asks for a planned stop on a machine before the predicted failure.' },
              { doc: 'Predictive work order', from: 'mnt_planner', to: 'mnt_tech', what: 'Replace the named component in the agreed window, with parts and procedure.' },
              { doc: 'Failure analysis report', from: 'mnt_reliability', to: 'mnt_head', what: 'What failed, why, what it cost in downtime and how to prevent it.' }
            ]
          },
          {
            id: 'work_orders',
            name: 'Maintenance work order planning',
            trigger: 'A machine breaks down or a preventive maintenance job falls due.',
            manual: {
              steps: [
                'Take the breakdown call and write a work order from a few words of description',
                'Look through binders and old work orders for the machine history and manual',
                'Check the spare parts crib and order what is missing',
                'Assign a technician and agree a time window with Production',
                'Type the technician\'s handwritten notes, parts and hours into the system'
              ],
              time: { value: 40, unit: 'min', per: 'work order' },
              pain: 'Technicians lose much of the job looking for history, manuals and parts, and work orders close with no failure data.'
            },
            ai: {
              summary: 'An assistant plans the job from machine history and manuals and logs it by voice. Technicians do the repair.',
              tools: ['IBM Maximo Application Suite 9.2', 'Fiix CMMS (Rockwell Automation)', 'SAP Joule Maintenance Planner Agent'],
              steps: [
                { by: 'ai', text: 'Request is turned into a work order with failure code, priority and safety steps' },
                { by: 'ai', text: 'Machine history, manual pages and likely causes are attached to the job' },
                { by: 'ai', text: 'Spare parts are reserved and missing ones are requisitioned' },
                { by: 'human', text: 'Planner confirms the schedule and the stop with Production' },
                { by: 'human', text: 'Technician repairs, then dictates findings and confirms parts and hours used' }
              ],
              time: { value: 15, unit: 'min', per: 'work order' }
            },
            saving: { pct: 63, perWeek: 'about 5 hours per maintenance planner' },
            basis: 'Estimate. Based on the planning and paperwork steps automated. IBM describes Maximo 9.2 agents that create work orders and coordinate scheduling; Rockwell and Augury announced a link from Augury alerts to Fiix work orders in 2026. No audited times.',
            flows: [
              { doc: 'Breakdown notification', from: 'prod_supervisor', to: 'mnt_planner', what: 'Which machine, what symptom and whether production is stopped.' },
              { doc: 'Work order', from: 'mnt_planner', to: 'mnt_tech', what: 'The job, the machine, safety steps, parts and the planned time window.' },
              { doc: 'Lockout permit', from: 'mnt_supervisor', to: 'mnt_electrician', what: 'Confirms the machine is isolated and safe to work on, and who holds the lock.' },
              { doc: 'Parts crib slip', from: 'mnt_apprentice', to: 'mnt_planner', what: 'Seal kits and filters taken from the spare parts crib and the work order they were used for.' },
              { doc: 'Spare part requisition', from: 'mnt_planner', to: 'sc_buyer', what: 'A part not in the crib that must be bought, with the machine and the urgency.' },
              { doc: 'Completed work order', from: 'mnt_tech', to: 'mnt_planner', what: 'What was found and done, parts and hours used, and the failure code.' }
            ]
          }
        ]
      },

      {
        id: 'engineering',
        name: 'Engineering and R&D',
        purpose: 'Designs pump hydraulics, mechanics and drive firmware, and controls every drawing and parts list.',
        exec: 'cto',
        kind: 'engineering',
        meetings: ['Design review', 'Change control board', 'Drive firmware sprint planning', 'New product gate review'],
        roles: [
          { id: 'eng_head', title: 'VP of Engineering', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the gate checklist for the new wastewater pump range',
            'Deciding whether a special order needs a new impeller pattern',
            'Chairing the change control board with {count} open changes',
            'Agreeing test loop time for prototypes with Quality',
            'Reviewing engineering hours spent on customer specials'
          ] },
          { id: 'eng_mgr', title: 'Engineering Manager', level: 'manager', sizes: [0, 1, 3], reportsTo: 'eng_head', tasks: [
            'Assigning a rush engineering change to a design engineer',
            'Checking drawing release dates against the production schedule',
            'Approving engineering change order ECO-{n}',
            'Reviewing a design engineer\'s tolerance stack-up',
            'Estimating engineering hours for a special quote from {co}'
          ] },
          { id: 'eng_hydraulic', title: 'Senior Hydraulic Design Engineer', level: 'senior', sizes: [1, 1, 4], reportsTo: 'eng_mgr', tasks: [
            'Running a flow simulation on a trimmed impeller',
            'Checking a drawing package before release',
            'Calculating the suction head margin for a boiler feed duty',
            'Comparing test bench results with the predicted pump curve',
            'Sizing a special impeller for a duty point from {co}'
          ] },
          { id: 'eng_mfg', title: 'Manufacturing Engineer', level: 'senior', sizes: [0, 1, 4], reportsTo: 'eng_mgr', tasks: [
            'Writing the work instruction for a new seal arrangement',
            'Designing a fixture to hold a large casing on the machining center',
            'Reviewing a new drawing for machinability and assembly access',
            'Updating the routing and cycle times for part IM-{n}',
            'Investigating why line 2 takes {pct}% longer on one variant'
          ] },
          { id: 'eng_design', title: 'Mechanical Design Engineer', level: 'staff', sizes: [1, 2, 12], reportsTo: 'eng_mgr', tasks: [
            'Modeling a modified bearing housing in CAD',
            'Updating the bill of materials for pump variant PV-{n}',
            'Drawing a baseplate to fit a customer\'s existing foundation',
            'Checking which of {count} open orders use a part that is about to change',
            'Replacing an obsolete seal with an approved alternative',
            'Adding weld symbols and tolerances to a fabrication drawing'
          ] },
          { id: 'eng_firmware', title: 'Drive Firmware Engineer', level: 'staff', sizes: [1, 1, 6], reportsTo: 'eng_mgr', tasks: [
            'Fixing a pressure control loop that oscillates at low flow',
            'Writing a unit test for the dry-run protection function',
            'Reviewing a pull request from {name} on the fieldbus stack',
            'Flashing release candidate firmware onto a test drive',
            'Reproducing a fault reported from a drive at {co}'
          ] },
          { id: 'eng_doc', title: 'PLM and Document Control Specialist', level: 'staff', sizes: [0, 1, 2], reportsTo: 'eng_mgr', tasks: [
            'Releasing drawing revision C of casing CA-{n} in the PLM system',
            'Checking that an engineering change has every approval',
            'Sending an engineering change notice to Production and Purchasing',
            'Withdrawing superseded drawings from the shop floor terminals',
            'Fixing a part number that exists twice in the item master'
          ] }
        ],
        workflows: [
          {
            id: 'eco',
            name: 'Engineering change orders',
            trigger: 'A defect, a cost saving, an obsolete part or a customer request means a released design must change.',
            manual: {
              steps: [
                'Describe the problem and the proposed change on the request form',
                'Search PLM and ERP for every assembly, order and stock item that uses the part',
                'Revise the models, drawings and bill of materials',
                'Collect sign-offs from Quality, Production, Purchasing and Service by email',
                'Release the change and tell every team what happens to old stock and open orders'
              ],
              time: { value: 8, unit: 'h', per: 'change' },
              pain: 'Finding everything a change touches takes days, and a missed order or stock item gets built to the old drawing.'
            },
            ai: {
              summary: 'An agent gathers the affected items and drafts the change. Engineers decide the design and the board approves.',
              tools: ['PTC Arena Change Agent', 'PTC Windchill AI Assistant', 'Siemens Teamcenter Copilot'],
              steps: [
                { by: 'ai', text: 'Affected assemblies, open orders, stock and documents are found across PLM and ERP' },
                { by: 'ai', text: 'Draft change order is assembled with the impact list and gaps flagged' },
                { by: 'ai', text: 'Each approver receives a summary of what changes in their own area' },
                { by: 'human', text: 'Design engineer makes and checks the actual design change' },
                { by: 'human', text: 'Change control board approves and decides what happens to old stock' }
              ],
              time: { value: 3.5, unit: 'h', per: 'change' }
            },
            saving: { pct: 56, perWeek: 'about 4 hours per design engineer' },
            basis: 'Estimate. PTC says its Arena Change Agent gathers related records into a draft change and flags gaps for human review, with no published time savings. Based on the search, drafting and routing steps; design work stays manual.',
            flows: [
              { doc: 'Engineering change request', from: 'eng_mfg', to: 'eng_design', what: 'A problem found in machining or assembly and the change that would fix it.' },
              { doc: 'Change impact analysis', from: 'eng_design', to: 'eng_mgr', what: 'Every assembly, open order and stock item affected, with cost and timing.' },
              { doc: 'Change board decision', from: 'eng_head', to: 'eng_mgr', what: 'Approves, rejects or sends back a change, and rules on old stock and open orders.' },
              { doc: 'Engineering change order', from: 'eng_mgr', to: 'eng_doc', what: 'The approved change with revised drawings and bill of materials, ready for release.' },
              { doc: 'Engineering change notice', from: 'eng_doc', to: 'prod_planner', what: 'Tells Production from which order the new revision applies.' },
              { doc: 'Revised drawing', from: 'sc_buyer_sr', to: 'sh_supplier', what: 'New revision of a casting drawing with the changed dimension marked.' },
              { doc: 'Work instruction update', from: 'eng_mfg', to: 'prod_lead', what: 'The changed build step and from which serial number it applies.' }
            ]
          },
          {
            id: 'design_review',
            name: 'Drawing and bill of materials review',
            trigger: 'A design engineer finishes the models, drawings and parts list for a new or special pump.',
            manual: {
              steps: [
                'Open every drawing and check dimensions, tolerances and notes one by one',
                'Compare the parts list on the drawing with the bill of materials in the ERP',
                'Check standards, materials and surface finishes against the design rules',
                'Mark up errors and questions and send them back to the designer',
                'Repeat the review after corrections, then release'
              ],
              time: { value: 5, unit: 'h', per: 'drawing package' },
              pain: 'Senior engineers spend their review time on missing tolerances and typos instead of on the design itself.'
            },
            ai: {
              summary: 'AI runs the first-pass checks on drawings and parts lists. Senior engineers review function, risk and cost.',
              tools: ['CoLab AutoReview', 'PTC Creo AI Assistant', 'Siemens Designcenter with Copilot'],
              steps: [
                { by: 'ai', text: 'Drawings are checked for missing dimensions, tolerances, notes and standards' },
                { by: 'ai', text: 'Parts list is compared with the bill of materials and mismatches are marked' },
                { by: 'ai', text: 'Findings appear as markups on the drawing, each tracked as a review issue' },
                { by: 'human', text: 'Senior engineer reviews hydraulics, strength, safety and cost; new impellers go on the test loop' },
                { by: 'human', text: 'Manufacturing engineer confirms the part can be machined and assembled' }
              ],
              time: { value: 2, unit: 'h', per: 'drawing package' }
            },
            saving: { pct: 60, perWeek: 'about 6 hours per senior engineer who reviews drawings' },
            basis: 'Estimate. Siemens reports AI-automated drawings cut time to a review-ready drawing by 60 to 80% (vendor-reported). CoLab AutoReview covers first-pass tolerance, dimension and parts-list checks. Senior review time is kept in full.',
            flows: [
              { doc: 'Drawing package', from: 'eng_design', to: 'eng_hydraulic', what: 'Models, drawings and parts list for a new pump variant, for checking.' },
              { doc: 'Review markup', from: 'eng_hydraulic', to: 'eng_design', what: 'Errors and questions marked on the drawings, to fix before release.' },
              { doc: 'Manufacturability feedback', from: 'eng_mfg', to: 'eng_design', what: 'Features that are hard to machine or assemble, with a suggested alternative.' },
              { doc: 'Hydraulic test results', from: 'eng_hydraulic', to: 'cto', what: 'Measured flow, head and efficiency of a new impeller against the design target, before the drawings are released.' },
              { doc: 'Engineering bill of materials', from: 'eng_design', to: 'eng_doc', what: 'Every part and quantity in the pump as designed, for release to the ERP.' },
              { doc: 'Released drawing', from: 'eng_doc', to: 'sc_buyer_sr', what: 'The approved drawing a supplier quotes and manufactures to.' },
              { doc: 'Technical file for type approval', from: 'eng_mgr', to: 'sh_auditor', what: 'Design calculations and test results behind an explosion safety approval.' }
            ]
          }
        ]
      },

      {
        id: 'supply_chain',
        name: 'Supply Chain and Procurement',
        purpose: 'Forecasts demand, plans materials and buys castings, motors, seals and bearings at the right price and time.',
        exec: 'coo',
        kind: 'office',
        meetings: ['Monthly S&OP meeting', 'Weekly shortage meeting', 'Supplier business review', 'Sourcing board'],
        roles: [
          { id: 'sc_head', title: 'Director of Supply Chain', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing supplier on-time delivery: {pct}% of lines late this month',
            'Preparing the demand and supply plan for the monthly S&OP meeting',
            'Deciding whether to dual-source the large pump casings',
            'Reviewing inventory turns against the working capital target',
            'Escalating a foundry capacity problem to the COO'
          ] },
          { id: 'sc_mgr', title: 'Procurement Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'sc_head', tasks: [
            'Approving purchase order PU-{n} above the buyer limit',
            'Negotiating annual prices with a bearing supplier',
            'Reviewing savings against the purchasing budget',
            'Coaching a buyer before a price negotiation',
            'Checking contract terms on a new frame agreement with {co}'
          ] },
          { id: 'sc_buyer_sr', title: 'Strategic Buyer', level: 'senior', sizes: [0, 1, 3], reportsTo: 'sc_mgr', tasks: [
            'Comparing foundry quotes for a new duplex steel casing',
            'Negotiating a {pct}% price reduction on shaft seals',
            'Visiting {co} to qualify a second source for castings',
            'Building a should-cost model for a machined shaft',
            'Reviewing a supplier\'s capacity for next year\'s forecast'
          ] },
          { id: 'sc_demand', title: 'Demand Planning Lead', level: 'senior', sizes: [0, 1, 2], reportsTo: 'sc_head', tasks: [
            'Cleaning last month\'s order history of one-off project orders',
            'Updating the statistical forecast for the standard pump ranges',
            'Collecting sales input on {count} large utility projects',
            'Reviewing forecast accuracy by product family',
            'Preparing demand scenarios for the S&OP meeting'
          ] },
          { id: 'sc_buyer', title: 'Buyer', level: 'staff', sizes: [1, 2, 6], reportsTo: 'sc_mgr', tasks: [
            'Sending a request for quotation for {count} impeller castings',
            'Converting purchase requisitions into purchase order PU-{n}',
            'Chasing {co} for an overdue order confirmation',
            'Expediting a late delivery of motor terminal boxes',
            'Updating a confirmed delivery date in the ERP',
            'Clearing an invoice price query from Accounts Payable'
          ] },
          { id: 'sc_material', title: 'Materials Planner', level: 'staff', sizes: [0, 1, 5], reportsTo: 'sc_demand', tasks: [
            'Reviewing the shortage list for next week\'s assembly orders',
            'Raising purchase requisitions from the material requirements run',
            'Adjusting safety stock for {count} bearing sizes with long lead times',
            'Checking whether a late casting delays order SO-{n}',
            'Rescheduling a call-off of motors to match the new plan'
          ] },
          { id: 'sc_intern', title: 'Supply Chain Intern', level: 'intern', sizes: [0, 0, 1], reportsTo: 'sc_buyer_sr', tasks: [
            'Updating supplier contact details in the vendor master',
            'Collecting quotes into a comparison spreadsheet',
            'Filing signed supplier agreements',
            'Tracking {count} open order confirmations for a buyer'
          ] }
        ],
        workflows: [
          {
            id: 'rfq_po',
            name: 'Supplier quotes and purchase orders',
            trigger: 'A requisition arrives for parts with no valid price, or a supply contract comes up for renewal.',
            manual: {
              steps: [
                'Collect the drawing, specification and quantities for the request',
                'Email the request for quotation to three to five suppliers and chase replies',
                'Copy prices, tooling costs and lead times from each quote into a spreadsheet',
                'Compare offers, negotiate by phone and pick a supplier',
                'Key the purchase order into the ERP and send it for approval'
              ],
              time: { value: 3, unit: 'h', per: 'sourcing event' },
              pain: 'Buyers spend the week copying quotes and chasing replies, so most small buys are never negotiated at all.'
            },
            ai: {
              summary: 'Agents run the request for quotation, compare the offers and draft the order. Buyers choose supplier and terms.',
              tools: ['SAP Ariba with Joule agents', 'Keelvar', 'Fairmarkit', 'Pactum'],
              steps: [
                { by: 'ai', text: 'Request for quotation is built from the requisition and drawing and sent out' },
                { by: 'ai', text: 'Replies are chased and quotes in any format are laid out side by side' },
                { by: 'ai', text: 'Low-value buys are negotiated within limits the buyer has set' },
                { by: 'human', text: 'Buyer picks the supplier, weighing quality history, capacity and risk' },
                { by: 'human', text: 'Manager approves orders above the limit and every new supplier' }
              ],
              time: { value: 1, unit: 'h', per: 'sourcing event' }
            },
            saving: { pct: 67, perWeek: 'about 8 hours per buyer' },
            basis: 'Estimate. A 2026 SupplyChainBrain article expects agents to handle 60 to 70% of transactional procurement work, but we found no audited cycle times for these tools. Based on the share of steps automated.',
            flows: [
              { doc: 'Purchase requisition', from: 'sc_material', to: 'sc_buyer', what: 'What is needed, how many and by when, from the material requirements run.' },
              { doc: 'Request for quotation', from: 'sc_buyer', to: 'sh_supplier', what: 'Drawing, quantity and delivery date a supplier is asked to price.' },
              { doc: 'Supplier quote', from: 'sh_supplier', to: 'sc_buyer', what: 'Unit price, tooling cost, lead time and validity of the offer.' },
              { doc: 'Quote comparison', from: 'sc_buyer', to: 'sc_buyer_sr', what: 'The offers side by side with a recommended supplier.' },
              { doc: 'New supplier approval', from: 'sc_mgr', to: 'sc_buyer', what: 'Confirms that a supplier may get a first order, after the quality, finance and contract checks.' },
              { doc: 'Purchase order approval', from: 'sc_buyer', to: 'sc_head', what: 'An order above the buyer limit, with the comparison attached.' },
              { doc: 'Purchase order', from: 'sc_buyer', to: 'sh_supplier', what: 'The binding order: part, drawing revision, quantity, price and delivery date.' }
            ]
          },
          {
            id: 'po_expedite',
            name: 'Order confirmations and expediting',
            trigger: 'A purchase order has been sent, or a confirmed delivery date is coming close.',
            manual: {
              steps: [
                'Open each supplier email or PDF and find the matching purchase order line',
                'Type the confirmed date, quantity and price into the ERP',
                'Run the list of unconfirmed and overdue lines and email reminders',
                'Phone suppliers about late deliveries and escalate those that threaten a customer order',
                'Tell planners which production orders are at risk'
              ],
              time: { value: 12, unit: 'min', per: 'order line' },
              pain: 'With hundreds of open lines, nobody notices a slipped date until the part is missing at the line.'
            },
            ai: {
              summary: 'An agent reads supplier replies, updates the order and chases the silent ones. Buyers handle the real problems.',
              tools: ['Dynamics 365 Supplier Communications Agent', 'SAP Ariba with Joule agents', 'Claude Sonnet 5.6 for supplier email reading'],
              steps: [
                { by: 'ai', text: 'Supplier emails and attachments are read and matched to the purchase order line' },
                { by: 'ai', text: 'Confirmed dates and quantities are updated and changes are flagged with their impact' },
                { by: 'ai', text: 'Reminders go out automatically for unconfirmed and overdue lines' },
                { by: 'human', text: 'Buyer accepts or rejects changes to price and date' },
                { by: 'human', text: 'Buyer calls the supplier when a delay threatens a customer order' }
              ],
              time: { value: 3, unit: 'min', per: 'order line' }
            },
            saving: { pct: 75, perWeek: 'about 6 hours per buyer' },
            basis: 'Estimate. Microsoft describes its agent reading supplier emails, updating purchase orders and mapping downstream impact; parts are still labeled preview and no times are published. Assumes most lines need no buyer action.',
            flows: [
              { doc: 'Order confirmation', from: 'sh_supplier', to: 'sc_buyer', what: 'The supplier accepts the order and commits to a date, quantity and price.' },
              { doc: 'Open confirmations list', from: 'sc_intern', to: 'sc_buyer', what: 'Order lines without a confirmed date, by supplier and age, so the buyer knows whom to chase first.' },
              { doc: 'Delivery reminder', from: 'sc_buyer', to: 'sh_supplier', what: 'Asks for a confirmation or a new date on an overdue order line.' },
              { doc: 'Late delivery notice', from: 'sc_buyer', to: 'prod_planner', what: 'A part that will arrive late and the production orders it affects.' },
              { doc: 'Supplier delay escalation', from: 'sc_buyer', to: 'sc_mgr', what: 'A late casting that threatens a customer order, with the answers so far, for the manager to call the foundry.' },
              { doc: 'Updated delivery schedule', from: 'sc_buyer', to: 'sc_material', what: 'New confirmed dates for open purchase order lines.' },
              { doc: 'Expected receipts list', from: 'sc_material', to: 'wh_receiver', what: 'What should arrive at the dock this week, by supplier and order.' }
            ]
          },
          {
            id: 'demand_forecast',
            name: 'Demand forecast and monthly S&OP',
            trigger: 'The monthly planning cycle opens with a new month of orders and quotes.',
            manual: {
              steps: [
                'Export order history from the ERP and remove one-off project orders',
                'Build the forecast by product family in a spreadsheet',
                'Collect and reconcile input from sales managers and distributors',
                'Check the plan against machine capacity and supplier lead times',
                'Prepare the slides and scenarios for the S&OP meeting'
              ],
              time: { value: 16, unit: 'h', per: 'monthly cycle' },
              pain: 'By the time the spreadsheet is reconciled the plan is weeks old, and nobody trusts the numbers.'
            },
            ai: {
              summary: 'AI produces the baseline forecast and flags exceptions. Planners add market knowledge and leaders decide.',
              tools: ['Kinaxis Maestro', 'SAP Integrated Business Planning', 'o9 Digital Brain', 'Blue Yonder Demand Planning'],
              steps: [
                { by: 'ai', text: 'Baseline forecast is produced per product family from orders, quotes and seasonality' },
                { by: 'ai', text: 'Outliers, forecast bias and items that need review are flagged' },
                { by: 'ai', text: 'Capacity and supply scenarios are simulated in minutes' },
                { by: 'human', text: 'Planner adjusts for tenders, launches and what customers are saying' },
                { by: 'human', text: 'Sales, operations and finance leaders agree one plan in the S&OP meeting' }
              ],
              time: { value: 7, unit: 'h', per: 'monthly cycle' }
            },
            saving: { pct: 56, perWeek: 'about 2 hours per demand planner, averaged over the month' },
            basis: 'Estimate. We found no independent accuracy or productivity figures for these planning tools, and reviewers note that agents acting without planner sign-off are mostly announcements. Based on the data and baseline steps automated.',
            flows: [
              { doc: 'Distributor forecast', from: 'sh_distributor', to: 'sc_demand', what: 'Expected stock orders by pump range for the next six months.' },
              { doc: 'Sales forecast input', from: 'sales_mgr', to: 'sc_demand', what: 'Large projects and tenders with their value, timing and chance of winning.' },
              { doc: 'Rough-cut capacity check', from: 'prod_planner', to: 'sc_demand', what: 'Whether machining and assembly hours can cover the demand plan.' },
              { doc: 'Consensus demand plan', from: 'sc_demand', to: 'sc_head', what: 'The agreed forecast by product family and month.' },
              { doc: 'S&OP decision pack', from: 'sc_head', to: 'coo', what: 'Demand, supply, inventory and the decisions leadership must take.' },
              { doc: 'Supplier forecast', from: 'sc_material', to: 'sh_supplier', what: 'Rolling twelve-month forecast of casting needs, so the foundry can plan capacity.' }
            ]
          }
        ]
      },

      {
        id: 'sales_service',
        name: 'Sales and Service',
        purpose: 'Turns customer duties into configured quotes and orders, then keeps installed pumps running with parts and service.',
        exec: 'cco',
        kind: 'office',
        meetings: ['Weekly pipeline review', 'Special quote review', 'Service dispatch stand-up', 'Key account review'],
        roles: [
          { id: 'sales_head', title: 'VP of Sales and Service', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the quarter\'s forecast with the regional managers',
            'Deciding the final price on a {bigamt} utility tender',
            'Reviewing win and loss reasons on last month\'s quotes',
            'Checking service contract revenue against plan',
            'Meeting a distributor about next year\'s stock targets'
          ] },
          { id: 'sales_mgr', title: 'Regional Sales Manager', level: 'manager', sizes: [0, 1, 3], reportsTo: 'sales_head', tasks: [
            'Visiting a chemical plant to discuss a pump replacement program',
            'Approving a {pct}% discount on quote QT-{n}',
            'Updating the chance of winning on {count} open opportunities',
            'Coaching an application engineer before a customer meeting',
            'Preparing forecast input for the S&OP meeting'
          ] },
          { id: 'sales_service_mgr', title: 'Service Manager', level: 'manager', sizes: [0, 0, 1], reportsTo: 'sales_head', tasks: [
            'Assigning technicians to next week\'s commissioning jobs',
            'Reviewing the first-time fix rate for the month',
            'Deciding whether a seal failure is covered by warranty',
            'Quoting a five-year service contract for {co}',
            'Checking van stock of fast-moving spare parts'
          ] },
          { id: 'sales_app', title: 'Application Engineer', level: 'senior', sizes: [1, 2, 6], reportsTo: 'sales_mgr', tasks: [
            'Selecting a pump for 250 cubic meters per hour at 40 meters of head',
            'Configuring materials, seal and drive for quote QT-{n}',
            'Checking a customer specification of {count} pages for deviations',
            'Asking Engineering whether a special impeller trim is possible',
            'Calculating the energy saved by adding a variable speed drive',
            'Explaining a deviation list to a consulting engineer'
          ] },
          { id: 'sales_inside', title: 'Inside Sales Representative', level: 'staff', sizes: [1, 2, 7], reportsTo: 'sales_mgr', tasks: [
            'Entering a customer purchase order as sales order SO-{n}',
            'Sending an order acknowledgment with the confirmed ship week',
            'Checking a purchase order against quote QT-{n} line by line',
            'Answering a distributor who asks where order SO-{n} is',
            'Requesting a credit check on new customer {co}',
            'Updating a delivery address after a customer change request'
          ] },
          { id: 'sales_fst', title: 'Field Service Technician', level: 'staff', sizes: [0, 1, 10], station: 'floor', reportsTo: 'sales_service_mgr', tasks: [
            'Commissioning a pump and drive at a water treatment plant',
            'Replacing a shaft seal at a customer site',
            'Aligning a pump and motor after installation',
            'Reading the fault history of a drive at {co}',
            'Writing the service report for job SV-{n}',
            'Checking vibration on a pump the customer says is noisy'
          ] },
          { id: 'sales_parts', title: 'Service and Spare Parts Coordinator', level: 'staff', sizes: [0, 1, 5], reportsTo: 'sales_service_mgr', tasks: [
            'Identifying the right impeller from a nameplate photo and serial number',
            'Quoting {count} spare part lines for a pump overhaul',
            'Opening service ticket SV-{n} for a leaking pump',
            'Checking stock and lead time for a wear ring set',
            'Booking a technician visit for {time} on Thursday',
            'Calling {name} back about a warranty decision'
          ] }
        ],
        workflows: [
          {
            id: 'cpq_quote',
            name: 'Quotes for configured pumps and drives',
            trigger: 'A customer or consultant sends an inquiry with a duty point and a technical specification.',
            manual: {
              steps: [
                'Read the inquiry and the specification, which can run to dozens of pages',
                'Select pump size, impeller, materials, seal and drive from curve books and catalogs',
                'Ask Engineering by email whether special requirements are feasible',
                'Build the price in a spreadsheet from price lists, surcharges and discounts',
                'Write the quotation with datasheet, curve and a list of deviations',
                'Get discount approval and send it to the customer'
              ],
              time: { value: 4, unit: 'h', per: 'quote' },
              pain: 'Quotes take days, depend on a few experts and still contain configurations that cannot be built.'
            },
            ai: {
              summary: 'A rules-based configurator with AI reads the inquiry and proposes a valid selection and price. Engineers check specials.',
              tools: ['Tacton CPQ', 'Infor CPQ', 'SAP CPQ', 'Salesforce Agentforce Revenue Management'],
              steps: [
                { by: 'ai', text: 'Specification is read and the requirements and deviations are listed' },
                { by: 'ai', text: 'Valid pump, material, seal and drive options are proposed within the product rules' },
                { by: 'ai', text: 'Price, datasheet, curve and quotation document are generated' },
                { by: 'human', text: 'Application engineer checks the selection and judges special requirements' },
                { by: 'human', text: 'Sales manager approves discounts and terms; frame agreements go up to the commercial officer' }
              ],
              time: { value: 1.25, unit: 'h', per: 'quote' }
            },
            saving: { pct: 69, perWeek: 'about 11 hours per application engineer' },
            basis: 'Estimate. Tacton and Infor shipped AI-assisted configuration and quoting in 2026, but we found no verified quote turnaround figures. Based on the share of steps automated; special designs still need engineering review.',
            flows: [
              { doc: 'Customer inquiry', from: 'sh_customer', to: 'sales_inside', what: 'Duty point, liquid, site conditions and the technical specification to quote against.' },
              { doc: 'Quote request', from: 'sales_inside', to: 'sales_app', what: 'The logged inquiry with customer history and the requested reply date.' },
              { doc: 'Special design request', from: 'sales_app', to: 'eng_hydraulic', what: 'Asks whether a duty or material outside the standard range can be built.' },
              { doc: 'Discount approval request', from: 'sales_app', to: 'sales_mgr', what: 'A price below the standard discount, with the margin and the reason.' },
              { doc: 'Large quote approval', from: 'sales_mgr', to: 'sales_head', what: 'A quote above the regional limit, with margin, risks and delivery commitments.' },
              { doc: 'Frame agreement approval', from: 'cco', to: 'sales_head', what: 'Confirms the discount and terms the company accepts on a multi-year agreement with a water utility.' },
              { doc: 'Quotation', from: 'sales_app', to: 'sh_customer', what: 'Selected pump and drive, price, delivery time, datasheet and deviations.' }
            ]
          },
          {
            id: 'order_entry',
            name: 'Sales order entry from customer purchase orders',
            trigger: 'A customer or distributor emails a purchase order, usually as a PDF.',
            manual: {
              steps: [
                'Open the email and the attached purchase order',
                'Find the customer and the matching quote in the ERP',
                'Retype part numbers, options, quantities, prices and delivery terms',
                'Check every line against the quote and the price list',
                'Ask Production for a ship date, send the acknowledgment and book the start-up on site'
              ],
              time: { value: 25, unit: 'min', per: 'order' },
              pain: 'Rekeying errors on options and prices surface weeks later, as the wrong pump on the test bench.'
            },
            ai: {
              summary: 'AI reads the purchase order, matches it to the quote and creates the sales order. People handle the mismatches.',
              tools: ['Conexiom', 'Esker Order Management', 'SAP S/4HANA with Joule', 'Oracle Order Management AI agents'],
              steps: [
                { by: 'ai', text: 'Purchase order is read from the email, whatever the layout or language' },
                { by: 'ai', text: 'Lines are matched to the quote, the item master and the customer price list' },
                { by: 'ai', text: 'Clean orders are created in the ERP and the acknowledgment is drafted' },
                { by: 'human', text: 'Inside sales resolves mismatches in price, options or terms with the customer' },
                { by: 'human', text: 'Application engineer checks orders for configured or special pumps' }
              ],
              time: { value: 6, unit: 'min', per: 'order' }
            },
            saving: { pct: 76, perWeek: 'about 9 hours per inside sales representative' },
            basis: 'Estimate. Conexiom reports up to 80% fewer manual touches per order and Esker 92% less manual entry (both vendor-reported), discounted here for the technical check on configured pumps.',
            flows: [
              { doc: 'Customer purchase order', from: 'sh_customer', to: 'sales_inside', what: 'The customer\'s binding order: items, options, prices and delivery terms.' },
              { doc: 'Distributor stock order', from: 'sh_distributor', to: 'sales_inside', what: 'A batch of standard pumps and spare parts to refill regional stock.' },
              { doc: 'Technical order check', from: 'sales_inside', to: 'sales_app', what: 'Asks an engineer to confirm that the ordered configuration matches the quote.' },
              { doc: 'Credit check request', from: 'sales_inside', to: 'fin_ar', what: 'Asks whether a new or overdue customer may be supplied on open terms.' },
              { doc: 'Sales order', from: 'sales_inside', to: 'prod_planner', what: 'What to build, for whom and by when: the trigger for planning and purchasing.' },
              { doc: 'Order acknowledgment', from: 'sales_inside', to: 'sh_customer', what: 'Confirms items, price and the promised ship week.' },
              { doc: 'Commissioning schedule', from: 'sales_service_mgr', to: 'sales_fst', what: 'Which technician starts up which new pump on site, with the ship week and the customer contact.' }
            ]
          },
          {
            id: 'service_parts',
            name: 'Service tickets and spare parts',
            trigger: 'A customer reports a pump or drive problem, or asks for spare parts.',
            manual: {
              steps: [
                'Take the call or email and ask for the serial number and symptoms',
                'Look up the as-built parts list, drawings and service history',
                'Work out the likely fault and the parts needed, often by asking a senior technician',
                'Check stock, write the parts quote and book a technician',
                'Type the handwritten service report into the system after the visit'
              ],
              time: { value: 50, unit: 'min', per: 'ticket' },
              pain: 'Finding the right part for a twenty-year-old pump depends on a few people, and a wrong part means a second visit.'
            },
            ai: {
              summary: 'An agent identifies the unit, suggests the fault and parts and prepares the visit. Technicians diagnose and repair.',
              tools: ['PTC ServiceMax AI', 'PTC Servigistics', 'Salesforce Agentforce for Field Service', 'Aquant'],
              steps: [
                { by: 'ai', text: 'Unit is identified from serial number or nameplate photo, with its as-built parts list' },
                { by: 'ai', text: 'Likely causes and the parts to bring are suggested from manuals and past repairs' },
                { by: 'ai', text: 'Stock is checked, and the parts quote and technician visit are prepared' },
                { by: 'human', text: 'Coordinator confirms warranty status, price and visit with the customer' },
                { by: 'human', text: 'Technician diagnoses on site, repairs and approves the drafted service report' }
              ],
              time: { value: 20, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 60, perWeek: 'about 10 hours per service coordinator' },
            basis: 'Estimate. Salesforce reports a customer cutting replacement part costs by 10% with its field service agents (vendor-reported). PTC published no first-time-fix figures for its December 2026 release. Based on lookup and paperwork steps.',
            flows: [
              { doc: 'Service request', from: 'sh_customer', to: 'sales_parts', what: 'A pump that leaks, vibrates or trips, with its serial number and photos.' },
              { doc: 'Spare parts quote', from: 'sales_parts', to: 'sh_customer', what: 'Price and delivery time for the parts that fit this exact pump.' },
              { doc: 'Service ticket', from: 'sales_parts', to: 'sales_fst', what: 'The job: site, unit, symptoms, likely fault and parts to bring.' },
              { doc: 'Spare parts order', from: 'sales_parts', to: 'wh_picker', what: 'Parts to pick and ship today for a service job or a customer.' },
              { doc: 'Field service report', from: 'sales_fst', to: 'sales_parts', what: 'What was found and done on site, parts used and hours worked, for billing.' },
              { doc: 'Drive fault log', from: 'sales_fst', to: 'eng_firmware', what: 'Fault history downloaded from a drive that keeps tripping on site, for analysis.' },
              { doc: 'Warranty claim', from: 'sales_parts', to: 'qa_engineer', what: 'A failure inside the warranty period that Quality must investigate.' }
            ]
          }
        ]
      },

      {
        id: 'finance_hr',
        name: 'Finance and HR',
        purpose: 'Pays suppliers, bills customers, tracks what each pump really costs and hires and pays the workforce.',
        exec: 'cfo',
        kind: 'office',
        meetings: ['Month-end close review', 'Weekly cash and payment run', 'Standard cost review', 'Headcount and hiring review'],
        roles: [
          { id: 'fin_head', title: 'Financial Controller', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing the month-end close checklist on working day 3',
            'Explaining a material price variance of {amt} to the CFO',
            'Approving the weekly payment proposal for {count} suppliers',
            'Preparing the cash forecast for the next 13 weeks',
            'Reviewing stock count differences with the warehouse'
          ] },
          { id: 'fin_hr_mgr', title: 'HR Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'fin_head', tasks: [
            'Planning the hiring of {count} assemblers for the second shift',
            'Meeting employee representatives about the new shift model',
            'Reviewing absence rates by department',
            'Approving an offer for a CNC machinist',
            'Updating the safety training matrix with the EHS manager'
          ] },
          { id: 'fin_cost', title: 'Cost Accountant', level: 'senior', sizes: [0, 1, 2], reportsTo: 'fin_head', tasks: [
            'Updating the standard cost of a pump after a casting price rise',
            'Analyzing production variances on order SO-{n}',
            'Valuing work in progress for the month-end close',
            'Calculating the scrap cost of the machining cell',
            'Checking the margin on a quote for a special pump'
          ] },
          { id: 'fin_ap', title: 'Accounts Payable Specialist', level: 'staff', sizes: [1, 1, 4], reportsTo: 'fin_head', tasks: [
            'Matching invoice IN-{n} to its purchase order and goods receipt',
            'Querying a price difference of {amt} with the buyer',
            'Posting a freight invoice to the right cost center',
            'Preparing the payment proposal for Thursday\'s run',
            'Answering {name} at {co}, who asks when an invoice will be paid',
            'Checking a new supplier\'s bank details by callback'
          ] },
          { id: 'fin_ar', title: 'Credit and Billing Specialist', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_head', tasks: [
            'Invoicing shipped order SO-{n}',
            'Chasing {co} for a payment that is {count} days overdue',
            'Checking the credit limit before a large order is released',
            'Matching an incoming payment to three open invoices',
            'Issuing a credit note for a returned spare part'
          ] },
          { id: 'fin_hr', title: 'HR Generalist and Recruiter', level: 'staff', sizes: [0, 1, 3], reportsTo: 'fin_hr_mgr', tasks: [
            'Screening {count} applications for a pump assembler vacancy',
            'Scheduling a trial shift for a machinist candidate at {time}',
            'Preparing the employment contract for {name}, who starts on Monday',
            'Booking forklift license training for two warehouse hires',
            'Answering an employee question about shift allowances'
          ] },
          { id: 'fin_payroll', title: 'Payroll and Time Administrator', level: 'staff', sizes: [0, 0, 3], reportsTo: 'fin_hr_mgr', tasks: [
            'Checking clocked hours against the shift plan',
            'Calculating overtime and night shift premiums',
            'Correcting a missed clock-in for {name}',
            'Running the monthly payroll for the hourly workforce',
            'Sending the payroll journal to accounting'
          ] }
        ],
        workflows: [
          {
            id: 'three_way_match',
            name: 'Supplier invoice three-way match',
            trigger: 'A supplier invoice arrives by email, portal or post.',
            manual: {
              steps: [
                'Open the invoice and key supplier, amounts and line items into the ERP',
                'Find the purchase order and compare price and quantity line by line',
                'Find the goods receipt and check that the parts actually arrived',
                'Email the buyer or the warehouse about every difference and wait',
                'Code freight and other charges, then release the invoice for payment'
              ],
              time: { value: 12, unit: 'min', per: 'invoice' },
              pain: 'Most invoices are fine but all get the same effort, and the disputed ones miss their payment terms.'
            },
            ai: {
              summary: 'AI reads the invoice and matches it to the order and the receipt. People see only the ones that do not match.',
              tools: ['Vic.ai', 'Stampli', 'Tipalti', 'SAP S/4HANA with Joule'],
              steps: [
                { by: 'ai', text: 'Invoice is read and coded, whatever the layout' },
                { by: 'ai', text: 'Each line is matched to the purchase order and goods receipt within set tolerances' },
                { by: 'ai', text: 'Matching invoices are posted and queued for payment without a touch' },
                { by: 'human', text: 'Accounts payable resolves price and quantity differences with the buyer' },
                { by: 'human', text: 'Controller approves the payment run and any change of bank details' }
              ],
              time: { value: 3, unit: 'min', per: 'invoice' }
            },
            saving: { pct: 75, perWeek: 'about 12 hours per accounts payable specialist' },
            basis: 'Estimate. Assumes about 70% of invoices match the order and receipt within tolerance and post untouched, a common target for accounts payable automation. No vendor figure is used. Exceptions keep most of their manual time.',
            flows: [
              { doc: 'Supplier record update', from: 'sc_intern', to: 'fin_ap', what: 'New address and contact details of a supplier, to confirm before its next invoice is paid.' },
              { doc: 'Supplier invoice', from: 'sh_supplier', to: 'fin_ap', what: 'The supplier\'s bill for delivered parts, quoting the purchase order number.' },
              { doc: 'Goods receipt note', from: 'wh_receiver', to: 'fin_ap', what: 'Confirms what was actually received, so the supplier invoice can be matched.' },
              { doc: 'Price variance query', from: 'fin_ap', to: 'sc_buyer', what: 'An invoice price that differs from the purchase order, for the buyer to clear.' },
              { doc: 'Payment proposal', from: 'fin_ap', to: 'fin_head', what: 'Invoices due this week, with amounts and suppliers, for approval.' },
              { doc: 'Payment file', from: 'fin_head', to: 'sh_bank', what: 'The approved batch of supplier payments for the bank to execute.' }
            ]
          },
          {
            id: 'month_close',
            name: 'Month-end close and cost variances',
            trigger: 'The month ends and the books must be closed within five working days.',
            manual: {
              steps: [
                'Reconcile bank, supplier and customer accounts in spreadsheets',
                'Value stock and work in progress, post payroll and accrue goods received but not invoiced',
                'Calculate purchase price and production variances against standard cost',
                'Investigate large variances order by order with Production and Purchasing',
                'Write the variance commentary and assemble the management accounts'
              ],
              time: { value: 60, unit: 'h', per: 'month-end close' },
              pain: 'The close is spent ticking and tying numbers, so the reason margin moved arrives too late to act on.'
            },
            ai: {
              summary: 'AI reconciles accounts, proposes accruals and drafts variance commentary. Accountants review, judge and sign off.',
              tools: ['BlackLine', 'FloQast', 'Pigment', 'Microsoft 365 Copilot'],
              steps: [
                { by: 'ai', text: 'Bank and subledger transactions are matched and open items are listed' },
                { by: 'ai', text: 'Accruals are proposed from receipts that have not been invoiced' },
                { by: 'ai', text: 'Variances are broken down by order, part and cause, with a draft commentary' },
                { by: 'human', text: 'Cost accountant investigates unusual variances with Production and Purchasing' },
                { by: 'human', text: 'Controller decides judgment items such as stock provisions and signs off' }
              ],
              time: { value: 36, unit: 'h', per: 'month-end close' }
            },
            saving: { pct: 40, perWeek: 'about 3 hours per accountant, averaged over the month' },
            basis: 'Estimate. No vendor figure is used, because close results depend heavily on ledger quality. Only the matching, accrual and first-draft commentary steps are counted as saved; investigation and sign-off keep their full time.',
            flows: [
              { doc: 'Bank statement', from: 'sh_bank', to: 'fin_ar', what: 'Daily movements on the accounts, used to match customer payments and reconcile cash.' },
              { doc: 'Payroll journal', from: 'fin_payroll', to: 'fin_cost', what: 'Wages, overtime, night premiums and social charges by cost center, to post before the books close.' },
              { doc: 'Inventory valuation report', from: 'fin_cost', to: 'fin_head', what: 'Stock and work in progress at standard cost, with slow-moving items marked.' },
              { doc: 'Production variance report', from: 'fin_cost', to: 'prod_head', what: 'Where material, labor and scrap cost more than standard last month, by order.' },
              { doc: 'Monthly management accounts', from: 'fin_head', to: 'cfo', what: 'Profit and loss, margin by product family, cash and the variance commentary.' },
              { doc: 'Margin by product family', from: 'fin_cost', to: 'cco', what: 'What each pump range and the spare parts earned last month after real costs, to decide on prices.' }
            ]
          },
          {
            id: 'hourly_hiring',
            name: 'Hiring shop floor workers',
            trigger: 'A supervisor needs assemblers or machinists for a new shift or to replace leavers.',
            manual: {
              steps: [
                'Write the job advert and post it on job boards',
                'Read every application and phone candidates to screen them',
                'Trade emails to schedule interviews and trial shifts around the shift plan',
                'Collect interview feedback from the supervisor',
                'Prepare the offer, the contract, the payroll form and the first-day safety training plan'
              ],
              time: { value: 9, unit: 'h', per: 'hire' },
              pain: 'Good hourly candidates take another job within days while HR is still scheduling interviews.'
            },
            ai: {
              summary: 'An assistant screens against the must-haves and books interviews by text message. People interview and decide.',
              tools: ['Workday Recruiting agents (HiredScore, Paradox)', 'LinkedIn Hiring Assistant', 'Workable'],
              steps: [
                { by: 'ai', text: 'Advert is drafted and applicants answer screening questions by chat at any hour' },
                { by: 'ai', text: 'Applications are ranked against shift, license and skill requirements' },
                { by: 'ai', text: 'Interviews and trial shifts are booked automatically around the shift plan' },
                { by: 'human', text: 'Supervisor interviews, watches the trial shift and decides' },
                { by: 'human', text: 'HR checks the ranking for fairness, makes the offer and signs the contract' }
              ],
              time: { value: 4, unit: 'h', per: 'hire' }
            },
            saving: { pct: 56, perWeek: 'about 5 hours per recruiter while a hiring round is open' },
            basis: 'Estimate. Workday reports 57% less screening time and far faster interview scheduling with its recruiting agents (vendor-reported), applied here to the screening and scheduling steps only.',
            flows: [
              { doc: 'Hiring requisition', from: 'prod_supervisor', to: 'fin_hr', what: 'The role, shift, skills and start date a supervisor needs filled.' },
              { doc: 'Candidate shortlist', from: 'fin_hr', to: 'prod_supervisor', what: 'Screened candidates with licenses, experience and availability.' },
              { doc: 'Offer approval', from: 'fin_hr', to: 'fin_hr_mgr', what: 'Proposed pay grade and start date for the chosen candidate.' },
              { doc: 'New starter payroll form', from: 'fin_hr', to: 'fin_payroll', what: 'Pay grade, shift pattern, bank details and start date of a new hire, so the first wage is right.' },
              { doc: 'Safety induction plan', from: 'fin_hr', to: 'exec_ehs', what: 'New starters and the safety training each needs before working on the floor.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, decides investments and answers to the owners for delivery, quality, safety and profit.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Monthly operations review', 'Executive committee', 'Investment committee', 'Board preparation'],
        roles: [
          { id: 'exec_cos', title: 'Chief of Staff', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Drafting the agenda for the monthly operations review',
            'Tracking actions from the last board meeting',
            'Aligning department targets with the three-year growth plan',
            'Preparing the CEO for a meeting with {name} of {co}',
            'Chasing the owners of {count} overdue strategic actions'
          ] },
          { id: 'exec_ehs', title: 'EHS and Compliance Manager', level: 'manager', sizes: [0, 1, 1], reportsTo: 'exec_cos', tasks: [
            'Investigating a near miss with a forklift at the dock',
            'Auditing lockout practice in the machining hall',
            'Updating the chemical register for a new coolant',
            'Preparing the annual safety statistics for the board',
            'Checking contractor permits before roof work starts'
          ] },
          { id: 'exec_strategy', title: 'Strategy and Business Analyst', level: 'senior', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Building the business case for a five-axis machining center',
            'Benchmarking delivery times against three competitors',
            'Updating the monthly dashboard of delivery, quality and cost',
            'Modeling the margin effect of a {pct}% rise in casting prices',
            'Analyzing which pump ranges earn the most from spare parts'
          ] },
          { id: 'exec_ci', title: 'Continuous Improvement Lead', level: 'senior', sizes: [0, 0, 2], reportsTo: 'exec_cos', tasks: [
            'Running an improvement workshop on assembly line 2',
            'Mapping the value stream from order entry to shipment',
            'Timing changeovers on the lathes to cut them by {pct}%',
            'Coaching a team lead through a structured problem-solving sheet',
            'Tracking savings from {count} open improvement projects'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 2], reportsTo: 'exec_cos', tasks: [
            'Scheduling the operations review for {time} on Friday',
            'Collecting department reports for the review pack',
            'Booking travel to a water industry trade fair',
            'Arranging a plant tour for visitors from {co}',
            'Preparing the boardroom for the executive committee'
          ] }
        ],
        workflows: [
          {
            id: 'ops_review',
            name: 'Monthly operations review pack',
            trigger: 'The month closes and leadership meets to review delivery, quality, cost and safety.',
            manual: {
              steps: [
                'Ask each department for its numbers and comments by email and remind the late ones',
                'Pull output, scrap, delivery and downtime figures from the ERP and spreadsheets',
                'Fix figures that disagree between departments',
                'Build the charts and write the commentary slide by slide',
                'Circulate drafts, merge comments and finalize the pack'
              ],
              time: { value: 24, unit: 'h', per: 'review pack' },
              pain: 'A week goes on collecting and formatting numbers, and the meeting argues about whose figure is right.'
            },
            ai: {
              summary: 'AI pulls the figures from source systems, flags conflicts and drafts the commentary. Leaders edit the message.',
              tools: ['Microsoft 365 Copilot', 'Pigment', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Figures are pulled from ERP, quality and maintenance systems with the source noted' },
                { by: 'ai', text: 'Numbers that disagree between departments are flagged before the meeting' },
                { by: 'ai', text: 'Charts and a first commentary on what moved and why are drafted' },
                { by: 'human', text: 'Analyst checks the story against what department heads say really happened' },
                { by: 'human', text: 'Executives decide the actions and approve the pack' }
              ],
              time: { value: 9, unit: 'h', per: 'review pack' }
            },
            saving: { pct: 63, perWeek: 'about 4 hours per analyst, averaged over the month' },
            basis: 'Estimate. Based on the collecting, reconciling and drafting steps automated, with review time kept in full. Finance teams report reporting cycles cut from weeks to days with planning AI (vendor-reported by Workday).',
            flows: [
              { doc: 'Performance data request', from: 'exec_strategy', to: 'prod_head', what: 'Asks for last month\'s output, scrap, downtime and delivery figures with comments.' },
              { doc: 'Plant performance report', from: 'prod_head', to: 'exec_strategy', what: 'Output, scrap, equipment effectiveness and late orders for the month.' },
              { doc: 'Missing figures reminder', from: 'exec_ea', to: 'qa_head', what: 'Lists the department figures still missing for the review pack and the day they are needed.' },
              { doc: 'Quality scorecard', from: 'qa_head', to: 'exec_strategy', what: 'Defect rates, customer complaints and open corrective actions.' },
              { doc: 'Improvement savings tracker', from: 'exec_ci', to: 'exec_cos', what: 'Savings booked and still expected from each open improvement project, for the monthly review.' },
              { doc: 'Draft operations review pack', from: 'exec_strategy', to: 'exec_cos', what: 'The assembled pack with commentary, for editing.' },
              { doc: 'Operations review pack', from: 'exec_cos', to: 'ceo', what: 'The final pack leadership uses to decide the actions for the month.' }
            ]
          },
          {
            id: 'capex',
            name: 'Capital expenditure requests',
            trigger: 'A department asks for a machine, test loop or building change above the spending limit.',
            manual: {
              steps: [
                'Fill in the request form with the need and a rough cost',
                'Write the specification, collect quotes and compare price, performance and delivery',
                'Estimate savings, capacity gain and payback in a spreadsheet',
                'Write the business case and answer rounds of questions from Finance',
                'Present to the investment committee and record the decision'
              ],
              time: { value: 14, unit: 'h', per: 'request' },
              pain: 'Cases arrive with optimistic assumptions and no comparison, so approvals stall while the quotes expire.'
            },
            ai: {
              summary: 'AI assembles the case from quotes and production data and tests the assumptions. The committee decides.',
              tools: ['Anaplan', 'Microsoft 365 Copilot', 'Claude Opus 5.6'],
              steps: [
                { by: 'ai', text: 'Quotes are read and compared on price, specification, delivery and running cost' },
                { by: 'ai', text: 'Payback is modeled from actual machine hours, scrap and outsourcing spend' },
                { by: 'ai', text: 'Business case is drafted and weak or missing assumptions are flagged' },
                { by: 'human', text: 'Analyst and requester challenge the assumptions and visit a reference site' },
                { by: 'human', text: 'CFO and CEO decide in the investment committee' }
              ],
              time: { value: 6, unit: 'h', per: 'request' }
            },
            saving: { pct: 57, perWeek: 'about 8 hours per request, with a few requests each quarter' },
            basis: 'Estimate. No vendor or study figure was found for this process. Based on the steps automated: reading quotes, modeling payback and drafting. Challenge, site visits and the decision keep their full time.',
            flows: [
              { doc: 'Capital expenditure request', from: 'prod_head', to: 'exec_strategy', what: 'The machine wanted, why it is needed and a first cost estimate.' },
              { doc: 'Test loop specification', from: 'cto', to: 'sc_buyer_sr', what: 'Flow, pressure and accuracy a new test loop must reach, so every supplier quotes the same thing.' },
              { doc: 'Machine quote summary', from: 'sc_buyer_sr', to: 'exec_strategy', what: 'Three supplier offers compared on price, delivery and specification.' },
              { doc: 'Investment business case', from: 'exec_strategy', to: 'cfo', what: 'Cost, savings, payback and risks of the proposed investment.' },
              { doc: 'Investment committee agenda', from: 'exec_ea', to: 'ceo', what: 'Investment cases up for decision, the time for each one and the papers to read beforehand.' },
              { doc: 'Capital approval', from: 'ceo', to: 'prod_head', what: 'The signed decision to buy, with the approved budget.' },
              { doc: 'Loan drawdown request', from: 'cfo', to: 'sh_bank', what: 'Asks the bank to release part of the equipment credit line for the purchase.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'order_journey',
        title: 'Follow an order from purchase order to shipment',
        intro: 'A water utility has ordered a pump with a variable speed drive. Trace the order through the plant until the crate leaves on a truck.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_customer', text: 'Find the Industrial Customer who needs a new pump.', learn: 'Every pump is built to one customer\'s duty: flow, head, liquid and site.' },
          { type: 'doc', doc: 'Customer purchase order', text: 'Turn on satellite view and catch a Customer purchase order on its way in.', learn: 'The purchase order is the customer\'s binding commitment. It must match the quote.' },
          { type: 'role', role: 'sales_inside', text: 'Find the Inside Sales Representative who enters the order.', learn: 'Inside sales turns the customer\'s paper into a sales order the plant can act on.' },
          { type: 'workflow', workflow: 'order_entry', text: 'Open Sales order entry from customer purchase orders and compare manual with AI.', learn: 'AI reads and matches the order. People resolve mismatches and check special pumps.' },
          { type: 'role', role: 'prod_planner', text: 'Go to Production and Assembly and find the Production Scheduler.', learn: 'The scheduler decides when each order runs, limited by machines, people and parts.' },
          { type: 'doc', doc: 'Production order', text: 'Catch a Production order going to the shop floor.', learn: 'A production order tells the floor what to make, how many and by when.' },
          { type: 'dept', dept: 'warehouse', text: 'Go to Warehouse and Logistics, where the tested pump is crated.', learn: 'A pump is not revenue until it is packed, documented and handed to the carrier.' },
          { type: 'stakeholder', stakeholder: 'sh_driver', text: 'Find the Truck Driver at the dock who takes the crate away.', learn: 'The signed bill of lading passes the goods to the carrier and lets Finance invoice.' }
        ]
      },
      {
        id: 'defect_journey',
        title: 'Follow a defect from the line to the corrective action',
        intro: 'An inspector finds porosity in a batch of impeller castings. Follow the defect until its cause is fixed at the foundry.',
        xp: 140,
        steps: [
          { type: 'dept', dept: 'production', text: 'Go to the Production and Assembly floor.', learn: 'Defects are cheapest to catch at the machine, before more work is added.' },
          { type: 'role', role: 'prod_machinist', text: 'Find a CNC Machinist and click them.', learn: 'The machinist sends each finished batch to Quality with its route card.' },
          { type: 'workflow', workflow: 'visual_inspection', text: 'Open Visual inspection of castings and parts and compare manual with AI.', learn: 'Cameras check every part. People judge the doubtful ones and set the limits.' },
          { type: 'doc', doc: 'Nonconformance report', text: 'In satellite view, catch a Nonconformance report.', learn: 'A nonconformance report records what failed, how many and against which requirement.' },
          { type: 'role', role: 'qa_engineer', text: 'Find the Quality Engineer who receives it.', learn: 'The quality engineer leads the root cause analysis and owns the corrective action.' },
          { type: 'workflow', workflow: 'ncr_capa', text: 'Open Nonconformance and corrective action reports and compare manual with AI.', learn: 'AI drafts and finds similar cases. The batch decision and the root cause stay human.' },
          { type: 'doc', doc: 'Supplier corrective action request', text: 'Catch a Supplier corrective action request leaving the building.', learn: 'When the cause is in a bought part, the supplier must find it and fix it.' },
          { type: 'stakeholder', stakeholder: 'sh_supplier', text: 'Find the Casting and Parts Supplier, where the request arrives.', learn: 'The supplier answers with an 8D report: cause, containment and permanent fix.' }
        ]
      },
      {
        id: 'material_journey',
        title: 'Follow a casting from purchase order to paid invoice',
        intro: 'Assembly needs impeller castings from the foundry. Follow the purchase until the supplier has been paid.',
        xp: 130,
        steps: [
          { type: 'role', role: 'sc_buyer', text: 'Go to Supply Chain and Procurement and find a Buyer.', learn: 'Buyers turn requisitions into orders and chase suppliers for dates.' },
          { type: 'doc', doc: 'Purchase order', text: 'In satellite view, catch a Purchase order leaving for the supplier.', learn: 'The purchase order fixes part, revision, quantity, price and date. All later checks refer to it.' },
          { type: 'stakeholder', stakeholder: 'sh_driver', text: 'Weeks later the parts arrive. Find the Truck Driver at the dock.', learn: 'The driver hands over the delivery note: what the supplier says it shipped.' },
          { type: 'workflow', workflow: 'goods_receipt', text: 'Open Goods receipt and putaway and compare manual with AI.', learn: 'AI reads and matches the paperwork. A person still counts and checks for damage.' },
          { type: 'doc', doc: 'Goods receipt note', text: 'Catch a Goods receipt note on its way to Finance.', learn: 'The goods receipt is the proof that the parts really arrived.' },
          { type: 'role', role: 'fin_ap', text: 'Find the Accounts Payable Specialist.', learn: 'Accounts payable pays only what was ordered, received and correctly invoiced.' },
          { type: 'workflow', workflow: 'three_way_match', text: 'Open Supplier invoice three-way match and compare manual with AI.', learn: 'Order, receipt and invoice must agree. AI clears the matches and people fix the rest.' },
          { type: 'stakeholder', stakeholder: 'sh_bank', text: 'Find the Bank, where the payment file goes.', learn: 'Money leaves only after a second person has approved the payment run.' }
        ]
      }
    ],

    quiz: [
      { q: 'What does a three-way match compare before a supplier is paid?', options: ['Quote, contract and invoice', 'Purchase order, goods receipt and invoice', 'Forecast, stock and invoice', 'Drawing, part and certificate'], answer: 1, why: 'An invoice is paid only if it agrees with what was ordered and with what actually arrived.' },
      { q: 'A batch of castings fails inspection. Who decides whether to use, rework, scrap or return it?', options: ['The machinist who found it', 'The buyer who ordered it', 'The material review board led by Quality', 'The customer'], answer: 2, why: 'The material review board weighs function, cost and risk. Production cannot release its own rejects.' },
      { q: 'Why does a pump maker care so much about pumps it sold years ago?', options: ['Spare parts and service earn margin for decades', 'Old pumps must be bought back', 'Regulators require yearly recalls'], answer: 0, why: 'A pump runs for decades and keeps needing seals, bearings and impellers, so the installed base keeps paying.' },
      { q: 'What must exist before a changed drawing may be used on the shop floor?', options: ['A new sales order', 'A supplier quote', 'A signed bill of lading', 'An approved engineering change order'], answer: 3, why: 'The change order proves the impact was checked and tells every team from when the new revision applies.' },
      { q: 'What is a bill of materials?', options: ['The invoice for raw materials', 'The list of every part and quantity in a product', 'The carrier\'s receipt for a shipment'], answer: 1, why: 'Purchasing, planning, costing and assembly all work from the bill of materials.' },
      { q: 'What makes production scheduling harder than sorting orders by due date?', options: ['Orders have no due dates', 'Customers set the schedule', 'Machines, people and parts are all limited at once'], answer: 2, why: 'A schedule is only real if each job has a free machine, a trained person and all its parts.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
