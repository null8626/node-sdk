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
  MOCK_ID
} from "./mocks/data";
import { registerMocks } from "./mocks/index";
import { ProjectApi } from "../src/index";

const client = new ProjectApi(MOCK_TOKEN);

registerMocks();

describe("ProjectApi#getProject test", () => {
  it("getProject should work", async () => {
    deepStrictEqual(await client.getProject(), PROJECT);
  });
});

describe("ProjectApi#editProject test", () => {
  it("editProject should work", async () => {
    strictEqual(await client.editProject(EDIT_PROJECT_PAYLOAD), undefined);
  });
});

describe("ProjectApi#postAnnouncement test", () => {
  it("postAnnouncement should work", async () => {
    deepStrictEqual(
      await client.postAnnouncement(ANNOUNCEMENT.title, ANNOUNCEMENT.content),
      ANNOUNCEMENT
    );
  });
});

describe("ProjectApi#postMetrics test", () => {
  it("postMetrics single should work", async () => {
    strictEqual(await client.postMetrics(METRIC), undefined);
  });

  it("postMetrics batch should work", async () => {
    strictEqual(await client.postMetrics(TIMESTAMPED_METRICS), undefined);
  });
});

describe("ProjectApi#postCommands test", () => {
  it("postCommands should work", async () => {
    strictEqual(
      await client.postCommands([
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

describe("ProjectApi#getVote test", () => {
  it("getVote should work", async () => {
    deepStrictEqual(await client.getVote(MOCK_ID), PARTIAL_VOTE);
  });

  it("getVote should return null when an invalid id is provided", async () => {
    strictEqual(await client.getVote("0"), null);
  });
});

describe("ProjectApi#getVotes test", () => {
  it("getVotes should work", async () => {
    const response = await client.getVotes(new Date("2026-01-01"));

    deepStrictEqual(response.data, [VOTE]);
    deepStrictEqual((await response.next()).data, [VOTE]);
  });
});
