import type { ThemePref } from '../state/AppState'

/**
 * Seules préférences d’affichage conservées sur l’appareil : le thème (clair / sombre / auto) et l’état de la barre latérale.
 * Aucune donnée de situation n’est écrite ici : ni réponses du check-up, ni missions,
 * ni messages, ni espace choisi. Tout le parcours vit uniquement en mémoire et disparaît
 * à la fermeture ou au rechargement de la page.
 */
const THEME_KEY = 'cyberaid:theme'
/** Ancienne clé (versions précédentes du prototype) : supprimée au démarrage. */
const LEGACY_KEY = 'cyberaid:v1'
/** Réglage d’affichage : barre latérale réduite ou non (desktop). */
const SIDEBAR_KEY = 'cyberaid:sidebar'

const isTheme = (v: unknown): v is ThemePref => v === 'system' || v === 'light' || v === 'dark'

export const storage = {
  /** Lit le thème et nettoie au passage tout ce que d’anciennes versions auraient pu enregistrer. */
  readTheme(): ThemePref {
    try {
      localStorage.removeItem(LEGACY_KEY)
      const v = localStorage.getItem(THEME_KEY)
      return isTheme(v) ? v : 'system'
    } catch {
      return 'system'
    }
  },
  writeTheme(pref: ThemePref) {
    try {
      if (pref === 'system') localStorage.removeItem(THEME_KEY)
      else localStorage.setItem(THEME_KEY, pref)
    } catch {
      /* stockage indisponible (navigation privée) : l’app fonctionne sans */
    }
  },
  readSidebarCollapsed(): boolean {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'closed'
    } catch {
      return false
    }
  },
  writeSidebarCollapsed(collapsed: boolean) {
    try {
      if (collapsed) localStorage.setItem(SIDEBAR_KEY, 'closed')
      else localStorage.removeItem(SIDEBAR_KEY)
    } catch {
      /* rien */
    }
  },
  /** Efface tout ce que CyberAid pourrait avoir laissé dans le navigateur. */
  clearAll() {
    try {
      localStorage.removeItem(LEGACY_KEY)
      localStorage.removeItem(THEME_KEY)
      sessionStorage.clear()
    } catch {
      /* rien */
    }
  },
}
