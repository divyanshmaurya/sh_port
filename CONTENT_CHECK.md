# Content check

Every factual statement on the site, where it appears, and which part of the brief it came
from. Source labels refer to the headings of the original brief: **Who he is**, **Contact**,
**Summary**, **Education**, **Patent**, **Experience**, **Projects**, **Skills**,
**Achievements & Certifications**, and **Pages / sections** (layout instructions).
All text lives in `content.json`; the key is given for each item.

Nothing on the site goes beyond these sources. Deliberately **left out**: the phone number
(brief: do not publish), "Fall 2027" (in *Who he is*, not in the content list), anything
about NYU, and any wording implying the patent is granted.

## Hero (`person`, `hero`)

| Fact on the site | Source |
|---|---|
| Name "Sheshansh Maurya" | Who he is |
| "Associate Software Engineer · AI + IoT" | Pages / sections → Hero (exact line) |
| Location "Kota, India" | Pages / sections → Hero; Experience (Deep AI Minds, Kota, India) |
| Email button → sheshanshmaurya1@gmail.com | Contact |
| LinkedIn button → https://www.linkedin.com/in/sheshansh-maurya/ | Contact |
| Resume (PDF) button → `/docs/Resume_Sheshansh_Maurya.pdf` | Files I am giving you |
| Photo (only when supplied) | Files I am giving you |

## About (`about`)

| Fact on the site | Source |
|---|---|
| Paragraph 1: "Associate Software Engineer at Deep AI Minds and B.Tech (Data Science and Engineering) graduate, co-inventor of a published Indian patent application for an AI-driven IoT system that monitors electricity and water at the appliance level and runs its anomaly detection offline on the edge." | Summary, sentence 1 (verbatim) |
| Paragraph 2: "Ships production software (Python/FastAPI, an LLM-backed RAG assistant, OAuth 2.0, REST APIs behind nginx) and builds ML models for sensor data and text. Looking to pursue higher studies through a Master's in Computer Science, focusing on the intersection of AI and IoT: edge-level machine learning and multimodal sensor analytics." | Summary, sentences 2–3 (verbatim) |
| Manipal University Jaipur · Jaipur, India · 2022–2026 | Education |
| Bachelor of Technology, Data Science and Engineering | Education |
| Coursework: Data Structures & Algorithms, Operating Systems, DBMS, Machine Learning, Deep Learning, AI, Parallel Programming | Education |

## Patent (`patent`)

| Fact on the site | Source |
|---|---|
| Badge "Published patent application" | Patent ("Describe it as a published patent application") |
| Title "A Dual-Modality IoT System for Real-Time Electricity and Water Monitoring with AI-Driven Conservation and Behavioral Feedback" | Patent → Title |
| Indian Patent Application No. 202511133374 A | Patent |
| Co-inventor | Patent |
| Applicant: Manipal University Jaipur | Patent |
| Filed 30 December 2025 | Patent |
| Published 6 February 2026 (The Patent Office Journal No. 06/2026) | Patent |
| Bullet 1 (sensors ACS712 / SCT-013, ZMPT101B, DS18B20; YF-S201, HC-SR04; ESP32 / ESP8266 node; data-collection flow) | Patent → Bullets 1 (verbatim) |
| Bullet 2 (dual-modality AI engine, ESP32 / Raspberry Pi edge unit, offline-capable) | Patent → Bullets 2 (verbatim) |
| Bullet 3 ("Project Split Bill" dashboard, HTML prototype) | Patent → Bullets 3 (verbatim) |
| Bullet 4 (BOM about INR 1,800 per pilot household, INR 1,000–1,200 at volume; relay control; Modbus/RS485) | Patent → Bullets 4 (verbatim) |
| Bullet 5 (top 20 of 200+ teams, MUJ Ideathon, Pre-Incubation Letter) | Patent → Bullets 5 (verbatim) |
| Link "Publication record (Patent Office Journal No. 06/2026, PDF)" → `/docs/Patent_Publication_202511133374.pdf` | Pages / sections → Patent; Files I am giving you |
| "View on IP India" (placeholder until URL supplied) | Pages / sections → Patent |

### System diagram labels (`patent.diagram`)

| Label | Source |
|---|---|
| Electricity sensors — Current, voltage, temperature — ACS712 / SCT-013, ZMPT101B, DS18B20 | Patent → Bullet 1 |
| Water sensors — Flow, level, leakage — YF-S201, HC-SR04 | Patent → Bullet 1 |
| "wireless" (sensors → node) | Patent → Bullet 1 ("reporting wirelessly") |
| ESP32 / ESP8266 — Microcontroller node — data collection | Patent → Bullet 1 |
| Edge AI — ESP32 / Raspberry Pi — dual-modality anomaly detection, offline-capable | Patent → Bullet 2 |
| Dashboard — Project Split Bill — per-appliance usage, estimated bill, nudges | Patent → Bullet 3 |
| Arrow order: sensors → ESP32 node → edge AI → dashboard | Images ("sensors → ESP32 node → edge AI → dashboard") |

