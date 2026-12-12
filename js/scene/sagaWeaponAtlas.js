export const WEAPON_SAGA_KINDS = ['draugr', 'wisp', 'archer', 'charger', 'sentinel', 'shade', 'warden'];
export const ENEMY_WEAPON_SHEETS = Object.freeze({
    draugr: [
        '...oo....oo...', '..o##o..o##o..', '..o###oo###o..', '.o###++###o...', 'o###++##o.....', 'o##+#o##o.....', 'o##+#o##o.....', '.o##oo##o.....', '..o#..o#......', '...o..o.......'
    ],
    wisp: [
        '......o.......', '.....o#o......', '....o#+#o.....', '...o#+o+#o....', '..o#+o.o+#o...', '.o#+o...o+#o..', '..o+o...o+o...', '...oo...oo....', '...o.....o....', '..o.......o...'
    ],
    archer: [
        '...ooo........', '..o##oo.......', '.o##++oo......', 'o#o...o#o.....', 'o#o...o#o.....', 'o#o...o#o.....', '.o#o..o#o.....', '..o#oo#o......', '...o++o.......', '....oo........'
    ],
    charger: [
        'oo.........oo.', 'o##oo.....oo#o', 'o####o...o###o', '.o##+#o.o#+##.', '..o##+#o#+##o.', '...o##++##o...', '....o####o....', '.....o##o.....', '......oo......', '......oo......'
    ],
    sentinel: [
        '......o.......', '..o..o#o..o...', '..o#oo#oo#o...', 'o###++#++###o.', 'o##++###++##o.', 'o###++#++###o.', '..o#oo#oo#o...', '..o..o#o..o...', '......o.......', '......o.......'
    ],
    shade: [
        '..ooo...ooo...', '.o###o.o###o..', 'o##+#ooo#+##o.', 'o#+#o...o#+#o.', 'o##o.....o##o.', 'o#o.......o#o.', 'o#o.......o#o.', '.oo.......oo..', '..o.......o...', '...o.....o....'
    ],
    warden: [
        'ooo.......ooo.', 'o##oo.....oo#o', 'o###oo...oo##o', 'o##++oo.oo+##o', '.o###o#o#o###.', '..o##++#++##o.', '...o###o###o..', '....o##o##o...', '.....o###o....', '......ooo.....'
    ]
});
/** Gate A v0.09.26: twenty-one original silhouette extensions across the seven
 * authentic species. Frames advance only with actual attack windup/charge,
 * never from the animation clock. All pixels use one cohesive weapon painter.
 */
