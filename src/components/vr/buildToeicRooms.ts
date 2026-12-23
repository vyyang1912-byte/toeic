import * as THREE from 'three';
import { VRRoomId } from '../../data/toeicVocabLabData';

export interface InteractivePropHandle {
  objectKey: string;
  group: THREE.Group;
  anchorLocal: THREE.Vector3; // anchor point for projected 2D HTML label in group's parent/world coords
  worldAnchor: THREE.Vector3;
  focusOffset: THREE.Vector3;
  highlightMeshes: THREE.Mesh[];
}

export interface BuiltRoom {
  group: THREE.Group;
  props: InteractivePropHandle[];
  disposables: {
    textures: THREE.Texture[];
    materials: THREE.Material[];
    geometries: THREE.BufferGeometry[];
  };
  defaultCamPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  fpvCamPos: THREE.Vector3;
  fpvTarget: THREE.Vector3;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy: number,
  disposables: BuiltRoom['disposables']
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  disposables.textures.push(tex);
  return tex;
}

function trackGeo<T extends THREE.BufferGeometry>(g: T, d: BuiltRoom['disposables']): T {
  d.geometries.push(g);
  return g;
}

function trackMat<T extends THREE.Material>(m: T, d: BuiltRoom['disposables']): T {
  d.materials.push(m);
  return m;
}

function addRoomShell(
  room: THREE.Group,
  d: BuiltRoom['disposables'],
  maxAniso: number,
  options: { floorStyle: 'wood' | 'tile' | 'carpet'; wallColor: number; trimColor: number; windowBack?: boolean }
) {
  const floorTex = makeCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      if (options.floorStyle === 'wood') {
        ctx.fillStyle = '#C9A882';
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 32) {
          ctx.fillStyle = y % 64 === 0 ? 'rgba(130, 92, 54, 0.14)' : 'rgba(255, 240, 215, 0.1)';
          ctx.fillRect(0, y, w, 30);
          ctx.fillStyle = 'rgba(92, 62, 34, 0.28)';
          ctx.fillRect(0, y + 30, w, 2);
        }
        ctx.strokeStyle = 'rgba(85, 55, 30, 0.12)';
        for (let i = 0; i < 48; i++) {
          const y = (i * 11) % h;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y);
          ctx.stroke();
        }
      } else if (options.floorStyle === 'tile') {
        ctx.fillStyle = '#DCE4EE';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#B8C6D8';
        ctx.lineWidth = 3;
        for (let i = 0; i <= 4; i++) {
          const p = (i * w) / 4;
          ctx.beginPath();
          ctx.moveTo(p, 0);
          ctx.lineTo(p, h);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, p);
          ctx.lineTo(w, p);
          ctx.stroke();
        }
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if ((r + c) % 2 === 0) {
              ctx.fillStyle = 'rgba(255,255,255,0.22)';
              ctx.fillRect(c * 128 + 3, r * 128 + 3, 122, 122);
            }
          }
        }
      } else {
        ctx.fillStyle = '#2B3A52';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 2;
        for (let i = 0; i < w; i += 24) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, h);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(w, i);
          ctx.stroke();
        }
      }
    },
    maxAniso,
    d
  );
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(4, 3.2);

  const floor = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(14, 10.5), d),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: options.floorStyle === 'carpet' ? 0.92 : options.floorStyle === 'tile' ? 0.35 : 0.62,
        metalness: options.floorStyle === 'tile' ? 0.08 : 0.02,
      }),
      d
    )
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: options.wallColor, roughness: 0.88, metalness: 0.02 }),
    d
  );
  const trimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: options.trimColor, roughness: 0.48, metalness: 0.35 }),
    d
  );

  // Back wall
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 4.4, 0.2), d), wallMat);
  backWall.position.set(0, 2.2, -5.25);
  backWall.receiveShadow = true;
  room.add(backWall);

  // Side walls
  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 4.4, 10.5), d), wallMat);
  leftWall.position.set(-7, 2.2, 0);
  leftWall.receiveShadow = true;
  room.add(leftWall);

  const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 4.4, 10.5), d), wallMat);
  rightWall.position.set(7, 2.2, 0);
  rightWall.receiveShadow = true;
  room.add(rightWall);

  // Baseboards
  const backTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 0.16, 0.26), d), trimMat);
  backTrim.position.set(0, 0.08, -5.18);
  room.add(backTrim);
  const leftTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.16, 10.5), d), trimMat);
  leftTrim.position.set(-6.93, 0.08, 0);
  room.add(leftTrim);
  const rightTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.16, 10.5), d), trimMat);
  rightTrim.position.set(6.93, 0.08, 0);
  room.add(rightTrim);

  if (options.windowBack) {
    const skyTex = makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#60A5FA');
        grad.addColorStop(0.65, '#DBEAFE');
        grad.addColorStop(1, '#F1F5F9');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // subtle city skyline silhouettes
        ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
        const towers = [
          [20, 120, 50, 136],
          [82, 95, 42, 161],
          [138, 135, 60, 121],
          [220, 80, 54, 176],
          [295, 118, 48, 138],
          [362, 102, 58, 154],
          [436, 128, 56, 128],
        ];
        towers.forEach(([x, y, tw, th]) => ctx.fillRect(x, y, tw, th));
      },
      maxAniso,
      d
    );
    const pane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(5.6, 2.5), d),
      trackMat(new THREE.MeshBasicMaterial({ map: skyTex }), d)
    );
    pane.position.set(3.2, 2.4, -5.12);
    room.add(pane);

    const frameMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x172b4d, roughness: 0.35, metalness: 0.7 }),
      d
    );
    const frameH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.76, 0.1, 0.1), d), frameMat);
    frameH.position.set(3.2, 3.65, -5.1);
    room.add(frameH);
    const frameBot = frameH.clone();
    frameBot.position.y = 1.15;
    room.add(frameBot);
    for (const fx of [0.4, 3.2, 6.0]) {
      const mullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 2.6, 0.1), d), frameMat);
      mullion.position.set(fx, 2.4, -5.1);
      room.add(mullion);
    }
  }
}

