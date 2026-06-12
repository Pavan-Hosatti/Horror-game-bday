type AssetKind = 'image' | 'video'
type AssetScene = 'house' | 'garden' | 'hall' | 'gift'

export interface MediaAsset {
  id: string
  kind: AssetKind
  scene: AssetScene
  label: string
  caption: string
  url: string
}

const files: Array<{
  filename: string
  kind: AssetKind
  scene: AssetScene
  label: string
  caption: string
}> = [
  // ── HOUSE MEMORIES ──
  {
    filename: 'amma not redy for chaos me as baby.jpeg',
    kind: 'image',
    scene: 'house',
    label: 'First chaos',
    caption: 'She was not ready for the first level of chaos, and she handled it anyway.',
  },
  {
    filename: 'amma coool acting as cool young.jpeg',
    kind: 'image',
    scene: 'house',
    label: 'Trying to be cool',
    caption: 'The cool-parent era. We absolutely noticed.',
  },
  {
    filename: 'mummy_irritated_cute_covered plastic cover on hair.jpeg',
    kind: 'image',
    scene: 'house',
    label: 'Everyday strength',
    caption: 'A tiny domestic moment that still looks heroic.',
  },
  {
    filename: 'the og creator of this website.jpeg',
    kind: 'image',
    scene: 'house',
    label: 'Original creator',
    caption: 'The first builder of everything that matters here.',
  },

  // ── GARDEN MEMORIES ──
  {
    filename: 'honeymoon 1.jpeg',
    kind: 'image',
    scene: 'garden',
    label: 'Honeymoon',
    caption: 'The beginning of the long bright path.',
  },
  {
    filename: 'divaa yoiung.jpeg',
    kind: 'image',
    scene: 'garden',
    label: 'Younger days',
    caption: 'A quieter memory from the same long journey.',
  },

  // ── HALL MEMORIES ──
  {
    filename: 'mani-mumyy-akka.jpeg',
    kind: 'image',
    scene: 'hall',
    label: 'Family trio',
    caption: 'The room where love gets personal.',
  },

  // ── GIFT ROOM VIDEOS & BONUS ──
  {
    filename: 'amma snapchat fun1.mp4',
    kind: 'video',
    scene: 'gift',
    label: 'Snapchat fun one',
    caption: 'A moving memory saved for the finale room.',
  },
  {
    filename: 'amma snapchat fun2.mp4',
    kind: 'video',
    scene: 'gift',
    label: 'Snapchat fun two',
    caption: 'Another little burst of joy.',
  },
  {
    filename: 'funvids woth amma and akka .mp4',
    kind: 'video',
    scene: 'gift',
    label: 'Family video',
    caption: 'The room will use this when the gift opens.',
  },
  {
    filename: 'mani-and-mummy.jpeg',
    kind: 'image',
    scene: 'gift',
    label: 'Mani and Mummy',
    caption: 'The final memory before the grand reveal.',
  },
  {
    filename: 'amma -akka present.jpeg',
    kind: 'image',
    scene: 'gift',
    label: 'Sisters forever',
    caption: 'BONUS memory - A special sisterly moment.',
  },
  {
    filename: 'appa amma -cute.jpeg',
    kind: 'image',
    scene: 'gift',
    label: 'Cute couple',
    caption: 'BONUS memory - A beautiful moment together.',
  },
]

const buildUrl = (filename: string) => `/media/${filename.endsWith('.mp4') ? 'videos' : 'photos'}/${encodeURIComponent(filename)}`

const items = files.map((file) => ({
  id: `${file.scene}:${file.filename}`,
  kind: file.kind,
  scene: file.scene,
  label: file.label,
  caption: file.caption,
  url: buildUrl(file.filename),
})) satisfies MediaAsset[]

export const assetGroups: Record<AssetScene, MediaAsset[]> = {
  house: items.filter((asset) => asset.scene === 'house'),
  garden: items.filter((asset) => asset.scene === 'garden'),
  hall: items.filter((asset) => asset.scene === 'hall'),
  gift: items.filter((asset) => asset.scene === 'gift'),
}

export const allAssets = items
