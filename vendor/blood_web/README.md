# Local copy of Blood's `ui.web`

`surface.blood` is `pkg/ui/web/surface.blood` from Blood v0.0.28 with one change: `Surface.step_with`
takes the text system as an argument. Upstream passes `ui.OutlineText`, which counts every character
as 0.54 em wide, so browser text was clipped or badly spaced.

`font_text.blood` measures with real glyph widths. The page fills them in at startup with
`set_font_widths`. Delete this folder once upstream accepts a text system on the web.