function registerProp(
  room: THREE.Group,
  props: InteractivePropHandle[],
  objectKey: string,
  group: THREE.Group,
  worldAnchor: THREE.Vector3,
  focusOffset: THREE.Vector3,
  highlightMeshes: THREE.Mesh[]
) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.userData.objectKey = objectKey;
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  room.add(group);
  props.push({
    objectKey,
    group,
    anchorLocal: worldAnchor.clone(),
    worldAnchor: worldAnchor.clone(),
    focusOffset: focusOffset.clone(),
    highlightMeshes,
  });
}

function buildOfficeRoom(d: BuiltRoom['disposables'], maxAniso: number): BuiltRoom {
  const room = new THREE.Group();
  const props: InteractivePropHandle[] = [];
  addRoomShell(room, d, maxAniso, {
    floorStyle: 'wood',
    wallColor: 0xeef2f7,
    trimColor: 0x1e293b,
    windowBack: true,
  });

  // Soft rug under desk
  const rug = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.8, 0.03, 4.4), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x223b66, roughness: 0.96, metalness: 0 }), d)
  );
  rug.position.set(-0.2, 0.015, 0.2);
  rug.receiveShadow = true;
  room.add(rug);

  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c6e44, roughness: 0.52, metalness: 0.04 }), d);
  const darkMetal = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.34, metalness: 0.78 }), d);
  const lightMetal = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.82 }), d);
  const navyFabric = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.86, metalness: 0.02 }), d);

  // 1. Desk & Laptop (workstation)
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.1, 1.4), d), woodMat);
  deskTop.position.set(0, 0.92, 0);
  deskGroup.add(deskTop);
  for (const lx of [-1.42, 1.42]) {
    for (const lz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.88, 0.08), d), darkMetal);
      leg.position.set(lx, 0.44, lz);
      deskGroup.add(leg);
    }
  }
  const laptopTex = makeCanvasTexture(
    256,
    160,
    (ctx, w, h) => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('LINGO WORKSPACE', 12, 16);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(14, 38, 108, 104);
      ctx.fillRect(134, 38, 108, 48);
      ctx.fillRect(134, 96, 108, 46);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(24, 95, 18, 36);
      ctx.fillRect(50, 75, 18, 56);
      ctx.fillRect(76, 58, 18, 73);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(146, 50, 70, 6);
      ctx.fillRect(146, 64, 52, 6);
    },
    maxAniso,
    d
  );
  const lapBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.035, 0.5), d), lightMetal);
  lapBase.position.set(0, 0.99, 0.05);
  deskGroup.add(lapBase);
  const lapLid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.46, 0.03), d), darkMetal);
  lapLid.position.set(0, 1.21, -0.2);
  lapLid.rotation.x = -0.18;
  deskGroup.add(lapLid);
  const lapScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.65, 0.39), d),
    trackMat(new THREE.MeshBasicMaterial({ map: laptopTex }), d)
  );
  lapScreen.position.set(0, 1.21, -0.182);
  lapScreen.rotation.x = -0.18;
  deskGroup.add(lapScreen);
  deskGroup.position.set(-0.2, 0, -0.2);
  registerProp(room, props, 'desk_laptop', deskGroup, new THREE.Vector3(-0.2, 1.72, -0.2), new THREE.Vector3(0.4, 1.15, 3.0), [deskTop, lapBase, lapLid]);

  // 2. Contract Folder on Desk (agreement)
  const folderGroup = new THREE.Group();
  const folderCover = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.56, 0.04, 0.42), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f1e36, roughness: 0.65, metalness: 0.05 }), d)
  );
  folderCover.position.y = 0.02;
  folderGroup.add(folderCover);
  const pageTex = makeCanvasTexture(
    256,
    192,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0F1E36';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('AGREEMENT', 22, 34);
      ctx.fillStyle = '#94A3B8';
      for (let i = 0; i < 6; i++) ctx.fillRect(22, 54 + i * 16, 180 - (i % 2) * 35, 5);
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(26, 166);
      ctx.bezierCurveTo(60, 146, 80, 178, 128, 158);
      ctx.stroke();
    },
    maxAniso,
    d
  );
  const docPage = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.48, 0.34), d),
    trackMat(new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9, metalness: 0 }), d)
  );
  docPage.rotation.x = -Math.PI / 2;
  docPage.position.y = 0.042;
  folderGroup.add(docPage);
  const pen = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 12), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3, metalness: 0.6 }), d)
  );
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.4;
  pen.position.set(0.24, 0.056, 0.14);
  folderGroup.add(pen);
  folderGroup.position.set(-1.15, 0.97, 0.08);
  registerProp(room, props, 'contract_folder', folderGroup, new THREE.Vector3(-1.15, 1.38, 0.08), new THREE.Vector3(-0.3, 1.25, 1.7), [folderCover]);

  // 3. Coffee Mug & Tray on Desk (refreshments)
  const mugGroup = new THREE.Group();
  const saucer = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 20), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.05 }), d)
  );
  saucer.position.y = 0.0125;
  mugGroup.add(saucer);
  const mugBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.085, 0.075, 0.18, 20), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.24, metalness: 0.08 }), d)
  );
  mugBody.position.y = 0.11;
  mugGroup.add(mugBody);
  const coffeeTop = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.076, 18), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3f2414, roughness: 0.15, metalness: 0.1 }), d)
  );
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.19;
  mugGroup.add(coffeeTop);
  const handle = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.05, 0.015, 10, 18, Math.PI), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.24, metalness: 0.08 }), d)
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.082, 0.11, 0);
  mugGroup.add(handle);
  mugGroup.position.set(0.92, 0.97, 0.12);
  registerProp(room, props, 'coffee_mug', mugGroup, new THREE.Vector3(0.92, 1.48, 0.12), new THREE.Vector3(0.35, 0.95, 1.6), [mugBody, saucer]);

  // 4. Office Chair (employee)
  const chairGroup = new THREE.Group();
  const baseHub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 16), d), darkMetal);
  baseHub.position.y = 0.26;
  chairGroup.add(baseHub);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.04, 0.42), d), lightMetal);
    arm.position.set(Math.sin(angle) * 0.2, 0.09, Math.cos(angle) * 0.2);
    arm.rotation.y = angle;
    chairGroup.add(arm);
    const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), d), darkMetal);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(angle) * 0.38, 0.045, Math.cos(angle) * 0.38);
    chairGroup.add(wheel);
  }
  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.1, 0.68), d), navyFabric);
  seat.position.y = 0.48;
  chairGroup.add(seat);
  const backRest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.72, 0.1), d), navyFabric);
  backRest.position.set(0, 0.88, 0.31);
  backRest.rotation.x = -0.1;
  chairGroup.add(backRest);
  for (const ax of [-0.39, 0.39]) {
    const armrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.24, 0.38), d), darkMetal);
    armrest.position.set(ax, 0.62, 0.04);
    chairGroup.add(armrest);
  }
  chairGroup.position.set(-0.2, 0, 1.05);
  registerProp(room, props, 'chair', chairGroup, new THREE.Vector3(-0.2, 1.55, 1.05), new THREE.Vector3(1.1, 0.9, 2.3), [seat, backRest]);

  // 5. Printer & Paper Stand (document)
  const printerGroup = new THREE.Group();
  const stand = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.05, 0.82, 0.8), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.18 }), d)
  );
  stand.position.y = 0.41;
  printerGroup.add(stand);
  const body = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.84, 0.42, 0.66), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.1 }), d)
  );
  body.position.y = 1.03;
  printerGroup.add(body);
  const scannerTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.8, 0.08, 0.6), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.45 }), d)
  );
  scannerTop.position.y = 1.28;
  printerGroup.add(scannerTop);
  const paperStack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.06, 0.28), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 }), d)
  );
  paperStack.position.set(0, 1.02, 0.36);
  printerGroup.add(paperStack);
  printerGroup.position.set(-3.6, 0, -2.5);
  registerProp(room, props, 'printer', printerGroup, new THREE.Vector3(-3.6, 1.65, -2.5), new THREE.Vector3(1.4, 1.0, 2.4), [body, scannerTop]);

  // 6. Filing Cabinet (invoice)
  const cabGroup = new THREE.Group();
  const cabShell = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.95, 1.68, 0.72), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.58 }), d)
  );
  cabShell.position.y = 0.84;
  cabGroup.add(cabShell);
  for (let i = 0; i < 4; i++) {
    const dy = 0.24 + i * 0.39;
    const face = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.84, 0.34, 0.04), d),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.62 }), d)
    );
    face.position.set(0, dy, 0.36);
    cabGroup.add(face);
    const pull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.035, 0.05), d), lightMetal);
    pull.position.set(0, dy + 0.05, 0.4);
    cabGroup.add(pull);
  }
  cabGroup.position.set(-5.0, 0, -2.8);
  registerProp(room, props, 'cabinet', cabGroup, new THREE.Vector3(-5.0, 2.02, -2.8), new THREE.Vector3(1.6, 0.9, 2.8), [cabShell]);

  // 7. Wall Presentation Monitor (presentation)
  const monGroup = new THREE.Group();
  const monFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 1.85, 0.1), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 }), d)
  );
  monFrame.position.y = 2.4;
  monGroup.add(monFrame);
  const monTex = makeCanvasTexture(
    512,
    288,
    (ctx, w, h) => {
      ctx.fillStyle = '#0F1E36';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('Q4 PRESENTATION', 32, 52);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '16px sans-serif';
      ctx.fillText('Annual Growth & Team Metrics', 32, 82);
      const bars = [
        { h: 72, c: '#3B82F6', l: 'Q1' },
        { h: 102, c: '#60A5FA', l: 'Q2' },
        { h: 128, c: '#7C6DF2', l: 'Q3' },
        { h: 158, c: '#22D3EE', l: 'Q4' },
      ];
      bars.forEach((b, idx) => {
        const bx = 56 + idx * 105;
        ctx.fillStyle = b.c;
        ctx.fillRect(bx, 245 - b.h, 62, b.h);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(b.l, bx + 18, 270);
      });
    },
    maxAniso,
    d
  );
  const monScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.0, 1.66), d),
    trackMat(new THREE.MeshBasicMaterial({ map: monTex }), d)
  );
  monScreen.position.set(0, 2.4, 0.056);
  monGroup.add(monScreen);
  monGroup.position.set(-2.4, 0, -5.06);
  registerProp(room, props, 'monitor', monGroup, new THREE.Vector3(-2.4, 3.58, -5.0), new THREE.Vector3(0, 0.2, 4.2), [monFrame]);

  // 8. Potted Plant beside Window (headquarters)
  const plantGroup = new THREE.Group();
  const pot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.26, 0.62, 18), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72, metalness: 0.04 }), d)
  );
  pot.position.y = 0.31;
  plantGroup.add(pot);
  const soil = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.33, 18), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3f2d21, roughness: 0.96, metalness: 0 }), d)
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.61;
  plantGroup.add(soil);
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68, metalness: 0.02 }), d);
  const darkLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, metalness: 0.02 }), d);
  const stem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.035, 0.05, 1.1, 10), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x5b3a24, roughness: 0.9, metalness: 0 }), d)
  );
  stem.position.y = 1.05;
  plantGroup.add(stem);
  const crownOffsets = [
    [0, 1.65, 0, 0.42],
    [-0.26, 1.48, 0.14, 0.32],
    [0.24, 1.5, -0.14, 0.3],
    [0.12, 1.85, 0.1, 0.28],
  ];
  crownOffsets.forEach(([x, y, z, r], i) => {
    const puff = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(r, 1), d), i % 2 === 0 ? leafMat : darkLeafMat);
    puff.position.set(x, y, z);
    plantGroup.add(puff);
  });
  plantGroup.position.set(3.6, 0, -2.6);
  registerProp(room, props, 'plant_window', plantGroup, new THREE.Vector3(3.6, 2.35, -2.6), new THREE.Vector3(-1.4, 0.8, 3.0), [pot]);

  return {
    group: room,
    props,
    disposables: d,
    defaultCamPos: new THREE.Vector3(5.2, 4.3, 6.4),
    defaultTarget: new THREE.Vector3(-0.6, 1.1, -1.4),
    fpvCamPos: new THREE.Vector3(0.8, 1.7, 3.4),
    fpvTarget: new THREE.Vector3(-0.8, 1.4, -2.6),
  };
}

