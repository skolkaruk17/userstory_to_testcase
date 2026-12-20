import { describe, expect, it } from 'vitest'
import { buildPrompt } from '../../backend/src/prompt'

describe('buildPrompt', () => {
  it('adds a provided summary to its own prompt section', () => {
    const prompt = buildPrompt({
      storyTitle: 'Create a profile',
      acceptanceCriteria: 'A profile is saved',
      summary: 'Users can create profiles'
    })

    expect(prompt).toContain('Summary:\nUsers can create profiles')
  })

  it.each([undefined, ''])('omits an empty summary (%s)', (summary) => {
    const prompt = buildPrompt({
      storyTitle: 'Create a profile',
      acceptanceCriteria: 'A profile is saved',
      summary
    })

    expect(prompt).not.toContain('Summary:')
    expect(prompt).toContain('Story Title: Create a profile\n\nAcceptance Criteria:')
  })
})
