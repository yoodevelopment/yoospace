import type { Metadata } from "next"

export const generalMetadata: Metadata = {
    title: {
        default: "YooSpace",
        template: "%s | YooSpace",
    },
    description: "Welcome to YooSpace.",
    keywords: ["Local Chat", "Task Board", "YooSpace"],
    authors: [{ name: "YooSpace Development Team" }],
};