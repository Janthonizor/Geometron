import { Mesh3D } from "./Mesh3D.js"
import { Camera3D } from "./Camera3D.js"
import { Light3D } from "./Light3D.js"

/* =========================================================
   SCENE
========================================================= */

export class Scene3D {
    constructor() {
        this.camera = new Camera3D();
        this.light = new Light3D();

        this.meshes = [];
    }

    addMesh(mesh) {
        if (!(mesh instanceof Mesh3D)) {
            throw new TypeError("Expected a Mesh3D instance.");
        }

        this.meshes.push(mesh);
        return mesh;
    }

    removeMesh(mesh) {
        const index = this.meshes.indexOf(mesh);

        if (index !== -1) {
            this.meshes.splice(index, 1);
        }
    }
    
    updateLight(light) {
        if (!(light instanceof Light3D)) {
            throw new TypeError("Expected a Light3D instance.");
        }
        this.light = light;
    }

    clear() {
        this.meshes.length = 0;
    }
}
