# Fare Intelligence

A fare in an informal network is a negotiated number. Crowdsourced values include honest variation (rain, a rush hour, a long walk to the stop) and dishonest noise (typos, jokes, deliberate manipulation). Wayfare's analyzer turns raw observations into a summary a commuter can actually trust.

## Outlier Rejection (Modified Z-Score)

With three or more observations, the analyzer filters extreme values using the **Median Absolute Deviation (MAD)**, which, unlike the mean and standard deviation, is not dragged around by the very outliers it is trying to detect.

```text
modified_z = 0.6745 × |fare − median| / MAD
```

An observation is kept when `modified_z ≤ 3.5`.

### The Zero-MAD Guard

When most riders report the exact same price, `MAD` collapses to `0` and the formula breaks down. In that case a ratio guard applies instead: fares are accepted only between **35%** and **250%** of the median. A unanimous cluster at ₦300 still rejects a single ₦30,000 troll entry.

## Recency and Trust Weighting

Fares go stale, so older observations count for less. Each inlier is weighted by exponential decay:

```text
weight = 0.5 ^ (age_hours / half_life_hours) × trust_weight
```

- **Half-life**: `336 hours` (14 days) for standard fare observations. Live question and answer replies use a `2 hour` half-life because they describe the road right now.
- **Trust weight**: Each device carries a trust score, clamped to `0.25 – 2.0`, so a long-standing consistent contributor counts for more than a brand-new device.

## The Summary

Weighted quantiles (not simple percentiles) produce the numbers shown to riders:

| Field | Description |
| :--- | :--- |
| `min_fare` / `max_fare` | Range of accepted observations |
| `p25_fare` / `median_fare` / `p75_fare` | Recency- and trust-weighted quantiles |
| `sample_count` | Observations that passed filtering |
| `rejected_outlier_count` | Observations discarded, kept for transparency |
| `confidence_score` | Grows with sample size, scaled by total weight |
| `dominant_conditions` | Up to three most common non-normal conditions (traffic, rain, fuel surge, night) |
| `mode_medians` | Median fare per vehicle mode (keke, bus, minibus, and so on) |
| `landmark_tips` | Up to four deduplicated boarding tips from riders |

Confidence is intentionally conservative: it starts at `0.25` and adds `0.15` per accepted observation, capped at `1.0`, so a route with one data point never looks certain.

## Live Questions and Micro-Surveys

Stale data is refreshed by asking people who are actually nearby.

- **Targeting** uses Uber's **H3** grid. The route's origin, midpoint, and destination are expanded into resolution-7 and resolution-8 cells with a one-ring neighbourhood. A device is a candidate only if its recent cells or commute zones overlap.
- **Ranking** scores candidates by H3 overlap (weighted 2x) plus commute-zone overlap, with random jitter so the same riders are not asked repeatedly.
- **Anti-fatigue guards** keep it respectful: a `4 hour` cooldown per device, a daily cap of `3` live questions, a weekly cap on random surveys, and per-device **quiet hours** (default `21:30 – 06:30`, evaluated in the device's own timezone, including midnight wrap-around).
- The asker is never selected as a respondent, and riders can pause surveys entirely.
