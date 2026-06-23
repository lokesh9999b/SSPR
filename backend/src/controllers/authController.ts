import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { OTPService } from '../services/otpService';

export class AuthController {
    private authService: AuthService;
    private otpService: OTPService;

    constructor() {
        this.authService = new AuthService();
        this.otpService = new OTPService();
    }

    public verifyUser = async (req: Request, res: Response) => {
        try {
            const { identifier } = req.body; // This can be email or AD ID

            // Verify user exists in Azure AD
            const user = await this.authService.verifyUserInOnPremiseAD(identifier);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found in Azure AD'
                });
            }

            // Store user info in session/cache for OTP verification
            const sessionToken = await this.authService.createSessionToken(user);

            res.status(200).json({
                success: true,
                message: 'User verified successfully',
                sessionToken,
                user: {
                    displayName: user.displayName,
                    email: user.mail || user.userPrincipalName,
                    id: user.id
                }
            });
        } catch (error: any) {
            console.error('Error in verifyUser:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error verifying user'
            });
        }
    };

    public generateOTP = async (req: Request, res: Response) => {
        try {
            const { sessionToken } = req.body;
            
            // Verify session token and get user
            const user = await this.authService.verifySessionToken(sessionToken);
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired session'
                });
            }

            // Generate OTP
            const otpResult = await this.otpService.generateAndSendOTP(user);

            res.status(200).json({
                success: true,
                message: 'OTP generated and sent successfully',
                otpId: otpResult.otpId,
                maskedEmail: otpResult.maskedEmail
            });
        } catch (error: any) {
            console.error('Error in generateOTP:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error generating OTP'
            });
        }
    };

    public verifyOTP = async (req: Request, res: Response) => {
        try {
            const { sessionToken, otpId, otp } = req.body;

            // Verify session token
            const user = await this.authService.verifySessionToken(sessionToken);
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid or expired session'
                });
            }

            // Verify OTP
            const isValid = await this.otpService.verifyOTP(otpId, otp);

            if (!isValid) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid OTP'
                });
            }

            // Generate reset token
            const resetToken = await this.authService.generateResetToken(user);

            res.status(200).json({
                success: true,
                message: 'OTP verified successfully',
                resetToken
            });
        } catch (error: any) {
            console.error('Error in verifyOTP:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error verifying OTP'
            });
        }
    };
}
