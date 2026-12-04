/* =========================================================
   CAMERA
========================================================= */

export class Camera3D {
    constructor() {
        this.position = [0, 0, 0];

        // Quaternion: x, y, z, w
        this.orientation = [0, 0, 0, 1];

        this.fov = Math.PI / 3;
        this.near = 0.1;
        this.far = 1000;
    }
}

