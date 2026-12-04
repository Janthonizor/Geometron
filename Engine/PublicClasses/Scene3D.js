import { Mesh3D } from "./Mesh3D.js";
import { Light3D } from "./Light3D.js";

/* =========================================================
   SCENE
========================================================= */

export class Scene3D {
    constructor() {

        this.lights = [];

        this.ambientLight = {
            color: [0.8, 0.8, 0.8],
            strength: 0.35
        }

        this.fog = {
            enabled: false,
            color: [0.1, 0.1, 0.1],
            density: 0.01
        };
        
        this.meshes = [];

        // null = automatic, true = forced on, false = forced off
        this._lightingEnabled = null;
    }

    get lightingEnabled() {
        return this._lightingEnabled ??
            this.lights.some(light => light.enabled);
    }

    set lightingEnabled(value) {
        if (value !== null && typeof value !== "boolean") {
            throw new TypeError(
                "Lighting must be true, false, or null."
            );
        }

        this._lightingEnabled = value;
    }

    setFogEnabled(enabled) {
        if (typeof enabled !== "boolean") {
            throw new TypeError(
                "Fog enabled must be a boolean."
            );
        }
        this.fog.enabled = enabled;
    }

    setFogColor([r, g, b]) {
        this.fog.color = [r, g, b];
    }

    setFogDensity(density) {
        if (typeof density !== "number" || density < 0) {
            throw new TypeError(
                "Fog density must be a non-negative number."
            );
        }
        this.fog.density = density;
    }

    setAmbientLightColor([r, g, b]) {
        this.ambientLight.color = [r, g, b];
    }

    setAmbientLightStrength(strength) {
        if (typeof strength !== "number" || strength < 0) {
            throw new TypeError(
                "Ambient strength must be a non-negative number."
            );
        }
        this.ambientLight.strength = strength;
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

    addLight(light) {
        if (!(light instanceof Light3D)) {
            throw new TypeError("Expected a Light3D instance.");
        }

        if (!this.lights.includes(light)) {
            this.lights.push(light);
        }

        return light;
    }

    removeLight(light) {
        const index = this.lights.indexOf(light);

        if (index !== -1) {
            this.lights.splice(index, 1);
        }
    }

    clear() {
        this.meshes = [];
        this.lights = [];
        this.meshes.length = 0;
        this.lights.length = 0;
    }
}