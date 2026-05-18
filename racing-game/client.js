import * as THREE from 'three';

// ==================== 输入与物理 ====================
const inputState = { gas: false, brake: false, left: false, right: false };
const physics = {
  speed: 0,
  maxSpeed: 0.55,
  maxReverse: 0.25,
  acceleration: 0.012,
  brakeForce: 0.018,
  friction: 0.008,
  turnSpeed: 0.035,
};

// ==================== Three.js 场景 ====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 40, 120);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-container').appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
dirLight.position.set(30, 50, 20);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 150;
dirLight.shadow.camera.left = -60;
dirLight.shadow.camera.right = 60;
dirLight.shadow.camera.top = 60;
dirLight.shadow.camera.bottom = -60;
scene.add(dirLight);

// ==================== 赛道 ====================
function createTrack() {
  const groundGeo = new THREE.PlaneGeometry(200, 200);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.9, metalness: 0.1 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const curbMat = new THREE.MeshStandardMaterial({ color: 0xcc3333 });
  const curbGeo = new THREE.BoxGeometry(200, 0.6, 2);
  const curbLeft = new THREE.Mesh(curbGeo, curbMat);
  curbLeft.position.set(0, 0.3, -22);
  curbLeft.castShadow = true;
  curbLeft.receiveShadow = true;
  scene.add(curbLeft);
  const curbRight = new THREE.Mesh(curbGeo, curbMat);
  curbRight.position.set(0, 0.3, 22);
  curbRight.castShadow = true;
  curbRight.receiveShadow = true;
  scene.add(curbRight);

  const grassGeo = new THREE.PlaneGeometry(200, 60);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 1 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.05;
  grass.receiveShadow = true;
  scene.add(grass);

  const barrierMat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
  const barrierGeo = new THREE.BoxGeometry(3, 1.5, 0.8);
  for (let i = -80; i <= 80; i += 30) {
    const b1 = new THREE.Mesh(barrierGeo, barrierMat);
    b1.position.set(i, 0.75, -10);
    b1.castShadow = true;
    scene.add(b1);
    const b2 = new THREE.Mesh(barrierGeo, barrierMat);
    b2.position.set(i + 15, 0.75, 10);
    b2.castShadow = true;
    scene.add(b2);
  }

  const lineGeo = new THREE.PlaneGeometry(8, 1);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const line1 = new THREE.Mesh(lineGeo, lineMat);
  line1.rotation.x = -Math.PI / 2;
  line1.position.set(0, 0.01, -2);
  scene.add(line1);
  const line2 = new THREE.Mesh(lineGeo, lineMat);
  line2.rotation.x = -Math.PI / 2;
  line2.position.set(0, 0.01, 2);
  scene.add(line2);
}
createTrack();

// ==================== 本地赛车 ====================
const car = new THREE.Group();
const bodyGeo = new THREE.BoxGeometry(2.2, 0.8, 4.2);
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.3, metalness: 0.4 });
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.position.y = 0.7;
body.castShadow = true;
body.receiveShadow = true;
car.add(body);

const cabinGeo = new THREE.BoxGeometry(1.6, 0.6, 2.2);
const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.4, metalness: 0.3 });
const cabin = new THREE.Mesh(cabinGeo, cabinMat);
cabin.position.y = 1.4;
cabin.position.z = -0.3;
cabin.castShadow = true;
car.add(cabin);

const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.35, 16);
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
const wheelPositions = [
  { x: -1.1, z: 1.4 },
  { x: 1.1, z: 1.4 },
  { x: -1.1, z: -1.4 },
  { x: 1.1, z: -1.4 },
];
wheelPositions.forEach((pos) => {
  const wheel = new THREE.Mesh(wheelGeo, wheelMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(pos.x, 0.4, pos.z);
  wheel.castShadow = true;
  car.add(wheel);
});

const lightGeo = new THREE.BoxGeometry(0.5, 0.2, 0.1);
const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
const headLightL = new THREE.Mesh(lightGeo, lightMat);
headLightL.position.set(-0.6, 0.7, 2.11);
car.add(headLightL);
const headLightR = new THREE.Mesh(lightGeo, lightMat);
headLightR.position.set(0.6, 0.7, 2.11);
car.add(headLightR);

car.position.set(0, 0, 0);
scene.add(car);

// ==================== 键盘控制 ====================
function onKeyDown(e) {
  switch (e.key.toLowerCase()) {
    case 'w': case 'arrowup': inputState.gas = true; break;
    case 's': case 'arrowdown': inputState.brake = true; break;
    case 'a': case 'arrowleft': inputState.left = true; break;
    case 'd': case 'arrowright': inputState.right = true; break;
  }
}
function onKeyUp(e) {
  switch (e.key.toLowerCase()) {
    case 'w': case 'arrowup': inputState.gas = false; break;
    case 's': case 'arrowdown': inputState.brake = false; break;
    case 'a': case 'arrowleft': inputState.left = false; break;
    case 'd': case 'arrowright': inputState.right = false; break;
  }
}
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);

