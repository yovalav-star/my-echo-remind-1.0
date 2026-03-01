'use server';
/**
 * @fileOverview A Genkit flow for generating varied and engaging reminder messages for tasks.
 *
 * - generateReminderMessage - A function that handles the reminder message generation process.
 * - GenerateReminderMessageInput - The input type for the generateReminderMessage function.
 * - GenerateReminderMessageOutput - The return type for the generateReminderMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateReminderMessageInputSchema = z.object({
  taskName: z.string().describe('The name of the task, e.g., "Do Daily Exercise".'),
  taskDescription: z.string().describe('A brief description of the task, e.g., "10 minutes of daily exercise".'),
  repetitionType: z.enum(['daily', 'weekly', 'one-time']).describe('The repetition pattern of the task.'),
});
export type GenerateReminderMessageInput = z.infer<typeof GenerateReminderMessageInputSchema>;

const GenerateReminderMessageOutputSchema = z.object({
  message: z.string().describe('An engaging and varied reminder message for the task.'),
});
export type GenerateReminderMessageOutput = z.infer<typeof GenerateReminderMessageOutputSchema>;

export async function generateReminderMessage(input: GenerateReminderMessageInput): Promise<GenerateReminderMessageOutput> {
  return generateReminderMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateReminderMessagePrompt',
  input: {schema: GenerateReminderMessageInputSchema},
  output: {schema: GenerateReminderMessageOutputSchema},
  prompt: `You are an AI assistant designed to create engaging, varied, and motivating reminder messages for users about their tasks.

The user has a task with the following details:
Task Name: {{{taskName}}}
Description: {{{taskDescription}}}
Repetition: {{{repetitionType}}}

Craft a unique and compelling reminder message that encourages the user to complete this task. Avoid being repetitive. Inject a slight sense of urgency or motivation without being overly aggressive. Keep it concise, suitable for a push notification. Do not include placeholders like "Task Name" in the output. The message should directly be the reminder itself.

Here are some examples of messages you could generate for a "Do Daily Exercise" task:
- "Hey! Time to do your daily exercise, have you done it?"
- "Your task is incomplete! Don’t forget to do your exercise!"
- "Movement matters! Your daily exercise awaits. Get it done!"
- "Ready for that energizing workout? Your daily exercise is calling!"
- "Don't break your streak! Time for your daily exercise session."

Now, generate a reminder message for the given task:
`,
});

const generateReminderMessageFlow = ai.defineFlow(
  {
    name: 'generateReminderMessageFlow',
    inputSchema: GenerateReminderMessageInputSchema,
    outputSchema: GenerateReminderMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate reminder message.');
    }
    return output;
  }
);
