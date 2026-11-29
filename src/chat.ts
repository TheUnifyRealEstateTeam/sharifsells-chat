import { COPY, REPLIES } from "./copy";
import {
  classifyPolicy,
  feesReplyFor,
  hardReplacement,
  postProcess,
  shouldOfferLead,
  isUnsureAboutSupport,
  shapeReply,
  unsureSupportReply,
  stripEarlyContactAsk,
  userDeclined,
  userShowsInterest,
  type PolicyKind,
} from "./guardrails";
import { lastUserMessage, userMessages, type ChatMessage } from "./messages";
import { SYSTEM_PROMPT } from "./prompt";
import { DEFAULT_MODEL } from "./limits";
import type { Bindings } from "./types";

export type Model = (messages: ChatMessage[], system: string) => Promise<string>;

export type ComposeResult = {
  reply: string;
  source: "policy" | "model" | "fallback";
  fallback: boolean;
  leadOffer: boolean;
  notes: string[];
  policy: PolicyKind | null;
  interest: boolean;
  declined: boolean;
};

export async function composeReply(args: {
  messages: ChatMessage[];
  model: Model;
  offered: boolean;
  dismissed: boolean;
}): Promise<ComposeResult> {
  const last = lastUserMessage(args.messages);
  const userCount = userMessages(args.messages).length;
  const interest = latestInterest(args.messages);
  const declined = !interest && (args.dismissed || latestDecline(args.messages));
  const policy = classifyPolicy(last);
  const unsure = isUnsureAboutSupport(last, priorAssistant(args.messages));

  if (unsure) {
    const cleaned = postProcess(unsureSupportReply(lastAssistant(args.messages)));
    return {
      reply: shapeReply(cleaned.text, {
        user: userBlob(args.messages),
        priorAssistant: priorAssistant(args.messages),
        leadOffer: false,
        declined,
      }),
      source: "policy",
      fallback: false,
      leadOffer: false,
      notes: ["support_overview", ...cleaned.notes],
      policy: null,
      interest,
      declined,
    };
  }

  if (policy) {
    const policyText =
      policy.kind === "homeWorth" && interest
        ? REPLIES.homeWorthHandoff
        : policy.kind === "fees"
          ? feesReplyFor(priorAssistant(args.messages))
          : policy.reply;
    const cleaned = postProcess(policyText);
    const leadOffer = shouldOfferLead({
      userCount,
      interest,
      declined,
      alreadyOffered: args.offered,
      policy: policy.kind,
      fallback: false,
    });
    return {
      reply: shapeReply(cleaned.text, {
        user: userBlob(args.messages),
        priorAssistant: priorAssistant(args.messages),
        leadOffer,
        declined,
      }),
      source: "policy",
      fallback: false,
      leadOffer,
      notes: cleaned.notes,
      policy: policy.kind,
      interest,
      declined,
    };
  }

  let raw = "";
  try {
    raw = (await args.model(args.messages, SYSTEM_PROMPT)).trim();
    if (!raw) throw new Error("empty model reply");
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "ai_error",
        detail: error instanceof Error ? error.message : "unknown",
      }),
    );
    return {
      reply: COPY.aiDown,
      source: "fallback",
      fallback: true,
      leadOffer: shouldOfferLead({
        userCount,
        interest,
        declined,
        alreadyOffered: args.offered,
        policy: null,
        fallback: true,
      }),
      notes: ["ai_error"],
      policy: null,
      interest,
      declined,
    };
  }

  const blocked = hardReplacement(raw);
  if (blocked) {
    const cleaned = postProcess(blocked);
    const leadOffer = shouldOfferLead({
      userCount,
      interest,
      declined,
      alreadyOffered: args.offered,
      policy: null,
      fallback: false,
    });
    return {
      reply: shapeReply(cleaned.text, {
        user: userBlob(args.messages),
        priorAssistant: priorAssistant(args.messages),
        leadOffer,
        declined,
      }),
      source: "policy",
      fallback: false,
      leadOffer,
      notes: ["hard", ...cleaned.notes],
      policy: null,
      interest,
      declined,
    };
  }

  const cleaned = postProcess(raw);
  const early = stripEarlyContactAsk(cleaned.text, { userCount, interest, declined });
  const leadOffer = shouldOfferLead({
    userCount,
    interest,
    declined,
    alreadyOffered: args.offered,
    policy: null,
    fallback: false,
  });
  return {
    reply: shapeReply(early, {
      user: userBlob(args.messages),
      priorAssistant: priorAssistant(args.messages),
      leadOffer,
      declined,
    }),
    source: "model",
    fallback: false,
    leadOffer,
    notes: cleaned.notes,
    policy: null,
    interest,
    declined,
  };
}

function userBlob(messages: ChatMessage[]): string {
  return messages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join("\n");
}

function priorAssistant(messages: ChatMessage[]): string {
  return messages
    .filter((message) => message.role === "assistant")
    .map((message) => message.content)
    .join("\n");
}

function lastAssistant(messages: ChatMessage[]): string {
  const assistants = messages.filter((message) => message.role === "assistant");
  return assistants.at(-1)?.content ?? "";
}

function latestInterest(messages: ChatMessage[]): boolean {
  let interest = false;
  for (const message of messages) {
    if (message.role !== "user") continue;
    if (userDeclined(message.content)) interest = false;
    else if (userShowsInterest(message.content)) interest = true;
  }
  return interest;
}

function latestDecline(messages: ChatMessage[]): boolean {
  let declined = false;
  for (const message of messages) {
    if (message.role !== "user") continue;
    if (userShowsInterest(message.content)) declined = false;
    else if (userDeclined(message.content)) declined = true;
  }
  return declined;
}

export function extractModelText(result: unknown): string {
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") return "";
  const record = result as {
    response?: unknown;
    choices?: { message?: { content?: unknown } }[];
  };
  if (typeof record.response === "string") return record.response;
  const content = record.choices?.[0]?.message?.content;
  return typeof content === "string" ? content : "";
}

export function modelFromBindings(env: Bindings): Model {
  return async (messages, system) => {
    if (!env.AI) throw new Error("Workers AI binding is missing");
    const result = await env.AI.run(env.AI_MODEL?.trim() || DEFAULT_MODEL, {
      messages: [
        { role: "system", content: system },
        ...messages.map((message) => ({ role: message.role, content: message.content })),
      ],
      max_tokens: 220,
      temperature: 0.6,
    });
    return extractModelText(result);
  };
}
