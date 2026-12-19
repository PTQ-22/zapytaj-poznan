# Past hackathon projects on city safety, injuries and micromobility (2018–2026)

Research date: 2026-12-19. Only public pages were searched; nothing about the team or project was sent out.

**Marking:** `[PAGE]` = I opened and read the page. `[SNIPPET]` = only seen in a search-result snippet, not verified on the page (Devpost, Medium, vancouver.ca and some other sites returned HTTP 403 to my fetcher).

**Honest gaps:** I found no public recap for "Fabryka PIAST AI", HackYeah / CitiesAI / CityHack / Smogathon entries about scooters or road injuries, or any Polish city hackathon on e-scooter data. Most recaps do not state why the jury chose a winner. Where that is missing, it says so. Nothing found links hospital ED data to city data in a hackathon (only research papers do).

---

## 1. Road safety / Vision Zero / pedestrians / emergency response

| # | Hackathon (year) | Project | What it did and data joined | Won? Why (if stated) | URL | Verified |
|---|---|---|---|---|---|---|
| 1 | ITE Vision Zero Sandbox Competition (2021) | "Proactive Badgers" (WI alumni) | Near-miss data (post-encroachment time) as a proxy for crashes, plus crash energy, travel mode and crash type. Gave an economic value to each near-miss so cities can do cost-benefit. Targeted fixes for 6 Bellevue, WA intersections (signal visibility, crosswalk paint). | 1st, professional track. Jury reasoning not stated; recap stresses a modular method and a cost-benefit frame for decision-makers. | https://engineering.wisc.edu/news/near-miss-crash-data-propels-alumni-team-to-the-top-in-transportation-competition | [PAGE] |
| 2 | tinyML / Sony / City of San José "Tech for Good" pedestrian-safety hackathon (2023) | Leopard Imaging; NeurOHM; KAUST | Edge vision (Sony AITRIOS / IMX500) for pedestrian detection at crossings, under San José Vision Zero. 29 teams. No data details given. | 1st Leopard Imaging, 2nd NeurOHM, 3rd KAUST (+ Edge Impulse award). No jury reasoning; sponsor says low-cost, scalable platform. | https://iotm2mcouncil.org/iot-library/news/smart-cities-news/three-teams-win-san-jose-road-safety-challenge/ , https://www.wevolver.com/article/winners-of-the-tinyml-traffic-hackathon-demonstrate-the-future-of-pedestrian-safety | [PAGE] |
| 3 | Hack for a Cause, Technology Association of Oregon (2018) | Vision Zero PDX | Web platform on Portland's IQ traffic-sensor feed (GE Current API) showing computed near-misses and conflicts, which the city's crash map lacks; planned Slack feed for city departments. | Winner. No reasons given. Notable: gap in city's existing tool + real city user. | https://github.com/danieldn/vision-zero-pdx | [PAGE] |
| 4 | MotoAI Hackathon, UNITAR / CIFAL York / York Univ. (Nov 2025) | 1st: EXINES Force; 2nd: Smart Route Safety Ecosystem; 3rd: Team 13 | 1st: improved a rider hazard-report app (free text + photos, NLP forum, time of day) and added a policymaker dashboard with risk hotspots. 2nd: community ambassadors + crowdsourced map + dashboard, delivered by WhatsApp/TikTok. 3rd: phone-only on-device sensor fusion, behavioural heat map, one coaching tip per ride. | Top three. Jury (10 judges; innovation, feasibility, road-safety impact, presentation) praised: adding the policymaker as a stakeholder, a feedback loop to municipal action, on-device low latency. Criticised: no behavioural metrics/ROI, unclear APIs, privacy of heatmaps, little detail on production readiness. | https://unitar.org/sustainable-development-goals/people/our-portfolio/road-safety-initiative/hackathon/motoai-hackathon-drives-innovation-motorcycle-road-safety/motoai-hackathon-2025-winners | [PAGE] |
| 5 | Duke SCAI Hackathon (2026, year inferred) | SAFE-T | Open-source audit of whether AI used for transport planning treats communities equitably; Durham NC pilot (Black residents 32% of population, 47% of ped/cyclist crash victims). Audit found a 38-point accuracy gap for high-risk neighbourhoods in low-income vs wealthy areas. Datasets not named. | 2nd place. Afterwards talked to City of Durham transport department. Pattern: fairness angle + follow-up with city. | https://scai.duke.edu/news/hackathon-impact-duke-students-build-safe-t-audit-bias-transportation-ai | [PAGE] |
| 6 | VANquish Collisions, City of Vancouver (Sept 2018) | (winners not found) | City-run, 120 participants, ICBC crash data; prizes C$5,000/2,000/500. Winners not located. | Unknown. | https://www.abbynews.com/news/vancouver-tries-to-hack-its-way-out-of-traffic-fatalities/ ; https://techcouver.com/?p=3270 | [SNIPPET] |
| 7 | DC Vision Zero Hackathon, DDOT (2016) | n/a | Civic hackathon with pre-released crash 2010–14, moving-violation and parking-violation data. No winners announced (pre-2019, context only). | n/a | https://technical.ly/software-development/ddot-and-open-gov-hub-vision-zero-hackathon.md | [SNIPPET] |
| 8 | AutoMobility LA Hackathon (2017) | TribalScale team | LA collision data (4 years) joined with sports-event schedules for predictive accident response; framed for LA Vision Zero. Pre-2019. | Won per team's own post. | https://medium.com/tribalscale/winning-the-2017-automobility-la-hackathon-220d15554d6c | [SNIPPET] |
| 9 | Aggie Hacks (2024) | SF traffic-accident project | Write-up of a data-driven approach to reducing SF traffic accidents. Result and data not verified. | Unknown. | https://medium.com/@jihyun.kim423/aggie-hacks-2024-how-can-traffic-accidents-in-san-francisco-be-reduced-using-a-data-driven-503f2e1c8957 | [SNIPPET] |
| 10 | Big Red Hacks, Cornell (Sept 2019) | Path Angel | Safe walking routes: NYC historic crime data synced to Google Maps to make heat maps and routes that avoid hotspots. | Three awards: best technical hack, best social-good hack, best use of GCP. Reasoning not stated. | https://cs.umd.edu/node/20631 | [PAGE] |
| 11 | Other night-route apps: ShieldWalk (top 20 team, scores routes by lighting, pedestrian density, alcohol venues), SafeKnight (Surrey), LightHouse (HackViolet) | — | Same pattern: safe-route score from public data. | Not verified. | https://github.com/kiara-jacob/LightHouse-HackViolet ; https://surrey.ac.uk/news/undergraduates-develop-app-safe-night-out | [SNIPPET] |

