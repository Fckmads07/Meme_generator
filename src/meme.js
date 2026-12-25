// The parts of the generator that need no page: tested in meme.test.js.

export function filterMemes(memes, search) {
  const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  return memes.filter((meme) => plain(meme.name).includes(plain(search.trim())))
}

/** Pictures around `turn`, `around` on each side; the list repeats, so the drum has no end. */
export function slots(turn, count, around) {
  if (!count) return []
  const middle = Math.round(turn)
  return Array.from({ length: around * 2 + 1 }, (_, i) => {
    const position = middle - around + i
    return { position, index: ((position % count) + count) % count }
  })
}

/** Where the texts start: first at the top, last at the bottom, the others between. x and y go from 0 to 1. */
export function startTexts(count) {
  return Array.from({ length: count }, (_, i) => ({ text: '', x: .5, y: count === 1 ? .12 : .12 + .76 * i / (count - 1) }))
}

/** Cuts a text into lines no wider than `width`; a word that is too long is cut too. */
export function wrap(text, width, measure) {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (let word of paragraph.split(' ')) {
      if (line && measure(`${line} ${word}`) <= width) { line += ` ${word}`; continue }
      if (line) lines.push(line)
      while (measure(word) > width && [...word].length > 1) {
        let end = [...word].length
        while (end > 1 && measure([...word].slice(0, end).join('')) > width) end--
        lines.push([...word].slice(0, end).join(''))
        word = [...word].slice(end).join('')
      }
      line = word
    }
    lines.push(line)
  }
  return lines
}

/** Draws the finished meme. The canvas is what gets saved, so what you see is what you get. */
export function draw(canvas, image, texts, size) {
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const font = Math.round(Math.min(canvas.width, canvas.height * 1.4) * size / 100)
  context.font = `${font}px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineJoin = 'round'
  context.lineWidth = font / 6
  context.strokeStyle = '#000'
  context.fillStyle = '#fff'
  for (const { text, x, y } of texts) {
    if (!text.trim()) continue
    const lines = wrap(text.toUpperCase(), canvas.width * .92, (t) => context.measureText(t).width)
    const height = font * 1.1
    // Kept inside the picture, whatever the number of lines.
    const half = lines.length * height / 2
    const middle = Math.max(half, Math.min(canvas.height - half, y * canvas.height))
    lines.forEach((line, i) => {
      const at = middle + (i - (lines.length - 1) / 2) * height
      context.strokeText(line, x * canvas.width, at)
      context.fillText(line, x * canvas.width, at)
    })
  }
}
