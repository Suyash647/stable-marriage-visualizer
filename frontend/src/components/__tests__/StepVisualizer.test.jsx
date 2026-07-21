import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import StepVisualizer from '../StepVisualizer.jsx'

const steps = [
  { round: 1, proposer: 'A', proposed_to: 'X', action: 'propose', detail: 'A proposes to X' },
  { round: 1, proposer: 'A', proposed_to: 'X', action: 'accept', detail: 'X accepts A' },
  { round: 2, proposer: 'B', proposed_to: 'Y', action: 'propose', detail: 'B proposes to Y' },
]

describe('StepVisualizer', () => {
  it('renders the first step by default', () => {
    render(<StepVisualizer steps={steps} />)
    expect(screen.getByText('A proposes to X')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
  })

  it('advances to next step on Next click', () => {
    render(<StepVisualizer steps={steps} />)
    fireEvent.click(screen.getByText('Next'))
    expect(screen.getByText('X accepts A')).toBeInTheDocument()
  })

  it('goes back to first step on Reset click', () => {
    render(<StepVisualizer steps={steps} />)
    fireEvent.click(screen.getByText('Next'))
    fireEvent.click(screen.getByText('Reset'))
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
  })

  it('disables Previous on first step and Next on last step', () => {
    render(<StepVisualizer steps={steps} />)
    expect(screen.getByText('Previous')).toBeDisabled()
    fireEvent.click(screen.getByText('Next'))
    fireEvent.click(screen.getByText('Next'))
    expect(screen.getByText('Next')).toBeDisabled()
  })

  it('renders nothing when steps is empty', () => {
    const { container } = render(<StepVisualizer steps={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
