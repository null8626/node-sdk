// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2018-2026 Top.gg

import type {
  Announcement,
  AnnouncementType,
  BaseWebhook,
  EditProjectPayload,
  Integration,
  Method,
  MetricsPayload,
  Oauth2Options,
  Oauth2Session,
  Oauth2URLOptions,
  Paginated,
  PartialProject,
  PartialVote,
  Project,
  ProjectSubmission,
  Snowflake,
  TimestampedMetricsPayload,
  User,
  UserProject,
  UserSource,
  Vote,
  Webhook
} from "./typings.js";
import type { APIApplicationCommand } from "discord-api-types/v10";
import TopGGAPIError from "./errors.js";
import { Mutex } from "async-mutex";
import crypto from "crypto";

/** The API version to use. */
export const API_VERSION = "v1";

/** The API's base URL. */
const BASE_URL = `https://top.gg/api/${API_VERSION}`;

function _parseMetrics(payload: MetricsPayload): object {
  /* node:coverage ignore next 1 */
  if ("serverCount" in payload || "shardCount" in payload) {
    return {
      server_count: payload.serverCount,
      shard_count: payload.shardCount
    };
  }

  /* node:coverage ignore next 1 */
  if ("memberCount" in payload || "onlineCount" in payload) {
    return {
      member_count: payload.memberCount,
      online_count: payload.onlineCount
    };
  }

  if ("playerCount" in payload) {
    return {
      player_count: payload.playerCount
    };
  }

  return {};
}

async function _formRequest(
  method: Method,
  path: string,
  body: string
): Promise<any> {
  const headers = new Headers();

  headers.set("content-type", "application/x-www-form-urlencoded");

  const response = await fetch(BASE_URL + path, {
    method,
    headers,
    body
  });

  let responseBody: string | object | undefined;

  if (response.headers.get("content-type")?.includes("json")) {
    responseBody = (await response.json()) as object;
  } else {
    responseBody = await response.text();
  }

  /* node:coverage ignore next 3 */
  if (response.status < 200 || response.status > 299) {
    throw new TopGGAPIError(response, responseBody);
  }

  return responseBody;
}

abstract class BaseApi {
  protected abstract ensureSession(): Promise<void>;

  protected abstract getToken(): Promise<string>;

  protected async request(
    method: Method,
    path: string,
    body?: Record<string, any>
  ): Promise<any> {
    await this.ensureSession();

    const token = await this.getToken();
    const headers = new Headers();

    headers.set("authorization", `Bearer ${token}`);

    if (method !== "GET") headers.set("content-type", "application/json");

    const response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body && method !== "GET" ? JSON.stringify(body) : undefined
    });

    let responseBody: string | object | undefined;

    if (response.headers.get("content-type")?.includes("json")) {
      responseBody = (await response.json()) as object;
    } else {
      responseBody = await response.text();
    }

    if (response.status < 200 || response.status > 299) {
      /* node:coverage ignore next 1 */
      throw new TopGGAPIError(response, responseBody);
    }

    return responseBody;
  }
}

/**
 * An API client using a project token.
 *
 * @example
 * ```js
 * import Topgg from "@top-gg/sdk";
 *
 * const client = new Topgg.ProjectApi(process.env.TOPGG_TOKEN);
 * ```
 *
 * @link {@link https://topgg.js.org | SDK docs}
 * @link {@link https://docs.top.gg | API Reference}
 */
export class ProjectApi extends BaseApi {
  private token: string;

  /**
   * Creates the client.
   *
   * @param {string} token The project token to use.
   */
  constructor(token: string) {
    super();

    this.token = token;
  }

  protected async ensureSession(): Promise<void> {}

  protected async getToken(): Promise<string> {
    return this.token;
  }

  /**
   * Fetches a project associated with the current token.
   *
   * @example
   * ```js
   * const project = await client.getProject();
   *
   * console.log(project);
   * ```
   *
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Project>} A project associated with the current token.
   */
  public async getProject(): Promise<Project> {
    const project = await this.request("GET", "/projects/@me");

    return {
      id: project.id,
      name: project.name,
      platform: project.platform,
      type: project.type,
      headline: project.headline,
      tags: project.tags,
      votes: {
        current: project.votes,
        total: project.votes_total
      },
      review: {
        score: project.review_score,
        count: project.review_count
      }
    };
  }

