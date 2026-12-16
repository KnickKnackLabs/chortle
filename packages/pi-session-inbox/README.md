# pi-session-inbox

Sets up a Unix socket for submitting prompts to a live Pi session.

## Extension

To install the extension in Pi:

```sh
pi install npm:@knickknacklabs/pi-session-inbox
```

### Usage

Ensure you have a directory ready before starting Pi:

```sh
SESSION_INBOX_DIR="$HOME/.pi/inbox" pi
```

_Consider restricting access to the inbox directory._

### Client (sender)

To install the sender:

```sh
bun add -g @knickknacklabs/pi-session-inbox
```

This will make a `pi-session-send` command available:

```sh
pi-session-send <session-id> "Hello!"
echo "Hello!" | pi-session-send <session-id>
```

## Protocol

Prompts can span multiple lines and are terminated by a null byte (`\0`)

| response           | description                  |
| ------------------ | ---------------------------- |
| `accepted`         | Pi accepted the prompt.      |
| `busy`             | Pi is busy. Try again later. |
| `error: <message>` | The prompt was rejected.     |

## Files layout

```
$SESSION_INBOX_DIR/
├── 507adba7-c258-45f0-ba4c-8fcd1e80e7e9.sock
├── 8f41172a-b3b7-468f-94ea-37532faff8da.sock
└── 01a2669f-f8ef-7607-a591-99394d7e4dac.sock
```
