# How the star's infinity mirror works

## My explanation

Explanation by Pavlo, checked against the code with AI assistance. The technical reference was also prepared with AI assistance.

The shader draws the star outline eight times, and each copy pretends to be a bit deeper behind the card. For each pixel and each copy, I follow the line from the camera through that pixel down to the copy's depth, and I read the star texture at the point where it lands. Viewed head-on, that point is pushed outward from the star's centre, and the deeper the copy, the further out it goes (`q = p + (axis − cam·swing)·t`, with `t = depth / camera distance`, before conversion to UV coordinates). Because every pixel reads from further out, the whole outline gets squeezed toward the centre, so the deeper copies come out smaller, like real perspective. The depths aren't evenly spaced (`0.04k + 0.012k²`): the first copies stay close together near the rim and the later ones spread out. The deep copies also slide sideways when the sleeve turns, but the shallow ones barely move, so it really looks like a tunnel going into the card.

### What the 0.7 does

Each copy's strength gets multiplied by `0.7^(k−1)`. The first copy is at full strength, the second at 70%, the third at 49%, and so on, until the eighth is only about 8% as strong as the first. This applies to both the ink lines and the little lights. That's what makes the tunnel fade out instead of ending in a hard line, and things that get fainter as they get further away also read as deeper. On top of that, the ink is multiplied by the mirror amount, so at rest everything is zero and you only see Karu's yellow star.

These eight copies are eight calculations inside one fragment shader, not eight separate mesh draw calls. The camera-dependent sideways shift can move a sample inward on one side of the star; the outward-expansion explanation describes the head-on case.

## Technical reference

### What the visitor sees

The yellow star looks like a window into a shallow box with repeated star outlines and little lights going into the distance. There are no extra stars behind the cover. The card under the illustrated layers is one plane, and its fragment shader calculates the colour of every visible pixel to create that impression. This is a stylised depth illusion, not a simulation of light bouncing between physical mirrors.

At rest, the mirror amount is exactly zero and the card shows Karu's yellow artwork. Turning the sleeve, its arrival animation, or a changing pointer tilt raises the amount. The outlines then appear. Holding the pointer still lets the effect return to rest. Reduced motion keeps the mirror amount at zero.

### What the shader reads

There are two textures:

- `star-fill.ktx2` supplies the yellow print, including its grain. It is an sRGB colour texture; the renderer handles the conversion to linear colour for calculations and back for display.
- `star-sdf.ktx2` is data, not a colour picture. Its red channel stores distance to the star outline. A value of 128 means the outline, larger values mean inside, and smaller values mean outside. The shader decodes it with `(red * 255 - 128) * range / 127`. Its green channel stores distance to the nearest little light, from zero to `dot` texels.

The route owns the changing uniforms: `amount`, the camera position in the card's local space, the selected member's tint and tint mix, and a shimmer phase. A uniform has the same value for every fragment in a draw. Changing its value changes the picture without rebuilding the material or rerendering React every frame.

### Why the outlines look smaller and deeper

The shader repeats the calculation eight times. The depths are deliberately uneven:

```text
k = 1 ... 8
depth(k) = 0.04*k + 0.012*k*k
```

The first echo is 0.052 sleeve units deep and the last is 1.088. For each echo, the shader asks where a ray from the camera through the current card pixel would meet a deeper plane, then samples the same star-distance texture at that location. Viewed head-on, a deeper echo samples farther from the star's centre, so its visible outline occupies a smaller region of the card. That makes the repeated outlines look as if they recede into the box.

The actual sampling expression is:

```text
p     = current fragment position on the card, in local XY coordinates
axis  = p - starCentre
cz    = max(camera.z, 0.05)
t     = depth(k) / cz
swing = smoothstep(1.5, 6, k)
q     = (p + (axis - camera.xy*swing)*t)*0.5 + 0.5
```

The final multiply and add convert local coordinates, where the card spans -1 to 1, into texture coordinates from 0 to 1. The camera's sideways position shifts the deeper echoes as the sleeve turns. The shallow echoes shift less: that is an artistic adjustment so the mirror stays tucked under the illustration instead of exposing an empty strip of yellow. Clamping camera depth to 0.05 prevents a division by almost zero at a grazing angle.

The samples are masked to the original star opening and the texture bounds. The mirror cannot spill outside the star or repeat at the texture edges.

### How distance becomes ink and lights

A small absolute distance means a fragment is near an outline. Smooth transitions turn that distance into a thin ink line instead of a hard, jagged edge. `fwidth` estimates how much the texture coordinate changes across nearby screen pixels. Multiplying that estimate by the texture size and the echo's scale adjusts the smoothing when the sleeve gets smaller or an echo gets deeper.

Each echo's ink strength is multiplied by `0.7^(k-1)` and by the mirror amount. The eighth echo therefore starts at about 8.2% of the first echo's strength. That falloff supplies another depth cue.

The purple outline and a slightly offset magenta outline multiply onto the yellow fill, like two misregistered printed inks. The inside of successive echoes darkens the fill slightly. The light-distance channel produces a bright core and a softer pink halo. A sine wave based on angle around the star, shimmer phase and echo index moves the sparkle around the outlines and down the tunnel. Finally, a screen blend adds the lights: they brighten the printed colour rather than darken it.

The selected member's tint changes the echo ink. The mirror lights stay pink and white; tinting the larger backdrop is a separate effect. It does not replace the illustration. The vertex stage still just positions the flat card; all this colour work happens in the fragment stage. The material uses the renderer's default high precision.

### Cost and limits

The effect replaces the card's material, so it adds neither another mesh draw nor a post-processing pass. It still costs fragment work: up to eight echo calculations with texture reads for every affected pixel. When `amount` is exactly zero, a uniform branch skips the echo loop entirely. The distance reads inside the loop follow the same uniform control flow, which matters for derivative-based sampling on the renderer's backends.

The larger straight-edged star behind the record is a separate `backdropMaterial` on a full-screen plane. Its analytic outline, glints, grain, dust and sound rings are not additional infinity-mirror echoes. That backdrop also has a cost, even though it uses no picture texture.