  /**
   * Updates the headline and/or page content for a project. Both fields are locale-keyed, so you can set content for multiple languages in a single request.
   *
   * @example
   * ```js
   * await client.editProject({
   *   headline: {
   *     "en": "A great bot with tons of features!"
   *   },
   *   content: {
   *     "en": "# Welcome\nThis is the full page description for your project..."
   *   }
   * });
   * ```
   *
   * @param {EditProjectPayload} options The project's edit payload.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async editProject(options: EditProjectPayload): Promise<void> {
    await this.request("PATCH", "/projects/@me", {
      headline: options.headline,
      page_content: options.content
    });
  }

  /**
   * Overwrites the list of slash command definitions for a bot project on Top.gg. This is only applicable to bot-type projects on the discord platform.
   *
   * @example
   * ```js
   * // Discord.js:
   * await client.postCommands((await bot.application.commands.fetch()).map(command => command.toJSON()));
   *
   * // Raw:
   * //   Array of application commands that
   * //   can be serialized to Discord API's raw JSON format.
   * await client.postCommands([
   *   {
   *     options: [],
   *     name: 'test',
   *     name_localizations: null,
   *     description: 'command description',
   *     description_localizations: null,
   *     contexts: [],
   *     default_permission: null,
   *     default_member_permissions: null,
   *     dm_permission: false,
   *     integration_types: [],
   *     nsfw: false
   *   }
   * ]);
   * ```
   *
   * @param {APIApplicationCommand[]} commands The array of slash commands in a Discord API's application command structure.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async postCommands(commands: APIApplicationCommand[]): Promise<void> {
    await this.request("PUT", "/projects/@me/commands", commands);
  }

  /**
   * Creates a new announcement for a project. Announcements appear on a project's page and can be used to notify users about updates, new features, or other news.
   *
   * @example
   * ```js
   * const announcement = await client.postAnnouncement(
   *   "Version 2.0 Released!",
   *   "We just released version 2.0 with a bunch of new features and improvements."
   * );
   *
   * console.log(announcement);
   * ```
   *
   * @param {string} title The announcement's title.
   * @param {string} content The announcement's body.
   * @param {AnnouncementType} [category] The category to publish the announcement under. Defaults to `announcement` when omitted.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Announcement>} The created announcement.
   */
  public async postAnnouncement(
    title: string,
    content: string,
    category?: AnnouncementType
  ): Promise<Announcement> {
    const announcement = await this.request(
      "POST",
      "/projects/@me/announcements",
      { title, content, category }
    );

    return {
      title: announcement.title,
      content: announcement.content,
      createdAt: new Date(announcement.created_at)
    };
  }

  /**
   * Submits one or more metrics payload(s) for a project. Use this to push fresh numbers after an event such as joining or leaving a guild player connecting.
   *
   * @example
   * ```js
   * // Single
   * await client.postMetrics({ serverCount: 420, shardCount: 53 });
   *
   * // Batch
   * await client.postMetrics([
   *   {
   *     timestamp: new Date("2026-04-17T10:00:00Z"),
   *     metrics: {
   *       serverCount: 420,
   *       shardCount: 53
   *     }
   *   }
   * ]);
   * ```
   *
   * @param {MetricsPayload | TimestampedMetricsPayload[]} payload The metrics payload(s).
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async postMetrics(
    payload: MetricsPayload | TimestampedMetricsPayload[]
  ): Promise<void> {
    if (Array.isArray(payload)) {
      await this.request("POST", `/projects/@me/metrics/batch`, {
        data: (payload as TimestampedMetricsPayload[]).map(
          ({ timestamp, metrics }) => ({
            timestamp: timestamp.toISOString(),
            metrics: _parseMetrics(metrics)
          })
        )
      });
    } else {
      await this.request(
        "PATCH",
        `/projects/@me/metrics`,
        _parseMetrics(payload as MetricsPayload)
      );
    }
  }

  /**
   * Fetches the most recent vote for a specific user.
   *
   * @example
   * ```js
   * // Discord ID
   * const vote = await client.getVote("661200758510977084");
   *
   * // Top.gg ID
   * const vote = await client.getVote("8226924471638491136", "topgg");
   * ```
   *
   * @param {Snowflake} id The ID of the user to look up. The expected format depends on the source parameter.
   * @param {UserSource} source The ID type being provided. Defaults to "discord".
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<PartialVote | null>} The most recent vote for a specific user if it exists.
   */
  public async getVote(
    id: Snowflake,
    source: UserSource = "discord"
  ): Promise<PartialVote | null> {
    try {
      const response = await this.request(
        "GET",
        `/projects/@me/votes/${id}?source=${source}`
      );

      return {
        votedAt: new Date(response.created_at),
        expiresAt: new Date(response.expires_at),
        weight: response.weight
      };
    } catch (err) {
      const topggError = err as TopGGAPIError;

      if (
        topggError.status === 404 &&
        (topggError.code === "VOTE_NOT_FOUND" ||
          topggError.code === "VOTE_EXPIRED")
      ) {
        return null;
      }

      /* node:coverage ignore next 1 */
      throw err;
    }
  }

