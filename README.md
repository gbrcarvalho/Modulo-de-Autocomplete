# Autocomplete

Um componente de autocomplete em TypeScript, leve e independente de framework, construído a partir de peças composáveis. Projetado para ser anexado a qualquer input de texto, com navegação completa por teclado, dicionários multi-página e dependências injetáveis.

---

## Funcionalidades

- Busca por prefixo e por sequência
- Suporte a múltiplas páginas — conjuntos de palavras separados por contexto/campo
- Navegação completa por teclado (setas, tab, home, end, page up/down, atalhos estilo vim)
- Busca sem distinção de acentos
- Totalmente injetável — traga seu próprio `Menu`, `Dictionary` ou `KeyBindings`
- Sem dependências de framework, sem dependências externas

---

## Arquitetura

O sistema é composto por peças independentes e substituíveis:

```
Autocomplete        ← orquestra tudo
├── IMenu           ← renderiza e navega na lista de sugestões
├── IDictionary     ← armazena e busca nas páginas de palavras
└── IKeyBindings    ← mapeia eventos de teclado para ações
```

Cada peça depende de uma interface, não de uma classe concreta. Qualquer uma delas pode ser substituída implementando a interface correspondente.

---

## Instalação

```bash
# clone ou copie o fonte para o seu projeto
# ainda não publicado no npm
```

---

## Uso Básico

```ts
import { createAutocomplete } from './autocomplete-factory'
import { CompItem } from './comp-item'
import { keyBindings } from './autocomplete-keybindings'

const autocomplete = createAutocomplete(
  [
    ['frutas',
      new CompItem({ value: 'Maçã', info: 'Uma fruta' }),
      new CompItem({ value: 'Banana', info: 'Uma fruta' }),
    ]
  ],
  (item) => {
    console.log('selecionado:', item.value)
  },
  keyBindings
)

const input = document.getElementById('meu-input') as HTMLInputElement
const wrapper = document.querySelector('.wrapper') as HTMLElement

autocomplete.attach(input)
wrapper.append(autocomplete.container)

input.addEventListener('input', () => {
  autocomplete.getSuggestions(input.value, 'frutas')
  const { top, height, left } = input.getBoundingClientRect()
  autocomplete.open({ top: top + height, left })
})
```

---

## API

### `createAutocomplete(pages, onSelect, keyBindings)`

Função factory. Conecta `Menu`, `Dictionary` e `KeyBindings` e retorna uma instância de `Autocomplete`.

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `pages` | `[string, ...T[]][]` | Páginas iniciais de palavras. Cada entrada é uma tupla `[nomeDaPagina, ...palavras]` |
| `onSelect` | `(item: any) => void` | Chamado quando o usuário seleciona uma sugestão |
| `keyBindings` | `IKeyBindings<Menu>` | Configuração de atalhos de teclado |

---

### `Autocomplete<T>`

A classe principal. Retornada por `createAutocomplete`.

| Método / Propriedade | Descrição |
|---|---|
| `attach(el)` | Anexa os atalhos de teclado e o comportamento de fechar ao perder foco/clicar |
| `open(coordinates)` | Exibe o menu em `{ top, left }` |
| `close()` | Esconde o menu |
| `getSuggestions(word, page)` | Consulta o dicionário e atualiza os resultados internos |
| `select()` | Confirma a seleção atual e fecha o menu |
| `setPage(name, words)` | Substitui uma página de palavras inteiramente |
| `updatePage(name, words)` | Adiciona palavras a uma página existente |
| `appendTo(el)` | Adiciona o container do menu a um elemento do DOM |
| `matches` | Lista atual de itens correspondentes |
| `match` | O item atualmente destacado |
| `container` | O `HTMLElement` bruto do menu |
| `isOpen` | Se o menu está visível no momento |

---

### `CompItem`

A classe de palavra padrão. Gera a chave de busca internamente.

