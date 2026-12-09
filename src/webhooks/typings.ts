// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2018-2026 Top.gg

import type { Platform, ProjectType, Snowflake } from "../typings.js";

/** A project. */
export interface Project {
  /** The project's Top.gg ID. */
  id: Snowflake;
  /** The project's type. */
  type: ProjectType;
  /** The project's platform. */
  platform: Platform;
  /** The project's platform ID. */
  platformId: Snowflake;
}

/** A user. */
export interface User {
  /** The user's Top.gg ID. */
  id: Snowflake;
  /** The user's platform username. */
  name: string;
  /** The user's avatar URL. */
  avatar: string;
  /** The user's platform ID. */
  platformId: Snowflake;
}

/** A vote.create webhook payload. Top.gg fires this event each time a user upvotes your project. Use it to reward voters, update leaderboards, or log activity. */
export interface VoteCreatePayload {
  /** The vote's Top.gg ID. */
  id: Snowflake;
  /** The vote's weight (1 normally, 2 during weekend multiplier.) */
  weight: number;
  /** When the vote was cast. */
  votedAt: Date;
  /** When the user can vote again. */
  expiresAt: Date;
  /** The voted project. */
  project: Project;
  /** The parsed query parameters appended to the /:id/vote page URL. */
  query: Record<string, string>;
  /** The voter. */
  user: User;
}

/** An integration.create webhook payload that fires when a user visits your integration page on Top.gg and clicks the Connect button. */
export interface IntegrationCreatePayload {
  /** The connection's Top.gg ID. */
  connectionId: Snowflake;
  /** The webhook secret (prefixed whs_) used to verify all future webhook. */
  secret: string;
  /** The connection's project. */
  project: Project;
  /** The connection's user. */
  user: User;
}

/** An integration.delete webhook payload that fires when a user removes the managed webhook from their dashboard. */
export interface IntegrationDeletePayload {
  /** The connection's Top.gg ID. */
  connectionId: Snowflake;
}

/** A webhook.test webhook payload. This event is always available and lets you verify your endpoint is reachable before real votes arrive. Send a test from your project's Webhooks page in the dashboard. */
export interface WebhookTestPayload {
  /** The voted project. */
  project: Project;
  /** The voter. */
  user: User;
}

/** A webhook payload's type. */
export type WebhookPayloadType =
  | "integration.create"
  | "integration.delete"
  | "webhook.test"
  | "vote.create";

/** A webhook payload. */
export type WebhookPayload =
  | { type: "integration.create"; data: IntegrationCreatePayload }
  | { type: "integration.delete"; data: IntegrationDeletePayload }
  | { type: "vote.create"; data: VoteCreatePayload }
  | { type: "webhook.test"; data: WebhookTestPayload };
