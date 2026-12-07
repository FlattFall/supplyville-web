// Isolette trasparenti (diorami) per il sito: edifici veri del gioco su un blocchetto di terra
const { openGame } = require('./harness');
const { execFileSync } = require('child_process');
const fs = require('fs');
const OUT = process.env.OUT || '/home/claude/render/out/dio/';
fs.mkdirSync(OUT, { recursive: true });
const W = 900, H = 700;
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
const S = {};
// ogni scena: codice da eseguire (C = 64), poi SC.look(cx, cy, lift, zi)
S.farm = `SC.island(C-3, C-3, C+2, C+2); const f = SC.place('farm', C, C, false, [0]);
  enterFieldMode(f); for (let y = C-3; y <= C+2; y++) for (let x = C-3; x <= C-1; x++) useTool('field', x, y); for (let y = C-3; y <= C-1; y++) for (let x = C; x <= C+2; x++) useTool('field', x, y);
  exitFieldMode(); f.crop = 'wheat'; f.growth = 0.95; SC.finish(); f.growth = 0.95; SC.look(C-0.5, C-0.5, 20, 4);`;
S.factory = `SC.island(C-1, C-1, C+2, C+2); SC.road('road', C-1, C+2, C+2, C+2); const b = SC.place('factory', C, C); SC.forest(C-1, C-1, C-1, C+1, 0.8); SC.finish(); SC.look(C+0.5, C+0.5, 30, 4);`;
S.bakery = `SC.island(C-1, C-1, C+1, C+1); SC.road('road', C-1, C+1, C+1, C+1); const b = SC.place('bakery', C, C, false, [0]); useTool('garden', C-1, C); useTool('garden', C+1, C); SC.finish(); SC.look(C, C, 10, 4);`;
S.supermarket = `SC.island(C-1, C-1, C+2, C+2); SC.road('road', C-1, C+2, C+2, C+2); SC.place('supermarket', C, C); SC.forest(C-1, C-1, C+2, C-1, 0.7); SC.finish(); SC.look(C+0.5, C+0.5, 20, 4);`;
// categorie del catalogo
S.vehicles = `SC.island(C-3, C-1, C+3, C+1); SC.road('road', C-3, C, C+3, C); SC.forest(C-3, C-1, C+3, C-1, 0.6); SC.forest(C-3, C+1, C+3, C+1, 0.6);
  const L = []; for (let x = C-3; x <= C+3; x++) L.push([x, C, 0]);
  SC.vehicle('van', L, 0.25, { stripe: '#e07b39', cargo: { flour: 10 } }); SC.vehicle('car', L.slice().reverse(), 0.3, { color: '#d94141' }); SC.vehicle('bus', L, 0.75); SC.finish(); SC.look(C+0.5, C+0.5, 6, 4);`;
S.roads = `SC.island(C-2, C-2, C+2, C+2); SC.road('road', C-2, C, C+2, C); SC.road('road', C, C-2, C, C-1); SC.road('road', C, C+1, C, C+2); SC.forest(C-2, C-2, C+2, C+2, 0.75); SC.finish(); SC.look(C+0.5, C+0.5, 6, 4);`;
S.crops = `SC.island(C-3, C-3, C+1, C+1); const f = SC.place('farm', C-3, C-3, false, [0]); enterFieldMode(f); for (let y = C-3; y <= C+1; y++) for (let x = C-3; x <= C+1; x++) if (!game.map[y][x].building) useTool('field', x, y); exitFieldMode();
  f.crop = 'corn'; f.growth = 0.95; SC.finish(); f.growth = 0.95; SC.look(C-1, C-1, 10, 4);`;
