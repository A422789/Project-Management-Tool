import User from '../../src/models/User.js';
import Project from '../../src/models/Project.js';
import Task from '../../src/models/Task.js';
import Comment from '../../src/models/Comment.js';
import Session from '../../src/models/Session.js';
import Notification from '../../src/models/Notification.js';

export const TEST_PREFIX = 'test_integration_';

export async function cleanupDatabase() {
  try {
    // 1. Find all test users
    const testUsers = await User.find({
      $or: [
        { username: { $regex: `^${TEST_PREFIX}` } },
        { email: { $regex: `^${TEST_PREFIX}` } }
      ]
    }).select('_id');
    const testUserIds = testUsers.map(u => u._id);

    // 2. Find all test projects
    const testProjects = await Project.find({
      $or: [
        { title: { $regex: `^${TEST_PREFIX}` } },
        { owner: { $in: testUserIds } }
      ]
    }).select('_id');
    const testProjectIds = testProjects.map(p => p._id);

    // 3. Delete all test data in parallel
    await Promise.all([
      Comment.deleteMany({
        $or: [
          { author: { $in: testUserIds } },
          { project: { $in: testProjectIds } }
        ]
      }),
      Task.deleteMany({
        $or: [
          { project: { $in: testProjectIds } },
          { assignedTo: { $in: testUserIds } },
          { title: { $regex: `^${TEST_PREFIX}` } }
        ]
      }),
      Project.deleteMany({ _id: { $in: testProjectIds } }),
      Session.deleteMany({ userId: { $in: testUserIds } }),
      Notification.deleteMany({
        $or: [
          { recipient: { $in: testUserIds } },
          { sender: { $in: testUserIds } }
        ]
      }),
      User.deleteMany({ _id: { $in: testUserIds } })
    ]);

    console.log('Database cleanup completed successfully.');
  } catch (error) {
    console.error('Error during database cleanup:', error.message);
  }
}
