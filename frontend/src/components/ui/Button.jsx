import React from 'react'
import { cn } from '../../lib/utils'

const Button = React.forwardRef(({ className, variant = "default", size = "default", ...props }, ref) => {
  const variants = {
    default: "bg-[#00ff84] text-[#002732] hover:bg-[#00e58b] shadow-sm font-black",
    outline: "border border-slate-200 bg-transparent hover:bg-slate-50 text-slate-900",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-900",
    destructive: "bg-red-500 text-white hover:bg-red-600",
    dark: "bg-[#002732] text-white hover:bg-slate-900 shadow-sm font-bold",
  }

  const sizes = {
    default: "h-11 px-6 py-2 rounded-xl",
    sm: "h-9 px-3 text-xs rounded-lg",
    lg: "h-14 px-8 text-lg rounded-xl",
    icon: "h-11 w-11 rounded-xl",
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap text-sm transition-all duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-50 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff84]/30 focus-visible:ring-offset-2',
        variants[variant],
        sizes[size],
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = 'Button'

export { Button }


