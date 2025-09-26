import { Loader2 } from "lucide-react"
import { useEffect, useId, useState } from "react"
import { PresetSelector } from "@/components/PresetSelector"
import { SavePresetDialog } from "@/components/SavePresetDialog"
import { TooltipCheckbox } from "@/components/TooltipCheckbox"
import { TooltipSelect } from "@/components/TooltipSelect"
import { Button } from "@/components/ui/button"
import { getSiteConfigForHost } from "@/lib/parsers"
import { type CustomPreset, loadCustomPresets } from "@/lib/quality-presets"
import { formattedTooltipContent } from "@/lib/tooltip-helpers"
import type { HdrType, Resolution, SiteConfig, SubtitleType, UserPreferences, VideoCodec } from "@/types"

const defaultPreferences: UserPreferences = {
  maxSizeGB: -1, // Auto - best size for quality
  preferDualAudio: false,
  preferredCodec: "x265",
  preferredHdr: "sdr",
  preferredResolution: "1080p",
  preferredSubtitles: "english",
  prioritizeSize: true,
}

function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences)
  const [isLoading, setIsLoading] = useState(true)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentSite, setCurrentSite] = useState<SiteConfig | null>(null)
  const [customPresets, setCustomPresets] = useState<CustomPreset[]>([])
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false)

  const dualAudioId = useId()
  const prioritizeSizeId = useId()

  // Detect current site
  useEffect(() => {
    const detectCurrentSite = async () => {
      try {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
        if (tab?.url) {
          const url = new URL(tab.url)
          const siteConfig = getSiteConfigForHost(url.hostname)
          setCurrentSite(siteConfig)
        }
      } catch (error) {
        console.error("Failed to detect current site:", error)
      }
    }
    detectCurrentSite()
  }, [])

  // Load preferences from local storage on component mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const stored = await browser.storage.local.get("userPreferences")
        if (stored.userPreferences) {
          setPreferences({ ...defaultPreferences, ...stored.userPreferences })
        }
      } catch (error) {
        console.error("Failed to load preferences:", error)
      } finally {
        setIsLoading(false)
      }
    }
    loadPreferences()
  }, [])

  // Load custom presets
  useEffect(() => {
    const loadPresets = async () => {
      try {
        const presets = await loadCustomPresets()
        setCustomPresets(presets)
      } catch (error) {
        console.error("Failed to load custom presets:", error)
      }
    }
    loadPresets()
  }, [])

  // Save preferences to local storage whenever they change
  useEffect(() => {
    if (!isLoading) {
      browser.storage.local.set({ userPreferences: preferences })
    }
  }, [preferences, isLoading])

  const updatePreference = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPreferences(prev => ({ ...prev, [key]: value }))
  }

  const handlePresetApply = (newPreferences: UserPreferences) => {
    setPreferences(newPreferences)
  }

  const handleSaveCurrentAsPreset = () => {
    setShowSavePresetDialog(true)
  }

  const handlePresetSaved = async () => {
    setShowSavePresetDialog(false)
    // Reload custom presets
    try {
      const presets = await loadCustomPresets()
      setCustomPresets(presets)
    } catch (error) {
      console.error("Failed to reload custom presets:", error)
    }
  }

  const analyzeWithPreferences = async () => {
    try {
      setIsAnalyzing(true)

      // Get the current active tab
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id) {
        alert("No active tab found")
        return
      }

      // Send message to content script to analyze with preferences
      await browser.tabs.sendMessage(tab.id, {
        preferences,
        type: "ANALYZE_WITH_PREFERENCES",
      })

      // Note: The actual response will come via ANALYSIS_COMPLETE message
      // which is handled by the content script directly
    } catch (error) {
      console.error("Failed to analyze with preferences:", error)
      alert("Failed to analyze. Make sure you're on a supported site (uhdmovies.* or nyaa.si)")
    } finally {
      // Reset analyzing state after a short delay to show completion
      setTimeout(() => setIsAnalyzing(false), 2000)
    }
  }

  if (isLoading) {
    return (
      <div className="w-80 p-4">
        <div className="text-center">Loading preferences...</div>
      </div>
    )
  }

  return (
    <div className="w-96 max-h-[600px] flex flex-col">
      <div className="p-4 border-b">
        <div className="text-center">
          <h1 className="text-lg font-semibold">Quality Lens 🔍</h1>
          <p className="text-sm text-muted-foreground">
            {currentSite ? `Optimized for ${currentSite.name}` : "Configure your quality preferences"}
          </p>
        </div>
      </div>

      {showSavePresetDialog ? (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-3">Save Current Settings as Preset</h3>
            <SavePresetDialog
              currentPreferences={preferences}
              onCancel={() => setShowSavePresetDialog(false)}
              onSave={handlePresetSaved}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
          <PresetSelector
            currentPreferences={preferences}
            customPresets={customPresets}
            disabled={isAnalyzing}
            onPresetApply={handlePresetApply}
            onSaveCurrentAsPreset={handleSaveCurrentAsPreset}
          />

          <div className="space-y-4">
            <TooltipSelect
              disabled={isAnalyzing}
              label="Preferred Resolution"
              onValueChange={value => updatePreference("preferredResolution", value as Resolution)}
              options={[
                // Filter resolutions based on current site
                ...(!currentSite || currentSite.supportedResolutions.includes("4k")
                  ? [{ label: "4K / 2160p", value: "4k" }]
                  : []),
                ...(!currentSite || currentSite.supportedResolutions.includes("1080p")
                  ? [{ label: "1080p (Full HD)", value: "1080p" }]
                  : []),
                ...(!currentSite || currentSite.supportedResolutions.includes("720p")
                  ? [{ label: "720p (HD)", value: "720p" }]
                  : []),
                ...(!currentSite || currentSite.supportedResolutions.includes("sd")
                  ? [{ label: "SD (480p or lower)", value: "sd" }]
                  : []),
                { label: "Any", value: "unknown" },
              ]}
              placeholder="Select resolution"
              tooltipDescription={formattedTooltipContent.resolution.description}
              tooltipOptions={formattedTooltipContent.resolution.options}
              tooltipTitle={formattedTooltipContent.resolution.title}
              value={preferences.preferredResolution}
            />

            <TooltipSelect
              disabled={isAnalyzing}
              label="HDR Preference"
              onValueChange={value => updatePreference("preferredHdr", value as HdrType)}
              options={[
                { label: "Dolby Vision", value: "dv" },
                { label: "HDR10 / HDR10+", value: "hdr" },
                { label: "SDR (Standard)", value: "sdr" },
              ]}
              placeholder="Select HDR type"
              tooltipDescription={formattedTooltipContent.hdr.description}
              tooltipOptions={formattedTooltipContent.hdr.options}
              tooltipTitle={formattedTooltipContent.hdr.title}
              value={preferences.preferredHdr}
            />

            <TooltipSelect
              disabled={isAnalyzing}
              label="Preferred Codec"
              onValueChange={value => updatePreference("preferredCodec", value as VideoCodec)}
              options={[
                { label: "AV1 (Most efficient)", value: "av1" },
                { label: "x265 / HEVC", value: "x265" },
                { label: "x264 / AVC", value: "x264" },
                { label: "Any", value: "unknown" },
              ]}
              placeholder="Select codec"
              tooltipDescription={formattedTooltipContent.codec.description}
              tooltipOptions={formattedTooltipContent.codec.options}
              tooltipTitle={formattedTooltipContent.codec.title}
              value={preferences.preferredCodec}
            />

            {/* Show subtitle preference only if current site supports it */}
            {(!currentSite || currentSite.supportsSubtitleInfo) && (
              <TooltipSelect
                disabled={isAnalyzing}
                label="Subtitle Preference"
                onValueChange={value => updatePreference("preferredSubtitles", value as SubtitleType)}
                options={[
                  { label: "Multi-language", value: "multi" },
                  { label: "English only", value: "english" },
                  { label: "No preference", value: "none" },
                ]}
                placeholder="Select subtitles"
                tooltipDescription={formattedTooltipContent.subtitles.description}
                tooltipOptions={formattedTooltipContent.subtitles.options}
                tooltipTitle={formattedTooltipContent.subtitles.title}
                value={preferences.preferredSubtitles}
              />
            )}

            <TooltipSelect
              disabled={isAnalyzing}
              label="Max File Size (GB)"
              onValueChange={value => updatePreference("maxSizeGB", value === "auto" ? -1 : parseInt(value))}
              options={[
                { label: "Best size for quality", value: "auto" },
                { label: "5 GB", value: "5" },
                { label: "10 GB", value: "10" },
                { label: "15 GB", value: "15" },
                { label: "20 GB", value: "20" },
                { label: "30 GB", value: "30" },
                { label: "50 GB", value: "50" },
                { label: "100 GB", value: "100" },
                { label: "No limit", value: "999" },
              ]}
              placeholder="Select max size"
              tooltipDescription={formattedTooltipContent.maxSize.description}
              tooltipOptions={formattedTooltipContent.maxSize.options}
              tooltipTitle={formattedTooltipContent.maxSize.title}
              value={preferences.maxSizeGB === -1 ? "auto" : preferences.maxSizeGB.toString()}
            />

            {/* Show dual audio option only if current site supports it */}
            {(!currentSite || currentSite.supportsDualAudio) && (
              <TooltipCheckbox
                checked={preferences.preferDualAudio}
                id={dualAudioId}
                label="Prefer dual audio"
                onCheckedChange={checked => updatePreference("preferDualAudio", checked)}
                tooltipDescription={formattedTooltipContent.dualAudio.description}
                tooltipTitle={formattedTooltipContent.dualAudio.title}
              />
            )}

            <TooltipCheckbox
              checked={preferences.prioritizeSize}
              id={prioritizeSizeId}
              label="Prioritize smaller file sizes"
              onCheckedChange={checked => updatePreference("prioritizeSize", checked)}
              tooltipDescription={formattedTooltipContent.prioritizeSize.description}
              tooltipTitle={formattedTooltipContent.prioritizeSize.title}
            />
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <div className="border-t bg-white p-4 shadow-lg">
        <Button className="w-full" disabled={isAnalyzing} onClick={analyzeWithPreferences} variant="default">
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            "Analyze & Highlight Best Option"
          )}
        </Button>
      </div>
    </div>
  )
}

export default App
