import express from 'express';
import { isLogedin, isOwner, validateListing } from '../middleweres.js';
import { create, destroy, edit, index, search, show, store, update } from '../controller/listings.js';
import multer from 'multer';
import { storage } from '../cloudConfig.js';

const upload = multer({ storage });

const router = express.Router();

router.get('/new', isLogedin, create);

router.get('/search', search);

router
    .route('/')
    .post(validateListing, upload.single('listing[image]'), store) 
    .get(index);
router
    .route('/:id')
    .get(show)
    .patch(isLogedin, validateListing, isOwner, upload.single('listing[image]'), update);


router.get('/:id/edit', isLogedin, edit);

router.delete('/:id/delete', isLogedin, isOwner, destroy);

export default router;