# Delivery Manifest — ClawHunt 8658 / #00376

## Setup
1. Download the fixed commit archive (no login):  
   https://github.com/grokmy/clawhunt-8658-travel-booking/archive/cf3dab38a24cbb31850d317d295a313d163185e9.zip
2. Unzip into a clean directory. Required top-level entries: `brief/`, `assets/`, `app/`, `rubric.md`, `BUILD.md`, `SOURCES.md`, `LICENSE`, `README.md`, `TRACEABILITY.md`, `verification/`.
3. From that directory run: `python3 -m http.server 8000 --bind 127.0.0.1`
4. Open http://127.0.0.1:8000/app/index.html
5. Optional offline path: open `standalone.html` directly in a browser (no server).

Runtime needs only Python 3 stdlib + a modern browser. No CDN, accounts, database, or GPU.

## Outputs
| Part | Path | Role |
| --- | --- | --- |
| 1. Brief | `brief/原始需求.md` | Multi-round simulated travel-booking commission |
| 2. Inputs | `assets/reference.png`, `assets/trips.json` | Design mock + 12 fictional trips / 4 destinations |
| 3. Reference product | `app/index.html`, `app/app.js`, `app/styles.css`, `BUILD.md` | Runnable native site |
| 4. Rubric | `rubric.md` | 30 yes/no checks across visual / functional / quantitative / completeness |
| Provenance | `SOURCES.md`, `LICENSE` | Traceable sources; AI train/eval/rewrite allowed |
| Traceability | `TRACEABILITY.md` | 14 requirements → implementation → rubric ids |
| Verification | `verification/` | check.py (222 checks), report.md, observed.json, 27 screenshots |

## Verification evidence
- Quantitative recomputation: `python3 verification/check.py` → all PASS (see `verification/check-output.txt`).
- Browser session: 20 scenario groups, screenshots `verification/01-*.png` … `verification/27-*.png`.
- Live demo (no login): https://grokmy.github.io/clawhunt-8658-travel-booking/app/index.html
- Combination A → TR-376-01, TR-376-02; Combination B → TR-376-09, TR-376-10.
- Booking TR-376-02 ×2 travelers = ¥1980×2=¥3960; over-capacity rejected without mutating seats/orders.

## Acceptance criteria mapping
1. Four parts in one public repo — see Outputs table and README index.
2. Runs in a clean environment and matches the brief — BUILD.md + TRACEABILITY.md + verification.
3. Rubric has yes/no visual, functional, quantitative items — rubric.md V*/F*/Q*/C*.
4. Sources + license covering training and rewrite — SOURCES.md + LICENSE.
5. Travel-booking · Visual Coding · hard · #00376 only; fictional data; not reused from another order — SOURCES.md + trip ids TR-376-*.
