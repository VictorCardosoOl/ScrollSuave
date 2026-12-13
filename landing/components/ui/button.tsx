'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium tracking-[-0.01em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'btn-editorial-primary bg-[#0B0B0C] text-white shadow-[0_2px_8px_-2px_rgba(11,11,12,0.24)]',
        destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline:
          'btn-editorial-outline border border-black/15 bg-white/95 text-[#0B0B0C]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-black/5 hover:text-[#0B0B0C]',
        link: 'text-[#0B0B0C] underline-offset-4 hover:underline hover:translate-y-0',
        brand:
          'btn-editorial-primary bg-[#0B0B0C] text-white shadow-[0_2px_8px_-2px_rgba(11,11,12,0.24)]',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-9 rounded-full px-4 text-xs',
        lg: 'h-11 rounded-full px-7',
        xl: 'h-12 rounded-full px-8 text-base font-semibold',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

function applyPointerCoords(event: React.PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const x = `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`
  const y = `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`
  event.currentTarget.style.setProperty('--mx', x)
  event.currentTarget.style.setProperty('--my', y)
  if (event.type === 'pointerenter') {
    event.currentTarget.style.setProperty('--enter-x', x)
    event.currentTarget.style.setProperty('--enter-y', y)
  }
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, onPointerEnter, onPointerMove, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onPointerEnter={(event) => {
          applyPointerCoords(event)
          onPointerEnter?.(event)
        }}
        onPointerMove={(event) => {
          applyPointerCoords(event)
          onPointerMove?.(event)
        }}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
