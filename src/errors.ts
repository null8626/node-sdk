// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2018-2026 Top.gg

import { STATUS_CODES } from "http";

const tips = {
  400: "Attempted to send an invalid request to the API",
  401: "Invalid Top.gg API token",
  403: "You don't have access to this endpoint",
  404: "Route not found",
  429: "The client is blocked by the API. Please try again in a few moments",
  500: "Received an unexpected error from Top.gg's end"
};

/**
 * Thrown upon HTTP request failure.
 */
export default class TopGGAPIError extends Error {
  /** The HTTP response that had caused this error. */
  public response: Response;
  /** The URI identifying the error type. */
  public type?: string;
  /** The error's short human-readable summary. */
  public title?: string;
  /** The human-readable explanation of this specific occurrence. */
  public detail?: string;
  /** The error's code (e.g. "PROJECT_NOT_FOUND".) */
  public code?: string;

  constructor(response: Response, body: any) {
    /* node:coverage ignore next 1 */
    const text = STATUS_CODES[response.status] ?? "";

    if (response.status in tips) {
      super(
        `${response.status} ${text} (${tips[response.status as keyof typeof tips]})`
      );
      /* node:coverage ignore next 3 */
    } else {
      super(`${response.status} ${text}`);
    }

    this.name = "TopGGAPIError";
    this.response = response;
    this.type = body.type;
    this.title = body.title;
    this.detail = body.detail;
    /* node:coverage ignore next 1 */
    this.code = body.code || body.error;
  }

  /** The error's HTTP status code. */
  get status(): number {
    return this.response.status;
  }
}