function buildAirportRoom(d: BuiltRoom['disposables'], maxAniso: number): BuiltRoom {
  const room = new THREE.Group();
  const props: InteractivePropHandle[] = [];
  addRoomShell(room, d, maxAniso, {
    floorStyle: 'tile',
    wallColor: 0xe6edf5,
    trimColor: 0x0f1e36,
    windowBack: true,
  });

  const counterWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.08 }), d);
  const cyanMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.32, metalness: 0.25 }), d);
  const darkMetal = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.8 }), d);

  // 1. Check-in Counter (boarding pass)
  const checkinGroup = new THREE.Group();
  const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.05, 1.05), d), counterWhite);
  base.position.y = 0.525;
  checkinGroup.add(base);
  const topSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.34, 0.08, 1.18), d), cyanMat);
  topSlab.position.y = 1.09;
  checkinGroup.add(topSlab);
  const monitor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.38, 0.06), d), darkMetal);
  monitor.position.set(-0.6, 1.38, -0.1);
  checkinGroup.add(monitor);
  const signPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 12), d), darkMetal);
  signPost.position.set(1.25, 1.75, -0.2);
  checkinGroup.add(signPost);
  const signTex = makeCanvasTexture(
    256,
    96,
    (ctx, w, h) => {
      ctx.fillStyle = '#0F1E36';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#22D3EE';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('CHECK-IN', 58, 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '18px sans-serif';
      ctx.fillText('DESK 04 · BOARDING', 34, 74);
    },
    maxAniso,
    d
  );
  const signBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 0.44, 0.1), d),
    trackMat(new THREE.MeshBasicMaterial({ map: signTex }), d)
  );
  signBox.position.set(1.25, 2.48, -0.2);
  checkinGroup.add(signBox);
  checkinGroup.position.set(-2.2, 0, -1.6);
  registerProp(room, props, 'checkin_counter', checkinGroup, new THREE.Vector3(-2.2, 2.95, -1.6), new THREE.Vector3(0.8, 0.8, 3.8), [base, topSlab]);

  // 2. Luggage Suitcase (baggage)
  const bagGroup = new THREE.Group();
  const bagBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.92, 0.36), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42, metalness: 0.2 }), d)
  );
  bagBody.position.y = 0.56;
  bagGroup.add(bagBody);
  const rib1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.06, 0.4), d), darkMetal);
  rib1.position.y = 0.42;
  bagGroup.add(rib1);
  const rib2 = rib1.clone();
  rib2.position.y = 0.72;
  bagGroup.add(rib2);
  const handleBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.05, 0.05), d), darkMetal);
  handleBar.position.y = 1.44;
  bagGroup.add(handleBar);
  for (const hx of [-0.14, 0.14]) {
    const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 10), d), darkMetal);
    rod.position.set(hx, 1.22, 0);
    bagGroup.add(rod);
  }
  for (const wx of [-0.26, 0.26]) {
    const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12), d), darkMetal);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.065, 0);
    bagGroup.add(wheel);
  }
  bagGroup.position.set(-0.2, 0, 0.2);
  registerProp(room, props, 'suitcase', bagGroup, new THREE.Vector3(-0.2, 1.72, 0.2), new THREE.Vector3(1.1, 0.8, 2.3), [bagBody]);

  // 3. Departure Board (departure)
  const boardGroup = new THREE.Group();
  const boardTex = makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#09111F';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('DEPARTURES', 24, 42);
      ctx.fillStyle = '#22D3EE';
      ctx.font = '18px monospace';
      const rows = [
        'VN302  TOKYO      09:30  G12',
        'SQ177  SINGAPORE  10:15  G08',
        'JL752  OSAKA      11:40  G14',
        'BR392  TAIPEI     13:05  G05',
        'KE480  SEOUL      14:20  DELAY',
      ];
      rows.forEach((r, i) => {
        ctx.fillStyle = i === 4 ? '#FB7185' : '#E2E8F0';
        ctx.fillText(r, 24, 88 + i * 32);
      });
    },
    maxAniso,
    d
  );
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 1.9, 0.14), d), darkMetal);
  boardFrame.position.y = 2.65;
  boardGroup.add(boardFrame);
  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.56, 1.72), d),
    trackMat(new THREE.MeshBasicMaterial({ map: boardTex }), d)
  );
  boardFace.position.set(0, 2.65, 0.075);
  boardGroup.add(boardFace);
  boardGroup.position.set(-2.4, 0, -5.05);
  registerProp(room, props, 'departure_board', boardGroup, new THREE.Vector3(-2.4, 3.82, -5.0), new THREE.Vector3(0, 0.1, 4.4), [boardFrame]);

  // 4. Passport & Itinerary Kiosk (itinerary)
  const kioskGroup = new THREE.Group();
  const kPedestal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 1.12, 0.44), d), counterWhite);
  kPedestal.position.y = 0.56;
  kioskGroup.add(kPedestal);
  const kScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.52, 0.08), d), darkMetal);
  kScreen.position.set(0, 1.32, 0.02);
  kScreen.rotation.x = -0.22;
  kioskGroup.add(kScreen);
  const passport = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.03, 0.34), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f1e36, roughness: 0.6, metalness: 0.08 }), d)
  );
  passport.position.set(0.14, 1.14, 0.18);
  kioskGroup.add(passport);
  kioskGroup.position.set(1.3, 0, -0.35);
  registerProp(room, props, 'passport_desk', kioskGroup, new THREE.Vector3(1.3, 1.9, -0.35), new THREE.Vector3(0.4, 0.9, 2.2), [kPedestal, kScreen]);

  // 5. Security Gate Arch (inspection)
  const gateGroup = new THREE.Group();
  for (const gx of [-0.65, 0.65]) {
    const pillar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.22, 2.45, 0.72), d),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.68 }), d)
    );
    pillar.position.set(gx, 1.225, 0);
    gateGroup.add(pillar);
  }
  const archTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.54, 0.28, 0.74), d), darkMetal);
  archTop.position.set(0, 2.58, 0);
  gateGroup.add(archTop);
  const indicatorBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.1, 0.06, 0.76), d),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x22d3ee }), d)
  );
  indicatorBar.position.set(0, 2.58, 0);
  gateGroup.add(indicatorBar);
  gateGroup.position.set(3.2, 0, -2.0);
  registerProp(room, props, 'security_gate', gateGroup, new THREE.Vector3(3.2, 3.05, -2.0), new THREE.Vector3(-1.4, 0.6, 3.6), [archTop]);

  // 6. Airport Lounge Bench (passenger)
  const benchGroup = new THREE.Group();
  const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.08, 0.14), d), darkMetal);
  beam.position.y = 0.42;
  benchGroup.add(beam);
  for (const bx of [-1.0, 1.0]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.42, 0.48), d), darkMetal);
    leg.position.set(bx, 0.21, 0);
    benchGroup.add(leg);
  }
  for (const sx of [-0.85, 0, 0.85]) {
    const seat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.66, 0.08, 0.56), d),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.78, metalness: 0.05 }), d)
    );
    seat.position.set(sx, 0.49, 0);
    benchGroup.add(seat);
    const back = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.64, 0.54, 0.08), d),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.78, metalness: 0.05 }), d)
    );
    back.position.set(sx, 0.78, 0.24);
    back.rotation.x = -0.1;
    benchGroup.add(back);
  }
  benchGroup.position.set(2.3, 0, 1.85);
  registerProp(room, props, 'lounge_bench', benchGroup, new THREE.Vector3(2.3, 1.45, 1.85), new THREE.Vector3(-0.6, 1.0, 3.0), [beam]);

  return {
    group: room,
    props,
    disposables: d,
    defaultCamPos: new THREE.Vector3(5.6, 4.2, 6.4),
    defaultTarget: new THREE.Vector3(-0.3, 1.2, -1.5),
    fpvCamPos: new THREE.Vector3(0.4, 1.7, 3.8),
    fpvTarget: new THREE.Vector3(-0.6, 1.5, -2.5),
  };
}

