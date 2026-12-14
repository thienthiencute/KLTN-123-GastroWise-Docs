# GastroWise: thesis defense slide outline (English)

> **Status:** content outline, **not yet a PPTX file**. No PPTX has been produced because the `.pptx` template has not been found (see `PRESENTATION_REVIEW.md` §1). Once the template is available, this content goes into the template's layouts without changing its meaning.
>
> - Vietnamese counterpart: [`SLIDE_OUTLINE_VI.md`](SLIDE_OUTLINE_VI.md). Both versions have the same slides, order and timing.
> - Sources and evidence level for every claim: [`SLIDE_CONTENT_MAP.md`](SLIDE_CONTENT_MAP.md).
> - Missing images and information: [`MISSING_ASSETS_AND_INFORMATION.md`](MISSING_ASSETS_AND_INFORMATION.md).
> - Figures were checked on GitHub and with public GET requests on 14 Dec 2026. Re-check them before the defense (`HANDOFF_PRESENTATION.md` §6).

## Timing overview (15:00)

| Part | Slides | Time |
|---|---|---|
| 1. Introduction | 1–3 | 2:00 |
| 2. System analysis and design | 4–5 | 2:00 |
| 3. Technologies and implementation | 6–7 | 2:00 |
| 4. Main features | 8–12 | 5:00 |
| 5. Testing and evaluation | 13–14 | 2:00 |
| 6. Conclusion and future work | 15–17 | 2:00 |
| **Total** | **17 slides** | **15:00** |

Conventions:
- **Key message:** the one sentence the audience should remember; used as a subtitle or highlighted line.
- **On slide:** the text that actually appears on the slide. Keep it short.
- **Visual:** the image required. Codes `A01`, `A02`, … refer to `MISSING_ASSETS_AND_INFORMATION.md`.
- **Speaker notes:** paced at roughly 140 words per minute.
- `[...]` placeholders must be filled in by the team. Do not invent them.

---

## Part 1: Introduction (2:00)

### Slide 1. Title (0:20)

**On slide:**
- BUILDING AN INTELLIGENT CULINARY EXPERIENCE INFORMATION SYSTEM (GASTROWISE)
- Graduation thesis, Software Engineering, Faculty of Information Technology, Industrial University of Ho Chi Minh City
- Students: [STUDENT NAME 1 – ID], [STUDENT NAME 2 – ID]
- Supervisor: [TITLE, SUPERVISOR NAME]
- Ho Chi Minh City, [DEFENSE DATE]

**Visual:** the template's title layout; GastroWise logo (A01).

**Speaker notes:** Good morning, members of the committee. Our thesis is "Building an Intelligent Culinary Experience Information System", and the product is called GastroWise. We will present for fifteen minutes, followed by a fifteen-minute live demonstration on the web and mobile apps.

### Slide 2. Context and problem (0:50)

**Key message:** Urban diners have plenty of information but few tools that help them choose what suits them.

**On slide** (four tiles, one icon and one line each):
1. Restaurant information is scattered across review platforms and social media.
2. Recommendations are generic and ignore personal taste, weather and location.
3. People see an appealing dish in a photo but do not know what it is or where to eat it.
4. Planning several stops in one outing means working out budget, opening hours and distance by hand.

**Visual:** four problem icons (A02). No market statistics unless a citable source is added.

**Speaker notes:** When people decide where to eat, they typically switch between several apps and read many reviews, yet still find it hard to choose. First, the information is fragmented. Second, recommendations are the same for everyone and do not consider taste, weather or location. Third, we often see a dish in a photo without knowing its name or which restaurant serves it. Fourth, a food tour with several stops has to be planned manually around time, cost and travel. GastroWise addresses these four problems.

### Slide 3. Objectives, scope and target users (0:50)

**Key message:** A multi-platform system for restaurant discovery, AI-based personalization and food-journey planning.

**On slide** (three columns):
- **Objectives:** restaurant discovery and search; dish recognition from photos; Taste DNA profile; multi-stop food-journey planning; administration and content moderation.
- **Scope:** customer web app, admin web app, mobile app, back-end microservices, AI service. Test data: restaurants in Ho Chi Minh City.
- **Target users:** diners and tourists; restaurant owners; administrators.
- Footnote: *Out of scope: table booking, payment, orders, push notifications.*

**Visual:** three columns with icons (A02).

**Speaker notes:** Our objective was to build a complete system on three platforms: a customer web app, an admin web app for administrators and owners, and a mobile app. They are backed by a microservice back end and a dedicated AI service. The test data covers restaurants in Ho Chi Minh City. The system serves three groups: diners, restaurant owners and administrators. We also defined what is out of scope: table booking, payment, orders and push notifications are not implemented in the back end.

