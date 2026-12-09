import type {
  Announcement,
  BaseWebhook,
  DiscordBotMetrics,
  EditProjectPayload,
  Integration,
  PartialProject,
  PartialVote,
  Platform,
  Project,
  ProjectSubmission,
  ProjectType,
  ReviewStatus,
  TimestampedMetricsPayload,
  User,
  UserProject,
  Vote,
  Webhook
} from "../../src/typings";
import type { WebhookPayload } from "../../src/webhooks/typings";

export const MOCK_ID = "364806029876555776";
export const MOCK_TOKEN = ".eyJfdCI6IiIsImlkIjoiMzY0ODA2MDI5ODc2NTU1Nzc2In0=.";

export const MOCK_WEBHOOK_SECRET = "testsecret1234";

export const RAW_PARTIAL_PROJECT = {
  id: "218109768489992192",
  name: "Miki",
  type: "bot" as ProjectType,
  platform: "discord" as Platform,
  platform_id: "218109768489992192"
};

export const RAW_PAGINATED_PARTIAL_PROJECTS = {
  projects: [RAW_PARTIAL_PROJECT],
  cursor: "0123456789abcdef"
};

export const PARTIAL_PROJECT: PartialProject = {
  id: RAW_PARTIAL_PROJECT.id,
  name: RAW_PARTIAL_PROJECT.name,
  type: RAW_PARTIAL_PROJECT.type,
  platform: RAW_PARTIAL_PROJECT.platform,
  platformId: RAW_PARTIAL_PROJECT.platform_id
};

export const RAW_PROJECT = {
  id: "218109768489992192",
  name: "Miki",
  type: "bot" as ProjectType,
  platform: "discord" as Platform,
  headline:
    "A great bot with tons of features! language | admin | cards | fun | levels | roles | marriage | currency | custom commands!",
  tags: [
    "anime",
    "customizable-behavior",
    "economy",
    "fun",
    "game",
    "leveling",
    "multifunctional",
    "role-management",
    "roleplay",
    "social"
  ],
  votes: 1120,
  votes_total: 313389,
  review_score: 4.38,
  review_count: 62245
};

export const PROJECT: Project = {
  id: RAW_PROJECT.id,
  name: RAW_PROJECT.name,
  type: RAW_PROJECT.type,
  platform: RAW_PROJECT.platform,
  headline: RAW_PROJECT.headline,
  tags: RAW_PROJECT.tags,
  votes: {
    current: RAW_PROJECT.votes,
    total: RAW_PROJECT.votes_total
  },
  review: {
    score: RAW_PROJECT.review_score,
    count: RAW_PROJECT.review_count
  }
};

export const RAW_EDIT_PROJECT_PAYLOAD = {
  headline: {
    en: "A great bot with tons of features!"
  },
  page_content: {
    en: "# Welcome\nThis is the full page description for your project..."
  }
};

export const EDIT_PROJECT_PAYLOAD: EditProjectPayload = {
  headline: RAW_EDIT_PROJECT_PAYLOAD.headline,
  content: RAW_EDIT_PROJECT_PAYLOAD.page_content
};

export const RAW_ANNOUNCEMENT = {
  title: "Version 2.0 Released!",
  content:
    "We just released version 2.0 with a bunch of new features and improvements.",
  created_at: "2026-03-14T15:09:26Z"
};

export const ANNOUNCEMENT: Announcement = {
  title: RAW_ANNOUNCEMENT.title,
  content: RAW_ANNOUNCEMENT.content,
  createdAt: new Date(RAW_ANNOUNCEMENT.created_at)
};

export const RAW_METRIC = {
  server_count: 420,
  shard_count: 67
};

export const METRIC: DiscordBotMetrics = {
  serverCount: RAW_METRIC.server_count,
  shardCount: RAW_METRIC.shard_count
};

export const TIMESTAMPED_METRICS: TimestampedMetricsPayload[] = [
  {
    timestamp: new Date("2026-04-17T10:00:00Z"),
    metrics: {
      serverCount: 419
    }
  },
  {
    timestamp: new Date("2026-04-17T10:05:00Z"),
    metrics: {
      serverCount: RAW_METRIC.server_count,
      shardCount: RAW_METRIC.shard_count
    }
  }
];

export const RAW_TIMESTAMPED_METRICS = {
  data: [
    {
      timestamp: "2026-04-17T10:00:00Z",
      metrics: { server_count: 419 }
    },
    {
      timestamp: "2026-04-17T10:05:00Z",
      metrics: RAW_METRIC
    }
  ]
};

