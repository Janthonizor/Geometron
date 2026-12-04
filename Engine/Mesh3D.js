/* =========================================================
   MESH
========================================================= */

export class Mesh3D {
    constructor(triangles = [], colors = []) {
        this.triangles = triangles;
        this.colors = colors;

        this.position = [0, 0, 0];
        this.orientation = [0, 0, 0, 1];
        this.scale = [1, 1, 1];

        this.visible = true;

        this.validateGeometry();
    }

    get triangleCount() {
        return this.triangles.length / 9;
    }

    validateGeometry() {
        if (this.triangles.length % 9 !== 0) {
            throw new Error(
                "Triangle data length must be divisible by 9."
            );
        }

        if (this.colors.length !== this.triangles.length) {
            throw new Error(
                "Color data must contain 3 RGB values per vertex."
            );
        }
    }

    setGeometry(triangles, colors) {
        this.triangles = triangles;
        this.colors = colors;

        this.validateGeometry();
    }
}
