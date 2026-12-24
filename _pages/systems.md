---
title: "Systems"
permalink: /systems/
layout: single
classes: [section-page, section-page--hide-title]
---

{% include custom/section-navigation.html menu="systems" label="Systems" %}

<section markdown="1" data-section-panel>

Explore the Unreal Engine 5 C++ systems in the public ALIS source. The [plugin index](https://github.com/fallintodusk/alis/blob/main/Plugins/README.md) maps the [modular architecture](https://github.com/fallintodusk/alis/tree/main/docs/architecture) to code and documentation. See [Status]({{ '/status/' | relative_url }}) for the latest prototype release and the [component license policy]({{ '/license/' | relative_url }}) for reuse terms.
{: #systems }

## Survival Physiology

ALIS uses metabolic equivalents (METs) to calculate how much energy and water the character uses during physical activity. Fatigue, hunger, and dehydration affect stamina and recovery.

[Vitals source and documentation](https://github.com/fallintodusk/alis/blob/main/Plugins/Gameplay/ProjectVitals/README.md)

## Inventory

Items must fit in a storage grid and stay within weight and volume limits. Players can rotate items and move them between containers. Equipment adds storage beyond what the character can carry in their hands.

[Inventory source and documentation](https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/README.md)

## Mind

The player’s inner voice offers contextual hints based on vitals, inventory, nearby objects, and dialogue signals.

[Mind source and documentation](https://github.com/fallintodusk/alis/blob/main/Plugins/Gameplay/ProjectMind/README.md)

## Dialogue

The dialogue system uses JSON trees that can be attached to characters, objects, or terminals.

[Dialogue source and documentation](https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectDialogue/README.md)

## Interaction and Object Capabilities

The [interaction system](https://github.com/fallintodusk/alis/blob/main/Plugins/Gameplay/ProjectInteraction/README.md) finds nearby objects the player can use and passes interactions to systems such as inventory and dialogue. Doors combine reusable capabilities such as locks with the [motion system](https://github.com/fallintodusk/alis/blob/main/Plugins/Systems/ProjectMotionSystem/README.md) for hinges and sliders.

[Object composition guide](https://github.com/fallintodusk/alis/blob/main/Plugins/Resources/ProjectObject/README.md)

## First-person character
{: #character-motion-and-combat }

The [character plugin](https://github.com/fallintodusk/alis/blob/main/Plugins/Gameplay/ProjectCharacter/README.md) handles first-person movement, input, and camera. It also hosts the character’s gameplay attributes, including those used by survival physiology.

## UI

The shared UI framework uses JSON layouts, view models, and reusable C++ components. It provides the foundation for screens such as inventory, dialogue, and vitals.

[UI framework source and documentation](https://github.com/fallintodusk/alis/blob/main/Plugins/UI/ProjectUI/README.md)

</section>

<section markdown="1" data-section-panel>

## World

ALIS reconstructs real places from geospatial data. Elevation data shapes the terrain, road networks define the street layout, and building footprints determine each building’s position and outline. The world streams in sections during play.

In the Unreal Editor, data-driven blueprints define how reusable architectural components fit together to form buildings.

[Territory generation guide](https://github.com/fallintodusk/alis/blob/main/Plugins/World/ProjectWorld/docs/territory_generation.md)

## Geographic Daylight

The [daylight system](https://github.com/fallintodusk/alis/blob/main/Plugins/World/ProjectLight/README.md) uses location, date, and local time to place the sun in the scene.

## Procedural surfaces, sound, and effects
{: #procedural-surfaces-and-sound }

The terrain system [generates texture patterns on the GPU](https://github.com/fallintodusk/alis/blob/main/Plugins/Resources/ProjectTexture/docs/pattern_generation.md) and reuses them at runtime. [Material recipes](https://github.com/fallintodusk/alis/blob/main/Plugins/Resources/ProjectMaterial/README.md) compile to Unreal assets in the editor. Data drives [ambient sound](https://github.com/fallintodusk/alis/blob/main/Plugins/Systems/ProjectSoundSystem/README.md), such as wind and bird calls, and [ambient visual effects](https://github.com/fallintodusk/alis/blob/main/Plugins/Systems/ProjectVFXSystem/README.md).

## Data Architecture

The [data authoring guides](https://github.com/fallintodusk/alis/tree/main/docs/data) explain how ALIS uses text files for tuning and configuration, and how source data relates to generated Unreal assets.

</section>

<section markdown="1" data-section-panel>

## Loading

The [boot orchestrator](https://github.com/fallintodusk/alis/blob/main/Plugins/Boot/Orchestrator/README.md) activates plugins during startup. The [loading service](https://github.com/fallintodusk/alis/blob/main/Plugins/Systems/ProjectLoading/README.md) resolves the requested experience, loads its content, and tracks progress.

## Build and Delivery

Public scripts package Windows releases. See [Play]({{ '/play/#build-with-alis' | relative_url }}) for developer setup and [Trust]({{ '/trust/' | relative_url }}) for release verification.

## Multiplayer groundwork
{: #multiplayer }

The public prototype is single-player. The source includes a [dedicated-server build target](https://github.com/fallintodusk/alis/blob/main/Source/AlisServer.Target.cs). Supported multiplayer and community hosting are [future milestones]({{ '/status/#long-term' | relative_url }}).

## Save and Settings

The [save system](https://github.com/fallintodusk/alis/blob/main/Plugins/Systems/ProjectSave/README.md) stores player profiles and feature data such as inventory. The [settings UI](https://github.com/fallintodusk/alis/blob/main/Plugins/UI/ProjectSettingsUI/README.md) provides screens for graphics, audio, and gameplay controls.

</section>
