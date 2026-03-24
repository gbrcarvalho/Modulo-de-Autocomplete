import { MenuContainer, type MenuContainerStyles } from './menu-container'
import { MenuState } from './menu-state'
import { MenuItem, type MenuItemStylesParams } from './menu-item'

type OnSelectCallback = (item: any) => void

export interface IMenu {
  containerElement: HTMLElement
  readonly selectedIndex: number
  select(): void
  isOpen(): boolean
  next(): void
  prev(): void
  updateViewport(): void
  goTo(newIndex: number): void
  show(position: Pick<DOMRect, 'top' | 'left'>, items: any[]): void
  hide(): void
  renderItems(items: any[]): void
  appendTo(target: HTMLElement): void
  remove(): void
}

export class Menu implements IMenu {
  #container
  #menuItem
  #state = new MenuState()
  #items: any[] = []
  #onSelect: OnSelectCallback
  #scrollBehavior: ScrollIntoViewOptions = {
    'behavior': 'smooth',
    'block': 'center'
  }

  constructor(onSelect: OnSelectCallback, customContainerStyles?: MenuContainerStyles, customItemStyles?: MenuItemStylesParams, scrollBehavior?: ScrollIntoViewOptions) {
    if (scrollBehavior) this.#scrollBehavior = scrollBehavior
    this.#menuItem = new MenuItem(customItemStyles)
    this.#container = new MenuContainer(customContainerStyles)
    this.#onSelect = onSelect
    this.containerElement.addEventListener('mouseover', (e: Event) => {
      const { target } = e
      if (!(target instanceof HTMLElement)) return
      if (!target.hasAttribute('data-item')) return

      this.goTo(Number(target.getAttribute('data-item')))
    })

    this.containerElement.addEventListener('mousedown', (e: Event) => {
      if (!(e instanceof MouseEvent)) return

      const { target } = e
      if (!(target instanceof HTMLElement)) return

      const item = target.closest('[data-item]')
      if (!item?.hasAttribute('data-item')) return

      this.#state.activeIndex = Number(item.getAttribute('data-item'))
      if (typeof onSelect == 'function') this.select()
      this.hide()

      e.stopPropagation()
    })
  }

  get containerElement() {
    return this.#container.element
  }

  get selectedIndex() {
    return this.#state.activeIndex
  }

  goTo(newIndex: number) {
    this.#navigate(() => this.#state.activeIndex = newIndex)
  }

  select() {
    this.#onSelect(this.#items[this.#state.activeIndex])
  }

  isOpen() {
    return this.#container.isOpen()
  }

  #navigate(move: () => void) {
    const inactiveItem = this.containerElement.children[this.#state.activeIndex]
    move()
    this.#menuItem.swapActiveItems(inactiveItem, this.containerElement.children[this.#state.activeIndex])
  }

  next() {
    this.#navigate(() => this.#state.next())
    this.updateViewport()
  }

  prev() {
    this.#navigate(() => this.#state.prev())
    this.updateViewport()
  }

  updateViewport() {
    this.containerElement.children[this.#state.activeIndex]?.scrollIntoView(this.#scrollBehavior)
  }

  show(position: Pick<DOMRect, 'top' | 'left'>, items: any[]) {
    if (items.length == 0) {
      this.hide()
      return
    }

    this.renderItems(items)
    this.#container.open(position)
    const itemElement = this.containerElement.children[0]
    itemElement.scrollIntoView()
  }

  hide() {
    this.#container.close()
    this.#state.reset()
    this.#items = []
  }

  renderItems(items: any[]) {
    this.#items = items
    this.#state.init(this.#items.length)
    this.containerElement.innerHTML = ''

    this.#items.forEach((item, i) => {
      const isActive = i == this.#state.activeIndex;
      this.containerElement.appendChild(this.#menuItem.render(item, i, isActive))
    })
  }

  appendTo(target: HTMLElement) {
    target.appendChild(this.containerElement)
  }

  remove() {
    this.containerElement.remove()
  }
}
