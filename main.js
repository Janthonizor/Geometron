import {Geometron} from "./Engine/Geometron.js";
import {Scene3D} from "./Engine/Scene3D.js";
import {Mesh3D} from "./Engine/Mesh3D.js";
import {Viewport3D} from "./Engine/Viewport.js";

const canvas = document.querySelector("#canvas");

const geometron = new Geometron(canvas);
const scene = new Scene3D();

const triangles = [
    -1, -1, 0,
     1, -1, 0,
     0,  1, 0
];

const colors = [
    1, 0, 0,
    0, 1, 0,
    0, 0, 1
];

const mesh = new Mesh3D(triangles, colors);
scene.addMesh(mesh);

const viewport = new Viewport3D(
    0.2, 0.15,
    0.8, 0.85
);

function resize() {

    console.log(
        "Canvas:", canvas.width, canvas.height,
        "Viewport:", viewport
    );
    geometron.resize(
        window.innerWidth,
        window.innerHeight
    );
}

window.addEventListener("resize", resize);

resize();
await geometron.init();
geometron.render(scene, viewport);