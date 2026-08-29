import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
} from "ai";

type FailureMode =
  | "normal"
  | "slow"
  | "midstream"
  | "rate-limit"
  | "server-error";

type ChatRequest = {
  messages?: UIMessage[];
  mode?: FailureMode;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getLastUserText(messages: UIMessage[] = []) {
  const lastUserMessage = [...messages]
    .reverse()
    .find((message) => message.role === "user");

  if (!lastUserMessage) {
    return "";
  }

  return lastUserMessage.parts
    .filter(
      (
        part,
      ): part is Extract<
        (typeof lastUserMessage.parts)[number],
        { type: "text" }
      > => part.type === "text",
    )
    .map((part) => part.text)
    .join(" ");
}

function buildResponse(userText: string) {
  const topic = userText.trim() || "your study topic";

  return [
    `Here is a practical study plan for "${topic}".`,
    "",
    "1. Start by identifying the main concept you need to understand.",
    "2. Break the topic into smaller sections and study one section at a time.",
    "3. Use active recall by closing your notes and explaining the idea from memory.",
    "4. Test yourself with a few questions before moving to the next section.",
    "5. Finish with a short review of anything that was difficult.",
    "",
    "A focused 25–30 minute session followed by a short break is a good place to start.",
  ].join("\n");
}

export async function POST(request: Request) {
  let body: ChatRequest;

  try {
    body = (await request.json()) as ChatRequest;
  } catch {
    return Response.json(
      {
        error: "The request body could not be read.",
      },
      {
        status: 400,
      },
    );
  }

  const mode = body.mode ?? "normal";
  const messages = body.messages ?? [];

  // Sabotage case 1: HTTP 429 before streaming starts.
  if (mode === "rate-limit") {
    return Response.json(
      {
        error:
          "Rate limit reached. Please wait a moment and retry the failed message.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": "5",
        },
      },
    );
  }

  // Sabotage case 2: ordinary server/API failure.
  if (mode === "server-error") {
    return Response.json(
      {
        error:
          "The assistant service is temporarily unavailable.",
      },
      {
        status: 500,
      },
    );
  }

  const userText = getLastUserText(messages);
  const responseText = buildResponse(userText);

  const stream = createUIMessageStream({
    originalMessages: messages,

    async execute({ writer }) {
      const textId = `assistant-text-${Date.now()}`;

      writer.write({
        type: "text-start",
        id: textId,
      });

      const words = responseText.split(" ");

      for (let index = 0; index < words.length; index += 1) {
        // The slow mode deliberately exaggerates latency so
        // the pending/streaming UI can be tested.
        const delay =
          mode === "slow"
            ? 350
            : 45;

        await sleep(delay);

        writer.write({
          type: "text-delta",
          id: textId,
          delta:
            index === 0
              ? words[index]
              : ` ${words[index]}`,
        });

        // Sabotage case 3:
        // allow some content to arrive and THEN fail.
        if (
          mode === "midstream" &&
          index === 18
        ) {
          throw new Error(
            "Simulated mid-stream connection failure.",
          );
        }
      }

      writer.write({
        type: "text-end",
        id: textId,
      });
    },

    onError(error) {
      if (error instanceof Error) {
        return error.message;
      }

      return "The response stream failed unexpectedly.";
    },
  });

  return createUIMessageStreamResponse({
    stream,
  });
}