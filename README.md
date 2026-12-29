# Who’s on First

**A field guide to agent authentication and authorization: who is acting, for whom, and who said they could.**

[![CI](https://github.com/kevinswiber/whosonfirst.ai/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kevinswiber/whosonfirst.ai/actions/workflows/ci.yml)
[![Last reviewed](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkevinswiber%2Fwhosonfirst.ai%2Fmain%2Fsrc%2Fdata%2Fsite.ts&search=REVIEWED%20%3D%20%22(%5B%5E%22%5D%2B)%22&replace=%241&label=reviewed&color=blue)](https://whosonfirst.ai/about/#how-facts-were-checked)
[![llms.txt](https://img.shields.io/badge/llms.txt-every%20page%20as%20Markdown-blue)](https://whosonfirst.ai/llms.txt)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-lightgrey)](LICENSE-CONTENT)
[![Code: MIT](https://img.shields.io/badge/code-MIT-lightgrey)](LICENSE)

**Read it at [whosonfirst.ai](https://whosonfirst.ai).** This repository is the site’s source, and where corrections are filed.

<a href="https://whosonfirst.ai/flows/dpop/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/flow-dpop-dark.png">
    <img src="docs/images/flow-dpop-light.png" width="1243" alt="The DPoP flow as the site draws it: a sequence diagram of seven numbered steps between an agent, an authorization server and an API, in three headed parts, beside a panel that explains the current step and lists who holds which credential after it.">
  </picture>
</a>

Every API an agent calls needs three answers: which software is calling, which person it is working for, and what that person approved. An API key names the agent or the person it is working for, never both. It says little about what was approved, or by whom. Who’s on First shows how an API gets all three answers, from short lessons to the standards themselves, for an agent with a person present, with a person on call, and with no human at all.

It is an independent reference, not a specification. Every page says which month it was last checked against its sources, and links to them.

## Where to start

| If you…                                         | Go to                                                                                                                                                                                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| are new to this                                 | **[The lessons](https://whosonfirst.ai/learn/)**: 7 short lessons, about 45 minutes, starting from an API key. No OAuth knowledge needed.                                                                            |
| can describe the problem in your own words      | **[Search the guide](https://whosonfirst.ai/search/)** to find passages about your situation. You can also look up a term or RFC number.                                                                             |
| are designing an agent                          | **[The decision guide](https://whosonfirst.ai/guide/)**: six questions that turn your agent’s situation into a short list of flows, with reasons. The first two put it in one of four named cases, each with a page. |
| know which flow you need                        | **[The flows](https://whosonfirst.ai/flows/)**: 26 flows, each a sequence diagram you can step through, with the messages on the wire and what each party has to do.                                                 |
| are looking for an implementation               | **[Implementations](https://whosonfirst.ai/implementations/)**: documented product roles, named production reports, sources and dates. Browse the overview, then open a flow’s full evidence record.                 |
| need to know what changes where your agent runs | **[The deployment guides](https://whosonfirst.ai/deployments/)**: hosted apps, Kubernetes, managed agent platforms, local machines and CI, sandboxes, and gateways.                                                  |
| upgraded an MCP library after an advisory       | **[Failures on the record](https://whosonfirst.ai/failures/)**: checks that published code skipped, each with the advisories that say so, the rule, and what is still to do after the upgrade.                       |
| need to know how settled a specification is     | **[The standards tracker](https://whosonfirst.ai/standards/)**: more than 90 RFCs, drafts, specifications and projects, each with its status and why it matters for agents.                                          |
| met a word you do not know                      | **[The glossary](https://whosonfirst.ai/glossary/)**, or the whole model on one page in **[Concepts](https://whosonfirst.ai/concepts/)**.                                                                            |

## What is in it

### Lessons

Each answers one question and builds on the one before, with one example throughout and a figure that makes its point before anything is clicked.

1. [What does the API actually see?](https://whosonfirst.ai/learn/what-the-api-sees/)
2. [What is a token?](https://whosonfirst.ai/learn/tokens/)
3. [How does an agent get a token for a user?](https://whosonfirst.ai/learn/getting-a-token/)
4. [What if nobody is there to sign in?](https://whosonfirst.ai/learn/whose-authority/)
5. [What happens when the agent calls a tool that calls an API?](https://whosonfirst.ai/learn/chains/)
6. [What limits the damage when something goes wrong?](https://whosonfirst.ai/learn/limits/)
7. [Who said yes?](https://whosonfirst.ai/learn/who-said-yes/)

[The review](https://whosonfirst.ai/learn/review/) asks questions from all of them, out of order and in new situations, for a few days later.

### Flows

Grouped by what the flows help you do. Each flow is rated by how settled the standards it requires are.

**Get access on behalf of a user**

- [Authorization code with PKCE](https://whosonfirst.ai/flows/authorization-code-pkce/): the baseline. A person signs in, approves specific scopes, and the agent receives a token that says so.
- [Device authorization](https://whosonfirst.ai/flows/device-authorization/): for agents with no browser of their own.
- [GNAP](https://whosonfirst.ai/flows/gnap/): sign a grant request, send the user to approve it, and continue the grant for a token bound to the agent’s key.
- [MCP authorization](https://whosonfirst.ai/flows/mcp-authorization/): how an MCP client that has never seen a server before discovers where to sign in, identifies itself, and gets a token good for that server alone.
- [AAuth](https://whosonfirst.ai/flows/aauth/): the agent signs requests with its own key; in the calendar flow shown, a user-chosen server vouches for the person and their consent.

**Get user input during a task**

- [Step-up authorization](https://whosonfirst.ai/flows/step-up-authorization/): start with a weak token, and ask the user for exactly what a sensitive action needs.
- [Backchannel approval (CIBA)](https://whosonfirst.ai/flows/ciba/): approval arrives as a push notification, not a redirect.
- [URL elicitation](https://whosonfirst.ai/flows/url-elicitation/): a tool hands back a link, the user signs in elsewhere, and the secret never touches the agent.

**Delegation chains**

- [Token exchange](https://whosonfirst.ai/flows/token-exchange/): trade the token you were given for one that names both the user and the service now acting for them.
- [Biscuit delegation](https://whosonfirst.ai/flows/biscuit-delegation/): give a worker a token with fewer permissions, without asking the issuer for a new one.
- [Enterprise-managed authorization (ID-JAG)](https://whosonfirst.ai/flows/cross-app-access/): the company identity provider decides which agents may reach which apps for which employees.
- [Identity chaining](https://whosonfirst.ai/flows/identity-chaining/): carry who-is-this-for across an organizational boundary.
- [Transaction tokens](https://whosonfirst.ai/flows/transaction-tokens/): a short-lived token that pins down one transaction and travels the whole call chain.

**Authenticate as an agent**

- [Client credentials](https://whosonfirst.ai/flows/client-credentials/): the agent authenticates as itself.
- [Workload identity federation](https://whosonfirst.ai/flows/workload-identity-federation/): the platform the agent runs on vouches for it, and nothing long-lived is stored.
- [SPIFFE and mutual TLS](https://whosonfirst.ai/flows/spiffe-workload-identity/): a cryptographic identity from the infrastructure, used at both ends of every connection.
- [Workload tokens (WIMSE)](https://whosonfirst.ai/flows/wimse-workload-tokens/): a workload identity bound to a key and proven on every request.

**Agent to agent, agent to web**

- [Agent to agent (A2A)](https://whosonfirst.ai/flows/agent-to-agent/): one agent discovers another, reads what credentials it wants, and presents them.
- [Web Bot Auth](https://whosonfirst.ai/flows/web-bot-auth/): an agent that browses the open web signs its requests, so a site can tell which operator it belongs to.
- [Agent payments (AP2)](https://whosonfirst.ai/flows/agent-payments/): the user signs what the agent may buy, and the agent proves a purchase falls inside it.

**Cross-cutting**

- [DPoP](https://whosonfirst.ai/flows/dpop/): bind a token to a key, so that stealing the token is not enough to use it.
- [OAuth mTLS](https://whosonfirst.ai/flows/oauth-mtls/): bind an access token to a client certificate and check that certificate when the caller uses the token.
- [Tool-call authorization](https://whosonfirst.ai/flows/tool-call-authorization/): after checking the token, the tool service asks whether it may run this call with these arguments.
- [Access revocation](https://whosonfirst.ai/flows/access-revocation/): the API learns which session ended and refuses requests that still use it.
- [Client attestation](https://whosonfirst.ai/flows/client-attestation/): the agent’s publisher vouches for each installed copy and its key, so a server has more to go on than a client ID.
- [Credential broker](https://whosonfirst.ai/flows/credential-broker/): the agent never holds the secret. A proxy outside the sandbox adds it to outgoing requests.

### Which of the two?

Some flows are asked about in pairs, because either could do the job. [Which of the two?](https://whosonfirst.ai/compare/) answers the question first, then sets the two against each other: what decides it, the same call made both ways, and the differences point by point.

- [DPoP or OAuth mTLS?](https://whosonfirst.ai/compare/dpop-vs-oauth-mtls/): two ways to bind a token to a key, in an HTTP header or in the TLS connection.
- [CIBA or device authorization?](https://whosonfirst.ai/compare/ciba-vs-device-authorization/): the server finds a user it knows, or the user carries a code from the agent.
- [Client credentials or workload identity federation?](https://whosonfirst.ai/compare/client-credentials-vs-workload-identity-federation/): the agent proves itself with a key it holds, or with an identity its platform supplies.
- [Token exchange or identity chaining?](https://whosonfirst.ai/compare/token-exchange-vs-identity-chaining/): a token for the next hop inside one trust domain, or across to another organization.
- [MCP authorization or authorization code with PKCE?](https://whosonfirst.ai/compare/mcp-authorization-vs-authorization-code-pkce/): what MCP adds in front of the same sign-in.

### Deployment guides

The flows are the same everywhere. What changes with the runtime is the starting credential.

- [Hosted apps and backends](https://whosonfirst.ai/deployments/web-apps/)
- [Kubernetes](https://whosonfirst.ai/deployments/kubernetes/)
- [Managed agent platforms](https://whosonfirst.ai/deployments/agent-platforms/)
- [Desktop, IDE, CLI and CI](https://whosonfirst.ai/deployments/local/)
- [Sandboxed agents](https://whosonfirst.ai/deployments/sandboxes/)
- [MCP and LLM gateways](https://whosonfirst.ai/deployments/gateways/)

### Failures on the record

Each page is one check that published code skipped. It opens with what the party had in front of it and one question, then gives the working exchange beside the broken one, the rule, and the advisories in their own words.

- [The client sent its credentials to an authorization server the MCP server chose](https://whosonfirst.ai/failures/credentials-sent-to-a-server-chosen-authorization-server/)
- [The client got a token for the real server and handed it to a fake one](https://whosonfirst.ai/failures/token-for-one-server-handed-to-another/)
- [The MCP server accepted a token issued for another service](https://whosonfirst.ai/failures/token-for-another-service-accepted/)

## Read it with an agent

Every page of the guide is also published as Markdown, made from the page as built, so an assistant or a coding agent can read the guide without picking it out of HTML. A copy keeps what the page says in words: a flow’s steps, every variation of a figure, the decision guide’s rules. A flow’s sequence diagram is there too, as Mermaid.

| What                                 | Address                                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| An index of every page, in order     | [`https://whosonfirst.ai/llms.txt`](https://whosonfirst.ai/llms.txt)                                                          |
| Every page in one file, about 1.2 MB | [`https://whosonfirst.ai/llms-full.txt`](https://whosonfirst.ai/llms-full.txt)                                                |
| One page                             | The page’s address and `index.md`: [`https://whosonfirst.ai/flows/dpop/index.md`](https://whosonfirst.ai/flows/dpop/index.md) |

A request for a page that asks for Markdown, with `Accept: text/markdown`, gets the copy at the page’s own address. Each page also names its copy in a `<link rel="alternate" type="text/markdown">`, and `robots.txt` says, in the terms of [contentsignals.org](https://contentsignals.org/), that the site may be indexed, used to answer questions, and used for training.

In a browser that has [WebMCP](https://webmachinelearning.github.io/webmcp/), each page also offers an agent working in it six tools: `search_guide`, `list_pages`, `read_page`, `list_flows`, `list_standards` and `open_page`. They read the same files and the site’s search, and change nothing.

Some ways to put that to work:

**Ask an assistant that can browse.** Give it the index and your situation:

```text
Read https://whosonfirst.ai/llms.txt, then the pages that apply.

My agent runs as a Kubernetes CronJob with nobody signed in, and calls a
vendor's HTTP API. How should it authenticate, and what should I watch out
for? Say which pages you used and the month each was last reviewed.
```

**Give a coding agent a standing pointer.** In `AGENTS.md`, `CLAUDE.md` or your editor’s rules file:

```markdown
## Authentication and authorization

When a change touches how this service or its agents sign in, obtain tokens
or call other APIs, read https://whosonfirst.ai/llms.txt and the Markdown
pages it links to that apply before proposing a design. Check the design
against the flow page's "Watch out for" section, and name the pages you used.
```

**Review a design against it.** Hand an agent your design notes and the flow page you are following, and ask it which of the page’s cautions apply and which steps the design leaves out. “Who does what” on each flow page says what each party has to do, which is most of a review checklist.

**Load the whole guide.** Download `llms-full.txt` and add it to a project’s knowledge or a retrieval index:

```bash
curl -O https://whosonfirst.ai/llms-full.txt
```

It is more than some models take in one prompt. For a single question, the index is the better start.

**Build on the data.** The flows, the standards tracker and the glossary are typed data files in [`src/data/`](src/data/), under the same license as the text.

Two things to ask of any agent that reads it:

- **Cite the page, not the copy.** The address without `index.md` is the one a person can open.
- **Carry the review month along.** Drafts in this area change monthly, and each page and each copy says when the site was last checked. For anything a decision rests on, have the agent follow the page’s link to the specification itself.

## Accuracy

A reference is only worth having if it is right. In the tracker, IETF revision numbers, dates and process states (for example “in last call”) were read from the IETF datatracker and the RFC Editor, and other revisions from specification repositories. A state worded as reported came from a secondary source. Vendor products are described from vendor documentation and were not tested, and mention is not recommendation. The [About page](https://whosonfirst.ai/about/) has the full method, and [`docs/source-review.md`](docs/source-review.md) is the checklist for each review.

**Found something wrong or out of date?** [Open a correction](https://github.com/kevinswiber/whosonfirst.ai/issues/new/choose) with the page, what it says, and a link to the source that shows otherwise, or send the change as a pull request. A revision number or a status that has moved is worth an issue by itself. [CONTRIBUTING.md](CONTRIBUTING.md) says what a correction needs.

## About

The name is from Abbott and Costello’s routine, in which a man asks who is playing first base and never gets an answer he can use. Ask a production system which person an API call was made for, and which software made it, when an agent sat in between, and the conversation is often the same.

The guide’s pages are built ahead of time. Site-wide search shows quick matches locally and searches the whole guide after a pause in typing. A Worker on the same host retrieves the ranked results. Directory filters run in your browser. The site sets no cookies and works with JavaScript off. Its assets load from its own origin. The one script from elsewhere is Cloudflare’s Web Analytics beacon, which counts visits.

## Working on the site

Requires Node 22.23.4 or a supported newer release.

```bash
npm install
```

```bash
npm run dev
```

[`docs/development.md`](docs/development.md) says how the site is built, where things are, how content is edited and what the checks cover. The same checks run on every pull request.

## License

The code is under the [MIT license](LICENSE): the layouts, components, scripts, styles and build steps.

The site’s content is under [Creative Commons Attribution 4.0](LICENSE-CONTENT): the text of the pages, the diagrams, the data in `src/data/`, the documents in `docs/`, and what the build makes from them. Use it and adapt it, and credit “Who’s on First” with a link to [whosonfirst.ai](https://whosonfirst.ai).

The fonts are IBM Plex, from the `@fontsource` packages, under the SIL Open Font License.

The link icon beside each section heading is the “link” icon of [Primer Octicons](https://primer.style/octicons/) 19.42.0, drawn from `build/svg/link-16.svg` of the `@primer/octicons` package, which is not a dependency of this site. It is used under the MIT license:

<details>
<summary>Primer Octicons license</summary>

> MIT License
>
> Copyright (c) 2026 GitHub Inc.
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

</details>
