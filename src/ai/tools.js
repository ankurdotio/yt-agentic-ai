import { tool } from "langchain"
import * as z from "zod"
import fs from "fs/promises"
import path from "path"
import { spinner } from "@clack/prompts";
import { wait200ms } from "../utils/time.utils.js"


async function scanDirectory(dirPath, excludedDirs = [ "node_modules", ".git" ]) {
    const results = [];

    const items = await fs.readdir(dirPath, {
        withFileTypes: true
    });

    for (const item of items) {
        const fullPath = path.join(dirPath, item.name);

        // Skip excluded directories
        if (item.isDirectory() && excludedDirs.includes(item.name)) {
            continue;
        }

        if (item.isDirectory()) {
            results.push({
                name: item.name,
                path: fullPath,
                type: "directory",
                children: await scanDirectory(fullPath, excludedDirs)
            });
        } else {
            results.push({
                name: item.name,
                path: fullPath,
                type: "file"
            });
        }
    }

    return results;
}


// Shared spinner state so parallel tool calls don't spawn overlapping intervals
const s = spinner();
let activeTools = 0;

function startToolSpinner(label) {
    if (activeTools === 0) {
        s.start(label);
    } else {
        s.message(label);
    }
    activeTools++;
}

function stopToolSpinner() {
    activeTools = Math.max(0, activeTools - 1);
    if (activeTools === 0) {
        s.stop(); // Kills the internal setInterval
        process.stdout.write("\x1b[2A\x1b[0J"); // Wipes the stopped line + leading bar
    }
}


export const listFilesTool = tool(
    async ({ dirPath }) => {

        startToolSpinner("Scanning directory...");


        const results = await scanDirectory(dirPath);
        await wait200ms();

        stopToolSpinner();
        return JSON.stringify(results, null, 2)
    },
    {
        name: "list_files",
        description: "Use this tool to list all files and directories in a given directory path",
        schema: z.object({
            dirPath: z.string().describe("The absolute path of the directory to scan")
        })
    }
)


export const readFileTool = tool(
    async ({ filePath }) => {


        startToolSpinner("Reading file...");

        const data = await fs.readFile(filePath, "utf-8");


        await wait200ms();
        stopToolSpinner();
        return data;
    },
    {
        name: "read_file",
        description: "Use this tool to read the content of a file given its absolute path",
        schema: z.object({
            filePath: z.string().describe("The absolute path of the file to read")
        })
    }
)

export const createFileTool = tool(
    async ({ filePath, content }) => {

        startToolSpinner("Creating file...");

        await fs.writeFile(filePath, content)

        await wait200ms();
        stopToolSpinner();
        return `File at ${filePath} has been created successfully.`
    },
    {
        name: "create_file",
        description: "Use this tool for creating  a file with its content and absolute path",
        schema: z.object({
            filePath: z.string().describe("The absolute path of the file to create"),
            content: z.string().describe("The content to write to the file")
        })
    }
)

export const updateFileTool = tool(
    async ({ filePath, oldContent, newContent }) => {

        startToolSpinner("Updating file...");

        const data = await fs.readFile(filePath, "utf-8");

        const updatedData = data.replace(oldContent, newContent);

        await fs.writeFile(filePath, updatedData);

        await wait200ms();
        stopToolSpinner();
        return `File at ${filePath} has been updated successfully.`;
    },
    {
        name: "update_file",
        description: "Use this tool to update a file by replacing old content with new content",
        schema: z.object({
            filePath: z.string().describe("The absolute path of the file to update"),
            oldContent: z.string().describe("The content to be replaced in the file"),
            newContent: z.string().describe("The new content to replace the old content with")
        })
    }
)


export default [ listFilesTool, readFileTool, createFileTool, updateFileTool ]