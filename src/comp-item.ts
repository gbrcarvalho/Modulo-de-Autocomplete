import { IWord } from './dictionary/dictionary'
import { IMenuItem } from './menu/menu-item'

export interface IOptionalKeyWord extends Omit<IWord, 'key'> {
  key?: string
}

export interface ICreateKeyParams extends Omit<IOptionalKeyWord, 'info'> { }

export interface ICompItem extends IOptionalKeyWord, IMenuItem { }

export class CompItem implements ICompItem {
  readonly key: string
  readonly value: string
  readonly info: string

  static isICompItem(item: Object): item is ICompItem {
    if (typeof item != 'object') return false
    if (
      'key' in item && typeof item['key'] == 'string' &&
      'value' in item && typeof item['value'] == 'string' &&
      'info' in item && typeof item['info'] == 'string' &&
      'toHTML' in item && typeof item['toHTML'] == 'function'
    ) {
      return true
    }
    return false
  }

  constructor({ key, value, info }: IOptionalKeyWord, ...otherKeys: string[]) {
    this.key = createKey({ key, value }, ...otherKeys)
    this.value = value
    this.info = info
  }

  toHTML(): string {
    return `\
<span style="font-size: 14px; flex-shrink: 0">\
${this.value ?? '-'}\
</span>\
<span style="font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">\
${this.info ?? '-'}\
</span>\
`
  }
}

function createKey({ key, value }: ICreateKeyParams, ...otherKeys: string[]): string {
  const noAccentValue = removeAccent(value).toLowerCase()
  return wrapKey(noAccentValue, key, ...otherKeys.map((k) => k.toLowerCase()))
}

function removeAccent(str: string) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function wrapKey(wrapper: string, key?: string, ...otherKeys: string[]) {
  return `${wrapper} ${cleanOtherKeys(otherKeys)}${cleanKey(key)}${wrapper}`
}

function cleanKey(key?: string) {
  if (!key) return ' '
  return ` ${key.trim()} `
}

function cleanOtherKeys(otherKeys: string[]) {
  const cleaned = otherKeys.map((k) => k.trim()).filter((k) => k != '')
  return cleaned.length == 0 ? '' : cleaned.join(' ')
}
