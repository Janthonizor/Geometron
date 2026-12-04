import { ShaderManager } from "./ShaderManager.js";
import { BufferManager } from "./BufferManager.js";
import { Viewport3D } from "./Viewport.js";
import { Scene3D } from "./Scene3D.js";
import { Camera3D } from "./Camera3D.js";
import { Mat4 } from "./Mat4.js";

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


        this.program = null;
        this.positionLocation = null;
        this.colorLocation = null; 

        this.modelLocation = null;
        this.viewProjectionLocation = null;

        this.normalLocation = null;

        this.normalMatrixLocation = null;

        this.lightDirectionLocation = null;
        this.lightColorLocation = null;

        this.ambientStrengthLocation = null;
        this.diffuseStrengthLocation = null;

        this.cameraPositionLocation = null;
        this.specularStrengthLocation = null;
        this.shininessLocation = null;

    }

    async init() {
        const [vertexSource, fragmentSource] = await Promise.all([
            this.shaderManager.loadShader("Engine/GLSL/vert.vert"),
            this.shaderManager.loadShader("Engine/GLSL/frag.frag")
        ]);

        this.shaderManager.register("basic", vertexSource, fragmentSource);
        this.program = this.shaderManager.get("basic");

        this.modelLocation = this.gl.getUniformLocation(
            this.program,
            "uModel"
        );

        this.viewProjectionLocation = this.gl.getUniformLocation(
            this.program,
            "uViewProjection"
        );

        this.positionLocation = this.gl.getAttribLocation(this.program, "aPosition");
        
        this.colorLocation = this.gl.getAttribLocation(this.program, "aColor");
        
        this.normalLocation = this.gl.getAttribLocation(
            this.program,
            "aNormal"
        );

        this.normalMatrixLocation = this.gl.getUniformLocation(
            this.program,
            "uNormalMatrix"
        );

        this.lightDirectionLocation = this.gl.getUniformLocation(
            this.program,
            "uLightDirection"
        );

        this.lightColorLocation = this.gl.getUniformLocation(
            this.program,
            "uLightColor"
        );

        this.ambientStrengthLocation = this.gl.getUniformLocation(
            this.program,
            "uAmbientStrength"
        );

        this.diffuseStrengthLocation = this.gl.getUniformLocation(
            this.program,
            "uDiffuseStrength"
        );

        this.cameraPositionLocation =
            this.gl.getUniformLocation(this.program, "uCameraPosition");

        this.specularStrengthLocation =
            this.gl.getUniformLocation(this.program, "uSpecularStrength");

        this.shininessLocation =
            this.gl.getUniformLocation(this.program, "uShininess");
            
    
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
            const normalName = `mesh_${id}_normals`;

            const normalBuffer = this.bufferManager.create(
                normalName,
                this.gl.ARRAY_BUFFER,
                new Float32Array(mesh.normals)
            );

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
                normalName,
                positionBuffer,
                colorBuffer,
                normalBuffer,
                triangles: mesh.triangles,
                colors: mesh.colors,
                normals: mesh.normals
            };

            this.meshBuffers.set(mesh, buffers);
        }

        // Update GPU data if the source arrays have been replaced.

        if (buffers.normals !== mesh.normals) {
            this.bufferManager.update(
                buffers.normalName,
                new Float32Array(mesh.normals)
            );

            buffers.normals = mesh.normals;
        }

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

    

    render(scene, camera, viewport) {

        if (!(scene instanceof Scene3D)) {
            throw new TypeError("Expected a Scene3D instance.");
        }

        if (!(camera instanceof Camera3D)) {
            throw new TypeError("Expected a Camera3D instance.");
        }

        if (!(viewport instanceof Viewport3D)) {
            throw new TypeError("Expected a Viewport3D instance.");
        }

        const gl = this.gl;

        if (!viewport.isValid(this.canvas)) {
            throw new RangeError("Viewport is outside the canvas.");
        }

        const bounds = viewport.getGLBounds(this.canvas);

        const light = scene.light;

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

        gl.clearColor(0.1, 0.1, 0.1, 1);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );

        gl.useProgram(this.program);

        // Camera transformation
        const aspect = bounds.width / bounds.height;

        const viewProjection = camera.getViewProjectionMatrix(aspect);

        gl.uniformMatrix4fv(
            this.viewProjectionLocation,
            false,
            viewProjection
        );
        // Direction pointing from surfaces toward the light
        gl.uniform3f(
            this.lightDirectionLocation,
            light.direction[0], light.direction[1], light.direction[2]
        );

        gl.uniform3f(
            this.lightColorLocation,
            light.color[0], light.color[1], light.color[2]
        );

        gl.uniform1f(
            this.ambientStrengthLocation,
            light.ambientStrength
        );

        gl.uniform1f(
            this.diffuseStrengthLocation,
            light.diffuseStrength
        );

        gl.uniform3fv(
            this.cameraPositionLocation,
            camera.position
        );

        gl.uniform1f(
            this.specularStrengthLocation,
            light.specularStrength
        );

        gl.uniform1f(
            this.shininessLocation,
            light.shininess
        );

        // Draw meshes
        for (const mesh of scene.meshes) {

            if (!mesh.visible || mesh.triangleCount === 0) {
                continue;
            }

            const buffers = this.getMeshBuffers(mesh);

            // Mesh transformation
            const model = Mat4.fromTRS(
                mesh.position,
                mesh.orientation,
                mesh.scale
            );

            // Normal transformation
            const normalMatrix = getNormalMatrix(model);

            gl.uniformMatrix3fv(
                this.normalMatrixLocation,
                false,
                normalMatrix
            );

            gl.uniformMatrix4fv(
                this.modelLocation,
                false,
                model
            );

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

            // Normal attribute
            gl.bindBuffer(
                gl.ARRAY_BUFFER,
                buffers.normalBuffer
            );

            gl.enableVertexAttribArray(
                this.normalLocation
            );

            gl.vertexAttribPointer(
                this.normalLocation,
                3,
                gl.FLOAT,
                false,
                0,
                0
            );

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


function getNormalMatrix(model) {
    // Upper-left 3x3 of the model matrix
    const a00 = model[0];
    const a01 = model[1];
    const a02 = model[2];

    const a10 = model[4];
    const a11 = model[5];
    const a12 = model[6];

    const a20 = model[8];
    const a21 = model[9];
    const a22 = model[10];

    // Cofactors
    const b01 = a22 * a11 - a12 * a21;
    const b11 = -a22 * a10 + a12 * a20;
    const b21 = a21 * a10 - a11 * a20;

    const determinant =
        a00 * b01 +
        a01 * b11 +
        a02 * b21;

    if (Math.abs(determinant) < 1e-12) {
        throw new Error("Cannot calculate normal matrix for singular model matrix.");
    }

    const inverseDeterminant = 1 / determinant;

    return new Float32Array([
        b01 * inverseDeterminant,
        (-a22 * a01 + a02 * a21) * inverseDeterminant,
        (a12 * a01 - a02 * a11) * inverseDeterminant,

        b11 * inverseDeterminant,
        (a22 * a00 - a02 * a20) * inverseDeterminant,
        (-a12 * a00 + a02 * a10) * inverseDeterminant,

        b21 * inverseDeterminant,
        (-a21 * a00 + a01 * a20) * inverseDeterminant,
        (a11 * a00 - a01 * a10) * inverseDeterminant
    ]);
}