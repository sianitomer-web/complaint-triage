// Fails on purpose, to see that a red test blocks the merge. Removed in the next commit.
import { test } from "node:test";
import assert from "node:assert/strict";

test("this test fails on purpose", () => {
  assert.fail("The gate works if you see this in red");
});
