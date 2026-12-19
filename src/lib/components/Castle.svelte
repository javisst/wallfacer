<script lang="ts">
  import type { Player } from '$lib/game';

  export let player: Player;
  $: accent = player === 'Blue' ? '#6f9fb5' : '#b56f64';
</script>

<svg
  class="castle-art"
  class:blue={player === 'Blue'}
  class:red={player === 'Red'}
  viewBox="0 0 96 72"
  role="img"
  aria-label={`${player} castle`}
  shape-rendering="crispEdges"
>
  <path d="M5 64h86v5H5z" fill="#0b1216" opacity=".65" />
  <path d="M20 24h56v38H20z" fill="#59636a" />
  <path d="M18 18h10v8H18zM34 18h10v8H34zM52 18h10v8H52zM68 18h10v8H68z" fill="#7b8280" />
  <path d="M18 18h10v3H18zM34 18h10v3H34zM52 18h10v3H52zM68 18h10v3H68z" fill="#a0a49a" />
  <path d="M8 14h16v48H8zM72 14h16v48H72z" fill="#46545b" />
  <path d="M6 8h6v8H6zM16 8h6v8h-6zM70 8h6v8h-6zM80 8h6v8h-6z" fill="#7b8280" />
  <path d="M8 14h16v4H8zM72 14h16v4H72z" fill="#8d928b" />
  <path d="M18 24h60v5H18z" fill="#303c43" />
  <path d="M40 42h16v20H40z" fill="#182229" />
  <path d="M43 38h10v4H43z" fill="#182229" />
  <path d="M46 43h4v19h-4z" fill="#b28a52" opacity=".65" />
  <path d="M28 32h6v8h-6zM62 32h6v8h-6z" fill="#d49a52" />
  <path d="M30 34h2v4h-2zM64 34h2v4h-2z" fill="#f0c47a" />
  <path d="M24 28h8v2h-8zM64 48h8v2h-8zM12 30h8v2h-8z" fill="#354249" />
  <path d="M46 4h4v20h-4z" fill="#2b373c" />
  <path d="M50 5h14v10H50z" fill={accent} />
  <path d="M50 15h10v4H50z" fill={accent} />
  <path d="M53 8h7v2h-7z" fill="#d5c39a" />
  <path d="M12 24h4v4h-4zM80 24h4v4h-4z" fill="#d49a52" opacity=".75" />
  <path d="M8 62h16v2H8zM72 62h16v2H72z" fill="#263239" />
</svg>
