import DOMPurify from 'dompurify'

// The server cleans emblems too; this is the second lock before the markup gets into the page
export const cleanSvg = (text: string) => DOMPurify.sanitize(text, { USE_PROFILES: { svg: true }, ADD_TAGS: ['use'] })
