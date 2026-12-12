export function paintFracturedShield(g, actor, aim) {
    g.save();
    g.translate(actor.x, actor.y);
    g.rotate(Math.atan2(aim.y, aim.x));
    g.beginPath();
    g.moveTo(13, -11);
    g.lineTo(20, -7);
    g.lineTo(22, 0);
    g.lineTo(20, 7);
    g.lineTo(13, 11);
    g.lineTo(15, 0);
    g.closePath();
    g.fillStyle = '#605f78';
    g.fill();
    g.strokeStyle = '#e2c6a1';
    g.lineWidth = 1.25;
    g.stroke();
    g.beginPath();
    g.moveTo(15, -6);
    g.lineTo(20, 0);
    g.lineTo(15, 6);
    g.moveTo(14, 0);
    g.lineTo(21, 0);
    g.strokeStyle = '#f2d7ac';
    g.stroke();
    g.restore();
}
