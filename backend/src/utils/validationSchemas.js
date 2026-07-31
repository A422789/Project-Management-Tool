import Joi from 'joi';

// Helper for MongoDB ObjectId validation
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/).message('Invalid ID format');

export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(30).required().trim(),
  email: Joi.string().email().required().trim().lowercase(),
  password: Joi.string().min(6).required()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().trim().lowercase(),
  password: Joi.string().required()
});

export const projectSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().trim(),
  description: Joi.string().allow('').max(500).trim(),
  members: Joi.array().items(objectId).default([])
});

export const projectUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(100).trim(),
  description: Joi.string().allow('').max(500).trim(),
  members: Joi.array().items(objectId)
});

export const taskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required().trim(),
  description: Joi.string().allow('').max(1000).trim(),
  assignedTo: objectId.allow(null, '')
});

export const taskUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(100).trim(),
  description: Joi.string().allow('').max(1000).trim(),
  assignedTo: objectId.allow(null, '')
});

export const commentSchema = Joi.object({
  text: Joi.string().min(1).max(2000).required().trim()
});
