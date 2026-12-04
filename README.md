# Geometron

A geometric playground for rendering 3D triangles.

Geometron is a reusable WebGL2-based 3D rendering system designed to display triangle geometry within a configurable viewport on an HTML canvas.

It accepts raw triangle and color data, organizes geometry into scenes, applies camera and object transformations, calculates lighting on the GPU, and renders the resulting geometry.

## Features

- WebGL2-based 3D rendering
- Configurable viewport positioned anywhere within the canvas
- World-space triangle geometry
- Per-vertex RGB color data
- Automatically generated flat triangle normals
- 3D camera with quaternion orientation and perspective projection
- Scene-based lighting
- Phong lighting with ambient, diffuse, and specular components
- GPU-based transformations and rasterization
- Depth testing and viewport clipping
- Reusable meshes with independent transformations
- Centralized public API through `Geometron`

## Getting Started

Import Geometron:

```js
import { Geometron } from "./Engine/Geometron.js";
```

Create a rendering instance:

```js
const canvas = document.querySelector("#canvas");

const geometron = new Geometron(canvas);

await geometron.init();
```

Create a scene, camera, viewport, and light:

```js
const scene = new Geometron.Scene3D();

const camera = new Geometron.Camera3D();

const viewport = new Geometron.Viewport3D(
    0.1, 0.1,
    0.9, 0.9
);

const light = new Geometron.Light3D();

scene.addLight(light);
```

Create and add geometry:

```js
const mesh = new Geometron.Mesh3D(
    triangles,
    colors
);

scene.addMesh(mesh);
```

Render the scene:

```js
geometron.render(
    scene,
    camera,
    viewport
);
```

All engine classes are exposed through the `Geometron` namespace.

## Rendering Pipeline

The rendering process is divided into several stages:

1. **Geometry input** — Supply triangle positions and color data.
2. **Mesh construction** — Create meshes and prepare their vertex normals.
3. **Scene setup** — Organize meshes and light sources.
4. **Camera setup** — Define the viewing position, orientation, and perspective.
5. **Viewport setup** — Define the region of the canvas where the scene is rendered.
6. **GPU preparation** — Upload geometry and rendering data to GPU buffers.
7. **Vertex processing** — Apply model, view, and projection transformations.
8. **Lighting** — Calculate ambient, diffuse, and specular illumination.
9. **Rasterization** — Convert projected triangles into fragments and apply depth testing.
10. **Canvas output** — Display the rendered scene within the viewport.

## Input Data

Geometry is supplied as flat arrays of floating-point values.

### Triangles

Each triangle consists of three vertices, with each vertex represented by three coordinates.

- Data offset: `9` floats per triangle
- Data length: `triangleCount * 9`

```js
const triangles = [
    x0, y0, z0, // vertex 0
    x1, y1, z1, // vertex 1
    x2, y2, z2, // vertex 2

    x3, y3, z3, // next triangle
    // ...
];
```

### Colors

Each vertex has an RGB color represented by three floats.

- Data offset: `3` floats per vertex
- Data length: `triangleCount * 9`

```js
const colors = [
    c0r, c0g, c0b, // vertex 0
    c1r, c1g, c1b, // vertex 1
    c2r, c2g, c2b, // vertex 2

    c3r, c3g, c3b, // next triangle
    // ...
];
```

The color and triangle arrays use matching vertex order. Each group of three colors corresponds to the three vertices of the corresponding triangle.

All position data is supplied in local mesh coordinates. Mesh transformations determine where the geometry appears in world space.

### Normals

Each vertex also has a normal vector used for lighting calculations.

Normals contain three floating-point values per vertex, matching the triangle and color arrays.

By default, `Mesh3D` generates flat-shaded triangle normals from the geometry. Each triangle receives a single normal calculated using the cross product of its edges.

This preserves sharp edges between adjacent triangles.

## Lighting

Lighting is calculated on the GPU using a Phong reflection model.

Each scene can contain light sources managed by `Scene3D`. The current renderer uses one directional light.

The lighting model consists of three components:

### Ambient

