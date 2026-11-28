import type { ExerciseItem } from "../../hooks/useWorkoutLibrary"

type MuscleItem = NonNullable<ExerciseItem["muscleGroups"]>[number]

const sameText = (a: string | undefined, b: string | undefined) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase()

export function formatEquipmentType(equipmentType?: string | null): string {
  return equipmentType
    ? equipmentType.charAt(0).toUpperCase() + equipmentType.slice(1)
    : "—"
}

export interface ExerciseMuscleSummary {
  /** Distinct body parts: the filtered one first, then those a primary muscle sits in. */
  bodyParts: string[]
  /** The muscle to name in a single cell; undefined when none is linked. */
  targetMuscle: string | undefined
  /** Every linked muscle with its target type, for a tooltip. */
  allMusclesLabel: string | undefined
}

export function summarizeMuscles(
  exercise: ExerciseItem,
  activeBodyPart?: string,
): ExerciseMuscleSummary {
  const muscles: MuscleItem[] = exercise.muscleGroups ?? []
  const isPrimaryIn = (bodyPart: string) =>
    muscles.some(
      (m) =>
        m.targetType === "primary" &&
        sameText(m.muscleGroup?.bodyPart, bodyPart),
    )
  const rank = (bodyPart: string) =>
    sameText(bodyPart, activeBodyPart) ? 0 : isPrimaryIn(bodyPart) ? 1 : 2

  const bodyParts = Array.from(
    new Set(
      muscles
        .map((m) => m.muscleGroup?.bodyPart)
        .filter((bodyPart): bodyPart is string => Boolean(bodyPart)),
    ),
  ).sort((a, b) => rank(a) - rank(b))

  const inActivePart = muscles.filter((m) =>
    sameText(m.muscleGroup?.bodyPart, activeBodyPart),
  )
  const candidates = inActivePart.length > 0 ? inActivePart : muscles
  const target =
    candidates.find((m) => m.targetType === "primary") ?? candidates[0]

  return {
    bodyParts,
    targetMuscle: target?.muscleGroup?.name,
    allMusclesLabel:
      muscles.length > 0
        ? muscles
            .map((m) => `${m.muscleGroup?.name ?? "—"} (${m.targetType})`)
            .join(", ")
        : undefined,
  }
}
