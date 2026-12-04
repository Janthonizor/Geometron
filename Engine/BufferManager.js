/* =========================================================
   BUFFER MANAGER
========================================================= */

export class BufferManager {
    constructor(gl) {
        this.gl = gl;
        this.buffers = new Map();
    }

    create(name, target, data, usage = this.gl.STATIC_DRAW) {
        const gl = this.gl;

        if (this.buffers.has(name)) {
            throw new Error(`Buffer "${name}" already exists.`);
        }

        const buffer = gl.createBuffer();

        if (!buffer) {
            throw new Error("Unable to create GPU buffer.");
        }

        gl.bindBuffer(target, buffer);
        gl.bufferData(target, data, usage);
        gl.bindBuffer(target, null);

        this.buffers.set(name, {
            buffer,
            target,
            usage
        });

        return buffer;
    }

    update(name, data) {
        const gl = this.gl;
        const entry = this.buffers.get(name);

        if (!entry) {
            throw new Error(`Buffer "${name}" not found.`);
        }

        gl.bindBuffer(entry.target, entry.buffer);
        gl.bufferData(entry.target, data, entry.usage);
        gl.bindBuffer(entry.target, null);
    }

    get(name) {
        const entry = this.buffers.get(name);

        if (!entry) {
            throw new Error(`Buffer "${name}" not found.`);
        }

        return entry.buffer;
    }

    delete(name) {
        const entry = this.buffers.get(name);

        if (!entry) return;

        this.gl.deleteBuffer(entry.buffer);
        this.buffers.delete(name);
    }

    dispose() {
        for (const entry of this.buffers.values()) {
            this.gl.deleteBuffer(entry.buffer);
        }

        this.buffers.clear();
    }
}
