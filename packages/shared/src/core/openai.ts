import OpenAI from "openai";

let _openai: OpenAI | null = null;
let _warned = false;

export const getOpenAI = () => {
  if (!_openai) {
    if (typeof window !== "undefined") {
      // Return a proxy that warns if called, but don't initialize the SDK
      return new Proxy({} as OpenAI, {
        get: () => {
          throw new Error("[Shared] OpenAI client cannot be used in the browser.");
        },
      });
    }

    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey && !_warned) {
      console.warn(
        "[Shared] GOOGLE_AI_API_KEY is missing. Backend features using the AI model will fail."
      );
      _warned = true;
    }
    _openai = new OpenAI({
      apiKey: apiKey || "missing-api-key",
    });
  }
  return _openai;
};

export const openai = new Proxy({} as OpenAI, {
  get: (target, prop, receiver) => {
    const client = getOpenAI();
    return Reflect.get(client, prop, receiver);
  },
});

export const MODELS = {
  GPT4O: "gpt-4o",
  GPT4O_MINI: "gpt-4o-mini",
};
