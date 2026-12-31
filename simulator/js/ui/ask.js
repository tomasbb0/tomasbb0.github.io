/* Cutaway: ask for a shadowing (OS.Ask).
   The visitor says whom they want to shadow: a function, a department, a job title, a level or a plain wish ("somebody
   who approves claims"). A short list of fitting people comes at once; a click starts the shadowing.

     OS.Ask.open({ q, deptId, orgId, from })   opens the panel. q: text already typed; deptId: that department's people;
                                               orgId: that industry instead of the open company; from: the button it hangs on
     OS.Ask.close()       OS.Ask.isOpen()
     OS.Ask.find(text, { orgId, sizeIdx, world })   the matching alone, no DOM (works in node), see part 1
     OS.Ask.choose(hit)                        starts the shadowing of one hit, also in another company
     OS.Ask.surprise()                         picks somebody and starts
     OS.Ask.mount(tools)                       puts the button into the HUD's top tools
     OS.Ask.button(cls)                        the same button as HTML for the start map: ask-intro under its words, ask-map in its header
     OS.Ask.decorate(cardBody, deptId)         the ways in on the details card: a department, or the company overview

   Any element with data-ask="open" opens the panel; data-ask-dept and data-ask-org narrow it. The key is "/".
   Part 1 finds people in the data of all ten companies: words of titles, departments, tasks, documents, tools and
   workflows, plus a list of functions in the words visitors use. Nothing is sent anywhere. Part 2 is the panel.
   Test hooks (hash, read once): ask=1, askq=text, askdept=claims, askorg=bank. Check with tools/test-ask.js. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});
  var Ask = (OS.Ask = OS.Ask || {});
  var doc = root.document || null;

  /* ====================================================================================================
     Part 1. Who fits? Text in, people out.
     ==================================================================================================== */

  /* ---------- words ---------- */
  var JOINED = [[/\bfp\s?&\s?a\b/gi, 'fpna'], [/\bm\s?&\s?a\b/gi, 'mergers'], [/\br\s?&\s?d\b/gi, 'research'], [/\ba\s?&\s?e\b/gi, 'emergency'], [/\bl\s?&\s?d\b/gi, 'learning'], [/\bp\s?&\s?l\b/gi, 'budget'],
    [/\be-?\s?commerce\b/gi, 'ecommerce'], [/\be-?mails?\b/gi, 'email'], [/\bx-?\s?rays?\b/gi, 'xray'], [/\bc-?\s?(suite|level)\b/gi, 'csuite'], [/\be-?discovery\b/gi, 'ediscovery'], [/\bcheck-in\b/gi, 'checkin'],
    [/\bhand(?:s|ing)?[- ]?offs?\b/gi, 'handoff'], [/\bwork from home\b/gi, ' '], [/\bco-ceo\b/gi, 'ceo'], [/\b(?:an?\s+)?(?:lots?|loads|tons|plenty|bunch)\s+of\b/gi, ' '], [/\bcar\s?wash\b/gi, 'car washing'], [/\bA\.?I\.?(?![\w])/g, 'ai']];
  var IT = /\b(?:I\.?T\.?)(?=$|[^\w'’])/g;                                    // the department, not the pronoun
  var IT_LOW = /(^\s*(?=it\s+(?!is\b|was\b|would\b|has\b|should\b|can\b)[a-z])|\b(?:from|in|at|the)\s+(?=it\s+[a-z])|(?:^|\b(?:from|in|at|for|the|an?|with)\s+)(?=it(?:\s*$|\s+(?:department|dept|team|support|guy|guys|girl|person|people|desk|help|service|security|manager|head|specialist|staff|worker|department's)\b)))it\b/gi;
  /* words that say nothing about the job */
  var STOP = {};
  ('a an the of to in on at for from with and or by as is are am be been was were do does did done who whom whose which that this these those it its i im id ill ive me my mine you your he she they them their his her him we our us '
    + 'want wants wanted wanna would like love need needs wish please can could may might should shall will hi hey hello shadow shadowing shadows follow following watch watching see seeing meet meeting visit show find finds get give let lets look looking pick choose try '
    + 'somebody someone anybody anyone everybody everyone nobody person persons guy guys man men woman women lady gentleman girl boy one ones some any all whoever people folks human being '
    + 'work works working worker workers job jobs role roles position positions profession occupation function functions department departments dept team teams division unit area section employee employees staff colleague colleagues '
    + 'day days daily life around about how what when where why there here have has having had doing being handle handles handling deal deals dealing responsible responsibility duty duties care cares takes take taking looks after charge '
    + 'kind sort type really just maybe perhaps also very much many more most into onto over under up down out off than then so if but not no yes ok okay thing things stuff something anything everything company business firm organisation organization place '
    + 'spend spends day next today now right time other another different new good best interesting big small every each per etc via using use uses used able go goes going come comes say says said called name named '
    + 'actually simply mainly mostly usually normally sometimes always often example person\'s their\'s').split(' ').forEach(function (w) { STOP[w] = 1; });

  /* the same little words the way they are typed in a hurry ... */
  var TYPO = {};
  ('from:frm fomr rfom ofrm fom fron frim fro frmo ffrom fromm|the:hte teh th tha thr thw|and:adn nad an4|want:wnat wnt wna wan wana wanna wat|with:wiht wih wit whit wth|who:woh whos whoo|what:whats wath waht|where:wheres|how:hows|there:theres|that:thats taht tath|let:lets lemme|give:gimme|going:gonna gotta|not:dont cant wont isnt doesnt|'
    + 'please:pls plz plss plese thx thanks thank cheers|you:u ur youre|are:r|someone:smb smbd sb sbd some1 sum1 any1 sm1 som1|person:prson persn perosn|people:ppl peeps poeple peple|department:dep depto dpt depart deparment|like:lik liek lke|would:woud wuold|shadow:shdow shadw shaddow shadoww|follow:folow folllow|works:wroks|something:smth sth')
    .split('|').forEach(function (g) { var k = g.split(':'); k[1].split(' ').forEach(function (w) { TYPO[w] = k[0]; }); });
  var LITTLE = ('somebody someone anybody anyone everybody everyone person persons people whoever shadow shadowing shadows follow following would please function functions department departments teams worker workers working works '
    + 'employee employees colleague colleagues company responsible handle handles handling something anything profession position occupation wanted there their which those about today really maybe').split(' '), LITTLE4 = 'want with from that this like love team work what does have show'.split(' ');
  /* ... and what is probably being typed when a word is not finished yet: in a sentence that has said nothing so far, after
     "from" or "in", and behind a word that already said something ("claims depar") */
  var HALF = { open: 'want wanted would like shadow shadowing follow following watch see meet visit spend show somebody someone anybody anyone everybody person people from with who whoever that which whose works working there the please today', prep: 'the their this that your our these function functions department departments team teams company', tail: 'department departments team teams function person people from who that which with and works working job role position please for of in at' };
  Object.keys(HALF).forEach(function (k) { HALF[k] = HALF[k].split(' '); });

  var IRREG = { medical: 'medical', medication: 'medication', medications: 'medication', care: 'care', cares: 'care', paid: 'pay', bought: 'buy', sold: 'sell', sales: 'sale', taught: 'teach', wrote: 'write', written: 'write', built: 'build', kept: 'keep', drew: 'draw', drove: 'drive', driven: 'drive', data: 'data', hired: 'hire', hiring: 'hire', hires: 'hire',
    analyses: 'analys', analysis: 'analys', analyst: 'analyst', analyze: 'analys', analyse: 'analys', analyzes: 'analys', analyzing: 'analys', analytics: 'analyt', customs: 'customs', accounts: 'accounts', production: 'production', product: 'product', products: 'product',
    warehouses: 'warehouse', warehousing: 'warehouse', nurses: 'nurse', nursing: 'nurse', nurse: 'nurse', business: 'business', process: 'process', media: 'media', news: 'news', lens: 'lens', logistics: 'logist', physics: 'physic', police: 'police', policies: 'policy', policy: 'policy',
    trainee: 'trainee', trainees: 'trainee', employer: 'employer', officer: 'officer', officers: 'officer', office: 'office', offices: 'office', tariffs: 'tariff', ceo: 'ceo', hr: 'hr', rental: 'rent', rentals: 'rent', renter: 'renter', renters: 'renter', ships: 'ship', shipping: 'ship', shipment: 'ship', shipments: 'ship',
    marketing: 'marketing', meeting: 'meeting', meetings: 'meeting', hearing: 'hearing', hearings: 'hearing', lawyer: 'lawyer', lawyers: 'lawyer', law: 'law', laws: 'law', designer: 'design', designers: 'design', cars: 'car', assurance: 'assurance', insurance: 'insur', costs: 'cost', leases: 'lease', leasing: 'lease', bias: 'bias', gas: 'gas', bus: 'bus', campus: 'campus', status: 'status' };
  var KEEP = {};
  (' customer order number paper letter center centre matter offer computer corner partner power water counter tower peer career theater theatre member supplier broker dealer banker teller director doctor factor sector vendor investor container carrier courier cover folder '
    + 'tender render quarter chapter user server buffer layer meter passenger operator question station vacation nation action motion portion section session mission version vision pension auction junction moment comment element segment hospital capital total metal legal local final '
    + 'general internal special social signal journal animal annual manual digital people advance retailer retail trader engineer career cashier premier barrier').split(' ').forEach(function (w) { if (w) KEEP[w] = 1; });
  function undouble(s) { return /([bcdfgkmnprtvz])\1$/.test(s) ? s.slice(0, -1) : s; }
  /* a light stemmer: approve, approves, approving, approval all become "approv" */
  var STEMS = {};
  function stem(w) { var s = STEMS['$' + w]; return s === undefined ? (STEMS['$' + w] = cutEnd(w)) : s; }
  function cutEnd(w) {
    if (Object.prototype.hasOwnProperty.call(IRREG, w)) return IRREG[w];
    if (w.length <= 3) return w;
    if (/ies$/.test(w) && w.length > 4) w = w.slice(0, -3) + 'y';
    else if (/(ss|x|ch|sh|zz)es$/.test(w)) w = w.slice(0, -2);
    else if (/[^siu]s$/.test(w)) w = w.slice(0, -1);
    if (Object.prototype.hasOwnProperty.call(IRREG, w)) return IRREG[w];
    if (KEEP[w]) return w;
    var m;
    if (/ing$/.test(w) && /[aeiouy]/.test(w.slice(0, -3)) && w.length > 5) { w = undouble(w.slice(0, -3)); if (KEEP[w]) return w; }
    else if (/eed$/.test(w)) { /* need, proceed */ }
    else if (/ed$/.test(w) && /[aeiouy]/.test(w.slice(0, -2)) && w.length > 4) { w = undouble(w.slice(0, -2)); if (KEEP[w]) return w; }
    else if (/(eer|ieu)$/.test(w)) return w;
    else if (/([aiu]t|ct|vis)or$/.test(w) && w.length > 6) w = w.slice(0, -2);
    else if (/er$/.test(w) && w.length > 5) w = undouble(w.slice(0, -2));
    else if (/ist$/.test(w) && w.length > 7) w = w.slice(0, -3);
    if ((m = /^(.{3,})ment$/.exec(w))) w = m[1];
    if ((m = /^(.{4,})(?:ation|ition)$/.exec(w))) w = m[1];
    else if ((m = /^(.{4,})at(?:e|or)?$/.exec(w)) && w.length > 7) w = m[1];
    else if ((m = /^(.{3,}[st])ion$/.exec(w))) w = m[1];
    if ((m = /^(.{5,})(?:ance|ence|ancy|ency)$/.exec(w))) w = m[1];
    if ((m = /^(.{4,})(?:ic|i)al$/.exec(w))) w = m[1]; else if ((m = /^(.{4,})al$/.exec(w))) w = m[1];
    if (w.length > 3 && /e$/.test(w)) w = w.slice(0, -1);
    if (w.length > 3 && /[^aeiou]y$/.test(w)) w = w.slice(0, -1) + 'i';
    return w;
  }
  function plain(s) {
    s = String(s == null ? '' : s);
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* very old browser */ }
    JOINED.forEach(function (j) { s = s.replace(j[0], j[1]); });
    return s.replace(IT, ' infotech ').replace(/&/g, ' and ').toLowerCase();
  }
  function wordsOf(s) { return plain(s).split(/[^a-z0-9]+/).filter(Boolean); }

  /* verbs that hardly narrow a wish down: they help to choose between people, but a person without them still fits */
  var LIGHT = {}; ('talk talks talking speak speaks make makes making help helps helping decide decides deciding start starts stop stops keep keeps put puts bring brings send sends sending ask asks tell tells answer answers know knows think thinks run runs running set sets sit sits stand stands '
    + 'move moves read reads turn turns change changes hold holds chase chases chasing fight fights push pushes pull pulls carry carries feed feeds fix fixes fixing check checks checking write writes writing draw draws manage manages organize organizes organise organises prepare prepares support supports '
    + 'investigate investigates investigating track tracks follow-up pay pays paying buy sell build builds building plan plans open opens opening close closes closing lead leads treat treats serve serves cover covers prove proves solve solves work deliver delivers collect collects sort sorts load loads order orders').split(' ').forEach(function (w) { LIGHT[w] = 1; });

  /* words that mean the same in this place: whoever types one also finds the others */
  var SAME = ('approve sign authorize authorise signoff,pay payment settle payout,check review verify inspect control,fix repair mend resolve,talk speak call phone telephone,buy purchase procure,teach train coach educate,write draft compose,clean wash,'
    + 'complaint complain unhappy angry dissatisfied,customer client,car vehicle automobile,truck lorry van,bill invoice,money cash fund,plan schedule roster,doctor physician,medicine medication drug pill,boat vessel ship,plane air flight airplane aircraft,'
    + 'parcel package carton,shop store,phone hotline callcenter,salary wage pay payroll,refund reimburse,fire accident loss damage,crash accident collision,theft steal shrink shoplift,rule regulation policy regulatory,negotiate bargain,'
    + 'tax vat,test testing trial,report reporting,estimate assess evaluate appraise,measure gauge calibrate,contract agreement,loan mortgage lend credit,house home property building,file record archive folder,number figure,deadline date docket,'
    + 'interview candidate applicant,travel trip expense,flood storm hurricane catastrophe,scan image imaging,blood sample specimen,shipment cargo freight consignment,container pallet crate,shelf rack,price pricing rate,discount markdown promotion,stock inventory').split(',')
    .map(function (g) { return g.split(' ').map(stem); });
  var SAME_OF = {};
  SAME.forEach(function (g) { g.forEach(function (a) { g.forEach(function (b) { if (a !== b) { SAME_OF[a] = SAME_OF[a] || []; if (SAME_OF[a].indexOf(b) < 0) SAME_OF[a].push(b); } }); }); });

  /* ---------- functions, in the words visitors use ----------
     [ what is typed (several with |), job titles that are it, departments that are it, titles that do it too ]
     The law firm's titles and departments carry "@lawfirm " in front: only there is a partner a lawyer. */
  var LEX = [
    ['hr|human resources|human resource|personnel|people team|people and culture|people partner|talent|staff matters', /\bHR\b|human resources|people (partner|officer|and talent)|talent|recruit|payroll/i, /\bHR\b|\bpeople\b|talent/i],
    ['hires people|people person', /recruit|HR |human resources/i, null],
    ['recruiter|recruiting|recruitment|hire|hires|hiring|headhunter|headhunting|talent acquisition|new hires|job interviews|candidates|applicants', /recruit|talent acquisition/i, null, /\bHR\b|human resources|people and talent|head of people/i],
    ['payroll|salaries|salary|wages|payslips|paychecks', /payroll/i, null],
    ['training|trainer|teacher|teaches|educator|learning|learning and development|courses|coach', /educator|learning and development/i, null],
    ['finance|financial|money|numbers|controlling|finances', /financ|controller|treasur|accountant|accounts (payable|receivable)|fpna|fp&a|payroll|audit/i, /financ|treasury/i],
    ['accountant|accounting|accountancy|bookkeeper|bookkeeping|books|ledger|closes the books|balance sheet|tax|taxes', /accountant|controller|general ledger|accounts (payable|receivable)|\baccounting/i, null],
    ['accounts payable|pays the bills|pays bills|pays invoices|pays the invoices|pays suppliers|supplier invoices|pays the suppliers', /accounts payable|freight audit/i, null],
    ['accounts receivable|collections|debt|debts|debt collector|debtors|credit control|unpaid invoices|overdue invoices|overdue|late payers|chases payments|chases money|chases customers', /accounts receivable|collections|credit controller|credit and billing/i, null],
    ['billing|biller|medical billing|hospital bills|invoicing|invoices|sends invoices|writes invoices|sends the bills', /billing|biller|accounts receivable|credit controller|project accountant/i, null],
    ['budget|budgets|budgeting|forecast|forecasts|forecasting|financial planning|fpna', /financial planning|fp&a|financial analyst|performance analyst|decision support/i, null],
    ['auditor|audit|audits|internal audit|internal auditor', /audit/i, null],
    ['trader|traders|trading|dealer|currencies|currency|foreign exchange|fx|money market|markets', /\bfx\b/i, /treasury/i],
    ['treasury|treasurer|liquidity', /treasur|liquidity|\bfx\b|asset and liability/i, /treasury/i],
    ['infotech|tech|technology|computer|computers|information technology|technical', /\bIT\b|service desk|systems administrator|information security|information officer|technology officer|software|applications (analyst|engineer|manager)|platform engineer/i, /\bIT\b|\btech\b|technology|platform|^engineering$/i],
    ['help desk|helpdesk|service desk|infotech support|infotech help|tech support|fixes computers|fixes laptops|computer problems|laptops|passwords|password|computer support|fixes the computers', /service desk|IT support|systems administrator/i, null],
    ['developer|developers|programmer|programmers|programming|coder|coding|codes|writes code|software|software engineer|software developer|web developer|app developer|builds software|makes the software|code', /software engineer|integration developer|platform engineer|firmware|\bAI engineer|site reliability|legal (applications )?engineer/i, null],
    ['devops|sre|uptime|keeps the site up|outages|outage|incidents|on call', /site reliability|platform engineer/i, null],
    ['cloud|infrastructure|servers|server|network|networks', /site reliability|platform engineer|systems administrator/i, null],
    ['data|data science|data scientist|data analyst|data analysis|analytics|statistics|statistician|machine learning|ml|big data', /\bdata\b|\bAI\b engineer|catastrophe model|decision support/i, /\bdata\b/i],
    ['ai|artificial intelligence|automation|automates|robots|chatgpt|agents and automation', /\bAI\b|legal engineer|automation|innovation/i, /\bAI\b/i],
    ['hacker|hackers|cyber|cybersecurity|cyber security|phishing|cyber attacks', /information security|security engineer/i, null, /security (compliance|and compliance)|platform and security/i],
    ['infotech security|information security|infosec|security', /information security|security (engineer|analyst|compliance|and compliance)|platform and security/i, null],
    ['security guard|guard|guards|shoplifters|shoplifting|thieves|thief|theft|store detective|bouncer', /loss prevention|exit gate|gatehouse/i, null],
    ['sales|sale|sell|sells|selling|seller|salesperson|salesman|saleswoman|sales rep|commercial|commerce|new business|new customers|closes deals|sales team|wins customers|new clients|business development',
      /\bsales (manager|agent|develop|representative|operations)|\bsales$|account executive|business development|relationship manager|commercial officer|revenue officer|growth officer|key account|telesales|solutions engineer|pursuit|corporate and partner sales|distribution$|banking officer/i, /\bsales\b|distribution$|business development/i],
    ['cold calls|cold calling|telesales|sells on the phone|sells by phone|telemarketing', /telesales|sales development|direct sales|inside sales/i, null],
    ['shop assistant|store assistant|sales assistant|store clerk|shop floor|shop worker|sells clothes|sells in the shop|works in a shop|works in a store|helps shoppers', /sales associate/i, /flagship store/i],
    ['retail|store|shop', /sales associate|cashier|stockroom|store manager|department supervisor|director of stores/i, /flagship store/i],
    ['cashier|till|checkout|cash register|cash desk|takes the money', /cashier|teller/i, null],
    ['marketing|marketer|advertising|advertisement|ads|adverts|campaign|campaigns|promotion|promotions|seo|newsletter|newsletters', /marketing|marketer|campaign|brand|loyalty|martech|growth marketer/i, /marketing/i],
    ['brand|branding|logo', /brand/i, null],
    ['social media|instagram|tiktok|linkedin posts|posts on instagram|content|influencers|blog|blogs', /social media|content/i, null],
    ['designer|design|designs|graphic design|graphics|creative|artist|draws|illustrator|photoshop|figma', /designer|design (manager|engineer)|creative/i, /design/i],
    ['ux|ui|user experience|user research|usability', /ux researcher|product designer|design manager/i, null],
    ['product|product manager|product owner|roadmap|decides what to build|features', /product manager|director of product|product officer|product owner/i, /^product/i],
    ['customer service|customer support|customer care|support|call center|call centre|callcenter|contact center|contact centre|hotline|phone support|answers the phone|answers phones|answers calls|answers the phones|on the phone|telephone|phone calls|client service|helps customers',
      /customer (service|support|care|contact)|contact center|support (team|specialist|engineer|operations)|service advisor|trainee advisor|telesales|patient access rep/i, /customer (service|support|care|contact)|contact center/i],
    ['complaints|complaint|angry customers|unhappy customers|complaints handler|angry clients', /complaint|dispute|customer (care|service|support)/i, null],
    ['claims|claim|claims handler|insurance claims|accidents|damages|loss adjuster|adjuster', /claim|damage|denials/i, /claims|damage/i],
    ['underwriter|underwriting|decides who gets insured|insures people|accepts risks|insurance policies', /underwrit|risk control surveyor/i, /underwriting/i],
    ['actuary|actuaries|actuarial|mathematician|mathematics|maths|math|probability|calculates premiums|premiums', /actuar|catastrophe model/i, /actuarial/i],
    ['pricing|prices|price|sets prices|sets the prices|yield management|revenue management', /pricing|revenue (manager|management)|actuary/i, /revenue & capacity|pricing/i],
    ['lawyer|lawyers|attorney|attorneys|solicitor|barrister|legal|law|legal advice|legal department|in house counsel|counsel|jurist',
      /counsel|attorney|\blegal (assistant|secretary)|@lawfirm .*(partner|associate|clerk$)/i, /legal|@lawfirm (litigation|corporate|real estate)/i],
    ['contracts|contract|agreements', /contracts|counsel|corporate (partner|associate)/i, null],
    ['litigation|court|courts|trial|trials|judge|hearing|hearings|lawsuit|lawsuits|goes to court|sues', /litigation|docket/i, /@lawfirm litigation/i],
    ['mergers|acquisitions|mergers and acquisitions|takeovers|buys companies', /mergers|m&a|corporate (partner|associate|paralegal|summer)|senior corporate|managing associate/i, /m&a/i],
    ['paralegal|legal assistant', /paralegal|legal secretary/i, null],
    ['compliance|follows the rules', /compliance|MLRO|ethics/i, /compliance/i],
    ['regulator|regulators|regulation|regulations|regulatory|rules', /compliance|regulatory|data protection|MLRO|ethics/i, /compliance/i],
    ['privacy|gdpr|data protection|personal data', /data protection|compliance/i, null],
    ['money laundering|anti money laundering|aml|dirty money|financial crime', /\bAML\b|financial crime|MLRO/i, null],
    ['kyc|know your customer|checks new customers', /\bKYC\b/i, null],
    ['fraud|fraudster|fraudsters|scam|scams|scammers|detective|investigator|investigates|investigation|investigations|liars', /fraud|investigat|\bAML\b|financial crime|loss prevention/i, null],
    ['risk|risks|risk management|risk manager', /\brisk\b/i, /\brisk\b/i],
    ['ceo|chief executive|managing director|founder|president|owner|top person|runs the company|runs the place|runs it all|runs everything|top manager|number one|general manager', /chief executive officer|managing partner/i, null],
    ['cfo|chief financial officer|finance chief|finance boss|chief finance', /chief financial officer/i, null],
    ['coo|chief operating officer|operations chief', /chief operating officer/i, null],
    ['cto|cio|chief technology officer|chief information officer|infotech boss|infotech chief', /chief (technology|information) officer/i, null],
    ['cmo|chief marketing officer|marketing chief', /marketing$|chief (customer|growth|merchandising|medical) officer/i, null],
    ['chro|chief people officer|hr boss|hr chief', /chief people officer|head of hr|hr manager|human resources manager|finance and people/i, null],
    ['assistant|personal assistant|pa|secretary|executive assistant|calendars|diaries|diary|books travel|organizes meetings', /executive assistant|legal secretary/i, null],
    ['admin|administration|administrative|administrator|paperwork|office work', /administrator|assistant|coordinator|clerk|office services/i, null],
    ['receptionist|reception|front desk|greets visitors|greets guests|welcomes visitors|front office', /receptionist|workplace coordinator|patient access representative/i, null],
    ['chief of staff|right hand', /chief of staff/i, null],
    ['governance|board|board meetings|minutes', /corporate secretary|company secretary/i, null],
    ['doctor|doctors|physician|physicians|medic|gp|treats patients|medical doctor|clinician', /physician|surgeon|hospitalist|resident|anesthesiologist|radiologist|chief of (emergency|hospital|surgery)|chief medical/i, null],
    ['nurse|nurses|nursing', /nurse|nursing/i, null],
    ['caregiver|carer|care assistant|washes patients|feeds patients|bedside', /nursing assistant|registered nurse/i, null],
    ['surgeon|surgeons|surgery|operates on people|operates on patients|operating room|operating theater|operating theatre|operations on people|performs operations|scalpel', /surg|anesth|operating room|perioperative/i, /surgery/i],
    ['anesthetist|anaesthetist|anesthesia|puts people to sleep', /anesthesi/i, null],
    ['pharmacist|pharmacy|medicines|medicine|medication|drugs|prescriptions|prescription|pills', /pharm|medication/i, /pharmacy/i],
    ['draws blood|takes blood|takes blood samples|blood samples|blood', /phlebotom/i, null],
    ['lab|labs|laboratory|blood tests|tests blood|samples|microscope|lab technician', /laborator|phlebotom/i, null],
    ['xray|radiology|radiologist|scans|scan|mri|ct scan|ultrasound|imaging', /radiolog|imaging/i, null],
    ['emergency|emergency room|er|ambulance|ambulances|emergencies|accident and emergency', /emergency|triage/i, /emergency/i],
    ['ward|wards|inpatient|patients in bed|beds|hospital beds', /ward|registered nurse|hospitalist|patient flow|house supervisor|charge nurse/i, /ward/i],
    ['porter|moves patients|pushes beds|wheelchair|stretcher', /patient transporter/i, null],
    ['medical coding|medical coder|diagnosis codes', /medical coder|coding manager/i, null],
    ['warehouse|warehousing|warehouse worker|storage|storeroom|stockroom|depot|distribution center', /warehouse|picker|packer|forklift|stockroom|inventory|dock (worker|supervisor)|goods receiving|receiving clerk|returns processor/i, /warehouse|distribution center|cross-dock/i],
    ['picker|picks orders|order picker|picking', /picker/i, null],
    ['packer|packing|packs boxes|packs parcels|packs orders|boxes|parcels', /packer/i, null],
    ['forklift|forklift driver|pallets|lifts pallets', /forklift/i, null],
    ['loads trucks|unloads trucks|loading|unloading|dock|docks|loading dock', /dock|yard marshal|shipping and receiving|goods receiving|receiving clerk|sorter/i, /cross-dock/i],
    ['driver|drivers|drive|drives|driving|chauffeur|trucker|truck driver|courier|delivers parcels|shuttle', /\bdriver|forklift operator|patient transporter/i, null],
    ['dispatcher|dispatch|sends the trucks|truck routes|routes|route planning|transport|transportation|trucks', /dispatcher|transport (planner|planning)|control tower|head of transport|track and trace|shipping coordinator|inbound logistics|yard/i, /transport/i],
    ['track and trace|tracking|tracks shipment|tracks shipments|tracks parcels|tracks trucks|tracks containers|where shipment|where parcel|delayed shipments|late deliveries', /track and trace|control tower/i, /control tower/i],
    ['supply chain|logistics', /logistics|supply chain|shipping coordinator|materials planner|demand plan|replenishment/i, /logistics|supply chain|transport/i],
    ['freight|ships|containers|ocean|sea freight|cargo|air freight|cargo ships|freight forwarder|forwarding', /freight|forwarding|cargo|shipping documentation/i, /forwarding/i],
    ['customs|import|imports|export|exports|border|borders|duties|customs broker|import and export', /customs|tariff|trade compliance/i, /customs/i],
    ['procurement|purchasing|purchaser|purchase|buyer|buying|buys|sourcing|negotiates with suppliers|suppliers|supplier|vendors|vendor management', /buyer|procurement|purchas|sourcing|supplier/i, /procurement|buying/i],
    ['machinist|machine operator|machine operators|cnc|lathe|milling|metal|machines|runs a machine|operates machines', /machinist/i, null, /machining/i],
    ['assembler|assembly|assembly line|assembles|makes things|builds things|makes pumps|builds pumps|puts pumps together|factory worker|blue collar', /assembler|machinist/i, null, /assembly|machining/i],
    ['production|manufacturing|factory|plant|shop floor|production line', /machinist|assembler|assembly|production|manufactur|machining/i, /production/i],
    ['maintenance|repairs|repair|repairman|handyman|technician|technicians|fixes things|fixes machines|keeps the machines running', /maintenance|repair|electrician|reliability engineer|field service|automotive technician/i, /maintenance|workshop/i],
    ['car mechanic|car mechanics|fixes cars|repairs cars|auto mechanic', /automotive technician/i, /workshop/i],
    ['mechanic|mechanics', /automotive technician|maintenance technician/i, /workshop/i],
    ['garage|workshop', /automotive technician|repair manager/i, /workshop/i],
    ['electrician|electricity|electrical|wiring', /electrician/i, null],
    ['quality|quality control|quality assurance|qa|inspector|inspection|inspections|tester|testers|tests products|checks quality|bugs', /quality|inspection|test bench|metrology/i, /^quality/i],
    ['engineer|engineers|engineering', /engineer/i, /^engineering/i],
    ['mechanical engineer|product engineer|cad|construction drawings|designs pumps|designs the pumps|hydraulics', /(design|manufacturing|application|firmware) engineer/i, null],
    ['research|researcher|scientist|science|innovation|market research|studies', /research|scientist|innovation/i, /research/i],
    ['library|librarian|knowledge|knowledge management|archive', /librar|knowledge/i, /knowledge/i],
    ['strategy|strategist|strategic|corporate strategy|strategy consultant|long term plans', /strateg/i, /strategy/i],
    ['slides|slide|powerpoint|presentations|decks', /presentation/i, null],
    ['consultant|consulting|consultants|adviser|management consultant|mckinsey', /consultant|engagement manager|principal,|strategy (analyst|consultant)|presentation designer/i, /practice$|transformation$/i],
    ['change management|transformation|change', /change management|transformation/i, null],
    ['project manager|project management|projects|project|pmo|runs projects|manages projects', /project|\bpmo\b|engagement manager|implementation/i, null],
    ['process improvement|continuous improvement|lean|six sigma|improves processes|efficiency|kaizen', /continuous improvement|solutions engineer|business operations|principal, transformation/i, /improvement/i],
    ['customer success|onboarding|onboards customers|renewals|churn', /customer success|renewals|implementation specialist/i, /customer success/i],
    ['mortgage|mortgages|house loan|house loans|home loan|home loans', /mortgage/i, /lending/i],
    ['loan|loans|lending|credit|lends money|gives loans|credit check', /loan|mortgage|credit (analyst|manager)|lending|relationship manager/i, /lending/i],
    ['teller|bank clerk|bank counter|counter|counter clerk', /teller|personal banker|rental sales agent/i, null],
    ['banker|bank adviser|bank advisor|opens accounts|bank accounts', /banker|banking officer|relationship manager|teller/i, null],
    ['payments|transfers|bank transfers|wire transfers|wires', /payments? (officer|operations|investigations)|reconciliations|card disputes/i, /payments/i],
    ['cleaner|cleaners|cleaning|cleans|washes cars|cleans cars|cleans the cars|washes the cars|car washing|vacuum', /vehicle preparation|fleet service/i, null],
    ['rents cars|rents out cars|rental agent|hands over the keys|car keys|keys|rental desk|rental counter|rental', /rental sales|check-in agent|exit gate|loyalty and subscription/i, /rental counter/i],
    ['fleet|cars|car fleet|vehicles', /fleet|vehicle|remarketing/i, /fleet|vehicle/i],
    ['used cars|sells cars|second hand cars|car dealer|auctions', /remarketing|defleet/i, /remarketing/i],
    ['roadside|breakdown|breakdowns|flat tire|tow truck', /roadside/i, null],
    ['fines|parking tickets|speeding tickets|tolls', /fines and tolls/i, null],
    ['airport|airports', /airport/i, null],
    ['real estate|property|properties|landlord|leases|lease|buildings', /real estate|property|facilities/i, /real estate/i],
    ['facilities|office manager|office management|building manager|meeting rooms|workplace', /facilities|office services|workplace/i, /workplace/i],
    ['safety|health and safety|hse|ehs|environment|sustainability|accidents at work', /safety|\bEHS\b/i, null],
    ['ecommerce|online shop|online store|webshop|web shop|website|web site', /e-commerce|site merchandiser|product content/i, /e-commerce/i],
    ['merchandiser|merchandising|assortment|collection|collections planning|fashion|decides what the shop sells|product range', /merchandis|\bbuyer/i, /merchandising/i],
    ['shop windows|window displays|displays|store decoration|decorates', /visual merchandiser/i, null],
    ['returns|returned goods|sent back', /returns/i, null],
    ['planner|planning|scheduler|scheduling|schedules|timetable', /planner|scheduler|planning|capacity/i, /planning/i],
    ['shifts|rosters|shift planning|staffing|plans the shifts', /staffing|workforce|scheduler|shift/i, /staffing/i],
    ['inventory|stock|stock control|counts stock', /inventory|stockroom|replenishment|materials planner/i, null],
    ['documents|documentation|files|filing|records|archives|mail|post room', /records|document|documentation|docket|information (manager|specialist)/i, /records/i],
    ['technical writer|writes manuals|writes documentation|manuals|user guides|help articles', /technical writer/i, null],
    ['writer|copywriter|writes texts|author|editor', /writer|content/i, null],
    ['proposals|proposal|tenders|pitches|bids|offers', /proposal|pursuit|pricing analyst/i, null],
    ['press|public relations|communications|journalists|journalist', /brand|content/i, null],
    ['reinsurance', /reinsurance/i, null],
    ['brokers|broker|insurance broker', /broker/i, /broker/i],
    ['storms|storm|floods|natural disasters|earthquakes|catastrophes', /catastrophe/i, null],
    ['operations|ops', /operations|operating officer/i, /operations/i],
    ['back office|backoffice', /operations officer|processor|reconcil|clerk/i, null]
  ];
  /* levels, in the words visitors use: level id -> how well it fits */
  var LEVEL = [
    ['csuite|executive|executives|top management|management board|c suite|leadership|chief|chiefs|bosses', { exec: 1, director: 0.6 }],
    ['boss|head|heads|head of|leader|leads|leading|in charge|runs|run|heads up|responsible for everything|most senior|top', { director: 1, exec: 0.93, manager: 0.62 }],
    ['director|directors|vp|vice president', { director: 1, exec: 0.5 }],
    ['manager|managers|management|supervisor|supervisors|team lead|team leader|foreman|middle manager|manages people|manages a team|manages', { manager: 1, director: 0.62 }],
    ['senior|experienced|veteran|expert|experts|specialist|seasoned', { senior: 1, manager: 0.4 }],
    ['junior|entry level|ordinary|regular|normal|frontline|front line|low level|lowest', { staff: 1, intern: 0.9 }],
    ['intern|interns|trainee|trainees|apprentice|apprentices|student|students|graduate|graduates|beginner|rookie|newcomer|newbie|internship|work experience|learner|youngest', { intern: 1, staff: 0.25 }]
  ];
  /* questions that the figures answer: [ what is typed, figure, 1 most first or -1 least first ] */
  var MEASURE = [
    [/\b(?:safe from (?:the )?ai|ai (?:can ?not|can t|cant|could never|will never|won t) (?:replace|do|take)|(?:least|less) (?:ai|automat\w+)|irreplaceable|(?:hard|hardest|difficult) to (?:replace|automate))\b/, 'pct', -1],
    [/\b(?:replace[ds]?(?: \w+)? (?:by|with) (?:an? )?(?:ai|robots?|machines?|computers?)|(?:ai|robots?|machines?) (?:can|could|will|would|might|to) (?:replace|take over|do|take)|taken over by ai|automate[ds]?|lose (?:his|her|their|the|a) jobs?|(?:most|more) (?:ai|repetitive|routine)|repetitive|boring|tedious|dull|monotonous|routine work|(?:hours|time) (?:to|with) ai)\b/, 'pct', 1],
    [/\b(?:best paid|highest paid|well paid|top earners?|earns? (?:the )?most|makes? (?:the )?most(?: money)?|(?:highest|biggest|best) (?:salary|salaries|pay|wages?)|rich|richest)\b/, 'salary', 1],
    [/\b(?:worst paid|lowest paid|badly paid|poorly paid|earns? (?:the )?least|makes? (?:the )?least(?: money)?|(?:lowest|smallest|worst) (?:salary|salaries|pay|wages?))\b/, 'salary', -1],
    [/\b(?:quietest|least busy|not busy|relaxed|laziest|lazy|less busy|nothing to do)\b/, 'docs', -1],
    [/\b(?:busiest|most busy|very busy|really busy|busy|overworked|stressed|hectic|most (?:documents|work|going on)|too much (?:work|to do))\b/, 'docs', 1]
  ];
  /* the ten industries, in the words visitors use */
  var PLACE = {
    insurance: 'insurance company|insurance|insurer|insurers|harbourline|harbourline mutual', bank: 'bank|banks|banking|northquay|northquay bank', hospital: 'hospital|hospitals|clinic|healthcare|health care|alder point',
    software: 'software company|software firm|tech company|startup|saas|saas company|software house|loomstack', lawfirm: 'law firm|law office|lawfirm|legal firm|ashby corrin|ashby', consulting: 'consulting firm|consultancy|consulting company|consulting|brightwater|brightwater advisory',
    manufacturer: 'manufacturer|factory|manufacturing company|pump factory|pump maker|industrial company|vantor|vantor pumps|plant', retailer: 'retailer|retail|retail company|shop|store|department store|fashion chain|marlow|marlow and finch',
    logistics: 'logistics company|supply chain company|logistics|freight company|shipping company|tidewell|tidewell logistics|forwarder', carrental: 'car rental company|car rental|rental company|rent a car|car hire|driftwood|driftwood car rental'
  };

  /* every phrase of the three tables: "stems of it" -> what it stands for. Articles never count. */
  var ART = { a: 1, an: 1, the: 1, our: 1, their: 1, his: 1, her: 1, your: 1, my: 1, some: 1 };
  var PHRASE = {}, PLACES = {}, LONGEST = 1, RAW = [];                          // RAW: the functions of more than one word, as they are written
  function keyOf(text) { var ws = wordsOf(text).filter(function (w) { return !ART[w]; }); LONGEST = Math.max(LONGEST, ws.length); return ws.map(stem).join(' '); }
  function phrase(text) { var k = keyOf(text); if (k.indexOf(' ') > 0) RAW.push([wordsOf(text).filter(function (w) { return !ART[w]; }).join(' '), k]); return PHRASE[k] || (PHRASE[k] = { lex: [], level: null }); }
  LEX.forEach(function (l, i) { l[0].split('|').forEach(function (t) { var p = phrase(t); if (p.lex.indexOf(i) < 0) p.lex.push(i); }); });
  LEVEL.forEach(function (l, i) { l[0].split('|').forEach(function (t) { phrase(t).level = i; }); });
  Object.keys(PLACE).forEach(function (id) { PLACE[id].split('|').forEach(function (t) { PLACES[keyOf(t)] = id; }); });
  /* words that name an industry but also a function: the function wins while the company in view has it */
  var LOOSE = {}; 'insurance|startup|consulting|factory|plant|retail|shop|store|logistics|rental company|healthcare|health care|department store'.split('|').forEach(function (t) { LOOSE[keyOf(t)] = 1; });

  /* ---------- the index: one company at a time, built when it is first needed ---------- */
  var INDEX = {}, MARK = '\u0001';
  function data() { return root.ORGSIM_DATA || {}; }
  function orgIds() { var D = data(); return (OS.ORG_ORDER || Object.keys(D)).filter(function (id) { return !!D[id]; }); }
  function tag(orgId, text) { return (orgId === 'lawfirm' ? '@lawfirm ' : '') + text; }
  /* many texts at once through the word splitter (one by one takes ten times as long): a list of stems for each */
  function stemsIn(texts, seen) {
    return plain(texts.join(' ' + MARK + ' ')).split(MARK).map(function (t) { var out = []; t.split(/[^a-z0-9]+/).forEach(function (w) { if (w && !ART[w]) { out.push(stem(w)); if (seen) seen['$' + w] = 1; } }); return out; });
  }
  function index(orgId) {
    var org = data()[orgId]; if (!org || !OS.Potential) return null;
    var ix = INDEX[orgId]; if (ix && ix.org === org) return ix;
    ix = INDEX[orgId] = { org: org, id: orgId, roles: [], byId: {}, df: {}, words: {} };
    var raw = {}, dept = {}, flows = {}, texts = [], put = [];
    (org.execs || []).forEach(function (r) { raw[r.id] = r; });
    org.departments.forEach(function (d) {
      dept[d.id] = d; d.roles.forEach(function (r) { raw[r.id] = r; });
      (d.workflows || []).forEach(function (wf) { (wf.flows || []).forEach(function (f) { [f.from, f.to].forEach(function (r, k) { (flows[r] = flows[r] || []).push({ wf: wf, f: f, out: k === 0 }); }); }); });
    });
    OS.Potential.org(orgId).forEach(function (e) {
      var r = raw[e.roleId], d = dept[e.deptId], parts = String(e.deptName).split(/,| and | & /).length;
      var rec = { e: e, raw: r, orgId: orgId, q: {}, lex: {}, lines: [], docs: (flows[e.roleId] || []).length, dq: r.short ? 0.3 : parts < 2 ? 0.74 : parts < 3 ? 0.6 : 0.5 };
      function add(text, q, kind) { if (text) { texts.push(text); put.push([rec, q, kind]); } }     // kind: a sentence that can be shown
      add(e.title, 1); add(r.short, 1); add(e.deptName, rec.dq); if (d) add(d.purpose, 0.4);
      add(r.about, 0.62, 'about');
      (r.tasks || []).forEach(function (t) { add(t, 0.6, 'task'); });
      (r.day || []).forEach(function (t) { add(t, 0.5, 'day'); });
      if (r.tools && r.tools.length) add(r.tools.join(', '), 0.6, 'tools');
      add(r.pain, 0.35); if (r.ai) add(r.ai.first, 0.35);
      (flows[e.roleId] || []).forEach(function (x) { add(x.wf.name, 0.56); add(x.wf.trigger, 0.4); add(x.f.what, 0.45); add(x.f.doc, 0.62, x.out ? 'sends' : 'gets'); });
      ix.roles.push(rec); ix.byId[e.roleId] = rec;
    });
    var name = stemsIn(ix.roles.map(function (rec) { return rec.e.title; })), dep = stemsIn(ix.roles.map(function (rec) { return rec.e.deptName; })), glue = function (x) { return x !== 'and' && x !== 'of'; };
    ix.roles.forEach(function (rec, i) { rec.title = name[i].filter(glue); rec.dept = dep[i].filter(glue); rec.tw = {}; wordsOf(rec.e.title + ' ' + rec.e.deptName).forEach(function (w) { rec.tw[w] = 1; }); });
    if (texts.length) stemsIn(texts, ix.words).forEach(function (ss, i) {      // a company nobody has described yet has none
      var rec = put[i][0], q = put[i][1]; ss.forEach(function (x) { if (!(rec.q[x] >= q)) rec.q[x] = q; });
      if (put[i][2]) rec.lines.push({ t: texts[i], k: put[i][2], s: ss });
    });
    ix.roles.forEach(function (rec) { for (var x in rec.q) ix.df[x] = (ix.df[x] || 0) + 1; });
    return ix;
  }
  /* is this position part of function i of the list? 0.97 by its title, less by its department, 0 not at all */
  function inLex(rec, i) {
    var v = rec.lex[i]; if (v !== undefined) return v;
    var l = LEX[i];
    return (rec.lex[i] = l[1].test(tag(rec.orgId, rec.e.title)) ? 0.97 : l[3] && l[3].test(tag(rec.orgId, rec.e.title)) ? 0.8 : l[2] && !rec.raw.short && l[2].test(tag(rec.orgId, rec.e.deptName)) ? rec.dq * 0.98 : 0);
  }

  /* ---------- reading what was typed ---------- */
  function distance(a, b, max) {                                              // edits between two words, a swap of neighbours counts as one
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p2 = null, p = [], c, i, j, low;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i]; low = i;
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < low) low = c[j];
      }
      if (low > max) return max + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  }
  var WORDS = null;                                                            // whole words worth guessing at: titles, departments, functions, levels
  function guessable() {
    if (WORDS) return WORDS;
    WORDS = {};
    var heavy = [], light = [];
    orgIds().forEach(function (id) { OS.Potential.org(id).forEach(function (e) { heavy.push(e.title); light.push(e.deptName); }); });
    LEX.forEach(function (l) { heavy.push(l[0]); }); LEVEL.forEach(function (l) { heavy.push(l[0]); });
    Object.keys(PLACE).forEach(function (id) { heavy.push(PLACE[id]); });
    [heavy, light].forEach(function (list, k) { wordsOf(list.join(' | ')).forEach(function (w) { if (w.length > 3 && !STOP[w]) WORDS[w] = (WORDS[w] || 0) + (k ? 1 : 3); }); });
    return WORDS;
  }
  var KNOWN = {}, GUESS = {};
  function known(w, first) {                                                    // is this a word of the data, just as it is typed?
    var k = KNOWN['$' + w]; if (k !== undefined) return k;
    return (KNOWN['$' + w] = !!guessable()[w] || (first ? [first] : []).concat(orgIds()).some(function (id) { var ix = index(id); return !!(ix && ix.words['$' + w]); }));
  }
  function meant(s) { return !!(PHRASE[s] || PLACES[s]) || orgIds().some(function (id) { var ix = index(id); return !!(ix && ix.df[s]); }); }
  function guess(w) { var g = GUESS['$' + w]; return g === undefined ? (GUESS['$' + w] = nearestWord(w)) : g; }
  function nearestWord(w) {
    var W = guessable(), max = w.length < 4 ? 0 : w.length < 8 ? 1 : 2, best = null, bd = 9, sure = meant(stem(w));
    if (!max || w.length > 24) return null;
    if (sure) max = 1;                                                         // its stem is in the data: only a very near and common word is better
    Object.keys(W).forEach(function (x) { if (sure && W[x] < 6) return; var d = distance(w, x, max); if (d > max) return; d -= Math.min(0.4, W[x] / 200) + (x.charAt(0) === w.charAt(0) ? 0.3 : 0); if (d < bd) { bd = d; best = x; } });
    return best && stem(best) !== stem(w) ? best : sure ? null : nearText(w);
  }
  /* no title is spelled like that: a verb or a thing from the sentences, one slip away ("aproves" is approves, not football footfall) */
  var ALIKE = /^(?:[aeiouy]{2}|[cstz]{2}|[ck]{2}|[mn]{2}|[gj]{2}|[vw]{2}|[bv]{2})$/;
  var TEXT = null;                                                             // the words of all sentences by their first letter: { a: { word: in how many positions } }
  function nearText(w) {
    if (w.length < 5) return null;
    if (!TEXT) { TEXT = {}; orgIds().forEach(function (id) { var ix = index(id); if (ix) Object.keys(ix.words).forEach(function (k) { var x = k.slice(1), n = ix.df[stem(x)] || 0; if (x.length > 3 && !STOP[x]) { var t = TEXT[x.charAt(0)] || (TEXT[x.charAt(0)] = {}); t[x] = (t[x] || 0) + n; } }); }); }
    var T = TEXT[w.charAt(0)] || {}, best = null, bv = 2, letters = w.split('').sort().join('');
    for (var x in T) {
      if (T[x] <= bv || Math.abs(x.length - w.length) > 1 || distance(w, x, 1) > 1) continue;
      if (x.length === w.length && letters !== x.split('').sort().join('')) { for (var i = 0; w.charAt(i) === x.charAt(i);) i++; if (!ALIKE.test(w.charAt(i) + x.charAt(i))) continue; }
      bv = T[x]; best = x;
    }
    return best;
  }
  /* one slip of the fingers away from a little word: two letters swapped, one missing, one too many; in long words also a wrong one */
  function slip(w, l) {
    if (w.charAt(0) !== l.charAt(0) && !(w.charAt(0) === l.charAt(1) && w.charAt(1) === l.charAt(0))) return false;
    var max = l.length > 9 ? 2 : 1; if (distance(w, l, max) > max) return false;
    return w.length !== l.length || l.length > 5 || w.split('').sort().join('') === l.split('').sort().join('');
  }
  function little(w) {                                                         // the little word that was meant, or null
    if (w.length < 4 || /^(?:professor|functional|employer|persona|protection|college|handler|fellow|fellows|realty)$/.test(w)) return null;
    for (var i = 0; i < LITTLE.length; i++) if (slip(w, LITTLE[i])) return LITTLE[i];
    if (w.length === 4) for (i = 0; i < LITTLE4.length; i++) if (slip(w, LITTLE4[i])) return LITTLE4[i];
    return null;
  }
  var SOMEBODY = /^(?:somebody|someone|anybody|anyone|person|persons|people|one|guy|guys|man|woman|employee|colleague|worker|shadow|follow)$/;
  /* is the last word, still being typed, the beginning of a little word? */
  function half(w, before, said) {
    if (/^\d/.test(w)) return false;
    if (w.length < 2 || (!before && w.length < 4 && !begins(w))) return true;     // one letter says nothing yet
    if (STOP[w]) return false;
    var list = said ? HALF.tail : PREP[before] ? HALF.prep : HALF.open, sure = before || !begins(w) || (w.length < 3 && !PHRASE[w]);
    if (sure && list.some(function (l) { return l.indexOf(w) === 0; })) return true;
    return w.length > 3 && !begins(w) && !known(w) && list.some(function (l) { return l.length > w.length && w.charAt(0) === l.charAt(0) && distance(w, l.slice(0, w.length), 1) < 2; });      // "sombod"
  }
  var PREP = { 'in': 1, at: 1, from: 1, of: 1, 'for': 1, inside: 1, within: 1 }, AWAY = { to: 1, 'with': 1, by: 1 };
  /* text -> { ideas: [{ text, stems, lex, level, begin }], org: named industry or null, fixed: [[typed, read]] } */
  function read(text, openOrg, names) {
    var typing = !/\s$/.test(String(text)), ws = wordsOf(String(text).replace(IT_LOW, '$1IT')), out = { ideas: [], org: null, fixed: [], words: ws, stems: {}, measure: null };
    ws = ws.map(function (w, i) {                                              // "sombody form finace": the little words first
      if (STOP[w] || ART[w] || (names && names[w])) return w;
      if (w === 'form' && i > 0 && i < ws.length - 1 && SOMEBODY.test(little(ws[i - 1]) || TYPO[ws[i - 1]] || ws[i - 1])) return 'from';
      if (typing && i === ws.length - 1 && begins(w)) return w;
      if (TYPO[w] && !(i === 0 && ws.length === 1)) return TYPO[w];
      return PHRASE[stem(w)] || PLACES[stem(w)] || known(w, openOrg) ? w : little(w) || w;
    });
    var flat = ws.join(' ');
    for (var q = 0; q < MEASURE.length && !out.measure; q++) if (MEASURE[q][0].test(flat)) { out.measure = { by: MEASURE[q][1], most: MEASURE[q][2] > 0 }; ws = flat.replace(MEASURE[q][0], ' ').split(' ').filter(Boolean); }
    if (!ws.length) return out;
    if (typing && !out.measure) {
      var tip = ws[ws.length - 1], said = ws.slice(0, -1).some(function (w) { return !STOP[w] && !ART[w]; });
      if (!(names && names[tip]) && half(tip, ws[ws.length - 2] || '', said)) { out.half = tip; ws = ws.slice(0, -1); typing = false; if (!ws.length) { out.words = ws; return out; } }
    }
    out.words = ws;
    if (names) {                                                               // a building is open: "on the third floor", "floor 3"
      flat = ' ' + ws.join(' ') + ' '; var fl = / (?:(?:floor|level|storey) (\d\d?)|(\d\d?)(?: ?(?:st|nd|rd|th))? (?:floor|level|storey)|(ground|first|second|third|fourth|fifth|sixth|seventh|eighth|top|highest|upper) (?:floor|level|storey)) /.exec(flat);
      if (fl) { out.floor = fl[1] || fl[2] ? +(fl[1] || fl[2]) : FLOORS[fl[3]]; out.words = ws = flat.replace(fl[0], ' ').split(' ').filter(Boolean); if (!ws.length) return out; }
    }
    var last = ws.length - 1, all = ws.slice();
    ws = ws.map(function (w, i) {
      if (STOP[w] || ART[w] || /^\d+$/.test(w) || (names && names[w]) || known(w, openOrg)) return w;
      if (typing && i === last && begins(w)) return w;
      var g = guess(w); if (!g) return w;
      out.fixed.push([all[i], g]); return g;
    });
    var seq = []; ws.forEach(function (w, i) { if (!ART[w]) { seq.push({ w: w, s: stem(w), i: i }); out.stems[stem(w)] = 1; } });
    for (var i = 0; i < seq.length;) {
      var took = 0;
      for (var n = Math.min(LONGEST, seq.length - i); n > 0 && !took; n--) {
        var part = seq.slice(i, i + n), key = part.map(function (x) { return x.s; }).join(' '), words = part.map(function (x) { return x.w; }).join(' ');
        if (n === 1 && STOP[part[0].w]) break;
        if (n > 1 && typing && i + n === seq.length && seq[i + n - 1].w.length > 1 && !PHRASE[key] && !STOP[seq[i].w]) {      // "personal assis"
          for (var r = 0; r < RAW.length; r++) if (RAW[r][0].indexOf(words) === 0) { key = RAW[r][1]; break; }
        }
        if (n > 1 && !PHRASE[key] && !PLACES[key] && !STOP[seq[i].w]) {         // the same words with little ones in between
          for (var apart = [], e = i; e < seq.length && apart.length < n && e < i + n + 4; e++) if (!STOP[seq[e].w]) apart.push(seq[e]);
          var key2 = apart.map(function (x) { return x.s; }).join(' ');
          if (apart.length === n && PHRASE[key2]) { out.ideas.push({ text: apart.map(function (x) { return x.w; }).join(' '), stems: apart.map(function (x) { return x.s; }), lex: PHRASE[key2].lex, level: PHRASE[key2].level, at: apart[n - 1].i }); took = seq.indexOf(apart[n - 1]) - i + 1; continue; }
        }
        var before = i > 0 ? seq[i - 1].w : '', p = PHRASE[key], place = PLACES[key];
        if (place && !(AWAY[before]) && !out.org) {
          var others = seq.some(function (x, k) { return (k < i || k >= i + n) && !STOP[x.w]; });
          var fits = LOOSE[key] && openOrg && index(openOrg) && index(openOrg).roles.some(function (r) { return (p && p.lex.some(function (l) { return inLex(r, l); })) || r.q[key] >= 0.5; });
          var edge = PREP[before] || i + n >= seq.length || !seq.slice(0, i).some(function (x) { return !STOP[x.w]; });      // not the bank in "checks the bank statements"
          if ((!LOOSE[key] && edge) || (LOOSE[key] && !fits && (PREP[before] || !p) && (others || !p))) { out.org = place; out.place = words; took = n; continue; }
        }
        if (p) { out.ideas.push({ text: words, stems: part.map(function (x) { return x.s; }), lex: p.lex, level: p.level, at: part[n - 1].i }); took = n; }
      }
      if (!took) { if (!STOP[seq[i].w]) out.ideas.push({ text: seq[i].w, stems: [seq[i].s], lex: [], level: null, at: seq[i].i, light: !!LIGHT[seq[i].w] }); took = 1; }
      i += took;
    }
    if (!out.ideas.length && !out.org && ws.indexOf('people') >= 0) out.ideas.push({ text: 'people', stems: ['people'], lex: PHRASE.hr.lex, level: null, at: -1 });
    if (out.ideas.every(function (x) { return x.light; })) out.ideas.forEach(function (x) { x.light = false; });
    // the word still being typed also stands for everything that begins with it
    var tail = out.ideas[out.ideas.length - 1];
    if (typing && tail && tail.at === last) { var b = begins(all[last]); if (b && (tail.stems.length === 1)) tail.begin = b; }
    return out;
  }
  var FLOORS = { ground: 0, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, top: 99, highest: 99, upper: 99 };
  var BEGIN = {};
  function begins(w) {
    if (w.length < 2) return null;
    if (BEGIN[w]) return BEGIN[w].n ? BEGIN[w] : null;
    var o = { stems: {}, lex: {}, level: null, n: 0 };
    Object.keys(guessable()).forEach(function (x) { if (x.length > w.length && x.indexOf(w) === 0) { o.stems[stem(x)] = 1; o.n++; } });
    Object.keys(PHRASE).forEach(function (k) { if (k.indexOf(' ') < 0 && k.length >= w.length && k.indexOf(w) === 0) { PHRASE[k].lex.forEach(function (l) { o.lex[l] = 1; }); if (PHRASE[k].level != null && w.length > 2) o.level = PHRASE[k].level; o.n++; } });
    if (w.length >= 3) o.stems[stem(w)] = 1;
    BEGIN[w] = o;
    return o.n ? o : null;
  }

  /* ---------- how well one position fits ---------- */
  function fitOf(rec, idea) {                                                  // 0..1 for one idea
    var best = 0, i, s, v;
    var words = 0; for (i = 0; i < idea.stems.length; i++) { v = rec.q[idea.stems[i]] || 0; if (!v) { words = 0; break; } words += v / idea.stems.length; }
    // a word of the function list counts as a word of the title only if it stands there just like that: a developer is not Business Development
    best = idea.lex.length && !idea.text.split(' ').every(function (w) { return rec.tw[w]; }) ? words * 0.75 : words;
    if (idea.stems.length === 1 && best < 0.85) (SAME_OF[idea.stems[0]] || []).forEach(function (x) { v = (rec.q[x] || 0) * 0.86; if (v > best) best = v; });
    for (i = 0; i < idea.lex.length; i++) { v = inLex(rec, idea.lex[i]); if (v > best) best = v; }
    if (idea.level != null) { v = (LEVEL[idea.level][1][rec.e.level] || 0) * 0.96; if (v > best) best = v; }
    if (idea.begin) {
      for (s in idea.begin.stems) { v = (rec.q[s] || 0) * 0.9; if (v > best) best = v; }
      for (s in idea.begin.lex) { v = inLex(rec, s) * 0.9; if (v > best) best = v; }
      if (idea.begin.level != null) { v = (LEVEL[idea.begin.level][1][rec.e.level] || 0) * 0.85; if (v > best) best = v; }
    }
    return best;
  }
  function weightOf(ix, idea) {
    if (idea.light) return 0.3;
    if (idea.level != null && !idea.lex.length) return 0.7;
    var n = ix.roles.length || 1, df = idea.lex.length ? 8 : Math.min.apply(null, idea.stems.map(function (s) { return ix.df[s] || 0.5; }));
    return 0.6 + 0.6 * Math.log(1 + n / df) / Math.log(1 + 2 * n);
  }
  function holds(line, idea) {
    var s = line.s;
    if (idea.stems.every(function (x) { return s.indexOf(x) >= 0; })) return true;
    if (idea.stems.length === 1 && (SAME_OF[idea.stems[0]] || []).some(function (x) { return s.indexOf(x) >= 0; })) return true;
    return !!(idea.begin && s.some(function (x) { return idea.begin.stems[x]; }));
  }
  var TOP = /chief executive|managing partner/i;
  var RANK = { staff: 0.03, senior: 0.028, manager: 0.015, director: 0.01, exec: 0, intern: -0.02 };
  function covers(list, typed) { return list.length > 0 && list.every(function (x) { return typed[x]; }); }
  function judge(ix, rec, ideas, weights, typed) {
    var W = 0, S = 0, C = 0, weak = 0, together = 0, i;
    var fits = ideas.map(function (idea, k) { var f = fitOf(rec, idea); W += weights[k]; S += weights[k] * f; if (f >= 0.3) C += weights[k]; if (f < 0.3 && !idea.light) weak++; return f; });
    if (!C) return null;
    if (ideas.length > 1) for (i = 0; i < rec.lines.length && together < ideas.length; i++) {      // said in one breath: "approves" and "claims" in the same sentence
      var n = 0; ideas.forEach(function (idea) { if (holds(rec.lines[i], idea)) n++; }); if (n > together) together = n;
    }
    var H = 0, HS = 0, both = 0; ideas.forEach(function (idea, k) { if (!idea.light) { H += weights[k]; HS += weights[k] * fits[k]; both++; } });
    var s = S / W + (together > 1 ? Math.min(0.14, 0.07 * (together - 1)) : 0) + (RANK[rec.e.level] || 0) + 0.03 * Math.min(1, rec.docs / 8);
    var bare = H && both < ideas.length ? Math.max(s, HS / H + (RANK[rec.e.level] || 0) + 0.03 * Math.min(1, rec.docs / 8)) : s;      // without the light verbs: tells whether the job exists here
    if (covers(rec.title, typed)) s += 0.1 + 0.02 * Math.min(4, rec.title.length);                                       // the whole title was typed
    if (!rec.raw.short && covers(rec.dept, typed)) s += ideas.length > rec.dept.length ? 0.12 : 0.25;                    // the whole name of the department
    if (ideas.length === 1 && ideas[0].level != null && ideas[0].level < 2 && !ideas[0].lex.length && rec.raw.short) s += TOP.test(rec.e.title) ? 0.3 : 0.05;   // just "the boss"
    return { rec: rec, fits: fits, cover: C / W, missing: weak, s: s, bare: bare };
  }

  /* the sentence to show: what matched, unless the title already says it all */
  var SAYS = { tools: 'Works with ', sends: 'Sends: ', gets: 'Receives: ' };
  var SAY = { about: 1, task: 0.96, day: 0.9, sends: 0.6, gets: 0.55, tools: 0.7 };
  function lineOf(j, ideas) {
    var rec = j.rec, open = ideas.filter(function (idea, k) { return idea.level == null && !(j.fits[k] >= 0.72); });
    var about = { t: rec.raw.about || (rec.raw.tasks || [])[0] || rec.e.title, k: 'about' };
    if (!open.length) return about;
    var best = null, bs = 0;
    rec.lines.forEach(function (l) {
      var n = 0; open.forEach(function (idea) { if (holds(l, idea)) n++; }); if (!n) return;
      ideas.forEach(function (idea) { if (open.indexOf(idea) < 0 && holds(l, idea)) n += 0.4; });
      var v = n * SAY[l.k]; if (v > bs) { bs = v; best = l; }
    });
    return best || about;
  }
  function marksOf(text, ideas) {                                              // which words of the sentence answer the wish: [[from, to]]
    var out = [], re = /[A-Za-z0-9\u00C0-\u024F]+/g, m;
    while ((m = re.exec(text))) {
      var w = wordsOf(m[0])[0], s = w && !STOP[w] ? stem(w) : null; if (!s) continue;
      if (ideas.some(function (idea) { return idea.stems.indexOf(s) >= 0 || (idea.stems.length === 1 && (SAME_OF[idea.stems[0]] || []).indexOf(s) >= 0) || (idea.begin && idea.begin.stems[s]); })) out.push([m.index, m.index + m[0].length]);
    }
    return out;
  }

  /* ---------- people of the open company ---------- */
  function docsOf(world) {                                                     // documents in and out of every person, counted once per world
    if (world._askDocs) return world._askDocs;
    var n = {}; (world.flows || []).forEach(function (f) { n[f.fromId] = (n[f.fromId] || 0) + 1; if (f.toId !== f.fromId) n[f.toId] = (n[f.toId] || 0) + 1; });
    try { Object.defineProperty(world, '_askDocs', { value: n, enumerable: false }); } catch (e) { world._askDocs = n; }
    return n;
  }
  function personOf(world, roleId, skip) {                                     // of several people in the same job, the one with the most going on
    var ids = world && world.roles[roleId] ? world.roles[roleId].people : [], docs = world ? docsOf(world) : {}, best = null, here = OS.state ? OS.state.floor : -1;
    ids.forEach(function (id) {
      if (id === skip && ids.length > 1) return;
      var p = world.people[id], v = (docs[id] || 0) * 10 + (p.floor === here ? 5 : 0) - (p.isLead ? 3 : 0);
      if (!best || v > best.v) best = { id: id, v: v };
    });
    return best ? world.people[best.id] : null;
  }
  Ask.busy = function (docs) { return docs >= 10 ? { n: 4, word: 'Very busy' } : docs >= 6 ? { n: 3, word: 'Busy' } : docs >= 3 ? { n: 2, word: 'Steady' } : { n: 1, word: 'Quiet' }; };

  /* where a position can be met: the size asked for, or the nearest size that has somebody in it */
  function sizeFor(e, want) {
    var i, s = e.sizes || [];
    if (s[want] > 0) return want;
    for (i = want + 1; i < 4; i++) if (s[i] > 0) return i;
    for (i = want - 1; i >= 0; i--) if (s[i] > 0) return i;
    return 2;
  }
  function hitOf(rec, scope, line, marks, person) {
    var e = rec.e, live = scope.world && scope.world.org.id === rec.orgId, size = sizeFor(e, scope.sizeIdx), p = null;
    if (live && size === scope.sizeIdx) p = person || personOf(scope.world, e.roleId, scope.skip);
    return { orgId: rec.orgId, orgLabel: e.orgLabel, company: e.company, roleId: e.roleId, title: e.title, level: e.level, deptId: e.deptId, deptName: e.deptName, hours: e.hours, pct: e.pct, headcount: (e.sizes || [])[size] || 0,
      sizeIdx: size, sameSize: size === scope.sizeIdx, here: !!p, personId: p ? p.id : null, name: p ? p.name : '', floor: p ? p.floor : null, docs: p ? docsOf(scope.world)[p.id] || 0 : rec.docs,
      line: line.t, kind: line.k, marks: marks || [], score: 0 };
  }

  /* text -> { q, read, here, size, other, near, mode, counts }
       here   fits in the company in view, at its size, best first
       size   fits in that company, but nobody holds the job at this size
       other  fits in other companies, best first, not all from one of them
       near   only when nothing fits: the nearest there is
       mode   'here' | 'other' (nothing here, or clearly better elsewhere) | 'near'
     opts: orgId (the company in view; none = all ten alike), sizeIdx, world (the built one, if it is that company), skip (person id),
     only (look nowhere but in the company in view) */
  Ask.find = function (text, opts) {
    opts = opts || {}; text = String(text == null ? '' : text).slice(0, 160);
    var scope = { orgId: opts.orgId || null, sizeIdx: opts.sizeIdx == null ? 1 : opts.sizeIdx, world: opts.world || null, skip: opts.skip };
    var r = read(text, scope.orgId, scope.world ? namesOf(scope.world) : null), res = { q: String(text), read: r, here: [], size: [], other: [], near: [], mode: 'here', counts: {} };
    if (r.floor != null && !r.org && onFloor(r, res, scope)) return res;
    if (!r.ideas.length && !r.org && !r.measure) { res.mode = 'near'; res.near = Ask.starters(scope.orgId || orgIds()[0], scope); res.near.why = 'start'; return res; }
    var home = r.org || scope.orgId, all = [], part = [];
    if (r.measure) return ranked(r, res, scope);
    var names = scope.world && !r.org ? byName(scope.world, r.words, r.ideas) : [];
    function look(only) { orgIds().forEach(function (id) {
      if (only && id !== only) return;
      var ix = index(id); if (!ix) return;
      var weights = r.ideas.map(function (idea) { return weightOf(ix, idea); });
      ix.roles.forEach(function (rec) {
        var j = r.ideas.length ? judge(ix, rec, r.ideas, weights, r.stems) : { rec: rec, fits: [], cover: 1, missing: 0, s: 0.8 + (RANK[rec.e.level] || 0) + 0.03 * Math.min(1, rec.docs / 8) };
        if (!j) return;
        if (j.s >= 0.42 && (r.ideas.length < 3 ? !j.missing : j.cover >= 0.6)) all.push(j); else part.push(j);
      });
    }); }
    look(opts.only ? home : r.org);
    if (r.org && !all.length && !opts.only) { r.missed = r.org; r.org = null; home = scope.orgId; part = []; look(null); }      // nobody like that in the industry named: look everywhere
    function sort(a) { return a.sort(function (x, y) { return y.s - x.s || (x.rec.e.key < y.rec.e.key ? -1 : 1); }); }
    function hit(j) { var l = lineOf(j, r.ideas), t = SAYS[l.k] ? SAYS[l.k] + l.t : l.k === 'task' && OS.fillTask ? OS.fillTask(l.t, OS.rng(j.rec.e.key)) : l.t, h = hitOf(j.rec, scope, { t: t, k: l.k }, marksOf(t, r.ideas)); h.score = j.s; h.fits = j.fits; return h; }
    function cut(list, keep) { var top = list.length ? list[0].s : 0; return list.filter(function (j, i) { return j.s >= top * 0.84 || (i < 3 && j.s >= top * 0.74); }).slice(0, keep || 24); }
    sort(all); sort(part);
    var mine = home ? all.filter(function (j) { return j.rec.orgId === home; }) : [], rest = all.filter(function (j) { return j.rec.orgId !== home; });
    function top(list) { return list.reduce(function (m, j) { return Math.max(m, j.bare || 0); }, 0); }
    var bestMine = top(mine), bestRest = rest.length ? rest[0].s : 0, ahead = top(rest) - bestMine;
    mine = cut(mine); rest = rest.filter(function (j) { return j.s >= bestRest * 0.85; });
    rest.forEach(function (j) { res.counts[j.rec.orgId] = (res.counts[j.rec.orgId] || 0) + 1; });
    var hits = mine.map(hit), open = scope.orgId && home === scope.orgId;
    if (open || !scope.orgId) { res.here = hits.filter(function (h) { return h.sameSize; }); res.size = hits.filter(function (h) { return !h.sameSize; }); }
    else res.other = hits;                                                     // another industry was named: that one first
    if (names.length) {
      var jobs = res.here.filter(function (h) { return !names.some(function (n) { return n.personId === h.personId; }); });
      res.here = names.sure || !jobs.length ? names.concat(jobs) : jobs.concat(names.slice(0, 4));
    }
    res.other = res.other.concat(spread(rest).slice(0, 40).map(hit));
    if (!names.length) {
      var strong = home && !mine.length && bestRest < 0.7 && part.some(function (j) { return j.rec.orgId === home && j.fits.some(function (f, k) { return f >= 0.9 && !r.ideas[k].light; }); });
      if (!res.here.length && !res.size.length) res.mode = res.other.length && !strong ? 'other' : 'near';
      else if (scope.orgId && res.other.length && ahead > 0.2) res.mode = 'other';
      else if (r.org && r.org !== scope.orgId) res.mode = 'other';
    }
    if (res.mode === 'near') { res.near = nearest(text, r, scope, part, hit); res.other = []; res.counts = {}; }
    return res;
  };
  /* "a manager on the third floor": the people there who fit the rest of the wish, one for each job */
  function onFloor(r, res, scope) {
    var w = scope.world, ix = index(w.org.id), docs = docsOf(w), by = {}, list = [], top = 0;
    w.people.forEach(function (p) { if (!p.outside) top = Math.max(top, p.floor); });
    var floor = top; if (r.floor < 90) { floor = -1; (w.floors || []).forEach(function (f, i) { if (f.label === (r.floor ? String(r.floor) : 'G')) floor = i; }); }
    w.people.forEach(function (p) { if (p.outside || p.floor !== floor || p.id === scope.skip || !ix.byId[p.roleId]) return; var b = by[p.roleId]; if (!b || (docs[p.id] || 0) > (docs[b.id] || 0)) by[p.roleId] = p; });
    var weights = r.ideas.map(function (idea) { return weightOf(ix, idea); });
    Object.keys(by).forEach(function (id) {
      var rec = ix.byId[id], j = r.ideas.length ? judge(ix, rec, r.ideas, weights, r.stems) : { fits: [], missing: 0, s: 0.8 };
      if (!j || j.missing || (r.ideas.length && j.s < 0.42)) return;
      var h = hitOf(rec, scope, { t: rec.raw.about || rec.e.title, k: 'about' }, [], by[id]); h.score = j.s; h.v = (r.ideas.length ? j.s * 100 : 0) + (docs[by[id].id] || 0); list.push(h);
    });
    if (!list.length) return false;                                            // no such floor, or nobody like that there: the rest of the wish counts
    list.sort(function (a, b) { return b.v - a.v || (a.roleId < b.roleId ? -1 : 1); });
    res.here = list; res.mode = 'here'; res.floor = floor; return true;
  }
  /* "the busiest person in claims": everybody who fits the rest of the wish, sorted by the figure */
  function ranked(r, res, scope) {
    var by = r.measure.by, dir = r.measure.most ? -1 : 1, list = [], docs = scope.world ? docsOf(scope.world) : null;
    function value(rec) { var p = by === 'docs' && docs && scope.world.org.id === rec.orgId ? personOf(scope.world, rec.e.roleId) : null; return by === 'docs' ? (p ? docs[p.id] || 0 : rec.docs) : by === 'salary' ? mid(rec.e.salary) : rec.e.pct || 0; }
    function mid(x) { return x && x.length ? (x[0] + x[x.length - 1]) / 2 : +x || 0; }
    function gather(id) {
      var ix = index(id), w = r.ideas.map(function (idea) { return weightOf(ix, idea); });
      ix.roles.forEach(function (rec) { if (r.ideas.length) { var j = judge(ix, rec, r.ideas, w, r.stems); if (!j || j.missing || j.s < 0.42) return; } list.push({ rec: rec, s: value(rec), fits: r.ideas.map(function () { return 1; }), own: r.ideas.every(function (idea) { return idea.light || idea.level != null || idea.lex.some(function (l) { return inLex(rec, l) >= 0.45; }) || idea.stems.every(function (x) { return rec.title.indexOf(x) >= 0 || (!rec.raw.short && rec.dept.indexOf(x) >= 0); }); }) }); });
    }
    var only = r.org || scope.orgId; if (only) gather(only); if (!list.length) orgIds().forEach(gather);
    if (!list.length) { r.ideas = []; orgIds().forEach(gather); }
    if (list.some(function (j) { return j.own; })) list = list.filter(function (j) { return j.own; });      // "in customs": people of Customs, not whoever mentions it
    list.sort(function (a, b) { return dir * (a.s - b.s) || (a.rec.e.key < b.rec.e.key ? -1 : 1); });
    var hits = list.slice(0, 40).map(function (j) { var h = hitOf(j.rec, scope, { t: j.rec.raw.about || j.rec.e.title, k: 'about' }, []); h.score = j.s; return h; });
    if (only && only === scope.orgId && hits.length && hits[0].orgId === only) { res.here = hits.filter(function (h) { return h.sameSize; }).slice(0, 8); res.size = hits.filter(function (h) { return !h.sameSize; }).slice(0, 4); }
    else if (!scope.orgId) res.here = hits.slice(0, 10); else res.other = hits.slice(0, 10);
    res.mode = res.here.length ? 'here' : res.other.length ? 'other' : 'here';
    return res;
  }
  /* no more than one from each company before every company had its turn */
  function spread(list) {
    var rounds = [], seen = {};
    list.forEach(function (j) { var n = seen[j.rec.orgId] = (seen[j.rec.orgId] || 0) + 1; (rounds[n - 1] = rounds[n - 1] || []).push(j); });
    return Array.prototype.concat.apply([], rounds);
  }
  function namesOf(world) {                                                    // { word: 2 for a first name, 1 for a family name }
    if (world._askNames) return world._askNames;
    var n = {}; world.people.forEach(function (p) { if (!p.outside) wordsOf(p.name).forEach(function (w, i) { if (!STOP[w]) n[w] = Math.max(n[w] || 0, i ? 1 : 2); }); });
    try { Object.defineProperty(world, '_askNames', { value: n, enumerable: false }); } catch (e) { world._askNames = n; }
    return n;
  }
  function byName(world, words, ideas) {
    var ws = words.filter(function (w) { return !STOP[w] && !ART[w]; });
    if (!ws.length || ws.length > 3) return [];
    var out = [];
    world.people.forEach(function (p) {
      if (p.outside) return;
      var a = wordsOf(p.name), n = 0; ws.forEach(function (w) { if (a.some(function (x) { return x === w || (w.length > 2 && x.indexOf(w) === 0); })) n++; });
      if (n === ws.length) { out.push(p); if (ws.every(function (w) { return a.indexOf(w) >= 0; })) out.sure = true; }
    });
    // a word that is also a function (Baker, Mason) means the person only as a first name or together with one
    if (ideas.some(function (i) { return i.lex.length || i.level != null; }) && !(out.sure && (ws.length > 1 || namesOf(world)[ws[0]] === 2))) return [];
    var ix = index(world.org.id), docs = docsOf(world);
    var sure = !!out.sure; out.sort(function (a, b) { return (docs[b.id] || 0) - (docs[a.id] || 0) || a.id - b.id; });
    out = out.slice(0, 12).map(function (p) { var rec = ix.byId[p.roleId]; return hitOf(rec, { sizeIdx: world.sizeIdx, world: world }, { t: rec.raw.about || rec.e.title, k: 'about' }, [], p); });
    out.sure = sure; return out;
  }
  /* nothing fits: positions that share some of the wish, then titles spelled alike, then people worth starting with */
  function grams(s) { s = ' ' + wordsOf(s).join(' ') + ' '; var o = {}; for (var i = 0; i < s.length - 2; i++) o[s.substr(i, 3)] = 1; return o; }
  function nearest(text, r, scope, part, hit) {
    var home = r.org || scope.orgId, list = part.filter(function (j) { return j.cover >= 0.3 && j.s >= 0.28 && j.fits.some(function (f, k) { return f > 0.61 && !r.ideas[k].light; }); });
    list.sort(function (x, y) { return (y.s + (y.rec.orgId === home ? 0.12 : 0)) - (x.s + (x.rec.orgId === home ? 0.12 : 0)); });
    var out = list.slice(0, 6).map(hit); if (out.length > 2) { out.why = 'part'; return out; }
    var g = grams(text), n = Object.keys(g).length || 1, alike = [];
    orgIds().forEach(function (id) { index(id).roles.forEach(function (rec) { var t = grams(rec.e.title), k = 0; for (var x in g) if (t[x]) k++; var v = k / n; if (v >= 0.45) alike.push({ rec: rec, s: v + (id === home ? 0.1 : 0), fits: [] }); }); });
    alike.sort(function (x, y) { return y.s - x.s; });
    alike.slice(0, 6 - out.length).forEach(function (j) { if (!out.some(function (h) { return h.orgId === j.rec.orgId && h.roleId === j.rec.e.roleId; })) out.push(hit({ rec: j.rec, s: j.s, fits: r.ideas.map(function () { return 1; }) })); });
    if (out.length) { out.why = list.length ? 'part' : 'alike'; return out; }
    out = Ask.starters(home || orgIds()[0], scope); out.why = 'start'; return out;
  }
  /* one person from each of several departments, those with the most going on: people worth starting with */
  Ask.starters = function (orgId, scope) {
    var ix = index(orgId), seen = {}, out = []; if (!ix) return out;
    scope = scope || { sizeIdx: 1 };
    ix.roles.slice().sort(function (a, b) { return b.docs - a.docs || (a.e.key < b.e.key ? -1 : 1); }).forEach(function (rec) {
      if (out.length > 4 || seen[rec.e.deptId] || !((rec.e.sizes || [])[scope.sizeIdx] > 0)) return;
      seen[rec.e.deptId] = 1; out.push(hitOf(rec, scope, { t: rec.raw.about || rec.e.title, k: 'about' }, []));
    });
    return out;
  };
  /* everybody of one department, in the order of the data: head first */
  Ask.ofDept = function (orgId, deptId, scope) {
    var ix = index(orgId); if (!ix) return [];
    return ix.roles.filter(function (rec) { return rec.e.deptId === deptId; }).map(function (rec) { return hitOf(rec, scope || { sizeIdx: 1 }, { t: rec.raw.about || rec.e.title, k: 'about' }, []); });
  };

  Ask._ = { stem: stem, wordsOf: wordsOf, read: read, index: index, little: little, known: known, LEX: LEX, LEVEL: LEVEL };      // for tools/test-ask.js

  /* wishes to start from: the first three that somebody of the company fits, at the size it has now */
  var TRY = {
    insurance: ['Finance', 'Somebody who approves claims', 'A fraud investigator', 'An intern', 'IT support'], bank: ['A teller', 'Somebody who decides about loans', 'Money laundering', 'Finance', 'Customer service'],
    hospital: ['A nurse', 'Doctor in the emergency room', 'Someone who takes blood', 'Billing', 'Pharmacist'], software: ['A developer', 'Sales', 'Someone who fixes outages', 'Product manager', 'Finance'],
    lawfirm: ['A partner', 'Paralegal', 'Someone who chases unpaid invoices', 'Finance', 'Reception'], consulting: ['Strategy consultant', 'Data scientist', 'Travel expenses', 'Slides', 'Finance'],
    manufacturer: ['Machine operator', 'Quality inspector', 'Purchasing', 'Forklift', 'Finance'], retailer: ['Cashier', 'Fashion buyer', 'Returns', 'Social media', 'Finance'],
    logistics: ['Customs', 'Truck dispatcher', 'Dock worker', 'Damaged cargo', 'Finance'], carrental: ['Mechanic', 'Someone who washes the cars', 'Parking fines', 'Pricing', 'Finance'],
    any: ['A nurse', 'Finance', 'Someone who fixes cars', 'Where AI could take over most']
  };
  Ask.examples = function (orgId, scope) {
    var list = TRY[orgId] || TRY.any, sc = { orgId: orgId, sizeIdx: scope ? scope.sizeIdx : 1, world: scope ? scope.world : null, only: true };
    var out = orgId ? list.filter(function (t) { var r = Ask.find(t, sc); return r.mode === 'here' && r.here.length; }).slice(0, 3) : list.slice();
    return out.concat(['Where AI could take over most', 'The busiest person']).slice(0, 4);
  };

  /* ====================================================================================================
     Part 2. The panel, and the ways in.
     ==================================================================================================== */
  if (!doc || !doc.addEventListener) return;

  var esc = OS.esc, S = null, FEW = 5, NARROW = 640, GLIDE = 230;
  var DICE = '<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.400"/>';
  var ASK = '<circle cx="9.500" cy="8" r="3.300"/><path d="M3.500 19.500c.4-3.700 2.800-5.500 6-5.500 1.100 0 2.100.2 3 .6"/><circle cx="16.500" cy="16.500" r="3"/><path d="M18.700 18.700l2.300 2.300"/>';      // a person and a magnifier
  function svg(body, s) { return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'; }
  function ico(name, s) { return name === 'dice' ? svg(DICE, s || 16) : name === 'ask' ? svg(ASK, s || 16) : OS.ui && OS.ui.icon ? OS.ui.icon(name, s || 16) : ''; }
  function many(n, one, more) { return OS.fmtNum(n) + ' ' + (n === 1 ? one : more || one + 's'); }
  function warn(e) { if (root.console && root.console.warn) root.console.warn('ask:', e); }

  /* the company in view; on the start map none: there all ten count alike */
  function onMap() { return !!(OS.Atlas && OS.Atlas.isMapOpen && OS.Atlas.isMapOpen()) || !(OS.state && OS.state.started); }
  function shadowed() { try { var x = OS.Shadow && OS.Shadow.active && OS.Shadow.active() && OS.Shadow.state ? OS.Shadow.state() : null; return x && x.id != null ? x.id : null; } catch (e) { return null; } }
  function scopeOf() {
    var st = OS.state || {}, w = OS.world || null, o = { orgId: S && S.orgId ? S.orgId : onMap() ? null : st.orgId, sizeIdx: st.sizeIdx == null ? 1 : st.sizeIdx, world: w, skip: shadowed() };
    if (!st.started) o.world = null;                                           // behind the start map nobody has been met yet
    return o;
  }
  function orgOf(id) { return data()[id] || {}; }

  /* ---------- pieces of the list ---------- */
  function lineHtml(h) {                                                       // the sentence, with the words that answer the wish in bold
    var t = h.line, out = '', at = 0;
    h.marks.forEach(function (m) { out += esc(t.slice(at, m[0])) + '<b>' + esc(t.slice(m[0], m[1])) + '</b>'; at = m[1]; });
    return out + esc(t.slice(at));
  }
  function busyHtml(h) {
    var b = Ask.busy(h.docs), i, bars = '';
    for (i = 1; i < 5; i++) bars += '<i' + (i <= b.n ? ' class="is-on"' : '') + '></i>';
    return '<span class="ask-busy" title="How much goes over this desk"><span class="ask-bars" aria-hidden="true">' + bars + '</span>' + b.word + ', ' + many(h.docs, 'document') + '</span>';
  }
  function rowHtml(h, i) {
    var w = OS.world, where, who;
    if (h.here && S.scope.orgId === h.orgId) { where = floorOf(h.floor); who = '<b>' + esc(h.name) + '</b>' + (h.headcount > 1 ? ', one of ' + h.headcount : ''); }
    else if (S.scope.orgId === h.orgId) { where = esc(OS.SIZES[h.sizeIdx].name || OS.SIZES[h.sizeIdx].label || ''); who = '<b>' + many(h.headcount, 'person', 'people') + '</b> with this job at ' + OS.fmtNum(OS.SIZES[h.sizeIdx].n) + ' employees'; }
    else { where = esc(h.orgLabel) + ico('arrowRight', 13); who = '<b>' + esc(h.company) + '</b>'; }
    return '<button type="button" class="ask-row ask-pick" role="option" tabindex="-1" id="ask-o' + i + '" data-ask-i="' + i + '" aria-selected="false">'
      + '<span class="ask-row__head"><i class="lvdot lv-' + esc(h.level) + '" title="' + esc(OS.level ? OS.level(h.level).name : h.level) + '"></i><span class="ask-row__title">' + esc(h.title) + '</span><span class="ask-row__at">' + where + '</span></span>'
      + '<span class="ask-row__who">' + who + '<span class="ask-row__dept">' + esc(h.deptName) + '</span></span>'
      + '<span class="ask-row__line">' + lineHtml(h) + '</span>'
      + '<span class="ask-row__meta">' + busyHtml(h) + '<span class="ask-ai">AI could take <b>' + OS.fmtNum(h.hours) + ' h</b> a week</span></span>'
      + '</button>';
  }
  function head(t, n) { return '<div class="ask-group" role="presentation"><span>' + t + '</span>' + (n != null ? '<span class="num">' + n + '</span>' : '') + '</div>'; }
  function note(t) { return '<p class="ask-note">' + t + '</p>'; }
  function more(act, t) { return '<button type="button" class="ask-more ask-pick" role="option" tabindex="-1" data-ask-act="' + act + '" aria-selected="false">' + t + ico('chevDown', 14) + '</button>'; }
  function step(act, v, name, n) {
    return '<button type="button" class="ask-step ask-pick" role="option" tabindex="-1" data-ask-act="' + act + '" data-ask-v="' + esc(v) + '" aria-selected="false"><span class="ask-step__name">' + esc(name) + '</span><span class="ask-step__n">' + n + '</span>' + ico('chevRight', 14) + '</button>';
  }
  function back(act, t) { return '<button type="button" class="ask-back" data-ask-act="' + act + '">' + ico('chevLeft', 14) + '<span>' + esc(t) + '</span></button>'; }
  function push(list) { return list.map(function (h) { S.hits.push(h); return rowHtml(h, S.hits.length - 1); }).join(''); }

  /* ---------- what the list shows ---------- */
  function chipsHtml() {
    var id = S.scope.orgId; S.tries = S.tries || {};
    var list = S.tries[id || 'any'] || (S.tries[id || 'any'] = Ask.examples(id, S.scope));
    return '<div class="ask-try"><span class="ask-try__k">Try</span>' + list.map(function (t) { return '<button type="button" class="chip ask-chip" data-ask-act="try" data-ask-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  function browseHtml() {
    var id = S.scope.orgId, org = orgOf(id), h = '';
    if (!id) {                                                                 // the start map: ten companies
      return chipsHtml() + head('Or choose an industry') + orgIds().map(function (o) { return step('org', o, orgOf(o).label, esc(orgOf(o).company)); }).join('');
    }
    var all = index(id).roles, counts = OS.headcount(org, S.scope.sizeIdx);
    if (S.deptId) {
      var list = Ask.ofDept(id, S.deptId, S.scope), now = list.filter(function (x) { return x.sameSize; }), later = list.filter(function (x) { return !x.sameSize; });
      return back('depts', 'All departments of ' + org.company) + (now.length ? head('Choose somebody', now.length) : '') + push(now) + (later.length ? head(now.length ? 'Only at another company size' : 'Nobody works here at ' + many(OS.SIZES[S.scope.sizeIdx].n, 'employee') + '. At another size:') + push(later) : '');
    }
    if (onMap() && S.orgId) h += back('orgs', 'All industries');
    h += chipsHtml() + head('Or choose a department');
    var seen = {}; all.forEach(function (rec) { var d = rec.e.deptId; seen[d] = seen[d] || { name: rec.e.deptName, jobs: 0, people: 0 }; seen[d].jobs++; seen[d].people += counts[rec.e.roleId] || 0; });
    return h + org.departments.map(function (d) { return d.id; }).concat(Object.keys(seen)).filter(function (d, i, a) { return seen[d] && a.indexOf(d) === i; })
      .map(function (d) { return step('dept', d, seen[d].name, many(seen[d].people, 'person', 'people')); }).join('');
  }
  function deptName(orgId, deptId) { var r = index(orgId).roles.filter(function (x) { return x.e.deptId === deptId; })[0]; return r ? r.e.deptName : ''; }
  function floorOf(i) { var f = OS.world && i != null ? OS.world.floors[i] : null; return !f ? '' : f.label === 'G' ? 'Ground floor' : 'Floor ' + esc(f.label); }
  function resultsHtml() {
    var sc = S.scope, r = S.res = Ask.find(S.q, sc), here = orgOf(sc.orgId).company, h = '', shown, rest;
    var typed = '<b>' + esc(S.q.trim().slice(0, 60)) + '</b>';
    if (r.read.fixed.length) h += note('Read as <b>' + r.read.fixed.map(function (f) { return esc(f[1]); }).join(', ') + '</b>.');
    if (r.read.missed) h += note('Nobody like that at ' + esc(orgOf(r.read.missed).company) + '. Elsewhere:');
    if (r.mode === 'near') {
      h += note(r.near.why === 'start' ? (r.read.floor != null && !r.read.ideas.length ? 'There is no floor ' + (r.read.floor || 'G') + ' at ' + esc(here) + '. These people are worth starting with.' : !r.read.ideas.length || S.q.trim().length < 3 ? 'Go on: a function, a job title or a task. Or start with one of these people.' : 'No match for ' + typed + '. These people are worth starting with.') : 'Nobody fits ' + typed + ' exactly. These come closest.');
      return h + push(r.near);
    }
    function other() {
      var list = r.other; if (!list.length) return '';
      if (r.mode === 'other' || S.others) {
        var t = r.read.org ? esc(orgOf(r.read.org).label) : sc.orgId ? 'In other industries' : 'In all ten industries', max = S.others ? 20 : 6;
        var say = r.mode !== 'other' || !sc.orgId || r.read.org || r.read.missed ? '' : note(r.here.length || r.size.length ? 'This is mostly done in other industries. Choose somebody to go there.' : 'Nobody at ' + esc(here) + ' does that. Choose somebody to go there.');
        return say + head(t, null) + push(list.slice(0, max)) + (list.length > max ? more('others', 'Show more people') : '');
      }
      var n = Object.keys(r.counts).length; return n ? more('others', 'Also in ' + many(n, 'other industry', 'other industries')) : '';
    }
    if (r.mode === 'other') h += other();
    if (r.here.length) {
      shown = S.all ? r.here : r.here.slice(0, r.mode === 'other' ? 2 : r.here.length === FEW + 1 ? FEW + 1 : FEW); rest = r.here.length - shown.length;
      h += head(r.mode === 'other' ? 'Closest at ' + esc(here) : r.floor != null ? floorOf(r.floor) + ' of ' + esc(here) : sc.orgId ? 'At ' + esc(here) : 'In all ten industries', r.mode === 'other' ? null : r.here.length) + push(shown) + (rest > 0 && r.mode !== 'other' ? more('all', 'Show all ' + r.here.length) : '');
    }
    if (r.size.length && !(r.mode === 'other' && r.here.length)) h += head(r.here.length ? 'Only at another company size' : 'Nobody has this job at ' + many(OS.SIZES[sc.sizeIdx].n, 'employee') + '. At another size:') + push(r.size.slice(0, r.here.length && !S.all ? 2 : 6));
    if (r.mode !== 'other') h += other();
    return h;
  }
  function render(keep) {
    if (!S) return;
    var top = S.body.scrollTop; S.scope = scopeOf(); S.hits = []; S.sel = -1;
    var typed = !!S.q.trim(); if (!typed) S.res = null;
    var html; try { html = typed ? resultsHtml() : browseHtml(); } catch (e) { warn(e); html = note('Something went wrong with that search. Try other words.'); }
    S.body.innerHTML = html; S.body.scrollTop = keep ? top : 0;
    S.title.textContent = S.deptId && !typed ? 'Shadow someone in ' + deptName(S.scope.orgId, S.deptId) : 'Shadow someone';
    S.clear.hidden = !S.q;
    if (typed) select(0, true);
    var n = S.hits.length; S.said.textContent = typed ? (S.res && S.res.mode === 'near' ? (S.res.read.ideas.length ? 'Nobody fits. ' : '') + n + ' suggestions.' : n + ' people to choose from.') : '';
    fit();
  }

  /* ---------- place and size: hangs on its button, fills the width of a phone ---------- */
  function shownAt(el) { if (!el || !el.isConnected) return null; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < root.innerHeight ? r : null; }
  function place() {
    var vv = root.visualViewport, W = root.innerWidth, H = vv ? vv.height : root.innerHeight, y0 = vv ? vv.offsetTop : 0, narrow = W < NARROW, m = narrow ? 8 : 12, w = narrow ? W - 2 * m : Math.min(452, W - 2 * m), x, y;
    var o = narrow ? null : shownAt(S.opener), bar = o && S.opener.closest('.hud-bar'), card = o && S.from === 'card' ? S.opener.closest('.hud-card, .at-side') : null, c = card ? card.getBoundingClientRect() : null;
    if (narrow) { x = m; y = m; }
    else if (c && c.left > w + 2 * m) { x = c.left - w - 10; y = Math.min(o.top - 40, H - Math.min(560, H * 0.8)); }        // beside the details card
    else if (o) { x = o.left + o.width / 2 > W / 2 && !S.opener.classList.contains('ask-intro') ? o.right - w : o.left; y = (bar ? bar.getBoundingClientRect().bottom : o.bottom) + 8; }
    else { x = (W - w) / 2; y = Math.min(96, H * 0.12); }
    y = Math.max(m, y); if (H - y < 340) y = Math.max(m, H - 340 - m);
    x = Math.max(m, Math.min(x, W - w - m));
    var b = S.box.style; b.left = Math.round(x) + 'px'; b.top = Math.round(y + y0) + 'px'; b.width = Math.round(w) + 'px';
    S.inner.style.maxHeight = Math.max(200, Math.floor(Math.min(H - y - m, narrow ? 2000 : 660))) + 'px';
    S.root.setAttribute('data-size', narrow ? 'narrow' : 'wide');
  }
  function fit(still) {
    if (!S || S.closing) return;
    place(); if (still) S.box.classList.add('is-still');
    S.box.style.height = S.inner.offsetHeight + 2 + 'px';                      // 2: the frame
    if (still) { void S.box.offsetHeight; S.box.classList.remove('is-still'); }
  }

  /* ---------- the highlight ---------- */
  function picks() { return S.body.querySelectorAll('.ask-pick'); }
  function select(i, quiet) {
    var list = picks(); if (!list.length) { S.sel = -1; S.input.removeAttribute('aria-activedescendant'); return; }
    i = Math.max(-1, Math.min(list.length - 1, i));
    var was = S.body.querySelector('.ask-pick[aria-selected="true"]'); if (was) was.setAttribute('aria-selected', 'false');
    S.sel = i; if (i < 0) { S.input.removeAttribute('aria-activedescendant'); return; }
    var el = list[i]; if (!el.id) el.id = 'ask-p' + i;
    el.setAttribute('aria-selected', 'true'); S.input.setAttribute('aria-activedescendant', el.id);
    if (quiet) return;
    var b = S.body.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = i === 0 ? 400 : 8;      // the first one: the heading above it as well
    if (r.top - pad < b.top) S.body.scrollTop += r.top - pad - b.top; else if (r.bottom + 8 > b.bottom) S.body.scrollTop += r.bottom + 8 - b.bottom;
  }

  /* ---------- open and shut ---------- */
  Ask.isOpen = function () { return !!S && !S.closing; };
  Ask.open = function (o) {
    o = o || {};
    if (S) { if (S.closing) finish(); else { S.q = o.q || ''; S.input.value = S.q; S.deptId = o.deptId || null; S.orgId = o.orgId || null; render(); return; } }
    if (OS.ui && OS.ui.closeOverlay && OS.ui.overlayOpen && OS.ui.overlayOpen()) OS.ui.closeOverlay();
    if (doc.pointerLockElement && doc.exitPointerLock) { try { doc.exitPointerLock(); } catch (e) { /* the browser gives it back anyway */ } }
    var memo = doc.querySelector('.gm-memo [data-gm="dismiss"]'); if (memo) memo.click();                // a promotion memo in the middle of the page would lie over the list
    var el = doc.createElement('div'); el.className = 'ask';
    el.innerHTML = '<div class="ask-veil"></div><section class="ask-box" role="dialog" aria-modal="true" aria-labelledby="ask-title"><div class="ask-inner">'
      + '<header class="ask-head"><h2 class="ask-title" id="ask-title">Shadow someone</h2><button type="button" class="btn btn--ghost btn--icon btn--sm" data-ask-act="close" title="Close (Esc)" aria-label="Close">' + ico('close', 16) + '</button></header>'
      + '<div class="ask-find">' + ico('search', 16) + '<input class="field ask-input" type="text" maxlength="120" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="ask-list" aria-label="Whom do you want to shadow? A function, a job title or a task" placeholder="A function, a job title or a task">'
      + '<button type="button" class="btn btn--ghost btn--icon btn--sm ask-clear" data-ask-act="clear" aria-label="Clear the text" hidden>' + ico('close', 14) + '</button></div>'
      + '<div class="ask-body scroll" id="ask-list" role="listbox" aria-label="People"></div>'
      + '<footer class="ask-foot"><button type="button" class="btn btn--sm ask-dice" data-ask-act="surprise" title="Start with somebody at random">' + ico('dice', 16) + '<span>Surprise me</span></button><span class="ask-foot__t">AI hours are estimates</span></footer>'
      + '<p class="sr-only" role="status"></p></div></section>';
    doc.body.appendChild(el);
    var q = function (s) { return el.querySelector(s); };
    S = { root: el, box: q('.ask-box'), inner: q('.ask-inner'), input: q('.ask-input'), clear: q('.ask-clear'), body: q('.ask-body'), title: q('.ask-title'), said: q('[role="status"]'), opener: o.opener || null, from: o.from || '',
      q: o.q || '', orgId: o.orgId || null, deptId: o.deptId || null, hits: [], sel: -1, all: false, others: false, closing: false, timer: 0 };
    if (S.orgId && !onMap() && S.orgId === OS.state.orgId) S.orgId = null;
    if (!S.opener) S.opener = way(S.from);
    S.input.value = S.q;
    S.input.addEventListener('input', function () { if (!S) return; S.q = S.input.value; S.all = S.others = false; render(); });
    q('.ask-veil').addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); Ask.close(); });
    el.addEventListener('click', onClick);
    el.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !S || (e.clientX === S.px && e.clientY === S.py)) return; S.px = e.clientX; S.py = e.clientY;      // the list moving under a resting mouse is no choice
      var p = e.target.closest ? e.target.closest('.ask-pick') : null; if (p && p.getAttribute('aria-selected') !== 'true') select(Array.prototype.indexOf.call(picks(), p), true); });
    ['pointerdown', 'wheel', 'touchmove'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    if (S.opener && S.opener.setAttribute) S.opener.setAttribute('aria-expanded', 'true');
    S.box.style.height = '0px'; render(); void S.box.offsetHeight; el.classList.add('is-open'); fit();
    if (!OS.isTouch() || o.from === 'key') S.input.focus({ preventScroll: true });       // on a phone the keyboard would cover the list before anything was read
    warm(); OS.bus.emit('ask:opened', { from: S.from });
  };
  Ask.close = function (o) {
    if (!S || S.closing) return;
    var x = S; x.closing = true; x.root.classList.add('is-closing'); x.root.classList.remove('is-open'); x.box.style.height = '0px';
    var had = x.root.contains(doc.activeElement); if (x.opener && x.opener.isConnected) x.opener.removeAttribute('aria-expanded');
    if (had) { var to = (o && o.chosen) ? null : shownAt(x.opener) ? x.opener : way(x.from); if (to) to.focus({ preventScroll: true }); else doc.activeElement.blur(); }
    x.timer = setTimeout(finish, OS.reducedMotion() ? 0 : GLIDE + 20);
    OS.bus.emit('ask:closed', { chosen: !!(o && o.chosen) });
  };
  function finish() { var x = S; if (!x) return; clearTimeout(x.timer); if (x.root.parentNode) x.root.parentNode.removeChild(x.root); S = null; }
  /* the button to hang on when the panel was opened by key, or its button was drawn anew */
  function way(from) { var a = doc.querySelectorAll('[data-ask="open"]'), best = null, i; for (i = 0; i < a.length; i++) if (shownAt(a[i]) && (!best || a[i].getAttribute('data-ask-from') === from)) best = a[i]; return best; }
  /* the other nine companies are read while the visitor looks at the panel, a little at a time */
  var warmed = false;
  function warm() { if (warmed) return; warmed = true; var ids = orgIds().slice(); (function next() { if (!ids.length) { guessable(); return; } setTimeout(function () { try { index(ids.shift()); } catch (e) { warn(e); } next(); }, 40); })(); }

  /* ---------- choosing ---------- */
  Ask.choose = function (h) {
    if (!h || (S && S.going)) return;
    var w = OS.world, p = h.here && w && w.org.id === h.orgId ? w.people[h.personId] : null;
    if (p && p.roleId === h.roleId && !p.outside) { Ask.close({ chosen: true }); start(function () { OS.shadow(p.id); }); return; }
    if (!S || S.closing) { start(function () { OS.shadowRole(h.orgId, h.roleId, h.sizeIdx); }); return; }
    // another company or size has to be built first, which takes a moment: say so, then go
    S.going = true; S.root.classList.add('is-going');
    var row = S.body.querySelector('.ask-pick[aria-selected="true"] .ask-row__at'); if (row) row.textContent = 'Opening';
    S.said.textContent = 'Opening ' + h.company + '.';
    setTimeout(function () { start(function () { OS.shadowRole(h.orgId, h.roleId, h.sizeIdx); }); Ask.close({ chosen: true }); }, 60);
  };
  function start(go) {
    var st = OS.state, pl = OS.Sim && OS.Sim.player, w = OS.world, from = !onMap() && st.mode === 'walk' && pl && pl.active ? { world: w, floor: st.floor, x: pl.x, z: pl.z } : null;
    if (doc.body.classList.contains('is-laptop') && OS.Laptop && OS.Laptop.close) { try { OS.Laptop.close(); } catch (e) { warn(e); } }      // somebody else's screen is still open
    try { go(); } catch (e) { warn(e); return; }
    if (OS.Atlas) { try { if (OS.Atlas.closeRanking) OS.Atlas.closeRanking(); if (OS.Atlas.isMapOpen && OS.Atlas.isMapOpen()) OS.Atlas.closeMap(); } catch (e) { warn(e); } }
    try { walkUp(from); } catch (e) { warn(e); }
  }
  /* The shadowing puts the visitor right beside the person. Better to walk up: from where the visitor stands on the same
     floor, otherwise from the way in, but only the last few metres. The shadowing itself keeps the visitor on the heels
     of the person, so it is enough to stand at the beginning of that way. */
  var NEAR = 7, FAR = 16;
  function walkUp(from) {
    var id = shadowed(), w = OS.world, p = id != null ? w.people[id] : null, e = p && OS.Sim && OS.Sim.ents ? OS.Sim.ents[id] : null, plan = p && OS.layout ? OS.layout.floors[p.floor] : null;
    if (!e || !plan || !plan.nav || OS.state.mode !== 'walk' || !OS.Cam || !OS.Cam.placePlayer) return;
    var same = from && from.world === w && from.floor === p.floor, a = same ? from : plan.lobby, path = a ? plan.nav.path(a.x, a.z, e.x, e.z, 30000) : null; if (!path || path.length < 2) return;
    var left = same ? FAR : NEAR, i = path.length - 1, at = path[i], ahead = path[i];
    while (i > 0 && left > 0) { var q = path[i - 1], dx = q[0] - at[0], dz = q[1] - at[1], d = Math.sqrt(dx * dx + dz * dz); ahead = at; if (d > left) { at = [at[0] + dx / d * left, at[1] + dz / d * left]; left = 0; } else { at = q; left -= d; i--; } }
    var ex = e.x - at[0], ez = e.z - at[1]; if (ex * ex + ez * ez < 9) return;
    OS.Cam.placePlayer(p.floor, { x: at[0], z: at[1] });
    OS.Sim.player.ry = Math.atan2(ahead[0] - at[0], ahead[1] - at[1]);
    OS.Cam.set({ yaw: Math.atan2(-ex, -ez) });
  }

  /* somebody at random, first of all people whose job the visitor has not seen yet. The same visit gives the same row of people. */
  Ask.surprise = function () {
    var sc = S ? S.scope : scopeOf(), pool = [], cur = shadowed(), w = OS.world, curRole = cur != null && w ? w.people[cur].roleId : null;
    if (S && S.res && S.q.trim() && S.res.mode !== 'near') pool = (S.res.mode === 'other' ? S.res.other : S.res.here.length ? S.res.here : S.res.size).slice();
    if (!pool.length) (sc.orgId ? [sc.orgId] : orgIds()).forEach(function (id) { index(id).roles.forEach(function (rec) { if (S && S.deptId && !S.q && rec.e.deptId !== S.deptId) return; if (sc.orgId && !(rec.e.sizes[sc.sizeIdx] > 0)) return; pool.push(hitOf(rec, sc, { t: '' }, [])); }); });
    var fresh = pool.filter(function (h) { return !(h.here && h.roleId === curRole) && !(OS.Atlas && OS.Atlas.isDone && OS.Atlas.isDone(h.orgId, h.roleId)); }); if (!fresh.length) fresh = pool;
    var n = (OS.store.get('ask:n', 0) | 0) + 1; OS.store.set('ask:n', n);
    var h = OS.rng('ask:' + (sc.orgId || 'all') + ':' + n).pick(fresh); if (!h) return null;
    Ask.choose(h); return h;
  };

  /* ---------- clicks and keys ---------- */
  function act(name, v) {
    if (name === 'close') return Ask.close();
    if (name === 'surprise') return Ask.surprise();
    if (name === 'clear') { S.q = S.input.value = ''; S.all = S.others = false; render(); S.input.focus(); return; }
    if (name === 'try') { S.q = S.input.value = v; S.all = S.others = false; render(); if (!OS.isTouch()) S.input.focus(); return; }
    if (name === 'all') S.all = true; else if (name === 'others') S.others = true;
    else if (name === 'dept') S.deptId = v; else if (name === 'org') { S.orgId = v; S.deptId = null; }
    else if (name === 'depts') S.deptId = null; else if (name === 'orgs') { S.orgId = null; S.deptId = null; }
    var keep = name === 'all' || name === 'others', sel = S.sel; render(keep); if (keep) select(sel, true); else if (!OS.isTouch()) S.input.focus();
  }
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-ask-i],[data-ask-act]') : null; if (!t || !S || S.closing || S.going) return;
    e.stopPropagation();
    if (t.hasAttribute('data-ask-i')) { select(Array.prototype.indexOf.call(picks(), t), true); Ask.choose(S.hits[+t.getAttribute('data-ask-i')]); }
    else act(t.getAttribute('data-ask-act'), t.getAttribute('data-ask-v'));
  }
  function typing(t) { return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); }
  /* first in line for keys (this file loads before the start map listens): while the panel is open the rest of the page hears none */
  root.addEventListener('keydown', function (e) {
    if (!S || S.closing) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || !OS.world || (OS.ui && OS.ui.overlayOpen && OS.ui.overlayOpen())) return;
      e.preventDefault(); e.stopImmediatePropagation(); Ask.open({ from: 'key' }); return;
    }
    e.stopImmediatePropagation(); if (S.going) { e.preventDefault(); return; }
    var k = e.key, inBox = S.root.contains(doc.activeElement);
    if (k === 'Escape') { e.preventDefault(); if (S.q) act('clear'); else if (S.deptId && S.from !== 'card') act('depts'); else if (S.orgId && onMap() && !S.deptId) act('orgs'); else Ask.close(); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); select(S.sel + (k === 'ArrowDown' ? 1 : -1)); if (S.sel < 0) S.body.scrollTop = 0; if (inBox && doc.activeElement !== S.input) S.input.focus({ preventScroll: true }); }
    else if (k === 'Enter' && (doc.activeElement === S.input || !inBox)) { e.preventDefault(); var el = picks()[S.sel]; if (el) el.click(); }
    else if (k === 'Tab') {
      var f = Array.prototype.filter.call(S.box.querySelectorAll('button:not([tabindex="-1"]), input'), function (x) { return !x.hidden && x.offsetWidth; }), i = f.indexOf(doc.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && k !== ' ' && !typing(doc.activeElement)) S.input.focus({ preventScroll: true });      // typing anywhere goes into the field
  }, true);
  /* every button with data-ask="open", wherever it is drawn */
  doc.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-ask="open"]') : null; if (!t || (S && !S.closing && S.root.contains(t))) return;
    e.preventDefault(); e.stopPropagation();
    if (S && !S.closing) { Ask.close(); return; }
    Ask.open({ opener: t, from: t.getAttribute('data-ask-from') || '', deptId: t.getAttribute('data-ask-dept'), orgId: t.getAttribute('data-ask-org') });
  }, true);
  root.addEventListener('resize', function () { fit(true); });
  if (root.visualViewport) root.visualViewport.addEventListener('resize', function () { fit(true); });
  doc.addEventListener('pointerlockchange', function () { if (S && !S.closing && doc.pointerLockElement) { try { doc.exitPointerLock(); } catch (e) { /* the browser gives it back anyway */ } } });      // a lock asked for a moment earlier: the list needs the cursor
  OS.bus.on('world:built', function () { if (S && !S.closing && !S.going) Ask.close(); });      // somebody else changed the company: the list is out of date

  /* ---------- the ways in ---------- */
  Ask.button = function (cls) {
    return '<button type="button" class="' + (cls || 'btn') + '" data-ask="open" data-ask-from="' + (/ask-map|ask-intro/.test(cls || '') ? 'map' : 'top') + '" title="Shadow someone: say who (/)" aria-label="Shadow someone" aria-haspopup="dialog">' + ico('ask', 16) + '<span>Shadow someone</span></button>';
  };
  Ask.mount = function (tools) {
    if (!tools || tools.querySelector('.ask-tool')) return;
    var d = doc.createElement('div'); d.innerHTML = Ask.button('btn btn--ghost hud-tool ask-tool'); tools.insertBefore(d.firstChild, tools.firstChild);
    // the other companies are read ahead as soon as the pointer comes near
    tools.firstChild.addEventListener('pointerenter', warm);
  };
  Ask.decorate = function (body, p, req) {
    var w = OS.world; if (!w || !body || body.querySelector('.ask-in')) return;
    var id = req ? req.deptId : p && !p.outside ? p.deptId : null, d = id ? w.deptById[id] : null, at = body.querySelector(d ? '.hud-wf__head' : '.hud-cue'); if (!at || (!d && p)) return;
    var box = doc.createElement('div'); box.className = 'ask-in' + (d ? ' ask-in--dept' : '');
    box.innerHTML = '<button type="button" class="btn" data-ask="open" data-ask-from="card"' + (d ? ' data-ask-dept="' + esc(d.id) + '"' : '') + ' aria-haspopup="dialog">' + ico('ask', 16) + '<span>Shadow someone' + (d ? ' in ' + esc(d.name) : '') + '</span></button>';
    at.parentNode.insertBefore(box, at.nextSibling);
  };

  /* test hooks: #ask=1&askq=finance&askdept=claims&askorg=bank opens the panel once the page is ready */
  var hash = {}; String(root.location.hash || '').replace(/^#/, '').split('&').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0 && /^ask/.test(kv)) { try { hash[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { /* a broken address */ } } });
  if (hash.ask) root.addEventListener('load', function () { setTimeout(function () { Ask.open({ q: hash.askq || '', deptId: hash.askdept || null, orgId: hash.askorg || null, from: 'top' }); }, 900); });
})(typeof window !== 'undefined' ? window : globalThis);