// ==================== 触摸控制 ====================
const btnGas = document.getElementById('btn-gas');
const btnBrake = document.getElementById('btn-brake');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

function addTouchListeners(btn, key) {
  const start = (e) => { e.preventDefault(); inputState[key] = true; btn.classList.add('active'); };
  const end = (e) => { e.preventDefault(); inputState[key] = false; btn.classList.remove('active'); };
  btn.addEventListener('touchstart', start, { passive: false });
  btn.addEventListener('touchend', end, { passive: false });
  btn.addEventListener('touchcancel', end, { passive: false });
  btn.addEventListener('mousedown', start);
  btn.addEventListener('mouseup', end);
  btn.addEventListener('mouseleave', end);
}
addTouchListeners(btnGas, 'gas');
addTouchListeners(btnBrake, 'brake');
addTouchListeners(btnLeft, 'left');
addTouchListeners(btnRight, 'right');

// ==================== 车辆物理 & 相机 ====================
function updateCarPhysics(dt) {
  if (inputState.gas) {
    physics.speed += physics.acceleration;
  } else if (inputState.brake) {
    physics.speed -= physics.brakeForce;
  }
  if (!inputState.gas && !inputState.brake) {
    if (physics.speed > 0) physics.speed = Math.max(0, physics.speed - physics.friction);
    else if (physics.speed < 0) physics.speed = Math.min(0, physics.speed + physics.friction);
  }
  physics.speed = Math.max(-physics.maxReverse, Math.min(physics.maxSpeed, physics.speed));

  if (Math.abs(physics.speed) > 0.01) {
    const dir = physics.speed > 0 ? 1 : -1;
    if (inputState.left) car.rotation.y += physics.turnSpeed * dir;
    if (inputState.right) car.rotation.y -= physics.turnSpeed * dir;
  }

  car.position.x += Math.sin(car.rotation.y) * physics.speed;
  car.position.z += Math.cos(car.rotation.y) * physics.speed;
  car.position.x = Math.max(-95, Math.min(95, car.position.x));
  car.position.z = Math.max(-95, Math.min(95, car.position.z));
}

const cameraOffset = new THREE.Vector3(0, 5, -10);
const currentCameraPos = new THREE.Vector3();
const currentLookAt = new THREE.Vector3();

function updateCamera() {
  const offset = cameraOffset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y);
  const targetPos = car.position.clone().add(offset);
  const targetLookAt = car.position.clone();
  currentCameraPos.lerp(targetPos, 0.08);
  currentLookAt.lerp(targetLookAt, 0.08);
  camera.position.copy(currentCameraPos);
  camera.lookAt(currentLookAt);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==================== 多人联机 ====================
let ws = null;
let isConnected = false;
const remoteCars = new Map();

const connStatus = document.getElementById('conn-status');
const playerCount = document.getElementById('player-count');
const nicknameInput = document.getElementById('nickname');

const joinBtn = document.createElement('button');
joinBtn.id = 'join-btn';
joinBtn.textContent = '加入游戏';
const uiRow = document.querySelector('#top-ui .ui-row');
if (uiRow) uiRow.appendChild(joinBtn);

function createRemoteCar(colorHex) {
  const group = new THREE.Group();
  const bGeo = new THREE.BoxGeometry(2.2, 0.8, 4.2);
  const bMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.4 });
  const b = new THREE.Mesh(bGeo, bMat);
  b.position.y = 0.7;
  b.castShadow = true;
  group.add(b);

  const cGeo = new THREE.BoxGeometry(1.6, 0.6, 2.2);
  const cMat = new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.4, metalness: 0.3 });
  const c = new THREE.Mesh(cGeo, cMat);
  c.position.y = 1.4;
  c.position.z = -0.3;
  c.castShadow = true;
  group.add(c);

  const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.35, 16);
  const wMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
  const wPos = [{ x: -1.1, z: 1.4 }, { x: 1.1, z: 1.4 }, { x: -1.1, z: -1.4 }, { x: 1.1, z: -1.4 }];
  wPos.forEach((pos) => {
    const w = new THREE.Mesh(wGeo, wMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(pos.x, 0.4, pos.z);
    w.castShadow = true;
    group.add(w);
  });
  return group;
}