function buildConferenceRoom(d: BuiltRoom['disposables'], maxAniso: number): BuiltRoom {
  const room = new THREE.Group();
  const props: InteractivePropHandle[] = [];
  addRoomShell(room, d, maxAniso, {
    floorStyle: 'carpet',
    wallColor: 0x1e293b,
    trimColor: 0x0f172a,
    windowBack: false,
  });

  const tableWood = trackMat(new THREE.MeshStandardMaterial({ color: 0x6f4b2c, roughness: 0.38, metalness: 0.08 }), d);
  const darkMetal = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 }), d);
  const chrome = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 }), d);

  // 1. Boardroom Table (negotiate)
  const tableGroup = new THREE.Group();
  const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.12, 1.8), d), tableWood);
  top.position.y = 0.88;
  tableGroup.add(top);
  for (const tx of [-1.6, 1.6]) {
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.24, 0.82, 18), d), darkMetal);
    pedestal.position.set(tx, 0.41, 0);
    tableGroup.add(pedestal);
    const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.05, 1.25), d), chrome);
    foot.position.set(tx, 0.025, 0);
    tableGroup.add(foot);
  }
  tableGroup.position.set(0, 0, -0.2);
  registerProp(room, props, 'board_table', tableGroup, new THREE.Vector3(0, 1.5, -0.2), new THREE.Vector3(1.2, 1.4, 3.8), [top]);

  // 2. Projector Screen (budget)
  const projGroup = new THREE.Group();
  const casing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.16, 0.18), d), darkMetal);
  casing.position.y = 3.72;
  projGroup.add(casing);
  const screenTex = makeCanvasTexture(
    512,
    288,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0F1E36';
      ctx.fillRect(0, 0, w, 54);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('ANNUAL BUDGET FORECAST', 26, 36);
      ctx.strokeStyle = '#7C6DF2';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(46, 232);
      ctx.lineTo(168, 178);
      ctx.lineTo(298, 198);
      ctx.lineTo(446, 98);
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Within Budget: +14%', 34, 96);
    },
    maxAniso,
    d
  );
  const screen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.1, 2.3), d),
    trackMat(new THREE.MeshBasicMaterial({ map: screenTex }), d)
  );
  screen.position.set(0, 2.48, 0.04);
  projGroup.add(screen);
  projGroup.position.set(0, 0, -5.06);
  registerProp(room, props, 'projector_screen', projGroup, new THREE.Vector3(0, 3.88, -5.0), new THREE.Vector3(0, 0.1, 4.8), [casing]);

  // 3. Chair Microphone (agenda)
  const micGroup = new THREE.Group();
  const micBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 16), d), darkMetal);
  micBase.position.y = 0.025;
  micGroup.add(micBase);
  const micStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.018, 0.38, 10), d), chrome);
  micStem.position.set(0, 0.22, -0.02);
  micStem.rotation.x = 0.24;
  micGroup.add(micStem);
  const micHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 14, 14), d), darkMetal);
  micHead.position.set(0, 0.41, 0.02);
  micGroup.add(micHead);
  micGroup.position.set(-1.35, 0.94, 0.18);
  registerProp(room, props, 'microphone', micGroup, new THREE.Vector3(-1.35, 1.56, 0.18), new THREE.Vector3(0.4, 0.85, 1.7), [micBase, micHead]);

  // 4. Leather Briefcase (proposal)
  const caseGroup = new THREE.Group();
  const caseBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.48, 0.2), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.48, metalness: 0.1 }), d)
  );
  caseBody.position.y = 0.24;
  caseGroup.add(caseBody);
  const claspL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.05, 0.23), d), chrome);
  claspL.position.set(-0.2, 0.34, 0);
  caseGroup.add(claspL);
  const claspR = claspL.clone();
  claspR.position.x = 0.2;
  caseGroup.add(claspR);
  const grip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.07, 0.06), d), darkMetal);
  grip.position.y = 0.51;
  caseGroup.add(grip);
  caseGroup.position.set(1.25, 0.94, 0.05);
  caseGroup.rotation.y = -0.35;
  registerProp(room, props, 'briefcase', caseGroup, new THREE.Vector3(1.25, 1.72, 0.05), new THREE.Vector3(-0.35, 0.9, 1.9), [caseBody]);

  // 5. Water Pitcher & Glasses (attendee)
  const waterGroup = new THREE.Group();
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.65 }),
    d
  );
  const pitcher = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.36, 18), d), glassMat);
  pitcher.position.y = 0.18;
  waterGroup.add(pitcher);
  for (const gx of [-0.22, 0.22]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.048, 0.16, 16), d), glassMat);
    cup.position.set(gx, 0.08, 0.12);
    waterGroup.add(cup);
  }
  const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.025, 0.42), d), chrome);
  tray.position.y = 0.0125;
  waterGroup.add(tray);
  waterGroup.position.set(0, 0.94, -0.2);
  registerProp(room, props, 'water_pitcher', waterGroup, new THREE.Vector3(0, 1.56, -0.2), new THREE.Vector3(0.4, 0.9, 1.8), [pitcher, tray]);

  // 6. Wall Clock (deadline)
  const clockGroup = new THREE.Group();
  const clockRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 32), d), chrome);
  clockRim.rotation.x = Math.PI / 2;
  clockGroup.add(clockRim);
  const clockTex = makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0F1E36';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.lineWidth = i % 3 === 0 ? 6 : 3;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * 92, h / 2 + Math.sin(a) * 92);
        ctx.lineTo(w / 2 + Math.cos(a) * 110, h / 2 + Math.sin(a) * 110);
        ctx.stroke();
      }
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2, h / 2 - 64);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2 + 58, h / 2 + 12);
      ctx.stroke();
    },
    maxAniso,
    d
  );
  const face = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.51, 32), d),
    trackMat(new THREE.MeshBasicMaterial({ map: clockTex }), d)
  );
  face.position.z = 0.05;
  clockGroup.add(face);
  clockGroup.position.set(3.9, 2.75, -5.06);
  registerProp(room, props, 'wall_clock', clockGroup, new THREE.Vector3(3.9, 3.45, -5.0), new THREE.Vector3(-0.3, 0.0, 2.8), [clockRim]);

  return {
    group: room,
    props,
    disposables: d,
    defaultCamPos: new THREE.Vector3(5.0, 4.0, 6.2),
    defaultTarget: new THREE.Vector3(0, 1.35, -1.2),
    fpvCamPos: new THREE.Vector3(0, 1.7, 3.6),
    fpvTarget: new THREE.Vector3(0, 1.6, -3.5),
  };
}

