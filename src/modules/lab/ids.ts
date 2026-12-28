export const DEMO_IDS = ['baraka', 'glass', 'kometa', 'mac', 'grey', 'munis', 'elmas', 'ventum'] as const
export type DemoId = (typeof DEMO_IDS)[number]
export const isDemoId = (value: string): value is DemoId => (DEMO_IDS as readonly string[]).includes(value)
