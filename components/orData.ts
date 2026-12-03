import type { CartoonStage, Mood } from "./ctSvg";

export type ORVideo = { title: string; fileName: string; button: string; stages: CartoonStage[] };

// Letters and abbreviations are spelled out in the narration so the voice reads them properly
const SAY: [RegExp, string][] = [
  [/\bAIN\b/g, "anterior interosseous nerve"], [/\bFBC\b/g, "F B C"], [/\bCT\b/g, "C T"], [/\bMRI\b/g, "M R I"],
  [/\bAP\b/g, "A P"], [/\bESR\b/g, "E S R"], [/\bCRP\b/g, "C R P"], [/\bALP\b/g, "A L P"], [/\bDDH\b/g, "D D H"],
  [/\bCTEV\b/g, "C T E V"], [/\bSCFE\b/g, "S C F E"], [/\bNSAIDs?\b/g, "N S A I Ds"], [/\bMCP\b/g, "M C P"],
  [/\bPIP\b/g, "P I P"], [/\bDIP\b/g, "D I P"], [/\bMTP\b/g, "M T P"], [/\bIP\b/g, "I P"], [/\bAFB\b/g, "A F B"],
  [/\bDVT\b/g, "D V T"], [/\bCRPS\b/g, "C R P S"], [/\bPO4\b/g, "phosphate"], [/\bCa\b/g, "calcium"], [/\bTB\b/g, "T B"],
  [/\bMTB\/RIF\b/g, "M T B R I F"], [/\bOI\b/g, "osteogenesis imperfecta"], [/\bCAVE\b/g, "C A V E"],
];
const speak = (s: string) => SAY.reduce((a, [r, v]) => a.replace(r, v), s);
const sentence = (p: string) => speak(p).replace(/\s+$/, "").replace(/([^.!?])$/, "$1.");

type Opt = { narr?: string; newFrom?: number; recap?: boolean; extra?: string };
function st(label: string, mood: Mood, title: string, points: string[], say: string, intro: string, o: Opt = {}): CartoonStage {
  return {
    label, mood, title, points, say,
    newFrom: o.newFrom ?? 0,
    recap: o.recap,
    narration: o.narr ?? `${intro} ${points.map(sentence).join(" ")} ${o.extra ?? ""}`.trim(),
  };
}

