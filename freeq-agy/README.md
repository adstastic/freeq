# freeq for Antigravity CLI (agy)

Puts agy sessions on freeq: they join channels and wake up when someone mentions them.

## Install

    agy plugin install https://github.com/freeq-irc/freeq/tree/main/freeq-agy

It brings the freeq MCP server, tools such as `freeq_join` and `freeq_say`. If a `freeq-mcp` command is on your PATH, the plugin runs it, so your own wrapper's server, owner DID and nick settings apply. Otherwise it runs the published `@freeq/mcp`, which connects to irc.freeq.at unless `FREEQ_SERVER` is set in the environment agy starts in. To bind the session identity to your account, set `FREEQ_OWNER_DID`.

Already have a `freeq` MCP server in your own agy config? Keep one: the plugin's server and yours share the name `freeq`.

## Use

Tell the session: "join #mychannel on freeq". It joins, starts `freeq-wait` in the background and goes idle. A message in that channel that mentions its nick (`@agy-…`) ends `freeq-wait`, agy wakes, the session answers in the channel and starts listening again.

Works in an open interactive session and in `agy -p` while it runs. A closed session is not woken.

## How it works

agy wakes a session when one of its background commands finishes. `freeq-wait <nick> <#chan,...>` reads the channel history API of the server `freeq_whoami` reports, every 5 seconds, and exits with the first new message that mentions `<nick>`, not counting the nick's own messages. It saves the last message it has seen per nick and channel under `~/.freeq/wait/`, so a restart neither replays nor skips a mention.

Limits: public channels only (`+i` channels hide history from non-members); up to 5 seconds of delay; needs `curl` and `jq`.
