<script lang="ts">
  import type { Player } from '$lib/game';

  export let player: Player;
  $: accent = player === 'Blue' ? '#2563eb' : '#dc2626';
  $: light = player === 'Blue' ? '#93c5fd' : '#fca5a5';
</script>

<svg
  class="wall-art"
  viewBox="0 0 32 32"
  role="img"
  aria-label={`${player} wall`}
  shape-rendering="crispEdges"
>
  <path d="M2 5h28v25H2z" fill={accent} />
  <path d="M2 5h28v5H2z" fill={light} />
  <path d="M2 10h28v3H2zM2 20h28v3H2z" fill="#222e34" />
  <path d="M9 10h3v5H9zM21 10h3v5h-3zM5 13h3v7H5zM17 13h3v7h-3zM27 13h3v7h-3zM10 23h3v7h-3zM23 23h3v7h-3z" fill="#222e34" />
  <path d="M2 5h28v2H2z" fill="#a0a49a" opacity=".55" />
  <path d="M13 2h6v12h-6z" fill="#f4f1e8" />
  <path d="M13 14h6v4h-6z" fill="#f4f1e8" />
  <path d="M14 5h4v5h-4z" fill={accent} />
  <path d="M15 6h2v3h-2z" fill="#5b4a38" />
  <path d="M2 30h28v2H2z" fill="#152027" />
</svg>
