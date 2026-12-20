<!-- Zdanie z pokolorowanym czasownikiem: niebieskie BE, pomarańczowe HAVE GOT. -->
<script lang="ts">
  import { VERB_WORDS, type Verb } from "../have.js";

  type Props = { text: string; verb: Verb };
  let { text, verb }: Props = $props();

  const bare = (w: string): string => w.replace(/[.,?!]+$/, "");
</script>

<span class="verbed">
  {#each text.split(" ") as w, i (i)}{#if i > 0}{" "}{/if}{#if VERB_WORDS.has(bare(w))}<b class="v-{verb}">{w}</b>{:else}{w}{/if}{/each}
</span>
