export function parseCorsOrigins(value: string) {
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const wildcard = /^(https?):\/\/\*\.([a-z0-9.-]+)(:\d+)?$/i.exec(origin)

      if (!wildcard) {
        return origin
      }

      const [, scheme, domain, port = ''] = wildcard
      const suffix = domain.replaceAll('.', '\\.')

      return new RegExp(`^${scheme}://(?:[a-z0-9-]+\\.)+${suffix}${port}$`, 'i')
    })
}