---

## Part 2: System analysis and design (2:00)

### Slide 4. Solution overview and user needs (1:00)

**Key message:** Three applications for three user groups, sharing one back end and one AI service.

**On slide** (GastroWise in the centre, three user groups around it):
- **Diners** (web, mobile): find restaurants and read reviews; recognize dishes from photos; set up Taste DNA; plan journeys with AI.
- **Restaurant owners** (admin web): manage their own restaurants and menus; follow reviews of their restaurants.
- **Administrators** (admin web): approve restaurants; moderate reviews; manage users and permissions; monitor data quality.

**Visual:** a three-actor diagram redrawn for the slide (A03). The full use-case diagram (`04-figures-tables/uml/gastrowise-use-case.png`) is a backup slide; it is too detailed for one minute.

**Speaker notes:** GastroWise consists of three applications for three user groups. Diners use the web or mobile app to search for restaurants, recognize dishes from photos, set up their taste profile and let the AI plan a food journey. Restaurant owners use the admin app to manage their own restaurants and menus, and they only see their own data. Administrators approve new restaurants, moderate reviews, and manage accounts with fine-grained permissions. All three applications share one back end and one AI service, so the data stays consistent across platforms.

### Slide 5. System architecture (1:00)

**Key message:** Microservices behind an API gateway; the AI service is isolated and only accepts internal calls.

**On slide:** four layers, one line each:
- **Clients:** customer web · admin web · mobile
- **API gateway:** Nginx (routing, rate limiting, CORS)
- **Services:** Core Service · Planning Service · AI Service
- **Data:** MongoDB `gastro_core` · `gastro_planning`; external: Open-Meteo, Google OAuth, SMTP

**Visual:** a **redrawn, simplified** architecture diagram (A04) in Vietnamese and English. The existing `04-figures-tables/architecture/gastrowise-system-architecture.png` is Vietnamese only and shows ports and header names, so its text is too small to project; use it as the source for the redraw.

**Speaker notes:** The system follows a microservice architecture. All clients call the API through a single Nginx gateway, which handles routing, rate limiting and CORS. Behind it are three services: the Core Service manages the core data, the Planning Service handles itineraries, and the AI Service is written in Python. The AI Service is not exposed publicly; it only accepts authenticated internal calls. Each service owns its own database, and the AI Service has read-only access to the core data. This separates responsibilities, and a failure in one service does not bring down the whole system.

> **Presenter note** (not on the slide): the Nginx gateway is the Docker Compose design. In the test deployment on Render, the mobile app is configured with two separate URLs for Core and Planning, so clients most likely call the two services directly without Nginx. If the committee asks, say exactly that. Tracked as V06 in `MISSING_ASSETS_AND_INFORMATION.md`.

---

## Part 3: Technologies and implementation (2:00)

### Slide 6. Key technologies (1:00)

**Key message:** Technologies were chosen per layer: TypeScript for the applications and back end, Python for AI.

**On slide** (logo grid, five groups):
- **Web:** Next.js 14 (customer), Next.js 15 (admin), TypeScript, Tailwind CSS
- **Mobile:** Expo SDK 58, React Native 0.88, Expo Router
- **Back end:** NestJS 11 (monorepo), Mongoose, JWT, Nginx
- **AI:** FastAPI, scikit-learn (TF-IDF, TruncatedSVD), YOLO11m (Ultralytics), ViSoBERT (Transformers), OR-Tools
- **Data and operations:** MongoDB 7 / Atlas, Docker Compose, GitHub Actions, Vercel, Render, Modal, Expo EAS

**Visual:** logo grid in the style of the template's "Software Stack" slides (A05).

**Speaker notes:** On the web side we use Next.js: version 14 for customers and version 15 for administration. The mobile app is built with React Native on Expo, so it shares TypeScript with the web apps and the back end. The back end is a NestJS monorepo on MongoDB. The AI service is written in Python with FastAPI: scikit-learn for search and recommendation, YOLO for image recognition, the ViSoBERT model for Vietnamese review sentiment, and OR-Tools for route optimization. All code is checked automatically with GitHub Actions and deployed for testing on Vercel, Render, Modal and MongoDB Atlas.

### Slide 7. Component roles and communication (1:00)

**Key message:** Each service owns its data; internal calls are authenticated, and there is a fallback when the AI fails.

