import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGO_DB_URI);
const db = client.db("unihub_db");

export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client,
    }),
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: true,
                defaultValue: "student",
                input: false, // client direct role spoof korte parbe na
            },
            requestedRole: {
                type: "string",
                required: false,
                defaultValue: "student",
                input: true, // sign-up payload theke requestedRole accept korbe
            },
        },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const requestedRole =
                        user.requestedRole === "faculty" ? "faculty" : "student";

                    return {
                        data: {
                            ...user,
                            requestedRole,
                            role: requestedRole, // approval flow lagle ekhane "student" rekho
                        },
                    };
                },
            },
        },
    },
    plugins: [
        admin({
            defaultRole: "student",
        }),
    ],
});