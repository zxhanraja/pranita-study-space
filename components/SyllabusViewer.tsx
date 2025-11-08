
import React, { useState } from 'react';

const syllabusData = [
    {
        title: "PADARTHA VIGYAN AND AYURVED ITIHAS",
        content: `
<h3 class="text-xl font-bold text-brand-accent mb-4">PAPER-I: Padartha Vigyanam (100 marks)</h3>
<p class="mb-4 text-brand-text-secondary">Total teaching hours: 150 hours</p>

<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A (50 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li><strong>Ayurveda Nirupana</strong>
                <ul class="list-decimal list-inside pl-6 mt-1">
                    <li>Lakshana of Ayu, composition of Ayu.</li>
                    <li>Lakshana of Ayurveda.</li>
                    <li>Lakshana and classification of Siddhanta.</li>
                    <li>Introduction to basic principles of Ayurveda and their significance.</li>
                </ul>
            </li>
            <li><strong>Ayurveda Darshana Nirupana</strong>
                <ul class="list-decimal list-inside pl-6 mt-1">
                    <li>Philosophical background of fundamentals of Ayurveda.</li>
                    <li>Etymological derivation of the word “Darshana”. Classification and general introduction to schools of Indian Philosophy with an emphasis on: Nyaya, Vaisheshika, Sankhya and Yoga.</li>
                    <li>Ayurveda as unique and independent school of thought (philosophical individuality of Ayurveda).</li>
                    <li>Padartha: Lakshana, enumeration and classification, Bhava and Abhava padartha, Padartha according to Charaka (Karana-Padartha).</li>
                </ul>
            </li>
            <li><strong>Dravya Vigyaniyam</strong>
                <ul class="list-decimal list-inside pl-6 mt-1">
                    <li>Dravya: Lakshana, classification and enumeration.</li>
                    <li>Panchabhuta: Various theories regarding the creation (theories of Taittiriyopanishad, Nyaya-Vaisheshika, Sankhya-Yoga, Sankaracharya, Charaka and Susruta), Lakshana and qualities of each Bhoota.</li>
                    <li>Kaala: Etymological derivation, Lakshana and division / units, significance in Ayurveda.</li>
                    <li>Dik: Lakshana and division, significance in Ayurveda.</li>
                    <li>Atma:Lakshana, classification, seat, Gunas, Linga according to Charaka, the method / process of knowledge formation (atmanah jnasya pravrittih).</li>
                    <li>Purusha: as mentioned in Ayurveda Ativahikapurusha/ Sukshmasharira/ Rashipurusha/ Chikitsapurusha/ Karmapurusha/ Shaddhatvatmakapurusha.</li>
                    <li>Manas: Lakshana, synonyms, qualities, objects, functions, dual nature of mind (ubhayaatmakatvam), as a substratum of diseases, penta-elemental nature (panchabhutatmakatvam).</li>
                    <li>Role of Panchamahabhuta and Triguna in Dehaprakriti and Manasaprakriti respectively.</li>
                    <li>Tamas as the tenth Dravya.</li>
                    <li>Practical study/application in Ayurveda.</li>
                </ul>
            </li>
        </ul>
    </div>

    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B (50 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li><strong>Gunavigyaniyam:</strong> Etymological derivation, classification and enumeration according to Nyaya-Vaisheshika and Charaka, Artha, Gurvadiguna, Paradiguna, Adhyatmaguna. Lakshana and classification of all the 41 gunas. Practical / clinical application in Ayurveda.</li>
            <li><strong>Karma Vigyaniyam:</strong> Lakshana, classification in Nyaya. Description according to Ayurveda. Practical study/ application in Ayurveda.</li>
            <li><strong>Samanya Vigyaniyam:</strong> Lakshana, classification. Practical study/ application with reference to Dravya, Guna and Karma.</li>
            <li><strong>Vishesha Vigyaniyam:</strong> Lakshana, classification. Practical study/ application with reference to Dravya, Guna and Karma. Significance of the statement “Pravrittirubhayasya tu".</li>
            <li><strong>Samavaya Vigyaniyam:</strong> Lakshana. Practical study /clinical application in Ayurveda.</li>
            <li><strong>Abhava Vigyaniyam:</strong> Lakshana, classification. Clinical significances in Ayurveda.</li>
        </ul>
    </div>
</div>

<h3 class="text-xl font-bold text-brand-accent mt-8 mb-4">PAPER II: Padartha Vigyan and Ayurveda Itihas (100 marks)</h3>
<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A - Pramana/ Pariksha- Vigyaniyam (75 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li><strong>Pariksha:</strong> Definition, significance, necessity and use of Pariksha. Definition of Prama, Prameya, Pramata, Pramana. Significance and importance of Pramana, Enumeration of Pramana according to different schools of philosophy. Four types of methods for examination in Ayurveda (Chaturvidha-Parikshavidhi), Pramana in Ayurveda. Subsudation of different Pramanas under three Pramanas. Practical application of methods of examination (Parikshavidhi) in treatment (Chikitsa).</li>
            <li><strong>Aptopdesha Pariksha/ Pramana:</strong> Lakshana of Aptopadesha, Lakshana of Apta. Lakshana of Shabda, and its types. Shabdavritti-Abhidha, Lakshana, Vyanjana and Tatparyakhya. Shaktigrahahetu. Vaakya: Characteristics, Vaakyarthagyanahetu- Aakanksha, Yogyata, Sannidhi.</li>
            <li><strong>Pratyaksha Pariksha/ Pramana:</strong> Lakshana of Pratyaksha, types of Pratyaksha- Nirvikalpaka- Savikalpaka with description, description of Laukika and Alaukika types and their further classification. Indriya-prapyakaritvam, six types of Sannikarsha. Indriyanam lakshanam, classification and enumeration of Indriya. Description of Panchapanchaka, Penta-elemental nature of Indriya by Panchamahabhuta (Panchabhautikatwa of Indriya) and similarity in sources (Tulyayonitva) of Indriya. Trayodasha Karana, dominance of Antahkaran. Hindrances in direct perception (pratyaksha-anupalabdhikaaran), enhancement of direct perception (Pratyaksha) by various instruments/ equipments, necessity of other Pramanas in addition to Pratyaksha. Practical study/ application of Pratyaksha in physiological, diagnostic, therapeutics and research grounds.</li>
            <li><strong>Anumanapariksha/Pramana:</strong> Lakshana of Anumana. Introduction of Anumiti, Paramarsha, Vyapti, Hetu, Sadhya, Paksha, Drishtanta. Types of Anumana mentioned by Charaka and Nyayadarshana. Characteristic and types of Vyapti. Lakshana and types of Hetu, description of Ahetu and Hetwabhasa. Characteristic and significance of Tarka. Practical study/ application of Anumanapramana in physiological, diagnostic, therapeutics and research.</li>
            <li><strong>Yuktipariksha/ Pramana:</strong> Lakshana and discussion. Importance in Ayurveda. Practical study and utility in therapeutics and research.</li>
            <li><strong>Upamana Pramana:</strong> Lakshana. Application in therapeutics and research.</li>
            <li><strong>Karya- Karana Siddhanta (Cause and Effect Theory):</strong> Lakshana of Karya and Karana. Types of Karana. Significance of Karya and Karana in Ayurveda. Different opinions regarding the manifestation of Karya from Karana: Satkaryavada, Asatkaryavada, Parinamavada, Arambhavada, Paramanuvada, Vivartavada, Kshanabhangurvada, Swabhavavada, Pilupaka, Pitharpaka, Anekantavada, Swabhavoparamavada.</li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B - Ayurved Itihas (25 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>Etymological derivation (Vyutpatti), syntactical derivation (Niruktti) and definition of the word Itihas, necessity of knowledge of history, its significance and utility, means and method of history, historical person (Vyakti), subject (Vishaya), time period (Kaal), happening (Ghatana) and their impact on Ayurveda.</li>
            <li>Introduction to the authors of classical texts during Samhitakaal and their contribution: Atreya, Dhanwantari, Kashyapa, Agnivesha, Sushruta, Bhela, Harita, Charaka, Dridhabala, Vagbhata, Nagarjuna, Jivaka.</li>
            <li>Introduction to the commentators of classical Samhitas - Bhattaraharicchandra, Jejjata, Chakrapani, Dalhana, Nishchalakara, Vijayarakshita, Gayadas, Arunadutta, Hemadri, Gangadhara, Yogindranath Sen, Haranachandra, Indu.</li>
            <li>Introduction to the authors of compendiums (Granthasamgrahakaala) - Bhavmishra, Sharngadhara, Vrinda, Madhavakara, Shodhala, Govinda Das (Author of Bhaishajyaratnawali), Basavraja.</li>
            <li>Introduction to the authors of Modern era -Gana Nath Sen, Yamini Bhushan Rai, Shankar Dajishastri Pade, Swami Lakshmiram, Yadavji Tikramji, Dr. P. M. Mehta, Ghanekar, Damodar Sharma Gaur, Priyavrat Sharma.</li>
            <li>Globalization of Ayurveda – Expansion of Ayurveda in Misra (Egypt), Sri Lanka, Nepal other nations.</li>
            <li>Developmental activities in Ayurveda, Committees, Organizations (AYUSH, CCIM, etc.), National Institutions (NIA, IPGT&RA, etc.), Drug and Cosmetic Act.</li>
            <li>Introduction to national & international popular journals of Ayurveda.</li>
            <li>Introduction to activities of WHO in the promotion of Ayurved.</li>
        </ul>
    </div>
</div>
        `
    },
    {
        title: "SANSKRIT",
        content: `
<h3 class="text-xl font-bold text-brand-accent mb-4">THEORY - ONE PAPER - 100 marks</h3>
<p class="mb-4 text-brand-text-secondary">TEACHING HOURS - 90 hours</p>

<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A - संस्कृतव्याकरणाध्ययनम् (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>संज्ञाप्रकरणम्</li>
            <li>विभक्त्यर्थाः</li>
            <li>सन्धिप्रकरणम् (सन्धिविच्छेदः, सन्धिकरणम्)</li>
            <li>षड्लिंगप्रकरणम् (षब्दरूपाण्येव)</li>
            <li>धातुप्रकरणम् (धातुरूपाण्येव) (भ्वादिगणीय धातूनां प०च लट्लोट्लींविधिलिलकारेषु रूपाणि)</li>
            <li>वाच्यप्रयोगाः (कर्तरि कर्मणि भाववाच्यप्रयोगाः)</li>
            <li>समासप्रकरणम्</li>
            <li>प्रत्ययाः (णिच्, क्त, क्तवतु, शतृ, शानच्, तुमुन्, तव्यत्, तृच्, क्त्वा, ल्यप्, ल्युट्, अनीयर्, etc.)</li>
            <li>अनुवादः (From English / Hindi / regional language to Sanskrit, and vice-versa), Correction of sentences.</li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B - भाषाध्ययनम् (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>आयुर्वेदार्षग्रन्थाध्ययनाÿमः (Method to study Ayurvedic Texts - Sushruta Samhita, Shareera Sthanam, Chapter-4) (25 marks)</li>
            <li>वैद्यकीय-सुभाषितसाहित्यम् (अध्यायाः 1-10) (15 marks)</li>
            <li>प०चतन्त्रम्-अपरीक्षितकारकम् (क्षपणक कथातः मूर्खपण्डितकथापर्यन्तम् प०चकथाः) (10 marks)</li>
        </ul>
    </div>
</div>
        `
    },
    {
        title: "KRIYA SHARIR",
        content: `
<h3 class="text-xl font-bold text-brand-accent mb-4">PAPER-I (100 marks)</h3>
<p class="mb-4 text-brand-text-secondary">Teaching hours-180 hours</p>

<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>Conceptual study of fundamental principles of Ayurvediya Kriya Sharir (Panchamahabhuta, Tridosha, Triguna, etc.).</li>
            <li>Definition of Sharir, Kriya, Sharir Dosha, Manasa Dosha.</li>
            <li>Dosha: General description, inter-relationship with Ritu, biological rhythms.</li>
            <li>Vata Dosha: Vyutpatti, Nirukti, locations, properties, functions, types (Prana, Udana, etc.).</li>
            <li>Pitta Dosha: Vyutpatti, Nirukti, locations, properties, functions, types (Pachaka, Ranjaka, etc.).</li>
            <li>Kapha Dosha: Vyutpatti, Nirukti, locations, properties, functions, types (Bodhaka, Avalambaka, etc.).</li>
            <li>Etiological factors for Dosha Vriddhi & Kshaya.</li>
            <li>Concept of Kriyakala.</li>
            <li>Prakriti: Deha-Prakriti and Manasa-Prakriti.</li>
            <li>Ahara: Definition, classification, significance, Aharapaka.</li>
            <li>Agni: Definition, importance, classification, functions.</li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B - Modern Physiology (50 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-1 text-brand-text-secondary">
            <li>Homeostasis, Cell physiology, Membrane physiology.</li>
            <li>Resting membrane potential and action potential.</li>
            <li>Physiology of respiratory system.</li>
            <li>Physiology of Nervous System.</li>
            <li>Functional anatomy of gastro-intestinal tract, digestion, absorption.</li>
            <li>Acid-base balance, water and electrolyte balance, Vitamins & Minerals.</li>
        </ul>
    </div>
</div>

<h3 class="text-xl font-bold text-brand-accent mt-8 mb-4">PAPER-II (100 marks)</h3>
<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li><strong>Dhatu:</strong> Etymology, definition, Dhatuposhana Nyaya.</li>
            <li><strong>Rasa Dhatu:</strong> Etymology, location, properties, functions, formation, circulation.</li>
            <li><strong>Rakta Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Mamsa Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Meda Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Asthi Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Majja Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Shukra Dhatu:</strong> Etymology, properties, functions, formation.</li>
            <li><strong>Ojas:</strong> Etymology, definition, formation, location, properties, functions.</li>
            <li><strong>Upadhatu:</strong> General introduction, Stanya, Artava, Tvak.</li>
            <li><strong>Mala:</strong> Purisha, Mutra, Sveda.</li>
            <li><strong>Panchagyanendriya, Manas, Atma, Nidra.</strong></li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B - Modern Physiology (50 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-1 text-brand-text-secondary">
            <li>Haemopoetic system.</li>
            <li>Immunity.</li>
            <li>Muscle physiology.</li>
            <li>Physiology of cardio-vascular system.</li>
            <li>Adipose tissue, lipoproteins.</li>
            <li>Functions of skin, sweat glands.</li>
            <li>Physiology of reproductive systems.</li>
            <li>Physiology of Excretion.</li>
            <li>Endocrine glands.</li>
        </ul>
    </div>
</div>
        `
    },
    {
        title: "RACHANA SHARIR",
        content: `
<h3 class="text-xl font-bold text-brand-accent mb-4">PAPER-I (100 marks)</h3>
<p class="mb-4 text-brand-text-secondary">Teaching Hours-180 hours</p>

<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART A (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li><strong>Shariropkramaniya Shaarira:</strong> Definitions, shadangatvam, Mrita sharir samshodhan.</li>
            <li><strong>Paribhasha Shaarira:</strong> Kurcha, kandara, jala, asthisanghat, etc.</li>
            <li><strong>Garbha Shaarira:</strong> Definitions, fetal development, Beeja, etc.</li>
            <li><strong>Pramana Shaarira:</strong> Anguli pramana.</li>
            <li><strong>Asthi Shaarira:</strong> Vyakhya, number, types, swaroopa.</li>
            <li><strong>Sandhi Shaarira:</strong> Vyakhya, numbers, types.</li>
            <li><strong>Sira, Dhamani, Srotas Shaarira:</strong> Definitions, types, Hridaya description.</li>
            <li><strong>Peshi Shaarira:</strong> Vyakhya, structure, types, number.</li>
            <li><strong>Koshtha Evam Ashaya Shaarira:</strong> Definitions and types.</li>
            <li><strong>Kalaa Shaarira:</strong> Definition and types.</li>
            <li><strong>Uttamangiya Shaarira:</strong> Shatchakra, ida, pingala, sushumna nadi.</li>
            <li><strong>Marma Shaarira:</strong> Definition, number, location, classification.</li>
            <li><strong>Indriya Shaarira:</strong> Definition, number, importance.</li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B (50 marks)</h4>
        <ul class="list-disc list-inside pl-4 mt-2 space-y-1 text-brand-text-secondary">
            <li>Definition and branches of anatomy.</li>
            <li>Anatomical Terminologies.</li>
            <li>Embryology.</li>
            <li>Osteology.</li>
            <li>Arthrology.</li>
            <li>Cardiovascular system.</li>
            <li>Lymphatic system.</li>
            <li>Myology.</li>
        </ul>
    </div>
</div>

<h3 class="text-xl font-bold text-brand-accent mt-8 mb-4">PAPER II (100 marks)</h3>
<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">Part A (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>Respiratory System</li>
            <li>Digestive system</li>
            <li>Urinary System</li>
            <li>Reproductive system</li>
            <li>Endocrinology</li>
        </ul>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">PART B (50 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>Nervous System</li>
            <li>Sensory organs</li>
            <li>Surface and radiological anatomy</li>
        </ul>
    </div>
</div>
        `
    },
    {
        title: "MAULIK SIDDHANT AVUM ASHTANG HRIDAYA",
        content: `
<h3 class="text-xl font-bold text-brand-accent mb-4">Theory- One Paper– 100 marks</h3>
<p class="mb-4 text-brand-text-secondary">Teaching Hours -120 hours</p>

<div class="space-y-4">
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">Part A (60 marks)</h4>
        <p class="pl-4 text-brand-text-secondary">Ashtang Hridaya Sutrasthana Adhyaya 1 to 15</p>
    </div>
    <div>
        <h4 class="font-semibold text-lg text-brand-text-primary">Part B (40 marks)</h4>
        <ul class="list-decimal list-inside pl-4 mt-2 space-y-2 text-brand-text-secondary">
            <li>Ashtang Hridaya Sutrasthana Adhyaya 16 to 30</li>
            <li>Description of Ashta Prakriti</li>
            <li>Shastra Lakshan (Tantra), Tantraguna, Tantradosha, Tachitalya, Arthasraya, Kalpana</li>
        </ul>
    </div>
</div>
        `
    },
];

