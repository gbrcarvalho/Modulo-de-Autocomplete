// Autocomplete Versão 1.0.0

export interface IDictionary<T> {
  getMatches: (partialWord: string, pageName: string) => T[]
  set: (pageName: string, words: T[]) => this
  update: (pageName: string, words: T | T[]) => this
  findByPrefix(partialWord: string, pageName?: string): T[]
  findBySuffix(partialWord: string, pageName?: string): T[]
  findBySequence(partialWord: string, pageName?: string): T[]
}

export interface IMenu {
  readonly selectedIndex: number
  readonly containerElement: HTMLElement
  select: () => void
  isOpen: () => boolean
  show: (coordinates: { top: number, left: number }, items: any[]) => void
  hide: () => void
  next: () => void
  prev: () => void
  goTo: (newIndex: number) => void
  appendTo: (target: HTMLElement) => void
}

export interface IKeyBindings<T> {
  attach: (eventTarget: HTMLElement, actor: T, shouldExecuteChecker?: (ev: KeyboardEvent) => boolean) => void
}

export interface IAutocomplete {
  open: (coordinates: { top: number, left: number }) => void
  close: () => void
  nextIndex: () => void
  previousIndex: () => void
  getSuggestions: (currentWord: string, pageName: string) => void
  match: string
  container: HTMLElement
  isOpen: boolean
}

export class Autocomplete<T> implements IAutocomplete {
  readonly #menu: IMenu
  readonly #dictionary: IDictionary<T>
  readonly #keyBindings: IKeyBindings<IMenu>

  #matches: T[]

  constructor(dictionary: IDictionary<T>, menu: IMenu, keyBindings: IKeyBindings<IMenu>) {
    this.#dictionary = dictionary
    this.#menu = menu
    this.#keyBindings = keyBindings
    this.#matches = []
  }

  get matches() {
    return this.#matches
  }

  get match() {
    return String(this.matches[this.#menu.selectedIndex] ?? '')
  }

  get container() {
    return this.#menu.containerElement
  }

  get isOpen() {
    return this.#menu.isOpen()
  }

  open(coordinates: { top: number, left: number }) {
    this.#menu.show(coordinates, this.#matches)
  }

  close() {
    this.#menu.hide()
  }

  nextIndex() {
    this.#menu.next()
  }

  previousIndex() {
    this.#menu.prev()
  }

  getSuggestions(currentWord: string, pageName: string) {
    let prefixMatches: T[] = []
    let suffixMatches: T[] = []
    let sequenceMatches: T[] = []

    if (currentWord.length >= 3) {
      sequenceMatches = this.#dictionary.findBySequence(currentWord, pageName)
    }

    if (currentWord.length >= 2) {
      suffixMatches = this.#dictionary.findBySuffix(currentWord, pageName)
    }

    if (currentWord.length >= 1) {
      prefixMatches = this.#dictionary.findByPrefix(currentWord, pageName)
    }

    this.#matches = [...new Set([...prefixMatches, ...suffixMatches, ...sequenceMatches])]
  }

  setPage(pageName: string, words: T[]) {
    this.#dictionary.set(pageName, words)
  }

  updatePage(pageName: string, words: T | T[]) {
    this.#dictionary.update(pageName, words)
  }

  appendTo(target: HTMLElement) {
    this.#menu.appendTo(target)
  }

  select() {
    this.#menu.select()
    this.#menu.hide()
  }

  attach(textBox: HTMLElement) {
    this.#keyBindings.attach(textBox, this.#menu, () => this.#menu.isOpen())
    textBox.addEventListener('click', () => this.close())
    textBox.addEventListener('blur', () => this.close())
  }
}
