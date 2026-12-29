import { ChatOpenAI } from "@langchain/openai";



export function createModel(apiKey) {
    const model = new ChatOpenAI({
        model: "command-a-plus-05-2026", // Or command-a-03-2025
        apiKey: apiKey, // Must be your Cohere key, not OpenAI's
        supportsStrictToolCalling: true,
        temperature: 0.2,
        configuration: {
            baseURL: "https://api.cohere.ai/compatibility/v1",
        },
    });

    return model;
}