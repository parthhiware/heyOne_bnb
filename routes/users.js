import express from 'express';
import passport from 'passport';
import { saveRedirectUrl } from '../middleweres.js';
import { loginUser, logoutUser, registerUser, renderLoginForm, renderSignupForm } from '../controller/users.js';

const router = express.Router();


router
    .route('/signup')
    .get(renderSignupForm)
    .post(registerUser);

router
    .route('/login')
    .get(renderLoginForm)
    .post(saveRedirectUrl,
        passport.authenticate('local', // predefine function to check in, passport
            {
                failureRedirect: '/login',
                failureFlash: true
            }), 
        loginUser);

router.get('/logout', logoutUser);

export default router;