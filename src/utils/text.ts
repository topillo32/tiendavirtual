// Quita emojis y símbolos decorativos para mostrar textos limpios en tarjetas y resúmenes.
const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\u{FE0F}\u{200D}\u{20E3}]/gu

export function stripEmojis(text: string | null | undefined) {
  return (text || '').replace(EMOJI, '').replace(/\s{2,}/g, ' ').replace(/^[\s¡!.,:;-]+(?=¡)/, '').trim()
}
