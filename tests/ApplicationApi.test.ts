import { deepStrictEqual, strictEqual } from "node:assert";
import { it, describe } from "node:test";

import {
  ANNOUNCEMENT,
  METRIC,
  TIMESTAMPED_METRICS,
  MOCK_TOKEN,
  PARTIAL_VOTE,
  PROJECT,
  EDIT_PROJECT_PAYLOAD,
  VOTE,
  MOCK_ID,
  PARTIAL_PROJECT,
  INTEGRATION,
  WEBHOOK,
  BASE_WEBHOOK,
  MOCK_WEBHOOK_SECRET
} from "./mocks/data";
import { ApplicationApi } from "../src/index";
import { registerMocks } from "./mocks/index";

const client = new ApplicationApi(MOCK_TOKEN);

registerMocks();

describe("ApplicationApi#getProjects test", () => {
  it("getProjects should work", async () => {
    const response = await client.getProjects();

    deepStrictEqual(response.data, [PARTIAL_PROJECT]);
    deepStrictEqual((await response.next()).data, [PARTIAL_PROJECT]);
  });
});

describe("ApplicationApi#getProject test", () => {
  it("getProject should work", async () => {
    deepStrictEqual(await client.getProject(MOCK_ID), PROJECT);
  });
});

describe("ApplicationApi#editProject test", () => {
  it("editProject should work", async () => {
    strictEqual(
      await client.editProject(MOCK_ID, EDIT_PROJECT_PAYLOAD),
      undefined
    );
  });
});

describe("ApplicationApi#postAnnouncement test", () => {
  it("postAnnouncement should work", async () => {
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

describe("ApplicationApi#postMetrics test", () => {
  it("postMetrics single should work", async () => {
    strictEqual(await client.postMetrics(MOCK_ID, METRIC), undefined);
  });

  it("postMetrics batch should work", async () => {
    strictEqual(
      await client.postMetrics(MOCK_ID, TIMESTAMPED_METRICS),
      undefined
    );
  });
});

describe("ApplicationApi#postCommands test", () => {
  it("postCommands should work", async () => {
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

describe("ApplicationApi#getVote test", () => {
  it("getVote should work", async () => {
    deepStrictEqual(await client.getVote(MOCK_ID, MOCK_ID), PARTIAL_VOTE);
  });

  it("getVote should return null when an invalid id is provided", async () => {
    strictEqual(await client.getVote(MOCK_ID, "0"), null);
  });
});

describe("ApplicationApi#getVotes test", () => {
  it("getVotes should work", async () => {
    const response = await client.getVotes(MOCK_ID, new Date("2026-01-01"));

    deepStrictEqual(response.data, [VOTE]);
    deepStrictEqual((await response.next()).data, [VOTE]);
  });
});

describe("ApplicationApi#getIntegrations test", () => {
  it("getIntegrations should work", async () => {
    deepStrictEqual(await client.getIntegrations(MOCK_ID), [INTEGRATION]);
  });
});

describe("ApplicationApi#connectIntegration test", () => {
  it("connectIntegration should work", async () => {
    strictEqual(await client.connectIntegration(MOCK_ID, MOCK_ID), undefined);
  });
});

describe("ApplicationApi#disconnectIntegration test", () => {
  it("disconnectIntegration should work", async () => {
    strictEqual(
      await client.disconnectIntegration(MOCK_ID, MOCK_ID),
      undefined
    );
  });
});

describe("ApplicationApi#getWebhooks test", () => {
  it("getWebhooks should work", async () => {
    deepStrictEqual(await client.getWebhooks(MOCK_ID), [WEBHOOK]);
  });
});

describe("ApplicationApi#createWebhook test", () => {
  it("createWebhook should work", async () => {
    deepStrictEqual(await client.createWebhook(MOCK_ID, BASE_WEBHOOK), WEBHOOK);
  });
});

describe("ApplicationApi#deleteWebhook test", () => {
  it("deleteWebhook should work", async () => {
    strictEqual(await client.deleteWebhook(MOCK_ID, MOCK_ID), undefined);
  });
});

describe("ApplicationApi#rotateWebhookSecret test", () => {
  it("rotateWebhookSecret should work", async () => {
    strictEqual(
      await client.rotateWebhookSecret(MOCK_ID, MOCK_ID),
      MOCK_WEBHOOK_SECRET
    );
  });
});

describe("ApplicationApi#testWebhook test", () => {
  it("testWebhook should work", async () => {
    strictEqual(await client.testWebhook(MOCK_ID, MOCK_ID), undefined);
  });
});
