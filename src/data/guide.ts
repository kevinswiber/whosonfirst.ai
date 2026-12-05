/**
 * Decision guide: questions, the rules that turn answers into recommended flows,
 * and the names for the cases the first two answers describe.
 *
 * A rule applies when every key it names matches the selected answer. Questions
 * the reader has not answered yet do not rule anything out. A rule is brought up
 * by an answer to one of the first six questions, never by a further one alone.
 */

export interface Question {
  id: string;
  title: string;
  /** One word for the question, where an answer is shown as a fact beside the others. */
  short: string;
  help?: string;
  /** Where the question is explained, for a reader who is not sure what it is asking. */
  more?: { href: string; text: string };
  /** `brief` is the answer in a few words, for the list of facts beside a result. */
  options: { value: string; label: string; brief: string; hint?: string }[];
  /**
   * Asked only by a reader who opens “More questions”. Such a question can
   * take a flow out of a result, or move it up under its heading. It never
   * changes what the guide starts with, so a case’s page, which lists the
   * starts, holds whatever it is answered: test/unit/guide.test.mjs checks both.
   */
  advanced?: boolean;
}

export const questions: Question[] = [
  {
    id: "principal",
    short: "Authority",
    title: "Whose authority is the agent using?",
    help: "The single most important question. It decides whose name is on the token.",
    more: {
      href: "/learn/whose-authority/",
      text: "Not sure? Lesson 4 sorts five examples",
    },
    options: [
      {
        value: "user",
        label: "A specific person’s",
        brief: "A person’s",
        hint: "Their data, their permissions",
      },
      {
        value: "self",
        label: "Its own",
        brief: "Its own",
        hint: "A service identity that an admin set up",
      },
    ],
  },
  {
    id: "human",
    short: "Person",
    title: "Is a person available when access is needed?",
    options: [
      {
        value: "present",
        label: "Yes, in the session",
        brief: "In the session",
        hint: "They can click through a sign-in now",
      },
      {
        value: "reachable",
        label: "Reachable, but elsewhere",
        brief: "Reachable elsewhere",
        hint: "Phone, chat, email",
      },
      {
        value: "absent",
        label: "No",
        brief: "Unavailable",
        hint: "Scheduled, event-driven, overnight",
      },
    ],
  },
  {
    id: "target",
    short: "Calls",
    title: "What is the agent calling?",
    help: "Choose the interface for this call. An API, MCP server or agent can be yours or someone else’s.",
    options: [
      {
        value: "api",
        label: "An HTTP API",
        brief: "HTTP API",
        hint: "For example, a REST API",
      },
      {
        value: "mcp",
        label: "An MCP server",
        brief: "MCP server",
        hint: "Calling tools over MCP",
      },
      {
        value: "agent",
        label: "Another agent",
        brief: "Another agent",
        hint: "Handing off a task",
      },
      {
        value: "web",
        label: "A public website",
        brief: "Public website",
        hint: "Browsing web pages",
      },
    ],
  },
  {
    id: "boundary",
    short: "Trust",
    title: "Who runs the service, and whose identity system does it trust?",
    options: [
      {
        value: "same",
        label: "We run it and share an identity system",
        brief: "We run it; shared identity",
        hint: "Both sides use our organization’s identity system",
      },
      {
        value: "enterprise",
        label: "A vendor that trusts our company sign-in",
        brief: "Vendor trusts company sign-in",
        hint: "Both sides trust our company’s identity provider",
      },
      {
        value: "cross",
        label: "It uses a separate identity system",
        brief: "Separate identity system",
        hint: "For example, a third-party API with its own accounts",
      },
    ],
  },
  {
    id: "runtime",
    short: "Runs",
    title: "Where does the agent run?",
    options: [
      {
        value: "local",
        label: "On the user’s machine",
        brief: "On the user’s machine",
        hint: "Desktop app, IDE, CLI",
      },
      {
        value: "headless",
        label: "Remote, with no browser",
        brief: "Remote, no browser",
        hint: "Container, SSH session, CI job",
      },
      {
        value: "k8s",
        label: "Our own servers or cloud",
        brief: "Our own servers or cloud",
        hint: "A hosted app, containers, Kubernetes",
      },
      // The two overlap: a managed platform can run the agent in a sandbox.
      // What decides is on /deployments/: who issues the identity and holds the
      // credentials, against code or content a stranger wrote, which must not be
      // where a credential is (sandboxes.mdx, its description and lede).
      {
        value: "managed",
        label: "A managed agent platform",
        brief: "Managed agent platform",
        hint: "The platform issues the agent’s identity and keeps its credentials in a vault",
      },
      {
        value: "sandbox",
        label: "A sandbox that runs untrusted code",
        brief: "Sandbox running untrusted code",
        hint: "It runs code or reads content a stranger wrote, so it must hold no credential; choose this even on a managed platform",
      },
    ],
  },
  {
    id: "risk",
    short: "Risk",
    title: "What is the worst it could do?",
    options: [
      { value: "read", label: "Read data", brief: "Read only" },
      {
        value: "write",
        label: "Change things that can be undone",
        brief: "Reversible changes",
      },
      {
        value: "irreversible",
        label: "Something irreversible",
        brief: "Irreversible",
        hint: "Move money, delete, send in someone’s name",
      },
    ],
  },

  // ── more questions ──
  // Each asks a fact that a reason in the rules below already depends on:
  // whether the work goes further, whether access has to end with a session,
  // whether there is a client certificate, whether a gateway terminates TLS, whether
  // the agent buys things. A reader who leaves them unanswered gets the whole
  // list; one who answers can take out what does not apply.
  {
    id: "onward",
    short: "Onward",
    advanced: true,
    title: "Does the work go further than the first call?",
    help: "For example, a tool or another agent calls more services to finish the job, or the agent hands part of the task to a worker.",
    options: [
      {
        value: "yes",
        label: "Yes, it goes further",
        brief: "Goes further",
        hint: "More services act on the same task",
      },
      {
        value: "no",
        label: "No, one call does it",
        brief: "One call",
        hint: "The service it calls does the work itself",
      },
    ],
  },
  {
    id: "revoke",
    short: "Cut-off",
    advanced: true,
    title: "If a person’s session ends, must the agent’s access end with it?",
    help: "For a person’s authority. An API that checks a signed token only by itself can go on accepting it until it expires.",
    options: [
      {
        value: "yes",
        label: "Yes, before its token expires",
        brief: "Before the token expires",
      },
      {
        value: "no",
        label: "No, it can wait for the token to expire",
        brief: "When the token expires",
      },
    ],
  },
  {
    id: "cert",
    short: "Certificate",
    advanced: true,
    title: "Can the agent present a client certificate?",
    help: "Over mutual TLS, to the authorization server and to the service it calls.",
    options: [
      {
        value: "yes",
        label: "Yes",
        brief: "Has one",
        hint: "For example, an X.509-SVID from SPIFFE",
      },
      { value: "no", label: "No", brief: "None" },
    ],
  },
  {
    id: "gateway",
    short: "Gateway",
    advanced: true,
    title: "Does a gateway or proxy end the TLS connection on the way?",
    options: [
      {
        value: "yes",
        label: "Yes",
        brief: "Terminates TLS on the way",
        hint: "An API gateway, an MCP gateway, an inspection proxy",
      },
      {
        value: "no",
        label: "No, TLS runs end to end",
        brief: "TLS end to end",
      },
    ],
  },
  {
    id: "buys",
    short: "Buying",
    advanced: true,
    title: "Does the agent complete purchases?",
    options: [
      { value: "yes", label: "Yes", brief: "Completes purchases" },
      { value: "no", label: "No", brief: "No purchases" },
    ],
  },
];

