import { describe, expect, it } from "vitest";

import type { AgentRuntime } from "@freeq/harness-kit/runtime";

import { SessionBridge } from "../src/bridge.js";

const PR = "https://github.com/o/r/pull/7";
const CHANNELS = ["#a", "#b", "#c"];

function bridge(over: { config?: Record<string, unknown>; venue?: string; channels?: string[] } = {}) {
  const sent: [string, string][] = [];
  const channels = over.channels ?? CHANNELS;
  const runtime = {
    config: { channels, projects: { p: { channels } }, ...over.config },
    currentProject: "p",
    operatorVenue: over.venue,
    conn: {
      state: "online",
      joinedChannels: () => channels,
      send: (c: string, t: string) => (sent.push([c, t]), true),
    },
  } as unknown as AgentRuntime;
  const b = new SessionBridge({ runtime, provenance: true, cwd: () => ".", log: () => {} });
  const openPr = () => b.onPostToolUse({ tool_name: "Bash", command: "gh pr create --fill", response: PR });
  return { sent, openPr };
}

describe("pull request provenance", () => {
  it("goes only to the channel the operator asked from", async () => {
    const { sent, openPr } = bridge({ venue: "#b" });
    await openPr();
    expect(sent).toEqual([["#b", `opened a pull request: ${PR}`]]);
  });

  it("says nothing at provenance silent or when muted", async () => {
    for (const config of [{ provenance: "silent" }, { muted: true }]) {
      const { sent, openPr } = bridge({ venue: "#b", config });
      await openPr();
      expect(sent).toEqual([]);
    }
  });

  it("without an operator venue, uses the pinned provenance channel", async () => {
    const { sent, openPr } = bridge({ config: { provenanceChannel: "#c" } });
    await openPr();
    expect(sent.map(([c]) => c)).toEqual(["#c"]);
  });

  it("without a venue or pin, posts only when the project has one channel", async () => {
    const many = bridge();
    await many.openPr();
    expect(many.sent).toEqual([]);

    const one = bridge({ channels: ["#solo"] });
    await one.openPr();
    expect(one.sent.map(([c]) => c)).toEqual(["#solo"]);
  });
});