const SyllabusViewer: React.FC = () => {
    const [activeSubjectIndex, setActiveSubjectIndex] = useState<number | null>(0);

    const toggleSubject = (index: number) => {
        setActiveSubjectIndex(activeSubjectIndex === index ? null : index);
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-2 text-center">BAMS 1st Professional Syllabus</h1>
            <p className="text-brand-text-secondary mb-8 text-center">Central Council of Indian Medicine, New Delhi</p>

            <div className="max-w-4xl mx-auto">
                <div className="space-y-4">
                    {syllabusData.map((subject, index) => (
                        <div key={index} className="bg-brand-surface rounded-xl overflow-hidden">
                            <button
                                onClick={() => toggleSubject(index)}
                                className="w-full text-left p-5 flex justify-between items-center"
                            >
                                <h2 className="text-lg font-semibold text-brand-text-primary">{subject.title}</h2>
                                <svg
                                    className={`w-6 h-6 text-brand-text-secondary transform transition-transform ${activeSubjectIndex === index ? 'rotate-180' : ''}`}
                                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {activeSubjectIndex === index && (
                                <div
                                    className="p-6 border-t border-brand-primary animate-modal-in"
                                    dangerouslySetInnerHTML={{ __html: subject.content }}
                                >
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SyllabusViewer;
