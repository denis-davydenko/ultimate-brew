<script lang="ts">
  import { settings, selectedRecipeId } from './store';
  import { RECIPES } from './recipes';

  // Keep partial input such as "" or "15." out of the numeric store.
  let coffeeDraft: string | undefined;
  let waterDraft: string | undefined;

  function edit(
    input: HTMLInputElement,
    previous: string | number,
    update: (value: number) => void,
  ) {
    const text = input.value;
    const value = Number(text.replace(',', '.'));
    if (!/^\d*([.,]\d*)?$/.test(text) || !Number.isFinite(value)) {
      input.value = String(previous);
      return input.value;
    }
    update(value);
    return text;
  }
</script>

<div class="settings">
  <div class="settings__row settings-row">
    <label class="settings-row__label" for="recipe">Recipe</label>
    <div class="settings-row__inputs">
      <select class="select settings-row__input" bind:value={$selectedRecipeId}>
        {#each RECIPES as recipe (recipe.id)}
          <option value={recipe.id}>{recipe.name}</option>
        {/each}
      </select>
    </div>
  </div>

  <div class="settings__row settings-row">
    <label class="settings-row__label" for="coffee">Coffee, g</label>
    <div class="settings-row__inputs">
      <input
        id="coffee"
        class="input settings-row__input"
        type="text"
        inputmode="decimal"
        value={coffeeDraft ?? $settings.coffee}
        oninput={(e) =>
          (coffeeDraft = edit(
            e.currentTarget,
            coffeeDraft ?? $settings.coffee,
            settings.updateCoffee,
          ))}
        onblur={() => (coffeeDraft = undefined)}
      />
      <button
        class="button button--no-horizontal-padding settings-row__input"
        onclick={() => settings.updateCoffee(15)}
      >
        15
      </button>
      <button
        class="button button--no-horizontal-padding settings-row__input"
        onclick={() => settings.updateCoffee(30)}
      >
        30
      </button>
    </div>
  </div>

  <div class="settings__row settings-row">
    <label class="settings-row__label" for="water">Water, ml</label>
    <div class="settings-row__inputs">
      <input
        id="water"
        class="input settings-row__input"
        type="text"
        inputmode="decimal"
        value={waterDraft ?? $settings.water}
        oninput={(e) =>
          (waterDraft = edit(
            e.currentTarget,
            waterDraft ?? $settings.water,
            settings.updateWater,
          ))}
        onblur={() => (waterDraft = undefined)}
      />
      <button
        class="button settings-row__input button--no-horizontal-padding"
        onclick={() => settings.updateWater(250)}
      >
        250
      </button>
      <button
        class="button settings-row__input button--no-horizontal-padding"
        onclick={() => settings.updateWater(500)}
      >
        500
      </button>
    </div>
  </div>
</div>

<style>
  .settings {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 12.4rem;
  }

  .settings__row {
    width: 100%;
    margin-bottom: 0.8rem;
  }

  .settings__row:last-of-type {
    margin-bottom: 0;
  }

  .settings-row {
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .settings-row__label {
    text-align: left;
    flex: 1;
  }

  .settings-row__inputs {
    display: flex;
    flex-direction: row;
    flex: 2;
    margin-left: -0.8rem;
  }

  .settings-row__input {
    flex: 1;
    margin-left: 0.8rem;
  }
</style>
