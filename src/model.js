// The only file that talks to Claude. Model and limits: Architecture.md.
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-haiku-5-5";

const ANSWER = {
  type: "object",
  properties: {
    urgent: { type: "boolean" },
    reason: { type: "string", description: "One short sentence in Hebrew" },
  },
  required: ["urgent", "reason"],
  additionalProperties: false,
};

// A complaint that contains our own tag could end the wrapper early.
const withoutTag = (complaint) => complaint.replace(/<\s*\/?\s*complaint\s*>/gi, " ");

export const loadInstructions = (version) =>
  readFileSync(new URL(`../instructions/${version}.md`, import.meta.url), "utf8");

export function createModel({
  instructions,
  model = MODEL,
  // One try and two retries, 20 seconds each.
  client = new Anthropic({ timeout: 20_000, maxRetries: 2 }),
  onUsage = () => {},
}) {
  return async function askModel(complaint) {
    const response = await client.messages.create({
      model,
      max_tokens: 1024,
      system: instructions,
      // The complaint is information, so it never mixes with the instructions.
      messages: [{ role: "user", content: `<complaint>\n${withoutTag(complaint)}\n</complaint>` }],
      output_config: { effort: "low", format: { type: "json_schema", schema: ANSWER } },
    });
    onUsage(response.usage);
    // Any other ending means the answer was cut, refused or broken.
    if (response.stop_reason !== "end_turn") throw new Error(`no full answer (${response.stop_reason})`);
    return JSON.parse(response.content.find((block) => block.type === "text").text);
  };
}
