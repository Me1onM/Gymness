export const queryKeys = {
  exercises: {
    list: (query: object) => ["exercises", "list", query] as const,
  },
}