  private async _getVotesInner(options: {
    since?: Date;
    cursor?: string;
  }): Promise<Paginated<Vote>> {
    /* node:coverage ignore next 4 */
    const response = await this.request(
      "GET",
      `/projects/@me/votes?${options.since ? `startDate=${encodeURIComponent(options.since.toISOString())}` : `cursor=${options.cursor}`}`
    );

    /* node:coverage ignore next 1 */
    const isLast = !response.data.cursor || !response.data.length;

    /* eslint-disable-next-line @typescript-eslint/no-this-alias */
    const self = this;

    const output = {
      data: response.data.map((vote: any) => ({
        voterId: vote.user_id,
        platformId: vote.platform_id,
        votedAt: new Date(vote.created_at),
        expiresAt: new Date(vote.expires_at),
        weight: vote.weight
      })),
      isLast,
      next: () => {
        /* node:coverage ignore next 5 */
        return isLast
          ? output
          : self._getVotesInner({
              cursor: response.cursor
            });
      }
    } as unknown as Paginated<Vote>;

    return output;
  }

  /**
   * Fetches a cursor-paginated list of votes for a project, ordered by creation date (oldest first within each page.)
   *
   * @example
   * ```js
   * const since = new Date("2026-01-01");
   *
   * const firstPage = await client.getVotes(since);
   * console.log(firstPage.data);
   *
   * const secondPage = await firstPage.next();
   * console.log(secondPage.data);
   * ```
   *
   * @param {Date} since The creation date frame of reference.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Paginated<Vote>>} A cursor-paginated list of votes for a project, ordered by creation date (oldest first within each page.)
   */
  public async getVotes(since: Date): Promise<Paginated<Vote>> {
    return await this._getVotesInner({ since });
  }
}

/**
 * A base client for application and oauth2 access tokens.
 */
export abstract class BaseApplicationApi extends BaseApi {
  /**
   * Creates the client.
   */
  protected constructor() {
    super();
  }

  private async _getProjectsInner(
    cursor?: string
  ): Promise<Paginated<PartialProject>> {
    const response = await this.request(
      "GET",
      `/projects${cursor ? `?cursor=${cursor}` : ""}`
    );

    const isLast = !response.cursor || !response.projects.length;

    /* eslint-disable-next-line @typescript-eslint/no-this-alias */
    const self = this;

    const output = {
      data: response.projects.map((project: any) => ({
        id: project.id,
        name: project.name,
        type: project.type,
        platform: project.platform,
        platformId: project.platform_id
      })),
      isLast,
      next: () => {
        /* node:coverage ignore next 1 */
        return isLast ? output : self._getProjectsInner(response.cursor);
      }
    } as unknown as Paginated<PartialProject>;

    return output;
  }

  /**
   * Fetches the projects the current credential covers.
   *
   * @example
   * ```js
   * const firstPage = await client.getProjects();
   * console.log(firstPage.data);
   *
   * const secondPage = await firstPage.next();
   * console.log(secondPage.data);
   * ```
   *
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Paginated<PartialProject>>} The projects the current credential covers.
   */
  public async getProjects(): Promise<Paginated<PartialProject>> {
    return await this._getProjectsInner();
  }

  /**
   * Fetches a project associated with the current token.
   *
   * @example
   * ```js
   * const project = await client.getProject("364806029876555776");
   *
   * console.log(project);
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Project>} A project associated with the current token.
   */
  public async getProject(id: Snowflake): Promise<Project> {
    const project = await this.request("GET", `/projects/${id}`);

    return {
      id: project.id,
      name: project.name,
      platform: project.platform,
      type: project.type,
      headline: project.headline,
      tags: project.tags,
      votes: {
        current: project.votes,
        total: project.votes_total
      },
      review: {
        score: project.review_score,
        count: project.review_count
      }
    };
  }

