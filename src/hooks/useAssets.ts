import { useEffect, useState } from 'react'
import { allAssets } from '../utils/assetManifest'

export function useAssets() {
  const [progress, setProgress] = useState(allAssets.length === 0 ? 100 : 0)

  useEffect(() => {
    let mounted = true
    let loaded = 0

    const updateProgress = () => {
      loaded += 1

      if (mounted) {
        setProgress(Math.round((loaded / allAssets.length) * 100))
      }
    }

    allAssets.forEach((asset) => {
      if (asset.kind === 'image') {
        const image = new Image()
        image.onload = updateProgress
        image.onerror = updateProgress
        image.src = asset.url
        return
      }

      const video = document.createElement('video')
      video.preload = 'auto'
      video.onloadeddata = updateProgress
      video.onerror = updateProgress
      video.src = asset.url
    })

    return () => {
      mounted = false
    }
  }, [])

  return progress
}
