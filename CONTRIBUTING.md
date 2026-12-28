# Contributing

```mermaid
flowchart LR
  F["Fork and branch"] --> C["git commit -s"]
  C --> P["Pull request to main"]
  P --> K{"ci / ci-ok and DCO"}
  K -- red --> C
  K -- green --> R["A maintainer reads the whole diff"]
  R --> M["Squash merge"]
  M --> W["Deploy thermacaldera.co"]
```

Therma Mesa is open to everyone. Corrections, sources, organisations, tooling fixes and good questions all count. You do not need to be an engineer to help.

## Ways to help

[SUPPORT.md](SUPPORT.md) lists where each question, issue form and security concern goes. Work is tracked on [Board #26](https://github.com/orgs/Colorado-Startups/projects/26). A change ready to go is a pull request, below.

Issues labelled `good first issue` are a good place to start.

## Making a pull request

1. Fork the repository and clone your fork.
2. Create a branch, write, and commit with a DCO sign-off: `git commit -s`.
3. Push to your fork and open a pull request against `main`. Fill in the template.
4. Read the checks (`ci / ci-ok` and `DCO`), and fix anything red.

### Sources and read dates

| Rule | Checked by |
| --- | --- |
| Every source is an `https` URL with its publisher | Reviewer and data checks |
| `read` is the ISO date you read it, never a future one | Reviewer and data checks |
| A quote is 15 words or fewer | Reviewer |
| Prose cites as "(Publisher, read YYYY-MM-DD)" | Reviewer |
| Zero em dashes or spaced en dashes | `.github/workflows/ci.yml` |

## Who decides

Paul (`@paul-co-startups`), founder of Colorado Startups, sets the product and the vision. The maintainers review and merge. A pull request merges when the required checks (`ci / ci-ok` and `DCO`) pass and a maintainer has read the whole diff. Disagreement goes to a [Discussion](https://github.com/Colorado-Startups/therma-mesa/discussions), and Paul makes the final call on product and vision.