  /**
   * Updates the headline and/or page content for a project. Both fields are locale-keyed, so you can set content for multiple languages in a single request.
   *
   * @example
   * ```js
   * await client.editProject("364806029876555776", {
   *   headline: {
   *     "en": "A great bot with tons of features!"
   *   },
   *   content: {
   *     "en": "# Welcome\nThis is the full page description for your project..."
   *   }
   * });
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {EditProjectPayload} options The project's edit payload.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async editProject(
    id: Snowflake,
    options: EditProjectPayload
  ): Promise<void> {
    await this.request("PATCH", `/projects/${id}`, {
      headline: options.headline,
      page_content: options.content
    });
  }

  /**
   * Overwrites the list of slash command definitions for a bot project on Top.gg. This is only applicable to bot-type projects on the discord platform.
   *
   * @example
   * ```js
   * // Discord.js:
   * await client.postCommands("364806029876555776", (await bot.application.commands.fetch()).map(command => command.toJSON()));
   *
   * // Raw:
   * //   Array of application commands that
   * //   can be serialized to Discord API's raw JSON format.
   * await client.postCommands("364806029876555776", [
   *   {
   *     options: [],
   *     name: 'test',
   *     name_localizations: null,
   *     description: 'command description',
   *     description_localizations: null,
   *     contexts: [],
   *     default_permission: null,
   *     default_member_permissions: null,
   *     dm_permission: false,
   *     integration_types: [],
   *     nsfw: false
   *   }
   * ]);
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {APIApplicationCommand[]} commands The array of slash commands in a Discord API's application command structure.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async postCommands(
    id: Snowflake,
    commands: APIApplicationCommand[]
  ): Promise<void> {
    await this.request("PUT", `/projects/${id}/commands`, commands);
  }

  /**
   * Creates a new announcement for a project. Announcements appear on a project's page and can be used to notify users about updates, new features, or other news.
   *
   * @example
   * ```js
   * const announcement = await client.postAnnouncement(
   *   "364806029876555776",
   *   "Version 2.0 Released!",
   *   "We just released version 2.0 with a bunch of new features and improvements."
   * );
   *
   * console.log(announcement);
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {string} title The announcement's title.
   * @param {string} content The announcement's body.
   * @param {AnnouncementType} [category] The category to publish the announcement under. Defaults to `announcement` when omitted.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Announcement>} The created announcement.
   */
  public async postAnnouncement(
    id: Snowflake,
    title: string,
    content: string,
    category?: AnnouncementType
  ): Promise<Announcement> {
    const announcement = await this.request(
      "POST",
      `/projects/${id}/announcements`,
      { title, content, category }
    );

    return {
      title: announcement.title,
      content: announcement.content,
      createdAt: new Date(announcement.created_at)
    };
  }

  /**
   * Submits one or more metrics payload(s) for a project. Use this to push fresh numbers after an event such as joining or leaving a guild player connecting.
   *
   * @example
   * ```js
   * // Single
   * await client.postMetrics("364806029876555776", { serverCount: 420, shardCount: 53 });
   *
   * // Batch
   * await client.postMetrics("364806029876555776", [
   *   {
   *     timestamp: new Date("2026-04-17T10:00:00Z"),
   *     metrics: {
   *       serverCount: 420,
   *       shardCount: 53
   *     }
   *   }
   * ]);
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {MetricsPayload | TimestampedMetricsPayload[]} payload The metrics payload(s).
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async postMetrics(
    id: Snowflake,
    payload: MetricsPayload | TimestampedMetricsPayload[]
  ): Promise<void> {
    if (Array.isArray(payload)) {
      await this.request("POST", `/projects/${id}/metrics/batch`, {
        data: (payload as TimestampedMetricsPayload[]).map(
          ({ timestamp, metrics }) => ({
            timestamp: timestamp.toISOString(),
            metrics: _parseMetrics(metrics)
          })
        )
      });
    } else {
      await this.request(
        "PATCH",
        `/projects/${id}/metrics`,
        _parseMetrics(payload as MetricsPayload)
      );
    }
  }

  /**
   * Fetches the most recent vote for a specific user.
   *
   * @example
   * ```js
   * // Discord ID
   * const vote = await client.getVote("364806029876555776", "661200758510977084");
   *
   * // Top.gg ID
   * const vote = await client.getVote("364806029876555776", "8226924471638491136", "topgg");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} userId The ID of the user to look up. The expected format depends on the source parameter.
   * @param {UserSource} source The ID type being provided. Defaults to "discord".
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<PartialVote | null>} The most recent vote for a specific user if it exists.
   */
  public async getVote(
    projectId: Snowflake,
    userId: Snowflake,
    source: UserSource = "discord"
  ): Promise<PartialVote | null> {
    try {
      const response = await this.request(
        "GET",
        `/projects/${projectId}/votes/${userId}?source=${source}`
      );

      return {
        votedAt: new Date(response.created_at),
        expiresAt: new Date(response.expires_at),
        weight: response.weight
      };
    } catch (err) {
      const topggError = err as TopGGAPIError;

      if (
        topggError.status === 404 &&
        (topggError.code === "VOTE_NOT_FOUND" ||
          topggError.code === "VOTE_EXPIRED")
      ) {
        return null;
      }

      /* node:coverage ignore next 1 */
      throw err;
    }
  }

