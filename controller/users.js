import User from "../models/user.js";
import passport from 'passport';

export const renderSignupForm = (req, res) => {
    res.render('./users/signup.ejs');
}

export const registerUser = async (req, res) => {
    try {
        let { username, email, password } = req.body;
        let newUser = new User({ username, email });
        let registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash('success', 'Welcome to heyOne');
            res.redirect('/listings');
        })
    } catch (e) {
        req.flash('error', e.message);
        res.redirect('/signup');
    }
}

export const renderLoginForm = (req, res) => {
    res.render('./users/login.ejs')
}

export const loginUser = (req, res) => {
    req.flash('success', 'Welcome back to heyOne');
    res.redirect(res.locals.redirectUrl || '/listings');
}

export const logoutUser = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash('success', "You logout successfully");
        res.redirect('/listings');
    });
}