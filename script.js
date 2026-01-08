// =============================================
// SCENE + RENDERER + CAMERA
// =============================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("#bg"),
  antialias: true
});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.z = 50;

// =============================================
// 1) GEAR GEOMETRY
// =============================================
function createGear(radius, teeth, thickness) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const angle = i * step;
    const outer = radius + (i % 2 === 0 ? 4 : -2);
    const x = outer * Math.cos(angle);
    const y = outer * Math.sin(angle);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();

  const extrudeSettings = {
    steps: 2,
    depth: thickness,
    bevelEnabled: true,
    bevelSize: 1,
    bevelThickness: 0.5
  };

  return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}

const gearGeometry = createGear(12, 20, 5);
const gearMaterial = new THREE.MeshStandardMaterial({
  color: 0xffc200,
  metalness: 1,
  roughness: 0.2
});
const gear = new THREE.Mesh(gearGeometry, gearMaterial);
gear.position.z = 0;
scene.add(gear);

// =============================================
// 2) SHAFT
// =============================================
const shaftGeometry = new THREE.CylinderGeometry(3, 3, 30, 32);
const shaftMaterial = new THREE.MeshStandardMaterial({
  color: 0xd6d6d6,
  metalness: 1,
  roughness: 0.25
});
const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
shaft.rotation.x = Math.PI / 2;
scene.add(shaft);

// =============================================
// 3) BEARINGS
// =============================================
function createBearing(positionZ) {
  const ringGeometry = new THREE.TorusGeometry(7, 1, 16, 100);
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xb0b0b0,
    metalness: 1,
    roughness: 0.3
  });

  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.z = positionZ;
  return ring;
}

const bearing1 = createBearing(-8);
const bearing2 = createBearing(8);
scene.add(bearing1, bearing2);

// =============================================
// 4) SMOKE EFFECT
// =============================================
const smokeParticles = [];
const smokeTexture = new THREE.TextureLoader().load(
  "https://threejs.org/examples/textures/sprites/smoke.png"
);

for (let i = 0; i < 40; i++) {
  const smokeMaterial = new THREE.SpriteMaterial({
    map: smokeTexture,
    opacity: 0.15
  });

  const particle = new THREE.Sprite(smokeMaterial);
  particle.position.set(
    (Math.random() - 0.5) * 30,
    (Math.random() - 0.5) * 20,
    -20
  );
  particle.scale.set(25, 25, 25);

  scene.add(particle);
  smokeParticles.push(particle);
}

// =============================================
// LIGHTS
// =============================================
const pointLight = new THREE.PointLight(0xffffff, 1.5);
pointLight.position.set(30, 30, 30);
scene.add(pointLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

// =============================================
// STARS BACKGROUND
// =============================================
function addStar() {
  const geo = new THREE.SphereGeometry(0.1, 12, 12);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const star = new THREE.Mesh(geo, mat);
  const [x, y, z] = Array(3)
    .fill()
    .map(() => THREE.MathUtils.randFloatSpread(200));
  star.position.set(x, y, z);
  scene.add(star);
}
Array(400).fill().forEach(addStar);

// =============================================
// MOUSE INTERACTION
// =============================================
let mouseX = 0;
let mouseY = 0;

document.addEventListener("mousemove", (e) => {
  mouseX = e.clientX - window.innerWidth / 2;
  mouseY = e.clientY - window.innerHeight / 2;
});

// =============================================
// PARTICLE EXPLOSION ON CLICK
// =============================================
function explodeParticles() {
  for (let i = 0; i < 70; i++) {
    const geo = new THREE.SphereGeometry(0.3, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const p = new THREE.Mesh(geo, mat);

    p.position.copy(gear.position);

    const dx = (Math.random() - 0.5) * 12;
    const dy = (Math.random() - 0.5) * 12;
    const dz = (Math.random() - 0.5) * 12;

    scene.add(p);

    const speed = 0.03 + Math.random() * 0.05;

    function animateParticle() {
      p.position.x += dx * speed;
      p.position.y += dy * speed;
      p.position.z += dz * speed;

      p.material.opacity -= 0.02;
      if (p.material.opacity <= 0) {
        scene.remove(p);
        return;
      }
      requestAnimationFrame(animateParticle);
    }
    animateParticle();
  }
}

document.addEventListener("click", explodeParticles);

// =============================================
// 3D TEXT LOGOS (CAD Software)
// =============================================
let logosArray = [];
const fontLoader = new THREE.FontLoader();

fontLoader.load(
  "https://threejs.org/examples/fonts/helvetiker_bold.typeface.json",
  function (font) {
    function create3DText(text, x, y, z) {
      const textGeometry = new THREE.TextGeometry(text, {
        font: font,
        size: 4,
        height: 1.5,
        bevelEnabled: true,
        bevelThickness: 0.3,
        bevelSize: 0.25,
        bevelSegments: 3
      });

      const textMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 1,
        roughness: 0.1
      });

      const mesh = new THREE.Mesh(textGeometry, textMaterial);
      mesh.position.set(x, y, z);
      mesh.rotation.y = Math.PI / 8;
      scene.add(mesh);

      return mesh;
    }

    // Create Text Logos
    const txtAutoCAD = create3DText("AutoCAD", -28, 12, 0);
    const txtSolidWorks = create3DText("SolidWorks", -28, -10, 0);
    const txtCATIA = create3DText("CATIA", 28, -10, 0);
    const txtCreo = create3DText("CREO", 28, 12, 0);

    logosArray = [txtAutoCAD, txtSolidWorks, txtCATIA, txtCreo];
  }
);

