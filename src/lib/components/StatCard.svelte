<script lang="ts">
  export let label: string;
  export let value: string;
  export let hint = '';
</script>

<div class="card">
  <p>{label}</p>
  <strong>{value}</strong>
  {#if hint}
    <span>{hint}</span>
  {/if}
</div>

<style>
  .card {
    padding: 1rem 1.1rem;
    border-radius: 20px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(255, 255, 255, 0.92);
    display: grid;
    gap: 0.25rem;
  }

  p {
    margin: 0;
    font-size: 0.85rem;
    color: #64748b;
    font-weight: 600;
  }

  strong {
    font-size: 1.25rem;
    line-height: 1.2;
    color: #0f172a;
  }

  span {
    color: #475569;
    font-size: 0.88rem;
  }
</style>
