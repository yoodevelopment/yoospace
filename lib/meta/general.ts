import type { Metadata } from "next"

export const generalMetadata: Metadata = {
    title: {
        default: "YooSpace",
        template: "%s | YooSpace",
    },
    description: "Welcome to YooSpace.",
    keywords: ["Next.js", "React", "Web Development"],
    authors: [{ name: "YooSpace Development Team" }],
};