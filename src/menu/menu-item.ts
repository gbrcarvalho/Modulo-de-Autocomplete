const { assign } = Object

export interface IMenuItem {
  toHTML(): string
}

export type ItemStyles = Partial<Pick<
  CSSStyleDeclaration,
  'transition' |
  'justifyContent' |
  'alignItems' |
  'borderBottom' |
  'padding' |
  'gap'
>>

export type ActiveOrInactiveItemStyles = Partial<Pick<
  CSSStyleDeclaration,
  'background' |
  'color' |
  'borderLeft'
>>

const menuItemDefaultStyles: ItemStyles = {
  transition: 'background 0.1s',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid #f0f0f0',
  padding: '5px 10px',
  gap: '12px',
}

const menuItemDefaultActiveStyles: ActiveOrInactiveItemStyles = {
  background: '#007bff',
  color: 'white',
  borderLeft: ''
}

const menuItemDefaultInactiveStyles: ActiveOrInactiveItemStyles = {
  background: 'transparent',
  color: 'black',
  borderLeft: ''
}

export type MenuItemStylesParams = {
  customItemStyles?: ItemStyles
  customActiveStyles?: ActiveOrInactiveItemStyles
  customInactiveStyles?: ActiveOrInactiveItemStyles
}

export class MenuItemStyles {
  #itemStyles: ItemStyles = { ...menuItemDefaultStyles }
  #activeStyles: ActiveOrInactiveItemStyles = { ...menuItemDefaultActiveStyles }
  #inactiveStyles: ActiveOrInactiveItemStyles = { ...menuItemDefaultInactiveStyles }

  constructor(customStyles?: MenuItemStylesParams) {
    const { customItemStyles, customActiveStyles, customInactiveStyles } = customStyles ?? {}
    assign(this.#itemStyles, customItemStyles ?? {})
    assign(this.#activeStyles, customActiveStyles ?? {})
    assign(this.#inactiveStyles, customInactiveStyles ?? {})
  }

  set(item: HTMLElement) {
    assign(item.style, {
      display: 'flex',
      cursor: 'pointer'
    })
    assign(item.style, this.#itemStyles)
  }

  setActive(item: HTMLElement) {
    assign(item.style, this.#activeStyles)
  }

  setInactive(item: HTMLElement) {
    assign(item.style, this.#inactiveStyles)
  }
}

export class MenuItem {
  #styles

  constructor(customStyles?: MenuItemStylesParams) {
    this.#styles = new MenuItemStyles(customStyles)
  }

  render(item: any, index: number, isActive: boolean) {
    const menuItem = createItem(index)
    menuItem.innerHTML = dataToHTML(item)
    this.#styles.set(menuItem)
    isActive ? this.#styles.setActive(menuItem) : this.#styles.setInactive(menuItem)

    return menuItem
  }

  swapActiveItems(inactiveItem: Element, activeItem: Element) {
    if (!(inactiveItem instanceof HTMLElement)) return
    if (!(activeItem instanceof HTMLElement)) return
    this.#styles.setInactive(inactiveItem)
    this.#styles.setActive(activeItem)
  }
}

function createItem(index: number) {
  const li = document.createElement('li')

  li.dataset.item = String(index)

  return li
}

function dataToHTML(item: any) {
  if (isIMenuItem(item)) return item.toHTML()
  return `<span>${String(item) || '-'}</span>`
}

function isIMenuItem(item: unknown): item is IMenuItem {
  return item instanceof Object && 'toHTML' in item && typeof item.toHTML == 'function'
}