export const ENEMY_WEAPON_ANTICIPATION = Object.freeze({
    "draugr": [
        [
            ".........o....",
            "........o#o...",
            ".......o#+#o..",
            "......o#+#o...",
            "......o##o....",
            ".......o#o....",
            "........o....."
        ],
        [
            "..........o...",
            ".........o#o..",
            "........o#+#o.",
            "......oo##+o..",
            "......o#+##o..",
            ".....o##o.....",
            "......o......."
        ],
        [
            "..........o...",
            ".........o+o..",
            ".......oo#+#o.",
            ".....oo###+#o.",
            "....o##+##o...",
            ".....o#o......",
            "......o......."
        ]
    ],
    "wisp": [
        [
            "......o.......",
            ".....o+o......",
            "....o#+#o.....",
            "...o#o.o#o....",
            "..o#o...o#o...",
            "...o.....o....",
            ".............."
        ],
        [
            "......o.......",
            "....oo+oo.....",
            "...o#+##o.....",
            "..o+o..o+o....",
            ".o+o....o+o...",
            "o#o......o#o..",
            ".............."
        ],
        [
            "......o.......",
            "...ooo+ooo....",
            "..o#+#o#+#o...",
            ".o#+o...o+#o..",
            "o+o.......o+o.",
            "o#o.......o#o.",
            ".............."
        ]
    ],
    "archer": [
        [
            "...o+o........",
            "..o#+#o.......",
            ".o#o.o#o......",
            "o#o...o#o.....",
            ".o#o.o#o......",
            "..o#+#o.......",
            "...o+o........"
        ],
        [
            "..o...o.......",
            ".o#o.o#o......",
            "o#o...o#o.....",
            "o#o...o#o.....",
            ".o#o.o#o......",
            "..o#o#o.......",
            "...o+o........"
        ],
        [
            ".o.....o......",
            "o#o...o#o.....",
            "o#o...o#o.....",
            "o#o...o#o.....",
            "o#o...o#o.....",
            ".o#ooo#o......",
            "..o+++#o......"
        ]
    ],
    "charger": [
        [
            "o..........o..",
            "o#o........o#o",
            "o#+o......o+#o",
            ".o#o......o#o.",
            "..o#o....o#o..",
            "...o#o..o#o...",
            "....oooooo...."
        ],
        [
            "oo........oo..",
            "o#o......o#o..",
            ".o#+o....o+#o.",
            "..o#+o..o+#o..",
            "...o#+oo+#o...",
            "....o####o....",
            ".....oooo....."
        ],
        [
            "o+o........o+o",
            "o##o......o##o",
            ".o#+o....o+#o.",
            "..o#+o..o+#o..",
            "...o##++##o...",
            "....o####o....",
            ".....oooo....."
        ]
    ],
    "sentinel": [
        [
            "......o.......",
            "..o...o...o...",
            "..o#..#..#o...",
            "o##+#o.o#+##o.",
            "..o#..#..#o...",
            "..o...o...o...",
            "......o......."
        ],
        [
            "......o.......",
            ".o....o....o..",
            "o##o..#..o##o.",
            "o#+##o#o##+#o.",
            "o##o..#..o##o.",
            ".o....o....o..",
            "......o......."
        ],
        [
            "..o...o...o...",
            "..o#..#..#o...",
            "o##+o###o+##o.",
            "o#+###+###+#o.",
            "o##+o###o+##o.",
            "..o#..#..#o...",
            "..o...o...o..."
        ]
    ],
    "shade": [
        [
            "..o........o..",
            ".o#o......o#o.",
            "o#+#o....o#+#o",
            "..o#o....o#o..",
            "...o#o..o#o...",
            "....o#oo#o....",
            ".....oooo....."
        ],
        [
            ".o..........o.",
            "o#o........o#o",
            "o#+o......o+#o",
            ".o#o......o#o.",
            "..o#o....o#o..",
            "...o#o..o#o...",
            "....oooooo...."
        ],
        [
            "o............o",
            "o#o........o#o",
            "o#+o......o+#o",
            "o#+#o....o#+#o",
            ".o###o..o###o.",
            "..o#o.oo.o#o..",
            "...oo....oo..."
        ]
    ],
    "warden": [
        [
            "o..........o..",
            "o#o........o#o",
            "o#+o......o+#o",
            ".o##o....o##o.",
            "..o#o....o#o..",
            "...o##oo##o...",
            "....o####o...."
        ],
        [
            "o+o........o+o",
            "o##o......o##o",
            "o#+#o....o#+#o",
            ".o##+o..o+##o.",
            "..o##+oo+##o..",
            "...o##++##o...",
            "....o####o...."
        ],
        [
            "o+o........o+o",
            "o##oo....oo##o",
            "o#+##o..o##+#o",
            "o##++#oo#++##o",
            ".o###++++###o.",
            "..o###++###o..",
            "...oo####oo..."
        ]
    ]
});
export const WEAPON_SAGA_PALETTES = Object.freeze({
    draugr: { o: '#1a302d', '#': '#6b9385', '+': '#ecd4ac' },
    wisp: { o: '#1c4659', '#': '#85cbd3', '+': '#e6ffff' },
    archer: { o: '#27273b', '#': '#ad95a9', '+': '#f8dda3' },
    charger: { o: '#332d28', '#': '#b48b67', '+': '#ffe0aa' },
    sentinel: { o: '#1a3741', '#': '#87ada5', '+': '#f1edc4' },
    shade: { o: '#241f35', '#': '#9e8dbd', '+': '#f5e8ff' },
    warden: { o: '#1d322c', '#': '#77977a', '+': '#f2c792' }
});
export function enemyWeaponStage(e) {
    if (!Number.isFinite(e.windup))
        throw new RangeError('Invalid weapon countdown');
    if (e.state === 'charge')
        return 3;
    if (e.state !== 'warning')
        return 0;
    const w = Math.max(0, e.windup);
    return (w > .65 ? 0 : w > .42 ? 1 : w > .20 ? 2 : 3);
}
function strokeSheet(g, rows, x, y, color) {
    for (let row = 0; row < rows.length; row++) {
        const line = rows[row] ?? '';
        for (let col = 0; col < line.length;) {
            const s = line[col] ?? '.';
            if (s === '.') {
                col++;
                continue;
            }
            const fill = color[s];
            if (!fill)
                throw new Error('Unrecognized authored weapon ink ' + s);
            let end = col + 1;
            while (end < line.length && line[end] === s)
                end++;
            g.fillStyle = fill;
            g.fillRect(Math.round(x + col * 2), Math.round(y + row * 2), (end - col) * 2, 2);
            col = end;
        }
    }
}
/** Drawn inside the existing world-space enemy translation, before the face
 * visor. With reduced motion, a given real windup state is geometrically still.
 * The only motion is actual state progression through four legible poses.
 */
