import { contract } from "@/contract/contract"
import { exercisesRoutes } from "@/contract/modules/exercises/exercises.routes"
import { muscleGroupRoutes } from "@/contract/modules/muscle-group/muscle-group.routes"
import { storageRoutes } from "@/contract/modules/storage/storage.routes"

export const apiRouter = contract.router({
  storage: storageRoutes,
  muscleGroups: muscleGroupRoutes,
  exercises: exercisesRoutes,
})
