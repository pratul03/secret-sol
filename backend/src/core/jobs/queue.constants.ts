export const QUEUES = {
  OUTBOX: 'outbox',
  EMAIL: 'email',
  PDF: 'pdf',
  IMPORT: 'import',
  REPORT: 'report',
  NOTIFICATION: 'notification',
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];
