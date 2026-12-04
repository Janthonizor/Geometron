import {Geometron} from "./Geometron.js";

const canvas = document.querySelector("#canvas");

const geometron = new Geometron(canvas);

const scene = new Geometron.Scene3D();
const camera = new Geometron.Camera3D();
let time = 0.0;
let elapsedTime = 0.0;



// set up rendering data for a cube mesh
const triangles = [
    // Front (+Z)
    -1, -1,  1,
     1, -1,  1,
     1,  1,  1,

    -1, -1,  1,
     1,  1,  1,
    -1,  1,  1,

    // Back (-Z)
     1, -1, -1,
    -1, -1, -1,
    -1,  1, -1,

     1, -1, -1,
    -1,  1, -1,
     1,  1, -1,

    // Right (+X)
     1, -1,  1,
     1, -1, -1,
     1,  1, -1,

     1, -1,  1,
     1,  1, -1,
     1,  1,  1,

    // Left (-X)
    -1, -1, -1,
    -1, -1,  1,
    -1,  1,  1,

    -1, -1, -1,
    -1,  1,  1,
    -1,  1, -1,

    // Top (+Y)
    -1,  1,  1,
     1,  1,  1,
     1,  1, -1,

    -1,  1,  1,
     1,  1, -1,
    -1,  1, -1,

    // Bottom (-Y)
    -1, -1, -1,
     1, -1, -1,
     1, -1,  1,

    -1, -1, -1,
     1, -1,  1,
    -1, -1,  1
];

const colors = [];

const faceColors = [
    [1, 0, 0], // Front: red
    [0, 1, 0], // Back: green
    [0, 0, 1], // Right: blue
    [1, 1, 0], // Left: yellow
    [1, 0, 1], // Top: magenta
    [0, 1, 1]  // Bottom: cyan
];

for (const color of faceColors) {
    for (let i = 0; i < 6; i++) {
        colors.push(...color);
    }
}
// create a thousand cube meshes with random positions and add them to the scene
const cubes = [];

const baseMesh = new Geometron.Mesh3D(triangles, colors);


for (let i = 0; i < 1000; i++) {
    const mesh = new Geometron.Mesh3D(
        baseMesh.triangles,
        baseMesh.colors
    );

    mesh.position = [
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
    ];

    cubes.push(mesh);
    scene.addMesh(mesh);
}




// setup the viewport area
const viewport = new Geometron.Viewport3D(
    0.1, 0.1,
    0.9, 0.9
);
// create the camera input manager
const cameraInputManager = new Geometron.CameraInputManager(canvas, viewport, camera);



function resize() {
    geometron.resize(
        window.innerWidth,
        window.innerHeight
    );
}
// resize the canvas to fill the window and update the viewport
window.addEventListener("resize", resize);

resize();


// load the WebGL context and initialize the renderer
time = performance.now();
await geometron.init();
elapsedTime = performance.now() - time;
console.log("Renderer initialized in", elapsedTime, "ms");


// connect camera input
cameraInputManager.connect();




let previousTime = 0;

function loop(timestamp) {
    time = timestamp;
    // Delta time in seconds
    const deltaTime = previousTime === 0
        ? 0
        : (timestamp - previousTime) / 1000;

    previousTime = timestamp;

    update(deltaTime);
    render();


    requestAnimationFrame(loop);
}

/* =========================================================
   UPDATE
========================================================= */

function update(deltaTime) {
    for (let i = cubes.length - 1; i >= 0; i--) {
        const cube = cubes[i];

        // Generate a random movement direction
        let dx = Math.random() - 0.5;
        let dy = Math.random() - 0.5;
        let dz = Math.random() - 0.5;

        // Normalize the direction
        const length = Math.sqrt(
            dx * dx + dy * dy + dz * dz
        );

        dx /= length;
        dy /= length;
        dz /= length;

        // Move exactly 0.1 world units
        cube.position[0] += dx * 0.2;
        cube.position[1] += dy * 0.2;
        cube.position[2] += dz * 0.2;

        // Check whether the cube has left the region
        const [x, y, z] = cube.position;

        if (
            Math.abs(x) > 20 ||
            Math.abs(y) > 20 ||
            Math.abs(z) > 20
        ) {
            scene.removeMesh(cube);
            cubes.splice(i, 1);
        }
    }
}

/* =========================================================
   RENDER
========================================================= */

function render() {

    geometron.render(
        scene,
        camera,
        viewport
    );
}

// Start
requestAnimationFrame(loop);