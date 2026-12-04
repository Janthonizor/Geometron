import {Renderer3D} from "./Renderer3D.js";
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

    render(scene, viewport) {
        this.renderer.render(scene, viewport);
    }

    resize(width, height) {
        this.renderer.resize(width, height);
    }

    dispose() {
        this.renderer.dispose();
    }
}
