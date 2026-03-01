'use server';

import { z } from 'zod';
import { addTask, completeTask, getTaskById, deleteTask, uncompleteTask, updateSubtask } from './data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { generateReminderMessage } from '@/ai/flows/generate-reminder-messages';
import { Task } from './definitions';

const TaskSchema = z.object({
  name: z.string().min(1, 'Task name is required.'),
  description: z.string().optional(),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format.'),
  repetition: z.enum(['daily', 'weekly', 'one-time'], {
    errorMap: () => ({ message: 'Please select a repetition type.' }),
  }),
  priority: z.enum(['low', 'medium', 'high']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  subtasks: z.array(z.string()).optional(),
});

export async function createTaskAction(prevState: any, formData: FormData) {
  const subtasks = formData.getAll('subtasks').map(String).filter(s => s.trim() !== '');

  const validatedFields = TaskSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description'),
    time: formData.get('time'),
    repetition: formData.get('repetition'),
    priority: formData.get('priority'),
    difficulty: formData.get('difficulty'),
    subtasks: subtasks,
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to create task. Please check the fields.',
    };
  }
  
  const { name, description, time, repetition, priority, difficulty } = validatedFields.data;

  try {
    await addTask({ name, description: description ?? '', time, repetition, priority, difficulty, subtasks });
  } catch (error) {
    return {
      message: 'Database Error: Failed to Create Task.',
    };
  }

  revalidatePath('/');
  redirect('/');
}

export async function completeTaskAction(taskId: string) {
    try {
        await completeTask(taskId);
        revalidatePath('/');
        revalidatePath('/history');
    } catch (error) {
        console.error('Failed to complete task:', error);
        // In a real app, you'd return an error message to the client
        return { message: 'Failed to complete task.' };
    }
}

export async function deleteTaskAction(taskId: string) {
    try {
        await deleteTask(taskId);
        revalidatePath('/');
        revalidatePath('/history');
    } catch (error) {
        console.error('Failed to delete task:', error);
        return { message: 'Failed to delete task.' };
    }
}

export async function uncompleteTaskAction(taskId: string) {
    try {
        await uncompleteTask(taskId);
        revalidatePath('/');
        revalidatePath('/history');
    } catch (error) {
        console.error('Failed to un-complete task:', error);
        return { message: 'Failed to un-complete task.' };
    }
}

export async function getReminderMessageAction(taskId: string): Promise<string> {
    const task = await getTaskById(taskId);
    if (!task) {
        return "Could not find task to generate a reminder.";
    }

    try {
        const result = await generateReminderMessage({
            taskName: task.name,
            taskDescription: task.description,
            repetitionType: task.repetition
        });
        return result.message;
    } catch (error) {
        console.error("AI Error:", error);
        // Return a fallback message if the AI service fails
        return `Time for your task: ${task.name}!`;
    }
}

export async function updateSubtaskAction(taskId: string, subtaskId: string, completed: boolean) {
    try {
        await updateSubtask(taskId, subtaskId, completed);
        revalidatePath('/');
    } catch (error) {
        console.error('Failed to update subtask:', error);
        return { message: 'Failed to update subtask.' };
    }
}
