# pi-session-inbox

Creates a Unix socket for submitting prompts to a live session.

## Installation

```sh
pi install npm:@knickknacklabs/pi-session-inbox
```

To install the sender:

```sh
bun add -g @knickknacklabs/pi-session-inbox
```

## Usage

Ensure you have a directory ready before starting Pi:

```sh
export SESSION_INBOX_DIR="$HOME/.pi/inbox"
mkdir -p -m 700 "$SESSION_INBOX_DIR"
```

```sh
pi-session-send <session-id> "Hello!"
echo "Hello!" | pi-session-send <session-id>
```

_Consider restricting access to the inbox directory._

## Protocol

Prompts can span multiple lines and are terminated by a null byte (`\0`)

|                    |                              |
| ------------------ | ---------------------------- |
| `accepted`         | Pi accepted the prompt.      |
| `busy`             | Pi is busy. Try again later. |
| `error: <message>` | The prompt was rejected.     |

```
$SESSION_INBOX_DIR/
├── 507adba7-c258-45f0-ba4c-8fcd1e80e7e9.sock
├── 8f41172a-b3b7-468f-94ea-37532faff8da.sock
└── 01a2669f-f8ef-7607-a591-99394d7e4dac.sock
```
