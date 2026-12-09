# Top.gg Node SDK

> For more information, see the documentation here: <https://topgg.js.org>.

The community-maintained Node SDK for Top.gg.

## Chapters

- [Installation](#installation)
- [Usage](#usage)
  - [General API calls](#general-api-calls)
  - [express Webhooks](#express-webhooks)
  - [express Oauth2](#express-oauth2)

## Installation

### NPM

```sh
$ npm i @top-gg/sdk
```

### Yarn

```sh
$ yarn add @top-gg/sdk
```

## Usage
### General API calls
```js
import * as Topgg from "@top-gg/sdk";

const client = new Topgg.ProjectApi(process.env.TOPGG_TOKEN);

(async () => {
  const project = await client.getProject();
  console.log(project);

  const votes = await client.getVotes(new Date(Date.now() - 3600 * 1000));
  for (const vote of votes.data) {
    console.log(vote);
  }

  const vote = await client.getVote("661200758510977084", "discord");
  console.log(vote);

  await client.postAnnouncement(
    "My project announcement",
    "Lorem ipsum".repeat(25),
    "announcement"
  );

  // Array of application commands that
  // can be serialized to Discord API's raw JSON format.
  await client.postCommands([
    {
      id: "1",
      type: 1,
      application_id: "1",
      name: "test",
      description: "command description",
      default_member_permissions: "",
      version: "1"
    }
  ]);

  await client.postMetrics({
    serverCount: 5
  });

  await client.editProject({
    headline: {
      en: "hello this is a headline",
      de: "hallo das ist eine Überschrift"
    },
    pageContent: {
      en: "hello this is a page content".repeat(20),
      de: "hallo dies ist ein seiteninhalt".repeat(20)
    }
  });

  await client.postMetrics([
    {
      timestamp: new Date("2026-04-17T10:00:00Z"),
      metrics: {
        serverCount: 5
      }
    },
    {
      timestamp: new Date("2026-04-17T11:00:00Z"),
      metrics: {
        serverCount: 6
      }
    },
    {
      timestamp: new Date("2026-04-17T12:00:00Z"),
      metrics: {
        serverCount: 7
      }
    }
  ]);
})();
```
### express Webhooks
```js
import { webhooks } from "@top-gg/sdk";
import express from "express";

const app = express();

app.use(
  express.json({
    verify: (req, _, buf) => {
      req.rawBody = buf.toString("utf-8");
    }
  })
);

app.post("/webhooks", async (req, res) => {
  if (
    req.headers.has("x-topgg-signature") &&
    req.rawBody?.length &&
    webhooks.verify(req.rawBody, req.headers["x-topgg-signature"], process.env.TOPGG_WEBHOOKS_SECRET)
  ) {
    console.log(req.body);

    return res.status(204);
  }

  res.status(401).json({ error: "Unauthorized" });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
```
### express Oauth2
```js
import * as Topgg from "@top-gg/sdk";
import express from "express";

const app = express();

const oauth2 = new Topgg.Oauth2({
  clientId: process.env.TOPGG_CLIENT_ID,
  clientSecret: process.env.TOPGG_CLIENT_SECRET,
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

const url = oauth2.newUrl();

app.get("/topgg/oauth2", async (req, res) => {
  if (req.query.code?.length && req.query.state?.length) {
    try {
      const session = await url.exchange(req.query.code);
      const client = oauth2.newClient(session);

      const user = await client.getAuthorizedUser();
      const projects = await client.getAuthorizedUserProjects();

      console.log("user:", user);
      console.log("projects:", projects);

      return res.status(204);
    } catch {}
  }

  res.status(401).json({ error: "Unauthorized" });
});

console.log(`Please open this URL:\n\n${url.url}`);

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
```