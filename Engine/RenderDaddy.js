import { Renderer3D } from "./PublicClasses/Renderer3D.js";
import { Scene3D } from "./PublicClasses/Scene3D.js";
import { Mesh3D } from "./PublicClasses/Mesh3D.js";
import { Light3D } from "./PublicClasses/Light3D.js";

import { Camera3D } from "./PublicClasses/Camera3D.js";
import { Viewport } from "./PublicClasses/Viewport.js";
import { CameraInputManager } from "./Managers/CameraInputManager.js";


export class RenderDaddy {

    constructor(canvas) {
        this.canvas = canvas;

        this.renderer = new Renderer3D(canvas);

        // Default camera and viewport
        this.camera = new Camera3D();
        this.viewport = new Viewport(0, 0, 1, 1);

        // Automatic camera controls
        this.cameraInput = new CameraInputManager(
            canvas,
            this.viewport,
            this.camera
        );

        this.cameraInput.connect();

        // Automatic canvas resizing
        this.resizeObserver = new ResizeObserver(() => {
            this.resize();
        });

        this.resizeObserver.observe(canvas);

        this.resize();
    }

    async init() {
        await this.renderer.init();
    }

    render(scene) {
        this.renderer.render(
            scene,
            this.camera,
            this.viewport
        );
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();

        const width = Math.round(
            rect.width * window.devicePixelRatio
        );

        const height = Math.round(
            rect.height * window.devicePixelRatio
        );

        if (
            this.canvas.width !== width ||
            this.canvas.height !== height
        ) {
            this.canvas.width = width;
            this.canvas.height = height;

            this.renderer.resize(width, height);
        }
    }

    dispose() {
        this.resizeObserver.disconnect();

        this.cameraInput.disconnect();

        this.renderer.dispose();
    }
}

/* =========================================================
   PUBLIC API
========================================================= */

RenderDaddy.Scene3D = Scene3D;
RenderDaddy.Mesh3D = Mesh3D;
RenderDaddy.Light3D = Light3D;

