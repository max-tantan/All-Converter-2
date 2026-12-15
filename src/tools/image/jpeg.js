export function cropForRatio(width, height, ratio, position) {
  const cropWidth = ratio ? Math.max(1, Math.min(width, Math.round(height * ratio))) : width
  const cropHeight = ratio ? Math.max(1, Math.min(height, Math.round(width / ratio))) : height

  return {
    x: Math.round((width - cropWidth) * position / 100),
    y: Math.round((height - cropHeight) * position / 100),
    width: cropWidth,
    height: cropHeight,
  }
}

function encode(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === 'image/jpeg') resolve(blob)
      else reject(new Error('Browser tidak bisa membuat JPG.'))
    }, 'image/jpeg', quality)
  })
}

export async function compressJpeg(image, crop, maxBytes) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { alpha: false })
  let scale = Math.min(1, 4096 / Math.max(crop.width, crop.height))

  try {
    while (true) {
      canvas.width = Math.max(1, Math.round(crop.width * scale))
      canvas.height = Math.max(1, Math.round(crop.height * scale))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height)

      let high = 0.95
      let low = 0.45
      let quality = high
      let blob = await encode(canvas, high)
      if (blob.size > maxBytes) {
        blob = await encode(canvas, low)
        if (blob.size > maxBytes) {
          if (canvas.width === 1 && canvas.height === 1) {
            throw new Error('Batas ukuran terlalu kecil untuk membuat JPG.')
          }
          scale *= 0.8
          continue
        }
        quality = low

        for (let step = 0; step < 6; step++) {
          const midpoint = (low + high) / 2
          const candidate = await encode(canvas, midpoint)
          if (candidate.size <= maxBytes) {
            blob = candidate
            quality = low = midpoint
          } else {
            high = midpoint
          }
        }
      }

      return {
        blob,
        width: canvas.width,
        height: canvas.height,
        reduced: scale < 1 || quality < 0.65,
      }
    }
  } finally {
    canvas.width = canvas.height = 0
  }
}
