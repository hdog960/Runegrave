import { floorCondition } from '../run/floorConditions.js';
import { requiresReveal } from '../run/floorGraph.js';
import { RARE_ROOMS } from '../run/rareRooms.js';
const GLYPH = {
    start: 'ᛟ', combat: '·', boss: 'ᛏ', shop: 'ᚠ', shrine: 'ᛉ', secret: 'ᚱ', treasure: 'ᛞ', forge: 'ᚲ', miniboss: 'ᚦ', gauntlet: 'ᚾ', altar: 'ᚺ', 'oath-arena': 'ᛇ', 'artifact-archive': 'ᛗ', rare: 'ᛈ', 'cairn-gate': 'ᛏ', 'surety-crypt': 'ᚠ', 'celestial-sanctuary': 'ᛊ', 'celestial-guardian': 'ᛏ', 'reality-loom': 'ᛈ'
};
const LABEL = {
    start: 'Landing', combat: 'Combat', boss: 'Guardian', shop: 'Shop', shrine: 'Shrine', secret: 'Cache', treasure: 'Hoard', forge: 'Forge', miniboss: 'Miniboss', gauntlet: 'Gauntlet', altar: 'Sacrifice Altar', 'oath-arena': 'Oath Portal', 'artifact-archive': 'Gjöll Archive', rare: 'Rare chamber', 'cairn-gate': 'Cairn Gate', 'surety-crypt': 'Surety Crypt', 'celestial-sanctuary': 'Celestial Sanctuary', 'celestial-guardian': 'Celestial Guardian', 'reality-loom': 'Reality Loom'
};
export function floorChartNodes(floor, current, visited, revealed, foresight = false, archiveOpen = false) {
    const here = floor.rooms[current];
    if (!here)
        return [];
    const hiding = floorCondition(floor.condition).hideMap;
    const reachable = new Set([current]);
    if (foresight)
        for (const id of Object.keys(floor.rooms))
            reachable.add(id);
    else if (!hiding) {
        for (const id of visited) {
            const room = floor.rooms[id];
            if (!room)
                continue;
            reachable.add(id);
            for (const next of Object.values(room.doors))
                reachable.add(next);
        }
    }
    return [...reachable].flatMap(id => {
        const room = floor.rooms[id];
        return !room || requiresReveal(room) && !revealed.has(id) || room.kind === 'artifact-archive' && !archiveOpen ? [] :
            [{ room, current: id === current, visited: visited.has(id), foreseen: foresight && !visited.has(id) }];
    });
}
export function paintFloorChart(element, nodes) {
    element.replaceChildren();
    if (!nodes.length)
        return;
    const byId = new Map(nodes.map(node => [node.room.id, node]));
    const left = Math.min(...nodes.map(node => node.room.x)), top = Math.min(...nodes.map(node => node.room.y));
    const columns = 2 * (Math.max(...nodes.map(node => node.room.x)) - left) + 1;
    element.style.gridTemplateColumns = `repeat(${columns}, .9rem)`;
    const connections = new Set();
    const chartElement = element.ownerDocument;
    for (const node of nodes) {
        const { room, current, visited, foreseen } = node;
        const x = (room.x - left) * 2 + 1, y = (room.y - top) * 2 + 1;
        const marker = chartElement.createElement('span');
        marker.style.gridColumn = String(x);
        marker.style.gridRow = String(y);
        marker.dataset.chartRoom = current ? 'current' : visited ? 'visited' : 'unexplored';
        marker.textContent = current ? '◆' : visited || foreseen ? GLYPH[room.kind] : '?';
        marker.title = current ? 'Current chamber' : visited || foreseen ? (room.rare ? RARE_ROOMS[room.rare].name : LABEL[room.kind]) : 'Unexplored door';
        marker.setAttribute('aria-label', marker.title);
        element.append(marker);
        if (!visited && !foreseen)
            continue;
        for (const id of Object.values(room.doors)) {
            const neighbor = byId.get(id)?.room;
            if (!neighbor)
                continue;
            const xx = x + neighbor.x - room.x, yy = y + neighbor.y - room.y;
            const key = `${xx},${yy}`;
            if (connections.has(key))
                continue;
            connections.add(key);
            const path = chartElement.createElement('i');
            path.style.gridColumn = String(xx);
            path.style.gridRow = String(yy);
            path.textContent = xx === x ? '│' : '─';
            path.setAttribute('aria-hidden', 'true');
            element.append(path);
        }
    }
}
