import {
  RAW_ANNOUNCEMENT,
  RAW_METRIC,
  RAW_TIMESTAMPED_METRICS,
  RAW_PAGINATED_VOTES,
  RAW_PARTIAL_VOTE,
  RAW_PROJECT,
  RAW_EDIT_PROJECT_PAYLOAD,
  MOCK_ID,
  RAW_PAGINATED_PARTIAL_PROJECTS,
  RAW_INTEGRATION,
  RAW_WEBHOOK,
  MOCK_WEBHOOK_SECRET,
  RAW_OAUTH2_SESSION,
  USER,
  RAW_USER_PROJECT
} from "./data";
import type { MockInterceptor } from "undici/types/mock-interceptor";
import { getIdInPath, type MockResponse } from "./index";
import type { Method } from "../../src/typings";
import { URLSearchParams } from "node:url";
import { API_VERSION } from "../../src";

interface MockEndpoint {
  pattern: string;
  method: Method;
  data: any;
  validate?: (
    request: MockInterceptor.MockResponseCallbackOptions
  ) => Promise<MockResponse | null> | MockResponse | null;
}

function processGetVote(userId: string | null): MockResponse | null {
  return userId && parseInt(userId, 10) === 0
    ? {
        statusCode: 404,
        data: JSON.stringify({
          type: "https://tools.ietf.org/html/rfc9110#section-15.5.5",
          title: "Vote expired",
          status: 404,
          detail: "User has not voted in the last 12 hours.",
          code: "VOTE_EXPIRED"
        }),
        responseOptions: {
          headers: {
            "content-type": "application/json"
          }
        }
      }
    : null;
}

async function getBody(
  request: MockInterceptor.MockResponseCallbackOptions
): Promise<string | null> {
  if (typeof request.body === "string") {
    return request.body;
  } else if (request.body && Symbol.asyncIterator in request.body) {
    const chunks = [];

    for await (const chunk of request.body) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }

    return Buffer.concat(chunks).toString("utf8");
  }

  return null;
}

async function validateForm(
  request: MockInterceptor.MockResponseCallbackOptions
): Promise<MockResponse | null> {
  const body = await getBody(request);

  if (!body?.length || !new URLSearchParams(body).size) {
    return {
      statusCode: 400,
      data: JSON.stringify({
        title: body?.toString()
      })
    };
  }

  return null;
}

export const endpoints: MockEndpoint[] = [
  {
    pattern: `/api/${API_VERSION}/projects`,
    method: "GET",
    data: RAW_PAGINATED_PARTIAL_PROJECTS
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me`,
    method: "GET",
    data: RAW_PROJECT
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me`,
    method: "PATCH",
    data: RAW_EDIT_PROJECT_PAYLOAD
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/votes/:user_id`,
    method: "GET",
    data: RAW_PARTIAL_VOTE,
    validate: (request: MockInterceptor.MockResponseCallbackOptions) => {
      const userId = getIdInPath(
        `/api/${API_VERSION}/projects/@me/votes/:user_id`,
        request.path
      );

      return processGetVote(userId);
    }
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/commands`,
    method: "PUT",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/announcements`,
    method: "POST",
    data: RAW_ANNOUNCEMENT
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/metrics`,
    method: "PATCH",
    data: RAW_METRIC
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/metrics/batch`,
    method: "POST",
    data: RAW_TIMESTAMPED_METRICS
  },
  {
    pattern: `/api/${API_VERSION}/projects/@me/votes`,
    method: "GET",
    data: RAW_PAGINATED_VOTES
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}`,
    method: "GET",
    data: RAW_PROJECT
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}`,
    method: "PATCH",
    data: RAW_EDIT_PROJECT_PAYLOAD
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/votes/:user_id`,
    method: "GET",
    data: RAW_PARTIAL_VOTE,
    validate: (request: MockInterceptor.MockResponseCallbackOptions) => {
      const userId = getIdInPath(
        `/api/${API_VERSION}/projects/${MOCK_ID}/votes/:user_id`,
        request.path
      );

      return processGetVote(userId);
    }
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/commands`,
    method: "PUT",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/announcements`,
    method: "POST",
    data: RAW_ANNOUNCEMENT
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/metrics`,
    method: "PATCH",
    data: RAW_METRIC
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/metrics/batch`,
    method: "POST",
    data: RAW_TIMESTAMPED_METRICS
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/votes`,
    method: "GET",
    data: RAW_PAGINATED_VOTES
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/integrations`,
    method: "GET",
    data: [RAW_INTEGRATION]
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/integrations/${MOCK_ID}`,
    method: "PUT",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/integrations/${MOCK_ID}`,
    method: "DELETE",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/webhooks`,
    method: "GET",
    data: [RAW_WEBHOOK]
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/webhooks`,
    method: "POST",
    data: RAW_WEBHOOK
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/webhooks/${MOCK_ID}`,
    method: "DELETE",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/webhooks/${MOCK_ID}/rotate`,
    method: "POST",
    data: {
      secret: MOCK_WEBHOOK_SECRET
    }
  },
  {
    pattern: `/api/${API_VERSION}/projects/${MOCK_ID}/webhooks/${MOCK_ID}/test`,
    method: "POST",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/oauth2/token`,
    method: "POST",
    data: RAW_OAUTH2_SESSION,
    validate: validateForm
  },
  {
    pattern: `/api/${API_VERSION}/users/@me`,
    method: "GET",
    data: USER
  },
  {
    pattern: `/api/${API_VERSION}/users/@me/projects`,
    method: "GET",
    data: [RAW_USER_PROJECT]
  },
  {
    pattern: `/api/${API_VERSION}/users/@me/projects`,
    method: "POST",
    data: ""
  },
  {
    pattern: `/api/${API_VERSION}/oauth2/revoke`,
    method: "POST",
    data: "",
    validate: validateForm
  }
];
