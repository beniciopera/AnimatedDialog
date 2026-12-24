import { cloneElement, useEffect, useId, useLayoutEffect, useRef } from 'react'
import type { ButtonHTMLAttributes, DialogHTMLAttributes, MouseEvent, ReactElement, ReactNode } from 'react'
import { canActivateButton } from '../core/button.js'
import { createDialogController } from '../core/dialog.js'
import type { CloseAction, DialogOptions } from '../core/dialog.js'

type Section = ReactNode | ((action: CloseAction) => ReactNode)
type CloseElement = ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>

export interface AnimatedDialogProps
  extends Omit<DialogOptions, 'open' | 'onOpenChange'>,
  Omit<DialogHTMLAttributes<HTMLDialogElement>, 'children' | 'content' | 'open' | 'title'> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  showHeader?: boolean
  closable?: boolean
  children?: Section
  content?: Section
  header?: Section
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  closeButton?: CloseElement
  body?: Section
  footer?: Section
}

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const ignoreVisibilityChange = () => {}

function renderSection(section: Section, close: () => void) {
  return typeof section === 'function' ? section({ close }) : section
}

function hasContent(node: Section) {
  return node != null && typeof node !== 'boolean'
}

function CloseButton({ button, close }: { button?: CloseElement; close: () => void }) {
  if (!button) {
    return (
      <button className="animated-dialog__close" type="button" aria-label="Close dialog" onClick={close}>
        <span aria-hidden="true">×</span>
      </button>
    )
  }

  return cloneElement(button, {
    type: button.props.type ?? 'button',
    onClick(event: MouseEvent<HTMLButtonElement>) {
      button.props.onClick?.(event)
      if (canActivateButton(event.currentTarget, event.defaultPrevented)) close()
    },
  })
}

export function AnimatedDialog({
  open, onOpenChange, visible, onVisibleChange, showHeader = true, closable = true,
  triggerId, animated, highPerformance, position, preferredDirection, closeOnEscape, dismissableMask,
  children, content, header, title, description, actions, closeButton, body, footer, className, ...attrs
}: AnimatedDialogProps) {
  const isOpen = open ?? visible ?? false
  const changeVisibility = (open === undefined ? onVisibleChange : onOpenChange) ?? ignoreVisibilityChange
  const dialog = useRef<HTMLDialogElement>(null)
  const panelLayer = useRef<HTMLDivElement>(null)
  const panelMotion = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const buttonLayer = useRef<HTMLDivElement>(null)
  const metrics = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof createDialogController> | null>(null)

  useBrowserLayoutEffect(() => {
    if (!dialog.current || !panelLayer.current || !panelMotion.current || !panel.current ||
      !backdrop.current || !buttonLayer.current || !metrics.current) return

    const mounted = createDialogController({
      dialog: dialog.current,
      panelLayer: panelLayer.current,
      panelMotion: panelMotion.current,
      panel: panel.current,
      backdrop: backdrop.current,
      buttonLayer: buttonLayer.current,
      metrics: metrics.current,
    })
    controller.current = mounted
    return () => {
      mounted.destroy()
      controller.current = null
    }
  }, [])

  useBrowserLayoutEffect(() => {
    controller.current?.update({ open: isOpen, onOpenChange: changeVisibility, triggerId, animated, highPerformance, position, preferredDirection,
      closeOnEscape, dismissableMask })
  }, [isOpen, changeVisibility, triggerId, animated, highPerformance, position, preferredDirection, closeOnEscape, dismissableMask])

  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  const hasTitle = hasContent(title)
  const hasDescription = hasContent(description)
  const hasHeader = hasContent(header)
  const hasCustomContent = hasContent(content)
  const rendersHeader = !hasCustomContent && showHeader &&
    (hasHeader || hasTitle || hasDescription || hasContent(actions) || (closable && [closeButton, body, footer].some(hasContent)))
  const usesGeneratedLabels = !rendersHeader || !hasHeader
  const bodyContent = hasCustomContent ? content : hasContent(body) ? body : children

  function close() {
    if (isOpen) changeVisibility(false)
  }

  const heading = (
    <>
      {hasTitle ? <h2 id={titleId} data-slot="title">{title}</h2> : null}
      {hasDescription ? <p id={descriptionId} data-slot="description">{description}</p> : null}
    </>
  )

  return (
    <dialog
      {...attrs}
      ref={dialog}
      className={className ? `animated-dialog ${className}` : 'animated-dialog'}
      aria-labelledby={attrs['aria-labelledby'] ?? (attrs['aria-label'] == null && usesGeneratedLabels && hasTitle ? titleId : undefined)}
      aria-describedby={attrs['aria-describedby'] ?? (usesGeneratedLabels && hasDescription ? descriptionId : undefined)}
    >
      <div ref={panelLayer} className="animated-dialog__layer">
        <div ref={panelMotion}>
          <div ref={panel} className="animated-dialog__panel">
            {!rendersHeader && (hasTitle || hasDescription) ? (
              <div className="animated-dialog__visually-hidden">{heading}</div>
            ) : null}
            {rendersHeader ? (
              <div className="animated-dialog__section animated-dialog__header" data-slot="header">
                {hasHeader ? renderSection(header, close) : (
                  <>
                    {hasTitle || hasDescription ? <div className="animated-dialog__heading">{heading}</div> : null}
                    {actions}
                    {closable ? <CloseButton button={closeButton} close={close} /> : null}
                  </>
                )}
              </div>
            ) : null}
            {hasContent(bodyContent) ? (
              <div className="animated-dialog__section" data-slot="body" data-custom-content={hasCustomContent ? '' : undefined}>
                {renderSection(bodyContent, close)}
              </div>
            ) : null}
            {!hasCustomContent && hasContent(footer) ? (
              <div className="animated-dialog__section" data-slot="footer">{renderSection(footer, close)}</div>
            ) : null}
          </div>
        </div>
      </div>
      <div ref={backdrop} className="animated-dialog__backdrop" aria-hidden="true" />
      <div ref={buttonLayer} className="animated-dialog__button-layer" aria-hidden="true" />
      <div ref={metrics} className="animated-dialog__position-metrics" aria-hidden="true" />
    </dialog>
  )
}
