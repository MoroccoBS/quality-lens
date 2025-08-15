import { HelpCircle } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface TooltipCheckboxProps {
  id: string
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  tooltipTitle: string
  tooltipDescription: string
}

export function TooltipCheckbox({
  id,
  label,
  checked,
  onCheckedChange,
  tooltipTitle,
  tooltipDescription,
}: TooltipCheckboxProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox checked={checked} id={id} onCheckedChange={onCheckedChange} />
      <div className="flex items-center gap-2">
        <Label htmlFor={id}>{label}</Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="size-4 text-muted-foreground hover:text-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs" side="top">
            <div className="space-y-2">
              <div className="font-semibold text-sm text-white">{tooltipTitle}</div>
              <div className="text-xs text-gray-200 leading-relaxed">{tooltipDescription}</div>
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}
