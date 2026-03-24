import { CompItem, ICompItem } from '../comp-item'

// ─── constructor ─────────────────────────────────────────────────────────────

describe('CompItem — constructor', () => {
  it('stores value and info', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(item.value).toBe('Apple')
    expect(item.info).toBe('A fruit')
  })

  it('generates a key from value when no key is provided', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(item.key).toContain('apple')
  })

  it('includes provided key in the generated search key', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit', key: 'customkey' })
    expect(item.key).toContain('customkey')
  })

  it('includes otherKeys in the generated search key', () => {
    const item = new CompItem({ value: 'Maria Silva', info: 'Engineer' }, 'mariasilva', 'msilva')
    expect(item.key).toContain('mariasilva')
    expect(item.key).toContain('msilva')
  })

  it('lowercases otherKeys in the generated search key', () => {
    const item = new CompItem({ value: 'Maria Silva', info: 'Engineer' }, 'MariaSilva')
    expect(item.key).toContain('mariasilva')
    expect(item.key).not.toContain('MariaSilva')
  })
})

// ─── accent normalization ─────────────────────────────────────────────────────

describe('CompItem — accent normalization', () => {
  it('removes acute accents from value in the search key', () => {
    const item = new CompItem({ value: 'André', info: '' })
    expect(item.key).toContain('andre')
    expect(item.key).not.toContain('André')
  })

  it('removes cedilla', () => {
    const item = new CompItem({ value: 'Façade', info: '' })
    expect(item.key).toContain('facade')
  })

  it('removes multiple accent types', () => {
    const item = new CompItem({ value: 'Ágüero', info: '' })
    expect(item.key).toContain('aguero')
  })
})

// ─── key structure ────────────────────────────────────────────────────────────

describe('CompItem — key structure', () => {
  it('wraps the key: starts and ends with the normalized value', () => {
    const item = new CompItem({ value: 'Apple', info: '' })
    expect(item.key.startsWith('apple')).toBe(true)
    expect(item.key.endsWith('apple')).toBe(true)
  })

  it('does not produce "undefined" in the key when key is omitted', () => {
    const item = new CompItem({ value: 'Apple', info: '' })
    expect(item.key).not.toContain('undefined')
  })

  it('does not produce "null" in the key when key is omitted', () => {
    const item = new CompItem({ value: 'Apple', info: '' })
    expect(item.key).not.toContain('null')
  })
})

// ─── toHTML ───────────────────────────────────────────────────────────────────

describe('CompItem — toHTML', () => {
  it('returns a string', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(typeof item.toHTML()).toBe('string')
  })

  it('includes value in the output', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(item.toHTML()).toContain('Apple')
  })

  it('includes info in the output', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(item.toHTML()).toContain('A fruit')
  })

  it('falls back to "-" when value is empty string', () => {
    const item = new CompItem({ value: '', info: '' })
    expect(item.toHTML()).toContain('-')
  })
})

// ─── isICompItem ──────────────────────────────────────────────────────────────

describe('CompItem.isICompItem', () => {
  it('returns true for a valid CompItem instance', () => {
    const item = new CompItem({ value: 'Apple', info: 'A fruit' })
    expect(CompItem.isICompItem(item)).toBe(true)
  })

  it('returns true for a plain object satisfying ICompItem', () => {
    const item: ICompItem = {
      key: 'apple',
      value: 'Apple',
      info: 'A fruit',
      toHTML: () => '<span>Apple</span>'
    }
    expect(CompItem.isICompItem(item)).toBe(true)
  })

  it('returns false when key is missing', () => {
    const item = { value: 'Apple', info: 'A fruit', toHTML: () => '' }
    expect(CompItem.isICompItem(item)).toBe(false)
  })

  it('returns false when value is missing', () => {
    const item = { key: 'apple', info: 'A fruit', toHTML: () => '' }
    expect(CompItem.isICompItem(item)).toBe(false)
  })

  it('returns false when info is missing', () => {
    const item = { key: 'apple', value: 'Apple', toHTML: () => '' }
    expect(CompItem.isICompItem(item)).toBe(false)
  })

  it('returns false when toHTML is not a function', () => {
    const item = { key: 'apple', value: 'Apple', info: 'A fruit', toHTML: 'not a function' }
    expect(CompItem.isICompItem(item)).toBe(false)
  })

  it('returns false for a primitive', () => {
    expect(CompItem.isICompItem('string')).toBe(false)
  })
})
