
import { ShaderManager } from "../Managers/ShaderManager.js";
import { BufferManager } from "../Managers/BufferManager.js";
import { Viewport } from "./Viewport.js";
import { Scene3D } from "./Scene3D.js";
import { Camera3D } from "./Camera3D.js";
import { getNormalMatrix, Mat4 } from "../Utilities/MatrixUtils.js";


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
        //gl.enable(gl.CULL_FACE)

        // Lighting data
        this.maxLights = 8;

        this.lightDirections = new Float32Array(
            this.maxLights * 3
        );

        this.lightColors = new Float32Array(
            this.maxLights * 3
        );

        this.diffuseStrengths = new Float32Array(
            this.maxLights
        );

        this.specularStrengths = new Float32Array(
            this.maxLights
        );

        this.shininessValues = new Float32Array(
            this.maxLights
        );

        this.activeLightCount = 0;
    }

    /* =====================================================
       INITIALIZATION
    ===================================================== */

    async init() {
        const [vertexSource, fragmentSource] = await Promise.all([
            this.shaderManager.loadShader(
                "Engine/GLSL/vert.vert"
            ),

            this.shaderManager.loadShader(
                "Engine/GLSL/frag.frag"
            )
        ]);

        this.shaderManager.register(
            "basic",
            vertexSource,
            fragmentSource
        );
    }

    /* =====================================================
       CANVAS
    ===================================================== */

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

    /* =====================================================
       MESH BUFFERS
    ===================================================== */

    getMeshBuffers(mesh) {
        let buffers = this.meshBuffers.get(mesh);

        if (!buffers) {
            const id = this.nextBufferId++;

            const names = {
                position: `mesh_${id}_positions`,
                color: `mesh_${id}_colors`,
                normal: `mesh_${id}_normals`,

                linePosition: `mesh_${id}_line_positions`,
                lineColor: `mesh_${id}_line_colors`,
                lineNormal: `mesh_${id}_line_normals`
            };

            const createBuffer = (name, data) => {
                return this.bufferManager.create(
                    name,
                    this.gl.ARRAY_BUFFER,
                    new Float32Array(data)
                );
            };

            buffers = {
                names,

                positionBuffer: createBuffer(
                    names.position,
                    mesh.renderTriangles
                ),

                colorBuffer: createBuffer(
                    names.color,
                    mesh.renderColors
                ),

                normalBuffer: createBuffer(
                    names.normal,
                    mesh.normals
                ),

                linePositionBuffer: createBuffer(
                    names.linePosition,
                    mesh.renderLines
                ),

                lineColorBuffer: createBuffer(
                    names.lineColor,
                    mesh.renderLineColors
                ),

                lineNormalBuffer: createBuffer(
                    names.lineNormal,
                    mesh.renderLineNormals
                ),

                triangles: mesh.renderTriangles,
                colors: mesh.renderColors,
                normals: mesh.normals,

                lines: mesh.renderLines,
                lineColors: mesh.renderLineColors,
                lineNormals: mesh.renderLineNormals
            };

            this.meshBuffers.set(mesh, buffers);
        }

        const updateBuffer = (
            bufferName,
            dataName,
            currentData
        ) => {
            if (buffers[dataName] === currentData) {
                return;
            }

            this.bufferManager.update(
                buffers.names[bufferName],
                new Float32Array(currentData)
            );

            buffers[dataName] = currentData;
        };

        updateBuffer(
            "position",
            "triangles",
            mesh.renderTriangles
        );

        updateBuffer(
            "color",
            "colors",
            mesh.renderColors
        );

        updateBuffer(
            "normal",
            "normals",
            mesh.normals
        );

        updateBuffer(
            "linePosition",
            "lines",
            mesh.renderLines
        );

        updateBuffer(
            "lineColor",
            "lineColors",
            mesh.renderLineColors
        );

        updateBuffer(
            "lineNormal",
            "lineNormals",
            mesh.renderLineNormals
        );

        return buffers;
    }

    /* =====================================================
       ATTRIBUTE BINDING
    ===================================================== */

    bindTriangleAttributes(buffers) {
        this.shaderManager.bindAttributes("basic", {
            aPosition: {
                buffer: buffers.positionBuffer,
                size: 3
            },

            aColor: {
                buffer: buffers.colorBuffer,
                size: 3
            },

            aNormal: {
                buffer: buffers.normalBuffer,
                size: 3
            }
        });
    }

    bindLineAttributes(buffers) {
        this.shaderManager.bindAttributes("basic", {
            aPosition: {
                buffer: buffers.linePositionBuffer,
                size: 3
            },

            aColor: {
                buffer: buffers.lineColorBuffer,
                size: 3
            },

            aNormal: {
                buffer: buffers.lineNormalBuffer,
                size: 3
            }
        });
    }

    /* =====================================================
       LIGHTING Uniforms
    ===================================================== */

    uploadLights(scene) {
        let count = 0;

        for (const light of scene.lights) {
            if (!light.enabled) {
                continue;
            }

            if (count >= this.maxLights) {
                throw new RangeError(
                    `Geometron supports a maximum of ${this.maxLights} active lights.`
                );
            }

            const offset = count * 3;

            this.lightDirections[offset] =
                light.direction[0];

            this.lightDirections[offset + 1] =
                light.direction[1];

            this.lightDirections[offset + 2] =
                light.direction[2];

            this.lightColors[offset] =
                light.color[0];

            this.lightColors[offset + 1] =
                light.color[1];

            this.lightColors[offset + 2] =
                light.color[2];

            this.diffuseStrengths[count] =
                light.diffuseStrength;

            this.specularStrengths[count] =
                light.specularStrength;

            this.shininessValues[count] =
                light.shininess;

            count++;
        }

        this.activeLightCount = count;
    }

    /* =====================================================
       UNIFORM PREPARATION
    ===================================================== */

    uploadCameraUniforms(camera, viewProjection) {
        this.shaderManager.uploadUniforms("basic", {
            uViewProjection: {
                type: "matrix4fv",
                value: viewProjection
            },

            uCameraPosition: {
                type: "3fv",
                value: camera.position
            }
        });
    }

    uploadLightingUniforms(scene, lightingEnabled) {
        if (!lightingEnabled) {
            this.shaderManager.uploadUniforms("basic", {
                uLightingEnabled: {
                    type: "1i",
                    value: 0
                }
            });

            return;
        }

        this.uploadLights(scene);

        this.shaderManager.uploadUniforms("basic", {
            uLightingEnabled: {
                type: "1i",
                value: 1
            },

            uAmbientColor: {
                type: "3fv",
                value: scene.ambientLight.color
            },

            uAmbientStrength: {
                type: "1f",
                value: scene.ambientLight.strength
            },

            uLightCount: {
                type: "1i",
                value: this.activeLightCount
            },

            "uLightDirections[0]": {
                type: "3fv",
                value: this.lightDirections
            },

            "uLightColors[0]": {
                type: "3fv",
                value: this.lightColors
            },

            "uDiffuseStrengths[0]": {
                type: "1fv",
                value: this.diffuseStrengths
            },

            "uSpecularStrengths[0]": {
                type: "1fv",
                value: this.specularStrengths
            },

            "uShininess[0]": {
                type: "1fv",
                value: this.shininessValues
            }
        });
    }

    uploadMeshUniforms(modelMatrix, normalMatrix) {
        this.shaderManager.uploadUniforms("basic", {
            uModel: {
                type: "matrix4fv",
                value: modelMatrix
            },

            uNormalMatrix: {
                type: "matrix3fv",
                value: normalMatrix
            }
        });
    }

    uploadFogUniforms(scene) {
        const fog = scene.fog;

        this.shaderManager.uploadUniforms("basic", {
            uFogEnabled: {
                type: "1i",
                value: fog.enabled ? 1 : 0
            },
            uFogColor: {
                type: "3fv",
                value: fog.color
            },
            uFogDensity: {
                type: "1f",
                value: fog.density
            }
        });
    }

    /* =====================================================
       RENDER
    ===================================================== */

    render(
        scene,
        camera,
        viewport,
        lightingEnabled = null
    ) {
        if (!(scene instanceof Scene3D)) {
            throw new TypeError(
                "Expected a Scene3D instance."
            );
        }

        if (!(camera instanceof Camera3D)) {
            throw new TypeError(
                "Expected a Camera3D instance."
            );
        }

        if (!(viewport instanceof Viewport)) {
            throw new TypeError(
                "Expected a Viewport instance."
            );
        }

        if (lightingEnabled === null) {
            lightingEnabled = scene.lightingEnabled;
        }

        const gl = this.gl;

        if (!viewport.isValid(this.canvas)) {
            throw new RangeError(
                "Viewport is outside the canvas."
            );
        }

        const bounds = viewport.getGLBounds(this.canvas);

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

        this.shaderManager.use("basic");

        // -----------------------------------------
        // CAMERA
        // -----------------------------------------

        const aspect = bounds.width / bounds.height;

        const viewProjection =
            camera.getViewProjectionMatrix(aspect);

        this.uploadCameraUniforms(
            camera,
            viewProjection
        );

        // -----------------------------------------
        // LIGHTING
        // -----------------------------------------

        this.uploadLightingUniforms(
            scene,
            lightingEnabled
        );

        // -----------------------------------------
        // FOG
        // -----------------------------------------

        this.uploadFogUniforms(scene);

        // -----------------------------------------
        // PREPARE MESHES
        // -----------------------------------------

        const renderMeshes = [];

        for (const mesh of scene.meshes) {
            if (!mesh.visible) {
                continue;
            }

            if (
                mesh.triangleCount === 0 &&
                mesh.edgeCount === 0
            ) {
                continue;
            }

            const modelMatrix = Mat4.fromTRS(
                mesh.position,
                mesh.orientation,
                mesh.scale
            );

            const normalMatrix = getNormalMatrix(modelMatrix);

            const buffers = this.getMeshBuffers(mesh);

            renderMeshes.push({
                mesh,
                modelMatrix,
                normalMatrix,
                buffers
            });
        }

        // -----------------------------------------
        // TRIANGLE PASS
        // -----------------------------------------

        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);

        // Push face depth slightly farther away so
        // coplanar edges can pass the depth test.
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1, 1);

        for (const item of renderMeshes) {
            const {
                mesh,
                modelMatrix,
                normalMatrix,
                buffers
            } = item;

            if (mesh.triangleCount === 0) {
                continue;
            }

            this.uploadMeshUniforms(
                modelMatrix,
                normalMatrix
            );

            this.bindTriangleAttributes(buffers);

            gl.drawArrays(
                gl.TRIANGLES,
                0,
                mesh.triangleCount * 3
            );
        }

        gl.disable(gl.POLYGON_OFFSET_FILL);

        // -----------------------------------------
        // LINE PASS
        // -----------------------------------------

        gl.depthFunc(gl.LEQUAL);

        // Lines should not modify the depth buffer.
        gl.depthMask(false);

        // Lines are always unlit.
        this.shaderManager.uploadUniforms("basic", {
            uLightingEnabled: {
                type: "1i",
                value: 0
            }
        });

        for (const item of renderMeshes) {
            const {
                mesh,
                modelMatrix,
                buffers
            } = item;

            if (mesh.edgeCount === 0) {
                continue;
            }

            // The vertex shader still uses uNormalMatrix,
            // even though line fragments are unlit.
            this.uploadMeshUniforms(
                modelMatrix,
                getNormalMatrix(modelMatrix)
            );

            this.bindLineAttributes(buffers);

            gl.drawArrays(
                gl.LINES,
                0,
                mesh.edgeCount * 2
            );
        }

        // -----------------------------------------
        // RESTORE STATE
        // -----------------------------------------

        gl.depthMask(true);
        gl.depthFunc(gl.LESS);

        gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }

    /* =====================================================
       DISPOSE
    ===================================================== */

    dispose() {
        this.bufferManager.dispose();
        this.shaderManager.dispose();
    }
}

