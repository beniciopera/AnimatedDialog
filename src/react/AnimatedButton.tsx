import { cloneElement } from 'react'
import type { ButtonHTMLAttributes, MouseEvent, ReactElement } from 'react'
import { canActivateButton } from '../core/button.js'

type NativeButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export interface AnimatedButtonProps extends Omit<NativeButtonProps, 'children' | 'id'> {
  id: string
  dialogId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactElement<NativeButtonProps>
}

export function AnimatedButton({
  id, dialogId, open, onOpenChange, children, type, onClick, className, style, ...attrs
}: AnimatedButtonProps) {
  function activate(event: MouseEvent<HTMLButtonElement>) {
    const childClick = children.props.onClick
    childClick?.(event)
    if (onClick !== childClick) onClick?.(event)

    const { currentTarget } = event
    if (open || !canActivateButton(currentTarget, event.defaultPrevented)) return

    currentTarget.focus({ preventScroll: true })
    onOpenChange(true)
  }

  const buttonProps = {
    ...attrs,
    id,
    type: children.props.type ?? type ?? 'button',
    'aria-haspopup': 'dialog' as const,
    'aria-controls': dialogId,
    'data-animated-button': '',
    className: [children.props.className, className].filter(Boolean).join(' ') || undefined,
    style: style ? { ...children.props.style, ...style } : children.props.style,
    onClick: activate,
  }

  return cloneElement(children, buttonProps)
}