/**
 * The cases the guide names. A name comes from the first two questions
 * alone: whose authority a piece of access uses, and whether that person is
 * there. Names taken from those two cannot overlap: every combination of
 * answers has exactly one, which test/unit/guide.test.mjs confirms. The other
 * questions change what is recommended, not what the case is called.
 *
 * A name describes one piece of access, not the agent: the same agent can act
 * for a person in one call and on its own authority in the next. So the names
 * say plainly whose authority it is and who is there, with no figure of speech
 * to decode. They are this site's own, not terms from a specification, and the
 * guide says so wherever it shows one. None may be a term the glossary defines.
 *
 * The wording rests on lesson 4, src/pages/learn/whose-authority.astro, and on
 * the reasons in the rules below. It says nothing those do not: what a
 * case needs is in the rules and the cautions, and its page lists them.
 */
export interface Case {
  /** Its address: /guide/<slug>/ */
  slug: string;
  name: string;
  /** The name and what it means in plain words: the title of its page, for a reader arriving from a search. */
  title: string;
  /** question id → the answer that makes it this one. One answer for each question named. */
  when: Record<string, string[]>;
  /** One sentence, shown with the name wherever it appears. */
  short: string;
  /** What a reader in this case needs to know first, a paragraph each. */
  about: string[];
}