### Polish events found
| Hackathon (year) | Relevant winner | Notes | URL | Verified |
|---|---|---|---|---|
| Hack2React, GovTech / PFR, "Cities with GovTech" (June 2023, Warsaw) | RBCSukcesja (Kołobrzeg NGO platform "Wavvy"), SeaTea (Biotope Area Factor calculator from drone imagery), sth_fishy (offline personal-data scanner), Netkoncept ("Otwock Alert Online" push alerts for outages/road closures) | Each winner solved one named city's named problem and delivered an MVP. Jury reasons not stated. | https://www.gov.pl/web/govtech-en/we-know-the-winners-of-hack2react-as-part-of-the-programme-cities-with-govtech-by-pfr-project | [PAGE] |
| HackNation 2025 (Bydgoszcz) | Państwowa Straż Pożarna challenge "Cyfrowy nieśmiertelnik" (rescuer safety), won by SKN WiWav (25,000 zł) | Winner judged "best matching the goal of the task"; fire-service experts acted as mentors. Features not described. | https://www.gov.pl/web/kgpsp/panstwowa-straz-pozarna-na-hacknation-2025 | [PAGE] |
| HackNation 2026 | "Misja AED: dane na ratunek" (Ministry of Digital Affairs), won by Haloware; "Inteligentny asystent urzędnika" (City of Bydgoszcz), won by sAImon | No jury comments; Haloware said understanding the problem was the hardest part. Closest Polish analogue to "emergency data for a city". | https://www.telepolis.pl/tech/hacknation-2026-znamy-zwyciezcow-administracja-publiczna-skorzysta | [PAGE] |
| Warsaw Open Data Hackathon (17–18 Oct 2026, 42 Warsaw) | Honory "Heat App" (heat-avoiding walking routes with transit timing, built on a real hot day); Trojka klasowa (audio guide on bus/tram); AI-ALL IN "Moje Miejsce" (estate comparison in 3D). Earlier "Dane po warszawsku" 3rd place: "Bezpieczna Warszawa" (alert nearby people in an emergency) [SNIPPET] | 4,000 zł each. Jury criteria stated: accurately identify the problem, understand its importance for Warsaw, use city data thoughtfully, tie to a concrete resident need with a practical solution. Sponsored article. | https://www.gsmonline.pl/artykuly/play-wsparl-hackathon-dla-warszawy-oto-zwycieskie-aplikacje | [PAGE] |
| Smart City Hackathon Kraków (48h, ~70 people, 16 teams; article dated 16 Mar 2026) | 1st KRK-VISION (urban data/tech integration concept); 2nd KaucjApp; 3rd NTT (real-time redirect of tourists from crowded spots); special: EcoFlow (AI route optimisation) | Jury praised "real-world application and scalability" for the winner; nothing more. | https://www.smartcitiescouncil.com/news/post/innovation-in-action-smart-city-hackathon-winners-announced-in-krak%C3%B3w | [PAGE] |
| Hack Heroes 2018 (juror write-up, Poland) | Winning parking app (clear problem + appropriate ML tool) | Juror praised fit of tool to problem, own API, filters and clear data presentation; criticised missing code, no docs/tests, static data snapshots instead of live data, XSS, raw demos ("do less but do it well"). Pre-2019 but the best Polish jury commentary found. | https://justjoin.it/blog/hackathon-hack-heroes-2018-opowiesci-jurora-czyli-oklaski-a-pomidory | [PAGE] |
| HackYeah 2019 Security category; HackYeah 2018/2023 winners | No scooter/road-injury winner found. 2019 Security winners (per list): HackCube etc. | Nothing relevant. | https://humberd.github.io/resume/external-resources/hackyeah-2019-winners.html ; https://deviniti.com/pl/blog/aktualnosci/zwyciezcy-hackathon-hackyeah-2018/ | [SNIPPET] |
| SOFTSWISS x Smart City Poznań IT Hackathon (waste segregation) | Poznań city hackathon, different topic | Shows Poznań city officials back hackathons with real city challenges. | https://www.poznan.pl/mim/inwestycje/en/news/softswiss-it-hackathon-8364-20-000-awarded-for-the-best-tech-solutions,265143.html | [SNIPPET] |
| Fabryka PIAST AI / CitiesAI / CityHack / Smogathon | Nothing public found | — | — | — |

