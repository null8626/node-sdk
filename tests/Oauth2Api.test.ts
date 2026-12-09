import assert, { deepStrictEqual, strictEqual } from "node:assert";
import { it, describe } from "node:test";

import {
  ANNOUNCEMENT,
  METRIC,
  TIMESTAMPED_METRICS,
  PARTIAL_VOTE,
  PROJECT,
  EDIT_PROJECT_PAYLOAD,
  VOTE,
  MOCK_ID,
  PARTIAL_PROJECT,
  INTEGRATION,
  WEBHOOK,
  BASE_WEBHOOK,
  MOCK_WEBHOOK_SECRET,
  RAW_OAUTH2_SESSION,
  USER,
  USER_PROJECT,
  PROJECT_SUBMISSION
} from "./mocks/data";
import type { Oauth2Session } from "../src/typings";
import { registerMocks } from "./mocks/index";
import { Oauth2 } from "../src/index";

const oauth2 = new Oauth2({
  clientId: MOCK_ID,
  clientSecret: "12345",
  redirectUri: "http://localhost:3000/topgg/oauth2",
  scopes: [
    "user.identify",
    "user.projects.read",
    "user.projects.write",
    "project.information.read",
    "project.information.write",
    "project.votes.read",
    "project.metrics.write",
    "project.announcements.write",
    "project.webhooks.read",
    "project.webhooks.write",
    "project.integrations.read",
    "project.integrations.write"
  ]
});

async function newSession(): Promise<Oauth2Session> {
  const url = oauth2.newUrl();

  return await url.exchange("12345");
}

registerMocks();

describe("Oauth2#newUrl test", () => {
  it("Oauth2#newUrl should work", () => {
    assert(oauth2.newUrl().url.length > 0);
  });
});

describe("Oauth2URL#exchange test", () => {
  it("Oauth2URL#exchange should work", async () => {
    const now = Date.now();

    const session = await newSession();

    deepStrictEqual(session.token, RAW_OAUTH2_SESSION.access_token);
    deepStrictEqual(session.refreshToken, RAW_OAUTH2_SESSION.refresh_token);
    assert(
      session.expiresAt.getTime() >= now + RAW_OAUTH2_SESSION.expires_in * 1000
    );

    const client = oauth2.newClient(await newSession());
    const session2 = await client.getSession();

    deepStrictEqual(session2.token, RAW_OAUTH2_SESSION.access_token);
    deepStrictEqual(session2.refreshToken, RAW_OAUTH2_SESSION.refresh_token);
    assert(
      session2.expiresAt.getTime() >= now + RAW_OAUTH2_SESSION.expires_in * 1000
    );
  });
});

describe("Oauth2Api#getProjects test", () => {
  it("getProjects should work", async () => {
    const client = oauth2.newClient(await newSession());

    const response = await client.getProjects();

    deepStrictEqual(response.data, [PARTIAL_PROJECT]);
    deepStrictEqual((await response.next()).data, [PARTIAL_PROJECT]);
  });
});

describe("Oauth2Api#getProject test", () => {
  it("getProject should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getProject(MOCK_ID), PROJECT);
  });
});

describe("Oauth2Api#editProject test", () => {
  it("editProject should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(
      await client.editProject(MOCK_ID, EDIT_PROJECT_PAYLOAD),
      undefined
    );
  });
});

describe("Oauth2Api#postAnnouncement test", () => {
  it("postAnnouncement should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(
      await client.postAnnouncement(
        MOCK_ID,
        ANNOUNCEMENT.title,
        ANNOUNCEMENT.content
      ),
      ANNOUNCEMENT
    );
  });
});

describe("Oauth2Api#postMetrics test", () => {
  it("postMetrics single should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.postMetrics(MOCK_ID, METRIC), undefined);
  });

  it("postMetrics batch should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(
      await client.postMetrics(MOCK_ID, TIMESTAMPED_METRICS),
      undefined
    );
  });
});

describe("Oauth2Api#postCommands test", () => {
  it("postCommands should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(
      await client.postCommands(MOCK_ID, [
        {
          id: MOCK_ID,
          type: 1,
          application_id: MOCK_ID,
          name: "test",
          description: "command description",
          default_member_permissions: "",
          version: MOCK_ID
        }
      ]),
      undefined
    );
  });
});

describe("Oauth2Api#getVote test", () => {
  it("getVote should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getVote(MOCK_ID, MOCK_ID), PARTIAL_VOTE);
  });

  it("getVote should return null when an invalid id is provided", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.getVote(MOCK_ID, "0"), null);
  });
});

describe("Oauth2Api#getVotes test", () => {
  it("getVotes should work", async () => {
    const client = oauth2.newClient(await newSession());

    const response = await client.getVotes(MOCK_ID, new Date("2026-01-01"));

    deepStrictEqual(response.data, [VOTE]);
    deepStrictEqual((await response.next()).data, [VOTE]);
  });
});

describe("Oauth2Api#getIntegrations test", () => {
  it("getIntegrations should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getIntegrations(MOCK_ID), [INTEGRATION]);
  });
});

describe("Oauth2Api#connectIntegration test", () => {
  it("connectIntegration should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.connectIntegration(MOCK_ID, MOCK_ID), undefined);
  });
});

describe("Oauth2Api#disconnectIntegration test", () => {
  it("disconnectIntegration should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(
      await client.disconnectIntegration(MOCK_ID, MOCK_ID),
      undefined
    );
  });
});

describe("Oauth2Api#getWebhooks test", () => {
  it("getWebhooks should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getWebhooks(MOCK_ID), [WEBHOOK]);
  });
});

describe("Oauth2Api#createWebhook test", () => {
  it("createWebhook should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.createWebhook(MOCK_ID, BASE_WEBHOOK), WEBHOOK);
  });
});

describe("Oauth2Api#deleteWebhook test", () => {
  it("deleteWebhook should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.deleteWebhook(MOCK_ID, MOCK_ID), undefined);
  });
});

describe("Oauth2Api#rotateWebhookSecret test", () => {
  it("rotateWebhookSecret should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(
      await client.rotateWebhookSecret(MOCK_ID, MOCK_ID),
      MOCK_WEBHOOK_SECRET
    );
  });
});

describe("Oauth2Api#testWebhook test", () => {
  it("testWebhook should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.testWebhook(MOCK_ID, MOCK_ID), undefined);
  });
});

describe("Oauth2Api#getAuthorizedUser test", () => {
  it("getAuthorizedUser should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getAuthorizedUser(), USER);
  });
});

describe("Oauth2Api#getAuthorizedUserProjects test", () => {
  it("getAuthorizedUserProjects should work", async () => {
    const client = oauth2.newClient(await newSession());

    deepStrictEqual(await client.getAuthorizedUserProjects(), [USER_PROJECT]);
  });
});

describe("Oauth2Api#submitProject test", () => {
  it("submitProject should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.submitProject(PROJECT_SUBMISSION), undefined);
  });
});

describe("Oauth2Api#revokeToken test", () => {
  it("revokeToken should work", async () => {
    const client = oauth2.newClient(await newSession());

    strictEqual(await client.revokeToken(), undefined);
  });
});
