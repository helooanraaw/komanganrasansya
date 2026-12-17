export function spotifyItem(value) {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    if (url.origin !== 'https://open.spotify.com') return null
    const match = url.pathname.match(
      /^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(album|playlist|track)\/([A-Za-z0-9]{22})\/?$/,
    )
    if (!match) return null
    const [, type, id] = match
    return {
      type,
      uri: 'spotify:' + type + ':' + id,
      url: url.origin + '/' + type + '/' + id,
      embed: url.origin + '/embed/' + type + '/' + id,
    }
  } catch {
    return null
  }
}
