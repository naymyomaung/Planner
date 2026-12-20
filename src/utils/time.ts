export const yangonTimeZone = 'Asia/Yangon'

export function getYangonDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: yangonTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function getYangonNow(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: yangonTimeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

export function daysBetween(startKey: string, endKey: string) {
  const start = new Date(`${startKey}T00:00:00Z`)
  const end = new Date(`${endKey}T00:00:00Z`)
  return Math.floor((end.getTime() - start.getTime()) / 86400000)
}
