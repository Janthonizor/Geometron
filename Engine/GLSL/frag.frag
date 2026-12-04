#version 300 es

precision highp float;

#define MAX_LIGHTS 8

in vec3 vColor;
in vec3 vNormal;
in vec3 vWorldPosition;

uniform vec3 uCameraPosition;

uniform bool uLightingEnabled;
uniform int uLightCount;

//fog
uniform bool uFogEnabled;
uniform vec3 uFogColor;
uniform float uFogDensity;

// Scene-wide ambient lighting
uniform vec3 uAmbientColor;
uniform float uAmbientStrength;

// Directional lights
uniform vec3 uLightDirections[MAX_LIGHTS];
uniform vec3 uLightColors[MAX_LIGHTS];

uniform float uDiffuseStrengths[MAX_LIGHTS];
uniform float uSpecularStrengths[MAX_LIGHTS];
uniform float uShininess[MAX_LIGHTS];

out vec4 outColor;

void main() {
    vec3 finalColor;

    if (!uLightingEnabled) {
        finalColor = vColor;
    } else {
        vec3 normal = normalize(vNormal);
        vec3 viewDirection = normalize(
            uCameraPosition - vWorldPosition
        );

        vec3 ambient = uAmbientColor * uAmbientStrength;
        vec3 diffuse = vec3(0.0);
        vec3 specular = vec3(0.0);

        for (int i = 0; i < MAX_LIGHTS; i++) {
            if (i >= uLightCount) break;

            vec3 lightDirection = normalize(uLightDirections[i]);
            vec3 lightColor = uLightColors[i];

            float diffuseFactor = max(
                dot(normal, lightDirection), 0.0
            );

            diffuse += lightColor *
                diffuseFactor * uDiffuseStrengths[i];

            vec3 reflectionDirection = reflect(
                -lightDirection, normal
            );

            float specularFactor = pow(
                max(dot(viewDirection, reflectionDirection), 0.0),
                uShininess[i]
            );

            specularFactor *= step(0.0, diffuseFactor);

            specular += lightColor *
                specularFactor * uSpecularStrengths[i];
        }

        finalColor = vColor * (ambient + diffuse) + specular;
    }

    if (uFogEnabled) {
        float distanceToCamera = length(
            uCameraPosition - vWorldPosition
        );

        float fogFactor = exp(
            -pow(distanceToCamera * uFogDensity, 2.0)
        );

        finalColor = mix(
            uFogColor,
            finalColor,
            fogFactor
        );
    }

    outColor = vec4(finalColor, 1.0);
}
