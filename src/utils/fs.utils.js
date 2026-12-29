import fs from "fs/promises"
import { CONFIG_DIR, CONFIG_FILE } from "./constant.utils.js"



export async function ensureConfigDirectory() {
    try {
        await fs.access(CONFIG_DIR);
    } catch (error) {
        await fs.mkdir(CONFIG_DIR);
    }
}

export async function ensureConfigFile() {
    try {
        await fs.access(CONFIG_FILE);
    } catch (error) {
        await fs.writeFile(CONFIG_FILE, "{}");
    }
}