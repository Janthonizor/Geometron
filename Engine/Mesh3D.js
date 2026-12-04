/* =========================================================
   MESH
========================================================= */

export class Mesh3D {
    constructor(triangles = [], colors = [], normals = null) {
        this.triangles = triangles;
        this.colors = colors;

        this.normals = normals ?? this.generateNormals();

        this.position = [0, 0, 0];
        this.orientation = [0, 0, 0, 1];
        this.scale = [1, 1, 1];

        this.visible = true;

        this.validateGeometry();
    }

    get triangleCount() {
        return this.triangles.length / 9;
    }

    generateNormals() {
        const normals = [];

        for (let i = 0; i < this.triangles.length; i += 9) {
            const ax = this.triangles[i];
            const ay = this.triangles[i + 1];
            const az = this.triangles[i + 2];

            const bx = this.triangles[i + 3];
            const by = this.triangles[i + 4];
            const bz = this.triangles[i + 5];

            const cx = this.triangles[i + 6];
            const cy = this.triangles[i + 7];
            const cz = this.triangles[i + 8];

            // Two edges of the triangle
            const abx = bx - ax;
            const aby = by - ay;
            const abz = bz - az;

            const acx = cx - ax;
            const acy = cy - ay;
            const acz = cz - az;

            // Cross product
            let nx = aby * acz - abz * acy;
            let ny = abz * acx - abx * acz;
            let nz = abx * acy - aby * acx;

            // Normalize
            const length = Math.hypot(nx, ny, nz);

            if (length > 0) {
                nx /= length;
                ny /= length;
                nz /= length;
            }

            // Same normal for all three vertices
            for (let j = 0; j < 3; j++) {
                normals.push(nx, ny, nz);
            }
        }

        return normals;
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

        if (this.normals.length !== this.triangles.length) {
            throw new Error(
                "Normal data must contain 3 XYZ values per vertex."
            );
        }
    }

    setGeometry(triangles, colors, normals = null) {
        this.triangles = triangles;
        this.colors = colors;
        this.normals = normals ?? this.generateNormals();

        this.validateGeometry();
    }
}