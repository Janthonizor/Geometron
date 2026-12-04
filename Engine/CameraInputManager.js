
/* =========================================================
   INPUT MANAGER 3D
========================================================= */

export class CameraInputManager {

    constructor(canvas, viewport, camera) {

        this.canvas = canvas;
        this.viewport = viewport;
        this.camera = camera;

        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            viewportX: 0,
            viewportY: 0,
            insideViewport: false
        };

        // Active drag
        this.drag = {
            button: null,
            x: 0,
            y: 0
        };

        // Sensitivity
        this.rotationSensitivity = 0.005;
        this.zoomSensitivity = 0.01;
        this.panSensitivity = 0.002;


        this.enabled = false;
        this.shiftDown = false;
        this.controlDown = false;

        this.onKeyDown = this.onKeyDown.bind(this);
        this.onKeyUp = this.onKeyUp.bind(this);

        // Bind event handlers
        this.onMouseMove = this.onMouseMove.bind(this);
        this.onMouseDown = this.onMouseDown.bind(this);
        this.onMouseUp = this.onMouseUp.bind(this);
        this.onWheel = this.onWheel.bind(this);
        this.onBlur = this.onBlur.bind(this);
    }

    /* =====================================================
       CONNECTION
    ===================================================== */

    connect() {

        if (this.enabled) return;

        this.enabled = true;

        this.canvas.addEventListener(
            "mousedown",
            this.onMouseDown
        );

        window.addEventListener(
            "mousemove",
            this.onMouseMove
        );

        window.addEventListener(
            "mouseup",
            this.onMouseUp
        );

        window.addEventListener(
            "blur",
            this.onBlur
        );

        window.addEventListener(
            "keydown", 
            this.onKeyDown
        );

        window.addEventListener(
            "keyup", 
            this.onKeyUp
        );

        this.canvas.addEventListener(
            "wheel",
            this.onWheel,
            { passive: false }
        );

    }

    disconnect() {

        if (!this.enabled) return;

        this.enabled = false;

        this.canvas.removeEventListener(
            "mousedown",
            this.onMouseDown
        );

        window.removeEventListener(
            "mousemove",
            this.onMouseMove
        );

        window.removeEventListener(
            "mouseup",
            this.onMouseUp
        );

        window.removeEventListener(
            "blur",
            this.onBlur
        );

        this.canvas.removeEventListener(
            "wheel",
            this.onWheel
        );

        window.removeEventListener(
            "keydown", 
            this.onKeyDown);
        
        window.removeEventListener(
            "keyup", 
            this.onKeyUp
        );

        this.drag.button = null;
    }

    /* =====================================================
       VIEWPORT HIT TESTING
    ===================================================== */

    getMousePosition(clientX, clientY) {

        const rect = this.canvas.getBoundingClientRect();

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const left = this.viewport.left * rect.width;
        const top = this.viewport.top * rect.height;

        const right = this.viewport.right * rect.width;
        const bottom = this.viewport.bottom * rect.height;

        const inside =
            x >= left &&
            x <= right &&
            y >= top &&
            y <= bottom;

        return {
            x,
            y,
            inside,

            viewportX: (x - left) / (right - left),
            viewportY: (y - top) / (bottom - top)
        };
    }

    /* =====================================================
       MOUSE DOWN
    ===================================================== */

    onMouseDown(event) {

        // Left = 0, Middle = 1
        if (event.button !== 0 && event.button !== 1) {
            return;
        }

        const position = this.getMousePosition(
            event.clientX,
            event.clientY
        );

        // Ignore clicks outside the viewport
        if (!position.inside) {
            return;
        }

        event.preventDefault();

        this.drag.button = event.button;

        this.drag.x = event.clientX;
        this.drag.y = event.clientY;
    }

    /* =====================================================
       MOUSE UP
    ===================================================== */

    onMouseUp(event) {

        if (event.button === this.drag.button) {
            this.drag.button = null;
        }
    }

    /* =====================================================
       MOUSE MOVE
    ===================================================== */

    onMouseMove(event) {

        const position = this.getMousePosition(
            event.clientX,
            event.clientY
        );

        this.mouse.x = position.x;
        this.mouse.y = position.y;

        this.mouse.viewportX = position.viewportX;
        this.mouse.viewportY = position.viewportY;

        this.mouse.insideViewport = position.inside;

        if (this.drag.button === null) {
            return;
        }

        const dx = event.clientX - this.drag.x;
        const dy = event.clientY - this.drag.y;

        this.drag.x = event.clientX;
        this.drag.y = event.clientY;

        if (this.drag.button === 0) {

            if (this.shiftDown) {
                this.orbitCamera(dx, dy);
            } else {
                this.rotateCamera(dx, dy);
            }

        } else if (this.drag.button === 1) {

            this.panCamera(dx, dy);

        }
    }

    /* =====================================================
       MOUSE WHEEL
    ===================================================== */

    onWheel(event) {

        const position = this.getMousePosition(
            event.clientX,
            event.clientY
        );

        if (!position.inside) {
            return;
        }

        event.preventDefault();

        this.zoomCamera(event.deltaY);
    }

    /* =====================================================
       KEY HANDLING
    ===================================================== */

    onKeyDown(event) {
        if (event.key === "Shift") {
            this.shiftDown = true;
        }
        if (event.key === "Control") {
            this.controlDown = true;
        }
    }

    onKeyUp(event) {
        if (event.key === "Shift") {
            this.shiftDown = false;
        }
        if (event.key === "Control") {
            this.controlDown = false;
        }
    }

    /* =====================================================
       WINDOW BLUR
    ===================================================== */

    onBlur() {
        this.drag.button = null;
        this.shiftDown = false;
        this.controlDown = false;
    }

    /* =====================================================
       CAMERA ROTATION
    ===================================================== */

    rotateCamera(dx, dy) {

        const sensitivity = this.rotationSensitivity;

        const yaw = -dx * sensitivity;
        const pitch = -dy * sensitivity;

        // Local camera up axis
        const yawRotation = this.axisAngle(
            [0, 1, 0],
            yaw
        );

        // Local camera right axis
        const pitchRotation = this.axisAngle(
            [1, 0, 0],
            pitch
        );

        // Apply rotations in camera-local coordinates
        let orientation = this.quaternionMultiply(
            this.camera.orientation,
            yawRotation
        );

        orientation = this.quaternionMultiply(
            orientation,
            pitchRotation
        );

        this.camera.updateOrientation(
            this.normalizeQuaternion(orientation)
        );
    }

    /* =====================================================
       CAMERA PANNING
    ===================================================== */

    panCamera(dx, dy) {

        const orientation = this.camera.orientation;

        // Camera-local basis vectors transformed into world space
        const right = this.rotateVector(
            orientation,
            [1, 0, 0]
        );

        const up = this.rotateVector(
            orientation,
            [0, 1, 0]
        );

        // Scale panning according to camera distance
        const p = this.camera.position;

        const distance = Math.hypot(
            p[0], p[1], p[2]
        );

        const sensitivity = this.controlDown
            ? this.panSensitivity * 2
            : this.panSensitivity;

        const speed = Math.max(1, distance) * sensitivity;

        // Dragging right moves camera left.
        // Dragging down moves camera up.
        const position = [
            p[0] - right[0] * dx * speed + up[0] * dy * speed,
            p[1] - right[1] * dx * speed + up[1] * dy * speed,
            p[2] - right[2] * dx * speed + up[2] * dy * speed
        ];

        this.camera.updatePosition(position);
    }

    /* =====================================================
    CAMERA ORBIT
    ===================================================== */

    orbitCamera(dx, dy) {

        const sensitivity = this.rotationSensitivity;

        const yaw = -dx * sensitivity;
        const pitch = -dy * sensitivity;

        const orientation = this.camera.orientation;

        // Camera axes expressed in world space
        const right = this.rotateVector(
            orientation,
            [1, 0, 0]
        );

        const up = this.rotateVector(
            orientation,
            [0, 1, 0]
        );

        // Rotation around camera up and right,
        // expressed as world-space rotations.
        const yawRotation = this.axisAngle(up, yaw);

        const pitchRotation = this.axisAngle(right, pitch);

        // Combined world-space rotation
        const rotation = this.quaternionMultiply(
            pitchRotation,
            yawRotation
        );

        // Rotate camera position around world origin
        const newPosition = this.rotateVector(
            rotation,
            this.camera.position
        );

        // Rotate camera orientation by the same world rotation
        const newOrientation = this.quaternionMultiply(
            rotation,
            orientation
        );

        this.camera.updatePosition(newPosition);

        this.camera.updateOrientation(
            this.normalizeQuaternion(newOrientation)
        );
    }

    /* =====================================================
       CAMERA ZOOM
    ===================================================== */

    zoomCamera(deltaY) {

        const forward = this.rotateVector(
            this.camera.orientation,
            [0, 0, -1]
        );

        const sensitivity = this.controlDown
            ? this.zoomSensitivity * 8
            : this.zoomSensitivity;

        const distance = deltaY * sensitivity;

        const p = this.camera.position;

        this.camera.updatePosition([
            p[0] - forward[0] * distance,
            p[1] - forward[1] * distance,
            p[2] - forward[2] * distance
        ]);
    }

    /* =====================================================
       QUATERNION UTILITIES
    ===================================================== */

    axisAngle(axis, angle) {

        const half = angle * 0.5;
        const s = Math.sin(half);

        return [
            axis[0] * s,
            axis[1] * s,
            axis[2] * s,
            Math.cos(half)
        ];
    }

    quaternionMultiply(a, b) {

        const [ax, ay, az, aw] = a;
        const [bx, by, bz, bw] = b;

        return [
            aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw,
            aw * bw - ax * bx - ay * by - az * bz
        ];
    }

    normalizeQuaternion(q) {

        const length = Math.hypot(...q);

        if (length === 0) {
            return [0, 0, 0, 1];
        }

        return q.map(v => v / length);
    }

    rotateVector(q, v) {

        const [x, y, z, w] = q;

        const [vx, vy, vz] = v;

        // q * v * conjugate(q)

        const tx = 2 * (y * vz - z * vy);
        const ty = 2 * (z * vx - x * vz);
        const tz = 2 * (x * vy - y * vx);

        return [
            vx + w * tx + (y * tz - z * ty),
            vy + w * ty + (z * tx - x * tz),
            vz + w * tz + (x * ty - y * tx)
        ];
    }
}
