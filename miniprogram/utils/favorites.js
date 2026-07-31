const FAVORITES_KEY = 'philosophy-favorites'

function getFavorites() {
  return wx.getStorageSync(FAVORITES_KEY) || []
}

function saveFavorites(favorites) {
  wx.setStorageSync(FAVORITES_KEY, favorites)
}

function isFavorite(id) {
  return getFavorites().some((item) => item.id === id)
}

function toggleFavorite(guide, meta = {}) {
  const favorites = getFavorites()
  const existingIndex = favorites.findIndex((item) => item.id === guide.id)

  if (existingIndex > -1) {
    favorites.splice(existingIndex, 1)
    saveFavorites(favorites)
    return { favorited: false, favorites }
  }

  favorites.unshift({
    ...guide,
    stateName: meta.stateName || '',
    needName: meta.needName || '',
    savedAt: Date.now(),
  })
  saveFavorites(favorites)
  return { favorited: true, favorites }
}

function removeFavorite(id) {
  const favorites = getFavorites().filter((item) => item.id !== id)
  saveFavorites(favorites)
  return favorites
}

module.exports = {
  getFavorites,
  isFavorite,
  toggleFavorite,
  removeFavorite,
}
