# Lung cancer screening prototypes

This project uses the NHS prototype kit to explore different approaches to
lung cancer screening. Open `/` to choose an area.

| Area | URL | Status |
| --- | --- | --- |
| [Risk assessment](app/views/risk-assessment) | `/risk-assessment` | Versions 1 to 4.4 available |
| [Eligibility checker](app/views/eligibility-checker) | `/eligibility-checker` | Planned |
| [Early risk identification](app/views/early-risk-identification) | `/early-risk-identification` | Version 1 available |

Each area has its own folder under `app/views/` with an `index.html` landing page.

Version URLs match their folder names. For example, both
`/prototype_v4_4/start-page` and `/risk-assessment/prototype_v4_4/start-page`
redirect to `/risk-assessment/v4_4/start-page`.

## Adding a prototype

1. Create a version folder in the relevant area, such as
   `app/views/eligibility-checker/v1/`. Each area can number its versions
   independently.
2. Keep the version's views, data, controllers and documentation together.
   The kit can serve HTML files directly. For custom routes, mount the
   version router at `/v1` in the area's `routes.js`, following
   [the risk assessment example](app/views/risk-assessment/routes.js).
3. When adding an area's first router, mount it in [app/routes.js](app/routes.js)
   at the area's URL. Define routes relative to the version, such as
   `/start-page`. Include the area and version in links and redirects.
4. Link the start page from the area's `index.html` and update the status on
   [the home page](app/views/index.html). Run `npm test` and update the
   navigation tests as the area develops.

Keep shared layouts in `app/views/layouts/`, assets in `app/assets/` and
reusable helpers in `app/lib/`.

## Early risk identification v1

Start at `/early-risk-identification/v1/start-page` or use
`/early-risk-identification/v1/page-index` to try example answers and results.
The NHS login and security code screens accept blank fields. Use fictional data.

View the [question flow](app/views/early-risk-identification/v1/docs/question-flow.md)
in the repository or open `/early-risk-identification/v1/question-flow` in the app.

People outside the 55 to 74 age range, people who have never smoked and
people who have smoked only a few times go straight to Check your answers.
For everyone else, the prototype subtracts the starting age and any years
stopped from the current age or the age at quitting. At 30 years or more,
it shows the lung scan result. Below 30 years, it shows the lung health
check result. This rule is for prototype testing only.

### Editing version 1

In [early-risk-identification/v1](app/views/early-risk-identification/v1/),
edit `data/pages.yaml` for question order, headings, introductory text and
result cards. Each question page references one control in
`data/questions.yaml`, which holds labels, hints, choices and error messages.
Content changes appear on the next request. Restart the app after adding or
renaming a page route.

`controllers/question.js` handles the forms, Check your answers and results.
`lib/journey.js` selects the relevant pages and clears answers after edits.
`lib/eligibility.js` calculates the outcome. The login, question and support
templates are shared with risk assessment v4.4.

## Current risk assessment prototype

**Version 4.4** explores whether people can complete parts of the lung cancer
screening questionnaire online instead of completing the whole assessment by
phone.

- Start page: `/risk-assessment/v4_4/start-page`
- Page index: `/risk-assessment/v4_4/page-index`
- Last updated in the prototype index: 9 July 2026

The app also keeps earlier versions available for comparison and research
review:

- `v4_3`
- `v4_2`
- `v4_1`
- `v4`
- `v3`
- `v2`
- `v1`

## What v4.4 includes

Prototype v4.4 includes:

- simulated NHS login and security code pages
- terms acceptance
- an exit route for people who have already completed the questionnaire by phone
- eligibility checks for smoking history and age
- a route for people who need a face-to-face appointment
- height, weight, gender identity, sex at birth, ethnicity and education questions
- smoking history and tobacco type questions
- repeated tobacco questions for cigarettes, rolling tobacco, pipes, cigars,
  cigarillos and shisha
- respiratory conditions, asbestos, cancer diagnosis and family history questions
- check your answers and confirmation pages
- content pages for accessibility, contact, cookies, privacy, terms, paused and
  closed service states
- 404, 500 and 503 error pages

The v4.4 flow is documented in
[`app/views/risk-assessment/v4_4/docs/question-flow.md`](app/views/risk-assessment/v4_4/docs/question-flow.md).

## Content and data

Prototype v4.4 uses YAML-backed content for most standard question pages:

- `app/views/risk-assessment/v4_4/data/questions.yaml` for reusable question controls
- `app/views/risk-assessment/v4_4/data/pages.yaml` for page composition
- `app/views/risk-assessment/v4_4/data/tobacco.yaml` for tobacco-specific content and
  repeated tobacco sub-flows

The YAML content hot-reloads while the app is running. If invalid YAML is saved,
the next request can fail until the file is fixed.

Version-specific documentation is in
[`app/views/risk-assessment/v4_4/docs`](app/views/risk-assessment/v4_4/docs).

Shared project documentation is in [`docs`](docs), including:

- a contribution guide
- risk calculator notes
- tobacco cigarette-equivalent notes and CSV data
- a modelling note about concurrent and consecutive tobacco smoking

## Risk calculators

The repository includes shared prototype-only `LLPv2` and `PLCOm2012` calculator
modules in `app/lib/risk-calculators`.

Risk assessment versions 4.1 to 4.4 use the
[shared adapter](docs/risk-assessment-calculator-adapters.md) to convert
questionnaire answers into calculator inputs. When the required inputs are
available, [the risk summary](app/lib/risk-summary.js) runs the calculators
and applies the prototype thresholds.

Set `RISK_SUMMARY_DEBUG=true` to display the summary on the page. In v4.4,
the `risk=high` query parameter controls the high-risk confirmation content.
The calculated summary does not select the confirmation content.

Calculator results are not clinically signed off and must not be used to make
clinical decisions.

See [`docs/risk-calculators.md`](docs/risk-calculators.md).

## Running locally

Use the project Node and npm versions:

- Node 24
- npm 11

Install dependencies and start the prototype:

```bash
npm install
npm start
```

The prototype runs at `http://localhost:3000`.

Local environment variables can be set in a `.env` file. Copy `.env.example`
to `.env` and change the values you need:

```bash
PHASE_BANNER_TAG_TEXT="Pilot"
PHASE_BANNER_TAG_CLASSES="nhsuk-tag--blue"
```

## Useful commands

```bash
npm test
npm run lint:markdown
npm run lint:scripts
npm run lint:styles
```

## Research status

This is a research prototype for user testing and service design work. It is not
intended for clinical use.

## Contributing

For non-technical contribution guidance, see
[`docs/contributing-to-the-prototype.md`](docs/contributing-to-the-prototype.md).

## Licence

This prototype is built using the NHS prototype kit and follows the same
licensing terms.