---

## 2. Healthcare / emergency-department data for prevention

| # | Event (year) | Project | What it did and data | Result / why | URL | Verified |
|---|---|---|---|---|---|---|
| 1 | DrivenData "Unsupervised Wisdom" for CDC + NASA (2023) | artvolgin (1st, $25k): used ChatGPT to turn NEISS ED narratives (2013–22) into a structured dataset with 6 new variables (fall status, cause, home location), then analysed trends by age/sex/season. zysymu (2nd): LLM question pipeline + LDA. saket (3rd): embeddings + FAISS. jimking100: custom NER, best visualisation. SeaHawk: fine-tuned DistilBERT, most novel. Research4Good: best null result. | Free-text ED notes -> structured fields. Closest analogue to the synthetic ED notes in this hackathon. | Jury weights: novelty 35%, communication 25%, rigor 20%, insight 20%. Judges "most impressed by how solvers applied and combined tools to derive insights from the narrative text". Honest null result got a prize. | https://blog.drivendata.org/blog/unsupervised-wisdom-winners | [PAGE] |
| 2 | Marin County Hack4Health (year unknown) | "Optimizing Ambulance Response Times" web app (high-school team) | Response times by zip code vs ambulance positions; suggests relocating ambulances toward demand. | "Best Use of Marin's Open Data" award. | https://www.marincounty.org/hackathon/event-recap?p=1 | [SNIPPET] |
| 3 | Uber / Zindi / Flare / World Bank Ambulance Perambulation Hackathon, Nairobi (year not checked) | 1st: Darius Moruri, optimal ambulance staging sites; others used crash locations + Uber Movement | Crash locations + traffic speeds -> ambulance placement. | 1st place named; reasons not seen. | https://khusoko.com/?p=21499 | [SNIPPET] |
| 4 | Hack Austin (2017) | "Emergency Response Time Modeling with Math Magic" | Public-safety response times. Pre-2019. | Placement unknown. | https://www.github.com/cityofaustin/hack-austin | [SNIPPET] |
| 5 | WA Health Hackathon (2024) | PULSE | ED load prediction model. | Winner (per snippet). | search result only | [SNIPPET] |
| 6 | MIT Hacking Medicine (2025) | HospiTwin | Digital twin of ED bottlenecks. Operations, not injury prevention. | Winner (per snippet). | https://bioethics.hms.harvard.edu/news/mbe-students-win-2025-mit-hacking-medicine-hospitwin-project | [SNIPPET] |
| 7 | UIC AI hackathon | Idea that scans medical histories for fall-risk terms | Text-mining clinical notes for prevention. | Prize per snippet. | https://today.uic.edu/at-hackathon-uic-creates-ai-innovations-for-health/ | [SNIPPET] |

