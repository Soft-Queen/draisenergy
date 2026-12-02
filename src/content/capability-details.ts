import type {
  CapabilityDetails,
  CapabilitySlug,
  ImageCredit,
  ProductImage,
} from "./types";

/**
 * Per-capability page content.
 *
 * Images are freely licensed / public-domain photographs from Wikimedia Commons (see
 * `public/images/capabilities/CREDITS.txt`). They show the general type of work — NOT
 * Drais Energy staff, sites or projects, and no endorsement by anyone pictured.
 * Keep the credit on every image: CC BY / CC BY-SA licences require attribution.
 *
 * Copy describes how the work is typically scoped and delivered. It deliberately avoids
 * claiming specific project references, accreditations or in-house headcount — those
 * must come from approved company records before they are published.
 */

const CC0 = "http://creativecommons.org/publicdomain/zero/1.0/deed.en";
const PD = "https://creativecommons.org/publicdomain/mark/1.0/";
const BY_2 = "https://creativecommons.org/licenses/by/2.0";
const BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0";

function commons(
  file: string,
  alt: string,
  author: string,
  license: string,
  licenseUrl: string,
  commonsFile: string,
): ProductImage {
  const credit: ImageCredit = {
    author,
    license,
    licenseUrl,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${commonsFile.replaceAll(" ", "_")}`,
  };
  return {
    src: `/images/capabilities/${file}`,
    alt,
    illustrative: true,
    credit,
  };
}

const MTA = "MTA Capital Construction Mega Projects";

const COMMON_FAQ = {
  scope: {
    question:
      "Can this be contracted on its own, or only as part of a full EPC package?",
    answer:
      "Either. Capabilities can be engaged individually or combined across the project lifecycle. The scope, interfaces and responsibilities are agreed in writing for each engagement.",
  },
};

export const capabilityDetails: Record<CapabilitySlug, CapabilityDetails> = {
  "engineering-and-design": {
    gallery: [
      commons(
        "engineering-and-design-1.jpg",
        "Two engineers in hard hats reviewing construction drawings on site",
        "YellowstoneNPS",
        "Public domain",
        PD,
        "Kyle Stone, Civil Engineer, going over plans with a consulting building inspector at the YACC Camp project site (50376401627).jpg",
      ),
      commons(
        "engineering-and-design-2.jpg",
        "Electrical single-line diagram of a primary and secondary distribution system",
        "U.S. Coast Guard",
        "Public domain",
        PD,
        "Electrical Single Line Diagram Primary & Secondary Electrical Distribution System, October 4, 1972 - DPLA - 0fed242ebf55778b72033f7eebbe132f.tiff",
      ),
    ],
    overview: [
      "Good engineering upfront is what keeps procurement, installation and commissioning on schedule. We support clients from concept and front-end engineering through to detailed design, producing the drawings, calculations and specifications that the rest of the project is built on.",
      "Work is coordinated across disciplines — electrical, instrumentation and control, civil/structural, mechanical/piping, process and technical safety — so that interfaces are resolved on paper rather than discovered on site. Designs are prepared against the client's specifications and the international and Nigerian standards the project calls for.",
    ],
    scope: [
      {
        name: "Electrical engineering",
        description:
          "Load lists, single-line diagrams, cable sizing, earthing and lightning protection, lighting and power layouts, and protection coordination inputs.",
      },
      {
        name: "Instrumentation & control",
        description:
          "Instrument indexes, datasheets, loop and hook-up drawings, control system architecture and fire & gas layouts.",
      },
      {
        name: "Civil & structural",
        description:
          "Equipment foundations, supports, cable trench and duct bank routing, and small structures for shelters and skids.",
      },
      {
        name: "Mechanical & piping",
        description:
          "Equipment specifications, piping layouts and isometrics, and material take-offs for package procurement.",
      },
      {
        name: "Process & technical safety",
        description:
          "Process flow inputs, hazardous area classification and support for HAZID / HAZOP studies.",
      },
      {
        name: "Brownfield surveys & as-builts",
        description:
          "Site surveys of existing facilities, red-line mark-ups and as-built drawing updates for upgrades and tie-ins.",
      },
    ],
    process: [
      {
        title: "Requirements & site data",
        description:
          "Confirm the basis of design, applicable standards, client specifications and site survey information.",
      },
      {
        title: "Concept & FEED",
        description:
          "Develop options, key equipment sizing and a scope definition that can be estimated and approved.",
      },
      {
        title: "Detailed design",
        description:
          "Issue drawings, calculations, datasheets and material take-offs, coordinated across disciplines.",
      },
      {
        title: "Review & approval",
        description:
          "Work through client comments and design reviews to an approved-for-construction (AFC) issue.",
      },
      {
        title: "Support during build",
        description:
          "Answer technical queries from site and procurement, and update drawings to as-built at handover.",
      },
    ],
    deliverables: [
      "Design basis and calculation reports",
      "Single-line, layout, loop and wiring drawings",
      "Equipment and instrument datasheets",
      "Material take-offs and bills of quantities",
      "Technical specifications for procurement",
      "As-built drawing packages",
    ],
    enquiryChecklist: [
      "Project description, location and stage (concept, FEED, detailed design or brownfield)",
      "Client specifications and standards that apply",
      "Existing drawings, surveys or site data available",
      "Disciplines required and expected deliverables",
      "Target schedule and approval milestones",
    ],
    faqs: [
      {
        question: "Which standards do you design to?",
        answer:
          "The ones your project specifies. Typical references include IEC standards for electrical and hazardous-area work and API / ASME codes for mechanical and piping, alongside client and Nigerian regulatory requirements. These are confirmed in the design basis at the start.",
      },
      {
        question: "Can you work on an existing (brownfield) facility?",
        answer:
          "Yes. Brownfield work starts with a site survey and a review of the existing documentation so that new design ties in correctly with what is actually installed.",
      },
      COMMON_FAQ.scope,
    ],
    partnerIds: [
      "partner-siemens",
      "partner-schneider",
      "partner-eaton",
      "partner-elsewedy",
    ],
  },

  "procurement-and-supply": {
    gallery: [
      commons(
        "procurement-and-supply-1.jpg",
        "Stacks of shipping containers at a port terminal",
        "AgainErick",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Shipping container stacks - Port of Rotterdam - 2017 - 1.jpg",
      ),
      {
        src: "/images/procurement.jpg",
        alt: "Representative industrial procurement photography",
        illustrative: true,
      },
    ],
    overview: [
      "Procurement is an established commercial strength for Drais. We source industrial electrical, mechanical and instrumentation equipment for oil & gas, power and telecommunications projects, and manage the process from enquiry to delivery at site.",
      "We work to your specification and approved vendor list rather than substituting silently. Each package is tracked against technical requirements, documentation, inspection points and delivery dates, so that what arrives on site is what was specified — with the paperwork to prove it.",
    ],
    scope: [
      {
        name: "Technical sourcing",
        description:
          "Identify suitable manufacturers and equivalents against your datasheets, approved vendor lists and standards.",
      },
      {
        name: "Quotation & technical bid evaluation",
        description:
          "Compile commercial offers with technical clarifications so that bids can be compared on a like-for-like basis.",
      },
      {
        name: "Expediting",
        description:
          "Follow up manufacturing progress, drawings and documentation against agreed delivery dates.",
      },
      {
        name: "Inspection & documentation",
        description:
          "Coordinate factory acceptance tests and third-party inspection where required, and collect certificates and test reports.",
      },
      {
        name: "Logistics & customs",
        description:
          "Packing, shipping, Incoterms, import clearance coordination and delivery to site or store.",
      },
      {
        name: "Spares & consumables",
        description:
          "Commissioning spares, operational spares and recurring consumables for operating assets.",
      },
    ],
    process: [
      {
        title: "Requisition review",
        description:
          "Check the material requisition, specification and quantities, and raise technical queries early.",
      },
      {
        title: "Sourcing & quotation",
        description:
          "Obtain offers from suitable manufacturers and present a formal, clarified quotation.",
      },
      {
        title: "Order & expediting",
        description:
          "Place the order on award and track production, drawings and documentation to the agreed schedule.",
      },
      {
        title: "Inspection & release",
        description:
          "Witness or coordinate inspection and testing before goods are released for shipment.",
      },
      {
        title: "Delivery & close-out",
        description:
          "Ship, clear and deliver, then hand over the complete manufacturer data book.",
      },
    ],
    deliverables: [
      "Formal quotation with technical clarifications",
      "Purchase order and delivery schedule",
      "Expediting and progress reports",
      "Inspection and test records",
      "Certificates of conformity and material certificates",
      "Packing lists, shipping and customs documents",
    ],
    enquiryChecklist: [
      "Material requisition or item list with quantities",
      "Datasheets, specifications and drawings",
      "Preferred manufacturers or approved vendor list",
      "Inspection, test and documentation requirements",
      "Delivery location, required date and preferred Incoterms",
    ],
    faqs: [
      {
        question:
          "Are you an authorised distributor for the brands you supply?",
        answer:
          "Not necessarily, and we will not claim to be unless that status is confirmed in writing. We state the supply route for each item in the quotation so you know exactly where it comes from.",
      },
      {
        question: "Can you supply against our approved vendor list?",
        answer:
          "Yes. Share the list with the enquiry. Any proposed equivalent is flagged as such for your approval before an order is placed.",
      },
      {
        question: "What documentation comes with the goods?",
        answer:
          "Whatever the requisition calls for — typically datasheets, test reports, certificates of conformity, material certificates and, for hazardous-area equipment, the relevant Ex certificates.",
      },
    ],
    partnerIds: [
      "partner-elsewedy",
      "partner-schneider",
      "partner-eaton",
      "partner-siemens",
      "partner-legrand",
      "partner-raychem",
      "partner-philips",
      "partner-innomotics",
      "partner-assa",
      "partner-eland",
      "partner-mct",
      "partner-cmp",
    ],
  },

  "construction-and-installation": {
    gallery: [
      commons(
        "construction-and-installation-1.jpg",
        "Electrician on a ladder installing cables into a distribution panel in a substation room",
        MTA,
        "CC BY 2.0",
        BY_2,
        "Electrician installing cables in a substation room of the future passenger concourse. (CM014B, 11-28-2018) (31180259657).jpg",
      ),
      commons(
        "construction-and-installation-2.jpg",
        "Newly installed cable tray and conduit in a substation communications room",
        MTA,
        "CC BY 2.0",
        BY_2,
        "Installation of a cable tray in a communication room of a power substation in Queens. (CS179, 07-16-18) (43485771402).jpg",
      ),
    ],
    overview: [
      "Installation is where design and procurement meet the realities of the site. We support the field installation of electrical, instrumentation and mechanical packages — making sure materials, permits, method statements and people are ready before work starts, and that quality is recorded as it is done.",
      "Field scope is engagement-specific. For each project we confirm what we self-perform, what we supervise and what is delivered with qualified subcontractors or the client's own teams, and we will not overstate that split.",
    ],
    scope: [
      {
        name: "Electrical installation",
        description:
          "Cable tray and ladder, cable pulling, glanding and termination, panels and distribution boards, lighting and small power.",
      },
      {
        name: "Earthing & lightning protection",
        description:
          "Earth electrodes, grids and bonding, and lightning protection systems installed to the approved design.",
      },
      {
        name: "Instrumentation installation",
        description:
          "Instrument mounting, tubing and hook-ups, junction boxes, and multicore cabling to control rooms.",
      },
      {
        name: "Equipment setting",
        description:
          "Placement, levelling and fixing of skids, panels, UPS, transformers and other packaged equipment.",
      },
      {
        name: "Telecom & shelter fit-out",
        description:
          "Shelter power, DC systems, earthing, cable management and security equipment at telecom sites.",
      },
      {
        name: "Site supervision",
        description:
          "Supervision of subcontracted or client work against drawings, method statements and quality plans.",
      },
    ],
    process: [
      {
        title: "Mobilisation & planning",
        description:
          "Agree method statements, risk assessments, permits, resources and the inspection and test plan.",
      },
      {
        title: "Material readiness",
        description:
          "Confirm materials are on site, inspected and complete before each work front opens.",
      },
      {
        title: "Installation",
        description:
          "Carry out work to the approved-for-construction drawings under the site permit-to-work system.",
      },
      {
        title: "Quality inspection",
        description:
          "Inspect and record each stage — routing, terminations, torque, continuity — against the ITP.",
      },
      {
        title: "Mechanical completion",
        description:
          "Clear punch items and hand over a complete, documented system ready for commissioning.",
      },
    ],
    deliverables: [
      "Method statements and job safety analyses",
      "Inspection and test plan (ITP) and signed check sheets",
      "Cable schedules and termination records",
      "Punch lists and close-out records",
      "Red-line mark-ups for as-built drawings",
      "Mechanical completion certificates",
    ],
    enquiryChecklist: [
      "Site location, access and working conditions",
      "Approved-for-construction drawings and scope of work",
      "Free-issue versus contractor-supplied materials",
      "Client HSE requirements and permit-to-work system",
      "Schedule, working hours and any shutdown windows",
    ],
    faqs: [
      {
        question: "Do you self-perform installation or subcontract it?",
        answer:
          "It depends on the scope and location. The split between self-performed, supervised and subcontracted work is stated in the proposal so responsibilities are clear from the start.",
      },
      {
        question: "Can you work inside an operating facility?",
        answer:
          "Yes, under the facility's permit-to-work and isolation procedures. Brownfield work is planned around shutdown windows and the operator's HSE requirements.",
      },
      COMMON_FAQ.scope,
    ],
    partnerIds: [
      "partner-legrand",
      "partner-cmp",
      "partner-mct",
      "partner-raychem",
      "partner-eland",
      "partner-elsewedy",
    ],
  },

  "testing-and-commissioning": {
    gallery: [
      commons(
        "testing-and-commissioning-1.jpg",
        "Technician carrying out insulation-resistance (Megger) testing on main circuit breakers",
        MTA,
        "CC BY 2.0",
        BY_2,
        "Megger testing of main breakers in a power substation in Queens. 07-23-2019 (48382832981).jpg",
      ),
      commons(
        "testing-and-commissioning-2.jpg",
        "Engineer running systems tests at a switchgear line-up with a test cart",
        MTA,
        "CC BY 2.0",
        BY_2,
        "Systems testing in the service switchgear room of a power substation located in Queens. (CS179, 08-13-2018) (44048210052).jpg",
      ),
    ],
    overview: [
      "Commissioning proves that an installed system does what it was designed to do — safely, and before it is relied on. We support structured pre-commissioning and commissioning of electrical, instrumentation and control systems, working from approved procedures and recording every result.",
      "A well-run commissioning phase finds installation and configuration issues while they are still cheap to fix, and gives the operator a complete record of how the system was proven at handover.",
    ],
    scope: [
      {
        name: "Pre-commissioning checks",
        description:
          "Visual inspection, continuity, insulation resistance and earth tests on cables, panels and equipment.",
      },
      {
        name: "Switchgear & protection",
        description:
          "Breaker timing and contact resistance, secondary injection of protection relays and interlock checks.",
      },
      {
        name: "Transformers & power systems",
        description:
          "Ratio, winding resistance and insulation tests; UPS, battery and generator changeover testing.",
      },
      {
        name: "Instrument loop checks",
        description:
          "Loop checks from field device to control system, instrument calibration and alarm and trip verification.",
      },
      {
        name: "Fire & gas and safety systems",
        description:
          "Detector testing and cause-and-effect verification with the operator's safety team.",
      },
      {
        name: "Energisation & functional testing",
        description:
          "Controlled first energisation and integrated functional tests to bring systems into service.",
      },
    ],
    process: [
      {
        title: "Procedures & test plan",
        description:
          "Prepare commissioning procedures, test sheets and the sequence of systems to be handed over.",
      },
      {
        title: "Pre-commissioning",
        description:
          "Carry out de-energised (cold) tests and confirm mechanical completion of each system.",
      },
      {
        title: "Energisation",
        description:
          "Energise under a controlled permit, with isolations and safety barriers agreed in advance.",
      },
      {
        title: "Functional testing",
        description:
          "Prove controls, protection, alarms and interlocks — live (hot) tests witnessed by the client.",
      },
      {
        title: "Handover",
        description:
          "Clear punch items and hand over test records, certificates and as-commissioned settings.",
      },
    ],
    deliverables: [
      "Commissioning procedures and test sheets",
      "Insulation resistance and continuity records",
      "Relay settings and secondary injection results",
      "Loop check and calibration records",
      "Punch lists and close-out status",
      "System handover certificates and dossier",
    ],
    enquiryChecklist: [
      "Systems and equipment to be commissioned",
      "Single-line diagrams, schematics and protection settings",
      "Manufacturer test requirements and client procedures",
      "Whether calibrated test equipment is to be supplied",
      "Target energisation and handover dates",
    ],
    faqs: [
      {
        question: "Can you commission equipment you did not install?",
        answer:
          "Yes. We start by reviewing the installation records and walking the system down, then raise any gaps as punch items before testing begins.",
      },
      {
        question: "Is test equipment calibrated?",
        answer:
          "Test instruments used on a job are required to carry current calibration certificates, and these are included in the handover dossier.",
      },
      COMMON_FAQ.scope,
    ],
    partnerIds: [
      "partner-siemens",
      "partner-schneider",
      "partner-eaton",
      "partner-innomotics",
    ],
  },

  "operations-and-maintenance": {
    gallery: [
      commons(
        "operations-and-maintenance-2.jpg",
        "Clamp meter reading taken on a generator battery during routine checks",
        "U.S. Air Force photo by Airman 1st Class Franklin R. Ramos",
        "Public domain",
        PD,
        "Checking generator with multimeter.jpg",
      ),
      commons(
        "operations-and-maintenance-1.jpg",
        "Technician carrying out maintenance inside an electrical switchgear cabinet",
        "U.S. Air Force photo by Senior Airman Brooke Keisler",
        "Public domain",
        PD,
        "31st CES, CEMIRT, supply power to 31 FW (7338364).jpg",
      ),
    ],
    overview: [
      "Infrastructure only earns its return while it is running. Where contracted, we support operators with planned and corrective maintenance for electrical, power and instrumentation assets — keeping equipment reliable, safe and properly documented after commissioning.",
      "Maintenance in Nigerian operating conditions has its own pressures: heat, humidity, dust, grid instability and long supply lines for spares. Our approach puts planned inspections and spares readiness first, so that fewer problems become emergencies.",
    ],
    scope: [
      {
        name: "Planned preventive maintenance",
        description:
          "Scheduled inspection, cleaning, tightening and testing of switchgear, panels, UPS, generators and lighting.",
      },
      {
        name: "Condition monitoring",
        description:
          "Thermographic surveys, insulation resistance trending and battery health checks to catch failures early.",
      },
      {
        name: "Corrective maintenance",
        description:
          "Fault finding and repair, with root-cause notes so recurring problems are dealt with properly.",
      },
      {
        name: "Spares management",
        description:
          "Critical spares lists, stock reviews and replenishment through our procurement team.",
      },
      {
        name: "Technical manpower",
        description:
          "Electrical and instrument technicians and supervisors to support operations teams, where approved.",
      },
      {
        name: "Upgrades & obsolescence",
        description:
          "Replacing obsolete equipment and planning upgrades with minimal disruption to operations.",
      },
    ],
    process: [
      {
        title: "Asset register & condition baseline",
        description:
          "Agree the asset list, inspect current condition and identify critical equipment.",
      },
      {
        title: "Maintenance plan",
        description:
          "Set task lists and frequencies from manufacturer guidance, criticality and site conditions.",
      },
      {
        title: "Execution",
        description:
          "Carry out planned work under the site permit-to-work system and record every task.",
      },
      {
        title: "Reporting",
        description:
          "Report findings, defects and recommended actions on an agreed cycle.",
      },
      {
        title: "Continuous improvement",
        description:
          "Adjust the plan from failure history and condition trends to improve reliability.",
      },
    ],
    deliverables: [
      "Maintenance plan and task schedules",
      "Completed work orders and inspection records",
      "Thermography and test reports",
      "Defect and recommendation register",
      "Critical spares list",
      "Periodic maintenance performance reports",
    ],
    enquiryChecklist: [
      "Site(s) and asset list with makes and models",
      "Current maintenance arrangements and known problem equipment",
      "Required response times and working hours",
      "Contract duration and manpower expectations",
      "Client HSE and permit-to-work requirements",
    ],
    faqs: [
      {
        question:
          "Do you offer call-out support as well as planned maintenance?",
        answer:
          "Corrective call-outs can be included in a maintenance contract. Response times are agreed per site, taking access and location into account.",
      },
      {
        question: "Can you maintain equipment from different manufacturers?",
        answer:
          "Yes. Maintenance follows each manufacturer's guidance; where specialist OEM service is required we say so and help coordinate it.",
      },
      COMMON_FAQ.scope,
    ],
    partnerIds: [
      "partner-eaton",
      "partner-innomotics",
      "partner-siemens",
      "partner-philips",
    ],
  },

  "consultancy-and-training": {
    gallery: [
      commons(
        "consultancy-and-training-1.jpg",
        "Construction workers in high-visibility vests attending a site safety training session",
        "US Department of Labor",
        "Public domain",
        PD,
        "75 construction workers in Lawrenceville, Ga., participated in a two-hour fall safety training with OSHA at a Barton Malow construction site. (14405739564).jpg",
      ),
    ],
    overview: [
      "Not every challenge needs a full project team. Our consultancy work gives clients practical technical advice — an independent view on a specification, a design, a failing asset or a procurement decision — from people who also deliver projects.",
      "Training and manpower support help build local capability: equipping site and operations teams with the knowledge to install, operate and maintain systems safely, and providing qualified technical personnel where a project needs extra hands.",
    ],
    scope: [
      {
        name: "Technical advisory",
        description:
          "Independent reviews of specifications, designs, bids and equipment selection.",
      },
      {
        name: "Asset & site assessments",
        description:
          "Condition surveys and gap assessments of electrical and instrumentation installations.",
      },
      {
        name: "Standards & compliance guidance",
        description:
          "Guidance on applying relevant IEC and industry standards to a project or facility.",
      },
      {
        name: "Technical training",
        description:
          "Practical sessions on electrical safety, hazardous-area awareness, equipment operation and maintenance.",
      },
      {
        name: "Equipment familiarisation",
        description:
          "Handover training for operations teams on newly supplied or commissioned systems.",
      },
      {
        name: "Project manpower",
        description:
          "Coordination of engineers, supervisors and technicians to support client teams.",
      },
    ],
    process: [
      {
        title: "Understand the need",
        description:
          "Clarify the question to be answered, or the skills gap to be closed, and who is involved.",
      },
      {
        title: "Agree the scope",
        description:
          "Set objectives, deliverables, format and timescale in a short proposal.",
      },
      {
        title: "Deliver",
        description:
          "Carry out the review, assessment or training — on site, at your offices or remotely.",
      },
      {
        title: "Report & follow up",
        description:
          "Provide findings, recommendations or attendance records, and support implementation if required.",
      },
    ],
    deliverables: [
      "Technical review and assessment reports",
      "Recommendations and action plans",
      "Training material tailored to the site",
      "Attendance records and course feedback",
      "Manpower CVs and mobilisation plans",
    ],
    enquiryChecklist: [
      "The question, problem or skills gap you want addressed",
      "Systems, equipment or documents involved",
      "Number and roles of trainees, where training is needed",
      "Preferred location, format and dates",
    ],
    faqs: [
      {
        question: "Is your training accredited?",
        answer:
          "Training is delivered as practical, site-focused sessions. Where a course needs formal accreditation or certification, we will state the awarding body explicitly — we do not imply accreditation that has not been confirmed.",
      },
      {
        question: "Can training be built around our own equipment?",
        answer:
          "Yes. Familiarisation training is most useful when it uses the equipment, drawings and procedures your team actually works with.",
      },
    ],
    partnerIds: [],
  },

  "critical-infrastructure-and-security": {
    gallery: [
      commons(
        "critical-infrastructure-and-security-1.jpg",
        "Technician with a laptop working at a server rack in a data centre",
        "Derrick Coetzee",
        "CC0",
        CC0,
        "Technician with laptop working on server rack at NERSC.jpg",
      ),
      commons(
        "critical-infrastructure-and-security-2.jpg",
        "Pole-mounted CCTV cameras covering an outdoor area at night",
        "Punit Rajpal",
        "CC0",
        CC0,
        "CCTV cameras in Mumbai.jpg",
      ),
      commons(
        "critical-infrastructure-and-security-3.jpg",
        "Installer wiring an access-control device at a substation door",
        MTA,
        "CC BY 2.0",
        BY_2,
        "Layout and installation of the access control and security system in a power substation in Queens. 09-03-2019 (48688958903).jpg",
      ),
    ],
    overview: [
      "Substations, telecom sites, control rooms and data centres share a requirement: they must stay powered, protected and available. We support the electronic security and critical-power infrastructure that keeps them that way, across the oil & gas, power and telecommunications sectors.",
      "Security and resilience are designed together — CCTV, access control and intrusion detection on the same reliable power and network backbone as the systems they protect — so that a single failure does not leave a site both dark and unwatched.",
    ],
    scope: [
      {
        name: "CCTV & video surveillance",
        description:
          "IP camera systems, recorders and monitoring for perimeters, plant areas and remote sites.",
      },
      {
        name: "Access control",
        description:
          "Card and biometric access, door hardware, turnstiles and visitor management integration.",
      },
      {
        name: "Intrusion & perimeter detection",
        description:
          "Alarm systems, perimeter sensors and integration with site monitoring.",
      },
      {
        name: "Data centre & server room infrastructure",
        description:
          "Racks, structured cabling, power distribution, UPS and environmental monitoring.",
      },
      {
        name: "Critical power",
        description:
          "UPS, DC systems, batteries and changeover arrangements for security and IT loads.",
      },
      {
        name: "Integration & monitoring",
        description:
          "Bringing security, power and environmental alarms into a single monitored view.",
      },
    ],
    process: [
      {
        title: "Risk & site survey",
        description:
          "Understand the threats, the site layout and the existing power and network infrastructure.",
      },
      {
        title: "System design",
        description:
          "Define camera coverage, access zones, power autonomy and network architecture.",
      },
      {
        title: "Supply & installation",
        description:
          "Procure the specified equipment and install it with protected cabling and backed-up power.",
      },
      {
        title: "Testing & configuration",
        description:
          "Configure users, recording and alarms, and test coverage and failover.",
      },
      {
        title: "Handover & support",
        description:
          "Train operators and provide maintenance support for continued availability.",
      },
    ],
    deliverables: [
      "Site survey and risk summary",
      "Camera coverage and access-zone layouts",
      "System architecture and power budget",
      "Configured and tested security system",
      "Operator training and user guides",
      "As-built drawings and maintenance plan",
    ],
    enquiryChecklist: [
      "Site type, size and number of locations",
      "Security objectives and areas to be covered",
      "Existing systems, power and network infrastructure",
      "Monitoring arrangements (local, central or remote)",
      "Required power autonomy for security and IT loads",
    ],
    faqs: [
      {
        question: "Can new systems integrate with what we already have?",
        answer:
          "Often, yes. Integration depends on the existing equipment's protocols and licensing, which we check during the site survey before proposing a design.",
      },
      {
        question:
          "How do you keep security systems running during power outages?",
        answer:
          "By sizing UPS and battery autonomy for the security and network loads, and where needed linking to generator changeover, so cameras and access control stay live through outages.",
      },
      COMMON_FAQ.scope,
    ],
    partnerIds: [
      "partner-assa",
      "partner-schneider",
      "partner-eaton",
      "partner-legrand",
    ],
  },
};

export function getCapabilityDetails(slug: CapabilitySlug): CapabilityDetails {
  return capabilityDetails[slug];
}
