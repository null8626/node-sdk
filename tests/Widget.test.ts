import { describe, it } from "node:test";
import { Widget } from "../src";

describe("Widgets test", () => {
  for (const type of ["large", "owner", "social", "votes"]) {
    it(`${type} widget should work`, () =>
      (Widget as any)[type]("discord", "bot", "12345"));
  }
});
