// Основные переменные
let scene, camera, renderer;
let cube;
let light;

// Управление клавиатурой
const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  ArrowUp: false,
  ArrowLeft: false,
  ArrowDown: false,
  ArrowRight: false
};

// Скорость движения камеры
const moveSpeed = 0.1;

// Управление мышью
let mouseX = 0, mouseY = 0;
let isMouseDown = false;
let initialCameraPosition = null;

// Инициализация сцены
function init() {
  // Создание сцены
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  // Создание камеры
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(15, 5, 5);
  camera.lookAt(0, 1, 0); // Смотрим на куб, который находится в (0, 1, 0)

  console.log('Начальная позиция камеры:', camera.position);

  // Создание рендерера
  renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('canvas'),
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Создание куба
  createCube();

  // Создание освещения
  createLight();

  // Обработчики событий
  setupEventListeners();

  // Запуск анимации
  animate();
}

// Создание куба
function createCube() {
  const geometry = new THREE.BoxGeometry(10, 2, 2);
  const material = new THREE.MeshPhongMaterial({
    color: 0xff6b6b,
    shininess: 100
  });

  cube = new THREE.Mesh(geometry, material);
  cube.position.set(0, 1, 0); // Поднимаем куб над плоскостью
  cube.castShadow = true;
  cube.receiveShadow = true;

  scene.add(cube);

  // Создание плоскости-основания для теней
  const planeGeometry = new THREE.PlaneGeometry(20, 20);
  const planeMaterial = new THREE.MeshLambertMaterial({
    color: 0x2c3e50,
    transparent: true,
    opacity: 0.8
  });
  const plane = new THREE.Mesh(planeGeometry, planeMaterial);
  plane.rotation.x = -Math.PI / 2; // Поворачиваем плоскость горизонтально
  plane.position.y = 0; // Плоскость на уровне y=0
  plane.receiveShadow = true; // Плоскость может получать тени

  scene.add(plane);
}

// Создание освещения
function createLight() {
  // Направленный свет
  light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(5, 10, 5); // Изменяем позицию для лучших теней
  light.castShadow = true;

  // Настройки теней
  light.shadow.mapSize.width = 2048;
  light.shadow.mapSize.height = 2048;
  light.shadow.camera.near = 0.5;
  light.shadow.camera.far = 50;
  light.shadow.camera.left = -15;
  light.shadow.camera.right = 15;
  light.shadow.camera.top = 15;
  light.shadow.camera.bottom = -15;

  // Направляем свет на куб
  light.target.position.set(0, 0, 0);

  scene.add(light);
  scene.add(light.target); // Добавляем цель света в сцену
}

// Настройка обработчиков событий
function setupEventListeners() {
  // Обработка нажатий клавиш
  document.addEventListener('keydown', (event) => {
    if (keys.hasOwnProperty(event.key)) {
      keys[event.key] = true;
    }
  });

  document.addEventListener('keyup', (event) => {
    if (keys.hasOwnProperty(event.key)) {
      keys[event.key] = false;
    }
  });

  // Обработка мыши
  document.addEventListener('mousedown', (event) => {
    isMouseDown = true;
    mouseX = event.clientX;
    mouseY = event.clientY;
    // Сохраняем начальную позицию камеры
    initialCameraPosition = camera.position.clone();
  });

  document.addEventListener('mouseup', () => {
    isMouseDown = false;
  });


  document.addEventListener('mousemove', (event) => {
    if (isMouseDown) {
      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;

      // Уменьшаем чувствительность для более плавного управления
      const sensitivity = 0.005;

      // Вращение камеры вокруг куба
      const radius = camera.position.distanceTo(cube.position);
      const theta = Math.atan2(camera.position.x, camera.position.z) + deltaX * sensitivity;
      const phi = Math.acos(camera.position.y / radius) + deltaY * sensitivity;

      // Ограничиваем вертикальное вращение
      const minPhi = 0.1;
      const maxPhi = Math.PI - 0.1;
      const clampedPhi = Math.max(minPhi, Math.min(maxPhi, phi));

      // Устанавливаем новую позицию камеры
      camera.position.x = radius * Math.sin(clampedPhi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(clampedPhi);
      camera.position.z = radius * Math.sin(clampedPhi) * Math.cos(theta);

      // Обновляем координаты мыши
      mouseX = event.clientX;
      mouseY = event.clientY;
    }
  });

  // Обработка изменения размера окна
  window.addEventListener('resize', onWindowResize);

  // Обработка кнопки сброса камеры
  document.getElementById('resetBtn').addEventListener('click', () => {
    camera.position.set(15, 5, 5);
    camera.lookAt(0, 1, 0);
  });
}

// Обработка изменения размера окна
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Обновление позиции камеры
function updateCamera() {
  // Получаем направление взгляда камеры
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);

  // Получаем правый вектор (перпендикуляр к направлению взгляда)
  const right = new THREE.Vector3();
  right.crossVectors(direction, camera.up).normalize();

  // Движение вперед/назад (W/S или стрелки вверх/вниз)
  if (keys.w || keys.ArrowUp) {
    camera.position.add(direction.clone().multiplyScalar(moveSpeed));
  }
  if (keys.s || keys.ArrowDown) {
    camera.position.add(direction.clone().multiplyScalar(-moveSpeed));
  }

  // Движение влево/вправо (A/D или стрелки влево/вправо)
  if (keys.a || keys.ArrowLeft) {
    camera.position.add(right.clone().multiplyScalar(-moveSpeed));
  }
  if (keys.d || keys.ArrowRight) {
    camera.position.add(right.clone().multiplyScalar(moveSpeed));
  }

  // Камера всегда смотрит на куб
  camera.lookAt(cube.position);
}

// Анимация
function animate() {
  requestAnimationFrame(animate);

  // Обновление позиции камеры
  updateCamera();


  // Рендеринг
  renderer.render(scene, camera);
}

// Инициализация при загрузке страницы
window.addEventListener('load', init);