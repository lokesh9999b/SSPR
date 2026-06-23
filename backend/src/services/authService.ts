import ldap from 'ldapjs';
import jwt from 'jsonwebtoken';

// Ensure you have a config file that reads from process.env
// For example, in src/config/config.ts
export const config = {
    ad: {
        url: process.env.AD_SERVER, 
        bindDN: process.env.AD_USER, 
        bindPassword: process.env.AD_PASSWORD,
        searchBase: process.env.AD_SEARCH_BASE 
    },
    jwt: {
        secret: process.env.JWT_SECRET
    }
};

export class AuthService {
    private ldapClient: ldap.Client;

    constructor() {
        // Check for required environment variables
        if (!config.ad.url || !config.ad.bindDN || !config.ad.bindPassword || !config.ad.searchBase) {
            throw new Error("On-premise AD environment variables not configured. Please check your .env file.");
        }

        // Initialize LDAP client
        this.ldapClient = ldap.createClient({
            url: config.ad.url
        });
    }

    /**
     * Verifies a user's existence in the on-premise Active Directory.
     * @param identifier - The user's sAMAccountName or userPrincipalName.
     * @returns The user object from AD if found, otherwise null.
     */
    public async verifyUserInOnPremiseAD(identifier: string): Promise<any | null> {
    return new Promise((resolve, reject) => {
        this.ldapClient.bind(config.ad.bindDN!, config.ad.bindPassword!, (err) => {
            if (err) {
                console.error('LDAP bind error:', err);
                return reject(err);
            }

            const searchOptions: ldap.SearchOptions = {
                scope: 'sub',
                filter: `(|(sAMAccountName=${identifier})(userPrincipalName=${identifier}))`,
                attributes: ['dn', 'sAMAccountName', 'userPrincipalName', 'mail', 'givenName', 'sn']
            };

            // Let TypeScript infer the 'res' type, which is an EventEmitter
            this.ldapClient.search(config.ad.searchBase!, searchOptions, (searchErr: ldap.Error | null, res) => {
                if (searchErr) {
                    console.error('LDAP search error:', searchErr);
                    return reject(searchErr);
                }

                let user: any = null;
                
                // Correctly handle the events with their proper types
                res.on('searchEntry', (entry: ldap.SearchEntry) => {
                    // Use 'entry.pojo' to get the plain object. This is the correct property.
                    user = entry.pojo; 
                });

                res.on('error', (error: ldap.Error) => {
                    console.error('Error during LDAP search result processing:', error);
                    reject(error);
                });

                // Use 'SearchResultDone' as suggested by the compiler.
                res.on('end', (result: ldap.SearchResultDone | null) => {
                    if (result?.status !== 0) {
                        console.error('LDAP search finished with non-zero status:', result?.status);
                    }
                    resolve(user);
                });
            });
        });
    });
}

    public async createSessionToken(user: any): Promise<string> {
        // Use AD attributes for the JWT payload
        return jwt.sign(
            {
                userId: user.dn, // Distinguished Name is a unique identifier
                email: user.mail || user.userPrincipalName,
                username: user.sAMAccountName
            },
            config.jwt.secret!,
            { expiresIn: '15m' } // Short-lived token for the OTP process
        );
    }

    public async verifySessionToken(token: string) {
        try {
            const decoded = jwt.verify(token, config.jwt.secret!) as any;
            // Re-verify the user still exists in AD using their unique DN
            const user = await this.verifyUserInOnPremiseAD(decoded.username);
            return user;
        } catch (error) {
            console.error('Error verifying session token:', error);
            return null;
        }
    }

    public async generateResetToken(user: any): Promise<string> {
        return jwt.sign(
            {
                userId: user.dn,
                email: user.mail || user.userPrincipalName,
                type: 'reset'
            },
            config.jwt.secret!,
            { expiresIn: '1h' }
        );
    }
}