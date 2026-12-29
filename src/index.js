#!/usr/bin/env node
import os from "os";
import { ensureConfigDirectory, ensureConfigFile } from "./utils/fs.utils.js"
import { ensureApiKey } from "./utils/config.utils.js"
import { intro, outro, text, log } from "@clack/prompts"


await ensureConfigDirectory();
await ensureConfigFile();


intro("Welcome to the Agentic AI CLI!");

await ensureApiKey();

const userInput = await text({
    message: "User: "
})


log.info(userInput);


outro("Thank you for using the Agentic AI CLI!");


