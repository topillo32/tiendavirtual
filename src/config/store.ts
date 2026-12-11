// Datos de contacto de la tienda
export const STORE_NAME = 'CasillaStore'

// Número de WhatsApp donde llegan los pedidos (formato internacional, sin + ni espacios)
export const WHATSAPP_NUMBER = '56953136336'

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
