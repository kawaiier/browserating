import { cache } from 'react';
import questions from '../data/quiz/questions.json' with { type: 'json' };
import profiles from '../data/quiz/browser-profiles.json' with { type: 'json' };
import browsers from '../../public/data/browsers.json' with { type: 'json' };

export const getQuizData = cache(async () => ({ questions, profiles, browsers }));