// =============================================
// ANIMATION LOOP (with LOGO animation inside)
// =============================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  // Gear rotation
  gear.rotation.x += 0.002;
  gear.rotation.y += 0.005;

  // Bearings rotation
  bearing1.rotation.y += 0.01;
  bearing2.rotation.y -= 0.01;

  // Interactive movement
  gear.rotation.y += mouseX * 0.00005;
  gear.rotation.x += mouseY * 0.00005;

  // Smoke movement
  smokeParticles.forEach((p) => {
    p.position.x += (Math.random() - 0.5) * 0.05;
    p.position.y += (Math.random() - 0.5) * 0.05;
  });

  // 3D Text Logo Animation
  if (logosArray.length > 0) {
    logosArray.forEach((logo, i) => {
      logo.rotation.y += 0.002;
      logo.position.y += Math.sin(t * 1.2 + i) * 0.02;
      logo.lookAt(camera.position);
    });
  }

  renderer.render(scene, camera);
}

animate();

// =============================================
// RESIZE HANDLER
// =============================================
window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});
document.querySelectorAll(".skill-3d").forEach(el => {
    let logo = el.getAttribute("data-logo");

    // Unique colors for every skill
    const colors = {
        "A": "#FF4C29",      // AutoCAD (Orange-Red)
        "SW": "#FF004D",     // SolidWorks Red
        "C": "#0092FF",      // CATIA Blue
        "CR": "#00C896",     // Creo Green
        "Py": "#FFD43B",     // Python Yellow
        "Sec": "#00E5FF",    // Cybersecurity Cyan
        "Web": "#9B59B6",    // Web Purple
        "Ps": "#31A8FF"      // Photoshop Blue
    };

    el.style.color = colors[logo];
    el.style.borderColor = colors[logo];
    el.style.boxShadow = `0 0 25px ${colors[logo]}55`;
});
document.querySelectorAll(".skill-3d").forEach(el => {
    let logo = el.getAttribute("data-logo");

    // Unique colors for every skill
    const colors = {
        "A": "#FF4C29",      // AutoCAD (Orange-Red)
        "SW": "#FF004D",     // SolidWorks Red
        "C": "#0092FF",      // CATIA Blue
        "CR": "#00C896",     // Creo Green
        "Py": "#FFD43B",     // Python Yellow
        "Sec": "#00E5FF",    // Cybersecurity Cyan
        "Web": "#9B59B6",    // Web Purple
        "Ps": "#31A8FF"      // Photoshop Blue
    };

    el.style.color = colors[logo];
    el.style.borderColor = colors[logo];
    el.style.boxShadow = `0 0 25px ${colors[logo]}55`;
});
const colors = {
    "A": "#FF4C29",
    "SW": "#FF004D",
    "C": "#0092FF",
    "CR": "#00C896",
    "ED": "#F1C40F",
    "D2": "#FF8C00",
    "D3": "#2980B9",
    "EV": "#8E44AD",
    "MS": "#16A085",
    "AD": "#2ECC71",
    "TD": "#D35400",
    "Py": "#FFD43B",
    "JS": "#F7DF1E",
    "Net": "#1ABC9C",
    "Ps": "#31A8FF",
    "PS": "#E91E63",
    "Doc": "#E67E22"
};