export const cases: Case[] = [
  {
    slug: "person-present",
    name: "Person present",
    title: "Person present: an agent acting for a person who is there",
    when: { principal: ["user"], human: ["present"] },
    short:
      "The agent acts for a person who is in the session and can sign in or approve now.",
    about: [
      "The token names the person. What the agent can do is capped by what that person can do, and by what they approved.",
      "Because the person is there, a sensitive action can be put to them at the moment it matters. Keep the everyday token narrowly scoped, and ask again for the rest.",
    ],
  },
  {
    slug: "person-reachable",
    name: "Person reachable",
    title: "Person reachable: an agent acting for a person it has to contact",
    when: { principal: ["user"], human: ["reachable"] },
    short:
      "The agent acts for a person who is not in the session but can be reached: by phone, in chat, by email.",
    about: [
      "The token still names the person, but they cannot be sent through a sign-in where the agent runs.",
      "If an action needs their approval, that action waits while they are asked. Decide what the agent does when they say no, and when no answer comes.",
    ],
  },
  {
    slug: "person-unavailable",
    name: "Person unavailable",
    title: "Person unavailable: an agent acting for a person who is not there",
    when: { principal: ["user"], human: ["absent"] },
    short:
      "The agent acts for a person who approved in advance and is not there when it runs.",
    about: [
      "The agent uses access the person granted earlier. Someone has to consent once, while they are present.",
      "Nobody is watching when it runs. Limit the access to the task, find a way to reach the person for anything that cannot be undone, and know how the access is switched off before the agent runs for the first time.",
    ],
  },
  {
    slug: "own-authority",
    name: "Own authority",
    title: "Own authority: an agent acting as itself",
    when: { principal: ["self"] },
    short:
      "The agent uses its own authority. The token names the agent, not a person.",
    about: [
      "What the agent may do is what was granted to its own identity. An administrator decided that in advance. Review those grants as the job changes.",
      "Acting as itself is right when the work is the organization’s. It is not a shortcut around sign-in: if the agent serves several people under one identity, the API cannot tell them apart.",
    ],
  },
];

export type Role = "start" | "add" | "consider";

export const ROLE_TITLE: Record<Role, string> = {
  start: "Start with",
  add: "Then add",
  consider: "Worth a look",
};

export interface Rule {
  flow: string;
  role: Role;
  /** question id → acceptable answers */
  when: Record<string, string[]>;
  why: string;
  /** Higher sorts first within a role. */
  weight?: number;
}

