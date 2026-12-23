<!-- Kwiatek w doniczce; rośnie, im częściej jest podlewany. -->
<script lang="ts">
  import { FLOWERS, flowerSize } from "../rewards.js";

  type Props = { id: string; total: number };
  let { id, total }: Props = $props();
</script>

<div class="flower-pot {flowerSize(total)}" data-test="flower" data-flower={id} data-total={total}>
  <span class="flower-head" aria-hidden="true">{FLOWERS.find((f) => f.id === id)?.emoji ?? "🌼"}</span>
  <span class="pot" aria-hidden="true"></span>
</div>
