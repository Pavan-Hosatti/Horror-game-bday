import { Howl } from 'howler'

export function playInteractionSound() {
  const sound = new Howl({
    src: ['/audio/sounds/interaction.mp3'],
    volume: 0.8,
  })
  sound.play()
}

export function playSuccessSound() {
  const sound = new Howl({
    src: ['/audio/sounds/success.mp3'],
    volume: 0.8,
  })
  sound.play()
}
