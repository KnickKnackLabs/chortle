#!/usr/bin/env bun
import { once } from "node:events";
import { createConnection } from "node:net";
import { join } from "node:path";
import { text as readText } from "node:stream/consumers";

import { Command } from "commander";
import { Value } from "typebox/value";

import { MESSAGE_DELIMITER, Response } from "./protocol";

async function send(socketPath: string, text: string) {
  const socket = createConnection(socketPath);
  await once(socket, "connect");
  socket.write(`${text}${MESSAGE_DELIMITER}`);

  const response = await readText(socket);
  if (!Value.Check(Response, response))
    throw new Error(`Unexpected response: ${response}`);

  return response;
}

function report(response: Response): number {
  if (response === "accepted") {
    console.log(response);
    return 0;
  }

  console.error(response);
  return response === "busy" ? 75 : 1;
}

async function main() {
  const program = new Command()
    .name("pi-session-send")
    .description("Send a prompt to a live Pi session")
    .argument("<session-id>", "Session ID")
    .argument("[message]", "Prompt (defaults to stdin)")
    .parse();

  const [id, message] = program.args;
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error("Invalid session ID.");
  if (message === undefined && process.stdin.isTTY)
    throw new Error("Provide a message or pipe one through stdin.");

  const dir = process.env.SESSION_INBOX_DIR;
  if (!dir) throw new Error("SESSION_INBOX_DIR is not set.");

  const text = message ?? (await readText(process.stdin));
  if (!text.trim()) throw new Error("Empty message.");
  if (text.includes(MESSAGE_DELIMITER))
    throw new Error("Message contains a null byte.");

  const socketPath = join(dir, `${id}.sock`);
  const response = await send(socketPath, text);
  return report(response);
}

if (import.meta.main) {
  try {
    process.exitCode = await main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
