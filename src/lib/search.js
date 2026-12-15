function searchWords(value) {
  return value.toLowerCase().match(/\p{L}+|\p{N}+/gu) ?? []
}

export function searchItems(list, query) {
  const queryWords = searchWords(query)
  if (!queryWords.length) return list

  return list
    .map((item) => {
      const label = searchWords(item.label)
      const keywords = searchWords(item.keywords ?? '')
      const score = queryWords.reduce((total, word) => {
        if (label.some((part) => part.startsWith(word))) return total + 3
        if (keywords.some((part) => part.startsWith(word))) return total + 1
        return total
      }, 0)
      const exact = label.join(' ') === queryWords.join(' ')
      return { item, score: score + (exact ? 10 : 0) }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item)
}
