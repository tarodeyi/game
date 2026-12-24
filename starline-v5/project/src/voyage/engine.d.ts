export interface VoyageSession {
  setPaused(value: boolean): void
  destroy(): void
}
export function mountVoyage(host: HTMLElement): VoyageSession

