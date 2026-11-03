// Temporary open-house window. While the current moment is before this end time,
// the coming-soon waitlist gate and the members-only redirect are both skipped so
// visitors can browse the site. It closes itself the instant the end time passes.
// Set to '' to close the window immediately.
export const LAUNCH_WINDOW_END = '2026-11-03T13:00:00-05:00';

const END_MS = LAUNCH_WINDOW_END ? new Date(LAUNCH_WINDOW_END).getTime() : 0;

export const isLaunchWindowOpen = () => Date.now() < END_MS;