# copy-button

A Claude Code mod that adds a copy-to-clipboard button under every assistant
reply and every code block, so you can grab text with one click instead of
selecting it by hand or typing `/copy`.

![A reply with a bash code block: a line above and below the code, a "Copy code" button at the end of the lower line, and a "Copy" button under the reply](assets/screenshot.png)

- **Reply button** copies that reply block as its original markdown.
- **Code button** copies only the code inside the block.
- A line above and below each code block shows where the code starts and
  ends. Nothing is drawn beside the code, so selecting it by hand still picks
  up the code alone.
- The button you pressed turns into `✓ Copied` for two seconds, so every
  press, including a repeated one, visibly confirms the copy.

This mod works with **Claude Code only**. It is built on Claude Code's hooks
module API and does not run in other agents such as Codex.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install copy-button --marketplace xoruddl/claude-code-copy-button
```

Answer `y` to add the marketplace, then pick a scope (the user scope makes the
buttons appear in every session).

From a shell:

```sh
claude plugin install copy-button --marketplace xoruddl/claude-code-copy-button
```

In the desktop app, where `/plugin` does not run: click + next to the prompt
box, then Plugins, Add marketplace with `xoruddl/claude-code-copy-button`, then
Add plugin.

The install prints a warning that a hook "may approve or rewrite every tool
call". Claude Code shows it because it cannot check a hook written as code.
This mod has no hook on tool calls: it only draws the buttons and lines and
copies to your clipboard, and all of it is in
[`hooks/register.tsx`](hooks/register.tsx).

## Options

| Option     | Values     | Default | What it does                    |
| ---------- | ---------- | ------- | ------------------------------- |
| `language` | `en`, `ko` | `en`    | Language of the button labels. |

Change it with `/plugin configure copy-button` in Claude Code.

## Notes

- Code buttons appear in the terminal only, and only on top-level code blocks:
  a block inside a list or a quote gets none.
- A reply that is split by tool calls is several blocks, and each button copies
  its own block.
- Copying uses the same path as `/copy`: the system clipboard tool, or the
  terminal's OSC 52 support.

## Development

```sh
claude plugin validate .   # check the manifest and the hooks module
claude plugin test .       # run hooks/register.test.tsx
claude --plugin-dir .      # try it in a session
```

## License

[MIT](LICENSE)
