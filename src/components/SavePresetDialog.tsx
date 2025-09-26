import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { saveCustomPreset } from "@/lib/quality-presets"
import type { UserPreferences } from "@/types"

interface SavePresetDialogProps {
  currentPreferences: UserPreferences
  onSave: () => void
  onCancel: () => void
}

const PRESET_ICONS = ["🎬", "📱", "💎", "⚡", "🎌", "💾", "🎯", "🔥", "⭐", "🎪", "🎨", "🎵"]

export function SavePresetDialog({ currentPreferences, onSave, onCancel }: SavePresetDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [useCase, setUseCase] = useState("")
  const [selectedIcon, setSelectedIcon] = useState("🎬")
  const [isSaving, setIsSaving] = useState(false)

  const nameId = useId()
  const descriptionId = useId()
  const useCaseId = useId()

  const handleSave = async () => {
    if (!name.trim()) return

    setIsSaving(true)
    try {
      await saveCustomPreset({
        description: description.trim(),
        icon: selectedIcon,
        name: name.trim(),
        preferences: currentPreferences,
        useCase: useCase.trim(),
      })
      onSave()
    } catch (error) {
      console.error("Failed to save preset:", error)
      // Could add error toast here
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={nameId}>Preset Name</Label>
        <input
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          id={nameId}
          maxLength={30}
          onChange={e => setName(e.target.value)}
          placeholder="e.g., My Perfect Setup"
          type="text"
          value={name}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={descriptionId}>Description</Label>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          id={descriptionId}
          maxLength={100}
          onChange={e => setDescription(e.target.value)}
          placeholder="Brief description of this preset..."
          rows={2}
          value={description}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={useCaseId}>Use Case</Label>
        <input
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          id={useCaseId}
          maxLength={50}
          onChange={e => setUseCase(e.target.value)}
          placeholder="e.g., Perfect for 4K TV viewing"
          type="text"
          value={useCase}
        />
      </div>

      <div className="space-y-2">
        <Label>Icon</Label>
        <Select onValueChange={setSelectedIcon} value={selectedIcon}>
          <SelectTrigger className="w-full">
            <SelectValue>
              <span className="flex items-center gap-2">
                <span className="text-lg">{selectedIcon}</span>
                <span>Select icon</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <div className="grid grid-cols-6 gap-1 p-2">
              {PRESET_ICONS.map(icon => (
                <SelectItem className="flex items-center justify-center text-lg h-10 w-10 p-0" key={icon} value={icon}>
                  {icon}
                </SelectItem>
              ))}
            </div>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-gray-50 p-3 rounded-lg">
        <Label className="text-sm font-medium text-gray-700">Current Settings Preview:</Label>
        <div className="text-xs text-gray-600 mt-1 space-y-0.5">
          <div>Resolution: {currentPreferences.preferredResolution}</div>
          <div>HDR: {currentPreferences.preferredHdr.toUpperCase()}</div>
          <div>Codec: {currentPreferences.preferredCodec}</div>
          <div>Max Size: {currentPreferences.maxSizeGB === -1 ? "No limit" : `${currentPreferences.maxSizeGB}GB`}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button className="flex-1" disabled={!name.trim() || isSaving} onClick={handleSave}>
          {isSaving ? "Saving..." : "Save Preset"}
        </Button>
        <Button onClick={onCancel} variant="outline">
          Cancel
        </Button>
      </div>
    </div>
  )
}
