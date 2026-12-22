export type Status = "pending" | "approved" | "rejected";
export type ItemSummary = {
  id: number; question: string; status: Status; category: string | null; difficulty: string | null; content_type: string;
  flags: string[]; document: string; page: number; published_question_id: string | null; answer_chars: number;
};
export type ItemDetail = ItemSummary & {
  extracted_question: string; extracted_answer: string; edited_question: string | null; edited_answer: string | null;
  topic: string | null; category_confidence: number | null; review_note: string | null; reviewed_at: string | null;
  number: number | null;
  duplicate_of: { id: number; question: string; status: Status; document: string; page: number } | null;
  similar_question: { id: string; prompt: string; category: string } | null;
};
export type Doc = {
  id: number; filename: string; pages: number | null; pages_without_text: number; parser: string | null;
  status: "queued" | "processing" | "done" | "failed"; error: string | null; items_found: number;
  created_at: string; processed_at: string | null; review: Partial<Record<Status, number>>;
};
export type Summary = {
  items: Record<Status, number>; by_category: Record<string, Record<Status, number>>;
  pending_flags: Record<string, number>; published: number; documents: Record<string, number>;
};
export type Option = { value: string; label: string };

export const FLAG_LABELS: Record<string, string> = {
  short_or_missing_answer: "Short or missing answer",
  category_uncertain: "Category uncertain",
  may_be_truncated: "Answer may be cut off",
  exact_duplicate: "Exact duplicate",
  near_duplicate: "Near duplicate",
  no_expected_output: "Coding problem without expected output",
  very_long_answer_maybe_merged: "Very long: may include the next question",
  similar_to_published: "Similar to a question already in the bank",
  garbled_text: "Garbled text (check the PDF)",
};
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
