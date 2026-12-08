import { type NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { consumeAccountRateLimit, getClientIp, normalizeEmail } from '@/lib/account-auth';
import { verifyPassword } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabase';

// Admin email allowlist
function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string): boolean {
  return getAdminEmails().includes(normalizeEmail(email));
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
    // Customer email/password accounts are activated only after email verification.
    CredentialsProvider({
      id: 'client-password',
      name: 'Customer Email and Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials.password) return null;

        const email = normalizeEmail(credentials.email);
        if (isAdminEmail(email)) return null;

        try {
          const ip = getClientIp(new Headers(req.headers));
          const ipAllowed = await consumeAccountRateLimit('login:ip', ip, 25, 900);
          const emailAllowed = ipAllowed
            ? await consumeAccountRateLimit('login:email', email, 8, 900)
            : false;
          if (!ipAllowed || !emailAllowed) return null;
        } catch (error) {
          console.error('[auth] Customer sign-in protection failed:', error);
          return null;
        }

        const supabase = getSupabaseAdmin();
        if (!supabase) return null;

        const { data: account, error: accountError } = await supabase
          .from('client_password_credentials')
          .select('password_hash,email_verified_at,pending_full_name')
          .eq('email', email)
          .maybeSingle();

        if (accountError) {
          console.error('[auth] Customer credentials lookup failed:', accountError.message);
          return null;
        }
        if (!account?.email_verified_at || !account.password_hash) return null;

        const passwordMatches = await verifyPassword(credentials.password, account.password_hash);
        if (!passwordMatches) return null;

        const { data: profile, error: profileError } = await supabase
          .from('client_profiles')
          .select('full_name')
          .eq('email', email)
          .maybeSingle();

        if (profileError) {
          console.error('[auth] Customer profile lookup failed:', profileError.message);
          return null;
        }

        return {
          id: email,
          email,
          name: profile?.full_name ?? account.pending_full_name ?? email,
        };
      },
    }),

    // Admin password credentials remain separate from customer credentials.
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
    async jwt({ token, user, trigger, session }) {
      if (user?.email) {
        const admins = getAdminEmails();
        token.isAdmin = admins.includes(user.email.toLowerCase());
        token.role = token.isAdmin ? 'admin' : 'client';
      }
      if (trigger === 'update' && typeof session?.name === 'string') {
        token.name = session.name.trim().slice(0, 100);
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
