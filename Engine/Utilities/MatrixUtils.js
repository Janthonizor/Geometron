/* =========================================================
   NORMAL MATRIX
========================================================= */

export function getNormalMatrix(modelMatrix) {
    const a00 = modelMatrix[0];
    const a01 = modelMatrix[1];
    const a02 = modelMatrix[2];

    const a10 = modelMatrix[4];
    const a11 = modelMatrix[5];
    const a12 = modelMatrix[6];

    const a20 = modelMatrix[8];
    const a21 = modelMatrix[9];
    const a22 = modelMatrix[10];

    const b01 = a22 * a11 - a12 * a21;
    const b11 = -a22 * a10 + a12 * a20;
    const b21 = a21 * a10 - a11 * a20;

    const determinant =
        a00 * b01 +
        a01 * b11 +
        a02 * b21;

    if (Math.abs(determinant) < 1e-12) {
        throw new Error(
            "Cannot calculate normal matrix for singular model matrix."
        );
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

/* =========================================================
   MATRIX UTILITIES
========================================================= */

export const Mat4 = {

    identity() {
        return new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ]);
    },

    multiply(a, b) {
        const out = new Float32Array(16);

        for (let col = 0; col < 4; col++) {
            for (let row = 0; row < 4; row++) {

                let value = 0;

                for (let k = 0; k < 4; k++) {
                    value += a[k * 4 + row] *
                             b[col * 4 + k];
                }

                out[col * 4 + row] = value;
            }
        }

        return out;
    },

    fromTRS(position, quaternion, scale) {
        const [x, y, z, w] = quaternion;

        const xx = x * x;
        const yy = y * y;
        const zz = z * z;

        const xy = x * y;
        const xz = x * z;
        const yz = y * z;

        const wx = w * x;
        const wy = w * y;
        const wz = w * z;

        const sx = scale[0];
        const sy = scale[1];
        const sz = scale[2];

        return new Float32Array([

            (1 - 2 * (yy + zz)) * sx,
            (2 * (xy + wz)) * sx,
            (2 * (xz - wy)) * sx,
            0,

            (2 * (xy - wz)) * sy,
            (1 - 2 * (xx + zz)) * sy,
            (2 * (yz + wx)) * sy,
            0,

            (2 * (xz + wy)) * sz,
            (2 * (yz - wx)) * sz,
            (1 - 2 * (xx + yy)) * sz,
            0,

            position[0],
            position[1],
            position[2],
            1
        ]);
    },

    view(position, orientation) {
        // Inverse camera rotation = conjugate quaternion.
        const q = [
            -orientation[0],
            -orientation[1],
            -orientation[2],
             orientation[3]
        ];

        const rotation = Mat4.fromTRS(
            [0, 0, 0],
            q,
            [1, 1, 1]
        );

        const translation = Mat4.identity();

        translation[12] = -position[0];
        translation[13] = -position[1];
        translation[14] = -position[2];

        return Mat4.multiply(rotation, translation);
    },

    perspective(fov, aspect, near, far) {
        const f = 1 / Math.tan(fov / 2);

        const nf = 1 / (near - far);

        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, 2 * far * near * nf, 0
        ]);
    }
};
