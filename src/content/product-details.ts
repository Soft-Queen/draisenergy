import type { ImageCredit, ProductDetails, ProductImage } from "./types";

/**
 * Product-type photography and educational detail for each product page.
 *
 * Images are freely licensed photographs from Wikimedia Commons (see
 * `public/images/products/CREDITS.txt`). They show the general class of equipment —
 * NOT Drais Energy stock, a specific OEM SKU, or an endorsement by anyone pictured.
 * Keep the credit on every image: CC BY / CC BY-SA licences require attribution.
 *
 * Standards are those commonly referenced when specifying the equipment class. Listing
 * them is not a claim that Drais or any supplied item is certified against them.
 */

const CC0 = "http://creativecommons.org/publicdomain/zero/1.0/deed.en";
const BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0";
const BY_SA_3 = "https://creativecommons.org/licenses/by-sa/3.0";
const BY_SA_2 = "https://creativecommons.org/licenses/by-sa/2.0";
const BY_3 = "https://creativecommons.org/licenses/by/3.0";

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
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${commonsFile}`,
  };
  return {
    src: `/images/products/${file}`,
    thumbSrc: `/images/products/${file.replace(/\.jpg$/, "-640.jpg")}`,
    alt,
    illustrative: true,
    credit,
  };
}

const COMMON_FAQ = {
  brand: {
    question: "Can you supply a specific manufacturer or model?",
    answer:
      "Yes — name the manufacturer, model or your approved vendor list in the RFQ. We confirm availability, lead time and any equivalents during quotation rather than substituting silently.",
  },
  documents: {
    question: "Are datasheets and certificates provided?",
    answer:
      "Manufacturer datasheets and certificates are provided on request once the exact item is confirmed during quotation.",
  },
};

export const productDetails: Record<string, ProductDetails> = {
  "ups-and-backup-power": {
    gallery: [
      commons(
        "ups-and-backup-power-1.jpg",
        "Large floor-standing industrial UPS cabinet in a plant room",
        "Derrick Coetzee",
        "CC0",
        CC0,
        "MGE_Uninterruptible_Power_Supply_at_NERSC.jpg",
      ),
      commons(
        "ups-and-backup-power-2.jpg",
        "UPS room with UPS cabinets, distribution boards and cable routes",
        "Work With Sounds",
        "CC BY-SA 4.0",
        BY_SA_4,
        "UPS_-_uninterruptible_power_supply.JPG",
      ),
      commons(
        "ups-and-backup-power-3.jpg",
        "UPS power management module beside server racks in a data centre",
        "Derrick Coetzee",
        "CC0",
        CC0,
        "UPS_Power_Management_Module,_racks_with_network_cabling_in_NERSC_data_center.jpg",
      ),
    ],
    overview: [
      "An uninterruptible power supply (UPS) keeps critical loads running through mains failures, sags, surges and generator changeover. In Nigerian operating conditions — frequent grid interruptions and generator-backed sites — the UPS and its battery bank are often the difference between a clean ride-through and lost production, corrupted control systems or a dropped telecoms site.",
      "We support UPS and DC power packages from single-phase rack units for control rooms through to three-phase systems for plant and data-centre loads, including batteries, bypass arrangements and distribution.",
    ],
    variants: [
      {
        name: "Online double-conversion UPS (VFI)",
        description:
          "Load is always fed from the inverter, isolating it from mains disturbances. The usual choice for critical industrial, data-centre and telecoms loads.",
      },
      {
        name: "Line-interactive UPS (VI)",
        description:
          "Voltage regulation with battery backup for less sensitive office, IT and small control loads.",
      },
      {
        name: "Modular / scalable UPS",
        description:
          "Hot-swappable power modules that let capacity and redundancy (N+1) grow with the load.",
      },
      {
        name: "Industrial AC & DC systems",
        description:
          "Hardened UPS, rectifiers and battery chargers (e.g. 24 / 48 / 110 V DC) for substations, process plants and telecoms shelters.",
      },
      {
        name: "Battery banks",
        description:
          "VRLA, nickel-cadmium and lithium-ion batteries sized for the required autonomy, with racks, cabinets and monitoring.",
      },
    ],
    standards: [
      "IEC 62040-1 — UPS general and safety requirements",
      "IEC 62040-2 — UPS electromagnetic compatibility",
      "IEC 62040-3 — UPS performance and classification (VFI / VI / VFD)",
      "IEC 60896 — Stationary lead-acid batteries",
      "IEC 62619 — Safety of industrial lithium-ion batteries",
    ],
    rfqChecklist: [
      "Load in kVA/kW, power factor and any planned growth",
      "Input and output voltage, phases and frequency",
      "Required autonomy (minutes of battery runtime) and preferred battery chemistry",
      "Redundancy (single, N+1, parallel) and bypass requirements",
      "Installation environment: ambient temperature, indoor/outdoor, space limits",
      "Monitoring needs (SNMP, Modbus, dry contacts) and generator interaction",
    ],
    faqs: [
      {
        question: "How is battery autonomy sized?",
        answer:
          "From the actual load, the required runtime and the end-of-life capacity of the battery. Share your load profile and target minutes and we confirm a sized proposal with the quotation.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "cable-glands-and-cleats": {
    gallery: [
      commons(
        "cable-glands-and-cleats-1.jpg",
        "Polyamide cable glands with bend-protection sleeves",
        "Phiarc",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Cable_glands_with_bend_protection.jpg",
      ),
      commons(
        "cable-glands-and-cleats-2.jpg",
        "Cable gland disassembled into locknut, body, seal and cap",
        "Leotard",
        "CC0",
        CC0,
        "Cable_glands06.jpg",
      ),
      commons(
        "cable-glands-and-cleats-3.jpg",
        "M16 polyamide cable gland shown assembled and with its sealing insert and cap",
        "Phiarc",
        "CC BY-SA 4.0",
        BY_SA_4,
        "M16_cable_gland.jpg",
      ),
    ],
    overview: [
      "Cable glands terminate and seal a cable where it enters an enclosure — keeping out dust and water, retaining the cable mechanically and, for armoured cable, providing earth continuity. In hazardous areas the gland is part of the explosion-protection concept and must match the enclosure's protection type.",
      "Cable cleats hold cables in position on tray or ladder and restrain them against the electromagnetic forces of a short-circuit fault, which can otherwise throw single-core cables off their support.",
    ],
    variants: [
      {
        name: "Industrial glands",
        description:
          "Brass, nickel-plated brass, stainless steel and polyamide glands for unarmoured cable, with IP66/IP68 sealing options.",
      },
      {
        name: "Armoured cable glands",
        description:
          "For SWA, AWA, braided and screened cables, providing armour clamping and earth continuity.",
      },
      {
        name: "Hazardous-area glands (Ex d / Ex e)",
        description:
          "ATEX / IECEx certified glands, including barrier (compound-filled) glands where required by the installation rules.",
      },
      {
        name: "Cable cleats",
        description:
          "Single, trefoil and quad cleats in aluminium, stainless steel or polymer, rated for the prospective fault current.",
      },
      {
        name: "Gland accessories",
        description:
          "Shrouds, earth tags, locknuts, serrated washers, thread adaptors and reducers, and stopping plugs.",
      },
    ],
    standards: [
      "IEC 62444 — Cable glands for electrical installations",
      "IEC 60079-0 / -1 / -7 — Explosive atmospheres: general, flameproof (Ex d), increased safety (Ex e)",
      "IEC 60079-14 — Electrical installations design, selection and erection in hazardous areas",
      "IEC 60529 — Ingress protection (IP) ratings",
      "IEC 61914 — Cable cleats for electrical installations",
    ],
    rfqChecklist: [
      "Cable type, construction and outer/inner sheath diameters",
      "Armour type (SWA, AWA, braid) or unarmoured",
      "Entry thread size and type (metric, NPT, PG)",
      "Area classification and required Ex protection, if hazardous",
      "Material and IP rating; shrouds or earth tags needed",
      "For cleats: cable arrangement, diameter and prospective short-circuit current",
    ],
    faqs: [
      {
        question: "Why do you need the cable diameters?",
        answer:
          "Each gland seals over a specific diameter range. Sheath and inner bedding diameters from the cable datasheet ensure the right size is supplied first time.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "cable-trays-and-management": {
    gallery: [
      commons(
        "cable-trays-and-management-1.jpg",
        "Wire mesh cable tray carrying bundled cables",
        "Santeri Viinamäki",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Cable_tray_with_cables.jpg",
      ),
      commons(
        "cable-trays-and-management-2.jpg",
        "Overhead cable ladder runs carrying heavy power cables in a plant building",
        "Leotard",
        "CC BY-SA 3.0",
        BY_SA_3,
        "Cable_ladder01.jpg",
      ),
      commons(
        "cable-trays-and-management-3.jpg",
        "Wall-mounted cable trays routing cables through a facility",
        "Bartleby08",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Cable_tray_bozen.jpg",
      ),
    ],
    overview: [
      "Cable tray and ladder systems carry and segregate power, control, instrumentation and telecoms cabling along structured routes. A well-specified system makes installation faster, keeps cables ventilated and accessible for future additions, and supports separation between power and signal circuits.",
      "Material and finish matter as much as size: coastal, offshore and chemical environments need finishes that will not corrode within the life of the plant.",
    ],
    variants: [
      {
        name: "Perforated cable tray",
        description:
          "General-purpose tray for light to medium cable loads with good ventilation.",
      },
      {
        name: "Cable ladder",
        description:
          "Heavy-duty ladder for large power cables and long support spans in plants and substations.",
      },
      {
        name: "Wire mesh (basket) tray",
        description:
          "Lightweight, easily field-cut tray for data, telecoms and control cabling.",
      },
      {
        name: "Trunking and covered systems",
        description:
          "Enclosed routes where mechanical protection, UV shielding or a tidy finish is needed.",
      },
      {
        name: "Fittings and supports",
        description:
          "Bends, tees, risers, reducers, couplers, cantilever arms, channel and hangers.",
      },
    ],
    standards: [
      "IEC 61537 — Cable tray and cable ladder systems",
      "ISO 1461 — Hot-dip galvanized coatings on fabricated iron and steel",
      "NEMA VE 1 — Metal cable tray systems (where US specifications apply)",
    ],
    rfqChecklist: [
      "System type (tray, ladder, mesh, trunking) with widths and side heights",
      "Route length and a count of bends, tees and risers — or the layout drawing",
      "Material and finish: pre-galvanised, hot-dip galvanised, stainless 316, aluminium or GRP",
      "Cable load per metre and support span",
      "Environment: indoor, outdoor, coastal or corrosive",
      "Covers, separators and earthing/bonding requirements",
    ],
    faqs: [
      {
        question: "Which finish should I choose for a coastal or offshore site?",
        answer:
          "Hot-dip galvanised steel is common for general outdoor use; stainless steel 316 or GRP is usually specified for marine and highly corrosive environments. We can discuss the trade-offs against your project specification.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "motors-and-control": {
    gallery: [
      commons(
        "motors-and-control-1.jpg",
        "Two three-phase industrial electric motors with terminal boxes open",
        "Zureks",
        "CC BY-SA 3.0",
        BY_SA_3,
        "Silniki_by_Zureks.jpg",
      ),
      commons(
        "motors-and-control-2.jpg",
        "Motor control centre room with rows of MCC sections",
        "Achim Hering",
        "CC BY 3.0",
        BY_3,
        "Mcc_room.jpg",
      ),
      commons(
        "motors-and-control-3.jpg",
        "Compact variable frequency drive",
        "Suyash.dwivedi",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Variable_Frequency_Drive_(VFD)_-_1.jpeg",
      ),
    ],
    overview: [
      "Electric motors drive the pumps, fans, compressors and conveyors at the heart of process and power facilities. Matching the motor to the driven load, supply and environment — and pairing it with the right starter or drive — determines efficiency, reliability and energy cost over decades of service.",
      "We support motor and control packages including low- and medium-voltage motors, hazardous-area motors, variable speed drives, soft starters and motor control centres.",
    ],
    variants: [
      {
        name: "LV induction motors",
        description:
          "Three-phase squirrel-cage motors across standard IEC frame sizes and efficiency classes up to IE4.",
      },
      {
        name: "MV / HV motors",
        description:
          "Large motors for major pumps, compressors and fans, typically supplied with project-specific documentation.",
      },
      {
        name: "Hazardous-area motors",
        description: "Ex d, Ex db eb and Ex ec motors for classified areas in oil & gas facilities.",
      },
      {
        name: "Variable frequency drives (VFDs)",
        description:
          "Speed control for energy savings and process control, with harmonic mitigation options.",
      },
      {
        name: "Soft starters and starters",
        description: "DOL, star-delta and soft starters to limit inrush current and mechanical stress.",
      },
      {
        name: "Motor control centres (MCCs)",
        description:
          "Assembled LV switchgear housing starters, drives and feeders, with form of separation to suit.",
      },
    ],
    standards: [
      "IEC 60034-1 — Rotating electrical machines: rating and performance",
      "IEC 60034-30-1 — Efficiency classes of line-operated AC motors (IE code)",
      "IEC 61800 — Adjustable speed electrical power drive systems",
      "IEC 61439 — Low-voltage switchgear and controlgear assemblies",
      "IEC 60079 series — Equipment for explosive atmospheres",
    ],
    rfqChecklist: [
      "Rated power (kW), speed/poles, voltage and frequency",
      "Mounting (e.g. B3 foot, B5 flange, B35) and frame size if replacing an existing motor",
      "Driven equipment and duty cycle",
      "Efficiency class, IP rating and insulation class",
      "Hazardous-area classification, if applicable",
      "Starting method: DOL, star-delta, soft starter or VFD",
    ],
    faqs: [
      {
        question: "Can you match a replacement for an existing motor?",
        answer:
          "Yes. Send a clear photo of the nameplate plus mounting and shaft details, and we confirm a direct or dimensionally equivalent replacement.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "earthing-and-lightning-protection": {
    gallery: [
      commons(
        "earthing-and-lightning-protection-1.jpg",
        "Copper earth rod being installed in a trench",
        "Anibal Maysonet",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Ground_rod_installation.jpg",
      ),
      commons(
        "earthing-and-lightning-protection-2.jpg",
        "DIN-rail surge protection device modules",
        "Stan Zurek, Encyclopedia Magnetica",
        "CC BY-SA 4.0",
        BY_SA_4,
        "IMO_SPD_40-275_Surge_Protection_Device_E-Magnetica.jpg",
      ),
      commons(
        "earthing-and-lightning-protection-3.jpg",
        "Lightning protection down conductor fixed to a building wall",
        "Bob Harvey",
        "CC BY-SA 2.0",
        BY_SA_2,
        "New_lightning_conductor_-_geograph.org.uk_-_6266685.jpg",
      ),
    ],
    overview: [
      "Earthing provides a low-impedance path for fault current and a stable reference for equipment, protecting people and assets. Lightning protection intercepts strikes and conducts them safely to earth, while surge protection devices stop the resulting transients reaching sensitive electronics.",
      "These systems are especially important for telecoms towers, substations and process facilities in high-lightning regions, where a single strike can disable equipment across a site.",
    ],
    variants: [
      {
        name: "Earth electrodes",
        description: "Copper-bonded and solid copper earth rods, couplers and driving heads.",
      },
      {
        name: "Conductors and connections",
        description:
          "Copper tape, stranded conductor, clamps and exothermic welding materials for permanent joints.",
      },
      {
        name: "Earth pits and bars",
        description:
          "Inspection pits, main earth bars, test links and earth-enhancing compound.",
      },
      {
        name: "Lightning protection components",
        description:
          "Air terminals, down conductors, fixings, test clamps and lightning event counters.",
      },
      {
        name: "Surge protection devices (SPDs)",
        description:
          "Type 1, 2 and 3 SPDs for power, plus protection for data, telecoms and RF lines.",
      },
    ],
    standards: [
      "IEC 62305 series — Protection against lightning",
      "IEC 62561 series — Lightning protection system components",
      "IEC 61643-11 — Low-voltage surge protective devices",
      "BS 7430 — Code of practice for protective earthing",
      "IEEE 80 — Safety in AC substation grounding",
    ],
    rfqChecklist: [
      "Site type: building, substation, telecoms tower or process area",
      "Target earth resistance and soil resistivity data, if surveyed",
      "Lightning protection level / risk assessment outcome, if available",
      "Conductor sizes and material preferences",
      "SPD locations, system voltage and earthing arrangement (TN-S, TN-C-S, TT)",
      "Bill of quantities or drawings, if the design is complete",
    ],
    faqs: [
      {
        question: "Can you help if we only know the site and not the design?",
        answer:
          "Yes. Share the site type, location and any soil or risk-assessment data and we coordinate the engineering scope before quoting materials.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "fire-and-gas-instruments": {
    gallery: [
      commons(
        "fire-and-gas-instruments-1.jpg",
        "Red UV flame detector mounted on a bracket",
        "Thomas Dohrendorf",
        "CC BY-SA 3.0",
        BY_SA_3,
        "UV-flame-detector-Flammenmelder-Minimax.jpg",
      ),
      commons(
        "fire-and-gas-instruments-2.jpg",
        "Fixed oxygen (O₂) gas monitor mounted beside an alarm control panel",
        "Cjp24",
        "CC BY-SA 3.0",
        BY_SA_3,
        "Gas_detector.jpg",
      ),
      commons(
        "fire-and-gas-instruments-3.jpg",
        "Portable multi-gas monitor showing gas readings",
        "Sansumaria",
        "CC BY-SA 3.0",
        BY_SA_3,
        "Detector_for_Gas.jpg",
      ),
    ],
    overview: [
      "Fire and gas (F&G) systems detect flammable and toxic gas releases and fires early enough for alarms, shutdown and suppression to act. On oil & gas and process facilities they are safety-critical: detector technology, placement and certification must match the hazard and the area classification.",
      "We support supply of fixed and portable detection equipment, alarm devices and associated control-system components against your F&G philosophy and cause-and-effect requirements.",
    ],
    variants: [
      {
        name: "Flammable gas detectors",
        description:
          "Point infrared and catalytic detectors, plus open-path infrared for line-of-sight coverage.",
      },
      {
        name: "Toxic and oxygen detectors",
        description: "Electrochemical sensors for H₂S, CO, O₂ deficiency and other toxic gases.",
      },
      {
        name: "Flame detectors",
        description: "UV, UV/IR and multi-spectrum IR flame detectors for hydrocarbon and other fires.",
      },
      {
        name: "Heat and smoke detection",
        description: "Point and linear heat detection, and smoke detection for buildings and enclosures.",
      },
      {
        name: "Portable gas monitors",
        description: "Personal single- and multi-gas monitors with calibration and bump-test stations.",
      },
      {
        name: "Alarms and field devices",
        description: "Beacons, sounders, manual call points and F&G control panel components.",
      },
    ],
    standards: [
      "IEC 60079-29-1 — Performance of flammable gas detectors",
      "IEC 60079 series / ATEX / IECEx — Equipment for explosive atmospheres",
      "IEC 61508 / IEC 61511 — Functional safety (SIL)",
      "EN 54 series — Fire detection and fire alarm systems",
    ],
    rfqChecklist: [
      "Gases or fire types to detect, with measuring ranges",
      "Area classification and required Ex certification",
      "Output and communication (4–20 mA, HART, Modbus, relays)",
      "SIL requirement, if specified in the F&G philosophy",
      "Environmental conditions: temperature, humidity, offshore or onshore",
      "Accessories: mounting brackets, sunshades, calibration gas and kits",
    ],
    faqs: [
      {
        question: "Do you provide calibration gas and accessories?",
        answer:
          "Calibration gas, adaptors, weather protection and mounting accessories can be included in the same quotation so the package is complete on delivery.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "industrial-lighting": {
    gallery: [
      commons(
        "industrial-lighting-1.jpg",
        "Pair of LED floodlights mounted on a pole",
        "Santeri Viinamäki",
        "CC BY-SA 4.0",
        BY_SA_4,
        "LED_floodlights.jpg",
      ),
      commons(
        "industrial-lighting-2.jpg",
        "Explosion-proof warning beacons with red domes",
        "Graphicsclz",
        "CC BY-SA 3.0",
        BY_SA_3,
        "Explosion-proof-light-SEGS23C2K-warning-light-02-big.jpg",
      ),
      commons(
        "industrial-lighting-3.jpg",
        "Heatsink of an outdoor LED floodlight",
        "Retired electrician",
        "CC0",
        CC0,
        "Moscow,_Novospassky_Bridge_-_LED_floodlights_-_heatsinks_01.jpg",
      ),
    ],
    overview: [
      "Industrial lighting has to perform in heat, dust, moisture, vibration and — on oil & gas sites — explosive atmospheres. Modern LED luminaires cut energy use and maintenance visits, which matters on remote or generator-powered sites.",
      "We support lighting packages for plant areas, yards, warehouses, perimeters and telecoms masts, including emergency and obstruction lighting.",
    ],
    variants: [
      {
        name: "LED floodlights and area lighting",
        description: "For yards, perimeters, tank farms and laydown areas.",
      },
      {
        name: "High-bay and low-bay luminaires",
        description: "For warehouses, workshops and process buildings.",
      },
      {
        name: "Hazardous-area luminaires",
        description: "Ex-rated linear, well-glass and floodlight fittings for classified zones.",
      },
      {
        name: "Bulkheads and weatherproof fittings",
        description: "Robust IP-rated fittings for walkways, stairs and outdoor equipment.",
      },
      {
        name: "Emergency and exit lighting",
        description: "Self-contained and central-battery emergency luminaires and signage.",
      },
      {
        name: "Aviation obstruction lights",
        description: "Low-, medium- and high-intensity obstruction lighting for towers and masts.",
      },
    ],
    standards: [
      "IEC 60598 series — Luminaires (including 60598-2-22 for emergency lighting)",
      "IEC 60079 series — Equipment for explosive atmospheres",
      "IEC 60529 — Ingress protection (IP) ratings",
      "IEC 62262 — Impact protection (IK) ratings",
      "ICAO Annex 14 — Obstacle marking and lighting",
    ],
    rfqChecklist: [
      "Area and application, or a lighting layout / lux requirement",
      "Fitting type, wattage or lumen output, and colour temperature",
      "Supply voltage (AC/DC) and any emergency battery requirement",
      "Hazardous-area classification, if applicable",
      "IP / IK rating and mounting (pole, wall, ceiling, bracket)",
      "Quantities, including spares",
    ],
    faqs: [
      {
        question: "Can you supply against a lighting design?",
        answer:
          "Yes. Share the lighting layout or luminaire schedule and we quote to it, or we can coordinate a design based on the required lux levels.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },

  "electronic-security-systems": {
    gallery: [
      commons(
        "electronic-security-systems-1.jpg",
        "Wall-mounted CCTV bullet camera",
        "MichalPL",
        "CC BY-SA 4.0",
        BY_SA_4,
        "CCTV_camera_in_Poland_(1).jpg",
      ),
      commons(
        "electronic-security-systems-2.jpg",
        "Fence-mounted perimeter intrusion detection sensor on a security fence",
        "Jordan Long",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Fence-mounted_perimeter_intrusion_detection_system.jpg",
      ),
      commons(
        "electronic-security-systems-3.jpg",
        "PIN keypad access control reader beside a secured laboratory door",
        "Ca.garcia.s",
        "CC BY-SA 4.0",
        BY_SA_4,
        "Electronic_access_control_(BSL3_Lab)_using_personal_identification_number_(PIN).jpg",
      ),
    ],
    overview: [
      "Telecoms sites, substations and data centres face theft, vandalism and unauthorised access. Electronic security combines video surveillance, access control and intrusion detection to deter, detect and record events — often across many remote, unmanned sites.",
      "We support supply and coordination of security systems scoped to the site, including power and network integration with existing infrastructure.",
    ],
    variants: [
      {
        name: "Video surveillance (CCTV)",
        description:
          "Fixed, PTZ and thermal IP cameras with recorders (NVR) and video management software.",
      },
      {
        name: "Access control",
        description:
          "Card and biometric readers, controllers, electric locks and door hardware.",
      },
      {
        name: "Perimeter intrusion detection",
        description: "Fence-mounted sensors, beams and analytics for site boundaries.",
      },
      {
        name: "Intruder alarm systems",
        description: "Panels, detectors and remote signalling for buildings and shelters.",
      },
      {
        name: "Intercom and physical security",
        description: "Intercoms, secure cabinets, locks and shelter hardening.",
      },
    ],
    standards: [
      "IEC 62676 series — Video surveillance systems for security applications",
      "IEC 60839-11 series — Electronic access control systems",
      "EN 50131 series — Intrusion and hold-up alarm systems",
      "IEC 60529 — Ingress protection (IP) ratings",
    ],
    rfqChecklist: [
      "Number of sites and site type (tower, shelter, substation, building)",
      "Coverage required: cameras, doors, perimeter length",
      "Recording and retention period; local or remote monitoring",
      "Power availability (AC, DC, solar) and network connectivity",
      "Integration with existing systems or a preferred platform",
      "Environmental conditions and vandal-resistance requirements",
    ],
    faqs: [
      {
        question: "Can systems at remote sites be monitored centrally?",
        answer:
          "Yes, where network connectivity exists. Share the number of sites and available bandwidth and we scope the recording and monitoring architecture accordingly.",
      },
      COMMON_FAQ.brand,
      COMMON_FAQ.documents,
    ],
  },
};