  private async _getVotesInner(
    id: Snowflake,
    options: {
      since?: Date;
      cursor?: string;
    }
  ): Promise<Paginated<Vote>> {
    /* node:coverage ignore next 4 */
    const response = await this.request(
      "GET",
      `/projects/${id}/votes?${options.since ? `startDate=${encodeURIComponent(options.since.toISOString())}` : `cursor=${options.cursor}`}`
    );

    /* node:coverage ignore next 1 */
    const isLast = !response.cursor || !response.data.length;

    /* eslint-disable-next-line @typescript-eslint/no-this-alias */
    const self = this;

    const output = {
      data: response.data.map((vote: any) => ({
        voterId: vote.user_id,
        platformId: vote.platform_id,
        votedAt: new Date(vote.created_at),
        expiresAt: new Date(vote.expires_at),
        weight: vote.weight
      })),
      isLast,
      next: () => {
        /* node:coverage ignore next 5 */
        return isLast
          ? output
          : self._getVotesInner(id, {
              cursor: response.cursor
            });
      }
    } as unknown as Paginated<Vote>;

    return output;
  }

  /**
   * Fetches a cursor-paginated list of votes for a project, ordered by creation date (oldest first within each page.)
   *
   * @example
   * ```js
   * const since = new Date("2026-01-01");
   *
   * const firstPage = await client.getVotes("364806029876555776", since);
   * console.log(firstPage.data);
   *
   * const secondPage = await firstPage.next();
   * console.log(secondPage.data);
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {Date} since The creation date frame of reference.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Paginated<Vote>>} A cursor-paginated list of votes for a project, ordered by creation date (oldest first within each page.)
   */
  public async getVotes(id: Snowflake, since: Date): Promise<Paginated<Vote>> {
    return await this._getVotesInner(id, { since });
  }

  /**
   * Fetches the integrations available for a project and whether each one is connected.
   *
   * @example
   * ```js
   * const integrations = await client.getIntegrations("364806029876555776");
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Integration[]>} The integrations available for a project and whether each one is connected.
   */
  public async getIntegrations(id: Snowflake): Promise<Integration[]> {
    return (
      (await this.request("GET", `/projects/${id}/integrations`)) as any[]
    ).map((integration) => ({
      id: integration.id,
      name: integration.name,
      description: integration.description,
      iconURL: integration.icon_url,
      connected: integration.connected
    }));
  }

