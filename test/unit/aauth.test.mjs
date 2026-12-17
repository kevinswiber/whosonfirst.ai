// Check the examples readers can compare across the AAuth walkthrough.
// Signatures and compact JWTs are placeholders. The digests and key are real.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { aauth } from "../../src/data/flows/aauth.ts";

const listing = (step) => aauth.steps[step - 1].code.text;
const digest = (text, encoding) =>
  createHash("sha256").update(text).digest(encoding);

test("the four AAuth tokens bind the same key, person, resource and grant", () => {
  const [agent, person, challenge, grant] = [3, 7, 9, 16].map((n) =>
    JSON.parse(listing(n)),
  );
  for (const [token, type, role] of [
    [agent, "agent", "agent"],
    [person, "person", "person"],
    [challenge, "resource", "resource"],
    [grant, "auth", "person"],
  ]) {
    assert.equal(token.header.typ, `aa-${type}+jwt`);
    assert.equal(token.payload.dwk, `aauth-${role}.json`);
    assert.ok(token.payload.exp > token.payload.iat);
  }
  const key = agent.payload.cnf.jwk;
  assert.equal(key.alg, "Ed25519");
  assert.deepEqual(person.payload.cnf.jwk, key);
  assert.deepEqual(grant.payload.cnf.jwk, key);
  const { crv, kty, x } = key;
  assert.equal(
    challenge.payload.agent_jkt,
    digest(JSON.stringify({ crv, kty, x }), "base64url"),
  );
  assert.equal(challenge.payload.presented_jti, person.payload.jti);
  assert.equal(challenge.payload.aud, person.payload.iss);
  assert.equal(grant.payload.iss, challenge.payload.aud);
  for (const { payload } of [challenge, grant]) {
    assert.equal(payload.ps, person.payload.iss);
    assert.equal(payload.sub, person.payload.sub);
  }
  assert.equal(person.payload.aud, challenge.payload.iss);
  assert.equal(grant.payload.aud, challenge.payload.iss);
  assert.equal(grant.payload.scope, challenge.payload.scope);
  assert.ok(person.payload.exp <= agent.payload.exp);
  assert.ok(grant.payload.exp <= person.payload.exp);
});

test("the AAuth signatures cover the right token and each POST’s exact body", () => {
  for (const [step, token] of [
    [6, "AGENT"],
    [8, "PERSON"],
    [11, "AGENT"],
    [15, "AGENT"],
    [17, "AUTH"],
  ]) {
    const [headers, body] = listing(step).split("\n\n");
    assert.ok(headers.includes(`Signature-Key: sig=jwt;jwt="${token}_TOKEN"`));
    const input = headers
      .replace(/\n +/g, " ")
      .match(/^Signature-Input: sig=\(([^)]+)\)(.*)$/m);
    assert.ok(input);
    assert.match(input[2], /;\s*created=\d+/);
    assert.doesNotMatch(input[2], /;\s*alg=/);
    for (const name of ["@method", "@authority", "@path", "signature-key"]) {
      assert.ok(input[1].includes(`"${name}"`));
    }
    if (headers.split("\n")[0].includes("?")) {
      assert.ok(input[1].includes('"@query"'));
    }
    if (headers.startsWith("POST ")) {
      assert.ok(input[1].includes('"content-digest"'));
      assert.ok(input[1].includes('"content-type"'));
      assert.ok(
        headers.includes(`Content-Digest: sha-256=:${digest(body, "base64")}:`),
      );
    }
  }
  const pending = listing(12).match(/^Location: (\S+)$/m)[1];
  assert.ok(listing(15).startsWith(`GET ${pending} HTTP/1.1`));
});
