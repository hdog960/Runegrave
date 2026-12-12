import { RELIC_REGISTRY } from '../content/relicRegistry.js';
import { TALISMANS } from '../run/loadout.js';
import { CONSUMABLES } from '../run/consumables.js';
export function paintEquipment(g, at, equipment, describe = id => CONSUMABLES[id]) {
    const { slot, id } = equipment;
    const consumable = slot === 'consumable' ? describe(id) : undefined;
    const token = slot === 'talisman' ? TALISMANS[id] : undefined;
    const { name, rune, color } = slot === 'active' ? RELIC_REGISTRY.requireActive(id) : token ?? consumable;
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
        if (token?.source === 'hidden') {
            g.fillStyle = '#34314b';
            g.moveTo(0, -18);
            g.lineTo(11, -4);
            g.lineTo(0, 10);
            g.lineTo(-11, -4);
        }
        else if (token?.source === 'hoard') {
            g.fillStyle = '#5a432d';
            g.arc(0, -4, 10, 0, Math.PI * 2);
        }
        else if (token?.source === 'guardian') {
            g.fillStyle = '#3f4a55';
            g.moveTo(-11, -17);
            g.lineTo(0, -12);
            g.lineTo(11, -17);
            g.lineTo(9, 5);
            g.lineTo(0, 10);
            g.lineTo(-9, 5);
        }
        else {
            g.moveTo(-10, -15);
            g.lineTo(10, -15);
            g.lineTo(9, 5);
            g.lineTo(0, 9);
            g.lineTo(-9, 5);
        }
    }
    else if (consumable?.category === 'scroll') {
        g.fillStyle = '#655337';
        g.rect(-10, -14, 20, 22);
    }
    else if (consumable?.category === 'rune') {
        g.fillStyle = '#3c5e58';
        g.moveTo(-6, -16);
        g.lineTo(7, -13);
        g.lineTo(11, 3);
        g.lineTo(4, 9);
        g.lineTo(-9, 6);
        g.lineTo(-11, -6);
    }
    else {
        g.moveTo(-4, -16);
        g.lineTo(4, -16);
        g.lineTo(4, -8);
        g.lineTo(10, -3);
        g.lineTo(8, 8);
        g.lineTo(-8, 8);
        g.lineTo(-10, -3);
        g.lineTo(-4, -8);
    }
    g.closePath();
    g.fill();
    g.stroke();
    if (consumable?.category === 'scroll') {
        g.fillStyle = '#d0b885';
        g.fillRect(-13, -16, 26, 3);
        g.fillRect(-13, 7, 26, 3);
    }
    if (consumable?.category === 'brew') {
        g.fillStyle = color;
        g.globalAlpha = .48;
        g.fillRect(-7, 0, 14, 6);
        g.globalAlpha = 1;
    }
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