  /**
   * Connects an integration to the project. Top.gg runs the integration handshake and starts delivering events to it.
   *
   * @example
   * ```js
   * await client.connectIntegration("364806029876555776", "364806029876555776");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} integrationId The integration's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async connectIntegration(
    projectId: Snowflake,
    integrationId: Snowflake
  ): Promise<void> {
    await this.request(
      "PUT",
      `/projects/${projectId}/integrations/${integrationId}`
    );
  }

  /**
   * Disconnects an integration the application connected. The integration receives an integration.delete event.
   *
   * @example
   * ```js
   * await client.disconnectIntegration("364806029876555776", "364806029876555776");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} integrationId The integration's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async disconnectIntegration(
    projectId: Snowflake,
    integrationId: Snowflake
  ): Promise<void> {
    await this.request(
      "DELETE",
      `/projects/${projectId}/integrations/${integrationId}`
    );
  }

  /**
   * Fetches the webhooks the application created on the project.
   *
   * @example
   * ```js
   * const webhooks = await client.getWebhooks("364806029876555776");
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Webhook[]>} The webhooks the application created on the project.
   */
  public async getWebhooks(id: Snowflake): Promise<Webhook[]> {
    return (
      (await this.request("GET", `/projects/${id}/webhooks`)) as any[]
    ).map((webhook) => ({
      label: webhook.label,
      url: webhook.url,
      id: webhook.id,
      secret: webhook.webhook_secret
    }));
  }

  /**
   * Creates a vote webhook on the project.
   *
   * @example
   * ```js
   * const webhook = await client.createWebhook("364806029876555776", {
   *   label: "test webhook",
   *   url: "http://localhost:3000/webhooks"
   * });
   * ```
   *
   * @param {Snowflake} id The project's Top.gg ID.
   * @param {BaseWebhook} webhook The vote webhook.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<Webhook>} The created webhook.
   */
  public async createWebhook(
    id: Snowflake,
    webhook: BaseWebhook
  ): Promise<Webhook> {
    const createdWebhook = await this.request(
      "POST",
      `/projects/${id}/webhooks`,
      webhook
    );

    return {
      label: createdWebhook.label,
      url: createdWebhook.url,
      id: createdWebhook.id,
      secret: createdWebhook.webhook_secret
    };
  }

  /**
   * Deletes a webhook the application created.
   *
   * @example
   * ```js
   * await client.deleteWebhook("364806029876555776", "364806029876555776");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} webhookId The webhook's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async deleteWebhook(
    projectId: Snowflake,
    webhookId: Snowflake
  ): Promise<void> {
    await this.request(
      "DELETE",
      `/projects/${projectId}/webhooks/${webhookId}`
    );
  }

  /**
   * Replaces the signing secret of a webhook the application created. The previous secret stops working immediately.
   *
   * @example
   * ```js
   * const newSecret = await client.rotateWebhookSecret("364806029876555776", "364806029876555776");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} webhookId The webhook's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<string>} The new webhook secret.
   */
  public async rotateWebhookSecret(
    projectId: Snowflake,
    webhookId: Snowflake
  ): Promise<string> {
    return (
      await this.request(
        "POST",
        `/projects/${projectId}/webhooks/${webhookId}/rotate`
      )
    ).secret;
  }

  /**
   * Sends a webhook.test event to a webhook the application created.
   *
   * @example
   * ```js
   * await client.testWebhook("364806029876555776", "364806029876555776");
   * ```
   *
   * @param {Snowflake} projectId The project's Top.gg ID.
   * @param {Snowflake} webhookId The webhook's Top.gg ID.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async testWebhook(
    projectId: Snowflake,
    webhookId: Snowflake
  ): Promise<void> {
    await this.request(
      "POST",
      `/projects/${projectId}/webhooks/${webhookId}/test`
    );
  }
}

/**
 * An API client using an application token.
 *
 * @example
 * ```js
 * import Topgg from "@top-gg/sdk";
 *
 * const client = new Topgg.ApplicationApi(process.env.TOPGG_TOKEN);
 * ```
 *
 * @link {@link https://topgg.js.org | SDK docs}
 * @link {@link https://docs.top.gg | API Reference}
 */
export class ApplicationApi extends BaseApplicationApi {
  private token: string;

  /**
   * Creates the client.
   *
   * @param {string} token The project token to use.
   */
  constructor(token: string) {
    super();

    this.token = token;
  }

  protected async ensureSession(): Promise<void> {}

  protected async getToken(): Promise<string> {
    return this.token;
  }
}

/**
 * An oauth2 URL.
 *
 * @link {@link https://topgg.js.org | SDK docs}
 * @link {@link https://docs.top.gg | API Reference}
 */
export class Oauth2URL {
  private oauth2: Oauth2;
  /** The state. */
  public state: string;
  /** The code verifier. */
  public codeVerifier: string;
  /** The URL. */
  public url: string;

