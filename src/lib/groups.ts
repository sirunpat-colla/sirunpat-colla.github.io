import type { SkillGroup } from '../types.ts'

export const GROUP_LABEL: Record<SkillGroup, string> = {
  language: 'Languages',
  frontend: 'Frontend',
  backend: 'Backend',
  devops: 'DevOps',
  security: 'Security',
  ai: 'AI / ML',
  testing: 'Testing',
}

/** Order the cards appear in: DevOps first because it is the main target. */
export const GROUP_ORDER: SkillGroup[] = [
  'devops',
  'security',
  'backend',
  'frontend',
  'language',
  'ai',
  'testing',
]