function buildCafeZhRoom(d: BuiltRoom['disposables'], maxAniso: number): BuiltRoom {
  const room = new THREE.Group();
  const props: InteractivePropHandle[] = [];
  addRoomShell(room, d, maxAniso, {
    floorStyle: 'wood',
    wallColor: 0x0b2540,
    trimColor: 0x07182b,
    windowBack: true,
  });

  const warmWood = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.48, metalness: 0.04 }), d);
  const darkMetal = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.78 }), d);
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.12, metalness: 0.12, transparent: true, opacity: 0.45 }), d);

  // 1. Menu Board (menu_board / 菜单)
  const menuGroup = new THREE.Group();
  const menuTex = makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#071B30';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#E0F2FE';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('菜单 · MENU', 32, 62);
      ctx.font = '24px sans-serif';
      ctx.fillStyle = '#7DD3FC';
      ctx.fillText('奶茶 Milk Tea ........... ¥15', 32, 118);
      ctx.fillText('咖啡 Coffee ............. ¥18', 32, 160);
      ctx.fillText('蛋糕 Cake ............... ¥22', 32, 202);
    },
    maxAniso,
    d
  );
  const menuBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 1.7, 0.12), d),
    trackMat(new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.4 }), d)
  );
  menuBoard.position.y = 2.65;
  menuGroup.add(menuBoard);
  menuGroup.position.set(-2.6, 0, -5.06);
  registerProp(room, props, 'menu_board', menuGroup, new THREE.Vector3(-2.6, 3.65, -5.0), new THREE.Vector3(0.4, 0.0, 3.6), [menuBoard]);

  // 2. Service Counter & POS (counter_pos / 买单)
  const counterGroup = new THREE.Group();
  const counterBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 1.02, 1.15), d), warmWood);
  counterBase.position.y = 0.51;
  counterGroup.add(counterBase);
  const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.94, 0.09, 1.28), d), darkMetal);
  counterTop.position.y = 1.05;
  counterGroup.add(counterTop);
  const posScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.34, 0.06), d), darkMetal);
  posScreen.position.set(1.2, 1.38, 0.1);
  counterGroup.add(posScreen);
  const posStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.2, 0.12), d), darkMetal);
  posStand.position.set(1.2, 1.18, 0.1);
  counterGroup.add(posStand);
  counterGroup.position.set(-1.6, 0, -2.5);
  registerProp(room, props, 'counter_pos', counterGroup, new THREE.Vector3(-0.4, 1.82, -2.4), new THREE.Vector3(0.6, 0.85, 2.8), [counterTop, posScreen]);

  // 3. Milk Tea Cup (milk_tea / 奶茶)
  const teaGroup = new THREE.Group();
  const cup = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.34, 18), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.32, metalness: 0.04 }), d)
  );
  cup.position.y = 0.17;
  teaGroup.add(cup);
  const lid = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 18), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 }), d)
  );
  lid.position.y = 0.35;
  teaGroup.add(lid);
  const straw = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 10), d),
    darkMetal
  );
  straw.position.set(0.02, 0.46, 0);
  straw.rotation.z = -0.15;
  teaGroup.add(straw);
  teaGroup.position.set(-2.3, 1.09, -2.3);
  registerProp(room, props, 'milk_tea', teaGroup, new THREE.Vector3(-2.3, 1.78, -2.3), new THREE.Vector3(0.5, 0.65, 1.8), [cup, lid]);

  // 4. Pastry Display Case (pastry_case / 蛋糕)
  const pastryGroup = new THREE.Group();
  const caseBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.12, 0.82), d), darkMetal);
  caseBase.position.y = 0.06;
  pastryGroup.add(caseBase);
  const caseGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.44, 0.62, 0.76), d), glassMat);
  caseGlass.position.y = 0.42;
  pastryGroup.add(caseGlass);
  const cakeColors = [0xf472b6, 0xfbbf24, 0x92400e];
  cakeColors.forEach((col, i) => {
    const cake = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 18), d),
      trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.62 }), d)
    );
    cake.position.set(-0.42 + i * 0.42, 0.22, 0);
    pastryGroup.add(cake);
  });
  pastryGroup.position.set(-3.1, 1.09, -2.42);
  registerProp(room, props, 'pastry_case', pastryGroup, new THREE.Vector3(-3.1, 2.02, -2.42), new THREE.Vector3(0.6, 0.65, 2.3), [caseBase]);

  // 5. Round Cafe Table (round_table / 桌子)
  const tblGroup = new THREE.Group();
  const tblTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.88, 0.88, 0.08, 28), d), warmWood);
  tblTop.position.y = 0.78;
  tblGroup.add(tblTop);
  const tblPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.76, 14), d), darkMetal);
  tblPole.position.y = 0.38;
  tblGroup.add(tblPole);
  const tblFoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.5, 0.05, 20), d), darkMetal);
  tblFoot.position.y = 0.025;
  tblGroup.add(tblFoot);
  tblGroup.position.set(1.6, 0, 0.65);
  registerProp(room, props, 'round_table', tblGroup, new THREE.Vector3(1.6, 1.25, 0.65), new THREE.Vector3(-0.6, 1.05, 2.4), [tblTop]);

  // 6. Window Seat Chair (window_seat / 座位)
  const seatGroup = new THREE.Group();
  const cushion = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 0.1, 0.68), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.76 }), d)
  );
  cushion.position.y = 0.48;
  seatGroup.add(cushion);
  const back = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.68, 0.62, 0.09), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.78 }), d)
  );
  back.position.set(0, 0.82, -0.3);
  seatGroup.add(back);
  for (const [lx, lz] of [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.26], [0.28, 0.26]]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.025, 0.45, 8), d), darkMetal);
    leg.position.set(lx, 0.225, lz);
    seatGroup.add(leg);
  }
  seatGroup.position.set(3.2, 0, -2.1);
  registerProp(room, props, 'window_seat', seatGroup, new THREE.Vector3(3.2, 1.45, -2.1), new THREE.Vector3(-0.5, 0.85, 2.4), [cushion, back]);

  return {
    group: room,
    props,
    disposables: d,
    defaultCamPos: new THREE.Vector3(5.2, 4.1, 6.2),
    defaultTarget: new THREE.Vector3(-0.5, 1.25, -1.6),
    fpvCamPos: new THREE.Vector3(0.5, 1.7, 3.6),
    fpvTarget: new THREE.Vector3(-1.2, 1.45, -2.8),
  };
}

