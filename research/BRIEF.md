# Brief: hackathon "Fabryka PIAST AI", Poznań, 19–20 Dec 2026

Everything below is what the team knows as of 19 Dec, about 18:00. Work ends 20 Dec at 14:00. Eight teams. The pitch is about 5 minutes with a live demo. **The jury does not collect code**: they judge the pitch, the demo and the idea. The team's goal is to win.

## Who judges and what they said (opening session transcript)
Full transcript (Polish, automatic, noisy): `/Users/ptq-22/Downloads/hack-put-pcss/Transkrypcja_2026-12-19.txt`. Rules PDF: `/Users/ptq-22/Downloads/hack-put-pcss/Regulamin_Hackathon_PIAST_AI.pdf - Chmura Pracownicza PP.pdf`.

Scoring criteria: usefulness for the city 30, use of data and quality of analysis 25, feasibility 20, innovation 15, development potential 10.

- **City of Poznań, Wydział Rozwoju Miasta i Współpracy Międzynarodowej** (they run badam.poznan.pl, the city's analysis portal):
  - "Trochę mi brakuje już takiej świeżości w tym, co robimy" — they want a fresh way of looking at the city and want teams to show their own individuality.
  - Decisions are made from statistics AND from quality-of-life surveys ("badań i rozmów z mieszkańcami"). Resident preference data is not online; teams may use well-founded estimates ("szacunek musi mieć solidne podstawy").
  - Population: 534k (GUS), 509k (GUS experimental), **over 700k present in the day** (mobile-phone data); almost half of the agglomeration commutes in. They explicitly said to keep commuters in mind for e-scooter and e-bike safety.
  - They showed simple counts of collisions, accidents, injured cyclists and e-scooter users, and said: "to są proste analizy... nic odkrywczego z tego nie wyciągnęliśmy". They want it related to **social groups, places, maybe response time**. "Cokolwiek innego będzie dla nas niezwykle istotne."
  - **Key quote:** "sytuacja nie jest aż tak bardzo dramatyczna, ale odbiór społeczny... jest niezwykle gorący". Few deaths, but people talk about it a lot; older people are afraid to go for a walk for fear of being hit, "chociaż prawdopodobieństwo tego nie jest aż tak duże".
  - The city must act within the law: "nie wszystko, co wydawałoby się racjonalne, jest możliwe".
  - Said twice: they want teams to "utkać narrację, którą miasto wykorzysta".
  - "Problem związany z hulajnogami czy też z rowerami elektrycznymi jest dla nas bardzo, bardzo ważny." They recommended GUS BDL as "mega pomocny".
- **Poznań City Lab / Biuro Cyfryzacji** (open data platform poznan.pl/opendata, GeoPoz WMS/WFS, Hop&Go points), plus Capgemini, Collegium Da Vinci and two startup founders as mentors.
- **WCMC (Wielkopolskie Centrum Medycyny Cyfrowej, medical university)**: provided the data. The city had asked them earlier for e-scooter and e-bike accident data. They deliberately gave free-text notes ("najnudniejsze dane... ściana tekstu"), synthetic but with realistic distributions. They hinted that naive (regex-like) approaches will struggle, and stressed understanding medical context.
- **PCSS (supercomputing centre)**: gave each team 150M tokens on their model hub. They recommend the Polish model Bielik and want teams to **compare it with other models**; they will report how many tokens each team used and the jury may judge **expected running cost**. They pointed at their decision model `basal-omni` ("model bardziej decyzyjny niż LLM").

## Hard constraints
- The final solution may use only PCSS-hosted or local models (rules §3.4). Non-public data must not go to commercial LLM APIs; the provided data is synthetic, so the team may read it freely.
- City officials judge. They are not ML people.

## The provided data and what the team found in it
`/Users/ptq-22/Downloads/hackathon_dane.csv`: 9,039 synthetic emergency-department notes = 8,100 cases of bicycle and e-scooter injuries, Jan 2022 – 12 Oct 2026. Columns: case id, contact date-time, note date-time, nationality, free-text note. **No location of any kind.** Notes are templated with many phrasings; negations are frequent.

The team has read every note (2,606 by an LLM, the rest by a classifier trained on those, 92–99% agreement per field): `<lokalnie>/hackathon/out/odczyt_pelny.jsonl` (one JSON per note: vehicle, drive, role, mechanism, helmet, alcohol, head injury, loss of consciousness, hospital admission, body region, injury type, imaging, age).

Findings (8,100 cases):
- Bicycle 74%, e-scooter/scooter 26%. Electric drive stated in only 9%.
- Mechanism: fall 79.5%, struck 9.5%, collision 3.2%, unknown 7.7%. Pedestrians hit by a bike or scooter: 2.9% (236 cases; possibly a few dozen more).
- Head injury 33.6%, hospital admission 3.5%, fracture 16.5%, alcohol confirmed 0.9% (2.5% at night).
- **Missing documentation:** helmet not recorded in 72% of notes, alcohol in 81%, loss of consciousness in 47%.
- Helmet shows no difference in head injury (43.1% with vs 44.7% without); admission 3.4% vs 6.0%.
- **Children on scooters:** 37.5% of injured scooter riders are under 16, 25% under 13. Bikes: 24% under 16.
- New national law (minimum scooter age 13 from 3 Mar 2026; helmets mandatory under 16 from 3 Jun 2026): share of under-13s among injured scooter riders 25% before and 25% after; documented helmet use under 16 went from 14% to 15%. Only 4 months of data after.
- Cyclists 60+: admission 6.4%, fracture 20.5% (highest of any group). Scooter riders 60+ are 1.7% of scooter cases.
- Strong weather and season signal (hourly Open-Meteo joined): cases per day rise from about 1 below 0°C to 10–12 above 30°C; rain lowers them. A forecast from weather only slightly beats the monthly mean.
- A regex-only profile gave badly wrong numbers (e.g. "alcohol 34%") because of negations.
- Because the data is synthetic, findings describe the generator, not necessarily Poznań.

## Other data the team already has (all real, all public)
- **Police crash database SEWIK, Poznań extract** with exact GPS: `.../hackathon/dane_publiczne/sewik_poznan_rower_hulajnoga.json`, 2,641 bike or scooter events 2018–2024 (about 420–470 per year, about 160 injured riders per year, about 85% involve a motor vehicle; only 10 of 273 scooter riders are under 16). All Poznań road events 2018–2024 (56,871) in `sewik_poznan.json`. Vehicle code for scooters was inferred, licence of the dump not checked.
  - Contrast: police see roughly 160 injured riders a year, mostly car collisions; the hospital data has 1,350–1,760 cases a year, mostly solo falls and many children.
- City layers (GeoPoz WFS): bike network with surface (5,291 segments), Tempo 30 zones, 42 district polygons with population, 500 m population grid; 270 Hop&Go scooter parking points; 124,846 Smart City citizen reports with coordinates (categories only, no free text; nothing about scooters); roadworks, events, parking meters; ZTM timetables (GTFS); OpenStreetMap (schools, bars, cycleways). GUS BDL for Poznań (age structure city-level only). Hourly weather.
- Not available: age structure per district, Straż Miejska data, police threat map export, scooter operator data, bike counter history, ambulance data below voivodeship level.
- Research notes in `.../hackathon/research/`: `pytania_urzedu.md` (real questions councillors asked; e.g. on 3 Sep 2026 a councillor said the real scale of the scooter problem is unknown; what the city can and cannot regulate), `prior_art.md` (similar tools, published effect sizes for interventions, credibility patterns), `hackathony.md` (what other hackathon teams typically build and what won), `dane_inwentarz.md` (data inventory).

## Assets the team owns from earlier projects
1. **AskTheLemurs** (`/Users/ptq-22/code/askthelemurs`, read its README.md and docs/CONTEXT.md): built at HackYeah 2026 for Kraków. A synthetic population (50k people, built only from public GUS census data) answers questions about city decisions and events through a **decision model** (TypeSafe "Jev": given a JSON state and typed yes/no, scale or choice questions it returns calibrated probabilities), shown on a live map of dots with district cards; validated against a real poll (59% vs 61%). Web app: Next.js + deck.gl, FastAPI. The PCSS decision model `basal-omni` has the same call shape; a test today on three Poznań personas worked (about 50 ms and 640 tokens per person; a 74-year-old pensioner supported a night ban and speed cap on shared scooters at 95%, a 15-year-old pupil at 25%, a 34-year-old scooter user at 13%). Asking the whole city costs under 1M tokens via about 1,400 archetypes. Porting to Poznań (GUS grid, districts, swapping models to PCSS) is feasible but is real work; nothing is ported yet.
2. **DAS moving objects** (`/Users/ptq-22/code/das-moving-objects`): a university computer-vision project that detects vehicle trajectories and speeds from a fibre-optic cable (distributed acoustic sensing) along ul. Jana Pawła II in Poznań. One day of recordings, cars only, recordings not on this machine. The team lead says it can be a talking point without new work.
3. **junction-astra** (`/Users/ptq-22/code/junction-astra`): an earlier hackathon project (Finland) with a choropleth map and decision models; reusable UI patterns.
4. A first mock-up from today (map + three steps "reads / sees / predicts"), which the team lead found unconvincing.

## Concepts discussed so far and the team lead's reactions
- "ED as a city sensor" (read notes → map → forecast): "I don't see it".
- "Ask the ED" chatbot: "not complicated enough, no wow".
- "Decision test range" (toggle a city measure, see which cases it reaches): no reaction.
- "What the police don't see" (hospital vs police data) + a recording standard for the ED: felt too simple.
- "Ask Poznań: fear vs harm" (synthetic residents say who is afraid and who supports a measure; hospital and police data show who is actually hurt; generated narrative per group): current front-runner, not yet agreed. Lead's worries: are we over-focused on scooters; it must be original; previous ideas sounded too simple; it must have the wow of the Kraków map.
- The lead wants to combine: the Kraków engine, today's analysis, Poznań open data, and possibly the fibre project as a story element. Theme in the lead's words: "AI for safer city".

## What other teams will probably build
Extraction of fields from the notes with an LLM, a heatmap or dashboard, a chatbot over the data, a risk forecast.
