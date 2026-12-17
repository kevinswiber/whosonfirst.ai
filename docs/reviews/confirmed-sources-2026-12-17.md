# Confirmed source corrections — 17 December 2026

This change applies only the confirmed discrepancies from the source check after #275. It does not complete the remaining source review or reset its validators. The site-wide review month, older evidence dates and MCP’s published dependency pins are retained.

## Standards and the reviewed AAuth diagram

- **OAuth 2.1:** record [draft-ietf-oauth-v2-1-18](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-18.txt), published December 11, and its change log. The authorization-code page still teaches the published RFCs. MCP’s released revision still cites -13. Their descriptions of the current draft read the new revision from the log; neither flow is silently switched to a different basis.
- **Token Status List:** record [draft-ietf-oauth-status-list-22](https://www.ietf.org/archive/id/draft-ietf-oauth-status-list-22.txt), published December 15. It clarifies that StatusListInfo may contain additional CBOR fields. Publication as an RFC is still pending.
- **AAuth and Signature Keys:** [IETF protocol -12](https://www.ietf.org/archive/id/draft-hardt-oauth-aauth-protocol-12.txt) and [Signature Keys -10](https://www.ietf.org/archive/id/draft-hardt-httpbis-signature-key-10.txt), both December 6, contain move notices rather than protocol text. Track [AAuth Protocol 1.0 Draft 00](https://openid.github.io/aauth-protocol/main.html) and [OpenID Signature Keys 1.0 Draft 00](https://openid.github.io/signature-keys/main.html) separately as OpenID working-group successors. The existing diagram and its technical review remain pinned to the last full IETF drafts, -11 and -09. The successors are background references, so the diagram remains Experimental. This correction does not claim a technical review of the new drafts or the explorer/SDK.
- **SCIM agent resource:** its [history](https://datatracker.ietf.org/doc/draft-wzdk-scim-agent-resource/history/) records expiry on December 7. Record expiry without inferring abandonment or a successor.
- **WIMSE identity practices:** its [history](https://datatracker.ietf.org/doc/draft-ietf-wimse-workload-identity-practices/history/) records entry into IESG Evaluation on December 3. It is not yet an RFC.

## Kubernetes

The [release history](https://kubernetes.io/releases/) gives v1.38.0’s release as December 16 and lists the maintained release branches as v1.36–v1.38. The [current feature-gate reference](https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/) still lists service-account tokens for image credential providers as Beta from v1.34 and constrained impersonation as Beta from v1.36. Update the release context and retain those stages.

## Five evidence entries

Only these entries were re-read. Their own `checkedOn` dates advance; each containing profile’s `searchNote` identifies the limited review. All other entries retain their dates, and the original evidence-added events remain unchanged.

| Entry                           | Correction and primary source                                                                                                                                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `txn-janssen`                   | Refresh the customization quotation; the claim remains supported by the [transaction-token documentation](https://docs.jans.io/stable/janssen-server/auth-server/tokens/oauth-tx-tokens/).                                                                                                                                      |
| `web-bot-auth-openai`           | Refresh the quotation and qualify signing as applying to certain browser requests. The [operator’s page](https://help.openai.com/en/articles/11845367-chatgpt-works-cloud-browser-allowlisting) still documents the earlier quoted-origin/key-directory format and how sites request consistent signatures.                     |
| `biscuit-wasm`                  | The [guide](https://doc.biscuitsec.org/usage/nodejs) installs 0.7.0, uses `appendBlock` and describes ESM. The [README](https://github.com/eclipse-biscuit/biscuit-wasm/blob/main/README.md) still installs 0.6.0 and describes CommonJS and ESM. Preserve that disagreement; do not infer one combined release claim or stage. |
| `credential-broker-docker`      | Refresh the quotation and state injection eligibility and the HTTPS default/HTTP opt-ins documented by [Docker](https://docs.docker.com/ai/sandboxes/configuration/credentials/). Registry credentials, Docker sign-in tokens and managed OAuth exchanges still require HTTPS.                                                  |
| `credential-broker-claude-code` | Refresh the [network-secret quotation](https://code.claude.com/docs/en/cloud-environments); the external key storage and host-scoped proxy claim remain supported.                                                                                                                                                              |

Existing-entry corrections were applied directly; no new implementation or deployment claims were added. The quote checker checks retrieval, while this record states the scope of the source reading. Product operation and interoperability were not tested.

## Validation

Run the repository’s four required checks in order, the implementation quote check, and focused browser/Worker checks of the changed tracker, flow, deployment and evidence pages and their Markdown/JSON copies. Generated outputs remain ignored. Add validators only for newly linked sources; do not run `sources:changed -- --record` for this scoped correction.
