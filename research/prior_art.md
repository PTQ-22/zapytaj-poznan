# "Ask Poznań" – prior art, effect sizes, ED-as-sensor, credibility design

Research date: 2026-12-19. Method: web search plus page fetches. Legend:
- **[V]** = I read the figure on the page itself (PMC / journal / agency page).
- **[S]** = seen only in a search snippet or secondary summary. Check at the source before it goes on a slide.
- **[X]** = not found / could not be verified.

No project or personal details were sent to any service. Only generic queries were used.

---

## 1. What already exists

### 1a. Closest to "ask the city in plain language"

| Product / paper | Question it answers | Data | Demo shape | Known criticism / limit |
|---|---|---|---|---|
| **OGD4All** (ETH Zurich + Esri R&D Zurich, arXiv 2602.00012, Feb 2026) https://arxiv.org/abs/2602.00012 | "Show me X in Zurich" – descriptive questions on geospatial open data | 430 City of Zurich datasets; benchmark of 199 questions incl. unanswerable ones; 11 LLMs | Stage 1 LLM searches dataset metadata; stage 2 LLM writes and runs Python in a sandbox and returns interactive map, plot and text. Reported 98% analytical correctness, 94% recall, and reliable rejection of questions the data cannot answer **[S – figures from aggregator pages, not from the PDF]**. https://arxiv.org/html/2602.00012v1 | Descriptive only. No effect estimates, no what-if. Zurich portal data, not clinical data. |
| **ZüriCityGPT** (cited by OGD4All) | Q&A over Zurich city documents | Text of city pages | Chatbot | I did not open it **[X]**. Named in https://arxiv.org/html/2602.00012v1 (via summary) **[S]**. |
| **LinkedDataGPT, City of Zurich (Liip)** https://data.europa.eu/en/news-events/news/linkeddatagpt-newly-launched-tool-leveraging-ai | Natural language → SPARQL over linked open data | City linked data | Chat | Only seen in a search snippet **[S]**. |
| **San Francisco "SF GPT" / data-portal GPT** (Axios, Apr 2023) https://www.axios.com/local/san-francisco/2023/04/19/san-francisco-gpt-data-portal | Plain-language question → SQL on the city open-data portal | SF open data | Chat that returns query results | Page returned 403; only the search snippet seen **[S]**. |
| **CityLLM** (arXiv 2607.14542, July 2026) https://www.alphaxiv.org/abs/2607.14542.md | NL querying of semantic 3D city models (CityJSON + street-level data) | 3D city models | LLM agent with two backends | Summary only; the date is unusual, so confirm the listing before citing **[S]**. |
| **Kanna & Kolbe (TUM), LLM interface to an Urban Digital Twin** (ISPRS Annals X-G-2025, 469) https://isprs-annals.copernicus.org/articles/X-G-2025/469/2025/ | Natural-language access to a district digital twin (EU ASCEND) | 3DCityDB / semantic 3D model, NL→SQL | Text interface | Geometry and building attributes, not health or injury data **[S]**. |
| **Urban LLM agent survey** (arXiv 2507.00914) https://arxiv.org/html/2507.00914v1 | Reviews LLM agents as intermediaries between stakeholders and urban systems | n/a | n/a | Survey, covers trustworthiness and evaluation **[S]**. |
| **Urban Generative Intelligence / CityGPT line** (arXiv 2312.11813) https://arxiv.org/html/2312.11813v1 | LLM agents on an urban simulator and knowledge graph | Simulator plus knowledge graph | Natural-language interface to a simulated city | Platform vision paper, not a deployed official tool **[S]**. |
| **OpenCity** (arXiv 2410.21286) https://arxiv.org/html/2410.21286v1 | Simulating urban activity with many LLM agents | Synthetic | Simulation | Not decision support for a specific measure **[S]**. |
| **Padova public-transport chatbot** (arXiv 2505.22698) https://arxiv.org/html/2505.22698v1 | Agent chatbot for decisions with public-transport data | GTFS-like data | Logs every generated query and its retrieved result | Provenance pattern worth copying **[S]**. |

### 1b. Safety dashboards (map and statistics, no question-answering, no what-if)

