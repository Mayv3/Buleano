import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
const handler = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    signIn: ({ profile }) =>
      Boolean(profile && "email_verified" in profile && profile.email_verified),
  },
});
export { handler as GET, handler as POST };
