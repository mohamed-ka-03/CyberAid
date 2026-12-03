import type { Phase } from './types'

/** Les 4 temps du parcours. « Comprendre » correspond au check-up ; les autres regroupent les missions. */
export const phaseLabel: Record<Phase, string> = {
  protect: 'Se protéger',
  act: 'Agir',
  help: 'Demander de l’aide',
}
