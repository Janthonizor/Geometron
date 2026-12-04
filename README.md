# RenderDaddy
RenderDaddy is a javascript/WebGL2-based 3D rendering system. It accepts indexed
mesh data, organizes meshes and lights into scenes, applies camera and
object transformations, and renders shaded triangle surfaces with
optional edge lines.

## Main Classes

| Class | Responsibility |
|---|---|
| `RenderDaddy` | Main entry point. Owns the renderer, camera, and viewport; connects camera controls and handles canvas resizing. |
| `Scene3D` | Holds meshes, lights, ambient-light settings, and fog settings. |
| `Mesh3D` | Defines indexed geometry, colors, edges, and object transforms. Validates input, generates normals, and builds render data. |
| `Light3D` | Defines directional light properties, including direction, color, diffuse, specular, and shininess. |
| `Camera3D` | Defines camera position, orientation, field of view, and clipping planes. |
| `Viewport` | Defines the render area using normalized canvas coordinates. Provides bounds, aspect ratio, and validation. |




## Public Classes

`Scene3D`, `Mesh3D`, and `Light3D` are exposed as static properties on `RenderDaddy`, allowing them to be accessed in the main application.

### Scene3D

`Scene3D` contains everything that will be rendered.

Elements:
- `this.lights`: list of up to 8 `Light3D` objects
- `this.ambientLight`: contains color and strength attributes for scene ambient light
- `this.fog`: contains fog toggle, color, and density attributes
- `this.meshes`: contains `Mesh3D` objects

### Mesh3D

`Mesh3D` defines the geometry, appearance, and transformation of an individual 3D object.

Elements:
- `this.vertices`: list of vertex positions
- `this.triangles`: list of vertex indices defining triangle faces
- `this.faceColors`: RGB colors assigned to each triangle
- `this.edges`: list of vertex indices defining edges
- `this.edgeColor`: RGB color assigned to the edges
- `this.triangleNormals`: normals used for face lighting
- `this.position`: world position of the mesh
- `this.orientation`: quaternion defining mesh rotation
- `this.scale`: scale along each axis
- `this.visible`: controls whether the mesh is rendered

### Light3D

`Light3D` defines a directional light source used to illuminate the scene.

Elements:
- `this.direction`: direction the light travels
- `this.color`: RGB light color
- `this.diffuse`: strength of diffuse lighting
- `this.specular`: strength of specular lighting
- `this.shininess`: controls the sharpness of specular highlights
- `this.enabled`: controls whether the light contributes to the scene



## Data input stream

Mesh input begins as indexed geometry:

-   `vertices`: flat XYZ position data.
-   `triangles`: flat vertex indices, three per triangle.
-   `faceColors`: flat RGB triangle colors.
-   `edges`: flat vertex index pairs defining edge lines.
-   `edgeColor`: RGB color used for mesh edges.
-   `triangleNormals`: optional per-triangle normals; generated when
    omitted.

`Mesh3D` validates the geometry, then expands the indexed data into
non-indexed render arrays. Each triangle gets three positions, repeated
face color, and repeated flat normal. Edges are similarly expanded into
endpoint positions, repeated edge colors, and placeholder normals.

```
flowchart TD
    A["Indexed mesh input<br/>vertices, triangles, colors, edges"] --> B["Mesh3D"]
    B --> C["Validate geometry"]
    C --> D["Generate triangle normals<br/>(when not supplied)"]
    D --> E["Build expanded render arrays"]
    E --> F["Scene3D.addMesh(mesh)"]
    F --> G["Renderer3D"]
    G --> H["GPU buffers"]
    H --> I["Vertex and fragment shaders"]
    I --> J["Rendered viewport"]
```

The renderer caches each mesh's GPU buffers in a `WeakMap`. When a
mesh's render-array reference changes, the corresponding buffer is
updated. Rebuild or replace mesh render data through the mesh's geometry
update methods so the renderer can detect the new arrays.

## Rendering flow

