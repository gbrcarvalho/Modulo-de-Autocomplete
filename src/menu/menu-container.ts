const { assign } = Object

export type MenuContainerStyles = Partial<Pick<
  CSSStyleDeclaration,
  'position' |
  'zIndex' |
  'border' |
  'borderRadius' |
  'background' |
  'minWidth' |
  'maxWidth' |
  'maxHeight' |
  'boxShadow' |
  'fontFamily' |
  'fontSize' |
  'padding' |
  'scrollbarWidth' |
  'scrollbarColor'
>>

const menuContainerDefaultStyles: MenuContainerStyles = {
  position: 'fixed',
  zIndex: 'inherit',
  border: '1px solid #ddd',
  borderRadius: '2px',
  background: 'white',
  minWidth: '220px',
  maxWidth: '360px',
  maxHeight: '200px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  fontFamily: '"JetBrains Mono", "Fira Code", monospace',
  fontSize: '13px',
  padding: '2px 0',
  scrollbarWidth: 'thin',
  scrollbarColor: '#777 transparent',
}

export class MenuContainer {
  #element: HTMLMenuElement

  constructor(customStyles?: MenuContainerStyles) {
    const container = document.createElement('menu')
    container.setAttribute('role', 'listbox')
    container.tabIndex = -1

    this.#element = container

    assign(this.#element.style, menuContainerDefaultStyles)
    assign(this.#element.style, customStyles ?? {})
    assign(this.#element.style, {
      display: 'none',
      flexDirection: 'column',
      overflowY: 'auto',
      outline: 'none'
    })
  }

  get element() {
    return this.#element
  }

  isOpen() {
    return this.element.style.display == 'block'
  }

  open({ top, left }: Pick<DOMRect, 'top' | 'left'>) {
    this.element.style.top = top + 'px'
    this.element.style.left = left + 'px'
    this.element.style.display = 'block'
  }

  close() {
    this.element.style.display = 'none'
    this.element.style.top = '0px'
    this.element.style.left = '0px'
    this.element.blur()
  }
}
