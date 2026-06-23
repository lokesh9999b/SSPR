import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();
const authController = new AuthController();

// Azure AD Authentication routes
// router.post('/azure/login', authController.azureLogin);
// router.post('/azure/callback', authController.azureCallback);

// Local Authentication routes
router.post('/verify-user', authController.verifyUser);
router.post('/generate-otp', authController.generateOTP);
router.post('/verify-otp', authController.verifyOTP);
// router.post('/reset-password', authController.resetPassword);

export default router;
