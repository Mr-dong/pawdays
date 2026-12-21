# PawDays

[Open PawDays](https://pawdays-care.rubyhedgehog8.chatgpt.site) · [Kaggle Notebook](https://www.kaggle.com/code/ericzdy/pawdays-matching-care-days-for-long-wait-pets) · [Training and evaluation source](PawDays.ipynb)

PawDays is a browser-based fundraising application for PetFinder.my – AI Fur Good. A rescue can offer an extra two days of matching to one dog and one cat per eight-pet round. The offer is driven by a small model trained on historical adoption outcomes.

## Run the site

Open `index.html` in a modern browser, or run `python3 -m http.server 8000 --bind 127.0.0.1` here and open http://127.0.0.1:8000/. No build, backend, payment account, API key, cookies or live listing data is needed. Publish this directory as a static site. For GitHub Pages choose the main branch and repository root.

- **Try a fresh profile.** Before a gift, open Shelter desk. Replace Kaya with Sunny, set Sterilized to No and age to 2 months. Then change only the age to 14 months. Watch the dog slot move from Bean to Sunny, apply, and try the resulting checkout. One profile may be replaced per round. The slot supplies the illustration.
- **Test the ledger.** A declined payment makes no entry. A confirmed three-day gift for the initial Kaya campaign adds RM 30 plus RM 20. Under My impact, export the CSV or reverse the gift. The reset button in the footer clears simulated transactions for this origin.
- **Explore assumptions.** In How it works, change donor count, gift size and matched slots. See the cost assumptions in the notebook.
- **Run checks.** Use `node tests/engine.cjs`. Tests target the checked-in model. When training with other library versions, review possible numerical drift before updating the reference value.

## Reproduce the model

Open the linked Kaggle Notebook, or attach [PetFinder.my – AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good/data) to `PawDays.ipynb`. The only input used is `petfinder-adoption-prediction/train/train.csv`. Run all cells on CPU with Internet off. For local execution, use Python 3.12, install `requirements.txt` into an isolated environment, set `PETFINDER_DATA` to the extracted data directory, then run the notebook in that environment. Outputs include `model.js`, `metrics.json`, synthetic ledger checks, cost scenarios, and `pawdays-site.zip`. The ZIP rebuilds the website and engine tests. No raw competition records are distributed.

The label is AdoptionSpeed 4, no adoption recorded after 100 days. Single-pet listings only. Five folds are grouped by RescuerID. A consistent tie order for rescuers with equal listing counts keeps the original split across CPU platforms. The first 16 characters of the split fingerprint are `7ee36ee89caebfe4`. In same-species groups of four, the average share of true long waits among simulated recipients is 44.5% versus 26.6% at random. The model does not estimate donations or medical need. Full error analysis is in the notebook.

## Code map

- `index.html`, `style.css`, `app.js` implement the UI, local persistence, browser locks where supported, postcard downloads and CSV export.
- `art.js` and `paw.svg` contain original vector artwork. Pet stories, sponsors, names and balances are fictional.
- `engine.js` handles scoring, quotas, integer MYR accounting, stale quotes, replay protection and reversals. `model.js` contains the exported gradient-boosted trees and held-out metrics.
- Fonts are DM Sans and Fraunces from Google Fonts. Their SIL Open Font License texts are in `fonts/`.

## Scope

All gifts, partner identities and transfers are simulated. State is per browser and is easy to reset. Do not enter real personal or financial data. Never use this browser ledger for real payments. A real integration needs authenticated intake, signed confirmation events, server-side idempotency, atomic quotas and campaign caps, account-level abuse monitoring, settlement review and an appeals process. The product makes no automated requests to PetFinder.my.
