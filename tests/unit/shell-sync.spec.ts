import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";

describe("shell sync integrity", () => {
  it("matches .shell-sync.json hashes and passes shell purity", () => {
    const output = execFileSync(
      "node",
      ["scripts/sync-shell.mjs", "--check"],
      { encoding: "utf8" },
    );
    expect(output).toContain("Shell sync check passed");
  });
});
