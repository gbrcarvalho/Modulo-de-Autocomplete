import { Menu } from './menu/menu';
import { KeyBindings } from './keybindings/keybindings'

export const keyBindings = new KeyBindings<Menu>()

keyBindings.set('ArrowLeft', (e: KeyboardEvent, menu: Menu) => {
  menu.hide()
})

keyBindings.set('ArrowRight', (e: KeyboardEvent, menu: Menu) => {
  menu.hide()
})

keyBindings.set('ArrowDown', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault();
  menu.next()
})

keyBindings.set('ArrowUp', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault()
  menu.prev()
})

keyBindings.set('Tab', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault()
  menu.select()
  menu.hide()
})

keyBindings.set('Escape', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault()
  menu.hide()
})

keyBindings.set('PageDown', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault();
  const index = menu.selectedIndex
  menu.goTo(index + 2)
  menu.updateViewport()
})

keyBindings.set('PageUp', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault();
  const index = menu.selectedIndex
  menu.goTo(index - 2)
  menu.updateViewport()
})

keyBindings.set('End', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault();
  const index = menu.selectedIndex
  menu.goTo(9999)
  menu.updateViewport()
})

keyBindings.set('Home', (e: KeyboardEvent, menu: Menu) => {
  e.preventDefault();
  const index = menu.selectedIndex
  menu.goTo(0)
  menu.updateViewport()
})

keyBindings.set('j', (e: KeyboardEvent, menu: Menu) => {
  if (!e.altKey) return
  e.preventDefault();
  menu.next()
})

keyBindings.set('n', (e: KeyboardEvent, menu: Menu) => {
  if (!e.altKey) return
  e.preventDefault();
  menu.next()
})

keyBindings.set('k', (e: KeyboardEvent, menu: Menu) => {
  if (!e.altKey) return
  e.preventDefault()
  menu.prev()
})

keyBindings.set('p', (e: KeyboardEvent, menu: Menu) => {
  if (!e.altKey) return
  e.preventDefault()
  menu.prev()
})

keyBindings.set('y', (e: KeyboardEvent, menu: Menu) => {
  if (!e.altKey) return
  e.preventDefault()
  menu.select()
  menu.hide()
})

keyBindings.set('u', (e: KeyboardEvent) => {
  if (!e.altKey) return
  e.preventDefault()
  keyBindings.disattach()
})