**On slide** (three blocks with arrows):
- **Core Service:** accounts, permissions, restaurants, dishes, reviews, favourites, Taste DNA
- **Planning Service:** creates and edits itineraries; fetches candidate restaurants from Core through an internal API
- **AI Service:** recommendation, weather, image recognition, sentiment analysis, route optimization
- Bottom strip: *Clients → REST + JWT · Internal → service-specific keys · AI error or > 3.5 s → fallback algorithm*

**Visual:** three-block communication diagram (A06).

**Speaker notes:** The Core Service manages all core data and is the only service that writes restaurants, dishes and reviews. The Planning Service handles itineraries; when it needs restaurant or taste data, it calls Core's internal API instead of reading Core's database. The AI Service receives calls from Core and Planning. Clients authenticate with JWT, while services use their own internal keys. We also designed fallbacks: if the AI does not respond within 3.5 seconds, Planning uses a greedy algorithm so the user still gets an itinerary, and if sentiment analysis fails, the system falls back to keyword-based analysis.

---

## Part 4: Main features (5:00)

### Slide 8. Discovering, searching and viewing restaurants (1:00)

**Key message:** Users find a suitable restaurant quickly, and what they see is real information.

**On slide:**
- Flow: Home → Explore (keyword, cuisine tags, rating, open now, sorting) → Restaurant detail (information, menu, map, reviews) → Favourite / write a review
- 1–5 star reviews, one review per account per restaurant; AI sentiment analysis of the text
- Missing data is shown as "Not available yet" rather than filled in
- Footnote: *Test deployment on 14 Dec 2026: 134 public restaurants, of which 30 are demo records labelled "(Demo)".*

**Visual:** real screenshots of the Explore page (A07) and a restaurant detail page (A08) on the web.

**Speaker notes:** This is the core flow. From the home page, users go to Explore to search by keyword, filter by cuisine, rating or opening status, and sort the results. The mobile app also lists nearby restaurants. The detail page shows information, the menu, the location on a map and reviews. Each account can write one review per restaurant, and the review text is analysed for sentiment by the AI. One principle we applied is to never display fabricated data: when a restaurant has no price or photo, the interface says so instead of filling in a value. The test deployment currently has 134 public restaurants, 30 of which are clearly labelled demo records.

### Slide 9. AI dish recognition and restaurant suggestions (1:10)

**Key message:** From a single photo, the system recognizes the dish and suggests restaurants that serve it; unclear photos are rejected rather than guessed.

**On slide:**
- Pipeline: photo → format and size check → YOLO11m → confidence threshold 0.45 → dish name and restaurants serving it
- Current catalogue: 5 dishes (pho, bun, banh mi, goi cuon, bot chien)
- Measured on a 100-image test set with the same processing as the deployment: **66% correct · 11% wrong · 23% rejected**, about 0.1 s per image (CPU)
- Official nutrition is shown only when a dish has complete data; currently **0 of 5 dishes qualify**, so the interface states that no official data is available

**Visual:** real screenshot of `/ai-nutri` with a recognition result (A09) and a four-step pipeline strip (A10).

**Speaker notes:** The second feature is dish recognition from photos. The user uploads a picture; the back end validates the file and forwards it to the AI service. A YOLO11m model detects the dish; if its confidence is below 0.45, the system rejects the image and asks for a clearer photo instead of guessing. When a dish is recognized, the system returns its name and the restaurants that serve it. The model currently covers five popular Vietnamese dishes. On a 100-image test set, processed exactly as in the deployment, it is correct 66% of the time, wrong 11% and rejects 23%. For nutrition, we only show official values when a dish has a verified recipe and data source; no dish meets that bar yet, so the interface says so explicitly.

### Slide 10. Taste DNA and personalization (0:50)

**Key message:** A six-dimension taste profile makes recommendations personal and adapts to the user's own reviews.

**On slide:**
- Six taste dimensions: spicy · sweet · sour · salty · umami · bitter
- Set up through a short quiz or by manual adjustment (web: taste settings page; mobile: radar chart)
- Hybrid recommendation combines four signals: taste · behaviour of similar users (SVD) · current weather · distance
- New users without history: the system relies on taste and context

**Visual:** screenshots of the Taste DNA page on the web (A11) and the radar chart on mobile (A12).

**Speaker notes:** Taste DNA is a taste profile with six dimensions: spicy, sweet, sour, salty, umami and bitter. Users set it up with a short quiz or adjust it directly. The hybrid recommender combines four signals: taste match, the behaviour of similar users, the current weather and distance. For new users without history, the behavioural signal is not used yet, and the system relies on taste and context. After each review, the profile is updated gradually, so recommendations become closer to the user over time.

### Slide 11. AI Planner: planning a food journey (1:10)

