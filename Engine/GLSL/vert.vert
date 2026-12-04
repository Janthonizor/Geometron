#version 300 es

in vec3 aPosition;
in vec3 aColor;
in vec3 aNormal;

uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;

out vec3 vColor;
out vec3 vNormal;
out vec3 vWorldPosition;

void main() {
    vec4 worldPosition = uModel * vec4(aPosition, 1.0);

    gl_Position = uViewProjection * vec4(worldPosition.xyz, 1.0);

    vColor = aColor;
    vNormal = normalize(uNormalMatrix * aNormal);
    vWorldPosition = worldPosition.xyz;
}