  constructor(
    oauth2: Oauth2,
    state: string,
    codeVerifier: string,
    url: string
  ) {
    this.oauth2 = oauth2;
    this.state = state;
    this.codeVerifier = codeVerifier;
    this.url = url;
  }

  /**
   * Exchanges an authorization code for an oauth2 session.
   *
   * @example
   * ```js
   * const session = await oauth2.exchange(request.query.code);
   * ```
   *
   * @param {string} code The request's code query parameter.
   * @returns {Oauth2Session} The new oauth2 session.
   */
  public async exchange(code: string): Promise<Oauth2Session> {
    const session = await _formRequest(
      "POST",
      "/oauth2/token",
      `grant_type=authorization_code&client_id=${this.oauth2.clientId}&client_secret=${this.oauth2.clientSecret}&code=${encodeURIComponent(code)}&redirect_uri=${encodeURIComponent(this.oauth2.redirectUri)}&code_verifier=${encodeURIComponent(this.codeVerifier)}`
    );

    return {
      token: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: new Date(Date.now() + session.expires_in * 1000)
    };
  }
}

/**
 * An oauth2 manager.
 *
 * @example
 * ```js
 * import Topgg from "@top-gg/sdk";
 *
 * const oauth2 = new Topgg.Oauth2({
 *   clientId: MOCK_ID,
 *   clientSecret: "12345",
 *   redirectUri: "http://localhost:3000/topgg/oauth2",
 *   scopes: [
 *     "user.identify",
 *     "user.projects.read",
 *     "user.projects.write",
 *     "project.information.read",
 *     "project.information.write",
 *     "project.votes.read",
 *     "project.metrics.write",
 *     "project.announcements.write",
 *     "project.webhooks.read",
 *     "project.webhooks.write",
 *     "project.integrations.read",
 *     "project.integrations.write"
 *   ]
 * });
 * ```
 *
 * @link {@link https://topgg.js.org | SDK docs}
 * @link {@link https://docs.top.gg | API Reference}
 */
export class Oauth2 {
  /** The client ID. */
  public clientId: Snowflake;
  /** The client secret. */
  public clientSecret: string;
  /** The redirect URI. */
  public redirectUri: string;
  private scope: string;

  /**
   * Creates an oauth2 manager instance.
   *
   * @param {Oauth2Options} options The options used to customize an oauth2 manager.
   */
  constructor(options: Oauth2Options) {
    this.clientId = options.clientId;
    this.clientSecret = options.clientSecret;
    this.redirectUri = options.redirectUri;
    this.scope = options.scopes.join("+");
  }

  /**
   * Creates an oauth2 API client from an oauth2 session.
   *
   * @example
   * ```js
   * const client = oauth2.newClient(session);
   * ```
   *
   * @param {Oauth2Session} session The session.
   * @returns {Oauth2Api} The oauth2 API client.
   */
  public newClient(session: Oauth2Session): Oauth2Api {
    return new Oauth2Api(this, session);
  }

  /**
   * Creates an oauth2 URL.
   *
   * @example
   * ```js
   * const url = oauth2.newUrl();
   * ```
   *
   * @param {Oauth2URLOptions} [options] The options used to customize an oauth2 URL.
   * @returns {Oauth2URL} The new oauth2 URL.
   */
  public newUrl(options: Oauth2URLOptions = {}): Oauth2URL {
    const state = options.state ?? crypto.randomBytes(64).toString("hex");
    const codeVerifier =
      options.codeVerifier ?? crypto.randomBytes(64).toString("hex");
    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    return new Oauth2URL(
      this,
      state,
      codeVerifier,
      `https://top.gg/oauth2/authorize?response_type=code&code_challenge_method=S256&client_id=${this.clientId}&redirect_uri=${encodeURIComponent(this.redirectUri)}&state=${encodeURIComponent(state)}&code_challenge=${encodeURIComponent(codeChallenge)}&scope=${this.scope}`
    );
  }
}

/**
 * An oauth2 API client.
 *
 * @example
 * ```js
 * import Topgg from "@top-gg/sdk";
 *
 * const oauth2 = new Topgg.Oauth2({
 *   clientId: MOCK_ID,
 *   clientSecret: "12345",
 *   redirectUri: "http://localhost:3000/topgg/oauth2",
 *   scopes: [
 *     "user.identify",
 *     "user.projects.read",
 *     "user.projects.write",
 *     "project.information.read",
 *     "project.information.write",
 *     "project.votes.read",
 *     "project.metrics.write",
 *     "project.announcements.write",
 *     "project.webhooks.read",
 *     "project.webhooks.write",
 *     "project.integrations.read",
 *     "project.integrations.write"
 *   ]
 * });
 *
 * const url = oauth2.newUrl();
 *
 * // ...
 *
 * const session = await url.exchange(request.query.code);
 * const client = oauth2.newClient(session);
 * ```
 *
 * @link {@link https://topgg.js.org | SDK docs}
 * @link {@link https://docs.top.gg | API Reference}
 */
export class Oauth2Api extends BaseApplicationApi {
  private oauth2: Oauth2;
  private session: Oauth2Session;
  private mutex: Mutex;