Not hackathons but useful context for your data (all [SNIPPET]): NYC syndromic surveillance of ED keyword searches for scooter/e-bike injuries (https://www.nyc.gov/assets/ddc/downloads/town-and-gown/VisionZeroPartVII/Fung.pdf); Austin study joining Dell Seton ED records with TxDOT CRIS crash data (https://safed.vtti.vt.edu/?p=2053); NEISS analyses of ~14,000 micromobility injuries (https://pmc.ncbi.nlm.nih.gov/articles/PMC11267411/); Schulich medical students' youth e-scooter campaign (https://www.schulich.uwo.ca/about/news-events-community/news/2026/medical-students-aim-to-tackle-rise-in-e-scooter-injuries-among-youth.html). No hackathon joined ED data with police crash data and city infrastructure; that join is the white space.

---

## 3. E-scooter-specific projects

| # | Event (year) | Project | What / data | Result | URL | Verified |
|---|---|---|---|---|---|---|
| 1 | RTA Transport Hackathon, Dubai/UAE (2022) | Scooty | App: computer-vision helmet check, GPS speed and lane-use check, points for good riding, licensing feature for the regulator. No named datasets. | 1st place. Reason not given; fits regulator's service needs. | https://www.ku.ac.ae/?p=73002 | [PAGE] |
| 2 | Cal Poly DxHub x City of Santa Monica (innovation workshop, not a hackathon) | Sidewalk-riding detector | GPS too inaccurate near buildings (10–15 ft error), so phone/Arduino IMU detects sidewalk joints and cuts throttle; 92% detection within 10 m, 25 test runs, one false positive. | Prototype in ~2 weeks, honest limits stated. | https://dxhub.calpoly.edu/?p=2977 | [PAGE] |
| 3 | Neuron Mobility Global Hackathon (2022) | Student teams | Anonymised trip data to optimise operations; £1,850 prize. Winners not seen. | Unknown. | https://www.traffictechnologytoday.com/news/multimodal-systems/global-hackathon-aims-to-optimise-micromobility.html | [SNIPPET] |
| 4 | Devpost: Limeade (embedded camera AI for Lime scooters), Safe Scoot (rider safety score with price incentives) | — | Ideas only; prize status unknown. | Unknown. | https://devpost.com/software/limeade ; https://devpost.com/software/safe-scoot | [SNIPPET] |
| 5 | HopHacks, Johns Hopkins (year unknown) | YOLObike | Bicycle: rear camera detects vehicles, LIDAR measures distance. | 1st, $1,024. | https://www.cs.jhu.edu/?p=1952842 | [SNIPPET] |
| 6 | Hawaii Tech Week | MopedSafe | Moped safety. | Awards, ~$2,000. | https://www.hawaii.edu/news/?p=207998 | [SNIPPET] |
| 7 | Hackacity, Porto | Future-of-mobility ideas | Page failed (HTTP 500). | Unknown. | https://www.porto.pt/en/news/at-the-end-of-hackacity-the-city-won-with-ideas-for-the-future-of-mobility | [SNIPPET] |

Operator/city data hooks others could use (all [SNIPPET]): NYC shared e-scooter parking corral dataset, Arlington's MDS-based corral siting, Portland e-scooter dashboards (https://www.portland.gov/transportation/regulatory/escooterpdx/street-use-dashboard). I found no hackathon winner on e-scooter parking compliance or geofencing.

---

## 4. Winning patterns (from recaps and jury comments)

1. **Named user and a named client problem.** Hack2React winners each answered one city's stated problem and shipped an MVP. Warsaw 2026 jury criteria: problem identified accurately, importance for the city, city data used thoughtfully, concrete resident need. HackNation PSP winner judged on "best matching the goal of the task".
2. **Adds the decision-maker to the system.** MotoAI winner won partly by adding a policymaker dashboard; 2nd place by an explicit loop from risk to municipal action. Vision Zero Sandbox winner gave a cost-benefit value per intervention.
3. **Fills a gap in the city's existing tool.** Vision Zero PDX showed near-misses the official crash map lacked.
4. **Combines tools on messy text, then shows insight.** DrivenData judges: novelty 35 / communication 25 / rigor 20 / insight 20; they rewarded combining tools on narratives, best visualisation, shared code and even best null result.
5. **Honest limits and measured results.** Santa Monica prototype reported 92% detection, 1 false positive, GPS error. MotoAI jury explicitly penalised missing metrics, privacy of heatmaps and unclear production path.
6. **Equity/fairness framing and a follow-up.** SAFE-T: 2nd place, then talks with the city.
7. **Working, live demo over breadth.** Hack Heroes juror: "do less but do it well"; penalised raw demos, static data snapshots, no docs/tests/code.
8. **Follow-through is mentioned in recaps:** organisers said features of winners may be implemented (MotoAI 2026), city talks (SAFE-T). Few recaps give an explicit pilot plan, so one is a cheap differentiator.

---

## 5. Ideas that repeat (likely to be duplicated by other teams)

1. Accident / injury heatmap or "hotspot" map on open data (Vision Zero PDX, MotoAI, SF Aggie Hacks, LA).
2. Risk-prediction model / dashboard for officials (MotoAI dashboards, LA, PULSE-style ED prediction).
3. Safe-route / safest-path navigation app using crime, lighting or crash data (Path Angel, ShieldWalk, SafeKnight, Safest Way).
4. LLM extraction or classification over free-text injury notes into structured fields (all DrivenData top teams). Expect several teams here because the input is ED notes.
5. Chatbot / "ask the data" assistant (common at HackNation-type challenges; Bydgoszcz clerk assistant).
6. Rider gamification: points, rewards, safety score (Scooty, Safe Scoot).
7. Computer vision for helmet or sidewalk riding (Scooty, Limeade, MotoAI Team 13, many Roboflow helmet datasets).
8. Crowdsourced hazard reporting app (MotoAI, Hack2React Otwock alerts, Bezpieczna Warszawa).
9. Push alert / notification app for residents (Otwock Alert, Bezpieczna Warszawa).
10. Ambulance placement / response-time optimisation (Marin, Nairobi, Hack Austin).

## 6. Rare ideas (few or none found)

1. **Joining ED injury notes to city data** (infrastructure, weather, event calendars, operator fleet counts) to estimate under-reporting versus police crash data. Nobody found doing hospital-city linkage at a hackathon.
2. **Near-miss as a leading indicator** plus a cost-benefit per intervention (only the ITE winner).
3. **Equity audit of the model itself** (SAFE-T) applied to injury counts by district.
4. **Honest null result / data-quality report**: coding gaps and missing fields in ED notes, with a minimal recording standard the hospital can adopt (DrivenData rewarded "best null result").
5. **Operator-side compliance** (parking corral siting from operator feeds, geofence slowdown at hospital-injury hotspots) tied to a pilot plan for the city; I found no winner on this.

Also rare: any project stating a named pilot owner, a 30/60/90-day plan or a privacy design for sensitive health data.
