export type FeedbackRow = {
  id: number;
  guest: string;
  rating: number;
  comment: string;
  screenshot_url: string | null;
  approved: number;
  date: string;
};

// "date" is the day it was added, in Philippine time (UTC+8)
export const FEEDBACK_COLUMNS =
  "id, guest, rating, comment, screenshot_url, approved, date(created_at, '+8 hours') AS date";

// Converts a database row into the shape the admin screen already uses.
export function toFeedback(r: FeedbackRow) {
  return {
    id: r.id,
    guest: r.guest,
    rating: r.rating,
    comment: r.comment,
    date: r.date,
    approved: r.approved === 1,
    screenshot: r.screenshot_url ?? undefined,
  };
}