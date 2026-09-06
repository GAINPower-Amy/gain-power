import DOMPurify from "dompurify";

// Allow common rich-text formatting tags but strip scripts, event handlers,
// javascript: URLs, and other XSS vectors. Used before dangerouslySetInnerHTML
// on any user-authored HTML field (e.g. job.description, job.job_requirements).
const CONFIG = {
  ALLOWED_TAGS: [
    "p", "br", "hr", "span", "div", "strong", "b", "em", "i", "u", "s", "sub", "sup", "small",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li",
    "a", "img",
    "blockquote", "pre", "code",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  ALLOWED_ATTR: ["href", "src", "alt", "title", "width", "height", "target", "rel", "colspan", "rowspan"],
  ALLOW_DATA_ATTR: false,
};

export function sanitizeHtml(dirty) {
  if (!dirty) return "";
  return DOMPurify.sanitize(dirty, CONFIG);
}

export default sanitizeHtml;