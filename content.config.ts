import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    // Free-form CV blocks written in markdown (intro, code snippet, …)
    profile: defineCollection({
      type: 'page',
      source: 'cv/*.md',
      schema: z.object({
        index: z.number(),
        filename: z.string().optional(),
      }),
    }),

    // Structured CV blocks: keyword chips and timelines
    cv: defineCollection({
      type: 'data',
      source: 'cv/*.yml',
      schema: z.object({
        title: z.string(),
        type: z.enum(['items', 'timeline']),
        index: z.number(),
        items: z.array(
          z.object({
            name: z.string().optional(),
            icon: z.string().optional(),
            title: z.string().optional(),
            date: z.string().optional(),
            content: z.string().optional(),
          }),
        ),
      }),
    }),

    projects: defineCollection({
      type: 'page',
      source: 'projects/*.md',
      schema: z.object({
        index: z.number(),
        url: z.string().url(),
        tags: z.array(z.string()).default([]),
      }),
    }),
  },
})
