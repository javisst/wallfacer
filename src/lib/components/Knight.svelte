<script lang="ts">
  import type { Player } from '$lib/game';

  export let player: Player;

  $: accent = player === 'Blue' ? '#6f9fb5' : '#b56f64';
  $: cape = player === 'Blue' ? '#294b5c' : '#623b3a';
</script>

<svg
  class="knight"
  class:blue={player === 'Blue'}
  class:red={player === 'Red'}
  viewBox="0 0 32 36"
  role="img"
  aria-label={`${player} knight`}
  data-testid={`knight-${player.toLowerCase()}`}
  shape-rendering="crispEdges"
>
  <path d="M7 32h18v2H7z" fill="#0b1116" opacity=".5" />
  <path d="M9 12h14v3h2v13h-3v4H9v-4H6V15h3z" fill={cape} />
  <path d="M10 25h5v6h-5zM18 25h5v6h-5z" fill="#263039" />
  <path d="M8 30h8v3H8zM17 30h8v3h-8z" fill="#11181e" />
  <path d="M9 13h14v3h2v10h-3v3H9v-3H6V16h3z" fill="#6f7d82" />
  <path d="M10 15h12v3H10z" fill="#9aa3a0" />
  <path d="M10 19h12v2H10z" fill="#536168" />
  <path d="M8 23h16v3H8z" fill="#3b2d28" />
  <path d="M14 23h4v3h-4z" fill="#b28a52" />
  <path d="M10 5h12v2h2v9h-2v3H10v-3H8V7h2z" fill="#7f8b8c" />
  <path d="M11 6h10v3H11z" fill="#b0b5aa" />
  <path d="M10 11h12v4H10z" fill="#17232b" />
  <path d="M12 12h3v2h-3zM18 12h3v2h-3z" fill="#d0a56a" />
  <path d="M14 2h5v3h-5zM17 0h3v4h-3z" fill={accent} />
  <path d="M4 15h6v3h1v8h-2v3H5v-3H3v-8h1z" fill="#34434a" />
  <path d="M5 17h4v3H5z" fill={accent} />
  <path d="M6 20h2v4H6z" fill="#b28a52" />

  {#if player === 'Blue'}
    <path d="M25 2h3v3h-3zM25 5h3v15h-3z" fill="#d5ded8" />
    <path d="M26 5h1v14h-1z" fill="#f0e7cf" />
    <path d="M22 20h9v3h-9z" fill="#b28a52" />
    <path d="M25 23h3v7h-3z" fill="#5a3b2c" />
    <path d="M24 29h5v2h-5z" fill="#b28a52" />
  {:else}
    <path d="M25 3h3v3h2v10h-2v5h-3v-5h2V9h-2z" fill="#d5ded8" />
    <path d="M26 5h1v7h-1z" fill="#f0e7cf" />
    <path d="M22 19h9v3h-9z" fill="#b28a52" />
    <path d="M25 22h3v8h-3z" fill="#5a3b2c" />
    <path d="M24 29h5v2h-5z" fill="#b28a52" />
  {/if}
</svg>
