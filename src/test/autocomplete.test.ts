/** @jest-environment jsdom */

import { Autocomplete, IDictionary, IMenu, IKeyBindings } from '../autocomplete'

// ─── Mocks ────────────────────────────────────────────────────────────────────

function makeDictionary<T>(overrides: Partial<jest.Mocked<IDictionary<T>>> = {}): jest.Mocked<IDictionary<T>> {
  return {
    getMatches: jest.fn().mockReturnValue([]),
    set: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    findByPrefix: jest.fn().mockReturnValue([]),
    findBySuffix: jest.fn().mockReturnValue([]),
    findBySequence: jest.fn().mockReturnValue([]),
    ...overrides,
  }
}

function makeMenu(): jest.Mocked<IMenu> {
  return {
    selectedIndex: 0,
    containerElement: document.createElement('div'),
    select: jest.fn(),
    isOpen: jest.fn().mockReturnValue(false),
    show: jest.fn(),
    hide: jest.fn(),
    next: jest.fn(),
    prev: jest.fn(),
    goTo: jest.fn(),
    appendTo: jest.fn(),
  }
}

function makeKeyBindings<T>(): jest.Mocked<IKeyBindings<T>> {
  return { attach: jest.fn() }
}

function makeAutocomplete<T>(dictionaryOverrides: Partial<jest.Mocked<IDictionary<T>>> = {}) {
  const dictionary = makeDictionary<T>(dictionaryOverrides)
  const menu = makeMenu()
  const keyBindings = makeKeyBindings<IMenu>()
  const autocomplete = new Autocomplete(dictionary, menu, keyBindings)
  return { autocomplete, dictionary, menu, keyBindings }
}

// ─── initial state ────────────────────────────────────────────────────────────

describe('Autocomplete — initial state', () => {
  it('starts with empty matches', () => {
    const { autocomplete } = makeAutocomplete()
    expect(autocomplete.matches).toEqual([])
  })

  it('exposes the menu container element', () => {
    const { autocomplete, menu } = makeAutocomplete()
    expect(autocomplete.container).toBe(menu.containerElement)
  })

  it('reflects menu isOpen state', () => {
    const { autocomplete, menu } = makeAutocomplete()
    menu.isOpen.mockReturnValue(true)
    expect(autocomplete.isOpen).toBe(true)
  })
})

// ─── getSuggestions — tiered matching ─────────────────────────────────────────

