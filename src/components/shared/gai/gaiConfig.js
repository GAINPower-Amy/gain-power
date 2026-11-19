export const GAI_AGENT = "gai";

// The site's time zone, so "when is my next session?" is answered against GAIN's
// clock rather than the visitor's device.
export const GAI_TZ = "America/New_York";

export function gaiGreeting(firstName) {
  return `Hi${firstName ? ` ${firstName}` : ""}, I'm G'AI, say it "gay". I'm the GAIN Power AI assistant: I can help you find your way around the site, look up your own saved jobs, applications, sessions and RSVPs, or pass a problem straight to our team. What do you need?`;
}

// Chips that name a page or an action carry `to` and open that page.
// Question chips carry `send` and are sent to GAI as a message.
export const GAI_CHIP_SETS = [
  [
    { label: "Find jobs", to: "/jobs" },
    { label: "Browse the directory", to: "/democracydirectory" },
    { label: "What can you do?", send: "What can you help me with?" },
  ],
  [
    { label: "My sessions", to: "/MySessions" },
    { label: "Talent in Transition", to: "/talent-in-transition" },
    { label: "Something is broken", send: "Something on the site is broken and I want to report it." },
  ],
  [
    { label: "Edit my profile", to: "/MemberProfileEdit" },
    { label: "See events", to: "/events" },
    { label: "How does membership work?", send: "How does GAIN Power membership work?" },
  ],
];