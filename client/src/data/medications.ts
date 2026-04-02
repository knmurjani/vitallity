export interface Medication {
  category: string;
  genericName: string;
  brandNames: string[];
  searchTerms: string;
}

export const medications: Medication[] = [
  // DIABETES
  { category: "Diabetes", genericName: "Metformin", brandNames: ["Glycomet", "Glucophage"], searchTerms: "metformin glycomet glucophage diabetes" },
  { category: "Diabetes", genericName: "Glimepiride", brandNames: ["Amaryl", "Glimstar"], searchTerms: "glimepiride amaryl glimstar diabetes" },
  { category: "Diabetes", genericName: "Sitagliptin", brandNames: ["Januvia", "Istavel"], searchTerms: "sitagliptin januvia istavel diabetes" },
  { category: "Diabetes", genericName: "Vildagliptin", brandNames: ["Galvus", "Jalra"], searchTerms: "vildagliptin galvus jalra diabetes" },
  { category: "Diabetes", genericName: "Empagliflozin", brandNames: ["Jardiance"], searchTerms: "empagliflozin jardiance diabetes" },
  { category: "Diabetes", genericName: "Dapagliflozin", brandNames: ["Forxiga", "Oxra"], searchTerms: "dapagliflozin forxiga oxra diabetes" },
  { category: "Diabetes", genericName: "Pioglitazone", brandNames: ["Pioz", "Actos"], searchTerms: "pioglitazone pioz actos diabetes" },
  { category: "Diabetes", genericName: "Gliclazide", brandNames: ["Diamicron", "Glizid"], searchTerms: "gliclazide diamicron glizid diabetes" },
  { category: "Diabetes", genericName: "Insulin Glargine", brandNames: ["Lantus", "Basalog"], searchTerms: "insulin glargine lantus basalog diabetes" },
  { category: "Diabetes", genericName: "Insulin Aspart", brandNames: ["NovoRapid"], searchTerms: "insulin aspart novorapid diabetes" },
  { category: "Diabetes", genericName: "Insulin Lispro", brandNames: ["Humalog"], searchTerms: "insulin lispro humalog diabetes" },
  { category: "Diabetes", genericName: "Teneligliptin", brandNames: ["Tenali", "Tenepure"], searchTerms: "teneligliptin tenali tenepure diabetes" },

  // BP/HEART
  { category: "BP/Heart", genericName: "Amlodipine", brandNames: ["Amlong", "Norvasc"], searchTerms: "amlodipine amlong norvasc bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Telmisartan", brandNames: ["Telma", "Micardis"], searchTerms: "telmisartan telma micardis bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Losartan", brandNames: ["Losacar", "Cozaar"], searchTerms: "losartan losacar cozaar bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Olmesartan", brandNames: ["Olmy", "Benicar"], searchTerms: "olmesartan olmy benicar bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Ramipril", brandNames: ["Cardace", "Altace"], searchTerms: "ramipril cardace altace bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Enalapril", brandNames: ["Envas"], searchTerms: "enalapril envas bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Metoprolol", brandNames: ["Betaloc", "Lopressor"], searchTerms: "metoprolol betaloc lopressor bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Atenolol", brandNames: ["Aten", "Tenormin"], searchTerms: "atenolol aten tenormin bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Nebivolol", brandNames: ["Nebicard", "Bystolic"], searchTerms: "nebivolol nebicard bystolic bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Cilnidipine", brandNames: ["Cilacar"], searchTerms: "cilnidipine cilacar bp heart blood pressure" },
  { category: "BP/Heart", genericName: "Hydrochlorothiazide", brandNames: ["Aquazide"], searchTerms: "hydrochlorothiazide aquazide bp heart blood pressure diuretic" },
  { category: "BP/Heart", genericName: "Furosemide", brandNames: ["Lasix"], searchTerms: "furosemide lasix bp heart diuretic" },
  { category: "BP/Heart", genericName: "Aspirin", brandNames: ["Ecosprin", "Disprin"], searchTerms: "aspirin ecosprin disprin bp heart blood thinner" },
  { category: "BP/Heart", genericName: "Clopidogrel", brandNames: ["Clavix", "Plavix"], searchTerms: "clopidogrel clavix plavix bp heart blood thinner" },
  { category: "BP/Heart", genericName: "Atorvastatin", brandNames: ["Atorva", "Lipitor"], searchTerms: "atorvastatin atorva lipitor cholesterol statin" },
  { category: "BP/Heart", genericName: "Rosuvastatin", brandNames: ["Rosuvas", "Crestor"], searchTerms: "rosuvastatin rosuvas crestor cholesterol statin" },
  { category: "BP/Heart", genericName: "Warfarin", brandNames: ["Warf", "Coumadin"], searchTerms: "warfarin warf coumadin blood thinner" },
  { category: "BP/Heart", genericName: "Rivaroxaban", brandNames: ["Xarelto"], searchTerms: "rivaroxaban xarelto blood thinner" },

  // THYROID
  { category: "Thyroid", genericName: "Levothyroxine", brandNames: ["Thyronorm", "Eltroxin", "Thyrox"], searchTerms: "levothyroxine thyronorm eltroxin thyrox thyroid" },
  { category: "Thyroid", genericName: "Carbimazole", brandNames: ["Neo-Mercazole"], searchTerms: "carbimazole neo-mercazole thyroid" },

  // PAIN
  { category: "Pain", genericName: "Paracetamol", brandNames: ["Crocin", "Dolo 650", "Calpol"], searchTerms: "paracetamol crocin dolo 650 calpol pain fever" },
  { category: "Pain", genericName: "Ibuprofen", brandNames: ["Brufen", "Advil"], searchTerms: "ibuprofen brufen advil pain anti-inflammatory nsaid" },
  { category: "Pain", genericName: "Diclofenac", brandNames: ["Voveran", "Voltaren"], searchTerms: "diclofenac voveran voltaren pain anti-inflammatory nsaid" },
  { category: "Pain", genericName: "Aceclofenac", brandNames: ["Zerodol", "Hifenac"], searchTerms: "aceclofenac zerodol hifenac pain anti-inflammatory" },
  { category: "Pain", genericName: "Naproxen", brandNames: ["Naprosyn"], searchTerms: "naproxen naprosyn pain anti-inflammatory nsaid" },
  { category: "Pain", genericName: "Etoricoxib", brandNames: ["Nucoxia"], searchTerms: "etoricoxib nucoxia pain anti-inflammatory" },
  { category: "Pain", genericName: "Piroxicam", brandNames: ["Dolonex"], searchTerms: "piroxicam dolonex pain anti-inflammatory" },
  { category: "Pain", genericName: "Tramadol", brandNames: ["Ultracet"], searchTerms: "tramadol ultracet pain opioid" },
  { category: "Pain", genericName: "Pregabalin", brandNames: ["Lyrica", "Pregastar", "Pregalin"], searchTerms: "pregabalin lyrica pregastar pregalin nerve pain neuropathic" },
  { category: "Pain", genericName: "Gabapentin", brandNames: ["Gabapin", "Neurontin"], searchTerms: "gabapentin gabapin neurontin nerve pain neuropathic" },
  { category: "Pain", genericName: "Methyl Prednisolone", brandNames: ["Medrol"], searchTerms: "methyl prednisolone medrol steroid pain inflammation" },
  { category: "Pain", genericName: "Thiocolchicoside", brandNames: ["Myoril"], searchTerms: "thiocolchicoside myoril muscle relaxant pain" },

  // MIGRAINE
  { category: "Migraine", genericName: "Sumatriptan", brandNames: ["Suminat", "Imitrex"], searchTerms: "sumatriptan suminat imitrex migraine headache" },
  { category: "Migraine", genericName: "Rizatriptan", brandNames: ["Rizora", "Maxalt"], searchTerms: "rizatriptan rizora maxalt migraine headache" },
  { category: "Migraine", genericName: "Propranolol", brandNames: ["Ciplar", "Inderal"], searchTerms: "propranolol ciplar inderal migraine prevention" },
  { category: "Migraine", genericName: "Topiramate", brandNames: ["Topamac"], searchTerms: "topiramate topamac migraine prevention" },
  { category: "Migraine", genericName: "Flunarizine", brandNames: ["Flunarin", "Sibelium"], searchTerms: "flunarizine flunarin sibelium migraine prevention" },

  // GASTRO
  { category: "Gastro", genericName: "Pantoprazole", brandNames: ["Pan", "Pantocid"], searchTerms: "pantoprazole pan pantocid acidity gastro ppi" },
  { category: "Gastro", genericName: "Omeprazole", brandNames: ["Omez", "Prilosec"], searchTerms: "omeprazole omez prilosec acidity gastro ppi" },
  { category: "Gastro", genericName: "Rabeprazole", brandNames: ["Razo", "Rablet"], searchTerms: "rabeprazole razo rablet acidity gastro ppi" },
  { category: "Gastro", genericName: "Esomeprazole", brandNames: ["Nexpro", "Nexium"], searchTerms: "esomeprazole nexpro nexium acidity gastro ppi" },
  { category: "Gastro", genericName: "Domperidone", brandNames: ["Domstal"], searchTerms: "domperidone domstal nausea gastro" },
  { category: "Gastro", genericName: "Ranitidine", brandNames: ["Zinetac"], searchTerms: "ranitidine zinetac acidity gastro h2 blocker" },
  { category: "Gastro", genericName: "Sucralfate", brandNames: ["Sucrafil"], searchTerms: "sucralfate sucrafil ulcer gastro" },
  { category: "Gastro", genericName: "Ondansetron", brandNames: ["Emeset"], searchTerms: "ondansetron emeset nausea vomiting gastro" },

  // MENTAL HEALTH
  { category: "Mental Health", genericName: "Fluoxetine", brandNames: ["Fludac", "Prozac"], searchTerms: "fluoxetine fludac prozac depression ssri mental health" },
  { category: "Mental Health", genericName: "Sertraline", brandNames: ["Daxid", "Zoloft"], searchTerms: "sertraline daxid zoloft depression anxiety ssri mental health" },
  { category: "Mental Health", genericName: "Escitalopram", brandNames: ["Nexito", "Lexapro"], searchTerms: "escitalopram nexito lexapro depression anxiety ssri mental health" },
  { category: "Mental Health", genericName: "Paroxetine", brandNames: ["Paxidep"], searchTerms: "paroxetine paxidep depression anxiety ssri mental health" },
  { category: "Mental Health", genericName: "Venlafaxine", brandNames: ["Venlor", "Effexor"], searchTerms: "venlafaxine venlor effexor depression snri mental health" },
  { category: "Mental Health", genericName: "Duloxetine", brandNames: ["Duzela", "Cymbalta"], searchTerms: "duloxetine duzela cymbalta depression snri pain mental health" },
  { category: "Mental Health", genericName: "Amitriptyline", brandNames: ["Tryptomer"], searchTerms: "amitriptyline tryptomer depression tca mental health" },
  { category: "Mental Health", genericName: "Clonazepam", brandNames: ["Clonotril", "Klonopin"], searchTerms: "clonazepam clonotril klonopin anxiety benzo mental health" },
  { category: "Mental Health", genericName: "Alprazolam", brandNames: ["Alprax", "Xanax"], searchTerms: "alprazolam alprax xanax anxiety benzo mental health" },
  { category: "Mental Health", genericName: "Buspirone", brandNames: ["Buspin"], searchTerms: "buspirone buspin anxiety mental health" },
  { category: "Mental Health", genericName: "Mirtazapine", brandNames: ["Mirtaz"], searchTerms: "mirtazapine mirtaz depression sleep mental health" },

  // ALLERGY/ASTHMA
  { category: "Allergy/Asthma", genericName: "Cetirizine", brandNames: ["Cetzine", "Zyrtec"], searchTerms: "cetirizine cetzine zyrtec allergy antihistamine" },
  { category: "Allergy/Asthma", genericName: "Fexofenadine", brandNames: ["Allegra"], searchTerms: "fexofenadine allegra allergy antihistamine" },
  { category: "Allergy/Asthma", genericName: "Levocetirizine", brandNames: ["Levocet"], searchTerms: "levocetirizine levocet allergy antihistamine" },
  { category: "Allergy/Asthma", genericName: "Montelukast", brandNames: ["Montair", "Singulair"], searchTerms: "montelukast montair singulair asthma allergy" },
  { category: "Allergy/Asthma", genericName: "Salbutamol", brandNames: ["Asthalin", "Ventolin"], searchTerms: "salbutamol asthalin ventolin asthma inhaler bronchodilator" },
  { category: "Allergy/Asthma", genericName: "Budesonide", brandNames: ["Budecort"], searchTerms: "budesonide budecort asthma inhaler steroid" },
  { category: "Allergy/Asthma", genericName: "Fluticasone", brandNames: ["Flohale"], searchTerms: "fluticasone flohale asthma inhaler steroid" },

  // VITAMINS
  { category: "Vitamins", genericName: "Vitamin D3", brandNames: ["D-Rise", "Calcirol", "Uprise D3"], searchTerms: "vitamin d3 d-rise calcirol uprise d3 supplement" },
  { category: "Vitamins", genericName: "Vitamin B12", brandNames: ["Methylcobalamin", "Meconerv", "Nurokind"], searchTerms: "vitamin b12 methylcobalamin meconerv nurokind supplement" },
  { category: "Vitamins", genericName: "Calcium+D3", brandNames: ["Shelcal", "Calcimax"], searchTerms: "calcium d3 shelcal calcimax supplement bones" },
  { category: "Vitamins", genericName: "Iron", brandNames: ["Autrin", "Orofer", "Ferrous Sulfate"], searchTerms: "iron autrin orofer ferrous sulfate supplement anemia" },
  { category: "Vitamins", genericName: "Folic Acid", brandNames: ["Folvite"], searchTerms: "folic acid folvite supplement" },
  { category: "Vitamins", genericName: "Omega-3", brandNames: ["Maxepa", "Mega-3"], searchTerms: "omega-3 maxepa mega-3 fish oil supplement" },
  { category: "Vitamins", genericName: "Zinc", brandNames: ["Zincovit"], searchTerms: "zinc zincovit supplement" },
  { category: "Vitamins", genericName: "Multivitamin", brandNames: ["Supradyn", "Becadexamin", "Revital"], searchTerms: "multivitamin supradyn becadexamin revital supplement" },
  { category: "Vitamins", genericName: "Probiotics", brandNames: ["Vizylac", "Sporlac", "Econorm"], searchTerms: "probiotics vizylac sporlac econorm supplement gut" },
  { category: "Vitamins", genericName: "Magnesium", brandNames: [], searchTerms: "magnesium supplement" },
  { category: "Vitamins", genericName: "Melatonin", brandNames: ["Meloset"], searchTerms: "melatonin meloset sleep supplement" },
  { category: "Vitamins", genericName: "Biotin", brandNames: ["Keraglo", "Follihair"], searchTerms: "biotin keraglo follihair hair skin supplement" },
  { category: "Vitamins", genericName: "Coenzyme Q10", brandNames: [], searchTerms: "coenzyme q10 coq10 supplement heart" },

  // PCOD
  { category: "PCOD", genericName: "Myo-Inositol", brandNames: ["Inofolic"], searchTerms: "myo-inositol inofolic pcod pcos" },
  { category: "PCOD", genericName: "OCP", brandNames: ["Novelon", "Yasmin", "Diane-35"], searchTerms: "ocp novelon yasmin diane-35 oral contraceptive pcod pcos" },
  { category: "PCOD", genericName: "Letrozole", brandNames: ["Letroz"], searchTerms: "letrozole letroz pcod pcos fertility" },
  { category: "PCOD", genericName: "Clomiphene", brandNames: ["Siphene"], searchTerms: "clomiphene siphene pcod pcos fertility" },

  // FIBROMYALGIA
  { category: "Fibromyalgia", genericName: "Milnacipran", brandNames: ["Savella"], searchTerms: "milnacipran savella fibromyalgia pain" },
  { category: "Fibromyalgia", genericName: "Cyclobenzaprine", brandNames: ["Flexeril"], searchTerms: "cyclobenzaprine flexeril fibromyalgia muscle relaxant" },
];

export function searchMedications(query: string, limit = 8): Medication[] {
  if (!query || query.length < 2) return [];
  const q = query.toLowerCase();
  return medications
    .filter(m => m.searchTerms.toLowerCase().includes(q) ||
                 m.genericName.toLowerCase().includes(q) ||
                 m.brandNames.some(b => b.toLowerCase().includes(q)))
    .slice(0, limit);
}