export function paintEnemySagaWeapon(g, e, time, reducedMotion = false) {
    if (!Number.isFinite(time) || !WEAPON_SAGA_KINDS.includes(e.kind) ||
        !Object.hasOwn(ENEMY_WEAPON_SHEETS, e.kind))
        throw new RangeError('Invalid hostile saga weapon');
    if (e.state !== 'warning' && e.state !== 'charge')
        return;
    const frame = enemyWeaponStage(e), weapon = ENEMY_WEAPON_SHEETS[e.kind];
    const ink = WEAPON_SAGA_PALETTES[e.kind];
    const extension = [0, 2, 5, 8][frame] ?? 0;
    const boss = e.kind === 'warden', charger = e.kind === 'charger';
    // A deliberate lean towards the actual stroke on successive windup frames.
    // Position is cosmetic; all attack endpoints are still owned by runeWarning.
    const left = (boss || charger ? -13 : 9) + extension;
    const top = (boss ? -35 : -24) - (frame >= 2 ? 2 : 0);
    g.save();
    strokeSheet(g, weapon, left, top, ink);
    // Seven deliberately different material silhouettes physically change posture
    // during real countdown states, inside the ONE existing weapon layer.
    if (frame > 0)
        strokeSheet(g, ENEMY_WEAPON_ANTICIPATION[e.kind][frame - 1], left, top - 2, ink);
    // A physical band, split rivet, and last-frame fang change geometry at each
    // phase. No fake glow ring or impact target appears under the player.
    g.fillStyle = ink['#'];
    g.fillRect(left + 5, top + 19, 4 + frame * 2, 3);
    if (frame >= 1) {
        g.fillStyle = ink['+'];
        g.fillRect(left + 3, top + 1 - frame * 2, 3, 3);
    }
    if (frame >= 2) {
        g.fillStyle = ink.o;
        g.fillRect(left + 23, top + 9, 2 + frame, 6);
    }
    if (frame === 3) {
        g.fillStyle = ink['+'];
        g.fillRect(left + 26, top + 5, 3, 5);
        g.fillRect(left + 28, top + 2, 2, 3);
    }
    if (boss && e.phase === 2) {
        g.fillStyle = ink['+'];
        g.fillRect(left - 5, top - 8, 5, 12);
        g.fillRect(left + 22, top - 10, 5, 11);
        g.fillRect(left + 26, top - 12, 3, 4);
    }
    if (e.flash > 0) {
        // Only an actual hit fracture, not periodic sparkle while idle.
        g.fillStyle = ink['+'];
        g.fillRect(left + 8, top + 3, 3, 3);
    }
    g.restore();
    void reducedMotion;
}