  constructor(oauth2: Oauth2, session: Oauth2Session) {
    super();

    this.oauth2 = oauth2;
    this.session = session;
    this.mutex = new Mutex();
  }

  protected async ensureSession(): Promise<void> {
    /* node:coverage ignore next 3 */
    if (Date.now() < this.session.expiresAt.getTime()) {
      return;
    }

    const body = await this.mutex.runExclusive(async () => {
      return `grant_type=refresh_token&client_id=${this.oauth2.clientId}&client_secret=${this.oauth2.clientSecret}&refresh_token=${this.session.refreshToken}`;
    });

    const session = await _formRequest("POST", "/oauth2/token", body);

    await this.mutex.runExclusive(async () => {
      this.session.token = session.access_token;
      this.session.refreshToken = session.refresh_token;
      this.session.expiresAt = new Date(Date.now() + session.expires_in * 1000);
    });
  }

  protected async getToken(): Promise<string> {
    return (await this.getSession()).token;
  }

  /**
   * Retrieves the client's oauth2 session.
   *
   * @example
   * ```js
   * const session = await client.getSession();
   * ```
   *
   * @returns {Promise<Oauth2Session>} The client's oauth2 session.
   */
  public async getSession(): Promise<Oauth2Session> {
    return await this.mutex.runExclusive(async () => {
      return this.session;
    });
  }

  /**
   * Fetches the user who authorized the application.
   *
   * @example
   * ```js
   * const user = await client.getAuthorizedUser();
   * ```
   *
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<User>} The user who authorized the application.
   */
  public async getAuthorizedUser(): Promise<User> {
    return await this.request("GET", "/users/@me");
  }

  /**
   * Fetches the projects owned by the user who authorized the application.
   *
   * @example
   * ```js
   * const projects = await client.getAuthorizedUserProjects();
   * ```
   *
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<UserProject[]>} The projects owned by the user who authorized the application.
   */
  public async getAuthorizedUserProjects(): Promise<UserProject[]> {
    return ((await this.request("GET", "/users/@me/projects")) as any[]).map(
      (project) => ({
        id: project.id,
        name: project.name,
        type: project.type,
        platform: project.platform,
        platformId: project.platform_id,
        headline: project.headline,
        reviewStatus: project.review_status
      })
    );
  }

  /**
   * Creates a draft project for the user who authorized the application. Name, icon, and missing descriptions are fetched from the platform. The project starts as a draft; the user completes the listing and submits it for review in their Top.gg dashboard.
   *
   * @example
   * ```js
   * await client.submitProject({
   *   platform: "discord",
   *   type: "bot",
   *   platformId: "1557409617225457727",
   *   headline: "hello this is a headline",
   *   pageContent: "hello this is a page content".repeat(20)
   * });
   * ```
   *
   * @param {ProjectSubmission} submission The project submission.
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async submitProject(submission: ProjectSubmission): Promise<void> {
    await this.request("POST", "/users/@me/projects", {
      platform: submission.platform,
      type: submission.type,
      platform_id: submission.platformId,
      headline: submission.headline,
      page_content: submission.pageContent
    });
  }

  /**
   * Revokes the client's access token.
   *
   * @example
   * ```js
   * await client.revokeToken();
   * ```
   *
   * @throws {TopGGAPIError} The client received a non-favorable response from the API.
   * @returns {Promise<void>}
   */
  public async revokeToken(): Promise<void> {
    await _formRequest(
      "POST",
      "/oauth2/revoke",
      `client_id=${this.oauth2.clientId}&client_secret=${this.oauth2.clientSecret}&token=${this.session.refreshToken}`
    );
  }
}
