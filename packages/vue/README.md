# AnimatedDialog for Vue

![AnimatedDialog showcase: advanced, centered, anchored, custom content, and simple dialogs](https://raw.githubusercontent.com/beniciopera/AnimatedDialog/master/assets/demo.gif)

[Watch the full demo video (MP4)](https://raw.githubusercontent.com/beniciopera/AnimatedDialog/master/assets/promo/animated-dialog-showcase.mp4)

A high-performance native dialog for Vue. It morphs from its trigger into a centered or anchored panel. Supports Vue 3.5 and newer within Vue 3.

```sh
npm install animated-dialog-vue
```

```ts
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-vue'
import 'animated-dialog-vue/style.css'
```

Bind `AnimatedButton` and `AnimatedDialog` to the same state with `v-model:open`. See the [Vue example and slots](https://github.com/beniciopera/AnimatedDialog#vue) for a complete setup.

Add `high-performance` to `AnimatedDialog` to keep the opening and closing transitions while disabling blur on the panel, animated trigger, and backdrop. The prop defaults to `false`.