```ts
new CompItem({ value, info }, ...otherKeys)
```

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `value` | `string` | Texto exibido e termo principal de busca |
| `info` | `string` | Texto secundário exibido na linha da sugestão |
| `key` | `string?` | Chave de busca explícita opcional. Gerada a partir de `value` se omitida |
| `...otherKeys` | `string[]` | Strings extras para incluir na chave de busca (ex: abreviações, variantes do nome) |

A chave de busca é automaticamente normalizada (sem acentos) e convertida para minúsculas. As chaves extras são incorporadas ao redor do valor base para suportar busca por prefixo e por sequência simultaneamente.

```ts
// Pessoa com variantes do nome como chaves extras
new CompItem(
  { value: 'Maria Silva', info: 'Engenheira' },
  'mariasilva',  // nome junto — corresponde a "mariasilva"
  'msilva'       // abreviação — corresponde a "ms" ou "msilva"
)
```

#### `CompItem.isICompItem(item)`

Type guard estático. Retorna `true` se `item` satisfaz a interface `ICompItem`.

---

## Uso Multi-Página

Páginas permitem escopar sugestões ao contexto de um campo. Útil quando um único input muda de significado com base em um prefixo.

```ts
// Formato do input: "campo:termobuscado"
autocomplete.setPage('pessoas', pessoas.map(pessoaParaCompItem))
autocomplete.setPage('equipamentos', equipamentos.map(equipParaCompItem))

input.addEventListener('input', () => {
  const nomeCampo = input.value.match(/\w+:/g)?.pop()?.replace(':', '') ?? ''
  const palavraAtual = input.value.split(':').pop()?.trim() ?? ''

  autocomplete.getSuggestions(palavraAtual, nomeCampo)
  autocomplete.open(getCoordenadas(input))
})
```

---

## Atalhos de Teclado

O export padrão `keyBindings` suporta:

| Tecla | Ação |
|---|---|
| `ArrowDown` / `Alt+J` / `Alt+N` | Próximo item |
| `ArrowUp` / `Alt+K` / `Alt+P` | Item anterior |
| `Tab` / `Alt+Y` | Selecionar item atual |
| `Escape` | Fechar menu |
| `PageDown` | Avançar 2 itens |
| `PageUp` | Voltar 2 itens |
| `End` | Ir para o último item |
| `Home` | Ir para o primeiro item |

---

## Usando Implementações Próprias

Toda dependência é injetada via interface. Para usar um menu customizado:

```ts
import { IMenu, Autocomplete } from './autocomplete'

class MeuMenu implements IMenu {
  // ...sua implementação
}

const autocomplete = new Autocomplete(dictionary, new MeuMenu(), keyBindings)
```

O mesmo vale para `IDictionary` e `IKeyBindings`.

---

## Interfaces

```ts
interface IDictionary<T> {
  getMatches(partialWord: string, pageName: string): T[]
  set(pageName: string, words: T[]): this
  update(pageName: string, words: T | T[]): this
}

interface IMenu {
  readonly selectedIndex: number
  readonly containerElement: HTMLElement
  select(): void
  isOpen(): boolean
  show(coordinates: { top: number, left: number }, items: any[]): void
  hide(): void
  next(): void
  prev(): void
  goTo(newIndex: number): void
  appendTo(target: HTMLElement): void
}

interface IKeyBindings<T> {
  attach(
    eventTarget: HTMLElement,
    actor: T,
    shouldExecuteChecker?: (ev: KeyboardEvent) => boolean
  ): void
}
```

---

## Estrutura de Arquivos

```
autocomplete.ts             ← classe Autocomplete + interfaces principais
autocomplete-factory.ts     ← factory createAutocomplete
autocomplete-keybindings.ts ← atalhos de teclado padrão
comp-item.ts                ← classe CompItem + interface ICompItem
dictionary/
  dictionary.ts             ← classe Dictionary
menu/
  menu.ts                   ← classe Menu
  menu-item.ts              ← renderizador MenuItem
  menu-container.ts         ← wrapper DOM MenuContainer
  menu-state.ts             ← estado de navegação MenuState
keybindings/
  keybindings.ts            ← classe KeyBindings
```

---

## Licença

MIT
