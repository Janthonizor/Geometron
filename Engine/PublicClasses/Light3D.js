/* =========================================================
   LIGHT
========================================================= */

export class Light3D {
    constructor(
        direction = [0.0, 0.0, 1.0],
        color = [1.0, 1.0, 1.0],
        diffuseStrength = 0.85,
        specularStrength = 0.75,
        shininess = 80.0,
        enabled = true
    ) {

        this.direction = direction;

        this.color = color;

        this.diffuseStrength = diffuseStrength;

        this.specularStrength = specularStrength;

        this.shininess = shininess;

        this.enabled = enabled;
    }
}
