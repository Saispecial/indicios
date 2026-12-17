# Indicios · Chile

**[Open the bilingual research prototype](https://indicios-cl.vercel.app)** · [Method and limits](RESEARCH.md) · [MIT](LICENSE)

Una diadema puede tener sensores EEG sin que estén activos. Un rechazo rápido puede tener varias explicaciones. Explora los casos ficticios, decide qué compartir y revisa el registro desde otro rol. Los datos permanecen en este navegador. No se reciben denuncias reales.

A reporting tool for investigating possible AI and neurotechnology harms. Can we ask for less sensitive information and still help an advocate understand what happened? This independent prototype tests an approach. It is unaffiliated with any host organization. Use synthetic cases only.

## A two-minute walkthrough

1. Switch to English. Choose the headband. Select EEG, answer the next two questions, then decline further detail by stopping. The report should distinguish capability from use. Repeat with movement only. The session question disappears.
2. Try the 30-second rejection. Choose no explanation and no reason. The report should preserve uncertainty. Change to a duplicate application to see an alternative explanation.
3. Allow local review and export. Inspect the preview, save, put the report on hold, then approve it. Inspect JSON or CSV. Return to reporter view, remove export permission and save. Further downloads are blocked.
4. Try the family case. Neither individual export nor collective inclusion is available.
5. In Community, add the three fictional examples and download a topic count. Remove one example in Cases to suppress the group. In Method, compare fixed and adaptive runs or execute the reference checks.

## Run and extend

Node 22.14+ with no third-party runtime dependencies. Clone this repo, then run:

    npm start
    # visit http://127.0.0.1:3107
    npm test
    npm run benchmark

The browser app uses native ES modules. Serve over HTTP locally or HTTPS remotely. Vercel serves public/ plus the read-only GET /api/check reproducibility endpoint. No API keys or database accounts are required.

- public/engine.js defines question dependencies, privacy gates, conclusions, report projection and aggregate policy. To add a domain, define the bilingual scenario, add route and assessment rules, then explicitly review export and aggregation eligibility.
- public/app.js implements the interview, review, sharing controls, local trial log and community report.
- public/db.js uses IndexedDB database indicios-v1, store reports, keyed by random id. Records contain synthetic category indices, method, disclosure flags, review state and local timestamp. Drafts live in memory until saved. Delete records from Cases or clear site data.
- public/fixtures.js and test/engine.test.js provide bilingual reference cases, path traversal and policy tests. Add fixtures for positive, negative and ambiguous cases before changing any rule.
- api/check.js runs public fixtures only. No incident intake endpoint exists.

## Boundaries

The reviewer is a role-play on the same device. There is no account isolation, shared production database, encryption layer for records, protected evidence vault or real advocate routing. Anyone with browser profile access may inspect or change records. Use a single tab. Hosting providers may log requests. No identity, free text or file uploads are accepted. Export and approval controls demonstrate intended behavior, not a security boundary. Downloaded records cannot be recalled.

Developed with AI assistance for research, code and tests. No claim of field validation, community endorsement or legal findings. To contribute, open an issue with a fictional example, expected output and safer alternative. Never submit personal testimony in issues or pull requests.
