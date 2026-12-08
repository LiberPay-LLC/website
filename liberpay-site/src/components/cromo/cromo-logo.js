/**
 * Cromo for an image: the same LiquidMetal look as mountCromo (same shader, same CONFIG), but the mask is an image
 * (white shape on transparent) instead of typed text. Used for the official LiberPay logo, which is never retyped
 * in a font. The image is drawn with the same 80 px breathing room that cromo-shader.js gives the text.
 *
 * mountCromoImage(element, src) returns the unmount function. The mask is computed once per src, only when the
 * element gets within 400 px of the screen; with "reduce motion" the metal stays on a still frame.
 */
import { LiquidMetalShapes, ShaderFitOptions, ShaderMount, getShaderColorFromString, liquidMetalFragmentShader, toProcessedLiquidMetal } from '@paper-design/shaders'
import { CONFIG } from './cromo-shader.js'

export const PAD = 80

async function drawImageMask(src) {
  const logo = new Image()
  logo.src = src
  await logo.decode()
  const canvas = document.createElement('canvas')
  canvas.width = logo.naturalWidth + PAD * 2
  canvas.height = logo.naturalHeight + PAD * 2
  const ctx = canvas.getContext('2d')
  ctx.drawImage(logo, PAD, PAD)
  // force pure white, keeping the image's alpha as the shape
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('cromo: empty mask'))), 'image/png'))
}

const masks = new Map()
function processedImageMask(src) {
  let mask = masks.get(src)
  if (!mask) {
    mask = drawImageMask(src).then(async (blob) => {
      const { pngBlob } = await toProcessedLiquidMetal(new File([blob], 'mask.png', { type: 'image/png' }))
      const img = new Image()
      img.src = URL.createObjectURL(pngBlob)
      await img.decode()
      return img
    })
    masks.set(src, mask)
  }
  return mask
}

export function mountCromoImage(el, src, { onReady } = {}) {
  let mount
  let alive = true

  const start = async () => {
    const image = await processedImageMask(src)
    if (!alive) return
    mount = new ShaderMount(
      el,
      liquidMetalFragmentShader,
      {
        u_colorBack: getShaderColorFromString('rgba(0,0,0,0)'),
        u_colorTint: getShaderColorFromString(CONFIG.tint),
        u_image: image,
        u_isImage: true,
        u_shape: LiquidMetalShapes.none,
        u_repetition: CONFIG.repetition,
        u_softness: CONFIG.softness,
        u_shiftRed: CONFIG.shiftRed,
        u_shiftBlue: CONFIG.shiftBlue,
        u_distortion: CONFIG.distortion,
        u_contour: CONFIG.contour,
        u_angle: CONFIG.angle,
        u_fit: ShaderFitOptions.contain,
        u_scale: 1,
        u_rotation: 0,
        u_offsetX: 0,
        u_offsetY: 0,
        u_originX: 0.5,
        u_originY: 0.5,
        u_worldWidth: 0,
        u_worldHeight: 0,
      },
      undefined,
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : CONFIG.speed,
      0,
      2,
      undefined,
      ['u_image'],
    )
    el.dataset.ready = ''
    onReady?.()
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      start().catch((e) => console.error(e))
    },
    { rootMargin: '400px' },
  )
  io.observe(el)

  return () => {
    alive = false
    io.disconnect()
    if (mount) {
      const gl = mount.canvasElement.getContext('webgl2')
      mount.dispose()
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    }
    delete el.dataset.ready
  }
}
