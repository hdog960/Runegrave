export const ENEMY_RANKS = {
  ironclad:{label:'IRONCLAD ELITE',ink:'#e8c796',health:1.45,knockback:.38,moveSpeed:1,cooldown:1},
  quickened:{label:'QUICKENED CHAMPION',ink:'#dcb7f9',health:1.2,knockback:1,moveSpeed:1.22,cooldown:.74}
} as const;
export type EnemyRank = keyof typeof ENEMY_RANKS;
export const isEnemyRank=(value:unknown):value is EnemyRank=>typeof value==='string'&&Object.hasOwn(ENEMY_RANKS,value);