Provides baseline illumination independent of surface orientation.

### Diffuse

Uses the angle between the surface normal and the light direction to calculate surface illumination.

### Specular

Calculates reflective highlights using the reflected light direction and the direction toward the camera.

Specular intensity and shininess control the brightness and sharpness of highlights.

`Light3D` stores the lighting parameters:

- Light direction
- Light color
- Ambient strength
- Diffuse strength
- Specular strength
- Shininess
- Enabled state

## Architecture

Geometron is organized into a small set of classes, each responsible for a distinct part of the rendering system.

### `Geometron`

The main public interface of the rendering system.

Responsible for:

- Initializing the renderer
- Managing rendering resources
- Rendering scenes
- Resizing the canvas
- Disposing of rendering resources
- Exposing the public engine API

### `Scene3D`

Organizes the objects and lighting properties of a scene.

Responsible for:

- Collection of meshes
- Collection of lights
- Adding and removing scene objects

### `Mesh3D`

Represents a renderable geometry object within a scene.

Responsible for:

- Triangle geometry
- Vertex colors
- Surface normals
- Object position
- Object orientation
- Object scale
- Visibility

A mesh associates geometry with an independent world-space transformation.

### `Camera3D`

Stores the properties of a 3D camera.

Responsible for:

- Camera position
- Camera orientation
- Field of view
- Near clipping plane
- Far clipping plane
- View and projection matrices

The camera defines the perspective from which the scene is rendered.

### `Light3D`

Stores the properties of a scene light source.

Responsible for:

- Light direction
- Light color
- Ambient strength
- Diffuse strength
- Specular strength
- Shininess
- Enabled state

### `Viewport3D`

Defines the rectangular region of the canvas used for rendering a scene.

Responsible for:

- Viewport position
- Viewport dimensions
- Viewport aspect ratio
- Canvas boundary validation

The viewport can be moved and resized independently of the canvas. Rendering is restricted to its bounds.

### `Renderer3D`

Coordinates the rendering process.

Responsible for:

- WebGL2 context and rendering state
- Viewport and scissor configuration
- Camera and mesh transformations
- Normal transformations
- Lighting uniform configuration
- Shader and buffer management
- Depth testing
- Drawing scene geometry

### `ShaderManager`

Manages the WebGL shader programs used by the renderer.

Responsible for:

- Loading shader source
- Compiling and linking shaders
- Registering shader programs
- Activating shader programs
- Managing shader resources

### `BufferManager`

Manages GPU-side geometry buffers.

Responsible for:

- Creating and deleting buffers
- Uploading triangle, color, and normal data
- Updating existing geometry
- Managing buffer allocation

### `CameraInputManager`

Provides interactive camera controls.

Responsible for:

- Camera rotation
- Camera orbiting
- Camera panning
- Camera zoom
- Mouse and keyboard input

## Class Overview

```text
Geometron (public API)
│
├── Renderer3D
│   ├── ShaderManager
│   └── BufferManager
│
├── Scene3D
│   ├── Mesh3D
│   └── Light3D
│
├── Camera3D
├── Viewport3D
└── CameraInputManager
```

## Rendering Flow

```text
Triangle Data + Color Data
          │
          ▼
        Mesh3D
          │
          ▼
        Scene3D
          │
     ┌────┴────┐
     ▼         ▼
  Meshes     Lights
     │         │
     └────┬────┘
          │
 Camera3D ├──── Viewport3D
          │
          ▼
      Renderer3D
          │
     ┌────┴────┐
     ▼         ▼
ShaderManager  BufferManager
     │         │
     └────┬────┘
          ▼
        WebGL2
          │
          ▼
  Viewport on Canvas
```

## Project Goals

Geometron is intended to provide a reusable rendering foundation for interactive 3D geometry applications.

The rendering system should remain independent of the mathematical systems that generate its geometry.

It only needs to receive triangle positions, colors, and associated surface normals. It does not need to understand the topology, connectivity, or construction of the original geometric objects.

This separation allows geometry generation, mathematical modeling, and rendering to evolve independently.