const EMOJIS = ["🦊", "🐼", "🐸", "🦁", "🐯", "🐨", "🐧", "🦉", "🐙", "🦄", "🐢", "🦋", "🐬", "🦖", "🐝", "🐰"];
const COLORS = ["#E3E7FF", "#D8E6FF", "#DDEBFF", "#E8EDFF", "#D3E4FF"];

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export function randomAvatar() {
  return { avatar_emoji: pick(EMOJIS), avatar_color: pick(COLORS) };
}
