"use client"

import * as React from "react"
import { Tabs as MuiTabs, Tab, Box } from "@mui/material"
import { cn } from "@/lib/utils"

const TabsContext = React.createContext<{
  value: string
  setValue: (value: string) => void
} | null>(null)

function Tabs({ className, value, onValueChange, defaultValue, ...props }: any) {
  const [internalValue, setInternalValue] = React.useState(value || defaultValue || "")
  
  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value)
    }
  }, [value])
  
  const handleValueChange = (newValue: string) => {
    setInternalValue(newValue)
    onValueChange?.(newValue)
  }
  
  const currentValue = value !== undefined ? value : internalValue
  
  return (
    <TabsContext.Provider value={{ value: currentValue, setValue: handleValueChange }}>
      <Box className={cn("flex flex-col gap-2", className)} {...props} />
    </TabsContext.Provider>
  )
}

function TabsList({ className, ...props }: any) {
  const context = React.useContext(TabsContext)
  
  return (
    <MuiTabs
      value={context?.value || false}
      onChange={(e, newValue) => context?.setValue(newValue)}
      className={cn(
        "bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[1px]",
        className
      )}
      sx={{ '& .MuiTabs-indicator': { display: 'none' } }}
      {...props}
    />
  )
}

function TabsTrigger({ className, value, children, ...props }: any) {
  return (
    <Tab
      value={value}
      label={children}
      className={cn(
        "inline-flex flex-1 !flex-row",
        className
      )}
      sx={{
        minHeight: '36px',
        minWidth: 'auto',
        padding: '4px 8px',
        textTransform: 'none',
        fontSize: '0.875rem',
        fontWeight: 500,
        borderRadius: '6px',
        border: '1px solid transparent',
        '&.Mui-selected': {
          backgroundColor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
          border: '1px solid transparent'
        },
        '&:focus-visible': {
          outline: '2px solid transparent',
          outlineOffset: '2px',
          boxShadow: '0 0 0 3px rgb(59 130 246 / 0.5)'
        }
      }}
      {...props}
    />
  )
}

function TabsContent({ className, value, ...props }: any) {
  const context = React.useContext(TabsContext)
  const isActive = context?.value === value
  
  if (!isActive) return null
  
  return (
    <Box className={cn("flex-1 outline-none", className)} {...props} />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }