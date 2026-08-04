import {
  registerSchema,
  loginSchema,
  projectSchema,
  taskSchema,
  commentSchema
} from '../../src/utils/validationSchemas.js';

describe('Validation Schemas (Joi)', () => {
  describe('registerSchema', () => {
    test('should validate correct user registration details', () => {
      const payload = { username: 'testuser', email: 'test@example.com', password: 'password123' };
      const { error } = registerSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    test('should reject usernames shorter than 3 characters', () => {
      const payload = { username: 'te', email: 'test@example.com', password: 'password123' };
      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('username');
    });

    test('should reject invalid email formats', () => {
      const payload = { username: 'testuser', email: 'invalid-email', password: 'password123' };
      const { error } = registerSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe('loginSchema', () => {
    test('should validate correct login details', () => {
      const payload = { email: 'test@example.com', password: 'password123' };
      const { error } = loginSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    test('should reject login without password', () => {
      const payload = { email: 'test@example.com' };
      const { error } = loginSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe('projectSchema', () => {
    test('should validate project details with members', () => {
      const payload = {
        title: 'Project Title',
        description: 'Project description goes here',
        members: ['60d5ec4f0c8e3a2a688b4567', '60d5ec4f0c8e3a2a688b4568']
      };
      const { error } = projectSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    test('should reject project with invalid member MongoDB IDs', () => {
      const payload = {
        title: 'Project Title',
        members: ['invalid-id']
      };
      const { error } = projectSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });

  describe('taskSchema', () => {
    test('should validate task details with assigned user', () => {
      const payload = {
        title: 'Complete Unit Tests',
        description: 'Write Jest unit tests',
        assignedTo: '60d5ec4f0c8e3a2a688b4567'
      };
      const { error } = taskSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    test('should allow empty description and assignedTo', () => {
      const payload = { title: 'Complete Unit Tests' };
      const { error } = taskSchema.validate(payload);
      expect(error).toBeUndefined();
    });
  });

  describe('commentSchema', () => {
    test('should validate non-empty comment text', () => {
      const payload = { text: 'This is a valid comment.' };
      const { error } = commentSchema.validate(payload);
      expect(error).toBeUndefined();
    });

    test('should reject empty comment text', () => {
      const payload = { text: '' };
      const { error } = commentSchema.validate(payload);
      expect(error).toBeDefined();
    });
  });
});
