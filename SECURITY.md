# Security boundaries

This public site is a synthetic exercise. Do not send reports, evidence, names, tokens or vulnerability details in public issues. There is no live intake or confidential submission channel.

| Risk | Current controls | Residual exposure |
|---|---|---|
| Shared device | In-memory records scoped to the tab, manual reset, page exit reset and 10-minute idle timeout with an expiry check on return | Browser suspension can delay timers. No guaranteed memory erasure. Previous indicios-v1 data is ignored. Clear legacy site data manually if desired. |
| Disclosure to host | Fixed choices, no upload, no analytics in app code, browser connection and form restrictions, fixture-only check endpoint | Hosting logs can contain request metadata. Never put testimony in URLs. Browser extensions and compromised origins are outside these controls. |
| Accidental release | Review resets on save. Separate download and group permissions. Child examples excluded. Summary fields allowlisted. | Reviewer role is simulated. Exports are plaintext and irreversible. Small-count suppression cannot prevent inference. |
| Offline research | Separate synthetic-only SQLite workbench with restricted fields | Local database persists without application encryption. Labels do not authenticate reviewers. |
| Untrusted framing or active content | Same-origin scripts and styles, denied framing, no plugins, no camera, location or microphone permissions | Policy is defense in depth. No arbitrary text or user HTML may be added without redesigning rendering. |

## Release gates for a separate service

1. Agree on data ownership, lawful handling, retention, withdrawal, incident response and safeguarding with local partners and qualified reviewers. Start with consenting adults. Never enable live collection by a switch in this demo.
2. Separate contact information from case data. Authenticate reviewers with MFA and enforce assigned-case permissions server-side. Encrypt transport, databases and backups with separately managed keys. Exclude testimony from logs. Audit access, consent versions, exports and deletion without recording sensitive contents.
3. Test denied cross-case reads, stale approvals, concurrent withdrawal, deletion including restored backups, lost credentials, aggregate inference and emergency shutdown. Require an independent review and retest before any real pilot. If safeguards fail, suspend intake and exports, preserve minimal audit evidence and follow the agreed notification procedure.
4. Publish only synthetic fixtures, safe methods and aggregate findings approved for release. If approval is withheld, finish the year with a synthetic evaluation and documented limitations.

Reference guidance from OWASP on [browser storage](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) and [content policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html). These controls have not undergone an independent audit.
