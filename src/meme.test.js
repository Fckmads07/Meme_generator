import test from 'node:test'
import assert from 'node:assert/strict'
import { filterMemes, slots, startTexts, wrap } from './meme.js'

const wide = (text) => [...text].length

test('texts are cut into lines that fit', () => {
  assert.deepEqual(wrap('un deux trois', 7, wide), ['un deux', 'trois'])
  assert.deepEqual(wrap('anticonstitutionnel', 8, wide), ['anticons', 'titution', 'nel'])
  assert.deepEqual(wrap('a\n\nb', 5, wide), ['a', '', 'b'])
  assert.deepEqual(wrap('🎉🎉🎉', 2, wide), ['🎉🎉', '🎉'], 'an emoji is never cut in two')
  assert.deepEqual(wrap('abc', 0, wide), ['a', 'b', 'c'], 'never loops forever')
})

test('the drum repeats in both directions', () => {
  assert.deepEqual(slots(0, 3, 2).map((s) => s.index), [1, 2, 0, 1, 2])
  assert.deepEqual(slots(-4.2, 3, 1).map((s) => s.index), [1, 2, 0])
  assert.deepEqual(slots(5, 0, 2), [])
})

test('search ignores case and accents', () => {
  const memes = [{ name: 'Épique' }, { name: 'Drake' }]
  assert.deepEqual(filterMemes(memes, ' epi '), [memes[0]])
  assert.equal(filterMemes(memes, '').length, 2)
})

test('texts start inside the picture', () => {
  for (const count of [1, 2, 5]) for (const t of startTexts(count)) assert.ok(t.y > 0 && t.y < 1)
})
