# Chitra Test Plan

This plan covers automated and manual validation for the album builder. Prioritize Vitest unit/component tests for deterministic logic and use manual or browser E2E validation for file picker, drag, canvas, and PDF behavior.

## Custom Grid Mode

- Verify the Grid toolbar button appears on content pages only.
- Verify the Grid button is disabled for the `1-full` layout.
- Verify enabling Grid mode renders row handles for layouts with multiple rows.
- Verify enabling Grid mode renders column handles for layouts with multiple columns.
- Verify dragging a row handle updates `customGrid.rows` on the active content page.
- Verify dragging a column handle updates `customGrid.cols` on the active content page.
- Verify grid edits preserve existing layout placements and cell spans.
- Verify changing preset layout resets `customGrid` to `null`.
- Verify save/load preserves non-null `customGrid` values.
- Verify PDF export respects edited `customGrid` track sizes.

## Album Lifecycle

- Create a new album from onboarding and verify schema version, app version, title, theme, preference, and page list.
- Save a project archive and verify `manifest.json` is included.
- Load a valid project archive and verify album state is restored.
- Reject an invalid archive with a clear error.
- Verify Save As clears the prior file handle before saving.

## Onboarding

- Verify title input updates the draft album title.
- Verify theme selection updates the chosen theme.
- Verify preference selection changes the generated default content layout mix.
- Verify page count controls enforce minimum and maximum values.
- Verify completing onboarding hides the onboarding view and creates the expected cover, inside, content, and back pages.

## Page Navigation And Zoom

- Verify next page increments within bounds.
- Verify previous page decrements but never goes below page 1.
- Verify jump-to-page clamps invalid low and high values.
- Verify zoom in caps at maximum zoom.
- Verify zoom out caps at minimum zoom.
- Verify fit zoom computes a value from viewport and page dimensions.

## Layout Switching

- Verify opening the layout picker shows every preset layout.
- Verify choosing a layout changes `page.layout`.
- Verify cell count matches the selected layout.
- Verify text cell presets create text cells at the expected indexes.
- Verify existing cell content is preserved where the new layout still has a matching cell index.
- Verify `customGrid` resets to `null` after layout change.

## Photo Import And Editing

- Verify non-image files are rejected.
- Verify HEIC/HEIF files are rejected.
- Verify files over the configured size limit are rejected.
- Verify successful image processing stores a blob, thumbnail, dimensions, and dominant color.
- Verify clicking an empty photo cell opens an upload flow.
- Verify removing a photo clears the cell blob and revokes storage.
- Verify crop pan and zoom update the cell crop object.
- Verify Fill, Fit, Center, and Rotate controls update the expected cell fields.
- Verify filters, filter intensity, frame, blur, rotation, flip, and alt text update from the side panel.

## Text Editing

- Verify content-page text cells update their text field on typing.
- Verify front cover title and subtitle update album cover data.
- Verify back cover caption updates album cover data.
- Verify inside-front and inside-back text areas update album cover data.

## Side Panel

- Verify the side panel empty state appears when no editable target is selected.
- Verify opening a cell target shows photo edit controls for that cell.
- Verify opening a cover target shows cover photo edit controls.
- Verify closing the panel clears the visible panel state.
- Verify crop reset restores default crop values.

## Undo And Redo

- Verify representative text edits create history entries.
- Verify undo reverts the latest edit.
- Verify redo reapplies the reverted edit.
- Verify page add/delete operations are represented in history where supported.

## Autosave And Restore

- Verify album changes schedule autosave.
- Verify a valid autosave snapshot can be loaded.
- Verify accepting restore sets the saved album.
- Verify declining restore shows onboarding or current empty state.
- Verify corrupt autosave data fails safely.

## PDF Export

- Verify export creates one PDF page per album page.
- Verify the PDF uses landscape 14 inch by 11 inch dimensions.
- Verify text is wrapped and placed inside text cells.
- Verify missing image blobs do not crash export.
- Verify custom grid row and column sizes affect measured export rectangles.
- Verify progress callback advances across pages.

## Recommended Automation Layers

- Unit tests: grid math, crop math, filters, image validation, layout/store mutations.
- Component tests: toolbar, layout picker, GridHandles, side panel field controls, content page text editing.
- Integration tests: onboarding to album creation, layout switching, custom grid state updates.
- Manual or browser E2E tests: file picker save/open, real image import, pointer drag and wheel crop, PDF visual inspection.
