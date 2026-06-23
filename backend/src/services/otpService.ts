import * as sql from 'mssql';
import { pool } from '../config/database';
import twilio from 'twilio';

interface User {
    id: string;
    email?: string;
    mail?: string;
    userPrincipalName?: string;
    phoneNumber?: string;
}

export class OTPService {
    private twilioClient: twilio.Twilio;

    constructor() {
        // Initialize Twilio client with your credentials
        this.twilioClient = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );
    }
    private generatePIN(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    private async storeOTP(userId: string, otp: string): Promise<number> {
        try {
            const request = pool.request();
            const expiryTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

            const result = await request
                .input('userId', sql.VarChar(255), userId)
                .input('otp', sql.VarChar(6), otp)
                .input('expiresAt', sql.DateTime, expiryTime)
                .query(`
                    INSERT INTO OTP (userId, otp, expiresAt, isUsed)
                    OUTPUT INSERTED.id
                    VALUES (@userId, @otp, @expiresAt, 0);
                `);
            
            return result.recordset[0].id;
        } catch (error) {
            console.error('Error storing OTP:', error);
            throw error;
        }
    }

    private maskEmail(email: string): string {
        try {
            const [localPart = '', domain = ''] = email.split('@');
            if (!domain) return email; // Return original if invalid email format

            const maskedLocal = localPart.length <= 2 
                ? '*'.repeat(localPart.length)
                : `${localPart[0]}${('*').repeat(localPart.length - 2)}${localPart[localPart.length - 1]}`;

            return `${maskedLocal}@${domain}`;
        } catch {
            return email; // Return original if masking fails
        }
    }

    private async sendSMS(phoneNumber: string, otp: string): Promise<void> {
        try {
            await this.twilioClient.messages.create({
                body: `Your OTP for password reset is: ${otp}`,
                to: phoneNumber,
                from: process.env.TWILIO_PHONE_NUMBER
            });
        } catch (error) {
            console.error('Error sending SMS:', error);
            throw new Error('Failed to send SMS');
        }
    }

    private async sendEmail(email: string, otp: string): Promise<void> {
        try {
            // Using Twilio SendGrid for email
            await this.twilioClient.verify.v2.services(process.env.TWILIO_VERIFY_SID!)
                .verifications.create({
                    to: email,
                    channel: 'email',
                    customCode: otp
                });
        } catch (error) {
            console.error('Error sending email:', error);
            throw new Error('Failed to send email');
        }
    }

    public async generateAndSendOTP(user: User): Promise<{ otpId: number; maskedEmail?: string; maskedPhone?: string }> {
        try {
            const otp = this.generatePIN();
            const otpId = await this.storeOTP(user.id, otp);
            const userEmail = user.email || user.mail || user.userPrincipalName;
            const userPhone = user.phoneNumber;

            let maskedEmail: string | undefined;
            let maskedPhone: string | undefined;

            // Try sending both SMS and email if available
            if (userPhone) {
                await this.sendSMS(userPhone, otp);
                maskedPhone = userPhone.replace(/(\d{3})\d{6}(\d{3})/, '$1******$2');
            }

            if (userEmail) {
                await this.sendEmail(userEmail, otp);
                maskedEmail = this.maskEmail(userEmail);
            }

            if (!userEmail && !userPhone) {
                throw new Error('No email or phone number found for user');
            }

            return {
                otpId,
                ...(maskedEmail && { maskedEmail }),
                ...(maskedPhone && { maskedPhone })
            };
        } catch (error) {
            console.error('Error generating and sending OTP:', error);
            throw error;
        }
    }

    public async verifyOTP(otpId: number, providedOTP: string): Promise<boolean> {
        try {
            const request = pool.request();
            const result = await request
                .input('id', sql.Int, otpId)
                .input('otp', sql.VarChar(6), providedOTP)
                .query(`
                    SELECT userId 
                    FROM OTP 
                    WHERE id = @id 
                    AND otp = @otp 
                    AND expiresAt > GETDATE() 
                    AND isUsed = 0;
                `);

            if (result.recordset.length === 0) {
                return false;
            }

            // Mark OTP as used
            await request
                .input('id', sql.Int, otpId)
                .query(`
                    UPDATE OTP 
                    SET isUsed = 1 
                    WHERE id = @id;
                `);

            return true;
        } catch (error) {
            console.error('Error verifying OTP:', error);
            throw error;
        }
    }
}
