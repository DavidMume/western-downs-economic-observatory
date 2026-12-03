# Event spending scenario tool

A transparent calculator for **hypothetical** scenarios. It is not an evaluation of any real event and not a Council methodology.

```
Gross visitor expenditure       = attendees × non-local share × average stay (days) × average daily spending
Additional direct expenditure   = gross × event-related additionality
Locally retained expenditure    = additional × local retention
```

Defaults (10,000 attendees, 50%, 2 days, A$150, 50%, 60%) are placeholders, labelled "Hypothetical" in the interface; they are not drawn from any survey. The pure function `eventSpend` is unit-tested (`src/strategy/strategy.test.ts`).

## Deliberately not estimated
Net economic benefit, impact on GRP and return on public expenditure. Each requires event costs, displacement of local spending, supply-chain leakage and a regional input–output model with defensible local coefficients. Generic multipliers are not applied.

## Sensitivity
Every input is multiplicative, so a 20% error in any input is a 20% error in the result. The tool therefore shows a two-way table over additionality and non-local share (25/50/75%) — the two quantities only a visitor intercept survey can measure; across that grid the result varies ninefold.

## What a real evaluation needs
Unique-attendee counts (not entries), visitor origin, nights in the region, itemised spending, a stated-intention question for additionality ("would you have visited anyway?"), displacement of resident spending, supplier location for leakage, and event costs including in-kind support.
