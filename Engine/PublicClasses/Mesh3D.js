
/* =========================================================
   MESH
========================================================= */

export class Mesh3D {
    constructor(
        vertices = [],
        triangles = [],
        faceColors = [],
        edges = [],
        edgeColor = [0, 0, 0],
        triangleNormals = null,
    ) {
        // Indexed geometry
        this.vertices = vertices;
        this.triangles = triangles;
        this.faceColors = faceColors;
        this.edges = edges;



        // Per-triangle normals
        this.triangleNormals = triangleNormals ?? this.generateNormals();

        // Edge appearance
        this.edgeColor = edgeColor;

        // Transformation
        this.position = [0, 0, 0];
        this.orientation = [0, 0, 0, 1];
        this.scale = [1, 1, 1];

        this.visible = true;

        // Expanded geometry used by the current renderer
        this.renderTriangles = [];
        this.renderColors = [];
        this.renderLines = [];
        this.renderLineColors = [];
        this.renderLineNormals = [];
        this.normals = [];



        this.validateGeometry();
        this.buildRenderGeometry();
    }

    get triangleCount() {
        return this.triangles.length / 3;
    }

    get edgeCount() {
        return this.edges.length / 2;
    }

    /* =====================================================
       NORMAL GENERATION
    ===================================================== */

    generateNormals() {
        const normals = [];

        for (let i = 0; i < this.triangles.length; i += 3) {
            const ia = this.triangles[i] * 3;
            const ib = this.triangles[i + 1] * 3;
            const ic = this.triangles[i + 2] * 3;

            const ax = this.vertices[ia];
            const ay = this.vertices[ia + 1];
            const az = this.vertices[ia + 2];

            const bx = this.vertices[ib];
            const by = this.vertices[ib + 1];
            const bz = this.vertices[ib + 2];

            const cx = this.vertices[ic];
            const cy = this.vertices[ic + 1];
            const cz = this.vertices[ic + 2];

            const abx = bx - ax;
            const aby = by - ay;
            const abz = bz - az;

            const acx = cx - ax;
            const acy = cy - ay;
            const acz = cz - az;

            let nx = aby * acz - abz * acy;
            let ny = abz * acx - abx * acz;
            let nz = abx * acy - aby * acx;

            const length = Math.hypot(nx, ny, nz);

            if (length > 0) {
                nx /= length;
                ny /= length;
                nz /= length;
            }

            normals.push(nx, ny, nz);
        }

        return normals;
    }

    /* =====================================================
       GEOMETRY VALIDATION
    ===================================================== */

    validateGeometry() {
        if (this.vertices.length % 3 !== 0) {
            throw new Error(
                "Vertex data length must be divisible by 3."
            );
        }

        if (this.triangles.length % 3 !== 0) {
            throw new Error(
                "Triangle index data length must be divisible by 3."
            );
        }

        if (this.edges.length % 2 !== 0) {
            throw new Error(
                "Edge index data length must be divisible by 2."
            );
        }

        if (this.faceColors.length !== this.triangles.length) {
            console.log(this.faceColors);
            console.log("Face colors length:", this.faceColors.length);
            console.log("Triangles length:", this.triangles.length);
            throw new Error(
                "Face color data must contain 3 RGB values per triangle."
            );
        }

        if (this.triangleNormals.length !== this.triangles.length) {
            throw new Error(
                "Triangle normals must contain 3 XYZ values per triangle."
            );
        }

        const vertexCount = this.vertices.length / 3;

        for (const index of this.triangles) {
            if (!Number.isInteger(index) || index < 0 || index >= vertexCount) {
                throw new RangeError(
                    `Invalid triangle vertex index: ${index}`
                );
            }
        }

        for (const index of this.edges) {
            if (!Number.isInteger(index) || index < 0 || index >= vertexCount) {
                throw new RangeError(
                    `Invalid edge vertex index: ${index}`
                );
            }
        }
    }

    /* =====================================================
       RENDER GEOMETRY
    ===================================================== */

    buildRenderGeometry() {
        const positions = [];
        const colors = [];
        const normals = [];

        for (let i = 0; i < this.triangles.length; i += 3) {
            const nx = this.triangleNormals[i];
            const ny = this.triangleNormals[i + 1];
            const nz = this.triangleNormals[i + 2];

            // One RGB color per triangle
            const cr = this.faceColors[i];
            const cg = this.faceColors[i + 1];
            const cb = this.faceColors[i + 2];

            for (let j = 0; j < 3; j++) {
                const vertexIndex = this.triangles[i + j];
                const vertexOffset = vertexIndex * 3;

                // Position
                positions.push(
                    this.vertices[vertexOffset],
                    this.vertices[vertexOffset + 1],
                    this.vertices[vertexOffset + 2]
                );

                // Repeat face color for all three triangle vertices
                colors.push(cr, cg, cb);

                // Repeat flat triangle normal
                normals.push(nx, ny, nz);
            }
        }

        this.renderTriangles = positions;
        this.renderColors = colors;
        this.normals = normals;

        // Expanded edge geometry
        const linePositions = [];
        const lineColors = [];
        const lineNormals = [];

        for (let i = 0; i < this.edges.length; i += 2) {
            const a = this.edges[i] * 3;
            const b = this.edges[i + 1] * 3;

            // Two endpoints per edge
            for (const offset of [a, b]) {
                linePositions.push(
                    this.vertices[offset],
                    this.vertices[offset + 1],
                    this.vertices[offset + 2]
                );

                lineColors.push(
                    this.edgeColor[0],
                    this.edgeColor[1],
                    this.edgeColor[2]
                );

                // Dummy normal; line rendering is unlit
                lineNormals.push(0, 0, 1);
            }
        }

        this.renderLines = linePositions;
        this.renderLineColors = lineColors;
        this.renderLineNormals = lineNormals;
    }

    /* =====================================================
       UPDATES
    ===================================================== */

    updateVertices(newVertices) {
        this.vertices = newVertices;
        this.triangleNormals = this.generateNormals();

        this.validateGeometry();
        this.buildRenderGeometry();
    }

    setGeometry(
        vertices,
        triangles,
        colors,
        triangleNormals = null,
        edges = this.edges
    ) {
        this.vertices = vertices;
        this.triangles = triangles;
        this.edges = edges;

        this.colors = colors.length > 0
            ? colors
            : Array(vertices.length).fill(1);

        this.triangleNormals = triangleNormals ?? this.generateNormals();

        this.validateGeometry();
        this.buildRenderGeometry();
    }
}
