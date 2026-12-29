#!/usr/bin/env node
import os from "os";
import { ensureConfigDirectory, ensureConfigFile } from "./utils/fs.utils.js"
import { ensureApiKey, getAPIKey } from "./utils/config.utils.js"
import { intro, outro, text, log } from "@clack/prompts"
import { createModel } from "./ai/model.js"
import { HumanMessage } from "langchain"
import { render, createMarkdownStreamer } from "markdansi"


await ensureConfigDirectory();
await ensureConfigFile();


intro("Welcome to the Agentic AI CLI!");

await ensureApiKey();

const model = createModel(await getAPIKey());

let messages = [];

while (true) {

    const userInput = await text({
        message: "User: "
    })

    if (userInput.toLocaleLowerCase().trim() === "/bye") {
        break;
    }

    messages.push(new HumanMessage(userInput));

    const stream = await model.stream(messages);

    let AIMessageChunk = null

    log.info("AI: ");


    const renderer = createMarkdownStreamer({
        render: (markdown) => render(markdown)
    });

    for await (const chunk of stream) {
        process.stdout.write(renderer.push(chunk.content));

        if (!AIMessageChunk) {
            AIMessageChunk = chunk;
        } else {
            AIMessageChunk = AIMessageChunk.concat(chunk);
        }
    }

    process.stdout.write(renderer.finish());

    messages.push(AIMessageChunk);

    process.stdout.write("\n");

}

outro("Thank you for using the Agentic AI CLI!");