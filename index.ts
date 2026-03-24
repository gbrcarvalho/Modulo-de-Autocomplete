// Importar a classe Autocomplete, interface ICompItem, importar os dados para criação da tabela, um array de objetos js
import { createAutocomplete } from './src/autocomplete-factory'
import { CompItem } from './src/comp-item'
import { keyBindings } from './src/autocomplete-keybindings'
import { pessoas, equipamentos } from './data/db.json'

type Person = typeof pessoas[number]
type Equip = typeof equipamentos[number]

function personKeys(person: Person) {
  const names = person.nome.split(' ')
  const joinedNames = names.join('')
  const abrevNames = names[0].charAt(0) + names[1] || ''
  return [joinedNames, abrevNames]
}

function equipInfo(equip: Equip) {
  return `${equip.tipo} - ${equip.modelo}`
}

const a = createAutocomplete([
  ['pessoas', ...pessoas.map((p) => new CompItem({ value: p.nome, info: p.cargo }, ...personKeys(p)))]
],
  (item) => {
    if (typeof item['value'] == 'string') input.value = item.value
  },
  keyBindings
)

a.setPage('equipamentos', equipamentos.map((e) => new CompItem({ value: e.nome, info: equipInfo(e) })))

// O autocomplete é um software auxiliar de caixas de texto, criando um exemplo basico
const input = document.getElementById('text-box') as HTMLInputElement
if (!(input instanceof HTMLInputElement)) throw new Error("Couldn't find the input element!")

const wrapper = document.querySelector('.wrapper')
if (!(wrapper instanceof HTMLElement)) throw new Error("Couldn't find the wrapper element!")

a.attach(input)
wrapper.append(a.container)

input.addEventListener('input', () => {
  const fieldName = getFieldName(input)
  const currentWord = getCurrentWord(input)

  console.log(currentWord, 'getSuggestions')
  a.getSuggestions(currentWord, fieldName)
  a.open(getMenuCoordinates(input))
})


function getMenuCoordinates(inputEl: HTMLInputElement) {
  const { top, height, left } = inputEl.getBoundingClientRect()

  return {
    top: top + height,
    left: left
  }
}

function getCurrentWord(inputEl: HTMLInputElement) {
  return inputEl.value.split(':')?.pop()?.trim() ?? ''
}

function getFieldName(inputEl: HTMLInputElement) {
  return inputEl.value.match(/\w+:/g)?.pop()?.replace(':', '') ?? ''
}

Object.assign(window, { a: a })
console.log('--- autocomplete ---')
