"use client"

import * as React from "react"
import { Tooltip as MUITooltip } from "@mui/material"

const TooltipContext = React.createContext<{ title: React.ReactNode; setTitle: (v: React.ReactNode) => void } | null>(null);

function TooltipProvider({ children }: { children: React.ReactNode; delayDuration?: number }) {
  return <>{children}</>
}

function Tooltip({ children }: { children: React.ReactNode }) {
  const [title, setTitle] = React.useState<React.ReactNode>(null);
  return <TooltipContext.Provider value={{ title, setTitle }}>{children}</TooltipContext.Provider>
}

function TooltipTrigger({ children }: { children: React.ReactElement }) {
  const ctx = React.useContext(TooltipContext);
  if (!ctx) return children;
  return (
    <MUITooltip title={ctx.title} arrow>
      {children}
    </MUITooltip>
  )
}

function TooltipContent({ children }: { className?: string; sideOffset?: number; children: React.ReactNode }) {
  const ctx = React.useContext(TooltipContext);
  React.useEffect(() => {
    if (ctx) ctx.setTitle(children);
  }, [children]);
  return null;
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
