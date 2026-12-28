import type { CaseText } from './types'

// Facts only: everything here comes from the project repositories.
// No client numbers, revenue or usage figures are claimed.
export const casesEn: Record<string, CaseText> = {
  'asl-baraka': {
    client: 'Meat-processing plant',
    lede: 'A warehouse client for a meat plant, where every order line is weighed on a real scale before it ships.',
    problem: [
      'A meat plant sells by weight, but its customers order in mixed units: kilograms, packs of a fixed weight, or pieces. Pickers used to weigh by hand, subtract crates and trays in their heads and write the figures down, and the office typed them into SAP Business One later.',
      'Mistakes showed up as short or overweight shipments and as returns that nobody could match back to what was actually sent.',
    ],
    built: [
      { title: 'Order picking by weight', text: 'A picker opens an order, presses one button to read the scale, and chooses the tare: crates, boxes, trays, film or a pallet, each with a count. The app subtracts the tare and fills in the net weight per line.' },
      { title: 'Packs and pieces', text: 'For pack lines the number of packs is worked out from the weight, and the other way round. Lines sold by the piece only ask for a count. The progress bar warns as soon as a line is more than 5% over or under the plan.' },
      { title: 'Returns, weighed the same way', text: 'Returned goods come in as credit-memo drafts. Each line is weighed again, with an accepted and a rejected quantity, and the draft is saved and added to SAP only when every line is done.' },
      { title: 'The rest of the warehouse', text: 'Shipments, sales orders, stock transfers, deboning, delicacy and gate-pass modules, plus reports. Access depends on the user’s role, and the UI runs in Uzbek and Russian.' },
    ],
    sap: [
      'The app works on real SAP documents: sales orders, delivery notes, credit-memo drafts and stock transfers, through the REST API that the backend team put in front of the SAP Service Layer.',
      'What SAP has no field for lives in user-defined fields on the document lines: the picked quantity, the tare weight, the rejected quantity, the store and the expeditor. That way the weighing data stays in SAP, next to the document it belongs to.',
    ],
    hard: [
      { title: 'Talking to the scale from a browser', text: 'A browser cannot open a serial port to an industrial scale. A small service on the weighing PC exposes the current reading over HTTP on localhost, and the app asks it for the weight each time the picker presses the scale button.' },
      { title: 'Three units on one line', text: 'Kilograms, packs and pieces have different rules for rounding, for what counts as complete, and for what the customer is invoiced. I kept those rules in one weighing helper used by both picking and returns, so the two flows cannot drift apart.' },
    ],
    result: [
      'The system runs in production at the plant. I was the lead frontend developer.',
      'The Lab demo rebuilds the picking and returns screens with the same rules and made-up orders.',
    ],
  },

  'silver-glass': {
    client: 'Glass-processing factory',
    lede: 'My largest build: an ERP with 60+ screens that takes a glass order from the sales desk to cutting, production and delivery.',
    problem: [
      'A glass order is never one price. Each piece has its own size and shape, and it may need edging, round cuts, drilling or tempering, all priced differently. Sales managers priced orders by hand, and the shop floor got the details on paper.',
      'The factory needed one system where an order is priced the moment it is entered, goes straight into production and can be followed until it is delivered and paid.',
    ],
    built: [
      { title: 'An order that prices itself', text: 'Sizes go in as millimetres. The order line works out the area and perimeter and prices glass by square metre, edging by running metre, round cuts by diameter and drilling per hole. Shapes have their own price catalogues.' },
      { title: 'Production and barcodes', text: 'Orders turn into production orders with barcode series, so each piece can be scanned as it moves through the machines. Workers have their own screens, and production managers see what is done and what is waiting.' },
      { title: 'Cutting and delivery', text: 'Orders export to PerfectCut, the cutting optimiser the factory uses. Delivery routes group finished orders by trip, with screens for drivers and for invoicing.' },
      { title: 'Money and reports', text: 'Payments and their distribution across orders, cash desks, debtors and expected payments, plus gross profit, order profit, landed costs and salesperson KPI reports.' },
    ],
    sap: [
      'Sales orders, production orders, purchases, stock transfers, payments and landed costs are all SAP Business One documents. The app reads and writes them through the company’s API on top of the SAP Service Layer.',
      'Factory-specific data, such as which machine a piece was made on or whether it broke, is stored in user-defined fields on the SAP documents.',
    ],
    hard: [
      { title: 'Pricing rules that kept growing', text: 'Every new shape or service added a rule. I moved pricing out of the screens into one calculation used by the order form, the order view and the reports, so a price is the same wherever it is shown.' },
      { title: 'Sixty screens, four roles', text: 'Sales, production, delivery and management each see a different app. Role-based routing and shared tables and filters kept the screens consistent while the project grew over two years.' },
    ],
    result: [
      'The ERP runs the factory’s sales, production and delivery. I led the frontend from 2024 to 2026.',
      'The Lab demo rebuilds the order form with its pricing and the production board.',
    ],
  },

  kometa: {
    client: 'Retail store chain',
    lede: 'A store back office on SAP Business One: goods receiving, pricing and margins, price tags and labels for the scales.',
    problem: [
      'Every delivery changes cost prices, and every cost change should change the sale price and the price tag on the shelf. Doing that in SAP’s own client was slow, and margins were checked after the fact.',
    ],
    built: [
      { title: 'Receiving with live margins', text: 'An incoming document is built by scanning barcodes. On each line you can edit the cost, the markup or the sale price, and the other two follow. Bulk buttons set one markup for every line, and the totals show cost, sale and profit as you type.' },
      { title: 'Price tags', text: 'Confirmed lines go straight to price-tag printing, in five label sizes with a CODE128 barcode, so the shelf matches the new prices the same day.' },
      { title: 'Weighed goods', text: 'Items sold by weight get PLU codes, and the list is exported as a file that loads into the store’s label scales.' },
      { title: 'Back office', text: 'Returns, write-offs, expenses, supplier payments, in-house production orders, a dashboard and reports.' },
    ],
    sap: [
      'Receipts are SAP purchase delivery notes; prices and items are read from and written back to SAP Business One through the company’s API on the Service Layer.',
      'Files attached to documents and payment-channel details are kept in user-defined fields.',
    ],
    hard: [
      { title: 'Three numbers that depend on each other', text: 'Cost, markup and sale price each recalculate the others, and the line total can drive the cost too. The edit order decides the result, so each field has one clear rule and rounding happens in one place.' },
      { title: 'Barcodes that scan', text: 'A price tag is useless if the scanner rejects it. Labels use a real CODE128 encoding sized for each label format.' },
    ],
    result: ['The back office is in use at the stores. I was the lead frontend developer.', 'The Lab demo rebuilds receiving and price-tag printing.'],
  },

  macintosh: {
    client: 'Electronics retailer selling on instalments',
    lede: 'Back office for a shop that sells phones and laptops on instalment plans: contracts, payment schedules, payments in two currencies and debt recovery.',
    problem: [
      'Instalment sales are priced in dollars, paid in sum, cash, card and payment apps, and collected over months. Managers needed to build a plan in seconds at the counter, take any mix of payments at the day’s rate, and see who is late.',
    ],
    built: [
      { title: 'Plans and contracts', text: 'Choose the device and the term, enter the first payment, and the plan calculates the financed amount, the monthly payment and the schedule. Dates and the first amounts can be adjusted before the contract is created.' },
      { title: 'Payments in two currencies', text: 'One payment can combine USD cash, USD card, UZS cash, Payme and terminal. Everything is converted at the rate, spread across the schedule from the oldest debt, and the receipt can be downloaded.' },
      { title: 'Recovery', text: 'The recovery screen colours each debtor by how long they are overdue, with SMS reminders and a recovery chart.' },
      { title: 'Devices', text: 'Purchases with IMEI search, device condition and iCloud status, returns, client scoring and reports.' },
    ],
    sap: [
      'Contracts, payments and stock are SAP Business One documents. Client details such as region, scoring and contact data, and device details such as colour and condition, are user-defined fields in SAP.',
    ],
    hard: [
      { title: 'Two currencies in one payment', text: 'Plans are priced in dollars, but most money arrives in sum, by card or through payment apps. Every part of a payment is converted at the day’s rate and rounded to cents before it is spread over the schedule, so the debt shown to the manager and the receipt given to the client always agree.' },
      { title: 'A plan the manager can adjust', text: 'The schedule is generated month by month from the start date, but real deals are negotiated: the first dates and amounts can be changed before the contract is created.' },
    ],
    result: ['The system runs the shop’s instalment sales. I was the lead developer from 2024 to 2026.', 'The Lab demo rebuilds the plan calculator, the payment window and the recovery list.'],
  },

  'grey-mix': {
    client: 'Cement plant',
    lede: 'A cement plant system that connects the weighbridge, the laboratory and production orders.',
    problem: [
      'Every truck that leaves the plant is weighed twice, empty and loaded, and the difference is what the customer pays for. The weights were copied from the scale display by hand. In the lab, mill settings were worked out on paper.',
    ],
    built: [
      { title: 'Weighbridge', text: 'The operator copies an open order, drives the truck on, takes the empty weight, then the loaded weight. The net goes on the shipment and the line total is calculated. Each step is checked: a shipment cannot be saved without both weighings and a transport.' },
      { title: 'Laboratory', text: 'Norm recommendations turn mill feeder frequencies into kilograms per minute for clinker, raw mix and gypsum, with the clinker ratio and the mix proportions. Lab tests are recorded against production.' },
      { title: 'Production and shifts', text: 'Production orders for raw mix and for cement, goods entry and exit, transfers and reports, all tied to the operator’s shift.' },
    ],
    sap: [
      'Shipments, production orders, goods entries and exits are SAP Business One documents, created through the company’s API on the Service Layer.',
    ],
    hard: [
      { title: 'Reading a weighbridge', text: 'As with the meat plant, a local service on the weighbridge PC exposes the live weight over HTTP. The screen shows it the way the scale display does, so the operator reads the same number on the wall and on the screen.' },
    ],
    result: ['The system runs at the plant. I was the lead frontend developer in 2026.', 'The Lab demo rebuilds the weighbridge and the norm screen, with a dark theme like the real one.'],
  },

  munis: {
    client: 'Retailer selling on instalments',
    lede: 'A company-wide CRM connecting the call center, debt collectors, HR, marketing and sales.',
    problem: [
      'A retailer with many branches had each department working in its own spreadsheets. Collectors did not see what the call center had promised a client, and management saw branch sales only at the end of the month.',
    ],
    built: [
      { title: 'Collectors', text: 'Overdue contracts with filters by branch and department, bulk distribution to collectors, and a client card with the contract terms, comment history and printable claims. Each call is logged with a status and a call-back date, and Previous/Next step through the list without going back.' },
      { title: 'Departments', text: 'Call center, clients, HR, marketing, services and stock each have their own workspace, routed by role.' },
      { title: 'Sales dashboard', text: 'Branches compared by cash, instalment and fund sales, plan completion for each type, and short written conclusions for the managers.' },
    ],
    sap: ['Clients, contracts and sales come from SAP Business One through the company’s API; comments and collector assignments are stored alongside them.'],
    hard: [
      { title: 'One app, many departments', text: 'Every department wanted its own app. One codebase with role-based routing, shared tables and one data layer on TanStack Query kept it to a single product that each team sees differently.' },
    ],
    result: ['The CRM is in use across the company’s departments. I was the lead frontend developer.', 'The Lab demo rebuilds the collectors list, the client card and the sales dashboard.'],
  },
  elmas: {
    client: 'Carpet manufacturer',
    lede: 'A SAP Business One client for a carpet maker, where stock is kept in square metres but sold as pieces and as metres from a roll.',
    problem: [
      'A carpet is produced and stored as square metres of a batch, but customers buy whole carpets of a given size, or metres cut from a roll. Sales, the warehouse and production each counted in a different unit, so the numbers never quite matched.',
    ],
    built: [
      { title: 'Orders in three units', text: 'Each order line keeps pieces, metres and m² in step: m² is width × length × pieces, and the other two follow from it. Pieces are locked for rolls sold by the metre, metres for carpets sold by the piece. A line that does not make whole carpets, or asks for more than the warehouse holds, is refused with the reason.' },
      { title: 'Discounts and receipts', text: 'Discount percent and discount amount drive each other, totals show with and without the discount, and the receipt converts every amount to sum at the document’s rate.' },
      { title: 'Stock you can read', text: 'Balances by warehouse, batch, quality, size and design, shown in m², pieces and metres at the same time.' },
      { title: 'From production to labels', text: 'Production orders show planned, done and remaining in m² and pieces. Receiving them creates a goods receipt and a new stock batch, and every carpet gets an 80×40 mm label with a CODE128 barcode of its batch.' },
    ],
    sap: [
      'Sales orders, invoices, production orders, goods receipts and transfers are SAP Business One documents. Stock is kept in square metres by batch, and the app turns it into pieces and metres for the people who sell and ship it.',
    ],
    hard: [
      { title: 'One quantity, three units', text: 'Converting square metres to pieces or metres creates fractions that do not exist on the shelf. For each kind of item one unit is locked and the others are derived, and stock is checked in m² with a small tolerance, so rounding never blocks a real sale.' },
      { title: 'Labels that lead back to stock', text: 'The number of labels defaults to the number of carpets in the received square metres, and the barcode is the batch number, so scanning a carpet leads straight to its stock record.' },
    ],
    result: ['The system runs the company’s sales, stock and production. I wrote its frontend on my own in 2026.', 'The Lab demo rebuilds the sales order, stock balances and production receiving with label printing.'],
  },
  ventum: {
    client: 'Factory: production and warehouses',
    lede: 'A React Native app that runs a factory floor: shifts, barcode scanning, stock transfers and warehouse balances, with a menu built from each user’s roles.',
    problem: [
      'Warehouse keepers, production staff and suppliers work on their feet, not at a desk. Moving stock between warehouses or checking a batch meant walking to a computer or calling the office.',
    ],
    built: [
      { title: 'A menu per role', text: 'One user can hold several roles. The app merges the menus of all of them, shows each function once, and leaves scanning out for users who are suppliers first.' },
      { title: 'Transfers by scanning', text: 'A warehouse movement request is filled by scanning barcodes with the phone camera. The source warehouse disappears from the destination list, batch-managed items need a batch and serial-managed items need serial numbers, and the quantity cannot exceed what the batch holds.' },
      { title: 'Shifts', text: 'A calendar of shifts with start and end times, switched on and off day by day.' },
      { title: 'Balances and pack history', text: 'Stock per warehouse, with what is reserved for sales orders and what is still free to move. Scanning a pack shows its production movement: batch, date, who issued it and who received it.' },
    ],
    sap: [
      'Transfers, batches, serial numbers and warehouse balances are SAP Business One data, reached through the company’s API on the Service Layer. Whether an item needs a batch or serial numbers comes from how it is managed in SAP.',
    ],
    hard: [
      { title: 'Barcodes from a phone camera', text: 'Camera reads are not always clean. Codes are normalised before the lookup (a 12-digit read gets a leading zero, longer reads are cut to 12), so a label scans the same way every time.' },
      { title: 'Loose data from the server', text: 'A user’s warehouses arrive as one loose string with spaces and trailing commas. One helper cleans it and every screen uses that helper, so the warehouse pickers always agree.' },
    ],
    result: ['The app runs on the factory floor, with push notifications through OneSignal. I built it together with one other developer in 2024–2025.', 'The Lab demo rebuilds the menu, shifts, scanning into a transfer and warehouse balances, inside a phone frame.'],
  },
}
