import { createServer, type Server, type Socket } from "node:net";
import { join } from "node:path";

import type {
  ExtensionAPI,
  ExtensionContext,
} from "@earendil-works/pi-coding-agent";

import { MESSAGE_DELIMITER, type Entry, type Response } from "./protocol";

function handlePrompt(pi: ExtensionAPI, ctx: ExtensionContext) {
  return (text: string): Response => {
    if (!text.trim()) return "error: empty prompt";
    if (!ctx.isIdle()) return "busy";

    try {
      pi.sendUserMessage(text, { expandPromptTemplates: false });
      return "accepted";
    } catch {
      return "error: Pi rejected the prompt";
    }
  };
}

function receive(socket: Socket, onPrompt: (text: string) => Response) {
  let text = "";

  return function _receive(chunk: string | Buffer) {
    const end = chunk.indexOf(MESSAGE_DELIMITER);

    if (end === -1) text += chunk;
    if (end === -1) return;

    socket.off("data", _receive);
    text += chunk.slice(0, end);
    socket.end(onPrompt(text));
  };
}

function handleConnection(onPrompt: (text: string) => Response) {
  return (socket: Socket) => {
    socket.setEncoding("utf-8");
    socket.on("data", receive(socket, onPrompt));
  };
}

export default function (pi: ExtensionAPI) {
  let server: Server | undefined;

  pi.on("session_start", (_event, ctx) => {
    const dir = process.env.SESSION_INBOX_DIR;
    if (!dir) {
      ctx.ui.notify(
        "Provide SESSION_INBOX_DIR to enable session inbox.",
        "warning",
      );

      return;
    }

    server = createServer(handleConnection(handlePrompt(pi, ctx)));
    const sessionId = ctx.sessionManager.getSessionId();
    const socketPath = join(dir, `${sessionId}.sock`);

    server.on("error", (error) => {
      ctx.ui.notify(error.message, "error");
    });

    server.listen(socketPath, () => {
      pi.appendEntry("session-inbox", {
        socketPath,
      } satisfies Entry);

      ctx.ui.notify(`Session inbox open: ${socketPath}`, "info");
    });

    pi.registerCommand("session-inbox", {
      handler: async () => ctx.ui.notify(socketPath, "info"),
    });
  });

  pi.on("session_shutdown", () => {
    server?.close();
    server = undefined;
  });
}
