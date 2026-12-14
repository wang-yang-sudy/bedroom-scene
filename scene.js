(function(){
'use strict';
var canvas = document.getElementById('c');
var stage  = document.getElementById('stage');
if (!window.THREE) {
document.getElementById('fallback').hidden = false;
return;
}
var T = THREE;
var renderer;
try {
renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
} catch (err) {
var fb = document.getElementById('fallback');
fb.hidden = false;
fb.querySelector('p').innerHTML = '<b>显卡没能初始化 WebGL</b>浏览器没拿到可用的 WebGL 上下文，通常是硬件加速被关掉或显卡驱动过旧。打开硬件加速后重开本页即可。';
return;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = T.SRGBColorSpace;
var scene = new T.Scene();
var cam = new T.PerspectiveCamera(38, 1, 0.05, 80);
var RX = 2.3;    // x 半宽
var RZ = 2.2;    // z 半深
var RH = 2.6;    // 层高
function woodFloorTexture(){
var s = 512, cv = document.createElement('canvas');
cv.width = cv.height = s;
var x = cv.getContext('2d');
x.fillStyle = '#5E4433';
x.fillRect(0, 0, s, s);
var plank = s / 6;
for (var i = 0; i < 6; i++){
var y0 = i * plank;
var base = 74 + Math.round(Math.random() * 16);
x.fillStyle = 'rgb(' + (base + 20) + ',' + (base - 14) + ',' + (base - 32) + ')';
x.fillRect(0, y0, s, plank - 1);
for (var k = 0; k < 26; k++){
x.strokeStyle = 'rgba(40,26,16,' + (0.05 + Math.random() * 0.1) + ')';
x.lineWidth = 0.6 + Math.random() * 1.2;
x.beginPath();
var yy = y0 + 3 + Math.random() * (plank - 8);
x.moveTo(0, yy);
x.bezierCurveTo(s * 0.3, yy + (Math.random() - 0.5) * 4, s * 0.7, yy + (Math.random() - 0.5) * 4, s, yy);
x.stroke();
}
x.fillStyle = 'rgba(26,18,12,0.55)';
x.fillRect(0, y0 + plank - 1, s, 1.5);
}
var tex = new T.CanvasTexture(cv);
tex.wrapS = tex.wrapT = T.RepeatWrapping;
tex.repeat.set(2.2, 2.2);
tex.colorSpace = T.SRGBColorSpace;
tex.anisotropy = 4;
return tex;
}
function rugTexture(){
var s = 512, cv = document.createElement('canvas');
cv.width = cv.height = s;
var x = cv.getContext('2d');
x.fillStyle = '#3B3238';
x.fillRect(0, 0, s, s);
x.strokeStyle = 'rgba(215,196,168,0.22)';
for (var r = 40; r < 250; r += 34){
x.lineWidth = 3;
x.strokeRect(s / 2 - r, s / 2 - r * 0.7, r * 2, r * 1.4);
}
x.strokeStyle = 'rgba(245,165,36,0.16)';
x.lineWidth = 6;
x.strokeRect(18, 18, s - 36, s - 36);
var tex = new T.CanvasTexture(cv);
tex.colorSpace = T.SRGBColorSpace;
tex.anisotropy = 4;
return tex;
}
function posterTexture(){
var w = 384, h = 512, cv = document.createElement('canvas');
cv.width = w; cv.height = h;
var x = cv.getContext('2d');
x.fillStyle = '#1A1F26';
x.fillRect(0, 0, w, h);
x.strokeStyle = '#F5A524';
x.lineWidth = 9;
x.beginPath();
x.arc(w / 2, h * 0.38, 96, 0, Math.PI * 2);
x.stroke();
x.strokeStyle = 'rgba(245,165,36,0.35)';
x.lineWidth = 3;
for (var i = 0; i < 7; i++){
x.beginPath();
x.moveTo(40, 250 + i * 26);
x.lineTo(w - 40, 250 + i * 26);
x.stroke();
}
x.fillStyle = '#C4442F';
x.fillRect(40, 452, 84, 10);
var tex = new T.CanvasTexture(cv);
tex.colorSpace = T.SRGBColorSpace;
return tex;
}
var M = {
floor:   new T.MeshStandardMaterial({ map: woodFloorTexture(), roughness: 0.72, metalness: 0.0 }),
wall:    new T.MeshStandardMaterial({ color: 0x4A4741, roughness: 0.96, metalness: 0.0, side: T.DoubleSide }),
ceil:    new T.MeshStandardMaterial({ color: 0x3B3934, roughness: 0.98, side: T.DoubleSide }),
wood:    new T.MeshStandardMaterial({ color: 0x6B4C36, roughness: 0.62, metalness: 0.02 }),
woodDk:  new T.MeshStandardMaterial({ color: 0x4C3524, roughness: 0.68 }),
sheet:   new T.MeshStandardMaterial({ color: 0x8E949C, roughness: 0.95 }),
duvet:   new T.MeshStandardMaterial({ color: 0x35414F, roughness: 0.96 }),
pillow:  new T.MeshStandardMaterial({ color: 0xC8C4BC, roughness: 0.94 }),
metal:   new T.MeshStandardMaterial({ color: 0x545A62, roughness: 0.36, metalness: 0.9 }),
dark:    new T.MeshStandardMaterial({ color: 0x1B1F24, roughness: 0.55, metalness: 0.35 }),
glass:   new T.MeshStandardMaterial({ color: 0x8FB4D6, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.22 }),
curtain: new T.MeshStandardMaterial({ color: 0x55525A, roughness: 0.98 }),
rug:     new T.MeshStandardMaterial({ map: rugTexture(), roughness: 0.98 }),
poster:  new T.MeshStandardMaterial({ map: posterTexture(), roughness: 0.85 }),
screen:  new T.MeshStandardMaterial({ color: 0x223142, emissive: 0x4E7EA8, emissiveIntensity: 1.5, roughness: 0.28 }),
shade:   new T.MeshStandardMaterial({ color: 0xD9C3A0, emissive: 0xB06A22, emissiveIntensity: 0.7, roughness: 0.85 }),
bulb:    new T.MeshStandardMaterial({ color: 0xFFE0B0, emissive: 0xFFBB66, emissiveIntensity: 3.2 }),
led:     new T.MeshStandardMaterial({ color: 0xF5A524, emissive: 0xF5A524, emissiveIntensity: 1.8 }),
brass:   new T.MeshStandardMaterial({ color: 0x9C7C46, roughness: 0.4, metalness: 0.85 })
};
function add(parent, geo, mat, pos, rot, scl, shadow){
var m = new T.Mesh(geo, mat);
if (pos) m.position.set(pos[0], pos[1], pos[2]);
if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
if (scl) m.scale.set(scl[0], scl[1], scl[2]);
if (shadow === false){
m.castShadow = false; m.receiveShadow = false;
} else {
m.castShadow = true; m.receiveShadow = true;
}
parent.add(m);
return m;
}
var room = new T.Group();
scene.add(room);
add(room, new T.PlaneGeometry(RX * 2, RZ * 2), M.floor, [0, 0, 0], [-Math.PI / 2, 0, 0], null, false);
var ceiling = add(room, new T.PlaneGeometry(RX * 2, RZ * 2), M.ceil, [0, RH, 0], [Math.PI / 2, 0, 0], null, false);
var walls = [];
function makeWall(w, h, pos, rotY, outX, outZ){
var mesh = add(room, new T.PlaneGeometry(w, h), M.wall, pos, [0, rotY, 0], null, false);
mesh.castShadow = false;
mesh.receiveShadow = true;
walls.push({ mesh: mesh, out: new T.Vector3(outX, 0, outZ) });
return mesh;
}
var doorW = 0.92, doorH = 2.05, doorX = -1.42;
var backTotal = RX * 2;
var leftLen = (doorX + doorW / 2) - (-RX);
var rightLen = RX - (doorX + doorW / 2);
makeWall(leftLen, RH, [-RX + leftLen / 2, RH / 2, -RZ], 0, 0, -1);
makeWall(rightLen, RH, [doorX + doorW / 2 + rightLen / 2, RH / 2, -RZ], 0, 0, -1);
makeWall(doorW, RH - doorH, [doorX, doorH + (RH - doorH) / 2, -RZ], 0, 0, -1);
makeWall(RZ * 2, RH, [RX, RH / 2, 0], Math.PI / 2, 1, 0);
var winW = 1.5, winH = 1.15, winY = 1.55, winZ = 0.45;
var lzStart = -RZ, lzEnd = RZ;
var wLeft = (winZ - winW / 2) - lzStart;
var wRight = lzEnd - (winZ + winW / 2);
makeWall(wLeft, RH, [-RX, RH / 2, lzStart + wLeft / 2], Math.PI / 2, -1, 0);
makeWall(wRight, RH, [-RX, RH / 2, winZ + winW / 2 + wRight / 2], Math.PI / 2, -1, 0);
makeWall(winW, RH - (winY + winH / 2), [-RX, (winY + winH / 2) + (RH - winY - winH / 2) / 2, winZ], Math.PI / 2, -1, 0);
makeWall(winW, winY - winH / 2, [-RX, (winY - winH / 2) / 2, winZ], Math.PI / 2, -1, 0);
makeWall(backTotal, RH, [0, RH / 2, RZ], Math.PI, 0, 1);
function skirting(len, pos, rotY){
add(room, new T.BoxGeometry(len, 0.09, 0.03), M.woodDk, pos, [0, rotY, 0]);
}
skirting(backTotal, [0, 0.045, -RZ + 0.016], 0);
skirting(RZ * 2, [RX - 0.016, 0.045, 0], Math.PI / 2);
skirting(RZ * 2, [-RX + 0.016, 0.045, 0], Math.PI / 2);
skirting(backTotal, [0, 0.045, RZ - 0.016], 0);
add(room, new T.BoxGeometry(doorW + 0.12, 0.07, 0.09), M.woodDk, [doorX, doorH + 0.035, -RZ + 0.02]);
add(room, new T.BoxGeometry(0.07, doorH, 0.09), M.woodDk, [doorX - doorW / 2 - 0.03, doorH / 2, -RZ + 0.02]);
add(room, new T.BoxGeometry(0.07, doorH, 0.09), M.woodDk, [doorX + doorW / 2 + 0.03, doorH / 2, -RZ + 0.02]);
var door = add(room, new T.BoxGeometry(doorW - 0.04, doorH - 0.04, 0.045), M.wood, [doorX + 0.20, doorH / 2, -RZ + 0.06], [0, 0.42, 0]);
door.position.set(doorX + doorW / 2 - 0.02, doorH / 2, -RZ + 0.13);
door.rotation.set(0, -0.55, 0);
add(room, new T.CylinderGeometry(0.022, 0.022, 0.10, 10), M.brass, [doorX + doorW / 2 - 0.2, 1.02, -RZ + 0.32], [Math.PI / 2, 0, 0]);
add(room, new T.BoxGeometry(0.05, winH + 0.1, 0.06), M.woodDk, [-RX + 0.04, winY, winZ - winW / 2 - 0.03]);
add(room, new T.BoxGeometry(0.05, winH + 0.1, 0.06), M.woodDk, [-RX + 0.04, winY, winZ + winW / 2 + 0.03]);
add(room, new T.BoxGeometry(0.05, 0.06, winW + 0.12), M.woodDk, [-RX + 0.04, winY + winH / 2 + 0.03, winZ]);
add(room, new T.BoxGeometry(0.05, 0.06, winW + 0.12), M.woodDk, [-RX + 0.04, winY - winH / 2 - 0.03, winZ]);
add(room, new T.BoxGeometry(0.02, winH, 0.035), M.woodDk, [-RX + 0.03, winY, winZ]);
var glass = add(room, new T.PlaneGeometry(winW, winH), M.glass, [-RX + 0.02, winY, winZ], [0, Math.PI / 2, 0], null, false);
glass.castShadow = false;
add(room, new T.BoxGeometry(0.16, 0.05, winW + 0.22), M.woodDk, [-RX + 0.09, winY - winH / 2 - 0.07, winZ]);
add(room, new T.CylinderGeometry(0.014, 0.014, winW + 0.7, 10), M.metal, [-RX + 0.14, winY + winH / 2 + 0.18, winZ], [Math.PI / 2, 0, 0]);
add(room, new T.BoxGeometry(0.05, winH + 0.75, 0.34), M.curtain, [-RX + 0.16, winY + 0.14, winZ - winW / 2 - 0.12], [0, 0, 0.02]);
add(room, new T.BoxGeometry(0.05, winH + 0.75, 0.30), M.curtain, [-RX + 0.16, winY + 0.14, winZ + winW / 2 + 0.12], [0, 0, -0.02]);
add(room, new T.PlaneGeometry(2.5, 1.9), M.rug, [0.2, 0.008, 1.05], [-Math.PI / 2, 0, 0.04], null, false);
add(room, new T.BoxGeometry(0.72, 0.96, 0.02), M.dark, [-0.35, 1.72, -RZ + 0.03]);
add(room, new T.PlaneGeometry(0.68, 0.92), M.poster, [-0.35, 1.72, -RZ + 0.045], [0, 0, 0], null, false);
var ledStrip = add(room, new T.BoxGeometry(1.5, 0.02, 0.02), M.led, [-1.2, 0.16, -RZ + 0.05], null, null, false);
ledStrip.castShadow = false;
var bed = new T.Group();
bed.position.set(1.38, 0, 0.85);
room.add(bed);
add(bed, new T.BoxGeometry(1.42, 0.30, 2.0), M.wood, [0, 0.15, 0]);
add(bed, new T.BoxGeometry(1.36, 0.22, 1.96), M.sheet, [0, 0.41, 0]);
add(bed, new T.BoxGeometry(1.42, 0.72, 0.07), M.woodDk, [0, 0.36, -1.02]);
add(bed, new T.BoxGeometry(1.34, 0.13, 1.30), M.duvet, [0, 0.53, 0.28]);
add(bed, new T.BoxGeometry(1.30, 0.06, 0.34), M.duvet, [0, 0.55, 0.96], [0.05, 0, 0]);
add(bed, new T.BoxGeometry(1.22, 0.05, 0.22), M.duvet, [0, 0.58, 0.70], [-0.04, 0, 0]);
add(bed, new T.BoxGeometry(0.58, 0.13, 0.36), M.pillow, [-0.34, 0.55, -0.72], [0.06, 0.05, 0]);
add(bed, new T.BoxGeometry(0.56, 0.12, 0.34), M.pillow, [0.34, 0.545, -0.70], [0.06, -0.04, 0]);
[[-0.62, -0.92], [0.62, -0.92], [-0.62, 0.92], [0.62, 0.92]].forEach(function(p){
add(bed, new T.BoxGeometry(0.08, 0.14, 0.08), M.woodDk, [p[0], 0.07, p[1]]);
});
var nightStand = new T.Group();
nightStand.position.set(0.50, 0, -1.62);
room.add(nightStand);
add(nightStand, new T.BoxGeometry(0.46, 0.48, 0.42), M.wood, [0, 0.24, 0]);
add(nightStand, new T.BoxGeometry(0.40, 0.075, 0.36), M.woodDk, [0, 0.40, 0.01]);
add(nightStand, new T.CylinderGeometry(0.018, 0.018, 0.05, 8), M.brass, [0, 0.44, 0.15]);
add(nightStand, new T.CylinderGeometry(0.10, 0.11, 0.03, 16), M.metal, [-0.02, 0.51, -0.02]);
add(nightStand, new T.CylinderGeometry(0.012, 0.012, 0.30, 8), M.brass, [-0.02, 0.66, -0.02], [0, 0, 0.12]);
add(nightStand, new T.CylinderGeometry(0.10, 0.055, 0.13, 16, 1, true), M.shade, [-0.055, 0.83, -0.02], [0, 0, 0.1]);
add(nightStand, new T.SphereGeometry(0.035, 10, 8), M.bulb, [-0.06, 0.79, -0.02]);
var desk = new T.Group();
desk.position.set(-1.86, 0, 0.45);
room.add(desk);
add(desk, new T.BoxGeometry(0.78, 0.05, 1.50), M.wood, [0, 0.74, 0]);
[[-0.32, -0.68], [0.32, -0.68], [-0.32, 0.68], [0.32, 0.68]].forEach(function(p){
add(desk, new T.BoxGeometry(0.05, 0.72, 0.05), M.woodDk, [p[0], 0.36, p[1]]);
});
add(desk, new T.BoxGeometry(0.74, 0.14, 0.60), M.woodDk, [0, 0.66, -0.34]);
add(desk, new T.CylinderGeometry(0.16, 0.18, 0.02, 18), M.dark, [0.06, 0.775, -0.10]);
add(desk, new T.BoxGeometry(0.06, 0.24, 0.06), M.dark, [0.06, 0.90, -0.10]);
add(desk, new T.BoxGeometry(0.04, 0.42, 0.72), M.dark, [0.19, 1.12, -0.10]);
var screen = add(desk, new T.PlaneGeometry(0.66, 0.37), M.screen, [0.212, 1.12, -0.10], [0, Math.PI / 2, 0], null, false);
screen.castShadow = false;
add(desk, new T.BoxGeometry(0.16, 0.02, 0.42), M.dark, [0.06, 0.775, 0.30]);
add(desk, new T.BoxGeometry(0.07, 0.02, 0.11), M.dark, [0.05, 0.775, 0.58]);
add(desk, new T.CylinderGeometry(0.035, 0.032, 0.10, 12), M.glass, [0.10, 0.815, 0.68], null, null, false);
add(desk, new T.BoxGeometry(0.20, 0.035, 0.15), M.sheet, [0.02, 0.782, -0.52], [0, 0.1, 0]);
add(desk, new T.BoxGeometry(0.19, 0.03, 0.14), M.duvet, [0.03, 0.815, -0.53], [0, -0.06, 0]);
add(desk, new T.BoxGeometry(0.18, 0.028, 0.13), M.sheet, [0.02, 0.845, -0.52], [0, 0.04, 0]);
add(desk, new T.TorusGeometry(0.075, 0.012, 8, 20, Math.PI), M.dark, [0.0, 0.795, -0.30], [0, 0.4, 0]);
add(desk, new T.CylinderGeometry(0.035, 0.035, 0.02, 12), M.dark, [-0.072, 0.78, -0.30], [0, 0, Math.PI / 2]);
add(desk, new T.CylinderGeometry(0.035, 0.035, 0.02, 12), M.dark, [0.072, 0.78, -0.30], [0, 0, Math.PI / 2]);
var chair = new T.Group();
chair.position.set(-1.18, 0, 0.48);
room.add(chair);
add(chair, new T.CylinderGeometry(0.24, 0.26, 0.05, 16), M.dark, [0, 0.06, 0]);
add(chair, new T.CylinderGeometry(0.035, 0.035, 0.40, 10), M.metal, [0, 0.28, 0]);
add(chair, new T.BoxGeometry(0.46, 0.07, 0.44), M.dark, [0, 0.50, 0]);
add(chair, new T.BoxGeometry(0.44, 0.50, 0.06), M.dark, [-0.20, 0.78, 0], [0, 0, 0.14]);
for (var ci = 0; ci < 5; ci++){
var ang = (ci / 5) * Math.PI * 2;
add(chair, new T.BoxGeometry(0.24, 0.03, 0.05), M.metal, [Math.cos(ang) * 0.13, 0.03, Math.sin(ang) * 0.13], [0, -ang, 0]);
}
var wardrobe = new T.Group();
wardrobe.position.set(2.03, 0, -1.45);
room.add(wardrobe);
add(wardrobe, new T.BoxGeometry(0.52, 2.05, 1.05), M.wood, [0, 1.025, 0]);
add(wardrobe, new T.BoxGeometry(0.03, 1.95, 0.50), M.woodDk, [-0.26, 1.02, -0.26]);
add(wardrobe, new T.BoxGeometry(0.03, 1.95, 0.50), M.woodDk, [-0.26, 1.02, 0.26]);
add(wardrobe, new T.CylinderGeometry(0.011, 0.011, 0.16, 8), M.brass, [-0.29, 1.02, -0.05], [Math.PI / 2, 0, 0]);
add(wardrobe, new T.CylinderGeometry(0.011, 0.011, 0.16, 8), M.brass, [-0.29, 1.02, 0.05], [Math.PI / 2, 0, 0]);
var casingMat = new T.MeshStandardMaterial({ color: 0xB08A45, roughness: 0.32, metalness: 0.95 });
var casings = [
[0.55, 1.35], [0.72, 1.12], [0.30, 1.62], [1.05, 1.48], [0.18, 1.30],
[-0.25, 1.20], [0.42, 0.95], [0.88, 1.70], [0.12, 1.78], [-0.55, 1.45],
[0.62, 1.82], [1.22, 1.30]
];
casings.forEach(function(p, i){
add(room, new T.CylinderGeometry(0.011, 0.011, 0.032, 8), casingMat,
[p[0], 0.016, p[1]], [Math.PI / 2, i * 0.7, 0], null, false);
});
add(room, new T.BoxGeometry(0.55, 0.05, 0.42), M.duvet, [-0.75, 0.03, -0.35], [0.02, 0.5, 0.03]);
var CM = {
hoodie:   new T.MeshStandardMaterial({ color: 0xEDEFF2, roughness: 0.94, metalness: 0.0 }),
hoodieSh: new T.MeshStandardMaterial({ color: 0xDFE3E8, roughness: 0.94, metalness: 0.0 }),
pants:    new T.MeshStandardMaterial({ color: 0x3A424B, roughness: 0.93, metalness: 0.02 }),
boot:     new T.MeshStandardMaterial({ color: 0x22262B, roughness: 0.78, metalness: 0.03 }),
strap:    new T.MeshStandardMaterial({ color: 0x171A1E, roughness: 0.7,  metalness: 0.1 }),
hard:     new T.MeshStandardMaterial({ color: 0x2B3037, roughness: 0.45, metalness: 0.85 }),
glove:    new T.MeshStandardMaterial({ color: 0x2A2E33, roughness: 0.66, metalness: 0.04 }),
skin:     new T.MeshStandardMaterial({ color: 0xD2A183, roughness: 0.6,  metalness: 0.0 }),
hair:     new T.MeshStandardMaterial({ color: 0x1E1B19, roughness: 0.88, metalness: 0.0 }),
eye:      new T.MeshStandardMaterial({ color: 0x241F1C, roughness: 0.35 }),
mint:     new T.MeshStandardMaterial({ color: 0x63E8DC, emissive: 0x23B5A8, emissiveIntensity: 2.2, roughness: 0.2, metalness: 0.15 }),
coat:     new T.MeshStandardMaterial({ color: 0x6A2338, roughness: 0.87, metalness: 0.02 }),
coatLow:  new T.MeshStandardMaterial({ color: 0x571D2E, roughness: 0.92, metalness: 0.02 }),
vest:     new T.MeshStandardMaterial({ color: 0x212730, roughness: 0.93, metalness: 0.03 }),
armor:    new T.MeshStandardMaterial({ color: 0x3E454E, roughness: 0.42, metalness: 0.92 }),
mask:     new T.MeshStandardMaterial({ color: 0x2C323A, roughness: 0.5,  metalness: 0.62 }),
gold:     new T.MeshStandardMaterial({ color: 0xB27C24, roughness: 0.33, metalness: 0.94, emissive: 0x2A1700, emissiveIntensity: 0.7 }),
amber:    new T.MeshStandardMaterial({ color: 0xFFBF52, emissive: 0xF5A524, emissiveIntensity: 2.4, roughness: 0.22, metalness: 0.1 }),
gun:      new T.MeshStandardMaterial({ color: 0x262B31, roughness: 0.38, metalness: 0.93 }),
gunDark:  new T.MeshStandardMaterial({ color: 0x191D22, roughness: 0.55, metalness: 0.7 })
};
function buildLuo(){
var g = new T.Group();
var LEG = 0.112;
[-1, 1].forEach(function(s){
var x = s * LEG;
add(g, new T.BoxGeometry(0.112, 0.056, 0.262), CM.boot, [x, 0.028, 0.028]);
add(g, new T.BoxGeometry(0.106, 0.048, 0.095), CM.boot, [x, 0.074, 0.168]);
add(g, new T.CylinderGeometry(0.073, 0.068, 0.185, 12), CM.boot, [x, 0.155, 0.004]);
add(g, new T.CapsuleGeometry(0.059, 0.175, 4, 10), CM.pants, [x, 0.352, 0]);
add(g, new T.CapsuleGeometry(0.077, 0.215, 4, 12), CM.pants, [x, 0.715, 0]);
add(g, new T.BoxGeometry(0.028, 0.115, 0.095), CM.pants, [x + s * 0.072, 0.735, 0.008]);
add(g, new T.BoxGeometry(0.10, 0.085, 0.075), CM.pants, [x, 0.49, 0.052], [0.12, 0, 0]);
});
add(g, new T.BoxGeometry(0.30, 0.16, 0.225), CM.pants, [0, 0.985, 0]);
add(g, new T.BoxGeometry(0.315, 0.042, 0.24), CM.strap, [0, 1.038, 0]);
add(g, new T.BoxGeometry(0.40, 0.22, 0.265), CM.hoodie, [0, 1.11, 0]);
add(g, new T.BoxGeometry(0.425, 0.30, 0.285), CM.hoodie, [0, 1.30, 0]);
add(g, new T.BoxGeometry(0.392, 0.055, 0.258), CM.hoodieSh, [0, 1.0, 0]);
add(g, new T.BoxGeometry(0.245, 0.105, 0.028), CM.hoodieSh, [0, 1.045, 0.142]);
add(g, new T.SphereGeometry(0.155, 14, 10), CM.hoodie, [0, 1.415, -0.15], [0, 0, 0], [1.12, 0.72, 0.85]);
add(g, new T.BoxGeometry(0.43, 0.045, 0.032), CM.strap, [0, 1.26, 0.142]);
add(g, new T.BoxGeometry(0.042, 0.29, 0.028), CM.strap, [-0.125, 1.32, 0.145]);
add(g, new T.BoxGeometry(0.042, 0.29, 0.028), CM.strap, [ 0.125, 1.32, 0.145]);
add(g, new T.BoxGeometry(0.085, 0.09, 0.048), CM.strap, [-0.13, 1.175, 0.155]);
add(g, new T.BoxGeometry(0.062, 0.11, 0.055), CM.strap, [0.175, 0.995, 0.055]);
[-1, 1].forEach(function(s){
var x = s * 0.235;
add(g, new T.SphereGeometry(0.082, 12, 9), CM.hoodie, [x, 1.375, 0], [0, 0, 0], [1, 0.92, 0.96]);
add(g, new T.CapsuleGeometry(0.072, 0.175, 4, 9), CM.hoodie, [x + s * 0.012, 1.21, 0], [0, 0, s * 0.05]);
add(g, new T.CapsuleGeometry(0.064, 0.155, 4, 9), CM.hoodie, [x + s * 0.018, 0.985, 0.006], [0, 0, s * 0.03]);
add(g, new T.CylinderGeometry(0.062, 0.056, 0.055, 12), CM.hoodieSh, [x + s * 0.02, 0.875, 0.008]);
add(g, new T.BoxGeometry(0.072, 0.085, 0.078), CM.glove, [x + s * 0.022, 0.805, 0.01], [0.1, 0, 0]);
});
add(g, new T.CylinderGeometry(0.052, 0.058, 0.10, 10), CM.skin, [0, 1.465, 0]);
var head = new T.Group();
head.position.set(0, 1.62, 0);
g.add(head);
add(head, new T.SphereGeometry(0.098, 18, 14), CM.skin, [0, 0, 0], [0, 0, 0], [1, 1.1, 1.02]);
add(head, new T.BoxGeometry(0.031, 0.007, 0.008), CM.hair, [-0.038, 0.034, 0.087], [0, 0, -0.06]);
add(head, new T.BoxGeometry(0.031, 0.007, 0.008), CM.hair, [ 0.038, 0.034, 0.087], [0, 0,  0.06]);
add(head, new T.BoxGeometry(0.019, 0.010, 0.008), CM.eye, [-0.037, 0.014, 0.091]);
add(head, new T.BoxGeometry(0.019, 0.010, 0.008), CM.eye, [ 0.037, 0.014, 0.091]);
add(head, new T.BoxGeometry(0.021, 0.032, 0.022), CM.skin, [0, -0.004, 0.096], [0.1, 0, 0]);
add(head, new T.BoxGeometry(0.036, 0.008, 0.008), CM.eye, [0, -0.052, 0.088]);
add(head, new T.SphereGeometry(0.101, 16, 11, 0, Math.PI * 2, 0, 1.35), CM.hair, [0, 0.006, -0.004], [0, 0, 0], [1, 1.06, 1.0]);
for (var i = 0; i < 22; i++){
var yN = 1 - (i / 21) * 1.42;
if (yN < 0.12) continue;
var rr = Math.sqrt(Math.max(0, 1 - yN * yN));
var a = i * 2.39996;
add(head, new T.SphereGeometry(0.03, 7, 5), CM.hair,
[Math.cos(a) * rr * 0.096, yN * 0.104 + 0.008, Math.sin(a) * rr * 0.094]);
}
add(head, new T.BoxGeometry(0.205, 0.05, 0.028), CM.strap, [0, 0.05, 0.082], [-0.1, 0, 0]);
add(head, new T.BoxGeometry(0.178, 0.034, 0.016), CM.mint, [0, 0.052, 0.1], [-0.1, 0, 0]);
add(head, new T.CylinderGeometry(0.031, 0.031, 0.016, 12), CM.strap, [0.104, -0.006, 0.004], [0, 0, Math.PI / 2]);
var gun = new T.Group();
gun.position.set(0.288, 0.815, 0.10);
gun.rotation.set(-0.42, 0.10, -0.08);
add(gun, new T.BoxGeometry(0.088, 0.088, 0.215), CM.gun, [0, 0, 0]);
add(gun, new T.BoxGeometry(0.072, 0.07, 0.155), CM.gunDark, [0, 0.002, 0.17]);
add(gun, new T.CylinderGeometry(0.011, 0.011, 0.175, 9), CM.gun, [0, 0.008, 0.32], [Math.PI / 2, 0, 0]);
add(gun, new T.BoxGeometry(0.03, 0.055, 0.145), CM.gunDark, [0, -0.004, -0.16]);
add(gun, new T.BoxGeometry(0.036, 0.135, 0.05), CM.gunDark, [0, -0.088, 0.042], [0.12, 0, 0]);
add(gun, new T.BoxGeometry(0.038, 0.10, 0.046), CM.gunDark, [0, -0.082, -0.055], [0.3, 0, 0]);
add(gun, new T.BoxGeometry(0.032, 0.028, 0.10), CM.gunDark, [0, 0.058, 0.04]);
g.add(gun);
return g;
}
function buildWen(){
var g = new T.Group();
var LEG = 0.115;
[-1, 1].forEach(function(s){
var x = s * LEG;
add(g, new T.BoxGeometry(0.118, 0.058, 0.275), CM.boot, [x, 0.029, 0.03]);
add(g, new T.BoxGeometry(0.112, 0.05, 0.10), CM.boot, [x, 0.078, 0.175]);
add(g, new T.CylinderGeometry(0.079, 0.071, 0.20, 12), CM.boot, [x, 0.16, 0.005]);
add(g, new T.CapsuleGeometry(0.062, 0.19, 4, 10), CM.pants, [x, 0.365, 0]);
add(g, new T.BoxGeometry(0.108, 0.10, 0.078), CM.armor, [x, 0.505, 0.062], [0.14, 0, 0]);
add(g, new T.CapsuleGeometry(0.079, 0.23, 4, 12), CM.pants, [x, 0.745, 0]);
});
add(g, new T.BoxGeometry(0.315, 0.17, 0.235), CM.pants, [0, 1.0, 0]);
add(g, new T.BoxGeometry(0.33, 0.048, 0.25), CM.strap, [0, 1.055, 0]);
add(g, new T.BoxGeometry(0.345, 0.30, 0.225), CM.vest, [0, 1.235, 0]);
add(g, new T.BoxGeometry(0.30, 0.15, 0.05), CM.armor, [0, 1.335, 0.115], [0.06, 0, 0]);
for (var i = -2; i <= 2; i++){
add(g, new T.BoxGeometry(0.036, 0.072, 0.028), CM.armor, [i * 0.048, 1.175, 0.126]);
}
add(g, new T.BoxGeometry(0.40, 0.048, 0.026), CM.strap, [0, 1.335, 0.135], [0, 0, 0.52]);
add(g, new T.BoxGeometry(0.455, 0.565, 0.05), CM.coat, [0, 1.20, -0.137]);
add(g, new T.BoxGeometry(0.048, 0.555, 0.255), CM.coat, [-0.225, 1.195, -0.012]);
add(g, new T.BoxGeometry(0.048, 0.555, 0.255), CM.coat, [ 0.225, 1.195, -0.012]);
add(g, new T.BoxGeometry(0.132, 0.575, 0.042), CM.coat, [-0.163, 1.185, 0.123], [0, -0.16, 0]);
add(g, new T.BoxGeometry(0.132, 0.575, 0.042), CM.coat, [ 0.163, 1.185, 0.123], [0,  0.16, 0]);
add(g, new T.BoxGeometry(0.275, 0.145, 0.045), CM.coat, [0, 1.505, -0.105], [0.16, 0, 0]);
add(g, new T.BoxGeometry(0.010, 0.50, 0.006), CM.gold, [-0.104, 1.185, 0.148]);
add(g, new T.BoxGeometry(0.010, 0.50, 0.006), CM.gold, [ 0.104, 1.185, 0.148]);
add(g, new T.BoxGeometry(0.222, 0.575, 0.048), CM.coatLow, [-0.115, 0.715, -0.148], [0.045, 0, 0.02]);
add(g, new T.BoxGeometry(0.222, 0.575, 0.048), CM.coatLow, [ 0.115, 0.715, -0.148], [0.045, 0, -0.02]);
add(g, new T.BoxGeometry(0.155, 0.575, 0.044), CM.coatLow, [-0.158, 0.72, 0.118], [-0.02, -0.10, 0.02]);
add(g, new T.BoxGeometry(0.155, 0.575, 0.044), CM.coatLow, [ 0.158, 0.72, 0.118], [-0.02,  0.10, -0.02]);
add(g, new T.BoxGeometry(0.046, 0.575, 0.238), CM.coatLow, [-0.232, 0.72, -0.004]);
add(g, new T.BoxGeometry(0.046, 0.575, 0.238), CM.coatLow, [ 0.232, 0.72, -0.004]);
[-1, 1].forEach(function(s){
var x = s * 0.249;
add(g, new T.SphereGeometry(0.078, 12, 9), CM.coat, [s * 0.212, 1.375, 0], [0, 0, 0], [1, 0.9, 0.95]);
add(g, new T.CylinderGeometry(0.098, 0.098, 0.042, 8), CM.armor, [s * 0.238, 1.378, 0], [0, 0, Math.PI / 2]);
add(g, new T.CylinderGeometry(0.046, 0.046, 0.046, 8), CM.gold, [s * 0.25, 1.378, 0], [0, 0, Math.PI / 2]);
add(g, new T.CapsuleGeometry(0.057, 0.185, 4, 9), CM.coat, [x, 1.205, 0], [0, 0, s * 0.03]);
add(g, new T.CylinderGeometry(0.060, 0.060, 0.014, 12), CM.gold, [x + s * 0.004, 1.075, 0]);
add(g, new T.CapsuleGeometry(0.051, 0.165, 4, 9), CM.coat, [x + s * 0.006, 0.945, 0.008], [0, 0, s * 0.02]);
add(g, new T.BoxGeometry(0.076, 0.105, 0.082), CM.glove, [x + s * 0.008, 0.762, 0.012], [0.1, 0, 0]);
});
add(g, new T.CylinderGeometry(0.058, 0.062, 0.10, 10), CM.vest, [0, 1.455, 0]);
add(g, new T.SphereGeometry(0.104, 18, 13), CM.mask, [0, 1.605, 0], [0, 0, 0], [1, 1.09, 1.02]);
add(g, new T.BoxGeometry(0.152, 0.088, 0.132), CM.mask, [0, 1.556, 0.028]);
add(g, new T.BoxGeometry(0.176, 0.031, 0.022), CM.amber, [0, 1.632, 0.099]);
add(g, new T.SphereGeometry(0.107, 16, 11, 0, Math.PI * 2, 0, 1.02), CM.hair, [0, 1.6, -0.012], [0, 0, 0], [1, 1.06, 0.99]);
var gun = new T.Group();
gun.position.set(0.305, 0.775, 0.085);
gun.rotation.set(-0.30, 0.10, -0.10);
[-0.034, 0, 0.034].forEach(function(ox){
add(gun, new T.CylinderGeometry(0.0155, 0.0155, 0.40, 9), CM.gun, [ox, 0.034, 0.06], [Math.PI / 2, 0, 0]);
});
add(gun, new T.BoxGeometry(0.112, 0.058, 0.105), CM.gunDark, [0, 0.034, 0.145]);
add(gun, new T.BoxGeometry(0.104, 0.088, 0.165), CM.gun, [0, 0, -0.055]);
add(gun, new T.BoxGeometry(0.046, 0.125, 0.052), CM.gunDark, [0, -0.088, -0.062], [0.26, 0, 0]);
add(gun, new T.BoxGeometry(0.058, 0.092, 0.175), CM.gun, [0, -0.012, -0.222], [-0.07, 0, 0]);
add(gun, new T.BoxGeometry(0.012, 0.012, 0.13), CM.gold, [0, 0.07, 0.06]);
g.add(gun);
return g;
}
var luo = buildLuo();
luo.position.set(-0.95, 0, 1.50);
luo.rotation.y = Math.PI - 0.16;
room.add(luo);
var wen = buildWen();
wen.position.set(-1.36, 0, -1.62);
wen.rotation.y = 0.18;
room.add(wen);
function makeNameSprite(text, colorHex){
var W = 640, H = 160;
var cv = document.createElement('canvas');
cv.width = W; cv.height = H;
var x = cv.getContext('2d');
x.clearRect(0, 0, W, H);
var px = 10, py = 30, pw = W - 20, ph = H - 60, r = 12;
x.beginPath();
x.moveTo(px + r, py);
x.lineTo(px + pw - r, py); x.quadraticCurveTo(px + pw, py, px + pw, py + r);
x.lineTo(px + pw, py + ph - r); x.quadraticCurveTo(px + pw, py + ph, px + pw - r, py + ph);
x.lineTo(px + r, py + ph); x.quadraticCurveTo(px, py + ph, px, py + ph - r);
x.lineTo(px, py + r); x.quadraticCurveTo(px, py, px + r, py);
x.closePath();
x.fillStyle = 'rgba(8,11,15,0.84)';
x.fill();
x.strokeStyle = colorHex;
x.lineWidth = 3;
x.stroke();
x.fillStyle = colorHex;
x.fillRect(px + 18, py + ph / 2 - 12, 24, 24);
x.font = '600 58px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
x.textAlign = 'center';
x.textBaseline = 'middle';
x.fillStyle = '#EAF0F6';
x.fillText(text, W / 2 + 18, H / 2 + 2);
var tex = new T.CanvasTexture(cv);
tex.colorSpace = T.SRGBColorSpace;
tex.minFilter = T.LinearFilter;
var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
sp.scale.set(0.74, 0.185, 1);
return sp;
}
var luoTag = makeNameSprite('罗存包', '#2FD3C4');
luoTag.position.set(luo.position.x, 1.98, luo.position.z);
room.add(luoTag);
var wenTag = makeNameSprite('文敬翔', '#F5A524');
wenTag.position.set(wen.position.x, 2.04, wen.position.z);
room.add(wenTag);
function makeBubble(text, colorHex){
var W = 640, H = 300;
var cv = document.createElement('canvas');
cv.width = W; cv.height = H;
var x = cv.getContext('2d');
var bx = 28, by = 26, bw = W - 56, bh = 198, r = 26;
var tailX = W / 2;
x.beginPath();
x.moveTo(bx + r, by);
x.lineTo(bx + bw - r, by);
x.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
x.lineTo(bx + bw, by + bh - r);
x.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
x.lineTo(tailX + 22, by + bh);
x.lineTo(tailX, by + bh + 46);
x.lineTo(tailX - 22, by + bh);
x.lineTo(bx + r, by + bh);
x.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
x.lineTo(bx, by + r);
x.quadraticCurveTo(bx, by, bx + r, by);
x.closePath();
x.fillStyle = 'rgba(10,13,17,0.9)';
x.fill();
x.strokeStyle = colorHex;
x.lineWidth = 4;
x.stroke();
x.font = '600 78px "Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
x.textAlign = 'center';
x.textBaseline = 'middle';
x.fillStyle = '#F4F8FC';
x.fillText(text, W / 2, by + bh / 2 + 2);
var tex = new T.CanvasTexture(cv);
tex.colorSpace = T.SRGBColorSpace;
tex.minFilter = T.LinearFilter;
var sp = new T.Sprite(new T.SpriteMaterial({
map: tex, transparent: true, opacity: 0, depthWrite: false
}));
sp.scale.set(0.98, 0.459, 1);
sp.visible = false;
return sp;
}
var luoBubble = makeBubble('宝宝来了', '#2FD3C4');
luoBubble.position.set(luo.position.x, 2.40, luo.position.z);
room.add(luoBubble);
var wenBubble = makeBubble('来击剑吧', '#F5A524');
wenBubble.position.set(wen.position.x, 2.46, wen.position.z);
room.add(wenBubble);
var bubbleAnims = [
{ sp: luoBubble, base: [0.98, 0.459], delay: 700 },
{ sp: wenBubble, base: [0.98, 0.459], delay: 1900 }
];
bubbleAnims.forEach(function(b){
setTimeout(function(){ b.sp.visible = true; }, b.delay);
});
var START_LUO = new T.Vector3(-0.95, 0, 1.50);
var START_WEN = new T.Vector3(-1.36, 0, -1.62);
var MID_LUO   = new T.Vector3(0.72, 0, 1.34);
var MID_WEN   = new T.Vector3(0.56, 0, 0.12);
var END_LUO   = new T.Vector3(1.42, 0.68, 1.72);   // 在下：仰躺，脚在床尾，头朝床头（-z）
var END_WEN   = new T.Vector3(1.24, 0.98, 1.78);   // 在上：压在罗存包身上，同向，头也朝床头
var fightStart = null;
setTimeout(function(){ fightStart = performance.now(); }, 3700);
function clamp01(v){ return v < 0 ? 0 : (v > 1 ? 1 : v); }
function lerp(a, b, t){ return a + (b - a) * t; }
function easeInOut(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
var hemi = new T.HemisphereLight(0x33404F, 0x120E0C, 0.42);
scene.add(hemi);
var topLight = new T.DirectionalLight(0xFFF0DC, 1.5);
topLight.position.set(0.9, 3.4, 1.1);
topLight.target.position.set(0, 0.4, 0);
topLight.castShadow = true;
topLight.shadow.mapSize.set(1024, 1024);
topLight.shadow.camera.near = 0.4;
topLight.shadow.camera.far = 9;
topLight.shadow.camera.left = -3.2;
topLight.shadow.camera.right = 3.2;
topLight.shadow.camera.top = 3.2;
topLight.shadow.camera.bottom = -3.2;
topLight.shadow.bias = -0.0011;
topLight.shadow.normalBias = 0.02;
scene.add(topLight, topLight.target);
add(room, new T.CylinderGeometry(0.26, 0.30, 0.10, 20), M.sheet, [0, RH - 0.05, 0], null, null, false);
var moon = new T.DirectionalLight(0x9FB8E8, 0.95);
moon.position.set(-5.2, 3.0, 1.4);
moon.target.position.set(0.4, 0.6, -0.2);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.near = 0.5;
moon.shadow.camera.far = 14;
moon.shadow.camera.left = -3.6;
moon.shadow.camera.right = 3.6;
moon.shadow.camera.top = 3.6;
moon.shadow.camera.bottom = -3.6;
moon.shadow.bias = -0.0011;
moon.shadow.normalBias = 0.02;
scene.add(moon, moon.target);
var lampLight = new T.PointLight(0xFFB264, 2.2, 3.4, 2.0);
lampLight.position.set(0.44, 0.83, -1.64);
scene.add(lampLight);
var screenLight = new T.PointLight(0x6FA8FF, 1.5, 2.8, 2.0);
screenLight.position.set(-1.62, 1.12, 0.35);
scene.add(screenLight);
var stripLight = new T.PointLight(0xF5A524, 0.7, 2.0, 2.0);
stripLight.position.set(-1.2, 0.18, -2.0);
scene.add(stripLight);
var tac = new T.Group();
scene.add(tac);
function ring(x, z, r, color){
var m = new T.Mesh(
new T.RingGeometry(r * 0.82, r, 40),
new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })
);
m.rotation.x = -Math.PI / 2;
m.position.set(x, 0.02, z);
tac.add(m);
return m;
}
ring(1.38, 0.85, 0.52, 0xF5A524);
ring(-1.60, 0.45, 0.46, 0xF5A524);
ring(1.85, -1.45, 0.40, 0xF5A524);
ring(-0.95, 1.55, 0.34, 0x2FD3C4);
var entry = ring(-1.42, -1.72, 0.40, 0xD9483B);
entry.material.opacity = 0.55;
tac.visible = false;
var mode = 'doll';
var curTheta = 0.95, curPhi = 0.82, curDist = 9.4, curFov = 30, curTY = 1.0;
var tgtTheta = 0.48, tgtPhi = 0.98, tgtDist = 7.2, tgtFov = 34, tgtTY = 1.0;
var LIMIT = { doll: { phi: [0.5, 1.16], dist: [4.2, 10.5], fov: [26, 44], ty: 0.8 },
inside: { phi: [1.30, 1.50], dist: [0.9, 1.6], fov: [58, 70], ty: 1.45 } };
var night = false;
var autoOrbit = false;
var vFovBoost = 1, vDistPull = 1;   // 竖屏时把机位拉远、视野放宽，保证整间房进画面
function setMode(m){
mode = m;
var L = LIMIT[m];
tgtPhi = m === 'inside' ? 1.42 : 0.98;
tgtDist = m === 'inside' ? 1.25 : 7.2;
tgtFov = m === 'inside' ? 64 : 34;
tgtTY = L.ty;
document.getElementById('vDoll').setAttribute('aria-pressed', m === 'doll' ? 'true' : 'false');
document.getElementById('vInside').setAttribute('aria-pressed', m === 'inside' ? 'true' : 'false');
}
var pointers = new Map();
var dragX = 0, dragY = 0, dragging = false, pinchPrev = 0;
function fadeHint(){
var h = document.getElementById('hint');
if (h) h.classList.add('fade');
}
function pinchDistance(){
var arr = Array.from(pointers.values());
if (arr.length < 2) return 0;
var dx = arr[0].x - arr[1].x, dy = arr[0].y - arr[1].y;
return Math.sqrt(dx * dx + dy * dy);
}
canvas.addEventListener('pointerdown', function(e){
canvas.setPointerCapture(e.pointerId);
pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
dragging = true;
canvas.classList.add('dragging');
dragX = e.clientX; dragY = e.clientY;
if (pointers.size === 2) pinchPrev = pinchDistance();
fadeHint();
});
canvas.addEventListener('pointermove', function(e){
if (!pointers.has(e.pointerId)) return;
pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
var L = LIMIT[mode];
if (pointers.size >= 2){
var d = pinchDistance();
if (pinchPrev > 0 && d > 0) tgtDist = Math.min(L.dist[1], Math.max(L.dist[0], tgtDist * (pinchPrev / d)));
pinchPrev = d;
return;
}
var dx = e.clientX - dragX, dy = e.clientY - dragY;
dragX = e.clientX; dragY = e.clientY;
tgtTheta -= dx * 0.007;
tgtPhi = Math.min(L.phi[1], Math.max(L.phi[0], tgtPhi - dy * 0.0035));
});
function endPointer(e){
pointers.delete(e.pointerId);
if (pointers.size < 2) pinchPrev = 0;
if (pointers.size === 0){ dragging = false; canvas.classList.remove('dragging'); }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', function(e){ if (pointers.size === 1) endPointer(e); });
canvas.addEventListener('wheel', function(e){
e.preventDefault();
var L = LIMIT[mode];
tgtDist = Math.min(L.dist[1], Math.max(L.dist[0], tgtDist * (1 + e.deltaY * 0.0012)));
fadeHint();
}, { passive: false });
document.getElementById('vDoll').addEventListener('click', function(){ setMode('doll'); });
document.getElementById('vInside').addEventListener('click', function(){ setMode('inside'); });
var nightBtn = document.getElementById('vNight');
nightBtn.addEventListener('click', function(){
night = !night;
nightBtn.setAttribute('aria-pressed', night ? 'true' : 'false');
});
var tacBtn = document.getElementById('vTac');
tacBtn.addEventListener('click', function(){
tac.visible = !tac.visible;
tacBtn.setAttribute('aria-pressed', tac.visible ? 'true' : 'false');
});
function resize(){
var w = stage.clientWidth, h = stage.clientHeight;
if (!w || !h) return;
var ar = w / h;
var narrow = 1 / Math.max(ar, 0.42);          // 竖屏越窄，值越大
vFovBoost  = ar < 1 ? Math.min(1.86, Math.pow(narrow, 0.72)) : 1;
vDistPull  = ar < 1 ? Math.min(1.62, Math.pow(narrow, 0.42)) : 1;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 720 ? 1.75 : 2));
renderer.setSize(w, h, false);
cam.aspect = ar;
cam.fov = curFov * vFovBoost;
cam.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', function(){ setTimeout(resize, 260); });
resize();
var panelEl = document.getElementById('panel');
var panelHead = document.getElementById('panelHead');
function togglePanel(){
if (!window.matchMedia('(max-width: 760px)').matches) return;
var open = panelEl.classList.toggle('open');
panelHead.setAttribute('aria-expanded', open ? 'true' : 'false');
resize();
}
panelHead.addEventListener('click', togglePanel);
panelHead.addEventListener('keydown', function(e){
if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); togglePanel(); }
});
if (window.matchMedia('(hover: none)').matches){
var hintEl = document.getElementById('hint');
if (hintEl) hintEl.textContent = '单指旋转 · 双指缩放';
}
var clock = new T.Clock();
var running = true;
var lightMix = 0;   // 0 = 开灯，1 = 夜间
function frame(){
if (!running) return;
requestAnimationFrame(frame);
var dt = Math.min(clock.getDelta(), 0.05);
if (autoOrbit && !dragging) tgtTheta += dt * 0.28;
var k = 1 - Math.pow(0.0025, dt);
curTheta += (tgtTheta - curTheta) * k;
curPhi   += (tgtPhi   - curPhi)   * k;
curDist  += (tgtDist  - curDist)  * k;
curFov   += (tgtFov   - curFov)   * k;
curTY    += (tgtTY    - curTY)    * k;
var wantFov = curFov * vFovBoost;
if (Math.abs(cam.fov - wantFov) > 0.01){
cam.fov = wantFov;
cam.updateProjectionMatrix();
}
var target = night ? 1 : 0;
lightMix += (target - lightMix) * (1 - Math.pow(0.02, dt));
topLight.intensity = 1.5 * (1 - lightMix * 0.94);
hemi.intensity = 0.42 * (1 - lightMix * 0.55);
moon.intensity = 0.95 + lightMix * 1.25;
lampLight.intensity = 2.2 * (1 - lightMix * 0.15);
screenLight.intensity = 1.5 + lightMix * 0.55;
stripLight.intensity = 0.7 + lightMix * 0.9;
M.screen.emissiveIntensity = 1.5 + lightMix * 0.9;
M.led.emissiveIntensity = 1.8 + lightMix * 1.3;
var dirX = Math.sin(curTheta), dirZ = Math.cos(curTheta);
var insideMode = (mode === 'inside');
for (var i = 0; i < walls.length; i++){
var w = walls[i];
var facing = w.out.x * dirX + w.out.z * dirZ;   // >0 说明墙在相机这一侧
w.mesh.visible = insideMode ? true : (facing < 0.12);
}
ceiling.visible = insideMode ? true : false;
var targetPos = new T.Vector3(0, curTY, 0);
var sp = Math.sin(curPhi), cp = Math.cos(curPhi);
var camD = curDist * vDistPull;
cam.position.set(
targetPos.x + camD * sp * Math.sin(curTheta),
targetPos.y + camD * cp,
targetPos.z + camD * sp * Math.cos(curTheta)
);
cam.lookAt(targetPos);
if (tac.visible){
var pulse = 0.55 + 0.3 * (0.5 + 0.5 * Math.sin(performance.now() * 0.0022));
for (var j = 0; j < tac.children.length; j++){
tac.children[j].material.opacity = pulse;
}
}
luoTag.position.set(luo.position.x, 1.98, luo.position.z);
wenTag.position.set(wen.position.x, 2.04, wen.position.z);
luoBubble.position.set(luo.position.x, 2.40, luo.position.z);
wenBubble.position.set(wen.position.x, 2.46, wen.position.z);
if (fightStart !== null){
var ft = (performance.now() - fightStart) / 1000;
var eA = easeInOut(clamp01(ft / 1.15));
luo.position.lerpVectors(START_LUO, MID_LUO, eA);
wen.position.lerpVectors(START_WEN, MID_WEN, eA);
if (ft > 1.15){
var rawB = clamp01((ft - 1.15) / 0.85);
var eB = easeInOut(rawB);
luo.position.x = lerp(MID_LUO.x, END_LUO.x, eB);
luo.position.z = lerp(MID_LUO.z, END_LUO.z, eB);
luo.position.y = lerp(0, END_LUO.y, Math.pow(rawB, 0.72));
luo.rotation.x = -1.52 * eB;
luo.rotation.y = lerp(Math.PI - 0.16, -0.16, eB);   // 扭身仰倒，头朝床头
var yW = Math.pow(rawB, 0.5);
wen.position.x = lerp(MID_WEN.x, END_WEN.x, eB);
wen.position.z = lerp(MID_WEN.z, END_WEN.z, eB);
wen.position.y = lerp(0, END_WEN.y + 0.12, yW) - 0.12 * easeInOut(clamp01((rawB - 0.55) / 0.45));
wen.rotation.x = -1.40 * eB;
}
if (ft > 2.0){
var tc = ft - 2.0;
var decay = Math.exp(-tc * 0.8);
var w1 = Math.sin(tc * 10.5) * decay;
var w2 = Math.sin(tc * 8.1 + 1.3) * decay;
luo.rotation.z = w1 * 0.07;
luo.position.x = END_LUO.x + w1 * 0.025;
luo.position.y = END_LUO.y + Math.abs(w1) * 0.012;
wen.rotation.z = w2 * 0.20;
wen.rotation.x = -1.40 + w2 * 0.09;
wen.position.x = END_WEN.x + w2 * 0.06;
wen.position.z = END_WEN.z + w1 * 0.05;
wen.position.y = END_WEN.y + Math.abs(w2) * 0.035;
}
if (ft > 0.1){
var fo = Math.pow(0.012, dt);
luoBubble.material.opacity *= fo;
wenBubble.material.opacity *= fo;
}
}
for (var bi = 0; bi < bubbleAnims.length; bi++){
var bb = bubbleAnims[bi];
if (!bb.sp.visible) continue;
if (fightStart !== null) continue;
var mat = bb.sp.material;
mat.opacity += (1 - mat.opacity) * (1 - Math.pow(0.004, dt));
var sc = 0.9 + 0.1 * mat.opacity;
bb.sp.scale.set(bb.base[0] * sc, bb.base[1] * sc, 1);
}
renderer.render(scene, cam);
}
document.addEventListener('visibilitychange', function(){
if (document.hidden){ running = false; }
else if (!running){ running = true; clock.getDelta(); frame(); }
});
frame();
})();