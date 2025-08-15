import { HelpCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface SelectOption {
  value: string
  label: string
}

interface TooltipSelectProps {
  label: string
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  options: SelectOption[]
  tooltipTitle: string
  tooltipDescription: string
  tooltipOptions?: Record<string, string>
}

export function TooltipSelect({
  label,
  value,
  onValueChange,
  disabled = false,
  placeholder = "Select an option",
  options,
  tooltipTitle,
  tooltipDescription,
  tooltipOptions,
}: TooltipSelectProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label>{label}</Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="h-4 w-4 text-muted-foreground hover:text-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs" side="top">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-white">{tooltipTitle}</div>
              <div className="text-xs text-gray-200 leading-relaxed">{tooltipDescription}</div>
              {tooltipOptions && (
                <div className="border-t border-gray-600 pt-2">
                  <div className="text-xs space-y-1">
                    {Object.entries(tooltipOptions).map(([key, description]) => (
                      <div className="text-gray-200" key={key}>
                        <span className="font-medium text-white">{key}:</span> {description}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
      <Select disabled={disabled} onValueChange={onValueChange} value={value}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