export const rules: Rule[] = [
  // ── a person's authority, person present ──
  {
    flow: "mcp-authorization",
    role: "start",
    weight: 10,
    when: {
      principal: ["user"],
      human: ["present"],
      target: ["mcp"],
      boundary: ["same", "cross"],
    },
    why: "MCP defines the whole sequence for this case: discover the authorization server, identify the client by URL, sign in, and get a token bound to that one server.",
  },
  {
    flow: "authorization-code-pkce",
    role: "start",
    weight: 9,
    when: {
      principal: ["user"],
      human: ["present"],
      target: ["api", "agent", "web"],
      runtime: ["local", "k8s", "managed"],
    },
    why: "A person is present and a browser is available. This is the baseline everything else is measured against.",
  },
  {
    flow: "gnap",
    role: "consider",
    when: {
      principal: ["user"],
      human: ["present"],
      target: ["api"],
      runtime: ["local", "k8s", "managed"],
    },
    why: "If the API and its authorization server support GNAP, the agent can sign a grant request, send the user to approve it in a browser, then resume the request to get a token.",
  },
  {
    flow: "device-authorization",
    role: "start",
    weight: 9,
    when: {
      principal: ["user"],
      human: ["present"],
      runtime: ["headless", "sandbox"],
    },
    why: "There is no browser where the agent runs, so the user approves on another device. Run this from the program that controls the agent, outside any sandbox, so the tokens never land where untrusted code runs. Show the user only a code your own program has just requested: a code that arrives any other way may belong to an attacker’s sign-in.",
  },
  // Two rules for one flow. The first, for a person in the session or reachable,
  // does not name the human question: naming it would make it match one more
  // answer and lift it above authorization code for a person at a browser. When
  // no one is there, the second matches one more answer and replaces it. Its
  // weight is below the authorization code rule for no one present, which a
  // reader who has not said who runs the thing being called should see first.
  // The first has to stay above the second, in this list and in weight: of two
  // rules that match as many answers, the page keeps the earlier, and the
  // Markdown copy, which lists rules by weight, says it keeps the first listed.
  {
    flow: "cross-app-access",
    role: "start",
    weight: 11,
    when: {
      principal: ["user"],
      boundary: ["enterprise"],
      target: ["mcp", "api"],
    },
    why: "Both sides trust your company identity provider, so let it decide. Employees sign in once and administrators control which agents reach which applications.",
  },
  {
    flow: "cross-app-access",
    role: "start",
    weight: 5,
    when: {
      principal: ["user"],
      human: ["absent"],
      boundary: ["enterprise"],
      target: ["mcp", "api"],
    },
    why: "No one has to be there each time, but the employee has to have signed in first. If the agent asked for offline access at that sign-in, the identity provider may give it a refresh token. With that token the agent can get new grants without a new sign-in, for as long as the identity provider still honors the token and its policy allows each request. When the token stops working, the employee signs in again. The application’s authorization server should not issue a refresh token of its own. The identity provider’s token can reach every application the policy allows, with no one asked.",
  },

  // ── a person's authority, person elsewhere or absent ──
  {
    flow: "ciba",
    role: "start",
    weight: 10,
    when: { principal: ["user"], human: ["reachable"] },
    why: "The user is not in the session. The authorization server contacts them on a device it already knows and the agent waits for the answer.",
  },
  {
    flow: "authorization-code-pkce",
    role: "start",
    weight: 6,
    when: {
      principal: ["user"],
      human: ["absent"],
      boundary: ["same", "cross"],
    },
    why: "Someone has to consent once. Obtain the grant while the user is present, with the narrowest scope that works. Where the authorization server issues a refresh token, the agent can then run unattended on it. Plan how the grant is revoked.",
  },
  {
    flow: "ciba",
    role: "consider",
    weight: 5,
    when: { principal: ["user"], human: ["absent"], risk: ["irreversible"] },
    why: "If the agent can do irreversible things for a user who is not watching, find a way to make them reachable for those moments.",
  },

  {
    flow: "aauth",
    role: "consider",
    weight: 3,
    when: {
      principal: ["user"],
      human: ["present", "reachable"],
      target: ["api"],
      boundary: ["cross"],
    },
    why: "A separate draft protocol for agents that were not registered as clients at each API. A user-chosen person server asserts identity and consent; the API still maps the person to an account and enforces access. The walkthrough shows one calendar-read scenario. Treat it as experimental.",
  },

  // ── approvals ──
  {
    flow: "step-up-authorization",
    role: "add",
    weight: 8,
    when: {
      principal: ["user"],
      human: ["present"],
      risk: ["write", "irreversible"],
    },
    why: "Keep the everyday token weak. Let the API demand a fresh, specific approval when the agent reaches a sensitive action.",
  },
  {
    flow: "url-elicitation",
    role: "add",
    weight: 6,
    when: {
      principal: ["user"],
      human: ["present"],
      target: ["mcp"],
      boundary: ["cross", "enterprise"],
    },
    why: "If the MCP server fronts another service, it can collect the user’s grant for that service in a browser, without the credential passing through the agent.",
  },

  // ── delegation down a chain ──
  // Two rules for one flow. Handing a task to another agent is itself a hop
  // for the same user, so the second does not wait on whether the work goes
  // further. The first is listed first: with neither the target nor that
  // question answered, both match as many answers and its reason is the one shown.
  {
    flow: "token-exchange",
    role: "add",
    weight: 7,
    when: {
      principal: ["user"],
      boundary: ["same"],
      target: ["mcp", "api"],
      onward: ["yes"],
    },
    why: "Any tool or sub-agent that calls another service for the same user should exchange the token it received for a new one, never forward it.",
  },
  {
    flow: "token-exchange",
    role: "add",
    weight: 7,
    when: {
      principal: ["user"],
      boundary: ["same"],
      target: ["agent"],
    },
    why: "Whether the remote agent learns which user the task is for depends on the token you send. Exchange the token you hold for a new one aimed at that agent, which can name both the user and your agent, rather than forwarding it.",
  },
  {
    flow: "transaction-tokens",
    role: "add",
    weight: 8,
    when: {
      principal: ["user"],
      target: ["api", "mcp", "agent"],
      boundary: ["same"],
      onward: ["yes"],
    },
    why: "If the call fans out across services in one trust domain, carry the user and the fixed details of the request in a short-lived token. Use workload identity to authenticate each hop.",
  },
  {
    flow: "biscuit-delegation",
    role: "consider",
    when: { target: ["api", "mcp", "agent"], onward: ["yes"] },
    why: "If the agent hands work to a tool or worker and the receiving service supports Biscuit, give the worker a restricted copy of the token without asking the issuer for a new one.",
  },
  {
    flow: "identity-chaining",
    role: "add",
    weight: 6,
    when: {
      boundary: ["cross"],
      target: ["api", "agent", "mcp"],
      human: ["reachable", "absent"],
    },
    why: "If the receiving service’s authorization server trusts yours, obtain a grant from yours and redeem it there. Each side keeps control of its own tokens.",
  },

  // ── the agent's own authority ──
  {
    flow: "workload-identity-federation",
    role: "start",
    weight: 10,
    // Every target is named so that this rule matches as many answers as the client
    // credentials rule below, and stays above it.
    when: {
      principal: ["self"],
      runtime: ["k8s", "managed", "headless"],
      target: ["mcp", "api", "agent", "web"],
    },
    why: "The platform can vouch for the agent. Use the identity it establishes to get short-lived access, with no long-lived secret to provision.",
  },
  {
    flow: "client-credentials",
    role: "start",
    weight: 8,
    when: {
      principal: ["self"],
      target: ["mcp", "api", "agent"],
      runtime: ["headless", "k8s", "managed", "sandbox"],
    },
    why: "The agent authenticates as itself. Use a signed assertion instead of a client secret wherever the authorization server allows.",
  },
  // On a person's machine the agent has an identity of its own only where its
  // installation was given a credential no other copy holds (RFC 8252, section
  // 8.4). The first rule is for that case, the second for every other.
  {
    flow: "client-credentials",
    role: "start",
    weight: 6,
    when: {
      principal: ["self"],
      target: ["mcp", "api", "agent"],
      runtime: ["local"],
    },
    why: "Only where this installation was given a credential of its own, one that no other copy holds. Keep it in the operating system’s credential store, and prefer a key to a secret. A secret built into the app is the same in every copy, so it proves nothing about this one.",
  },
  {
    flow: "authorization-code-pkce",
    role: "start",
    weight: 5,
    when: { principal: ["self"], runtime: ["local"] },
    why: "Where the installation has no credential of its own, the agent has no identity to prove, and the access is really a person’s. Have the person who runs it sign in, and act for them.",
  },
  {
    flow: "spiffe-workload-identity",
    role: "start",
    weight: 9,
    when: {
      runtime: ["k8s"],
      target: ["api", "mcp", "agent"],
      boundary: ["same"],
    },
    why: "Between workloads you operate, give each a cryptographic identity and authenticate both ends of every connection.",
  },
  {
    flow: "wimse-workload-tokens",
    role: "consider",
    weight: 4,
    when: {
      runtime: ["k8s", "managed"],
      target: ["api", "mcp", "agent"],
      gateway: ["yes"],
    },
    why: "If both workloads can use the same workload identity scheme and gateways terminate TLS between them, a key-bound token with per-request proof survives the hop. The specifications are still working-group drafts.",
  },

  // ── agents and the web ──
  {
    flow: "agent-to-agent",
    role: "start",
    weight: 9,
    when: { target: ["agent"] },
    why: "The remote agent’s card declares what credentials it accepts. Obtain them with one of the other flows here.",
  },
  {
    flow: "web-bot-auth",
    role: "start",
    weight: 9,
    when: { target: ["web"] },
    why: "Sign requests so sites can tell which operator your agent belongs to. It identifies the agent. For anything personal the user still has to sign in, and they do that themselves: the agent never collects their password.",
  },
  {
    flow: "agent-payments",
    role: "consider",
    weight: 5,
    when: { target: ["web", "agent"], risk: ["irreversible"], buys: ["yes"] },
    why: "If the irreversible thing is a purchase, signed mandates give merchants and payment providers evidence of what the user approved.",
  },

  // ── hardening ──
  {
    flow: "tool-call-authorization",
    role: "consider",
    weight: 5,
    when: {
      principal: ["user"],
      target: ["api", "mcp", "agent"],
      boundary: ["same"],
      risk: ["write", "irreversible"],
    },
    why: "The service you run can ask a policy service about the specific action, record and arguments before it changes anything.",
  },
  {
    flow: "access-revocation",
    role: "add",
    when: {
      principal: ["user"],
      target: ["api", "mcp", "agent"],
      revoke: ["yes"],
    },
    why: "If ending a user’s session needs to cut off access before the token expires, the authorization server can report the change and the receiving service can enforce it. Both have to agree on which session the event identifies.",
  },
  {
    flow: "credential-broker",
    role: "start",
    weight: 12,
    when: { runtime: ["sandbox"] },
    why: "An agent running untrusted code should not hold secrets. Keep them outside the sandbox and inject them at the network edge.",
  },
  {
    flow: "credential-broker",
    role: "add",
    weight: 5,
    when: { runtime: ["managed", "headless"], target: ["api", "mcp", "web"] },
    why: "Where the platform offers a credential vault or egress proxy, use it so the model never sees a token.",
  },
  {
    flow: "dpop",
    role: "add",
    weight: 4,
    when: {
      runtime: ["local", "headless", "k8s", "sandbox", "managed"],
      target: ["api", "mcp", "agent"],
      risk: ["write", "irreversible"],
    },
    why: "Bind tokens to a key held where the model cannot read it. A token copied from a log is then refused by any API that checks the binding.",
  },
  {
    flow: "dpop",
    role: "consider",
    weight: 2,
    when: { target: ["api", "mcp", "agent"], risk: ["read"] },
    why: "Sender-constrained tokens are cheap insurance wherever both ends support them.",
  },
  {
    flow: "client-attestation",
    role: "consider",
    when: { runtime: ["local"], target: ["api", "mcp"] },
    why: "If you publish the agent and run a backend for it, the backend can vouch for each installed copy and its key. The authorization server has to support the draft and trust your backend.",
  },
  {
    flow: "oauth-mtls",
    role: "consider",
    when: { target: ["api", "mcp", "agent"], cert: ["yes"] },
    why: "If the authorization server and receiving service support certificate-bound OAuth tokens, present the same client certificate at both. The receiving service checks that it matches the token’s binding.",
  },
];

