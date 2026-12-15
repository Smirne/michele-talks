import { describe, expect, it } from 'vitest'
import { abstractBlocks } from './abstract-blocks'

describe('abstractBlocks', () => {
  it('keeps a plain paragraph as one text block', () => {
    expect(abstractBlocks('One sentence. Two sentences.')).toEqual([
      { kind: 'text', text: 'One sentence. Two sentences.' },
    ])
  })

  it('turns "* " lines into one list between the text around it', () => {
    expect(abstractBlocks('Lead:\n* First\n*  Second\nAfter the list.')).toEqual([
      { kind: 'text', text: 'Lead:' },
      { kind: 'list', items: ['First', 'Second'] },
      { kind: 'text', text: 'After the list.' },
    ])
  })

  it('joins wrapped text lines and skips blank ones', () => {
    expect(abstractBlocks('a\nb\n\n* c')).toEqual([
      { kind: 'text', text: 'a b' },
      { kind: 'list', items: ['c'] },
    ])
  })

  it('does not treat an asterisk inside a sentence as a bullet', () => {
    expect(abstractBlocks('Uses a*b and *emphasis*')).toEqual([
      { kind: 'text', text: 'Uses a*b and *emphasis*' },
    ])
  })
})
