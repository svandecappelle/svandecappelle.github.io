import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    // Free-form CV blocks written in markdown (the intro / hero)
    profile: defineCollection({
      type: 'page',
      source: 'cv/*.md',
      schema: z.object({
        index: z.number(),
      }),
    }),

    // Structured CV blocks: keyword chips, timelines and the
    // years-per-technology chart (computed from the timeline jobs)
    cv: defineCollection({
      type: 'data',
      source: 'cv/*.yml',
      schema: z.object({
        title: z.string(),
        type: z.enum(['items', 'timeline', 'stack']),
        index: z.number(),
        technologies: z.array(z.string()).default([]),
        items: z
          .array(
            z.object({
              name: z.string().optional(),
              icon: z.string().optional(),
              title: z.string().optional(),
              date: z.string().optional(),
              content: z.string().optional(),
              // Jobs only: used by the stack chart and the timeline chips
              company: z.string().optional(),
              start: z.string().optional(), // 'YYYY-MM'
              end: z.string().optional(), // 'YYYY-MM', omitted = ongoing
              stack: z.array(z.string()).default([]),
              // Role changes within the same employer, most recent first
              roles: z
                .array(
                  z.object({
                    title: z.string(),
                    start: z.string(), // 'YYYY-MM'
                    content: z.string().optional(),
                  }),
                )
                .default([]),
            }),
          )
          .default([]),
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
