export const CATEGORIES = [
  "Phone", "Wallet / ID", "Keys", "Bag", "Books / notes", "Electronics", "Clothing", "Other",
] as const;

export const KEPT_AT = [
  "With me", "Security post", "Department office", "Students' Union office",
] as const;

export type ProfileLite = { username: string; avatar_emoji: string; avatar_color: string };
export type Profile = ProfileLite & { id: string };

export type Claim = {
  id: string;
  item_id: string;
  claimer_id: string;
  answer: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  profiles?: ProfileLite | null;
};

export type Item = {
  id: string;
  finder_id: string;
  title: string;
  category: string;
  description: string | null;
  brand: string | null;
  color: string | null;
  location: string;
  found_on: string;
  kept_at: string;
  question: string;
  photo_url: string | null;
  status: "open" | "returned";
  created_at: string;
  profiles?: ProfileLite | null;
  claims?: Claim[];
};

export type Message = {
  id: string;
  claim_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  read_at: string | null;
};
