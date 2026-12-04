/* =========================================================
   SHADER MANAGER
========================================================= */

export class ShaderManager {

    constructor(gl) {
        this.gl = gl;
        this.shaders = new Map();
    }

    async loadShader(url) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Failed to load shader at ${url}: ${response.statusText}`
            );
        }

        return await response.text();
    }

    createShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);

        if (!shader) {
            throw new Error("Unable to create shader.");
        }

        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const error = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);

            throw new Error(`Shader compilation failed:\n${error}`);
        }

        return shader;
    }

    createProgram(vertexSource, fragmentSource) {
        const gl = this.gl;

        const vertexShader = this.createShader(
            gl.VERTEX_SHADER,
            vertexSource
        );

        const fragmentShader = this.createShader(
            gl.FRAGMENT_SHADER,
            fragmentSource
        );

        const program = gl.createProgram();

        if (!program) {
            gl.deleteShader(vertexShader);
            gl.deleteShader(fragmentShader);
            throw new Error("Unable to create shader program.");
        }

        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        gl.deleteShader(vertexShader);
        gl.deleteShader(fragmentShader);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const error = gl.getProgramInfoLog(program);
            gl.deleteProgram(program);

            throw new Error(`Program linking failed:\n${error}`);
        }

        return program;
    }

    register(name, vertexSource, fragmentSource) {
        if (this.shaders.has(name)) {
            throw new Error(`Shader "${name}" already exists.`);
        }

        const program = this.createProgram(
            vertexSource,
            fragmentSource
        );

        this.shaders.set(name, {
            program,
            uniforms: new Map(),
            attributes: new Map()
        });

        return program;
    }

    get(name) {
        const shader = this.shaders.get(name);

        if (!shader) {
            throw new Error(`Shader "${name}" not found.`);
        }

        return shader.program;
    }

    getShader(name) {
        const shader = this.shaders.get(name);

        if (!shader) {
            throw new Error(`Shader "${name}" not found.`);
        }

        return shader;
    }

    use(name) {
        const program = this.get(name);
        this.gl.useProgram(program);

        return program;
    }

    getUniformLocation(shaderName, uniformName) {
        const shader = this.getShader(shaderName);

        if (!shader.uniforms.has(uniformName)) {
            shader.uniforms.set(
                uniformName,
                this.gl.getUniformLocation(
                    shader.program,
                    uniformName
                )
            );
        }

        return shader.uniforms.get(uniformName);
    }

    getAttributeLocation(shaderName, attributeName) {
        const shader = this.getShader(shaderName);

        if (!shader.attributes.has(attributeName)) {
            shader.attributes.set(
                attributeName,
                this.gl.getAttribLocation(
                    shader.program,
                    attributeName
                )
            );
        }

        return shader.attributes.get(attributeName);
    }

    uploadUniforms(shaderName, uniforms) {
        const gl = this.gl;

        for (const [name, descriptor] of Object.entries(uniforms)) {
            const location = this.getUniformLocation(
                shaderName,
                name
            );

            // Optimized-out or unused uniforms return null.
            if (location === null) {
                continue;
            }

            const { type, value } = descriptor;

            switch (type) {
                case "1f":
                    gl.uniform1f(location, value);
                    break;

                case "1i":
                    gl.uniform1i(location, value);
                    break;

                case "3fv":
                    gl.uniform3fv(location, value);
                    break;

                case "1fv":
                    gl.uniform1fv(location, value);
                    break;

                case "matrix3fv":
                    gl.uniformMatrix3fv(
                        location,
                        false,
                        value
                    );
                    break;

                case "matrix4fv":
                    gl.uniformMatrix4fv(
                        location,
                        false,
                        value
                    );
                    break;

                default:
                    throw new Error(
                        `Unsupported uniform type "${type}" for "${name}".`
                    );
            }
        }
    }

    bindAttributes(shaderName, attributes) {
        const gl = this.gl;

        for (const [name, descriptor] of Object.entries(attributes)) {
            const location = this.getAttributeLocation(
                shaderName,
                name
            );

            // Ignore attributes that the shader does not use.
            if (location < 0) {
                continue;
            }

            gl.bindBuffer(
                gl.ARRAY_BUFFER,
                descriptor.buffer
            );

            gl.enableVertexAttribArray(location);

            gl.vertexAttribPointer(
                location,
                descriptor.size,
                descriptor.type ?? gl.FLOAT,
                descriptor.normalized ?? false,
                descriptor.stride ?? 0,
                descriptor.offset ?? 0
            );
        }
    }

    dispose() {
        for (const shader of this.shaders.values()) {
            this.gl.deleteProgram(shader.program);
        }

        this.shaders.clear();
    }
}