function connect() {
  const name = nicknameInput.value.trim() || '玩家';
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${window.location.host}`);

  connStatus.textContent = '🟡 连接中...';

  ws.onopen = () => {
    isConnected = true;
    ws.send(JSON.stringify({ type: 'join', name }));
    joinBtn.textContent = '已连接';
    joinBtn.style.background = '#2196F3';
    joinBtn.disabled = true;
    updateUI();
  };

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    switch (msg.type) {
      case 'playerList':
        msg.players.forEach((p) => {
          if (!remoteCars.has(p.id)) {
            const group = createRemoteCar(p.color);
            scene.add(group);
            remoteCars.set(p.id, {
              group,
              targetPos: new THREE.Vector3(0, 0, 0),
              targetRotY: 0,
              currentPos: new THREE.Vector3(0, 0, 0),
              initialized: false,
            });
          }
        });
        updateUI();
        break;

      case 'playerJoined':
        if (!remoteCars.has(msg.id)) {
          const group = createRemoteCar(msg.color);
          scene.add(group);
          remoteCars.set(msg.id, {
            group,
            targetPos: new THREE.Vector3(0, 0, 0),
            targetRotY: 0,
            currentPos: new THREE.Vector3(0, 0, 0),
            initialized: false,
          });
        }
        updateUI();
        break;

      case 'playerLeft':
        if (remoteCars.has(msg.id)) {
          const remote = remoteCars.get(msg.id);
          scene.remove(remote.group);
          remoteCars.delete(msg.id);
        }
        updateUI();
        break;

      case 'state':
        if (remoteCars.has(msg.id)) {
          const remote = remoteCars.get(msg.id);
          if (msg.position) {
            remote.targetPos.set(msg.position.x, msg.position.y, msg.position.z);
            if (!remote.initialized) {
              remote.currentPos.copy(remote.targetPos);
              remote.group.position.copy(remote.targetPos);
            }
          }
          if (msg.rotation) {
            remote.targetRotY = msg.rotation.y || 0;
            if (!remote.initialized) {
              remote.group.rotation.y = remote.targetRotY;
            }
          }
          remote.initialized = true;
        }
        break;
    }
  };

  ws.onclose = () => {
    isConnected = false;
    connStatus.textContent = '🔴 已断开';
    joinBtn.textContent = '加入游戏';
    joinBtn.disabled = false;
    joinBtn.style.background = '#4CAF50';
    remoteCars.forEach((remote) => scene.remove(remote.group));
    remoteCars.clear();
    updateUI();
  };

  ws.onerror = () => {
    connStatus.textContent = '🔴 连接错误';
    joinBtn.textContent = '重试';
    joinBtn.disabled = false;
  };
}

joinBtn.addEventListener('click', () => {
  if (!isConnected) {
    connect();
    joinBtn.textContent = '连接中...';
    joinBtn.disabled = true;
  }
});

function updateUI() {
  const count = remoteCars.size + 1;
  playerCount.textContent = `当前玩家: ${count}`;
  if (isConnected) {
    connStatus.textContent = `🟢 已连接 (${count}人)`;
  }
}

setInterval(() => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'update',
      position: { x: car.position.x, y: car.position.y, z: car.position.z },
      rotation: { x: car.rotation.x, y: car.rotation.y, z: car.rotation.z },
      velocity: {
        x: Math.sin(car.rotation.y) * physics.speed,
        y: 0,
        z: Math.cos(car.rotation.y) * physics.speed,
      },
    }));
  }
}, 50);

function updateRemoteCars() {
  remoteCars.forEach((remote) => {
    if (!remote.initialized) return;
    remote.currentPos.lerp(remote.targetPos, 0.15);
    remote.group.position.copy(remote.currentPos);

    let diff = remote.targetRotY - remote.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    remote.group.rotation.y += diff * 0.15;
  });
}

// ==================== 游戏循环 ====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  updateCarPhysics(dt);
  updateCamera();
  updateRemoteCars();
  renderer.render(scene, camera);
}

animate();

// ==================== 预留接口 ====================
function initMultiplayer() {}
export { initMultiplayer };