function buildMarketZhRoom(d: BuiltRoom['disposables'], maxAniso: number): BuiltRoom {
  const room = new THREE.Group();
  const props: InteractivePropHandle[] = [];
  addRoomShell(room, d, maxAniso, {
    floorStyle: 'tile',
    wallColor: 0x0f2744,
    trimColor: 0x081a30,
    windowBack: false,
  });

  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }), d);
  const navyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f1e36, roughness: 0.42, metalness: 0.4 }), d);
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb07c4f, roughness: 0.62 }), d);

  // 1. Fruit Stand (fruit_stand / 水果)
  const fruitGroup = new THREE.Group();
  const bin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.86, 1.15), d), woodMat);
  bin.position.y = 0.43;
  fruitGroup.add(bin);
  const fruitColors = [0xef4444, 0xf97316, 0x22c55e, 0xfacc15];
  fruitColors.forEach((col, i) => {
    for (let j = 0; j < 4; j++) {
      const f = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.11, 14, 14), d),
        trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }), d)
      );
      f.position.set(-0.9 + i * 0.6 + (j % 2) * 0.16, 0.94, -0.22 + Math.floor(j / 2) * 0.3);
      fruitGroup.add(f);
    }
  });
  fruitGroup.position.set(-2.9, 0, -2.1);
  registerProp(room, props, 'fruit_stand', fruitGroup, new THREE.Vector3(-2.9, 1.48, -2.1), new THREE.Vector3(0.9, 1.0, 2.7), [bin]);

  // 2. Shopping Cart (shopping_cart / 购物车)
  const cartGroup = new THREE.Group();
  const basket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.76, 0.56, 1.05), d),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.65, wireframe: false }), d)
  );
  basket.position.y = 0.66;
  cartGroup.add(basket);
  const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 12), d), navyMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.0, 0.54);
  cartGroup.add(handle);
  for (const [wx, wz] of [[-0.3, -0.38], [0.3, -0.38], [-0.3, 0.38], [0.3, 0.38]]) {
    const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), d), navyMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.09, wz);
    cartGroup.add(wheel);
  }
  cartGroup.position.set(0.25, 0, 1.35);
  cartGroup.rotation.y = 0.4;
  registerProp(room, props, 'shopping_cart', cartGroup, new THREE.Vector3(0.25, 1.36, 1.35), new THREE.Vector3(0.5, 0.85, 2.4), [basket]);

  // 3. Rice & Pantry Shelf (rice_shelf / 米饭)
  const shelfGroup = new THREE.Group();
  const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 2.3, 0.65), d), steelMat);
  frame.position.y = 1.15;
  shelfGroup.add(frame);
  for (const sy of [0.6, 1.25, 1.85]) {
    for (let sx = -0.95; sx <= 0.95; sx += 0.62) {
      const bag = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.46, 0.38, 0.35), d),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }), d)
      );
      bag.position.set(sx, sy + 0.12, 0.19);
      shelfGroup.add(bag);
    }
  }
  shelfGroup.position.set(-0.2, 0, -4.45);
  registerProp(room, props, 'rice_shelf', shelfGroup, new THREE.Vector3(-0.2, 2.55, -4.45), new THREE.Vector3(0.3, 0.3, 3.6), [frame]);

  // 4. Cashier Counter (cashier / 收银员)
  const cashGroup = new THREE.Group();
  const desk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.95, 0.95), d), navyMat);
  desk.position.y = 0.475;
  cashGroup.add(desk);
  const reg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.42, 0.45), d), steelMat);
  reg.position.set(0.65, 1.16, 0);
  cashGroup.add(reg);
  cashGroup.position.set(3.2, 0, 0.85);
  registerProp(room, props, 'cashier', cashGroup, new THREE.Vector3(3.2, 1.72, 0.85), new THREE.Vector3(-0.8, 0.9, 2.6), [desk, reg]);

  // 5. Beverage Cooler (beverage_cooler / 饮料)
  const coolerGroup = new THREE.Group();
  const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 2.55, 0.95), d), steelMat);
  body.position.y = 1.275;
  coolerGroup.add(body);
  const glassFront = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.1, 2.1), d),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 }), d)
  );
  glassFront.position.set(0, 1.32, 0.49);
  coolerGroup.add(glassFront);
  coolerGroup.position.set(3.55, 0, -4.3);
  registerProp(room, props, 'beverage_cooler', coolerGroup, new THREE.Vector3(3.55, 2.8, -4.3), new THREE.Vector3(-0.8, 0.35, 3.6), [body]);

  // 6. Price Signboard (price_sign / 价格)
  const signGroup = new THREE.Group();
  const signTex = makeCanvasTexture(
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#03152A';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 8;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#E0F2FE';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('今日特价 · PRICE', 44, 92);
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('水果 ¥12 / kg', 68, 178);
    },
    maxAniso,
    d
  );
  const signBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 1.2, 0.1), d),
    trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.3 }), d)
  );
  signBoard.position.y = 2.75;
  signGroup.add(signBoard);
  signGroup.position.set(-2.9, 0, -4.95);
  registerProp(room, props, 'price_sign', signGroup, new THREE.Vector3(-2.9, 3.55, -4.9), new THREE.Vector3(0.4, 0.1, 3.5), [signBoard]);

  return {
    group: room,
    props,
    disposables: d,
    defaultCamPos: new THREE.Vector3(5.6, 4.3, 6.6),
    defaultTarget: new THREE.Vector3(0, 1.2, -1.6),
    fpvCamPos: new THREE.Vector3(0, 1.7, 3.8),
    fpvTarget: new THREE.Vector3(-0.6, 1.4, -2.8),
  };
}

export function buildToeicRoom(roomId: VRRoomId, maxAniso: number): BuiltRoom {
  const disposables: BuiltRoom['disposables'] = {
    textures: [],
    materials: [],
    geometries: [],
  };
  if (roomId === 'airport') return buildAirportRoom(disposables, maxAniso);
  if (roomId === 'conference') return buildConferenceRoom(disposables, maxAniso);
  if (roomId === 'cafe_zh') return buildCafeZhRoom(disposables, maxAniso);
  if (roomId === 'market_zh') return buildMarketZhRoom(disposables, maxAniso);
  return buildOfficeRoom(disposables, maxAniso);
}

export function disposeBuiltRoom(built: BuiltRoom) {
  built.disposables.geometries.forEach((g) => g.dispose());
  built.disposables.materials.forEach((m) => m.dispose());
  built.disposables.textures.forEach((t) => t.dispose());
}
