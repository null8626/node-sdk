import assert, { deepStrictEqual } from "node:assert";
import { it, describe } from "node:test";
import crypto from "node:crypto";

import { API_VERSION, webhooks } from "../src/index";
import {
  INTEGRATION_CREATE_PAYLOAD,
  INTEGRATION_DELETE_PAYLOAD,
  RAW_INTEGRATION_CREATE_PAYLOAD,
  RAW_INTEGRATION_DELETE_PAYLOAD,
  RAW_VOTE_CREATE_PAYLOAD,
  RAW_WEBHOOK_TEST_PAYLOAD,
  VOTE_CREATE_PAYLOAD,
  WEBHOOK_TEST_PAYLOAD
} from "./mocks/data";

describe("webhooks#parse test", () => {
  it("parse should work with integration.create", () => {
    deepStrictEqual(
      webhooks.parse(RAW_INTEGRATION_CREATE_PAYLOAD),
      INTEGRATION_CREATE_PAYLOAD
    );
  });

  it("parse should work with integration.delete", () => {
    deepStrictEqual(
      webhooks.parse(RAW_INTEGRATION_DELETE_PAYLOAD),
      INTEGRATION_DELETE_PAYLOAD
    );
  });

  it("parse should work with webhook.test", () => {
    deepStrictEqual(
      webhooks.parse(RAW_WEBHOOK_TEST_PAYLOAD),
      WEBHOOK_TEST_PAYLOAD
    );
  });

  it("parse should work with vote.create", () => {
    deepStrictEqual(
      webhooks.parse(RAW_VOTE_CREATE_PAYLOAD),
      VOTE_CREATE_PAYLOAD
    );
  });
});

describe("webhooks#verify test", () => {
  const now = Math.round(Date.now() / 1000);
  const body =
    '{"type":"webhook.test","data":{"user":{"id":"8226924471638491136","platform_id":"661200758510977084","name":"null8626","avatar_url":"https://cdn.discordapp.com/avatars/661200758510977084/4354318859c319c7ca39753260fdd350.png"},"project":{"id":"364806029876555776","type":"bot","platform":"discord","platform_id":"1026525568344264724"}}}';
  const secret = "abcdefghijklmnopqrstuvwxyz";
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${now}.${body}`)
    .digest("hex");

  it("verify should not work if the signature is empty", () => {
    assert(!webhooks.verify(body, "", secret));
  });

  it("verify should not work if the timestamp is too late", () => {
    assert(
      !webhooks.verify(
        body,
        `t=${now - 400},${API_VERSION}=${expectedSignature}`,
        secret
      )
    );
  });

  it("verify should not work if the expected signature is corrupt", () => {
    assert(
      !webhooks.verify(
        body,
        `t=${now},${API_VERSION}=${expectedSignature.slice(10)}`,
        secret
      )
    );
  });

  it("verify should not work if the timestamp is missing", () => {
    assert(
      !webhooks.verify(body, `t=,${API_VERSION}=${expectedSignature}`, secret)
    );
  });

  it("verify should work", () => {
    assert(
      webhooks.verify(
        body,
        `t=${now},${API_VERSION}=${expectedSignature}`,
        secret
      )
    );
  });
});
