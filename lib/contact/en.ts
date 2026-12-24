import type { ContactMessages } from "./types";

export const en: ContactMessages = {
  title: "Let’s discuss",
  titleRest: "your project.",
  lead: "Tell us what you want to build or\u00a0which problem you’d like to solve.",
  direct: "Email us directly",
  copy: "Copy email address",
  copied: "Copied",
  fields: {
    name: { label: "Name", placeholder: "What’s your name?" },
    email: { label: "Email", placeholder: "name@company.com" },
    company: { label: "Company", placeholder: "Your company’s name" },
    message: { label: "Your project", placeholder: "What do you have in mind?" },
  },
  optional: "Optional",
  errors: {
    name: "Please tell us your name.",
    email: "Please check your email address.",
    message: "Tell us a little about your project.",
  },
  send: "Send my message",
  sending: "Sending…",
  retry: "Try again",
  failed: "We couldn’t send\u00a0your\u00a0message. Please try again.",
  thanks: "Thanks, {name}.",
  demo: {
    notice: "Demo. No data is sent or stored.",
    done: "Connection complete.",
    detail: "The form works as expected. This demo doesn’t send or store any data.",
  },
  live: {
    done: "We’re connected.",
    detail: "We received your message. We’ll get back to you by email.",
  },
  again: "Send another message",
};
