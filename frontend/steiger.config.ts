import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // В учебном проекте фича может иметь одного потребителя — страницу.
      // Правило «перенеси срез к единственному потребителю» отключаем
      // осознанно: нам важны границы сценариев, а не переиспользование.
      'fsd/insignificant-slice': 'off',
    },
  },
])
