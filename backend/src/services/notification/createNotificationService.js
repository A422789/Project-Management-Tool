import Notification from '../../models/Notification.js';
import logger from '../../utils/logger.js';

export const createNotification = async (req, { recipient, sender, type, project, task, text }) => {
  // Avoid sending notifications to oneself
  if (recipient.toString() === sender.toString()) {
    return null;
  }

  const notification = await Notification.create({
    recipient,
    sender,
    type,
    project,
    task,
    text
  });

  const populated = await notification.populate('sender', 'username');

  logger.info(`Notification created for recipient (${recipient}) from sender (${sender}), type: "${type}"`);

  // Emit real-time notification to the recipient's private socket room
  if (req.io) {
    req.io.to(`user-${recipient}`).emit('notificationAdded', populated);
    logger.debug(`Socket event "notificationAdded" emitted to user-${recipient}`);
  }

  return populated;
};
