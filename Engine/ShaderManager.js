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
            throw new Error(`Failed to load shader at ${url}: ${response.statusText}`);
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

        this.shaders.set(name, program);

        return program;
    }

    get(name) {
        const program = this.shaders.get(name);

        if (!program) {
            throw new Error(`Shader "${name}" not found.`);
        }

        return program;
    }

    use(name) {
        const program = this.get(name);
        this.gl.useProgram(program);

        return program;
    }

    dispose() {
        for (const program of this.shaders.values()) {
            this.gl.deleteProgram(program);
        }

        this.shaders.clear();
    }
}