## Experience (`experience`)

| Fact on the site | Source |
|---|---|
| Deep AI Minds · deepaiminds.com (linked) · Kota, India | Experience |
| Associate Software Engineer · June 2026–Present | Experience |
| Bullet 1 (learning platform; Python, FastAPI, Jinja2, Bootstrap 5, vanilla JS; 40+ routes; learner dashboard) | Experience → Bullet 1 (verbatim) |
| Bullet 2 (conversational assistant; LLM API, RAG, intent routing, XSS-safe Markdown) | Experience → Bullet 2 (verbatim) |
| Bullet 3 (Google OAuth 2.0 / OIDC; JSON REST endpoints; request-ID tracing) | Experience → Bullet 3 (verbatim) |
| Bullet 4 (Research Lab; 6+ technical posts) | Experience → Bullet 4 (verbatim) |

## Projects (`projects`)

| Fact on the site | Source |
|---|---|
| Content-Based Instant Music Recommendation System | Projects |
| Industrial Training, DS4170 · February 2025–May 2025 | Projects |
| Bullet 1 (Spotify Million Song Dataset, 57,650 tracks, 10,000-song sample, cold-start) | Projects → Bullet 1 (verbatim) |
| Bullet 2 (NLTK, scikit-learn, TF-IDF 5,000 features, cosine-similarity matrix) | Projects → Bullet 2 (verbatim) |
| Bullet 3 (validation; next steps: hybrid CF, BERT mood detection, Spotify-API front end) | Projects → Bullet 3 (verbatim) |

## Skills (`skills`)

| Group | Items | Source |
|---|---|---|
| AI & IoT | edge-level ML, multimodal sensor analytics, anomaly detection, ESP32 / ESP8266, Raspberry Pi, flow and current sensors | Skills |
| AI/ML | scikit-learn, NLTK, pandas, NumPy, TF-IDF, cosine similarity, LLM APIs, Retrieval-Augmented Generation (RAG) | Skills |
| Languages & Databases | Python, C/C++, JavaScript, SQL, HTML, CSS, MySQL, MongoDB | Skills |
| Web & Backend | FastAPI, Jinja2, REST/JSON APIs, Google OAuth 2.0 / OIDC, Bootstrap 5, nginx, Ubuntu Linux | Skills |
| CS Fundamentals | Data Structures and Algorithms, Operating Systems, DBMS, OOP | Skills |

## Achievements & Certifications (`achievements`)

| Fact on the site | Source |
|---|---|
| National-level gold medalist in martial arts and black belt holder | Achievements & Certifications |
| First place in the Banaras Hindu University swimming competition | Achievements & Certifications |
| Top 20 of 200+ teams at the Manipal University Jaipur Ideathon; Pre-Incubation Letter for the IoT project | Achievements & Certifications |
| 6-Star HackerRank (Problem Solving) | Achievements & Certifications |
| Machine Learning, IBM (March 2024) | Achievements & Certifications |
| Python, Arizona State University (March 2024) | Achievements & Certifications |

## Footer (`footer`, `person`)

| Fact on the site | Source |
|---|---|
| sheshanshmaurya1@gmail.com, LinkedIn | Contact |
| "© Sheshansh Maurya" | Pages / sections → Footer (exact) |

## Metadata (not visible on the page)

| Item | Value | Source |
|---|---|---|
| `<title>` | Sheshansh Maurya — Associate Software Engineer · AI + IoT | Who he is; Hero role line |
| Meta / OG / Twitter description | "Sheshansh Maurya, Associate Software Engineer at Deep AI Minds and co-inventor of a published Indian patent application for an AI-driven IoT system." | Summary |
| Canonical / OG URL | https://sheshanshmaurya.com/ | Who he is (domain) |
| JSON-LD `jobTitle` | Associate Software Engineer | Experience |
| JSON-LD `affiliation` / `worksFor` | Deep AI Minds, https://deepaiminds.com | Experience |
| JSON-LD `alumniOf` | Manipal University Jaipur | Education |
| JSON-LD `address` | Kota, IN | Experience |
| JSON-LD `email`, `sameAs` | sheshanshmaurya1@gmail.com; LinkedIn URL | Contact |

## Non-factual interface text

Navigation labels, section headings, "Skip to content", "Toggle dark mode", "Education",
"Relevant coursework", "Achievements", "Certifications", "System diagram", "Selected posts"
(hidden until posts are added), "link coming soon" (placeholder only), the 404 page text,
image alt text ("Portrait of Sheshansh Maurya", "Abstract illustration of a network of
connected sensor nodes", "Abstract illustration of layered audio waveforms") and the "SM"
monogram. None of these make claims about him.
