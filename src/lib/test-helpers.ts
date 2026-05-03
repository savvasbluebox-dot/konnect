import { RenderOptions, render } from '@testing-library/react'

function renderWithProviders(ui: React.ReactNode, options?: RenderOptions) {
  return render(ui, options)
}

export { renderWithProviders }
