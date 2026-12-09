import { getMatchResultado } from './matchDisplay'

export function buildStreakTrio(matches) {
  return {
    general: matches.slice(0, 10),
    local: matches.filter((m) => m.condicion === 'local').slice(0, 10),
    visitante: matches.filter((m) => m.condicion === 'visitante').slice(0, 10),
  }
}

export function getLastLossSummary(matches) {
  const lossIndex = matches.findIndex((m) => getMatchResultado(m) === 'derrota')
  if (lossIndex === -1) return { hasLoss: false }

  const lastLoss = matches[lossIndex]
  const since = matches.slice(0, lossIndex)

  const stats = since.reduce(
    (acc, m) => {
      const resultado = getMatchResultado(m)
      if (resultado === 'victoria') acc.g += 1
      else if (resultado === 'empate') acc.e += 1
      acc.gf += m.golesClub ?? 0
      acc.gc += m.golesRival ?? 0
      return acc
    },
    { g: 0, e: 0, gf: 0, gc: 0 }
  )

  return {
    hasLoss: true,
    rival: lastLoss.rival || '—',
    golesClub: lastLoss.golesClub ?? 0,
    golesRival: lastLoss.golesRival ?? 0,
    pj: since.length,
    ...stats,
  }
}

export function buildLastLossTrio(matches) {
  return {
    general: getLastLossSummary(matches),
    local: getLastLossSummary(matches.filter((m) => m.condicion === 'local')),
    visitante: getLastLossSummary(matches.filter((m) => m.condicion === 'visitante')),
  }
}
