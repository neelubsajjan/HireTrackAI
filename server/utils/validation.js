import { body, param, query } from 'express-validator';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import { collectValidation, validateRequest } from '../middleware/validate.js';

export const validate = (...rules) => [...rules, collectValidation, validateRequest];
export const idParam = validate(param('id').isMongoId().withMessage('A valid application ID is required.'));

export const registrationRules = validate(
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.')
);
export const loginRules = validate(
  body('email').trim().isEmail().normalizeEmail().withMessage('Enter a valid email address.'),
  body('password').isString().notEmpty().withMessage('Password is required.')
);

export const applicationRules = validate(
  body('companyName').trim().isLength({ min: 1, max: 120 }).withMessage('Company name is required (120 characters max).'),
  body('jobTitle').trim().isLength({ min: 1, max: 120 }).withMessage('Job title is required (120 characters max).'),
  body('description').optional({ nullable: true }).isString().isLength({ max: 12000 }),
  body('jobType').optional().isIn(JOB_TYPES).withMessage('Select a valid job type.'),
  body('location').optional({ nullable: true }).isString().isLength({ max: 160 }),
  body('applicationDate').optional().isISO8601().withMessage('Enter a valid application date.'),
  body('deadline').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Enter a valid deadline.'),
  body('interviewDate').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Enter a valid interview date.'),
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Select a valid application status.'),
  body('jobUrl').optional({ nullable: true }).isString().isLength({ max: 2048 }).withMessage('Job link is too long.'),
  body('jobUrl').optional({ nullable: true, checkFalsy: true }).isURL({ require_protocol: true }).withMessage('Enter a valid URL starting with https://.'),
  body('notes').optional({ nullable: true }).isString().isLength({ max: 5000 })
);

export const applicationQueryRules = validate(
  query('search').optional().isString().isLength({ max: 120 }).withMessage('Company search must be 120 characters or fewer.'),
  query('status').optional().isIn(APPLICATION_STATUSES).withMessage('Select a valid application status.'),
  query('sort').optional().isIn(['newest', 'oldest', 'company']).withMessage('Select a valid sort order.')
);

export const profileRules = validate(
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('phone').optional({ nullable: true }).isString().isLength({ max: 30 }),
  body('education').optional({ nullable: true }).isString().isLength({ max: 120 }),
  body('college').optional({ nullable: true }).isString().isLength({ max: 160 }),
  body('graduationYear').optional({ nullable: true, checkFalsy: true }).isInt({ min: 1950, max: 2100 }).withMessage('Enter a valid graduation year.'),
  body('skills').optional().isArray({ max: 50 }).withMessage('Skills must be a list of at most 50 items.'),
  body('skills.*').optional().isString().trim().isLength({ max: 60 }),
  body('preferredRoles').optional().isArray({ max: 30 }),
  body('preferredRoles.*').optional().isString().trim().isLength({ max: 100 }),
  body('careerInterests').optional().isArray({ max: 30 }),
  body('careerInterests.*').optional().isString().trim().isLength({ max: 100 })
);

export const aiAnalysisRules = validate(
  body('jobDescription').trim().isLength({ min: 30, max: 12000 }).withMessage('Paste a job description between 30 and 12,000 characters.'),
  body('skills').optional().isArray({ max: 50 }).withMessage('Skills must be a list of at most 50 items.'),
  body('skills.*').optional().isString().trim().isLength({ max: 60 })
);
export const interviewRules = validate(
  body('role').trim().isLength({ min: 2, max: 120 }).withMessage('Enter a job role.'),
  body('company').optional({ nullable: true }).isString().isLength({ max: 120 }),
  body('interviewType').isIn(['Technical', 'HR', 'Mixed']).withMessage('Select a valid interview type.'),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Select a valid difficulty level.')
);
