// @vitest-environment node
import express from 'express'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { generateTestsMock } = vi.hoisted(() => ({
  generateTestsMock: vi.fn()
}))

vi.mock('../../backend/src/llm/groqClient', () => ({
  GroqClient: vi.fn().mockImplementation(() => ({
    generateTests: generateTestsMock
  }))
}))

import { generateRouter } from '../../backend/src/routes/generate'

const app = express()
app.use(express.json())
app.use('/api/generate-tests', generateRouter)

describe('POST /api/generate-tests', () => {
  beforeEach(() => {
    generateTestsMock.mockResolvedValue({
      content: JSON.stringify({
        cases: [],
        promptTokens: 10,
        completionTokens: 5
      }),
      model: 'test-model',
      promptTokens: 10,
      completionTokens: 5
    })
  })

  it('accepts and includes the optional summary in the generated prompt', async () => {
    const response = await request(app)
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Create a profile',
        acceptanceCriteria: 'A profile is saved',
        summary: 'Users can create profiles'
      })

    expect(response.status).toBe(200)
    expect(generateTestsMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('Summary:\nUsers can create profiles')
    )
  })

  it('preserves the existing request shape when summary is omitted', async () => {
    const response = await request(app)
      .post('/api/generate-tests')
      .send({
        storyTitle: 'Create a profile',
        acceptanceCriteria: 'A profile is saved'
      })

    expect(response.status).toBe(200)
    const prompt = generateTestsMock.mock.calls[0][1] as string
    expect(prompt).not.toContain('Summary:')
    expect(prompt).toContain('Story Title: Create a profile\n\nAcceptance Criteria:')
  })
})
