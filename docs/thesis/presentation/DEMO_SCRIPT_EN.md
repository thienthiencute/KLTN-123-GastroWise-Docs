# GastroWise: 15-minute demo script (English)

> **For:** the presenting team (the person operating the machine and the person narrating).
> **Duration:** 15:00, immediately after the 15-minute slide presentation.
> **Priority:** customer web app and mobile. The admin app is opened only if the committee asks (§6).
> **Vietnamese version:** [`DEMO_SCRIPT_VI.md`](DEMO_SCRIPT_VI.md).
>
> **Read first:** this script is based on checks made on 14 Dec 2026 (§1). Anything not yet verified is marked **[CHECK AT REHEARSAL]**. Do not treat a step as working until it has succeeded in rehearsal.
>
> This document contains no passwords, keys or secrets. The team keeps the demo account details privately.

---

## 1. Environment status checked (14 Dec 2026)

Public GET requests only: no login, no data written.

| Component | Result | Note for the demo |
|---|---|---|
| Customer web (Vercel Production) | Home, `/explore`, `/ai-nutri`, `/ai-planner`, `/profile/taste-dna` all return 200 | First load took about 31 s (Core was asleep) → **warm up beforehand** |
| Core Service (Render) | `/health` 200; restaurant list 200 | 134 public restaurants, 30 of them with "(Demo)" in the name |
| Planning Service (Render) | `/health/ready` 200 | First call took about 33 s → warm up beforehand |
| Weather recommendation (Core → AI on Modal) | 1st call: **503** (AI cold start); 2nd call: 200 with a weather banner | The AI must be warmed up |
| Hybrid recommendation (guest) | 200, `isColdStart: true` | New users: taste and context only |
| Nutrition (feature B) | 200; 5 of 5 dishes `official: false` | The UI will say "no official data yet". **This is the intended behaviour**, not a bug |
| Image recognition, login, Taste DNA, itinerary generation | **Not checked** (all POST/PATCH; nothing is sent to production without a user) | **[CHECK AT REHEARSAL]** |
| Mobile | The published EAS Preview is the 5 Dec bundle, **before** the Mobile-1 fake-data fix (Mobile PR #8, merged 14 Dec) | See §2.4 |

Known issues in production data (do not show them in close-up):
- The back end still fills in a default phone number, price and opening hours for restaurants with missing data (R01; BE-1 not started). Do not zoom in on or read out restaurant phone numbers.
- The recognition result card shows kcal and macros from a hand-written table that is **not verified**. If the card shows a kcal value, the narrator states that it is a reference value.

---

## 2. Preparation

### 2.1 The day before (during rehearsal)

| # | Task | Who | Done |
|---|---|---|---|
| P1 | Create or choose **one customer demo account** in production (register through the UI). Keep the credentials privately, **not** in the repository | Team | ☐ |
| P2 | Log in with that account and set up Taste DNA (e.g. high spicy, low sweet) | Team | ☐ |
| P3 | Generate **one sample itinerary** with the AI Planner in advance (fallback for D5) | Team | ☐ |
| P4 | Pick one restaurant for D2 with photos, a menu and reviews. Note whether it is a "(Demo)" restaurant | Team | ☐ |
| P5 | Prepare the images for D3 (§2.3) | Team | ☐ |
| P6 | Run the mobile app as in §2.4 and log in with the P1 account | Team | ☐ |
| P7 | Run D1–D7 end to end with a timer. Note any step that fails | Team | ☐ |
| P8 | Screen-record a successful run of D1–D7 and take screenshots of each step → fallback material (§5) | Team | ☐ |
| P9 | (Optional) To demo the admin app: confirm an admin account exists in production. If not, use screenshots only | Team | ☐ |

### 2.2 Thirty minutes before the defense (warm-up)

Render (free tier) and Modal sleep when idle; the first call may take 30 s or return 503.

1. Open the customer web home page and wait for it to load.
2. Open `/explore`, `/ai-planner`, `/ai-nutri`.
3. Reload the home page until the weather banner appears (the AI is awake).
4. Run one recognition (D3) so the AI loads the YOLO model.
5. Open the mobile app and pull to refresh the home screen.
6. Repeat steps 1 and 3 about five minutes before the demo starts.

Browser tabs, in order: (1) home page, logged in; (2) `/explore`; (3) `/ai-nutri`; (4) `/profile/taste-dna`; (5) `/ai-planner`; (6) the P3 sample itinerary; (7) the folder with fallback videos and screenshots.

### 2.3 Images for recognition (step D3)

Taken from the **test split** of the AI repository (`datasets/test/images/`), which the model did not see in training. Confidence values come from `tests/contracts/fixtures/predict_food_golden.json`:

| Priority | Dish | File | Measured confidence |
|---|---|---|---|
| 1 | Goi cuon | `0908_png.rf.65b1da8874bc38221f579d1ab9ebdb80.jpg` | 0.88 |
| 2 | Bot chien | `0414_jpg.rf.100d455127e8c261bea3b952db6e161c.jpg` | 0.89 |
| 3 | Banh mi | `0754_png.rf.b4883de71cd20148deea934a3f58b643.jpg` | 0.87 |
| Rejection | A dish outside the catalogue (e.g. pizza) | **A photo taken by the team** (not from the internet) | must be rejected |

Pho and bun have lower confidence (0.63–0.69); do not use them as the main image. During the demo, say "this image comes from the test set, which the model did not see during training".

### 2.4 Mobile

Two options; choose during rehearsal:

| Option | Description | Pros | Cons |
|---|---|---|---|
| **A (recommended)** | Run the app from current Mobile `main` (`fac4aa0`) with Expo on a team laptop, `.env` pointing to Core and Planning on Render, opened on the phone with Expo Go or a development build | Includes the Mobile-1 fix (no fake phone, photo or rating) | Laptop and phone must share a network; must be tested first |
| B | Use the currently published EAS Preview | No laptop needed | 5 Dec bundle: **still** shows phone `0912345678`, Unsplash photos and a fake 4.8 rating (fixed on `main` but not published, Q14). If used, avoid restaurant detail screens |

Publishing a new EAS update is the team's decision (Q14) and outside this document.

Showing the phone on the projector: screen mirroring (AirPlay/QuickTime for iPhone, scrcpy for Android) **[CHECK AT REHEARSAL]**.

---

## 3. Time allocation

| Step | Duration | Ends at | Content |
|---|---|---|---|
| D1 | 1:00 | 1:00 | Introduction, login, home page |
| D2 | 3:00 | 4:00 | Explore, search, restaurant detail, reviews |
| D3 | 3:00 | 7:00 | Dish recognition from a photo and restaurant suggestions |
| D4 | 2:00 | 9:00 | Taste DNA and personalization |
| D5 | 3:00 | 12:00 | AI Planner: planning a food journey |
| D6 | 2:00 | 14:00 | Mobile: same account, same data |
| D7 | 1:00 | 15:00 | Demo wrap-up |

Timing rule: if a step runs more than 30 seconds over plan, switch to that step's fallback material immediately.

---

## 4. Step-by-step script

### D1. Introduction and starting point (1:00)

- **Business purpose:** show the committee that the system runs on the deployed environment and that the user is logged in.
- **Start:** tab (1), customer web home page, **logged out**.
- **Actions:**
  1. Point at the address bar: this is the Vercel deployment, with data from Core on Render.
  2. Click Log in and enter the P1 demo account (email pre-typed; never read the password aloud or show it on screen).
  3. Back on the home page, point out the weather banner and the recommendation block. **Do not** point at the "4.9 / 5 (AI Rating)" and "178+ Quán" box at the top: it is hard-coded UI text, not data (F01).
- **Expected result:** login succeeds; the home page shows the current weather banner and recommended restaurants.
- **Value for the user:** recommendations based on weather and taste as soon as the app opens.
- **Data needed:** the P1 account.
- **Fallback:** no weather banner (AI 503) → say "the AI service is starting up; the system keeps working and falls back to nearby restaurants", then continue. Login fails → show the D1 screenshot and continue D2 as a guest (D2 does not require login).

**Suggested narration:** "This is GastroWise running on the test deployment. After logging in, the home page shows the current weather and suitable restaurants."

### D2. Discovering, searching and viewing a restaurant (3:00)

- **Business purpose:** the core flow, from a need to a specific restaurant with enough information to decide.
- **Start:** tab (2), `/explore`.
- **Actions:**
  1. Type a keyword (e.g. "pho" or "bun") and search (0:30).
  2. Turn on "Open now", choose a minimum rating, change the sort order (0:30).
  3. Open the restaurant chosen in P4 (0:15).
  4. On the detail page: information, photos, menu, map (0:45).
  5. Scroll to reviews: stars and text; mention the one-review-per-account rule and sentiment analysis (0:30).
  6. Click Favourite, open the Favourites page to show the saved restaurant (0:30).
- **Expected result:** the list changes with the keyword and filters; the detail page shows information, and missing fields read "Not available yet"; the restaurant appears in Favourites.
- **Value for the user:** from "what do I want to eat" to "where do I eat it" on one screen, with honest information.
- **Data needed:** the P4 restaurant. If it is labelled "(Demo)", say: "This is a demo record, labelled to distinguish it from real restaurants."
- **Do not:** write a new review in production; zoom in on the restaurant's phone number (issue R01, §1).
- **Fallback:** API slower than 10 s → open the fallback tab, show the D2 screenshots, narrate as planned and say "these are screenshots from the rehearsal".

### D3. AI dish recognition and restaurant suggestions (3:00)

- **Business purpose:** from a food photo, find out what the dish is and where to eat it.
- **Start:** tab (3), `/ai-nutri`.
- **Actions:**
  1. Introduce: the model recognizes five dishes; the image comes from the test set (0:20).
  2. Upload the goi cuon image (§2.3) and wait for the result (0:40).
  3. Point out the dish name, confidence and suggested restaurants; open one restaurant if time allows (0:40).
  4. Scroll to the nutrition section: point out "no official data yet". Turn on the FNDDS reference values and point out the accompanying source notice (0:40).
  5. Upload the team's out-of-catalogue photo and point out the rejection message (0:40).
- **Expected result:**
  - Goi cuon image: correct dish name, confidence around 0.88, a list of restaurants (**[CHECK AT REHEARSAL]**: the list depends on menu data and may contain only demo restaurants or be empty).
  - Nutrition section: no official values; reference values appear only when turned on, with a notice.
  - Out-of-catalogue image: a message that the image is unclear or the dish is outside the catalogue, and no dish name.
- **Value for the user:** a photo is enough to find where to eat; the system does not guess and does not invent nutrition values.
- **Say explicitly:** "The model is correct 66% of the time on a 100-image test set. The kcal value on the recognition card is a reference value and not verified; official nutrition appears only when the data is complete."
- **Fallback:**
  - 503 or more than 30 s (AI asleep) → retry once; if it still fails, play the D3 video and say "this video was recorded during rehearsal on …".
  - No suggested restaurants → explain that suggestions rely on entered menu data, and menu data for real restaurants is still limited (a limitation stated on slide 16).

### D4. Taste DNA and personalization (2:00)

- **Business purpose:** the user describes their own taste, and the system uses that profile for recommendations.
- **Start:** tab (4), `/profile/taste-dna`.
- **Actions:**
  1. Point out the six taste dimensions and the current values (set in P2) (0:30).
  2. Increase "spicy", decrease "sweet", click Save (0:30).
  3. Go to the home page and point out the personalized recommendations (0:40).
  4. Explain how the profile updates after each review (0:20).
- **Expected result:** save succeeds with a confirmation; reloading keeps the new values; the home page shows recommendations.
- **Value for the user:** recommendations based on their own taste, not a generic list.
- **Say explicitly:** **do not promise** that the list will change immediately. An account with little history is a "new user" case: the system relies on taste and context, and results depend on the restaurant data available. **[CHECK AT REHEARSAL]** whether the list visibly changes, and choose the narration accordingly.
- **Fallback:** save fails → show the D4 before/after screenshots and explain the flow.

### D5. AI Planner: planning a food journey (3:00)

- **Business purpose:** turn a plain-language wish into a multi-stop schedule within budget and time window.
- **Start:** tab (5), `/ai-planner`.
- **Actions:**
  1. Enter a description, e.g. "Vietnamese dinner tonight, I like spicy food"; a budget (e.g. 300,000 VND); start and end time; transport: motorbike (0:45).
  2. Click generate; while waiting, narrate the processing steps (Planning fetches candidates and Taste DNA, the AI optimizes a time-window route) (0:45).
  3. On the itinerary detail page: stops, arrival times, estimated cost, map (0:50).
  4. Click Confirm itinerary (0:20).
  5. Move to mobile (D6) (0:20).
- **Expected result:** redirect to `/itinerary/<id>` with a list of stops, total cost within budget **[CHECK AT REHEARSAL]**, confirmation succeeds.
- **Value for the user:** no need to work out time, cost and route by hand.
- **If the committee asks about the algorithm:** "The design uses OR-Tools to solve TSPTW with a greedy fallback. The deployed build does not install OR-Tools, so it most likely runs the greedy algorithm; we have recorded this for verification." Do not claim the demo uses OR-Tools.
- **Fallback:**
  - Generation fails or takes over 30 s → open tab (6), the P3 sample itinerary, and say "this itinerary was generated during rehearsal with the same feature".
  - Detail page fails → play the D5 video.

### D6. Mobile: same account, same data (2:00)

- **Business purpose:** show continuity: data created on the web is immediately available on the phone.
- **Start:** mobile app logged in with the P1 account, mirrored to the projector.
- **Actions:**
  1. Mobile home: recommended restaurants (0:20).
  2. Profile → Taste DNA: the radar shows the values just changed in D4 (0:30).
  3. Itineraries tab: open the itinerary created in D5 (0:30).
  4. Reorder or remove a stop, then recalculate; point out the changed arrival times (0:30).
  5. (If time allows) open the AI assistant and ask a short question (0:10).
- **Expected result:** the radar matches D4; the D5 itinerary is listed; recalculation succeeds **[CHECK AT REHEARSAL]**.
- **Value for the user:** plan on a computer, then take it along and adjust it on the phone.
- **Do not:** present the mobile AI-Nutri screen as a real feature (it simulates three sample dishes); open Booking or Notifications (interface only). With option B in §2.4: do not open restaurant details.
- **Fallback:** the app cannot connect → play the mobile video recorded in P8 and say it was recorded beforehand.

### D7. Demo wrap-up (1:00)

- **Action:** return to slide 17 or a summary slide.
- **Suggested narration:** "We have shown four main flows: discovering restaurants, recognizing dishes from photos, personalization with Taste DNA, and planning journeys with AI, on both web and mobile with the same account. The unfinished parts, namely image recognition on mobile, booking, notifications and official nutrition data, were covered in the limitations. Thank you; we are happy to take your questions."

---

## 5. Fallback material

| Code | Content | Format | Required label on the material |
|---|---|---|---|
| F-D1 | Logged-in home page with weather banner | PNG | "Screenshot from rehearsal, date …" |
| F-D2 | Explore → restaurant detail → Favourites | PNG (3–4 images) | as above |
| F-D3 | Goi cuon recognition + nutrition section + rejected image | Video, 60–90 s | "Video recorded during rehearsal, date …" |
| F-D4 | Taste DNA before and after saving | PNG | as F-D1 |
| F-D5 | Itinerary generation to the detail page | Video, 60–90 s | as F-D3 |
| F-D6 | Mobile: radar, itinerary, recalculation | Video, 60 s | as F-D3 |

Rule: fallback material is always introduced as pre-recorded, never presented as a live result.

---

## 6. Admin app (only if the committee asks; outside the 15 minutes)

- **Condition:** an admin account exists in production (P9). If not confirmed, show screenshots only (A16).
- **Short flow (≤ 1 min):** log in to Admin → restaurant approval queue → review moderation → data quality; explain that owners only see their own restaurants.
- **Do not click** approve, delete or edit in production. Do not open the simulated "AI" buttons on the Restaurants and Menu pages (`handleGenerateAiInfo` and `handleSimulateScan` are still simulations).

---

## 7. Anticipated questions and answer points

| Question | Answer points (evidence-based) |
|---|---|
| How accurate is image recognition? | 66% correct, 23% rejected, 11% wrong on 100 test images, processed as in the deployment. 70% without CLAHE. Only five dishes so far |
| Where do the NDCG figures come from? | A synthetic benchmark (22 simulated restaurants, 10 profiles, seed 42). Not yet measured on real users |
| Does the planner really use OR-Tools? | The design has OR-Tools with a greedy fallback; the deployed build does not install OR-Tools, so it most likely runs the greedy algorithm; this is recorded |
| Where does the restaurant data come from; are there fake restaurants? | 134 public restaurants, 30 of them demo records labelled "(Demo)". Source of the remaining restaurants: **the team must confirm before the defense** (I07). A plan to hide demo restaurants from public APIs was approved (Q106) but not yet implemented |
| Why is no nutrition shown? | Official values appear only when the recipe has been weighed and the data source has a clear licence; no dish qualifies yet. We chose not to invent numbers |
| How is security handled? | JWT; permissions enforced in the back end (permission and ownership checks); internal keys between services; the AI service is not exposed to the internet |
| Is the system production-ready? | No. Automated backups are missing (the backup workflow is failing), and demo data and default values remain. It is a test environment |