The application creates a `RenderDaddy` instance for a canvas,
initializes it, creates a scene, adds meshes and lights, and calls
`render(scene)` whenever a frame should be drawn.

``` mermaid
flowchart TD
    A["Application"] --> B["RenderDaddy(canvas)"]
    B --> C["Renderer3D + Camera3D + Viewport"]
    B --> D["CameraInputManager"]
    B --> E["ResizeObserver"]
    A --> F["Scene3D"]
    F --> G["Meshes and lights"]
    A --> H["RenderDaddy.init()"]
    H --> I["Load and register basic shaders"]
    A --> J["RenderDaddy.render(scene)"]
    J --> K["Renderer3D.render(scene, camera, viewport)"]
    K --> L["Camera matrices and scene uniforms"]
    L --> M["Prepare visible meshes and GPU buffers"]
    M --> N["Triangle pass: depth-tested, lit surfaces"]
    N --> O["Line pass: depth-tested, unlit edges"]
    O --> P["Canvas"]
```

### Renderer passes

1.  **Setup:** Validate the scene, camera, and viewport; calculate
    viewport bounds; clear the viewport.
2.  **Camera:** Calculate the view-projection matrix using the
    viewport's aspect ratio and upload camera uniforms.
3.  **Scene properties:** Upload lighting and fog settings.
4.  **Mesh preparation:** Skip invisible or empty meshes, calculate
    model and normal matrices, and obtain GPU buffers.
5.  **Triangle pass:** Draw triangle geometry with depth testing,
    polygon offset, vertex colors, normals, and optional lighting.
6.  **Line pass:** Draw edge geometry with depth testing enabled but
    depth writes disabled. Edges are always unlit.

The fragment shader supports ambient lighting and up to eight enabled
directional lights, each with diffuse and specular contributions.
Optional distance-based exponential fog is applied after shading.

## Camera controls and viewport behavior

`RenderDaddy` automatically connects `CameraInputManager` to the canvas:

-   **Left-drag:** Rotate the camera.
-   **Shift + left-drag:** Orbit the camera around the world origin.
-   **Middle-drag:** Pan.
-   **Mouse wheel:** Zoom.
-   **Ctrl:** Increase pan and zoom sensitivity.

Input is restricted to the active viewport. The `Viewport` uses
normalized canvas proportions: `(0, 0, 1, 1)` represents the full
canvas. This allows the viewport to scale with the canvas without
requiring pixel-based layout values.

A `ResizeObserver` watches the canvas. RenderDaddy updates its
drawing-buffer dimensions using the displayed size and
`devicePixelRatio`, then resizes the renderer.

## Typical usage

``` js
import { RenderDaddy } from "./Engine/RenderDaddy.js";

const canvas = document.querySelector("canvas");

const engine = new RenderDaddy(canvas);
await engine.init();

const scene = new RenderDaddy.Scene3D();

const mesh = new RenderDaddy.Mesh3D(
    vertices,
    triangles,
    faceColors,
    edges,
    edgeColor
);

scene.addMesh(mesh);
scene.addLight(new RenderDaddy.Light3D());

function frame() {
    engine.render(scene);
    requestAnimationFrame(frame);
}

frame();

// When the renderer is no longer needed:
engine.dispose();
```

## Internal rendering components

These classes support the public API but are not the primary
application-facing interface:

-   `Renderer3D`: owns the WebGL2 context and coordinates shader setup,
    buffer preparation, uniforms, and draw calls.
-   `ShaderManager`: loads, registers, uses, and manages shader
    programs; binds vertex attributes and uploads uniforms.
-   `BufferManager`: creates, updates, retrieves, deletes, and disposes
    GPU buffers.
-   `CameraInputManager`: translates mouse and keyboard input into
    camera movement.
-   `MatrixUtils`: supplies matrix operations used for model, view,
    projection, and normal transformations.

`RenderDaddy.dispose()` disconnects the resize observer and camera input
listeners, then disposes renderer resources.
