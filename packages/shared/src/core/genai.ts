import { GoogleGenAI } from "@google/genai";

let _genai: GoogleGenAI | null = null;
let _warned = false;

export const getGenAI = () => {
  if (!_genai) {
    if (typeof window !== "undefined") {
      // Return a proxy that warns if called, but don't initialize the SDK
      return new Proxy({} as GoogleGenAI, {
        get: () => {
          throw new Error("[Shared] GoogleGenAI client cannot be used in the browser.");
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
    _genai = new GoogleGenAI({
      apiKey: apiKey || "missing-api-key",
    });
  }
  return _genai;
};

export const genai = new Proxy({} as GoogleGenAI, {
  get: (target, prop, receiver) => {
    const client = getGenAI();
    return Reflect.get(client, prop, receiver);
  },
});

export const MODELS = {
  GEMMA_3_31B_IT: "gemma-3-31b-it",
};
