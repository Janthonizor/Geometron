import { Mat4 } from "../Utilities/MatrixUtils.js";

export class Camera3D {

    constructor() {
        this.position = [0, 0, 10];

        // Quaternion: x, y, z, w
        this.orientation = [0, 0, 0, 1];

        this.fov = Math.PI / 3;
        this.near = 0.1;
        this.far = 1000;
    }

    updatePosition(newPosition) {
        this.position = newPosition;
    }
    updateOrientation(newOrientation) {
        this.orientation = newOrientation;
    }

    getViewMatrix() {
        return Mat4.view(
            this.position,
            this.orientation
        );
    }

    getProjectionMatrix(aspect) {
        return Mat4.perspective(
            this.fov,
            aspect,
            this.near,
            this.far
        );
    }

    getViewProjectionMatrix(aspect) {
        return Mat4.multiply(
            this.getProjectionMatrix(aspect),
            this.getViewMatrix()
        );
    }
}
