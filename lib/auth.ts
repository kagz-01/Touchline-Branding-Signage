import { type NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';

// Admin email allowlist
function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

const hasGoogleConfig = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const authHostname = (() => {
  if (!process.env.NEXTAUTH_URL) return '';
  try {
    return new URL(process.env.NEXTAUTH_URL).hostname;
  } catch {
    return '';
  }
})();
const isTouchlineHost = authHostname === 'touchlineltd.co.ke'
  || authHostname.endsWith('.touchlineltd.co.ke');
const sharedCookieDomain = process.env.AUTH_COOKIE_DOMAIN
  ?? (process.env.NODE_ENV === 'production' && isTouchlineHost ? '.touchlineltd.co.ke' : undefined);

function getSharedCookies(domain: string) {
  const options = {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: true,
    domain,
  };

  return {
    sessionToken: {
      name: '__Secure-next-auth.session-token',
      options,
    },
    callbackUrl: {
      name: '__Secure-next-auth.callback-url',
      options,
    },
    pkceCodeVerifier: {
      name: '__Secure-next-auth.pkce.code_verifier',
      options: { ...options, maxAge: 60 * 15 },
    },
    state: {
      name: '__Secure-next-auth.state',
      options: { ...options, maxAge: 60 * 15 },
    },
    nonce: {
      name: '__Secure-next-auth.nonce',
      options,
    },
  };
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || 'development-secret-change-me',
  ...(sharedCookieDomain
    ? {
        cookies: getSharedCookies(sharedCookieDomain),
      }
    : {}),
  providers: [
    // 1. Password credentials for Admin login
    CredentialsProvider({
      id: 'admin-password',
      name: 'Admin Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();
        const admins = getAdminEmails();
        const configuredPassword = process.env.ADMIN_PASSWORD;

        if (configuredPassword && admins.includes(email) && credentials.password === configuredPassword) {
          return {
            id: 'admin-master',
            email,
            name: 'Touchline Administrator',
          };
        }

        return null;
      },
    }),

    // 2. Google OAuth provider
    ...(hasGoogleConfig
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          }),
        ]
      : []),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/account/login',
    error: '/account/login',
  },
  callbacks: {
    async signIn() {
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const admins = getAdminEmails();
        token.isAdmin = admins.includes(user.email.toLowerCase());
        token.role = token.isAdmin ? 'admin' : 'client';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).isAdmin = token.isAdmin ?? false;
        (session.user as any).role = token.role ?? 'client';
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      const target = new URL(url, baseUrl);
      const base = new URL(baseUrl);

      if (target.origin === base.origin) return target.toString();

      const isLocalhost = (hostname: string) => hostname === 'localhost' || hostname === '127.0.0.1';
      if (
        process.env.NODE_ENV !== 'production'
        && target.protocol === 'http:'
        && isLocalhost(target.hostname)
      ) {
        return target.toString();
      }

      const rootDomain = (process.env.AUTH_COOKIE_DOMAIN || '.touchlineltd.co.ke').replace(/^\./, '');
      if (
        target.protocol === 'https:'
        && (target.hostname === rootDomain || target.hostname.endsWith(`.${rootDomain}`))
      ) {
        return target.toString();
      }

      return baseUrl;
    },
  },
};

// Helper to check if a session belongs to an admin
export function isAdmin(session: any): boolean {
  return session?.user?.isAdmin === true;
}
