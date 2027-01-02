import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, UiPressArgument } from 'claude-code'

// The row copied last: only its button reads "Copied", and only for a moment,
// so pressing it again shows the label change again.
const copied = atom({ plugin: 'copy-button', key: 'copied' } as const, null)
const COPIED_MS = 2000
const RULE = '─'.repeat(512)

const LABELS = {
  en: { reply: '⧉ Copy', code: '⧉ Copy code', done: '✓ Copied', failed: 'Could not copy' },
  ko: { reply: '⧉ 복사', code: '⧉ 코드 복사', done: '✓ 복사됨', failed: '복사하지 못했습니다' },
} as const

const copy =
  ($: EngineInterface, id: string, text: string, failed: string) =>
  async (press: UiPressArgument) => {
    const { isCopied } = await $.ui.copy({ text, surface: press.surface })

    if (isCopied) {
      const at = await $.clock.now()
      await update($, copied, () => ({ id, at }))
      // A later press sets its own `at`, so this timer leaves that one alone.
      $.clock.after(COPIED_MS, () => {
        void update($, copied, now => (now?.at === at ? null : now))
      })
    } else {
      $.ui.toast(failed)
    }
  }

export const register: Register = (on, options) => {
  const labels = options.language === 'ko' ? LABELS.ko : LABELS.en

  on('session.start', async ($, e, next) => {
    await update($, copied, () => null)

    return next(e)
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const { text } = e.props

    if (text.trim() === '') {
      return next(e)
    }

    const { Box, Button } = $.ui.resolve(e)
    const isDone = (await read($, copied))?.id === e.requestId

    return (
      <Box flexDirection="column">
        {await next(e)}
        <Box justifyContent="flex-end">
          <Button
            key="copy"
            label={isDone ? labels.done : labels.reply}
            plain
            dimColor={!isDone}
            onPress={copy($, e.requestId, text, labels.failed)}
          />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'CodeBlock' }, async ($, e, next) => {
    const { language, source, isClosed } = e.props

    if (!isClosed || source.trim() === '') {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    const isDone = (await read($, copied))?.id === e.requestId
    // A line across whatever room its row has left: the Box takes that room
    // and shows the first row of a rule far longer than any terminal.
    const rule = () => (
      <Box flexGrow={1} width={0} height={1} overflow="hidden">
        <Text dimColor>{RULE}</Text>
      </Box>
    )

    // The lines go above and below the code, never beside it, so dragging
    // over the code selects the code alone.
    return (
      <Box flexDirection="column">
        <Box>
          {language === '' ? null : <Text dimColor>{`── ${language} `}</Text>}
          {rule()}
        </Box>
        {await next(e)}
        <Box gap={1}>
          {rule()}
          <Button
            key="copy-code"
            label={isDone ? labels.done : labels.code}
            plain
            dimColor={!isDone}
            onPress={copy($, e.requestId, source, labels.failed)}
          />
        </Box>
      </Box>
    )
  })
}
