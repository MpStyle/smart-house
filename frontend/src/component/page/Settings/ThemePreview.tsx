import { Box } from '@mui/material';
import { createAppTheme } from '../../../book/useAppTheme';
import type { ThemePreference } from '../../../entity/ThemePreference';

const palettes = { light: createAppTheme('light').palette, dark: createAppTheme('dark').palette };

function PreviewPane({ mode }: { mode: 'light' | 'dark' }) {
  const palette = palettes[mode];
  return <Box component="span" data-mode={mode} sx={{
    display: 'block', minWidth: 0, p: 1.5, height: 112, bgcolor: palette.background.default,
  }}>
    <Box component="span" sx={{
      display: 'block', height: 12, mb: 1.5, borderRadius: 0.5, bgcolor: palette.primary.main,
    }} />
    <Box component="span" sx={{
      display: 'block', width: '45%', height: 6, mb: 1, borderRadius: 0.5,
      bgcolor: palette.text.primary, opacity: 0.35,
    }} />
    <Box component="span" sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
      {[0, 1].map(card => <Box key={card} component="span" sx={{
        display: 'block', p: 1, borderRadius: 1, bgcolor: palette.background.paper,
        border: '1px solid', borderColor: palette.divider,
      }}>
        <Box component="span" sx={{ display: 'block', width: 10, height: 10, mb: 1, borderRadius: '50%', bgcolor: palette.primary.main }} />
        <Box component="span" sx={{ display: 'block', width: '65%', height: 6, borderRadius: 0.5, bgcolor: palette.text.primary, opacity: 0.5 }} />
      </Box>)}
    </Box>
  </Box>;
}

export default function ThemePreview({ preference }: { preference: ThemePreference }) {
  const modes = preference === 'system' ? ['light', 'dark'] as const : [preference];
  return <Box component="span" aria-hidden="true" data-testid={`theme-preview-${preference}`}
    sx={{ display: 'grid', gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))`, borderRadius: 1, overflow: 'hidden' }}>
    {modes.map(mode => <PreviewPane key={mode} mode={mode} />)}
  </Box>;
}
