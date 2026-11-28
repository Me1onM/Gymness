"use client"

import React from "react"
import {
  Button,
  FieldReadout,
  FormModal,
  ImagePreview,
  StatusBadge,
} from "@gymness/ui"
import { formatDate } from "@/lib/format"
import type { ExerciseItem } from "../../hooks/useWorkoutLibrary"
import { LibraryVideo } from "../shared/library-video"
import { formatEquipmentType, summarizeMuscles } from "./exercise-muscles"

interface ExerciseDetailModalProps {
  exercise: ExerciseItem | null
  onOpenChange: (isOpen: boolean) => void
  onEdit: (exercise: ExerciseItem) => void
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-micro uppercase text-(--color-neutral-role-strong)">
        {title}
      </p>
      {children}
    </div>
  )
}

/** Read-only view of one exercise: photo, where it sits in the library, and how to do it. */
export function ExerciseDetailModal({
  exercise,
  onOpenChange,
  onEdit,
}: ExerciseDetailModalProps) {
  const muscles = exercise?.muscleGroups ?? []
  const bodyParts = exercise ? summarizeMuscles(exercise).bodyParts : []
  const photo = exercise && (
    <ImagePreview src={exercise.imageUrl} alt={`${exercise.name} photo`} />
  )

  return (
    <FormModal
      dividers
      width={640}
      isOpen={!!exercise}
      onOpenChange={onOpenChange}
      title={exercise?.name ?? ""}
      description={exercise?.code}
      footer={
        exercise && (
          <>
            <div className="flex-1" />
            <Button variant="secondary" onPress={() => onOpenChange(false)}>
              Close
            </Button>
            <Button onPress={() => onEdit(exercise)}>Edit</Button>
          </>
        )
      }
    >
      {exercise && (
        <div className="flex flex-col gap-4">
          {/* The moving demo leads when there is one; the still stands in otherwise. */}
          {exercise.videoUrl ? (
            <LibraryVideo
              src={exercise.videoUrl}
              title={exercise.name}
              fallback={photo}
            />
          ) : (
            photo
          )}
          <div className="grid grid-cols-2 gap-4">
            <FieldReadout label="Code" value={exercise.code} />
            <FieldReadout
              label="Equipment"
              value={formatEquipmentType(exercise.equipmentType)}
            />
            <FieldReadout
              label="Body parts"
              value={bodyParts.length > 0 ? bodyParts.join(", ") : "—"}
            />
            <FieldReadout
              label="Last updated"
              value={formatDate(exercise.updatedAt)}
            />
          </div>

          <Section title="Muscles">
            {muscles.length === 0 ? (
              <p className="text-body-s text-(--color-neutral-role-strong)">
                No muscles linked yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {muscles.map((muscle) => (
                  <li
                    key={muscle.muscleGroupId}
                    className="flex flex-col gap-0.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-body-m text-foreground">
                        {muscle.muscleGroup?.name ?? "—"}
                      </span>
                      <StatusBadge
                        size="sm"
                        tone={
                          muscle.targetType === "primary" ? "brand" : "neutral"
                        }
                        label={
                          muscle.targetType === "primary"
                            ? "Primary"
                            : "Secondary"
                        }
                      />
                    </div>
                    {muscle.notes && (
                      <p className="text-body-s text-(--color-neutral-role-strong)">
                        {muscle.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {exercise.description && (
            <Section title="Description">
              <p className="text-body-m whitespace-pre-line text-foreground">
                {exercise.description}
              </p>
            </Section>
          )}

          {exercise.instructions && (
            <Section title="Instructions">
              <p className="text-body-m whitespace-pre-line text-foreground">
                {exercise.instructions}
              </p>
            </Section>
          )}
        </div>
      )}
    </FormModal>
  )
}
