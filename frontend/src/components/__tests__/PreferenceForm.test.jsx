import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PreferenceForm from '../PreferenceForm.jsx'

describe('PreferenceForm', () => {
  it('renders default men and women inputs', () => {
    render(<PreferenceForm onSubmit={() => {}} loading={false} error={null} />)
    expect(screen.getByText("Men's Preferences")).toBeInTheDocument()
    expect(screen.getByText("Women's Preferences")).toBeInTheDocument()
  })

  it('calls onSubmit with parsed preference objects', () => {
    const onSubmit = vi.fn()
    render(<PreferenceForm onSubmit={onSubmit} loading={false} error={null} />)
    fireEvent.click(screen.getByText('Run Algorithm'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    const [men, women] = onSubmit.mock.calls[0]
    expect(men.A).toEqual(['X', 'Y', 'Z'])
    expect(women.X).toEqual(['B', 'C', 'A'])
  })

  it('shows an error message when error prop is set', () => {
    render(<PreferenceForm onSubmit={() => {}} loading={false} error="Something went wrong" />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('disables submit button while loading', () => {
    render(<PreferenceForm onSubmit={() => {}} loading={true} error={null} />)
    expect(screen.getByText('Running...')).toBeDisabled()
  })
})
