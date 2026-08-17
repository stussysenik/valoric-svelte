import { defineConfig, presetUno, presetTypography } from 'unocss'
import type { UserConfig } from 'unocss'

const config: UserConfig = {
  presets: [presetUno(), presetTypography()],
  theme: {
    colors: {
      ink: {
        100: '#141414',
        70: '#575757',
        50: '#8C8C8C',
        30: '#BDBDBD'
      },
      paper: {
        0: '#FFFFFF',
        10: '#FCFCFC',
        20: '#F5F5F5',
        30: '#EBEBEB',
        40: '#E0E0E0',
        50: '#CFCFCF'
      },
      blue: {
        10: '#EDF5FF',
        20: '#DCEBFF',
        40: '#7FC0FF',
        60: '#0D82F5',
        70: '#0A66C2',
        80: '#084C91'
      },
      amber: {
        10: '#FFF8E6',
        20: '#FFEFC4',
        40: '#FFD666',
        60: '#E8A200',
        70: '#7A5600'
      },
      green: {
        10: '#EAF8F0',
        20: '#D6F1E2',
        60: '#14AE5C',
        70: '#0E7A41'
      },
      red: {
        10: '#FDECEB',
        40: '#F4A9A4',
        60: '#E5484D',
        70: '#A82A2E'
      }
    },
    fontFamily: {
      sans: 'SF Pro Text, system-ui, -apple-system, sans-serif',
      serif: 'Instrument Serif, Georgia, serif',
      mono: 'SF Mono, ui-monospace, monospace'
    },
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
      '5xl': '3rem',
      '6xl': '3.75rem',
      '7xl': '4.5rem'
    },
    spacing: {
      micro: '0.125rem',
      inline: '0.25rem',
      'within-group': '0.5rem',
      'group-pad': '0.75rem',
      'between-groups': '1rem',
      'between-sections': '2rem',
      page: '4rem'
    }
  }
}

export default defineConfig(config)