S.livestock = `SC.island(C-1, C-1, C+2, C+2); SC.road('dirt', C-1, C+2, C+2, C+2); const b = SC.place('livestock', C, C); b.animal = 'cowFarm'; b.level = 3; SC.finish(); SC.look(C+0.5, C+0.5, 10, 4);`;
S.industry = `SC.island(C-2, C-1, C+3, C+2); SC.road('road', C-2, C+2, C+3, C+2); SC.place('textileMill', C-2, C); SC.place('sawmill', C+1, C ); SC.finish(); SC.look(C+0.5, C+0.5, 24, 4);`;
S.shops = `SC.island(C-2, C-1, C+2, C+2); SC.road('road', C-2, C+2, C+2, C+2); SC.place('supermarket', C-2, C); SC.home('shopHouse', C+1, C+1, 1); SC.home('shopHouse', C+2, C+1, 0); SC.finish(); SC.look(C, C+0.5, 20, 4);`;
S.city = `SC.island(C-2, C-2, C+2, C+2); SC.road('road', C-2, C, C+2, C); for (const [x,y,l] of [[C-2,C-1,1],[C-1,C-1,2],[C,C-1,3],[C+1,C-1,4],[C+2,C-1,1],[C-2,C+1,2],[C-1,C+1,3],[C,C+1,0],[C+1,C+1,4],[C+2,C+1,1]]) SC.home('house', x, y, l); SC.forest(C-2, C-2, C+2, C-2, 0.8); SC.forest(C-2, C+2, C+2, C+2, 0.7); SC.finish(); SC.look(C+0.5, C+0.5, 10, 4);`;
S.water = `SC.island(C-2, C-1, C+2, C+2); SC.road('road', C-2, C+2, C+2, C+2); SC.place('waterWell', C-1, C+1, false); SC.place('waterWell', C+1, C+1, false); SC.forest(C-2, C-1, C+2, C, 0.6); SC.finish(); SC.look(C, C+0.5, 22, 4);`;
S.energy = `SC.island(C-2, C-2, C+2, C+2); SC.place('windPlant', C-2, C-2, false); SC.place('solarPlant', C, C+1, false); SC.place('windPlant', C+1, C-1, false); SC.finish(); SC.look(C, C, 30, 4);`;
S.trains = `SC.island(C-3, C-2, C+3, C+2); game.rotation = 0; SC.line('rail', {x: C-3, y: C+2}, {x: C+3, y: C+2}); SC.place('trainStation', C-2, C, false); SC.forest(C-3, C-2, C+3, C-1, 0.6); SC.finish(); SC.look(C+0.5, C+0.5, 16, 4);`;
S.services = `SC.island(C-2, C-1, C+2, C+2); SC.road('road', C-2, C+2, C+2, C+2); SC.place('fireSmall', C-2, C+1, false); SC.place('clinic', C-1, C+1, false); SC.place('police', C+1, C); SC.forest(C-2, C-1, C, C, 0.6); SC.finish(); SC.look(C+0.5, C+0.5, 20, 4);`;
S.pitch = `SC.island(C-1, C-1, C+3, C+2); const b = SC.place('pitch', C, C, false, [0]); b.players = 8; updatePitches = () => {}; SC.forest(C-1, C-1, C+3, C+2, 0.5); SC.finish(); SC.look(C+1, C+0.5, 10, 4);`;

(async () => {
  const { b, p } = await openGame(W, H);
  for (const k of ONLY || Object.keys(S)) {
    const shots = []; await p.evaluate(() => FREEZE(3.3));
    for (const key of ['#ff00ff', '#00ff00']) {
      await p.evaluate(([src, key]) => {
        MATTE(key); FREEZE(3.3); animT = 3.3; const C = SC.C;
        SC.reset(T.WATER, 0); eval(src);
      }, [S[k], key]).catch(e => console.log('FAIL', k, e.message.split('\n')[0]));
      await p.evaluate(() => { animT = 3.3; drawFrame(); });
      const f = OUT + k + (key === '#ff00ff' ? '_a' : '_b') + '.png';
      await p.screenshot({ path: f }); shots.push(f);
    }
    execFileSync('python3', ['/home/claude/render/matte.py', shots[0], shots[1], OUT + k + '.png']);
    shots.forEach(f => fs.unlinkSync(f));
    console.log('ok', k);
  }
  await b.close();
})();
