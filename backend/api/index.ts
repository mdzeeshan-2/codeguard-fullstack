import 'dotenv/config';
import { validateAiConfig } from '../dist/config/env.js';
import { createApp } from '../dist/app.js';

validateAiConfig();

export default createApp();