export interface Caution {
  when: Record<string, string[]>;
  text: string;
}

export const cautions: Caution[] = [
  {
    when: { principal: ["self"], human: ["present", "reachable"] },
    text: "If this agent serves several people under its own identity, the API cannot tell them apart. One user may be able to steer it into fetching another’s data. Carry each user’s delegation instead. Where you cannot, your code, not the model, has to keep users apart.",
  },
  {
    when: { principal: ["user"], human: ["absent"] },
    text: "An unattended agent can go on using a person’s grant while that person is unavailable. Scope it narrowly, bind it to a key where both sides support that, and make sure someone can revoke it.",
  },
  {
    when: { risk: ["irreversible"], human: ["absent"] },
    text: "With no person available to approve an irreversible action, enforce hard limits at the API or a gateway, not in the prompt.",
  },
  {
    when: { target: ["web"], principal: ["user"] },
    text: "Most websites have no way to accept a delegated token. The flows here that issue one apply only to a site that does. At any other, an agent signing in with the user’s own password is impersonation, with all of the user’s power and none of the audit trail. Never collect the password. Have the person sign in for themselves, keep the session out of the model’s reach, and put your own limits in front of it.",
  },
  {
    when: { runtime: ["local"] },
    text: "A local agent is a public client unless its installation was given a credential of its own. Never build a secret into the app: every copy would hold the same one. Use PKCE and a loopback redirect, and keep tokens and keys in the operating system’s credential store.",
  },
];

export const deployLinks: Record<string, { href: string; label: string }> = {
  local: { href: "/deployments/local/", label: "Desktop, IDE and CLI agents" },
  headless: {
    href: "/deployments/local/#headless-and-remote-agents",
    label: "Headless and CI agents",
  },
  k8s: {
    href: "/deployments/",
    label: "Where the agent runs, platform by platform",
  },
  managed: {
    href: "/deployments/agent-platforms/",
    label: "Managed agent platforms",
  },
  sandbox: { href: "/deployments/sandboxes/", label: "Sandboxed agents" },
};
