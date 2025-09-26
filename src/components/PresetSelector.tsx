import { CheckCircle, Save } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { CustomPreset, QualityPreset } from "@/lib/quality-presets"
import { applyPreset, QUALITY_PRESETS } from "@/lib/quality-presets"
import type { UserPreferences } from "@/types"

interface PresetSelectorProps {
  currentPreferences: UserPreferences
  onPresetApply: (preferences: UserPreferences) => void
  onSaveCurrentAsPreset: () => void
  customPresets?: CustomPreset[]
  disabled?: boolean
}

export function PresetSelector({
  currentPreferences,
  onPresetApply,
  onSaveCurrentAsPreset,
  customPresets = [],
  disabled = false,
}: PresetSelectorProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("")

  const allPresets: (QualityPreset | CustomPreset)[] = [...QUALITY_PRESETS, ...customPresets]

  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId)
    const preset = allPresets.find(p => p.id === presetId)
    if (preset) {
      onPresetApply(applyPreset(preset))
    }
  }

  const isCurrentPresetMatch = (preset: QualityPreset | CustomPreset): boolean => {
    const presetPrefs = preset.preferences
    return (
      presetPrefs.preferredResolution === currentPreferences.preferredResolution &&
      presetPrefs.preferredHdr === currentPreferences.preferredHdr &&
      presetPrefs.preferredCodec === currentPreferences.preferredCodec &&
      presetPrefs.preferredSubtitles === currentPreferences.preferredSubtitles &&
      presetPrefs.maxSizeGB === currentPreferences.maxSizeGB &&
      presetPrefs.preferDualAudio === currentPreferences.preferDualAudio &&
      presetPrefs.prioritizeSize === currentPreferences.prioritizeSize
    )
  }

  return (
    <div className="space-y-3 border rounded-lg p-3 bg-muted/20">
      <div className="flex items-center justify-between">
        <Label className="font-medium text-sm">Quick Presets</Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              className="h-7 px-2"
              disabled={disabled}
              onClick={onSaveCurrentAsPreset}
              size="sm"
              variant="outline"
            >
              <Save className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <div className="text-sm">Save current settings as preset</div>
          </TooltipContent>
        </Tooltip>
      </div>

      <Select disabled={disabled} onValueChange={handlePresetSelect} value={selectedPresetId}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a preset..." />
        </SelectTrigger>
        <SelectContent className="max-h-80">
          <div className="p-2 text-xs text-muted-foreground font-medium border-b">Built-in Presets</div>
          <div className="w-full flex flex-col">
            {QUALITY_PRESETS.map(preset => (
              <Tooltip key={preset.id}>
                <TooltipTrigger asChild>
                  <SelectItem className="p-3" value={preset.id}>
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-lg mt-0.5">{preset.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{preset.name}</span>
                          {isCurrentPresetMatch(preset) && <CheckCircle className="h-3 w-3 text-green-500" />}
                        </div>
                      </div>
                    </div>
                  </SelectItem>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-sm text-background/80 line-clamp-2">{preset.description}</div>
                  <div className="text-sm text-amber-500/90">{preset.useCase}</div>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          {customPresets.length > 0 && (
            <>
              <div className="p-2 text-xs text-muted-foreground font-medium border-b border-t mt-1">Custom Presets</div>
              {customPresets.map(preset => (
                <SelectItem className="p-3" key={preset.id} value={preset.id}>
                  <div className="flex items-start gap-3 w-full">
                    <span className="text-lg mt-0.5">{preset.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{preset.name}</span>
                        {isCurrentPresetMatch(preset) && <CheckCircle className="h-3 w-3 text-green-500" />}
                        <div className="text-xs text-orange-600 bg-orange-50 px-1 rounded">Custom</div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{preset.description}</div>
                      <div className="text-xs text-blue-600 mt-1">{preset.useCase}</div>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </>
          )}
        </SelectContent>
      </Select>

      {/* Quick preset buttons for most common ones */}
      <div className="grid grid-cols-2 gap-2">
        {QUALITY_PRESETS.slice(0, 4).map(preset => (
          <Button
            className="text-xs h-8 flex items-center gap-1.5"
            disabled={disabled}
            key={preset.id}
            onClick={() => handlePresetSelect(preset.id)}
            size="sm"
            variant={isCurrentPresetMatch(preset) ? "default" : "outline"}
          >
            <span className="text-sm">{preset.icon}</span>
            <span className="truncate">{preset.name}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