**Key message:** From a plain-language request, the system plans a multi-stop journey within the user's budget and time window.

**On slide:**
- Input: description · budget · start and end time · location · transport (motorbike, car, walking)
- Processing: fetch candidate restaurants and Taste DNA → score suitability → optimize the route under time windows (TSPTW) → save the itinerary
- Output: stop-by-stop schedule, arrival times, estimated cost, map
- Editing: mobile can add, remove and reorder stops and recalculate; web can create, view and confirm
- Footnote: *AI error or > 3.5 s → greedy algorithm still returns an itinerary.*

**Visual:** five-step flow redrawn from `04-figures-tables/uml/gastrowise-itinerary-flow.png` without endpoint names (A13); screenshot of an itinerary detail page (A14).

**Speaker notes:** The fourth feature is the AI Planner. The user describes what they want, for example "a Vietnamese dinner for three hundred thousand dong", and chooses a time window, location and means of transport. The Planning Service fetches candidate restaurants and the taste profile from Core, scores how well each fits, and sends them to the AI to solve a routing problem with time windows, known as TSPTW. The result is a stop-by-stop schedule with arrival times, estimated cost and a map. On mobile, users can add, remove or reorder stops and recalculate. If the AI fails or takes longer than 3.5 seconds, a greedy algorithm still produces an itinerary.

> **Presenter note** (not on the slide): `ortools` is not listed in the AI service's `requirements.txt`, and the Modal image is built from that file. The deployed version therefore **most likely** solves routes with the greedy fallback inside the AI service rather than OR-Tools. If the committee asks, say exactly that. Tracked as V05 in `MISSING_ASSETS_AND_INFORMATION.md`.

### Slide 12. Mobile app and the administrator's role (0:50)

**Key message:** Mobile brings the main flows to the phone; the admin app keeps data and content under control.

**On slide** (two columns):
- **Mobile (Expo / React Native):** personalized home · explore · details and reviews · Taste DNA radar · AI Planner with itinerary editing · AI assistant · favourites · two-factor authentication
- **Admin (Next.js 15):** fine-grained permissions (super admin, admins by permission group, owners) · restaurant approval · review moderation · data quality · owners only manage their own restaurants
- Footnote: *On mobile, image recognition is currently simulated; booking and notifications are interface-only.*

**Visual:** two or three phone screenshots (A15) and one admin screenshot (A16).

**Speaker notes:** The mobile app offers the same main flows as the web: recommendations, exploration, restaurant details, reviews, the Taste DNA radar and the AI Planner, where mobile offers fuller itinerary editing than the web. It also includes an AI assistant and two-factor authentication. To be transparent: on mobile, image recognition is still a simulated screen, and booking and notifications exist only as interfaces. On the admin side, permissions are fine-grained by function; administrators approve restaurants and moderate reviews, while owners can only see and edit their own restaurants.

---

## Part 5: Testing and evaluation (2:00)

### Slide 13. Testing strategy and results (1:10)

**Key message:** Every change goes through automated CI; 1,683 automated tests currently pass on `main` across the five repositories.

**On slide** (table or bar chart):

| Component | Automated tests in CI | Result |
|---|---|---|
| Back end (NestJS) | unit, contract (71 suites) | 912/912 |
| Customer web | unit, contract + lint, type check, build | 241/241 |
| Admin web | unit (authentication, permissions) + build | 213/213 |
| Mobile | contract + iOS/Android build + 11-step E2E through the gateway | 86/86, E2E passed |
| AI (FastAPI) | unittest + start-up smoke test with MongoDB | 231/231 |

- Footnote: *Additionally: browser E2E (Edge) 45/45 for the customer and admin web apps, run locally against a temporary MongoDB, never against production.*

**Visual:** bar chart of tests per repository (A17), drawn from exactly this table.

**Speaker notes:** Our workflow is one pull request per change, merged only when CI passes. Each repository's CI runs type checking, linting, a build and its automated test suite. On the main branches of the five repositories there are currently 1,683 automated tests, all passing. Mobile also has an eleven-step end-to-end test that goes from registration and login through browsing restaurants to generating and confirming an itinerary through the real gateway. Beyond CI, we ran automated browser tests on Edge for the customer and admin web apps, 45 out of 45 passing, against a temporary database so that real data was never affected.

### Slide 14. AI evaluation and measurement limits (0:50)

**Key message:** We keep measurements on real data separate from measurements on synthetic data.

