import os from "os"
import path from "path"

export const HOME_DIR = os.homedir()
export const CONFIG_DIR = path.join(HOME_DIR, ".goodcode") // /Users/ankurprajapati/.goodcode
export const CONFIG_FILE = path.join(CONFIG_DIR, "config.json") // /Users/ankurprajapati/.goodcode/config.json
export const CURRENT_DIR = process.cwd() // Current working directory