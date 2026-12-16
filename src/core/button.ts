export function canActivateButton(target: EventTarget | null, defaultPrevented: boolean): target is HTMLElement {
  return !defaultPrevented && target instanceof HTMLElement &&
    !target.matches(':disabled, [aria-disabled="true"]')
}
