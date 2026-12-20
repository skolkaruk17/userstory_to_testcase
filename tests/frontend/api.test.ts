import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateTests } from '../../frontend/src/api'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('generateTests', () => {
  it('sends the provided summary to the generate-tests endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ cases: [], promptTokens: 0, completionTokens: 0 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const request = {
      storyTitle: 'Create a profile',
      acceptanceCriteria: 'A profile is saved',
      summary: 'Users can create profiles'
    }

    await generateTests(request)

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/generate-tests$/),
      expect.objectContaining({ body: JSON.stringify(request) })
    )
  })
})
