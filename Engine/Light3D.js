/* =========================================================
   LIGHT
========================================================= */

export class Light3D {
    constructor() {

        this.direction = [0.0, 1.0, 0.0];

        this.color = [1.0, 1.0, 1.0];

        this.ambientStrength = 0.35;

        this.diffuseStrength = 0.85;

        this.specularStrength = 0.75;

        this.shininess = 80.0;

        this.enabled = true;
    }
}
