import { Renderer3D } from "./Engine/Renderer3D.js";

import { Scene3D } from "./Engine/Scene3D.js";
import { Mesh3D } from "./Engine/Mesh3D.js";
import { Light3D } from "./Engine/Light3D.js";

import { Camera3D } from "./Engine/Camera3D.js";
import { Viewport3D } from "./Engine/Viewport.js";

import { CameraInputManager } from "./Engine/CameraInputManager.js";

/* =========================================================
   GEOMETRON
========================================================= */

export class Geometron {

    constructor(canvas) {
        this.canvas = canvas;
        this.renderer = new Renderer3D(canvas);
    }

    async init() {
        await this.renderer.init();
    }

    render(scene, camera, viewport) {
        this.renderer.render(scene, camera, viewport);
    }

    resize(width, height) {
        this.renderer.resize(width, height);
    }

    dispose() {
        this.renderer.dispose();
    }
}

/* =========================================================
   PUBLIC API
========================================================= */

Geometron.Scene3D = Scene3D;
Geometron.Mesh3D = Mesh3D;
Geometron.Light3D = Light3D;

Geometron.Camera3D = Camera3D;
Geometron.Viewport3D = Viewport3D;

Geometron.CameraInputManager = CameraInputManager;