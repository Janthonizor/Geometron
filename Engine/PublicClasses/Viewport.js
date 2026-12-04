
/* =========================================================
   VIEWPORT
========================================================= */

export class Viewport {
    constructor(
        left = 0,
        top = 0,
        right = 1,
        bottom = 1
    ) {
        this.left = left;
        this.top = top;
        this.right = right;
        this.bottom = bottom;
        console.log("Viewport3D:", this);
    }
    get width(){
        return this.right - this.left;
    }

    get height(){
        return this.bottom - this.top;
    }


    get aspectRatio() {
        return this.width / this.height;
    }

    set(left, top, right, bottom) {
        this.left = left;
        this.top = top;
        this.right = right;
        this.bottom = bottom;

        return this;
    }

    getBounds(canvas) {
        return {
            x: this.left * canvas.width,
            y: this.top * canvas.height,
            width: this.width * canvas.width,
            height: this.height * canvas.height
        };
    }

    isValid(canvas) {
        return (
            this.left >= 0 &&
            this.top >= 0 &&
            this.right <= 1 &&
            this.bottom <= 1 &&
            this.right > this.left &&
            this.bottom > this.top &&
            canvas.width > 0 &&
            canvas.height > 0
        );
    }

    getGLBounds(canvas) {
        const bounds = this.getBounds(canvas);
        return {
            x: bounds.x,
            y: canvas.height - bounds.y - bounds.height,
            width: bounds.width,
            height: bounds.height
        };
    }
}
