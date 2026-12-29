#!/usr/bin/env node
import os from "os";
import { ensureConfigDirectory, ensureConfigFile } from "./utils/fs.utils.js"
import { ensureApiKey, getAPIKey } from "./utils/config.utils.js"
import { intro, outro, text, log } from "@clack/prompts"
import { createModel } from "./ai/model.js"
import { HumanMessage, createAgent, AIMessageChunk, ToolMessageChunk } from "langchain"
import { render, createMarkdownStreamer } from "markdansi"
import tools from "./ai/tools.js"
import { CURRENT_DIR } from "./utils/constant.utils.js"


await ensureConfigDirectory();
await ensureConfigFile();


intro("Welcome to the Agentic AI CLI!");

await ensureApiKey();

const model = createModel(await getAPIKey());

const agent = createAgent({
    model: model,
    tools: tools,
    systemPrompt: `
    - Your name is goodcode
    - Current working directory is ${CURRENT_DIR}
    `,
})

let messages = [];

while (true) {

    const userInput = await text({
        message: "User: "
    })

    if (userInput.toLocaleLowerCase().trim() === "/bye") {
        break;
    }

    messages.push(new HumanMessage(userInput));

    const stream = await agent.stream({
        messages: messages
    }, { streamMode: [ "messages", "values" ], recursionLimit: 100 });

    let AIChunk = null

    log.info("AI: ");


    const renderer = createMarkdownStreamer({
        render: (markdown) => render(markdown)
    });

    let agentMessages = null

    for await (const [ mode, payload ] of stream) {

        if (mode == "values") {
            agentMessages = payload.messages;
            continue;
        }

        const [ chunk, metadata ] = payload;

        if (!AIMessageChunk.isInstance(chunk)) {
            continue;
        }

        process.stdout.write(renderer.push(chunk.content));


    }

    process.stdout.write(renderer.finish());

    messages = agentMessages;

    process.stdout.write("\n");

}

outro("Thank you for using the Agentic AI CLI!");