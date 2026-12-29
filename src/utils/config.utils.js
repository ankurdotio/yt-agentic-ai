import fs from "fs/promises"
import { CONFIG_FILE } from "./constant.utils.js"
import axios from "axios"
import { log, text } from "@clack/prompts"


async function isAPIkeyExists() {
    try {
        const data = await fs.readFile(CONFIG_FILE, "utf-8");
        const config = JSON.parse(data);

        return !!config.apiKey;
    } catch (error) {
        return false;
    }
}

async function setAPIKey(apiKey) {
    try {
        const data = await fs.readFile(CONFIG_FILE, "utf-8");
        const config = JSON.parse(data);

        config.apiKey = apiKey;

        await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2))
    } catch (error) {
        log.error("Failed to set API key:", error);
    }
}

export async function getAPIKey() {
    try {
        const data = await fs.readFile(CONFIG_FILE, "utf-8");
        const config = JSON.parse(data);
        return config.apiKey || null;
    } catch (error) {
        return null;
    }
}

async function checkAPIKey() {

    const apiKey = await getAPIKey();

    if (!apiKey) {
        return false
    }

    try {

        const response = await axios.get("https://api.cohere.com/v1/models", {
            headers: {
                "Authorization": `Bearer ${apiKey}`
            }
        })

        return response.status === 200;

    } catch (err) {
        return false
    }


}


export async function ensureApiKey() {

    while (!await isAPIkeyExists() || !await checkAPIKey()) {
        const apiKey = await text({ message: "Please enter your API key:" });
        await setAPIKey(apiKey);
    }

    return await getAPIKey();
}