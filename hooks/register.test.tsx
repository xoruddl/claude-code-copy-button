import { expect, mock, test } from 'claude-code/testing'

const SITE = { plugin: 'copy-button', surface: 'terminal' } as const

test('the button under a reply block copies that block as markdown', async ($, on) => {
  const clock = mock.clock(on)
  const copied: string[] = []
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...SITE,
    component: 'AssistantMessage',
    requestId: 'm1',
    props: { text: '**hello** there', isFirstOfReply: true },
  })

  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  expect((await ui.find({ type: 'Button' }))?.text).toBe('⧉ Copy')
  await ui.press({ key: 'copy' })

  expect(copied).toEqual(['**hello** there'])
  expect((await ui.find({ type: 'Button' }))?.text).toBe('✓ Copied')

  // The label resets, so a second press shows the change again.
  await clock.advance(2000)
  expect((await ui.find({ type: 'Button' }))?.text).toBe('⧉ Copy')
  await ui.press({ key: 'copy' })
  expect((await ui.find({ type: 'Button' }))?.text).toBe('✓ Copied')
  expect(copied).toHaveLength(2)
  await ui.unmount()
})

test('the button under a closed code block copies the code alone', async ($, on) => {
  mock.clock(on)
  const copied: string[] = []
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...SITE,
    component: 'CodeBlock',
    requestId: 'c1',
    props: { language: 'sh', source: 'ls -la', isClosed: true },
  })
  await ui.press({ key: 'copy-code' })

  expect(copied).toEqual(['ls -la'])
  await ui.unmount()
})

test('a closed code block is marked off by a line that names its language', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...SITE,
    component: 'CodeBlock',
    requestId: 'c3',
    props: { language: 'sh', source: 'ls -la', isClosed: true },
  })

  expect((await ui.find({ type: 'Text', text: /^── sh $/ }))?.text).toBe('── sh ')
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})

test('a code block that is still streaming gets no button', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...SITE,
    component: 'CodeBlock',
    requestId: 'c2',
    props: { language: 'sh', source: '', isClosed: false },
  })

  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})

test('the language option switches the labels to Korean', { options: { language: 'ko' } }, async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...SITE,
    component: 'AssistantMessage',
    requestId: 'm2',
    props: { text: 'hello', isFirstOfReply: true },
  })

  expect((await ui.find({ type: 'Button' }))?.text).toBe('⧉ 복사')
  await ui.unmount()
})
