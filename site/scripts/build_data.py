"""Build the JSON files the website reads.

Run from the `site/` folder:   python scripts/build_data.py
Needs: numpy, scipy, pandas (pip install numpy scipy pandas)

Reads the project CSVs and notebook in the parent folder and writes to src/data/:
  - oasis1_points.json / oasis2_points.json : per-scan normalized regional volumes + group
  - fits.json        : OASIS-1 age-model parameters (same code as 301Project.ipynb)
  - preview.json     : first rows of each dataset for the preview tables
  - notebook.json    : notebook cells (markdown + code) for the Code page
The website itself never needs Python; these JSON files are committed.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
import scipy.optimize

ROOT = Path(__file__).resolve().parents[2]          # the "WEBSITE READY" folder
OUT = Path(__file__).resolve().parents[1] / "src" / "data"
OUT.mkdir(parents=True, exist_ok=True)

regions = ["frontal", "parietal", "temporal", "occipital", "hippocampus"]


# ---------------------------------------------------------------- OASIS-1
o1 = pd.read_csv(ROOT / "oasis1_project_table.csv")
o1 = o1[o1["is_repeat_scan"] == False].copy()                       # first scans only
missing = o1["demo_CDR"].isna()
o1.loc[missing & (o1["demo_Age"] < 60), "demo_CDR"] = 0.0            # under-60 missing CDR -> 0
o1 = o1[o1["demo_CDR"].notna()].copy()
for r in regions:
    o1[r + "_norm"] = o1[r + "_total"] / o1["demo_eTIV"]
o1["group"] = np.where(o1["demo_CDR"] == 0, "nondemented", "demented")


# ---- age models, copied from the notebook (chi-squared + scipy.optimize.minimize)
def chi_squared_linear(params, data, x):
    fit = params[0] + params[1] * x
    return np.sum((data - fit) ** 2 / fit)


def chi_squared_quadratic(params, data, x):
    fit = params[0] + params[1] * x + params[2] * x ** 2
    return np.sum((data - fit) ** 2 / fit)


def make_bounds(data, x):
    m = np.mean(data)
    x_max = np.max(np.abs(x))
    return [(0.5 * m, 1.5 * m), (-0.3 * m / x_max, 0.3 * m / x_max), (-0.3 * m / x_max ** 2, 0.3 * m / x_max ** 2)]


def to_b(c0, c1, c2, age_ref):
    b2 = c2 / 100
    b1 = c1 / 10 - 2 * age_ref * c2 / 100
    b0 = c0 - age_ref * c1 / 10 + age_ref ** 2 * c2 / 100
    return b0, b1, b2


def fit_age_models(data, ages):
    age_ref = np.mean(ages)
    x = (ages - age_ref) / 10
    bounds = make_bounds(data, x)
    ans_lin = scipy.optimize.minimize(chi_squared_linear, [np.mean(data), 0], args=(data, x), bounds=bounds[:2])
    ans_quad = scipy.optimize.minimize(chi_squared_quadratic, [ans_lin.x[0], ans_lin.x[1], 0], args=(data, x),
                                       bounds=bounds)
    return to_b(ans_lin.x[0], ans_lin.x[1], 0, age_ref), to_b(*ans_quad.x, age_ref)


# Retained model per region/group, from the notebook's residual-bootstrap test (b2 95% CI excludes 0)
retained = {("occipital", "nondemented"): "quadratic", ("hippocampus", "nondemented"): "quadratic"}

fits = {}
for r in regions:
    fits[r] = {}
    for g in ["nondemented", "demented"]:
        sub = o1[o1["group"] == g]
        ages = sub["demo_Age"].values.astype(float)
        b_lin, b_quad = fit_age_models(sub[r + "_norm"].values, ages)
        kind = retained.get((r, g), "linear")
        fits[r][g] = {
            "retained": kind,
            "b": [float(v) for v in (b_quad if kind == "quadratic" else b_lin)],
            "b_lin": [float(v) for v in b_lin],
            "b_quad": [float(v) for v in b_quad],
            "age_min": float(ages.min()),
            "age_max": float(ages.max()),
            "n": int(len(sub)),
        }
        print(f"{r:12s} {g:12s} n={len(sub):3d}  lin b0={b_lin[0]:.5f} b1={b_lin[1]:.5f}   "
              f"quad b0={b_quad[0]:.5f} b1={b_quad[1]:.5f} b2={b_quad[2]:.5f}")

# ---- normative band for the frozen healthy curve (notebook cells 59, 76 and 78)
# z = (y - y_hat) / sqrt(sigma_ij^2 + sigma_n^2), so the band y_hat +/- k*sqrt(...) is exactly |z| = k.
#   sigma_n  = np.std of the OASIS-1 nondemented residuals of the retained model
#   sigma_ij = spread of the 1,000 residual-bootstrap curves at each age
BAND_AGES = np.round(np.arange(15, 100.01, 0.5), 2)
rng = np.random.default_rng(301)
for r in regions:
    sub = o1[o1["group"] == "nondemented"]
    ages = sub["demo_Age"].values.astype(float)
    data = sub[r + "_norm"].values
    age_ref = np.mean(ages)
    x = (ages - age_ref) / 10
    bounds = make_bounds(data, x)
    quad = fits[r]["nondemented"]["retained"] == "quadratic"
    ans_lin = scipy.optimize.minimize(chi_squared_linear, [np.mean(data), 0], args=(data, x), bounds=bounds[:2])
    if quad:
        ans = scipy.optimize.minimize(chi_squared_quadratic, [ans_lin.x[0], ans_lin.x[1], 0], args=(data, x), bounds=bounds)
        fit = ans.x[0] + ans.x[1] * x + ans.x[2] * x ** 2
        fun, b_args = chi_squared_quadratic, bounds
    else:
        ans = ans_lin
        fit = ans.x[0] + ans.x[1] * x
        fun, b_args = chi_squared_linear, bounds[:2]
    resid = data - fit
    sigma_n = float(np.std(resid))
    boot = []
    for _ in range(1000):
        samp = fit + rng.choice(resid, size=len(resid), replace=True)
        a = scipy.optimize.minimize(fun, ans.x, args=(samp, x), bounds=b_args)
        if a.fun < 0:                      # invalid replicate (curve crossed zero), dropped as in the notebook
            continue
        c = list(a.x) + ([0.0] if not quad else [])
        boot.append(to_b(c[0], c[1], c[2], age_ref))
    boot = np.array(boot)
    curves = boot[:, [0]] + boot[:, [1]] * BAND_AGES + boot[:, [2]] * BAND_AGES ** 2
    sigma_ij = np.std(curves, axis=0)
    fits[r]["nondemented"]["sigma_n"] = round(sigma_n, 5)
    fits[r]["nondemented"]["band"] = {"ages": BAND_AGES.tolist(), "sigma_ij": [round(float(v), 5) for v in sigma_ij]}
    print(f"{r:12s} sigma_n={sigma_n:.4f}  median sigma_ij/sigma_n (ages 60-98)="
          f"{np.median(sigma_ij[(BAND_AGES >= 60) & (BAND_AGES <= 98)]) / sigma_n:.3f}  reps={len(boot)}")

# ---------------------------------------------------------------- OASIS-2
o2 = pd.read_csv(ROOT / "oasis2_project_table.csv").sort_values(["subject_id", "visit"]).copy()
first_age = o2.groupby("subject_id")["demo_Age"].transform("first")
o2["age"] = first_age + o2["mr_delay_days"] / 365.25
cdr_first = o2.groupby("subject_id")["demo_CDR"].first()
cdr_later = o2.groupby("subject_id")["demo_CDR"].apply(lambda s: s.iloc[1:].max())
g2 = pd.Series("nondemented", index=cdr_first.index)
g2[cdr_first > 0] = "demented"
g2[(cdr_first == 0) & (cdr_later > 0)] = "converted"
o2["group"] = o2["subject_id"].map(g2)
for r in regions:
    o2[r + "_norm"] = o2[r + "_total"] / o2["demo_eTIV"]

print("OASIS-1 groups:", o1["group"].value_counts().to_dict())
print("OASIS-2 subjects:", g2.value_counts().to_dict(), "visits:", o2["group"].value_counts().to_dict())


def points(df, age_col, extra):
    rows = []
    for _, row in df.iterrows():
        d = {"age": round(float(row[age_col]), 2), "group": row["group"]}
        for r in regions:
            d[r] = round(float(row[r + "_norm"]), 4)
        for k in extra:
            d[k] = row[k] if not (isinstance(row[k], float) and np.isnan(row[k])) else None
        rows.append(d)
    return rows


(OUT / "oasis1_points.json").write_text(json.dumps(points(o1, "demo_Age", ["session_id", "demo_CDR"])))
(OUT / "oasis2_points.json").write_text(json.dumps(points(o2, "age", ["session_id", "subject_id", "visit", "demo_CDR"])))
(OUT / "fits.json").write_text(json.dumps(fits, indent=1))

# ---------------------------------------------------------------- previews
raw1 = pd.read_csv(ROOT / "oasis1_project_table.csv")
raw2 = pd.read_csv(ROOT / "oasis2_project_table.csv")
cols1 = ["session_id", "demo_M/F", "demo_Age", "demo_Educ", "demo_SES", "demo_MMSE", "demo_CDR", "demo_eTIV",
         "demo_nWBV", "hippocampus_total", "frontal_total", "parietal_total", "temporal_total", "occipital_total"]
cols2 = ["session_id", "subject_id", "visit", "mr_delay_days", "group", "demo_M/F", "demo_Age", "demo_MMSE",
         "demo_CDR", "demo_eTIV", "hippocampus_total", "frontal_total", "temporal_total"]


def preview(df, cols, n=8):
    p = df[cols].head(n).copy()
    for c in p.columns:
        if p[c].dtype.kind == "f":
            p[c] = p[c].round(3)
    p = p.astype(object).where(p.notna(), None)
    return {"columns": cols, "rows": p.values.tolist(), "shape": list(df.shape)}


(OUT / "preview.json").write_text(json.dumps({"oasis1": preview(raw1, cols1), "oasis2": preview(raw2, cols2)}))

# ---------------------------------------------------------------- notebook
nb = json.loads((ROOT / "301Project.ipynb").read_text())
cells = []
for n, c in enumerate(nb["cells"]):
    src = "".join(c["source"]).strip()
    if not src:
        continue
    # n = original notebook cell index, used to place each cell's figures beside it
    cells.append({"n": n, "type": c["cell_type"], "source": src})

# Section 7d (predicted vs. observed OASIS-2 volume) is only in the final notebook, which is looked for
# next to 301Project.ipynb or one folder above it. Its cells are appended after the OASIS-2 plotting cell,
# numbered 1000 + their index in that notebook so they stay distinct from 301Project.ipynb's cells.
FINAL_NB = next((p for p in (ROOT / "QB2_final_project.ipynb", ROOT.parent / "QB2_final_project.ipynb") if p.exists()), None)
if FINAL_NB is None:
    raise SystemExit("missing QB2_final_project.ipynb (needed for section 7d on the Code page)")
final = json.loads(FINAL_NB.read_text())["cells"]
start = next(i for i, c in enumerate(final) if "7d. Predicted vs. observed" in "".join(c["source"]))
for n in (start, start + 1):  # the 7d markdown cell and its plotting code cell
    c = final[n]
    cells.append({"n": 1000 + n, "type": c["cell_type"], "source": "".join(c["source"]).strip(),
                  "nb": FINAL_NB.name})

(OUT / "notebook.json").write_text(json.dumps(cells))
print("wrote", sorted(p.name for p in OUT.iterdir()))
