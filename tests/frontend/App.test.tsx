import React from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { generateTests } from '../../frontend/src/api'
import App from '../../frontend/src/App'

afterEach(() => {
  cleanup()
})

vi.mock('../../frontend/src/api', () => ({
  generateTests: vi.fn(),
  fetchStoryById: vi.fn()
}))

describe('Summary input', () => {
  beforeEach(() => {
    vi.mocked(generateTests).mockResolvedValue({
      cases: [],
      promptTokens: 10,
      completionTokens: 5
    })
  })

  it('renders between Story Title and Description without making it required', () => {
    const { container } = render(<App />)
    const titleField = container.querySelector('#storyTitle')
    const summaryField = container.querySelector('#summary')
    const descriptionField = container.querySelector('#description')

    expect(titleField?.parentElement?.nextElementSibling?.querySelector('#summary')).toBe(summaryField)
    expect(summaryField?.parentElement?.nextElementSibling?.querySelector('#description')).toBe(descriptionField)
    expect((summaryField as HTMLTextAreaElement).required).toBe(false)
    expect(summaryField).toHaveProperty('placeholder', 'Short summary of the story (optional)...')
  })

  it('submits the summary while retaining the existing required fields', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/Story Title/), 'Create a profile')
    await user.type(screen.getByLabelText('Summary'), 'Users can create profiles')
    await user.type(screen.getByLabelText(/Acceptance Criteria/), 'A profile is saved')
    await user.click(screen.getByRole('button', { name: /Generate Test Cases/ }))

    await waitFor(() => {
      expect(generateTests).toHaveBeenCalledWith({
        storyTitle: 'Create a profile',
        summary: 'Users can create profiles',
        acceptanceCriteria: 'A profile is saved',
        description: '',
        additionalInfo: ''
      })
    })
  })

  it('allows submission without a summary', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/Story Title/), 'Create a profile')
    await user.type(screen.getByLabelText(/Acceptance Criteria/), 'A profile is saved')
    await user.click(screen.getByRole('button', { name: /Generate Test Cases/ }))

    await waitFor(() => {
      expect(generateTests).toHaveBeenCalledWith(expect.objectContaining({ summary: '' }))
    })
  })
})
