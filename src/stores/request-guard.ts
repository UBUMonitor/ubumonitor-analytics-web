export class RequestGuard {
  #requestId = 0

  next(): number {
    return ++this.#requestId
  }

  invalidate(): void {
    this.#requestId++
  }

  isCurrent(token: number): boolean {
    return token === this.#requestId
  }
}