describe('Autocomplete — getSuggestions', () => {
  describe('word length === 0', () => {
    it('calls no dictionary methods', () => {
      const { autocomplete, dictionary } = makeAutocomplete()
      autocomplete.getSuggestions('', 'page')
      expect(dictionary.findByPrefix).not.toHaveBeenCalled()
      expect(dictionary.findBySuffix).not.toHaveBeenCalled()
      expect(dictionary.findBySequence).not.toHaveBeenCalled()
    })

    it('produces empty matches', () => {
      const { autocomplete } = makeAutocomplete()
      autocomplete.getSuggestions('', 'page')
      expect(autocomplete.matches).toEqual([])
    })
  })

  describe('word length === 1', () => {
    it('calls only findByPrefix', () => {
      const { autocomplete, dictionary } = makeAutocomplete()
      autocomplete.getSuggestions('a', 'page')
      expect(dictionary.findByPrefix).toHaveBeenCalledWith('a', 'page')
      expect(dictionary.findBySuffix).not.toHaveBeenCalled()
      expect(dictionary.findBySequence).not.toHaveBeenCalled()
    })

    it('sets matches from prefix results', () => {
      const item = { value: 'Apple', key: 'apple', info: '' }
      const { autocomplete } = makeAutocomplete({
        findByPrefix: jest.fn().mockReturnValue([item]),
      })
      autocomplete.getSuggestions('a', 'page')
      expect(autocomplete.matches).toEqual([item])
    })
  })

  describe('word length === 2', () => {
    it('calls findByPrefix and findBySuffix, not findBySequence', () => {
      const { autocomplete, dictionary } = makeAutocomplete()
      autocomplete.getSuggestions('ap', 'page')
      expect(dictionary.findByPrefix).toHaveBeenCalledWith('ap', 'page')
      expect(dictionary.findBySuffix).toHaveBeenCalledWith('ap', 'page')
      expect(dictionary.findBySequence).not.toHaveBeenCalled()
    })
  })

  describe('word length >= 3', () => {
    it('calls all three dictionary methods', () => {
      const { autocomplete, dictionary } = makeAutocomplete()
      autocomplete.getSuggestions('app', 'page')
      expect(dictionary.findByPrefix).toHaveBeenCalledWith('app', 'page')
      expect(dictionary.findBySuffix).toHaveBeenCalledWith('app', 'page')
      expect(dictionary.findBySequence).toHaveBeenCalledWith('app', 'page')
    })
  })

  describe('deduplication', () => {
    it('deduplicates items that appear in multiple match tiers', () => {
      const item = { value: 'Apple', key: 'apple', info: '' }
      const { autocomplete } = makeAutocomplete({
        findByPrefix: jest.fn().mockReturnValue([item]),
        findBySuffix: jest.fn().mockReturnValue([item]),
        findBySequence: jest.fn().mockReturnValue([item]),
      })
      autocomplete.getSuggestions('app', 'page')
      expect(autocomplete.matches).toEqual([item])
      expect(autocomplete.matches.length).toBe(1)
    })

    it('preserves prefix results first, then suffix, then sequence', () => {
      const prefix = { value: 'Apple', key: 'apple', info: '' }
      const suffix = { value: 'Pineapple', key: 'pineapple', info: '' }
      const sequence = { value: 'Snapple', key: 'snapple', info: '' }
      const { autocomplete } = makeAutocomplete({
        findByPrefix: jest.fn().mockReturnValue([prefix]),
        findBySuffix: jest.fn().mockReturnValue([suffix]),
        findBySequence: jest.fn().mockReturnValue([sequence]),
      })
      autocomplete.getSuggestions('app', 'page')
      expect(autocomplete.matches).toEqual([prefix, suffix, sequence])
    })
  })

  it('passes pageName to all dictionary methods', () => {
    const { autocomplete, dictionary } = makeAutocomplete()
    autocomplete.getSuggestions('app', 'frutas')
    expect(dictionary.findByPrefix).toHaveBeenCalledWith('app', 'frutas')
    expect(dictionary.findBySuffix).toHaveBeenCalledWith('app', 'frutas')
    expect(dictionary.findBySequence).toHaveBeenCalledWith('app', 'frutas')
  })
})

// ─── open / close ─────────────────────────────────────────────────────────────

describe('Autocomplete — open', () => {
  it('calls menu.show with coordinates and current matches', () => {
    const item = { value: 'Apple', key: 'apple', info: '' }
    const { autocomplete, menu } = makeAutocomplete({
      findByPrefix: jest.fn().mockReturnValue([item]),
    })
    autocomplete.getSuggestions('a', 'page')
    autocomplete.open({ top: 100, left: 50 })
    expect(menu.show).toHaveBeenCalledWith({ top: 100, left: 50 }, [item])
  })

  it('calls menu.show with empty array when there are no matches', () => {
    const { autocomplete, menu } = makeAutocomplete()
    autocomplete.open({ top: 100, left: 50 })
    expect(menu.show).toHaveBeenCalledWith({ top: 100, left: 50 }, [])
  })
})

describe('Autocomplete — close', () => {
  it('calls menu.hide', () => {
    const { autocomplete, menu } = makeAutocomplete()
    autocomplete.close()
    expect(menu.hide).toHaveBeenCalled()
  })
})

// ─── navigation ───────────────────────────────────────────────────────────────

describe('Autocomplete — navigation', () => {
  it('nextIndex calls menu.next', () => {
    const { autocomplete, menu } = makeAutocomplete()
    autocomplete.nextIndex()
    expect(menu.next).toHaveBeenCalled()
  })

  it('previousIndex calls menu.prev', () => {
    const { autocomplete, menu } = makeAutocomplete()
    autocomplete.previousIndex()
    expect(menu.prev).toHaveBeenCalled()
  })
})

