#version 300 es

precision highp float;

in vec3 vColor;
in vec3 vNormal;
in vec3 vWorldPosition;

uniform vec3 uLightDirection;
uniform vec3 uLightColor;

uniform vec3 uCameraPosition;

uniform float uAmbientStrength;
uniform float uDiffuseStrength;
uniform float uSpecularStrength;
uniform float uShininess;

out vec4 outColor;

void main() {

    vec3 normal = normalize(vNormal);

    // Direction from surface toward light
    vec3 lightDirection = normalize(uLightDirection);

    // Direction from surface toward camera
    vec3 viewDirection = normalize(
        uCameraPosition - vWorldPosition
    );

    // Ambient
    vec3 ambient = uLightColor * uAmbientStrength;

    // Diffuse (Lambertian)
    float diffuseFactor = max(
        dot(normal, lightDirection),
        0.0
    );

    vec3 diffuse =
        uLightColor *
        diffuseFactor *
        uDiffuseStrength;

    // Specular (Phong reflection)
    vec3 reflectionDirection = reflect(
        -lightDirection,
        normal
    );

    float specularFactor = pow(
        max(dot(viewDirection, reflectionDirection), 0.0),
        uShininess
    );

    // Don't illuminate the back side with specular
    specularFactor *= step(0.0, diffuseFactor);

    vec3 specular =
        uLightColor *
        specularFactor *
        uSpecularStrength;

    vec3 lighting =
        ambient +
        diffuse;

    vec3 finalColor =
        vColor * lighting +
        specular;

    outColor = vec4(finalColor, 1.0);
}