- **NYC Vision Zero View** https://vzv.nyc/. Monthly injury and fatality crashes on a map, plus Vision Zero initiatives. Source is NYPD data via NYC DOT. Highway crashes are excluded and the map is not real-time **[S – from a DOT presentation and a data.gov entry]**. https://catalog.data.gov/dataset/vision-zero-view-data. Early criticism was that the NYPD data were incomplete. https://nyc.streetsblog.org/2014/11/14/dot-unveils-interactive-vision-zero-map-but-nypd-data-still-incomplete **[S]**. Community fix: CHEKPEDS Crash Mapper, which lets users draw areas and analyse them. https://nyc.streetsblog.org/2018/03/02/this-is-the-tool-you-need-to-push-for-safer-streets-in-your-part-of-nyc **[S]**.
- **TfL collision map (London)**: only mentioned in a Streetsblog headline. https://nyc.streetsblog.org/2016/07/27/behold-the-transport-for-london-traffic-collision-map **[X, not opened]**.
- **Wrocław accident map in the Geoportal** (police SEWIK data, 2013 to mid-2019; filters for pedestrians, children, cyclists). https://www.wroclaw.pl/dla-mieszkanca/wypadki-i-kolizje-drogowe-nowa-mapa-w-geoportalu **[S]**. This is the nearest Polish city tool I found. A police-only data view.
- **Poznań**: I found no Poznań open-data accident map, bike/scooter dataset or geoportal layer **[X]**. The ZDM tender for bike counters exists (https://zdm.poznan.pl/upload/content/gallery/4512/swz.pdf) but does not say the data are public **[S]**. Poland's national route is SEWIK (sewik.pl), cited in https://www.centrumrowerowe.pl/blog/raport-rowerowy-poznan/ **[S]**. Boston and Barcelona dashboards: not researched **[X]**.

### 1c. Digital twins and simulators (heavy, expensive, not question-driven)

- **Helsinki 3D / Kalasatama Digital Twins**. https://www.hel.fi/static/liitteet-2019/Kaupunginkanslia/Helsinki3D_Kalasatama_Digital_Twins.pdf and https://www.hel.fi/en/decision-making/information-on-helsinki/maps-and-geospatial-data/helsinki-3d. 3D city models, with simulation (energy, wind, solar) as the stated aim. The closest criticism found is a TU Delft study of Dublin, Helsinki and Rotterdam: "practice-first", with no long-term governance and unclear control of access. https://research.tudelft.nl/files/164128590/fdata_06_1236397.pdf **[S]**. No injury or what-if safety model **[X]**.
- **Virtual Singapore**. A national 3D model used for virtual experiments (network coverage, crowd and evacuation simulation). https://www.itu.int/en/publications/Documents/tsb/2021-U4SSC-Digital-solutions-for-integrated-city-management-and-use-cases/files/basic-html/page54.html **[S]**. Critique that "digital twin" is a poorly defined term: https://www.ucl.ac.uk/bartlett/casa/sites/bartlett_casa/files/casa_working_paper_237.pdf **[S]**.
- **Replica**. Synthetic population plus activity-based travel model built from mobile location data. https://medium.com/urban-ai/synthetic-populations-the-future-of-transport-modeling-adef804dcf52 (promotional source, **[S]**). Answers "who travels where"; no injury outcomes. No independent validity critique found **[X]**. A general critique of synthetic-population metrics is in https://arxiv.org/pdf/2608.15867 **[S]**.
- **UrbanSim** and **MIT CityScope**: no usable criticism or demo detail found in my searches **[X]**. UrbanSim is land-use/transport modelling and CityScope is a tangible table for stakeholder what-if, from my background knowledge, which I did not verify here.

### 1d. Cautionary example
- **NYC "MyCity" business chatbot** told businesses to break the law. The Markup, 2024. https://themarkup.org/news/2024/03/29/nycs-ai-chatbot-tells-businesses-to-break-the-law. Ten staffers asked the same question and got inconsistent answers. The follow-up piece (https://themarkup.org/news/2024/04/02/malfunctioning-nyc-ai-chatbot-still-active-despite-widespread-evidence-its-encouraging-illegal-behavior) reports it stayed online and was relabelled "beta" **[S]**.

### 1e. The gap
Everything above falls into one of three groups:
1. NL/LLM over *descriptive* city data (OGD4All, SF GPT, Zurich, CityLLM).
2. Dashboards of police crash data (VZV, Wrocław).
3. Heavy 3D/mobility twins (Helsinki, Singapore, Replica).

I found none that:
- fuses **hospital injury notes** (the cases police never see) with weather, network and population,
- answers a **proposed measure** with an **evidence-based effect range** (published effect sizes, shown with their CIs and their transfer caveats), and
- **refuses** when the data cannot support the question.

This is a statement about what my searches found, not proof that nothing exists. State it as "we found none".

---

## 2. Effect sizes for an honest what-if

Rules for use: apply published relative effects only to the **subset of injuries they plausibly affect**; show the CI; label design (observational / case-control) and transferability (Finland, Canada, London → Poznań).

| # | Measure | Estimate | CI | Design / caveat | Source |
|---|---|---|---|---|---|
| 1 | **Helmet (bicycle), head/brain injury** | 63–88% lower risk of head, brain and severe brain injury; 69% (with motor vehicle) and 68% (other crashes); upper/mid-facial injury −65%, no lower-face benefit | Review used OR with 95% CI, but the pooled ORs are not on the abstract page **[V for percentages, X for CIs]** | Cochrane review of **5 case-control studies**; no RCTs; 1999, update 2010 | https://www.cochrane.org/CD001855 |
| 2 | **Helsinki shared-scooter restriction package** (20 km/h day; 15 km/h Sun–Thu nights; ban Fri/Sat 00–05) | Injuries 19 → 9 per 100,000 rides; adjusted OR 0.5. Daytime-only speed change: 13 → 8 per 100,000 rides (risk difference 5, CI 3–8) | OR 0.5 (0.4–0.6). Rides: 19 (17–20) → 9 (8–10) [V] | Before/after, no control group; fleet grew from median 3,506 to 11,197 scooters; severity unchanged; alcohol share 38% → 31% (OR 0.8, 0.6–1.0). Cannot separate the night ban from the speed cap. | https://pmc.ncbi.nlm.nih.gov/articles/PMC10625032 |
| 3 | **Night speed cap alone (Tampere)** – 15 km/h midnight–6 | No benefit seen: 17.3 per 100,000 rides in 2022 vs 16.9 / 25.0 / 17.8 in 2019–21 | 2022: 17.34 (15.23–19.65) [V] | Retrospective, no formal test of the 2022 change. A useful *null* result to show. | https://pmc.ncbi.nlm.nih.gov/articles/PMC10311383/ |
| 4 | **Atlanta 9 pm–4 am rental ban** | Share of injury arrivals in ban hours 32% → 22%, **not significant** (p = 0.16) | none; p-value only [V] | One trauma centre, pre/post, no control; 380 certain cases | https://pmc.ncbi.nlm.nih.gov/articles/PMC8507613 |
| 5 | **20 mph zones (London, 1986–2006)** | −41.9% casualties; cycling casualties −17%; adjacent roads −8.0% | −41.9% (−36.0 to −47.8) [S]; cycling CI not found | Controlled interrupted time series, 119,029 road segments. The PubMed page would not load; figures are from a search summary. | https://pubmed.ncbi.nlm.nih.gov/20007666/ ; also https://www.lshtm.ac.uk/newsevents/news/2009/trafficspeedzones.html **[S]** |
| 6 | **City-wide 30 km/h (Europe)** | Averages: crashes −23%, fatalities −37%, injuries −38% | none [V] | 40 cities in the abstract, but averages rest on 18 cities; the authors call the evidence "primarily anecdotal", mostly agency reports, post-periods of months to 2 years. Use as an *upper-bound scenario*, not a forecast. | https://mdpi.com/2071-1050/16/11/4382 |
| 7 | **Cycle tracks (separated lanes), Toronto and Vancouver** | Adjusted OR 0.11 vs major street with parked cars and no infrastructure; bike lane on major street without parked cars OR 0.54 | 0.11 (0.02–0.54); 0.54 (0.29–1.01) [V] | Case-crossover, 690 injured cyclists from 5 EDs (2008–09). Few cycle-track sites, so the CI is wide. Per-route-segment risk, not city-wide. | https://pmc.ncbi.nlm.nih.gov/articles/PMC3519333 |
| 8 | **Alcohol, cyclists** | BAC ≥0.02 g/dL: adj. OR ~5.6 for injury; ≥0.08: ~20.2 (CI 4.2–96.3). Among injured cyclists in NYC: alcohol → more severe injury, adj. OR 2.27 | NYC: 1.40–3.68 | Maryland matched case-control (JAMA 2001) and an NYC hospital study **[S – from search summary]** | https://swov.nl/en/publicatie/use-alcohol-risk-factor-bicycling-injury ; https://pmc.ncbi.nlm.nih.gov/articles/PMC5248656 |
| 9 | **Alcohol, e-scooters** | 60% (47–72) of alcohol-related e-scooter injuries involved head trauma vs 28% (24–32) of non-alcohol ones | as shown | NEISS 2019, proportion comparison, not an OR **[S]**. Helsinki: 31–38% of injured riders intoxicated [V]. | https://pmc.ncbi.nlm.nih.gov/articles/PMC10625032 |
| 10 | **Helmet, e-scooter** | US trauma-centre study: 69% lower adjusted risk of skull fracture, 45% lower facial fracture; helmet documented for only 13% of e-scooter riders | not seen | **[S]** from a press release dated Nov 2026. https://www.facs.org/media-center/press-releases/2026/injured-e-scooter-riders-face-higher-risk-of-serious-head-or-neck-trauma-than-injured-cyclists/ . The Helsinki study saw helmet use 2% → 6% with head injuries 45% → 40% (OR 0.8, 0.6–1.1, ns) [V]. Johns Hopkins notes e-bike/e-scooter helmet evidence is limited. https://publichealth.jhu.edu/sites/default/files/2024-10/BIGRS_Evidence-Synthesis-E-bikes.pdf **[S]** |
| 11 | **School streets** | Air quality only: NO₂ down to 23% at morning drop-off. **No casualty evaluation found.** | none | https://www.london.gov.uk/press-releases/mayoral/school-streets-improve-air-quality **[S]**. Do not claim an injury effect. |
| 12 | **Minimum age, enforcement** | **[X]** – no quantitative injury effect found in my searches. | | Say "the evidence base cannot answer this" rather than invent a number. |

Reading across: the evidence differs sharply in quality. Item 1 (helmet, bike) and 7 (cycle track) give relative risks per exposed rider or route; items 2–4 show that e-scooter night rules look effective only when bundled with a speed cap, and a night speed cap alone showed no gain. Items 5–6 apply to all road users, not specifically to cyclists and scooters.

---

## 3. ED and ambulance data as a city safety sensor

**Cardiff Model (violence).** ED nurses record location, time and mechanism of an assault; the anonymised data are shared with police and the local authority, who act on hot spots.
- Florence, Shepherd, Brennan, Simon, BMJ 2011;342:d3313. Cardiff vs 14 comparison cities. Hospital admissions for violence: Cardiff 7 → 5 per month per 100,000, comparison cities 5 → 8, adjusted IRR 0.58 (95% CI 0.49–0.69). **Caveat:** only 3 of the 14 cities had admissions data. Police-recorded minor assaults *rose* in Cardiff (IRR 1.38, 1.13–1.70), which the authors read as better police response. Not randomised. https://crimesolutions.ojp.gov/ratedprograms/440 and https://pmc.ncbi.nlm.nih.gov/articles/PMC3116927 **[S, from search summary]**; a 42% fall in police-recorded woundings at 4 years is stated at https://www.ojp.gov/library/publications/integrating-emergency-department-and-police-data-locate-and-prevent-violence **[S]**.
- Endorsed by WHO and CDC; CDC toolkit: https://www.cdc.gov/violence-prevention/php/cardiff-model/ ; replication in US cities (Milwaukee, Philadelphia), Australia, Netherlands per Cardiff University https://www.cardiff.ac.uk/documents/2665796-the-cardiff-model-for-violence-prevention **[S]**. I found no outcome data for the US replications **[X]**.
- **Why it convinced governments:** (a) a concrete, cheap data-sharing protocol rather than a new system; (b) maps of *where and when* that police data did not show (many assaults never reach the police); (c) a comparison group and published effect with a CI; (d) cost-effectiveness analysis (2014 economic evaluation named at https://cdc.gov/violence-prevention/media/pdfs/2024/11/CDC-Cardiff-Model-Toolkit.pdf **[S]**). Most evidence on the model is from Cardiff-linked authors; independent replication evidence is thin **[S]**.

**Injury surveillance for traffic and micromobility.**
- **NYC Health Department** uses ED syndromic surveillance with keyword searches of chief-complaint fields to track scooter and e-bike visits, which peak in warm months. https://www.nyc.gov/assets/ddc/downloads/town-and-gown/VisionZeroPartVII/Fung.pdf ; earlier validity paper https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5005715/ **[S]**.
- **Police data miss most cyclist injuries.** Toronto: more than 30,000 ED visits for cyclist injuries 2016–2021, and most hospital cycling admissions involved crashes without a motor vehicle, which police reports largely miss. https://www.yorku.ca/news/?p=19005 **[S]**. San Francisco linkage: only 34% of cyclist hospital records linked to a police report. https://escholarship.org/uc/item/7sx3b5pq **[S]**. Toronto's conclusion: police data alone are inadequate for road-safety planning. https://pmc.ncbi.nlm.nih.gov/articles/PMC10958284 **[S]**.
- **CDC** uses the National Syndromic Surveillance Program to estimate pedestrian-crash ED visits. https://www.cdc.gov/mmwr/volumes/73/wr/mm7317a1.htm **[S]**.
- **Limits to state openly:** keyword search misses and misclassifies cases (Atlanta, Helsinki both say so); alcohol and helmet fields are often missing (Helsinki treated missing alcohol as "not intoxicated"); private versus shared scooters is often unrecorded.

---

## 4. Why such tools fail, and what addresses it

**Failure modes (with evidence):**
- Confident wrong answers, inconsistent between askers (NYC MyCity: https://themarkup.org/news/2024/03/29/nycs-ai-chatbot-tells-businesses-to-break-the-law **[S]**).
- Incomplete or stale underlying data presented as complete (Vision Zero View: highways excluded, monthly updates, NYPD gaps; links in 1b).
- Opaque, ungoverned "digital twin" projects (TU Delft, 1c).
- No tool I found measured how officials respond to hallucinations; "I found no government evaluation of hallucination or abstention rates" **[X]**.

**Design patterns that address it:**
1. **Provenance on every number.** Click a figure and see dataset, filter, row count, date range and the exact query or code. OGD4All's framing is "transparent, auditable and reproducible" with sandboxed code whose output is the answer https://arxiv.org/html/2602.00012v1 **[S]**; the Padova chatbot logs every generated query and its retrieved results https://arxiv.org/html/2505.22698v1 **[S]**. Practical rule: the LLM may choose which query to run and may write prose, but it may not output a number that did not come from an executed query or a cited paper.
2. **Ranges, never point estimates, with design labels.** Every what-if shows central value and interval, a quality tag (case-control / before-after / model assumption) and a transferability note (e.g. "Helsinki, 3 hospitals, no control group"). Show disagreeing studies side by side (Helsinki package OR 0.5 versus Tampere night cap null versus Atlanta not significant).
3. **A first-class "the data cannot answer this" response.** Return which dataset or field is missing (e.g. no exposure denominator, no helmet field, no quantitative evidence for minimum age). OGD4All benchmarks refusal of unanswerable questions explicitly **[S]**. A caution: in an AI policy-research tool study (AVA), users valued "I do not know" in high-stakes work but some read repeated refusals as a limitation, so refuse with a pointer to what *can* be answered. https://arxiv.org/pdf/2604.17843 **[S]**.
4. **Consistency check.** Ask the same question several ways; flag differing answers (the MyCity failure).
5. **Real locations only.** Map markers must come from a row with coordinates in a named dataset; geocoding confidence shown; no LLM-generated place names.
6. **Say what the ED data are and are not.** Injured people who reached an ED, not all crashes and not exposure. Report per-ride/per-km only where an exposure series exists.

---

## Not verified / open items
- Pooled odds ratios inside the Cochrane helmet review (only percentages seen).
- Exact CI for London 20 mph cycling effect; PubMed pages do not load for the fetch tool.
- Dibaj et al. 2024 (J Safety Res) Helsinki follow-up: the 64% figure and "4–9 pm severe injuries" came only from a search summary. https://pubmed.ncbi.nlm.nih.gov/39998529/ . Full text PDF exceeded the fetch size limit. Do not quote 64% without reading it.
- Oslo curfew effect on injuries: **[X]** not found. Oslo is mentioned only through a JAMA Netw Open study on rental introduction (https://pmc.ncbi.nlm.nih.gov/articles/PMC9533239 appears in results but I did not open it).
- Poznań open data availability; UrbanSim, CityScope, Boston, Barcelona entries.
- The FACS press release and several 2026 arXiv entries are dated in the future relative to my training; they came up in search, but treat as unverified until opened.