// ─── select ───────────────────────────────────────────────────────────────────

describe('Autocomplete — select', () => {
  it('calls menu.select then menu.hide', () => {
    const { autocomplete, menu } = makeAutocomplete()
    autocomplete.select()
    expect(menu.select).toHaveBeenCalled()
    expect(menu.hide).toHaveBeenCalled()
  })
})

// ─── match ────────────────────────────────────────────────────────────────────

describe('Autocomplete — match', () => {
  it('returns empty string when there are no matches', () => {
    const { autocomplete } = makeAutocomplete()
    expect(autocomplete.match).toBe('')
  })

  it('returns a string', () => {
    const item = { value: 'Apple', key: 'apple', info: '', toString: () => 'Apple' }
    const { autocomplete } = makeAutocomplete({
      findByPrefix: jest.fn().mockReturnValue([item]),
    })
    autocomplete.getSuggestions('a', 'page')
    expect(typeof autocomplete.match).toBe('string')
  })
})

// ─── setPage / updatePage ─────────────────────────────────────────────────────

describe('Autocomplete — setPage', () => {
  it('delegates to dictionary.set', () => {
    const { autocomplete, dictionary } = makeAutocomplete()
    const words = [{ value: 'Apple', key: 'apple', info: '' }]
    autocomplete.setPage('fruits', words)
    expect(dictionary.set).toHaveBeenCalledWith('fruits', words)
  })
})

describe('Autocomplete — updatePage', () => {
  it('delegates to dictionary.update with a single item', () => {
    const { autocomplete, dictionary } = makeAutocomplete()
    const word = { value: 'Apple', key: 'apple', info: '' }
    autocomplete.updatePage('fruits', word)
    expect(dictionary.update).toHaveBeenCalledWith('fruits', word)
  })

  it('delegates to dictionary.update with an array', () => {
    const { autocomplete, dictionary } = makeAutocomplete()
    const words = [{ value: 'Apple', key: 'apple', info: '' }]
    autocomplete.updatePage('fruits', words)
    expect(dictionary.update).toHaveBeenCalledWith('fruits', words)
  })
})

// ─── appendTo ─────────────────────────────────────────────────────────────────

describe('Autocomplete — appendTo', () => {
  it('delegates to menu.appendTo', () => {
    const { autocomplete, menu } = makeAutocomplete()
    const target = document.createElement('div')
    autocomplete.appendTo(target)
    expect(menu.appendTo).toHaveBeenCalledWith(target)
  })
})

// ─── attach ───────────────────────────────────────────────────────────────────

describe('Autocomplete — attach', () => {
  it('attaches keybindings to the element', () => {
    const { autocomplete, menu, keyBindings } = makeAutocomplete()
    const input = document.createElement('input')
    autocomplete.attach(input)
    expect(keyBindings.attach).toHaveBeenCalledWith(input, menu, expect.any(Function))
  })

  it('closes on click', () => {
    const { autocomplete, menu } = makeAutocomplete()
    const input = document.createElement('input')
    autocomplete.attach(input)
    input.dispatchEvent(new MouseEvent('click'))
    expect(menu.hide).toHaveBeenCalled()
  })

  it('closes on blur', () => {
    const { autocomplete, menu } = makeAutocomplete()
    const input = document.createElement('input')
    document.body.appendChild(input)
    autocomplete.attach(input)
    input.dispatchEvent(new FocusEvent('blur'))
    expect(menu.hide).toHaveBeenCalled()
    document.body.removeChild(input)
  })

  it('shouldExecuteChecker returns the current menu.isOpen value', () => {
    const { autocomplete, menu, keyBindings } = makeAutocomplete()
    const input = document.createElement('input')
    autocomplete.attach(input)

    const checker = (keyBindings.attach.mock.calls[0] as any)[2] as () => boolean

    menu.isOpen.mockReturnValue(false)
    expect(checker()).toBe(false)

    menu.isOpen.mockReturnValue(true)
    expect(checker()).toBe(true)
  })
})
