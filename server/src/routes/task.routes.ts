import { Router } from 'express'
import {
  createTaskController,
  deleteTaskController,
  getAllTasksController,
  getTaskByIdController,
  updateTaskController,
} from '../controllers/task.controller.js'

export const taskRoutes = Router()

taskRoutes.post('/', createTaskController)
taskRoutes.get('/', getAllTasksController)
taskRoutes.get('/:id', getTaskByIdController)
taskRoutes.patch('/:id', updateTaskController)
taskRoutes.delete('/:id', deleteTaskController)