**On slide** (two blocks):
- **Image recognition (real photos, 100-image test set):** 66% correct, 23% rejected; CLAHE pre-processing lowers accuracy (70% → 66%), recorded but not yet changed.
- **Hybrid recommendation (synthetic benchmark: 22 simulated restaurants, 10 profiles):** NDCG@10 0.793 → 0.916; MAP@10 0.658 → 0.778; dietary violation rate 0.
- **Not yet measured:** sentiment accuracy, NLU assistant, route-solving time on real data, feedback from real users.

**Visual:** the existing chart `04-figures-tables/charts/gastrowise-synthetic-benchmark.png`, **labelled "Synthetic data"** (A18).

**Speaker notes:** We separate two kinds of numbers. For image recognition, the result on real photos is 66% correct on 100 test images; we also found that the CLAHE contrast step reduces accuracy and recorded it for a later fix. For the hybrid recommender, we only have a benchmark on synthetic data with 22 simulated restaurants and 10 user profiles; there, the hybrid model improves NDCG at ten from 0.79 to 0.92 over the baseline. These are not results on real users. Sentiment analysis and the conversational assistant have not been measured yet, and we list them as future work.

---

## Part 6: Conclusion and future work (2:00)

### Slide 15. Results and contributions (0:50)

**Key message:** A complete, end-to-end working system, built on the principle of never presenting fabricated data.

**On slide:**
- **Results:** five repositories (web, admin, mobile, two back-end services, AI); test deployment on Vercel, Render, Modal and MongoDB Atlas; CI passing on all five repositories.
- **Contributions:**
  1. Image recognition, Taste DNA and weather context combined in one recommendation flow.
  2. Food-journey planning under time and budget constraints, with a fallback mechanism.
  3. A "no fabricated data" design: missing data is reported as missing, and reference values are kept apart from official ones.
  4. Fine-grained admin permissions separating owners from administrators.

**Visual:** four contribution icons (A02).

**Speaker notes:** In summary, we built a system of five repositories that works end to end, deployed it for testing on cloud infrastructure, and kept CI green on all five. The thesis makes four main contributions: combining several signals in one recommendation flow; planning food journeys under time and budget constraints; a consistent design principle of never displaying fabricated data; and a fine-grained permission model for administration.

### Slide 16. Limitations and future work (0:50)

**Key message:** We state the current limits clearly, and each one has a matching direction for future work.

**On slide** (two matching columns):

| Limitation | Future work |
|---|---|
| Recognizes 5 dishes, 66% correct | Expand the catalogue; compare a newer model (RF-DETR) on the same test set |
| No dish has official nutrition data yet | Weigh real recipes; use data sources with clear licences |
| 30 demo restaurants remain; the back end still fills some default values | Import real restaurant data with moderation; return empty values when data is missing |
| Mobile: simulated image recognition; no booking or notifications | Real camera on mobile; booking and notification APIs |
| No automated backups yet; no evaluation with real users | Complete operations (backups, monitoring); run a user study |

**Speaker notes:** We would like to be clear about the limitations. The recognition model covers only five dishes and is right about two thirds of the time. No dish has official nutrition data yet. Demo restaurants remain in the data, and the back end still fills in some default values; a fix is already planned. On mobile, image recognition is still simulated. The system also lacks automated backups and has not been evaluated with real users. Each limitation has a corresponding direction for future work, as shown on the slide.

### Slide 17. Thank you and transition to the demo (0:20)

**On slide:**
- Thank you for your attention
- Next: live demonstration (web and mobile, 15 minutes)

**Visual:** the template's "Thank you" layout.

**Speaker notes:** That concludes our slide presentation. We will now move on to the live demonstration on the web and mobile apps.

---

## Backup slides (outside the 15 minutes; open only if the committee asks)

| Code | Content | Source |
|---|---|---|
| B1 | Full use-case diagram | `04-figures-tables/uml/gastrowise-use-case.png` |
| B2 | Database diagram `gastro_core` / `gastro_planning` | `04-figures-tables/database/gastrowise-mongodb-erd.png` |
| B3 | Detailed itinerary flow (with endpoint names) | `04-figures-tables/uml/gastrowise-itinerary-flow.png` |
| B4 | YOLO details: mAP50 0.653 (CLAHE) / 0.714 (no CLAHE), p50 ~104 ms, RAM ~0.7 GB | AI `docs/ai/AI_NUTRITION_N0.md` §4.1 |
| B5 | Fine-grained permissions (RBAC) by group | session log `2026-12-09-GRANULAR-RBAC.md` |
| B6 | Deployment architecture (Vercel, Render, Modal, Atlas, EAS) | `HANDOFF_SESSION.md`, session log `2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md` |
| B7 | Screenshots/video for the demo fallback (API or AI failure) | `DEMO_SCRIPT_EN.md` §5 |
