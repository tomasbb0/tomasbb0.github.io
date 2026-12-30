/* Dataset: an acute general hospital. Format and rules: docs/DATA_SCHEMA.md. */
(function (root) {
  root.ORGSIM_DATA = root.ORGSIM_DATA || {};
  root.ORGSIM_DATA['hospital'] = {
    id: 'hospital',
    label: 'Hospital',
    company: 'Alder Point General Hospital',
    sector: 'Acute care general hospital',
    summary: 'Treats emergencies, admitted patients and surgical cases, then bills insurers and patients for each stay and procedure. Almost every step leaves a note, an order or a claim that someone has to write, check and send.',
    valueChain: ['Register and triage', 'Diagnose', 'Treat and operate', 'Discharge', 'Code and bill', 'Collect payment'],

    stakeholders: [
      { id: 'sh_patient', name: 'Patient', kind: 'customer',
        about: 'Arrives sick or injured, by referral or through the emergency door. Receives the care and part of the bill.',
        onsite: { dept: 'ed', place: 'waiting', count: [2, 4, 7], doing: [
          'Waiting to be called by the triage nurse',
          'Filling in a registration form with insurance details',
          'Describing chest pain that started at {time}',
          'Holding an ice pack on a swollen ankle',
          'Asking the front desk how long the wait will be'
        ] } },
      { id: 'sh_inpatient', name: 'Inpatient', kind: 'customer',
        about: 'A patient admitted to a bed for one or more nights. The stay ends with a discharge order and a plan for home.',
        onsite: { dept: 'ward', place: 'bed', count: [1, 4, 8], doing: [
          'Resting on day 2 after a hip replacement',
          'Telling the nurse the pain is 6 out of 10',
          'Asking when the doctor will come by on rounds',
          'Going through discharge instructions with the nurse',
          'Listing home medications for the pharmacy technician'
        ] } },
      { id: 'sh_family', name: 'Family Member', kind: 'customer',
        about: 'Relatives who wait, give history and consent when the patient cannot, and take over care at home.',
        onsite: { dept: 'surgery', place: 'waiting', count: [1, 2, 4], doing: [
          'Waiting for news from the operating room',
          'Watching the surgery status board for case {n}',
          'Asking the nurse when visiting is allowed',
          'Signing a consent form as the health care proxy',
          'Calling relatives with an update'
        ] } },
      { id: 'sh_ems', name: 'Ambulance Crew', kind: 'partner',
        about: 'Paramedics who bring emergency patients in and hand over what they found and did on the way.',
        onsite: { dept: 'ed', place: 'vehicle', count: [0, 1, 2], doing: [
          'Wheeling a stretcher in from the ambulance bay',
          'Giving a verbal handover to the triage nurse',
          'Finishing the patient care report on a tablet',
          'Restocking the ambulance before the next call'
        ] } },
      { id: 'sh_insurer', name: 'Health Insurer', kind: 'payer', site: 'office',
        about: 'Pays most of each bill. Approves some care in advance, reviews every claim and denies the ones it disputes.' },
      { id: 'sh_referrer', name: 'Referring Physician', kind: 'partner',
        about: 'Community doctors who send patients in for tests, surgery or admission and take over their care again afterwards.' },
      { id: 'sh_regulator', name: 'Health Regulator', kind: 'authority',
        about: 'State health department, licensing boards and accreditation surveyors that license the hospital and collect its quality data.' }
    ],

    execs: [
      { id: 'ceo', title: 'Chief Executive Officer', short: 'CEO', sizes: [1, 1, 1], tasks: [
        'Reviewing the monthly operating margin with the Chief Financial Officer',
        'Preparing the quality and finance report for the board of trustees',
        'Meeting {co}, a regional insurer, about contract rates for next year',
        'Walking the emergency department during a surge of {count} waiting patients',
        'Signing the corrective action plan after an accreditation survey',
        'Approving a {bigamt} plan to replace the MRI scanner'
      ] },
      { id: 'cmo', title: 'Chief Medical Officer', short: 'CMO', sizes: [1, 1, 1], tasks: [
        'Chairing the medical executive committee',
        'Reviewing a peer review case on a delayed sepsis diagnosis',
        'Approving the rollout of ambient AI scribing to {count} more physicians',
        'Calling an insurer medical director about a denied inpatient stay',
        'Reviewing length of stay by service with the clinical chiefs'
      ] },
      { id: 'cno', title: 'Chief Nursing Officer', short: 'CNO', sizes: [0, 1, 1], tasks: [
        'Reviewing {count} falls and pressure injuries reported this month',
        'Rounding on the inpatient ward with the charge nurses',
        'Reviewing nurse turnover and vacancy rates with the Director of Nursing',
        'Presenting nurse staffing levels to the board quality committee',
        'Approving {count} agency nurse contracts for the winter surge'
      ] },
      { id: 'cfo', title: 'Chief Financial Officer', short: 'CFO', sizes: [0, 1, 1], tasks: [
        'Reviewing days in accounts receivable against the 45-day target',
        'Checking the denial rate by insurer for the quarter',
        'Approving a write-off of {amt} in uncollectible balances',
        'Modeling the effect of a {pct}% cut in Medicare payment rates',
        'Preparing the annual budget for the board finance committee'
      ] },
      { id: 'coo', title: 'Chief Operating Officer', short: 'COO', sizes: [0, 0, 1], tasks: [
        'Reviewing emergency department boarding hours with the clinical chiefs',
        'Negotiating a lab reagent supply contract with {co}',
        'Checking on-time starts for the first operating room cases of the week',
        'Approving the downtime plan for the CT scanner replacement',
        'Reviewing drug shortage substitutions with the Director of Pharmacy'
      ] },
      { id: 'cio', title: 'Chief Information Officer', short: 'CIO', sizes: [0, 0, 1], tasks: [
        'Chairing the AI governance committee review of a new triage model',
        'Reviewing the electronic health record upgrade timeline',
        'Signing a data processing agreement with {co}',
        'Checking the results of the monthly ransomware recovery drill',
        'Reviewing ambient scribe usage: {count} physicians went live this week'
      ] }
    ],

    departments: [
      {
        id: 'ed',
        name: 'Emergency Department',
        purpose: 'Sees anyone who walks in or arrives by ambulance, sorts them by urgency, stabilizes them and decides who is admitted.',
        exec: 'cmo',
        kind: 'clinic',
        meetings: ['Shift change huddle', 'Throughput and boarding review', 'Sepsis and stroke case review', 'Trauma case review'],
        roles: [
          { id: 'ed_chief', title: 'Chief of Emergency Medicine', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing door-to-provider times for the week: median {count} minutes',
            'Auditing {count} charts of patients who came back within 72 hours',
            'Building the physician shift schedule for next month',
            'Reviewing triage accuracy with the charge nurses',
            'Presenting boarding hours to the Chief Medical Officer'
          ] },
          { id: 'ed_charge', title: 'Emergency Charge Nurse', level: 'manager', sizes: [0, 1, 2], station: 'counter', tasks: [
            'Assigning a patient from the waiting room to bay {count}',
            'Calling the house supervisor about {count} admitted patients waiting for beds',
            'Rebalancing nurse assignments after a trauma arrival',
            'Watching the tracking board for patients waiting over 2 hours',
            'Requesting a float nurse from the staffing office for the night shift'
          ] },
          { id: 'ed_attending', title: 'Attending Emergency Physician', level: 'senior', sizes: [1, 1, 5], station: 'bay', tasks: [
            'Examining a patient with chest pain and reading the ECG',
            'Ordering a CT scan to rule out a blood clot in the lung',
            'Suturing a hand laceration in bay {count}',
            'Writing the medical decision making section of a visit note',
            'Calling the hospitalist to admit a patient with pneumonia',
            'Explaining the diagnosis and next steps to {name}'
          ] },
          { id: 'ed_triage', title: 'Triage Nurse', level: 'staff', sizes: [1, 1, 3], station: 'counter', reportsTo: 'ed_charge', tasks: [
            'Taking vital signs and the chief complaint from {name}',
            'Assigning acuity level 3 to a patient with abdominal pain',
            'Taking the handover from an ambulance crew at the door',
            'Screening a patient with fever and a fast heart rate for sepsis',
            'Reassessing a patient who has waited {count} minutes'
          ] },
          { id: 'ed_rn', title: 'Emergency Nurse', level: 'staff', sizes: [1, 3, 11], station: 'bay', reportsTo: 'ed_charge', tasks: [
            'Starting an IV line and drawing blood for labs',
            'Giving the first dose of antibiotics ordered at {time}',
            'Charting vital signs every 15 minutes on a monitored patient',
            'Going through discharge instructions with {name}',
            'Giving handoff report to the ward nurse before a transfer',
            'Placing a patient with chest pain on the cardiac monitor'
          ] },
          { id: 'ed_resident', title: 'Emergency Medicine Resident', level: 'staff', sizes: [0, 0, 4], station: 'bay', reportsTo: 'ed_attending', tasks: [
            'Presenting a new patient to the attending physician',
            'Reading a wrist X-ray before the radiology report arrives',
            'Writing the history and exam for the patient in bay {count}',
            'Reducing a dislocated shoulder under supervision',
            'Calling the surgical team about a suspected appendicitis'
          ] },
          { id: 'ed_transport', title: 'Patient Transporter', level: 'staff', sizes: [0, 1, 3], station: 'floor', reportsTo: 'ed_charge', tasks: [
            'Wheeling a patient to the CT scanner on a stretcher',
            'Moving {name} up to bed {count} on the inpatient ward',
            'Bringing an oxygen cylinder for a transfer',
            'Returning an empty stretcher to the ambulance bay',
            'Picking up transport request TR-{n} from the tracking board'
          ] }
        ],
        workflows: [
          {
            id: 'triage',
            name: 'Emergency triage and intake',
            trigger: 'A patient walks in or an ambulance crew arrives at the emergency door.',
            manual: {
              steps: [
                'Greet the patient and take the chief complaint, vital signs and pain score',
                'Look up past visits, allergies and medications in the record by hand',
                'Pick an acuity level from 1 to 5 on the Emergency Severity Index from memory',
                'Type the triage note while the next patient waits',
                'Send the patient to registration for identity and insurance details',
                'Tell the charge nurse who needs a bay first'
              ],
              time: { value: 11, unit: 'min', per: 'patient' },
              pain: 'Acuity is judged under pressure and typed up afterwards, so sick patients can be ranked too low.'
            },
            ai: {
              summary: 'Decision support reads the chart and vital signs, suggests an acuity level and flags high-risk patients. The nurse decides.',
              tools: ['TriageGO (Beckman Coulter)', 'Mednition KATE', 'Epic ASAP'],
              steps: [
                { by: 'ai', text: 'Past visits, allergies and home medications appear on the triage screen on arrival' },
                { by: 'ai', text: 'An acuity level is suggested from vitals, complaint and history, with the reasons shown' },
                { by: 'ai', text: 'Possible sepsis and other high-risk patterns are flagged before the nurse finishes' },
                { by: 'human', text: 'Triage nurse examines the patient and sets the final acuity level' },
                { by: 'human', text: 'Charge nurse decides who gets the next bay' }
              ],
              time: { value: 8, unit: 'min', per: 'patient' }
            },
            saving: { pct: 27, perWeek: 'about 6 hours per triage nurse' },
            basis: 'Estimate. No measured time saving exists: based on the share of triage spent on chart lookup and typing. In a 2026 JMIR study of AI triage support (3 emergency departments, 170,723 visits), nurses kept the final call on every acuity level.',
            flows: [
              { doc: 'Ambulance pre-alert', from: 'sh_ems', to: 'ed_charge', what: 'A radio call a few minutes out: age, main problem, vital signs and arrival time.' },
              { doc: 'Prehospital care report', from: 'sh_ems', to: 'ed_triage', what: 'What the ambulance crew found and did on the way: vital signs, treatment given and times.' },
              { doc: 'Registration form', from: 'sh_patient', to: 'rev_registrar', what: 'Name, date of birth, insurance card and consent to treat, taken at the front desk.' },
              { doc: 'Face sheet', from: 'rev_registrar', to: 'ed_triage', what: 'One-page summary of who the patient is, who to call and which insurer pays.' },
              { doc: 'Triage note', from: 'ed_triage', to: 'ed_attending', what: 'Chief complaint, vital signs, allergies and the acuity level that sets the order of care.' },
              { doc: 'Bay assignment', from: 'ed_charge', to: 'ed_rn', what: 'Which patient goes to which treatment bay and which nurse takes over.' }
            ]
          },
          {
            id: 'ed_charting',
            name: 'Emergency visit documentation',
            trigger: 'A physician picks up the next patient from the tracking board.',
            manual: {
              steps: [
                'Interview and examine the patient while jotting notes on paper',
                'Type the history, exam and medical decision making between patients',
                'Enter orders one by one and reread results to update the note',
                'Write discharge instructions and prescriptions',
                'Finish the charts that are still open after the shift ends'
              ],
              time: { value: 14, unit: 'min', per: 'visit' },
              pain: 'Physicians type for hours after the shift, and notes written from memory miss details that coders and colleagues need.'
            },
            ai: {
              summary: 'An ambient scribe listens to the visit with consent and drafts the note and instructions. The physician edits and signs.',
              tools: ['Abridge', 'Microsoft Dragon Copilot', 'Epic AI Charting', 'Epic ASAP'],
              steps: [
                { by: 'ai', text: 'The conversation is recorded with consent and turned into a structured draft note' },
                { by: 'ai', text: 'Orders mentioned out loud are queued for the physician to confirm' },
                { by: 'ai', text: 'Discharge instructions are drafted in plain language from the note' },
                { by: 'human', text: 'Physician corrects the draft, makes every diagnosis and treatment decision, and signs' }
              ],
              time: { value: 10, unit: 'min', per: 'visit' }
            },
            saving: { pct: 29, perWeek: 'about 4 hours per emergency physician' },
            basis: 'Estimate. Based on two US health systems using ambient scribes: one reported 27% less time in notes per appointment with Microsoft Dragon Copilot, the other about 4 minutes saved per patient. Emergency visits may differ from clinic visits.',
            flows: [
              { doc: 'Imaging order', from: 'ed_attending', to: 'dx_rad_tech', what: 'Which scan is needed, of what body part and why, so the right protocol is used.' },
              { doc: 'Surgical consult request', from: 'ed_resident', to: 'surg_surgeon', what: 'A suspected appendicitis with exam, blood results and scan, asking the surgeon to see the patient now.' },
              { doc: 'Admission request', from: 'ed_attending', to: 'ward_hospitalist', what: 'Asks the inpatient team to take over a patient who is too sick to go home.' },
              { doc: 'Discharge instructions', from: 'ed_rn', to: 'sh_patient', what: 'What was found, how to take the new medication and when to come back.' },
              { doc: 'Draft emergency note', from: 'ed_resident', to: 'ed_attending', what: 'History, exam and proposed plan written by the resident, for the attending to correct, add to and sign.' },
              { doc: 'Emergency visit note', from: 'ed_attending', to: 'rev_coder', what: 'History, exam, decisions and procedures: the record the bill is coded from.' }
            ]
          }
        ]
      },

      {
        id: 'ward',
        name: 'Inpatient Ward',
        purpose: 'Cares for admitted patients around the clock until they are well enough to go home or to another facility.',
        exec: 'cmo',
        kind: 'ward',
        meetings: ['Morning bed huddle', 'Multidisciplinary discharge rounds', 'Nursing shift handoff', 'Falls and safety review'],
        roles: [
          { id: 'ward_chief', title: 'Chief of Hospital Medicine', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing {count} patients who are past their expected discharge date',
            'Leading discharge rounds together with the charge nurse',
            'Reviewing readmissions within 30 days: {pct}% this quarter',
            'Balancing the patient census across the hospitalist teams',
            'Taking a peer-to-peer call from an insurer about a disputed stay'
          ] },
          { id: 'ward_charge', title: 'Charge Nurse', level: 'manager', sizes: [0, 1, 3], station: 'counter', tasks: [
            'Making nurse assignments for {count} patients at the start of the shift',
            'Accepting a new admission from the emergency department',
            'Updating the bed board with expected discharges before the {time} huddle',
            'Calling a rapid response for a patient with a falling oxygen level',
            'Reporting a staffing gap for the night shift to the staffing office',
            'Reviewing fall prevention audits with the Director of Nursing'
          ] },
          { id: 'ward_hospitalist', title: 'Hospitalist', level: 'senior', sizes: [0, 1, 4], station: 'desk', tasks: [
            'Rounding on {count} patients and updating each plan of care',
            'Writing the discharge summary for {name}',
            'Adjusting insulin doses after reviewing the morning labs',
            'Answering a documentation query about the type of heart failure',
            'Admitting a patient with pneumonia from the emergency department',
            'Calling the family of a patient about the plan for going home'
          ] },
          { id: 'ward_case_mgr', title: 'Nurse Case Manager', level: 'senior', sizes: [0, 1, 3], station: 'desk', tasks: [
            'Sending clinical notes to an insurer to justify day 3 of a stay',
            'Arranging a skilled nursing facility bed for {name} after a hip fracture',
            'Ordering a walker and home oxygen before a discharge',
            'Reviewing whether a new admission meets inpatient criteria',
            'Listing discharge barriers for {count} patients before rounds'
          ] },
          { id: 'ward_rn', title: 'Registered Nurse', level: 'staff', sizes: [1, 3, 16], station: 'bay', reportsTo: 'ward_charge', tasks: [
            'Giving the {time} medications after scanning the wristband and each dose',
            'Charting a head-to-toe assessment in the flowsheet',
            'Changing a surgical dressing and documenting the wound',
            'Teaching {name} how to inject a blood thinner at home',
            'Giving bedside handoff report to the oncoming nurse',
            'Calling the hospitalist about a blood pressure of 88 over 50'
          ] },
          { id: 'ward_cna', title: 'Nursing Assistant', level: 'staff', sizes: [1, 1, 7], station: 'floor', reportsTo: 'ward_charge', tasks: [
            'Taking vital signs on the {time} round',
            'Helping a patient walk to the bathroom after surgery',
            'Turning a bedbound patient to prevent pressure injuries',
            'Recording intake and output for a patient on fluid restriction',
            'Answering the call light in room {count}'
          ] },
          { id: 'ward_intern', title: 'First-Year Resident', level: 'intern', sizes: [0, 1, 4], station: 'bay', reportsTo: 'ward_hospitalist', tasks: [
            'Presenting overnight events on morning rounds',
            'Writing daily progress notes on {count} patients',
            'Drafting a discharge summary for the attending to review',
            'Replacing potassium after checking the morning labs',
            'Calling a cardiology consult for new atrial fibrillation'
          ] }
        ],
        workflows: [
          {
            id: 'nurse_charting',
            name: 'Nursing shift documentation and handoff',
            trigger: 'A nurse finishes an assessment or the shift is about to change.',
            manual: {
              steps: [
                'Assess each patient head to toe and remember or jot down the findings',
                'Click through flowsheet rows for vitals, pain, skin, lines, intake and output',
                'Chart patient education, care plan updates and fall and pressure injury scores',
                'Read back through the chart to prepare a handoff report for each patient',
                'Give bedside report to the oncoming nurse'
              ],
              time: { value: 40, unit: 'min', per: 'patient per shift' },
              pain: 'Nurses spend about a third of a shift at the screen, and charting done hours late is less accurate.'
            },
            ai: {
              summary: 'Ambient AI listens at the bedside, proposes flowsheet entries and drafts the handoff summary for the nurse to confirm.',
              tools: ['Microsoft Dragon Copilot for nurses', 'Epic Chart with Art', 'Epic Rover'],
              steps: [
                { by: 'ai', text: 'What the nurse says at the bedside is turned into proposed flowsheet values' },
                { by: 'ai', text: 'A shift summary and handoff report are drafted from the chart' },
                { by: 'human', text: 'Nurse reviews every proposed value before it is filed in the chart' },
                { by: 'human', text: 'Assessment, escalation and the bedside handoff stay with the nurse' }
              ],
              time: { value: 32, unit: 'min', per: 'patient per shift' }
            },
            saving: { pct: 20, perWeek: 'about 2 hours per nurse' },
            basis: 'Estimate. Based on one US health system that reported 15 to 22% less flowsheet documentation time per shift with Microsoft Dragon Copilot for nurses. Epic says bedside charting with Art is live at 11 health systems but has published no time figures.',
            flows: [
              { doc: 'Vital signs round', from: 'ward_cna', to: 'ward_rn', what: 'Blood pressure, pulse, temperature and oxygen level for each patient, with anything abnormal.' },
              { doc: 'Change of condition call', from: 'ward_rn', to: 'ward_hospitalist', what: 'An urgent update when a patient gets worse, given in a fixed situation and background format.' },
              { doc: 'Shift handoff report', from: 'ward_rn', to: 'ward_charge', what: 'Each patient in a few lines for the next shift: status, what changed and what is due.' },
              { doc: 'Incident report', from: 'ward_rn', to: 'exec_quality_mgr', what: 'A fall, medication error or near miss, written up for the patient safety review.' },
              { doc: 'Falls and pressure injury review', from: 'exec_quality_mgr', to: 'cno', what: 'Every fall and pressure injury of the month by unit, with the staffing on that shift and what was missed.' }
            ]
          },
          {
            id: 'discharge',
            name: 'Discharge summary and instructions',
            trigger: 'The hospitalist decides a patient is ready to leave the hospital.',
            manual: {
              steps: [
                'Read back through every note, lab, scan and consult from the stay',
                'Write the hospital course, final diagnoses and pending results',
                'Go through the medication list: what to continue, stop and start',
                'Write patient instructions and book follow-up appointments',
                'Send the summary to the family doctor, often days later'
              ],
              time: { value: 30, unit: 'min', per: 'discharge' },
              pain: 'Summaries are written last and under time pressure, and late or thin ones lead to readmissions and coding queries.'
            },
            ai: {
              summary: 'AI drafts the hospital course and patient instructions from the chart. The physician checks, corrects and signs.',
              tools: ['Epic Art (Draft Hospital Course Notes)', 'Epic Art (Inpatient Insights)', 'Claude Opus 5.6 or GPT-6.3 for chart summary'],
              steps: [
                { by: 'ai', text: 'Hospital course is drafted from the notes, labs, imaging and consults of the stay' },
                { by: 'ai', text: 'Medication changes and pending results are listed for the physician to verify' },
                { by: 'ai', text: 'Patient instructions are drafted in plain language' },
                { by: 'human', text: 'Hospitalist checks every statement against the chart, edits and signs' },
                { by: 'human', text: 'Nurse goes through the instructions with the patient and checks understanding' }
              ],
              time: { value: 22, unit: 'min', per: 'discharge' }
            },
            saving: { pct: 27, perWeek: 'about 2 hours per hospitalist' },
            basis: 'Estimate. Based on Epic, which reports discharge summaries completed 20 to 30% faster with Art (vendor-reported, customers not named), applied to a typical 30-minute summary.',
            flows: [
              { doc: 'Discharge order', from: 'ward_hospitalist', to: 'ward_rn', what: 'The physician decision that the patient can leave, with conditions and follow-up.' },
              { doc: 'Draft discharge summary', from: 'ward_intern', to: 'ward_hospitalist', what: 'A first draft written by the first-year resident for the attending to correct and sign.' },
              { doc: 'Discharge medication list', from: 'ward_hospitalist', to: 'rx_clinical', what: 'Medications to continue, stop and start at home, sent for a pharmacist check.' },
              { doc: 'After-visit summary', from: 'ward_rn', to: 'sh_inpatient', what: 'Plain-language instructions: diagnoses, medications, warning signs and appointments.' },
              { doc: 'Discharge summary', from: 'ward_hospitalist', to: 'sh_referrer', what: 'What happened in the hospital and what the family doctor should follow up.' },
              { doc: 'Completed chart', from: 'ward_hospitalist', to: 'rev_coder', what: 'The signed record of the stay, released to coding once the summary is done.' }
            ]
          },
          {
            id: 'stay_review',
            name: 'Inpatient stay review for the insurer',
            trigger: 'A patient is admitted and the insurer must agree that the stay is medically necessary.',
            manual: {
              steps: [
                'Read the admission notes, labs and orders for each new patient',
                'Compare the case with inpatient criteria to choose inpatient or observation status',
                'Write a clinical summary and fax or upload it to the insurer',
                'Repeat the review every few days until discharge',
                'Arrange a physician call with the insurer when a day is denied'
              ],
              time: { value: 26, unit: 'min', per: 'review' },
              pain: 'Nurses reread whole charts to defend stays that are clearly justified, and have little time left for the borderline ones.'
            },
            ai: {
              summary: 'AI scores each stay against the clinical picture, prefills the review and sorts out the cases that need a person.',
              tools: ['Xsolis Dragonfly', 'Epic Payer Platform'],
              steps: [
                { by: 'ai', text: 'Each stay gets a continuously updated score for inpatient versus observation status' },
                { by: 'ai', text: 'The clinical review is prefilled from the chart and shared with the insurer electronically' },
                { by: 'ai', text: 'Clear-cut cases are queued for quick sign-off and borderline ones are put first' },
                { by: 'human', text: 'Case manager reviews borderline stays and confirms every status recommendation' },
                { by: 'human', text: 'A physician makes the call to the insurer when a stay is disputed' }
              ],
              time: { value: 12, unit: 'min', per: 'review' }
            },
            saving: { pct: 54, perWeek: 'about 10 hours per case manager' },
            basis: 'Estimate. Based on Xsolis, which reports initial review time down 61% at one large health system (vendor-reported), discounted because disputed stays still need a nurse review and a physician call.',
            flows: [
              { doc: 'Admission order', from: 'ward_hospitalist', to: 'ward_case_mgr', what: 'Admits the patient as inpatient or observation, which changes what the insurer pays.' },
              { doc: 'Clinical review', from: 'ward_case_mgr', to: 'sh_insurer', what: 'Diagnosis, vital signs, labs and treatment that justify each day in a hospital bed.' },
              { doc: 'Stay authorization', from: 'sh_insurer', to: 'ward_case_mgr', what: 'The insurer approves a number of days or disputes the level of care.' },
              { doc: 'Peer-to-peer request', from: 'ward_case_mgr', to: 'ward_chief', what: 'Asks a physician to call the insurer medical director about a disputed stay.' },
              { doc: 'Authorization number', from: 'ward_case_mgr', to: 'rev_biller', what: 'Proof of approval that must be on the claim or it will be denied.' }
            ]
          }
        ]
      },

      {
        id: 'surgery',
        name: 'Surgery and Operating Theaters',
        purpose: 'Plans and performs operations, from the booking request and pre-operative checks to the recovery room.',
        exec: 'cmo',
        kind: 'clinic',
        meetings: ['Daily OR schedule huddle', 'Block time committee', 'Morbidity and mortality conference', 'Pre-operative case review'],
        roles: [
          { id: 'surg_chief', title: 'Chief of Surgery', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Chairing the block time committee',
            'Reviewing {count} surgical site infections reported this quarter',
            'Reviewing block time use by surgeon with the nurse manager',
            'Operating on a patient with a perforated bowel',
            'Preparing a complication case for the morbidity and mortality conference'
          ] },
          { id: 'surg_nurse_mgr', title: 'Perioperative Nurse Manager', level: 'manager', sizes: [0, 1, 2], station: 'counter', tasks: [
            'Moving an add-on appendectomy into the first free operating room',
            'Checking that tomorrow has staff for {count} scheduled cases',
            'Asking why the first case started at {time} instead of on schedule',
            'Releasing unused block time for Thursday',
            'Confirming the implant tray for a knee replacement has arrived'
          ] },
          { id: 'surg_surgeon', title: 'Attending Surgeon', level: 'senior', sizes: [1, 1, 5], station: 'bay', tasks: [
            'Removing a gallbladder through keyhole incisions',
            'Marking the surgical site and confirming consent with {name}',
            'Dictating the operative report for case {n}',
            'Leading the time-out before the first incision',
            'Updating the family in the waiting area after surgery',
            'Requesting operating time for a hernia repair next week'
          ] },
          { id: 'surg_anesth', title: 'Anesthesiologist', level: 'senior', sizes: [0, 1, 4], station: 'bay', tasks: [
            'Reviewing the pre-anesthesia assessment for {name}',
            'Inducing general anesthesia and securing the airway',
            'Charting vital signs and drug doses in the anesthesia record',
            'Placing a spinal block for a hip replacement',
            'Handing over a patient to the recovery room nurse'
          ] },
          { id: 'surg_or_nurse', title: 'Operating Room Nurse', level: 'staff', sizes: [1, 2, 7], station: 'bay', reportsTo: 'surg_nurse_mgr', tasks: [
            'Counting sponges and instruments before closing',
            'Checking patient identity, allergies and consent before the case',
            'Recording incision time {time} in the intraoperative record',
            'Calling {name} to go through the health history before surgery',
            'Sending the family a message that the operation has started',
            'Labeling a tissue specimen for pathology'
          ] },
          { id: 'surg_tech', title: 'Surgical Technologist', level: 'staff', sizes: [0, 1, 5], station: 'bay', reportsTo: 'surg_nurse_mgr', tasks: [
            'Setting up the sterile instrument table for a knee replacement',
            'Passing instruments to the surgeon during the case',
            'Pulling the surgeon preference card for case {n}',
            'Turning over the operating room for the next patient',
            'Checking sterilization indicators on an instrument tray'
          ] },
          { id: 'surg_scheduler', title: 'Surgery Scheduler', level: 'staff', sizes: [0, 1, 2], station: 'desk', reportsTo: 'surg_nurse_mgr', tasks: [
            'Booking a hip replacement into the Tuesday block starting at {time}',
            'Checking that the insurer has authorized case {n}',
            'Calling a patient to confirm arrival time and fasting instructions',
            'Chasing a missing cardiac clearance letter before surgery',
            'Estimating case length from the last {count} similar operations'
          ] }
        ],
        workflows: [
          {
            id: 'or_schedule',
            name: 'Surgical case scheduling',
            trigger: 'A surgeon decides to operate and sends a booking request.',
            manual: {
              steps: [
                'Take the booking request by fax, phone or form and retype it',
                'Search the surgeon block time and the open rooms for a slot',
                'Guess the case length from the surgeon estimate',
                'Phone around for released block time when the calendar is full',
                'Check authorization, implants and equipment the day before',
                'Rebuild the next-day schedule by hand when cases are added or cancelled'
              ],
              time: { value: 25, unit: 'min', per: 'case' },
              pain: 'Rooms sit empty while surgeons wait weeks for time, because unused block time is found too late.'
            },
            ai: {
              summary: 'AI predicts case length, offers open time and flags blocks that will go unused. People decide who operates when.',
              tools: ['LeanTaaS iQueue for Operating Rooms', 'Qventus Surgical Growth', 'Epic OpTime'],
              steps: [
                { by: 'ai', text: 'Case length is predicted from past cases of that surgeon and procedure' },
                { by: 'ai', text: 'Open time that fits the request is listed across rooms and days' },
                { by: 'ai', text: 'Blocks likely to go unused are flagged early and surgeons are nudged to release them' },
                { by: 'human', text: 'Scheduler confirms the slot with the surgeon office and the patient' },
                { by: 'human', text: 'Block committee and nurse manager decide how operating time is shared' }
              ],
              time: { value: 12, unit: 'min', per: 'case' }
            },
            saving: { pct: 52, perWeek: 'about 8 hours per surgery scheduler' },
            basis: 'Estimate. Based on the share of search and phone steps automated. LeanTaaS reports 34% less abandoned block time and 114% more early block releases at one health system (vendor-sponsored), which measures room use, not scheduler minutes.',
            flows: [
              { doc: 'Surgery booking request', from: 'surg_surgeon', to: 'surg_scheduler', what: 'Procedure, diagnosis, expected length, implants and how urgent the operation is.' },
              { doc: 'Authorization request', from: 'surg_scheduler', to: 'rev_registrar', what: 'Asks patient access to verify coverage and get insurer approval before the date is fixed.' },
              { doc: 'Surgical authorization', from: 'sh_insurer', to: 'rev_registrar', what: 'The insurer approves the operation and issues an authorization number.' },
              { doc: 'Surgery date confirmation', from: 'surg_scheduler', to: 'sh_patient', what: 'Date, arrival time and fasting instructions for the operation.' },
              { doc: 'Next-day OR schedule', from: 'surg_nurse_mgr', to: 'surg_anesth', what: 'Final order of cases, rooms and start times for tomorrow.' },
              { doc: 'Preference card', from: 'surg_nurse_mgr', to: 'surg_tech', what: 'The instruments, sutures and implants this surgeon wants for this procedure.' },
              { doc: 'Block utilization report', from: 'surg_nurse_mgr', to: 'surg_chief', what: 'How much of each surgeon block time was used, for the block time committee.' }
            ]
          },
          {
            id: 'preop',
            name: 'Pre-operative readiness check',
            trigger: 'A case is booked and the patient must be cleared for anesthesia before the day of surgery.',
            manual: {
              steps: [
                'Call the patient, often several times, to take a health history',
                'Hunt for outside records, cardiac clearance letters and recent test results',
                'Order missing labs and an ECG according to the anesthesia protocol',
                'Give fasting and medication instructions by phone',
                'Flag high-risk patients for the anesthesiologist to review'
              ],
              time: { value: 45, unit: 'min', per: 'patient' },
              pain: 'One missing clearance letter or blood test cancels a case on the morning of surgery.'
            },
            ai: {
              summary: 'AI assistants chase records, reach patients and assemble the pre-operative chart. Nurses and anesthesiologists judge the risk.',
              tools: ['Qventus Perioperative Care Coordination', 'Epic OpTime', 'Epic MyChart'],
              steps: [
                { by: 'ai', text: 'Outside records and clearance letters are requested and filed in the chart' },
                { by: 'ai', text: 'Patients are contacted to book the pre-operative call and fill in a history form' },
                { by: 'ai', text: 'Missing tests are listed against the anesthesia protocol' },
                { by: 'human', text: 'Nurse reviews the history with the patient and gives the instructions' },
                { by: 'human', text: 'Anesthesiologist decides whether the patient is fit for surgery' }
              ],
              time: { value: 25, unit: 'min', per: 'patient' }
            },
            saving: { pct: 44, perWeek: 'about 7 hours per pre-operative nurse' },
            basis: 'Estimate. Based on the share of record chasing and patient outreach that Qventus says its assistants take over. No time study has been published, so treat this as a rough figure.',
            flows: [
              { doc: 'Health history form', from: 'sh_patient', to: 'surg_or_nurse', what: 'Past illnesses, medications, allergies and earlier problems with anesthesia.' },
              { doc: 'Cardiac clearance letter', from: 'sh_referrer', to: 'surg_anesth', what: 'The outside cardiologist or family doctor states that the patient can undergo surgery.' },
              { doc: 'Pre-operative lab order', from: 'surg_anesth', to: 'dx_mls', what: 'Blood count, kidney function and blood type needed before anesthesia.' },
              { doc: 'Pre-anesthesia assessment', from: 'surg_or_nurse', to: 'surg_anesth', what: 'History, test results and risk score for the anesthesiologist to review.' },
              { doc: 'Surgical consent', from: 'sh_family', to: 'surg_surgeon', what: 'Signed permission for the operation, given by the health care proxy when the patient cannot sign.' }
            ]
          }
        ]
      },

      {
        id: 'diagnostics',
        name: 'Imaging and Laboratory',
        purpose: 'Produces the scans and test results that most diagnoses and treatment decisions depend on.',
        exec: 'coo',
        kind: 'lab',
        meetings: ['Radiology worklist huddle', 'Critical results review', 'Lab quality control review', 'Radiation safety committee'],
        roles: [
          { id: 'dx_head', title: 'Director of Diagnostic Services', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing report turnaround for emergency CT scans: median {count} minutes',
            'Planning scanner downtime for the MRI replacement',
            'Checking the lab proficiency testing results for the quarter',
            'Reviewing a quote from {co} for a new chemistry analyzer',
            'Reviewing how often radiologists overrode the AI triage flags last month'
          ] },
          { id: 'dx_imaging_mgr', title: 'Imaging Manager', level: 'manager', sizes: [0, 0, 1], station: 'desk', tasks: [
            'Building the technologist schedule for CT, MRI and X-ray',
            'Moving outpatient MRI slots to clear a backlog of {count} inpatient scans',
            'Auditing radiation dose records for the month',
            'Checking that contrast reactions were documented',
            'Reviewing repeat scan rates by technologist'
          ] },
          { id: 'dx_lab_sup', title: 'Laboratory Supervisor', level: 'manager', sizes: [0, 1, 2], station: 'bench', tasks: [
            'Reviewing quality control charts before releasing the morning run',
            'Investigating a delayed troponin result from the emergency department',
            'Validating a new reagent lot on the chemistry analyzer',
            'Checking that {count} critical results were called within 30 minutes',
            'Covering the hematology bench during a break'
          ] },
          { id: 'dx_radiologist', title: 'Radiologist', level: 'senior', sizes: [0, 1, 4], station: 'desk', tasks: [
            'Reading a head CT for a suspected stroke',
            'Dictating the report for chest X-ray study {n}',
            'Calling the emergency physician about a blood clot in the lung',
            'Comparing a lung nodule with the scan from last year',
            'Choosing the protocol for an MRI ordered with contrast',
            'Reviewing a study the AI flagged as a possible brain bleed'
          ] },
          { id: 'dx_rad_tech', title: 'Radiologic Technologist', level: 'staff', sizes: [1, 2, 9], station: 'bay', reportsTo: 'dx_imaging_mgr', tasks: [
            'Positioning {name} for a chest X-ray',
            'Running a CT of the abdomen with contrast',
            'Checking kidney function before giving contrast dye',
            'Sending study {n} to the radiologist worklist',
            'Taking a portable X-ray in the emergency department'
          ] },
          { id: 'dx_mls', title: 'Medical Laboratory Scientist', level: 'staff', sizes: [1, 1, 8], station: 'bench', reportsTo: 'dx_lab_sup', tasks: [
            'Loading a rack of {count} blood samples onto the chemistry analyzer',
            'Reviewing a flagged blood count under the microscope',
            'Calling a critical potassium of 6.8 to the ward nurse',
            'Crossmatching two units of blood for surgical case {n}',
            'Rerunning a sample that failed the delta check',
            'Running quality control on the coagulation analyzer'
          ] },
          { id: 'dx_phleb', title: 'Phlebotomist', level: 'staff', sizes: [0, 1, 4], station: 'floor', reportsTo: 'dx_lab_sup', tasks: [
            'Drawing morning labs on {count} patients on the inpatient ward',
            'Labeling tubes at the bedside after checking the wristband',
            'Collecting blood cultures before the first antibiotic dose',
            'Delivering a rack of samples to the lab',
            'Redrawing a sample that arrived hemolyzed'
          ] }
        ],
        workflows: [
          {
            id: 'rad_report',
            name: 'Radiology reporting',
            trigger: 'A technologist completes a scan and the images land on the reading worklist.',
            manual: {
              steps: [
                'Open the next study in the order it arrived',
                'Read the order and pull earlier scans and reports for comparison',
                'Look through the images and dictate the findings',
                'Dictate the impression and follow-up recommendations',
                'Phone urgent findings to the ordering physician and document the call',
                'Proofread and sign the report'
              ],
              time: { value: 12, unit: 'min', per: 'CT study' },
              pain: 'Scan volumes grow faster than the number of radiologists, and an urgent scan can wait in line behind routine ones.'
            },
            ai: {
              summary: 'AI moves suspected emergencies to the top of the list and drafts the impression. The radiologist reads every image and signs.',
              tools: ['Aidoc aiOS', 'Rad AI Reporting and Continuity', 'Microsoft PowerScribe One'],
              steps: [
                { by: 'ai', text: 'Suspected bleeds, clots and fractures are flagged and moved up the worklist' },
                { by: 'ai', text: 'The impression is drafted from the dictated findings in the style of that radiologist' },
                { by: 'ai', text: 'Follow-up recommendations for incidental findings are tracked until they are done' },
                { by: 'human', text: 'Radiologist reads every image, edits the draft and signs the report' },
                { by: 'human', text: 'Radiologist phones critical findings to the treating physician' }
              ],
              time: { value: 9, unit: 'min', per: 'CT study' }
            },
            saving: { pct: 25, perWeek: 'about 8 hours per radiologist' },
            basis: 'Estimate. Based on a 2025 study in JAMA Network Open at a US academic health system (AI-drafted X-ray reports were finished 15.5% faster on average) plus vendor claims for auto-drafted impressions. Full AI draft reports are still investigational.',
            flows: [
              { doc: 'Completed imaging study', from: 'dx_rad_tech', to: 'dx_radiologist', what: 'The images plus the order, the clinical question and the contrast given.' },
              { doc: 'Critical finding call', from: 'dx_radiologist', to: 'ed_attending', what: 'An urgent phone call about a life-threatening finding, logged with the time and name.' },
              { doc: 'Radiology report', from: 'dx_radiologist', to: 'ed_attending', what: 'Findings, impression and recommended follow-up for the treating physician.' },
              { doc: 'Incidental finding notice', from: 'dx_radiologist', to: 'ward_hospitalist', what: 'An unexpected finding, such as a lung nodule, that must go into the discharge plan.' },
              { doc: 'Outpatient imaging report', from: 'dx_radiologist', to: 'sh_referrer', what: 'The signed report sent back to the community doctor who ordered the scan.' },
              { doc: 'Radiation dose log', from: 'dx_rad_tech', to: 'dx_imaging_mgr', what: 'Dose, protocol and repeat scans for each study of the month, for the radiation safety audit.' },
              { doc: 'Scan backlog report', from: 'dx_imaging_mgr', to: 'dx_head', what: 'Scans still waiting by scanner and urgency, with the outpatient slots moved to clear them.' }
            ]
          },
          {
            id: 'lab_results',
            name: 'Lab result verification and callbacks',
            trigger: 'An analyzer finishes a run of patient samples.',
            manual: {
              steps: [
                'Check each result on screen against reference ranges and the previous value',
                'Rerun or dilute samples with implausible values',
                'Make a blood smear and count 100 cells under the microscope for flagged counts',
                'Release the results to the patient chart one by one',
                'Phone critical values to the nurse and log the read-back'
              ],
              time: { value: 90, unit: 'min', per: '100 samples' },
              pain: 'Scientists eyeball thousands of normal results a day, which delays the few abnormal ones that matter.'
            },
            ai: {
              summary: 'Rules and machine learning release normal results automatically and pre-classify blood cells. Scientists review what is held.',
              tools: ['Epic Beaker', 'Scopio Labs X100', 'CellaVision'],
              steps: [
                { by: 'ai', text: 'Results inside validated limits are released to the chart with no manual review' },
                { by: 'ai', text: 'Implausible values and big changes from the last result are held with the reason shown' },
                { by: 'ai', text: 'Digital microscopy pre-classifies blood cells for review on screen' },
                { by: 'human', text: 'Laboratory scientist reviews held results and confirms abnormal cells' },
                { by: 'human', text: 'Critical values are still phoned to the nurse, with read-back' }
              ],
              time: { value: 40, unit: 'min', per: '100 samples' }
            },
            saving: { pct: 56, perWeek: 'about 10 hours per laboratory scientist' },
            basis: 'Estimate. Based on published autoverification pass rates of roughly 90% for routine chemistry (one machine learning system passed 89.6% across 52 tests) and digital morphology studies. Held results, smears and critical calls keep their manual time.',
            flows: [
              { doc: 'Lab order', from: 'ward_hospitalist', to: 'dx_phleb', what: 'Which tests to draw, on which patient and how urgently.' },
              { doc: 'Blood sample', from: 'dx_phleb', to: 'dx_mls', what: 'Labeled tubes with the tests ordered, drawn on the ward or in the emergency department.' },
              { doc: 'Held result', from: 'dx_mls', to: 'dx_lab_sup', what: 'A result the rules would not release, sent for a second look before it reaches the chart.' },
              { doc: 'Critical value call', from: 'dx_mls', to: 'ward_rn', what: 'A dangerous result phoned to the nurse, who reads it back and tells the physician.' },
              { doc: 'Lab result', from: 'dx_mls', to: 'ward_hospitalist', what: 'Verified values with reference ranges, filed in the chart.' },
              { doc: 'Critical call log', from: 'dx_lab_sup', to: 'dx_head', what: 'Every critical result of the month and how many minutes it took to reach the nurse.' }
            ]
          }
        ]
      },

      {
        id: 'pharmacy',
        name: 'Pharmacy',
        purpose: 'Checks every medication order, prepares and delivers the doses and makes sure each patient is on the right drugs.',
        exec: 'coo',
        kind: 'lab',
        meetings: ['Pharmacy and therapeutics committee', 'Medication safety huddle', 'Drug shortage review', 'Antibiotic stewardship rounds'],
        roles: [
          { id: 'rx_head', title: 'Director of Pharmacy', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing drug spending against budget: {pct}% over on cancer drugs',
            'Preparing the formulary agenda for the pharmacy and therapeutics committee',
            'Approving a substitute for an IV antibiotic on shortage',
            'Reviewing controlled substance discrepancy reports',
            'Negotiating wholesaler contract terms with {co}'
          ] },
          { id: 'rx_supervisor', title: 'Pharmacy Supervisor', level: 'manager', sizes: [0, 0, 2], station: 'desk', tasks: [
            'Scheduling pharmacists and technicians for the weekend',
            'Investigating a missing dose report from the inpatient ward',
            'Auditing {count} compounded IV bags against the checklist',
            'Reviewing overrides at the automated dispensing cabinets',
            'Training a new technician on sterile compounding'
          ] },
          { id: 'rx_clinical', title: 'Clinical Pharmacist', level: 'senior', sizes: [0, 1, 4], station: 'desk', tasks: [
            'Rounding with the hospitalists and adjusting a vancomycin dose',
            'Reviewing the home medication list of a new admission',
            'Checking a kidney patient for drugs that need a lower dose',
            'Recommending a switch from IV to oral antibiotics',
            'Counseling {name} on a new blood thinner before discharge',
            'Writing the clinical justification for a prior authorization'
          ] },
          { id: 'rx_pharmacist', title: 'Staff Pharmacist', level: 'staff', sizes: [1, 1, 5], station: 'counter', reportsTo: 'rx_supervisor', tasks: [
            'Verifying order RX-{n} for dose, allergies and interactions',
            'Checking a compounded chemotherapy bag for {name} before release',
            'Calling a physician about a duplicate blood thinner order',
            'Answering a nurse question about IV drug compatibility',
            'Releasing a first dose of antibiotics for the emergency department'
          ] },
          { id: 'rx_tech', title: 'Pharmacy Technician', level: 'staff', sizes: [0, 1, 6], station: 'bench', reportsTo: 'rx_supervisor', tasks: [
            'Compounding an IV antibiotic bag in the clean room',
            'Restocking {count} items in the automated dispensing cabinet on the ward',
            'Filling the {time} medication cart',
            'Counting controlled substances with a second technician',
            'Unpacking the wholesaler delivery and checking expiry dates'
          ] },
          { id: 'rx_medhx', title: 'Medication History Technician', level: 'staff', sizes: [0, 1, 3], station: 'floor', reportsTo: 'rx_clinical', tasks: [
            'Interviewing a new admission about every medication taken at home',
            'Calling a community pharmacy to confirm a dose and last fill date',
            'Checking pill bottles a family member brought in',
            'Entering the home medication list for {name} into the chart',
            'Flagging a blood thinner the patient forgot to mention'
          ] },
          { id: 'rx_access', title: 'Medication Access Specialist', level: 'staff', sizes: [0, 1, 2], station: 'desk', reportsTo: 'rx_supervisor', tasks: [
            'Submitting a prior authorization for a specialty drug',
            'Calling an insurer about request PA-{n}, pending for {count} days',
            'Finding a manufacturer copay program for {name}',
            'Gathering lab results and failed therapies for an appeal',
            'Telling the prescriber that a cheaper covered alternative exists'
          ] }
        ],
        workflows: [
          {
            id: 'med_rec',
            name: 'Admission medication reconciliation',
            trigger: 'A patient is admitted and the team needs to know what they really take at home.',
            manual: {
              steps: [
                'Interview the patient or family about every medication, dose and last time taken',
                'Call the community pharmacy and check the pill bottles',
                'Search outside records and old discharge papers for the medication list',
                'Type the home medication list into the chart',
                'Compare the list with the admission orders and call the physician about gaps'
              ],
              time: { value: 30, unit: 'min', per: 'admission' },
              pain: 'Patients forget drugs and doses, and a wrong home list turns into a wrong inpatient order.'
            },
            ai: {
              summary: 'AI assembles a draft home medication list from pharmacy fill data and outside records and flags mismatches with the orders.',
              tools: ['Surescripts Medication History', 'Epic Willow Inpatient', 'Claude Opus 5.6 or GPT-6.3 for outside records'],
              steps: [
                { by: 'ai', text: 'A year of pharmacy fills is pulled into a draft home medication list' },
                { by: 'ai', text: 'Outside records and old discharge papers are read for drugs, doses and stop dates' },
                { by: 'ai', text: 'Differences between the home list and the admission orders are flagged' },
                { by: 'human', text: 'Technician confirms with the patient what is actually taken' },
                { by: 'human', text: 'Pharmacist and physician decide what to continue, change or stop' }
              ],
              time: { value: 18, unit: 'min', per: 'admission' }
            },
            saving: { pct: 40, perWeek: 'about 8 hours per medication history technician' },
            basis: 'Estimate. Based on the share of lookup and typing automated. Evidence is early: a 2026 review in JMIR calls AI medication reconciliation preliminary, and one Asian health system reports about 88% draft accuracy on admission with pharmacists deciding.',
            flows: [
              { doc: 'Home medication history', from: 'sh_inpatient', to: 'rx_medhx', what: 'What the patient says they take at home: drug, dose, how often and the last dose.' },
              { doc: 'Pill bottles and pharmacy list', from: 'sh_family', to: 'rx_medhx', what: 'The bottles and pharmacy printout a relative brings when the patient cannot remember.' },
              { doc: 'Home medication list', from: 'rx_medhx', to: 'rx_clinical', what: 'The verified list of home medications with doses and the sources checked.' },
              { doc: 'Medication discrepancy note', from: 'rx_clinical', to: 'ward_hospitalist', what: 'Home drugs missing from the orders, wrong doses or duplicates, with a recommendation.' },
              { doc: 'Reconciled medication orders', from: 'ward_hospitalist', to: 'rx_pharmacist', what: 'Updated inpatient orders after the physician decides what to continue or stop.' },
              { doc: 'Verified medication orders', from: 'rx_pharmacist', to: 'rx_tech', what: 'Orders checked by a pharmacist and released for preparation.' },
              { doc: 'First doses', from: 'rx_tech', to: 'ward_rn', what: 'Labeled doses delivered to the ward for the nurse to give.' }
            ]
          },
          {
            id: 'med_prior_auth',
            name: 'Medication prior authorization',
            trigger: 'An insurer will not pay for a prescribed drug until it has approved the request.',
            manual: {
              steps: [
                'Find the right form and the coverage criteria of that insurer',
                'Search the chart for the diagnosis, lab values and drugs already tried',
                'Fill in the form and send it by fax or web portal',
                'Call the insurer to check status and answer follow-up questions',
                'Tell the prescriber and patient the outcome, and appeal if it is denied'
              ],
              time: { value: 24, unit: 'min', per: 'request' },
              pain: 'Patients wait days for a drug while staff retype chart data into insurer forms and sit on hold.'
            },
            ai: {
              summary: 'AI finds the criteria, pulls the evidence from the chart and drafts the request. Staff review and submit, and handle denials.',
              tools: ['Epic Penny', 'Surescripts Touchless Prior Authorization', 'CoverMyMeds'],
              steps: [
                { by: 'ai', text: 'The need for prior authorization is detected when the prescription is written' },
                { by: 'ai', text: 'Answers to the insurer questions are drafted from diagnoses, labs and past drugs in the chart' },
                { by: 'ai', text: 'Routine requests that meet the criteria are sent and approved electronically' },
                { by: 'human', text: 'Access specialist reviews the drafted answers before submission' },
                { by: 'human', text: 'Pharmacist and prescriber handle denials, appeals and changes of therapy' }
              ],
              time: { value: 14, unit: 'min', per: 'request' }
            },
            saving: { pct: 42, perWeek: 'about 7 hours per medication access specialist' },
            basis: 'Estimate. Based on Epic-reported results at one medical group (42% less submission time, 92% of AI-drafted answers accepted unedited) and Surescripts reporting a 22-second median for touchless approvals. Hold times and appeals do not shrink.',
            flows: [
              { doc: 'Specialty drug prescription', from: 'ward_hospitalist', to: 'rx_access', what: 'A discharge prescription the insurer will not cover without approval.' },
              { doc: 'Clinical justification', from: 'rx_clinical', to: 'rx_access', what: 'Why this drug: diagnosis, lab values and the cheaper options that already failed.' },
              { doc: 'Prior authorization request', from: 'rx_access', to: 'sh_insurer', what: 'The insurer form with diagnosis, drug, dose and the clinical evidence.' },
              { doc: 'Authorization decision', from: 'sh_insurer', to: 'rx_access', what: 'Approved, denied or more information needed, usually with a reference number.' },
              { doc: 'Coverage approval', from: 'rx_access', to: 'rx_pharmacist', what: 'Confirms the drug is covered so it can be dispensed before the patient leaves.' }
            ]
          },
          {
            id: 'drug_shortage',
            name: 'Drug shortage and substitution',
            trigger: 'A wholesaler cannot deliver a drug, or the stock will run out before the next delivery.',
            manual: {
              steps: [
                'Count what is left on the shelves and in the cabinets and work out the days of stock',
                'Check the shortage lists and call wholesalers for a delivery date',
                'Search studies and guidelines for a substitute and compare doses, risks and cost',
                'Agree on the substitute and on which patients keep the original drug',
                'Email the wards and ask for the order screens and dispensing cabinets to be changed',
                'Recount the stock every day until normal supply returns'
              ],
              time: { value: 9, unit: 'h', per: 'drug in shortage' },
              pain: 'Several shortages run at once, and prescribers often learn about a substitute only when the pharmacy calls them back.'
            },
            ai: {
              summary: 'AI forecasts the days of stock and drafts the substitution note and the ward notices. Pharmacists choose the substitute.',
              tools: ['Epic Willow Inpatient', 'Drug shortage monitoring software', 'Claude Opus 5.6 for the evidence summary'],
              steps: [
                { by: 'ai', text: 'Days of stock are forecast for each drug from use, deliveries and shortage lists' },
                { by: 'ai', text: 'Substitution note is drafted with doses, risks and cost, and a source for each statement' },
                { by: 'human', text: 'Clinical pharmacist checks the note and the Director of Pharmacy approves the substitute' },
                { by: 'ai', text: 'Ward notices and the list of order screens to change are prepared' },
                { by: 'human', text: 'Applications manager tests and approves the order screen change before it goes live' }
              ],
              time: { value: 5, unit: 'h', per: 'drug in shortage' }
            },
            saving: { pct: 44, perWeek: 'about 5 hours across the pharmacy team, at five new shortages a month' },
            basis: 'Estimate. No vendor figure was used. Based on the steps automated: working out stock days, searching for evidence and writing the notices are a little under half of the hours. Choosing the substitute and changing the orders stay with people.',
            flows: [
              { doc: 'Low stock alert', from: 'rx_tech', to: 'rx_supervisor', what: 'Drugs that will run out within a week at the current rate, from the morning count of shelves and cabinets.' },
              { doc: 'Shortage assessment', from: 'rx_supervisor', to: 'rx_head', what: 'Days of stock left, the units that use the drug and the delivery date the wholesaler gives.' },
              { doc: 'Substitution proposal', from: 'rx_clinical', to: 'rx_head', what: 'Which drug can replace it, at what dose and for which patients the switch is not safe.' },
              { doc: 'Substitution notice', from: 'rx_head', to: 'ward_hospitalist', what: 'What to order instead, the new dose and the date the change starts.' },
              { doc: 'Order screen change request', from: 'rx_head', to: 'it_apps_mgr', what: 'Asks to hide the missing drug in the order screens and offer the approved substitute at the right dose.' },
              { doc: 'Substitute preparation sheet', from: 'rx_supervisor', to: 'rx_tech', what: 'How to mix, label and double-check the substitute in the clean room until normal supply returns.' },
              { doc: 'Drug shortage brief', from: 'rx_head', to: 'coo', what: 'Drugs in short supply, the approved substitute for each and the extra cost this month.' }
            ]
          }
        ]
      },

      {
        id: 'access_billing',
        name: 'Patient Access and Billing',
        purpose: 'Books and registers patients, then turns each visit into coded claims and collects from insurers and patients.',
        exec: 'cfo',
        kind: 'callcenter',
        meetings: ['Denials huddle', 'Accounts receivable review', 'Coding quality audit', 'Call center service level review'],
        roles: [
          { id: 'rev_head', title: 'Director of Revenue Cycle', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing days in accounts receivable by insurer',
            'Reviewing the first-pass denial rate: {pct}% of claims this month',
            'Presenting the top denial reasons to the Chief Financial Officer',
            'Reviewing the audit of autonomously coded charts',
            'Escalating {count} underpaid claims with an insurer representative'
          ] },
          { id: 'rev_access_mgr', title: 'Patient Access Manager', level: 'manager', sizes: [0, 1, 2], station: 'desk', tasks: [
            'Watching the wallboard: {count} callers waiting to schedule',
            'Coaching a representative on collecting copays at check-in',
            'Reviewing registration errors that caused claim denials',
            'Adding a weekend shift at the emergency registration desk',
            'Checking how many calls the voice agent handed over to staff'
          ] },
          { id: 'rev_billing_mgr', title: 'Billing and Coding Manager', level: 'manager', sizes: [0, 0, 2], station: 'desk', tasks: [
            'Clearing the coding backlog: {count} charts older than 4 days',
            'Auditing 20 coded charts for accuracy',
            'Reviewing appeal win rates by denial reason',
            'Approving a write-off above the specialist limit',
            'Briefing coders on the yearly diagnosis code update'
          ] },
          { id: 'rev_registrar', title: 'Patient Access Representative', level: 'staff', sizes: [2, 3, 11], station: 'counter', reportsTo: 'rev_access_mgr', tasks: [
            'Registering {name} at the emergency front desk',
            'Scheduling an MRI for {name} at {time}',
            'Checking insurance eligibility on the insurer portal',
            'Collecting a copay at check-in',
            'Entering a faxed referral from a community physician',
            'Getting insurer approval for a scheduled CT scan'
          ] },
          { id: 'rev_coder', title: 'Medical Coder', level: 'staff', sizes: [1, 1, 7], station: 'desk', reportsTo: 'rev_billing_mgr', tasks: [
            'Reading the discharge summary for account {n}',
            'Assigning diagnosis and procedure codes to a hip replacement stay',
            'Querying a physician about the type of heart failure',
            'Checking which diagnosis-related group the codes produce',
            'Reviewing codes the AI suggested for emergency visit {n}'
          ] },
          { id: 'rev_biller', title: 'Billing Specialist', level: 'staff', sizes: [0, 1, 5], station: 'desk', reportsTo: 'rev_billing_mgr', tasks: [
            'Fixing a claim rejected for a missing authorization number',
            'Submitting a batch of {count} claims to the clearinghouse',
            'Posting an insurer payment of {amt} to account {n}',
            'Calling an insurer about a claim unpaid after 45 days',
            'Sending a statement to a patient for the remaining balance'
          ] },
          { id: 'rev_denials', title: 'Denials and Appeals Specialist', level: 'senior', sizes: [0, 1, 3], station: 'desk', reportsTo: 'rev_billing_mgr', tasks: [
            'Reading the denial reason on an inpatient claim worth {amt}',
            'Writing an appeal letter with the clinical evidence attached',
            'Tracking the appeal deadline for claim CLM-{n}',
            'Sorting denials into fix and resubmit, appeal or write off',
            'Asking a physician to join a peer-to-peer call with the insurer'
          ] }
        ],
        workflows: [
          {
            id: 'scheduling',
            name: 'Appointment scheduling and registration',
            trigger: 'A patient calls to book or a referral arrives by fax.',
            manual: {
              steps: [
                'Answer the call after a queue and verify who is calling',
                'Find the referral or order, often on a fax',
                'Search the calendars for a slot that fits the visit type and the scanner',
                'Type in demographics and insurance details from the card',
                'Check eligibility on the insurer portal',
                'Read out preparation instructions and send reminders'
              ],
              time: { value: 12, unit: 'min', per: 'appointment' },
              pain: 'Callers hang up in the queue, slots go unfilled and registration typos come back later as denied claims.'
            },
            ai: {
              summary: 'Voice and chat agents book routine appointments, read referrals and check coverage. Staff take the calls that need a person.',
              tools: ['Hyro', 'Luma Health', 'Notable', 'Epic MyChart with Emmie'],
              steps: [
                { by: 'ai', text: 'A voice or chat agent books, moves and cancels routine appointments at any hour' },
                { by: 'ai', text: 'Faxed referrals are read and turned into scheduling work items' },
                { by: 'ai', text: 'Insurance eligibility is checked automatically before the visit' },
                { by: 'human', text: 'Representative handles complex bookings, upset callers and anything unclear' },
                { by: 'human', text: 'Symptoms described on a call go to a nurse, never to the agent' }
              ],
              time: { value: 7, unit: 'min', per: 'appointment' }
            },
            saving: { pct: 42, perWeek: 'about 10 hours per patient access representative' },
            basis: 'Estimate. Assumes voice agents complete about a third of routine calls and prefill the rest. Epic reports one health system where patients moved 14,900 appointments through Emmie, saving about 750 staff hours. No audited call rates were found.',
            flows: [
              { doc: 'Referral', from: 'sh_referrer', to: 'rev_registrar', what: 'A community doctor asks for a scan, procedure or specialist visit, with the reason.' },
              { doc: 'Appointment request', from: 'sh_patient', to: 'rev_registrar', what: 'The patient calls or goes online to book, move or cancel a visit.' },
              { doc: 'Eligibility check', from: 'rev_registrar', to: 'sh_insurer', what: 'Asks whether the patient is covered on that date and what the copay is.' },
              { doc: 'Appointment confirmation', from: 'rev_registrar', to: 'sh_patient', what: 'Date, time, place and how to prepare, sent by text or letter.' },
              { doc: 'Escalated call', from: 'rev_registrar', to: 'rev_access_mgr', what: 'A complaint, a complex booking or a billing dispute the representative could not resolve.' },
              { doc: 'Imaging schedule', from: 'rev_registrar', to: 'dx_rad_tech', what: 'The booked scans for the day with patient details and the ordering doctor.' }
            ]
          },
          {
            id: 'coding',
            name: 'Medical coding',
            trigger: 'A patient is discharged and the completed chart drops into the coding queue.',
            manual: {
              steps: [
                'Read the whole chart: admission note, progress notes, operative report, discharge summary',
                'Assign ICD-10 diagnosis codes and procedure codes from the documentation',
                'Choose the principal diagnosis and check the diagnosis-related group in the encoder',
                'Query the physician when the documentation is unclear or incomplete',
                'Clear the claim edits and release the account to billing'
              ],
              time: { value: 24, unit: 'min', per: 'inpatient chart' },
              pain: 'Coders reread long charts to find a few facts, and a backlog of uncoded charts delays every bill.'
            },
            ai: {
              summary: 'AI reads the chart and codes routine encounters by itself. Coders review complex stays and whatever the engine is unsure about.',
              tools: ['Solventum 360 Encompass Autonomous Coding', 'AKASA', 'Fathom', 'Epic Penny'],
              steps: [
                { by: 'ai', text: 'Every note in the chart is read and codes are proposed with the supporting text shown' },
                { by: 'ai', text: 'Encounters the engine is confident about go straight to billing' },
                { by: 'ai', text: 'Low-confidence and complex charts are routed to a coder with suggestions' },
                { by: 'human', text: 'Coder reviews routed charts, decides the final codes and queries physicians' },
                { by: 'human', text: 'Manager audits a sample of autonomously coded charts every month' }
              ],
              time: { value: 11, unit: 'min', per: 'inpatient chart' }
            },
            saving: { pct: 54, perWeek: 'about 16 hours per coder' },
            basis: 'Estimate. Based on Solventum-reported results (43% of inpatient stays coded straight to bill at 95% accuracy at one health system; 70 to 80% of eligible outpatient visits at another), assuming coders review the rest with AI suggestions.',
            flows: [
              { doc: 'Operative report', from: 'surg_surgeon', to: 'rev_coder', what: 'What was done in the operating room, the source for the procedure codes.' },
              { doc: 'Coding query', from: 'rev_coder', to: 'ward_hospitalist', what: 'Asks the physician to clarify a diagnosis so it can be coded correctly.' },
              { doc: 'Query response', from: 'ward_hospitalist', to: 'rev_coder', what: 'The physician adds or clarifies the diagnosis in the chart.' },
              { doc: 'Coding audit result', from: 'rev_billing_mgr', to: 'rev_coder', what: 'Twenty charts checked for accuracy, including ones the engine coded by itself, with each error explained.' },
              { doc: 'Coded encounter', from: 'rev_coder', to: 'rev_biller', what: 'Final diagnosis and procedure codes and the payment group, ready to become a claim.' },
              { doc: 'Insurance claim', from: 'rev_biller', to: 'sh_insurer', what: 'The bill for the stay: codes, charges, dates and the authorization number.' },
              { doc: 'Unbilled accounts report', from: 'rev_billing_mgr', to: 'rev_head', what: 'Discharged patients not yet billed, by age and reason, with the amount of money that is waiting.' }
            ]
          },
          {
            id: 'denials',
            name: 'Claim denial management and appeals',
            trigger: 'An insurer denies or underpays a claim and sends back a reason code.',
            manual: {
              steps: [
                'Read the remittance advice and look up what the denial code means',
                'Pull the claim, the chart notes and the insurer policy',
                'Decide whether to correct and resubmit, appeal or write off',
                'Write the appeal letter and attach the medical records',
                'Submit by portal or fax, track the deadline and call for status'
              ],
              time: { value: 40, unit: 'min', per: 'denied claim' },
              pain: 'Many denials would be overturned on appeal, but each appeal takes so long that smaller claims are written off instead.'
            },
            ai: {
              summary: 'AI sorts denials by cause and value, gathers the evidence and drafts the appeal letter. Specialists review, send and escalate.',
              tools: ['Waystar AltitudeCreate', 'Epic Penny', 'Epic Resolute'],
              steps: [
                { by: 'ai', text: 'Denials are grouped by root cause and ranked by amount and chance of winning' },
                { by: 'ai', text: 'Chart evidence and the insurer policy text are pulled for each case' },
                { by: 'ai', text: 'An appeal letter is drafted that cites the clinical record and the contract' },
                { by: 'human', text: 'Specialist checks the facts, edits the letter and submits the appeal' },
                { by: 'human', text: 'Physicians join peer-to-peer calls, and managers approve write-offs' }
              ],
              time: { value: 18, unit: 'min', per: 'denied claim' }
            },
            saving: { pct: 55, perWeek: 'about 14 hours per denials specialist' },
            basis: 'Estimate. Based on Waystar-reported results (appeal letters drafted in about 1 minute instead of 16; a 50% productivity gain at one physician group) and Epic reporting appeal letters created 23% faster, applied to a 40-minute denial.',
            flows: [
              { doc: 'Remittance advice', from: 'sh_insurer', to: 'rev_biller', what: 'What the insurer paid on each claim line, and a reason code for every line it did not.' },
              { doc: 'Denied claim', from: 'rev_biller', to: 'rev_denials', what: 'A claim the insurer refused, with the reason code and the amount at stake.' },
              { doc: 'Medical records request', from: 'rev_denials', to: 'it_roi', what: 'Asks health records for the chart pages needed to support the appeal.' },
              { doc: 'Appeal letter', from: 'rev_denials', to: 'sh_insurer', what: 'Argues from the chart and the contract why the claim should be paid.' },
              { doc: 'Write-off request', from: 'rev_denials', to: 'rev_billing_mgr', what: 'A denied claim not worth another appeal, with the amount, the denial history and the reason to stop.' },
              { doc: 'Patient statement', from: 'rev_biller', to: 'sh_patient', what: 'The balance left for the patient after the insurer has paid its share.' },
              { doc: 'Cash collections report', from: 'rev_head', to: 'cfo', what: 'What was billed, paid, denied and written off this month.' }
            ]
          }
        ]
      },

      {
        id: 'records_it',
        name: 'Health Records and IT',
        purpose: 'Keeps the patient record complete, private and available, and runs the systems every clinician works in.',
        exec: 'cio',
        kind: 'engineering',
        meetings: ['Change advisory board', 'AI governance committee', 'Downtime drill debrief', 'Documentation integrity huddle'],
        roles: [
          { id: 'it_head', title: 'Director of Health Information and IT', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing uptime of the electronic health record for the month',
            'Planning the cutover weekend for the system upgrade',
            'Reviewing an audit of who opened the record of a well-known patient',
            'Presenting a new AI tool to the governance committee',
            'Checking the backlog of {count} open change requests'
          ] },
          { id: 'it_apps_mgr', title: 'Clinical Applications Manager', level: 'manager', sizes: [0, 0, 1], station: 'desk', tasks: [
            'Prioritizing {count} build requests from nursing and pharmacy',
            'Approving a change to the sepsis alert before it goes live',
            'Reviewing test results for the quarterly upgrade',
            'Assigning an analyst to the ambient scribe rollout in surgery',
            'Reviewing after-hours pages to the on-call analyst'
          ] },
          { id: 'it_him_mgr', title: 'Health Information Manager', level: 'manager', sizes: [0, 0, 1], station: 'desk', tasks: [
            'Checking the list of {count} charts with unsigned notes',
            'Reviewing turnaround time for record requests',
            'Answering a privacy complaint about a misdirected fax',
            'Auditing query response rates by physician',
            'Updating the record retention schedule'
          ] },
          { id: 'it_analyst', title: 'Clinical Applications Analyst', level: 'senior', sizes: [0, 1, 5], station: 'desk', reportsTo: 'it_apps_mgr', tasks: [
            'Building a new order set for pneumonia admissions',
            'Testing a change to the triage screen in the training environment',
            'Fixing a lab interface that stopped posting results at {time}',
            'Comparing AI-suggested acuity levels with nurse decisions for an audit',
            'Writing the downtime procedure for the pharmacy system',
            'Working on incident INC-{n}: labels printing on the wrong printer'
          ] },
          { id: 'it_cdi', title: 'Clinical Documentation Specialist', level: 'senior', sizes: [0, 1, 3], station: 'desk', reportsTo: 'it_him_mgr', tasks: [
            'Reviewing the chart of a 3-day pneumonia stay for missing diagnoses',
            'Sending a query about possible malnutrition to the hospitalist',
            'Following up {count} unanswered physician queries',
            'Checking whether sepsis is supported by the labs and notes',
            'Reconciling a diagnosis-related group mismatch with the coder'
          ] },
          { id: 'it_roi', title: 'Release of Information Specialist', level: 'staff', sizes: [0, 1, 3], station: 'desk', reportsTo: 'it_him_mgr', tasks: [
            'Checking that a records request has a valid signed authorization',
            'Pulling the records for request ROI-{n} for the dates asked',
            'Removing pages that belong to another patient before sending',
            'Sending a chart copy to the law firm {co} through the secure portal',
            'Logging a disclosure to an insurer for an appeal'
          ] },
          { id: 'it_support', title: 'Service Desk Technician', level: 'staff', sizes: [0, 1, 4], station: 'counter', reportsTo: 'it_apps_mgr', tasks: [
            'Resetting a password for a nurse locked out at shift change',
            'Replacing a barcode scanner on the inpatient ward',
            'Setting up record access for {count} new nurses',
            'Logging ticket INC-{n} for a frozen workstation in the emergency department',
            'Walking a physician through the ambient scribe app on a phone'
          ] }
        ],
        workflows: [
          {
            id: 'cdi_review',
            name: 'Clinical documentation integrity review',
            trigger: 'A patient has been in a bed for a day and the chart enters the review worklist.',
            manual: {
              steps: [
                'Read the admission note, progress notes, labs and medication orders',
                'Spot conditions that are treated but not named, or named too vaguely',
                'Write a non-leading query to the physician',
                'Chase the answer and reread the chart every day until discharge',
                'Agree the final diagnoses and diagnosis-related group with the coder'
              ],
              time: { value: 28, unit: 'min', per: 'chart review' },
              pain: 'Specialists can only read a fraction of charts, so missing diagnoses surface after the bill has gone out.'
            },
            ai: {
              summary: 'AI reads every chart, ranks the ones with likely gaps and shows the evidence. Specialists decide whether to query.',
              tools: ['Waystar Clinical Documentation Integrity (Iodine)', 'SmarterDx SmarterPrebill', 'Solventum 360 Encompass', 'Regard'],
              steps: [
                { by: 'ai', text: 'Every inpatient chart is read daily, not just a sample' },
                { by: 'ai', text: 'Charts with clinical evidence of an undocumented condition are ranked first' },
                { by: 'ai', text: 'The evidence is shown and a compliant query is drafted' },
                { by: 'human', text: 'Specialist judges whether the evidence justifies a query and sends it' },
                { by: 'human', text: 'Physician decides what the diagnosis is and documents it' }
              ],
              time: { value: 14, unit: 'min', per: 'chart review' }
            },
            saving: { pct: 50, perWeek: 'about 12 hours per documentation specialist' },
            basis: 'Estimate. Based on the share of chart reading removed when reviewers open only flagged charts with the evidence collected. Vendors report more diagnoses captured, not minutes saved, and critics warn the same tools can push coding intensity up.',
            flows: [
              { doc: 'Documentation query', from: 'it_cdi', to: 'ward_hospitalist', what: 'Asks whether a condition shown by labs and treatment should be documented.' },
              { doc: 'Updated progress note', from: 'ward_hospitalist', to: 'it_cdi', what: 'The physician answers the query by documenting the diagnosis, or declines.' },
              { doc: 'DRG reconciliation', from: 'it_cdi', to: 'rev_coder', what: 'Aligns the diagnosis-related group the specialist expects with the one the coder assigned.' },
              { doc: 'Query response report', from: 'it_cdi', to: 'ward_chief', what: 'Which physicians answer queries late, sent to the service chief each month.' },
              { doc: 'Chart deficiency list', from: 'it_him_mgr', to: 'ward_hospitalist', what: 'Charts with a note or an order still unsigned after discharge, and the date each one becomes overdue.' }
            ]
          },
          {
            id: 'record_release',
            name: 'Release of information requests',
            trigger: 'An insurer, attorney, another hospital or a patient asks for a copy of medical records.',
            manual: {
              steps: [
                'Log the request and check that the signed authorization is valid',
                'Verify the requester and what they are allowed to receive',
                'Find the right patient, dates and document types in the record',
                'Check every page for another patient or specially protected content',
                'Send by portal, fax or mail, invoice where allowed and log the disclosure'
              ],
              time: { value: 20, unit: 'min', per: 'request' },
              pain: 'One page from the wrong patient is a privacy breach, so every request is checked page by page.'
            },
            ai: {
              summary: 'AI reads the request, checks the authorization, assembles the right pages and flags risky ones. A specialist approves each release.',
              tools: ['Verisma Retrieval IQ', 'Datavant', 'MRO'],
              steps: [
                { by: 'ai', text: 'Incoming requests are read and classified by requester, patient and purpose' },
                { by: 'ai', text: 'The authorization form is checked for signature, dates and scope' },
                { by: 'ai', text: 'Matching records are assembled and pages that look misfiled or sensitive are flagged' },
                { by: 'human', text: 'Specialist reviews flagged pages and approves every release' },
                { by: 'human', text: 'Privacy questions and legal requests go to the health information manager' }
              ],
              time: { value: 9, unit: 'min', per: 'request' }
            },
            saving: { pct: 55, perWeek: 'about 15 hours per release of information specialist' },
            basis: 'Estimate. Based on the share of intake, retrieval and page-check steps that vendors such as Verisma and Datavant automate with a human approving each release. No audited time study was found, so treat it as a rough figure.',
            flows: [
              { doc: 'Records request', from: 'sh_insurer', to: 'it_roi', what: 'Asks for the chart pages behind a claim, an audit or an appeal.' },
              { doc: 'Patient authorization', from: 'sh_patient', to: 'it_roi', what: 'Signed permission naming who may receive which records and for what dates.' },
              { doc: 'Privacy review request', from: 'it_roi', to: 'it_head', what: 'A request with a doubtful authorization or protected content, sent up for a decision.' },
              { doc: 'Released records', from: 'it_roi', to: 'sh_insurer', what: 'The minimum necessary pages, sent through a secure portal and logged.' },
              { doc: 'Records for appeal', from: 'it_roi', to: 'rev_denials', what: 'Chart pages the appeals team needs to attach to a denied claim.' },
              { doc: 'Request turnaround report', from: 'it_roi', to: 'it_him_mgr', what: 'Open record requests by age and requester, with the ones close to the legal deadline marked.' }
            ]
          },
          {
            id: 'service_desk',
            name: 'IT service desk and access requests',
            trigger: 'A clinician is locked out, a device fails or a new hire needs access to the record.',
            manual: {
              steps: [
                'Take the call or ticket and work out what is wrong',
                'Verify the caller before touching any account',
                'Reset the password or unlock the account in each system',
                'Look up which access template fits the job role of a new hire',
                'Pass application problems to the right analyst and write up the ticket'
              ],
              time: { value: 15, unit: 'min', per: 'ticket' },
              pain: 'A nurse locked out at shift change cannot chart or give medications until someone picks up the phone.'
            },
            ai: {
              summary: 'An AI agent resolves routine tickets, prepares access requests for approval and routes the rest with a summary.',
              tools: ['ServiceNow Now Assist', 'Atlassian Rovo', 'Freshworks Freddy AI Agent'],
              steps: [
                { by: 'ai', text: 'A chat or voice agent verifies the user and resets passwords and lockouts' },
                { by: 'ai', text: 'Access requests are prefilled from the HR record and sent to the manager' },
                { by: 'ai', text: 'Other tickets are classified, summarized and routed to the right analyst' },
                { by: 'human', text: 'Manager approves who may open patient records' },
                { by: 'human', text: 'Technicians handle hardware, downtime and anything the agent cannot close' }
              ],
              time: { value: 7, unit: 'min', per: 'ticket' }
            },
            saving: { pct: 53, perWeek: 'about 13 hours per service desk technician' },
            basis: 'Estimate. Based on vendor-reported deflection of about 66% of routine tickets (Freshworks), discounted because access to patient records needs a manager approval and hardware faults need a person.',
            flows: [
              { doc: 'Service desk ticket', from: 'ed_rn', to: 'it_support', what: 'A locked account, frozen workstation or broken scanner, with location and urgency.' },
              { doc: 'New hire access request', from: 'nsg_recruiter', to: 'it_support', what: 'Start date, job role and unit of a new nurse who needs accounts on day one.' },
              { doc: 'Access approval', from: 'ward_charge', to: 'it_support', what: 'The manager confirms which patient record access the new hire should get.' },
              { doc: 'Escalated incident', from: 'it_support', to: 'it_analyst', what: 'An application fault the service desk could not fix, with the steps already tried.' },
              { doc: 'Change approval request', from: 'it_analyst', to: 'it_apps_mgr', what: 'A fix or a new build, such as a change to the sepsis alert, with its test results, to approve before it goes live.' },
              { doc: 'Monthly uptime report', from: 'it_head', to: 'cio', what: 'Minutes the health record was down this month, the cause of each outage and how the recovery drill went.' }
            ]
          }
        ]
      },

      {
        id: 'nursing_ops',
        name: 'Nursing Administration and HR',
        purpose: 'Runs the bed board and the staffing grid every shift, builds the nurse rosters, and hires and trains nursing staff.',
        exec: 'cno',
        kind: 'control',
        meetings: ['Daily bed meeting', 'Staffing huddle', 'Nurse manager council', 'Open positions review'],
        roles: [
          { id: 'nsg_head', title: 'Director of Nursing', level: 'director', sizes: [0, 1, 1], station: 'office', tasks: [
            'Reviewing overtime and agency hours by unit for the pay period',
            'Approving the six-week schedule for the inpatient ward',
            'Rounding with the charge nurses in the emergency department',
            'Reviewing {count} open nurse positions with the recruiter',
            'Preparing the staffing report for the Chief Nursing Officer'
          ] },
          { id: 'nsg_supervisor', title: 'House Supervisor', level: 'manager', sizes: [0, 1, 2], station: 'floor', tasks: [
            'Placing {count} admitted patients waiting in the emergency department',
            'Moving a float nurse from the ward to the emergency department',
            'Approving overtime to cover a sick call on the night shift',
            'Walking the units to check staffing against the patient census',
            'Deciding which patient gets the last monitored bed',
            'Calling in the on-call operating room team for an emergency case'
          ] },
          { id: 'nsg_hr_mgr', title: 'Human Resources Manager', level: 'manager', sizes: [0, 0, 1], station: 'desk', tasks: [
            'Reviewing nurse turnover: {pct}% in the last 12 months',
            'Approving an offer above the pay band for a critical care nurse',
            'Preparing the reply to a staffing grievance from the nurses union',
            'Reviewing exit interview themes with the Director of Nursing',
            'Checking that every license expiring this month has been renewed'
          ] },
          { id: 'nsg_educator', title: 'Clinical Nurse Educator', level: 'senior', sizes: [0, 0, 2], station: 'desk', tasks: [
            'Running orientation for {count} newly hired nurses',
            'Checking who is overdue on life support certification',
            'Teaching a class on the new infusion pumps',
            'Training ward nurses to review AI-drafted flowsheet entries',
            'Signing off competencies for a graduate nurse'
          ] },
          { id: 'nsg_flow', title: 'Patient Flow Coordinator', level: 'staff', sizes: [0, 1, 3], station: 'desk', reportsTo: 'nsg_supervisor', tasks: [
            'Matching a bed request from the emergency department to an open bed',
            'Updating the bed board after {count} morning discharges',
            'Asking housekeeping to clean the bed for the next admission first',
            'Arranging a transfer for {name} from a smaller hospital',
            'Checking which patients are likely to go home before noon'
          ] },
          { id: 'nsg_staffing', title: 'Staffing Coordinator', level: 'staff', sizes: [0, 1, 3], station: 'desk', reportsTo: 'nsg_supervisor', tasks: [
            'Filling {count} open shifts on the schedule for next week',
            'Texting the float pool about a night shift on the ward',
            'Entering time-off requests into the six-week schedule',
            'Booking an agency nurse from {co} for the weekend',
            'Checking that no nurse is scheduled for more than 3 shifts in a row'
          ] },
          { id: 'nsg_recruiter', title: 'Nurse Recruiter', level: 'staff', sizes: [0, 1, 2], station: 'desk', reportsTo: 'nsg_hr_mgr', tasks: [
            'Screening {count} applications for an emergency nurse position',
            'Verifying a nursing license with the state board',
            'Scheduling interviews with the charge nurses',
            'Calling {name} with a job offer',
            'Sending a new hire the onboarding checklist'
          ] }
        ],
        workflows: [
          {
            id: 'bed_flow',
            name: 'Bed assignment and patient flow',
            trigger: 'The emergency physician decides to admit a patient and a bed is needed.',
            manual: {
              steps: [
                'Take the bed request by phone or page from the emergency department',
                'Phone each unit for open beds and expected discharges',
                'Weigh isolation, monitoring and nurse workload to choose a bed',
                'Chase housekeeping to clean the bed and transport to move the patient',
                'Update the bed board and call both units with the plan'
              ],
              time: { value: 40, unit: 'min', per: 'admission' },
              pain: 'Admitted patients wait for hours on emergency stretchers while beds upstairs are empty but not yet known to be free.'
            },
            ai: {
              summary: 'AI predicts discharges and demand, proposes bed matches and lines up cleaning and transport. Nurses decide the placement.',
              tools: ['Qventus Inpatient Capacity', 'LeanTaaS iQueue for Inpatient Flow', 'Epic Grand Central'],
              steps: [
                { by: 'ai', text: 'Likely discharges and admissions are predicted for each unit for the next day' },
                { by: 'ai', text: 'Each bed request is matched to suitable beds by isolation, monitoring and workload' },
                { by: 'ai', text: 'Cleaning and transport tasks are created and put in order automatically' },
                { by: 'human', text: 'House supervisor and charge nurse confirm where each patient goes' },
                { by: 'human', text: 'Physicians and case managers decide when a patient is ready to leave' }
              ],
              time: { value: 20, unit: 'min', per: 'admission' }
            },
            saving: { pct: 50, perWeek: 'about 10 hours per patient flow coordinator' },
            basis: 'Estimate. Based on the share of phone and lookup steps automated. Hospitals using these tools report flow gains: discharge processing time down 50% with LeanTaaS at one 270-bed hospital, and average stay down from 5.41 to 4.74 days with Qventus at another.',
            flows: [
              { doc: 'Bed request', from: 'ed_charge', to: 'nsg_flow', what: 'An admitted patient needs a bed: diagnosis, isolation and monitoring needs.' },
              { doc: 'Expected discharge list', from: 'ward_charge', to: 'nsg_flow', what: 'Which patients are likely to leave today and by when.' },
              { doc: 'Bed assignment', from: 'nsg_flow', to: 'ward_charge', what: 'Which patient is coming to which bed, from where and when.' },
              { doc: 'Transport request', from: 'nsg_flow', to: 'ed_transport', what: 'Move this patient from the emergency department to the assigned bed.' },
              { doc: 'Nurse handoff report', from: 'ed_rn', to: 'ward_rn', what: 'The emergency nurse tells the ward nurse what was done and what is still due.' },
              { doc: 'Transfer acceptance', from: 'nsg_supervisor', to: 'sh_referrer', what: 'Confirms to an outside doctor that the hospital has a bed for a patient being sent in.' },
              { doc: 'Boarding hours report', from: 'nsg_supervisor', to: 'coo', what: 'How long admitted patients waited in the emergency department this week, by unit and cause.' }
            ]
          },
          {
            id: 'nurse_roster',
            name: 'Nurse rostering and shift filling',
            trigger: 'The next six-week schedule opens, or a shift is short because of a sick call or a full ward.',
            manual: {
              steps: [
                'Collect availability and time-off requests on paper and by email',
                'Build the grid by hand against rules on weekends, rest time and skill mix',
                'Guess the patient census for each shift from experience',
                'Post open shifts and phone or text nurses until the holes are filled',
                'Rebalance every shift with floats, overtime and agency nurses',
                'Correct timecards after shift swaps'
              ],
              time: { value: 16, unit: 'h', per: 'six-week unit schedule' },
              pain: 'Managers spend days on a grid that is out of date the moment the census changes or someone calls in sick.'
            },
            ai: {
              summary: 'Software forecasts demand, drafts a rule-compliant roster and offers open shifts to qualified nurses. Managers approve.',
              tools: ['symplr Time and Scheduling', 'UKG Advanced Scheduler'],
              steps: [
                { by: 'ai', text: 'Patient census and acuity are forecast per unit and shift, months ahead' },
                { by: 'ai', text: 'A draft roster is built that respects rest rules, skills and requests' },
                { by: 'ai', text: 'Open shifts are offered first to qualified staff nurses who want hours' },
                { by: 'human', text: 'Charge nurse and staffing coordinator adjust and approve the roster' },
                { by: 'human', text: 'House supervisor makes same-day moves and approves overtime and agency use' }
              ],
              time: { value: 8, unit: 'h', per: 'six-week unit schedule' }
            },
            saving: { pct: 50, perWeek: 'about 1 hour per unit, averaged over the six-week cycle' },
            basis: 'Estimate. Based on symplr, which reports about 50% less time on staffing and timecard tasks (vendor-reported). In a recent survey of 146 health IT leaders, 41% said clinician scheduling was still fully manual.',
            flows: [
              { doc: 'Time-off request', from: 'ward_rn', to: 'nsg_staffing', what: 'Days a nurse cannot work in the next schedule period.' },
              { doc: 'Draft unit schedule', from: 'nsg_staffing', to: 'ward_charge', what: 'The proposed six-week roster with open shifts marked, for the unit to check.' },
              { doc: 'Schedule approval', from: 'nsg_head', to: 'nsg_staffing', what: 'Sign-off of the final roster, including planned overtime.' },
              { doc: 'Staffing request', from: 'ward_charge', to: 'nsg_staffing', what: 'The unit is short for the coming shift and asks for a float or extra nurse.' },
              { doc: 'Float assignment', from: 'nsg_supervisor', to: 'ed_charge', what: 'Tells a unit which float nurse is coming to cover a gap this shift.' },
              { doc: 'Agency shift approval', from: 'nsg_supervisor', to: 'nsg_staffing', what: 'Permission to book an outside agency nurse when no staff nurse can cover.' },
              { doc: 'Agency contract request', from: 'nsg_head', to: 'cno', what: 'Agency nurses needed for the winter surge by unit and week, with the cost against budget, for approval.' }
            ]
          },
          {
            id: 'nurse_hiring',
            name: 'Nurse hiring and license checks',
            trigger: 'A unit has a vacant nurse position that is approved for hiring.',
            manual: {
              steps: [
                'Post the job and read every application',
                'Phone candidates to screen for license, experience and shift preference',
                'Trade emails to find interview times with busy charge nurses',
                'Verify the license, certifications and references one by one',
                'Prepare the offer, the onboarding paperwork and the orientation plan'
              ],
              time: { value: 7, unit: 'h', per: 'hire' },
              pain: 'Good nurses accept another offer while interviews are still being scheduled.'
            },
            ai: {
              summary: 'AI agents screen and rank applicants, answer candidate questions and book interviews. Recruiters and managers choose.',
              tools: ['Workday Recruiting agents (HiredScore, Paradox)', 'UKG Rapid Hire', 'LinkedIn Hiring Assistant'],
              steps: [
                { by: 'ai', text: 'Applications are screened against license, experience and shift requirements' },
                { by: 'ai', text: 'A chat agent answers candidate questions and books interviews into calendars' },
                { by: 'ai', text: 'License and certification checks are requested and tracked automatically' },
                { by: 'human', text: 'Recruiter and charge nurse interview and decide who gets an offer' },
                { by: 'human', text: 'HR approves pay outside the band and reviews any license restriction' }
              ],
              time: { value: 3.5, unit: 'h', per: 'hire' }
            },
            saving: { pct: 50, perWeek: 'about 9 hours per recruiter' },
            basis: 'Estimate. Based on vendor-reported results for Workday recruiting agents (57% less screening time) and UKG Rapid Hire (up to 90% of repetitive hiring tasks automated), discounted because interviews and license review stay human.',
            flows: [
              { doc: 'Job requisition', from: 'ward_charge', to: 'nsg_recruiter', what: 'An approved vacancy with the unit, shift pattern and experience needed.' },
              { doc: 'License verification', from: 'sh_regulator', to: 'nsg_recruiter', what: 'The state board confirms an active nursing license with no restrictions.' },
              { doc: 'Candidate shortlist', from: 'nsg_recruiter', to: 'ward_charge', what: 'The screened applicants worth interviewing, with license and experience checked.' },
              { doc: 'Pay exception request', from: 'nsg_recruiter', to: 'nsg_hr_mgr', what: 'An offer above the pay band for a critical care nurse, with the reason and what the rest of the unit earns.' },
              { doc: 'Offer approval', from: 'nsg_head', to: 'nsg_recruiter', what: 'Sign-off on the pay and start date before the offer goes out.' },
              { doc: 'Orientation plan', from: 'nsg_educator', to: 'ward_charge', what: 'Classes, bedside shifts and skills to sign off for a newly hired nurse, week by week.' },
              { doc: 'Turnover and exit report', from: 'nsg_hr_mgr', to: 'nsg_head', what: 'Who left and from which unit, the reasons given in exit interviews and the vacancies that follow.' }
            ]
          }
        ]
      },

      {
        id: 'exec_office',
        name: 'Executive Office',
        purpose: 'Sets direction, answers to the board and the regulators, and watches quality, safety and money.',
        exec: 'ceo',
        kind: 'exec',
        meetings: ['Executive team meeting', 'Board quality committee', 'Patient safety huddle', 'Medical executive committee'],
        roles: [
          { id: 'exec_quality', title: 'Vice President of Quality and Safety', level: 'director', sizes: [0, 0, 1], station: 'office', tasks: [
            'Reviewing the hospital scorecard before the board quality committee',
            'Leading the root cause analysis of a wrong-site surgery near miss',
            'Preparing for an unannounced accreditation survey',
            'Reviewing sepsis bundle compliance: {pct} points below the target',
            'Approving the quarterly quality data submission to Medicare'
          ] },
          { id: 'exec_quality_mgr', title: 'Quality and Risk Manager', level: 'manager', sizes: [0, 1, 1], station: 'desk', tasks: [
            'Triaging {count} new incident reports from the units',
            'Interviewing staff after a patient fall with injury',
            'Checking the abstraction sample for the sepsis measure',
            'Answering a complaint letter from {name}',
            'Notifying the liability carrier of a possible malpractice claim'
          ] },
          { id: 'exec_analyst', title: 'Decision Support Analyst', level: 'senior', sizes: [0, 1, 2], station: 'desk', tasks: [
            'Building the monthly dashboard of volumes, length of stay and margin',
            'Explaining why surgical cases were {pct}% under budget',
            'Modeling the return on a second CT scanner costing {bigamt}',
            'Pulling readmission rates by diagnosis for the board report',
            'Checking that finance and quality report the same discharge count'
          ] },
          { id: 'exec_abstractor', title: 'Clinical Quality Abstractor', level: 'staff', sizes: [0, 1, 3], station: 'desk', reportsTo: 'exec_quality_mgr', tasks: [
            'Abstracting sepsis case {n}: finding the time of the first antibiotic',
            'Entering {count} stroke cases into the national registry',
            'Checking whether blood cultures were drawn before antibiotics',
            'Validating AI-extracted answers against the chart',
            'Submitting the quarterly measure file before the deadline'
          ] },
          { id: 'exec_ea', title: 'Executive Assistant', level: 'staff', sizes: [0, 1, 3], station: 'desk', tasks: [
            'Scheduling the board of trustees meeting for {time}',
            'Collecting department reports for the board report',
            'Preparing the agenda for the medical executive committee',
            'Booking a meeting between the CEO and a delegation from {co}',
            'Printing name cards for the accreditation survey team'
          ] },
          { id: 'exec_fellow', title: 'Administrative Fellow', level: 'intern', sizes: [0, 0, 1], station: 'desk', reportsTo: 'exec_analyst', tasks: [
            'Shadowing the Chief Operating Officer at the daily bed meeting',
            'Benchmarking emergency wait times against {count} peer hospitals',
            'Drafting a business case for a new infusion center',
            'Taking minutes at the patient safety huddle',
            'Summarizing patient survey comments for the executive team'
          ] }
        ],
        workflows: [
          {
            id: 'quality_reporting',
            name: 'Quality measure abstraction and reporting',
            trigger: 'A month of discharges is ready to be sampled for required quality measures and registries.',
            manual: {
              steps: [
                'Pull the sample of cases for each measure',
                'Read each chart to find times, doses and results buried in notes',
                'Answer dozens of data elements per case in the abstraction tool',
                'Have a second nurse abstract a share of cases again to check accuracy',
                'Submit the files and build scorecards for the quality committee'
              ],
              time: { value: 45, unit: 'min', per: 'case' },
              pain: 'Nurses spend their days hunting for timestamps, so only a sample is reviewed and feedback reaches clinicians months late.'
            },
            ai: {
              summary: 'A language model reads the whole chart, proposes each answer with its source and flags doubtful ones. Abstractors validate.',
              tools: ['Carta Healthcare', 'Claude Opus 5.6 or GPT-6.3 over the chart'],
              steps: [
                { by: 'ai', text: 'Every eligible case is read, not just a sample' },
                { by: 'ai', text: 'Each data element is answered with a link to the note, lab or order it came from' },
                { by: 'ai', text: 'Low-confidence answers and failed cases are flagged for review' },
                { by: 'human', text: 'Abstractor validates flagged answers and a sample of the rest' },
                { by: 'human', text: 'Quality leaders sign the submission and decide what to improve' }
              ],
              time: { value: 15, unit: 'min', per: 'case' }
            },
            saving: { pct: 67, perWeek: 'about 15 hours per quality abstractor' },
            basis: 'Estimate. Based on a study in NEJM AI at a US academic health system, where a language model matched manual abstraction of the sepsis measure in about 90% of cases. Assumes abstractors validate flagged cases. No audited time figure exists.',
            flows: [
              { doc: 'Measure case list', from: 'exec_quality_mgr', to: 'exec_abstractor', what: 'The sampled discharges to abstract this month for each quality measure.' },
              { doc: 'Abstracted case file', from: 'exec_abstractor', to: 'exec_quality_mgr', what: 'The answers for each case, with pass or fail on every measure.' },
              { doc: 'Sepsis case feedback', from: 'exec_quality_mgr', to: 'ed_chief', what: 'Which sepsis cases missed the antibiotic or fluid targets, and why.' },
              { doc: 'Quality scorecard', from: 'exec_quality_mgr', to: 'cmo', what: 'Measure results by service, with the cases that failed.' },
              { doc: 'Submission sign-off', from: 'exec_quality', to: 'exec_quality_mgr', what: 'Approval to send the quarterly quality data, once the failed cases have been checked a second time.' },
              { doc: 'Quality measure submission', from: 'exec_quality_mgr', to: 'sh_regulator', what: 'The required measure results, sent every quarter and published for the public.' }
            ]
          },
          {
            id: 'board_report',
            name: 'Board quality and finance report',
            trigger: 'The monthly board of trustees meeting is two weeks away.',
            manual: {
              steps: [
                'Ask every department for its numbers and commentary by email',
                'Pull volumes, length of stay and margin from separate systems',
                'Chase late reports and fix figures that disagree',
                'Paste tables and charts into one document and write the summary',
                'Circulate drafts to the executives and merge their edits'
              ],
              time: { value: 30, unit: 'h', per: 'board report' },
              pain: 'The report is assembled by hand every month, so executives see the numbers only days before the trustees do.'
            },
            ai: {
              summary: 'AI pulls figures from finance and clinical systems, drafts variance commentary and flags mismatches. Executives edit the message.',
              tools: ['Microsoft 365 Copilot', 'Claude Opus 5.6', 'Workday Adaptive Planning'],
              steps: [
                { by: 'ai', text: 'Volumes, quality results and finance figures are pulled with their source noted' },
                { by: 'ai', text: 'Variance commentary and a first summary are drafted' },
                { by: 'ai', text: 'Numbers that disagree between departments are flagged' },
                { by: 'human', text: 'Analyst checks the figures and the executives rewrite the message' },
                { by: 'human', text: 'Chief Executive Officer approves what goes to the trustees' }
              ],
              time: { value: 12, unit: 'h', per: 'board report' }
            },
            saving: { pct: 60, perWeek: 'about 4 hours across the executive office' },
            basis: 'Estimate. Based on finance teams reporting forecast and reporting cycles cut from weeks to days with planning AI (vendor-reported by Workday), applied to a 30-hour monthly report with human review kept.',
            flows: [
              { doc: 'Department report request', from: 'exec_ea', to: 'rev_head', what: 'Asks for the monthly numbers and commentary for the board report.' },
              { doc: 'Revenue cycle report', from: 'rev_head', to: 'exec_analyst', what: 'Claims billed, cash collected, denial rate and days in accounts receivable.' },
              { doc: 'Nurse staffing report', from: 'nsg_head', to: 'exec_analyst', what: 'Vacancies, overtime and agency hours by unit for the month.' },
              { doc: 'Patient safety report', from: 'exec_quality', to: 'exec_analyst', what: 'Serious events, infection and sepsis results and readiness for an unannounced survey, for the trustees.' },
              { doc: 'Patient comment summary', from: 'exec_fellow', to: 'exec_analyst', what: 'Survey comments of the month grouped into themes, with how often each theme came up.' },
              { doc: 'Draft board report', from: 'exec_analyst', to: 'cfo', what: 'The assembled report with volumes, quality and finance, for executive edits.' },
              { doc: 'Final board report', from: 'exec_ea', to: 'ceo', what: 'The approved report that goes to the trustees.' }
            ]
          }
        ]
      }
    ],

    quests: [
      {
        id: 'patient_journey',
        title: 'Follow a patient from the emergency door to discharge',
        intro: 'A patient with chest pain has just walked in. Trace the visit through triage, the wait for a bed, the ward and the way home.',
        xp: 150,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_patient', text: 'Find a Patient in the emergency waiting area.', learn: 'Nobody is turned away at the emergency door. The paperwork has to keep up with the care.' },
          { type: 'role', role: 'ed_triage', text: 'Find the Triage Nurse and click them.', learn: 'Triage sets the order of care by urgency, not by arrival time.' },
          { type: 'doc', doc: 'Triage note', text: 'Turn on satellite view and catch a Triage note on its way to the physician.', learn: 'The acuity level in the triage note decides how long a patient can safely wait.' },
          { type: 'workflow', workflow: 'ed_charting', text: 'Open Emergency visit documentation and compare manual with AI.', learn: 'An ambient scribe drafts the note. Diagnosis and treatment stay with the physician.' },
          { type: 'doc', doc: 'Bed request', text: 'Catch a Bed request going from the emergency department to patient flow.', learn: 'Admitted patients often wait hours for a bed. That wait is called boarding.' },
          { type: 'dept', dept: 'ward', text: 'Go up to the Inpatient Ward.', learn: 'Nurses are at the bedside day and night. Physicians come by on rounds.' },
          { type: 'role', role: 'ward_hospitalist', text: 'Find the Hospitalist who takes over the patient.', learn: 'The hospitalist directs the stay and decides when the patient can go home.' },
          { type: 'doc', doc: 'Discharge summary', text: 'Catch a Discharge summary leaving for the Referring Physician.', learn: 'The stay ends outside the building: the family doctor must know what happened.' }
        ]
      },
      {
        id: 'bill_journey',
        title: 'Follow a hospital bill from coding to payment',
        intro: 'The patient has gone home. Now the stay has to become codes, a claim and money, and the insurer may say no.',
        xp: 140,
        steps: [
          { type: 'dept', dept: 'access_billing', text: 'Go to the Patient Access and Billing floor.', learn: 'A hospital is paid after the fact, and only for what is documented and coded.' },
          { type: 'role', role: 'rev_coder', text: 'Find a Medical Coder and click them.', learn: 'Coders translate the chart into diagnosis and procedure codes. The codes set the price.' },
          { type: 'workflow', workflow: 'coding', text: 'Open Medical coding and compare manual with AI.', learn: 'AI codes routine charts by itself. Coders keep the complex ones and audit the rest.' },
          { type: 'doc', doc: 'Insurance claim', text: 'Catch an Insurance claim on its way out of the building.', learn: 'The claim is the bill: codes, charges and the authorization number.' },
          { type: 'stakeholder', stakeholder: 'sh_insurer', text: 'Find the Health Insurer that receives the claim.', learn: 'Insurers pay most of the bill, and they deny a share of claims on the first pass.' },
          { type: 'doc', doc: 'Remittance advice', text: 'Catch a Remittance advice coming back from the insurer.', learn: 'It lists what was paid and gives a reason code for every line that was not.' },
          { type: 'role', role: 'rev_denials', text: 'Find the Denials and Appeals Specialist.', learn: 'A denial is not final. It can be corrected, resubmitted or appealed with evidence.' },
          { type: 'workflow', workflow: 'denials', text: 'Open Claim denial management and appeals and compare manual with AI.', learn: 'Insurers review claims with AI too. Hospitals now answer with AI-drafted appeals that a person checks.' }
        ]
      },
      {
        id: 'medication_journey',
        title: 'Follow a medication list from home to the bedside',
        intro: 'A new patient takes nine drugs at home and remembers five. See how the hospital finds out what is true before giving a dose.',
        xp: 110,
        steps: [
          { type: 'stakeholder', stakeholder: 'sh_inpatient', text: 'Find an Inpatient in a bed on the ward.', learn: 'Patients often cannot list their own medications, doses or the last time they took them.' },
          { type: 'role', role: 'rx_medhx', text: 'Find the Medication History Technician.', learn: 'A trained technician builds the home medication list from several sources.' },
          { type: 'doc', doc: 'Home medication list', text: 'Catch a Home medication list going to the Clinical Pharmacist.', learn: 'The home list is the baseline. Every inpatient order is compared against it.' },
          { type: 'workflow', workflow: 'med_rec', text: 'Open Admission medication reconciliation and compare manual with AI.', learn: 'AI assembles a draft from pharmacy fill data. People confirm it with the patient.' },
          { type: 'doc', doc: 'Medication discrepancy note', text: 'Catch a Medication discrepancy note on its way to the Hospitalist.', learn: 'The pharmacist recommends. The physician decides what to continue or stop.' },
          { type: 'dept', dept: 'pharmacy', text: 'Visit the Pharmacy.', learn: 'Every order is checked by a pharmacist before a dose reaches the patient.' }
        ]
      }
    ],

    quiz: [
      { q: 'What decides the order in which emergency patients are seen?', options: ['The acuity level set at triage', 'Arrival time', 'Insurance status', 'Age'], answer: 0, why: 'Triage ranks patients by how urgently they need care, so the sickest are seen first.' },
      { q: 'What mainly sets how much an insurer pays for an inpatient stay?', options: ['The number of nurses on the ward', 'The length of the discharge summary', 'The diagnosis and procedure codes on the claim', 'The hour of admission'], answer: 2, why: 'The codes place the stay in a diagnosis-related group with a set payment, so documentation and coding drive revenue.' },
      { q: 'What is a prior authorization?', options: ['A patient consent form', 'Insurer approval required before a drug or procedure', 'A physician license', 'A discharge order'], answer: 1, why: 'Without the approval on file the insurer can refuse to pay, even when the care was appropriate.' },
      { q: 'Which executive is accountable for nursing practice on every unit?', options: ['Chief Medical Officer', 'Chief Operating Officer', 'Chief Financial Officer', 'Chief Nursing Officer'], answer: 3, why: 'Charge nurses work day to day with the physician chief of their floor, but nursing standards and staffing belong to the Chief Nursing Officer.' },
      { q: 'What can a hospital do when an insurer denies a claim?', options: ['Nothing, the money is lost', 'Bill the referring physician', 'Correct and resubmit it, or appeal with clinical evidence'], answer: 2, why: 'Denials can be fixed or appealed, and many are overturned when someone takes the time to do it.' },
      { q: 'When AI drafts a clinical note or a radiology impression, who owns what is signed?', options: ['The clinician who reviews and signs it', 'The software vendor', 'The IT department'], answer: 0, why: 'A draft is a suggestion. The clinician who signs is responsible for the content and for the decision.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
