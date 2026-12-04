# Geometron

A geometric playground for rendering 3D triangles.

Geometron is a WebGL2-based 3D rendering system designed to display triangle geometry within a configurable viewport on an HTML canvas.

The renderer accepts raw triangle and color data, applies scene and camera transformations, handles lighting, and draws the resulting geometry to the canvas.

## Features

- WebGL2-based 3D rendering
- Configurable viewport positioned anywhere within the canvas
- World-space triangle geometry
- Per-vertex color data
- 3D camera with perspective projection
- Scene lighting
- Depth testing and face culling
- GPU-based transformations and rasterization

## Rendering Pipeline

The rendering process is divided into a few stages:

1. **Geometry input** — Supply triangle positions and color data.
2. **Scene setup** — Organize meshes, camera, and lighting.
3. **Viewport setup** — Define the region of the canvas where the scene is rendered.
4. **GPU preparation** — Upload geometry and rendering data to GPU buffers.
5. **Rendering** — Apply transformations, projection, lighting, clipping, and rasterization.
6. **Canvas output** — Display the rendered scene within the viewport.

## Input Data

Geometry is supplied as flat arrays of floating-point values.

### Colors

Each vertex has an RGB color represented by three floats.

- Data offset: `3` floats per vertex
- Data length: `triangleCount * 3 * 3`

```js
colors = [
    c0r, c0g, c0b, // vertex 0
    c1r, c1g, c1b, // vertex 1
    c2r, c2g, c2b, // vertex 2

    c3r, c3g, c3b, // next triangle
    // ...
];
```

### Triangles

Each triangle consists of three vertices, with each vertex represented by three world-space coordinates.

- Data offset: `9` floats per triangle
- Data length: `triangleCount * 9`

```js
triangles = [
    x0, y0, z0, // vertex 0
    x1, y1, z1, // vertex 1
    x2, y2, z2, // vertex 2

    x3, y3, z3, // next triangle
    // ...
];
```

The color and triangle arrays use matching vertex order. Each group of three colors corresponds to the three vertices of the corresponding triangle.

All position data is supplied in world coordinates. Camera and mesh transformations are handled by the rendering pipeline.

## Lighting

Lighting is calculated by the GPU during rendering.

Each scene has one light source. The renderer uses triangle normals to calculate how the light interacts with each surface.

The initial lighting model is intended to support:

- Flat-shaded triangle surfaces
- Diffuse lighting
- Ambient illumination
- Light color and intensity

Triangle normals can be calculated from the triangle's vertex positions. They may be prepared on the CPU or derived during GPU rendering.

## Architecture

Geometron is organized into a small set of classes, each responsible for a distinct part of the rendering system.

### `Geometron`

The main public interface of the rendering system.

Responsible for initializing the renderer, managing rendering resources, and providing a convenient interface for rendering scenes.

### `Camera3D`

Stores the properties of a 3D camera.

Responsible for:

- Camera position
- Camera orientation
- Field of view
- Near clipping plane
- Far clipping plane

The camera defines the perspective from which the scene is rendered.

### `Light3D`

Stores the properties of the scene's light source.

Responsible for:

- Light position
- Light color
- Light intensity

### `Mesh3D`

Represents a renderable geometry object within a scene.

Responsible for:

- Triangle geometry
- Object position
- Object orientation
- Object scale

A mesh associates geometry with a world-space transformation.

### `Scene3D`

Organizes the objects and rendering properties of a scene.

Responsible for:

- Camera
- Light source
- Collection of meshes

A scene provides the data required to render a complete 3D view.

### `Viewport3D`

Defines the rectangular region of the canvas used for rendering a scene.

Responsible for:

- Viewport position (`x`, `y`)
- Viewport dimensions (`width`, `height`)
- Viewport aspect ratio
- Canvas boundary validation

The viewport can be moved and resized independently of the canvas. Rendering is restricted to its bounds.

### `ShaderManager`

Manages the WebGL shader programs used by the renderer.

Responsible for:

- Compiling and linking shaders
- Activating shader programs
- Managing shader uniforms
- Providing access to registered shader programs

### `BufferManager`

Manages GPU-side geometry buffers.

Responsible for:

- Creating and deleting buffers
- Uploading triangle and color data
- Updating existing geometry
- Managing buffer allocation

### `Renderer3D`

Coordinates the rendering process.

Responsible for:

- WebGL2 context and rendering state
- Viewport and scissor configuration
- Camera and mesh transformations
- Shader and buffer management
- Depth testing and face culling
- Drawing scene geometry

The renderer receives a scene and viewport, prepares the required GPU state, and renders the scene into the specified canvas region.

## Class Overview

```text
Geometron
│
├── Renderer3D
│   ├── ShaderManager
│   └── BufferManager
│
├── Scene3D
│   ├── Camera3D
│   ├── Light3D
│   └── Mesh3D
│
└── Viewport3D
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
 Camera3D   Light3D
     │         │
     └────┬────┘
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

The rendering system should remain independent of the mathematical systems that generate its geometry. It only needs to receive triangle data and the associated colors; it does not need to understand the topology or construction of the original geometric objects.

This separation allows the geometry engine and rendering engine to evolve independently.