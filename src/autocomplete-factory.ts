import { Menu } from './menu/menu'
import { IWord, Dictionary } from './dictionary/dictionary'
import { IDictionary, IMenu, IKeyBindings, Autocomplete } from './autocomplete'

export function createAutocomplete<T extends IWord>(pages: [string, ...T[]][], onSelect: (item: any) => void, keyBindings: IKeyBindings<Menu>) {
  const menu = new Menu(onSelect) satisfies IMenu
  const dictionary = new Dictionary<T>(pages) satisfies IDictionary<T>
  return new Autocomplete(dictionary, menu, keyBindings as IKeyBindings<IMenu>)
}
