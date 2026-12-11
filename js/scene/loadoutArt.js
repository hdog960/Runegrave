import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { CONSUMABLES, TALISMANS } from '../run/loadout.js';
export function paintEquipment(g, at, equipment) {
    const { slot, id } = equipment;
    const { name, rune, color } = slot === 'active' ? RELIC_REGISTRY.requireActive(id) : slot === 'talisman' ? TALISMANS[id] : CONSUMABLES[id];
    g.save();
    g.translate(Math.round(at.x), Math.round(at.y));
    g.fillStyle = '#122123';
    g.fillRect(-32, -33, 64, 11);
    g.fillStyle = color;
    g.textAlign = 'center';
    g.font = 'bold 8px system-ui,sans-serif';
    g.fillText(name.toUpperCase(), 0, -25, 61);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.fillStyle = '#354542';
    g.beginPath();
    if (slot === 'active') {
        g.moveTo(0, -18);
        g.lineTo(11, -6);
        g.lineTo(7, 8);
        g.lineTo(-7, 8);
        g.lineTo(-11, -6);
    }
    else if (slot === 'talisman') {
        g.moveTo(-10, -15);
        g.lineTo(10, -15);
        g.lineTo(9, 5);
        g.lineTo(0, 9);
        g.lineTo(-9, 5);
    }
    else {
        g.moveTo(-8, -15);
        g.lineTo(8, -15);
        g.lineTo(6, -8);
        g.lineTo(11, -2);
        g.lineTo(7, 8);
        g.lineTo(-7, 8);
        g.lineTo(-11, -2);
        g.lineTo(-6, -8);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = color;
    g.font = 'bold 14px serif';
    g.fillText(rune, 0, 2);
    if (slot === 'active') {
        const cost = RELIC_REGISTRY.requireActive(id).cost;
        for (let i = 0; i < cost; i++) {
            g.fillStyle = i < (equipment.charge ?? cost) ? color : '#50605b';
            g.fillRect(i * 5 - (cost * 5) / 2, 11, 4, 2);
        }
    }
    g.restore();
}
