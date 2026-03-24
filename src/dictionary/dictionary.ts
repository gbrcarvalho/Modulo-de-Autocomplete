/**
 * Dictionary Versão 1
 * Objeto para administrar objetos que armazenam dados cadastrados, facilitando a busca desses dados.
 */

export interface IWord {
  readonly value: string
  readonly key: string
  readonly info: string
}

export interface IDictionary<T extends IWord> {
  update(pageName: string, words: T[] | T): Dictionary<T>
  getMatches(partialWord: string, pageName?: string): T[]
  findByPrefix(partialWord: string, pageName?: string): T[]
  findBySuffix(partialWord: string, pageName?: string): T[]
  findBySequence(partialWord: string, pageName?: string): T[]
}

export class Dictionary<T extends IWord> extends Map<string, T[]> {
  constructor(pages: [string, ...T[]][]) {
    let pageArr: [string, T[]][] = []
    for (const page of pages) {
      const [name, ...words] = page
      pageArr.push([name, new Array(...words)])
    }

    super(pageArr)
  }

  update(pageName: string, words: T[] | T): Dictionary<T> {
    const existingPage = this.get(pageName)
    const value = Array.isArray(words) ? words : [words]

    if (!existingPage) {
      this.set(pageName, value)
    } else {
      this.set(pageName, [...existingPage, ...value])
    }

    return this
  }

  getMatches(partialWord: string, pageName?: string): T[] {
    const currentPage = getFullPage(this, pageName)
    const prefixMatches = findBy(partialWord, currentPage, 'startsWith')
    const suffixMatches = findBy(partialWord, currentPage, 'endsWith')
    const sequenceMatches = findBy(partialWord, currentPage, 'includes')

    return [...new Set([...prefixMatches, ...suffixMatches, ...sequenceMatches])]
  }

  findByPrefix(partialWord: string, pageName?: string): T[] {
    return findBy(partialWord, getFullPage(this, pageName), 'startsWith')
  }

  findBySuffix(partialWord: string, pageName?: string): T[] {
    return findBy(partialWord, getFullPage(this, pageName), 'endsWith')
  }

  findBySequence(partialWord: string, pageName?: string): T[] {
    return findBy(partialWord, getFullPage(this, pageName), 'includes')
  }
}

function getFullPage<T extends IWord>(dictionary: Dictionary<T>, pageName?: string): T[] {
  let fullPage: T[]

  if (!pageName) {
    fullPage = []
    for (const page of dictionary.values()) {
      fullPage.push(...page)
    }
  } else {
    fullPage = dictionary.get(pageName) ?? []
  }

  return fullPage
}

function findBy<T extends IWord>(partialWord: string, page: T[], method: 'startsWith' | 'endsWith' | 'includes'): T[] {
  const lowerCase = partialWord.toLowerCase()
  return page.filter((w) => w.key[method](lowerCase))
}