export const RAW_PARTIAL_VOTE = {
  created_at: "2025-09-09T08:55:16.218761+00:00",
  expires_at: "2025-09-09T20:55:16.218761+00:00",
  weight: 1
};

export const PARTIAL_VOTE: PartialVote = {
  votedAt: new Date(RAW_PARTIAL_VOTE.created_at),
  expiresAt: new Date(RAW_PARTIAL_VOTE.expires_at),
  weight: RAW_PARTIAL_VOTE.weight
};

export const RAW_VOTE = {
  user_id: "1234567890",
  platform_id: "1234567890",
  created_at: "2025-09-09T08:55:16.218761+00:00",
  expires_at: "2025-09-09T20:55:16.218761+00:00",
  weight: 1
};

export const VOTE: Vote = {
  voterId: RAW_VOTE.user_id,
  platformId: RAW_VOTE.platform_id,
  votedAt: new Date(RAW_VOTE.created_at),
  expiresAt: new Date(RAW_VOTE.expires_at),
  weight: RAW_VOTE.weight
};

export const RAW_PAGINATED_VOTES = {
  data: [RAW_VOTE],
  cursor: "0123456789abcdef"
};

export const RAW_INTEGRATION = {
  id: "1234567890",
  name: "Example integration",
  description: "Sends vote events to your service.",
  icon_url: "https://cdn.top.gg/integrations/example.webp",
  connected: true
};

export const INTEGRATION: Integration = {
  id: RAW_INTEGRATION.id,
  name: RAW_INTEGRATION.name,
  description: RAW_INTEGRATION.description,
  iconURL: RAW_INTEGRATION.icon_url,
  connected: RAW_INTEGRATION.connected
};

export const BASE_WEBHOOK: BaseWebhook = {
  label: "Example app",
  url: "https://example.com/webhooks/topgg"
};

export const RAW_WEBHOOK = {
  id: "1234567890",
  label: "Example app",
  url: "https://example.com/webhooks/topgg",
  webhook_secret: "whs_..."
};

export const WEBHOOK: Webhook = {
  id: RAW_WEBHOOK.id,
  label: RAW_WEBHOOK.label,
  url: RAW_WEBHOOK.url,
  secret: RAW_WEBHOOK.webhook_secret
};

export const RAW_OAUTH2_SESSION = {
  access_token: MOCK_TOKEN,
  refresh_token: MOCK_TOKEN,
  expires_in: 0
};

export const USER: User = {
  id: "1234567890",
  username: "example",
  avatar: "https://cdn.top.gg/avatars/1234567890.webp",
  connections: [
    {
      platform: "discord" as Platform,
      id: "1234567890"
    }
  ]
};

export const RAW_USER_PROJECT = {
  id: "218109768489992192",
  platform_id: "1234567890",
  name: "Example Bot",
  platform: "discord" as Platform,
  type: "bot" as ProjectType,
  headline: "A bot that does things.",
  review_status: "approved" as ReviewStatus
};

export const USER_PROJECT: UserProject = {
  id: RAW_USER_PROJECT.id,
  platformId: RAW_USER_PROJECT.platform_id,
  name: RAW_USER_PROJECT.name,
  platform: RAW_USER_PROJECT.platform,
  type: RAW_USER_PROJECT.type,
  headline: RAW_USER_PROJECT.headline,
  reviewStatus: RAW_USER_PROJECT.review_status
};

export const PROJECT_SUBMISSION: ProjectSubmission = {
  platform: "discord" as Platform,
  type: "bot" as ProjectType,
  platformId: "1557409617225457727",
  headline: "hello this is a headline",
  pageContent: "hello this is a page content".repeat(20)
};

export const RAW_INTEGRATION_CREATE_PAYLOAD = {
  type: "integration.create",
  data: {
    connection_id: "112402021105124",
    webhook_secret: MOCK_WEBHOOK_SECRET,
    project: {
      id: "1230954036934033243",
      platform: "discord" as Platform,
      platform_id: "3949456393249234923",
      type: "bot" as ProjectType
    },
    user: {
      id: "3949456393249234923",
      platform_id: "3949456393249234923",
      name: "username",
      avatar_url: "<avatar url>"
    }
  }
};

