import { create } from 'zustand'

export interface ExperienceState {
  discoveredAssets: string[]
  activeAsset: string | null
  audioEnabled: boolean
  totalMemories: number
  currentMemoryIndex: number
  storyText: string | null
  gameStarted: boolean
  unlockedDoors: string[]
  activePuzzle: { id: string, question: string, type: 'text' | 'math' } | null
  unlockAsset: (assetId: string) => void
  setActiveAsset: (assetId: string | null) => void
  setAudioEnabled: (enabled: boolean) => void
  startGame: () => void
  setStoryText: (text: string | null) => void
  unlockDoor: (doorId: string) => void
  setActivePuzzle: (puzzle: { id: string, question: string, type: 'text' | 'math' } | null) => void
  showFinale: boolean
  setShowFinale: (show: boolean) => void
  speechPromptActive: boolean
  setSpeechPromptActive: (active: boolean) => void
  giftOpened: boolean
  setGiftOpened: (opened: boolean) => void
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  discoveredAssets: [],
  activeAsset: null,
  audioEnabled: false,
  totalMemories: 11, // 10 main + 1 bonus (removed 1)
  currentMemoryIndex: 0,
  storyText: null,
  gameStarted: false,
  unlockedDoors: [],
  activePuzzle: null,
  unlockAsset: (assetId) =>
    set((state) => {
      if (state.discoveredAssets.includes(assetId)) return { activeAsset: assetId }
      const newDiscovered = [...state.discoveredAssets, assetId]
      return { 
        discoveredAssets: newDiscovered, 
        activeAsset: assetId,
        currentMemoryIndex: newDiscovered.length
      }
    }),
  setActiveAsset: (assetId) => set({ activeAsset: assetId }),
  setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
  startGame: () => set({ gameStarted: true, storyText: "Welcome! Find the first memory on the driveway of Dwarka Krupa to begin the quest!" }),
  setStoryText: (text) => set({ storyText: text }),
  unlockDoor: (doorId) => set((state) => ({ unlockedDoors: [...state.unlockedDoors, doorId], activePuzzle: null })),
  setActivePuzzle: (puzzle) => set({ activePuzzle: puzzle }),
  showFinale: false,
  setShowFinale: (show) => set({ showFinale: show }),
  speechPromptActive: false,
  setSpeechPromptActive: (active) => set({ speechPromptActive: active }),
  giftOpened: false,
  setGiftOpened: (opened) => set({ giftOpened: opened }),
}))
