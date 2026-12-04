import {RenderDaddy} from "./Engine/RenderDaddy.js";


const canvas = document.querySelector("#canvas");
const renderDaddy = new RenderDaddy(canvas);
await renderDaddy.init();


const scene = new RenderDaddy.Scene3D();

// you can add lights to the scene, and they will be used for lighting 
// calculations in the shaders. 
const light1 = new RenderDaddy.Light3D(
    [1.0,0.0,0.0],
    [1.0,1.0,1.0],
    0.85,
    0.75,
    100.0,
    true
);

const light2 = new RenderDaddy.Light3D();

light2.direction = [0.0, 1.0, 0.0];
light2.color = [1.0, 1.0, 1.0];
light2.diffuseStrength = 0.85;
light2.specularStrength = 0.75;
light2.shininess = 100.0;
light2.enabled = true;

const light3 = new RenderDaddy.Light3D();



scene.addLight(light1);
scene.addLight(light2);
scene.addLight(light3);


// The scene has an ambient color and strength, which is used 
// to calculate the ambient light contribution to the 
// final color of each fragment. 
scene.ambientColor = [0.8, 0.8, 0.8];
scene.ambientStrength = 0.4;






// set up rendering data for a cube mesh 
// [v0x, v0y, v0z, v1x, v1y, v1z, ...]
const vertices = [
     1,  1,  1,
     1,  1, -1,
     1, -1,  1,
     1, -1, -1,
    -1,  1,  1,
    -1,  1, -1,
    -1, -1,  1,
    -1, -1, -1
];
// Triangle Data should reference the vertices by triads of values
const triangles = [
    // Front (+Z)
    6, 2, 0,
    6, 0, 4,

    // Back (-Z)
    3, 7, 5,
    3, 5, 1,

    // Right (+X)
    2,3,1,
    2,1,0,

    // Left (-X)
    4, 5, 6,
    5, 7, 6,

    // Top (+Y)
    4, 0, 1,
    4, 1, 5,

    // Bottom (-Y)
    7, 2, 6,
    7, 3, 2
];
// Edge Data e1v1, e1v2, e2v1, e2v2, ... 
// each edge is defined by two vertex indices
const edges = [
    // Front (+Z)
    0,4,
    4,6,
    6,2,
    2,0,
    // Back (-Z)
    1,5,
    5,7,
    7,3,
    3,1,
    //connect front and back
    0,1,
    4,5,
    6,7,
    2,3
]



// Each triangle needs a color
// Each color is an RGB triplet.
const faceColors = [];

const faceColorOptions = [
    
    [1, 0, 0], // Front: red

    [0, 1, 0], // Back: green

    [0, 0, 1], // Right: blue

    [1, 1, 0], // Left: yellow

    [1, 0, 1], // Top: magenta

    [0, 1, 1]  // Bottom: cyan
];

for (const color of faceColorOptions) {
    for (let i = 0; i < 2; i++) {
        faceColors.push(...color);
    }
}
console.log("Face colors length:", faceColors.length);



const baseMesh = new RenderDaddy.Mesh3D(vertices, triangles, faceColors, edges, [0,0,0]);

const cubes = [];

//populate the sceen with 1000 base Meshes randomly distributed in a 20x20x20 cube centered at the origin
for (let i = 0; i < 1000; i++) {
    const mesh = new RenderDaddy.Mesh3D(
        baseMesh.vertices,
        baseMesh.triangles,
        baseMesh.faceColors,
        baseMesh.edges,
    );

    mesh.position = [
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 50
    ];

    cubes.push(mesh);
    scene.addMesh(mesh);
}

// main animation loop
let previousTime = 0;

function loop(timestamp) {

    // Delta time in seconds
    const deltaTime = previousTime === 0
        ? 0
        : (timestamp - previousTime) / 1000;

    previousTime = timestamp;

    update(deltaTime);
    renderDaddy.render(
        scene
    );


    requestAnimationFrame(loop);
}

/* =========================================================
   UPDATE
========================================================= */

// randomly move the cubes around and remove them if they leave the 20x20x20 cube centered at the origin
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
        cube.position[0] += dx * 0.0;
        cube.position[1] += dy * 0.0;
        cube.position[2] += dz * 0.0;

        // Check whether the cube has left the region
        const [x, y, z] = cube.position;

        if (
            Math.abs(x) > 50 ||
            Math.abs(y) > 50 ||
            Math.abs(z) > 50
        ) {
            scene.removeMesh(cube);
            cubes.splice(i, 1);
        }
    }
}


// Start
requestAnimationFrame(loop);