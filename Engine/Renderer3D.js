import { ShaderManager } from "./ShaderManager.js";
import { BufferManager } from "./BufferManager.js";
import { Viewport3D } from "./Viewport.js";
import { Scene3D } from "./Scene3D.js";

/* =========================================================
   RENDERER
========================================================= */


export class Renderer3D {
    constructor(canvas) {
        this.canvas = canvas;

        const gl = canvas.getContext("webgl2");

        if (!gl) {
            throw new Error("WebGL2 is not supported.");
        }

        this.gl = gl;

        this.shaderManager = new ShaderManager(gl);
        this.bufferManager = new BufferManager(gl);

        this.meshBuffers = new WeakMap();
        this.nextBufferId = 0;

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.SCISSOR_TEST);

        // Basic vertex shader
        const vertexShader = `#version 300 es

        in vec3 aPosition;
        in vec3 aColor;

        out vec3 vColor;

        void main() {
            gl_Position = vec4(aPosition, 1.0);
            vColor = aColor;
        }
        `;

        // Basic fragment shader
        const fragmentShader = `#version 300 es

        precision highp float;

        in vec3 vColor;

        out vec4 outColor;

        void main() {
            outColor = vec4(vColor, 1.0);
        }
        `;

        this.shaderManager.register(
            "basic",
            vertexShader,
            fragmentShader
        );

        this.program = this.shaderManager.get("basic");

        this.positionLocation = gl.getAttribLocation(
            this.program,
            "aPosition"
        );

        this.colorLocation = gl.getAttribLocation(
            this.program,
            "aColor"
        );
    }

    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    clear(color = [0, 0, 0, 1]) {
        const gl = this.gl;

        gl.clearColor(...color);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );
    }

    getMeshBuffers(mesh) {
        let buffers = this.meshBuffers.get(mesh);

        if (!buffers) {
            const id = this.nextBufferId++;

            const positionName = `mesh_${id}_positions`;
            const colorName = `mesh_${id}_colors`;

            const positionBuffer = this.bufferManager.create(
                positionName,
                this.gl.ARRAY_BUFFER,
                new Float32Array(mesh.triangles)
            );

            const colorBuffer = this.bufferManager.create(
                colorName,
                this.gl.ARRAY_BUFFER,
                new Float32Array(mesh.colors)
            );

            buffers = {
                positionName,
                colorName,
                positionBuffer,
                colorBuffer,
                triangles: mesh.triangles,
                colors: mesh.colors
            };

            this.meshBuffers.set(mesh, buffers);
        }

        // Update GPU data if the source arrays have been replaced.
        if (buffers.triangles !== mesh.triangles) {
            this.bufferManager.update(
                buffers.positionName,
                new Float32Array(mesh.triangles)
            );

            buffers.triangles = mesh.triangles;
        }

        if (buffers.colors !== mesh.colors) {
            this.bufferManager.update(
                buffers.colorName,
                new Float32Array(mesh.colors)
            );

            buffers.colors = mesh.colors;
        }

        return buffers;
    }

    render(scene, viewport) {
        if (!(scene instanceof Scene3D)) {
            throw new TypeError("Expected a Scene3D instance.");
        }

        if (!(viewport instanceof Viewport3D)) {
            throw new TypeError("Expected a Viewport3D instance.");
        }

        const gl = this.gl;

        if (!viewport.isValid(this.canvas)) {
            throw new RangeError("Viewport is outside the canvas.");
        }

        const bounds = viewport.getGLBounds(this.canvas);

        // Configure viewport
        gl.viewport(
            bounds.x,
            bounds.y,
            bounds.width,
            bounds.height
        );

        gl.scissor(
            bounds.x,
            bounds.y,
            bounds.width,
            bounds.height
        );

        // Clear viewport
        gl.clearColor(0.1, 0.1, 0.1, 1);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );

        // Activate shader
        gl.useProgram(this.program);

        // Draw meshes
        for (const mesh of scene.meshes) {
            if (!mesh.visible || mesh.triangleCount === 0) {
                continue;
            }

            const buffers = this.getMeshBuffers(mesh);

            // Position attribute
            gl.bindBuffer(
                gl.ARRAY_BUFFER,
                buffers.positionBuffer
            );

            gl.enableVertexAttribArray(
                this.positionLocation
            );

            gl.vertexAttribPointer(
                this.positionLocation,
                3,
                gl.FLOAT,
                false,
                0,
                0
            );

            // Color attribute
            gl.bindBuffer(
                gl.ARRAY_BUFFER,
                buffers.colorBuffer
            );

            gl.enableVertexAttribArray(
                this.colorLocation
            );

            gl.vertexAttribPointer(
                this.colorLocation,
                3,
                gl.FLOAT,
                false,
                0,
                0
            );

            // Draw triangles
            gl.drawArrays(
                gl.TRIANGLES,
                0,
                mesh.triangleCount * 3
            );
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }

    dispose() {
        this.bufferManager.dispose();
        this.shaderManager.dispose();
    }
}
