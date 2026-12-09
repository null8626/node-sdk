// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2018-2026 Top.gg

/** The API's employed HTTP methods. */
export type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** A snowflake used to identify a project or user. */
export type Snowflake = string;

/** The options used to customize a project client. */
export interface ProjectAPIOptions {
  /** The project token to use. */
  token?: string;
}

/** The options used to customize an application client. */
export interface ApplicationAPIOptions {
  /** The application token to use. */
  token?: string;
  /** The project's Top.gg ID to use as the default fallback. */
  id?: Snowflake;
}

/** The options used to customize an oauth2 manager. */
export interface Oauth2Options {
  /** The client ID. */
  clientId: Snowflake;
  /** The client secret. */
  clientSecret: string;
  /** The redirect URI. */
  redirectUri: string;
  /** An array of scope strings. */
  scopes: string[];
}

/** The options used to customize an oauth2 URL. */
export interface Oauth2URLOptions {
  /** The existing state. */
  state?: string;
  /** The existing code verifier. */
  codeVerifier?: string;
}

/** A user's source platform. */
export type UserSource = "discord" | "topgg";

/** A project's platform. */
export type Platform = "discord" | "roblox";

/** A project's type. */
export type ProjectType = "bot" | "server" | "game";

/** An announcement category. */
export type AnnouncementType = "announcement" | "event" | "new_feature";

/** A project's review status. */
export type ReviewStatus = "draft" | "in_review" | "approved";

/** A supported locale. */
export type Locale =
  | "en"
  | "de"
  | "fr"
  | "pt"
  | "tr"
  | "hi"
  | "ja"
  | "ar"
  | "nl"
  | "ko"
  | "it"
  | "es"
  | "ru"
  | "uk"
  | "vi"
  | "zh";

/** A project. */
export interface Project {
  /** The project's Top.gg ID. */
  id: Snowflake;
  /** The project's name in its platform. */
  name: string;
  /** The project's platform. */
  platform: Platform;
  /** The project's type. */
  type: ProjectType;
  /** The project's headline. */
  headline: string;
  /** The project's tags. */
  tags: string[];
  /** The project's vote information. */
  votes: {
    /** The project's current vote count. */
    current: number;
    /** The project's vote count. */
    total: number;
  };
  /** The project's review information. */
  review: {
    /** The project's review score out of 5. */
    score: number;
    /** The project's review count. */
    count: number;
  };
}

/** An edit project payload. */
export interface EditProjectPayload {
  /** The project's headline. */
  headline?: Partial<Record<Locale, string>>;
  /** The project's page content. */
  content?: Partial<Record<Locale, string>>;
}

/** A partial project. */
export interface PartialProject {
  /** The project's Top.gg ID. */
  id: Snowflake;
  /** The project's name in its platform. */
  name: string;
  /** The project's type. */
  type: ProjectType;
  /** The project's platform. */
  platform: Platform;
  /** The project's platform ID. */
  platformId: Snowflake;
}

/** A partial vote. */
export interface PartialVote {
  /** When the vote was cast. */
  votedAt: Date;
  /** When the user can vote again. */
  expiresAt: Date;
  /** The vote's weight (1 normally, 2 during weekend multiplier.) */
  weight: number;
}

/** A vote. */
export interface Vote extends PartialVote {
  /** The voter's Top.gg ID. */
  voterId: Snowflake;
  /** The voter's platform ID. */
  platformId: Snowflake;
}

/** An API call result that may contain paginated data. */
export interface Paginated<T> {
  /** The data in the current page. */
  data: T[];
  /** Whether this is the last page. */
  isLast: boolean;
  /** Tries to advance to the next page. */
  next(): Promise<Paginated<T>>;
}

/** A project announcement. */
export interface Announcement {
  /** The announcement's title. */
  title: string;
  /** The announcement's content. */
  content: string;
  /** When the announcement was created. */
  createdAt: Date;
}

/** A user's platform connection. */
export interface UserConnection {
  /** The connection's platform. */
  platform: Platform;
  /** The user's platform ID. */
  id: Snowflake;
}

/** A Top.gg user. */
export interface User {
  /** The user's Top.gg ID. */
  id: Snowflake;
  /** The user's name. */
  username: string;
  /** The user's avatar URL. */
  avatar?: string;
  /** The user's platform connections. */
  connections: UserConnection[];
}

/** A Discord bot's metrics. */
export interface DiscordBotMetrics {
  /** The bot's server count. */
  serverCount?: number;
  /** The bot's shard count. */
  shardCount?: number;
}

/** A Discord server's metrics. */
export interface DiscordServerMetrics {
  /** The server's total member count. */
  memberCount?: number;
  /** The server's online member count. */
  onlineCount?: number;
}

/** A Roblox game's metrics. */
export interface RobloxGameMetrics {
  /** The game's current player count. */
  playerCount: number;
}

/** A project's metrics payload. */
export type MetricsPayload =
  | DiscordBotMetrics
  | DiscordServerMetrics
  | RobloxGameMetrics;

/** A project's timestamped metrics payload. */
export interface TimestampedMetricsPayload {
  /** The timestamp. */
  timestamp: Date;
  /** The project's metrics. */
  metrics: MetricsPayload;
}

/** An integration. */
export interface Integration {
  /** The integration's Top.gg ID. */
  id: Snowflake;
  /** The integration's name. */
  name: string;
  /** The integration's description. */
  description: string;
  /** The integration's icon URL. */
  iconURL: string;
  /** Whether the integration is connected to the project. */
  connected: boolean;
}

/** A base webhook. */
export interface BaseWebhook {
  /** The webhook's label. */
  label: string;
  /** The webhook's URL. */
  url: string;
}

/** A webhook. */
export interface Webhook extends BaseWebhook {
  /** The webhook's Top.gg ID. */
  id: Snowflake;
  /** The webhook's secret. */
  secret?: string;
}

/** A user's project. */
export interface UserProject extends PartialProject {
  /** The project's headline. */
  headline: string;
  /** The project's review status. */
  reviewStatus: ReviewStatus;
}

/** A project submission. */
export interface ProjectSubmission {
  /** The project's platform. */
  platform: Platform;
  /** The project's type. */
  type: ProjectType;
  /** The project's platform ID. */
  platformId: Snowflake;
  /** The project's headline. */
  headline: string;
  /** The project's page content. */
  pageContent: string;
}

/** An oauth2 session. */
export interface Oauth2Session {
  /** The session's access token. */
  token: string;
  /** The session's refresh token. */
  refreshToken: string;
  /** When the session's access token expires. */
  expiresAt: Date;
}
