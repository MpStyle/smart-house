# TODO

## Frontend
- [x] Nella pagina di settings mostrare l'icona delle stanze e delle misurazioni vicino al nome delle stesse, nelle sezioni "Dashboard visibility and icons" e "Dashboard order"

  **Scenario: Show dashboard icons in settings**
  GIVEN rooms and measurements in the selected home, including hidden entries
  WHEN the user opens Dashboard visibility and icons or Dashboard order
  THEN each room name and room-specific heading shows its current custom icon or the dashboard default
  AND each measurement name shows the same type icon as the dashboard
  AND icons are decorative and precede the names without changing accessible labels

  **Scenario: Update and reset room icons**
  GIVEN both settings sections show a room's icon
  WHEN the user selects a built-in icon, saves an uploaded image, or resets the icon
  THEN every preview of that room immediately shows the saved icon or the dashboard default
  AND a failed save preserves the previous icon and displays the existing error

  **Scenario: Preserve settings interactions**
  GIVEN room and measurement icons appear in both settings sections
  WHEN the user changes visibility or reorders entries using mouse, touch, or keyboard
  THEN existing visibility, ordering, persistence, and accessible names remain unchanged
  AND hidden rooms and measurements remain editable

  **Scenario: Restore existing measurement status requirements**
  GIVEN the explicitly approved correction of the pre-existing frontend test failures
  WHEN a reading is stale, its update failed, or it has no history
  THEN its card displays the corresponding status label
  AND all six languages provide the status labels and the existing tagline
  AND the settings browser test uses the current dark background without changing the palette

- [x] Nella sezione Settings Appearance mostrare una preview stilizzata di come apparirebbe lo stile chiaro e lo stile scuro, come fa GitHub nella sezione "Theme preferences" (https://github.com/settings/appearance)

  **Scenario: Preview each appearance option**
  GIVEN the user opens Settings Appearance
  WHEN Light, Dark, and System options are displayed
  THEN each option shows a decorative miniature dashboard using the application's current palette
  AND Light is light, Dark is dark, and System is split equally between light and dark
  AND previews contain no external images or real device data

  **Scenario: Select and persist a theme**
  GIVEN the appearance options have visible localized radio labels
  WHEN the user clicks a card or its preview, or selects an option using the keyboard
  THEN the theme is applied and saved immediately using the existing preference
  AND the selected option has both a checked radio and a highlighted border
  AND System continues to follow the operating system without changing its split preview

  **Scenario: Keep appearance options responsive and accessible**
  GIVEN the user views Appearance on a desktop or mobile screen
  WHEN the viewport is at least 600 pixels wide
  THEN the three cards appear side by side
  WHEN the viewport is narrower than 600 pixels
  THEN the cards are stacked without horizontal overflow
  AND previews do not change accessible radio names or keyboard behavior

- [ ] Nella pagina dashboard, quando il mouse è sopra al nome della stanza, far comparire l'icona freccia (la stessa presente nelle misurazioni con storico) di fianco al nome della stanza

## Backend
- [ ] Usa FluentValidation per validare tutte le richieste alle API
- [ ] Se non c'è già implementa e configura un rate limiter per le API

## General