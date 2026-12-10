# Security

| Report | Where |
| --- | --- |
| Preferred | [GitHub private vulnerability reporting](https://github.com/Colorado-Startups/therma-mesa/security/advisories/new) |
| Email | info@coloradostartups.org |
| Machine-readable | [`/.well-known/security.txt`](https://thermamesa.co/.well-known/security.txt) (RFC 9116) |
| Never | A public issue |

No bounty. Acknowledgement within seven days is the goal.

## Risks

Therma Mesa (`Colorado-Startups/therma-mesa`) is documents, region data, and a static website (`thermamesa.co`) with an `/mcp` endpoint: no user accounts, data-storing forms, or user credentials in normal operation.

| Realistic risk, in order | Guard |
| --- | --- |
| A credential committed by accident, most likely a Cloudflare or GitHub token pasted into a note | GitHub secret scanning with push protection |
| Unverified or inaccurate regional data presented as fact | Source checks and pull request review |
| Unpinned CI actions or unvetted package bumps | Full SHA pins in `.github/workflows/` and 14-day cooldown in `.github/dependabot.yml` |

## Posture

| Control | Status |
| --- | --- |
| Branch protection | Org ruleset and `main: required checks`: no deletion or force-push; every change by pull request |
| Required status checks | `ci / ci-ok` (`.github/workflows/ci.yml`) and `DCO` (`.github/dco.yml`) |
| Secret scanning | GitHub secret scanning with blocking push protection; free for a public repository |
| Fork pull requests | Read-only token, no secrets; a new contributor's first run waits for maintainer approval |
| Dependabot updates | Weekly for `github-actions` and `npm` with a 14-day cooldown in `.github/dependabot.yml` |
| Work tracking | [Board #26](https://github.com/orgs/Colorado-Startups/projects/26) |

## Dependencies

| What | Policy |
| --- | --- |
| GitHub Actions | Pinned to full 40-character commit SHAs, not tags, so a moved tag cannot change what runs |
| Dependabot | Proposes weekly updates after the 14-day cooldown in `.github/dependabot.yml`, reviewed and merged by hand |

## Secrets

No repository secrets are required by `.github/workflows/ci.yml` or `.github/workflows/sync-cs-data.yml`. `sync-cs-data.yml` uses the scoped `GITHUB_TOKEN` (`contents: read`, `issues: write`) on its sync job to open a deduplicated handoff issue when `https://coloradostartups.org/data/regions.json` changes relative to `data/cs-regions.json`.
