
export const WORKSHOP_IDS = [
  'inspecteur-liens',
  'laboratoire-mots-de-passe',
  'compte-securise',
  'secrets-photo',
  'empreinte-numerique',
  'mini-enquete-cyber',
] as const

export const PARENT_WORKSHOP_IDS = [
  'bilan-securite',
  'charte-familiale',
] as const

export type WorkshopId =
  | (typeof WORKSHOP_IDS)[number]
  | (typeof PARENT_WORKSHOP_IDS)[number]

export function getWorkshopIds(
  profile: 'young' | 'parent'
) {
  return profile === 'young'
    ? WORKSHOP_IDS
    : PARENT_WORKSHOP_IDS
}

export function isWorkshopId(
  value: unknown
): value is WorkshopId {
  return (
    typeof value === 'string' &&
    [...WORKSHOP_IDS, ...PARENT_WORKSHOP_IDS].some(
      (id) => id === value
    )
  )
}

export function readCompletedWorkshops(
  value: unknown,
  profile: 'young' | 'parent' = 'young'
): WorkshopId[] {
  if (!Array.isArray(value)) return []

  const allowed = getWorkshopIds(profile)

  return [
    ...new Set(
      value.filter(
        (id): id is WorkshopId =>
          isWorkshopId(id) &&
          allowed.some((allowedId) => allowedId === id)
      )
    ),
  ]
}
