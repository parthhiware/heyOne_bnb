import express from 'express';

import { isLogedin, isReviewAuthor, validateReview } from '../middleweres.js';
import { create, destroy } from '../controller/reviews.js';

const router = express.Router({mergeParams: true}); // mergeParams use to get listing id from route in app.js


router.post('/', validateReview, isLogedin, create);

router.delete('/:reviewId',isLogedin,isReviewAuthor, destroy);

export default router;