export const INTEGRATION_CREATE_PAYLOAD: WebhookPayload = {
  type: "integration.create",
  data: {
    connectionId: RAW_INTEGRATION_CREATE_PAYLOAD.data.connection_id,
    secret: RAW_INTEGRATION_CREATE_PAYLOAD.data.webhook_secret,
    project: {
      id: RAW_INTEGRATION_CREATE_PAYLOAD.data.project.id,
      platform: RAW_INTEGRATION_CREATE_PAYLOAD.data.project.platform,
      platformId: RAW_INTEGRATION_CREATE_PAYLOAD.data.project.platform_id,
      type: RAW_INTEGRATION_CREATE_PAYLOAD.data.project.type
    },
    user: {
      id: RAW_INTEGRATION_CREATE_PAYLOAD.data.user.id,
      platformId: RAW_INTEGRATION_CREATE_PAYLOAD.data.user.platform_id,
      name: RAW_INTEGRATION_CREATE_PAYLOAD.data.user.name,
      avatar: RAW_INTEGRATION_CREATE_PAYLOAD.data.user.avatar_url
    }
  }
};

export const RAW_INTEGRATION_DELETE_PAYLOAD = {
  type: "integration.delete",
  data: { connection_id: "112402021105124" }
};

export const INTEGRATION_DELETE_PAYLOAD: WebhookPayload = {
  type: "integration.delete",
  data: { connectionId: RAW_INTEGRATION_DELETE_PAYLOAD.data.connection_id }
};

export const RAW_WEBHOOK_TEST_PAYLOAD = {
  type: "webhook.test",
  data: {
    user: {
      id: "160105994217586689",
      platform_id: "160105994217586689",
      name: "username",
      avatar_url: "<avatar url>"
    },
    project: {
      id: "803190510032756736",
      type: "bot" as ProjectType,
      platform: "discord" as Platform,
      platform_id: "160105994217586689"
    }
  }
};

export const WEBHOOK_TEST_PAYLOAD: WebhookPayload = {
  type: "webhook.test",
  data: {
    user: {
      id: RAW_WEBHOOK_TEST_PAYLOAD.data.user.id,
      platformId: RAW_WEBHOOK_TEST_PAYLOAD.data.user.platform_id,
      name: RAW_WEBHOOK_TEST_PAYLOAD.data.user.name,
      avatar: RAW_WEBHOOK_TEST_PAYLOAD.data.user.avatar_url
    },
    project: {
      id: RAW_WEBHOOK_TEST_PAYLOAD.data.project.id,
      type: RAW_WEBHOOK_TEST_PAYLOAD.data.project.type,
      platform: RAW_WEBHOOK_TEST_PAYLOAD.data.project.platform,
      platformId: RAW_WEBHOOK_TEST_PAYLOAD.data.project.platform_id
    }
  }
};

export const RAW_VOTE_CREATE_PAYLOAD = {
  type: "vote.create",
  data: {
    id: "808499215864008704",
    weight: 1,
    created_at: "2026-02-09T00:47:14.2510149+00:00",
    expires_at: "2026-02-09T12:47:14.2510149+00:00",
    project: {
      id: "803190510032756736",
      type: "bot" as ProjectType,
      platform: "discord" as Platform,
      platform_id: "160105994217586689"
    },
    query: {
      key1: "value",
      key2: "value2"
    },
    user: {
      id: "160105994217586689",
      platform_id: "160105994217586689",
      name: "username",
      avatar_url: "<avatar url>"
    }
  }
};

export const VOTE_CREATE_PAYLOAD: WebhookPayload = {
  type: "vote.create",
  data: {
    id: RAW_VOTE_CREATE_PAYLOAD.data.id,
    weight: RAW_VOTE_CREATE_PAYLOAD.data.weight,
    votedAt: new Date(RAW_VOTE_CREATE_PAYLOAD.data.created_at),
    expiresAt: new Date(RAW_VOTE_CREATE_PAYLOAD.data.expires_at),
    project: {
      id: RAW_VOTE_CREATE_PAYLOAD.data.project.id,
      type: RAW_VOTE_CREATE_PAYLOAD.data.project.type,
      platform: RAW_VOTE_CREATE_PAYLOAD.data.project.platform,
      platformId: RAW_VOTE_CREATE_PAYLOAD.data.project.platform_id
    },
    query: RAW_VOTE_CREATE_PAYLOAD.data.query,
    user: {
      id: RAW_VOTE_CREATE_PAYLOAD.data.user.id,
      platformId: RAW_VOTE_CREATE_PAYLOAD.data.user.platform_id,
      name: RAW_VOTE_CREATE_PAYLOAD.data.user.name,
      avatar: RAW_VOTE_CREATE_PAYLOAD.data.user.avatar_url
    }
  }
};
