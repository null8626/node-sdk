// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2018-2027 Top.gg

import type { Project, User, WebhookPayload } from "./typings.js";
import crypto from "crypto";

function _formatProject(project: any): Project {
  return {
    id: project.id,
    type: project.type,
    platform: project.platform,
    platformId: project.platform_id
  };
}

function _formatUser(user: any): User {
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar_url,
    platformId: user.platform_id
  };
}

/**
 * Parses a webhook request's JSON body.
 *
 * @example
 * ```js
 * const payload = parse(rawPayload);
 * ```
 *
 * @param {any} payload The webhook request's JSON body.
 * @returns {WebhookPayload} The parsed webhook payload.
 */
export function parse(payload: any): WebhookPayload {
  switch (payload.type) {
    case "integration.create": {
      return {
        type: "integration.create",
        data: {
          connectionId: payload.data.connection_id,
          secret: payload.data.webhook_secret,
          project: _formatProject(payload.data.project),
          user: _formatUser(payload.data.user)
        }
      };
    }

    case "integration.delete": {
      return {
        type: "integration.delete",
        data: {
          connectionId: payload.data.connection_id
        }
      };
    }

    case "vote.create": {
      return {
        type: "vote.create",
        data: {
          id: payload.data.id,
          weight: payload.data.weight,
          votedAt: new Date(payload.data.created_at),
          expiresAt: new Date(payload.data.expires_at),
          project: _formatProject(payload.data.project),
          query: payload.data.query,
          user: _formatUser(payload.data.user)
        }
      };
    }

    case "webhook.test": {
      return {
        type: "webhook.test",
        data: {
          project: _formatProject(payload.data.project),
          user: _formatUser(payload.data.user)
        }
      };
    }

    /* node:coverage ignore next 3 */
    default: {
      throw new Error(`Got an unrecognized payload type '${payload.type}'.`);
    }
  }
}

/**
 * Verifies an incoming webhook request.
 *
 * @example
 * ```js
 * if (verify(request.body, request.headers["x-topgg-signature"], secret)) {
 *   // ...
 * }
 * ```
 *
 * @param {string} rawBody The request's raw body.
 * @param {string} signature The request's x-topgg-signature header.
 * @param {string} secret The webhook's current secret.
 * @returns {boolean} Whether the request is authorized.
 */
export function verify(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  const parts = signature.split(",");
  if (parts.length !== 2) return false;

  const timestamp = parts[0]?.split("=")[1];
  const receivedSig = parts[1]?.split("=")[1];
  if (!timestamp || !receivedSig) return false;

  const ts = parseInt(timestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (isNaN(ts) || Math.abs(now - ts) > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected);
  const receivedBuf = Buffer.from(receivedSig);
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export * from "./typings.js";