export const VIDEOS: ORVideo[] = [
  /* ============ PART 1 ============ */
  {
    title: "Orthopaedics revision 1: Fractures, dislocations and the pelvis",
    fileName: "ortho-revision-1-trauma.mp4",
    button: "Make part 1 video",
    stages: [
      {
        label: "Orthopaedics revision", mood: "wave", title: "Orthopaedics master revision",
        say: "Hi! Striking features, investigations and clinical pearls.",
        narration: "Hi, I am your teacher from Faith and Focus Academy. This is your rapid revision of orthopaedics for M B B S clinical examinations, ward postings, M C Qs and vivas. For each condition we will look at what makes it unique, how it presents, the investigations, and the important examination traps. Let's begin with fractures.",
      },
      st("Fractures", "talk", "Fractures: the types", [
        "Open: communicates with the outside", "Closed: skin intact", "Greenstick: one cortex breaks, the other bends (children)",
        "Buckle: cortical bulging from compression (children)", "Comminuted: three or more fragments"],
        "Open or closed, then the pattern.", "A fracture causes pain, swelling, deformity, tenderness and loss of function."),
      st("Fractures", "point", "Fracture patterns", [
        "Spiral: twisting mechanism", "Transverse: line perpendicular to the long axis", "Oblique: diagonal fracture line",
        "Impacted: one fragment driven into another", "Pathological: through diseased bone", "Stress: repetitive loading, microfractures"],
        "The pattern tells you the mechanism.", "Now the patterns."),
      st("Fracture investigations", "thumbs", "Fracture investigations", [
        "X-ray: AP and lateral views", "CT: complex, intra-articular and pelvic fractures", "MRI: occult fractures and soft-tissue injury",
        "FBC: blood loss and infection", "Group and crossmatch: major fractures or surgery"],
        "Pearl: always examine the joint above and below!", "The important investigations are these.", { extra: "Important clinical pearl: always examine the joint above and below a fracture." }),
      st("Fracture complications", "alert", "Fracture complications", [
        "Compartment syndrome: pain out of proportion, pain on passive stretch", "Fat embolism: breathlessness, confusion, petechial rash",
        "DVT: unilateral limb swelling and pain", "Pulmonary embolism: sudden dyspnoea, chest pain, tachycardia"],
        "These are the dangerous early ones.", "Now the complications of fractures."),
      st("Fracture complications", "talk", "More complications (1)", [
        "Delayed union: slower than expected", "Non-union: failure to heal", "Malunion: heals in a bad position", "Avascular necrosis: loss of blood supply"],
        "Healing problems and necrosis.", "There are more."),
      st("Fracture complications", "talk", "More complications (2)", [
        "Volkmann's contracture: fixed flexion after forearm compartment syndrome", "Osteomyelitis: bone infection", "CRPS: persistent pain with autonomic and trophic changes"],
        "Contracture, infection and chronic pain.", "And finally."),
      st("Compartment syndrome", "alert", "Compartment syndrome: the six Ps", [
        "Pain, especially on passive stretch", "Paraesthesia", "Pallor", "Paralysis", "Pulselessness (a late sign)", "Poikilothermia"],
        "Do not wait for the pulse to disappear!", "Remember the six Ps of compartment syndrome.",
        { narr: "Remember the six Ps of compartment syndrome. Pain, especially pain on passive stretch. Paraesthesia. Pallor. Paralysis. Pulselessness. And poikilothermia. Important: pulselessness is a late sign. Do not wait for it before treating compartment syndrome." }),
      st("Upper limb fractures", "talk", "Upper limb fractures (1)", [
        "Clavicle: middle third; pain and deformity", "Proximal humerus: elderly, after falls", "Surgical neck: axillary nerve risk",
        "Midshaft humerus: radial nerve risk", "Supracondylar: children; brachial artery, median nerve and AIN risk"],
        "Each site has a nerve to remember.", "Now the upper limb."),
      st("Upper limb fractures", "point", "Upper limb fractures (2)", [
        "Colles: dinner-fork deformity", "Smith: reverse dinner-fork deformity", "Scaphoid: anatomical snuffbox tenderness",
        "Monteggia: proximal ulna fracture with radial head dislocation", "Galeazzi: distal radius fracture with distal radioulnar joint disruption"],
        "Name the deformity, name the fracture.", "Next."),
      st("Nerves to remember", "thumbs", "Nerve injuries to remember", [
        "Axillary: surgical neck fracture", "Radial: midshaft humeral fracture", "Median: supracondylar fracture, carpal tunnel",
        "Ulnar: medial epicondyle injury", "Pearl: scaphoid fracture can cause avascular necrosis of the proximal fragment"],
        "Scaphoid: watch the proximal fragment!", "Match the nerve to the injury.", { newFrom: 4 }),
      st("Dislocations", "talk", "Dislocations (1)", [
        "Anterior shoulder: commonest; arm abducted and externally rotated", "Posterior shoulder: arm internally rotated; seizures, electric shock",
        "Recurrent shoulder: repeated instability", "Elbow: usually posterior; check brachial artery and nerves"],
        "Shoulder and elbow first.", "Now dislocations."),
      st("Dislocations", "alert", "Dislocations (2)", [
        "Posterior hip: shortened, flexed, adducted, internally rotated", "Patella: displaced laterally", "Knee: high risk of popliteal artery injury",
        "Hip dislocation is an emergency: reduce urgently to lower the risk of avascular necrosis"],
        "Hip dislocation is an emergency!", "Now the hip, patella and knee.", { newFrom: 3 }),
      st("Pelvic fractures", "talk", "Pelvic and acetabular fractures", [
        "Pelvic fracture: high-energy trauma, pain, possible shock", "Open-book: widened pubic symphysis", "Lateral compression: pelvis squeezed from the side",
        "Vertical shear: one hemipelvis displaced vertically", "Acetabular: intra-articular, the hip socket"],
        "High-energy trauma, think blood loss.", "Now the pelvis."),
      st("Pelvic investigations", "alert", "Pelvic investigations", [
        "AP pelvic X-ray", "Inlet and outlet views", "CT pelvis for the fracture pattern", "FBC, group and crossmatch",
        "FAST scan if abdominal bleeding is suspected", "Danger: massive retroperitoneal haemorrhage"],
        "Pelvic fractures can bleed massively!", "The investigations are these.", { newFrom: 5 }),
    ],
  },
  /* ============ PART 2 ============ */
  {
    title: "Orthopaedics revision 2: Arthritis, osteoporosis and bone infection",
    fileName: "ortho-revision-2-joints-infection.mp4",
    button: "Make part 2 video",
    stages: [
      st("Osteoarthritis", "talk", "Osteoarthritis: features", [
        "Mechanical joint pain, worse with activity", "Morning stiffness under 30 minutes", "Crepitus and reduced movement", "Bony enlargement"],
        "Wear and tear: pain with activity.", "Let's move on to the joints. First, osteoarthritis."),
      st("Osteoarthritis", "point", "Osteoarthritis: X-ray LOSS", [
        "L: Loss of joint space", "O: Osteophytes", "S: Subchondral sclerosis", "S: Subchondral cysts"],
        "Remember LOSS on the X-ray.", "",
        { narr: "On the X-ray, remember LOSS. L, loss of joint space. O, osteophytes. S, subchondral sclerosis. And S again, subchondral cysts. An M R I is useful when other pathology is suspected, and joint aspiration is needed if infection or crystal arthritis is suspected." }),
      st("Osteoarthritis", "thumbs", "Osteoarthritis: treatment", [
        "Weight reduction", "Exercise and physiotherapy", "Analgesics and NSAIDs where appropriate", "Intra-articular steroid in selected patients", "Joint replacement for severe disease"],
        "Start simple, replace when severe.", "Treatment goes in steps."),
      st("Rheumatoid arthritis", "talk", "Rheumatoid arthritis: features", [
        "Symmetrical polyarthritis", "MCP and PIP joints; DIP usually spared", "Morning stiffness over one hour", "Ulnar deviation", "Swan-neck and boutonnière deformities"],
        "Symmetrical, small joints, long stiffness.", "Now rheumatoid arthritis."),
      st("Rheumatoid arthritis", "point", "Rheumatoid arthritis: investigations", [
        "Rheumatoid factor", "Anti-CCP antibodies", "ESR and CRP", "X-ray: periarticular osteopenia, joint-space narrowing, erosions"],
        "Anti-CCP is very specific.", "The investigations are these.",
        { narr: "The investigations are rheumatoid factor, anti C C P antibodies, E S R and C R P. On X-ray, look for periarticular osteopenia, joint-space narrowing and erosions." }),
      st("OA versus RA", "alert", "Osteoarthritis or rheumatoid?", [
        "Pain: OA mechanical, RA inflammatory", "Stiffness: OA under 30 min, RA often over 1 hour", "Joints: OA the DIP, RA the MCP and PIP",
        "X-ray: OA osteophytes, RA erosions", "Pattern: OA variable, RA symmetrical"],
        "A classic exam distinction!", "",
        { narr: "Here is the important distinction. Pain: osteoarthritis is mechanical, rheumatoid arthritis is inflammatory. Morning stiffness: under thirty minutes in osteoarthritis, often over an hour in rheumatoid arthritis. Joints: osteoarthritis commonly involves the D I P joints, rheumatoid arthritis involves the M C P and P I P joints. X-ray: osteophytes in osteoarthritis, erosions in rheumatoid arthritis. And the pattern is usually variable in osteoarthritis but typically symmetrical in rheumatoid arthritis." }),
      st("Osteoporosis", "talk", "Osteoporosis: features", [
        "Reduced bone mineral density", "Fragility fractures", "Vertebral compression fractures, loss of height", "Dowager's hump", "Common sites: vertebra, hip, distal radius"],
        "Low density, fragile bones.", "Now osteoporosis."),
      st("Osteoporosis", "point", "Osteoporosis: investigations", [
        "DEXA scan: the diagnostic test", "Calcium, phosphate, ALP, vitamin D", "Renal and thyroid function if needed", "T-score of minus 2.5 or lower: osteoporosis",
        "T-score minus 1 to minus 2.5: osteopenia", "T-score minus 1 or higher: normal"],
        "T-score minus 2.5 or lower is osteoporosis.", "The investigations are these."),
      st("Osteomyelitis", "talk", "Osteomyelitis: features and tests", [
        "Bone pain, fever, tenderness, swelling", "Commonest organism: Staphylococcus aureus", "ESR and CRP raised; blood culture", "MRI: most sensitive early",
        "X-ray may be normal early", "Bone biopsy and culture for the diagnosis"],
        "MRI finds it early; X-ray comes late.", "Now osteomyelitis."),
      st("Osteomyelitis", "alert", "Osteomyelitis: complications", [
        "Sequestrum: dead bone", "Involucrum: new bone around it", "Cloaca: opening through which pus drains", "Chronic sinus", "Pathological fracture",
        "Rarely, squamous cell carcinoma in a long-standing sinus"],
        "Dead bone, new bone, and a drain hole.", "The complications are these."),
      st("Septic arthritis", "alert", "Septic arthritis: features", [
        "Acute severe joint pain", "Hot, swollen joint with fever", "Severe pain on passive movement", "Treat as septic until proven otherwise"],
        "A hot painful joint is septic until proven otherwise!", "Now septic arthritis.", { newFrom: 3 }),
      st("Septic arthritis", "thumbs", "Septic arthritis: investigations", [
        "Joint aspiration: the most important test", "Synovial fluid microscopy, culture and white cell count", "Blood cultures", "FBC, ESR and CRP",
        "Ultrasound to show an effusion", "Needs urgent drainage and antibiotics"],
        "Aspirate first, then drain and treat.", "The investigations are these.", { newFrom: 5 }),
    ],
  },
  /* ============ PART 3 ============ */
  {
    title: "Orthopaedics revision 3: Bone tumours, bone TB and metabolic disease",
    fileName: "ortho-revision-3-tumours-tb-metabolic.mp4",
    button: "Make part 3 video",
    stages: [
      st("Bone tumours", "talk", "Bone tumours (1)", [
        "Osteosarcoma: metaphysis near the knee; sunburst", "Ewing sarcoma: diaphysis; onion-skin", "Chondrosarcoma: pelvis and proximal long bones", "Giant cell tumour: epiphysis; soap-bubble"],
        "Match the X-ray sign to the tumour.", "Let's look at bone tumours."),
      st("Bone tumours", "point", "Bone tumours (2)", [
        "Osteochondroma: commonest benign; metaphyseal exostosis", "Osteoid osteoma: night pain relieved by NSAIDs", "Multiple myeloma: punched-out lytic lesions", "Osteoblastoma: benign; posterior spinal elements"],
        "Night pain relieved by NSAIDs.", "Now more tumours."),
      st("Tumour investigations", "alert", "Bone tumours: investigations", [
        "X-ray", "MRI: local extent", "CT for selected lesions", "Biopsy: the definitive diagnosis", "CT chest: staging malignant tumours", "Refer to a specialist centre before biopsy"],
        "Plan the biopsy before you biopsy!", "The investigations are these.", { newFrom: 5 }),
      st("Bone and joint TB", "talk", "Tuberculosis of bone and joint", [
        "Chronic bone or joint pain", "Cold abscess and sinus", "Reduced joint movement", "Pott's disease: spinal TB", "Pott's: back pain, vertebral destruction, gibbus, possible paraplegia"],
        "Slow, cold and destructive.", "Now tuberculosis of bone and joint."),
      st("Bone and joint TB", "point", "Bone TB: investigations", [
        "ESR and CRP", "X-ray; MRI spine; CT where indicated", "Biopsy for histology", "AFB and mycobacterial culture", "GeneXpert MTB/RIF on tissue"],
        "MRI is best for the spine.", "The investigations are these."),
      st("Metabolic bone disease", "talk", "Metabolic bone diseases (1)", [
        "Rickets: bow legs, rachitic rosary, wide wrists", "Osteomalacia: bone pain, proximal weakness", "Paget: enlarged deformed bones, high ALP"],
        "Each has one striking sign.", "Now metabolic bone diseases."),
      st("Metabolic bone disease", "point", "Metabolic bone diseases (2)", [
        "Hyperparathyroidism: subperiosteal erosions", "Osteogenesis imperfecta: fractures, blue sclerae, deafness", "Scurvy: bone pain, bleeding gums, subperiosteal bleeding"],
        "Erosions, blue eyes and bleeding gums.", "Next."),
      st("Metabolic bone labs", "alert", "Laboratory distinctions", [
        "Rickets: Ca low or normal, PO4 low, ALP high", "Osteomalacia: Ca low or normal, PO4 low or normal, ALP high", "Primary hyperparathyroidism: Ca high, PO4 low",
        "Paget: Ca and PO4 normal, ALP high", "OI: Ca and PO4 normal, ALP variable"],
        "Calcium, phosphate and ALP tell them apart.", "Here are the laboratory distinctions."),
    ],
  },
  /* ============ PART 4 ============ */
  {
    title: "Orthopaedics revision 4: Spine, children, hand and foot, amputation",
    fileName: "ortho-revision-4-spine-paediatrics-hand.mp4",
    button: "Make part 4 video",
    stages: [
      st("Spinal disorders", "talk", "Spinal disorders (1)", [
        "Scoliosis: lateral curve with rotation", "Kyphosis: exaggerated posterior curve", "Lordosis: exaggerated lumbar curve", "Spondylolysis: pars interarticularis defect"],
        "Curves and defects.", "Now the spine."),
      st("Spinal disorders", "point", "Spinal disorders (2)", [
        "Spondylolisthesis: one vertebra slips forward", "Pott's disease: tuberculous vertebral destruction", "Prolapsed disc: back pain with radicular symptoms", "Spinal stenosis: neurogenic claudication"],
        "Slips, infection, discs and narrowing.", "More spinal conditions."),
      st("Spinal tests", "thumbs", "Special tests", [
        "Straight leg raise: lumbar root irritation", "Femoral stretch test: upper lumbar root irritation", "Adam's forward bend: scoliosis", "Neurological exam: power, sensation, reflexes"],
        "Test the roots, then the neurology.", "The special tests are these."),
      st("Cauda equina", "alert", "Cauda equina: an EMERGENCY", [
        "Saddle anaesthesia", "Urinary retention", "Faecal incontinence", "Bilateral sciatica", "Lower limb weakness", "Urgent MRI and surgical assessment"],
        "Saddle numbness and urinary retention: emergency!", "Cauda equina syndrome is an emergency. Look for these.", { newFrom: 5 }),
      st("Paediatric orthopaedics", "talk", "Paediatric orthopaedics (1)", [
        "DDH: limited abduction; Ortolani and Barlow positive", "Clubfoot (CTEV): cavus, adductus, varus, equinus", "Genu varum: bow legs", "Genu valgum: knock knees", "Blount disease: tibial varus from growth disturbance"],
        "Hips, feet and legs in children.", "Now children's orthopaedics."),
      st("Paediatric orthopaedics", "point", "Paediatric orthopaedics (2)", [
        "Perthes: femoral head avascular necrosis", "SCFE: teenager, hip or knee pain, leg turned out", "Osgood-Schlatter: painful tibial tubercle",
        "Septic arthritis: hot, painful, stiff joint", "Osteogenesis imperfecta: fractures, blue sclerae"],
        "An adolescent with knee pain? Check the hip!", "More paediatric conditions."),
      st("Clubfoot", "thumbs", "Clubfoot (CTEV): CAVE", [
        "C: Cavus", "A: Adductus", "V: Varus", "E: Equinus"],
        "CAVE helps you remember CTEV.", "",
        { narr: "The mnemonic for clubfoot, or C T E V, is CAVE. C, cavus. A, adductus. V, varus. And E, equinus." }),
      st("Hand conditions", "talk", "Hand conditions", [
        "Carpal tunnel: median nerve; night paraesthesia", "Dupuytren: ring and little finger flexion contracture", "Trigger finger: finger locks", "De Quervain: radial wrist pain; Finkelstein positive", "Ganglion: benign cyst around the wrist"],
        "Nerve, tendon and cyst problems.", "Now the hand."),
      st("Foot conditions", "point", "Foot conditions", [
        "Hallux valgus: great toe deviates laterally", "Hallux varus: great toe deviates medially", "Hammer toe: P I P flexion", "Claw toe: MTP hyperextension, IP flexion", "Plantar fasciitis: heel pain on first steps"],
        "Toes and heels.", "And the foot."),
      st("Amputation", "talk", "Amputation and prosthetics (1)", [
        "Indications: trauma, peripheral vascular disease, malignancy, severe infection", "Types: above-knee, below-knee, upper limb",
        "Complications: infection, stump neuroma, phantom limb pain, contractures"],
        "Why, which and what can go wrong.", "Finally in this part, amputation."),
      st("Amputation", "thumbs", "Amputation and prosthetics (2)", [
        "Rehabilitation: stump care, physiotherapy, prosthesis", "Pearl: below-knee keeps the knee, so rehabilitation is better"],
        "Keep the knee if you can.", "", { newFrom: 1, narr: "Rehabilitation includes stump care, physiotherapy and prosthetic fitting. Important clinical pearl: below-knee amputation generally preserves the knee joint, which improves functional rehabilitation compared with above-knee amputation." }),
    ],
  },
  /* ============ PART 5 ============ */
  {
    title: "Orthopaedics revision 5: Emergencies, investigations and exam pearls",
    fileName: "ortho-revision-5-emergencies-pearls.mp4",
    button: "Make part 5 video",
    stages: [
      st("Orthopaedic emergencies", "alert", "Orthopaedic emergencies (1)", [
        "Compartment syndrome: muscle and nerve ischaemia", "Open fracture: infection and soft-tissue damage", "Fat embolism: respiratory and neurological compromise"],
        "Know why each one is dangerous.", "These are the orthopaedic emergencies you must know."),
      st("Orthopaedic emergencies", "alert", "Orthopaedic emergencies (2)", [
        "Septic arthritis: rapid cartilage destruction", "Hip dislocation: avascular necrosis", "Pelvic fracture: massive haemorrhage"],
        "Time is tissue!", "More."),
      st("Orthopaedic emergencies", "alert", "Orthopaedic emergencies (3)", [
        "Cauda equina: permanent nerve and bladder damage", "Spinal cord compression: permanent deficit", "Necrotising fasciitis: rapidly spreading tissue destruction"],
        "Act fast on all of these!", "And the last three."),
      st("High-yield investigations", "thumbs", "High-yield investigations (1)", [
        "X-ray: fractures, dislocations, bone lesions", "CT: complex fractures, bony anatomy", "MRI: ligaments, discs, marrow, tumours, occult fractures"],
        "Pick the test that answers the question.", "Now the high-yield investigations."),
      st("High-yield investigations", "point", "High-yield investigations (2)", [
        "DEXA: bone mineral density", "Ultrasound: effusions, tendons, infant hips", "ESR and CRP: inflammation and infection"],
        "Scan, measure, then check the markers.", "Next."),
      st("High-yield investigations", "point", "High-yield investigations (3)", [
        "FBC: anaemia, infection, blood loss", "Calcium, phosphate, ALP: metabolic bone disease", "Joint aspiration: septic or crystal arthritis"],
        "Aspirate the joint!", "More."),
      st("High-yield investigations", "point", "High-yield investigations (4)", [
        "Bone biopsy: tumours and osteomyelitis", "Nerve conduction studies: nerve compression", "Doppler ultrasound: DVT, vascular assessment"],
        "Biopsy the bone, test the nerve, scan the vein.", "And the last three."),
      st("Exam pearls", "thumbs", "Exam pearls (1)", [
        "Dinner-fork deformity: Colles' fracture", "Snuffbox tenderness: scaphoid fracture", "Sunburst: osteosarcoma", "Onion-skin: Ewing sarcoma", "Soap-bubble: giant cell tumour"],
        "Now your exam pearls. Never forget these!", "Now the examination pearls you must never forget.", { recap: true }),
      st("Exam pearls", "thumbs", "Exam pearls (2)", [
        "Night pain relieved by NSAIDs: osteoid osteoma", "Sequestrum: dead bone", "Involucrum: new bone around dead bone", "Pain on passive stretch: compartment syndrome", "Petechial rash after long-bone fracture: fat embolism"],
        "Sign, then diagnosis.", "", { recap: true }),
      st("Exam pearls", "thumbs", "Exam pearls (3)", [
        "Gibbus: Pott's disease", "Blue sclerae: osteogenesis imperfecta", "Vertebra slips forward: spondylolisthesis", "Pars defect: spondylolysis", "Reverse dinner-fork: Smith's fracture"],
        "Nearly there!", "", { recap: true }),
      st("Exam pearls", "smile", "Exam pearls (4)", [
        "Flexed, adducted, internally rotated: posterior hip dislocation", "Flexed, abducted, externally rotated: anterior hip dislocation", "Painful restricted hip in an adolescent: think SCFE",
        "Bow legs in a child: think rickets and Blount disease"],
        "You can do this! See, recognise, defend.", "",
        { recap: true, narr: "Flexion, adduction and internal rotation means posterior hip dislocation. Flexion, abduction and external rotation means anterior hip dislocation. A painful restricted hip in an adolescent: think S C F E. Bow legs in a child: think rickets and Blount disease. Thank you for learning with Faith and Focus Academy. The goal is for you to see a patient, recognise the condition, defend your diagnosis, request the right investigations and explain the management with confidence. You can do this!" }),
    ],
  },
];
