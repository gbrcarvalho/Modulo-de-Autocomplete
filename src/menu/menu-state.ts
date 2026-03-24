export class MenuState {
  #activeIndex: number
  #lastIndex: number

  constructor() {
    this.#activeIndex = 0
    this.#lastIndex = 0
  }

  get activeIndex() {
    return this.#activeIndex
  }

  set activeIndex(newIndex: number) {
    if (newIndex < 0) {
      this.#activeIndex = 0
      return
    }
    if (newIndex > this.#lastIndex) {
      this.#activeIndex = this.#lastIndex
      return
    }
    this.#activeIndex = newIndex
  }

  init(nOfItems: number) {
    this.#activeIndex = 0
    if (nOfItems == 0) {
      this.#lastIndex = 0
      return
    }
    this.#lastIndex = nOfItems - 1
  }

  reset() {
    this.#activeIndex = 0
    this.#lastIndex = 0
  }

  next() {
    if (!this.#lastIndex) return
    this.#activeIndex = (this.#activeIndex + 1) % (this.#lastIndex + 1)
  }

  prev() {
    if (!this.#lastIndex) return
    this.#activeIndex = (this.#activeIndex - 1 + this.#lastIndex + 1) % (this.#lastIndex + 1)
  }
}
